/* ---------- Smooth paths for the other drivers ---------- */
// Roads are stored as straight pieces, so a car posed straight from the piece it is on snaps round at every joint (10
// degrees at once on the country circuit, 50 on the parking lot) and, off the middle of the road, jumps sideways too.
// Every AI driver takes its place from here instead: the road's middle averaged over a few meters either side of it,
// facing from the point behind to the point ahead, so its heading swings round over the whole window. At a junction or a
// dead end a town or county car drives a real curve (a turn: Bezier curves sampled every half meter), at its own speed.

// The window for a line: half its usual piece, so there is nearly always a joint inside it, but never so wide that it
// cuts more than about 0.4 m off its tightest bend. at(u) gives {x, y, dx, dy}; L its length
function pathWindow(at, L, lens, closed) {
  const med = lens.slice().sort((a, b) => a - b)[lens.length >> 1] || 5;
  let k = 0;
  for (let u = closed ? 0 : 6; u < (closed ? L : L - 6); u += 3) {
    const w = q => closed ? ((q % L) + L) % L : q, a = at(w(u - 6)), h0 = Math.atan2(a.dy, a.dx), b = at(w(u + 6)), h1 = Math.atan2(b.dy, b.dx);
    k = Math.max(k, Math.abs(wrapA(h1 - h0)) / 12);
  }
  return clamp(Math.min(clamp(med / 2, 6, 12), Math.sqrt(2.4 / Math.max(k, 1e-4))), 4, 12);
}
// The averaged point: five samples across the window (the end ones count half)
const PATH_PT = {x: 0, y: 0, dx: 1, dy: 0};
function smoothAt(at, u, W) {
  let p = at(u - W), x = p.x / 8, y = p.y / 8;
  const ax = p.x, ay = p.y;
  for (let k = -1; k <= 1; k++) { p = at(u + k * W / 2); x += p.x / 4; y += p.y / 4; }
  p = at(u + W);
  const ex = p.x - ax, ey = p.y - ay, d = Math.hypot(ex, ey) || 1;
  PATH_PT.x = x + p.x / 8; PATH_PT.y = y + p.y / 8; PATH_PT.dx = ex / d; PATH_PT.dy = ey / d;
  return PATH_PT;
}
// The current map's route (SEGS) at u, off meters to the right of its middle
let ROUTE_WIN = {key: null, W: 6};
function routePose(u, off) {
  const L = ROUTE_LEN, closed = !ROUTE_OPEN;
  if (ROUTE_WIN.key !== ROUTE || ROUTE_WIN.L !== L) ROUTE_WIN = {key: ROUTE, L, W: pathWindow(pointAt, L, SEGS.map(s => s.len), closed)};
  const at = closed ? q => pointAt(((q % L) + L) % L) : pointAt;
  const p = smoothAt(at, u, closed ? ROUTE_WIN.W : Math.max(0.5, Math.min(ROUTE_WIN.W, u, L - u)));
  return {x: p.x - p.dy * off, y: p.y + p.dx * off, dx: p.dx, dy: p.dy};
}
// A road of the open world (a link, a street or a track: {pts, closed}, as wlAt takes it) at u: one shared object
function wlSmooth(Lk, u) {
  const c = wlCum(Lk), L = c[c.length - 1], at = q => wlAt(Lk, q);
  if (!Lk.win) { const lens = []; for (let k = 1; k < c.length; k++) lens.push(c[k] - c[k - 1]); Lk.win = pathWindow(at, L, lens, Lk.closed); }
  if (!Lk.closed) u = clamp(u, 0, L);
  return smoothAt(at, u, Lk.closed ? Lk.win : Math.max(0.5, Math.min(Lk.win, u, L - u)));
}
// A car's place in its lane: u along the road, dir which way it drives, lane meters right of the middle
function lanePose(Lk, u, dir, lane) {
  const p = wlSmooth(Lk, u), dx = p.dx * dir, dy = p.dy * dir;
  return {x: p.x - dy * lane, y: p.y + dx * lane, h: Math.atan2(dy, dx)};
}

// A turn: a curve through poses ({x, y, h}), sampled every half meter. Each leg is a Bezier whose handles are those of a
// circular arc, a little longer on a single leg so the steering winds on and off; the headings are then averaged over
// 2 m so the joints between legs don't show. v: how fast it is driven
function makeTurn(poses, v) {
  const X = [], Y = [], H = [], C = [0], long = poses.length === 2 ? 1.18 : 1;
  for (let i = 0; i + 1 < poses.length; i++) {
    const a = poses[i], b = poses[i + 1], D = Math.hypot(b.x - a.x, b.y - a.y), q = Math.abs(wrapA(b.h - a.h));
    const k = (q > 0.1 ? 4 / 3 * Math.tan(q / 4) * D / (2 * Math.sin(q / 2)) : D / 3) * long;
    const x1 = a.x + Math.cos(a.h) * k, y1 = a.y + Math.sin(a.h) * k, x2 = b.x - Math.cos(b.h) * k, y2 = b.y - Math.sin(b.h) * k;
    const n = Math.max(4, Math.ceil(D * 1.3 / 0.5));
    for (let j = i ? 1 : 0; j <= n; j++) {
      const t = j / n, s = 1 - t, f = (p, q1, q2, r) => s * s * s * p + 3 * s * s * t * q1 + 3 * s * t * t * q2 + t * t * t * r, g = (p, q1, q2, r) => s * s * (q1 - p) + 2 * s * t * (q2 - q1) + t * t * (r - q2);
      const h = Math.atan2(g(a.y, y1, y2, b.y), g(a.x, x1, x2, b.x));
      X.push(f(a.x, x1, x2, b.x)); Y.push(f(a.y, y1, y2, b.y));
      H.push(H.length ? H[H.length - 1] + wrapA(h - H[H.length - 1]) : h);   // (unwrapped, so it never swings the long way)
    }
  }
  for (let i = 1; i < X.length; i++) C.push(C[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]));
  const n = H.length, S2 = H.map((h, i) => { const m = Math.min(4, i, n - 1 - i); let s = 0; for (let j = -m; j <= m; j++) s += H[i + j]; return s / (2 * m + 1); });
  return {X, Y, H: S2, C, L: C[n - 1], s: 0, v};
}
// Put a car where it is on its turn
function turnPose(c) {
  const T = c.turn, C = T.C, s = clamp(T.s, 0, T.L);
  let i = 0; while (i < C.length - 2 && C[i + 1] < s) i++;
  const f = clamp((s - C[i]) / (C[i + 1] - C[i] || 1), 0, 1);
  c.x = T.X[i] + (T.X[i + 1] - T.X[i]) * f; c.y = T.Y[i] + (T.Y[i + 1] - T.Y[i]) * f; c.h = T.H[i] + (T.H[i + 1] - T.H[i]) * f;
  c.fx = Math.cos(c.h); c.fy = Math.sin(c.h);
}
// Where a turn from one road onto another begins and ends. (A, d1): the end of the first road, or the junction, and the
// way the car drives it; (N, d2): the junction on the second and the way it will drive that; l1, l2 the lanes; room the
// pavement to the right of them, which sets how wide a right turn can be and clear the corner; Rl a left turn's radius. Gives g, how far short of A it starts, and e, how far past N it is in its new
// lane: the two lanes' crossing point, less and plus the arc's tangent length
function turnSpan(A, d1, l1, N, d2, l2, room, Rl) {
  const cross = d1.dx * d2.dy - d1.dy * d2.dx, a = Math.atan2(cross, d1.dx * d2.dx + d1.dy * d2.dy), q = Math.cos(a / 2), R = cross > 0 ? clamp((room - 0.95 * q) / (1 - q || 1e-3), 3, 10) : Rl;
  let al = 0, be = 0, T = 8;
  if (Math.abs(cross) > 0.35) {
    const px = N.x - d2.dy * l2 - (A.x - d1.dy * l1), py = N.y + d2.dx * l2 - (A.y + d1.dx * l1);
    al = (px * d2.dy - py * d2.dx) / cross; be = (px * d1.dy - py * d1.dx) / cross;
    T = Math.min(16, R * Math.tan(Math.abs(a) / 2));
  }
  return {g: clamp(T - al, 1, 24), e: clamp(T + be, 2, 24), v: clamp(Math.sqrt(2.2 * R), 2.8, 5), side: cross > 0 ? 1 : -1};
}
// Turning round where a road ends (end: its u there, dir the way the car was going): right round the turning circle if
// it has one (ring: {cx, cy, R}), else swinging wide to the right and back across the road. Starts from where the car is
const uturnSpan = ring => ring ? 7 : 13;
function uturn(Lk, c, end, ring) {
  const dir = c.dir, back = u => lanePose(Lk, end - dir * u, -dir, c.lane), at = [{x: c.x, y: c.y, h: c.h}];
  if (ring) {
    const p = wlAt(Lk, end), a0 = Math.atan2(p.y - ring.cy, p.x - ring.cx), d = 0.9, n = 7;
    for (let k = 0; k <= n; k++) { const a = a0 - d - (Math.PI * 2 - 2 * d) * k / n; at.push({x: ring.cx + Math.cos(a) * ring.R, y: ring.cy + Math.sin(a) * ring.R, h: a - Math.PI / 2}); }
    at.push(back(7));
    return makeTurn(at, 4);
  }
  const W = clamp((Lk.rw || 4) - 0.9, 2.4, 4), a = lanePose(Lk, end - dir * 6, dir, W), b = lanePose(Lk, end - dir * 6, dir, -W);
  at.push(a, {x: (a.x + b.x) / 2 + Math.cos(a.h) * W, y: (a.y + b.y) / 2 + Math.sin(a.h) * W, h: a.h - Math.PI / 2}, {x: b.x, y: b.y, h: a.h - Math.PI}, back(13));
  return makeTurn(at, 3.4);
}
// How far ahead the car o is of c along c's road, or null if it is not on it: a car just starting a turn off this road
// still counts, until its tail is clear
function leadGap(c, o) {
  if (o.li === c.li && o.dir === c.dir && !(o.out && o.turn)) {
    const du = (o.u - c.u) * c.dir; if (!o.turn || o.turn.li === o.li || du < 0) return du;
    return Math.max(0.5, du - 0.7 * Math.min(18, o.turn.L - o.turn.s));   // (still coming round onto this road: stop short of where it crosses, not of where it will end up)
  }
  const T = o.turn;
  return T && T.li === c.li && T.dir === c.dir && T.s < o.Lh * 2 + 6 ? (T.u + T.s * T.dir - c.u) * c.dir : null;
}
