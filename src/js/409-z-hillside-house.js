/* ---------- Story mode: the hillside house ----------
   A midcentury house on a rocky forest hillside near Cedar Hollow: twelve cars, a workshop and a battery room, bought for
   $120,000. Stage one: the whole place outside, and the garage, workshop and battery room inside (the house itself is not
   walked in yet; the plan for that is in notes/story-mode.md).
   Everything is laid out from the design model, which is in FEET: x along the house, y up the hill, z up, the ground at 17.
   HH turns its numbers into this pad's frame and HX, HY into the room's, so a figure from the model can be used as it is.
   Both of the game's frames run the other way round from the model's (facing the building, u and x grow to the LEFT), so x is
   flipped here, once. Never flip it anywhere else, or the house comes out a mirror image.
   The land is the place's own (hhLand, asked by 408's padElev): a mossy bank up from the road, a level terrace the house
   stands on, the hill behind it and the creek's bed. Buildings are drawn in a frame at the terrace's height (cp.zb), so
   nothing bends with the slope.
   How much is drawn: hhLite 0 everything, 1 the Low setting, 2 Classic (which paints every box again each frame). */

const HH = {u: x => (1 - x) * 0.3048, v: y => 28.05 + y * 0.3048, z: z => (z - 17) * 0.3048};
const HX = x => (106.5 - x) * 0.3048, HY = y => y * 0.3048;   // the garage's own feet (its front left corner inside is 0, 0)
const HC = {conc: '#a19d95', wood: '#7c5638', dark: '#4a3020', beam: '#5d3e28', teak: '#85603f', roof: '#24272a', pv: '#14233f', glass: '#2b4252', lit: '#f1d9a8',
  rock: ['#4a4d50', '#5a5e60', '#6a6d6c', '#53575a'], moss: '#4f6518', moss2: '#61752a', stone: '#6a6a66', steel: '#1d2022', water: '#4d6561', foam: '#c4d1cf', lamp: '#ffe6c4', axe: '#dc4000', walnut: '#5e3820'};
const hhLite = () => SETTINGS.renderer === 'classic' || !glsOn() ? 2 : LOWG() ? 1 : 0;

// ---- The garage entry, and the rows other files keep for each garage
S3_GARAGES.hill = {name: 'The hillside house', word: 'house', cars: 12, bikes: 4, price: 120000, tools: ['hand', 'jack', 'tire', 'air', 'laptop', 'weld', 'spray', 'hoist', 'lift'], where: 'in the big trees past Cedar Hollow, on the road to the mountain pass',
  what: 'A glass and timber house on a mossy hillside by a creek, under a roof of solar panels. Twelve spaces, a full workshop with two lifts, and a battery room that runs it all.'};
ST_OUT.hill = 'Outside the hillside house'; ST_ROOF.hill = 4.27; DC_XY.hill = [1898, 1569];
S3_GT_AT.hill = {L: HX(0), W: HY(66), own: true, at: {laptop: ['B', 6.3, {z: 1.36}], air: ['L', 13.1, {on: 3.28}], spray: ['L', 14.6, {on: 3.28}], weld: ['R', 7.9, {on: 12.2}], hoist: ['R', 6.5, {on: 12.2}], tire: ['L', 16.1, {on: 3.28, bal: ['L', 17.4]}]},
  has: {hand: [7.8, 19.4, 1.3], jack: [7.4, 11.6, 0.2]}};

// ---- The land
const HH_UP = 4, HH_CREEK = -35.8;   // how high the terrace stands over the road, and where the creek runs (u)
const hhCreekU = v => HH_CREEK + 0.8 * Math.sin(v / 6.5) * smooth01(6, 14, Math.abs(v - 40));   // (straight past the wheel)
const hhWave = (u, v) => Math.sin(u / 4.7 + 1.3 * Math.sin(v / 6.1)) * Math.cos(v / 3.9 + u / 11);
// The height at (u, v), z the road's own height there. Asked for every bit of ground near the place, so it is only a few steps
function hhLand(u, v, z) {
  const k = clamp((v - 5) / 25.5, 0, 1), ramp = (k + smooth01(0, 1, k)) / 2;   // the drive: an even climb
  const side = smooth01(4.9, 9, Math.abs(u - 25)), bank = smooth01(14.5, 29.7, v);
  let h = HH_UP * (ramp + (bank - ramp) * side);
  if (v > 9 && v < 29 && side > 0) h += 0.4 * hhWave(u, v) * side * smooth01(9, 14, v) * smooth01(29, 25, v);
  if (v > 50) {   // the hill behind, over the garage's back wall, round the turning circle, and higher over the creek
    const g = smooth01(3, 8, u), c = smooth01(-28, -33, u), t = smooth01(55.6 - 3.4 * g + 1.5 * c, 68 - 4.4 * g - 5 * c, v);
    h += t * (4.7 + 1.5 * c + 0.5 * hhWave(u, v) * smooth01(64, 70, v) + 0.04 * Math.max(0, v - 68));
  }
  const d = Math.abs(u - hhCreekU(v));
  if (d < 3.6 && v > 7) h -= 0.6 * (1 - smooth01(1.9, 3.6, d)) * smooth01(7, 10, v);
  return z + h;
}
// Its paint: the drive in from the road, the yard before the garage, the lane behind the house and the turning circle, then moss
const hhDrive = (u, v) => {
  const x = 1 - u / 0.3048, y = (v - 28.05) / 0.3048, r = Math.hypot(x - 52, y - 67);
  if (r < 8.5) return 0;
  if (r < 21.5 || x > -124 && x < -15 && y > 14 && y < 51 || Math.abs(x + 81) < 15 + Math.max(0, 9.5 - v) * 2.2 && y < 15 || x > -25 && x < 40 && y > 41 && y < 62) return 1;
  return x > 2 && x < 34 && y > 62 && y < 90 || x > -10 && x < 3 && y > 62 && y < 84 ? 2 : 0;
};
const hhSurf = (u, v) => {
  const s = hhDrive(u, v); if (s) return s;
  if (v < 7.4) return 0;   // (the road's shoulder keeps its own)
  const n = Math.sin(u * 1.7 + 2 * Math.sin(v * 0.9)) * Math.sin(v * 1.3 + 1.7 * Math.sin(u * 0.7)), e = Math.min(48 - Math.abs(u), 88 - v, (v - 7) * 2);
  if (e < 7 + 5 * n) return 0;   // (a ragged edge, into the country's own grass)
  return Math.abs(u - hhCreekU(v)) < 2.5 ? 32 : n > 0.62 ? 32 : n > -0.05 ? 30 : 31;
};
S3_PLACES.push({id: 'hill', gar: 'hill', name: 'The hillside house', ends: ['cedar', 'pass'], t: 0.27, side: 1, w: 96, d: 84, lot: [], surf: hhSurf, land: hhLand, build: P => {
  P.zt = (P.z0 + P.z1) / 2 + HH_UP; P.land = (u, v, z) => hhLand(u, v, z + ((P.z0 + P.z1) / 2 - z) * smooth01(14, 29, v));   // (the road falls a little along the front: the terrace is level)
  P.cpz = Object.assign({}, P.cp, {zb: P.zt}); P.bake = hhBake; P.items = hhItems;
  P.box = {u0: 22.2, u1: 28.6, v0: 35.6, v1: 42.6};   // (the yellow box is at the garage's main door, not at u 0)
  const b = (x0, x1, y0, y1) => [HH.u(x1), HH.u(x0), HH.v(y0), HH.v(y1), 4, HC.conc, HC.roof, 'own'];   // (solid here; drawn below)
  return [b(-124, -25.5, 50, 116.5), b(-25.5, -15.4, 61.8, 82.6), b(-15, 97, -8.2, 6), b(-14, 40, 6, 38), b(40, 64, 20, 38), b(64, 96, 6, 38), b(38, 66, -6, 20), b(97.6, 103.4, 35.5, 45.5),
    b(104, 126, 20, 106), b(7, 31, 84.3, 88.2), b(7, 8.8, 74, 84), b(29.2, 31, 74, 84), b(-4.8, 4.8, 70, 84), b(38.4, 40.8, 38, 48.2), b(63.2, 65.6, 38, 48.2), b(38, 41.2, 56.5, 59.5),
    b(62.8, 66, 56.5, 59.5), b(46, 58, 61, 73), b(-125, -97, 11.4, 12), b(-65, -16, 11.4, 12)];
}});
S3_GAR_SIGN.hill = [18, 9];
S3_GAR_DRAW.hill = () => {};   // (the place draws itself: hhBake and hhItems)

// ---- The forest: the game's own trees, tall, behind the house and down both sides. Every other one is left out on Low and Classic
function hhTrees(list) {
  const P = (s3PadsOf() || []).find(q => q.id === 'hill'); if (!P) return list;
  const rnd = seeded(4107), own = [];
  const put = (u, v, pine, h, o) => { const [x, y] = s3World(P, u, v), t = Object.assign(makeTree(x, y, pine, rnd, {h}), o && o(h)); own.push(t); t.lite = own.length % 2 === 0; };
  const big = h => ({r: 1.9 + h * 0.07 + rnd() * 0.5, trunk: h * (0.13 + rnd() * 0.08), tr: 0.3 + h * 0.012, rgb: [[46, 76, 44], [40, 68, 42], [56, 84, 42], [38, 62, 44]][Math.floor(rnd() * 4)], trunkRgb: [84, 66, 48]});
  for (let k = 0; k < 900 && own.length < 96; k++) {
    const u = (rnd() - 0.5) * 128, v = 9 + rnd() * 96, a = Math.abs(u), top = u > 3 ? 67 : 69;
    if (a < 42.5 && v < top || Math.abs(u - hhCreekU(v)) < 4.5 || a < 50 && v < 14 || a > 50 && v < 12) continue;
    const [x, y] = s3World(P, u, v);
    if (own.some(t => Math.hypot(t.cx - x, t.cy - y) < 4.4) || nearLink(x, y, 6) || s3VenueNear(x, y, 7)) continue;
    put(u, v, true, 15 + rnd() * 13, big);
  }
  // mossy maples, low and bright, at the edges of the clearing
  for (const [u, v] of [[40.5, 50], [-30.5, 60], [-45, 26], [3.4, 59.5], [41, 19], [-24.5, 60.5]]) { put(u, v, false, 8.5, () => ({mossy: true, rgb: [126, 142, 52], trunkRgb: [92, 100, 46]})); own[own.length - 1].lite = false; }
  return list.concat(own);
}

// ---- Drawing. hhKit: the tools, all in the model's feet, over the terrace. B: the scenery's mesh builder, or none on Classic
function hhKit(P, B) {
  const {u, v, z} = HH, cp = P.cpz, lite = hhLite(), C = HC;
  const H = (x0, x1, y0, y1, z0, z1, c, top, end) => drawBox(cp, u(x1), u(x0), v(y0), v(y1), z(z0), z(z1), c, top || c, end || c);
  // a box turned round its middle: a and b its half sizes in meters, t the turn; zb: what its heights are measured from
  const turn = (x, y, t, a, b, z0, z1, c, top, out = 0, zb = P.zt) => { const q = s3World(P, u(x), v(y)), hx = P.hx * Math.cos(t) - P.hy * Math.sin(t), hy = P.hy * Math.cos(t) + P.hx * Math.sin(t); drawBox({x: q[0], y: q[1], hx, hy, zb}, out - a, out + a, -b, b, z0, z1, c, top || c, c); };
  const disc = (x, y, r, z0, z1, c, top) => { const n = lite ? 3 : 6, w = Math.PI / n / 2; for (let k = 0; k < n; k++) turn(x, y, k * Math.PI / n, r * 0.3048 * Math.cos(w), r * 0.3048 * Math.sin(w), z(z0), z(z1), c, top); };   // (six boxes make a twelve-sided one)
  const q0 = s3Local(P, CAMX, CAMY), ex = 1 - q0.u / 0.3048, ey = (q0.v - 28.05) / 0.3048, see = (y, s = -1) => lite < 2 || (ey - y) * s > 0;   // (Classic paints in order, so a front's doors and windows only when looking at that front)
  const pt = (x, y, h) => { const q = s3World(P, u(x), v(y)); return [q[0], q[1], P.zt + z(h)]; };
  const face = (pts, c, k = 1, alpha) => { const q = glsCol(c).map(a => Math.min(255, a * k)), W = pts.map(p => pt(...p)); if (B) B.poly(W, q, alpha); else { const S2 = W.map(p => projZ(...p)); if (S2.every(Boolean)) polyFill(S2, `rgb(${q[0] | 0},${q[1] | 0},${q[2] | 0})`); } };   // (a flat face, lit k)
  // a roof with its ridge along y: two slopes of solar panels, wood under them, a timber edge, and a gable end filled at ya
  const gable = (x, w, y0, y1, zl, zh, ends) => {
    const end = () => { for (const [y, w2, z0, c, k, s = -1] of ends) if (see(y, s)) { const h = z0 + (zh - zl) * w2 / w - 0.3; face([[x - w2, y, z0], [x + w2, y, z0], [x, y, h]], c, k); } };
    if (lite === 2) end();
    for (const s of ex > x ? [-1, 1] : [1, -1]) {
      const q = (a, h) => [x + s * w * (1 - a), zl + (zh - zl) * a + h], [xa, za] = q(0, 0.5), [xb, zb] = q(1, 0.5), lit = s > 0 ? 1.25 : 1;
      face([[xa, y0, za - 0.55], [xb, y0, zb - 0.55], [xb, y1, zb - 0.55], [xa, y1, za - 0.55]], C.wood, 0.95); face([[xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]], C.pv, lit);
      for (const y of [y0, y1]) face([[xa, y, za + 0.1], [xb, y, zb + 0.1], [xb, y, zb - 1], [xa, y, za - 1]], C.beam, 1.1);
      face([[xa, y0, za + 0.1], [xa, y1, za + 0.1], [xa, y1, za - 1], [xa, y0, za - 1]], C.beam, 0.9);
      if (!lite) { for (let i = 1; i < 6; i++) { const [xi, zi] = q(i / 6, 0.56), [xj, zj] = q(i / 6 + 0.008, 0.56); face([[xi, y0, zi], [xj, y0, zj], [xj, y1, zj], [xi, y1, zi]], '#7f8a94'); } for (let y = y0 + 3.45; y < y1 - 1; y += 3.45) { const [xi, zi] = q(0, 0.56), [xj, zj] = q(1, 0.56); face([[xi, y, zi], [xj, y, zj], [xj, y + 0.1, zj], [xi, y + 0.1, zi]], '#7f8a94'); } }
    }
    if (lite < 2) end();
  };
  // one bay of a glass front, seen into: the back wall, a lit timber ceiling, the floor, something in the room, the pane. s: which way it looks
  const bay = (x0, x1, y, z0, z1, wall, thing, s = -1) => {
    if (!see(y, s)) return; const L = (o, a, b, c, d, col) => face([[a, y + s * o, c], [b, y + s * o, c], [b, y + s * o, d], [a, y + s * o, d]], col), w = x1 - x0, h = z1 - z0;
    L(0.02, x0, x1, z0, z1, wall); L(0.04, x0, x1, z1 - h * 0.13, z1, '#c07a42'); L(0.04, x0, x1, z0, z0 + h * 0.07, '#8f6038'); if (lite === 2) return;
    if (thing === 'bed') { L(0.05, x0 + w * 0.2, x0 + w * 0.8, z0 + h * 0.06, z0 + h * 0.24, '#f0e9da'); L(0.06, x0 + w * 0.2, x0 + w * 0.55, z0 + h * 0.06, z0 + h * 0.22, '#1f6f73'); L(0.045, x0 + w * 0.17, x0 + w * 0.83, z0 + h * 0.24, z0 + h * 0.42, C.walnut); }
    if (thing === 'table') { L(0.05, x0 + w * 0.1, x0 + w * 0.9, z0 + h * 0.24, z0 + h * 0.29, C.walnut); for (const a of [0.2, 0.45, 0.7]) L(0.06, x0 + w * a, x0 + w * (a + 0.12), z0 + h * 0.07, z0 + h * 0.36, '#c9531f'); }
    if (thing === 'shelf') for (const a of [0.3, 0.5, 0.7]) L(0.05, x0 + w * 0.1, x0 + w * 0.9, z0 + h * a, z0 + h * a + 0.25, C.walnut);
    if (thing) { const c = x0 + w * 0.5, q = z0 + h * 0.72; L(0.07, c - 0.5, c + 0.5, q - 0.5, q + 0.5, '#fff3dc'); L(0.07, c - 0.05, c + 0.05, q + 0.5, z1, C.steel); }
    if (B && !lite) { const a = y + s * 0.1; face([[x0, a, z0], [x1, a, z0], [x1, a, z1], [x0, a, z1]], [112, 138, 146], 1, 46); }
  };
  return {H, turn, disc, pt, face, gable, bay, see, ex, ey, lite, B, P, C, rnd: seeded(4107)};
}
// The place, in parts: [where it stands (model x, y), how to draw it]. On the graphics chip they are baked one after another;
// Classic sorts them by distance and sorts each one's boxes
const HH_PARTS = [
  [-75, 62, ({H, face, see, C, lite, rnd}) => {   // the garage: concrete, built into the hill, two wide doors of timber and glass, high windows, the workshop's door
    const g = -122, fy = 49.9;
    H(g - 2, g + 96.6, fy, 90, 15, 33.1, C.conc, C.moss); if (lite < 2) face([[g - 2, 90, 33.12], [g + 96.6, 90, 33.12], [g + 96.6, 117, 33.3], [g - 2, 117, 33.3]], C.moss);
    H(g - 2.2, g + 96.8, fy - 0.35, fy + 1.2, 33.1, 34.2, C.rock[1], C.moss); H(g - 2.2, g - 1, fy, 112, 33.1, 34.2, C.rock[1], C.moss); H(g + 95.6, g + 96.8, fy, 112, 33.1, 34.2, C.rock[1], C.moss);
    if (!see(fy)) return;
    const door = (x0, x1, n, rows) => { H(x0, x1, fy - 0.3, fy, 17, 27.5, C.lit); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; H(x - 0.22, x + 0.22, fy - 0.6, fy, 17, 27.5, C.wood); } for (let i = 0; i <= rows; i++) H(x0, x1, fy - 0.55, fy, 17.1 + 10 * i / rows, 17.5 + 10 * i / rows, C.beam); };
    door(g + 20, g + 32.7, 4, 4); door(g + 33.3, g + 45.8, 4, 4); door(g + 70, g + 84, 5, 4); door(g + 86.6, g + 92.9, 2, 1);
    for (const [a, b] of [[3, 17], [49, 63]]) { H(g + a, g + b, fy - 0.25, fy, 25.2, 28.7, C.glass); for (let i = 0; i <= 4; i++) H(g + a + (b - a) * i / 4 - 0.12, g + a + (b - a) * i / 4 + 0.12, fy - 0.4, fy, 25.2, 28.7, C.steel); }
    H(g + 19, g + 47, fy - 3.2, fy, 27.9, 28.3, C.teak); H(g + 69, g + 94, fy - 3.2, fy, 27.9, 28.3, C.teak);
    for (const x of [18.6, 47.6, 68.4]) H(g + x - 0.3, g + x + 0.3, fy - 0.9, fy - 0.3, 23.8, 25.2, C.lamp);
    if (!lite) for (const x of [63.6, -1]) { H(g + x, g + x + 3.2, fy - 1.9, fy - 0.5, 18, 22.8, '#e9e6de'); H(g + x + 0.5, g + x + 2.4, fy - 2, fy - 1.9, 18.6, 20.2, '#17191a'); H(g + x + 0.5, g + x + 2.4, fy - 2, fy - 1.9, 20.7, 22.3, '#17191a'); }   // the heat pump's two outdoor units
  }],
  [-20, 71, ({H, see, C, lite}) => {   // the battery room, jutting out toward the house: a glass front and its own solar roof
    H(-25.5, -15.4, 61.8, 82.6, 16, 28.4, C.conc); if (see(61.5)) { H(-25.6, -14.9, 61.5, 61.8, 17.3, 28.2, C.lit); for (const x of [-25.5, -22.1, -18.7, -15.1]) H(x - 0.16, x + 0.16, 61.2, 61.8, 17, 28.2, C.steel); H(-25.6, -15, 61.2, 61.8, 25.3, 25.6, C.steel); }
    if (!lite) for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) H(-21.9 + r * 3.3, -19 + r * 3.3, 61.4, 61.5, 18 + i * 1.15, 18.8 + i * 1.15, '#dfe4e4');
    H(-25.8, -13.3, 58.5, 83, 28.2, 29.3, C.conc, C.pv); H(-25.8, -13.2, 58.4, 58.6, 28.15, 29.6, C.teak);
  }],
  [13, 22, ({H, bay, see, C, lite, rnd}) => {   // the bedroom wing: glass between timber posts under a flat solar roof, cedar at the back, the deck out over the bank
    const xs = [-14, -6, 2, 14.7, 27.3, 40], cream = '#dcd2be', warm = '#a5683c';
    H(-14, 40, 6, 38, 15, 28.7, C.wood); xs.slice(1).forEach((x, i) => bay(xs[i], x, 5.9, 18.2, 28, i % 2 ? warm : cream, i ? 'bed' : 'shelf')); if (see(5.3)) { for (const x of xs) H(x - 0.3, x + 0.3, 5.3, 6, 18, 28.7, C.beam); H(-14, 40, 5.5, 6, 17.9, 18.35, C.beam); }
    if (see(38.1, 1)) H(-14, 30, 38, 38.15, 26, 28, C.glass); H(40, 64, 20, 38, 15, 28.7, C.wood); if (lite < 2) H(-14.3, -14, 6, 14, 18, 28, C.glass);
    if (!lite) for (let x = -13; x < 29; x += 1.4) H(x, x + 1.1, 38.3, 40, 17, 22.6, rnd() < 0.5 ? '#5c4630' : '#6b5238', '#4b3926', '#b98d57');   // firewood under the back eaves
    for (const [x0, x1, y0, y1] of [[-19, 30.2, -3, 41], [30.2, 38, -3, 28.4], [38, 66, 21.6, 33.5]]) { H(x0, x1, y0, y1, 28.7, 29.9, C.beam, C.roof); H(x0 + 0.3, x1 - 0.3, y0 + 0.4, y1 - 0.4, 29.9, 30.2, C.pv); if (!lite) { for (let x = x0 + 4; x < x1 - 1; x += 3.45) H(x - 0.06, x + 0.06, y0 + 0.4, y1 - 0.4, 30.2, 30.23, '#7f8a94'); for (let y = y0 + 5.5; y < y1 - 1; y += 5.5) H(x0 + 0.3, x1 - 0.3, y - 0.06, y + 0.06, 30.2, 30.23, '#7f8a94'); } }
    H(29, 41, 45.3, 46.7, 17, 26, C.stone, C.moss); H(28.7, 30.1, 38.2, 46, 17, 26, C.stone, C.moss);   // the fern garden's wall
  }],
  [13, -3, k => hhDeck(k, -15, 39.4)], [81, -3, k => hhDeck(k, 64.6, 97)],
  [81, 22, ({H, gable, bay, see, ex, C, lite, rnd}) => {   // the east wing, under a gable: dining and kitchen, glass to the ridge
    const xs = [64, 72.5, 81, 89.5, 96], warm = '#a5683c';
    H(64, 96, 6, 38, 15, 28, C.wood); xs.slice(1).forEach((x, i) => bay(xs[i], x, 5.9, 18.2, 28, warm, i % 2 ? 'table' : i ? 'shelf' : 'table')); if (see(5.3)) { for (const x of xs) H(x - 0.3, x + 0.3, 5.3, 6, 18, 28.4, C.beam); H(64, 96, 5.5, 6, 17.9, 18.35, C.beam); H(64, 96, 5.4, 6, 27.8, 28.3, C.beam); }
    if (lite < 2 || ex > 96.4) { H(95.9, 96.2, 7, 36.5, 18, 28, C.glass); for (const y of [12, 18, 24, 30.5, 36.5]) H(95.9, 96.4, y - 0.25, y + 0.25, 18, 28, C.beam); } if (see(38.1, 1)) H(64.5, 96, 38, 38.15, 26, 28, C.glass);
    if (!lite) for (let x = 65.5; x < 95; x += 1.4) H(x, x + 1.1, 38.3, 40, 17, 22.6, rnd() < 0.5 ? '#5c4630' : '#6b5238', '#4b3926', '#b98d57');
    gable(81, 19, -6, 42, 27.7, 34.7, [[5.8, 16, 28.2, '#b06a38', 1.05], [38, 16, 28, C.wood, 1, 1]]); if (lite < 2) for (const x of [73, 81, 89]) H(x - 0.25, x + 0.25, 5.4, 5.75, 28, 28 + (16 - Math.abs(x - 81)) * 0.37 - 0.4, C.beam);
  }],
  [52, 8, ({turn, disc, face, ex, ey, C, lite}) => {   // the round room: twelve sides of glass on a stone foot, a solar roof rising to a skylight, the teal bench inside
    const r = 13 * 0.3048, z = HH.z, c = Math.cos(Math.PI / 12), at = (k, R, h) => { const a = (k + 0.5) * Math.PI / 6; return [52 + Math.cos(a) * R, 8 + Math.sin(a) * R, h]; }; disc(52, 8, 13.9, 6, 18, C.stone);
    // (Classic: the far sides first, and not the ones that look away)
    const ks = Array.from({length: 12}, (_, k) => k), dk = k => (ex - 52) * Math.cos(k * Math.PI / 6) + (ey - 8) * Math.sin(k * Math.PI / 6); if (lite === 2) ks.sort((a, b) => dk(a) - dk(b));
    for (const k of ks) {
      if (lite === 2 && dk(k) < 12.9) continue;
      const q = (R, z0, z1, col, l) => face([at(k - 1, R, z0), at(k, R, z0), at(k, R, z1), at(k - 1, R, z1)], col, l);
      q(12.9, 18, 32.4, k % 3 ? '#8a5a38' : '#5c6f76'); q(12.95, 29.6, 32.4, '#c07a42'); q(13, 18, 19.6, '#1f6f73'); q(13.02, 19.6, 20.1, k % 2 ? '#c9531f' : '#d09a24');
      if (lite < 2 && k % 2) { const A = at(k - 1, 13.05, 27), D = at(k, 13.05, 27), m = [(A[0] + D[0]) / 2, (A[1] + D[1]) / 2], e = [(D[0] - A[0]) * 0.09, (D[1] - A[1]) * 0.09]; face([[m[0] - e[0], m[1] - e[1], 25.9], [m[0] + e[0], m[1] + e[1], 25.9], [m[0] + e[0], m[1] + e[1], 27.1], [m[0] - e[0], m[1] - e[1], 27.1]], '#fff3dc'); }
      turn(52, 8, k * Math.PI / 6 + Math.PI / 12, 0.11, 0.11, z(18), z(32.6), C.beam, C.beam, r); if (lite < 2) { turn(52, 8, k * Math.PI / 6, 0.07, r * 0.268, z(27.9), z(28.4), C.beam, C.beam, r * 0.966); turn(52, 8, k * Math.PI / 6, 0.07, r * 0.268, z(18), z(18.4), C.beam, C.beam, r * 0.966); }
    }
    disc(52, 8, 16.4, 32.4, 33.5, C.beam);
    for (const k of ks) { const a = k * Math.PI / 6; face([at(k - 1, 16.2, 33.5), at(k, 16.2, 33.5), at(k, 3, 37.5), at(k - 1, 3, 37.5)], C.pv, 1 + 0.28 * Math.cos(a + 0.6)); if (!lite) { const p = at(k, 16.2, 33.56), q = at(k, 3, 37.56); face([[p[0] - 0.07, p[1] - 0.07, p[2]], [p[0] + 0.07, p[1] + 0.07, p[2]], [q[0] + 0.05, q[1] + 0.05, q[2]], [q[0] - 0.05, q[1] - 0.05, q[2]]], '#7f8a94'); } }
    disc(52, 8, 3.1, 37.2, 38.6, C.lit); disc(52, 8, 3.5, 38.6, 39, C.beam, C.glass);
  }],
  [52, 48, ({H, disc, gable, C, lite}) => {   // the grand entrance, round the back: a tall timber gable on stone piers, glass and two high doors
    H(41, 63, 37.6, 38.15, 18, 36, C.lit); for (const x of [41, 44.2, 47.2, 56.8, 59.8, 63]) H(x - 0.28, x + 0.28, 38, 38.5, 18, 35.4, C.beam); for (const q of [30, 33.2]) H(41, 63, 38, 38.5, q, q + 0.5, C.beam);
    H(47.5, 51.9, 38, 38.45, 18, 29.9, C.walnut); H(52.1, 56.5, 38, 38.45, 18, 29.9, C.walnut); for (const x of [51.3, 52.7]) H(x - 0.1, x + 0.1, 38.4, 38.7, 19.6, 27.6, '#c49a45');
    gable(52, 15, 32.4, 63, 32.3, 39.4, [[38.2, 11, 33, C.lit, 0.95, 1]]);
    for (const x of [39.6, 64.4]) { H(x - 1, x + 1, 38.2, 48, 17, 30.6, C.stone); H(x - 1.5, x + 1.5, 56.5, 59.5, 17, 21.5, C.stone); for (const q of [-0.8, 0.8]) H(x + q - 0.38, x + q + 0.38, 57.6, 58.4, 21.5, 31, C.beam); }
    for (const y of [47.5, 58]) H(38.6, 65.4, y - 0.35, y + 0.35, 30.6, 31.7, C.beam); H(40, 64, 38, 47, 17, 17.95, '#2f3436'); H(38.5, 65.5, 47, 48.5, 17, 17.6, '#2f3436'); H(37.6, 66.4, 48.5, 50, 17, 17.3, '#2f3436');
    if (!lite) for (const x of [44.5, 59.5]) { disc(x, 43.5, 1, 27.4, 29, C.lamp); disc(x, 45.2, 1.2, 17.95, 19.9, '#1f6f73'); disc(x, 45.2, 1.1, 19.9, 21.3, C.moss2); }
  }],
  [52, 67, ({H, disc, C, lite}) => {   // the turning circle's planted middle, and lamps round it
    disc(52, 67, 8.5, 16.5, 17.9, C.stone); disc(52, 67, 7.8, 17.9, 18.2, C.moss); if (lite === 2) return;
    for (let a = -36; a < 260; a += 16.5) { const r = a * Math.PI / 180, x = 52 + 22.2 * Math.cos(r), y = 67 + 22.2 * Math.sin(r); if (y < 62 || x < 36 && y < 74) continue; H(x - 0.25, x + 0.25, y - 0.25, y + 0.25, 16, 19.3, '#17181a'); H(x - 0.24, x + 0.24, y - 0.24, y + 0.24, 19.3, 19.9, C.lamp); }
  }],
  [104, 50, ({H, C, lite}) => {   // the wheelhouse, the wheel's pier, and the timber flume from the top of the falls. (The wheel turns: hhWheel)
    const wy = 38, wz = 26.3; H(97.6, 103.4, 35.5, 45.5, 15, 26, C.wood); H(96.8, 104.4, 34.6, 46.4, 26, 26.6, C.roof, C.pv); H(99, 102, 35.3, 35.5, 18.5, 23, C.lit); H(110.6, 112.2, wy - 1.3, wy + 1.3, 13, wz - 0.4, C.stone);
    H(106.2, 109.8, 39, 104, 35.9, 36.2, '#4d3a28', C.water); for (const x of [106, 109.8]) H(x, x + 0.25, 39, 104, 36, 37.2, '#4d3a28'); for (const y of [46, 56, 66, 76, 88]) for (const x of [105.6, 110]) H(x, x + 0.5, y - 0.25, y + 0.25, 14, 36, '#4d3a28');
    H(106.3, 109.7, 38.2, 39, 34.6, 36.1, C.foam);
  }],
  [19, 81, ({H, disc, C, lite, rnd}) => {   // the wood shed: split wood on three sides, the axe wall at the back, chopping blocks. The Wood Bullet by itself in the middle
    const sr = y => 31.2 - (y - 73) * 3.7 / 15, n = lite ? 2 : 6;
    H(7, 31, 87.8, 88.1, 17, 27, '#43342a'); for (const x of [7, 31]) for (const y of [73, 88]) H(x - 0.38, x + 0.38, y - 0.38, y + 0.38, 16, sr(y) - 0.5, C.beam);
    for (let i = 0; i < n; i++) { const d = 19.2 / n, y = 69.7 + i * d; H(5.4, 32.2, y, y + d + 0.05, sr(y + d / 2), sr(y + d / 2) + 1.15, C.beam, C.pv); }
    if (lite) { for (const x of [7.3, 29.3]) H(x, x + 1.4, 74.4, 84, 17, 23, '#a17a4c'); H(9, 29, 86.2, 87.6, 17, 19, '#a17a4c'); }
    else { for (const x of [7.3, 29.3]) for (let y = 74.4; y < 84; y += 1.1) for (let k = 0; k < 6; k++) H(x, x + 1.4, y, y + 0.95, 17.3 + k, 18.2 + k, rnd() < 0.6 ? '#b98d57' : '#8a6a44'); for (let x = 9; x < 29; x += 1.1) H(x, x + 0.95, 86.2, 87.6, 17.3, 19, rnd() < 0.6 ? '#b98d57' : '#8a6a44'); }
    H(9, 29, 86.2, 87.7, 19.1, 19.3, C.teak); if (lite === 2) return;
    for (let i = 0; i < 9; i++) for (const [x0, q, c] of [[9.4, 25.6, C.axe], [9.4, 22.6, C.axe], [21, 25.6, '#a87443'], [21, 22.6, '#8a5a31']]) { if (lite && i % 2) continue; const x = x0 + i * 0.82; H(x - 0.06, x + 0.06, 87.6, 87.75, q - 2.3, q, i % 3 === 2 && c === C.axe ? '#121314' : c); H(x - 0.3, x + 0.3, 87.55, 87.75, q - 0.1, q + 0.35, '#3a3937'); }
    H(17.2, 19.4, 87.55, 87.75, 20.6, 26.6, '#8a6038'); H(18.2, 18.4, 87.4, 87.55, 21, 25.4, '#c49258'); H(17.7, 18.9, 87.35, 87.55, 25.2, 26, '#26282a');
    disc(15.5, 78.5, 1.25, 17, 18.8, '#b98d57'); disc(23.2, 79.3, 1.05, 17, 18.6, '#b98d57'); H(15.3, 15.5, 78.4, 78.6, 18.8, 20.9, C.axe);
  }],
  [-3, 76, ({H, disc, C}) => {   // the wood-gas generator by it, behind a stone fire wall, under its own roof
    H(3.4, 4.8, 70, 84, 16, 25, C.stone); for (const x of [-8.7, 1]) for (const y of [70.3, 81.7]) H(x - 0.28, x + 0.28, y - 0.28, y + 0.28, 16, 28.6, C.beam); H(-10, 2.3, 68.8, 83.2, 28.6, 29.3, C.beam, C.pv);
    H(-4.6, 0.6, 73, 78.6, 17, 17.6, C.steel); disc(-3.3, 76.6, 1.1, 17.6, 21.8, '#b9bdbf'); disc(-3.3, 76.6, 1.5, 21.8, 25.3, '#3b4146'); disc(-0.7, 77.3, 0.75, 17.6, 21.3, '#3b4146'); H(-2.6, 0.3, 73.5, 75.6, 17.7, 19.9, '#1f6f73'); H(-0.1, 0.1, 75.2, 75.4, 19.9, 30.6, '#17181a');
    H(-9.2, -5.4, 77.2, 81.8, 17, 20.8, C.wood, '#d3a970');
  }],
  [30, 20, ({H, C}) => { for (const [x, y, h] of HH_STACKS) { H(x - 0.35, x + 0.35, y - 0.35, y + 0.35, 29, h, '#17181a'); H(x - 0.6, x + 0.6, y - 0.6, y + 0.6, h + 0.2, h + 0.5, '#17181a'); } }, -14],   // the chimneys (on Classic after the roofs they stand on)
  [-70, 11.7, ({H, C, lite}) => { for (const [a, b] of [[-125, -97], [-65, -16]]) { H(a, b, 11.5, 11.8, 19.8, 20.2, C.steel); if (lite < 2) for (let x = a; x <= b; x += 7) H(x - 0.18, x + 0.18, 11.5, 11.8, 13, 19.8, C.steel); } }]   // the rail along the top of the bank
];
const HH_STACKS = [[-3.3, 26.3, 35], [41.5, 31.5, 35], [73, 20.8, 37], [84.6, 26.4, 37], [40.6, 11.6, 39.6]];
function hhDeck({H, face, C, lite, B}, a, b) {   // a teak deck on posts over the bank, with a glass rail
  H(a, b, -8.2, 6, 16.7, 17.95, C.beam, C.teak); H(a, b, -8.25, -7.9, 21.3, 21.6, C.teak); for (let x = a + 1; x <= b; x += 9) H(x - 0.4, x + 0.4, -7.4, -6.6, 4, 16.8, C.beam);
  if (lite === 2) return; for (let x = a + 0.3; x <= b; x += 6) H(x - 0.1, x + 0.1, -8.1, -7.9, 17.9, 21.4, C.steel);
  if (lite) return; for (let y = -6.6; y < 5; y += 1.6) H(a, b, y, y + 0.08, 17.95, 17.97, '#6b4a30'); if (B) face([[a, -8, 18], [b, -8, 18], [b, -8, 21.3], [a, -8, 21.3]], [170, 196, 200], 1, 40);
}
// A mossy boulder: gray at the foot, green over the top
function hhRock(out, x, y, z, r, h, rnd, moss) {
  const t = rnd() * 6, g = 84 + rnd() * 26, k = 0.8 + rnd() * 0.3, m = moss ? [78 * k, 98 * k, 38 * k] : [g, g * 1.02, g], n = 6;
  const ox = (rnd() - 0.5) * r * 0.4, oy = (rnd() - 0.5) * r * 0.4; offCone(out, x, y, z - 0.6, z + h * 0.55, r, r * 0.88, n, t, [g, g * 1.02, g], 0.95, x + ox * 0.4, y + oy * 0.4); offCone(out, x + ox * 0.4, y + oy * 0.4, z + h * 0.55, z + h, r * 0.88, r * 0.4, n, t, m, 1, x + ox, y + oy, true);
}
// The steps the creek comes down in, from the top of the falls to the culvert by the road: [u, v of its upper end, length, height]
function hhCreek(P) {
  if (P.creek) return P.creek;
  const out = [], at = (u, v) => P.land(u, v, P.z0 + (P.z1 - P.z0) * (u / P.w + 0.5)); let last = 1e9;
  for (let v = 86; v > 8.6; v -= 2) { const u = hhCreekU(v - 1); last = Math.min(last, Math.max(at(u, v), at(u, v - 1), at(u, v - 2)) + 0.28); out.push([u, v, 2, last]); }   // (each step clear of the ground all along it: its front edge falls)
  return (P.creek = out);
}
function hhWater({C, lite}, P) {
  const L = hhCreek(P), rnd = seeded(31), cp = {x: P.px, y: P.py, hx: P.hx, hy: P.hy, zb: 0}, far = lite === 2 ? 2 : 1; let prev = 1e9;
  L.forEach(([u, v, d, z], i) => {
    if (lite === 2 && i % 2) return;
    drawBox(cp, u - 2.1, u + 2.1, v - d * far, v + 0.06, z - 1, z, C.water, z < prev - 0.25 && i ? '#7f9a97' : C.water, C.water);
    const drop = L[i + far] ? z - L[i + far][3] : 0;
    if (drop > 0.12) { drawBox(cp, u - 1.9, u + 1.9, v - d * far - 0.12, v - d * far + 0.25, z - drop - 0.1, z + 0.04, C.foam, '#dfe9e7', C.foam); if (!lite && drop > 0.5) for (let k = 0; k < 7; k++) { const a = u - 1.8 + k * 0.52; drawBox(cp, a, a + 0.16 + rnd() * 0.14, v - d - 0.15, v - d - 0.1, z - drop, z - rnd() * 0.3, '#eef5f4', '#eef5f4', '#eef5f4'); } }
    if (!lite) for (let k = 0; k < 3; k++) { const a = u - 1.7 + rnd() * 3, e = v - rnd() * 1.6, w = 0.08 + rnd() * 0.22; drawBox(cp, a, a + w, e - 0.4 - rnd() * 0.8, e, z, z + 0.03, '#8fa6a3', '#8fa6a3', '#8fa6a3'); }
    prev = z;
  });
  const q = L[L.length - 1]; drawBox(cp, q[0] - 3, q[0] + 3, 6.6, 7.2, q[3] - 1.6, q[3] + 0.5, C.stone, C.moss, C.stone); drawBox(cp, q[0] - 1.1, q[0] + 1.1, 7.2, 7.24, q[3] - 1, q[3] + 0.2, '#15181a', '#15181a', '#15181a');   // the culvert under the road
}
// On the graphics chip: the parts, then what is round them, in pieces of its own that end sooner than the house does
function hhBake(P, B) {
  const K = hhKit(P, B), {lite} = K, rnd = seeded(4108), at = (u, v) => s3World(P, u, v), put = (L, a = 255) => { for (const f of L) B.poly(f.pts, f.col, a); };
  for (const [, , fn] of HH_PARTS) fn(K);
  const c = at(HH_CREEK, 40); B.obj(c[0], c[1], 300); hhWater(K, P);
  const rock = (u, v, r, h, moss = rnd() < 0.72) => { const [x, y] = at(u, v), L = []; B.obj(x, y, r > 1.1 ? 260 : 150); hhRock(L, x, y, elev(x, y), r, h, rnd, moss); put(L); };
  const free = (u, v, m = 0) => !hhDrive(u, v) && !hhDrive(u + 0.8 + m, v) && !hhDrive(u - 0.8 - m, v) && !hhDrive(u, v + 0.8 + m) && !hhDrive(u, v - 0.8 - m) && Math.abs(u - hhCreekU(v)) > 2.4 && !P.blds.some(b => u > b[0] - 0.4 - m && u < b[1] + 0.4 + m && v > b[2] - 0.4 - m && v < b[3] + 0.4 + m);
  for (let i = 0, v = 84; v > 9; i++, v -= lite ? 2.6 : 1.3) for (const s of [-1, 1]) if (v > 54 || v < 26 || s < 0 || i % 2) rock(hhCreekU(v) + s * (2.5 + rnd() * 0.7), v + rnd() * 0.8, 0.5 + rnd() * (v > 54 ? 1.3 : 0.7), 0.5 + rnd() * (v > 54 ? 1.4 : 0.6));   // along the creek
  for (let i = 0, n = lite ? 26 : 64; i < n; i++) { const u = -44 + rnd() * 86, v = 15 + rnd() * 13; if (free(u, v, 0.6) && v < (Math.abs(u) < 31 ? 25 : 29)) rock(u, v, 0.5 + rnd() * rnd() * 1.9, 0.4 + rnd() * 1.1); }   // the bank
  for (let i = 0, n = lite ? 22 : 52; i < n; i++) { const u = -44 + rnd() * 88, v = (u > 3 ? 64.5 : 57) + rnd() * 16; if (free(u, v, 0.8)) rock(u, v, 0.8 + rnd() * 1.6, 0.7 + rnd() * 1.9); }   // and the hill
  // old giants among them, as in Cedar Hollow
  for (const [u, v, r] of [[43, 57, 1.2], [-42.5, 51, 1.25], [20, 72, 1.3], [-9, 69, 1.2], [-25.5, 67.5, 1.05], [34, 74, 1], [3, 76, 1.35], [45, 21, 1.1], [-44, 15.5, 0.95]]) {
    const [x, y] = at(u, v), z = elev(x, y) - 0.5, h = 27 + rnd() * 10, rot = rnd() * 6, L = [], n = lite ? 5 : 8, T = lite ? 3 : 5, bark = [100 + rnd() * 12, 74, 54], g = [[56, 88, 46], [64, 96, 48], [50, 82, 48]][Math.floor(rnd() * 3)];
    offCone(L, x, y, z, z + 1.7, r * 1.45, r * 1.02, n, rot, [88, 92, 50], 0.9); offCone(L, x, y, z + 1.7, z + h * 0.8, r * 1.02, r * 0.3, n, rot, bark);
    for (let k = 0; k < T; k++) { const zk = z + h * 0.34 + h * 0.66 * k / T, w = (r * 2.4 + 2.2) * (1 - k / T * 0.72); offCone(L, x, y, zk, zk + h * 0.66 / T * 1.55, w, k === T - 1 ? 0.011 : w * 0.24, n, rot + k * 0.5, g, 0.84 + k * 0.08); }
    B.obj(x, y, 330); put(L);
  }
  if (lite) return;
  // ferns on the bank, under the trees, over the garage's roof edge and round the lane
  for (let i = 0, n = 0; i < 1500 && n < 430; i++) {
    const u = -45 + rnd() * 90, v = rnd() < 0.55 ? 12 + rnd() * 16.5 : 54 + rnd() * 24; if (!free(u, v) || (v < 29 && v > 24.5 && Math.abs(u) < 31)) continue;
    const [x, y] = at(u, v), L = [], k = 0.75 + rnd() * 0.55; B.obj(x, y, 140); offTuft(L, x, y, elev(x, y) - 0.04, 7, 1.05 * k, 0.75 * k, 0.15, 0.5, [[70, 112, 44], [84, 124, 48], [58, 98, 42]][n % 3], rnd); put(L); n++;
  }
  for (let i = 0; i < 26; i++) { const x = -122 + rnd() * 94, y = 54 + rnd() * 50, q = K.pt(x, y, 33.1), L = []; B.obj(q[0], q[1], 140); offTuft(L, q[0], q[1], q[2], 6, 0.8, 0.5, 0.13, 0.3, [88, 122, 46], rnd); put(L); }
}
// The water wheel, round its axle: a frame for each of its pieces, turned about the u axis
function hhWheel(P, n) {
  const q = s3World(P, HH.u(108), HH.v(38)), vx = -P.hy, vy = P.hx, oz = P.zt + HH.z(26.3), t = (S.t || 0) * 0.55, keep = RIGID, c1 = '#4d3a28', c2 = '#6d5438', cp = P.cp, w = Math.PI / n;
  try {
    for (let k = 0; k < n; k++) {
      const a = -t + k * 2 * w, c = Math.cos(a), s = Math.sin(a), b = (u0, u1, v0, v1, z0, z1, col) => drawBox(cp, u0, u1, v0, v1, z0, z1, col, col, col);
      RIGID = {ox: q[0], oy: q[1], oz, fx: P.hx, fy: P.hy, fz: 0, rx: vx * c, ry: vy * c, rz: s, ux: -vx * s, uy: -vy * s, uz: c, tb: 0, td: 0, under: true};   // (right: out from the axle; up: the way round)
      for (const e of [-0.6, 0.52]) { b(e, e + 0.08, 2.32, 2.74, -2.56 * Math.tan(w), 2.56 * Math.tan(w), c1); if (k % 2 === 0) b(e, e + 0.08, 0.1, 2.35, -0.08, 0.08, c1); }
      b(-0.55, 0.55, 2.1, 2.72, -0.04, 0.04, c2);
    }
    RIGID = {ox: q[0], oy: q[1], oz, fx: P.hx, fy: P.hy, fz: 0, rx: vx, ry: vy, rz: 0, ux: 0, uy: 0, uz: 1, tb: 0, td: 0, under: true};   // (the axle)
    drawBox(cp, -1.4, 2.6, -0.1, 0.1, -0.1, 0.1, '#17181a', '#17181a', '#17181a');
  } finally { RIGID = keep; }
}
// Each frame: the wheel, smoke from two stoves, mist in the trees; and on Classic all the rest, in parts
function hhItems(P, items, dist, glS, d) {
  const lite = hhLite(), w = s3World(P, HH.u(108), HH.v(38)), dw = dist(w[0], w[1]), t = S.t || 0;
  if (!glS) {
    if (d < 300) { const K = hhKit(P, null), o = s3World(P, HH_CREEK, 32); for (const [x, y, fn, bias] of HH_PARTS) { const q = s3World(P, HH.u(x), HH.v(y)); items.push({d: dist(q[0], q[1]) + (bias || 0), fn: () => fn(K)}); } items.push({d: dist(o[0], o[1]) + 12, fn: () => hhWater(K, P)}); }
    if (dw < 120) items.push({d: dw - 2, fn: () => hhWheel(P, 8)});
    return;
  }
  if (dw < 300) glcItem(items, dw, w[0], w[1], () => hhWheel(P, lite || dw > 110 ? 10 : 16));
  if (d > 260) return;
  for (const [x, y, h] of [HH_STACKS[1], HH_STACKS[2]]) { const q = s3World(P, HH.u(x), HH.v(y)), n = lite ? 4 : 8; for (let i = 0; i < n; i++) { const k = (t / 7 + i / n) % 1; glcDisc(q[0] + k * 2.6 + 0.3 * Math.sin(t * 0.7 + i), q[1] + k * 1.2, P.zt + HH.z(h) + 0.3 + k * 5, 0.25 + k * 1.3, 206, 208, 208, 0.34 * (1 - k) * Math.min(1, k * 8), 0); } }
  if (lite) return;
  for (const [u, v, h, r] of HH_MIST) { const a = u + 3 * Math.sin(t / 23 + v), q = s3World(P, a, v), e = dist(q[0], q[1]), k = smooth01(r + 2, r + 16, e) * smooth01(260, 190, e); if (k > 0) glcDisc(q[0], q[1], P.zt + h, r, 196, 206, 204, 0.38 * k, 0); }
}
const HH_MIST = [[36, 72, 9, 10], [20, 76, 10, 12], [4, 71, 8, 10], [-12, 74, 10, 12], [-27, 70, 8, 9], [-38, 66, 7, 8], [44, 46, 5, 8], [-45, 40, 5, 9], [-36, 16, -1, 6], [12, 84, 12, 13], [-22, 84, 13, 13], [30, 86, 13, 13]];
// The lit windows at night, as the towns' houses have them (366's winBuild): its glass fronts, the round room, the garage's doors
function hhWindows() {
  const P = (s3PadsOf() || []).find(q => q.id === 'hill'); if (!P) return [];
  const warm = [255, 206, 138], soft = [255, 224, 176], F = (x, y, hx, hy, wins, own) => ({x, y, hx, hy, base: P.zt, wins, cols: [], rects: [], own}), up = P.zt;
  const W = (x0, x1, y, z0, z1, c, shop) => ({u0: HH.u(x1), u1: HH.u(x0), v: HH.v(y), z0: HH.z(z0), z1: HH.z(z1), c, shop}), g = -122, xs = [-14, -6, 2, 14.7, 27.3, 40], es = [64, 72.5, 81, 89.5, 96], r = (x0, x1, y0, y1) => [HH.u(x1), HH.u(x0), HH.v(y0), HH.v(y1)];
  const out = [F(P.px, P.py, P.hx, P.hy, [...xs.slice(1).map((x, i) => W(xs[i] + 0.3, x - 0.3, 5.5, 18.3, 28, i === 2 ? null : i % 2 ? warm : soft)).filter(w => w.c), ...es.slice(1).map((x, i) => W(es[i] + 0.3, x - 0.3, 5.5, 18.3, 27.8, warm)),
    W(g + 20, g + 32.7, 49.5, 17.4, 27.3, soft, true), W(g + 33.3, g + 45.8, 49.5, 17.4, 27.3, soft, true), W(g + 70, g + 84, 49.5, 17.4, 27.3, soft, true), W(-25.4, -15.2, 61.3, 17.4, 25.2, [214, 232, 255])], [r(-124, -25.5, 50, 112), r(-14, 40, 6, 38), r(64, 96, 6, 38)])];
  // the round room's sides and the entrance's glass look other ways: each in a frame of its own, its front toward -v
  const q = s3World(P, HH.u(52), HH.v(8)), a = 13.1 * 0.3048 * Math.cos(Math.PI / 12), h = 13 * 0.3048 * Math.sin(Math.PI / 12) - 0.12;
  for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6, c = Math.cos(t), s = Math.sin(t); if (k > 1 && k < 5) continue; /* (the side against the hall) */ out.push(F(q[0], q[1], -P.hx * c - P.hy * s, -P.hy * c + P.hx * s, [{u0: -h, u1: h, v: -a, z0: HH.z(18.4), z1: HH.z(32.2), c: warm}], [[-h, h, -a + 0.1, 0]])); }
  const e = s3World(P, HH.u(52), HH.v(38.6)); out.push(F(e[0], e[1], -P.hx, -P.hy, [[-3.3, -1.5], [1.5, 3.3]].map(([a, b]) => ({u0: a, u1: b, v: 0, z0: HH.z(18), z1: HH.z(33), c: warm})), [[-3, 3, 0.3, 1]]));
  const lamp = (x, y, z0, z1, r, both) => { const m = s3World(P, HH.u(x), HH.v(y)); for (const s of both ? [1, -1] : [1]) out.push(F(m[0], m[1], P.hx * s, P.hy * s, [{u0: -r, u1: r, v: -r - 0.01, z0: HH.z(z0), z1: HH.z(z1), c: [255, 226, 170]}], [[-r, r, -r, r]])); };
  for (const x of [18.6, 47.6, 68.4]) lamp(g + x, 49.3, 23.8, 25.2, 0.1);
  for (let a = -36; a < 260; a += 16.5) { const t = a * Math.PI / 180, x = 52 + 22.2 * Math.cos(t), y = 67 + 22.2 * Math.sin(t); if (!(y < 62 || x < 36 && y < 74)) lamp(x, y, 19.3, 19.9, 0.08, true); }
  for (const x of [44.5, 59.5]) lamp(x, 43.5, 27.4, 29, 0.3, true);
  return out;
}

// ---- Inside: the battery room and a small office (x 0 to 3), the workshop (to 12.3), then the twelve spaces
const S3_HILL = {L: HX(0), W: HY(66), H: 4.27};
// The spaces: the lift, then a row along each side with the cars' tails to the wall: [x of the wall, y, heading, lift]
const S3_HILL_AT = [[HX(75), HY(47), Math.PI / 2, true], ...[5, 15, 25, 41, 51, 61].map(y => [S3_HILL.L, HY(y), Math.PI]), ...[5, 15, 25, 41, 51, 61].map(y => [HX(66) + 0.15, HY(y), 0])];
s3GarRoom('hill', {
  title: 'THE HILLSIDE HOUSE', wake: {x: 4.4, y: 1.9, yaw: Math.PI * 0.35},
  layout: () => s3GarSlots('hill', S3_HILL_AT.map((a, i) => [i, 0, 1, a[3]]), [14.1, 15.3, 29.5, 30.7].map(x => [x, HY(33)])).map(o => {
    if (s3IsBike(o.car)) return o;
    const [x, y, h, lift] = S3_HILL_AT[o.x], b = rosterOf(o.car).body, E = CARS[b] ? gwExtent(b) : [-2.2, 2.2];
    return {car: o.car, x: lift ? x : x + Math.cos(h) * (0.45 + (E[1] - E[0]) / 2), y, h, lift: !!lift};
  }),
  build() {
    const {L, W, H} = S3_HILL, C = HC, lite = hhLite(),   // (Low and Classic: no drawer lines, no sockets, half the wrenches, bigger rocks)
       R = s3GarShell({L, W, H, wall: '#a8a49c', kx: 0, ky: 0, floor: '#9b9a95', ceil: '#6b5238', doors: [[HX(84), HX(70), 3.2, C.wood], [HX(45.8), HX(33.3), 3.2, C.wood], [HX(32.7), HX(20), 3.2, C.wood]]}), M = R.M;
    const B = (x0, x1, y0, y1, z0, z1, c, k = 9) => gwBox(M, HX(x1), HX(x0), HY(y0), HY(y1), z0 * 0.3048, z1 * 0.3048, c, k);   // (a box in the garage's own feet)
    const pane = (x0, x1, y0, y1, z0, z1) => { const g = [0.62, 0.78, 0.82, 0.13]; if (x1 - x0 < 0.02) gwQuad(R.S, [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [1, 0, 0], g, 9); else gwQuad(R.S, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 1, 0], g, 9); };   // (glass goes in the see-through mesh, with the shadows)
    const stop = (x0, x1, y0, y1) => R.obst.push([x0, x1, y0, y1]);
    for (let y = 5; y < 66; y += 8) gwBox(M, 0, L, HY(y) - 0.15, HY(y) + 0.15, H - 0.5, H, C.beam, 8);   // the timber beams
    // rock on the two walls that are cut into the hill
    { const rnd = seeded(77); const sx = lite ? 2.3 : 1.15, sz = lite ? 1.6 : 0.8; for (let x = 12.6; x < L; x += sx) for (let z = 0; z < 4; z += sz) gwBox(M, x, x + sx - 0.03, W - 0.06 - rnd() * 0.16, W, z, z + sz - 0.02, C.rock[Math.floor(rnd() * 4)], 0); for (let y = 0; y < W; y += sx) for (let z = 0; z < 4; z += sz) gwBox(M, L - 0.05 - rnd() * 0.14, L, y, y + sx - 0.03, z, z + sz - 0.02, C.rock[Math.floor(rnd() * 4)], 0); }
    // the wall between the workshop and the battery room: concrete, with a glass front and a way through at y 5 to 6
    const wx0 = HX(96.5), wx1 = HX(95.8), y0 = HY(13), y1 = HY(16.3), y2 = HY(19.7), y3 = HY(23);
    for (const [a, b, z0] of [[1.35, y0, 0], [y3, W, 0], [0, 0.25, 0], [0.25, 1.35, 2.3], [y0, y3, 2.87]]) gwBox(M, wx0, wx1, a, b, z0, H, '#a8a49c', 0);
    for (const y of [y0, y1, y2, y3]) gwBox(M, wx0 + 0.02, wx1 - 0.02, y - 0.05, y + 0.05, 0, 2.87, C.steel, 9); for (const z of [0.02, 2.47, 2.8]) for (const [a, b] of z < 1 ? [[y0, y1], [y2, y3]] : [[y0, y3]]) gwBox(M, wx0 + 0.02, wx1 - 0.02, a, b, z, z + 0.08, C.steel, 9);
    pane(HX(96.15), HX(96.15), y0, y1, 0.1, 2.87); pane(HX(96.15), HX(96.15), y2, y3, 0.1, 2.87);
    stop(wx0, wx1, 1.35, y1); stop(wx0, wx1, y2, W); stop(0, wx1, HY(32), W); stop(wx0, wx1, 0, 0.25);
    // the battery room: six racks of ten, six inverters, the copper bus above them
    gwBox(M, 0, wx0, HY(32), HY(32.4), 0, H, '#e9e6de', 0);
    for (const [a, b, z0] of [[0, HX(103.3), 0], [HX(99.9), wx0, 0], [HX(103.3), HX(99.9), 2.4]]) gwBox(M, a, b, HY(11.7), HY(12), z0, H, '#e9e6de', 0); stop(0, HX(103.3), HY(11.7), HY(12)); stop(HX(99.9), wx0, HY(11.7), HY(12));
    gwQuad(M, [0, HY(12), 0.003], [wx0, HY(12), 0.003], [wx0, HY(32), 0.003], [0, HY(32), 0.003], [0, 0, 1], gwRgb('#b7bab8'), 17);
    for (let r = 0; r < 6; r++) {
      const y = HY(12.75 + r * 2.02); gwBox(M, 0.05, 0.75, y, y + 0.58, 0.08, 2.47, '#17181a', 9);
      for (let k = 0; k < 10; k++) { const z = 0.15 + k * 0.2256; gwBox(M, 0.7, 0.81, y + 0.02, y + 0.56, z, z + 0.195, '#dfe4e4', 9); gwBox(M, 0.81, 0.825, y + 0.29, y + 0.44, z + 0.11, z + 0.13, '#46ff8a', 18); if (!lite) gwBox(M, 0.81, 0.82, y + 0.13, y + 0.23, z + 0.06, z + 0.15, '#17191a', 9); }
      gwBox(M, 0.38, 0.44, y + 0.26, y + 0.32, 2.47, 2.93, '#a86238', 9);
    }
    gwBox(M, 0.3, 0.55, HY(12.6), HY(31.7), 2.9, 3.02, '#3b4146', 9); stop(0, 0.84, HY(12.6), HY(31.8));
    for (let r = 0; r < 3; r++) for (const z of [0.4, 1.65]) { const y = HY(25.1 + r * 2.2); gwBox(M, 0.02, 0.32, y, y + 0.56, z, z + 0.97, '#dfe4e4', 9); gwBox(M, 0.32, 0.335, y + 0.14, y + 0.41, z + 0.6, z + 0.79, '#17191a', 9); gwBox(M, 0.32, 0.34, y + 0.26, y + 0.4, z + 0.5, z + 0.53, '#46ff8a', 18); }
    R.spots.push({x: 0.8, y: HY(20), z: 1.3, r: 2.6, ang: 0.6, kind: 'sign', lines: [['Battery room', '#e8e6e0', 18], ['Sixty cells and six inverters. The roof and the water wheel fill them', '#b8b4aa', 14], ['In a storm, the wood generator by the shed does', '#b8b4aa', 14]]});
    R.lights.push([1.9, HY(17), 3.6, 1.5, [0.95, 0.97, 1.0]], [1.9, HY(27), 3.6, 1.3, [0.95, 0.97, 1.0]], [1.6, 1.8, 3.2, 1.1, [1.0, 0.92, 0.78]]);
    gwBox(M, 2.1, 2.2, HY(14), HY(30), 3.3, 3.36, '#fff3e2', 6);
    // the office in the corner before it: the desk, a cot, the keys by the door
    s3GarDesk(R, C.walnut, C.teak); s3GarCot(R, 3.0, 1.45, '#1f6f73'); s3GarRack(R, 3.72);
    // the glass between the workshop and the cars, on a low concrete wall, open in the middle
    for (const [a, b] of [[0.9, 30], [36, 66]]) {
      B(65.7, 66.2, a, b, 0, 3, '#a8a49c', 0); for (let i = 0; i <= 6; i++) { const y = a + (b - a) * i / 6; B(65.75, 66.15, y - 0.15, y + 0.15, 3, 12.3, C.steel); } B(65.75, 66.15, a, b, 12.1, 12.4, C.steel);
      pane(HX(66), HX(66), HY(a), HY(b), 0.91, 3.7); stop(HX(66.2), HX(65.7), HY(a), HY(b));
    }
    // the workshop: two lifts, red chests along the back with a wall of wrenches over them
    s3GarLift(R, HX(75), HY(47), '#a81f1a', '#8c1916'); s3GarLift(R, HX(77), HY(16), '#a81f1a', '#8c1916');
    const red = {side: '#a3120e', yn: '#b3130f', top: '#b9bdbf'}, chest = (x0, x1, yf, yb, z0, z1, n) => { B(x0, x1, yf, yb, z0, z1, red); if (lite) return; const w = (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 2.6)); for (let x = x0; x < x1 - 0.5; x += w) for (let i = 0; i < n; i++) { const z = z0 + 0.25 + (z1 - z0 - 0.4) * (i + 0.7) / n; B(x + 0.15, x + w - 0.15, yf - 0.1, yf, z, z + 0.08, '#d8dadc'); B(x + 0.05, x + w - 0.05, yf - 0.01, yf, z + 0.13, z + 0.16, '#5e0b09', 0); } };
    chest(67, 79.6, 62.8, 65.2, 0.5, 4.3, 7); chest(80, 95, 62.8, 65.2, 0.5, 4.3, 7); chest(67, 71, 63.4, 65.2, 6.6, 9.4, 5); chest(91, 95, 63.4, 65.2, 6.6, 9.4, 5); stop(HX(95), HX(67), HY(62.7), W);
    B(71.2, 90.8, 65.5, 65.7, 4.5, 9.9, {side: '#1b1d1f', yn: '#26292c'}, {side: 9, yn: 4}); B(71.2, 90.8, 63.6, 64, 10, 10.15, '#fff3e2', 6); B(67, 95, 62.9, 65.2, 10.15, 10.4, C.steel);
    for (let i = 0; i < 24; i += lite ? 2 : 1) { const x = 71.7 + i * 0.36, l = 0.75 + i * 0.055; B(x - 0.05, x + 0.05, 65.4, 65.5, 9.4 - l, 9.4, '#d8d8d8'); B(x - 0.1, x + 0.1, 65.38, 65.5, 9.3, 9.45, '#d8d8d8'); } for (let i = 0; i < 18; i += lite ? 2 : 1) { const x = 81.2 + i * 0.52, l = 2 - i * 0.07; B(x - 0.07, x + 0.07, 65.4, 65.5, 9.4 - l, 9.4, '#d8d8d8'); }
    for (let r = 0; r < 3; r++) { B(71.8, 80, 65.3, 65.5, 6.35 - r * 0.55, 6.43 - r * 0.55, '#c8161c'); if (!lite) for (let i = 0; i < 26; i++) B(72 + i * 0.31, 72.2 + i * 0.31, 65.25, 65.45, 6.43 - r * 0.55, 6.62 - r * 0.55 + i * 0.006, '#d8d8d8'); } for (let i = 0; i < 16; i++) { const x = 81.2 + i * 0.42; B(x - 0.08, x + 0.08, 65.3, 65.48, 6, 6.55, '#c8161c'); B(x - 0.03, x + 0.03, 65.36, 65.42, 5.1, 6, '#d8d8d8'); }
    // the cordless tools on the wall by the battery room, over another run of chests
    { const a = 24, b = 40.5; B(93.2, 95.7, a, b, 0.5, 4.3, {side: '#a3120e', xp: '#b3130f', top: '#b9bdbf'}); if (!lite) for (let y = a; y < b - 1; y += 2.75) for (let i = 0; i < 7; i++) B(93.1, 93.2, y + 0.2, y + 2.5, 0.95 + i * 0.5, 1.03 + i * 0.5, '#d8dadc'); stop(HX(95.8), HX(93.1), HY(a), HY(b));
      B(95.6, 95.8, a, b, 4.6, 10.2, {side: '#1b1d1f', xp: '#26292c'}, {side: 9, xp: 5}); B(94.6, 95, a, b, 10.3, 10.45, '#fff3e2', 6);
      for (let r = 0; r < 3; r++) { const z = 5.25 + r * 1.75; B(95, 95.6, a + 0.3, b - 0.3, z - 0.12, z - 0.04, C.steel); for (let i = 0; i < 7; i++) { const y = a + 1.4 + i * 2.2, q = z + 0.85; B(95, 95.35, y - 0.45, y + 0.25, q + 0.2, q + 0.55, '#c8161c'); B(95.05, 95.3, y + 0.25, y + 0.55 + (i + r) % 3 * 0.15, q + 0.27, q + 0.48, '#17191a'); B(95.05, 95.3, y - 0.3, y - 0.08, q - 0.4, q + 0.2, '#17191a'); B(95, 95.38, y - 0.5, y + 0.12, q - 0.72, q - 0.4, (i + r) % 2 ? '#c8161c' : '#17191a'); } } }
    // the workbench island, the waste oil heater hung over it, its tank in a curb, the floor jack, tires
    B(83, 88.6, 51.4, 54, 3, 3.25, {side: C.beam, top: C.teak}, 8); B(83.2, 88.4, 51.6, 53.8, 0.3, 3, red); stop(HX(88.6), HX(83), HY(51.4), HY(54));
    B(83.5, 86.5, 48.7, 53.3, 9.7, 12, '#c9561c'); B(83.7, 86.3, 48.5, 48.7, 9.95, 11.75, '#17191a'); for (let k = 0; k < 6; k++) B(83.75, 86.25, 48.4, 48.55, 10.05 + k * 0.28, 10.17 + k * 0.28, '#b9bdbf'); gwCyl(M, 'z', HX(85), HY(52.3), 0, 0.11, 3.66, H, '#b9bdbf', '#b9bdbf', 9, 12);
    B(66.6, 71, 36.4, 44.2, 0, 0.55, '#a8a49c', 0); B(67.3, 70.3, 37.2, 43.4, 1.3, 4.6, '#2c5a50'); for (const x of [67.7, 69.9]) for (const y of [38, 42.6]) B(x - 0.12, x + 0.12, y - 0.12, y + 0.12, 0.5, 1.5, '#17181a'); B(70.28, 70.38, 39.6, 41.2, 2.7, 3.5, '#e9e6de'); stop(HX(71), HX(66.6), HY(36.4), HY(44.2));
    B(68.75, 68.85, 41.55, 41.65, 4.6, 11.4, '#a86238'); B(68.75, 68.85, 41.6, 49.5, 11.35, 11.45, '#a86238'); B(68.8, 83.6, 49.45, 49.55, 11.35, 11.45, '#a86238');
    s3GarJack(R, 7.4, 11.6); s3GarTires(R, HX(68.2), HY(31.5), 4);
    for (const x of [14.2, 48.5, 79.2, 6.5]) { const y = x > 70 ? 65.4 : 65.1, z = x > 70 ? 10.75 : 9; B(x, x + 3.5, y - 0.85, y, z, z + 1.05, '#e9e6de'); B(x + 0.15, x + 3.35, y - 0.8, y - 0.3, z - 0.03, z + 0.1, '#17191a'); }   // the heat pump's indoor heads
    // the glass door out to the yard, lights, the lines between the spaces
    { const a = HX(92.9), b = HX(86.6); gwQuad(M, [a, 0.03, 0.05], [b, 0.03, 0.05], [b, 0.03, 3.1], [a, 0.03, 3.1], [0, 1, 0], gwRgb(s3Glass('#c8dcd0', '#18202e')), 10); for (const x of [a, (a + b) / 2, b]) gwBox(M, x - 0.06, x + 0.06, 0.02, 0.09, 0, 3.15, C.beam, 8); if (!s3Night()) R.lights.push([(a + b) / 2, 0.8, 1.6, 0.6, [0.85, 0.95, 0.95]]); }
    for (const x of [HX(8), HX(25), HX(41), HX(58)]) { gwBox(M, x - 0.05, x + 0.05, 0.9, W - 0.6, H - 0.64, H - 0.58, '#fff3e2', 6); for (const y of [4.5, 15.5]) R.lights.push([x, y, H - 0.9, 1.7, [1.0, 0.95, 0.86]]); }
    for (const x of [HX(74), HX(88)]) { gwBox(M, x - 0.05, x + 0.05, 1, W - 1.2, H - 0.64, H - 0.58, '#fff3e2', 6); for (const y of [5, 12, 17.6]) R.lights.push([x, y, H - 0.9, 1.5, [1.0, 0.96, 0.9]]); }
    for (const [a, b] of [[0.8, 20], [46, 65.4]]) for (const y of [0.9, 10, 20, 30, 36, 46, 56, 65.6]) s3GarLine(M, HX(b), HX(a), HY(y) - 0.04, HY(y) + 0.04, '#e8e4d8');
    return s3GarDone(R, {x: HX(36), y: 2.2, yaw: Math.PI * 0.62, pitch: -0.05});
  }
});
