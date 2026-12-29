/* ---------- Drift battles at the drift park ---------- */
// Two cars, two runs. In the first you lead and they chase, in the second you swap. Judges score every painted zone:
// how sideways you are and whether your tail is on the yellow line, and for whoever is chasing, how close they stay.
// The higher total over both runs wins; within a point and a half, the judges call "One more time" and you go again.
//
// Three parts here: the AI drivers (dc..., real two-axle cars on real tire forces, with a driver that throws them
// sideways and holds them there), the judges (dj...), and the battle itself (db..., an event with `drift` set: run from
// startEvent and eventTick in 400). The Test Track's battles and the career's series are at the end; story mode's
// evenings and Kit Calloway are in 409-z-drift-story.js.

// ---- The AI's idea of the park: for each 2 m of the lap where to be across the road, how far sideways, how fast
const DC_ANG = 0.62;   // about 35 degrees: what a good driver holds
const DC_HELP = [3.5, 2];   // the steadying hand (dcStep): on the turning, on the line (m/s/s at most)
const DC_HOLD = 0.68;  // how much of its grip a car that far sideways has to turn with
function dcPlan() {
  const Q = RACEWAYS.drift, B = rwBuild(Q);
  if (Q.plan) return Q.plan;
  const N = B.N, W = Q.rw, o = new Float32Array(N), ang = new Float32Array(N), groups = [];
  // Bends the same way with hardly a straight between them are one drift, held right through
  for (const b of B.bends) {
    const g = groups[groups.length - 1];
    if (g && g.side === b.side && b.u0 - g.u1 < 34) { g.u1 = b.u1; g.r = Math.min(g.r, b.r); } else groups.push({u0: b.u0, u1: b.u1, side: b.side, r: b.r});
  }
  // The knots of a smooth line: out near the painted line through a drift, across the road between two that go opposite ways
  const K = [[0, 0]], A = [[0, 0]];
  groups.forEach((g, i) => {
    const s = g.side, n = groups[i + 1], p = groups[i - 1], linkIn = p && g.u0 - p.u1 < 40, linkOut = n && n.u0 - g.u1 < 40, hold = s * DC_ANG * (g.r < 35 ? 1.06 : 0.94);
    K.push([g.u0 + 6, -s * (W - 3.1)], [g.u1 - 6, -s * (W - 3.1)]);
    if (!linkIn) A.push([g.u0 - 20, 0]);
    A.push([g.u0 + (linkIn ? 2 : 3), hold], [g.u1 - (linkOut ? 4 : 14), hold]);
    if (!linkOut) A.push([g.u1 + 12, 0]);
  });
  K.push([B.len, 0]); A.push([B.len, 0]);
  const ease = (T, u) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < u) i++; const a = T[i], b = T[i + 1], t = clamp((u - a[0]) / Math.max(1, b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) { o[i] = ease(K, i * 2); ang[i] = ease(A, i * 2); }
  // How hard that line bends (+ to the right), over 12 m
  const X = [], Y = [], kap = new Float32Array(N), at = i => { i = (i + N) % N; return [X[i], Y[i]]; };
  for (let i = 0; i < N; i++) { const p = B.at(i * 2); X.push(p.x - p.dy * o[i]); Y.push(p.y + p.dx * o[i]); }
  for (let i = 0; i < N; i++) { const a = at(i - 4), b = at(i), c = at(i + 4), l = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]); kap[i] = wrapA(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])) / (l / 2); }
  for (let k = 0; k < 2; k++) { const was = kap.slice(); for (let i = 0; i < N; i++) { let t = 0; for (let j = -4; j <= 4; j++) t += was[(i + j + N) % N]; kap[i] = t / 9; } }   // (the road's own small kinks smoothed out)
  return (Q.plan = {N, o, ang, kap, groups, len: B.len});
}
const dcRead = (T, u, P) => { const f = (((u % P.len) + P.len) % P.len) / 2, i = Math.floor(f) % P.N, j = (i + 1) % P.N; return T[i] + (T[j] - T[i]) * (f - Math.floor(f)); };

// ---- An AI car: a two-axle car on its tires. x, y, h; v and vy along and across it; r its turning rate; st the front
// wheels' angle (a drift car's, so they turn further than a road car's); fx what the rear wheels push with
function dcCar(body, o = {}) {
  const C = CARS[body], f = wkFoot(body), m = o.kg || C.mass, wb = C.wb || 2.5, a = C.a || wb * 0.5, b = wb - a, mu = o.mu || 0.9;
  return {body, m, a, b, wb, mu, Iz: m * a * b * 1.05, P: o.P || 110000, skill: o.skill ?? 0.8, L: f.u1 - f.u0, w: f.w, uc: (f.u0 + f.u1) / 2,
    x: 0, y: 0, h: 0, v: 0, vy: 0, r: 0, st: 0, fx: 0, brk: 0, u: 0, o: 0, ang: 0, gone: 0, seed: Math.random() * 100, t: 0, lost: 0, smoke: 0, angK: 1, side: 0, stall: 0};
}
const dcPlace = (c, u, o) => { const p = rwBuild(RACEWAYS.drift).at(u); Object.assign(c, {x: p.x - p.dy * o, y: p.y + p.dx * o, h: Math.atan2(p.dy, p.dx), v: 0, vy: 0, r: 0, st: 0, fx: 0, u, o, ang: 0, lost: 0}); };
const DC_PEAK = 0.13;   // the slip angle a tire grips its hardest at
const dcTire = a => { const q = Math.abs(a) / DC_PEAK; return Math.sign(a) * (q < 1 ? q * (1.5 - 0.5 * q * q) : 1 - 0.06 * Math.min(1, q - 1)); };
const dcTireInv = f => { f = clamp(f, -0.985, 0.985); let q = Math.abs(f) / 1.5; for (let i = 0; i < 5; i++) q = Math.min(1, (Math.abs(f) + 0.5 * q * q * q) / 1.5); return Math.sign(f) * q * DC_PEAK; };
// One step of the driver and the car. want: {v: speed to aim for (or 99), gap, o: extra meters across, angK: how much of the
// planned angle}. The driver works backward from where the car should go: the push needed across its path and the
// turn needed to hold the angle say how the front and rear tires must pull; the wheel and the throttle do the rest, as
// fast as hands and feet can, and the tires give what they have. So it can get it wrong, and it slides for real.
function dcStep(c, dt, want) {
  const g = 9.81, P = dcPlan(), L = rwLook(c.x, c.y, RACEWAYS.drift), V = Math.hypot(c.v, c.vy);
  c.t += dt;
  if (L.g) {
    let du = L.u - c.u; if (du > P.len / 2) du -= P.len; else if (du < -P.len / 2) du += P.len;
    c.gone += du; c.u = L.u; c.o = L.o;
  }
  const go = V > 0.8 ? Math.atan2(c.vy, c.v) : 0, course = c.h + go;   // (which way it is really going)
  c.ang = -go;                                                           // + nose to the right of that
  const Ff = c.mu * c.m * g * c.b / c.wb, Fr = c.mu * c.m * g * c.a / c.wb;   // the most each axle can grip
  // The driver's own unevenness: a slow wander in angle and line, less of it with skill
  const loose = 1 - c.skill, w1 = Math.sin(c.t * 1.3 + c.seed) + Math.sin(c.t * 2.17 + c.seed * 3), w2 = Math.sin(c.t * 0.9 + c.seed * 7);
  const ahead = c.u + V * 0.22, road = L.g ? Math.atan2(L.g.dy, L.g.dx) : c.h;
  let aim = dcRead(P.ang, ahead, P) * want.angK * (0.72 + 0.34 * c.skill) * (1 + loose * 0.22 * w1);
  aim *= clamp(1 + (V - want.v) * 0.05, 0.65, 1.12);   // (too fast: more angle scrubs it off. Too slow: less)
  if (Math.abs(c.o) > RACEWAYS.drift.rw + 1.5) aim = 0;   // (off the road: gather it up first)
  if (want.stop) aim = 0;
  const oT = dcRead(P.o, c.u, P) * (want.line ?? 1) + (want.o || 0) + loose * 1.8 * w2;
  const slope = (dcRead(P.o, c.u + 3, P) - dcRead(P.o, c.u - 3, P)) / 6;   // (the line's own angle across the road)
  // Which way to push: round the line's own bend, back toward it, and along it
  const e = c.o - oT, off = wrapA(course - road - Math.atan(slope));
  let an = V * V * dcRead(P.kap, c.u + V * 0.12, P) - 0.9 * clamp(e, -5, 5) - 2.1 * V * Math.sin(clamp(off, -1, 1)) * Math.min(1, V / 8);
  an = clamp(an, -c.mu * g, c.mu * g);
  const vT = want.v;
  // How fast it should be turning to hold the angle, and so the twist the tires have to give it
  const slew = clamp((aim - c.ang) * 3.4, -2.2, 2.2), rT = (V > 3 ? an / V : 0) + slew, rd = clamp((rT - c.r) * 9, -9, 9);
  let Yf, Yr, X, kick = false;
  const most = Math.min(Fr, c.P / Math.max(6, V * 1.25)), sliding = Math.abs(aim) > 0.1 || Math.abs(c.ang) > 0.16;
  c.brk = 0;
  // Throwing it sideways: well short of the angle, and not already on the way there
  const sd = Math.sign(aim), turnIn = c.r - (V > 3 ? an / V : 0);
  if (Math.abs(aim) > 0.2 && V > 5 && !want.stop) kick = sd * (c.ang + turnIn * 0.42) < Math.abs(aim) * 0.6;
  if (kick) {   // full lock in, and the rear let go: the handbrake if it is going fast enough, the throttle if not
    Yf = sd * Ff; Yr = 0; X = V > vT - 1.5 ? -Fr * 0.95 : Math.min(most, Fr * 0.97);
  } else if (!sliding) {   // gripping: steer it like any car, and drive to the speed
    Yf = (c.b * c.m * an + c.Iz * rd) / c.wb; Yr = (c.a * c.m * an - c.Iz * rd) / c.wb;
    X = clamp(c.m * (vT - V) * 1.6, -Fr * 0.7, most);
    if (vT < V - 0.3) c.brk = Math.min(Ff * 0.75, c.m * (V - vT) * 1.4);
  } else {   // sideways: the rear tires are at their limit. The throttle spins them forward; too fast, the handbrake drags them
    const sa = Math.sin(c.ang), ca = Math.cos(c.ang), hb = V > vT + 2.2 ? -1 : 1; let lo = -Ff, hi = Ff;
    // The angle comes before the line: never less front grip into the turn than holding the nose round takes
    const Y0 = Math.sqrt(Math.max(0, Fr * Fr - Math.min(most, Fr * 0.98) ** 2)), need = clamp((c.b * Math.sign(c.ang) * Y0 + c.Iz * rd) / c.a, -Ff, Ff);
    if (Math.sign(c.ang) > 0) lo = Math.max(lo, need); else hi = Math.min(hi, need);
    for (let i = 0; i < 11; i++) {
      Yf = (lo + hi) / 2; Yr = clamp((c.a * Yf - c.Iz * rd) / c.b, -Fr * 0.92, Fr * 0.92); X = Math.min(most, hb * Math.sqrt(Math.max(0, Fr * Fr - Yr * Yr)));
      if (X * sa + (Yf + Yr) * ca < c.m * an) lo = Yf; else hi = Yf;
    }
    if (V > vT + 0.4) c.brk = Math.min(Ff * 0.35, c.m * (V - vT) * 0.8);   // (left foot on the brake)
  }
  if (want.stop) { X = 0; c.brk = Math.min(Ff * 0.8, c.m * V * 3); }
  // Hands and feet
  const vx = Math.max(Math.abs(c.v), 2.5), tf = Math.atan2(c.vy + c.a * c.r, vx);
  const stT = clamp(tf + dcTireInv(Yf / Ff), -0.85, 0.85);
  c.kick = kick;
  c.st = approach(c.st, stT, dt * (3.2 + 2.2 * c.skill)); c.fx += (X - c.fx) * Math.min(1, dt * (kick ? 18 : 11));
  // The tires: the front by its slip angle, with braking taking its share; the rear by its slide, the drive taking its share
  const af = tf - c.st, ar = Math.atan2(c.vy - c.b * c.r, vx), low = Math.min(1, V / 2.5);
  const brk = Math.min(c.brk, Ff * 0.9) * Math.sign(c.v || 1), FYf = -dcTire(af) * Math.sqrt(Math.max(0.05, Ff * Ff - brk * brk)) * low;
  const fx = clamp(c.fx, -Fr * 0.98, Math.min(Fr * 0.98, most)), FYr = -dcTire(ar) * Math.sqrt(Math.max(0.04 * Fr * Fr, Fr * Fr - fx * fx)) * low;
  const cs = Math.cos(c.st), ss = Math.sin(c.st), drag = 0.12 + 0.0004 * V * V;
  const ax = (fx - brk * cs - FYf * ss) / c.m - drag * Math.sign(c.v) * Math.min(1, V) + c.vy * c.r, ay = (FYf * cs - brk * ss + FYr) / c.m - c.v * c.r;
  // The steadying hand: a push toward the turn and the line the driver wants, small beside what the tires do. Without it a
  // gust of bad timing now and then ends in a spin, which is true to life but makes a poor opponent
  const help = V > 4 && L.g ? 1 : 0;
  c.r += clamp((rT - c.r) * DC_HELP[0], -3, 3) * help * dt;
  { const q = clamp(-e * 0.5 - V * Math.sin(clamp(off, -1, 1)) * 0.9, -DC_HELP[1], DC_HELP[1]) * help * dt, k = course + Math.PI / 2 - c.h; c.v += Math.cos(k) * q; c.vy += Math.sin(k) * q; }
  c.v += ax * dt; c.vy += ay * dt; c.r += (c.a * (FYf * cs - brk * ss) - c.b * FYr) / c.Iz * dt;
  if (V < 0.6 && vT < 0.6) { c.v = c.vy = c.r = 0; }
  const ch = Math.cos(c.h), sh = Math.sin(c.h);
  c.x += (c.v * ch - c.vy * sh) * dt; c.y += (c.v * sh + c.vy * ch) * dt; c.h = wrapA(c.h + c.r * dt);
  c.wf = (c.wf || 0) + c.v / 0.3 * dt; c.wr = (c.wr || 0) + (kick && X < 0 ? 0 : (c.v + (sliding ? 5 * Math.max(0, fx) / Fr : 0)) / 0.3) * dt;   // (the wheels turning: locked on the handbrake, spinning under power)
  c.smoke = clamp((Math.abs(ar) - 0.12) * 2.4, 0, 1) * clamp(V / 8, 0, 1) * clamp(fx / (Fr * 0.5), 0.25, 1);
}
// The quickest it can go round here: sideways, tires hold about two thirds of what they do gripping, and braking for the next bend
function dcSpeed(c, k = 1) {
  const P = dcPlan(), mg = c.mu * 9.81 * k; let v = 60;
  for (let d = 0; d < 90; d += 6) { const q = Math.abs(dcRead(P.kap, c.u + d, P)); if (q > 0.004) v = Math.min(v, Math.sqrt(mg * (Math.abs(dcRead(P.ang, c.u + d, P)) > 0.15 ? DC_HOLD : 0.85) / q + 2 * c.mu * 5 * d)); }
  return v;
}

// ---- The judges. Each painted zone is marked out of 100 for each driver, and a run's mark is the zones together, by length.
// Leading: angle and line. Chasing: angle, line and how close you stay. (Weights: angle, line, closeness)
const DJ_WEIGHT = {lead: [0.6, 0.4, 0], chase: [0.35, 0.2, 0.45]};
const DJ_ANG = [0.12, 0.60], DJ_NEAR = [9, 30];   // angle: nothing at 7 degrees, full marks at 34. Closeness (m, middle to middle): full at 9, none at 30
const DJ_HIT = 6, DB_TIE = 1.5;                   // marks lost for running into the other car; closer than this in all and it is One More Time
const djNew = role => ({role, z: driftZones().map(() => ({t: 0, a: 0, l: 0, c: 0, spun: false})), hits: 0, spins: 0, k: -1, live: 0, spun: false, near: 0});
// One step for one driver. m: {u, o, ang, V, h, x, y}, gap: meters behind the one it chases, other: the other car's m, was: the other's marks
function djStep(J, m, gap, other, was, dt) {
  const Z = driftZones(), k = Z.findIndex(z => m.u >= z.u0 && m.u <= z.u1), a = Math.abs(m.ang);
  if (a > 1.6 && m.V > 2) { if (!J.spun) { J.spun = true; J.spins++; if (k >= 0) J.z[k].spun = true; } } else if (a < 0.8) J.spun = false;
  J.k = k; J.live = 0;
  if (k < 0) return;
  const z = Z[k], q = J.z[k], side = z.side, W = RACEWAYS.drift.rw, off = Math.abs(m.o) > W + 0.8;
  q.t += dt;
  const ang = side * m.ang, on = !off && m.V > 5 && ang > DJ_ANG[0] && ang < 1.5;
  let A = on ? clamp((ang - DJ_ANG[0]) / (DJ_ANG[1] - DJ_ANG[0]), 0, 1) : 0;
  // The line is judged at the tail: it should hang out over the dashed yellow line on the outside of the bend
  const p = rwBuild(RACEWAYS.drift).at(m.u), tx = m.x - Math.cos(m.h) * 2.1, ty = m.y - Math.sin(m.h) * 2.1, out = -side * ((tx - p.x) * -p.dy + (ty - p.y) * p.dx);
  let B = on ? clamp((out + 1.5) / 5, 0, 1) * clamp((W + 1.6 - out) / 1, 0, 1) : 0;
  // (leading at a crawl is not leading: marks fade below about two thirds of a proper pace)
  if (J.role === 'lead' && on) { const k = clamp((m.V / dcSpeed({u: m.u, mu: 0.85}) - 0.4) / 0.25, 0, 1); A *= k; B *= k; }
  let C = 0;
  if (J.role === 'chase') {
    // (a leader who has spun or stopped leaves nobody to follow: the chaser is not marked down for it)
    const lost = was.spun || other.V < 5 || Math.abs(other.o) > W + 3;
    const d = Math.hypot(m.x - other.x, m.y - other.y);
    J.near = d;
    C = !on ? 0 : lost ? 0.75 : gap < -1.5 ? 0 : clamp((DJ_NEAR[1] - d) / (DJ_NEAR[1] - DJ_NEAR[0]), 0, 1);
  }
  q.a += A * dt; q.l += B * dt; q.c += C * dt;
  const w = DJ_WEIGHT[J.role]; J.live = Math.round(100 * (A * w[0] + B * w[1] + C * w[2]));
}
// A run's marks: {ang, line, near (each 0-1), pts (0-100)}. A zone you spun in is worth half, one you never reached nothing
function djMarks(J) {
  const Z = driftZones(), w = DJ_WEIGHT[J.role]; let L = 0, a = 0, l = 0, c = 0;
  Z.forEach((z, k) => { const q = J.z[k], n = z.u1 - z.u0, f = q.spun ? 0.5 : 1; L += n; if (q.t > 0.2) { a += q.a / q.t * n * f; l += q.l / q.t * n * f; c += q.c / q.t * n * f; } });
  a /= L; l /= L; c /= L;
  return {ang: a, line: l, near: c, hits: J.hits, spins: J.spins, pts: Math.max(0, 100 * (a * w[0] + l * w[1] + c * w[2]) - J.hits * DJ_HIT)};
}
// What the judges say about your run: the weakest thing in it, if anything stands out
function djSay(q, role) {
  if (q.spins) return q.spins > 1 ? 'You spun more than once. Ease off the wheel sooner: let go of the key and the car straightens itself.' : 'The spin cost you half that zone. Let go of the wheel before the tail gets away.';
  if (q.hits) return 'You hit them. Close is good. Touching is not.';
  const bits = [[q.ang, 'More angle: a tug on the e-brake ({k:ebrake}) as you turn in, then keep your foot in it.'], [q.line, 'Let it run wide: we want your tail over the yellow line.']];
  if (role === 'chase') bits.push([q.near, 'Get closer. Start your slide when they do and stay on their door.']);
  bits.sort((x, y) => x[0] - y[0]);
  return bits[0][0] > 0.72 ? 'That was lovely. Nothing to add.' : bits[0][1];
}

// ---- The battle. RX.db while one is on: run 0 (you lead) and 1 (you chase), then the result, or one more of each
const DB_LANE = 1.6, DB_START = [-7, -16];   // where the two cars line up: meters across, and before the line (lead, chaser)
const DB_CARS = ['ae86', 's13', 'miata90', 'fc88', 'fd93', 'supra3', 'supra4', 'fox87', 'mustang03', 'camaro86', 'z3290'];
// Your rival: a named one (the series' cast) or anybody with a rear-drive car
// (lose the same battle a few times running and they go a little easier on you, until you win it)
const dbEase = ev => { const rec = CAREER && CAREER_CAR && (CAREER.events || {})[ev.id]; return Math.min(0.36, 0.06 * ((rec && rec.dbMiss) || 0)); };
function dbRival(ev) {
  const w = (ev.cast || ev.series.cast || [])[0], pool = ROSTER.filter(r => CARS[r.body] && DB_CARS.includes(r.body));
  const r = w ? ROSTER.find(q => q.body === w.body) : pool[Math.floor(Math.random() * pool.length)], paints = PAINTS.filter(q => q[1]);
  const skill = clamp((ev.skill ?? ev.series.skill) - dbEase(ev), 0.05, 0.98), C = CARS[r.body];
  // (a drift car: more power than it left the factory with, and the better drivers on better tires)
  const c = dcCar(r.body, {skill, P: Math.max(r.hp * 746, C.mass * 165), mu: (0.82 + 0.08 * skill) * (ev.rain ? isSnowEv(ev) ? 0.42 : 0.74 : 1)});
  return {name: w ? w.name : DRIVERS[Math.floor(Math.random() * DRIVERS.length)], cast: w ? w.key : null, r, skill, body: r.body, paint: w ? w.paint || r.paint : paints[Math.floor(Math.random() * paints.length)][1], kg: C.mass,
    u: 0, v: 0, lat: 0, hit: 0, fin: null, react: 0, dc: c};
}
// A driver who is still learning drops it now and then: a stretch of a zone where the car grips up and has to be thrown
// in again (more and longer ones with less skill)
function dbLapses(skill) {
  const out = [];
  for (const z of driftZones()) { const n = z.u1 - z.u0; if (Math.random() < (1 - skill) * 1.5) { const len = n * (1 - skill) * (0.35 + Math.random() * 0.55), at = z.u0 + Math.random() * (n - len); out.push([at, at + len]); } }
  return out;
}
const dbPlayer = () => { const l = rwLook(S.x, S.y, RACEWAYS.drift), V = Math.hypot(S.v, S.vy); return {u: l.u, o: l.g ? l.o : 99, ang: V > 1.5 ? -Math.atan2(S.vy, S.v) : 0, V, h: S.h, x: S.x, y: S.y}; };
const dbCar = c => ({u: c.u, o: c.o, ang: c.ang, V: Math.hypot(c.v, c.vy), h: c.h, x: c.x, y: c.y});
// From startEvent: the rival, the rules, and the first run
addTravelBlock(() => RX && RX.db && EVT !== null ? 'Not in the middle of a battle.' : null);
function dbStart(ev) {
  const ai = dbRival(ev);
  RX.ais = [ai]; RX.cps = []; RX.kappa = null; RX.laps = 1;
  RX.db = {run: 0, round: 1, marks: [], ai, J: null};
  dbLineUp();
  const who = `<b>${ai.name}</b>, in ${ai.cast ? 'their' : 'a'} ${ai.r.year} ${ai.r.name}`;
  showOverlay(ev.name, `${ev.series.id === 'ttbattle' ? '' : fuelWarn(rwBuild(RACEWAYS.drift).len * 2)}<p>A tandem battle against ${who}: one lap with you in front, then one with you chasing. The higher marks over both runs win.</p>${ev.say ? ev.say(ai) : ''}
    <p>The judges mark every <b>painted zone</b>:</p><ul style="margin:4px 0 10px 18px"><li><b>Angle.</b> How sideways you are. Full marks from about 35 degrees.</li><li><b>Line.</b> Your tail out over the dashed yellow line.</li><li><b>Closeness,</b> when you chase: right on their door, sliding when they slide. Hitting them costs ${DJ_HIT} marks.</li></ul>
    <p>A spin halves that zone. It is marks that count, not time.</p>
    <p class="keys">Clutch in, first gear, and go on green. {k:ebrake} is the e-brake: a quick tug as you turn in throws the tail out, then keep your foot in it and let go of the wheel to catch it. Esc or Backspace pauses.</p>`, 'Line up', dbGo);
}
// Both cars to the line, in the order of this run
function dbLineUp() {
  const D = RX.db, lead = D.run === 0, L = rwBuild(RACEWAYS.drift).len, [a, b] = lead ? DB_START : [DB_START[1], DB_START[0]], sp = roadside(L + a, -DB_LANE), sk = D.ai.skill;
  RX.grid = {x: sp.x, y: sp.y, h: Math.atan2(sp.dy, sp.dx)};
  Object.assign(S, {x: sp.x, y: sp.y, h: RX.grid.h, v: 0, vy: 0, r: 0, ww: 0, hand: false, handPull: false, grinding: false, gear: 0});
  if (!S.dead && !S.engineOn && S.fuel > 0) { S.engineOn = true; S.rpm = CFG.idle; }
  camS = null; THR_HOLD = null; CLU_HOLD = null;
  dcPlace(D.ai.dc, L + b, DB_LANE); D.ai.dc.u = L + b;
  Object.assign(D, {me: a, them: b, meU: L + a, themU: L + b, lead, J: {me: djNew(lead ? 'lead' : 'chase'), ai: djNew(lead ? 'chase' : 'lead')}, lapses: dbLapses(sk), end: driftZones().at(-1).u1 + 8, wait: 0});
  Object.assign(D.ai, {u: b, v: 0, lat: DB_LANE, hit: 0, side: undefined});
  RX.prog = a; RX.t = -3.6; RX.jump = 0; RX.armed = false; RX.hits = 0; RX.hitBy = null; RX.uiAt = -9;
  $('checkT').textContent = `${RX.ev.name}: ${lead ? 'you lead' : 'you chase'}`; dbList();
}
function dbGo() { $('overlay').hidden = true; dbLineUp(); RX.armed = true; }
const dbUnwrap = (d, len) => d > len / 2 ? d - len : d < -len / 2 ? d + len : d;
// Every frame of a run (from eventTick)
function dbTick(dt) {
  const D = RX.db, ai = D.ai, c = ai.dc, len = dcPlan().len;
  RX.t += dt;
  if (RX.t < 0) bigMsg(String(Math.ceil(-RX.t)), '#e2552f'); else if (RX.t < 1) bigMsg('GO!', '#95c46e'); else bigMsg('');
  if (RX.t < 0) { Object.assign(S, {x: RX.grid.x, y: RX.grid.y, h: RX.grid.h, v: 0, vy: 0, r: 0, ww: 0}); if (RX.t - RX.uiAt > 0.2) { RX.uiAt = RX.t; dbList(); } return; }
  if (RX.fuel0 === undefined) RX.fuel0 = S.fuelUsed;
  // Where you both are: meters round from the line, counting on through the lap
  const me = dbPlayer();
  if (me.o !== 99) { D.me += dbUnwrap(me.u - D.meU, len); D.meU = me.u; }
  dbHelp(dt, me);
  const n = Math.max(1, Math.ceil(dt / (1 / 120)));
  if (RX.t > 0.25) for (let i = 0; i < n; i++) dcStep(c, dt / n, dbWant(D, me));
  D.them += dbUnwrap(c.u - D.themU, len); D.themU = c.u;
  Object.assign(ai, {u: D.them, v: Math.hypot(c.v, c.vy), lat: c.o}); RX.prog = D.me;
  ai.hit = Math.max(0, ai.hit - dt);
  dbContact(D);
  dbSmoke(c, dt);
  const it = dbCar(c), gap = D.lead ? D.me - D.them : D.them - D.me;   // (how far the chaser is behind)
  if (D.me < D.end) djStep(D.J.me, dbPlayer(), gap, it, D.J.ai, dt);
  if (D.them < D.end) djStep(D.J.ai, it, gap, me, D.J.me, dt);
  if (RX.ev.s3) s3RaceChat(dt);   // (the regulars talk, in the story)
  if (RX.t - RX.uiAt > 0.2) { RX.uiAt = RX.t; dbList(); }
  // Over when both are through the last zone, or a while after the first of them is, or after two and a half minutes
  const a = D.me >= D.end, b = D.them >= D.end;
  if (a || b) D.wait += dt;
  if ((a && b && D.wait > 1) || D.wait > 9 || RX.t > 150) dbRunOver();
}
// What the rival wants to do now: lead at a pace you can follow, or chase as close as they dare
// (well under the pace a slide needs, they straighten up and drive: a car thrown sideways that slowly only falls off the line)
function dbWant(D, me) { const w = dbPlan(D, me), k = w.v / Math.max(5, dcSpeed(D.ai.dc)); w.angK *= clamp((k - 0.6) / 0.2, 0, 1); return w; }
function dbPlan(D, me) {
  const c = D.ai.dc, sk = D.ai.skill, V = Math.hypot(c.v, c.vy), own = dcSpeed(c), u = c.u + V * 0.22;
  const w = {v: own, angK: (0.62 + 0.42 * sk) * (D.lapses.some(q => u > q[0] && u < q[1]) ? 0 : 1), line: 0.45 + 0.55 * sk, o: 0};
  if (D.them > D.end + 25) { w.v = Math.min(w.v, 9); w.angK = 0; w.line = 0.5; return w; }
  if (!D.lead) {   // leading you: they ease off if you drop back, so there is always somebody to chase
    w.v = Math.min(own, 24) * clamp(1 - (D.them - D.me - 12) * 0.022, 0.5, 1);
    return w;
  }
  const gap = D.me - D.them, want = 7 + (1 - sk) * 11;
  if (gap > -4 && gap < 34 && (me.V < 6 || Math.abs(me.ang) > 1.3)) {   // you have spun or stopped: round you, on the side with room
    w.angK = 0; w.line = 0; w.o = me.o > 0 ? -4.4 : 4.4; w.v = Math.min(own, 9); return w;
  }
  if (gap > 0) w.v = Math.min(own * 1.06, Math.max(3, me.V + (gap - want) * 0.7)); else w.v = Math.min(own, 24);
  if (gap > 0 && gap < 5.2) w.v = Math.min(w.v, Math.max(2, me.V - 2.5));
  return w;
}
// You and the rival touching: the racers' own contact (aiHitPlayer), which thinks in meters along and across the road, with the
// rival's real speed and direction put in and taken out again
function dbContact(D) {
  const ai = D.ai, c = ai.dc, k = c.h + Math.atan2(c.vy, Math.abs(c.v) > 0.5 ? c.v : 0.5), tx = Math.cos(k), ty = Math.sin(k), V = Math.hypot(c.v, c.vy), u0 = ai.u, l0 = ai.lat, h0 = ai.hit;
  Object.assign(ai, {v: V, lv: 0, yaw: 0, hz: 0});
  aiHitPlayer(ai, {x: c.x, y: c.y, h: c.h, dx: tx, dy: ty});
  const du = ai.u - u0, dl = ai.lat - l0;
  if (!du && !dl) return;
  c.x += tx * du - ty * dl; c.y += ty * du + tx * dl; ai.u = u0; ai.lat = l0;
  const wx = tx * ai.v - ty * ai.lv, wy = ty * ai.v + tx * ai.lv, ch = Math.cos(c.h), sh = Math.sin(c.h);
  c.v = wx * ch + wy * sh; c.vy = -wx * sh + wy * ch; c.r = clamp(c.r + ai.yaw * 2.5, -3, 3);
  // Whoever was behind is to blame, unless the one in front had all but stopped
  if (ai.hit === 0.5 && h0 <= 0) { const J = D.J, lead = D.lead ? Math.hypot(S.v, S.vy) : V, chase = D.lead ? 'ai' : 'me', front = D.lead ? 'me' : 'ai'; if (lead < 6) { if (!J[front].spins) J[front].hits++; } else J[chase].hits++; }
}
// Smoke off the rival's rear tires
function dbSmoke(c, dt) {
  if (c.smoke < 0.15 || TYRE_SMOKE.length > 170) return;
  const sh = CARS[c.body].shape || {}, ax = sh.axles && sh.axles.length ? Math.min(...sh.axles) : -1.25, tr = sh.track || 0.75, ch = Math.cos(c.h), s = Math.sin(c.h);
  for (const v of [-tr, tr]) if (Math.random() < c.smoke * dt * 26) TYRE_SMOKE.push({x: c.x + ch * ax - s * v, y: c.y + s * ax + ch * v, z: 0.35, vx: (Math.random() - 0.5) * 2 - ch, vy: (Math.random() - 0.5) * 2 - s, vz: 1 + Math.random() * 1.2, age: 0});
}
const dbPose = c => { const k = c.h + (Math.hypot(c.v, c.vy) > 0.8 ? Math.atan2(c.vy, c.v) : 0); return {x: c.x, y: c.y, h: c.h, dx: Math.cos(k), dy: Math.sin(k)}; };
// The rival has a steadying hand (DC_HELP), so in a battle you have a smaller one: past about 30 degrees, the car swings round
// further only slowly, so a slide on the keyboard can be caught before it is a spin. It never holds an angle for you
const DB_CATCH = 7;
function dbHelp(dt, me) {
  if (me.V < 6 || Math.abs(me.o) > RACEWAYS.drift.rw + 2 || Math.abs(me.ang) < 0.5 || Math.abs(me.ang) > 1.5) return;
  const w = Math.sign(me.ang), over = w * (S.r - me.V * dcRead(dcPlan().kap, me.u, dcPlan()));   // (turning faster than the road does, tail first)
  if (over > 0) S.r -= w * over * Math.min(1, dt * DB_CATCH * clamp((Math.abs(me.ang) - 0.5) / 0.3, 0, 1));
}
// The rival's wheels as they really are (from wheelTurns, 150): the fronts turned into the slide, the rears spinning
function dbWheels(x, y) {
  const c = RX && RX.db && EVT !== null && RX.db.ai.dc;
  if (!c || Math.abs(c.x - x) > 0.05 || Math.abs(c.y - y) > 0.05) return null;
  return [(c.wf || 0) % 6283.2, (c.wr || 0) % 6283.2, clamp(c.st, -0.6, 0.6)];
}
// The list at the side: the marks so far
function dbList() {
  const D = RX.db, m = djMarks(D.J.me), t = djMarks(D.J.ai), z = Math.max(D.J.me.k, 0) + 1, tot = driftZones().length;
  const done = D.marks.filter(q => q.round === D.round).map(q => `<li class="done"><span class="m">✓</span><span>${q.lead ? 'You led' : 'You chased'}: ${q.me.pts.toFixed(0)} to ${q.ai.pts.toFixed(0)}</span></li>`).join('');
  $('checkList').innerHTML = `<li class="now"><span class="m">▸</span><span>${D.lead ? `Lead. ${D.ai.name} is behind you` : `Chase ${D.ai.name}. Stay close`}</span></li>${done}
    <li><span class="m">·</span><span>Zone ${z} of ${tot}</span></li><li><span class="m">·</span><span>This run: you <b>${m.pts.toFixed(0)}</b>, ${D.ai.name} <b>${t.pts.toFixed(0)}</b></span></li>`;
}
// Top center, in place of the free drive's score (from driftHud): what the judges make of you at this moment
function dbHud(el) {
  const D = RX.db, on = RX.armed && RX.t > 1 && !PAUSED && $('overlay').hidden && !S.finished;
  if (el.hidden === on) el.hidden = !on;
  if (!on) return;
  const J = D.J.me, V = Math.hypot(S.v, S.vy), a = V > 2 ? Math.abs(Math.atan2(S.vy, S.v)) * 57.3 : 0, gap = Math.abs(D.me - D.them);
  const now = J.k >= 0 ? `<div class="dr-now zone">${J.live}</div>` : '<div class="dr-now msg">Next zone ahead</div>';
  const html = `${now}<div class="dr-sub">${Math.round(Math.min(a, 90))}°${D.lead ? '' : ` · ${D.me > D.them ? 'you passed them' : `${gap.toFixed(0)} m behind`}`}</div><div class="dr-lap">${D.lead ? 'You lead' : 'You chase'}</div>`;
  if (D.html !== html) { D.html = html; el.innerHTML = html; }
}
const dbPct = v => Math.round(v * 100);
function dbTable(rows) {
  const cell = 'style="text-align:right"';
  return `<table class="cr-table" style="margin-bottom:10px"><tr><td></td><td ${cell}>Angle</td><td ${cell}>Line</td><td ${cell}>Close</td><td ${cell}>Marks</td></tr>${rows.map(([name, q, role, mine]) =>
    `<tr${mine ? ' style="color:var(--accent)"' : ''}><td>${name} <small>${role}</small></td><td ${cell}>${dbPct(q.ang)}</td><td ${cell}>${dbPct(q.line)}</td><td ${cell}>${role === 'chase' ? dbPct(q.near) : ''}</td><td ${cell}><b>${q.pts.toFixed(1)}</b></td></tr>`).join('')}</table>`;
}
const dbRows = (q, ai) => [['You', q.me, q.lead ? 'lead' : 'chase', true], [ai.name, q.ai, q.lead ? 'chase' : 'lead', false]];
// A run is over: the marks, then the next run, one more time, or the result
function dbRunOver() {
  const D = RX.db, q = {round: D.round, lead: D.lead, me: djMarks(D.J.me), ai: djMarks(D.J.ai)};
  D.marks.push(q); bigMsg(''); RX.armed = false;
  const say = `<p><b>The judges:</b> <i>"${djSay(q.me, q.lead ? 'lead' : 'chase')}"</i></p>`;
  if (D.run === 0) { D.run = 1; dbLineUp(); return showOverlay('Run 1 of 2', `${dbTable(dbRows(q, D.ai))}${say}<p>Now you swap: ${D.ai.name} leads and you chase. Start your slides when they do.</p>`, 'Line up', dbGo); }
  const R = D.marks.filter(m => m.round === D.round), me = R.reduce((s, m) => s + m.me.pts, 0) / 2, it = R.reduce((s, m) => s + m.ai.pts, 0) / 2;
  if (Math.abs(me - it) < DB_TIE && D.round < 2) {
    D.run = 0; D.round++; dbLineUp();
    return showOverlay('One more time!', `${dbTable(R.flatMap(m => dbRows(m, D.ai)))}<p>${me.toFixed(1)} to ${it.toFixed(1)}: too close to call. The judges want to see both runs again.</p>`, 'Line up', dbGo);
  }
  dbFinish(me >= it, me, it, R, say);
}
// The result, through whichever finish this event has (Test Track, career, story). Those go by finishing times, so the
// winner is given the earlier one, and their table of times is replaced with the marks
function dbFinish(win, me, it, R, say) {
  const D = RX.db, ev = RX.ev, ai = D.ai;
  RX.t = Math.max(RX.t, 1); RX.jump = 0; RX.pen = 0; ai.fin = RX.t + (win ? 1 : -1);
  if (ev.s3) dbStoryFinish(); else if (ev.ttStreet) finishStreetRun(); else finishEvent();
  const rec = CAREER && !ev.ttStreet && (CAREER.events || {})[ev.id];
  if (rec) { rec.dbMiss = win ? 0 : (rec.dbMiss || 0) + 1; careerSave(); }
  const t = $('ovB').querySelector('.cr-table');
  if (t) t.outerHTML = `<p style="font-size:20px"><b>${me.toFixed(1)}</b> to ${it.toFixed(1)}</p>${dbTable(R.flatMap(m => dbRows(m, ai)))}${say}`;
  $('ovT').textContent = win ? `You beat ${ai.name}!` : `${ai.name} takes it`;
}

// ---- On the Test Track: its own mode in the garage, against somebody of the level you pick
const DB_LEVELS = [0.15, 0.5, 0.9];
let TT_RIVAL = 0;
const dbTestEvent = () => ({id: 'ttbattle', drift: true, ttStreet: true, map: 'drift', laps: 1, prize: 0, rain: TT_RAIN ? 1 : 0, snow: TT_SNOW, tod: TT_TIME, name: 'Drift battle', skill: DB_LEVELS[TT_RIVAL], series: {id: 'ttbattle', name: 'Test Track', skill: 0.5}});
$('battlePick').addEventListener('click', e => { const b = e.target.closest('[data-rival]'); if (b) { TT_RIVAL = Number(b.dataset.rival); document.querySelectorAll('#battlePick [data-rival]').forEach(x => x.classList.toggle('on', x === b)); } });

// ---- In the career: a series of its own among the Special races, each rival better than the last. (400 has made its
// list of events, and halved its prizes, by the time this loads: so the money here is what is paid, and both lists get it)
const DB_SERIES = {id: 'driftb', cat: 'special', name: 'Smokehouse Drift Battles', skill: 0.5, pool: () => false, field: 1,
  rule: 'Rear-wheel drive cars and trucks. Two runs against one rival, for the judges\' marks',
  ok: (c, r) => dbCanEnter(r), why: 'Rear-wheel drive, on four wheels', reward: {cash: 3500},
  events: [{id: 'db1', name: 'Open evening', skill: 0.15, prize: 600},
           {id: 'db2', name: 'Two car lengths', skill: 0.3, prize: 900},
           {id: 'db3', name: 'Slick when wet', skill: 0.45, prize: 1300, rain: 1},
           {id: 'db4', name: 'Kit Calloway', skill: 0.65, prize: 2000, cast: [{key: 'kit', name: 'Kit Calloway', body: 's13', paint: '#5a1420'}]}
  ].map(ev => Object.assign(ev, {map: 'drift', laps: 1, drift: true}))};
function dbCanEnter(r) { const C = CARS[r.body]; return !!C && r.drive === 'RWD' && !C.horse && !C.trikeTips && !C.semi && !(C.shape && (C.shape.trike || C.shape.bike)); }
SERIES.push(DB_SERIES);
EVENTS.push(...DB_SERIES.events.map(ev => Object.assign({series: DB_SERIES}, ev)));
