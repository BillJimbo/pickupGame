/* ---------- the county sheriff: patrol cars, chases, heat, getting away and getting busted ---------- */
// Open world only. A couple of the county's traffic cars (365's WL.cars), and one in the town you are near (TL.cars), are
// sheriff's patrol cars: they drive like everybody else until they see you well over the limit or see you hit somebody.
// Then it is a chase. The deputies follow the trail you left (COP.trail: crumbs every 5 m), so they keep to roads and
// bridges you used, and close up they try for a place round you (behind, ahead, at your sides) to box you in. More of them
// come as the heat rises (1-5). Out of everyone's sight for long enough and you have lost them; stopped with a
// deputy beside you for a few seconds and you are busted: a fine in the story, only a message elsewhere.
// For other features: callPolice(heat, {why, onEnd}) starts a chase, copsOn() says whether one is on.

// ---- The patrol car: a hidden copy of the Caprice 9C1 (as 404 keeps its tops), white with a green and gold stripe, a gold
// star, SHERIFF down the side, a light bar and a push bar. An invented county, no real agency's livery.
const COP_BODY = 'caprice94_so';
(() => {
  const C = CARS.caprice94, FONT = {   // letters on a 3 x 5 grid, as rectangles [x0, x1, y0, y1] from the bottom left
    S: [[0, 3, 0, 1], [2, 3, 1, 2], [0, 3, 2, 3], [0, 1, 3, 4], [0, 3, 4, 5]], H: [[0, 1, 0, 5], [2, 3, 0, 5], [1, 2, 2, 3]],
    E: [[0, 1, 0, 5], [1, 3, 0, 1], [1, 2.5, 2, 3], [1, 3, 4, 5]], R: [[0, 1, 0, 5], [1, 3, 4, 5], [2, 3, 3, 4], [1, 2.6, 2, 3], [2, 3, 0, 2]],
    I: [[0, 1, 0, 5]], F: [[0, 1, 0, 5], [1, 2.5, 2, 3], [1, 3, 4, 5]]};
  const marks = [];   // [u from the left end as you read it, width, z0, z1, 'dk' or 'dy']
  let x = 0; const g = 0.042;
  for (const ch of 'SHERIFF') { for (const [a, b, c, d] of FONT[ch]) marks.push([x + a * g, x + b * g, 0.565 + c * g, 0.565 + d * g, 'dk']); x += (ch === 'I' ? 1 : 3) * g + 0.05; }
  const W = x - 0.05, box = [], sm = [];
  for (const s of [1, -1]) {   // (read from the back to the front on the right side, the other way on the left)
    const put = (u0, u1, z0, z1, k) => { const v = 0.976; box.push([k, u0, u1, s > 0 ? v : -v - 0.004, s > 0 ? v + 0.004 : -v, z0, z1]); sm.push(['side', u0, u1, z0, z1, k === 'dk' ? 'black' : 'yellow', {off: 0.006, s, fine: 1}]); };
    for (const [a, b, z0, z1, k] of marks) { const c0 = -0.42 - W / 2; if (s > 0) put(c0 + a, c0 + b, z0, z1, k); else put(c0 + W - b, c0 + W - a, z0, z1, k); }
    const p = 0.045, u = 0.44, z = 0.56;   // the star, in little squares
    for (const [a, b, c, d] of [[2, 3, 4, 5], [0, 5, 3, 4], [1, 4, 2, 3], [1, 4, 1, 2], [0.6, 1.8, 0, 1], [3.2, 4.4, 0, 1]]) put(u + (a - 2.5) * p, u + (b - 2.5) * p, z + c * p, z + d * p, 'dy');
  }
  box.push(...sym('gn', -2.6, -1.89, 0.97, 0.978, 0.5, 0.54), ...sym('gn', -1.05, 1.05, 0.975, 0.98, 0.5, 0.54), ...sym('gn', 1.89, 2.3, 0.955, 0.963, 0.5, 0.54));
  // the light bar: black feet, a clear middle, red on the left and blue on the right, and the push bar on the nose
  box.push(['rk', -0.26, -0.02, -0.58, 0.58, 1.415, 1.445], ['xr', -0.25, -0.03, -0.57, -0.14, 1.445, 1.54], ['xb', -0.25, -0.03, 0.14, 0.57, 1.445, 1.54], ['w', -0.24, -0.04, -0.14, 0.14, 1.445, 1.53]);
  box.push(['k', 2.56, 2.64, -0.42, -0.36, 0.3, 0.8], ['k', 2.56, 2.64, 0.36, 0.42, 0.3, 0.8], ['k', 2.58, 2.63, -0.42, 0.42, 0.5, 0.56], ['k', 2.58, 2.63, -0.42, 0.42, 0.74, 0.8]);
  const S2 = JSON.parse(JSON.stringify(C.smooth));
  S2.mats = Object.assign({}, S2.mats, {yellow: '#c9a02e', green: '#1c5a36', acc1: '#d3202a', acc2: '#2247d6'});
  S2.decals.push(['side', -2.6, 2.3, 0.5, 0.54, 'green', {off: 0.005}], ...sm);
  S2.parts.push(['box', -0.26, -0.02, -0.58, 0.58, 1.405, 1.445, 'trim', {one: 1}], ['box', -0.25, -0.03, -0.57, -0.14, 1.445, 1.54, '#d3202a', {one: 1}], ['box', -0.25, -0.03, 0.14, 0.57, 1.445, 1.54, '#2247d6', {one: 1}],
    ['box', -0.24, -0.04, -0.14, 0.14, 1.445, 1.53, 'clear', {one: 1}], ['box', 2.56, 2.64, 0.36, 0.42, 0.3, 0.8, 'trim'], ['box', 2.58, 2.63, -0.42, 0.42, 0.5, 0.56, 'trim', {one: 1}], ['box', 2.58, 2.63, -0.42, 0.42, 0.74, 0.8, 'trim', {one: 1}]);
  const car = Object.assign({}, C, {body: COP_BODY, topOf: 'caprice94', paint: '#f1f1ec', cols: Object.assign({}, C.cols, {xr: '#d3202a', xb: '#2247d6', dy: '#c9a02e', gn: '#1c5a36'}),
    shape: Object.assign({}, C.shape, {parts: C.shape.parts.concat(box)}), smooth: S2});
  Object.defineProperty(CARS, COP_BODY, {value: car, enumerable: false, configurable: true, writable: true});
})();
const COP_PAINT = '#f1f1ec';

// ---- The rules
const COP_TOWN = {willow: 1, suburb: 1, city: 1};   // a 35 limit; the open road is 55, the Beltway 65; the tracks and courses have none
const COP_TOP = [0, 43, 48, 53, 58, 63];            // a deputy's top speed (m/s) at each heat
const COP_N = [0, 1, 2, 3, 4, 5];                   // how many are after you
const COP_FINE = [0, 120, 250, 450, 700, 1000];     // the story's fines (never over 30% of the money you have)
const COP_STEP = 5, COP_KEEP = 700;                 // the trail: a crumb every 5 m, the last 3.5 km
const COP = {s: null, trail: [], base: 0, known: 0, units: [], on: false, heat: 0, sus: 0, warn: 0, warned: false, seen: false, lost: 0, bust: 0, grace: 0, t: 0, next: 0, block: 0,
  think: 0, done: null, whoop: null, onEnd: null, limit: 0, hits: 0, fast: 0, snd: null, tick: 0};
const copsWanted = () => SETTINGS.police !== 'off' && !ogOn();   // (the sheriff keeps out of online games)
const copsOn = () => COP.on && COP.s === S;
// Going indoors, signing in for a race, taking a job or being towed home has to wait until a chase is over (says so)
// (or a street race, 409-street.js: every way out that waits for a chase waits for that too)
function copsSayNo() { if (streetOn()) { log('Not in the middle of a street race.', 'bad'); return true; } if (!copsOn()) return false; log('Not with the sheriff after you.', 'bad'); return true; }
addTravelBlock(() => copsOn() ? "You can't leave in the middle of a chase." : null);
const copLevel = () => clamp(Math.floor(COP.heat), 1, 5);
const copSpeed = v => UNITS === 'mph' ? Math.round(v * 2.23694) : Math.round(v * 3.6);
// The speed limit where you are (m/s), or 0 where nobody minds (a race track, a trail, a parking lot)
function copLimit() {
  const C = WORLD && WORLD.ctx;
  if (!C) return 0;
  if (COP_TOWN[C.kind]) return 15.65;
  return C === WORLD.link ? (WORLD.onRing ? 29.06 : 24.59) : 0;
}

// ---- Seeing
// Something solid at a point: a town's building or one of the story's places
function copWall(x, y, m) {
  for (const R of WORLD.regions) {
    if (!(COP_TOWN[R.kind] || R.kind === 'night') || x < R.box[0] || x > R.box[2] || y < R.box[1] || y > R.box[3]) continue;
    if (townBlocked(R.kind, x - R.ox, y - R.oy, m)) return true;
  }
  const PS = s3PadsOf();
  if (PS) for (const P of PS) {
    if (x < P.bb[0] || x > P.bb[2] || y < P.bb[1] || y > P.bb[3]) continue;
    const q = s3Local(P, x, y);
    for (const b of P.blds) if (q.u > b[0] - m && q.u < b[1] + m && q.v > b[2] - m && q.v < b[3] + m) return true;
  }
  return false;
}
const copWet = (x, y) => { const r = riverNear(x, y); return !!r && r.z - worldElev(x, y) > 0.35; };
// A clear line between two points, a driver's eye above the ground at each: no hill and no building in the way
function copLOS(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 5), za = worldElev(ax, ay) + 1.4, zb = worldElev(bx, by) + 1.3;
  for (let i = 1; i < n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (copWall(x, y, 0)) return false;
    if (i % 2 === 0 && worldElev(x, y) > za + (zb - za) * t) return false;
  }
  return true;
}
// How far a deputy sees you: farther as the heat rises, half as far in the dark with your lights off
const copRange = () => (170 + 15 * COP.heat) * (isDark() ? (S.lightsOn && !WK.on ? 0.85 : 0.5) : 1);

// ---- Patrol cars among the traffic
function copMakePatrol(c) {
  const f = wkFoot(COP_BODY);
  Object.assign(c, {cop: true, body: COP_BODY, paint: COP_PAINT, kg: CARS[COP_BODY].mass, w: f.w, Lh: (f.u1 - f.u0) / 2, dents: null, look: 0, los: false});
}
const copIs = c => c.cop && c.body === COP_BODY && c.li >= 0;   // (a car put down again somewhere else picks a new body: no longer a patrol)
function copPatrols(me) {
  const n = {wl: 0, tl: 0};
  for (const [k, L] of [['wl', WL.s === S ? WL.cars : []], ['tl', TL.s === S ? TL.cars : []]]) {
    for (const c of L) { if (c.cop && !copIs(c)) c.cop = false; if (c.cop) n[k]++; else if (c.body === COP_BODY && c.li >= 0) { c.cop = true; n[k]++; } }
    if (n[k] >= (k === 'wl' ? 2 : 1)) continue;
    const far = L.filter(c => c.li >= 0 && !c.cop && !c.turn && !c.next && !c.wreck && Math.hypot(c.x - me.x, c.y - me.y) > (k === 'wl' ? 230 : 110));
    if (far.length) copMakePatrol(far[Math.floor(Math.random() * far.length)]);
  }
}
// What the patrols see of your driving, ten times a second
function copWatch(me, dt) {
  const lim = copLimit(), v = Math.abs(S.v), over = me.foot || !lim ? -1 : v - lim - (lim < 20 ? 5.4 : lim > 27 ? 7.6 : 6.7);   // (12-17 mph over before anybody cares)
  let eye = null;
  for (const L of [WL.cars, TL.cars]) for (const c of L) {
    if (!copIs(c) || c.wreck) continue;
    const d = Math.hypot(c.x - me.x, c.y - me.y);
    if (d > 130) { c.los = false; continue; }
    c.look -= dt;
    if (c.look <= 0) { c.look = 0.3; c.los = copLOS(c.x, c.y, me.x, me.y); }
    if (c.los && (!eye || d < eye.d)) eye = {c, d};
  }
  COP.eye = eye && eye.c;
  if (COP.grace > 0) { COP.sus = 0; return; }
  if (eye && over > 0) {
    COP.sus += (0.16 + over * 0.035) * dt; COP.limit = lim; COP.fast = Math.max(COP.fast, v);
    if (!COP.warned && COP.sus > 0.25) { COP.warned = true; COP.warn = 0; COP.whoop = {c: eye.c, t: 0.9}; log(`A deputy is watching. The limit here is ${copSpeed(lim)}.`, 'warn'); }
  } else COP.sus = Math.max(0, COP.sus - (over < -2 ? 0.25 : 0.1) * dt);
  if (COP.warned) COP.warn += dt;
  if (COP.sus <= 0) { COP.warned = false; COP.fast = 0; }
  if (COP.sus >= 1 && COP.warn > 1.6 && eye) copStart(1, `Clocked at ${copSpeed(COP.fast)} in a ${copSpeed(COP.limit)}.`, eye.c);   // (time to lift after the warning)
}
// Crashes: 365's wlHit sets a car's `hit` to 0.6 at each knock; seen here on the step it jumps
function copCrashes(me) {
  for (const L of [WL.cars, TL.cars]) for (const c of L) {
    const was = c.hitWas || 0; c.hitWas = c.hit || 0;
    if (!(c.hit > was + 0.2) || me.foot || Math.abs(COP.vWas) < 2.5) continue;   // (standing still, it was not your doing)
    const hard = !!c.wreck && !c.turn && Math.abs(COP.vWas) > 4;   // (one turning across you may be as much its fault as yours)
    if (COP.on) { if (hard) { COP.hits++; COP.heat = Math.min(5.5, COP.heat + 0.4); } continue; }
    if (COP.grace > 0) continue;
    if (copIs(c) && hard) { copStart(2, 'You hit a patrol car.', c); return; }
    const w = copIs(c) ? c : [WL.cars, TL.cars].flat().find(o => o !== c && copIs(o) && !o.wreck && Math.hypot(o.x - c.x, o.y - c.y) < 110 && copLOS(o.x, o.y, c.x, c.y));
    if (!w) continue;
    if (hard) { COP.hits++; copStart(1, 'A deputy saw you hit that car.', w); return; }
    COP.sus = Math.min(0.9, COP.sus + 0.3);
  }
}

// ---- A chase
// From a patrol car in the traffic (c), or called in with nobody here yet (they arrive from behind)
function copStart(heat, why, c) {
  if (COP.on || !copsWanted()) return false;
  Object.assign(COP, {on: true, heat, sus: 0, warned: false, seen: true, lost: 0, bust: 0, t: 0, next: c ? 7 : 0.5, block: 20, done: null, whoop: null, known: COP.base + COP.trail.length});
  if (c) {
    COP.units.push(copUnit({x: c.x, y: c.y, h: c.h, v: c.v, wreck: c.wreck ? {...c.wreck, t: 2.5} : null, dents: c.dents, hit: c.hit}));
    const me = wlMe(); c.cop = false; c.body = null; c.wreck = null;
    if (TL.cars.includes(c)) tlSpawnCar(c, c.town, me); else wlSpawn(c, me);   // (another driver takes its place in the traffic)
  }
  log(why + ' Pull over and take the ticket, or get out of sight.', 'bad');
  return true;
}
function copUnit(o) {
  const f = wkFoot(COP_BODY);
  return Object.assign({x: 0, y: 0, h: 0, v: 0, k: 0, fx: 1, fy: 0, li: 0, body: COP_BODY, kg: CARS[COP_BODY].mass, w: f.w, Lh: (f.u1 - f.u0) / 2, hit: 0, hitWas: 0, wreck: null, dents: null,
    mode: 'trail', ci: -1, slot: 0, look: Math.random() * 0.25, los: false, sees: false, rev: 0, stuck: 0, want: 0, tx: 0, ty: 0, t: 0}, o);
}
// Bring the police in, for other features (a street race): heat 1-5, 0 calls them off. opts.why: what the message says;
// opts.onEnd('escaped' | 'busted' | 'off'): how it went. False when the police are switched off or a chase is on already
function callPolice(heat = 2, opts = {}) {
  if (!heat) { copOff(); return true; }
  if (MAP_KIND !== 'world' || !copsWanted() || copsOn()) return false;
  if (COP.s !== S) copReset();
  COP.grace = 0;
  if (!copStart(clamp(heat, 1, 5), opts.why || 'Somebody called the sheriff.')) return false;
  COP.onEnd = opts.onEnd || null;
  return true;
}
function copReset() {
  const f = COP.onEnd;
  Object.assign(COP, {s: S, trail: [], base: 0, known: 0, units: [], on: false, heat: 0, sus: 0, warned: false, seen: false, lost: 0, bust: 0, grace: 6, done: null, whoop: null, onEnd: null, eye: null, hits: 0, fast: 0, vWas: 0, tick: 0});
  if (f) f('off');
}
function copEnd(how) {
  const f = COP.onEnd; COP.onEnd = null;
  Object.assign(COP, {on: false, sus: 0, warned: false, bust: 0, lost: 0, hits: 0, fast: 0});
  if (f) f(how);
}
function copOff() { if (COP.units.length || COP.on) { COP.units = []; copEnd('off'); } }
function copEscaped() {
  COP.done = {text: 'You lost them', sub: 'The sheriff has called off the search.', col: '#8fd08a', t: 0};
  COP.units = []; COP.grace = 20;   // (all of them out of sight, or it would not be over)
  copEnd('escaped');
}
function copBusted() {
  const n = copLevel(); let sub = 'Written up and sent on your way.';
  if (SM3.on && CAREER) {
    const fine = Math.min(COP_FINE[n], Math.floor(CAREER.money * 0.3 / 5) * 5);
    CAREER.money -= fine; careerSave();
    sub = fine > 0 ? `${n === 1 ? 'A ticket' : 'Fined'}: ${fmt$(fine)}.` : 'You are broke, so they let you off with a warning.';
  }
  COP.done = {text: n === 1 ? 'Pulled over' : 'Busted', sub, col: '#ff8a6a', t: 0};
  log(`${COP.done.text}. ${sub}`, 'bad');
  COP.grace = 30;
  for (const u of COP.units) { u.mode = 'leave'; u.t = 0; }
  copEnd('busted');
}

// ---- The trail you leave
function copCrumb(me) {
  const T = COP.trail, q = T[T.length - 1];
  if (q && Math.hypot(me.x - q.x, me.y - q.y) < COP_STEP) return;
  if (q && Math.hypot(me.x - q.x, me.y - q.y) > 60) { COP.base += T.length; T.length = 0; }   // (moved some other way than driving)
  T.push({x: me.x, y: me.y, v: Math.abs(me.v), off: !me.foot && !!S.off});
  if (T.length > COP_KEEP) { T.shift(); COP.base++; }
}
const copAt = i => COP.trail[i - COP.base];
// The crumb nearest a point, the latest one where the trail crosses itself; null if none is within reach
function copNearest(x, y, reach) {
  let best = -1, bd = reach;
  for (let i = Math.min(COP.known, COP.base + COP.trail.length) - 1; i >= COP.base; i--) { const q = copAt(i), d = Math.hypot(q.x - x, q.y - y); if (d < bd - 1) { bd = d; best = i; } }
  return best;
}

// ---- More deputies
function copDispatch(me) {
  const end = Math.min(COP.known, COP.base + COP.trail.length) - 1, ln = !me.foot && linkNear(me.x, me.y, 12), li = ln ? ln.seg.link : -1, lu = ln ? ln.u : 0;
  const hidden = (x, y) => { const d = Math.hypot(x - me.x, y - me.y); return d > 110 && (d > 260 || !copLOS(x, y, me.x, me.y)); };
  // from up the road, coming the other way, once the heat is up; otherwise behind you on your own trail, out of sight
  if (li >= 0 && (COP.heat >= 3 && Math.random() < 0.35 || end - COP.base < 24)) {
    const Lk = WORLD.links[li], L = wlCum(Lk)[wlCum(Lk).length - 1], p = wlAt(Lk, lu), dir = p.dx * Math.cos(S.h) + p.dy * Math.sin(S.h) > 0 ? 1 : -1, sg = end - COP.base < 24 ? -dir : dir;
    const u = lu + sg * (260 + Math.random() * 60);
    if (!Lk.closed && (u < 10 || u > L - 10)) return false;
    const q = lanePose(Lk, u, -sg, wlLane(Lk, true));
    if (!hidden(q.x, q.y)) return false;
    COP.units.push(copUnit({x: q.x, y: q.y, h: q.h, v: 22, mode: 'road', rl: li, ru: u, rd: -sg}));
    return true;
  }
  for (const back of [36, 48, 28, 60, 80]) {
    const q = copAt(end - back), n = copAt(end - back + 1);
    if (!q || !n || !hidden(q.x, q.y)) continue;
    COP.units.push(copUnit({x: q.x, y: q.y, h: Math.atan2(n.y - q.y, n.x - q.x), v: Math.min(25, q.v + 5), ci: end - back + 2}));
    return true;
  }
  return false;
}
// A roadblock from heat 4: two cars across your road ahead, with room to squeeze by on a shoulder
function copBlock(me) {
  const c = linkNear(me.x, me.y, 8); if (!c || me.foot || S.v < 15) return false;
  const li = c.seg.link, Lk = WORLD.links[li], L = wlCum(Lk)[wlCum(Lk).length - 1], cu = c.u, p = wlAt(Lk, cu), dir = p.dx * Math.cos(S.h) + p.dy * Math.sin(S.h) > 0 ? 1 : -1, u = cu + dir * 280;
  if (!Lk.closed && (u < 30 || u > L - 30)) return false;
  const gap = Math.random() < 0.5 ? 1 : -1;   // (which shoulder is left open)
  for (const k of [0, 1]) {
    const q = lanePose(Lk, u + k * 3, dir, gap * (k * 5.6 - 2.2));
    if (copWet(q.x, q.y)) continue;
    COP.units.push(copUnit({x: q.x, y: q.y, h: q.h + Math.PI / 2 * gap, v: 0, mode: 'block'}));
  }
  return true;
}

// ---- One deputy's plan, ten times a second: where to aim (tx, ty) and how fast (want)
function copThink(u, me, dt) {
  const d = Math.hypot(me.x - u.x, me.y - u.y), end = Math.min(COP.known, COP.base + COP.trail.length) - 1, L = copLevel();
  u.t += dt; u.look -= dt; u.d = d;
  if (u.look <= 0) { u.look = 0.25; u.los = d < 420 && copLOS(u.x, u.y, me.x, me.y); }
  u.sees = u.los && d < copRange();
  const offRoad = !linkNear(u.x, u.y, 9) && !(copAt(clamp(u.ci, COP.base, end)) && !copAt(clamp(u.ci, COP.base, end)).off);
  u.dirt = offRoad;
  const top = offRoad ? 21 + 3 * L : COP_TOP[L] * (d > 150 ? 1.12 : 1);
  const aim = 6 + u.v * 0.45;
  if (u.mode === 'leave') {   // after a stop: one parked across your nose moves off, the rest wait until you have gone
    const ex = u.x - me.x, ey = u.y - me.y, hx = Math.cos(S.h), hy = Math.sin(S.h), ahead = ex * hx + ey * hy;
    if (u.t > 3 && (ahead > 1 || d > 60)) {
      const c = linkNear(u.x, u.y, 25);
      if (c) { const Lk = WORLD.links[c.seg.link], cu = c.u, p = wlAt(Lk, cu), dir = p.dx * Math.cos(u.h) + p.dy * Math.sin(u.h) > 0 ? 1 : -1, q = lanePose(Lk, cu + dir * (aim + 4), dir, wlLane(Lk, false)); u.tx = q.x; u.ty = q.y; u.want = 18; return; }
    }
    u.want = 0; u.tx = u.x + Math.cos(u.h) * 5; u.ty = u.y + Math.sin(u.h) * 5;
    return;
  }
  if (u.mode === 'block') { u.want = 0; u.tx = u.x + Math.cos(u.h) * 5; u.ty = u.y + Math.sin(u.h) * 5; if (d < 25) u.met = true; if ((u.met && d > 40) || d > 420) { u.mode = 'trail'; u.ci = -1; } return; }
  // in close: by sight, not along the trail (off the road only from right behind, since you missed the trees and they may not)
  const left = u.ci >= 0 ? (end - u.ci) * COP_STEP : 1e9;
  if (u.los && (d < 26 || (d < 60 && left < 65))) u.mode = 'close';
  else if (u.mode === 'close' && (d > 75 || !u.los)) { u.mode = 'trail'; u.ci = -1; }
  if (u.mode === 'road') {
    const Lk = WORLD.links[u.rl], cl = wlCum(Lk)[wlCum(Lk).length - 1], c = linkNear(u.x, u.y, 14);
    if (c && c.seg.link === u.rl) u.ru = c.u;
    const q = lanePose(Lk, u.ru + u.rd * aim, u.rd, wlLane(Lk, true)); u.tx = q.x; u.ty = q.y; u.want = Math.min(top, 30);
    const k = copNearest(u.x, u.y, 9);
    if (k >= 0) { u.mode = 'trail'; u.ci = k; }
    if (!Lk.closed && (u.ru < 15 || u.ru > cl - 15)) u.gone = true;
    return;
  }
  if (u.mode === 'close') {
    const mv = me.foot ? 0 : S.v, hx = Math.cos(S.h), hy = Math.sin(S.h), ex = u.x - me.x, ey = u.y - me.y, l = ex * hx + ey * hy, s = -ex * hy + ey * hx;
    const gapBack = u.Lh + 3.4, slot = !me.foot && S.off ? 0 : u.slot;
    let to = -gapBack - 2.5, lat = 0, front = false;
    if (slot === 1) { to = gapBack + 1.8; front = l > gapBack - 0.5 || (l > 4.2 && Math.abs(s) < 1.6); lat = front ? 0 : (Math.sign(s) || 1) * 2.9; }
    else if (slot === 2 || slot === 3) { to = 0.4; lat = (slot === 2 ? -1 : 1) * 2.7; }
    else if (slot === 4) to = -gapBack * 2 - 5;
    const ahead = 7 + Math.max(u.v, mv) * 0.4;
    u.tx = me.x + hx * (l + ahead) - hy * lat; u.ty = me.y + hy * (l + ahead) + hx * lat;
    if (Math.abs(mv) < 3) {   // you have all but stopped: into place and stop
      const px = me.x + hx * to - hy * lat, py = me.y + hy * to + hx * lat, r = Math.hypot(px - u.x, py - u.y);
      u.want = r < 1.6 || d < 6.2 && slot !== 1 ? 0 : Math.min(14, Math.sqrt(2 * 4 * r)); if (r > 3) { u.tx = px; u.ty = py; }
      if (d < 9 && l < 0 && slot === 0) u.want = 0;
    } else {
      u.want = clamp(mv + clamp((to - l) * 0.7, -9, 3 + 2 * L), 0, top);
      if (front) u.want = Math.max(0, mv - (L >= 3 ? 4 : 2.5));   // in front of you: slowing you down
      if (slot === 0 && l > -gapBack - 0.5 && Math.abs(s) < 1.8) u.want = Math.min(u.want, Math.max(0, mv - 2));   // (not shoving from behind)
    }
    return;
  }
  // along the trail
  if (u.ci < 0 || u.ci < COP.base) { u.ci = copNearest(u.x, u.y, 1e9); if (u.ci < 0) { u.want = 0; return; } }
  while (u.ci < end && Math.hypot(copAt(u.ci).x - u.x, copAt(u.ci).y - u.y) < aim) u.ci++;
  if (u.ci >= end && !COP.seen) {   // at the end of what they know: looking round for you
    if (!u.find || Math.hypot(u.find.x - u.x, u.find.y - u.y) < 12 || u.stuck > 1.5) copSearch(u, copAt(end));
    u.tx = u.find.x; u.ty = u.find.y; u.want = 13; return;
  }
  u.find = null;
  const q = copAt(u.ci); u.tx = q.x; u.ty = q.y;
  let w = top;
  for (let k = 0; k <= 27; k += 3) { const c = copAt(u.ci + k); if (!c || u.ci + k > end) break; w = Math.min(w, Math.sqrt((Math.max(c.v, 6) * (0.95 + 0.05 * L) + 2 + L) ** 2 + 12 * k * COP_STEP)); }   // (no faster round a bend than a bit over what you managed, and at a low heat only a bit)
  u.want = w;
}
// Somewhere near where you were last seen to go and look: the way you were heading, or any road close by
function copSearch(u, q) {
  u.stuck = 0; const b = copAt(COP.known - 4) || q, h = Math.atan2(q.y - b.y, q.x - b.x);
  for (let k = 0; k < 16; k++) {
    const a = k < 3 ? h + (Math.random() - 0.5) * 0.7 : Math.random() * 6.283, r = 35 + Math.random() * 95, x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r;
    if (copWall(x, y, 2) || copWet(x, y) || (k < 10 && !linkNear(x, y, 8) && !copRoadside(x, y))) continue;
    u.find = {x, y}; return;
  }
  u.find = {x: q.x, y: q.y};
}
const copRoadside = (x, y) => roadNear(x, y, 8) < 7;

// ---- A deputy's driving, every step
function copDrive(u, me, dt) {
  u.hit = Math.max(0, u.hit - dt);
  if (u.wreck) {   // knocked off its line: slides to a stop, then back after you
    const w = u.wreck, k = Math.exp(-1.6 * dt), nx = u.x + w.vx * dt, ny = u.y + w.vy * dt;
    if (!copWall(nx, ny, 0.8)) { u.x = nx; u.y = ny; } else { w.vx *= -0.2; w.vy *= -0.2; }
    u.h += w.spin * dt; w.vx *= k; w.vy *= k; w.spin *= k; w.t = Math.min(w.t, 3.2) - dt; u.v = 0;
    u.fx = Math.cos(u.h); u.fy = Math.sin(u.h);
    if (w.t <= 0) { u.wreck = null; u.ci = -1; if (u.mode !== 'leave') u.mode = 'trail'; }
    return;
  }
  const L = copLevel(), ex = u.tx - u.x, ey = u.ty - u.y, d = Math.hypot(ex, ey) || 1, a = wrapA(Math.atan2(ey, ex) - u.h), slip = wxHold(), g = (u.dirt ? 5 : 5.4 + 0.9 * L) * slip;   // (091: less grip on a wet road, as you have)
  let k = Math.abs(a) > 1.57 ? Math.sign(a) / 5 : 2 * Math.sin(a) / Math.max(d, 3), want = u.want;
  want = Math.min(want, Math.sqrt(g / Math.max(Math.abs(k), 1e-4)));   // (what the tires will hold round that)
  if (Math.abs(a) > 1.57) want = Math.min(want, 6);
  if (u.rev > 0) { u.rev -= dt; want = -4; k = -k; }
  k = clamp(k, -0.2, 0.2); const lim = g / Math.max(u.v * u.v, 1); k = clamp(k, -lim, lim);
  u.k += clamp(k - u.k, -0.6 * dt, 0.6 * dt);   // the wheel takes a moment to turn
  const pull = Math.min(6, (100 + 26 * L) / Math.max(Math.abs(u.v), 6)) * (u.dirt ? 0.7 : 1);
  u.v = approach(u.v, want, (want < u.v ? (u.dirt ? 6 : 9) * slip : pull) * dt);
  u.h = wrapA(u.h + u.v * u.k * dt); u.fx = Math.cos(u.h); u.fy = Math.sin(u.h);
  const nx = u.x + u.fx * u.v * dt, ny = u.y + u.fy * u.v * dt, nose = u.v >= 0 ? u.Lh : -u.Lh;
  if (u.bar = copWall(nx + u.fx * nose, ny + u.fy * nose, 0.7) || (Math.abs(u.v) > 0.5 && u.wet)) { if (u.v > 6) sfx('knock'); u.v = 0; if (u.rev <= 0) u.rev = 1.1; u.wet = false; u.stuck += 0.8; }
  else { u.x = nx; u.y = ny; }
  u.stuck = Math.abs(u.v) < 1 && u.want > 3 ? u.stuck + dt : Math.max(0, u.stuck - dt * 0.3);
}
// Deputies and other cars: pushed apart where they overlap (each other, and the traffic, which is knocked off the road by
// a hard one)
function copApart() {
  const U = COP.units;
  for (let i = 0; i < U.length; i++) {
    const a = U[i];
    for (let j = i + 1; j < U.length; j++) copPush(a, U[j], 0.5);
    for (const L of [WL.cars, TL.cars]) for (const c of L) if (c.li >= 0 && c.fx !== undefined && Math.abs(c.x - a.x) < 7 && Math.abs(c.y - a.y) < 7) copPush(a, c, 1);
  }
}
function copPush(a, b, share) {
  for (const p of [-1, 1]) for (const q of [-1, 1]) {
    const ea = a.Lh - a.w, eb = b.Lh - b.w, ex = a.x + a.fx * p * ea - b.x - b.fx * q * eb, ey = a.y + a.fy * p * ea - b.y - b.fy * q * eb, d = Math.hypot(ex, ey) || 1e-3, pen = a.w + b.w - d;
    if (pen <= 0) continue;
    const nx = ex / d, ny = ey / d; a.x += nx * pen * share; a.y += ny * pen * share;
    if (share < 1) { b.x -= nx * pen * share; b.y -= ny * pen * share; }
    const vn = (a.v * a.fx - b.v * b.fx) * nx + (a.v * a.fy - b.v * b.fy) * ny;
    if (vn < -5 && share === 1 && !b.wreck) b.wreck = {vx: b.v * b.fx + vn * nx * 0.8, vy: b.v * b.fy + vn * ny * 0.8, spin: (Math.random() - 0.5) * 3, t: 6};
    if (vn < 0) a.v *= Math.max(0.6, 1 + vn * 0.01);
  }
}
// The traffic makes way for a siren: over to the right and slowing. (A car put down again has a new cruise, and is let be)
function copTraffic() {
  for (const L of [WL.cars, TL.cars]) for (const c of L) {
    if (c.li < 0) continue;
    if (c.yl && c.cruise !== c.yl.to) c.yl = null;
    const near = COP.on && COP.units.some(u => u.mode !== 'block' && Math.abs(u.x - c.x) < 60 && Math.abs(u.y - c.y) < 60);
    if (near && !c.yl && !c.turn && !c.next) { c.yl = {was: c.cruise, lane: c.lane, to: c.cruise * 0.6}; c.cruise = c.yl.to; }
    if (!c.yl) continue;
    if (near) c.lane = approach(c.lane, c.yl.lane + 1.1, 0.1); else { c.lane = approach(c.lane, c.yl.lane, 0.1); if (c.lane === c.yl.lane) { c.cruise = c.yl.was; c.yl = null; } }
  }
}
// Who takes which place round you: the one farthest ahead goes in front, the one farthest back stays behind, the rest beside you
function copSlots(me) {
  const hx = Math.cos(S.h), hy = Math.sin(S.h), A = COP.units.filter(u => u.mode === 'close' && !u.wreck);
  for (const u of A) { u.l = (u.x - me.x) * hx + (u.y - me.y) * hy; u.s = -(u.x - me.x) * hy + (u.y - me.y) * hx; }
  A.sort((a, b) => b.l - a.l + (b.slot === 1 ? 4 : 0) - (a.slot === 1 ? 4 : 0));
  A.forEach(u => { u.slot = 0; });
  if (A.length < 2) return;
  A[0].slot = 1; const mid = A.slice(1, -1);
  if (mid[0]) mid[0].slot = mid[0].s < 0 ? 2 : 3;
  if (mid[1]) mid[1].slot = mid[0].slot === 2 ? 3 : 2;
  if (mid[2]) mid[2].slot = 4;
}

// ---- The step (from worldLifeStep, driving or on foot)
function policeStep(dt) {
  if (COP.s !== S) copReset();   // (a new drive)
  if (!copsWanted()) { copOff(); for (const L of [WL.cars, TL.cars]) for (const c of L) if (c.cop) { c.cop = false; if (c.li >= 0 && Math.hypot(c.x - CAMX, c.y - CAMY) > 60) c.li = -1; } COP.sus = 0; return; }
  const me = wlMe();
  COP.grace = Math.max(0, COP.grace - dt);
  if (COP.whoop && (COP.whoop.t -= dt) <= 0) COP.whoop = null;
  copCrumb(me); copCrashes(me);
  COP.vWas = S.v;
  if ((COP.tick -= dt) <= 0) {   // the thinking, ten times a second
    const T = 0.1; COP.tick += T; if (COP.tick < 0) COP.tick = 0;
    if (!COP.on) { copPatrols(me); copWatch(me, T); }
    else copChase(me, T);
    if (COP.units.length) {
      copSlots(me);
      for (const u of COP.units) { copThink(u, me, T); if (u.v > 3) u.wet = copWet(u.x + u.fx * (u.Lh + 2 + u.v * 0.15), u.y + u.fy * (u.Lh + 2 + u.v * 0.15)) && !linkNear(u.x, u.y, 8); copFollow(u); }
    }
    copTraffic();
  }
  if (!COP.units.length) return;
  for (const u of COP.units) {
    copDrive(u, me, dt);
    if (!me.foot && Math.abs(u.x - S.x) < 8 && Math.abs(u.y - S.y) < 8) {
      const vb = S.v; wlHit(u);
      if (u.hit > u.hitWas + 0.2 && COP.on && u.wreck && Math.abs(vb) > Math.abs(u.v) + 2) { COP.heat = Math.min(5.5, COP.heat + 0.5); COP.hits++; }   // (you into them, not them into you)
    }
    u.hitWas = u.hit;
  }
  copApart();
  if (me.foot) for (const u of COP.units) { const p = wkPushRect(WK.x, WK.y, u.x, u.y, u.fx, u.fy, -u.Lh, u.Lh, -u.w, u.w); if (p) [WK.x, WK.y] = p; }
  COP.units = COP.units.filter(u => !u.gone && !(u.stuck > 5 && !u.los && u.d > 40) && !(u.mode === 'leave' && u.d > (u.los ? 200 : 70)) && !(u.mode === 'block' && !u.los && u.t > 45));
}
// Not into the back of the deputy in front
function copFollow(u) {
  if (u.mode === 'leave' && u.want === 0) return;
  for (const o of COP.units) {
    if (o === u || o.wreck) continue;
    const ex = o.x - u.x, ey = o.y - u.y, al = ex * u.fx + ey * u.fy, sd = -ex * u.fy + ey * u.fx;
    if (al > 0 && al < 40 && Math.abs(sd) < 1.9) u.want = Math.min(u.want, Math.max(0, o.v * (o.fx * u.fx + o.fy * u.fy) + (al - u.Lh - o.Lh - 4) * 0.9));
  }
}
// How the chase stands: seen or not, the heat, who else is coming, and the two ways it ends
function copChase(me, dt) {
  COP.t += dt;
  const act = COP.units.filter(u => u.mode !== 'leave');
  const seen = act.some(u => u.sees) || (!act.length && COP.t < 12);   // (called in: they know where you are to begin with)
  if (seen) { COP.seen = true; COP.lost = 0; COP.known = COP.base + COP.trail.length; }
  else {
    COP.lost += dt;
    if (COP.lost < 2.5) COP.known = COP.base + COP.trail.length;   // (they can guess for a moment)
    else COP.seen = false;
  }
  const need = copNeed();
  if (COP.lost > need) return copEscaped();
  if (seen) COP.heat = Math.max(COP.heat, Math.min(COP.hits ? 5.5 : 3.5, COP.heat + dt / 45));   // (speeding alone never goes past 3)
  // more of them, one at a time, while they know where you are
  const max = Math.min(COP_N[copLevel()], LOWG() ? 3 : 5), n = act.filter(u => u.mode !== 'block').length;
  if (seen && n < max) { COP.next -= dt; if (COP.next <= 0) COP.next = copDispatch(me) ? 8 : 1; }
  if (seen && COP.heat >= 4) { COP.block -= dt; if (COP.block <= 0) COP.block = act.some(u => u.mode === 'block') || !copBlock(me) ? 5 : 40; }
  // stopped, with a deputy beside you: the clock runs; quicker with two or more
  const close = act.filter(u => u.d < 13 && !u.wreck && Math.abs(u.v) < 5).length, still = me.foot || Math.hypot(S.v, S.vy || 0) < 1.8;
  if (still && close) { COP.bust += dt / (close > 1 ? 3 : COP.heat < 2 ? 3.5 : 5.5); if (COP.bust >= 1) copBusted(); }
  else COP.bust = Math.max(0, COP.bust - dt * 0.6);
}
const copNeed = () => 7 + 2.5 * copLevel();   // how long out of sight before they give up

// ---- Drawing: the cars, their flashing lights, the panel and the maps
// Which lamp of the bar is lit just now: red twice, blue twice (each car a little out of step)
const copFlash = u => { const k = Math.floor((performance.now() / 85 + (u.ph || (u.ph = Math.random() * 8))) % 8); return k === 0 || k === 2 ? -1 : k === 4 || k === 6 ? 1 : 0; };
function copGlow(u) {
  const f = copFlash(u); if (!f || !u.los) return;
  const x = u.x - 0.14 * u.fx - f * 0.36 * u.fy, y = u.y - 0.14 * u.fy + f * 0.36 * u.fx, dark = isDark() ? 1 : isDusk() ? 0.8 : 0.55, c = f < 0 ? [255, 40, 36] : [60, 100, 255];
  LAMP_Q.push({x: x + GOX, y: y + GOY, z: 1.55, rad: 0.5 + 0.7 * dark, r: c[0], g: c[1], b: c[2], a: 0.55 + 0.45 * dark, flare: dark * 0.6});
}
function policeItems(items, dist) {
  if (COP.s !== S) return;
  for (const u of COP.units) {
    const d = dist(u.x, u.y); if (d > 420) continue;
    glcItem(items, d, u.x, u.y, () => { NIGHT_CAR = {brake: wlBraking(u), on: wetLamps(u)}; if (typeof dentOther === 'function') DENT_CAR = u; drawOther(u.body, u.x, u.y, u.h, COP_PAINT); NIGHT_CAR = null; });
    if (u.mode !== 'leave' || u.t < 3) copGlow(u);
  }
  if (COP.whoop && COP.whoop.c.x !== undefined) copGlow(COP.whoop.c);   // (a warning: the patrol car's lights for a second)
}
// The minimap: patrol cars near you as small blue dots, the ones after you flashing
function policeMini(x0, y0, size, k) {
  if (COP.s !== S || !copsWanted()) return;
  const dot = (o, r, col) => { const x = clamp(x0 + size / 2 + (o.x - S.x) * k, x0 + 4, x0 + size - 4), y = clamp(y0 + size / 2 + (o.y - S.y) * k, y0 + 4, y0 + size - 4); ctx.fillStyle = col; ctx.strokeStyle = '#0c0e10'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  for (const L of [WL.cars, TL.cars]) for (const c of L) if (copIs(c) && Math.hypot(c.x - S.x, c.y - S.y) < 300) dot(c, 3, '#7fa4ff');
  const f = performance.now() % 500 < 250;
  for (const u of COP.units) dot(u, 4, u.mode === 'leave' ? '#7fa4ff' : f ? '#ff4038' : '#4a78ff');
}
// The panel beside the minimap (level with its foot, clear of the messages at the top): the heat, and how close you are to losing them or being caught; and how it ended, big
function policeHud(dt) {
  if (COP.s !== S) return;
  const {x0, size} = mapBox(200, 0.22), tc = touchOn(), w = tc ? 132 : 186, x = x0 - w - 8 - (tc && SM3.on && SP ? 208 : 0), y = tc ? 12 : 12 + size - 48, watch = !COP.on && COP.sus > 0.04;
  ctx.save();
  if (COP.on || watch) {
    const p = watch ? COP.sus : COP.bust > 0.02 ? COP.bust : COP.lost / copNeed();
    const [t, col] = watch ? ['Slow down', '#ffc94a'] : COP.bust > 0.02 ? ['Pulled over', '#ff6a50'] : COP.lost > 0.3 ? ['Stay hidden', '#8fd08a'] : ['Lose them', '#f4efe4'];
    ctx.fillStyle = `rgba(12,14,16,${tc ? 0.94 : 0.78})`; ctx.fillRect(x, y, w, 48);   // (on a phone in the story it covers the goal card for the moment)
    ctx.textAlign = 'left'; ctx.font = `700 ${tc ? 12 : 14}px system-ui, sans-serif`; ctx.fillStyle = col; ctx.fillText(t, x + 9, y + 19);
    if (COP.on) { const f = performance.now() % 500 < 250, n = copLevel(); for (let i = 0; i < 5; i++) { ctx.fillStyle = i < n ? ((i % 2 === 0) === f ? '#ff4a40' : '#4f7dff') : 'rgba(255,255,255,0.16)'; ctx.fillRect(x + w - 9 - (5 - i) * (tc ? 7 : 9), y + 9, tc ? 5 : 7, 11); } }
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x + 9, y + 31, w - 18, 6);
    ctx.fillStyle = col; ctx.fillRect(x + 9, y + 31, (w - 18) * clamp(p, 0, 1), 6);
  }
  const D = COP.done;
  if (D) {
    D.t += dt; const a = D.t < 0.3 ? D.t / 0.3 : D.t > 3.6 ? Math.max(0, 1 - (D.t - 3.6) / 0.8) : 1;
    if (a <= 0) COP.done = null;
    else { ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8; ctx.font = `700 ${tc ? 26 : 38}px system-ui, sans-serif`; ctx.fillStyle = D.col; ctx.fillText(D.text, VW / 2, VH * 0.34); ctx.font = `500 ${tc ? 13 : 17}px system-ui, sans-serif`; ctx.fillStyle = '#fff4d8'; ctx.fillText(D.sub, VW / 2, VH * 0.34 + 26); }
  }
  ctx.restore();
}

// ---- The siren: two voices for the two nearest deputies. An electronic siren is one harsh tone swept up and down through
// a horn speaker: a slow wail far off, a quick yelp close up or once the heat is up. Pitched by how fast it closes on you.
function copSirenVoice() {
  const c = AU.c, o = c.createOscillator(), o2 = c.createOscillator(), sh = c.createWaveShaper(), bp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(), m = c.createGain();
  const N = 257, w = new Float32Array(N); for (let i = 0; i < N; i++) w[i] = Math.tanh((i / 128 - 1) * 2.4);
  sh.curve = w; o.type = 'triangle'; o2.type = 'sawtooth'; m.gain.value = 0.35;
  bp.type = 'peaking'; bp.frequency.value = 1300; bp.Q.value = 0.9; bp.gain.value = 9; lp.type = 'lowpass'; lp.frequency.value = 3000; g.gain.value = 0;
  o.connect(sh); o2.connect(m); m.connect(sh); sh.connect(bp); bp.connect(lp); lp.connect(g); g.connect(AU.master); o.start(); o2.start();
  return {o, o2, lp, g, ph: Math.random(), d: 0, t: 0, u: null};
}
function copSound() {   // (from updateAudio, every frame)
  const game = ogSirens(), live = COP.s === S && !S.finished && !GW.on && !STUDIO && MAP_KIND === 'world';
  const L = game ? game.sort((a, b) => a.d - b.d).slice(0, 2) : !live ? [] : COP.on ? COP.units.filter(u => u.d !== undefined).sort((a, b) => a.d - b.d).slice(0, 2) : COP.whoop ? [COP.whoop.c] : [];
  if (!COP.snd || COP.snd.c !== AU.c) { if (!L.length) return; COP.snd = {c: AU.c, v: [copSirenVoice(), copSirenVoice()]}; }
  const now = AU.c.currentTime;
  COP.snd.v.forEach((V, i) => {
    const u = L[i], dt = clamp(now - V.t, 0, 0.1); V.t = now;
    if (!u) { V.g.gain.setTargetAtTime(0, now, 0.08); V.u = null; return; }
    const d = Math.hypot(u.x - CAMX, u.y - CAMY), vr = V.u === u && dt > 0 ? clamp((d - V.d) / dt, -60, 60) : V.vr || 0; V.vr = (V.vr || 0) + (vr - (V.vr || 0)) * 0.1; V.u = u; V.d = d;
    const yelp = COP.whoop || (COP.heat >= 3 ? d < 90 : d < 35);
    V.ph = (V.ph + dt * (yelp ? 2.9 : 0.24) * (i ? 1.07 : 1)) % 1;
    const s = V.ph < 0.45 ? 1 - Math.exp(-V.ph / 0.45 * 2.6) : Math.exp(-(V.ph - 0.45) / 0.55 * 2.6), f = (560 + 860 * s) * 343 / (343 + V.vr);
    V.o.frequency.setTargetAtTime(f, now, 0.02); V.o2.frequency.setTargetAtTime(f * 1.003, now, 0.02);
    V.lp.frequency.setTargetAtTime(clamp(5200 - d * 14, 700, 3600) * (VIEW === 'cockpit' ? 0.6 : 1), now, 0.1);
    V.g.gain.setTargetAtTime(clamp(11 / Math.max(d, 7), 0.02, 1) * 0.034 * (VIEW === 'cockpit' ? 0.6 : 1) * (i ? 0.7 : 1), now, 0.06);
  });
}
