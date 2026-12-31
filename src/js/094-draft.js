/* ---------- drafting (slipstreaming) ---------- */
// 2026-12-31, the user asked for it: close behind another car the air is already moving, so there is less drag on you.
// S.tow (yours) and ai.tow (a racer's) are the share of the air drag taken away, 0 in clean air, and all they do is scale
// the drag term in physics() and aiStep. Alone on the road S.tow is exactly 0, so nothing about a car's own figures
// (0-60, top speed, solo laps) changes by a digit.
//   how big a hole: the car in front's frontal area, off its box model (draftSize): a Miata's is small, a truck's big
//   how near: full strength to about 3 m off its bumper, half at about 13 m + 0.4 s of travel (33 m at 110 mph), gone by 90 m
//   how well lined up: full strength within a third of the two cars' widths, gone once you are about a width across
//   how fast: the wake of a slow car is nothing; it comes in from 30 to 70 mph (the drag itself grows with speed squared too)
// A second car farther up the line adds a little, and a car right on your bumper takes a little of your own drag away.
// Cars that count for you: racers, traffic, lapping cars, police and online players where you see them. Ghosts never do, and
// in anything timed on your own (timed runs, the daily challenge, deliveries, lessons, economy runs) there is no draft at
// all, so records and saved ghosts stay fair.
const DRAFT = {t: 0, list: [], now: 0, front: null};
const DR_BASE = 0.38, DR_MOST = 0.48, DR_FAR = 90, DR_PUSH = 0.06, DR_NEAR = 8;   // (share of drag off behind an ordinary car; the most from any; m; the most a car on your bumper gives, and from how near)
const DR_SIZE = new Map();
// A car's {hw half its width, L length, uc its middle (m ahead of its own origin), hole: how much air it moves out of the way (1: an ordinary car)}
function draftSize(body) {
  let q = DR_SIZE.get(body);
  if (!q) {
    const f = wkFoot(body), C = CARS[body] || {}, sh = C.shape || C.sideShape, ps = sh && sh.parts, z = ps && ps.length ? Math.max(...ps.map(p => Math.max(+p[5] || 0, +p[6] || 0))) : 1.35;
    q = {hw: f.w, L: f.u1 - f.u0, uc: (f.u0 + f.u1) / 2, hole: Math.pow(clamp(2 * f.w * z * 0.85 / 2.25, 0.3, 4.5), 0.75)};
    DR_SIZE.set(body, q);
  }
  return q;
}
const drSmooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const draftSpeed = v => drSmooth((v - 13.5) / 18);   // (30 mph to 70)
// The share of its drag a car (me: draftSize) loses behind one other: gap between bumpers, lat how far off its line, v the other's speed
function draftBehind(me, o, gap, lat, v) {
  if (gap > DR_FAR || gap < -0.5 || v < 13.5) return 0;
  const w = me.hw + o.hw, side = drSmooth((0.95 * w + 0.012 * gap - Math.abs(lat)) / (0.62 * w));
  if (!side) return 0;
  const g = Math.max(0, gap - 3) / (10 + 0.4 * v);
  return Math.min(DR_MOST, DR_BASE * o.hole * Math.pow(o.hole / me.hole, 0.25)) / (1 + g * g) * clamp((DR_FAR - gap) / 30, 0, 1) * side * draftSpeed(v);
}
// All of it for one car. cars: [{s: draftSize, du how far ahead its middle is, lat, v}]. Gives the share of drag off
function draftSum(me, cars) {
  let a = 0, b = 0, push = 0;
  for (const c of cars) {
    const gap = Math.abs(c.du) - (me.L + c.s.L) / 2;
    if (c.du > 0) { const k = draftBehind(me, c.s, gap, c.lat, c.v); if (k > a) { b = a; a = k; } else if (k > b) b = k; }
    else if (gap < DR_NEAR && gap > -0.5) push = Math.max(push, DR_PUSH * (1 - Math.max(0, gap) / DR_NEAR) * drSmooth(1.4 - Math.abs(c.lat) / (0.6 * (me.hw + c.s.hw))) * draftSpeed(c.v));
  }
  return Math.min(0.6, a + 0.3 * b * (1 - a) + push);
}
// ---- You
// Is there a draft in what you are doing? Free driving, and races with somebody in them
function draftOn() {
  if (SHOWCASE || STUDIO || S.finished || S.ball || CFG.horse || LESSON !== null || RACE !== null) return false;
  if (EVT === null) return true;
  return !!(RX && RX.armed && RX.t > 0 && !RX.db && !RX.stage && !RX.ev.ghostRun && !RX.ev.eco && (RX.ais.length || RX.ev.mp));
}
// Twenty times a second: who is near, and what they are worth. In between, S.tow eases toward it (a wake takes a moment to close round you, and to let go)
function draftStep(dt) {
  if (!draftOn()) { S.tow = 0; S.towT = 0; return; }
  if ((DRAFT.t -= dt) <= 0) { DRAFT.t = 0.05; S.towT = Math.abs(S.v) < 12 || S.hz > 0.3 ? 0 : draftSum(draftSize(CFG.body), draftCars()); }
  if (!S.towT && !S.tow) { S.tow = 0; return; }
  S.tow = (S.tow || 0) + (S.towT - (S.tow || 0)) * Math.min(1, dt * (S.towT > S.tow ? 4 : 2.2));
  if (S.tow < 1e-3 && !S.towT) S.tow = 0;
}
// The cars about you, measured along the way the two of you are heading (halfway between your headings, so a car ahead
// round a bend is still straight ahead of you)
function draftCars() {
  const out = DRAFT.list; out.length = 0;
  const X = S.x + GOX, Y = S.y + GOY, hx = Math.cos(S.h), hy = Math.sin(S.h), me = draftSize(CFG.body), mx = X + hx * me.uc, my = Y + hy * me.uc;
  const add = (body, x, y, h, v) => {
    const dx = x - mx, dy = y - my;
    if (!(dx * dx + dy * dy < 11000) || !(v > 13)) return;
    const cx = Math.cos(h), cy = Math.sin(h); if (cx * hx + cy * hy < 0.75) return;   // (going your way)
    const s = draftSize(body); let fx = hx + cx, fy = hy + cy; const n = Math.hypot(fx, fy); fx /= n; fy /= n;
    const ex = dx + cx * s.uc, ey = dy + cy * s.uc;
    out.push({s, du: ex * fx + ey * fy, lat: ey * fx - ex * fy, v});
  };
  if (EVT !== null && RX) for (const ai of RX.ais) { if (Math.abs(ai.v - S.v) < 60) { const p = aiPose(ai); add(ai.body, p.x + GOX, p.y + GOY, p.h, ai.v); } }
  for (const c of S.traffic) { const p = carPos(c); add(c.body, p.x + GOX, p.y + GOY, Math.atan2(p.hy, p.hx), c.v); }
  const R = MAP_KIND === 'world' || LOC ? nightRegion() : null, nx = R ? R.ox : 0, ny = R ? R.oy : 0;
  for (const t of S.ntr || []) if (!t.wreck && t.x !== undefined && t.h !== undefined) add(t.body, t.x + nx, t.y + ny, t.h, t.v);
  if (LOC || MAP_KIND === 'world') {
    if (WL.s === S) for (const c of WL.cars) if (c.li >= 0 && !c.wreck) add(c.body, c.x, c.y, c.h, c.v);
    if (TL.s === S) for (const c of TL.cars) if (c.li >= 0 && !c.wreck) add(c.body, c.x, c.y, c.h, c.v);
    if (LAPS.s === S) for (const T of LAPS.tracks.values()) for (const c of T.cars) if (!c.wreck) add(c.body, c.x, c.y, c.h, c.v);
    if (COP.s === S) for (const u of COP.units) if (!u.wreck) add(u.body, u.x, u.y, u.h, u.v);
  }
  if (MP) for (const [P, q] of netVisible()) { const b = P.buf[P.buf.length - 1]; add(P.car, q.x, q.y, q.h, b ? b.v : 0); }
  return out;
}
// ---- The racers
// Their draft, twenty times a second from eventTick, by the same sums: along the road and across it
function draftRace(dt) {
  if ((RX.drT = (RX.drT || 0) - dt) > 0) return;
  RX.drT = 0.05;
  const off = !draftOn() || RX.kind === 'strip', A = off ? [] : draftField();
  for (const ai of RX.ais) ai.towT = off || ai.hz > 0.3 ? 0 : draftFor(A, ai);
}
function draftField() {
  const A = RX.ais.map(o => ({o, s: draftSize(o.body), u: o.u, lat: o.lat, v: o.v}));
  if (RX.done === null) A.push({o: null, s: draftSize(CFG.body), u: RX.prog, lat: RX.lat, v: S.v});
  if (isNightCity()) for (const t of S.ntr || []) if (!t.wreck && !t.sr && t.dir > 0 && t.v > 13) A.push({o: t, s: draftSize(t.body), u: t.u, lat: t.lat, v: t.v});
  return A;
}
function draftFor(A, ai) {
  const me = draftSize(ai.body), L = RX.L, near = [];
  for (const b of A) { if (b.o === ai) continue; const du = wrapGap(b.u - ai.u, L); if (du > -20 && du < DR_FAR + 15 && Math.abs(b.lat - ai.lat) < 4) near.push({s: b.s, du, lat: b.lat - ai.lat, v: b.v}); }
  return near.length ? draftSum(me, near) : 0;
}
// What is left of a racer's air drag, 1 in clean air (each step, from aiStep and the street racers' srDrive)
function draftAi(ai, dt) {
  const T = ai.towT || 0; if (!T && !ai.tow) return 1;
  ai.tow = (ai.tow || 0) + (T - (ai.tow || 0)) * Math.min(1, dt * (T > (ai.tow || 0) ? 4 : 2.2));
  return 1 - ai.tow;
}
// How a racer uses it (from aiLane, seven times a second). On a straight it tucks in behind a car it could catch and lets the
// hole pull it along; then, with that run on, it swings out in time to go by, and the usual lane choice takes over (it finds
// the clear side, and a lane with a car alongside stays shut). In the bends it drives as it always did. Gives the car to sit
// behind, or null
function draftTuck(ai, bodies) {
  if (ai.outT > 0) { ai.outT -= 0.15; return null; }
  if (ai.v < 26 || hasBlocks() || isDirtMap(RX.ev.map) || draftStraight(ai.u) < ai.v * 1.5) return null;
  const d = aiDims(ai); let b0 = null, g0 = 50;
  for (const b of bodies) {
    if (b.o === ai) continue;
    const g = b.u - ai.u - (d.L + b.L) / 2;
    if (g > 0.3 && g < g0 && Math.abs(b.lat - ai.lat) < 4.2) { b0 = b; g0 = g; }
  }
  const run = b0 ? ai.v - b0.v : 0;
  if (!b0 || b0.v < 22 || run > 7) return null;
  if (g0 < 1.6 + ai.v * 0.12 + Math.max(0, run) * 1.6) { ai.outT = 3; return null; }   // (time to go: aiStep would hold it off the bumper at 0.6 m + 0.12 s)
  return b0;
}
// How much of the straight is left from u, m (worked out once a race)
function draftStraight(u) {
  if (!RX.str) { const k = RX.kappa, n = k.length, st = RX.str = new Float32Array(n); let run = 0; for (let i = n * 2 - 1; i >= 0; i--) { run = k[i % n] > 0.0025 ? 0 : run + 2; if (i < n) st[i] = run; } }
  return RX.str[Math.floor((((u % RX.L) + RX.L) % RX.L) / 2) % RX.str.length];
}
// ---- What tells you: the sign, the sound and a little buffeting
// (a wake is roughest some way back; right on the bumper you sit in still air)
const draftRough = () => S.tow ? clamp(S.tow / 0.3, 0, 1.3) * clamp(Math.abs(S.v) / 45, 0, 1.2) : 0;
function draftShake() { const k = draftRough(); return k ? k * 0.0016 * (Math.sin(S.t * 31) + 0.7 * Math.sin(S.t * 47.3 + 1) + 0.6 * Math.sin(S.t * 19.1 + 2)) : 0; }
function draftHud() {
  const el = $('draft'), k = !SHOWCASE && !S.finished && !PAUSED && !WK.on && S.tow > 0.03 ? clamp((S.tow - 0.03) / 0.37, 0, 1) : 0, n = k ? Math.ceil(k * 20) : 0;
  if (n === DRAFT.now) return;
  if (!DRAFT.now || !n) el.classList.toggle('on', !!n);
  DRAFT.now = n; if (n) el.style.setProperty('--k', (n / 20).toFixed(2));
}
// The air of the car ahead washing over you: a soft low flutter that rises with the draft (made the first time it is needed)
function draftSound(t) {
  const k = SHOWCASE || PAUSED || S.finished || WK.on || GW.on ? 0 : draftRough();
  if (!DRAFT.N || DRAFT.N.c !== AU.c) {
    if (!k) return;
    const c = AU.c, b = c.createBuffer(1, c.sampleRate * 3 | 0, c.sampleRate), d = b.getChannelData(0), n = d.length; let y = 0;
    for (let i = 0; i < n; i++) { y += 0.06 * (Math.random() * 2 - 1 - y); d[i] = y * 4; }
    for (let i = 0, m = 4000; i < m; i++) d[i] = d[i] * (i / m) + d[n - m + i] * (1 - i / m);   // (its end runs into its start)
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / c.sampleRate;
    f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.value = 200; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(AU.master); s.start();
    DRAFT.N = {c, f, g, w: 1};
  }
  const N = DRAFT.N; N.w = clamp(N.w + (Math.random() - 0.5) * 0.5, 0.45, 1.35);
  N.g.gain.setTargetAtTime(k * 0.16 * N.w * (VIEW === 'cockpit' ? 1 : 0.75), t, 0.05);
  N.f.frequency.setTargetAtTime(150 + 130 * N.w + 2.2 * Math.abs(S.v), t, 0.06);
}
