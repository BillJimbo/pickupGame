/* ---------- The Coast Highway: the road, its ground and what a car meets there ---------- */
// The user: "add a road that is like old notch road but straighter, it should resemble the Pacific coast highway". A
// two-lane road 7.9 km from end to end, running south with the ocean on its west side, after Highway 101 in Oregon: long
// fast sweepers, a few tighter bends round the headlands, beaches in the coves and cliffs between them, a lighthouse on a
// point and an arched concrete bridge over a river mouth. Its own frame: x east, y south, heights above the sea (the sea
// is at 0). Kinds: 'coast' (southbound) and 'coastR'. How it is drawn, and the sea: 184-coast-scenery.js.
//
// Everything about it hangs on two numbers for any spot: u, how far along the road, and o, how far to the side of it
// (right of a southbound car over 0, which is toward the sea). They always run southbound, whichever way you drive.
const COAST_RW = 3.6, COAST_LEVEL = 2.6, COAST_EXT = 640, COAST_BR = {a: 4180, b: 4410, hw: COAST_RW + 1.35};   // (half the pavement; level ground past it; the land goes on this far past the ends; the bridge)
// The road as a driver would describe it: [meters straight] or [degrees turned, radius], right over 0. Each bend eases in
// and out of its radius over up to 60 m.
const COAST_PLAN = [[250], [24, 430], [170], [-46, 300], [90], [52, 270], [170], [-78, 135], [110], [62, 200], [282], [-22, 520], [200], [34, 400], [130], [-66, 150], [80], [-14, 340], [90],
  [54, 240], [320], [22, 360], [120], [-52, 250], [80], [60, 175], [120], [-76, 112], [50], [48, 100], [170], [-28, 460], [40], [44, 330], [140], [-40, 290], [150], [26, 620], [290]];
const COAST_ROUTE = (() => {   // a point every 6 m, rounded to 10 cm so it is the same road in every browser
  const P = [[0, 0]]; let x = 0, y = 0, h = Math.PI / 2, run = 0;
  for (const q of COAST_PLAN) {
    let L = q[0], k = 0, e = 1;
    if (q.length > 1) { const a = Math.abs(q[0]) * Math.PI / 180; e = Math.min(60, a * q[1] * 0.45); L = a * q[1] + e; k = Math.sign(q[0]) / q[1]; }
    const n = Math.round(L), d = L / n;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * d;
      h += k * Math.min(1, s / e, (L - s) / e) * d; x += Math.cos(h) * d; y += Math.sin(h) * d; run += d;
      if (run >= 6) { run -= 6; P.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]); }
    }
  }
  return P;
})();
const isCoastMap = () => MAP_KIND === 'coast' || MAP_KIND === 'coastR';
// What the country does along the way, each a list of [u, value]: the road's height; on the sea side the level shelf
// before the edge, how sheer the drop is (0 a dune, 1 a cliff) and the beach at its foot; on the land side the height of
// the rock cut and how steeply the hills climb
const COAST_KEYS = {
  z: [[0, 20], [300, 24], [660, 30], [1000, 26], [1350, 33], [1560, 40], [1720, 41], [1880, 31], [2118, 15], [2440, 7], [2700, 8], [2930, 17], [3200, 32], [3450, 44], [3650, 42], [3900, 32], [4130, 28], [4460, 28], [4750, 42], [5060, 58], [5400, 71], [5600, 73], [5760, 69], [6000, 56], [6350, 34], [6650, 19], [6830, 12], [7100, 7], [7400, 6.5], [7875, 10]],
  shelf: [[0, 14], [600, 20], [1050, 8], [1300, 14], [1526, 9], [1650, 15], [1880, 10], [2060, 8], [2700, 10], [3150, 9], [3330, 12], [3430, 92], [3500, 84], [3590, 20], [3800, 9], [4100, 8], [4800, 7], [5100, 5], [5600, 8], [5900, 6], [6600, 9], [7875, 12]],
  cliff: [[0, 0.8], [600, 0.9], [1050, 0.8], [1300, 1], [1800, 1], [2040, 0.5], [2200, 0], [2700, 0], [2900, 0.35], [3100, 0.9], [3300, 1], [5950, 1], [6300, 0.95], [6600, 0.5], [6830, 0], [7875, 0]],
  beach: [[0, 30], [600, 18], [1050, 50], [1300, 12], [1526, 8], [1700, 6], [1880, 14], [2060, 60], [2200, 85], [2700, 90], [2900, 60], [3150, 16], [3330, 7], [3800, 8], [4100, 24], [4500, 20], [4800, 8], [5100, 5], [5900, 6], [6300, 14], [6600, 50], [6850, 80], [7875, 95]],
  cut: [[0, 2], [600, 5], [1000, 3], [1300, 7], [1600, 10], [1880, 6], [2200, 0.6], [2700, 0.8], [3200, 7], [3500, 5], [3900, 6], [4120, 1], [4500, 2], [4900, 9], [5300, 13], [5650, 15], [5950, 10], [6400, 4], [6800, 0.8], [7875, 1]],
  hill: [[0, 0.24], [1000, 0.3], [1600, 0.45], [1900, 0.35], [2300, 0.13], [2800, 0.16], [3400, 0.4], [4000, 0.34], [5300, 0.55], [6300, 0.36], [7200, 0.14], [7875, 0.2]]
};
const COAST_TURNOUTS = [[620, 34], [1668, 30], [3462, 40], [4490, 28], [5585, 26], [7330, 44]];   // places to pull over on the sea side: [u, half its length]
const COAST_TW = 6;   // (how wide they are)
const coastTurnout = u => { for (const [c, h] of COAST_TURNOUTS) { const d = Math.abs(u - c); if (d < h + 14) return 1 - smooth01(h, h + 14, d); } return 0; };
const COAST_LIGHT = {u: 3458, o: 74};   // the lighthouse, out on its point
// The rocks standing in the sea: [u, o, radius, height]
const COAST_STACKS = [[330, 205, 15, 21], [405, 260, 9, 30], [880, 150, 8, 11], [1330, 150, 13, 24], [1560, 118, 11, 30], [1625, 165, 22, 44], [1690, 205, 10, 20], [1760, 150, 7, 13], [2290, 265, 26, 56], [2350, 318, 9, 26], [2250, 325, 7, 19], [2640, 300, 12, 17],
  [3130, 190, 14, 27], [3300, 140, 9, 15], [3455, 168, 12, 17], [3560, 190, 20, 32], [3900, 150, 10, 22], [4650, 170, 17, 30], [4730, 225, 8, 21], [4990, 130, 12, 34], [5200, 175, 24, 52], [5290, 230, 9, 25], [5480, 150, 8, 18], [5660, 200, 19, 38], [5740, 150, 7, 15], [6080, 170, 15, 31], [6420, 210, 10, 20], [6960, 300, 28, 48], [7040, 352, 10, 27], [6905, 362, 8, 15], [7560, 330, 13, 20]];

let COAST_H = null;
// A key list as a value for every meter of road, smooth and never overshooting (a monotone cubic)
function coastCurve(K, n) {
  const m = K.length, s = [], t = new Float64Array(m), A = new Float32Array(n);
  for (let i = 0; i < m - 1; i++) s.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]));
  for (let i = 1; i < m - 1; i++) t[i] = s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i]);
  for (let j = 0, i = 0; j < n; j++) {
    const u = Math.max(K[0][0], Math.min(K[m - 1][0], j - COAST_EXT));
    while (i < m - 2 && u > K[i + 1][0]) i++;
    const w = K[i + 1][0] - K[i][0], f = (u - K[i][0]) / w, f2 = f * f, f3 = f2 * f;
    A[j] = (2 * f3 - 3 * f2 + 1) * K[i][1] + (f3 - 2 * f2 + f) * w * t[i] + (3 * f2 - 2 * f3) * K[i + 1][1] + (f3 - f2) * w * t[i + 1];
  }
  return A;
}
// The height u meters along (s: the same as an index, from the start of the land) and o to the side
function coastShape(C, x, y, s, o) {
  const i = s | 0, zr = C.z[i] + ((C.z[i + 1] ?? C.z[i]) - C.z[i]) * (s - i), to = C.turn[i], n1 = skyN(x / 23 + 40, y / 23 + 40), n2 = skyN(x / 7.5 + 9, y / 7.5 + 90);
  let z;
  if (o > 0) {   // the sea side: a shelf, the drop, the beach, then the sea's bed
    const t = o - COAST_RW - COAST_LEVEL - to * COAST_TW;
    const ck = C.cliff[i], foot = 2.6 - 1.7 * ck, sh = Math.max(1, C.shelf[i] + ck * ((n1 - 0.5) * 13 + (n2 - 0.5) * 4)), H = Math.max(0.5, zr - foot), run = Math.max(5, H * (5 - 4.5 * ck) + 2), b = Math.max(3, C.beach[i] * (0.75 + 0.5 * n1));
    const roll = Math.min(1, t / 9) * ((n1 - 0.5) * 1.6 * (1 - 0.4 * ck) + Math.min(2.5, Math.max(0, C.shelf[i] - 20) * 0.03));   // (a shelf is never a table)
    if (t <= 0) z = zr;
    else if (t < sh) z = zr - 0.02 * t + roll * (1 - Math.max(0, t / sh - 0.7) * 2);
    else if (t < sh + run) { const f = (t - sh) / run, c = ck * (f + 0.16 * Math.sin(f * 6.2832) + 0.05 * (n2 - 0.5)) + (1 - ck) * f * f * (3 - 2 * f); z = zr - 0.02 * sh + roll * 0.4 * (1 - f) - (H - 0.02 * sh) * Math.min(1, c); }
    else { const q = t - sh - run; z = q < b ? foot * (1 - q / b) : Math.max(-12, -(q - b) * (0.03 + 0.035 * ck) - 0.1); if (ck > 0.5) z += (ck - 0.5) * 2.4 * Math.max(0, n2 - 0.62) * Math.exp(-q / 30) * 2; }
  } else {   // the land side: a ditch, the rock cut, then the forested hills
    const t = -o - COAST_RW - COAST_LEVEL;
    const cut = C.cut[i] * (0.7 + 0.6 * n1), w = cut * 0.42 + 2.5, hl = C.hill[i], q = Math.max(0, t - 1.5 - w);
    const big = skyN(x / 190 + 7, y / 190 + 3) * 1.1 + skyN(x / 70 + 70, y / 70) * 0.35;
    z = t <= 0 ? zr : zr - 0.45 * Math.exp(-((t - 1.1) ** 2)) + cut * smooth01(1.5, 1.5 + w, t) + Math.min(1, q / 60) * (n1 - 0.5) * 4 + hl * 210 * (1 - Math.exp(-q / 300)) * (0.45 + 0.55 * big) + hl * q * 0.12;
  }
  // The river under the bridge: a valley right across, opening to the sea and narrowing inland
  const sb = Math.abs(s - COAST_EXT - (COAST_BR.a + COAST_BR.b) / 2), half = 66 + (n1 - 0.5) * 12 - Math.max(0, -o) * 0.07;
  if (sb < 150 + Math.abs(o) * 0.2 && half > -60) { const up = Math.max(0, -o - 260) * 0.16 + Math.max(0, -o - 380) * 0.3, v = up + (sb < half ? -2.6 : -2.6 + (sb - half) * (0.9 + 0.5 * n2) * Math.max(0.45, 1 - Math.abs(o) / 500)); if (v < z) z = v; }   // (up: its bed climbs into the hills)
  return z;
}
// Built once: for a 4 m grid the nearest meter of road (passed from cell to cell, as Old Notch Road's), then the heights,
// every 2 m near the road and every 8 m farther out, filled in to one 2 m grid
function coastData() {
  if (COAST_H) return COAST_H;
  const P = COAST_ROUTE, sx = [], sy = [], dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const d0 = dir(P[0], P[3]), e = P[P.length - 1], d1 = dir(P[P.length - 4], e);
  for (let k = COAST_EXT; k > 0; k--) { sx.push(P[0][0] - d0[0] * k); sy.push(P[0][1] - d0[1] * k); }
  let L = 0, next = 0;
  for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); while (next < L + l) { const f = (next - L) / l; sx.push(P[i][0] + (P[i + 1][0] - P[i][0]) * f); sy.push(P[i][1] + (P[i + 1][1] - P[i][1]) * f); next++; } L += l; }
  for (let k = next - L; k < COAST_EXT; k++) { sx.push(e[0] + d1[0] * k); sy.push(e[1] + d1[1] * k); }
  const N = sx.length, X = Float32Array.from(sx), Y = Float32Array.from(sy), C = {n: N, X, Y, len: L, turn: new Float32Array(N)};
  for (const k in COAST_KEYS) C[k] = coastCurve(COAST_KEYS[k], N);
  for (let i = 0; i < N; i++) C.turn[i] = coastTurnout(i - COAST_EXT);
  let x0 = 1e9, x1 = -1e9; for (const v of X) { if (v < x0) x0 = v; if (v > x1) x1 = v; }
  const ox = Math.floor(x0 - 470), oy = -COAST_EXT + 20, w4 = Math.ceil((x1 + 520 - ox) / 8) * 2 + 1, h4 = Math.ceil((e[1] + COAST_EXT - 20 - oy) / 8) * 2 + 1;
  const src = new Int16Array(w4 * h4).fill(-1), dd = new Float32Array(w4 * h4).fill(1e12);
  const at = (c, s, cx, cy) => { const a = X[s] - cx, b = Y[s] - cy, d = a * a + b * b; if (d < dd[c]) { dd[c] = d; src[c] = s; } };
  for (let s = 0; s < N; s++) { const i = Math.round((X[s] - ox) / 4), j = Math.round((Y[s] - oy) / 4); if (i >= 0 && j >= 0 && i < w4 && j < h4) at(j * w4 + i, s, ox + i * 4, oy + j * 4); }
  for (let pass = 0; pass < 2; pass++) for (let q = 0; q < h4; q++) {
    const j = pass ? h4 - 1 - q : q, cy = oy + j * 4, up = pass ? w4 : -w4, ok = q > 0;
    for (let i = 0; i < w4; i++) { const c = j * w4 + i, cx = ox + i * 4; if (i && src[c - 1] >= 0) at(c, src[c - 1], cx, cy); if (ok) for (let k = -1; k < 2; k++) if (i + k >= 0 && i + k < w4 && src[c + up + k] >= 0) at(c, src[c + up + k], cx, cy); }
    for (let i = w4 - 2; i >= 0; i--) { const c = j * w4 + i; if (src[c + 1] >= 0) at(c, src[c + 1], ox + i * 4, cy); }
  }
  Object.assign(C, {ox, oy, w4, h4, src, W: w4 * 2 - 1, H: h4 * 2 - 1, R: 2});
  const W = C.W, H = C.H, Z = C.Z = new Float32Array(W * H), one = (i, j) => { const x = ox + i * 2, y = oy + j * 2, q = coastSpot(C, x, y); return coastShape(C, x, y, q.s, q.o); };
  for (let j = 0; j < H; j += 4) for (let i = 0; i < W; i += 4) Z[j * W + i] = one(i, j);
  for (let j = 0; j + 4 < H; j += 4) for (let i = 0; i + 4 < W; i += 4) {
    const c = j * W + i, near = dd[(j >> 1) * w4 + (i >> 1)] < 150 * 150, a = Z[c], b = Z[c + 4], p = Z[c + 4 * W], r = Z[c + 4 * W + 4];
    for (let n = 0; n <= 4; n++) for (let m = 0; m <= 4; m++) {
      if ((n === 0 || n === 4) && (m === 0 || m === 4)) continue;
      if ((m === 4 || n === 4) && Z[c + n * W + m]) continue;
      Z[c + n * W + m] = near ? one(i + m, j + n) : (a * (1 - m / 4) + b * m / 4) * (1 - n / 4) + (p * (1 - m / 4) + r * m / 4) * n / 4;
    }
  }
  // The bridge: where its deck starts, which way it runs and how high it is (it stands on a straight)
  const ia = COAST_EXT + COAST_BR.a, ib = COAST_EXT + COAST_BR.b, bl = Math.hypot(X[ib] - X[ia], Y[ib] - Y[ia]);
  C.br = {x: X[ia], y: Y[ia], dx: (X[ib] - X[ia]) / bl, dy: (Y[ib] - Y[ia]) / bl, L: bl, z: C.z[(ia + ib) >> 1]};
  return (COAST_H = C);
}
// A spot's place along the road (s: the meter, counted from the start of the land) and to its side
const COAST_Q = {s: 0, o: 0};
function coastSpot(C, x, y) {
  const i = Math.max(0, Math.min(C.w4 - 1, Math.round((x - C.ox) / 4))), j = Math.max(0, Math.min(C.h4 - 1, Math.round((y - C.oy) / 4))), X = C.X, Y = C.Y, n = C.n - 2;
  let s = C.src[j * C.w4 + i], a = x - X[s], b = y - Y[s], d = a * a + b * b;
  for (const st of s > 0 && s < n ? [1, -1] : []) for (;;) { const k = s + st; if (k < 0 || k > n) break; const p = x - X[k], q = y - Y[k], e = p * p + q * q; if (e >= d) break; s = k; d = e; }
  s = Math.min(s, n);
  const dx = X[s + 1] - X[s], dy = Y[s + 1] - Y[s], px = x - X[s], py = y - Y[s], f = Math.max(-0.5, Math.min(0.5, px * dx + py * dy)), side = py * dx - px * dy;
  COAST_Q.s = Math.max(0, Math.min(C.n - 1, s + f)); COAST_Q.o = (side >= 0 ? 1 : -1) * Math.hypot(px - dx * f, py - dy * f);
  return COAST_Q;
}
// The ground without the bridge, and with it
function coastRaw(x, y) {
  const C = COAST_H || coastData(), W = C.W, fx = Math.max(0, Math.min(W - 1.001, (x - C.ox) / 2)), fy = Math.max(0, Math.min(C.H - 1.001, (y - C.oy) / 2)), i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, c = j * W + i, Z = C.Z;
  return (Z[c] * (1 - tx) + Z[c + 1] * tx) * (1 - ty) + (Z[c + W] * (1 - tx) + Z[c + W + 1] * tx) * ty;
}
function coastOnBridge(x, y, m = 0) {
  const B = (COAST_H || coastData()).br, px = x - B.x, py = y - B.y, a = px * B.dx + py * B.dy;
  if (a < -m || a > B.L + m) return false;
  return Math.abs(py * B.dx - px * B.dy) < COAST_BR.hw + m;
}
// The ground as it is drawn: a step down under the bridge's deck, where the two would lie in one plane
const coastBed = (x, y) => coastRaw(x, y) - (coastOnBridge(x, y, -0.3) ? 0.8 : 0);
function coastElev(x, y) { return coastOnBridge(x, y) ? COAST_H.br.z : coastRaw(x, y); }

// ---- The guard rails: along the sea side wherever the ground drops away, set back round the turnouts; the bridge's
// parapets stand where a rail would. The same lists as Old Notch Road's (080), with each piece's distance to the side.
const coastRailOff = (u, side) => COAST_RW + RAIL_GAP + (side > 0 ? coastTurnout(u) * COAST_TW : 0);
let COAST_RAILS = null;
function coastRails() {   // on: a byte for every 2 m of road on each side [land, sea]: 1 a rail, 2 a parapet
  if (COAST_RAILS) return COAST_RAILS;
  const C = coastData(), n = Math.floor(C.len / 2) + 1, on = [new Uint8Array(n), new Uint8Array(n)], raw = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const s = Math.min(C.n - 2, Math.round(i * 2 + COAST_EXT)), nx = -(C.Y[s + 1] - C.Y[s]), ny = C.X[s + 1] - C.X[s], a = COAST_RW + COAST_LEVEL + coastTurnout(i * 2) * COAST_TW;
    for (const t of [5, 11, 17]) if (coastRaw(C.X[s] + nx * (a + t), C.Y[s] + ny * (a + t)) < C.z[s] - 3.2) raw[i] = 1;
  }
  const b = on[1];
  for (let i = 0; i < n; i++) if (raw[i]) for (let j = Math.max(0, i - 8); j <= Math.min(n - 1, i + 8); j++) b[j] = 1;
  for (let i = 0; i < n; i++) if (!b[i]) { let j = i; while (j < n && !b[j]) j++; if (i > 0 && j < n && j - i < 16) b.fill(1, i, j); i = j; }
  for (let i = 0; i < n; i++) if (b[i]) { let j = i; while (j < n && b[j]) j++; if (j - i < 12) b.fill(0, i, j); i = j; }
  for (let i = Math.floor((COAST_BR.a - 34) / 2); i * 2 < COAST_BR.b + 34; i++) { const k = i * 2 >= COAST_BR.a - 2 && i * 2 <= COAST_BR.b + 2 ? 2 : 1; on[0][i] = k; on[1][i] = k; }
  for (const q of on) for (let i = 0; i < n; i++) if (i * 2 < 24 || i * 2 > C.len - 24) q[i] = 0;
  return (COAST_RAILS = {on});
}
// From physics: the rails, the sea, and getting a car back that has gone over the edge
function coastStep(dt) {
  const C = coastData(), q = coastSpot(C, S.x, S.y), s = q.s, u = s - COAST_EXT, o = q.o, L = C.len, rev = MAP_KIND === 'coastR', R = coastRails();
  if ((rev ? u < 70 : u > L - 70) && !S.endTold && !LOC) { S.endTold = true; log('The end of the Coast Highway. Turn around and drive it back, or press Backspace to leave.'); }
  const sd = o > 0 ? 1 : 0, on = u > 0 && u < L ? R.on[sd][Math.round(u / 2)] : 0;
  if (on && S.hz < (on === 2 ? 1.6 : 1.2)) {
    const over = Math.abs(o) - (coastRailOff(u, sd ? 1 : -1) - 0.9 - (on === 2 ? 0.05 : 0));
    if (over > 0 && over < (on === 2 ? 3 : 1.6)) {
      const i = Math.min(C.n - 2, s | 0), g = sd ? 1 : -1, nx = -(C.Y[i + 1] - C.Y[i]) * g, ny = (C.X[i + 1] - C.X[i]) * g;
      railHit(dt, nx, ny, over, on === 2 ? 'Into the bridge!' : 'Into the guard rail!');
    }
  }
  // (the land runs on past the barricades, but not for ever)
  if (u < -500 || u > L + 500 || o < -490) { coastBack(clamp(u, 14, L - 14), rev, 'Nothing out there but fog and logging roads. Back to the highway.'); return; }
  const z = elev(S.x, S.y), depth = S.hz > 0.05 ? 0 : Math.max(0, -z);
  S.water = depth;
  waterStep(dt, Math.min(depth, wadeOf() * 0.97), 'Into the surf! It gets deep fast: back out before the water reaches the intake.');
  // (the engine is spared: a car in the sea is on its way back to the road, not done for the day)
  // Over the cliff or out in deep water: a few seconds to take it in, then back on the road
  const i = Math.max(0, Math.min(C.n - 1, s | 0)), lost = depth > 0.9 || o > 9 && z + S.hz < C.z[i] - 7 && (C.cliff[i] > 0.45 || u > COAST_BR.a - 120 && u < COAST_BR.b + 120);
  S.lostT = lost ? (S.lostT || 0) + dt : 0;
  if (S.lostT > (depth > 0.9 ? 1.6 : 3)) coastBack(clamp(u, 14, L - 14), rev);
}
function coastBack(u, rev, msg = 'Hauled back up to the road.') {
  const p = roadside(rev ? ROUTE_LEN - u : u, COAST_RW / 2);
  Object.assign(S, {x: p.x, y: p.y, h: Math.atan2(p.dy, p.dx), v: 0, vy: 0, r: 0, ww: 0, hz: 0, vz: 0, lostT: 0, floodT: 0, water: 0, waterTold: false, deepTold: false, inWater: false});
  camS = null;
  log(msg, 'warn');
}
// Against something solid beside the road, (nx, ny) the way into it: put back to its face, the speed into it taken away
function railHit(dt, nx, ny, over, msg) {
  S.x -= nx * over; S.y -= ny * over;
  const c = Math.cos(S.h), sn = Math.sin(S.h);
  let vx = S.v * c - S.vy * sn, vy = S.v * sn + S.vy * c;
  const vn = vx * nx + vy * ny;
  if (vn > 0) {
    vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
    if (vn > 1.5) { sfx('clunk'); damageBody(vn * 0.35, -nx, -ny, vn, 'rail'); S.r *= 0.6; if (vn > 5) log(msg, 'bad'); }
  }
  const k = 1 - Math.min(0.5, 0.8 * dt);   // the scrape
  vx *= k; vy *= k;
  S.v = vx * c + vy * sn; S.vy = -vx * sn + vy * c; S.ww = S.v;
}
