/* ---------- street racing in Midnight City ---------- */
// After dark in the open world's Midnight City a few people are out to race (2026-12-30). Pull up beside one, sound the horn
// or flash the headlights, agree on a stake and go on their third honk: light to light down the street you are on, or a
// run through the streets to a named place, first one there. No tent, no entry, no class. For money in the story; just
// for fun everywhere else.
//
// The racers are cars in the city's own traffic (S.ntr, 180), marked sr, so the traffic code draws, lights and sounds them;
// trafficStep leaves their driving to srDrive here. They pull as the same car does for you (rivalPullNow, 401), corner on
// aiLatG and pick lanes with nightAi, as in a Midnight City race, but nothing holds them near you: no help, no holding back.
//
// The stake leaves your pocket at the start (CAREER.street.pot) and twice it comes back if you win. So closing the page or
// driving off halfway loses it, and nobody has to be there to take it. The sheriff turning up ends the race: all bets off.
const SR_LEAD = 3.4;             // the three honks: seconds from "yes" to go
const SR_NIGHT = 4;              // challengers who will race you for money in one night, besides one regular
const SR_CALL = {light: 0.15, run: 0.35};   // how likely it is that somebody calls the sheriff
const SR_STAKES = [0, [50, 100], [100, 200], [200, 400], [300, 600]];   // an ordinary challenger's, by their car's tier
const SR_GLOW = [[199, 90, 255], [60, 200, 255], [255, 60, 130], [90, 255, 140]];
const SR = {s: null, cars: [], race: null, ask: null, hail: null, toast: null, told: false, t: 0, K: null, night: null};
// The regulars, met one at a time: beat one for money and the next hears about it
const SR_REGS = [
  {key: 'nando', name: 'Nando Ruiz', body: 'civic88', paint: '#d8b62a', stake: 150, skill: 0.84, hi: "First time out here? Don't be shy. It's only money.", won: "Little car, big heart. Pay the man.", lost: "Okay, okay. Tasha's going to want to hear about you."},
  {key: 'tasha', name: 'Tasha Boone', body: 'integra97', paint: '#f2f2ee', stake: 300, skill: 0.88, hi: "Nando says you got lucky. I say show me.", won: "Eight and a half thousand rpm. You should try it.", lost: "Huh. Lou owes me lunch. Go find him, he's slower to leave and harder to catch."},
  {key: 'lou', name: 'Big Lou Ferris', nick: 'Big Lou', body: 'gn87', paint: '#17171a', stake: 600, skill: 0.88, hi: "It's black, it's a Buick, and it's rude. Still want to?", won: "Boost, baby. Drive safe.", lost: "Well, I'll be. There's a lady in a gray sedan you should not underestimate."},
  {key: 'adler', name: 'Mrs. Adler', nick: 'Mrs. Adler', body: 'jzx100', paint: '#9aa0a4', stake: 1000, skill: 0.92, hi: "Good evening, dear. I only have until the laundry is done.", won: "Seat belt on, dear? Good. Good night.", lost: "Lovely. Do say hello to Kaz. He pretends not to know me."},
  {key: 'kaz', name: 'Kaz Mori', body: 'r34', paint: '#1f3f9a', stake: 1500, skill: 0.93, hi: "Four wheels drive, four wheels steer. I'm just along for the ride.", won: "The car did that. I only held on.", lost: "Nice. One person left out here you haven't met. You'll hear it first."},
  {key: 'sable', name: 'Sable', body: 'viper96', paint: '#0f0f12', stake: 2500, skill: 0.95, hi: "I was wondering when you'd turn up.", won: "Come back when it's faster.", lost: "Then it's your city. For tonight."}
];
const SR_NAMES = ['Dre', 'Mika', 'Roach', 'Jules', 'Tito', 'Cass', 'Bo', 'Neon Pete', 'Imani', 'Skids', 'Wes', 'Lena', 'Ox', 'Paulie'];
const SR_SAYS = {
  hi: ["You want to go, or are you just looking?", "Nice night for it.", "I saw you coming two lights back.", "That thing run, or is it just loud?", "Quick one. I've got work at six."],
  won: ["Thanks for the gas money.", "Any time. I mean it. Any time.", "See you at the next light."], lost: ["Where did THAT come from?", "Fair and square. Here.", "I missed third. You saw me miss third."],
  cops: ["Cops! Every man for himself!", "Lights! Bet's off, go, go!"], twice: "We've done this tonight. Find somebody else.", go: ["Third honk, we go.", "On three."]
};
// The places a run can end: near this point of the city's route
const SR_PLACES = [['the first overpass', 450, 0], ['the cross street overpass', 750, 110], ['the mouth of the tunnel', 640, 420], ['the far end of the tunnel', 925, 420], ['the highway on-ramp', 1000, 600],
  ['the top of the highway', 400, 780], ['the bottom of the off-ramp', -170, 220], ['the west end of town', -50, 60]];

// ---- When and where
const srNight = () => MAP_KIND === 'world' && !MP && !ogOn() && LESSON === null && EVT === null && RACE === null && nightDark() >= 0.95;
const srMoney = () => SM3.on && !!CAREER;
const srBook = () => CAREER.street || (CAREER.street = {reg: 0, won: 0, lost: 0, cash: 0, day: 0, n: 0, met: 0});   // (in the story's save; an older one gets it here)
// Tonight's count of races: by the story's day (it turns over at 6 am), or for this drive
function srTonight() {
  if (!srMoney()) return SR.night && SR.night.s === S ? SR.night : (SR.night = {s: S, n: 0, met: 0});
  const B = srBook(); if (B.day !== CAREER.day) { B.day = CAREER.day; B.n = 0; B.met = 0; }
  return B;
}
// The city's route, worked out once: its bends, the length of the straight ahead of each point, and the places by name.
// In the city's own frame, like everything here called from withRegion
function srRoute() {
  if (SR.K && SR.K.W === WORLD) return SR.K;
  const L = ROUTE_LEN, k = buildKappa(), n = k.length, st = new Float32Array(n); let run = 0;
  for (let i = n * 2 - 1; i >= 0; i--) { run = k[i % n] > 0.004 ? 0 : run + 2; if (i < n) st[i] = run; }
  const K = SR.K = {W: WORLD, L, k, st, straight: u => st[Math.floor((((u % L) + L) % L) / 2) % n]};
  K.places = SR_PLACES.map(([name, x, y]) => ({name, u: nearestArc(x, y)}));
  K.spots = []; K.long = [];   // (where they stand at the curb; long: room for light to light too)
  for (let u = 0; u < L; u += 24) if (!nightOneWay(u) && nightHw(u) > 7 && nightHw(u + 40) > 7 && K.straight(u - 12) > 70) { K.spots.push(u); if (srSprint(u)) K.long.push(u); }
  return K;
}
// Light to light from u: a quarter mile, or what the street leaves room for with the braking after it (0: too short)
function srSprint(u) { if (nightOneWay(u) || nightOneWay(u + 200)) return 0; const d = Math.min(402, SR.K.straight(u) - 110); return d >= 200 ? d : 0; }
function srRunTo(a) {   // a named place 0.6 to 1.8 miles on, the same one for as long as this racer is about
  if (a.to) return a.to;
  const K = SR.K, L = K.L, far = K.places.map(p => ({name: p.name, d: ((p.u - a.u) % L + L) % L})).filter(p => p.d > 950 && p.d < 2900);
  return (a.to = far[Math.floor(Math.random() * far.length)] || {name: 'the west end of town', d: 1600});
}
const srDist = m => UNITS === 'mph' ? m < 320 ? `${Math.round(m * 3.28084 / 50) * 50} ft` : `${(m / 1609.34).toFixed(m < 1000 ? 2 : 1)} mi` : m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;

// ---- The racers
// Your power for your weight, for picking someone about as quick (as the drags do)
function srPace() {
  if (srMoney() && CAREER_CAR) return carHp(CAREER_CAR) / CFG.mass;
  const e = TT_USED && TT_USED.mods && ENGINES[TT_USED.mods.engine], r = ROSTER.find(q => q.body === CFG.body);
  return ((e && e.hp) || (r && r.hp) || 150) / CFG.mass;
}
function srPick() {
  const w = srPace(), ok = r => CARS[r.body] && !r.special && !r.noAI && s3Four(r.body) && !CARS[r.body].electric && !SUVS.includes(r.body) && !NIGHT_TRAFFIC_CARS.includes(r.body) && !SR.cars.some(a => a.body === r.body) && r.kg <= 1950;
  const all = ROSTER.filter(ok), near = all.filter(r => { const q = r.hp / r.kg / w; return q > 0.86 && q < 1.16; });
  if (near.length) return near[Math.floor(Math.random() * near.length)];
  return all.sort((a, b) => Math.abs(a.hp / a.kg - w) - Math.abs(b.hp / b.kg - w))[Math.floor(Math.random() * 3)];
}
function srCar(reg) {
  const r = reg ? ROSTER.find(q => q.body === reg.body) : srPick(), C = CARS[r.body], skill = reg ? reg.skill : 0.8 + Math.random() * 0.1;
  const mu = C.grip ? C.grip[0] : 0.95, paints = PAINTS.filter(q => q[1]), used = SR.cars.map(a => a.name), names = SR_NAMES.filter(n => !used.includes(n));
  return {sr: true, reg: reg || null, name: reg ? reg.nick || reg.name.split(' ')[0] : names[Math.floor(Math.random() * names.length)], r, body: r.body, paint: reg ? reg.paint : Math.random() < 0.5 ? r.paint : paints[Math.floor(Math.random() * paints.length)][1],
    stakes: reg ? null : SR_STAKES[clamp(r.tier, 1, 4)], skill, q: rivalPull(r.body), power: 1, kg: C.mass, dry: {latG: aiLatG(C, mu, skill), brk: 7 * mu * skill}, road: 1, latG: 1, brk: 1, react: 0.2 + Math.random() * 0.3 * (1.1 - skill) * 3,
    drag: C.dragMul || 1, vTop: C.redline * Math.PI / 30 * C.r / (C.ratios[Object.keys(C.ratios).length - 1] * C.fd), glow: SR_GLOW[SR.cars.length % SR_GLOW.length],
    // (and what the traffic code reads of any car)
    u: 0, dir: 1, lat: 5.6, laneT: 5.6, latT: 5.6, home: 5.6, v: 0, vPrev: 0, cruise: 10, vT: 10, latV: 0, wob: 0, hit: 0, ev: 9, modeT: 0, blink: 0, blinkT: 0, wreck: null, d: 999, mode: 'wait', t: 20 + Math.random() * 40, va: 99, vaT: 0, done: false};
}
const srCurb = u => Math.max(1.6, Math.min(nightHw(u), nightHw(u + 10)) - 1.45);
// Somebody new, at the curb or on the move, out of your sight (first: the city is only now coming into range)
function srSpawn(first) {
  const N = srTonight(), B = srMoney() ? srBook() : {reg: 0}, K = srRoute();
  let reg = null;
  if (!N.met && !SR.cars.some(a => a.reg)) reg = SR_REGS[B.reg < SR_REGS.length ? B.reg : Math.floor(Math.random() * SR_REGS.length)];
  if (!reg && N.n + SR.cars.filter(a => !a.reg && !a.done).length >= SR_NIGHT) return;
  for (let k = 0; k < 12; k++) {
    const from = reg || Math.random() < 0.65 ? K.long : K.spots, u = from[Math.floor(Math.random() * from.length)], p = routePose(u, srCurb(u)), d = Math.hypot(p.x - S.x, p.y - S.y);
    if (d < (first ? 90 : 260) || S.ntr.some(t => !t.wreck && Math.abs(wrapGap(t.u - u, K.L)) < (t.sr ? 80 : 12) && t.lat > 0)) continue;
    const a = srCar(reg); a.u = u; a.lat = a.latT = a.laneT = srCurb(u); srPose(a);
    SR.cars.push(a); S.ntr.push(a); return;
  }
}
function srDrop(a) { SR.cars = SR.cars.filter(q => q !== a); if (S.ntr) S.ntr = S.ntr.filter(q => q !== a); if (SR.hail === a) SR.hail = null; }
function srPose(a) {
  const p = routePose(((a.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, a.lat);
  a.x = p.x; a.y = p.y; a.hx = p.dx; a.hy = p.dy; a.h = Math.atan2(p.dy, p.dx) + (a.nose || 0) + (a.yaw || 0);
}

// ---- Driving
// What 180's and 400's rival code reads as the race: this car alone, and you
function srWith(a, fn) {
  const was = RX, P = SR.me;
  RX = {L: ROUTE_LEN, ais: [a], prog: a.u + wrapGap(P.u - a.u, ROUTE_LEN), lat: P.lat, done: P.foot || Math.abs(P.lat) > 12 ? 1 : null, t: 0, hits: 0};
  try { return fn(); } finally { RX = was; }
}
function srDrive(a, dt) {
  const K = SR.K, L = K.L, P = SR.me, racing = a.mode === 'race' && SR.race.t >= a.react, fast = a.mode === 'race';
  a.vPrev = a.v; a.hit = Math.max(0, a.hit - dt); a.blinkT = Math.max(0, a.blinkT - dt);
  const loose = !!a.kn;   // (knocked loose by you: 401-rival-knock.js)
  if ((a.vaT -= dt) <= 0) {   // the fastest it can be going here and still make every bend ahead (as aiStep, ten times a second)
    const w = wxHold(); a.road = w; a.latG = a.dry.latG * w; a.brk = a.brk0 = a.dry.brk * w; if (a.bk) a.brk *= rivalBite(brakeSpec(a.body), a.bk);   // (what the road gives now: it follows the weather)
    a.vaT = 0.1; a.va = 99; const g = fast ? a.latG : Math.min(4, a.latG);
    for (let d = 0; d <= 200; d += 5) { const k = K.k[Math.floor((((a.u + d) % L) + L) % L / 2)] || 0; if (k > 1e-4) a.va = Math.min(a.va, Math.sqrt(g / k + 2 * a.brk * Math.max(0, d - 4))); }
  }
  let acc;
  if (loose) a.latT = a.lat;
  else if (racing) {
    if ((a.drT = (a.drT || 0) - dt) <= 0) { a.drT = 0.05; a.towT = srWith(a, () => draftFor(draftField(), a)); }   // (your slipstream, and the traffic's: 094)
    acc = rivalPullNow(a, a.v, dt) - (0.15 + 0.00035 * a.drag * draftAi(a, dt) * a.v * a.v) - 9.81 * gradeAhead(a.x, a.y, a.h);
    if (a.v > a.vTop) acc = Math.min(acc, 0);
    if (a.v > a.va) acc = -Math.min(a.brk, (a.v - a.va) * 3 + 1); else if (a.v > a.va - 0.5) acc = Math.min(acc, 0);
    srWith(a, () => nightAi(a, a.v, dt)); if (a.panic) acc = a.v < 2.5 ? 1.5 : -a.brk;   // (hemmed in at a standstill it noses its way out)
    rivalBrakes(a, acc < -0.8 ? -acc - 0.15 - 0.00035 * a.drag * a.v * a.v - 9.81 * gradeAhead(a.x, a.y, a.h) : 0, a.v, dt);   // (095)
    a.v = Math.max(0, a.v + acc * dt);
  } else {
    a.bk = 50;   // (cruising cools them)
    // Cruising, waiting at the curb, or pulling up: like the rest of the traffic, only tidier
    const stop = a.mode === 'wait' || a.mode === 'hail' || a.mode === 'line', gapMe = wrapGap(P.u - a.u, L);
    let want = stop ? 0 : Math.min(a.va, nightOneWay(a.u) ? 24 : 12), lat = a.mode === 'cruise' || a.mode === 'done' ? 1.9 : srCurb(a.u);
    if (a.mode === 'line') { want = gapMe > 0.4 && gapMe < 12 ? Math.min(2.2, gapMe * 0.8) : 0; lat = a.lat; }   // (creeping up level with you)
    if (!stop) {
      for (const o of S.ntr) { const g = o === a ? -1 : wrapGap(o.u - a.u, L); if (g > 0 && g < 45 && Math.abs(o.lat - a.lat) < 2.2) want = Math.min(want, Math.max(0, (o.wreck ? 0 : o.v * o.dir) + (g - 9) * 0.6)); }
      if (gapMe > 0 && gapMe < 45 && Math.abs(P.lat - a.lat) < 2.2) want = Math.min(want, Math.max(0, P.v + (gapMe - 9) * 0.6));
    }
    a.v = approach(a.v, want, (want < a.v ? a.mode === 'hail' ? 5 : a.brk * 0.8 : 2.6) * dt);
    const lim = Math.min(nightHw(a.u), nightHw(a.u + 12)) - 1.4; lat = clamp(lat, -lim, lim);
    a.latV = approach(a.latV, clamp((lat - a.lat) * 1.3, -1, 1) * Math.min(2.4, a.v * 0.3), 7 * dt); a.lat += a.latV * dt; a.latT = a.lat;
    a.nose = (a.nose || 0) + (Math.atan2(a.latV, Math.max(a.v, 3)) - (a.nose || 0)) * Math.min(1, dt * 12); a.yaw = (a.yaw || 0) * Math.exp(-3 * dt);
  }
  if (!loose) { a.lat += (a.lv || 0) * dt; a.lv = (a.lv || 0) * Math.exp(-3 * dt); }
  const du = loose ? knStep(a, dt, a.x, a.y, a.hx, a.hy) : a.v * dt; a.u = (a.u + du + L) % L; if (fast) SR.race.ru += du;
  srPose(a);
  // Into the traffic: the other car goes spinning, and the racer loses speed (as the racers in 180)
  for (const t of S.ntr) {
    if (t.sr || t.wreck || t.x === undefined || a.v < 1 || Math.abs(wrapGap(a.u - t.u, L)) > 4.2 || Math.abs(a.lat - t.lat) > 1.95) continue;
    const rel = Math.abs(a.v - t.dir * t.v), way = a.v > t.dir * t.v ? 1 : -1; if (rel < 1) continue;
    dentOther(t, a.hx * way, a.hy * way, rel * 0.6, way * t.dir * -1.5); dentOther(a, -a.hx * way, -a.hy * way, rel * 0.6, way * 1.5, a);
    trafficWreck(t, a.hx * (t.dir * t.v + rel * 0.5), a.hy * (t.dir * t.v + rel * 0.5), (Math.random() < 0.5 ? -1 : 1) * (1 + rel * 0.1));
    a.v = Math.max(2, a.v - rel * 0.55); if (!(a.wob > 0)) a.wob = 1.3;
    if (Math.hypot(a.x - S.x, a.y - S.y) < 120) sfx('clunk');
    break;
  }
  if (!P.foot && Math.abs(a.x - S.x) < 10 && Math.abs(a.y - S.y) < 10) srWith(a, () => { aiHitPlayer(a, {x: a.x, y: a.y, h: a.h, dx: a.hx, dy: a.hy}); });
}

// ---- The step (from worldLifeStep, driving or on foot)
function streetStep(dt) {
  if (SR.s !== S) srNew();
  const R = nightRegion();
  if (srMoney() && !SR.race && CAREER.street && CAREER.street.pot) { log(`You left in the middle of a street race. The ${fmt$(CAREER.street.pot)} is gone.`, 'bad'); delete CAREER.street.pot; careerSave(); }   // (the page was closed)
  if (!S.ntr || !R) { if (SR.race) srEnd('left'); SR.cars = []; SR.hail = null; return; }
  if (SR.race && copsOn()) srEnd('cops');
  const night = srNight(), Q = SR.race;
  withRegion(R, () => {
    srRoute();
    const foot = WK.on, x = foot ? WK.x - GOX : S.x, y = foot ? WK.y - GOY : S.y, M = SR.me || (SR.me = {t: 0});
    if ((M.t -= dt) <= 0 || M.s !== S) { M.t = 0.05; M.s = S; M.u = nearestArc(x, y); }   // (where you are along the route: 20 times a second, carried on between)
    const p = pointAt(M.u), al = (x - p.x) * p.dx + (y - p.y) * p.dy;
    M.lat = -(x - p.x) * p.dy + (y - p.y) * p.dx; M.foot = foot; M.v = foot ? 0 : S.v * Math.cos(S.h - Math.atan2(p.dy, p.dx)); M.face = Math.cos(S.h - Math.atan2(p.dy, p.dx));
    if (Math.abs(al) < 8) M.u = (M.u + al + SR.K.L) % SR.K.L;
    if ((SR.t -= dt) <= 0) {
      SR.t = 0.7;
      const first = !SR.cars.length, want = night && !copsOn() ? LOWG() ? 2 : 3 : 0;
      if (SR.cars.length < want) for (let k = first ? want : 1; k > 0; k--) srSpawn(first);
      for (const a of SR.cars.slice()) if ((a.done || !night || copsOn()) && a.mode !== 'race' && a !== SR.hail && Math.hypot(a.x - x, a.y - y) > 190) srDrop(a);   // (gone home)
      srMakeRoom();
    }
    for (const a of SR.cars) {
      if ((a.mode === 'wait' || a.mode === 'cruise') && (a.t -= dt) <= 0 && Math.hypot(a.x - x, a.y - y) > 45) {
        if (a.mode === 'wait') { a.mode = 'cruise'; a.t = 25 + Math.random() * 25; a.to = null; }
        else if (!nightOneWay(a.u) && nightHw(a.u + 40) > 7 && SR.K.straight(a.u) > 70) { a.mode = 'wait'; a.t = 40 + Math.random() * 50; a.to = null; }   // (at the curb again, somewhere a race can start)
      }
      srDrive(a, dt);
    }
    if (Q && SR.race) srRaceStep(dt, x, y);
    else if (SR.hail) srHailStep(dt, x, y);
  });
  if (SR.race && SR.race.call !== null && SR.race.t > SR.race.call) {   // somebody has rung the sheriff
    SR.race.call = null;
    if (callPolice(2, {why: 'Somebody called in the race.'})) srEnd('cops');
  }
  if (COP.units.length && COP.s === S) srSweep(R);
  if (night && !SR.told && SR.cars.length && !WK.on && boxDist(R, S.x, S.y) < 5) { SR.told = true; log(touchOn() && !PAD.live ? 'Street racers are out: the purple dots. Pull up beside one and press HORN.' : 'Street racers are out: the purple dots on the map. Pull up beside one and press {k:horn} (horn) or {k:flash} (flash your lights).'); }
}
// The cars behind one standing at the curb go round it
function srMakeRoom() {
  for (const a of SR.cars) if (a.v < 2) for (const t of S.ntr) {
    if (t.sr || t.dir < 0 || t.wreck || nightOneWay(t.u)) continue;
    const g = wrapGap(a.u - t.u, ROUTE_LEN); if (g > 0 && g < 40 && Math.abs(t.laneT - a.lat) < 2.4 && a.lat > 3.5) { t.laneT = t.home = 1.9; t.blink = -1; t.blinkT = 1.8; }
  }
}
// The deputies push through the city's traffic instead of driving through it like ghosts
function srSweep(R) {
  for (const u of COP.units) for (const t of S.ntr) {
    if (t.wreck || t.sr || t.x === undefined) continue;
    const ex = t.x + R.ox - u.x, ey = t.y + R.oy - u.y; if (ex * ex + ey * ey > 14 || Math.abs(u.v) < 3) continue;
    const s = -ex * u.fy + ey * u.fx > 0 ? 1 : -1;
    trafficWreck(t, u.fx * u.v * 0.6 - u.fy * s * 3, u.fy * u.v * 0.6 + u.fx * s * 3, s * 1.5); u.v *= 0.8;
  }
}
// A new drive (another car, a restart, back from a garage): a race that was on is lost
function srNew() {
  if (SR.race) srEnd('left');
  Object.assign(SR, {s: S, cars: [], race: null, hail: null, toast: null, told: false, t: 0, me: null}); srClose();
}

// ---- The challenge
// The horn or a flash of the lights (376): whoever is beside you answers
function streetCall() {
  if (SR.s !== S || SR.race || SR.ask || SR.hail || WK.on || !SR.cars.length || !srNight()) return;
  const R = nightRegion(); let a = null, bd = 24;
  for (const c of SR.cars) { const d = Math.hypot(c.x + R.ox - S.x, c.y + R.oy - S.y); if (d < bd) { bd = d; a = c; } }
  if (!a) return;
  if (copsSayNo()) return;
  const say = t => log(`${a.name}: "${t}"`, 'say');
  if (a.done) return say(SR_SAYS.twice);
  if (CFG.horse) return say('Is that a horse?');
  if (SP) return say('Your pizza is getting cold.');
  if (S.trl) return say('Lose the trailer and we can talk.');
  if (withRegion(R, () => nightOneWay(a.u) || nightHw(a.u + 40) < 7)) return say('Not up here. Find me down in the streets.');
  SR.hail = a; a.mode = 'hail'; a.t = 45; a.blink = 1; a.blinkT = 3; sfx('switch');
  log(`${a.name} is pulling over. Stop beside them.`);
}
// Pulling up beside them: near enough, stopped and pointing the same way
function srHailStep(dt, x, y) {
  const a = SR.hail, P = SR.me, d = Math.hypot(a.x - x, a.y - y);
  if (SR.ask) { if (d > 16 || copsOn()) { srClose(); srOff(a, copsOn() ? null : `${a.name} watches you roll away.`); } return; }
  if (copsOn() || P.foot || d > 70 || (a.t -= dt) <= 0) return srOff(a, copsOn() ? null : `${a.name} has given up waiting.`);
  const g = wrapGap(P.u - a.u, SR.K.L), side = Math.abs(P.lat - a.lat);
  if (a.v < 0.3 && Math.hypot(S.v, S.vy || 0) < 1 && Math.abs(g) < 7 && side > 1.5 && side < 8 && P.face > 0.8) srAsk(a);
}
function srOff(a, why) { SR.hail = null; if (a) { a.mode = 'wait'; a.t = 20; } if (why) log(why); }
// What they will put up: a challenger by their car, a regular their own (half for one you have beaten before)
function srStakes(a) {
  if (!a.reg) return a.stakes;
  const s = a.reg.stake, again = srMoney() && SR_REGS.indexOf(a.reg) < srBook().reg;
  return again ? [Math.round(s / 4 / 25) * 25, Math.round(s / 2 / 25) * 25] : [s];
}
const srOutclassed = a => a.reg && srMoney() && SR_REGS.indexOf(a.reg) < srBook().reg && srPace() > a.r.hp / a.r.kg * 1.5;   // (beaten already, and now far too slow for you: no more easy money)
function srAsk(a) {
  if (WORLD) WORLD.big = false;
  SR.ask = a; const cash = srMoney(), first = a.reg && cash && !(srBook().hi || {})[a.reg.key], hi = a.reg ? a.reg.hi : SR_SAYS.hi[Math.floor(Math.random() * SR_SAYS.hi.length)];
  if (first) { const B = srBook(); (B.hi || (B.hi = {}))[a.reg.key] = 1; careerSave(); }
  const w = srPace() / (a.r.hp / a.r.kg), feel = w > 1.2 ? 'You have the quicker car.' : w < 0.83 ? 'They have the quicker car.' : 'About as quick as yours.';
  const [D, T] = withRegion(nightRegion(), () => [srSprint(a.u), srRunTo(a)]), no = srOutclassed(a), stakes = cash && !no ? srStakes(a) : [], broke = cash && !no && stakes[0] > CAREER.money;
  const row = k => `<div class="cr-row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px">${stakes.map(s => `<button type="button" class="cr-btn" data-sr="${k}" data-stake="${s}"${s > CAREER.money ? ' disabled' : ''}>${fmt$(s)}</button>`).join('')}<button type="button" class="cr-btn${stakes.length ? ' ghost' : ''}" data-sr="${k}" data-stake="0">Just for fun</button></div>`;
  const card = (name, sub, k) => `<div class="cr-card" style="margin:6px 0;text-align:left"><h3>${name}</h3><div class="sub" style="margin-bottom:6px">${sub}</div>${row(k)}</div>`;
  $('overlay').querySelector('.lbl').textContent = 'Midnight City';
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  showOverlay(a.reg ? a.reg.name : a.name, `<p style="font-style:italic">"${no ? "I've seen what that thing does. Not for money." : hi}"</p>
    <p>${a.r.year} ${a.r.name}, ${a.r.hp} hp. ${feel}${cash ? ` You have <b>${fmt$(CAREER.money)}</b>.` : ''}</p>
    ${D ? card('Light to light', `${srDist(D)} down this street, from a stop.`, 'light') : ''}${card(`To ${T.name}`, `${srDist(T.d)} through the city, traffic and all. First one there.`, 'run')}
    <p class="sub">${broke ? 'Not enough cash for a bet tonight. ' : ''}${stakes.length && !broke ? 'Put up a stake: win and you get it back with theirs on top. ' : ''}You both go on the third honk.${copsWanted() ? ' If the sheriff turns up, all bets are off.' : ''}</p>`, 'Not tonight', () => { srClose(); srOff(a, `${a.name}: "Suit yourself."`); });
  if (!touchOn()) $('ovBtn').focus({preventScroll: true});
}
function srClose() { if (!SR.ask) return; SR.ask = null; $('overlay').hidden = true; }
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-sr]'), a = SR.ask;
  if (b && !b.disabled && a) srGo(a, b.dataset.sr, Number(b.dataset.stake));
});
// Keys while they are talking: Esc or Backspace says no, the arrows move between the buttons
addEventListener('keydown', e => {
  if (!SR.ask || $('overlay').hidden || PAUSED || !$('settings').hidden) return;
  e.stopImmediatePropagation();
  if (['Escape', 'Backquote', 'Backspace'].includes(e.code)) { e.preventDefault(); if (!e.repeat) $('ovBtn').click(); return; }
  if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) return void e.preventDefault();
  const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.code]; if (!d) return;
  e.preventDefault(); const bs = [...$('ovB').querySelectorAll('[data-sr]:not([disabled])'), $('ovBtn')], i = bs.indexOf(document.activeElement);
  bs[(i + d + bs.length) % bs.length].focus();
}, true);

// ---- The race
function srGo(a, kind, stake) {
  srClose(); SR.hail = null;
  const cash = srMoney(), D = withRegion(nightRegion(), () => kind === 'light' ? srSprint(a.u) : srRunTo(a).d);
  if (!D || !(stake >= 0) || (stake && (!cash || stake > CAREER.money || !srStakes(a).includes(stake) || srOutclassed(a)))) return srOff(a);
  if (copsSayNo()) return srOff(a);
  const N = srTonight(); if (a.reg) N.met = 1; else N.n++;
  if (stake) { CAREER.money -= stake; srBook().pot = stake; }
  if (cash) careerSave();
  const p = srRunTo(a), call = Math.random() < SR_CALL[kind] ? kind === 'light' ? 4 + Math.random() * 6 : D / 26 * (0.2 + Math.random() * 0.6) : null;
  a.mode = 'line'; Object.assign(a, {go: 0, gear: 1, vG: 0, shT: 0, spool: 0, dT: 0, panic: false, done: true});
  SR.race = {a, kind, stake, C: cash ? CAREER : null, D, ru: 0, uf: (a.u + D) % SR.K.L, t: -SR_LEAD, honks: 0, x: S.x, y: S.y, prog: 0, rem: null, call, to: kind === 'light' ? 'the flares' : p.name, slow: 0, turn: null, turnT: 0};
  log(`${a.name}: "${SR_SAYS.go[Math.floor(Math.random() * 2)]}"${S.engineOn ? '' : ' Your engine is off: {k:crank}.'}`, 'say');
}
function srRaceStep(dt, x, y) {
  const Q = SR.race, a = Q.a, L = SR.K.L, P = SR.me, was = Q.t;
  Q.t += dt;
  if (P.foot) return srEnd('left');
  if (Q.t < 0) {   // honk, honk, HONK
    const n = Q.t < -2.4 ? 0 : Q.t < -1.2 ? 1 : 2; if (n > Q.honks) { Q.honks = n; srHonk(a, 0.12); }
    const m = Math.hypot(x + GOX - Q.x, y + GOY - Q.y);
    if (P.v < -1 && m > 6 || m > 25) return srEnd('off');
    if (m > 2.5 && P.v > 1) { Q.t = 0; log(`You went early, so ${a.name} went too.`, 'warn'); }
  }
  if (Q.t >= 0 && was < 0) { Q.honks = 3; srHonk(a, 0.35); a.mode = 'race'; Q.uf0 = a.u; Q.ru = 0; Q.D = ((Q.uf - a.u) % L + L) % L; }
  // you: how far there is to go along the streets (cutting through between two of them simply makes it less)
  let rem = ((Q.uf - P.u) % L + L) % L; if (rem > L - 200) rem -= L;
  Q.prog = Q.D - rem;
  if (Q.t < 0) return;
  if ((Q.turnT -= dt) <= 0) { Q.turnT = 0.25; Q.turn = srTurn(P.u, rem); }
  const q = pointAt(Q.uf), near = Math.hypot(x - q.x, y - q.y);
  const mine = rem <= 0 && Q.rem !== null && Q.rem > 0 && Q.rem < 60 && near < 30 && Math.abs(P.lat) < 14;
  Q.rem = rem;
  // (stuck behind a jam it cannot get out of: they call it, and nobody pays)
  Q.slow = a.v < 1 && Q.t > a.react + 2 ? Q.slow + dt : 0;
  if (mine) return srEnd('won');
  if (Q.ru >= Q.D) return srEnd('lost');
  if (Q.slow > 20) return srEnd('off');
}
function srHonk(a, len) { const R = nightRegion(); WL.hornT = 0; wlHorn(a.x + R.ox, a.y + R.oy, len); }
// The next bend: which way, and how far
function srTurn(u, rem) {
  const h = q => { const p = pointAt(((q % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN); return Math.atan2(p.dy, p.dx); };
  for (let d = 0; d < Math.min(260, rem); d += 6) { const t = wrapA(h(u + d + 14) - h(u + d)); if (Math.abs(t) > 0.35) return {d: d + 7, s: t > 0 ? 1 : -1}; }
  return null;
}
// However it ends: the money, the book, what they say, and the big line across the screen
function srEnd(how) {
  const Q = SR.race; if (!Q) return; SR.race = null;
  const a = Q.a, B = Q.C && Q.C.street, back = how === 'cops' || how === 'off', say = t => log(`${a.name}: "${t}"`, 'say');
  if (B) {
    if (Q.stake) { if (how === 'won') Q.C.money += Q.stake * 2; else if (back) Q.C.money += Q.stake; }
    delete B.pot;
    if (how === 'won') { B.won++; B.cash += Q.stake; } else if (!back) { B.lost++; B.cash -= Q.stake; }
    if (how === 'won' && Q.stake && a.reg && SR_REGS.indexOf(a.reg) === B.reg) { B.reg++; B.next = 1; }
    if (CAREER === Q.C) careerSave();
  }
  a.mode = 'done'; a.done = true; a.vaT = 0;
  const m = Q.stake ? fmt$(Q.stake) : '', bet = back && Q.stake ? ` Your ${m} is back in your pocket.` : '';
  const [text, sub, col] = how === 'won' ? ['You win', m ? `${m} from ${a.name}` : `You beat ${a.name}`, '#8fd08a'] : how === 'lost' ? ['You lose', m ? `${m} to ${a.name}` : `${a.name} got there first`, '#ff8a6a']
    : how === 'cops' ? ['Race off', 'The sheriff is coming.' + bet, '#ffc94a'] : how === 'off' ? ['Called off', bet.trim() || 'Nobody won', '#ffc94a'] : how === 'crashed' ? ['Out of the race', m ? `${m} to ${a.name}` : `${a.name} drives on`, '#ff8a6a'] : ['You dropped out', m ? `${m} to ${a.name}` : '', '#ff8a6a'];
  SR.toast = {text, sub, col, t: 0};
  if (how === 'won') { sfx('ding'); say(a.reg ? a.reg.lost : SR_SAYS.lost[Math.floor(Math.random() * 3)]); }
  else if (how === 'lost') say(a.reg ? a.reg.won : SR_SAYS.won[Math.floor(Math.random() * 3)]);
  else if (how === 'cops') say(SR_SAYS.cops[Math.floor(Math.random() * 2)]);
}
const streetOn = () => !!SR.race && SR.s === S;
const srQuitText = () => SR.race.stake ? `You're racing ${SR.race.a.name}. Leave now and the ${fmt$(SR.race.stake)} is theirs.` : `You're racing ${SR.race.a.name}. Leave now and they win.`;   // (292)
addTravelBlock(() => streetOn() ? 'Not in the middle of a street race.' : null);

// ---- Drawing: the finish, the glow under their cars, the panel and the maps
function streetItems(items, dist) {
  const R = nightRegion(); if (SR.s !== S || !R || !S.ntr) return;
  for (const a of SR.cars) {
    if (a.x === undefined || a.d > 170) continue;
    const c = Math.cos(a.h), n = Math.sin(a.h);
    for (const e of [-1, 1]) for (const w of [-0.95, 0.95]) LAMP_Q.push({x: a.x + R.ox + c * e - n * w + GOX, y: a.y + R.oy + n * e + c * w + GOY, z: 0.08, rad: 0.75, r: a.glow[0], g: a.glow[1], b: a.glow[2], a: 0.4});   // (along the sills)
  }
  const Q = SR.race; if (!Q) return;
  if (!Q.gate) Q.gate = withRegion(R, () => { const p = pointAt(Q.uf); return {x: p.x + R.ox, y: p.y + R.oy, hx: p.dx, hy: p.dy, w: nightHw(Q.uf) - 0.3}; });
  const G = Q.gate, d = dist(G.x, G.y); if (d > 420) return;
  glcItem(items, d, G.x, G.y, () => queued(() => {   // a checkered board and a flare on each side
    for (const s of [-1, 1]) {
      const w = s * G.w; drawBox(G, -0.05, 0.05, w - 0.05, w + 0.05, 0, 2.6, '#c9ccd0', '#c9ccd0', '#c9ccd0', null);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const v0 = w - s * (0.1 + i * 0.3), v1 = v0 - s * 0.3, c = (i + j) % 2 ? '#111111' : '#f2f2ee'; drawBox(G, -0.03, 0.03, Math.min(v0, v1), Math.max(v0, v1), 1.7 + j * 0.3, 2 + j * 0.3, c, c, c, null); }
    }
  }));
  const f = 0.8 + 0.2 * Math.sin(performance.now() / 47);
  for (const s of [-1, 1]) LAMP_Q.push({x: G.x - G.hy * s * G.w + GOX, y: G.y + G.hx * s * G.w + GOY, z: 0.3, rad: 1.5 * f, r: 255, g: 70, b: 40, a: 0.95, flare: 0.6});
}
function streetMini(x0, y0, size, k) {
  const R = nightRegion(); if (SR.s !== S || !R || !SR.cars.length) return;
  const at = (x, y) => [clamp(x0 + size / 2 + (x - S.x) * k, x0 + 5, x0 + size - 5), clamp(y0 + size / 2 + (y - S.y) * k, y0 + 5, y0 + size - 5)];
  if (SR.race && SR.race.gate) { const [x, y] = at(SR.race.gate.x, SR.race.gate.y); s3Flag(x, y, 5); }
  for (const a of SR.cars) {
    if (a.x === undefined || a.done && !(SR.race && SR.race.a === a)) continue;
    const [x, y] = at(a.x + R.ox, a.y + R.oy); ctx.fillStyle = '#c75aff'; ctx.strokeStyle = '#0c0e10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}
function streetHud(dt) {
  if (SR.s !== S) return;
  if (SR.race && S.finished) srEnd('crashed');   // (the engine is done for, or the car is in the river: physics has stopped)
  const Q = SR.race, tc = touchOn(), {x0, size} = mapBox(200, 0.22), box = (x, y, w, h) => { ctx.fillStyle = `rgba(12,14,16,${tc ? 0.94 : 0.78})`; ctx.fillRect(x, y, w, h); };
  ctx.save();
  if (Q) {
    const w = tc ? 168 : 214, h = tc ? 62 : 74, x = x0 - w - 8, y = tc ? 12 : 12 + size - h, gap = Q.prog - Q.ru, fs = tc ? 12 : 14;
    box(x, y, w, h); ctx.textAlign = 'left'; ctx.font = `700 ${fs}px system-ui, sans-serif`;
    ctx.fillStyle = '#d9a8ff'; ctx.fillText(Q.a.name, x + 9, y + 18);
    ctx.textAlign = 'right'; ctx.fillStyle = '#e0b72a'; ctx.fillText(Q.stake ? `${fmt$(Q.stake)} each` : 'For fun', x + w - 9, y + 18);
    ctx.textAlign = 'left'; ctx.fillStyle = Q.t < 0 ? '#f4efe4' : gap >= 0 ? '#8fd08a' : '#ff8a6a'; ctx.fillText(Q.t < 0 ? 'Go on the third honk' : Math.abs(gap) < 3 ? 'Side by side' : `${gap > 0 ? 'Ahead' : 'Behind'} ${srDist2(Math.abs(gap))}`, x + 9, y + (tc ? 34 : 38));
    if (Q.t >= 0) { ctx.textAlign = 'right'; ctx.fillStyle = '#f4efe4'; ctx.fillText(srDist(Math.max(0, Q.D - Q.prog)), x + w - 9, y + (tc ? 34 : 38)); }
    const by = y + h - 14, bw = w - 18; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 9, by, bw, 4);
    for (const [v, c] of [[Q.ru, '#c75aff'], [Q.prog, '#ff9a2e']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 9 + bw * clamp(v / Q.D, 0, 1), by + 2, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.textAlign = 'center';
    if (Q.t < 0.9) {   // the honks, counted
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < Q.honks ? Q.honks === 3 ? '#7ee07a' : '#ffc94a' : 'rgba(12,14,16,0.7)'; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(VW / 2 + (i - 1) * 44, VH * 0.25, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      if (Q.t >= 0) { ctx.font = `700 ${tc ? 30 : 44}px system-ui, sans-serif`; ctx.fillStyle = '#7ee07a'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8; ctx.fillText('GO', VW / 2, VH * 0.25 + (tc ? 52 : 66)); }
    } else if (Q.turn && Q.turn.d > 12) {
      const t = `${Q.turn.s < 0 ? '◀  Left' : 'Right'} ${srDist2(Q.turn.d)}${Q.turn.s > 0 ? '  ▶' : ''}`; ctx.font = `700 ${tc ? 16 : 20}px system-ui, sans-serif`; const q = ctx.measureText(t).width + 28;
      ctx.fillStyle = 'rgba(12,14,16,0.6)'; ctx.fillRect(VW / 2 - q / 2, VH * 0.2 - 18, q, 32); ctx.fillStyle = '#ffe48a'; ctx.fillText(t, VW / 2, VH * 0.2 + 5);
    }
  } else if (!WK.on && !SR.ask && $('overlay').hidden && SR.cars.length && !copsOn()) {
    const R = nightRegion(), H = SR.hail; let a = H, bd = 24;
    if (!H && srNight()) for (const c of SR.cars) { const d = c.x === undefined || c.done ? 99 : Math.hypot(c.x + R.ox - S.x, c.y + R.oy - S.y); if (d < bd) { bd = d; a = c; } }
    if (a) {
      const t = H ? SR.me && SR.me.face < 0.8 ? `Pull up beside ${a.name}, facing the same way` : `Stop beside ${a.name}` : tc && !PAD.live ? `HORN: race ${a.name}, ${a.r.year} ${a.r.name}` : kt(`{k:horn} or {k:flash}: race ${a.name}, ${a.r.year} ${a.r.name}`);
      ctx.textAlign = 'center'; ctx.font = `600 ${tc ? 16 : 20}px "Barlow Condensed", system-ui, sans-serif`; const w = ctx.measureText(t).width + 36;
      ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(VW / 2 - w / 2, VH * 0.24 - 18, w, 36); ctx.fillStyle = '#e6c4ff'; ctx.fillText(t, VW / 2, VH * 0.24 + 6);
    }
  }
  const T = SR.toast;
  if (T) {
    T.t += dt; const al = T.t < 0.3 ? T.t / 0.3 : T.t > 4 ? Math.max(0, 1 - (T.t - 4) / 0.8) : 1;
    if (al <= 0) SR.toast = null;
    else { ctx.globalAlpha = al; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8; ctx.font = `700 ${tc ? 28 : 44}px system-ui, sans-serif`; ctx.fillStyle = T.col; ctx.fillText(T.text, VW / 2, VH * 0.33); ctx.font = `600 ${tc ? 14 : 18}px system-ui, sans-serif`; ctx.fillStyle = '#f4efe4'; ctx.fillText(T.sub, VW / 2, VH * 0.33 + (tc ? 22 : 30)); }
  }
  ctx.restore();
}
const srDist2 = m => UNITS === 'mph' ? `${Math.round(m * 3.28084 / 10) * 10} ft` : `${Math.round(m)} m`;   // (short ones, to 10 feet)
// The big map: where to go, and when
const SR_ICON = [{id: 'street', name: 'Street racing', cat: 'race', x: 0, y: 0, col: '#c75aff', icon: 'S', r: 0, travel: false}];
addMapIcons(() => {
  const R = nightRegion(); if (!R || MP) return [];
  const I = SR_ICON[0]; I.x = R.ox + 300; I.y = R.oy; I.sub = !srNight() ? 'After dark, about 8 pm to 5 am' : 'Racers are out now';
  return SR_ICON;
});
// Their engines are heard as racers', not as traffic going about its business (072)
{ const was = rvCars; rvCars = () => { const L = was(); for (const q of L) if (q.o && q.o.sr) { q.kind = 'race'; q.grid = q.o.mode === 'line'; } return L; }; }
