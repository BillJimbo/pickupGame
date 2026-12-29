/* ---------- Cabin kit: every car's own interior ---------- */
// The 3D cabs (240) used to share one plain box interior. Now each car's cabin is built once from its own model (where
// the glass, roof, rear window and tail are) and its own style (`cabinStyle`: the era's defaults, then the car's own
// line in CABIN): seats, door cards, pillars, headliner, rear seats or the cargo area or a truck's back wall, the bed or
// trunk seen through the rear glass, the console, the dash's details and extras (a roll cage, a police radio, a CB, a
// vase with a flower...). Everything a turned head can see is modeled, so looking round with the mouse finds a real
// cabin. Built into flat lists of faces in the car's frame (u forward, v right, z up), cached per car and paint, and
// drawn far to near in groups: the cabin's walls first (they are on its outside, so nothing in the cabin is behind
// them), then the rear seats, the dash, the passenger seat and console, then the instruments, stick and wheel.
// Each face is shaded once by which way it faces; only the faces turned toward the eye are drawn.

// ---- Faces
const CK = {eye: [0, 0, 1], cache: {}, B: null};   // (B: the smooth cabin being built, which takes the pieces instead: 243)
// tint() takes '#rrggbb' only and gives 'rgb(...)': this one takes either, so the kit's colors can be tinted again
const CK_HEX_MEMO = new Map();
function ckHexOf(c) {
  if (c[0] === '#') return c;
  let h = CK_HEX_MEMO.get(c);
  if (!h) { const g = glsCol(c); h = '#' + ((1 << 24) | (g[0] << 16) | (g[1] << 8) | g[2]).toString(16).slice(1); CK_HEX_MEMO.set(c, h); }
  return h;
}
const ckT = (c, t) => tint(ckHexOf(c), t);
const CK_O = {};
// One flat face. ref: the middle of the solid it belongs to (the face is one-sided, drawn only when turned toward the
// eye), or null for a two-sided panel. o.lit: lit up at night (displays, lamps); o.lod: only in 3D detailed; o.flat:
// keep the color exactly (no shading)
function ckPush(out, pts, col, o, ref) {
  o = o || CK_O;
  let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
    cx += a[0]; cy += a[1]; cz += a[2];
  }
  const L = Math.hypot(nx, ny, nz); if (L < 1e-9) return;
  nx /= L; ny /= L; nz /= L; cx /= n; cy /= n; cz /= n;
  const toward = ref ? (cx - ref[0]) * nx + (cy - ref[1]) * ny + (cz - ref[2]) * nz : (CK.eye[0] - cx) * nx + (CK.eye[1] - cy) * ny + (CK.eye[2] - cz) * nz;
  if (toward < 0) { nx = -nx; ny = -ny; nz = -nz; }
  // light falls in through the glass from above: tops lighter, undersides darker, sides a touch darker
  const k = 0.12 * Math.max(nz, 0) - 0.22 * Math.max(-nz, 0) - 0.05 * Math.abs(ny) - 0.03 * Math.max(nx, 0);
  out.push({p: pts, n: ref ? [nx, ny, nz] : null, c: [cx, cy, cz], col: o.flat || col.startsWith('rgba') ? col : ckT(col, k), lit: !!o.lit, lod: !!o.lod});
}
// A solid with eight corners: 0-3 the bottom (u0v0, u1v0, u1v1, u0v1), 4-7 the top in the same order
const CK_HEX = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
function ckHex(out, P, col, o) {
  const r = [0, 0, 0]; for (const p of P) { r[0] += p[0] / 8; r[1] += p[1] / 8; r[2] += p[2] / 8; }
  const cols = typeof col === 'string' ? null : col;
  for (let f = 0; f < 6; f++) {
    if (o && o.skip && o.skip.includes(f)) continue;
    const q = CK_HEX[f];
    ckPush(out, [P[q[0]], P[q[1]], P[q[2]], P[q[3]]], cols ? (f === 1 ? cols.top : cols.side) || cols.side : col, o, r);
  }
}
function ckBox(out, u0, u1, v0, v1, z0, z1, col, o) {
  if (CK.B) { scKit.box(u0, u1, v0, v1, z0, z1, col, o); return; }   // (building a smooth cabin: 243-244)
  if (u1 < u0) [u0, u1] = [u1, u0]; if (v1 < v0) [v0, v1] = [v1, v0]; if (z1 < z0) [z0, z1] = [z1, z0];
  ckHex(out, [[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0], [u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]], col, o);
}
function ckQuad(out, pts, col, o) { if (CK.B) { scKit.quad(pts, col, o); return; } ckPush(out, pts, col, o, null); }
// A slab leaning in the u-z plane (a seat back, a windshield-raked panel): its front face runs from (uB, zB) up to (uT,
// zT), t thick behind it, across v0..v1
function ckSlab(out, uB, zB, uT, zT, v0, v1, t, col, o) {
  if (CK.B) { scKit.slab(uB, zB, uT, zT, v0, v1, t, col, o); return; }
  const su = uT - uB, sz = zT - zB, L = Math.hypot(su, sz) || 1, nu = sz / L, nz = -su / L;   // (the front face's normal)
  const bu = -nu * t, bz = -nz * t;
  ckHex(out, [[uB + bu, v0, zB + bz], [uB, v0, zB], [uB, v1, zB], [uB + bu, v1, zB + bz],
    [uT + bu, v0, zT + bz], [uT, v0, zT], [uT, v1, zT], [uT + bu, v1, zT + bz]], col, o);
}
// A square-sectioned bar from a to b, r each side of its center line (roll cage tubes, levers, straps)
function ckTube(out, a, b, r, col, o) {
  if (CK.B) { scKit.tube(a, b, r, col, o); return; }
  let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1; d = d.map(x => x / L);
  const up = Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  let p = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]]; const pl = Math.hypot(...p); p = p.map(x => x / pl * r);
  const q = [d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]];
  const at = (c, s1, s2) => [c[0] + s1 * p[0] + s2 * q[0], c[1] + s1 * p[1] + s2 * q[1], c[2] + s1 * p[2] + s2 * q[2]];
  ckHex(out, [at(a, -1, -1), at(b, -1, -1), at(b, 1, -1), at(a, 1, -1), at(a, -1, 1), at(b, -1, 1), at(b, 1, 1), at(a, 1, 1)], col, o);
}
// A flat disc (a speaker, a vent, a knob face, a dial bezel) round c in the plane of e1 and e2
function ckDisc(out, c, e1, e2, r, n, col, o) {
  if (CK.B) { scKit.disc(c, e1, e2, r, n, col, o); return; }
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r; pts.push([c[0] + x * e1[0] + y * e2[0], c[1] + x * e1[1] + y * e2[1], c[2] + x * e1[2] + y * e2[2]]); }
  ckQuad(out, pts, col, o);
}
const CK_U = [1, 0, 0], CK_V = [0, 1, 0], CK_Z = [0, 0, 1];
// A face drawn at the dash face plane (facing the driver, -u): a rectangle across v0..v1, z0..z1, at u
const ckFace = (out, u, v0, v1, z0, z1, col, o) => ckQuad(out, [[u, v0, z0], [u, v1, z0], [u, v1, z1], [u, v0, z1]], col, o);
// ... and one on a side wall (v fixed)
const ckSide = (out, v, u0, u1, z0, z1, col, o) => ckQuad(out, [[u0, v, z0], [u1, v, z0], [u1, v, z1], [u0, v, z1]], col, o);

// Draws a list of faces from the eye, nearest-facing only; cols mapped for night and the time of day
function ckDraw(list, E, H0, full) {
  if (!list) return;
  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    if (f.lod && !full) continue;
    if (f.n && (E.u - f.c[0]) * f.n[0] + (E.v - f.c[1]) * f.n[1] + (E.z - f.c[2]) * f.n[2] <= 0) continue;
    cabPoly(E, H0, f.p, f.col, f.lit);
  }
}
// The cabin's colors darken with the evening and the night like the world outside (the grade is laid over the world
// before the cab is drawn), with a little light left from the instruments; lit things (displays, lamps) stay bright
const CAB_SHADE = {key: '', memo: new Map()};
function cabShade(col) {
  if (col[0] !== '#' && col[3] !== '(') return col;   // ('#rrggbb' or 'rgb(...)': see-through 'rgba(...)' glass stays as it is)
  if (SHOWCASE) return col;
  const mul = todMulNow();
  if (!mul) return col;
  const key = mul[0] + ',' + mul[1] + ',' + mul[2];
  if (key !== CAB_SHADE.key) { CAB_SHADE.key = key; CAB_SHADE.memo.clear(); }
  let v = CAB_SHADE.memo.get(col);
  if (!v) {
    const c = glsCol(col), k = i => Math.min(1, mul[i] / 255 + 0.07);
    v = rgbS(c[0] * k(0), c[1] * k(1), c[2] * k(2));
    CAB_SHADE.memo.set(col, v);
  }
  return v;
}

// ---- Styles
// Era defaults: before 1960, the 1960s, 70s, 80s, 90s, 2000s, and from 2012 on
const CK_ERA = [
  {dash: 'metal', cluster: 'flat', wheel: 'horn', seat: 'bench', pat: 'pleat', radio: 'am', hvac: 'pull', vents: 'none', win: 'crank', wing: true, handle: 'chrome', floor: 'rubber', hb: 'pull', headrest: false, console: 'none', knob: 'ball', ash: true},
  {dash: 'padded', cluster: 'flat', wheel: 'horn', seat: 'bucket', pat: 'pleat', radio: 'am', hvac: 'levers', vents: 'none', win: 'crank', wing: true, handle: 'chrome', floor: 'carpet', hb: 'lever', headrest: false, console: 'short', knob: 'ball', ash: true, accent: '#b9bcbf'},
  {dash: 'seventies', cluster: 'box', wheel: 'four', seat: 'bucket', pat: 'pleat', radio: '8trk', hvac: 'levers', vents: 'rect', win: 'crank', handle: 'chrome', floor: 'carpet', hb: 'lever', headrest: true, console: 'short', knob: 'tball', ash: true, hazard: true, accent: '#5a3a22'},
  {dash: 'eighties', cluster: 'box', wheel: 'four', seat: 'bucket', pat: 'stripe', radio: 'cass', hvac: 'levers', vents: 'rect', win: 'crank', handle: 'black', floor: 'carpet', hb: 'lever', headrest: true, console: 'short', knob: 'sport', ash: true, hazard: true, speakers: true},
  {dash: 'nineties', cluster: 'pod', wheel: 'bag', seat: 'bucket', pat: 'stripe', radio: 'cass', hvac: 'knobs', vents: 'round', win: 'power', handle: 'black', floor: 'carpet', hb: 'lever', headrest: true, console: 'long', knob: 'sport', ash: true, hazard: true, speakers: true, cups: true},
  {dash: 'aughts', cluster: 'pod', wheel: 'bag3', seat: 'bucket', pat: 'plain', radio: 'cd', hvac: 'knobs', vents: 'round', win: 'power', handle: 'silver', floor: 'carpet', hb: 'lever', headrest: true, console: 'long', knob: 'sport', hazard: true, speakers: true, cups: true, accent: '#8e9196'},
  {dash: 'modern', cluster: 'pod', wheel: 'modern', seat: 'sport', pat: 'perf', radio: 'screen', hvac: 'auto', vents: 'slot', win: 'power', handle: 'silver', floor: 'carpet', hb: 'button', headrest: true, console: 'high', knob: 'sport', hazard: true, speakers: true, cups: true, accent: '#7d8288', ambient: true}
];
// Gauge faces by era (for dashGauge): chrome-ringed in the 50s and 60s, black with orange needles through the 80s,
// white-on-black with red needles after, silver rings in the 2000s
const CK_GAUGE = [
  {face: '#16140f', ring: '#c9c9c2', tick: '#e8e4d8', ink: '#efe9da', needle: '#ff8a2a', hub: '#c9c9c2', sub: '#b0a890'},
  {face: '#121212', ring: '#c4c6c8', tick: '#e8e6e0', ink: '#f2efe6', needle: '#ff8a2a', hub: '#c4c6c8', sub: '#a8a49a'},
  {face: '#0e0e0e', ring: '#2a2a2a', tick: '#dcd6c8', ink: '#e8e2d0', needle: '#ff7a1a', hub: '#3a3a3a', sub: '#a09a8c'},
  {face: '#0b0b0c', ring: '#232326', tick: '#e8e8e8', ink: '#f0f0f0', needle: '#ff5a1a', hub: '#3a3a3e', sub: '#9a9a9e'},
  {face: '#0a0a0b', ring: '#1d1d20', tick: '#f0f0f0', ink: '#f6f6f6', needle: '#e8331f', hub: '#2a2a2e', sub: '#a0a0a4'},
  {face: '#101114', ring: '#8a8e94', tick: '#e8eef4', ink: '#eef2f6', needle: '#ff4020', hub: '#5a5e64', sub: '#a4aab0'},
  {face: '#06080b', ring: '#2c3a48', tick: '#cfe4ff', ink: '#dcecff', needle: '#ff3b30', hub: '#2c3a48', sub: '#8fa8c0'}
];
// Each car's own touches over its era's defaults. Keys: seat (bench / bucket / sport / race), seatCol, ins (the seat's
// insert color), pat (pleat / stripe / plaid / perf / plain), rear (none / plus2 / bench / cargo / wall / jump / crew /
// rows3 / side / sleeper / battery / shelf), doors, hardtop (no B pillar), roof (liner / sunroof / ttop / targa / glass),
// liner, dash (metal / padded / twin / seventies / eighties / nineties / aughts / modern / truck / semi), accent (the
// dash's trim strip), cluster (flat / box / pod / five / strip / single / tft / semi), gauge (dial colors), wheel (horn /
// wood / four / three / bag / bag3 / modern / race / big / squircle), wheelCol, radio (am / 8trk / cass / cd / nav /
// screen / big / none), hvac (pull / levers / knobs / auto), vents (none / rect / round / slot), win (crank / power),
// wing (a vent window), floor (carpet / rubber / metal), console (none / short / long / high), knob (ball / tball /
// sport / tall / race / golf / alu), autoShift (console / column / dash), hb (lever / pedal / pull / button / hydro),
// and extras: cage, harness, grab (a grab bar on the passenger's dash), tcase (a transfer case lever), cb, police,
// partition, spot, vase, dice, rag, hoodTach, atach (an aftermarket tach on the dash: cars that came without one),
// stackG (gauges in the center stack), pod3 (three gauges on the dash top), toggles, buttonWall, satPods, rally, dvd,
// overhead, clock, splitWin, foldup, horn (an air horn's cord), photo
const CABIN = {
  pickup: {dashCol: '#2c2823', trim: '#2a2622', seat: 'bench', seatCol: '#4a443c', pat: 'stripe', rear: 'wall', floor: 'rubber', win: 'crank', slider: true},
  celica: {seatCol: '#4a4b50', ins: '#5d5e64', pat: 'stripe', rear: 'plus2', win: 'crank', liner: '#8e8d8a'},
  ae86: {seat: 'sport', seatCol: '#2e2e33', ins: '#4a4a52', pat: 'stripe', rear: 'plus2', win: 'crank', wheel: 'three', cluster: 'box'},
  civic88: {seatCol: '#3a3b40', ins: '#55565c', rear: 'cargo', roof: 'sunroof', win: 'power', wheel: 'four'},
  miata90: {seatCol: '#1f1f22', pat: 'pleat', rear: 'none', dash: 'nineties', vents: 'round', wheel: 'three', win: 'crank', radio: 'cass', console: 'short', knob: 'sport', hb: 'lever', wheelCol: '#151517'},
  s13: {seatCol: '#3a3b40', ins: '#4e4f55', rear: 'plus2', wheel: 'four'},
  fox87: {seatCol: '#3c3d42', ins: '#52535a', pat: 'stripe', rear: 'plus2', hb: 'lever', roof: 'ttop'},
  camaro86: {seatCol: '#4a1c20', ins: '#62262c', rear: 'plus2', roof: 'ttop', cluster: 'five', hb: 'pedal', liner: '#3a2426'},
  gti84: {seatCol: '#2a2a2c', ins: '#8a2a2a', pat: 'plaid', rear: 'bench', knob: 'golf', wheel: 'four', win: 'crank'},
  cabrio90: {seatCol: '#3a3a3c', ins: '#55555a', rear: 'bench', win: 'crank', knob: 'golf'},
  cabrio01: {seatCol: '#2e2e30', ins: '#3c3c40', rear: 'bench', win: 'power'},
  greta: {seat: 'sport', seatCol: '#232325', ins: '#3d9a3f', pat: 'stripe', rear: 'battery', win: 'power'},
  rabbit83: {seatCol: '#3c3a36', ins: '#5a554e', rear: 'cargo', win: 'crank'},
  rabbitpu: {seat: 'bucket', seatCol: '#3c3a36', rear: 'wall', floor: 'rubber', win: 'crank'},
  caprice85: {seat: 'bench', seatCol: '#5a3530', ins: '#6e413a', pat: 'pleat', rear: 'bench', doors: 4, cluster: 'strip', atach: true, hb: 'pedal', autoShift: 'column', win: 'power', accent: '#6b4a32', liner: '#6a4a44', console: 'none'},
  grandam79: {seatCol: '#2a2a2e', pat: 'pleat', rear: 'bench', hb: 'pedal', accent: '#9a9ea2'},
  grandam87: {seatCol: '#2e2e33', ins: '#45454c', rear: 'bench', hb: 'lever', win: 'power'},
  grandam93: {seatCol: '#2e2e33', ins: '#45454c', rear: 'bench', wheel: 'four', win: 'power'},
  grandam01: {seatCol: '#34343a', ins: '#45454c', rear: 'bench', doors: 4, radio: 'cd'},
  beetle67: {dash: 'metal', cluster: 'single', atach: true, wheel: 'horn', seat: 'bucket', seatCol: '#2c2c2e', pat: 'pleat', rear: 'bench', liner: '#e3dfd2', floor: 'rubber', hb: 'lever', console: 'none', grab: true, radio: 'am', hvac: 'pull', wing: true, knob: 'ball', heaterKnob: true},
  beetle99: {seatCol: '#2e2e33', ins: '#3c3c42', rear: 'bench', vase: '#e0457b', radio: 'cd', wheel: 'bag'},
  crv97: {seatCol: '#4e4e50', ins: '#66666a', rear: 'cargo', doors: 4, autoShift: 'column', win: 'power', console: 'none', tray: true},
  lesabre98: {seat: 'bench', seatCol: '#6a5a4a', ins: '#7a6a58', pat: 'pleat', rear: 'bench', doors: 4, autoShift: 'column', hb: 'pedal', accent: '#6b4226', console: 'none', liner: '#9a8e7e', win: 'power'},
  odyssey10: {seatCol: '#4a4a4c', ins: '#5a5a5e', rear: 'rows3', doors: 4, autoShift: 'dash', dvd: true, radio: 'nav', overhead: true, liner: '#9a9a96', console: 'long'},
  crv03: {seatCol: '#58575a', ins: '#6a696c', rear: 'cargo', doors: 4, autoShift: 'dash', console: 'none', tray: true},
  crv07: {seatCol: '#4a4a4c', rear: 'cargo', doors: 4, autoShift: 'dash', radio: 'cd'},
  explorer91: {seat: 'bucket', seatCol: '#6a5a46', ins: '#7a6a54', rear: 'cargo', doors: 4, overhead: true, hb: 'pedal', accent: '#6b4a32', win: 'power', liner: '#8a7e6c'},
  explorer98: {seatCol: '#3c3d42', ins: '#4a4b50', rear: 'cargo', doors: 4, overhead: true, hb: 'pedal'},
  aviator04: {seatCol: '#6e4a2e', ins: '#7a5636', pat: 'perf', rear: 'rows3', doors: 4, accent: '#5a3418', radio: 'nav', clock: true, overhead: true, hb: 'pedal', liner: '#a89880'},
  brat85: {seatCol: '#4a3a2c', ins: '#5a4836', rear: 'wall', tcase: true, win: 'crank'},
  justy90: {seatCol: '#3a3a3e', ins: '#4c4c52', rear: 'cargo', win: 'crank'},
  metro90: {seatCol: '#3a3a3e', ins: '#4a4a50', rear: 'cargo', win: 'crank', cluster: 'single', atach: true, radio: 'cass'},
  forester11: {seatCol: '#2c2c30', rear: 'cargo', doors: 4, radio: 'cd', dash: 'aughts', wheel: 'bag3'},
  pickup4x4: {seat: 'bucket', seatCol: '#383a3e', ins: '#5a3a2e', pat: 'stripe', rear: 'wall', floor: 'rubber', win: 'crank', tcase: true, cb: true, incline: true, slider: true, hb: 'pull', knob: 'ball'},
  semi379: {dash: 'semi', cluster: 'semi', seat: 'bucket', seatCol: '#3a2a22', ins: '#4a362a', pat: 'pleat', rear: 'sleeper', wheel: 'big', cb: true, horn: true, accent: '#8a6a3a', liner: '#7a6a58', hb: 'yellow', knob: 'tall', console: 'none', win: 'power', overhead: true},
  billtruck: {seat: 'bench', seatCol: '#3a3632', pat: 'pleat', rear: 'wall', floor: 'rubber', win: 'crank', rag: true, photo: true, knob: 'tall', hb: 'pull'},
  f15077: {seat: 'bench', seatCol: '#4a3c30', ins: '#5a4a3a', pat: 'plaid', rear: 'wall', floor: 'rubber', cluster: 'strip', atach: true, wing: true, hb: 'pedal', knob: 'tall', accent: '#5a3a22', dash: 'truck'},
  insight00: {seatCol: '#3a3d44', ins: '#4a5060', rear: 'none', radio: 'cd', vents: 'round', wheel: 'bag'},
  caprice66: {seat: 'bench', seatCol: '#22304a', ins: '#2c3c5a', pat: 'pleat', rear: 'bench', hardtop: true, cluster: 'strip', atach: true, wing: true, hb: 'pedal', knob: 'tball', console: 'none'},
  galaxie63: {seat: 'bucket', seatCol: '#8a2a2a', ins: '#9a3434', pat: 'pleat', rear: 'bench', hardtop: true, cluster: 'strip', atach: true, wing: true, hb: 'pedal', liner: '#e2dccf', accent: '#c4c6c8'},
  caprice94: {seat: 'bench', seatCol: '#3a3a3e', pat: 'plain', rear: 'bench', doors: 4, police: true, partition: true, spot: true, floor: 'rubber', hb: 'pedal', autoShift: 'column', console: 'none'},
  roadster26: {seatCol: '#e4e1dc', ins: '#f0eeea', rear: 'plus2', roof: 'glass', radio: 'big', cluster: 'tft', wheel: 'squircle', accent: '#2a2c30', vents: 'slot', hvac: 'none'},
  ev1: {seatCol: '#3a3d44', ins: '#4a4e58', rear: 'none', radio: 'cd', autoShift: 'buttons', console: 'high'},
  alltrac91: {seatCol: '#3a3b40', ins: '#52535a', pat: 'stripe', rear: 'plus2', win: 'power'},
  wrx99: {seat: 'sport', seatCol: '#2a2c34', ins: '#3c4458', rear: 'bench', doors: 4, wheel: 'bag'},
  wrc99: {seat: 'race', seatCol: '#1c1c1e', rear: 'cage', cage: true, harness: '#2c4fa8', bare: true, floor: 'metal', wheel: 'race', knob: 'race', hb: 'hydro', rally: true, toggles: true, radio: 'none', hvac: 'none', vents: 'none', console: 'none', extinguisher: true},
  wrx16: {seat: 'sport', seatCol: '#1c1c1e', ins: '#2a2a2e', stitch: '#c4161c', rear: 'bench', doors: 4, wheel: 'flat', radio: 'screen'},
  svx92: {seatCol: '#5a5a5e', pat: 'perf', rear: 'plus2', splitWin: true, win: 'power'},
  dmc81: {seatCol: '#6a6a6c', ins: '#7a7a7c', pat: 'pleat', rear: 'shelf', win: 'power', console: 'tall', strap: true},
  beetle13: {seat: 'sport', seatCol: '#1c1c1e', ins: '#2a2a2e', rear: 'plus2', bodyDash: true, pod3: true, wheel: 'flat', radio: 'screen'},
  grandam73: {seatCol: '#2a2622', pat: 'pleat', rear: 'bench', hb: 'pedal', accent: '#5a3a22'},
  fc88: {seatCol: '#3a3a3e', ins: '#4a4a50', rear: 'plus2', wheel: 'three', win: 'power'},
  mr291: {seatCol: '#2c2c30', ins: '#3c3c42', rear: 'shelf', roof: 'ttop', win: 'power'},
  supra3: {seatCol: '#3a3a3e', ins: '#4a4a50', rear: 'plus2', roof: 'targa', win: 'power'},
  gn87: {seatCol: '#3a3a3e', ins: '#4a4a52', pat: 'stripe', rear: 'bench', cluster: 'five', hb: 'pedal', win: 'power'},
  z3290: {seatCol: '#2e2e33', ins: '#3c3c42', rear: 'shelf', roof: 'ttop', satPods: true, win: 'power'},
  r32: {seatCol: '#34343a', ins: '#4a4a52', pat: 'stripe', rear: 'plus2', stackG: true, win: 'power'},
  vette3: {seat: 'bucket', seatCol: '#1e1e20', pat: 'pleat', rear: 'shelf', roof: 'ttop', stackG: true, wheel: 'three', hb: 'lever', console: 'long'},
  vette4: {seatCol: '#2a2a2e', pat: 'perf', rear: 'shelf', roof: 'targa', wheel: 'bag'},
  vette5: {seatCol: '#232326', pat: 'perf', rear: 'shelf', roof: 'targa'},
  ram07: {seat: 'bucket', seatCol: '#4a4c52', rear: 'crew', doors: 4, overhead: true, console: 'high', hb: 'pedal', dash: 'truck'},
  ram: {seat: 'bucket', seatCol: '#4a4c52', rear: 'crew', doors: 4, overhead: true, console: 'high', hb: 'pedal', dash: 'truck'},
  fd93: {seatCol: '#2a2a2e', ins: '#38383e', rear: 'shelf', wheel: 'bag', win: 'power'},
  supra4: {seatCol: '#2a2a2e', ins: '#38383e', rear: 'plus2', roof: 'targa', win: 'power'},
  nsx91: {seatCol: '#1e1e20', pat: 'perf', rear: 'shelf', win: 'power'},
  r34: {seatCol: '#2a2a2e', ins: '#3a3a42', rear: 'plus2', win: 'power'},
  viper96: {seatCol: '#1c1c1e', pat: 'perf', rear: 'shelf', stackG: true, cluster: 'five'},
  c964: {seatCol: '#2c2c2c', pat: 'perf', rear: 'plus2', cluster: 'five', wheel: 'bag', win: 'power'},
  vette1: {dash: 'twin', cluster: 'five', seat: 'bucket', seatCol: '#8a2424', pat: 'pleat', rear: 'shelf', wheel: 'horn', wheelCol: '#1e1e1e', grab: true, hb: 'pull', console: 'short', radio: 'am', accent: '#c9cbcd'},
  vette2: {dash: 'twin', cluster: 'five', seat: 'bucket', seatCol: '#22324e', pat: 'pleat', rear: 'shelf', wheel: 'wood', grab: true, wing: true, hb: 'pull', console: 'short', radio: 'am', accent: '#c9cbcd'},
  vette6: {seatCol: '#1e1e20', pat: 'perf', rear: 'shelf', roof: 'targa', radio: 'nav'},
  vette7: {seatCol: '#1c1c1e', stitch: '#b8b8b8', rear: 'shelf', roof: 'targa', wheel: 'flat', accent: '#2a2a2c', grabC: true},
  vette8: {seatCol: '#1c1c1e', stitch: '#c4161c', rear: 'shelf', roof: 'targa', wheel: 'squircle', cluster: 'tft', buttonWall: true, accent: '#3a3a3e'},
  runner06: {seatCol: '#4a4a4c', rear: 'cargo', doors: 4, overhead: true, hb: 'pedal'},
  runner14: {seatCol: '#2c2d30', rear: 'cargo', doors: 4, radio: 'screen', hb: 'pedal'},
  runner25: {seatCol: '#2a2b2e', rear: 'cargo', doors: 4, radio: 'big', cluster: 'tft'},
  runner86: {seatCol: '#4a4038', ins: '#5a4e44', rear: 'cargo', win: 'crank', tcase: true},
  runner92: {seatCol: '#4a4b52', ins: '#5a5b62', rear: 'cargo', doors: 4, tcase: true},
  runner99: {seatCol: '#5a5854', ins: '#6a6864', rear: 'cargo', doors: 4},
  corolla00: {seatCol: '#7a7466', ins: '#8a8476', rear: 'bench', doors: 4, liner: '#b4ad9e'},
  corolla05: {seat: 'sport', seatCol: '#2c2d31', ins: '#3c3d42', rear: 'bench', doors: 4},
  corolla10: {seatCol: '#34353a', rear: 'bench', doors: 4},
  corolla16: {seatCol: '#2a2a2e', rear: 'bench', doors: 4, radio: 'screen', dash: 'modern'},
  corolla20: {seatCol: '#2c2c30', stitch: '#5a8ac4', rear: 'cargo', doors: 4, radio: 'screen'},
  corolla68: {dash: 'metal', cluster: 'single', atach: true, seat: 'bench', seatCol: '#4a4440', pat: 'pleat', rear: 'bench', wing: true},
  corolla72: {seatCol: '#2a2a2c', pat: 'pleat', rear: 'bench', wing: true, wheel: 'three'},
  corolla77: {seatCol: '#2c2a28', pat: 'pleat', rear: 'cargo', wheel: 'four', accent: '#5a3a22'},
  corolla81: {seatCol: '#3a3430', ins: '#4a4440', rear: 'cargo'},
  corolla85: {seatCol: '#3a3c44', ins: '#4a4c56', rear: 'bench', doors: 4},
  corolla90: {seatCol: '#2e2e33', ins: '#3c3c42', rear: 'plus2', wheel: 'four'},
  corolla95: {seatCol: '#5a5c61', ins: '#6a6c71', rear: 'bench', doors: 4},
  grcorolla23: {seat: 'sport', seatCol: '#1c1c1e', ins: '#2a2a2c', stitch: '#c4161c', rear: 'cargo', doors: 4, cluster: 'tft', radio: 'screen', accent: '#2a2a2c'},
  g8: {seatCol: '#2a2a2f', rear: 'bench', doors: 4, accent: '#8a8e94'},
  g8gxp: {seat: 'sport', seatCol: '#2a2a2f', stitch: '#c4161c', rear: 'bench', doors: 4, accent: '#8a8e94'},
  g6: {seatCol: '#2b2b30', rear: 'bench', doors: 4},
  gto04: {seat: 'sport', seatCol: '#1e1e20', ins: '#2a2a2c', stitch: '#c4161c', rear: 'plus2', gauge: {face: '#0c0c0e', ring: '#7a7e84', tick: '#f2f2f2', ink: '#f2f2f2', needle: '#e8331f', hub: '#5a5e64', sub: '#e8331f'}},
  gto64: {seatCol: '#2a2826', pat: 'pleat', rear: 'bench', hardtop: true, wheel: 'horn', knob: 'tball', hb: 'pedal', accent: '#b9bcbf'},
  gto67: {seatCol: '#2a2826', pat: 'pleat', rear: 'bench', hardtop: true, wheel: 'wood', knob: 'tball', hb: 'pedal', accent: '#6b4226'},
  gto69: {dash: 'seventies', seatCol: '#2a2725', pat: 'pleat', rear: 'bench', hardtop: true, hoodTach: true, knob: 'tball', hb: 'pedal', accent: '#6b4226', wing: false},
  gto73: {seatCol: '#2a2622', pat: 'pleat', rear: 'bench', knob: 'tball', hb: 'pedal'},
  gto74: {seatCol: '#2a2622', pat: 'pleat', rear: 'bench', hb: 'pedal'},
  lc25: {dash: 'metal', cluster: 'single', atach: true, seat: 'bench', seatCol: '#3a3a36', pat: 'pleat', rear: 'side', floor: 'metal', bare: true, tcase: true, wing: true, radio: 'none', hvac: 'pull', grab: true},
  lc40: {dash: 'metal', seat: 'bucket', seatCol: '#3a3632', pat: 'pleat', rear: 'side', floor: 'rubber', bare: true, tcase: true, grab: true, hb: 'pull'},
  lc55: {dash: 'metal', seat: 'bench', seatCol: '#4a4540', pat: 'pleat', rear: 'cargo', doors: 4, floor: 'rubber', tcase: true, wing: true, hb: 'pull'},
  lc60: {seatCol: '#7a6450', ins: '#8a7460', rear: 'cargo', doors: 4, tcase: true, win: 'power', liner: '#a8988a'},
  lc70: {dash: 'truck', seatCol: '#3c3b38', rear: 'wall', floor: 'rubber', tcase: true, win: 'power', snorkel: true},
  lc80: {seatCol: '#8a7f6e', ins: '#9a8f7e', rear: 'cargo', doors: 4, foldup: true, accent: '#6b4a32', overhead: true, liner: '#b4ab9c'},
  lc100: {seatCol: '#b0a48e', ins: '#bcb09a', pat: 'perf', rear: 'rows3', doors: 4, accent: '#5a3418', radio: 'nav', overhead: true, liner: '#c4baa8'},
  lc200: {seatCol: '#7d6a55', pat: 'perf', rear: 'rows3', doors: 4, accent: '#4a2a14', radio: 'screen', overhead: true, liner: '#a89c8a', dash: 'modern'},
  lc250: {seatCol: '#3c3b38', rear: 'cargo', doors: 4, radio: 'big', cluster: 'tft', overhead: true},
  lc300: {seatCol: '#5a4434', pat: 'perf', rear: 'rows3', doors: 4, accent: '#3a2418', radio: 'big', cluster: 'tft', overhead: true},
  escape04: {seatCol: '#4a4a4c', ins: '#5a5a5e', rear: 'cargo', doors: 4, autoShift: 'column', console: 'short', hb: 'lever'},
  mustang03: {seatCol: '#1e1e20', ins: '#2c2c2e', pat: 'stripe', rear: 'plus2', knob: 'alu', gauge: {face: '#e8e4d8', ring: '#b8bcc0', tick: '#1a1a1a', ink: '#1a1a1a', needle: '#e8331f', hub: '#2a2a2a', sub: '#3a3a3a'}, accent: '#9aa0a6'},
  mustang07: {seatCol: '#1e1e20', rear: 'plus2', accent: '#a8adb2', gauge: {face: '#0e0e10', ring: '#c4c8cc', tick: '#f0f0f0', ink: '#f0f0f0', needle: '#ff5a1a', hub: '#c4c8cc', sub: '#9a9ea2'}},
  mustang18: {seat: 'sport', seatCol: '#1c1c1e', stitch: '#8a8e94', rear: 'plus2', toggles: true, radio: 'screen', accent: '#9aa0a6'},
  mustang24: {seat: 'sport', seatCol: '#1c1c1e', stitch: '#4a7ac4', rear: 'plus2', radio: 'big', cluster: 'tft', accent: '#3a3e44', wheel: 'flat'},
  mustang67: {dash: 'twin', seatCol: '#1e1d1c', pat: 'pleat', rear: 'plus2', hardtop: true, wheel: 'wood', knob: 'tball', hb: 'pedal', accent: '#b9bcbf', wing: true},
  mustang78: {seatCol: '#1e1d1c', ins: '#2a2826', pat: 'pleat', rear: 'plus2', roof: 'ttop', dice: '#f4f4f0', accent: '#5a3a22', hb: 'lever'},
  tacoma09: {seatCol: '#3a3b3e', rear: 'jump', radio: 'cd'},
  tacoma18: {seatCol: '#2a2a2e', rear: 'crew', doors: 4, radio: 'screen'},
  tacoma24: {seatCol: '#262629', rear: 'crew', doors: 4, radio: 'big', cluster: 'tft'},
  tacoma98: {seatCol: '#3b3c3f', rear: 'jump', tcase: true},
  hilux69: {dash: 'metal', seat: 'bench', seatCol: '#3a3733', pat: 'pleat', rear: 'wall', floor: 'rubber', wing: true, hb: 'pull', radio: 'am', cluster: 'single', atach: true},
  hilux75: {seat: 'bench', seatCol: '#4a3c30', ins: '#5c4a3a', pat: 'plaid', rear: 'wall', floor: 'rubber', wing: true, hb: 'pull'},
  hilux81: {seatCol: '#4a3c30', ins: '#5c4a3a', pat: 'stripe', rear: 'wall', tcase: true, hb: 'pull'},
  hilux86: {seatCol: '#383a3e', ins: '#4a4c52', rear: 'jump', tcase: true},
  t100: {seat: 'bench', seatCol: '#45464a', ins: '#55565a', rear: 'jump', tcase: true},
  tundra03: {seatCol: '#55565a', rear: 'jump', hb: 'pedal', overhead: true},
  tundra10: {seatCol: '#3b3c3f', rear: 'crew', doors: 4, hb: 'pedal', overhead: true, dash: 'truck', console: 'high'},
  tundra22: {seatCol: '#36383b', rear: 'crew', doors: 4, radio: 'big', cluster: 'tft', overhead: true, console: 'high'}
};
mergeCarDefs(CABIN, d => d.cabin);   // the cars added with defineCar that carry their own line (see 020-roster-cars.js)
// The cars made in America, for the foot-pedal parking brake and a few other habits
const CK_US = ['Chevrolet', 'Pontiac', 'Ford', 'Buick', 'Lincoln', 'Dodge', 'Ram', 'Geo', 'Peterbilt', 'Tesla', 'DeLorean'];
function cabinStyle(body) {
  const car = CARS[body], ix = car.ix || (car.cab3d && car.cab3d.ix) || {}, y = car.year || 1990;
  const era = y < 1960 ? 0 : y < 1970 ? 1 : y < 1980 ? 2 : y < 1990 ? 3 : y < 2000 ? 4 : y < 2012 ? 5 : 6;
  const r = typeof ROSTER !== 'undefined' && ROSTER.find(x => x.body === body), make = r ? r.name.split(' ')[0] : '';
  const truck = r ? isTruck(r) : false, suv = typeof SUVS !== 'undefined' && SUVS.includes(body);
  const S = Object.assign({era, year: y, make, truck, suv, us: CK_US.includes(make)}, CK_ERA[era]);
  if (S.us && era >= 1 && era <= 4) S.hb = 'pedal';
  if (truck) Object.assign(S, {rear: 'wall', floor: era < 4 ? 'rubber' : 'carpet', seat: era < 4 ? 'bench' : 'bucket', dash: era >= 3 && era <= 5 ? 'truck' : S.dash});
  if (suv) S.rear = 'cargo';
  if (ix.wheel === 3 && era >= 2 && era <= 4) S.wheel = 'three';
  Object.assign(S, CABIN[body] || {});
  S.dashCol = S.dashCol || ix.dash || '#1c1c1e'; S.trim = S.trim || ix.trim || '#2a2a2c';
  S.seatCol = S.seatCol || ckT(S.trim, 0.06);
  S.ins = S.ins || ckT(S.seatCol, 0.08);
  S.carpet = S.floor === 'rubber' ? '#1e1e1f' : S.floor === 'metal' ? '#3a3c3e' : ckT(S.dashCol, 0.04);
  const lum = c => { const g = glsCol(c); return (g[0] + g[1] + g[2]) / 765; };
  S.liner = S.liner || (era >= 6 && lum(S.trim) < 0.2 ? '#3a3a3c' : lum(S.trim) > 0.25 ? ckT(S.trim, 0.3) : era >= 3 ? '#8f8e8a' : '#cfc9bb');
  S.gauge = Object.assign({}, CK_GAUGE[era], S.gauge || {});
  if (!S.doors) S.doors = suv && body !== 'lc40' && body !== 'lc25' && body !== 'runner86' ? 4 : 2;
  S.wheelCol = S.wheelCol || (S.wheel === 'wood' ? '#6b3f1f' : S.wheel === 'race' ? '#2c2c2e' : '#151517');
  return S;
}

// ---- Geometry: where the cabin is in the car, from its model
function cabinGeo(body) {
  const G = body === 'pickup' ? {ws: 1.66, belt: 1.32, top: 1.87, hw: 0.92, roofFront: 1.3, eye: CAB3D.pickup.eye, open: false, front: []} : cabGeom(body);
  if (!G) return null;
  const car = CARS[body], src = car.cab3d || car.shape || {parts: []}, parts = (car.shape || src).parts || [], E = G.eye;
  const {ws, belt, top, hw} = G;
  const gh = parts.filter(p => (p[0] === 'g' || p[0] === 'r' || p[0] === 'rk') && p[1] < E.u);
  let rt = Infinity, rb = Infinity, tail = Infinity;
  for (const p of gh) { if (p[6] >= top - 0.06) rt = Math.min(rt, p[1]); if (p[0] === 'g' && p[5] <= belt + 0.1) rb = Math.min(rb, p[1]); }
  for (const p of parts) tail = Math.min(tail, p[1]);
  if (!isFinite(rt)) rt = E.u - 0.75; if (!isFinite(rb)) rb = rt; if (!isFinite(tail)) tail = rb - 1;
  rb = Math.min(rb, rt);
  const fz = Math.max(0.18, E.z - 1.0), sz = E.z - 0.7;
  // The exterior behind the rear glass: the trunk, the bed, a wing, the jump seats in a BRAT's bed
  const back = parts.filter(p => p[2] < rb + 0.06 && !['g', 'r', 'rk', 'rg', 'i'].includes(p[0]) && p[5] < belt + 0.6 && p[6] > fz)
    .map(p => p.slice()).sort((a, b) => (a[1] + a[2]) - (b[1] + b[2]));
  // The hood's height just ahead of the glass (for a hood tach)
  let hood = belt; for (const p of G.front) if (p[1] < ws + 0.6) hood = Math.max(hood, p[6]);
  return Object.assign({}, G, {rt, rb, tail, fz, sz, back, hood});
}

// ---- Building
function cabinKit(body) {
  const car = CARS[body], paint = CFG.paint || car.paint || (car.cab3d && car.cab3d.paint) || '#888888', noClutch = !!(CFG.auto || CFG.dct || CFG.cvt || CFG.electric || CFG.autoClutch), key = body + paint + SETTINGS.quality + noClutch;
  let K = CK.cache[key];
  if (K !== undefined) return K;
  let Gc = null; try { Gc = cabinGeo(body); } catch (e) { Gc = null; }   // (no glass: the bikes, the horse)
  if (!Gc) return (CK.cache[key] = null);
  const S = cabinStyle(body), E = Gc.eye;
  CK.eye = [E.u, E.v, E.z];
  K = {G: Gc, S, far: [], shell: [], rear: [], dash: [], mid: [], w: [], noClutch};
  try { ckBuild(K, paint); } catch (e) { console.warn('cabin kit', body, e); }
  return (CK.cache[key] = K);
}
function ckBuild(K, paint) {
  const G = K.G, S = K.S, E = G.eye, {ws, belt, top, hw, rt, rb, tail, fz, sz} = G;
  const dv = E.v, pv = -E.v, rf = G.open ? ws - 0.25 : G.roofFront;
  const trim = S.bare ? ckT(paint, -0.1) : S.trim, dark = ckT(S.trim, -0.35), seat = S.seatCol, ins = S.ins;
  const card = S.bare ? ckT(paint, -0.15) : ckT(trim, -0.04);
  const chrome = '#c9cbcd', blk = '#121214', lod = {lod: true}, lit = {lit: true, flat: true};
  const truck = S.rear === 'wall' || S.rear === 'jump' || S.rear === 'crew' || S.rear === 'sleeper';
  const cargo = S.rear === 'cargo' || S.rear === 'rows3' || S.rear === 'side' || (!truck && rb - tail < 0.45 && S.rear !== 'none' && S.rear !== 'shelf');
  // where the front door ends (the B pillar), and where the cabin's floor ends at the back
  const back = truck ? rt : cargo ? tail + 0.08 : rb;
  let ub = S.doors === 4 ? E.u - 0.42 : E.u - 0.66;
  ub = Math.max(ub, back + 0.12);
  K.ub = ub; K.back = back; K.truck = truck; K.cargo = cargo;

  // ===== far: the bed, trunk or engine cover seen through the rear glass
  for (const [k, u0, u1, v0, v1, z0, z1] of G.back) {
    const c = cabPartCols(k, paint);
    ckBox(K.far, u0, u1, v0, v1, z0, z1, {top: c.top, side: c.side});
  }

  // ===== shell: floor, doors, pillars, rear walls, headliner
  const sh = K.shell, wall = hw - 0.02;
  ckQuad(sh, [[back, -wall, fz], [ws - 0.45, -wall, fz], [ws - 0.45, wall, fz], [back, wall, fz]], S.carpet);
  if (S.floor === 'rubber') for (const s of [-1, 1]) ckQuad(sh, [[E.u - 0.15, s * 0.2, fz + 0.005], [ws - 0.55, s * 0.2, fz + 0.005], [ws - 0.55, s * (wall - 0.05), fz + 0.005], [E.u - 0.15, s * (wall - 0.05), fz + 0.005]], '#151516', lod);
  else for (const s of [-1, 1]) ckQuad(sh, [[E.u - 0.05, s * 0.2, fz + 0.005], [ws - 0.6, s * 0.2, fz + 0.005], [ws - 0.6, s * (wall - 0.08), fz + 0.005], [E.u - 0.05, s * (wall - 0.08), fz + 0.005]], ckT(S.carpet, -0.12), lod);   // floor mats
  const tunH = CARS[CFG.body] && CARS[CFG.body].drive === 'front' ? 0.06 : 0.13;
  ckBox(sh, Math.max(back, E.u - 1.2), ws - 0.46, -0.14, 0.14, fz, fz + tunH, ckT(S.carpet, 0.03));
  // the toe board up to the firewall under the dash, and the pedals (two with no clutch pedal)
  ckQuad(sh, [[ws - 0.62, -wall, fz], [ws - 0.62, wall, fz], [ws - 0.36, wall, belt - 0.5], [ws - 0.36, -wall, belt - 0.5]], ckT(S.carpet, -0.15));
  for (const [dvp, w] of K.noClutch ? [[0.12, 0.05], [-0.04, 0.07]] : [[0.13, 0.025], [0.0, 0.035], [-0.15, 0.035]]) {
    const u = ws - 0.68, v = dv + dvp, z = fz + 0.2;
    ckQuad(sh, [[u, v - w, z - 0.04], [u, v + w, z - 0.04], [u + 0.03, v + w, z + 0.06], [u + 0.03, v - w, z + 0.06]], '#2a2a2c', lod);
    ckTube(sh, [u + 0.02, v, z + 0.04], [ws - 0.5, v, belt - 0.45], 0.008, '#1a1a1c', lod);
  }
  // the doors: a card from the B pillar to the dash, the sill along the window line
  for (const s of [-1, 1]) {
    const v = s * wall, vi = s * (wall - 0.012), u0 = ub + 0.02, u1 = ws - 0.43;
    ckSide(sh, v, u0, u1, fz + 0.02, belt - 0.03, card);
    if (S.doorPleat || S.pat === 'pleat') for (let k = 0; k < 6; k++) { const uu = u0 + 0.12 + k * 0.07; if (uu > u1 - 0.1) break; ckSide(sh, vi, uu, uu + 0.008, belt - 0.32, belt - 0.12, ckT(card, -0.12), lod); }
    ckSide(sh, vi, u0, u1, belt - 0.32, belt - 0.1, S.bare ? card : ckT(seat, 0.02));   // the upper insert, in the seats' cloth or vinyl
    ckBox(sh, u0, ws - 0.02, s < 0 ? -hw - 0.02 : hw - 0.04, s < 0 ? -hw + 0.04 : hw + 0.02, belt - 0.03, belt + 0.005, ckT(trim, 0.1));   // sill cap
    if (S.bare) { ckTube(sh, [u0 + 0.2, vi, belt - 0.25], [u0 + 0.5, vi, belt - 0.25], 0.012, '#2c4fa8'); continue; }   // (a rally car's door: a bare panel and a pull strap)
    // the armrest and its pull
    ckBox(sh, E.u - 0.22, E.u + 0.32, s < 0 ? -wall : wall - 0.08, s < 0 ? -wall + 0.08 : wall, belt - 0.27, belt - 0.2, ckT(trim, 0.1));
    ckBox(sh, E.u + 0.05, E.u + 0.2, s < 0 ? -wall + 0.005 : wall - 0.05, s < 0 ? -wall + 0.05 : wall - 0.005, belt - 0.2, belt - 0.14, ckT(trim, -0.1), lod);
    // the handle that opens the door, near the front of the card
    const hc = S.handle === 'chrome' ? chrome : S.handle === 'silver' ? '#9aa0a6' : '#1c1c1e';
    ckBox(sh, u1 - 0.2, u1 - 0.1, s < 0 ? -wall : wall - 0.02, s < 0 ? -wall + 0.02 : wall, belt - 0.16, belt - 0.12, hc);
    if (S.strap) ckTube(sh, [u0 + 0.15, vi, belt + 0.25], [u0 + 0.15, vi, belt - 0.05], 0.012, '#3a3a3c');   // (gull-wing: a strap to pull it down)
    // window crank, or the switches on the armrest
    if (S.win === 'crank') { const c = [E.u + 0.1, vi - s * 0.02, belt - 0.4]; ckTube(sh, c, [E.u + 0.18, vi - s * 0.03, belt - 0.34], 0.008, S.handle === 'chrome' ? chrome : '#2a2a2c'); ckBox(sh, E.u + 0.16, E.u + 0.2, vi - s * 0.07, vi - s * 0.03, belt - 0.36, belt - 0.32, '#1c1c1e', lod); }
    else for (let k = 0; k < (s < 0 ? 4 : 1); k++) ckBox(sh, E.u + 0.12 + k * 0.035, E.u + 0.14 + k * 0.035, s < 0 ? -wall + 0.03 : wall - 0.05, s < 0 ? -wall + 0.05 : wall - 0.03, belt - 0.2, belt - 0.19, '#0e0e10', lod);
    // the lock knob on the sill, the speaker low down, the door pocket
    if (S.era <= 4) ckBox(sh, ub + 0.12, ub + 0.135, vi - s * 0.02, vi - s * 0.005, belt + 0.005, belt + 0.045, S.handle === 'chrome' ? chrome : '#1c1c1e', lod);
    if (S.speakers) ckDisc(sh, [u1 - 0.18, vi - s * 0.003, fz + 0.2], CK_U, CK_Z, 0.065, 10, '#101012', lod);
    if (S.era >= 3) ckBox(sh, u0 + 0.05, u1 - 0.32, s < 0 ? -wall : wall - 0.04, s < 0 ? -wall + 0.04 : wall, fz + 0.08, fz + 0.18, ckT(card, -0.08), lod);
    // a vent window at the front of the side glass
    if (S.wing && !G.open) { ckTube(sh, [ws - 0.32, s * (hw - 0.01), belt + 0.01], [ws - 0.32, s * (hw - 0.03), top - 0.06], 0.008, chrome); ckTube(sh, [ws - 0.32, s * (hw - 0.03), top - 0.06], [ws - 0.08, s * (hw - 0.01), belt + 0.1], 0.006, chrome, lod); }
    if (S.splitWin) ckTube(sh, [ub + 0.05, s * (hw - 0.01), belt + 0.13], [ws - 0.1, s * (hw - 0.01), belt + 0.13], 0.012, '#18181a');   // (the SVX's window in a window)
  }
  // the B pillars (none on a hardtop or an open car) with the empty seat's belt hanging down the passenger side
  if (!S.hardtop && !G.open) for (const s of [-1, 1]) {
    ckQuad(sh, [[ub - 0.04, s * wall, belt], [ub + 0.06, s * wall, belt], [ub + 0.05, s * (wall - 0.04), top], [ub - 0.05, s * (wall - 0.04), top]], ckT(trim, 0.04));
    if (s > 0 && S.era >= 2) { ckBox(sh, ub + 0.05, ub + 0.075, wall - 0.07, wall - 0.03, top - 0.2, top - 0.16, '#2a2a2c', lod); ckQuad(sh, [[ub + 0.06, wall - 0.05, top - 0.18], [ub + 0.105, wall - 0.05, top - 0.18], [ub + 0.105, wall - 0.03, fz + 0.3], [ub + 0.06, wall - 0.03, fz + 0.3]], '#1a1a1c'); }
  }
  // behind the doors: the rear doors or quarter trim, to the back of the cabin
  if (ub - back > 0.1) for (const s of [-1, 1]) {
    ckSide(sh, s * wall, back, ub, fz + 0.02, belt - 0.03, card);
    ckSide(sh, s * (wall - 0.012), back + 0.05, ub - 0.05, belt - 0.3, belt - 0.12, S.bare ? card : ckT(seat, 0.02));
    ckBox(sh, back, ub, s < 0 ? -hw - 0.02 : hw - 0.04, s < 0 ? -hw + 0.04 : hw + 0.02, belt - 0.03, belt + 0.005, ckT(trim, 0.1));
    if (S.doors === 4) ckBox(sh, ub - 0.2, ub - 0.12, s < 0 ? -wall : wall - 0.02, s < 0 ? -wall + 0.02 : wall, belt - 0.16, belt - 0.12, S.handle === 'chrome' ? chrome : '#1c1c1e', lod);
  }
  // the back of the cabin
  if (truck) {
    // a truck's back wall, with its window (a sliding one has bars and a latch); a sleeper has a doorway
    const wv = hw - 0.26, wz0 = belt + 0.06, wz1 = top - 0.07, u = rt + 0.01;
    if (S.rear === 'sleeper') {
      ckFace(sh, u, -wall, -0.45, fz, top, ckT(trim, -0.06)); ckFace(sh, u, 0.45, wall, fz, top, ckT(trim, -0.06)); ckFace(sh, u, -0.45, 0.45, top - 0.15, top, ckT(trim, -0.06));
      ckFace(sh, u, -0.45, 0.45, fz, fz + 0.45, ckT(trim, -0.1));
    } else {
      ckFace(sh, u, -wall, wall, fz, wz0, ckT(trim, -0.06));
      ckFace(sh, u, -wall, -wv, wz0, top, ckT(trim, -0.06)); ckFace(sh, u, wv, wall, wz0, top, ckT(trim, -0.06)); ckFace(sh, u, -wv, wv, wz1, top, ckT(trim, -0.06));
      if (S.slider) for (const v of [-0.16, 0.16]) ckFace(sh, u + 0.005, v - 0.012, v + 0.012, wz0, wz1, '#1a1a1c');
      if (S.slider) ckBox(sh, u, u + 0.02, -0.03, 0.03, (wz0 + wz1) / 2 - 0.02, (wz0 + wz1) / 2 + 0.02, '#2a2a2c', lod);
    }
  } else if (G.open) {
    // an open car: the folded top under its boot behind the seats
    const u1 = S.rear === 'none' || S.rear === 'shelf' ? E.u - 0.45 : back + 0.25;
    ckBox(sh, Math.min(back, u1 - 0.3), u1, -hw + 0.05, hw - 0.05, belt - 0.05, belt + 0.12, '#1c1c1e');
    ckFace(sh, back, -wall, wall, fz, belt - 0.05, card);
  } else {
    // the rear window's frame: C pillars along its sides (and D pillars on a wagon), and a shelf or cargo floor below it
    for (const s of [-1, 1]) {
      ckQuad(sh, [[rb, s * wall, belt], [rb + 0.2, s * wall, belt], [rt + 0.28, s * (wall - 0.05), top], [rt, s * (wall - 0.05), top]], ckT(trim, 0.04));
      if (cargo && ub - back > 0.7) { const uc = Math.max(back + 0.35, E.u - 1.45); ckQuad(sh, [[uc, s * wall, belt], [uc + 0.12, s * wall, belt], [uc + 0.12, s * (wall - 0.04), top], [uc, s * (wall - 0.04), top]], ckT(trim, 0.04)); }
    }
    if (cargo) {
      ckFace(sh, back, -wall, wall, fz, belt, ckT(trim, -0.05));   // the tailgate's inside, under its glass
      ckBox(sh, back, back + 0.06, -wall, wall, belt - 0.05, belt, ckT(trim, 0.04));
      for (const s of [-1, 1]) ckBox(sh, back + 0.1, Math.min(back + 0.9, ub - 0.2), s < 0 ? -wall : wall - 0.16, s < 0 ? -wall + 0.16 : wall, fz, fz + 0.32, ckT(trim, -0.08));   // wheel arches
      ckQuad(sh, [[back + 0.02, -wall, fz + 0.06], [back + 1.2, -wall, fz + 0.06], [back + 1.2, wall, fz + 0.06], [back + 0.02, wall, fz + 0.06]], ckT(S.carpet, 0.05));
    } else {
      ckFace(sh, rb + 0.01, -wall, wall, fz, belt, ckT(trim, -0.08));
      if (S.era >= 2 && S.rear !== 'none' && S.rear !== 'shelf' && S.rear !== 'battery') for (let k = 0; k < 6; k++) { const t = 0.12 + k * 0.12, u = rb + (rt - rb) * t, z = belt + (top - belt) * t; ckQuad(sh, [[u, -hw + 0.22, z], [u + 0.004, hw - 0.22, z], [u + 0.004, hw - 0.22, z + 0.003], [u, -hw + 0.22, z + 0.003]], '#5a3a26', lod); }   // the defroster's lines on the glass
    }
  }
  // the headliner, with its holes (a sunroof, T-tops, a targa panel or a glass roof shows the sky)
  if (!G.open) {
    const z = top + 0.005, u0 = cargo ? back + 0.05 : rt, u1 = rf, lc = S.bare ? ckT(paint, -0.25) : S.liner;
    const hole = S.roof === 'sunroof' ? [E.u - 0.35, E.u + 0.2, -0.32, 0.32] : S.roof === 'glass' ? [E.u - 0.6, rf - 0.08, -hw + 0.12, hw - 0.12] : null;
    if (hole) {
      const [a, b, c, d] = hole;
      ckQuad(sh, [[u0, -hw, z], [a, -hw, z], [a, hw, z], [u0, hw, z]], lc); ckQuad(sh, [[b, -hw, z], [u1, -hw, z], [u1, hw, z], [b, hw, z]], lc);
      ckQuad(sh, [[a, -hw, z], [b, -hw, z], [b, c, z], [a, c, z]], lc); ckQuad(sh, [[a, d, z], [b, d, z], [b, hw, z], [a, hw, z]], lc);
      ckQuad(sh, [[a, c, z + 0.03], [b, c, z + 0.03], [b, d, z + 0.03], [a, d, z + 0.03]], 'rgba(20,28,36,0.42)', {lit: true});
      ckBox(sh, a - 0.02, b + 0.02, c - 0.02, d + 0.02, z - 0.012, z, ckT(lc, -0.15), lod);
    } else ckQuad(sh, [[u0, -hw, z], [u1, -hw, z], [u1, hw, z], [u0, hw, z]], lc);
    if (!S.bare && S.liner && S.era <= 2) for (let k = 1; k < 6; k++) { const u = u0 + (u1 - u0) * k / 6; ckQuad(sh, [[u, -hw, z - 0.002], [u + 0.012, -hw, z - 0.002], [u + 0.012, hw, z - 0.002], [u, hw, z - 0.002]], ckT(lc, -0.08), lod); }   // its bows
    if (S.roof === 'ttop' || S.roof === 'targa') {
      ckBox(sh, E.u - 0.55, rf - 0.02, -hw + 0.14, hw - 0.14, z - 0.01, z, ckT(lc, -0.12));
      if (S.roof === 'ttop') ckBox(sh, E.u - 0.55, rf, -0.09, 0.09, z - 0.04, z, '#1a1a1c'); else ckBox(sh, E.u - 0.58, E.u - 0.5, -hw, hw, z - 0.05, z, '#1a1a1c');
      for (const v of S.roof === 'ttop' ? [-0.12, 0.12] : []) ckQuad(sh, [[E.u - 0.5, v, z - 0.012], [rf - 0.05, v, z - 0.012], [rf - 0.05, v + 0.01 * Math.sign(v), z - 0.012], [E.u - 0.5, v + 0.01 * Math.sign(v), z - 0.012]], '#0e0e10', lod);
    }
    // the dome light, grab handles, an overhead console
    ckBox(sh, E.u - 0.3, E.u - 0.2, -0.06, 0.06, z - 0.012, z, '#cfc8b4', lod);
    if (S.era >= 3 || truck || S.suv) for (const [u, v] of [[E.u, wall - 0.04], [ub - 0.4, -wall + 0.04], [ub - 0.4, wall - 0.04]]) { if (u < back + 0.2) continue; ckBox(sh, u - 0.12, u + 0.12, v - 0.02, v + 0.02, z - 0.06, z - 0.04, ckT(trim, -0.05), lod); for (const du of [-0.11, 0.09]) ckBox(sh, u + du, u + du + 0.02, v - 0.015, v + 0.015, z - 0.05, z, ckT(trim, -0.05), lod); }
    if (S.overhead) { ckBox(sh, rf - 0.42, rf - 0.06, -0.13, 0.13, z - 0.07, z, ckT(trim, -0.1)); ckFace(sh, rf - 0.425, -0.06, 0.06, z - 0.055, z - 0.03, '#3a8fd0', lit); for (const v of [-0.1, 0.08]) ckFace(sh, rf - 0.425, v, v + 0.03, z - 0.06, z - 0.025, '#e8e4d8', lod); }
    if (S.dvd) { ckBox(sh, E.u - 0.85, E.u - 0.55, -0.16, 0.16, z - 0.05, z, '#1c1c1e'); ckQuad(sh, [[E.u - 0.86, -0.14, z - 0.05], [E.u - 0.86, 0.14, z - 0.05], [E.u - 0.98, 0.14, z - 0.24], [E.u - 0.98, -0.14, z - 0.24]], '#2a3a5a', {lit: true}); }
  }
  // the A pillars, the header rail and, on a police car, the spotlight's handle
  for (const [a, b] of [[-hw, -hw + 0.1], [hw - 0.1, hw]]) ckQuad(sh, [[ws, a, belt + 0.02], [ws, b, belt + 0.02], [rf, b, top], [rf, a, top]], S.bare ? ckT(paint, -0.2) : trim);
  ckQuad(sh, [[rf + 0.05, -hw, top - 0.05], [rf + 0.05, hw, top - 0.05], [rf, hw, top + 0.01], [rf, -hw, top + 0.01]], G.open ? trim : ckT(trim, -0.1));
  if (S.spot) { ckTube(sh, [ws - 0.12, -hw + 0.06, belt + 0.12], [ws - 0.36, -hw + 0.14, belt + 0.02], 0.012, '#18181a'); ckBox(sh, ws - 0.42, ws - 0.34, -hw + 0.12, -hw + 0.18, belt - 0.03, belt + 0.03, '#202022'); }
  if (S.horn) ckTube(sh, [rf - 0.15, -hw + 0.12, top - 0.01], [rf - 0.17, -hw + 0.12, belt + 0.05], 0.004, '#c9b88a');   // the air horn's cord
  // sun visors and the rear-view mirror (a big one on a truck, the race car's on a bar)
  for (const [a, b] of [[-hw + 0.06, -0.08], [0.08, hw - 0.06]]) ckBox(sh, rf - 0.2, rf - 0.04, a, b, top - 0.025, top, ckT(S.liner, -0.06), lod);
  ckBox(sh, rf - 0.04, rf - 0.01, -0.01, 0.2, top - 0.095, top - 0.03, '#1b1815');
  ckFace(sh, rf - 0.042, 0.0, 0.19, top - 0.085, top - 0.04, '#5e7083');
  if (S.dice) for (const [dv2, dz] of [[0.07, 0], [0.12, -0.03]]) ckBox(sh, rf - 0.06, rf - 0.02, dv2 - 0.02, dv2 + 0.02, top - 0.19 + dz, top - 0.15 + dz, S.dice, lod);

  // ===== rear: the rear seats, a cargo area, a sleeper, a battery
  const rr = K.rear, rearZ = fz + 0.34;
  const bench = (uc, v0, v1, depth, backH, col, heads) => {
    ckBox(rr, uc - depth / 2, uc + depth / 2, v0, v1, rearZ - 0.14, rearZ, col);
    ckSlab(rr, uc - depth / 2 + 0.03, rearZ - 0.02, uc - depth / 2 - 0.12, rearZ + backH, v0, v1, 0.1, ckT(col, -0.03));
    if (S.pat === 'pleat') for (let v = v0 + 0.08; v < v1 - 0.05; v += 0.09) ckQuad(rr, [[uc - depth / 2 + 0.02, v, rearZ + 0.003], [uc + depth / 2 - 0.02, v, rearZ + 0.003], [uc + depth / 2 - 0.02, v + 0.008, rearZ + 0.003], [uc - depth / 2 + 0.02, v + 0.008, rearZ + 0.003]], ckT(col, -0.12), lod);
    if (heads && S.headrest && S.era >= 4) for (const v of [v0 + 0.22, v1 - 0.22]) ckSlab(rr, uc - depth / 2 - 0.12, rearZ + backH + 0.02, uc - depth / 2 - 0.14, rearZ + backH + 0.18, v - 0.12, v + 0.12, 0.08, ckT(col, -0.02), lod);
  };
  const ru = ub - 0.42;
  if (S.rear === 'bench' || S.rear === 'crew' || S.rear === 'rows3' || (S.rear === 'cargo' && S.doors === 4) || (S.rear === 'cargo' && ub - back > 0.9)) {
    const uc = Math.max(back + 0.35, Math.min(ru, E.u - 0.95));
    bench(uc, -hw + 0.08, hw - 0.08, 0.48, cargo ? 0.5 : Math.max(0.3, belt - rearZ + 0.02), seat, true);
    if (S.rear === 'rows3' && uc - back > 1.1) bench(uc - 0.85, -hw + 0.12, hw - 0.12, 0.42, 0.42, ckT(seat, -0.04), true);
    if (S.foldup) for (const s of [-1, 1]) ckBox(rr, back + 0.2, back + 0.85, s < 0 ? -wall + 0.02 : wall - 0.14, s < 0 ? -wall + 0.14 : wall - 0.02, belt - 0.4, belt + 0.12, ckT(seat, -0.06));   // the 80's third row, folded up against the sides
    if (cargo && !S.foldup && S.rear !== 'rows3') ckBox(rr, back + 0.06, uc - 0.4, -wall + 0.02, wall - 0.02, belt - 0.02, belt, '#1e1e20', lod);   // a cargo cover
  } else if (S.rear === 'plus2' || (S.rear === 'cargo')) {
    const uc = Math.max(back + 0.3, E.u - 0.88);
    for (const s of [-1, 1]) bench(uc, s < 0 ? -hw + 0.12 : 0.1, s < 0 ? -0.1 : hw - 0.12, 0.38, 0.34, seat, false);
  } else if (S.rear === 'jump') {
    for (const s of [-1, 1]) { const v0 = s < 0 ? -wall : wall - 0.2, v1 = s < 0 ? -wall + 0.2 : wall; ckBox(rr, back + 0.08, ub - 0.25, v0, v1, fz + 0.32, fz + 0.38, ckT(seat, -0.05)); ckSide(rr, s * (wall - 0.02), back + 0.08, ub - 0.25, fz + 0.4, belt - 0.02, ckT(seat, -0.08)); }
  } else if (S.rear === 'side') {
    // the old Land Cruisers' side-facing benches in the back
    for (const s of [-1, 1]) { const v0 = s < 0 ? -wall : wall - 0.36, v1 = s < 0 ? -wall + 0.36 : wall; ckBox(rr, back + 0.1, back + 0.95, v0, v1, fz + 0.3, fz + 0.4, ckT(seat, -0.03)); ckSide(rr, s * (wall - 0.03), back + 0.1, back + 0.95, fz + 0.42, belt + 0.05, ckT(seat, -0.06)); }
  } else if (S.rear === 'sleeper') {
    const u = rt - 0.05;
    ckBox(rr, u - 0.7, u, -wall, wall, fz + 0.45, fz + 0.62, '#3a2c22'); ckBox(rr, u - 0.7, u - 0.05, -wall + 0.05, wall - 0.05, fz + 0.62, fz + 0.7, '#5a4a3a');
    ckFace(rr, u - 0.75, -wall, wall, fz, top, '#2a2420');
    for (let k = 0; k < 7; k++) ckFace(rr, u - 0.02, -0.45 + k * 0.03, -0.43 + k * 0.03, fz + 0.7, top - 0.15, k % 2 ? '#6a4a2c' : '#5a3e24');   // the curtain, drawn back
  } else if (S.rear === 'battery') {
    // Greta's back seat is gone: a battery box with orange cables
    const uc = Math.max(back + 0.35, E.u - 0.9);
    ckBox(rr, uc - 0.3, uc + 0.15, -0.45, 0.45, fz, fz + 0.32, '#3a3c40'); ckBox(rr, uc - 0.28, uc + 0.13, -0.43, 0.43, fz + 0.32, fz + 0.34, '#2a2c30');
    for (const v of [-0.3, 0.3]) ckTube(rr, [uc + 0.15, v, fz + 0.2], [ub - 0.1, v * 0.4, fz + 0.04], 0.012, '#e8761c');
    ckFace(rr, uc + 0.155, -0.12, 0.12, fz + 0.18, fz + 0.26, '#e8c21c', lod);
  } else if (S.rear === 'shelf' || S.rear === 'none') {
    // a two-seater: a bulkhead behind the seats, with a storage tray
    const u = Math.max(back, E.u - 0.55);
    ckFace(rr, u, -wall, wall, fz, belt, ckT(trim, -0.08));
    ckBox(rr, u, u + 0.12, -wall + 0.05, wall - 0.05, belt - 0.22, belt - 0.18, ckT(trim, -0.03), lod);
    if (S.speakers) for (const s of [-1, 1]) ckDisc(rr, [u + 0.005, s * 0.45, belt - 0.4], CK_V, CK_Z, 0.06, 10, '#101012', lod);
  } else if (S.rear === 'cage') {
    const u = Math.max(back, E.u - 0.6); ckFace(rr, u, -wall, wall, fz, belt, ckT(paint, -0.2));
  }
  if (S.partition) { const u = E.u - 0.5; for (let k = 0; k <= 10; k++) { const v = -hw + 0.06 + k * (2 * hw - 0.12) / 10; ckTube(rr, [u, v, belt - 0.05], [u, v, top - 0.04], 0.006, '#1a1a1c', k % 2 ? lod : null); } for (let k = 0; k <= 5; k++) { const z = belt - 0.05 + k * (top - belt) / 5; ckTube(rr, [u, -hw + 0.06, z], [u, hw - 0.06, z], 0.006, '#1a1a1c', k % 2 ? lod : null); } ckFace(rr, u + 0.01, -hw + 0.06, hw - 0.06, fz + 0.25, belt - 0.05, '#262628'); }
  // a roll cage (true: white; or its color, '#1c1c1e' for a factory padded one): the main hoop behind the seats, the bars up the pillars and over the roof, a diagonal, door bars
  if (S.cage) {
    const cg = S.cage === true ? '#d8d8d4' : S.cage, r = 0.02, hu = E.u - 0.45, z1 = top - 0.04, w = hw - 0.08;
    ckTube(rr, [hu, -w, fz], [hu, -w, z1], r, cg); ckTube(rr, [hu, w, fz], [hu, w, z1], r, cg); ckTube(rr, [hu, -w, z1], [hu, w, z1], r, cg);
    ckTube(rr, [hu, -w, fz + 0.1], [hu, w, z1 - 0.05], r, cg); ckTube(rr, [hu, -w, belt - 0.1], [hu, w, belt - 0.1], r, cg, lod);
    for (const s of [-1, 1]) { ckTube(rr, [hu, s * w, z1], [rf - 0.03, s * w, z1], r, cg); ckTube(rr, [rf - 0.03, s * w, z1], [ws - 0.35, s * (w - 0.02), belt - 0.1], r, cg); ckTube(rr, [hu, s * w, fz + 0.15], [ws - 0.4, s * w, belt - 0.05], r, cg); ckTube(rr, [hu, s * w, belt - 0.05], [ws - 0.4, s * w, fz + 0.15], r, cg, lod); ckTube(rr, [hu, s * w, z1], [back + 0.3, s * w, fz + 0.2], r, cg); }
    ckTube(rr, [rf - 0.03, -w, z1], [rf - 0.03, w, z1], r, cg, lod);
  }
  if (S.extinguisher) { ckBox(rr, E.u - 0.1, E.u + 0.25, 0.16, 0.24, fz + 0.02, fz + 0.1, '#c4161c'); ckBox(rr, E.u - 0.14, E.u - 0.1, 0.17, 0.23, fz + 0.03, fz + 0.09, '#c9cbcd', lod); }

  // ===== dash details (not on the cars with their own styled dash, which draw theirs)
  const ix = G.ix || {}, dd = K.dash, face = ws - 0.425, D = E.z - 0.3, dc = S.bodyDash || S.dash === 'metal' ? ckT(paint, -0.05) : S.dashCol;
  K.dashCol = dc;
  if (!ix.style) ckDashDetails(K, dd, paint, {ws, belt, hw, face, D, dv, pv, dc, chrome, blk, lod, lit, top});
  // things on the hood ahead: a hood-mounted tach
  if (S.hoodTach) { const u = ws + 0.5, v = dv + 0.05, z = G.hood; ckBox(dd, u - 0.05, u + 0.1, v - 0.07, v + 0.07, z, z + 0.1, '#141416'); K.w.push({k: 'hoodtach', u: u - 0.052, v, z: z + 0.05, r: 0.055}); }
  if (S.snorkel) ckBox(dd, ws - 0.05, ws + 0.05, hw + 0.04, hw + 0.13, belt, top - 0.02, '#141416');

  // ===== mid: the passenger seat, the console, the shifter's boot
  const md = K.mid, cu = E.u + 0.05;   // (the seat's middle)
  ckSeat(K, md, cu, S.seat === 'bench' ? null : pv, paint);
  ckConsole(K, md, paint);
}
// The passenger's seat, or a bench across the cab (your own seat is under you: only its far edge shows)
function ckSeat(K, out, cu, vc, paint) {
  const S = K.S, G = K.G, E = G.eye, sz = G.sz, hw = G.hw, seat = S.seatCol, ins = S.ins, lod = {lod: true};
  const pat = (u0, u1, v0, v1, z, col) => {
    if (S.pat === 'pleat') for (let v = v0 + 0.05; v < v1 - 0.03; v += 0.06) ckQuad(out, [[u0, v, z], [u1, v, z], [u1, v + 0.008, z], [u0, v + 0.008, z]], ckT(col, -0.14), lod);
    else if (S.pat === 'stripe') for (let k = 0; k < 3; k++) { const v = (v0 + v1) / 2 - 0.06 + k * 0.05; ckQuad(out, [[u0, v, z], [u1, v, z], [u1, v + 0.015, z], [u0, v + 0.015, z]], ckT(col, 0.12), lod); }
    else if (S.pat === 'plaid') { for (let k = 0; k < 4; k++) { const v = v0 + 0.03 + k * (v1 - v0 - 0.06) / 3; ckQuad(out, [[u0, v, z], [u1, v, z], [u1, v + 0.01, z], [u0, v + 0.01, z]], ckT(col, 0.2), lod); } for (let k = 0; k < 4; k++) { const u = u0 + 0.02 + k * (u1 - u0 - 0.04) / 3; ckQuad(out, [[u, v0, z + 0.001], [u + 0.01, v0, z + 0.001], [u + 0.01, v1, z + 0.001], [u, v1, z + 0.001]], ckT(col, -0.2), lod); } }
    else if (S.pat === 'perf') for (let k = 0; k < 4; k++) { const v = v0 + 0.04 + k * (v1 - v0 - 0.08) / 3; ckQuad(out, [[u0 + 0.02, v, z], [u1 - 0.02, v, z], [u1 - 0.02, v + 0.004, z], [u0 + 0.02, v + 0.004, z]], ckT(col, -0.1), lod); }
    if (S.stitch) for (const v of [v0 + 0.01, v1 - 0.014]) ckQuad(out, [[u0, v, z + 0.001], [u1, v, z + 0.001], [u1, v + 0.004, z + 0.001], [u0, v + 0.004, z + 0.001]], S.stitch, lod);
  };
  const uF = cu + 0.27, uB = cu - 0.22;
  if (vc === null) {
    // a bench: one cushion across the cab, one back
    const v0 = E.v + 0.24, v1 = hw - 0.06;   // (from just right of your hip: the rest of it is under you)
    ckBox(out, uB, uF, v0, v1, sz - 0.14, sz, seat);
    ckBox(out, uB, uF - 0.03, v0, v1, sz - 0.42, sz - 0.14, ckT(seat, -0.2));
    pat(uB + 0.03, uF - 0.03, v0 + 0.02, v1 - 0.02, sz + 0.003, seat);
    ckSlab(out, uB + 0.02, sz - 0.02, uB - 0.12, sz + 0.58, v0, v1, 0.12, ckT(seat, -0.02));
    if (S.era >= 3 && S.headrest) ckSlab(out, uB - 0.13, sz + 0.6, uB - 0.15, sz + 0.82, hw * 0.25, hw * 0.75, 0.1, ckT(seat, -0.02));
    return;
  }
  const w = S.seat === 'race' ? 0.48 : 0.52, v0 = vc - w / 2, v1 = vc + w / 2, sport = S.seat === 'sport' || S.seat === 'race';
  const shell = S.seat === 'race' ? '#1c1c1e' : seat;
  // the frame and runners under it
  ckBox(out, uB + 0.04, uF - 0.06, v0 + 0.06, v1 - 0.06, sz - 0.36, sz - 0.14, '#121214', lod);
  // the cushion, with bolsters on a sports seat
  ckBox(out, uB, uF, v0, v1, sz - 0.14, sz, shell);
  ckQuad(out, [[uB + 0.04, v0 + 0.08, sz + 0.002], [uF - 0.04, v0 + 0.08, sz + 0.002], [uF - 0.04, v1 - 0.08, sz + 0.002], [uB + 0.04, v1 - 0.08, sz + 0.002]], ins);
  pat(uB + 0.06, uF - 0.06, v0 + 0.09, v1 - 0.09, sz + 0.004, ins);
  if (sport) for (const [a, b] of [[v0, v0 + 0.08], [v1 - 0.08, v1]]) ckBox(out, uB + 0.02, uF - 0.02, a, b, sz, sz + 0.06, ckT(shell, 0.04));
  // the back, leaning back, with its insert; bolsters on a sports seat; a race seat is a tall shell with harness slots
  const bh = S.seat === 'race' ? 0.84 : sport ? 0.66 : 0.6, bt = uB - 0.15;
  ckSlab(out, uB + 0.02, sz - 0.02, bt, sz + bh, v0 + (sport ? 0.06 : 0), v1 - (sport ? 0.06 : 0), 0.12, ckT(shell, -0.02));
  const iu0 = uB + 0.005, ius = (bt - uB) / bh;
  ckQuad(out, [[iu0 + 0.03 * ius * 0 + 0.01 + (0.06) * ius, v0 + 0.1, sz + 0.06], [iu0 + 0.01 + (bh * 0.62) * ius, v0 + 0.1, sz + bh * 0.62], [iu0 + 0.01 + (bh * 0.62) * ius, v1 - 0.1, sz + bh * 0.62], [iu0 + 0.01 + 0.06 * ius, v1 - 0.1, sz + 0.06]], ins);
  if (sport) for (const [a, b] of [[v0, v0 + 0.07], [v1 - 0.07, v1]]) ckSlab(out, uB + 0.05, sz, bt + 0.05, sz + bh - 0.04, a, b, 0.14, ckT(shell, 0.03));
  if (S.stitch) for (const v of [v0 + 0.1, v1 - 0.104]) ckQuad(out, [[uB + 0.008, v, sz + 0.06], [uB + 0.008 + bh * 0.62 * ius, v, sz + bh * 0.62], [uB + 0.008 + bh * 0.62 * ius, v + 0.004, sz + bh * 0.62], [uB + 0.008, v + 0.004, sz + 0.06]], S.stitch, lod);
  if (S.seat === 'race') {
    for (const v of [vc - 0.09, vc + 0.09]) ckQuad(out, [[bt + 0.03 + 0.012, v - 0.02, sz + bh - 0.2], [bt + 0.03 + 0.012, v + 0.02, sz + bh - 0.2], [bt + 0.025 + 0.012, v + 0.02, sz + bh - 0.14], [bt + 0.025 + 0.012, v - 0.02, sz + bh - 0.14]], '#0a0a0b', lod);
    if (S.harness) for (const v of [vc - 0.09, vc + 0.09]) ckTube(out, [bt + 0.02, v, sz + bh - 0.17], [uF - 0.08, vc + (v - vc) * 0.4, sz + 0.03], 0.018, S.harness);
    if (S.harness) ckTube(out, [uB + 0.12, v0 + 0.05, sz + 0.03], [uB + 0.12, v1 - 0.05, sz + 0.03], 0.016, S.harness, lod);
  } else if (S.headrest) {
    // the headrest on two posts
    for (const v of [vc - 0.07, vc + 0.07]) ckTube(out, [bt - 0.02, v, sz + bh - 0.02], [bt - 0.025, v, sz + bh + 0.06], 0.006, '#8a8e94', {lod: true});
    ckSlab(out, bt - 0.02, sz + bh + 0.05, bt - 0.05, sz + bh + 0.24, vc - 0.13, vc + 0.13, 0.1, ckT(shell, -0.02));
  }
  // the recline lever on the outboard side
  ckBox(out, uB - 0.02, uB + 0.12, v1 - 0.005, v1 + 0.01, sz - 0.1, sz - 0.07, '#1a1a1c', lod);
}
// The console between the seats: a carpeted hump on old cars, a short console with an ashtray, a long one with an armrest
// and cupholders, a high modern one; the shift boot and, for a lever, the parking brake's slot
function ckConsole(K, out, paint) {
  const S = K.S, G = K.G, E = G.eye, {ws, belt, fz, sz} = G, lod = {lod: true}, dc = K.dashCol;
  const c = S.bare ? ckT(paint, -0.2) : ckT(S.dashCol, 0.04), cw = 0.1;
  K.conTop = fz + 0.22;
  if (S.console === 'none') return;
  const u1 = ws - 0.48, u0 = S.console === 'short' ? E.u - 0.05 : E.u - 0.38, h = S.console === 'high' ? sz + 0.05 : S.console === 'long' ? sz - 0.02 : S.console === 'tall' ? sz + 0.1 : sz - 0.12;
  K.conTop = h;
  ckBox(out, u0, u1, -cw, cw, fz, h, c);
  ckQuad(out, [[u0 + 0.02, -cw + 0.01, h + 0.002], [u1 - 0.02, -cw + 0.01, h + 0.002], [u1 - 0.02, cw - 0.01, h + 0.002], [u0 + 0.02, cw - 0.01, h + 0.002]], ckT(c, 0.04));
  if (S.console === 'long' || S.console === 'high' || S.console === 'tall') ckBox(out, u0 - 0.02, E.u - 0.02, -cw - 0.01, cw + 0.01, h, h + 0.07, S.bare ? c : ckT(S.seatCol, -0.02));   // the armrest lid
  if (S.cups) for (const du of [0.08, 0.17]) ckDisc(out, [E.u + du, -0.01, h + 0.004], CK_U, CK_V, 0.035, 10, '#0c0c0e', lod);
  if (S.ash) { ckBox(out, u1 - 0.12, u1 - 0.04, -0.05, 0.05, h + 0.002, h + 0.006, '#9a9ea2', lod); ckDisc(out, [u1 - 0.17, 0, h + 0.004], CK_U, CK_V, 0.012, 8, '#9a9ea2', lod); }
  if (S.buttonWall) for (let k = 0; k < 12; k++) ckBox(out, E.u - 0.3 + k * 0.05, E.u - 0.27 + k * 0.05, -0.02, 0.0, h + 0.07, h + 0.09, k % 3 ? '#2a2a2e' : '#3a3a3e');   // the C8's long row of climate buttons
  if (S.grabC) ckTube(out, [u1 - 0.05, 0.1, h + 0.12], [u1 - 0.35, 0.1, h + 0.08], 0.015, '#2a2a2c');
  if (S.tray) ckBox(out, E.u - 0.05, E.u + 0.3, -0.12, 0.12, sz - 0.12, sz - 0.09, '#3a3a3e');   // a CR-V's fold-down tray between the seats
}
// The dash's details, by era and the car's own touches: the trim strip, vents, the radio, the heater, the glovebox,
// switches, and extras
function ckDashDetails(K, dd, paint, P) {
  const S = K.S, G = K.G, E = G.eye, {ws, belt, hw, face, D, dv, pv, dc, chrome, blk, lod, lit, top} = P, f = face - 0.003;
  const slat = ckT(dc, 0.08), dark = '#0c0c0e';
  // a padded roll along the top edge of the older dashes, a trim strip across the passenger's side
  if (S.dash === 'padded' || S.dash === 'twin' || S.dash === 'seventies') ckBox(dd, face - 0.05, face + 0.02, -hw, hw, belt - 0.03, belt + 0.035, ckT(dc, 0.06));
  if (S.dash === 'twin') { ckBox(dd, face - 0.02, ws - 0.25, 0.12, hw - 0.04, belt + 0.03, belt + 0.1, ckT(dc, 0.03)); }   // the second cowl, in front of the passenger
  if (S.accent) ckFace(dd, f, 0.16, hw - 0.04, belt - 0.15, belt - 0.07, S.accent);
  if (S.dash === 'metal' || S.dash === 'padded' || S.dash === 'twin') ckFace(dd, f - 0.001, -hw + 0.04, hw - 0.04, belt - 0.045, belt - 0.035, chrome, lod);
  if (S.dash === 'modern') { ckFace(dd, f, -hw + 0.02, hw - 0.02, belt - 0.2, belt - 0.16, S.accent || '#5a5e64'); if (S.ambient) K.w.push({k: 'ambient', u: f - 0.001, v0: 0.1, v1: hw - 0.1, z: belt - 0.205}); }
  // the stack's surround
  const s0 = -0.12, s1 = 0.14, sm = (s0 + s1) / 2;
  if (S.dash !== 'metal' && S.dash !== 'semi') ckBox(dd, face - 0.015, face, s0, s1, belt - 0.42, belt - 0.02, ckT(dc, 0.05), {skip: [1]});
  const sf = face - 0.017;
  // vents: at both ends of the dash, and in the stack
  const vent = (v0, v1, z0, z1) => {
    if (S.vents === 'round') { for (const v of [(v0 + v1) / 2]) { ckDisc(dd, [sf, v, (z0 + z1) / 2], CK_V, CK_Z, (z1 - z0) / 2, 12, '#0e0e10'); ckDisc(dd, [sf - 0.004, v, (z0 + z1) / 2], CK_V, CK_Z, (z1 - z0) / 2 * 0.65, 8, '#2a2a2e', lod); ckFace(dd, sf - 0.006, v - (z1 - z0) * 0.32, v + (z1 - z0) * 0.32, (z0 + z1) / 2 - 0.004, (z0 + z1) / 2 + 0.004, '#3a3a3e', lod); } }
    else { ckFace(dd, sf, v0, v1, z0, z1, '#0e0e10'); for (let k = 1; k < 4; k++) { const z = z0 + (z1 - z0) * k / 4; ckFace(dd, sf - 0.003, v0 + 0.004, v1 - 0.004, z - 0.003, z + 0.003, slat, lod); } }
  };
  if (S.vents !== 'none') {
    if (S.vents === 'slot') { ckFace(dd, sf, -hw + 0.08, -hw + 0.22, belt - 0.09, belt - 0.06, '#0e0e10'); ckFace(dd, sf, hw - 0.22, hw - 0.08, belt - 0.09, belt - 0.06, '#0e0e10'); ckFace(dd, sf, 0.18, hw - 0.26, belt - 0.09, belt - 0.07, '#0e0e10', lod); }
    else { vent(-hw + 0.06, -hw + 0.16, belt - 0.12, belt - 0.04); vent(hw - 0.16, hw - 0.06, belt - 0.12, belt - 0.04); if (S.dash !== 'metal') { vent(s0 + 0.015, sm - 0.01, belt - 0.13, belt - 0.05); vent(sm + 0.01, s1 - 0.015, belt - 0.13, belt - 0.05); } }
  }
  if (S.hazard) { ckBox(dd, sf - 0.008, sf, sm - 0.015, sm + 0.015, belt - 0.15, belt - 0.13, '#c4161c', lod); }
  // the radio
  const rz0 = belt - 0.25, rz1 = belt - 0.17, rv0 = s0 + 0.02, rv1 = s1 - 0.02;
  if (S.radio === 'am') {
    ckFace(dd, sf, rv0, rv1, rz0, rz1, '#b8b8b0'); ckFace(dd, sf - 0.002, rv0 + 0.06, rv1 - 0.06, rz0 + 0.04, rz1 - 0.012, '#d9c89a', lit);
    for (let k = 0; k < 5; k++) ckBox(dd, sf - 0.012, sf, rv0 + 0.07 + k * 0.025, rv0 + 0.088 + k * 0.025, rz0 + 0.008, rz0 + 0.028, chrome, lod);
    for (const v of [rv0 + 0.025, rv1 - 0.025]) ckDisc(dd, [sf - 0.012, v, (rz0 + rz1) / 2], CK_V, CK_Z, 0.016, 8, chrome);
  } else if (S.radio === '8trk' || S.radio === 'cass' || S.radio === 'cd') {
    ckFace(dd, sf, rv0, rv1, rz0, rz1, '#101012');
    ckFace(dd, sf - 0.002, sm - 0.05, sm + 0.05, rz1 - 0.03, rz1 - 0.012, S.radio === 'cd' ? '#7fc4ff' : S.radio === 'cass' ? '#e89a2c' : '#d9c89a', lit);
    ckFace(dd, sf - 0.002, sm - 0.07, sm + 0.07, rz0 + 0.012, rz0 + (S.radio === '8trk' ? 0.03 : 0.02), '#2a2a2e');
    for (const v of [rv0 + 0.02, rv1 - 0.02]) ckDisc(dd, [sf - 0.008, v, (rz0 + rz1) / 2], CK_V, CK_Z, 0.012, 8, '#2a2a2e');
    for (let k = 0; k < 5; k++) ckFace(dd, sf - 0.003, sm - 0.06 + k * 0.025, sm - 0.045 + k * 0.025, rz0 + 0.035, rz0 + 0.045, '#3a3a3e', lod);
  } else if (S.radio === 'nav' || S.radio === 'screen') {
    ckFace(dd, sf, rv0, rv1, rz0 - 0.02, rz1 + 0.02, '#0c0c0e');
    K.w.push({k: 'screen', u: sf - 0.002, v0: rv0 + 0.012, v1: rv1 - 0.012, z0: rz0 - 0.008, z1: rz1 + 0.008, nav: S.radio === 'nav'});
  } else if (S.radio === 'big') {
    // a tablet standing on the dash
    const z0 = belt - 0.02, z1 = belt + (S.year >= 2024 ? 0.15 : 0.13), v0 = sm - 0.17, v1 = sm + 0.17;
    ckSlab(dd, face - 0.02, z0, face - 0.05, z1, v0 - 0.01, v1 + 0.01, 0.015, '#0c0c0e');
    K.w.push({k: 'screen', u: face - 0.023 - 0.002, v0, v1, z0: z0 + 0.012, z1: z1 - 0.008, nav: true, lean: -0.03 / (z1 - z0)});
  }
  // the heater: pull knobs, sliders, three knobs, or an automatic panel
  const hz0 = belt - 0.36, hz1 = belt - 0.28;
  if (S.hvac === 'levers') { ckFace(dd, sf, rv0, rv1, hz0, hz1, '#141416'); for (let k = 0; k < 3; k++) { const z = hz1 - 0.018 - k * 0.022; ckFace(dd, sf - 0.002, rv0 + 0.02, rv1 - 0.02, z - 0.003, z + 0.003, '#050506', lod); const lv = rv0 + 0.03 + (rv1 - rv0 - 0.06) * [0.3, 0.6, 0.45][k]; ckBox(dd, sf - 0.014, sf, lv - 0.008, lv + 0.008, z - 0.008, z + 0.008, k ? '#d8d8d2' : '#c4401c'); } }
  else if (S.hvac === 'knobs') for (let k = 0; k < 3; k++) { const v = sm - 0.07 + k * 0.07; ckDisc(dd, [sf - 0.01, v, (hz0 + hz1) / 2], CK_V, CK_Z, 0.021, 10, '#1e1e22'); ckFace(dd, sf - 0.011, v - 0.002, v + 0.002, (hz0 + hz1) / 2, (hz0 + hz1) / 2 + 0.018, '#e8e8e2', lod); }
  else if (S.hvac === 'auto') { ckFace(dd, sf, rv0, rv1, hz0, hz1, '#111114'); ckFace(dd, sf - 0.002, sm - 0.04, sm + 0.04, hz0 + 0.02, hz1 - 0.02, '#7fc4ff', lit); for (const v of [rv0 + 0.03, rv1 - 0.03]) ckDisc(dd, [sf - 0.01, v, (hz0 + hz1) / 2], CK_V, CK_Z, 0.02, 10, '#2a2a2e'); }
  else if (S.hvac === 'pull') for (let k = 0; k < 3; k++) ckDisc(dd, [face - 0.02, -0.05 + k * 0.06, belt - 0.33], CK_V, CK_Z, 0.012, 8, S.era <= 1 ? chrome : '#1a1a1c');
  // the glovebox: its outline and latch
  const gv0 = 0.22, gv1 = Math.min(hw - 0.12, 0.62), gz0 = belt - 0.4, gz1 = belt - 0.22;
  ckFace(dd, face - 0.002, gv0, gv1, gz1, gz1 + 0.006, ckT(dc, -0.3)); ckFace(dd, face - 0.002, gv0, gv1, gz0, gz0 + 0.006, ckT(dc, -0.3));
  ckFace(dd, face - 0.002, gv0, gv0 + 0.006, gz0, gz1, ckT(dc, -0.3), lod); ckFace(dd, face - 0.002, gv1 - 0.006, gv1, gz0, gz1, ckT(dc, -0.3), lod);
  ckBox(dd, face - 0.012, face, (gv0 + gv1) / 2 - 0.03, (gv0 + gv1) / 2 + 0.03, gz1 - 0.04, gz1 - 0.025, S.era <= 2 ? chrome : '#2a2a2e');
  // switches left of the wheel, a headlight pull knob on the old ones; an ignition key
  if (S.era <= 2) for (let k = 0; k < 3; k++) ckDisc(dd, [face - 0.015, -hw + 0.22 + k * 0.05, belt - 0.28], CK_V, CK_Z, 0.012, 8, chrome);
  else for (let k = 0; k < 3; k++) ckFace(dd, face - 0.003, -hw + 0.2 + k * 0.035, -hw + 0.225 + k * 0.035, belt - 0.27, belt - 0.24, '#2a2a2e', lod);
  ckDashExtras(K, dd, paint, Object.assign({sf, sm}, P));
}
// The car's own extras on and round the dash (shared with the smooth cabins, 244)
function ckDashExtras(K, dd, paint, P) {
  const S = K.S, G = K.G, E = G.eye, {ws, belt, hw, face, D, dv, dc, chrome, lod, lit, sf, sm} = P;
  if (S.grab) ckTube(dd, [face - 0.04, 0.25, belt - 0.06], [face - 0.04, hw - 0.12, belt - 0.06], 0.014, S.era <= 1 ? chrome : '#1c1c1e');
  if (S.vase) { ckBox(dd, face - 0.05, face - 0.02, 0.17, 0.2, belt - 0.16, belt - 0.04, 'rgba(210,230,240,0.55)', {lit: true}); ckTube(dd, [face - 0.035, 0.185, belt - 0.05], [face - 0.04, 0.19, belt + 0.06], 0.003, '#3a7a2a'); ckDisc(dd, [face - 0.04, 0.19, belt + 0.065], CK_V, CK_Z, 0.022, 6, S.vase); ckDisc(dd, [face - 0.042, 0.19, belt + 0.065], CK_V, CK_Z, 0.008, 6, '#f2d04a', lod); }
  if (S.heaterKnob) ckDisc(dd, [E.u + 0.25, 0, G.fz + 0.16], CK_U, CK_V, 0.02, 8, '#1a1a1c');
  if (S.tcase) { ckTube(dd, [ws - 0.6, 0.12, G.fz + 0.12], [ws - 0.72, 0.16, G.fz + 0.4], 0.008, '#2a2a2c'); ckDisc(dd, [ws - 0.72, 0.16, G.fz + 0.41], CK_U, CK_V, 0.022, 8, '#141416'); }
  if (S.cb) { ckBox(dd, face - 0.2, face - 0.02, 0.18, 0.4, belt - 0.5, belt - 0.44, '#18181a'); ckFace(dd, face - 0.201, 0.24, 0.32, belt - 0.49, belt - 0.46, '#c43a1c', lit); ckTube(dd, [face - 0.1, 0.42, belt - 0.46], [face - 0.05, 0.5, belt - 0.55], 0.006, '#141416', lod); }
  if (S.incline) { ckBox(dd, face - 0.06, face, -0.04, 0.08, belt - 0.02, belt + 0.06, '#18181a'); K.w.push({k: 'incline', u: face - 0.061, v: 0.02, z: belt + 0.02, r: 0.035}); }
  if (S.police) { const z = G.sz + 0.05; ckBox(dd, E.u - 0.15, ws - 0.5, -0.14, 0.14, G.fz, z, '#202024'); ckFace(dd, E.u - 0.151, -0.11, 0.11, z - 0.08, z - 0.02, '#0e0e10'); ckFace(dd, E.u - 0.152, -0.06, 0.04, z - 0.06, z - 0.04, '#3ad06a', lit); for (let k = 0; k < 5; k++) ckBox(dd, ws - 0.62 - k * 0.05, ws - 0.6 - k * 0.05, -0.08, -0.05, z, z + 0.02, k % 2 ? '#c4161c' : '#2a4fd0'); ckBox(dd, face - 0.05, face, 0.3, 0.46, belt - 0.06, belt + 0.06, '#18181a'); }
  if (S.rag) ckQuad(dd, [[face - 0.25, 0.3, belt + 0.032], [face - 0.05, 0.32, belt + 0.032], [face - 0.07, 0.52, belt + 0.034], [face - 0.24, 0.48, belt + 0.033]], '#b8241c');
  if (S.photo) { ckQuad(dd, [[face - 0.02, -hw + 0.06, belt + 0.05], [face - 0.02, -hw + 0.16, belt + 0.05], [face - 0.04, -hw + 0.16, belt + 0.12], [face - 0.04, -hw + 0.06, belt + 0.12]], '#e8e0cc'); ckQuad(dd, [[face - 0.021, -hw + 0.07, belt + 0.06], [face - 0.021, -hw + 0.15, belt + 0.06], [face - 0.039, -hw + 0.15, belt + 0.11], [face - 0.039, -hw + 0.07, belt + 0.11]], '#6a5a44', lod); }
  if (S.toggles) for (let k = 0; k < 5; k++) { const v = sm - 0.08 + k * 0.04; ckFace(dd, sf - 0.001, v - 0.012, v + 0.012, belt - 0.42, belt - 0.385, '#2a2a2e'); ckTube(dd, [sf - 0.004, v, belt - 0.4], [sf - 0.03, v, belt - 0.392], 0.004, '#c9cbcd'); }
  if (S.rally) { ckBox(dd, face - 0.06, face, 0.22, 0.5, belt - 0.02, belt + 0.08, '#18181a'); K.w.push({k: 'trip', u: face - 0.061, v0: 0.24, v1: 0.48, z0: belt + 0.0, z1: belt + 0.06}); for (let k = 0; k < 6; k++) { ckFace(dd, sf, sm - 0.1 + k * 0.035, sm - 0.08 + k * 0.035, belt - 0.2, belt - 0.16, '#2a2a2e'); ckTube(dd, [sf - 0.003, sm - 0.09 + k * 0.035, belt - 0.18], [sf - 0.025, sm - 0.09 + k * 0.035, belt - 0.17], 0.003, '#d8d8d4'); } }
  if (S.satPods) for (const v of [dv - 0.3, dv + 0.3]) { ckBox(dd, face - 0.12, face, v - 0.05, v + 0.05, D - 0.06, D + 0.08, ckT(dc, -0.05)); for (let k = 0; k < 3; k++) ckFace(dd, face - 0.121, v - 0.035, v + 0.035, D - 0.04 + k * 0.04, D - 0.015 + k * 0.04, '#2a2a2e', lod); }
  if (S.clock) K.w.push({k: 'clock', u: sf - 0.004, v: sm, z: belt - 0.08, r: 0.03});
  if (S.stackG) for (let k = 0; k < 3; k++) K.w.push({k: 'gauge', u: sf - 0.003, v: sm - 0.07 + k * 0.07, z: belt - 0.08, r: 0.026, what: ['oil', 'volt', 'boost'][k]});
  if (S.pod3) { ckSlab(dd, face - 0.08, belt + 0.03, face - 0.1, belt + 0.1, sm - 0.14, sm + 0.14, 0.05, ckT(dc, -0.05)); for (let k = 0; k < 3; k++) K.w.push({k: 'gauge', u: face - 0.082, v: sm - 0.09 + k * 0.09, z: belt + 0.065, r: 0.026, what: ['oil', 'clock', 'boost'][k]}); }
  if (S.atach) { const u = ws - 0.47, v = dv - 0.17, z = D + 0.21; ckBox(dd, u, u + 0.1, v - 0.045, v + 0.045, z - 0.045, z + 0.045, '#141416'); ckTube(dd, [u + 0.05, v, z - 0.045], [u + 0.08, v, D + 0.12], 0.006, '#2a2a2c', lod); K.w.push({k: 'atach', u: u - 0.002, v, z, r: 0.04}); }
}

// ---- Live instruments that are not the main dials: drawn flat over the dash each frame
function ckWidgets(K, E, H0) {
  for (const w of K.w) {
    if (w.k === 'screen') {
      const a = cabPoint(E, H0, w.u, w.v0, w.z1), b = cabPoint(E, H0, w.u + (w.lean ? 0.0 : 0), w.v1, w.z0);
      if (!a || !b || b.x <= a.x) continue;
      cabFlat(E, H0, w.u, (w.v0 + w.v1) / 2, (w.z0 + w.z1) / 2, () => {
        const A = cabPoint(E, H0, w.u, w.v0, w.z1), B2 = cabPoint(E, H0, w.u, w.v1, w.z0);
        if (A && B2) ckScreen(A.x, A.y, B2.x - A.x, B2.y - A.y, w.nav);
      }, (w.v1 - w.v0) / 2 + 0.02, (w.z1 - w.z0) / 2 + 0.02);
    } else if (w.k === 'ambient') {
      const a = cabPoint(E, H0, w.u, w.v0, w.z), b = cabPoint(E, H0, w.u, w.v1, w.z);
      if (a && b && isDusk()) { ctx.strokeStyle = 'rgba(120,170,255,0.75)'; ctx.lineWidth = Math.max(1, 0.004 * a.k); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    } else if (w.k === 'trip') {
      cabFlat(E, H0, w.u, (w.v0 + w.v1) / 2, (w.z0 + w.z1) / 2, () => {
        const a = cabPoint(E, H0, w.u, w.v0, w.z1), b = cabPoint(E, H0, w.u, w.v1, w.z0); if (!a || !b) return;
        rrect(a.x, a.y, b.x - a.x, b.y - a.y, 2, '#0b1a0e');
        ctx.fillStyle = '#7dff8a'; ctx.font = `${Math.max(6, Math.round((b.y - a.y) * 0.55))}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(((S.odo || 0) / 1000).toFixed(2) + ' km', (a.x + b.x) / 2, (a.y + b.y) / 2);
      }, (w.v1 - w.v0) / 2 + 0.02, (w.z1 - w.z0) / 2 + 0.02);
    } else {
      cabFlat(E, H0, w.u, w.v, w.z, () => {
        const p = cabPoint(E, H0, w.u, w.v, w.z); if (!p) return;
        const r = w.r * p.k;
        if (w.k === 'atach' || w.k === 'hoodtach') dashGauge(p.x, p.y, r, S.rpm / CFG.gaugeMax, CFG.gaugeMax / 1000, k => String(k), 'RPM', CFG.redZone / CFG.gaugeMax, {face: '#0a0a0a', ring: '#8a8e94', tick: '#e8e8e8', ink: '#f0f0f0', needle: '#ff6a1a', hub: '#8a8e94', sub: '#9a9a9e'});
        else if (w.k === 'clock') ckClock(p.x, p.y, r);
        else if (w.k === 'incline') { ctx.fillStyle = '#e8e4d8'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill(); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(-(S.camRoll || 0) * 2); ctx.fillStyle = '#2a2a2c'; ctx.fillRect(-r * 0.7, -r * 0.08, r * 1.4, r * 0.3); ctx.restore(); }
        else if (w.k === 'gauge') {
          if (w.what === 'clock') ckClock(p.x, p.y, r);
          else { const f = w.what === 'oil' ? clamp(0.25 + S.rpm / CFG.redline * 0.55, 0, 1) * (S.engineOn ? 1 : 0) : w.what === 'volt' ? (S.engineOn ? 0.62 : 0.48) : clamp((S.boost || 0) * (CFG.turbo || CFG.sc ? 1 : 0), 0, 1);
            dashGauge(p.x, p.y, r, f, 4, () => '', w.what === 'oil' ? 'OIL' : w.what === 'volt' ? 'VOLTS' : 'BOOST', undefined, K.S.gauge); }
        }
      }, w.r * 1.5, w.r * 1.5);
    }
  }
}
function ckClock(x, y, r) {
  ctx.fillStyle = '#efe9da'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a8e94'; ctx.lineWidth = Math.max(1, r * 0.1); ctx.stroke();
  const mins = typeof SM3 !== 'undefined' && SM3.on && CAREER && CAREER.clock !== undefined ? CAREER.clock : (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); })();
  const hA = (mins / 720) * Math.PI * 2, mA = (mins % 60) / 60 * Math.PI * 2;
  ctx.strokeStyle = '#1a1a1a'; ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, r * 0.1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(hA) * r * 0.5, y - Math.cos(hA) * r * 0.5); ctx.stroke();
  ctx.lineWidth = Math.max(1, r * 0.06); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(mA) * r * 0.8, y - Math.cos(mA) * r * 0.8); ctx.stroke();
}
// A screen's picture: a map with the road and an arrow, or the radio's page
function ckScreen(x, y, w, h, nav) {
  rrect(x, y, w, h, Math.min(w, h) * 0.06, '#0d141c');
  if (w < 8 || h < 6) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (nav) {
    ctx.fillStyle = '#1c2a22'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#3a4a42'; ctx.lineWidth = Math.max(1, h * 0.02);
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 5 + Math.sin(i * 7 + S.x * 0.01) * w * 0.05, y); ctx.lineTo(x + w * i / 5 - w * 0.08, y + h); ctx.stroke(); }
    ctx.strokeStyle = '#e8c24a'; ctx.lineWidth = Math.max(1.5, h * 0.05);
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + h * 1.05); ctx.quadraticCurveTo(x + w * (0.5 + 0.15 * Math.sin(S.h)), y + h * 0.4, x + w * (0.45 + 0.2 * Math.cos(S.h * 1.3)), y - h * 0.05); ctx.stroke();
    ctx.fillStyle = '#5fb4ff'; ctx.beginPath(); ctx.moveTo(x + w * 0.5, y + h * 0.62); ctx.lineTo(x + w * 0.47, y + h * 0.74); ctx.lineTo(x + w * 0.53, y + h * 0.74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(10,14,20,0.8)'; ctx.fillRect(x, y, w, h * 0.16);
    ctx.fillStyle = '#dce8f2'; ctx.font = `${Math.max(6, Math.round(h * 0.11))}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6)) + (UNITS === 'mph' ? ' mph' : ' km/h'), x + w * 0.04, y + h * 0.08);
  } else {
    ctx.fillStyle = '#122030'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#dce8f2'; ctx.font = `${Math.max(6, Math.round(h * 0.16))}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('FM 101.5', x + w / 2, y + h * 0.35);
    ctx.fillStyle = '#5fb4ff'; for (let i = 0; i < 4; i++) ctx.fillRect(x + w * (0.08 + i * 0.23), y + h * 0.65, w * 0.18, h * 0.18);
  }
  ctx.restore();
}
// The main cluster, by kind, round (dv) in the binnacle: the generic twin dials, five dials in a row, a sweep speedometer,
// one big speedometer, a screen, or a semi's wall of gauges
function ckCluster(K, sp, tc, mid, full) {
  const st = K.S.gauge, r = 0.048 * mid.k;
  const speed = (x, y, rr) => UNITS === 'mph' ? dashGauge(x, y, rr, Math.abs(S.v) * 2.23694 / 125, 5, k => String(k * 25), 'MPH', undefined, st) : dashGauge(x, y, rr, Math.abs(S.v) * 3.6 / 200, 5, k => String(k * 40), 'KM/H', undefined, st);
  const tach = (x, y, rr) => dashGauge(x, y, rr, S.rpm / CFG.gaugeMax, CFG.gaugeMax / 1000, k => String(k), 'RPM x1000', CFG.redZone / CFG.gaugeMax, st);
  const kind = K.S.cluster;
  if (kind === 'five') {
    const step = (tc.x - sp.x) * 0.95;
    speed(mid.x - step * 0.55, mid.y, r * 0.9); tach(mid.x + step * 0.55, mid.y, r * 0.95);
    if (full) { miniGauge(mid.x - step * 1.12, mid.y + r * 0.2, r * 0.42, fuelFrac(), 'FUEL'); miniGauge(mid.x + step * 1.12, mid.y + r * 0.2, r * 0.45, tempFrac(), 'TEMP'); miniGauge(mid.x, mid.y + r * 0.62, r * 0.34, S.engineOn ? 0.6 : 0.1, 'OIL'); }
    clusterGear(mid.x, mid.y - r * 0.45, r * 0.4);
  } else if (kind === 'strip' || kind === 'single') {
    if (kind === 'single') speed(mid.x, mid.y, r * 1.25);
    else {
      // a sweep speedometer: a band with a red bar that runs along it
      const w = (tc.x - sp.x) * 1.5, h = r * 0.55, x0 = mid.x - w / 2, y0 = mid.y - r * 0.55;
      rrect(x0, y0, w, h, 2, st.face || '#111');
      const top = UNITS === 'mph' ? 120 : 200, val = Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6);
      ctx.fillStyle = st.ink; ctx.font = `${Math.max(6, Math.round(h * 0.32))}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let k = 0; k <= 6; k++) { const xx = x0 + w * 0.06 + (w * 0.88) * k / 6; ctx.fillRect(xx - 0.5, y0 + h * 0.62, 1, h * 0.3); ctx.fillText(String(Math.round(top * k / 6)), xx, y0 + h * 0.3); }
      ctx.fillStyle = '#e8331f'; ctx.fillRect(x0 + w * 0.06, y0 + h * 0.66, (w * 0.88) * clamp(val / top, 0, 1), h * 0.22);
    }
    clusterGear(mid.x + (kind === 'single' ? r * 1.9 : 0), mid.y + (kind === 'single' ? 0 : r * 0.35), r * 0.38);
    if (full) { miniGauge(sp.x - r * (kind === 'single' ? 0.6 : 0.2), mid.y + r * 0.55, r * 0.42, fuelFrac(), 'FUEL'); miniGauge(tc.x + r * (kind === 'single' ? 0.6 : 0.2), mid.y + r * 0.55, r * 0.42, tempFrac(), 'TEMP'); }
  } else if (kind === 'tft') {
    // a screen: two rings drawn as light on dark, the speed in big numbers between them
    const w = (tc.x - sp.x) * 1.9, h = r * 2.3;
    rrect(mid.x - w / 2, mid.y - h / 2, w, h, h * 0.12, '#04060a');
    const ring = {face: '#04060a', ring: '#04060a', tick: '#8fb4d8', ink: '#cfe4ff', needle: '#ff3b30', hub: '#04060a', sub: '#6f8aa6'};
    tach(tc.x + r * 0.3, mid.y, r * 0.95); dashGauge(sp.x - r * 0.3, mid.y, r * 0.95, Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 / 160 : 3.6 / 260), 8, k => String(k * (UNITS === 'mph' ? 20 : 30)), UNITS === 'mph' ? 'MPH' : 'KM/H', undefined, ring);
    ctx.fillStyle = '#eaf4ff'; ctx.font = `700 ${Math.max(8, Math.round(r * 0.7))}px "Barlow Condensed", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.round(Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6))), mid.x, mid.y - r * 0.2);
    clusterGear(mid.x, mid.y + r * 0.55, r * 0.34);
    if (full) { miniGauge(mid.x - r * 0.75, mid.y + r * 0.75, r * 0.3, fuelFrac(), 'FUEL'); miniGauge(mid.x + r * 0.75, mid.y + r * 0.75, r * 0.3, tempFrac(), 'TEMP'); }
  } else if (kind === 'semi') {
    tach(tc.x, mid.y, r * 1.05); speed(sp.x, mid.y, r * 1.05);
    clusterGear(mid.x, mid.y - r * 0.6, r * 0.4);
    if (full) {
      const labels = ['AIR', 'AIR', 'OIL', 'TEMP', 'FUEL', 'VOLTS', 'PYRO', 'BOOST'];
      labels.forEach((L, i) => { const row = i < 4 ? 0 : 1, col = i % 4, x = sp.x - r * 1.6 - col * r * 0.85, y = mid.y - r * 0.45 + row * r * 0.95;
        const f = L === 'FUEL' ? fuelFrac() : L === 'TEMP' ? tempFrac() : L === 'BOOST' ? clamp(S.boost || 0, 0, 1) : L === 'PYRO' ? clamp(S.thr * S.rpm / CFG.redline, 0, 1) : L === 'AIR' ? 0.8 : 0.6;
        miniGauge(x, y, r * 0.38, f, L); });
    }
  } else {
    clusterGauges(tc.x, sp.x, mid.y, r, st);
    clusterGear(mid.x, mid.y - r * 0.55, r * 0.42);
    if (full) { miniGauge(sp.x - r * 1.55, mid.y + r * 0.15, r * 0.5, fuelFrac(), 'FUEL'); miniGauge(tc.x + r * 1.55, mid.y + r * 0.15, r * 0.5, tempFrac(), 'TEMP'); }
  }
}
// The steering wheel, by style: a thin two-spoke with a chrome horn ring, a wooden rim on three alloy spokes, the 80s
// four-spoke, a sporty three-spoke, the 90s airbag wheel, a 2000s three-spoke with buttons, a modern flat-bottomed one, a
// race wheel, a big truck wheel or the C8's squared-off one
function ckWheel(K, E, H0, C, R, tilt) {
  const S = K.S, st = S.wheel, rot = -(S0().swA || 0);
  const flat = st === 'flat' || st === 'modern' ? 0.82 : st === 'squircle' ? 0.86 : 0;
  const rimPt = (a, rr = R) => { let x = Math.cos(a + rot), y = Math.sin(a + rot);
    if (flat) { const yl = Math.sin(a); if (yl < -flat) { const s = -flat / yl; x *= s; y *= s; } }
    if (st === 'squircle') { const c = Math.cos(a), s = Math.sin(a), m = Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), -0.25); x = Math.cos(a + rot) * m; y = Math.sin(a + rot) * m; }
    return cabPoint(E, H0, C.u - y * rr * Math.sin(tilt), C.v + x * rr, C.z + y * rr * Math.cos(tilt)); };
  const hub = cabPoint(E, H0, C.u, C.v, C.z), colm = cabPoint(E, H0, C.u + 0.16, C.v, C.z - 0.08);
  if (!hub) return;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#141416';
  if (colm) { ctx.lineWidth = 0.055 * hub.k; ctx.beginPath(); ctx.moveTo(colm.x, colm.y); ctx.lineTo(hub.x, hub.y); ctx.stroke(); }
  const rimC = S.wheelCol, spokeC = st === 'wood' ? '#b8bcc0' : st === 'horn' ? (S.era <= 1 ? '#d8d8d2' : '#1e1e20') : st === 'race' ? '#3a3a3c' : '#1a1a1c';
  const spokes = st === 'horn' ? [-0.2, Math.PI + 0.2] : st === 'wood' || st === 'three' || st === 'race' || st === 'bag3' || st === 'modern' || st === 'flat' || st === 'squircle' ? [0, Math.PI, Math.PI * 1.5]
    : st === 'big' || st === 'four' || st === 'bag' ? [0.15, Math.PI - 0.15, Math.PI * 1.38, Math.PI * 1.62] : [0, Math.PI, Math.PI * 1.5];
  ctx.strokeStyle = spokeC;
  for (const a of spokes) { const p = rimPt(a); if (!p) continue; ctx.lineWidth = (st === 'horn' ? 0.012 : st === 'wood' ? 0.02 : 0.03) * hub.k; ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
  // the rim
  const n = 44, pts = []; for (let i = 0; i <= n; i++) pts.push(rimPt(i / n * Math.PI * 2));
  const rw = st === 'horn' ? 0.014 : st === 'big' ? 0.024 : st === 'race' ? 0.032 : st === 'wood' ? 0.02 : 0.028;
  ctx.strokeStyle = rimC;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; if (!a || !b) continue; ctx.lineWidth = rw * (a.k + b.k) / 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  if (st === 'wood') { ctx.strokeStyle = 'rgba(255,220,170,0.25)'; for (let i = 0; i < n; i += 3) { const a = pts[i], b = pts[i + 1]; if (!a || !b) continue; ctx.lineWidth = rw * 0.3 * a.k; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
  // the stripe at the top of a race wheel (or a hint of one on the rest), so you see the wheel turn
  const m0 = rimPt(Math.PI / 2 - 0.07), m1 = rimPt(Math.PI / 2 + 0.07);
  if (m0 && m1) { ctx.strokeStyle = st === 'race' ? '#e8c21c' : st === 'wood' ? '#4a2a14' : '#5a5a60'; ctx.lineWidth = rw * 1.05 * m0.k; ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke(); }
  // the middle: laid on the wheel's plane and turned with the rim (onWheel, 240), so the wheel moves as one piece
  if (st === 'horn') {
    ctx.strokeStyle = '#d8d8d2'; ctx.lineWidth = 0.006 * hub.k; ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const p = rimPt(Math.PI * (1.15 + 0.7 * i / 24) + Math.PI, R * 0.62); if (!p) continue; i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
    ctx.stroke();
  }
  onWheel(E, H0, C, tilt, rot, k => {
    const disc = (r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * k, 0, Math.PI * 2); ctx.fill(); };
    if (st === 'horn') { disc(0.03, '#d8d8d2'); disc(0.018, '#8a2424'); }
    else if (st === 'bag' || st === 'bag3' || st === 'modern' || st === 'flat' || st === 'squircle') {
      const w = (st === 'bag' ? 0.1 : 0.085) * k, h = (st === 'bag' ? 0.08 : 0.065) * k;
      rrect(-w, -h, 2 * w, 2 * h, h * 0.5, '#18181a');
      ctx.fillStyle = '#8a8e94'; ctx.fillRect(-w * 0.18, -h * 0.12, w * 0.36, h * 0.24);
      if (st !== 'bag') { ctx.fillStyle = '#2a2a2e'; for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) ctx.fillRect(sx * w * 1.25 - w * 0.12, -h * 0.4 + i * h * 0.35, w * 0.24, h * 0.22); }
    } else if (st === 'race') { disc(0.04, '#2a2a2c'); disc(0.02, '#c9cbcd'); }
    else { ctx.fillStyle = st === 'wood' ? '#1a1a1c' : '#1f1f22'; ctx.beginPath(); ctx.ellipse(0, 0, 0.055 * k, 0.045 * k, 0, 0, Math.PI * 2); ctx.fill(); disc(0.012, '#8a8e94'); }
  });
}
const S0 = () => S;
// The shifter: a stick through its gate with the car's knob, or an automatic's lever (on the console, the column or the
// dash), or the EV1's buttons; and the parking brake, which moves with the brake
function ckShifter(K, E, H0, G, D) {
  const S2 = K.S, ws = G.ws, g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots, [gx, gy] = slots[String(g)] || slots['0'], [nx, ny] = slots['0'];
  const half = S.grinding ? 0.5 : 1, auto = CFG.auto || CFG.dct || CFG.cvt;
  const conTop = K.conTop || G.fz + 0.22;
  if (auto && S2.autoShift === 'column' && !isColumnShift()) {
    // an automatic's lever on the column: it drops toward D
    const C = {u: E.u + 0.5, v: G.eye.v, z: G.eye.z - 0.45}, pv = cabPoint(E, H0, C.u + 0.09, C.v + 0.03, C.z - 0.03);
    const d = (gy - ny) / 38, end = cabPoint(E, H0, C.u + 0.04, C.v + 0.26, C.z + 0.08 - d * 0.06);
    if (pv && end) { ctx.strokeStyle = '#1a1a1c'; ctx.lineCap = 'round'; ctx.lineWidth = 0.014 * pv.k; ctx.beginPath(); ctx.moveTo(pv.x, pv.y); ctx.lineTo(end.x, end.y); ctx.stroke(); ctx.fillStyle = '#101012'; ctx.beginPath(); ctx.arc(end.x, end.y, 0.016 * end.k, 0, Math.PI * 2); ctx.fill(); }
  } else if (auto && S2.autoShift === 'dash') {
    const base = cabPoint(E, H0, ws - 0.43, 0.02, G.belt - 0.3), d = (gy - ny) / 38, knob = cabPoint(E, H0, ws - 0.52, 0.02, G.belt - 0.26 - d * 0.05);
    if (base && knob) { ctx.strokeStyle = '#2a2a2e'; ctx.lineCap = 'round'; ctx.lineWidth = 0.012 * knob.k; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(knob.x, knob.y); ctx.stroke(); rrect(knob.x - 0.016 * knob.k, knob.y - 0.022 * knob.k, 0.032 * knob.k, 0.044 * knob.k, 0.008 * knob.k, '#18181a'); }
  } else if (S2.autoShift === 'buttons' && CFG.electric) {
    // the EV1's push buttons on the console: the lit one is the gear
    ['P', 'R', 'N', 'D'].forEach((L, i) => { const p = cabPoint(E, H0, E.u + 0.2 - i * 0.04, 0.0, conTop + 0.01); if (!p) return; const on = (L === 'R' && g === -1) || (L === 'N' && g === 0) || (L === 'D' && g > 0);
      rrect(p.x - 0.014 * p.k, p.y - 0.01 * p.k, 0.028 * p.k, 0.02 * p.k, 2, on ? '#5fe0c8' : '#2a2a2e'); });
  } else if (!isColumnShift()) {
    const bu = auto ? E.u + 0.25 : ws - 0.62, bz = auto ? conTop : D - 0.65;
    const base = cabPoint(E, H0, auto ? bu : ws - 0.55, 0.06, auto ? conTop : D - 0.65);
    const tall = S2.knob === 'tall' ? 0.12 : S2.knob === 'race' ? 0.1 : auto ? -0.25 : 0;
    const ku = auto ? bu - 0.03 - (gy - ny) / 30 * 0.04 : ws - 0.62 - (gy - ny) / 30 * 0.05 * half, kv = 0.06 + (auto ? 0 : (gx - nx) / 35 * 0.045);
    const knob = cabPoint(E, H0, ku, kv, (auto ? conTop + 0.12 : D - 0.2 + tall));
    // the boot round its base
    const bootP = [[-0.05, -0.04], [0.05, -0.04], [0.05, 0.04], [-0.05, 0.04]].map(([du, dvv]) => cabPoint(E, H0, (auto ? bu : ws - 0.58) + du, 0.06 + dvv, auto ? conTop + 0.005 : K.conTop + 0.005));
    if (!auto && bootP.every(Boolean) && knob) { ctx.fillStyle = cabShade('#18181a'); ctx.beginPath(); bootP.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill();
      const mid = cabPoint(E, H0, (ws - 0.6 + ku) / 2, (0.06 + kv) / 2, (K.conTop + D - 0.2 + tall) / 2 - 0.05); if (mid) { ctx.beginPath(); ctx.moveTo(bootP[0].x, bootP[0].y); ctx.lineTo(mid.x, mid.y); ctx.lineTo(bootP[1].x, bootP[1].y); ctx.closePath(); ctx.fill(); ctx.fillStyle = cabShade('#222224'); ctx.beginPath(); ctx.moveTo(bootP[1].x, bootP[1].y); ctx.lineTo(mid.x, mid.y); ctx.lineTo(bootP[2].x, bootP[2].y); ctx.closePath(); ctx.fill(); } }
    if (base && knob) {
      ctx.strokeStyle = S2.knob === 'race' || S2.knob === 'tball' ? '#b8bcc0' : '#2a2a2e'; ctx.lineCap = 'round'; ctx.lineWidth = (S2.knob === 'tall' ? 0.016 : 0.014) * knob.k;
      ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(knob.x, knob.y); ctx.stroke();
      const k = knob.k;
      if (auto) { rrect(knob.x - 0.018 * k, knob.y - 0.03 * k, 0.036 * k, 0.05 * k, 0.012 * k, '#1a1a1c'); ctx.fillStyle = '#8a8e94'; ctx.fillRect(knob.x - 0.006 * k, knob.y - 0.034 * k, 0.012 * k, 0.008 * k); }
      else if (S2.knob === 'golf') { ctx.fillStyle = '#ececE6'; ctx.beginPath(); ctx.arc(knob.x, knob.y, 0.026 * k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(knob.x + Math.cos(i) * 0.013 * k, knob.y + Math.sin(i * 1.7) * 0.012 * k, 0.003 * k, 0, Math.PI * 2); ctx.fill(); } }
      else if (S2.knob === 'tball' || S2.knob === 'ball') { ctx.fillStyle = S2.knob === 'tball' ? '#1a1a1c' : '#e8e4d8'; if (S2.knob === 'tball') { rrect(knob.x - 0.05 * k, knob.y - 0.013 * k, 0.1 * k, 0.026 * k, 0.012 * k, '#141416'); } else { ctx.beginPath(); ctx.arc(knob.x, knob.y, 0.024 * k, 0, Math.PI * 2); ctx.fill(); } }
      else if (S2.knob === 'alu') { ctx.fillStyle = '#c4c8cc'; ctx.beginPath(); ctx.arc(knob.x, knob.y, 0.026 * k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(knob.x - 0.008 * k, knob.y - 0.008 * k, 0.008 * k, 0, Math.PI * 2); ctx.fill(); }
      else if (S2.knob === 'race') { rrect(knob.x - 0.012 * k, knob.y - 0.04 * k, 0.024 * k, 0.06 * k, 0.01 * k, '#1a1a1c'); }
      else { ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(knob.x, knob.y, (S2.knob === 'tall' ? 0.03 : 0.026) * k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(knob.x - 0.007 * k, knob.y - 0.007 * k, 0.007 * k, 0, Math.PI * 2); ctx.fill(); }
    }
    if (auto) { const p = cabPoint(E, H0, bu + 0.06, 0.12, conTop + 0.004); if (p) { ctx.fillStyle = cabShade('#1a1a1c'); ctx.font = `${Math.max(6, Math.round(0.014 * p.k))}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.fillStyle = '#d8d8d2'; ctx.fillText('P R N D', p.x, p.y); } }
  }
  // the parking brake
  const on = S.handOn || S.handPull;
  if (S2.hb === 'lever' && S2.console !== 'none') {
    const p0 = cabPoint(E, H0, E.u + 0.12, 0.12, conTop + 0.01), p1 = cabPoint(E, H0, E.u - 0.14, 0.12, conTop + (on ? 0.17 : 0.04));
    if (p0 && p1) { ctx.strokeStyle = cabShade('#1c1c1e'); ctx.lineCap = 'round'; ctx.lineWidth = 0.028 * p1.k; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); ctx.fillStyle = '#8a8e94'; ctx.beginPath(); ctx.arc(p1.x, p1.y, 0.008 * p1.k, 0, Math.PI * 2); ctx.fill(); }
  } else if (S2.hb === 'hydro') {
    const p0 = cabPoint(E, H0, E.u + 0.28, 0.13, G.fz + 0.2), p1 = cabPoint(E, H0, E.u + (on ? 0.05 : 0.2), 0.13, G.sz + 0.32);
    if (p0 && p1) { ctx.strokeStyle = '#c9cbcd'; ctx.lineCap = 'round'; ctx.lineWidth = 0.016 * p1.k; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); rrect(p1.x - 0.014 * p1.k, p1.y - 0.04 * p1.k, 0.028 * p1.k, 0.05 * p1.k, 0.01 * p1.k, '#c4161c'); }
  } else if (S2.hb === 'pull' || S2.hb === 'pedal' || S2.hb === 'yellow') {
    const p = cabPoint(E, H0, ws - 0.45 - (on && S2.hb === 'pull' ? 0.08 : 0), -G.hw + 0.25, G.belt - 0.45);
    if (p) { ctx.fillStyle = S2.hb === 'yellow' ? '#e8c21c' : '#1a1a1c'; rrect(p.x - 0.03 * p.k, p.y - 0.008 * p.k, 0.06 * p.k, 0.016 * p.k, 0.005 * p.k, S2.hb === 'yellow' ? (on ? '#e8c21c' : '#9a7a10') : cabShade('#1a1a1c')); }
  } else if (S2.hb === 'button') {
    const p = cabPoint(E, H0, E.u + 0.12, 0.08, conTop + 0.005);
    if (p) rrect(p.x - 0.012 * p.k, p.y - 0.008 * p.k, 0.024 * p.k, 0.016 * p.k, 0.004 * p.k, on ? '#c4161c' : '#2a2a2e');
  }
}
