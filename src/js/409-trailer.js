/* ---------- Story mode: a car trailer ---------- */
// An open two-axle car hauler (2026-12-29), rented by the day at Lomax Towing or Cedar Self Storage, or bought there. Back a
// truck up to it and hitch it, winch a dead car on where it stands (409-nonrunners.js), tow it home and stop in the yellow
// box of a garage with a space: the car rolls in. Bill will work on it in his bay too, off the trailer.
//
// Saved in CAREER.hauler (none: you have no trailer):
//   own, day, owed         bought, or rented since that day, with rent owing
//   on                     the uid of the car it is hitched to; it goes where that car goes, in and out of garages
//   x, y, h | at           unhitched: where its coupler is and which way it points, or the garage it stands outside
//   load, flip             the uid of the car on it (its car.at is 'tow'), and whether it went on tail first
// On the road it uses the Peterbilt trailer's code in physics (trailerStep, S.trailerKg) with its own numbers in S.trk:
// hlApply sets them. Everything is measured from the coupler, u forward: the deck runs from -7.0 to -1.35.
const HL_RENT = 40, HL_PRICE = 2400, HL_BACK = 1700, HL_KG = 820, HL_L = 4.95, HL_DECK = 0.6, HL_TAIL = -7.0, HL_SPOT = -4.2, HL_WINCH = 7;
const HL = {win: null, t: null};   // the winch at work: {car, from, t}
// What each can pull, kg of trailer and car together, near the real ratings. Trucks and SUVs on a frame (and the Cherokee,
// as strong as most). Anything not here has no hitch: cars, bikes, small crossovers, and the Peterbilt, whose fifth wheel does not fit it
const HL_CAP = {
  pickup: 2000, pickup4x4: 2250, billtruck: 2100, hilux69: 1700, hilux75: 1750, hilux81: 1900, hilux86: 2250, t100: 2400, tacoma98: 2300, tacoma09: 2950, tacoma18: 2950, tacoma24: 2950,
  tundra03: 3200, tundra10: 4500, tundra22: 5000, f15077: 3200, raptor11: 3600, ram: 7000, k5blazer72: 2700, bronco72: 2000, bronco21: 2000, aviator04: 3200,
  runner86: 1950, runner92: 2270, runner99: 2270, runner06: 3200, runner14: 2270, runner25: 2720, jeepcj7: 1700, jkrubicon: 1800, cherokee93: 2270, explorer91: 2300, explorer98: 2500, defender90: 2500,
  lc25: 1900, lc40: 2200, lc55: 2500, lc60: 2500, lc70: 3500, lc80: 2900, lc100: 2950, lc200: 3850, lc250: 2720, lc300: 3500
};
const hlLb = kg => `${(Math.round(kg * 2.205 / 50) * 50).toLocaleString('en-US')} lb`;
// A load that is too heavy, in pounds: never the same rounded figure as the limit it is over
const hlOver = (kg, cap) => `${Math.max(Math.ceil(kg * 2.205 / 50) * 50, Math.round(cap * 2.205 / 50) * 50 + 50).toLocaleString('en-US')} lb`;
const hlCap = body => HL_CAP[body] || (CARS[body] && CARS[body].tow) || 0;   // (a newer truck gives its own as car.tow)
// One truck's own limit, with its tow package (PART_TIERS.tow, 410). hlTows: worth a package at all (a Syclone could not pull even the empty trailer)
const hlTows = body => hlCap(body) * 1.25 > HL_KG + 200;
const hlPack = car => PART_TIERS.tow.tiers[car && car.parts && hlTows(rosterOf(car).body) ? tierOf(car.parts.tow) : 0];
const hlLimit = car => car ? Math.round(hlCap(rosterOf(car).body) * hlPack(car).tow) : 0;
// The stage that would make it strong enough, for a truck that falls just short
function hlPackHint(truck, kg) {
  const b = rosterOf(truck).body, n = hlTows(b) ? PART_TIERS.tow.tiers.findIndex((t, i) => i > tierOf((truck.parts || {}).tow) && Math.round(hlCap(b) * t.tow) >= kg) : -1;
  return n > 0 ? ` ${n < 3 ? `Stage ${n} of the tow package` : 'The full tow package'} would do it: ${hlLb(hlCap(b) * PART_TIERS.tow.tiers[n].tow)}.` : '';
}
const hlBall = body => wkFoot(body).u0 - 0.15;   // where its hitch is
const hlCar = uid => (uid && (CAREER.cars.find(c => c.uid === uid) || jtCar(uid))) || null;   // (jtCar: a customer's car, on a call for Ray: 409-z-job-tow)
function hlT() {
  const T = SM3.on && CAREER && CAREER.hauler; if (!T) return null;
  if (T.on && !hlCar(T.on)) { T.on = null; T.at = SM3.gar || s3HomeId(); }   // (sold: the trailer stays outside the garage)
  if (T.load && !hlCar(T.load)) T.load = null;
  return T;
}
const hlLoad = () => { const T = hlT(); return T && T.load ? hlCar(T.load) : null; };
const hlKg = car => HL_KG + (car ? CARS[rosterOf(car).body].mass : 0);
const hlOn = () => { const T = hlT(); return T && CAREER_CAR && T.on === CAREER_CAR.uid && MAP_KIND === 'world' && EVT === null ? T : null; };   // (hitched to what you are driving)
const hlWeak = (truck, car) => { const c = hlLimit(truck), kg = hlKg(car); return c >= kg ? '' : c ? `Too heavy: that is ${hlOver(kg, c)}, and this pulls ${hlLb(c)}.${hlPackHint(truck, kg)}` : 'This has no tow hitch. It takes a truck or a big SUV.'; };

// ---- On the road
// The numbers physics reads: how far back the ball is, coupler to axles, the share of its weight on the hitch, what it
// takes from the brakes, its drag, and the speed it starts to sway at (lower the nearer the truck is to its limit)
function hlApply() {
  const T = hlOn(); if (!T) { S.trk = null; S.trailerKg = 0; return; }
  const car = hlLoad(), kg = hlKg(car), r = kg / CFG.mass, P = hlPack(CAREER_CAR);
  S.trailerKg = kg;
  S.trk = {kg, L: HL_L, pinU: hlBall(CFG.body), nose: 0.12, brake: 1 - 0.27 * Math.min(1.4, r), air: car ? 1.4 : 1.18, r, lim: 78 * Math.PI / 180,
    vSway: car ? clamp(40 - 12 * kg / Math.max(kg, hlLimit(CAREER_CAR)) - 2 * r + (1 - P.hold) * 5, 23, 38) : 40,
    hold: P.hold, sag: 0.013 * Math.min(1.3, r) * P.sag, cool: P.cool};   // (the tow package: hold on the shove and the sway, sag the tail's drop in radians, cool in C)
}
function hlSet(h) { S.trlH = h; const H = trailerHitch(), L = trlOf().L; S.trl = {x: H.x - Math.cos(h) * L, y: H.y - Math.sin(h) * L}; S.trSw = 0; }
// Each step with it on (from trailerStep): a swinging trailer shoves the truck's tail about. Under braking it pushes along
// its own line, in a bend it hangs to the outside, and past vSway any twitch grows into a sway until you slow down
function hlPull(dt, th) {
  const K = S.trk, v = S.v, rel = wrapA(th - S.h);
  if (Math.abs(v) < 1) { S.trSw = 0; return; }
  const push = K.kg * 0.3 * Math.max(0, -(S.ax || 0)) * Math.sign(v), side = push * Math.sin(rel) * K.hold;
  S.vy += (side / CFG.mass - 0.16 * K.r * v * S.r) * dt; S.r += K.pinU * side / CFG.Iz * dt;
  const over = Math.abs(v) - K.vSway;
  S.trSw = clamp((S.trSw || 0) + ((over > 0 ? 0.04 + over * 0.05 : -0.9) * (S.trSw || 0) + (over > 0 ? 0.004 + Math.abs(S.r) * 0.05 : 0)) * dt, 0, 0.45);
  S.trSwP = (S.trSwP || 0) + dt * 4.2;
  if (S.trSw > 0.002) S.r += Math.cos(S.trSwP) * S.trSw * 2.4 * Math.min(1.3, K.r) * K.hold * dt;
  if (S.trSw > 0.07 && !(S.t - S.trSwT < 6)) { S.trSwT = S.t; log('The trailer is swaying! Ease off and let it settle.', 'warn'); }
}
// (traffic behind you stops behind the trailer, not in it: 365)
const hlTail = c => S.trk && !WK.on && Math.cos(S.h - c.h) > 0.4 ? 8 : 0;

// ---- Where it is: {x, y, h} of the coupler (null: not out in the world)
function hlPose() {
  const T = hlT(); if (!T || !WORLD) return null;
  if (hlOn() && S.trk) { const H = trailerHitch(); return {x: H.x, y: H.y, h: S.trlH + (S.trSw || 0) * Math.sin(S.trSwP || 0), on: true}; }
  if (T.on) return hlParked(s3CarAt(hlCar(T.on)));
  return T.at ? hlParked(T.at) : {x: T.x, y: T.y, h: T.h};
}
const hlDir = (p, u, v = 0) => [p.x + Math.cos(p.h) * u - Math.sin(p.h) * v, p.y + Math.sin(p.h) * u + Math.cos(p.h) * v];
function hlClear(p) {
  if (spotBlocked(p.x, p.y, p.h, HL_TAIL, 0, 1.3)) return false;
  for (let u = HL_TAIL; u <= 0; u += 1) for (const v of [-1.3, 1.3]) { const [x, y] = hlDir(p, u, v), P = padAt(x, y); if (P) { const q = s3Local(P, x, y); if (P.blds.some(b => q.u > b[0] - 0.2 && q.u < b[1] + 0.2 && q.v > b[2] - 0.2 && q.v < b[3] + 0.2)) return false; } }
  return true;
}
// Beside a garage's yellow box, pointing out at the road
function hlParked(id) {
  const M = WORLD.hlPark || (WORLD.hlPark = {}); if (M[id]) return M[id];
  const P = (s3PadsOf() || []).find(q => q.id === id) || s3GarPlace(id); if (!P) return null;
  const Z = s3Zone(P), h = Math.atan2(-P.hx, P.hy), at = (u, v) => { const [x, y] = s3World(P, u, v); return {x, y, h}; };
  let best = null;
  for (const v of [Z.v1 - 7.6, Z.v0 - 1, Z.v0 - 4]) for (const u of [Z.u1 + 1.8, Z.u0 - 1.8, Z.u1 + 3, Z.u0 - 3]) if (!best) { const p = at(u, v); if (hlClear(p)) best = p; }
  return (M[id] = best || at(Z.u1 + 1.8, Z.v1 - 7.6));
}
// Out in the world again (from s3Spawn): hitched behind the car it belongs to, straight, or as you left it if you were on foot
function hlSpawn(foot) {
  hlApply(); HL.win = null; if (!S.trk) return;
  const T = hlT(); hlSet(foot && T.hd !== undefined ? T.hd : S.h);
}
const hlKeep = () => { const T = hlOn(); if (T && S.trk) T.hd = +S.trlH.toFixed(3); };   // (its angle, as you walk away from it)

function hlHitch(p) {
  const T = hlT(), car = hlLoad(), why = hlWeak(CAREER_CAR, car); if (why) { log(why, 'bad'); return; }
  if (barTier(CFG.body, CAREER_CAR.parts)) { log('The wheelie bar is in the way of the hitch. Take it off first.', 'bad'); return; }   // (097)
  T.on = CAREER_CAR.uid; delete T.x; delete T.y; delete T.h; delete T.at;
  hlApply(); hlSet(p.h); careerSave(); sfx('clunk');
  log(`Hitched up. ${car ? `The ${rosterOf(car).name} is on it: leave plenty of room to stop.` : 'Swing wide in the turns, it cuts the corner.'}`, 'ok');
}
function hlUnhitch() {
  const T = hlOn(), p = hlPose(); if (!T || !p) return;
  Object.assign(T, {on: null, x: +p.x.toFixed(2), y: +p.y.toFixed(2), h: +p.h.toFixed(4)}); delete T.hd; hlApply(); S.trl = null;
  careerSave(); sfx('clunk'); log('Unhitched. The trailer stands here until you come back for it: it is on your map.', 'ok');
}

// ---- Renting and buying one: a lot at each of two places, a spare trailer standing there and a box for the money
const HL_LOTS = [{id: 'mtow', name: 'Lomax Towing', u: 10.4, back: 12.6}, {id: 'storage', name: 'Cedar Self Storage', u: 30, back: 25}];   // (back: from the pad's back edge to the coupler)
function hlLots() {
  if (!WORLD || !WORLD.pads) return [];
  return WORLD.hlLots || (WORLD.hlLots = HL_LOTS.map(q => { const P = WORLD.pads.find(p => p.id === q.id); if (!P) return null; const [x, y] = s3World(P, q.u, P.v1 - q.back); return Object.assign({}, q, {P, x, y, h: Math.atan2(-P.hx, P.hy)}); }).filter(Boolean));
}
const hlSpare = q => { const p = hlPose(); return !p || Math.hypot(p.x - q.x, p.y - q.y) > 24; };   // (your own is not standing in its place)
const hlLotAt = (x, y, m) => hlLots().find(q => { const [cx, cy] = hlDir(q, -2); return Math.hypot(cx - x, cy - y) < m; }) || null;
function hlDesk(q) {
  const T = hlT(), p = hlPose(), here = p && Math.hypot(p.x - q.x, p.y - q.y) < 45, m = CAREER.money, cap = hlLimit(CAREER_CAR), pack = CAREER_CAR && hlTows(CFG.body) ? tierOf((CAREER_CAR.parts || {}).tow) : 3;
  const btn = (k, t, off) => `<button type="button" class="cr-btn" data-s3mt="hl-${k}"${off ? ' disabled' : ''}>${off || t}</button>`, need = c => m < c ? `Need ${fmt$(c - m)} more` : '';
  const rows = [];
  if (!T) rows.push(btn('rent', `Rent it · ${fmt$(HL_RENT)} a day`, need(HL_RENT)), btn('buy', `Buy one · ${fmt$(HL_PRICE)}`, need(HL_PRICE)));
  else if (!T.own) rows.push(btn('return', `Bring it back${T.owed ? ` · pay ${fmt$(T.owed)}` : ''}`, T.load ? 'Unload the car first' : !here ? 'Your trailer is not here' : need(T.owed || 0)), btn('buy', `Buy it · ${fmt$(HL_PRICE + (T.owed || 0))}`, need(HL_PRICE + (T.owed || 0))));
  else rows.push(btn('sell', `Sell yours back · ${fmt$(HL_BACK)}`, T.load ? 'Unload the car first' : !here ? 'Your trailer is not here' : ''));
  HL.lot = q;
  s3MeetOpen('Car trailers', `<p>An open car hauler with two axles, a winch and ramps. It carries anything up to 18 feet long.</p>
    <p>${!T ? `Rent is ${fmt$(HL_RENT)} now and ${fmt$(HL_RENT)} each morning until you bring it back here or to ${q.id === 'mtow' ? 'Cedar Self Storage' : 'Lomax Towing'}.` : T.own ? 'You own one.' : `You have one on rent since ${s3Date(T.day)}.`} ${cap ? `Your ${rosterOf(CAREER_CAR).name} can pull ${hlLb(cap)}. The empty trailer is ${hlLb(HL_KG)}, and a small car adds about 2,100 lb.${pack < 3 ? ` A full tow package, a part from CrankCase, takes it to ${hlLb(hlCap(CFG.body) * PART_TIERS.tow.tiers[3].tow)}.` : ''}` : 'It takes a truck or a big SUV to pull it.'}</p>
    <div class="cr-row" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">${rows.join('')}</div><p class="sub">You have ${fmt$(m)}.</p>`, 'Done', s3MeetClose);
  $('overlay').querySelector('.lbl').textContent = q.name;
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3mt^="hl-"]'); if (!b || b.disabled || !SM3.on || !SM3.talk || !HL.lot) return;
  const k = b.dataset.s3mt.slice(3), q = HL.lot, T = hlT(); s3MeetClose(); if (copsSayNo()) return;
  const stand = {on: null, load: null, owed: 0, day: CAREER.day, x: +q.x.toFixed(2), y: +q.y.toFixed(2), h: q.h};
  if (k === 'rent' && !T && CAREER.money >= HL_RENT) { CAREER.money -= HL_RENT; CAREER.hauler = Object.assign({own: false}, stand); log('The trailer is yours until you bring it back. Back up to it to hitch it.', 'ok'); }
  else if (k === 'buy' && !(T && T.own)) {
    const c = HL_PRICE + ((T && T.owed) || 0); if (CAREER.money < c) return;
    CAREER.money -= c; if (T) { T.own = true; T.owed = 0; } else CAREER.hauler = Object.assign({own: true}, stand);
    log(`It's yours to keep.${T ? '' : ' Back up to it to hitch it.'}`, 'ok');
  } else if ((k === 'return' || k === 'sell') && T && !T.load && T.own === (k === 'sell')) {
    if (k === 'sell') CAREER.money += HL_BACK; else { if (CAREER.money < (T.owed || 0)) return; CAREER.money -= T.owed || 0; }
    CAREER.hauler = null; hlApply(); S.trl = null; log(k === 'sell' ? `Sold back for ${fmt$(HL_BACK)}.` : 'Trailer returned.', 'ok');
  } else return;
  sfx('ding'); careerSave();
});
// The rent, each morning (from s3EndDay). Broke, with nothing on it: they come and get it
function hlDay() {
  const T = hlT(); if (!T || T.own) return [];
  if (CAREER.money >= HL_RENT) { CAREER.money -= HL_RENT; return [`Trailer rent: ${fmt$(HL_RENT)}.`]; }
  if (!T.load) { CAREER.hauler = null; return ['You could not pay for the trailer, so Ray came and took it back.']; }
  T.owed = (T.owed || 0) + HL_RENT; return [`You owe ${fmt$(T.owed)} for the trailer.`];
}

// ---- Cars waiting where you bought them, as things that stand in the world
function hlWaits() {
  if (!WORLD || !WORLD.pads || !SM3.on) return [];
  const L = dcWaiting(), J = jtWait(), jobs = J && !(HL.win && HL.win.o === J) ? [J] : []; if (!L.length) return jobs;   // (J: a customer's car: 409-z-job-tow)
  const M = WORLD.hlWait || (WORLD.hlWait = {});
  return L.map(car => {
    if (M[car.uid]) return M[car.uid];
    const body = rosterOf(car).body, f = wkFoot(body), p = s3MeetPlace(car.spot, f); if (!p) return null;
    return (M[car.uid] = {car, body, x: p.x, y: p.y, h: p.h, hx: Math.cos(p.h), hy: Math.sin(p.h), u0: f.u0, u1: f.u1, w: f.w});
  }).filter(o => o && hlCar(o.car.uid) === o.car && (!HL.win || HL.win.o !== o)).concat(jobs);
}
// The waiting car behind the empty trailer, near enough for the cable
function hlReach() {
  const T = hlOn(), p = T && !T.load && !HL.win && hlPose(); if (!p) return null;
  const [x, y] = hlDir(p, HL_TAIL); let best = null, bd = 11;
  for (const o of hlWaits()) { const d = Math.hypot(o.x - x, o.y - y) - (o.car.find ? 13 : o.job ? JT_FAR : 0); if (d < bd) { bd = d; best = o; } }   // (out of a barn: the cable is run all the way in, so nobody has to back 40 m up a lane)
  return best;
}
function hlWinch(o) {
  if (copsSayNo()) return;
  const why = hlWeak(CAREER_CAR, o.car); if (why) { log(why, 'bad'); return; }
  const p = hlPose(); HL.win = {o, t: 0, tick: 0, flip: Math.abs(wrapA(o.h - p.h)) > Math.PI / 2};
  S.v = 0; log(`Winching the ${rosterOf(o.car).name} on. Stay where you are.`);
}
const hlSpotU = (body, flip) => { const f = wkFoot(body), mid = (f.u0 + f.u1) / 2; return HL_SPOT - (flip ? -mid : mid); };
// Once a frame out in the world (from frameBody, driving or on foot)
function hlFrame(dt) {
  const W = HL.win; if (!W) return;
  if (W.out) return jtRoll2(dt);   // (a customer's car, coming off)
  const T = hlOn();
  if (!T || T.load || Math.abs(S.v) > 0.6 || W.o.car.at !== 'tow') { HL.win = null; if (T) log('The cable goes slack. Stop, and try again.', 'warn'); return; }
  W.t += dt; W.tick -= dt;
  if (W.tick <= 0 && AU) { W.tick = 0.13; burst(0.014, 1500 + Math.random() * 500, 4, 0.12, 'bandpass'); }
  if (W.t < HL_WINCH) return;
  const c = W.o.car; HL.win = null; delete c.spot; T.load = c.uid; T.flip = W.flip;
  hlApply(); careerSave(); sfx('clunk');
  if (c.uid === 'tow') return jtLoaded();
  log(`The ${rosterOf(c).name} is on and strapped down. Take it to a garage with a space, or to Bill.`, 'ok');
}
// Where the car on the trailer (or on its way up) is: a pose for drawOther's RIDE, held on the deck
function hlCarPose(p, body, flip, W) {
  let G; drawPosed(() => { G = groundPlane('hauler18'); }, p.x, p.y, p.h);
  const at = (lu, z, dz) => { const [x, y] = hlDir(p, lu), s = flip ? -1 : 1; return {x, y, h: p.h + (flip ? Math.PI : 0), ride: {oz: G.oz + G.gu * lu + z, gu: s * (G.gu + dz), gv: s * G.gv, held: true}}; };
  const top = hlSpotU(body, flip); if (!W) return at(top, HL_DECK, 0);
  const f = wkFoot(body), half = (f.u1 - f.u0) / 2, lu1 = HL_TAIL - half - 2.2, k = W.t / HL_WINCH;
  if (k < 0.35) {   // dragged round to behind the ramps, on the ground
    const e = smooth01(0, 0.35, k), [x, y] = hlDir(p, lu1), h1 = p.h + (flip ? Math.PI : 0);
    const u = (W.o.x - p.x) * Math.cos(p.h) + (W.o.y - p.y) * Math.sin(p.h), q = u > -2 ? 4.6 * Math.sin(Math.PI * Math.pow(e, 0.8)) : 0;   // (the truck stands between them: round its side)
    return {x: W.o.x + (x - W.o.x) * e - Math.sin(p.h) * q, y: W.o.y + (y - W.o.y) * e + Math.cos(p.h) * q, h: W.o.h + wrapA(h1 - W.o.h) * e, ride: null};
  }
  const lu = lu1 + (top - lu1) * clamp((k - 0.35) / 0.62, 0, 1), a = HL_TAIL - 1.6, b = HL_TAIL + 1.3, z = u => HL_DECK * smooth01(a, b, u);
  return at(lu, z(lu), (z(lu + 0.3) - z(lu - 0.3)) / 0.6);
}

// ---- What T does at the wheel, and E on foot: {say, run}, or null
function hlDrive() {
  if (!SM3.on || EVT !== null || MAP_KIND !== 'world' || HL.win || WK.on || Math.abs(S.v) > 0.8) return null;
  const J = jtAct(); if (J) return J;   // (unloading a customer's car)
  const T = hlT(), p = T && T.on !== CAREER_CAR.uid ? hlPose() : null;
  if (p && hlCap(CFG.body)) {
    const [bx, by] = [S.x + Math.cos(S.h) * hlBall(CFG.body), S.y + Math.sin(S.h) * hlBall(CFG.body)], d = Math.hypot(bx - p.x, by - p.y), a = Math.abs(wrapA(S.h - p.h));
    if (d < 1.4 && a < 1.1) return {say: 'hitch the trailer', run: () => copsSayNo() || hlHitch(p)};
  }
  const o = hlReach(); if (o) return {say: `winch the ${rosterOf(o.car).name} onto the trailer`, run: () => hlWinch(o)};
  const q = !s3ZoneHere() && hlLotAt(S.x, S.y, 10); return q ? {say: 'car trailers, to rent or buy', run: () => hlDesk(q)} : null;
}
function hlFoot() {
  if (!SM3.on || !WK.on || HL.win) return null;
  const T = hlT(), p = T && hlPose(), near = (x, y) => Math.hypot(WK.x - x, WK.y - y);
  if (p && near(p.x, p.y) < 1.5) {
    if (p.on) return {say: 'unhitch the trailer', run: () => copsSayNo() || hlUnhitch()};
    const bx = S.x + Math.cos(S.h) * hlBall(CFG.body), by = S.y + Math.sin(S.h) * hlBall(CFG.body);
    if (hlCap(CFG.body) && Math.hypot(bx - p.x, by - p.y) < 2.8 && Math.abs(wrapA(S.h - p.h)) < 1.1) return {say: 'pull the trailer onto the hitch', run: () => copsSayNo() || hlHitch(p)};
  }
  const J = jtFoot(); if (J) return J;
  const o = hlWaits().find(q => near(q.x, q.y) < 4.2 && Math.abs(wrapA(Math.atan2(q.y - WK.y, q.x - WK.x) - WK.yaw)) < 1);
  if (o) return hlReach() === o ? {say: `winch the ${rosterOf(o.car).name} onto the trailer`, run: () => hlWinch(o)} : o.job ? {say: `the ${rosterOf(o.car).name}`, run: jtTalk} : {say: `getting the ${rosterOf(o.car).name} home`, run: () => copsSayNo() || dcSoldTalk(o.car)};
  const q = hlLotAt(WK.x, WK.y, 5); return q ? {say: 'car trailers, to rent or buy', run: () => hlDesk(q)} : null;
}
const hlUse = () => { const A = WK.on ? hlFoot() : hlDrive(); if (!A) return false; A.run(); return true; };
function hlPrompt() {
  if (HL.win) return HL.win.out ? `Rolling it off: ${Math.round((1 - HL.win.t / HL_WINCH) * 100)}%` : `Winching it on: ${Math.round(HL.win.t / HL_WINCH * 100)}%`;
  const A = WK.on ? hlFoot() : hlDrive(), G = hlAim();
  if (A && !(G && A.say.startsWith('car trailers'))) return WK.on ? padRoom('E: ' + A.say) : kt('{k:enter}: ' + A.say);
  return G ? `Back up to the trailer: ${G.d.toFixed(1)} m${Math.abs(G.off) > 0.5 ? `, ${Math.abs(G.off).toFixed(1)} m too far ${G.off > 0 ? 'right' : 'left'}` : ''}` : null;
}
// Backing up to your trailer: how far the ball is from the coupler, and how far to the side
function hlAim() {
  if (!SM3.on || WK.on || !hlCap(CFG.body) || EVT !== null || MAP_KIND !== 'world' || Math.abs(S.v) > 4) return null;
  const T = hlT(), p = T && T.on !== CAREER_CAR.uid ? hlPose() : null; if (!p) return null;
  const bx = S.x + Math.cos(S.h) * hlBall(CFG.body), by = S.y + Math.sin(S.h) * hlBall(CFG.body), d = Math.hypot(bx - p.x, by - p.y);
  if (d > 9 || Math.abs(wrapA(S.h - p.h)) > 1.1) return null;
  return {d, off: -Math.sin(p.h) * (bx - p.x) + Math.cos(p.h) * (by - p.y)};
}
// The chase camera draws back and up with it on, or while backing up to it, so the trailer is in the picture (0 to 1: 100)
function hlCam(dt) {
  const aim = S.trk || (CAREER_CAR && CAREER && CAREER.hauler && hlAim()) ? 1 : 0;
  return HL.cam = dt > 0 ? (HL.cam || 0) + (aim - (HL.cam || 0)) * (1 - Math.exp(-dt / 0.5)) : aim;
}

// ---- Garages and Bill's
// Stopping in a yellow box with a car on (from s3GarGo): it rolls into a space, if there is one. The line to show, or ''
function hlUnload(id) {
  const T = hlOn(), c = T && hlLoad(); if (!c) return '';
  if (c.uid === 'tow') return `The customer's ${rosterOf(c).name} stays on the trailer.`;   // (never into a garage of yours)
  if (s3GarFree(id, s3IsBike(c)) <= 0) return `No space in here for the ${rosterOf(c).name}: it stays on the trailer.`;
  T.load = null; T.flip = false; c.at = id; if (!CAREER.current && !c.nr) CAREER.current = c.uid;
  hlApply(); careerSave(); return `The ${rosterOf(c).name} is off the trailer.`;
}
// In a garage: a dead car onto the trailer waiting outside (to take it to Bill). E on the car
function hlGarLoad(car) {
  const T = hlT(), on = T && T.on && hlCar(T.on), here = on && ((SM3.out && SM3.out.car === on) || s3CarAt(on) === s3GarIn());
  const say = t => { GW.msg = t; GW.msgT = 5; };
  if (!here || T.load) return say(car.nr.known ? `It doesn't run: ${DC_FAULTS[car.nr.k].name.toLowerCase()}. Press R to work on it.` : "It doesn't run. Press R to find out why.");
  const why = hlWeak(on, car); if (why) return say(why);
  T.load = car.uid; T.flip = false; car.at = 'tow'; careerSave(); s3GarAgain();
  say(`The ${rosterOf(car).name} is on the trailer, behind the ${rosterOf(on).name}.`);
}

// ---- Drawing
function hlDraw(items, dist) {
  if (!SM3.on) return;
  const one = (p, paint) => { const [x, y] = hlDir(p, -3.6), d = dist(x, y); if (d < 300) glcItem(items, d, x, y, () => { PARKED_CAR = p.on ? false : 'empty'; drawOther('hauler18', p.x, p.y, p.h, paint); PARKED_CAR = false; }); return d; };
  const car = (c, x, y, h, ride, near = 0) => { const d = dist(x, y); if (d > 300) return; const b = rosterOf(c).body, o = {body: b, x, y, h, dents: c.dents, dentRun: S.dentRun};
    glcItem(items, d - near, x, y, () => { const n = NIGHT_K; if (n === null && c.spot && c.find) NIGHT_K = BF_DIM; PARKED_CAR = 'empty'; WEAR_CAR = c; DENT_CAR = o; RIDE = ride; drawOther(b, x, y, h, rustPaint(paintOf(c), c.rust)); RIDE = null; WEAR_CAR = null; PARKED_CAR = false; NIGHT_K = n; }); };
  for (const q of hlLots()) if (hlSpare(q)) { one(q, '#d8692a'); }
  for (const q of hlLots()) if (dist(q.x, q.y) < 160) { const [x, y] = hlDir(q, 1.2, 2.1), cp = {x, y, hx: Math.cos(q.h), hy: Math.sin(q.h)};   // a sign and a key box on a post
    glcItem(items, dist(x, y), x, y, () => { const B = (a, b, c, e, z0, z1, col) => drawBox(cp, a, b, c, e, z0, z1, col, col, col, null); B(-0.04, 0.04, -0.04, 0.04, 0, 1.9, '#8c8f93'); B(-0.05, 0.05, -0.5, 0.5, 1.35, 1.95, '#d8692a'); B(0.05, 0.065, -0.36, 0.36, 1.68, 1.82, '#f4f1e8'); B(0.05, 0.065, -0.22, 0.22, 1.45, 1.57, '#f4f1e8'); B(0.04, 0.16, -0.12, 0.12, 0.95, 1.2, '#3a5a8a'); }); }
  for (const o of hlWaits()) if (GLC.on || !o.car.find) car(o.car, o.x, o.y, o.h, null);   // (in a barn on Classic: drawn between its walls, bfItems)
  jtDraw(items, dist, car);   // (a call for Ray: its driver, the marker, where to unload)
  const T = hlT(), p = hlPose(); if (!T || !p) return;
  one(p, T.own ? '#4a5a6a' : '#d8692a');
  const c = hlLoad(), W = HL.win;
  if (c || W) { const b = rosterOf(c || W.o.car).body, q = hlCarPose(p, b, W ? W.flip : T.flip, W); car(c || W.o.car, q.x, q.y, q.h, q.ride, 0.6); }
  if (W) { const cp = {x: p.x, y: p.y, hx: Math.cos(p.h), hy: Math.sin(p.h)}, [x, y] = hlDir(p, HL_TAIL - 1);   // the ramps down
    glcItem(items, dist(x, y) - 0.3, x, y, () => { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) drawBox(cp, HL_TAIL - 0.36 * (i + 1), HL_TAIL - 0.36 * i, Math.min(s * 0.5, s * 0.92), Math.max(s * 0.5, s * 0.92), 0, HL_DECK * (1 - (i + 0.8) / 5), '#5a5d60', '#74777a', '#5a5d60', null); }); }
}
// Solid: the standing trailer's deck and the waiting cars, for your car and on foot
function hlSolids() {
  const L = hlWaits().slice(), add = p => L.push({x: p.x, y: p.y, hx: Math.cos(p.h), hy: Math.sin(p.h), u0: HL_TAIL, u1: -1.35, w: 1.25}), p = hlPose();
  if (JT.left) L.push(JT.left);
  if (p && !p.on) add(p); for (const q of hlLots()) if (hlSpare(q)) add(q);
  return L;
}
function hlStep() {   // (from s3WorldStep, driving)
  if (!SM3.on || EVT !== null || (S.hz || 0) > 1.2) return;
  for (const o of hlSolids()) if (Math.abs(S.x - o.x) < 13 && Math.abs(S.y - o.y) < 13) for (const e of [1.55, -1.55]) tlPushOut(o, S.x + Math.cos(S.h) * e, S.y + Math.sin(S.h) * e, e, true);
}
function hlWalk(x, y) {   // (from wkCollide)
  if (!SM3.on) return [x, y];
  const L = hlSolids(), p = hlPose(); if (p && p.on) L.push({x: p.x, y: p.y, hx: Math.cos(p.h), hy: Math.sin(p.h), u0: HL_TAIL, u1: -1.35, w: 1.25});
  for (const o of L) if (Math.abs(x - o.x) < 13 && Math.abs(y - o.y) < 13) { const q = wkPushRect(x, y, o.x, o.y, o.hx, o.hy, o.u0, o.u1, -o.w, o.w); if (q) [x, y] = q; }
  return [x, y];
}

// ---- On the maps: the lots, your trailer when it stands somewhere, the cars waiting
const HL_COL = '#d8692a';
function hlMark(x, y, r, t) {
  ctx.fillStyle = HL_COL; ctx.strokeStyle = '#1a0d05'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a0d05'; ctx.font = `700 ${Math.round(r * 1.6)}px "Barlow Condensed", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(t, x, y + r * 0.58);
}
function hlMarks() {
  if (!SM3.on || !WORLD || !WORLD.pads) return [];
  const out = hlWaits().filter(o => !o.job).map(o => ({id: 'wait:' + o.car.uid, name: `Your ${carTitle(o.car)}`, cat: 'meet', x: o.x, y: o.y, sub: 'Waiting for a tow', t: 'C'})), p = hlPose();
  if (p && !p.on) out.push({id: 'trailer', name: hlT().own ? 'Your trailer' : 'Your rented trailer', cat: 'meet', x: p.x, y: p.y, sub: hlLoad() ? `With the ${rosterOf(hlLoad()).name} on it` : 'Back a truck up to it', t: 'T'});
  return out.concat(jtMarks());
}
function hlMini(x0, y0, size, k) {
  ctx.save(); for (const m of hlMarks()) hlMark(clamp(x0 + size / 2 + (m.x - S.x) * k, x0 + 7, x0 + size - 7), clamp(y0 + size / 2 + (m.y - S.y) * k, y0 + 7, y0 + size - 7), 5.5, m.t); ctx.restore();
}
addMapIcons(() => hlMarks().concat(SM3.on ? hlLots().map(q => ({id: 'hl:' + q.id, name: `Car trailers, ${q.name}`, cat: 'shop', x: q.x, y: q.y, sub: `${fmt$(HL_RENT)} a day, or ${fmt$(HL_PRICE)}`, t: 'T'})) : []).map(m => Object.assign(m, {draw: (x, y, r) => hlMark(x, y, r * 0.9, m.t)})));
addTravelBlock(() => HL.win ? 'Not while the winch is running.' : null);
// What Bill puts on his lift: the car on the trailer, if there is one behind what you came in
const hlOnTrailer = out => { const T = hlT(), c = hlLoad(); return c && c.uid !== 'tow' && out && T.on === out.uid ? c : out; };
// Is the empty trailer here, in or outside the garage you are in? (for the line on a dead car)
const hlBy = () => { const T = hlT(), on = T && T.on && hlCar(T.on); return !!on && !T.load && ((SM3.out && SM3.out.car === on) || s3CarAt(on) === s3GarIn()); };
