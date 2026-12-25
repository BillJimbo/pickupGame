/* ---------- Drift battles at the drift park ---------- */
// Two cars, two runs. In the first you lead and they chase, in the second you swap. Judges score every painted zone:
// how sideways you are and whether your tail is on the yellow line, and for whoever is chasing, how close they stay.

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
  c.smoke = clamp((Math.abs(ar) - 0.12) * 2.4, 0, 1) * clamp(V / 8, 0, 1) * clamp(fx / (Fr * 0.5), 0.25, 1);
}
// The quickest it can go round here: sideways, tires hold about two thirds of what they do gripping, and braking for the next bend
function dcSpeed(c, k = 1) {
  const P = dcPlan(), mg = c.mu * 9.81 * k; let v = 60;
  for (let d = 0; d < 90; d += 6) { const q = Math.abs(dcRead(P.kap, c.u + d, P)); if (q > 0.004) v = Math.min(v, Math.sqrt(mg * (Math.abs(dcRead(P.ang, c.u + d, P)) > 0.15 ? DC_HOLD : 0.85) / q + 2 * c.mu * 5 * d)); }
  return v;
}
