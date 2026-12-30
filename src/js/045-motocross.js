/* ---------- The two motocross tracks: Quarry Hill and Coyote Hills ---------- */
// Quarry Hill ('mx'): a kilometer of packed dirt folded back and forth across a field, built for dirt bikes: tabletops, two
// doubles, a run of rollers and a bermed turn at the end of every straight.
// Coyote Hills ('coyote'): a bike park where the farms run out into the badlands. A 2.1 km course climbs over a ridge three
// times, with a triple, whoops and jumps twice Quarry Hill's size, round a freeride ground of packed dirt: rows of
// jumps from small to huge that you can hit in any order and either way, a bowl to carve and a steep hill to climb.
// The hills are made of the ground itself: each track is a height grid (2 m, the same spacing as the WebGL ground's mesh, so
// what you see is what you ride), worked out once from the route. Everything the dirt maps have applies (loose ground,
// bales, the penalty for cutting the course in races).
const MX_ROUTE = smoothLoop([[50, 0], [100, 0], [150, 0], [190, 8], [208, 32], [196, 58], [165, 66], [110, 64], [60, 62], [34, 72], [28, 94], [44, 112], [80, 114],
  [130, 108], [175, 104], [215, 112], [232, 140], [222, 170], [190, 182], [140, 180], [95, 176], [50, 182], [5, 184], [-32, 172], [-46, 142], [-36, 112], [-44, 80],
  [-62, 50], [-60, 18], [-35, 2], [0, 0]]);
const COYOTE_ROUTE = smoothLoop([[60, 0], [130, 0], [200, 0], [270, 0], [340, 0], [395, 6], [428, 30], [436, 66], [420, 98], [388, 112], [374, 136], [388, 160], [420, 172], [438, 196], [438, 226],
  [418, 252], [376, 264], [300, 262], [236, 262], [196, 270], [178, 295], [192, 321], [230, 330], [300, 330], [360, 330], [408, 337], [430, 364], [414, 393], [370, 401], [300, 401],
  [230, 401], [160, 401], [110, 391], [84, 362], [80, 322], [64, 286], [32, 262], [10, 236], [16, 206], [46, 186], [60, 158], [46, 130], [12, 112], [-16, 88], [-28, 52], [-20, 18], [8, 1]]);
const MX_RW = 4.6;
// The jumps on the courses, each placed by a spot on the track (its middle). table: up, a flat top, down. double: a lip, a
// gap and a landing; come up short and you drop into the gap. triple: a lip, a peak in the middle and a landing. rollers:
// n low humps, each len long. h: height, up: the ramp's length, top: the flat (or the gap), down: the landing
const MX_TRACKS = {
  mx: {route: MX_ROUTE, base: (x, y) => 1.6 * Math.sin(x / 95 + 0.5) * Math.cos(y / 80) + 0.8 * Math.sin((x + y) / 60), arch: '#c6262e', jumps: [
    {at: [112, 0], kind: 'table', h: 1.7, up: 9, top: 9, down: 12},
    {at: [112, 64], kind: 'double', h: 1.8, up: 9, top: 11, down: 12},
    {at: [88, 114], kind: 'rollers', h: 0.75, n: 5, len: 9},
    {at: [160, 105], kind: 'table', h: 1.5, up: 8, top: 5, down: 11},
    {at: [146, 180], kind: 'table', h: 2.5, up: 10, top: 14, down: 15},
    {at: [48, 182], kind: 'double', h: 2.0, up: 10, top: 12, down: 13},
    {at: [-40, 98], kind: 'rollers', h: 0.6, n: 3, len: 10}]},
  // (the ridge runs north to south down x 300, 10 m high where the course's middle leg goes over it)
  coyote: {route: COYOTE_ROUTE, arch: '#d8862a', base: (x, y) => {
    const e = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    return 1.5 * Math.sin(x / 110) * Math.cos(y / 95) + 10 * Math.exp(-(((x - 300) / 54) ** 2)) * e(228, 322, y) * (1 - e(345, 470, y));
  }, jumps: [
    {at: [146, 0], kind: 'table', h: 2.2, up: 11, top: 14, down: 20},
    {at: [240, 0], kind: 'triple', h: 2.3, up: 12, top: 30, down: 21},
    {at: [246, 262], kind: 'double', h: 2.0, up: 11, top: 17, down: 18},
    {at: [372, 331], kind: 'rollers', h: 0.5, n: 5, len: 7},
    {at: [362, 401], kind: 'table', h: 1.8, up: 10, top: 8, down: 12},
    {at: [196, 401], kind: 'table', h: 3.4, up: 15, top: 23, down: 26},
    {at: [82, 340], kind: 'rollers', h: 0.7, n: 4, len: 9}],
    // The freeride ground: its edge, and its rows of jumps, each a strip along x at y, 2 x hw wide. The same ramp faces both
    // ways, so every row can be ridden in either direction
    park: {x0: 104, x1: 344, y0: 52, y1: 226}, rows: [
      {y: 68, hw: 3.6, J: [140, 172, 204, 236, 268, 300].map(x => ({x, kind: 'both', h: 0.9, up: 6, top: 4}))},
      {y: 90, hw: 3.8, J: [150, 198, 246, 294].map((x, i) => i % 2 ? {x, kind: 'pair', h: 1.8, up: 9, top: 10} : {x, kind: 'both', h: 1.8, up: 9, top: 8})},
      {y: 114, hw: 4.2, J: [{x: 166, kind: 'both', h: 3, up: 13, top: 14}, {x: 256, kind: 'pair', h: 3, up: 13, top: 16}]},
      {y: 142, hw: 5, J: [{x: 222, kind: 'pair', h: 4.4, up: 18, top: 26}]}],
    bowl: {x: 160, y: 192, r: 23, d: 2.6, rim: 1.4}, hill: {x: 286, y: 188, r: 25, h: 9, flat: 4}}
};
const isMxMap = k => !!MX_TRACKS[k || MAP_KIND];
// Is a spot on Coyote Hills' freeride ground (in the track's own coordinates)? Packed dirt, never off the course
const coyotePark = (x, y, m = 0) => { const P = MX_TRACKS.coyote.park; return x > P.x0 - m && x < P.x1 + m && y > P.y0 - m && y < P.y1 + m; };
const mxSm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
// One jump's height at d meters from its middle along the track
function mxJumpZ(J, d) {
  if (J.kind === 'rollers') { const W = J.n * J.len, p = d + W / 2; return p < 0 || p > W ? 0 : J.h * (0.5 - 0.5 * Math.cos(p / J.len * 2 * Math.PI)); }
  const lip = t => J.h * (0.45 * t + 0.55 * t * t);   // (the ramp steepens toward the lip like a dug one, so it throws you)
  if (J.kind === 'both' || J.kind === 'pair') {   // the same from either side: a tabletop, or two ramps with a gap between
    const a = Math.abs(d) - J.top / 2;
    if (a >= J.up) return 0;
    if (a > 0) return lip(1 - a / J.up);
    return J.kind === 'pair' ? J.h * (1 - 0.8 * Math.cos(Math.PI * d / J.top)) : J.h;
  }
  const p = d + J.top / 2;   // from the lip
  if (p < -J.up || p > J.top + J.down) return 0;
  if (p < 0) return lip(1 + p / J.up);
  // (the landing falls away evenly)
  if (p > J.top) return J.h * (1 - mxSm((p - J.top) / J.down) * 0.4 - (p - J.top) / J.down * 0.6);
  return J.kind === 'double' ? J.h * (1 - 0.72 * Math.sin(Math.PI * p / J.top)) : J.kind === 'triple' ? J.h * (1 - 0.62 * Math.sin(2 * Math.PI * p / J.top) ** 2) : J.h;
}
// The freeride ground's shape at a spot, over the land
function mxParkZ(T, x, y) {
  let z = 0;
  for (const R of T.rows) {
    const o = Math.abs(y - R.y) - R.hw; if (o > 4) continue;
    const side = 1 - mxSm(o / 4);
    for (const J of R.J) z = Math.max(z, mxJumpZ(J, x - J.x) * side);
  }
  const B = T.bowl, rb = Math.hypot(x - B.x, y - B.y), H = T.hill, rh = Math.hypot(x - H.x, y - H.y);
  if (rb < B.r + 7) z += rb < B.r ? (B.d + B.rim) * (rb / B.r) ** 3 - B.d : B.rim * (1 - mxSm((rb - B.r) / 7));   // (steeper toward its raised rim)
  if (rh < H.r) z += H.h * (rh < H.flat ? 1 : 1 - mxSm((rh - H.flat) / (H.r - H.flat)));
  return z;
}
function mxBuild(T) {
  const P = T.route, n = P.length, seg = []; let L = 0;
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ax: a[0], ay: a[1], dx: (b[0] - a[0]) / len, dy: (b[1] - a[1]) / len, len, u: L}); L += len; }
  const near = (x, y) => {
    let bd = 1e9, bu = 0;
    for (const g of seg) { const t = Math.max(0, Math.min(g.len, (x - g.ax) * g.dx + (y - g.ay) * g.dy)), d = Math.hypot(x - g.ax - g.dx * t, y - g.ay - g.dy * t); if (d < bd) { bd = d; bu = g.u + t; } }
    return bu;
  };
  const wrap = d => ((d + L / 2) % L + L) % L - L / 2;
  const js = T.jumps.map(J => Object.assign({u0: near(J.at[0], J.at[1])}, J));
  // How hard the track bends (+ right) every 2 m, over 16 m and smoothed, for the berms
  const nk = Math.ceil(L / 2), head = u => { u = (u % L + L) % L; const g = seg.find(q => u < q.u + q.len) || seg[n - 1]; return Math.atan2(g.dy, g.dx); };
  const k = new Float32Array(nk);
  for (let i = 0; i < nk; i++) { let d = head(i * 2 + 8) - head(i * 2 - 8); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; k[i] = d / 16; }
  const ks = k.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += k[(i + j + nk) % nk]; return s / 7; });
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), m = 18, S2 = 2;
  const x0 = Math.floor((Math.min(...xs) - m) / S2) * S2, y0 = Math.floor((Math.min(...ys) - m) / S2) * S2, w = Math.ceil((Math.max(...xs) + m - x0) / S2) + 1, h = Math.ceil((Math.max(...ys) + m - y0) / S2) + 1;
  const z = new Float32Array(w * h), berm = new Float32Array(w * h), sm = mxSm;
  // Each cell's nearest spot on the track, if within 16 m: its distance, how far along, and its side (+ to the right of the way you ride)
  const D = new Float32Array(w * h).fill(1e9), U = new Float32Array(w * h), O = new Float32Array(w * h);
  for (const g of seg) {
    const bx = g.ax + g.dx * g.len, by = g.ay + g.dy * g.len;
    const i0 = Math.max(0, Math.floor((Math.min(g.ax, bx) - 16 - x0) / S2)), i1 = Math.min(w - 1, Math.ceil((Math.max(g.ax, bx) + 16 - x0) / S2)), j0 = Math.max(0, Math.floor((Math.min(g.ay, by) - 16 - y0) / S2)), j1 = Math.min(h - 1, Math.ceil((Math.max(g.ay, by) + 16 - y0) / S2));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + i * S2 - g.ax, y = y0 + j * S2 - g.ay, t = Math.max(0, Math.min(g.len, x * g.dx + y * g.dy)), px = x - g.dx * t, py = y - g.dy * t, d = Math.hypot(px, py), c = j * w + i;
      if (d < D[c]) { D[c] = d; U[c] = g.u + t; O[c] = Math.sign(-px * g.dy + py * g.dx) * d; }
    }
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * S2, y = y0 + j * S2, c = j * w + i, d = D[c];
    let v = T.base(x, y);
    if (T.park) v += mxParkZ(T, x, y);
    if (d < 16) {
      const side = 1 - sm((d - MX_RW - 0.6) / 6);   // full height across the track, banked down over 6 m beside it
      let jz = 0; for (const J of js) jz = Math.max(jz, mxJumpZ(J, wrap(U[c] - J.u0)));
      const kk = ks[Math.floor(U[c] / 2) % nk], b = sm((Math.abs(kk) - 0.012) / 0.028), out = -Math.sign(kk) * O[c];   // (out: meters toward the outside of the bend)
      const bz = b * 1.25 * sm((out - 0.4) / (MX_RW - 0.2)) * (1 - sm((out - MX_RW - 1.2) / 5));
      v += jz * side + bz; berm[c] = b * sm((out - 0.2) / 3) * side;
    }
    z[c] = v;
  }
  return (T.H = {x0, y0, w, h, z, berm, L, jumps: js, seg});
}
function mxGrid(G, A, x, y, off) {
  const fx = (x - G.x0) / 2, fy = (y - G.y0) / 2;
  if (!(fx >= 0 && fy >= 0 && fx < G.w - 1 && fy < G.h - 1)) return off;
  const i = fx | 0, j = fy | 0, tx = fx - i, ty = fy - j, k = j * G.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + G.w] * (1 - tx) + A[k + G.w + 1] * tx) * ty;
}
function mxElev(x, y, K) {
  const T = MX_TRACKS[K], G = T.H || mxBuild(T), v = mxGrid(G, G.z, x, y, NaN);
  return v === v ? v : T.base(x, y);
}
// How far up a berm you are (0-1): it leans the ground into the bend, so the tires hold more
const mxBerm = (x, y) => { const T = MX_TRACKS[MAP_KIND], G = T.H || mxBuild(T); return mxGrid(G, G.berm, x, y, 0); };
// Coyote Hills' ground: dry farm grass at its north end going to red badland dirt at the south, worn down to packed dirt all
// over the freeride ground, darker on the jumps' faces where the bikes dig in
function coyoteGround(x, y) {
  const n = 0.5 + 0.28 * Math.sin(x / 23 + y / 41) + 0.22 * Math.sin(x / 9 - y / 13 + 2), k = mxSm((y + 60 + 70 * n) / 420);
  let r = 118 + (166 - 118) * k + 14 * (n - 0.5), g = 116 + (118 - 116) * k + 14 * (n - 0.5), b = 62 + (80 - 62) * k + 8 * (n - 0.5);
  const P = MX_TRACKS.coyote.park, e = Math.min(x - P.x0, P.x1 - x, y - P.y0, P.y1 - y) + 5 * (n - 0.5);
  if (e > -3) {
    const t = mxSm((e + 3) / 6), z = mxParkZ(MX_TRACKS.coyote, x, y), v = 1 - 0.1 * Math.min(1, Math.abs(z) / 1.5) + 0.07 * Math.sin(x / 7 + 2 * Math.sin(y / 11)) * Math.sin(y / 9 + 1);
    r += (158 * v - r) * t; g += (116 * v - g) * t; b += (78 * v - b) * t;
  }
  return [r, g, b];
}
// What stands round Coyote Hills, in the track's coordinates: the riders' trucks and canopies along the start straight, two
// stands and the scoring tower, all solid (330's townSolids). A truck: the car, its paint, and a bike on a stand beside it
const COYOTE_PITS = [['f15077', '#3b5a78', 'cr500'], ['hilux81', '#c9b48a', 'yz250'], ['hilux86', null, 'kx250'], ['pickup', '#8a2a24', 'elsinore'], ['tacoma98', '#2f5a3a', 'ktm450']]
  .map(([body, paint, bike], i) => ({body, paint, bike, x: 92 + i * 15, y: -23, h: 1.75 + (i % 2) * 0.14, tent: ['#c6262e', '#2a5aa8', '#e8c21e', '#3fae2a', '#ee6a12'][i]}));
const COYOTE_BLDS = [{kind: 'stand', x: 196, y: -17, w: 26}, {kind: 'stand', x: 232, y: -17, w: 26}, {kind: 'tower', x: 60, y: -14}];
function coyoteSolids(put) {
  for (const q of COYOTE_PITS) {
    put({x: q.x, y: q.y, hx: Math.cos(q.h), hy: Math.sin(q.h), rects: [[-2.4, 2.4, -0.95, 0.95]], what: 'car'});
    for (const s of [-1, 1]) for (const t of [-1, 1]) put({x: q.x + 6.8 + s * 1.7, y: q.y + t * 1.7, r: 0.06, what: 'post'});
  }
  for (const b of COYOTE_BLDS) put({x: b.x, y: b.y, hx: 1, hy: 0, rects: [b.kind === 'stand' ? [-b.w / 2, b.w / 2, -3, 2.4] : [-1.6, 1.6, -1.6, 1.6]], what: 'stand'});
}
// What stands round either track: a finish arch over the line, a start gate's rail behind it, flags at every lip and
// banners along the start straight (colors only, no names of anything real)
function addMxItems(items, dist) {
  const T = MX_TRACKS[MAP_KIND], G = T.H || mxBuild(T), coyote = MAP_KIND === 'coyote';
  const L = ROUTE_LEN, at = (x, y, h, reach, fn) => {
    const d = dist(x, y);
    if (d < reach && !hiddenByTerrain(x, y)) glcItem(items, d, x, y, () => fn({x, y, hx: Math.cos(h), hy: Math.sin(h)}));
  };
  const put = (u, o, reach, fn) => { const p = roadside(((u % L) + L) % L, o); at(p.x, p.y, Math.atan2(p.dy, p.dx), reach, fn); };
  const box = (b, u0, u1, v0, v1, z0, z1, c) => drawBox(b, u0, u1, v0, v1, z0, z1, c, tint(c, 0.12), tint(c, -0.14), null);
  put(0, 0, 260, b => {
    const w = MX_RW + 0.9;
    for (const s of [-1, 1]) box(b, -0.25, 0.25, s * w - 0.25, s * w + 0.25, 0, 4.6, T.arch);
    box(b, -0.2, 0.2, -w - 0.25, w + 0.25, 4.6, 5.7, T.arch);
    for (let k = 0; k < 10; k++) for (let r = 0; r < 2; r++) { const v0 = -w + 0.4 + k * (2 * w - 0.8) / 10; box(b, -0.24, 0.24, v0, v0 + (2 * w - 0.8) / 10, 4.75 + r * 0.4, 5.15 + r * 0.4, (k + r) % 2 ? '#161616' : '#f0f0ea'); }
  });
  const flag = (b, c) => { box(b, -0.03, 0.03, -0.03, 0.03, 0, 2.6, '#e8e4da'); box(b, -0.7, -0.03, -0.02, 0.02, 1.8, 2.55, c); };
  for (const J of G.jumps) {
    if (J.kind === 'rollers') continue;
    for (const s of [-1, 1]) put(J.u0 - J.top / 2, s * (MX_RW + 1), 170, b => flag(b, s > 0 ? '#e8c21e' : '#ee6a12'));
  }
  const cols = ['#2a5aa8', '#e8c21e', '#c6262e', '#f0f0ea', '#3fae2a'];
  for (let k = 0; k < 14; k++) for (const s of [-1, 1]) put(14 + k * 4.2, s * (MX_RW + 1.9), 150, b => { box(b, -2, 2, -0.04, 0.04, 0.1, 0.95, cols[(k + (s > 0 ? 2 : 0)) % 5]); box(b, -1.2, 1.2, -0.06, 0.06, 0.42, 0.62, (k + (s > 0 ? 2 : 0)) % 5 === 3 ? '#161616' : '#f0f0ea'); });
  if (!coyote) return;
  // The freeride rows: a flag each side of both lips, green for the small row up to black for the huge one
  T.rows.forEach((R, i) => { for (const J of R.J) for (const s of [-1, 1]) for (const e of [-1, 1]) at(J.x + s * J.top / 2, R.y + e * (R.hw + 0.7), 0, 150, b => flag(b, ['#3fae2a', '#2a5aa8', '#c6262e', '#161616'][i])); });
  at(T.hill.x, T.hill.y, 0, 260, b => { box(b, -0.05, 0.05, -0.05, 0.05, 0, 5, '#e8e4da'); box(b, -1.5, -0.05, -0.03, 0.03, 3.9, 4.9, T.arch); });   // (a flag to climb to)
  for (const q of COYOTE_PITS) {
    at(q.x, q.y, q.h, 170, () => { PARKED_CAR = true; drawOther(q.body, q.x, q.y, q.h, q.paint || CARS[q.body].paint || ROSTER.find(r => r.body === q.body).paint); PARKED_CAR = false; });
    at(q.x + 6.8, q.y, 0, 170, b => {   // the canopy, with the tool bench under it
      for (const u of [-1.7, 1.7]) for (const v of [-1.7, 1.7]) box(b, u - 0.03, u + 0.03, v - 0.03, v + 0.03, 0, 2.3, '#c9ccd0');
      box(b, -1.8, 1.8, -1.8, 1.8, 2.3, 2.45, q.tent); box(b, -1.1, 1.1, -1.1, 1.1, 2.45, 2.75, q.tent); box(b, -1.2, 1.2, -1.6, -1.1, 0, 0.8, '#6b6e72');
    });
    at(q.x + 6.8, q.y + 0.5, 0.5, 110, () => { PARKED_CAR = 'empty'; drawOther(q.bike, q.x + 6.8, q.y + 0.5, 0.5, CARS[q.bike].paint || ROSTER.find(r => r.body === q.bike).paint); PARKED_CAR = false; });
  }
  for (const q of COYOTE_BLDS) at(q.x, q.y, 0, 260, b => {
    if (q.kind === 'tower') {   // the scoring tower: four legs, a box with a window band, a roof
      for (const u of [-1.4, 1.4]) for (const v of [-1.4, 1.4]) box(b, u - 0.1, u + 0.1, v - 0.1, v + 0.1, 0, 3.4, '#8a5a32');
      box(b, -1.6, 1.6, -1.6, 1.6, 3.4, 4.3, '#d8862a'); box(b, -1.5, 1.5, -1.5, 1.5, 4.3, 5.2, '#28323c'); box(b, -1.9, 1.9, -1.9, 1.9, 5.2, 5.4, '#f0f0ea');
      return;
    }
    for (let r = 0; r < 5; r++) box(b, -q.w / 2, q.w / 2, 2.4 - (r + 1) * 1.05, 2.4 - r * 1.05, 0, 0.45 + r * 0.42, r % 2 ? '#a8acb0' : '#b8bcc0');   // five aluminum rows
    if (LOWG() || isDark() || dist(q.x, q.y) > 130) return;
    for (let k = 0; k < 34; k++) {   // people on them, about one seat in three (the same ones every time)
      const r = k % 5, u = -q.w / 2 + 0.8 + (k * 7.31 + q.x) % (q.w - 1.6), v = 1.9 - r * 1.05, z = 0.45 + r * 0.42;
      box(b, u - 0.2, u + 0.2, v - 0.15, v + 0.15, z, z + 0.62, cols[(k * 3 + r) % 5]); box(b, u - 0.1, u + 0.1, v - 0.1, v + 0.1, z + 0.62, z + 0.86, k % 3 ? '#d9a88a' : '#8a5a3e');
    }
  });
}
