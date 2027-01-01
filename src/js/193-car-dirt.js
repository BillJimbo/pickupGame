/* ---------- mud, dust, snow and rain on the cars ---------- */
// Cars show what they were driven through. It is looks only: nothing here is read by the physics, the prices or the wear.
//
//   the state   a few numbers per car (dirtNew): mud and how wet it still is, dust, snow on top and on the hood, snow or
//               slush packed low, how wet the paint is, and the colors of the mud and the dust, taken from the ground they
//               came from. Yours is dirtMine(): S.dirtS, new and clean with every drive, and for a story car kept in the
//               save as car.dirt (only while there is something on it).
//   the step    dirtStep, once a frame (300): what the ground, the sky, water and speed do to it. The other cars share one
//               state (DIRT.field), as if driven where you are, a little more or less on each (dirtFor).
//   the picture carDirt() in DIRT_GLSL, worked out per pixel in the car's own frame from those numbers and a few of its
//               measurements (dirtPack: 28 floats), so nothing is rebuilt. Both of the car shaders use it: the smooth bodies'
//               (203) and the scenery's (220), which draws the box models: each dirty car's boxes are a stretch of the list
//               (GLC.dirt) drawn with its numbers set. A clean car goes through neither. Classic mixes the colors of the
//               boxes instead, in bands (dirtQuad).
const DIRT = {field: null, map: '', arrs: [], used: 0, cur: null, shape: null, box: false, kind: 0, now: 0, gT: 0, g: null, save: 0};
const dirtNew = () => ({m: 0, mw: 0, mc: [74, 56, 40], d: 0, dc: [176, 156, 122], s: 0, sh: 0, p: 0, w: 0, old: 0, wax: 0});
const dirtClean = D => !D || (D.m < 0.012 && D.d < 0.012 && D.s < 0.012 && D.sh < 0.012 && D.p < 0.012 && D.w < 0.03);

// ---- In the save: whole percentages and two colors, and nothing at all for a clean car. t: the story minute it was at, since
// a car left standing dries and its snow melts
const dirtNow = () => CAREER && SM3.on ? (CAREER.day || 1) * 1440 + (CAREER.clock || 0) : 0;
const dirtHex = c => c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function dirtToSave(D) {
  const q = v => Math.round(clamp(v, 0, 1) * 100), o = {};
  if (q(D.m)) { o.m = q(D.m); o.c = dirtHex(D.mc); if (q(D.mw)) o.v = q(D.mw); }
  if (q(D.d)) { o.d = q(D.d); o.k = dirtHex(D.dc); if (q(D.old)) o.o = q(D.old); }
  if (q(D.s)) o.s = q(D.s); if (q(D.sh)) o.h = q(D.sh); if (q(D.p)) o.p = q(D.p); if (q(D.w) > 2) o.w = q(D.w); if (q(D.wax)) o.x = q(D.wax);
  if (!Object.keys(o).length) return null;
  o.t = Math.round(dirtNow());
  return o;
}
function dirtFromSave(o) {
  const D = dirtNew();
  if (!o || typeof o !== 'object') return D;
  const n = k => clamp(Number(o[k]) || 0, 0, 100) / 100, rgb = (h, c) => /^[0-9a-f]{6}$/i.test(h) ? smCol('#' + h) : c;
  D.m = n('m'); D.mw = n('v'); D.mc = rgb(o.c, D.mc); D.d = n('d'); D.dc = rgb(o.k, D.dc); D.s = n('s'); D.sh = n('h'); D.p = n('p'); D.w = n('w'); D.old = n('o'); D.wax = n('x');
  const gone = Math.max(0, dirtNow() - (Number(o.t) || 0)) / 60;   // (hours standing, in a garage or out of the way)
  D.mw = Math.max(0, D.mw - gone); D.w = Math.max(0, D.w - gone * 2); D.s = Math.max(0, D.s - gone); D.sh = Math.max(0, D.sh - gone); D.p = Math.max(0, D.p - gone * 0.7);
  return D;
}
// A story car's dirt for a picture of it standing somewhere (your garage, the home menu, the trailer): read once, kept
const DIRT_READ = new WeakMap();
function dirtOfCar(car) {
  if (!car || !car.dirt || typeof car.dirt !== 'object') return null;
  let r = DIRT_READ.get(car.dirt); const t = Math.floor(dirtNow() / 5);   // (again as the story's clock goes on: it dries)
  if (!r || r.t !== t) { r = dirtFromSave(car.dirt); r.t = t; DIRT_READ.set(car.dirt, r); }
  return dirtClean(r) ? null : r;
}
// What your car carries now
function dirtMine() {
  if (!S.dirtS || S.dirtCar !== CAREER_CAR) {   // (a new drive, or another car: clean, or as it was left)
    S.dirtCar = CAREER_CAR; const own = CAREER_CAR || CFG.ownLook;
    S.dirtS = own && own.dirt ? dirtFromSave(own.dirt) : dirtNew();
  }
  return S.dirtS;
}
function dirtKeep(D) { if (!CAREER_CAR) return; const o = dirtToSave(D); if (o) CAREER_CAR.dirt = o; else delete CAREER_CAR.dirt; }
// Washed, in your own garages and at Bill's in the story, free. C does it, on the car you are looking at (the readouts' line for
// it, which touch and controllers read too: 408): by hand (409-wash.js), or at once where that can't be drawn or you skip it
function dirtWash(car) { if (!washOpen(car)) dirtWashNow(car); }
function dirtWashNow(car) {
  const x = car.dirt && car.dirt.x; car.dirt = {w: 100, t: Math.round(dirtNow())}; if (x) car.dirt.x = x; if (S && S.dirtCar === car) S.dirtS = null;
  sfx('splash', 0.35); setTimeout(() => sfx('splash', 0.2), 350); careerSave();
  dirtRoomAgain(); GW.msg = 'Washed the ' + carTitle(car) + '. It cleans up nicely.'; GW.msgT = 3;
}
function dirtRoomAgain() {
  if (GW.on) { const sp = GW.spec, p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch, work: GW.work}; gwEnter(sp); Object.assign(GW, p); }   // (the room made again, as after the bench: the box models' colors are baked in)
}
const dirtWashLine = car => { const t = dirtSay(car); return t ? [[t + '   C: wash it', '#c9a36a', 14]] : []; };
// In words, for the garage: '' for a car clean enough
function dirtSay(car) {
  const D = dirtOfCar(car); if (!D) return '';
  return D.m > 0.5 ? 'Covered in mud' : D.m > 0.12 ? 'Muddy' : D.d > 0.5 ? D.old > 0.5 ? 'Under years of dust' : 'Thick with dust' : D.d > 0.15 ? 'Dusty' : D.p > 0.25 || D.s > 0.25 ? 'Snowy' : D.m + D.d > 0.06 ? 'A little dirty' : '';
}

// ---- What is happening to it
// The kind of map you are on, seen through the open world
const dirtMapKind = () => MAP_KIND === 'world' ? (WORLD && WORLD.ctx ? WORLD.ctx.kind : '') : MAP_KIND;
const dirtRgb = s => s.split(',').map(Number);
// The mud and the dust of the ground at a point: the trails' own (046), or the color of the ground as it is painted
function dirtGround() {
  const K = dirtMapKind(), Q = OFFROAD[K];
  if (Q) return {mud: K === 'cedar' || K === 'bayou' ? [84, 61, 41] : dirtRgb(Q.clod[0]).map(v => v * 0.6), dust: dirtRgb(Q.dust)};
  let c = null;
  try { c = skidGround(S.x, S.y); } catch (e) { c = null; }
  if (!c || !c.loose || c.c[2] > c.c[0]) return {mud: [92, 68, 46], dust: [180, 154, 114]};
  const dry = 1 / (1 - 0.28 * (S.rain || 0)), g = c.c.map(v => v * dry);   // (as when dry: the shader darkens what is wet. Already paler than the ground, as where a tire scraped it)
  return {mud: [g[0] * 0.56, g[1] * 0.5, g[2] * 0.44], dust: [g[0] * 0.55 + 82, g[1] * 0.55 + 70, g[2] * 0.55 + 50].map(v => Math.min(225, v))};
}
const dirtTo = (c, to, k) => { for (let i = 0; i < 3; i++) c[i] += (to[i] - c[i]) * k; };
const dirtAdd = (v, rate, top) => v < top ? Math.min(top, v + rate * (1.15 - v / top)) : v;   // (toward top, slower as it gets there)
// One car's numbers a moment on. E: {v speed, spin wheelspin m/s, loose, mud (in a hole or a bog), snowy ground, wet road,
// fall 0-1, flakes, water depth, hot (0-1, the hood's warmth), roof (something overhead), cold (snow stays)}
function dirtGrow(D, dt, E) {
  const v = E.v, go = clamp(v / 9, 0, 1), fling = (go + clamp(E.spin / 6, 0, 1) * 0.8) * (1 - (E.flaps || 0));   // (flaps: what mud flaps stop, 405)
  // Thrown up by the wheels
  if (E.mud) { D.m = dirtAdd(D.m, 0.16 * fling * dt, 1); D.mw += (1 - D.mw) * Math.min(1, fling * dt * 1.5); if (E.g) dirtTo(D.mc, E.g.mud, Math.min(1, fling * dt)); }
  else if (E.loose && !E.snowy && !E.water) {
    const w = clamp((E.wet - 0.15) / 0.5, 0, 1);
    if (w > 0) { D.m = dirtAdd(D.m, 0.02 * fling * w * dt, 0.8); D.mw += (1 - D.mw) * Math.min(1, fling * w * dt * 0.6); if (E.g) dirtTo(D.mc, E.g.mud, Math.min(1, fling * w * dt * 0.25)); }
    if (w < 1) { D.d = dirtAdd(D.d, 0.013 * fling * (1 - w) * (E.dusty || 1) * dt, 0.95); if (E.g) dirtTo(D.dc, E.g.dust, Math.min(1, fling * dt * 0.12)); }
  }
  if (E.snowy) {
    D.p = dirtAdd(D.p, 0.022 * fling * dt, 0.95);
    if (!E.loose) { D.d = dirtAdd(D.d, 0.004 * go * dt, 0.38); dirtTo(D.dc, [150, 150, 150], Math.min(1, go * dt * 0.05)); }   // (a winter road's gray spray)
  } else if (D.p > 0) D.p = Math.max(0, D.p - dt * (0.006 + 0.012 * go) * (E.cold ? 0.3 : 1));
  // The dust of years in a barn (old: how much of it is that) blows off as it drives, down to what sticks, and the wipers clear the glass
  if (D.old > 0 && v > 3) { const k = go * dt / 45; D.old = Math.max(0, D.old - k); if (D.d > 0.45) D.d = Math.max(0.45, D.d - k * 0.5); }
  // From the sky
  const rain = E.roof || E.flakes ? 0 : E.fall, snow = E.roof || !E.flakes ? 0 : E.fall, spray = !E.loose && !E.flakes ? 0.75 * E.wet * go : 0;
  if (snow > 0.03) {
    const still = clamp(1 - v / 7, 0, 1);
    D.s = dirtAdd(D.s, 0.011 * snow * still * dt, 1); D.sh = dirtAdd(D.sh, 0.011 * snow * still * (1 - E.hot) * dt, 1);
  }
  if (v > 6) { const off = (v - 6) * 0.0028 * dt; D.s = Math.max(0, D.s - off); D.sh = Math.max(0, D.sh - off * 1.3); }   // (blown off)
  if (E.hot > 0) D.sh = Math.max(0, D.sh - 0.022 * E.hot * dt);
  if (!E.cold && !snow) { const melt = 0.006 * dt * (1 + 5 * rain); D.s = Math.max(0, D.s - melt); D.sh = Math.max(0, D.sh - melt); }
  const wet = Math.max(rain > 0 ? 0.35 + 0.65 * rain : 0, spray, E.water > 0.05 ? 1 : 0);
  if (D.w < wet) D.w = Math.min(wet, D.w + dt * (E.water > 0.05 ? 1.5 : 0.16 * (0.3 + rain + spray))); else D.w = Math.max(wet, D.w - dt * (0.012 + 0.02 * go));
  // Washed off: by rain slowly, by wading quickly, though never spotless out of a river
  if (rain > 0.05) { D.d = Math.max(0, D.d - 0.011 * rain * dt); D.m = Math.max(0, D.m - 0.0045 * rain * dt); D.p = Math.max(0, D.p - 0.02 * rain * dt); D.mw += (1 - D.mw) * Math.min(1, dt * 0.2 * rain); }
  if (E.water > 0.08) {
    const k = clamp(E.water / 0.5, 0.2, 1) * (0.35 + go) * dt;
    if (!E.mud) { if (D.m > 0.12) D.m = Math.max(0.12, D.m - 0.16 * k); D.mw = Math.min(1, D.mw + k); }
    if (D.d > 0.08) D.d = Math.max(0.08, D.d - 0.2 * k); D.p = Math.max(0, D.p - 0.3 * k);
  } else if (D.mw > 0 && !E.mud && rain < 0.05) D.mw = Math.max(0, D.mw - dt / (E.wet > 0.4 ? 220 : 75));   // (dry in a minute or so)
}
const DIRT_E = {v: 0, spin: 0, loose: false, mud: false, snowy: false, wet: 0, fall: 0, flakes: false, water: 0, hot: 0, roof: false, cold: false, dusty: 1, g: null}, DIRT_F = {};
function dirtStep(dt) {
  if (SHOWCASE || !S || dt <= 0 || CFG.horse || CFG.ball) return;
  const E = DIRT_E, K = dirtMapKind(), Q = OFFROAD[K], D = dirtMine(), m0 = D.m, d0 = D.d;
  if ((DIRT.gT -= dt) <= 0) { DIRT.gT = 0.4; DIRT.g = dirtGround(); }
  const down = !(S.hz > 0.05), ice = Q && (S.offK === 'ice' || S.offK === 'planks');
  E.v = Math.hypot(S.v, S.vy || 0); E.spin = down && S.engineOn ? Math.max(0, Math.abs(S.ww || 0) - Math.abs(S.v)) : 0;
  E.cold = K === 'frost' || wxFlakes(); E.snowy = down && !ice && (K === 'frost' || snowing() || wxUnder() > 0.3);
  E.loose = down && !ice && onDirt(); E.mud = down && !!Q && S.offK === 'mud'; E.wet = wxFlakes() ? 0 : S.rain || 0;
  if (K === 'bayou' && E.loose && !E.mud) E.wet = Math.max(E.wet, 0.34);   // (the swamp's road never quite dries)
  E.flaps = CFG.flaps || 0; E.fall = wxFall(); E.flakes = !!wxFlakes(); E.water = down ? S.water || 0 : 0; E.dusty = Q ? clamp(Q.dusty, 0.4, 1.4) : 1; E.g = DIRT.g;
  E.hot = CFG.electric ? 0 : clamp(((S.temp || 20) - 45) / 35, 0, 1) * (S.engineOn ? 1 : 0.5);
  E.roof = bfUnder() || (NIGHT_WORLD ? !!nightTunnelAt(S.x, S.y) : isNightMap() && nightCover(S.x, S.y) === 2);
  dirtGrow(D, dt, E); if (D.wax > 0) washWax(D, m0, d0, E.v, dt);   // (washed by hand: it sticks less for a while, 409-wash)
  if (CAREER_CAR && !STUDIO && (DIRT.save -= dt) <= 0) { DIRT.save = 1; dirtKeep(D); }
  // The rest of the traffic and the field, all as one car driven at a fair pace over the same ground
  const mk = MAP_KIND + '|' + K; let F = DIRT.field;
  if (!F || F.S !== S) { F = DIRT.field = {S, go: dirtNew(), still: dirtNew(), mk}; }
  if (F.mk !== mk) { F.mk = mk; if (MAP_KIND === 'world') { F.go.m *= 0.3; F.go.d *= 0.3; } }   // (other cars, somewhere else)
  const race = !!(RX && RX.ais && RX.ais.length), O = Object.assign(DIRT_F, E);
  O.flaps = 0; O.roof = false; O.spin = race ? 1 : 0; O.water = 0; O.hot = 1; O.snowy = K === 'frost' || snowing() || wxUnder() > 0.3;
  O.v = race ? Math.min(12, Math.max(E.v, 0)) : 11; O.loose = (isDirtMap(K) && !(K === 'coyote')) || (K === 'coyote' && E.loose); O.mud = !!Q && (K === 'cedar' || K === 'bayou') && race && E.mud;
  dirtGrow(F.go, dt, O);
  if (!race && F.go.d > 0.35) F.go.d = 0.35; if (!race && F.go.m > 0.4) F.go.m = 0.4;   // (traffic is never filthy)
  O.v = 0; O.hot = 0; O.spin = 0; O.mud = false; dirtGrow(F.still, dt, O);
}
// Whose dirt the car being drawn shows (from drawModelOf), with how much of it: [state, share], or null for a clean one
const DIRT_HIT = [null, 1, null], DIRT_NONE = dirtNew();   // (and whose rust: 192)
function dirtFor(b) {
  const C = CARS[b]; DIRT_HIT[0] = null; DIRT_HIT[1] = 1; DIRT_HIT[2] = null;
  if (!C || C.horse || C.ball || !(C.shape || C.sideShape) || (C.shape && C.shape.anim)) return null;
  DIRT_HIT[2] = rustOf();
  if (DRAW_PLAYER && !SHOWCASE) DIRT_HIT[0] = dirtMine();
  else if (WEAR_CAR) DIRT_HIT[0] = dirtOfCar(WEAR_CAR);   // (a story car of yours: the home menu, a Studio shoot, the trailer)
  else if (SHOWCASE) return null;
  else {
    const F = DIRT.field;
    DIRT_HIT[0] = !F || F.S !== S ? null : PARKED_CAR ? F.still : F.go;
    if (!PARKED_CAR) { const s = (b.length * 7 + b.charCodeAt(0) * 3 + b.charCodeAt(b.length - 1) + (CFG.paint ? CFG.paint.charCodeAt(2) + CFG.paint.charCodeAt(5) : 0)) % 11; DIRT_HIT[1] = 0.6 + s * 0.045; }   // (each its own amount, the same every frame)
  }
  if (dirtClean(DIRT_HIT[0])) { if (!DIRT_HIT[2]) return null; DIRT_HIT[0] = DIRT_NONE; }   // (clean, but rusty)
  return DIRT_HIT;
}

// ---- In a replay (409-replays.js): how dirty it was, every 2 s while that changes, as in a save but with no clock
const DIRT_RP = 2;
function dirtRecord(Q) {
  if ((Q.n - 1) % Math.round(DIRT_RP / RP_DT) || !S.dirtS) return;
  const L = Q.head.dirt || (Q.head.dirt = []), o = dirtToSave(S.dirtS) || {}; delete o.t; delete o.x;
  const s = JSON.stringify(o); if (s !== (Q.dirtWas || '{}')) { Q.dirtWas = s; L.push([Q.n - 1, o]); }
}
// (at sample i, k: eased in from the one before over those 2 s. The rivals drove the same race, so they get the same)
function dirtReplay(h, at) {
  const L = Array.isArray(h.dirt) ? h.dirt : [], step = DIRT_RP / h.dt; let j = -1; while (j + 1 < L.length && L[j + 1][0] - step <= at) j++;
  const b = dirtFromSave(j < 0 ? null : L[j][1]), a = j < 1 ? null : dirtFromSave(L[j - 1][1]), k = j < 0 ? 1 : clamp((at - L[j][0]) / step + 1, 0, 1);
  if (a) for (const q of ['m', 'mw', 'd', 's', 'sh', 'p', 'w', 'old']) b[q] = a[q] + (b[q] - a[q]) * k;
  S.dirtS = b; S.dirtCar = CAREER_CAR; DIRT.field = {S, mk: '', go: b, still: dirtNew()};
}

// ---- To the shader
// The car's measurements: its axles, the tire's radius, the ends, the belt line, the foot of the windshield, the roof
const DIRT_SHAPES = new Map(), DIRT_N = 28;   // (DIRT_N: how many numbers the shader gets)
function dirtShape(id) {
  let s = DIRT_SHAPES.get(id);
  if (s) return s;
  const B = dentShape(id), C = CARS[id], sh = C.shape || C.sideShape, bike = !!(sh.bike || sh.trike), top = Math.max(...sh.parts.filter(q => !riderPart(q, sh)).map(q => q[6]));
  const glass = sh.parts.some(q => q[0] === 'g') && !bike;
  const ps = sh.parts.filter(q => q[0] === 'p' || q[0] === 's'), main = ps.length ? ps.reduce((m, q) => (q[2] - q[1]) * (q[6] - q[5]) > (m[2] - m[1]) * (m[6] - m[5]) ? q : m) : null;
  s = {sill: main ? clamp(main[5], 0.1, B.belt - 0.3) : 0.15, fa: B.fa, ra: B.ra, r: C.r || 0.3, u0: B.u0, u1: B.u1, belt: glass ? B.belt : Math.max(0.6, top * 0.7), ws: glass ? B.ws : bike ? 99 : B.ws, H: Math.max(top, B.top), wipe: glass ? B.w : 0};
  DIRT_SHAPES.set(id, s);
  return s;
}
function dirtPack(a, H, id, r, dz = 0, rdz = dz) {   // (rdz: how far the rust goes up with the body, 0 for a smooth one, whose own frame moves)
  const D = H[0], k = H[1], B = dirtShape(id), c = D.mc, e = D.dc;
  a[0] = D.m * k; a[1] = Math.pow(D.d * k, 0.8); a[2] = D.s; a[3] = D.w; a[4] = c[0] / 255; a[5] = c[1] / 255; a[6] = c[2] / 255; a[7] = D.mw;
  a[8] = e[0] / 255; a[9] = e[1] / 255; a[10] = e[2] / 255; a[11] = LOWG() ? 0 : 1; a[12] = D.sh; a[13] = D.p * k; a[14] = B.wipe; a[15] = B.ws;
  a[16] = B.fa; a[17] = B.ra; a[18] = r || B.r; a[19] = B.H + dz; a[20] = B.u0; a[21] = B.u1; a[22] = B.belt + dz; a[23] = B.sill + dz; a[24] = D.old;
  a.rust = H[2] ? rustArr(H[2], id, rdz) : null; a[27] = a.rust ? a.rust.count : 0;
  return a;
}
// A reused array for a car drawn this frame (back to the first at the start of the frame, from glcBegin)
const dirtArr = () => DIRT.arrs[DIRT.used] ? DIRT.arrs[DIRT.used++] : (DIRT.arrs[DIRT.used++] = new Float32Array(DIRT_N));

// What a pixel of the car becomes. b: where it is in the car's frame (for a wheel, round its axle in tire radii); n: which
// way it faces; kind 0 paint, trim and the rest, 1 glass, 2 a lamp, 3 a wheel, 4 a rider; dist: from the eye.
// mc: color and how much of it is lit whatever the sun does; mp: reflection, at grazing angles, highlight, its tightness;
// N: the normal in the world, roughened by drops
const DIRT_GLSL = `
  #ifdef WASH
  uniform sampler2D uWash; uniform vec4 uWb; uniform vec4 uWx; uniform vec3 uWo; uniform vec2 uWf;   // (being washed, 409-wash: what is left where)
  #endif
  uniform vec4 uK[7];   // [mud, dust, snow, wet] [mud color, how wet] [dust color, detail] [hood snow, packed snow, wiped glass's half width, foot of the windshield] [front axle, rear axle, tire radius, height] [tail, nose, belt, bottom of the painted body] [settled dust, -, -, how many spots of rust]
  ${CAR_NOISE_GLSL}
  ${RUST_GLSL}
  #ifdef WASH
  ${WASH_GLSL}
  #endif
  void carDirt(vec3 b, vec3 n, float kind, bool trim, float dist, inout vec4 mc, inout vec4 mp, inout vec3 N) {
    float mud = uK[0].x, dust = uK[0].y, wet = uK[0].w, snT = uK[0].z, snH = uK[3].x, ps = uK[3].y, r = uK[4].z, belt = uK[5].z, H = uK[4].w;
    bool wheel = kind > 2.5 && kind < 3.5;
    float fine = uK[2].w * (1.0 - smoothstep(7.0, 22.0, dist));
    vec3 bq = vec3(0.8 * b.x + 0.6 * b.z, 0.0, 0.8 * b.z - 0.6 * b.x); bq = vec3(bq.x, 0.8 * b.y + 0.6 * bq.z, 0.8 * bq.z - 0.6 * b.y);   // (turned, or the noise's own grid shows on flat panels)
    float n1 = kn(bq * 3.3 + 9.0), n2 = kn(bq * 11.0 + 3.0), n3 = fine > 0.0 ? mix(0.5, kn(bq * 34.0), fine) : 0.5, n4 = fine > 0.0 ? mix(0.5, kn(bq * 88.0), fine) : 0.5;
    if (uK[6].w > 0.5 && kind < 0.5 && !trim) carRust(b, n, n1, n2, n3, n4, fine, mc, mp, N);   // (under whatever is on the car)
    #ifdef WASH
    vec4 wz = washAt(vP, n); float wk = clamp(wz.x + (n2 - 0.5) * 2.2 * wz.x * (1.0 - wz.x), 0.0, 1.0), wsn = clamp((wk - uWx.z) / (1.0 - uWx.z), 0.0, 1.0);
    mud *= wk; dust *= wk; snT *= wsn; snH *= wsn; ps *= wsn; wet = max(wet, wz.z);
    #endif
    float up = smoothstep(0.35, 0.8, n.z), da, arch, low, tail, fan = 0.0, st = 0.5, a, pk;   // a: how much mud lands here, pk: packed snow
    if (wheel) {
      float rr = length(b.xz), tread = smoothstep(0.9, 0.99, rr);
      arch = 1.0; low = 1.0; tail = 0.0;
      a = mix(0.62, 1.0, smoothstep(0.5, 0.8, rr)) + 0.25 * tread; pk = 0.5 + 0.22 * smoothstep(0.55, 0.9, rr) - 0.16 * tread;
    } else {
      vec2 df = vec2(b.x - uK[4].x, b.z - r), dr = vec2(b.x - uK[4].y, b.z - r);
      da = min(length(df), length(dr)) / r;
      arch = 1.0 - smoothstep(1.0, 1.75 + 0.7 * mud, da);
      float hs = uK[5].w; low = 1.0 - smoothstep(hs - 0.05, hs + (0.3 + 0.8 * mud) * (belt - hs), b.z);
      // thrown back in a fan behind each wheel, rising as it goes
      vec2 tf = vec2(-df.x, -dr.x) / 1.5; vec2 on = step(0.0, tf) * max(vec2(0.0), 1.0 - tf);
      vec2 hi = r * (1.0 + 1.5 * tf); vec2 fv = on * (1.0 - smoothstep(hi * 0.55, hi * 1.35, vec2(b.z)));
      fan = max(fv.x, fv.y);
      // spray leaves streaks pointing away from the wheel that threw it
      vec2 nw = length(df) < length(dr) ? df : dr;
      st = mud > 0.0 ? kn(abs(n.z) < 0.6 && abs(n.x) < 0.6 ? vec3(atan(nw.y, -nw.x) * 11.0 + 40.0, length(nw) * 2.6, b.y + 6.0) : vec3(b.x * 2.2, b.y * 9.0, b.z * 9.0) + 21.0) : 0.5;
      tail = (1.0 - smoothstep(0.02, 0.45, b.x - uK[5].x)) * (1.0 - smoothstep(belt * 0.75, belt * 1.35, b.z));
      a = max(max(low * 0.92, arch), max(fan * 0.95, tail * 0.85));
      // a hard run in deep mud reaches everything
      a = max(a, smoothstep(0.5, 1.0, mud) * mix(0.52, 0.26, smoothstep(belt * 0.7, H * 0.95, b.z)));
      pk = max(max(arch * 1.05, low * 0.62), max(fan * 0.6, tail * 0.55)) * (1.0 - 0.6 * up);
    }
    // the windshield's two wiped arcs stay nearly clear
    float keep = 1.0;
    if (kind > 0.5 && kind < 1.5) {
      if (uK[3].z > 0.0 && n.x > 0.2) {
        float w = uK[3].z, h = (b.z - belt) / max(0.3, sqrt(max(0.0, 1.0 - n.z * n.z)));
        vec2 p1 = vec2(b.y + 0.62 * w, h + 0.1), p2 = vec2(b.y - 0.08 * w, h + 0.1);
        float R = 0.86 * w, s1 = (1.0 - smoothstep(R - 0.03, R + 0.01, length(p1))) * smoothstep(-0.02, 0.05, p1.y - 0.13), s2 = (1.0 - smoothstep(R - 0.03, R + 0.01, length(p2))) * smoothstep(-0.02, 0.05, p2.y - 0.13);
        keep = 1.0 - 0.93 * max(s1, s2) * (1.0 - uK[6].x);   // (nobody has wiped a car in a barn)
      }
    }
    float soft = kind > 0.5 && kind < 1.5 ? 0.6 : kind > 1.5 && kind < 2.5 ? 0.75 : kind > 3.5 ? 0.6 : 1.0;
    // Rain: darker cloth and rubber, glossier paint, drops standing on it and runs down the sides
    if (wet > 0.0) {
      float runs = (1.0 - up) * smoothstep(0.58, 0.8, kn(vec3(b.x * 34.0, b.y * 34.0, b.z * 2.2))) * uK[2].w * (1.0 - smoothstep(10.0, 28.0, dist));
      float drop = fine * smoothstep(0.62, 0.7, kn(b * vec3(62.0, 62.0, 50.0) + 5.0)) * (kind > 2.5 ? 0.0 : 0.7);
      mc.rgb *= 1.0 - wet * (kind > 2.5 ? 0.3 : 0.17) * (1.0 - mc.w) - wet * runs * 0.055;
      mp += wet * vec4(kind > 0.5 && kind < 1.5 ? 0.0 : 0.05, 0.16, 0.35, 0.0); mp.w = mix(mp.w, max(mp.w, 70.0), wet * 0.7);
      mc.rgb += wet * drop * vec3(0.075, 0.08, 0.085); mp.z += wet * drop * 0.5;
      N = normalize(N + wet * (drop * 0.35 + runs * 0.14) * (kind > 0.5 && kind < 1.5 ? 0.25 : 1.0) * (vec3(n3, n4, n2) - 0.5));
    }
    // Dust: a film, heavy at the back, low down and on whatever faces up
    if (dust > 0.0) {
      float f = wheel ? 0.85 : 0.48 + 0.28 * up + 0.36 * low + 0.42 * tail + 0.22 * arch + 0.12 * smoothstep(uK[5].y, uK[5].x, b.x);
      f = mix(f, 0.68 + 0.42 * up + 0.08 * low, uK[6].x);   // (settled from above over years, not thrown up)
      f = clamp(dust * f * (0.72 + 0.56 * n1) * (0.88 + 0.24 * n3), 0.0, 0.86 + 0.07 * uK[6].x) * mix(1.0, soft, 0.6 - 0.25 * uK[6].x) * keep;
      mc.rgb = mix(mc.rgb, uK[2].rgb * (0.94 + 0.12 * n2) * (1.0 - 0.42 * wet), f); mc.w *= 1.0 - 0.45 * f; mp *= vec4(1.0 - f, 1.0 - f, 1.0 - 0.95 * f, 1.0);
    }
    // Mud: a smear, spatter round its edges, and caked where enough of it landed
    if (mud > 0.0) {
      a *= mud * mix(1.0, soft, 0.5) * keep;
      float film = smoothstep(0.03, 0.62, a) * 0.74 * (0.45 + 0.5 * n1 + 0.6 * st) + (1.0 - fine) * 0.1 * a;
      float t = a * 1.42 + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.3 + (st - 0.5) * 0.5 + (n3 - 0.5) * 0.3 + (n4 - 0.5) * 0.14, cake = smoothstep(0.46, 0.74, t);
      float th = 0.8 - 0.24 * min(1.0, a * 1.5), spat = fine * smoothstep(th, th + 0.05, n3 * 0.62 + n4 * 0.3 + n2 * 0.08) * smoothstep(0.02, 0.16, a);
      float cov = clamp(max(film, max(cake * 0.97, spat * 0.92)), 0.0, 1.0), w = clamp(uK[1].w * (0.75 + 0.5 * n1), 0.0, 1.0);
      vec3 col = mix(uK[1].rgb * 1.62 + 0.075, uK[1].rgb * 0.86, w) * (0.62 + 0.34 * n1 + 0.26 * n2 + 0.2 * n3 * cake + 0.22 * (st - 0.5)) * mix(1.12, 0.94, cake);
      mc.rgb = mix(mc.rgb, col, cov); mc.w *= 1.0 - 0.7 * cov;
      mp = mix(mp, vec4(0.0, 0.02 + 0.05 * w * cake, 0.3 * w * cake, 22.0), cov);
      N = normalize(N + cake * fine * 0.3 * (vec3(n3, n4, n2) - 0.5));
    }
    // Snow and slush packed in low
    if (ps > 0.0 && kind < 3.5) {
      float t = pk * ps * 1.25 * soft * keep + ((n1 - 0.5) * 0.55 + (n2 - 0.5) * 0.4) * (wheel ? 0.6 : 1.0) + (n3 - 0.5) * 0.2, cov = wheel ? smoothstep(0.1, 0.78, t) * 0.8 : max(smoothstep(0.42, 0.66, t) * 0.94, smoothstep(0.05, 0.8, pk * ps) * 0.34 * keep);
      mc.rgb = mix(mc.rgb, vec3(0.77, 0.8, 0.84) * (0.84 + 0.2 * n2 + 0.08 * n3), cov); mc.w *= 1.0 - 0.6 * cov; mp *= 1.0 - 0.9 * cov;
    }
    // Snow lying on top: the hood its own amount, over a warm engine
    if (kind < 2.5) {
      float hood = smoothstep(uK[3].w - 0.12, uK[3].w + 0.02, b.x) * (1.0 - smoothstep(belt + 0.05, belt + 0.25, b.z)), s = mix(snT, snH, hood);
      if (s > 0.0) {
        float face = kind > 0.5 && kind < 1.5 ? smoothstep(0.3, 0.75, n.z) * max(keep, 0.12) : smoothstep(0.5, 0.78, n.z);
        float v = 0.5 + (n1 * 0.5 + n2 * 0.34 + n3 * 0.16 - 0.5) * 1.5, cov = face * max(smoothstep(0.0, 0.16, s * 1.35 - v), 0.45 * smoothstep(0.0, 0.5, s));
        mc.rgb = mix(mc.rgb, vec3(0.93, 0.95, 0.985) * (0.93 + 0.07 * n2 + 0.05 * n3), cov); mc.w = mix(mc.w, 0.1, cov); mp *= 1.0 - 0.95 * cov;
        N = normalize(N + cov * 0.28 * (vec3(n2, n1, n3) - 0.5));
      }
    }
    #ifdef WASH
    washSuds(b, wz, wk, n1, n2, n3, n4, mc, mp, N);
    #endif
  }`;

// ---- The box models on the graphics chip
// What a box is made of, by its part kind (140's part letters), and the code for it in the alpha of the solid list's colors,
// which the shader otherwise takes as plain solid
const DIRT_KIND = {g: 1, rg: 1, hl: 2, hlt: 2, tl: 2, pl: 2, am: 2, pu: 2, rh: 4, rj: 4, rp: 4, rs: 4};
const DIRT_CODE = [255, 250, 245, 240, 235, 253];   // (253: trim, which gets as dirty as paint but doesn't rust)
const dirtKind = k => DIRT_KIND[k] || (k === 'p' || k === 's' || k === 'r' || k === 'bf' ? 0 : 5);
// From drawModelOf once a car's faces are in the list, from n0 on
function dirtBoxes(n0, b, R) {
  if (!DIRT.box || GLC.n <= n0 || !R) return;
  const L = GLC.dirt, i = GLC.nDirt++, e = L[i] || (L[i] = {a: 0, b: 0, o: [0, 0, 0], f: [0, 0, 0], r: [0, 0, 0], u: [0, 0, 0], pt: 0, k: null, night: [1, 1, 1]});
  e.a = n0; e.b = GLC.n; e.o[0] = R.ox + GOX; e.o[1] = R.oy + GOY; e.o[2] = R.oz + LIFT; e.f[0] = R.fx; e.f[1] = R.fy; e.f[2] = R.fz; e.r[0] = R.rx; e.r[1] = R.ry; e.r[2] = R.rz; e.u[0] = R.ux; e.u[1] = R.uy; e.u[2] = R.uz;
  const dz = (COSM_DRAW && COSM_DRAW.rideDz) || 0;
  e.pt = BODY_PITCH; e.k = dirtPack(dirtArr(), DIRT.cur, b, CFG.body === b ? CFG.r : 0, dz);
  const q = NIGHT_K !== null ? glsCol(nightTint('#c8c8c8', NIGHT_K)) : null; for (let j = 0; j < 3; j++) e.night[j] = q ? q[j] / 200 : 1;
}
// The solid list drawn, each dirty car's stretch of it with its own numbers (from glsRender's slices)
function dirtDraw(gl, L) {
  let at = 0;
  if (L.kOn) for (let i = 0; i < GLC.nDirt; i++) {
    const e = GLC.dirt[i];
    if (e.a > at) gl.drawArrays(gl.TRIANGLES, at, e.a - at);
    gl.uniform1f(L.kOn, 1); gl.uniform4fv(L.K, e.k); if (e.k.rust) gl.uniform4fv(L.Rs, e.k.rust); gl.uniform3f(L.kO, e.o[0] - CAMX, e.o[1] - CAMY, e.o[2] - CAMZ); gl.uniform3fv(L.kF, e.f); gl.uniform3fv(L.kR, e.r); gl.uniform3fv(L.kU, e.u); gl.uniform1f(L.kP, e.pt); gl.uniform3fv(L.kN, e.night);
    gl.drawArrays(gl.TRIANGLES, e.a, e.b - e.a); gl.uniform1f(L.kOn, 0);
    at = e.b;
  }
  if (GLC.n > at) gl.drawArrays(gl.TRIANGLES, at, GLC.n - at);
}
// In the scenery's pixel shader (220): the car's frame, and the color there. The faces are already lit when they get here,
// each side in its own shade, so the dirt is shaded the same way
const DIRT_BOX_GLSL = `
  uniform float uKon; uniform vec3 uKo; uniform vec3 uKf; uniform vec3 uKr; uniform vec3 uKu; uniform float uKp; uniform vec3 uKn;
  ${DIRT_GLSL}
  vec3 boxDirt(vec3 c, float code, vec3 vw, vec3 n) {
    vec3 q = vw - uKo, b = vec3(dot(q, uKf), dot(q, uKr), dot(q, uKu)), m = vec3(dot(n, uKf), dot(n, uKr), dot(n, uKu)), N = n;
    float kind = floor((1.0 - code) * 51.0 + 0.5), dist = length(vw);
    if (kind > 2.5 && kind < 3.5) { float ax = abs(b.x - uK[4].x) < abs(b.x - uK[4].y) ? uK[4].x : uK[4].y; b = vec3((b.x - ax) / uK[4].z, b.y, b.z / uK[4].z - 1.0); }
    else b = vec3(b.x + b.z * uKp, b.y, b.z - b.x * uKp);
    if (kind > 0.5 && kind < 1.5 && m.z > 0.6) m = vec3(0.7, 0.0, 0.7);   // (a sloped windshield is made of steps: their tops are glass leaning back, not shelves)
    float sh = N.z > 0.6 ? 0.98 : abs(m.x) > 0.6 ? 0.76 : 0.86;
    vec4 mc = vec4(c / (sh * uKn), 0.0), mp = vec4(0.0);
    carDirt(b, m, kind, code < 0.996 && code > 0.988, dist, mc, mp, N);
    float shine = mp.y * 0.55 * pow(1.0 - abs(dot(normalize(vw), n)), 2.0) + mp.z * 0.1 * max(0.0, N.z);   // (wet: a little sky in it)
    return (mc.rgb * sh + vec3(0.6, 0.68, 0.76) * shine) * uKn;
  }`;

// ---- Classic: each face mixed toward the dirt it would carry, a tall one in bands so that it is worst at the bottom
// (from drawBoxNow, only while DIRT.cur is set)
function dirtMix(col, kind, face, u, z, B, H, night) {   // face: 0 side, 1 top, 2 end
  const D = H[0], k = H[1], q = glsCol(col), c = [q[0], q[1], q[2]], soft = [1, 0.35, 0.6, 1, 0.55, 1][kind];
  const m = D.m * k, d = D.d * k, wheel = kind === 3, da = Math.min(Math.hypot(u - B.fa, z - B.r), Math.hypot(u - B.ra, z - B.r)) / B.r, n = 0.5 + 0.5 * Math.sin(u * 7.3 + z * 13.1) * Math.sin(u * 3.1 - z * 9.7);
  const low = wheel ? 1 : 1 - smooth01(B.sill - 0.05, B.sill + (0.3 + 0.8 * m) * (B.belt - B.sill), z), arch = wheel ? 1 : 1 - smooth01(1, 2.1, da), tail = wheel ? 0 : (1 - smooth01(0.02, 0.45, u - B.u0)) * (1 - smooth01(B.belt * 0.75, B.belt * 1.35, z));
  const shade = face === 1 ? 1 : face === 2 ? 0.78 : 0.88, to = (rgb, a) => { for (let i = 0; i < 3; i++) c[i] += (rgb[i] * shade - c[i]) * a; };
  if (D.w > 0) for (let i = 0; i < 3; i++) c[i] *= 1 - 0.16 * D.w;
  if (d > 0) to(D.dc, clamp(d * ((0.3 + 0.3 * (face === 1) + 0.38 * low + 0.4 * tail) * (1 - D.old) + (face === 1 ? 0.95 : 0.68) * D.old), 0, 0.88) * (soft + (1 - soft) * 0.4 * D.old));
  if (m > 0) { const a = Math.max(low * 0.78, arch, tail * 0.85, smooth01(0.55, 1, m) * 0.5) * m * soft; to(D.mc.map(v => (v * 1.62 + 19) * (1 - D.mw) + v * 0.86 * D.mw), clamp(smooth01(0.05, 0.62, a * (0.75 + 0.5 * n)) * 0.94, 0, 1)); }
  if (D.p > 0 && kind !== 4) to([205, 211, 220], smooth01(0.25, 0.8, Math.max(arch, low * 0.6, tail * 0.5) * D.p * k * (0.7 + 0.6 * n)) * 0.85 * soft);
  const s = u > B.ws - 0.05 && z < B.belt + 0.15 ? D.sh : D.s;
  if (s > 0 && face === 1 && (kind < 3 || kind === 5)) to([238, 242, 250], smooth01(0.02, 0.75, s) * (kind === 1 ? 0.2 : 0.96));   // (glass: the steps of a sloped windshield, not shelves)
  const o = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  return night === null ? o : nightTint(o, night);
}
// A side or an end from (ua, va) to (ub, vb), up from z0 to z1; P places a point, fill paints (drawBoxNow's own)
function dirtBands(P, ua, va, ub, vb, z0, z1, col, face, kind, night) {
  const H = DIRT.cur, B = DIRT.shape, h = z1 - z0, nz = h > 0.5 ? 4 : h > 0.24 ? 3 : h > 0.1 ? 2 : 1, len = Math.abs(ub - ua), nu = face === 0 && len > 0.7 ? Math.min(7, Math.ceil(len / 0.6)) : 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nz; j++) {
    const u0 = ua + (ub - ua) * i / nu, u1 = ua + (ub - ua) * (i + 1) / nu, a = z0 + h * j / nz, b = z0 + h * (j + 1) / nz, w0 = nu > 1 ? va + (vb - va) * i / nu : va, w1 = nu > 1 ? va + (vb - va) * (i + 1) / nu : vb;
    seamFill([P(u0, w0, a), P(u1, w1, a), P(u1, w1, b), P(u0, w0, b)], dirtMix(col, kind, face, (u0 + u1) / 2, (a + b) / 2, B, H, night));
  }
}

// A whole box of a dirty car (from drawBoxNow, which has worked out where the eye is: cu, cv, cz)
function dirtBoxNow(P, cu, cv, cz, u0, u1, v0, v1, z0, z1, side, top, end) {
  const K = DIRT.now, N = NIGHT_K, um = (u0 + u1) / 2;
  if (cu > u1) dirtBands(P, u1, v0, u1, v1, z0, z1, end, 2, K, N);
  if (cu < u0) dirtBands(P, u0, v0, u0, v1, z0, z1, end, 2, K, N);
  if (cv > v1) dirtBands(P, u0, v1, u1, v1, z0, z1, side, 0, K, N);
  if (cv < v0) dirtBands(P, u0, v0, u1, v0, z0, z1, side, 0, K, N);
  if (cz > z1) seamFill([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], dirtMix(top, K, 1, um, z1, DIRT.shape, DIRT.cur, N));
}

// ---- From the driver's seat: a rim of dust, mud or snow along the foot of the windshield, below what the wipers reach. It never comes
// far enough in to be in the way. Same corners as cabCracks (143), and called beside it
const cabDirtK = D => Math.max(D.m * 0.8, D.d * 0.6, D.s, D.sh * 0.8);
const cabDirty = () => !!S.dirtS && !SHOWCASE && !CFG.horse && cabDirtK(S.dirtS) > 0.08;
function cabDirt(E, H0, wsU, belt, topU, top, hw) {
  if (!cabDirty()) return;
  const D = S.dirtS, snow = Math.max(D.s, D.sh * 0.8), k = cabDirtK(D);
  const P = (a, b) => cabPoint(E, H0, wsU + (topU - wsU) * b, a * hw, belt + (top - belt) * b);
  const base = snow >= Math.max(D.m * 0.8, D.d * 0.6) ? [232, 237, 244] : D.m * 0.8 >= D.d * 0.6 ? D.mc.map(v => (v * 1.5 + 14) * (1 - D.mw) + v * 0.9 * D.mw) : D.dc, dim = scLight()[1], rgb = base.map(v => Math.round(v * dim));
  const x = ctx, al = 0.5 * smooth01(0.05, 0.7, k);
  x.save();
  // (a strip along the bottom, where the wipers push it, fading upward in three steps. Not up the sides: a smooth cabin's
  // pillars stand inside these corners, and it would hang in the side window)
  const strip = (pts, a) => { const q = pts.map(p => P(p[0], p[1])); if (q.some(p => !p)) return; x.fillStyle = `rgba(${rgb},${a.toFixed(3)})`; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath(); x.fill(); };
  for (let j = 1; j <= 3; j++) {
    const h = 0.034 * j;
    strip([[-0.86, 0], [0.86, 0], [0.8, h * 0.5], [0.7, h * 1.3], [0.55, h * 0.8], [0.1, h * 1.8], [-0.3, h * 0.8], [-0.62, h * 1.2], [-0.78, h * 0.5]], al * 0.5);
  }
  // spatter just inside the rim, always the same specks
  if (!DIRT.specks) { const r = seeded(31), L = DIRT.specks = []; for (let i = 0; i < 90; i++) { const e = r(), t = r(); L.push([(e * 2 - 1) * 0.86, 0.02 + t * t * 0.15, r()]); } }
  x.fillStyle = `rgba(${rgb},${(al * 1.3).toFixed(3)})`; x.beginPath();
  const n = Math.round(90 * smooth01(0.08, 0.8, k));
  for (let i = 0; i < n; i++) { const q = DIRT.specks[i], p = P(q[0], q[1]); if (!p) continue; const R = VH / 700 * (0.8 + q[2] * 2); x.moveTo(p.x + R, p.y); x.arc(p.x, p.y, R, 0, 6.3); }
  x.fill(); x.restore();
}
