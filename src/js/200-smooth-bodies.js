/* ---------- smooth bodies: the "Realistic" car models (WebGL) ---------- */
// With Settings > Car models on Realistic, the WebGL renderer draws every car that can take one (smoothCapable) as a
// smooth, curved, lit body instead of its boxes; Retro, the 2D renderer and anything too far away keep the boxes of
// car.shape. A car's body is described by car.smooth (below); a car without one gets a body worked out from its
// shape's boxes (smoothFromShape, 202-smooth-fallback.js). This file is pure JS (no DOM, no GL): it turns a profile
// into a mesh (smoothMeshFor) and a material table (smoothMatTable); 203-smooth-gl.js uploads and draws them.
//
// THE car.smooth SCHEMA. All in the car's frame, in meters: u forward from the middle of the wheelbase, v to the right,
// z up from the ground. "knots" means a list [[u, value], ...] with u rising: a smooth curve through the points that
// never overshoots between them (monoCurve); a plain number is a constant. Fields marked * are required.
//   W*        the body's largest half width.
//   nose*     [uN0, uN, m]: the plan rounds off from full width at uN0 to the tip at uN, as a superellipse of power m
//             (2: a half circle, 2.6: a rounded wedge, 4+: blunt, a truck's or van's square front).
//   tail*     [uT0, uT, m]: the same at the back (uT0 > uT).
//   wv        knots: a width multiplier along u (1 = W): a classic's narrow nose, a coke-bottle waist.
//   zs*       knots: the shoulder (belt line, hood and trunk tops). zb*: knots, the sill and bumper bottoms.
//   cr        knots: the crown of hood, roof-less tops and trunk above zs (default 0). rt: knots, the shoulder's radius
//             (default 0.09). rb: knots, the lower corner's radius (0.06). bulge: how far the side bulges out at mid
//             height beyond its top and bottom, as a share of W (0.05).
//   axles, track, r, tw   default from the car (shape.axles, shape.track, car.r, shape.tw).
//   arch      [RA, AZ] or one per axle [[RA, AZ], ...]: each wheel opening's radius and its center's height
//             (default [r + 0.06, r - 0.01]); the sill is lifted into a half circle over every axle.
//   archProf  instead of arch, wheel openings that are not round: per axle the outline [[distance from the axle, height], ...]
//             from its back to its front edge, straight between the points (023-offroad-kit.js draws flares along the same).
//   fender    {z: knots, in: knots}: a second shoulder below the first: the side bulges out to W up to height z, then
//             steps in by `in` meters (rounded) and rises straight to the shoulder. Pontoon fenders, a semi's or old
//             truck's fenders beside a narrow hood, a beetle's wings. Where `in` is 0 there is no step.
//   open      [{u: [u0, u1], floor, wall, mat}]: between u0 and u1 the top is open: a rim, inner walls `wall` thick
//             (0.04) down to a floor at height `floor`, material mat ('bed' by default, 'cabin' for a roadster's tub).
//             The closed body just outside u0 and u1 makes the end walls (a pickup's front wall and tailgate).
//   gh        the greenhouse, a second loft standing on the shoulder:
//               zr*: knots, its top line; where zr comes within 1.2 cm of zs the greenhouse is buried (its ends).
//               Wb*, Wt*: knots, its half width at the belt and at the top.
//               ws: [uGlass, uSeal]: the windshield is glass ahead of uGlass in the top band, a seal to uSeal.
//               rw: [uRoof, uSeal]: the roof ends at uRoof, a seal to uSeal, the rear window behind it.
//               side: [uF, uR, rake, zR]: the side glass runs from uF back to a rear edge at uR at height zR, leaning
//               rake meters back per meter up (0.85 a coupe's sloping C-pillar, 0 a wagon's upright D-pillar).
//               lean: true makes that rear edge a clean slanted line (the mesh leans with it) instead of small steps.
//               pillars: [[u0, u1, mat], ...]: pillars across the side glass (B, C; 'trim' black, 'paint' body color;
//               glass left between two pillars is quarter glass).
//               mat: the roof's and pillars' material ('paint'; 'cloth' for a soft top). sealMat: 'trim'.
//               mats: [[u0, u1, mat], ...]: stretches of the greenhouse in another material (a white bolt-on top
//               behind a painted cab).
//               roofGlass: [u0, u1, tbar]: glass in the roof (a sunroof, T-tops; tbar keeps a bar down the middle).
//               rgMat: the roof glass's material instead ('cabin': the panels lifted out, the cabin seen through).
//               back / front: {win: [z0, z1], inset}: a flat wall closing that end (a van's, wagon's or pickup cab's
//               upright back), glass between heights z0 and z1 and inset meters in from its edges.
//               edge: top-band strips beside the rear window kept as roof (1). belt: the share of the greenhouse's
//               height below the roof's curve (0.55). seal: the window seal's height (0.035).
//   wsFrame   {u: [uBase, uTop], z: [zBase, zTop], w: [wBase, wTop], bow, t, mat}: a free-standing windshield in its
//             frame (an open car).
//   decals    [[place, a0, a1, b0, b1, mat, opts], ...]: patches laid a few mm over the body (lamps, grilles, seams,
//             trim strips, liveries). place 'side': u a0-a1, z b0-b1 on both sides (opts.s: 1 right only, -1 left
//             only). 'nose' / 'tail': a0-a1 is distance round the plan outline from the center line (negative: left),
//             so a lamp can wrap round the corner; z b0-b1. 'top': u a0-a1, v b0-b1 on the hood, trunk or bed rail.
//             A decal wholly on the right (a or b >= 0) is mirrored to the left unless opts.one; one across the middle
//             or on the left is drawn once. opts: off (how far out, default 2.5-3 mm), lens (a lamp lens: it lights
//             up and can break; part: the shape part a damage plan breaks), fine (left out of the far mesh).
//   parts     [[type, u0, u1, v0, v1, z0, z1, mat, opts], ...]: solid add-ons. 'round': a block with rounded edges
//             (opts.rr the radius, opts.face the front face's material, opts.zf the top's height at the front end,
//             for a tailfin or a wedge); 'box': flat faces (opts.top / side / front / back materials); 'cyl': a
//             cylinder along opts.axis 'u' | 'v' | 'z' filling the box (opts.rise: a 'u' one, or a 'round', slanting up by this much from u0 to u1; opts.run: its top leaning forward by this much). Mirrored like decals (v0 >= 0) unless opts.one.
//   liner     {v: [v0, v1], z: [z0, z1]} for the dark wheel-well liners (default from track and tw), 0 for none.
//             round: true makes them discs that follow the wheel openings (for a hood lower than the openings' tops).
//   popups    {u: [uB, uL], vIn, front, rise, vMid, lenses}: pop-up headlamps in the hood corners from the hinge at
//             uB to the lip at uL, inboard edge vIn; raised, the cover's front stands at `front`, rise above the hood.
//   wheel     {style, spokes, hub, w}: 'cover' (a plastic cover with slots), 'dish', 'steel', 'alloy' (spokes, 8 by
//             default), 'truck'; hub: the wheel's color (default shape.hub); w: the tire's half width (shape.tw).
//   mats      {name: '#rrggbb' | {c: [r, g, b], em, rb, rg, ks, sh}}: this car's own colors for named materials.
//   refine    true: add stations where zs or zb change quickly (made by the fallback for its stepped profiles).
// Materials by name (SMOOTH_MATS): paint (the car's color), paint2 (a second color; default a lighter paint), under,
// glass, trim (black plastic), seam, chrome, amber, red, dred, clear, plate, lens, cover, tire, liner, rim, rimdk,
// cabin, wood, white, green, bed, yellow, flag (livery red), black (gloss), cloth, rubber; or a '#rrggbb' color (up to
// two a car, acc1 and acc2).
//
// Example, a sedan (four doors, a trunk, chrome bumpers):
//   CARS.mysedan.smooth = {W: 0.86, nose: [1.95, 2.42, 2.4], tail: [-2.05, -2.38, 2.6],
//     zs: [[-2.38, 0.8], [-2.2, 0.86], [-1.2, 0.88], [0.9, 0.86], [1.4, 0.8], [2.42, 0.7]], zb: [[-2.38, 0.36], [-2, 0.26], [1.9, 0.26], [2.42, 0.34]],
//     cr: [[-2.3, 0], [-1.6, 0.02], [1.0, 0.03], [2.3, 0]],
//     gh: {zr: [[-1.55, 0.84], [-1.3, 1.1], [-0.9, 1.36], [0.3, 1.38], [0.85, 1.12], [1.12, 0.84]], Wb: 0.78, Wt: 0.68,
//       ws: [0.38, 0.35], rw: [-0.95, -0.98], side: [0.95, -1.0, 0.6, 0.9], pillars: [[-0.08, -0.02, 'trim']]},
//     decals: [['nose', 0.45, 0.8, 0.6, 0.72, 'lens', {lens: 1}], ['nose', -0.42, 0.42, 0.58, 0.74, 'chrome'],
//       ['tail', 0.4, 0.82, 0.62, 0.78, 'red'], ['tail', -0.18, 0.18, 0.42, 0.56, 'plate'], ['side', -1.9, 2.1, 0.6, 0.63, 'chrome']],
//     parts: [['round', 2.38, 2.48, -0.84, 0.84, 0.3, 0.45, 'chrome', {rr: 0.03}], ['round', -2.46, -2.36, -0.84, 0.84, 0.32, 0.47, 'chrome', {rr: 0.03}],
//       ['round', 0.78, 0.9, 0.8, 0.94, 0.92, 1.0, 'chrome', {rr: 0.03}]],
//     wheel: {style: 'steel'}};
// Example, a pickup (cab on a body, an open bed with a tailgate):
//   CARS.mytruck.smooth = {W: 0.83, nose: [1.95, 2.13, 5], tail: [-2.2, -2.3, 6], rt: [[-2.3, 0.03], [-0.38, 0.03], [-0.3, 0.06], [2.13, 0.06]],
//     zs: [[-2.3, 1.06], [-0.42, 1.06], [-0.3, 1.08], [0.9, 1.08], [1.05, 1.0], [2.13, 0.98]], zb: 0.46,
//     open: [{u: [-2.2, -0.46], floor: 0.75, wall: 0.08, mat: 'bed'}],
//     gh: {zr: [[-0.36, 1.56], [0.62, 1.56], [0.98, 1.1], [1.02, 1.04]], Wb: 0.79, Wt: 0.74, ws: [0.66, 0.63],
//       side: [0.7, -0.22, 0, 1.1], back: {win: [1.2, 1.45], inset: 0.18}},
//     decals: [['nose', 0.52, 0.8, 0.66, 0.88, 'lens', {lens: 1}], ['nose', -0.48, 0.48, 0.6, 0.92, 'trim'],
//       ['tail', 0.6, 0.83, 0.7, 0.98, 'red'], ['top', -2.3, -0.4, 0.73, 0.84, 'trim']],
//     parts: [['round', 2.04, 2.2, -0.84, 0.84, 0.36, 0.54, 'chrome'], ['round', -2.42, -2.28, -0.84, 0.84, 0.38, 0.52, 'chrome'],
//       ['round', 0.78, 0.9, 0.83, 0.97, 1.1, 1.24, 'trim', {rr: 0.03}]],
//     wheel: {style: 'steel', hub: '#c9c9c4'}};
//
// smoothMeshFor(id, lod) returns the car's mesh at a level of detail (0: full, for under about 25 m; 1: reduced, to
// about 80 m), built once and kept:
//   positions  Float32Array, x y z per vertex (car frame, meters);  normals  Float32Array, x y z per vertex (unit; their
//              sign is not meaningful: the shader turns every face toward the eye);  materials  Uint8Array, a material
//              slot per vertex;  indices  Uint16Array (Uint32Array past 65535 vertices), three per triangle;
//   nVerts, nTris;  groups  {body, pocket, pods}: [first index, index count] of each part of the index list (the
//              pop-ups' pockets and pods are drawn only while they are up; the pods swing about pop.hu, pop.hz);
//   pop        {hu, hz, down} | null: the pop-ups' hinge and how far they turn down to lie flush;
//   lenses     [{slot, i}]: lens material slots (SM_LENS0 + k) and the shape part a damage plan breaks (-1 none);
//   wheels     [{u, v, side, front}]: where each wheel's axle is, its side (-1 left, 1 right), whether it steers;
//   wheel      {style, spokes, hub, w}: the wheel to draw (smoothWheelMesh(style, spokes, lod), radius car.r);
//   bbox       [u0, u1, v0, v1, z0, z1] of the body;  len: the body's length;  materialTable  {mc, mp} with the car's
//              own paint (see smoothMatTable).
function monoCurve(K) {   // a smooth curve through [[x, y], ...] (x rising) that never overshoots between its points
  const n = K.length, X = K.map(k => k[0]), Y = K.map(k => k[1]), d = [], m = [];
  if (n === 1) return () => Y[0];
  for (let i = 0; i < n - 1; i++) d.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return x => {
    if (x <= X[0]) return Y[0];
    if (x >= X[n - 1]) return Y[n - 1];
    let i = 0; while (x > X[i + 1]) i++;
    const h = X[i + 1] - X[i], t = (x - X[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const smK = (k, d) => k == null ? () => d : typeof k === 'number' ? () => k : monoCurve(k);   // knots, a number or a default, as a function
// Materials: base color, how much is lit regardless of the sun (lamps), reflection at a glance and at grazing angles,
// and the highlight's strength and tightness. Paint, seams (dark paint), the second paint, the rim (hub color),
// damage (30-37) and lens slots (38-45) are filled in per car; acc1 and acc2 (46, 47) take a car's own colors.
const SMOOTH_MATS = {paint: 0, under: 1, glass: 2, trim: 3, seam: 4, chrome: 5, amber: 6, red: 7, dred: 8, clear: 9, plate: 10, lens: 11, lensx: 12, cover: 13, tire: 14, liner: 15, slot: 16,
  rim: 17, rimdk: 18, cabin: 19, wood: 20, white: 21, green: 22, bed: 23, yellow: 24, flag: 25, black: 26, cloth: 27, rubber: 28, paint2: 29, acc1: 46, acc2: 47};
const CEL_MATS = SMOOTH_MATS;   // (the cockpit's name for them)
const SM_DMG0 = 30, SM_LENS0 = 38, SM_NLENS = 8, SM_NMAT = 48, CEL_LENS0 = SM_LENS0;
const CEL_FIXED = [null, {c: [34, 34, 33], em: 0, rb: 0, rg: 0.05, ks: 0.02, sh: 8}, {c: [18, 24, 31], em: 0, rb: 0.3, rg: 0.62, ks: 1.0, sh: 140},
  {c: [24, 23, 22], em: 0, rb: 0.02, rg: 0.16, ks: 0.12, sh: 14}, null, {c: [196, 197, 192], em: 0.1, rb: 0.55, rg: 0.3, ks: 0.9, sh: 40},
  {c: [214, 132, 40], em: 0.45, rb: 0.08, rg: 0.3, ks: 0.6, sh: 60}, {c: [186, 34, 26], em: 0.45, rb: 0.08, rg: 0.3, ks: 0.6, sh: 60},
  {c: [84, 18, 16], em: 0.3, rb: 0.1, rg: 0.3, ks: 0.6, sh: 60}, {c: [226, 222, 212], em: 0.4, rb: 0.1, rg: 0.3, ks: 0.6, sh: 60},
  {c: [232, 228, 212], em: 0.25, rb: 0.02, rg: 0.1, ks: 0.1, sh: 10}, {c: [236, 232, 214], em: 0.45, rb: 0.15, rg: 0.35, ks: 0.8, sh: 80},
  {c: [52, 50, 46], em: 0, rb: 0.05, rg: 0.2, ks: 0.3, sh: 30}, {c: [168, 170, 166], em: 0.05, rb: 0.2, rg: 0.35, ks: 0.5, sh: 30},
  {c: [30, 29, 28], em: 0, rb: 0, rg: 0.06, ks: 0.04, sh: 6}, {c: [18, 17, 16], em: 0, rb: 0, rg: 0, ks: 0, sh: 4}, {c: [58, 59, 57], em: 0, rb: 0.05, rg: 0.1, ks: 0.1, sh: 10}];
const SMOOTH_FIXED = CEL_FIXED.concat([{c: [142, 143, 138], em: 0.05, rb: 0.2, rg: 0.35, ks: 0.5, sh: 30}, {c: [34, 34, 33], em: 0, rb: 0.02, rg: 0.1, ks: 0.1, sh: 10},
  {c: [44, 44, 46], em: 0, rb: 0.01, rg: 0.08, ks: 0.04, sh: 8}, {c: [138, 90, 50], em: 0, rb: 0.02, rg: 0.12, ks: 0.15, sh: 16},
  {c: [236, 236, 230], em: 0, rb: 0.05, rg: 0.35, ks: 0.4, sh: 40}, {c: [31, 106, 58], em: 0, rb: 0.05, rg: 0.4, ks: 0.45, sh: 50},
  {c: [44, 39, 35], em: 0, rb: 0, rg: 0.05, ks: 0.03, sh: 6}, {c: [242, 194, 48], em: 0, rb: 0.05, rg: 0.35, ks: 0.4, sh: 40},
  {c: [212, 42, 30], em: 0, rb: 0.05, rg: 0.35, ks: 0.4, sh: 40}, {c: [21, 21, 21], em: 0, rb: 0.04, rg: 0.35, ks: 0.5, sh: 50},
  {c: [32, 32, 34], em: 0, rb: 0, rg: 0.03, ks: 0.01, sh: 4}, {c: [28, 27, 26], em: 0, rb: 0, rg: 0.08, ks: 0.05, sh: 8}, null]);
const SM_LIT = {lens: {c: [255, 250, 234], em: 1, rb: 0.1, rg: 0.3, ks: 0.6, sh: 60}, red: {c: [244, 62, 42], em: 0.95, rb: 0.08, rg: 0.3, ks: 0.6, sh: 60}};
function smCol(c) {   // a color as [r, g, b] from [r, g, b], '#rrggbb' or 'rgb(r,g,b)'
  if (Array.isArray(c)) return c;
  if (c[0] === '#') { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  return c.match(/[\d.]+/g).slice(0, 3).map(Number);
}
// A material's slot: a number, a name, or a color (given the car's acc1 / acc2 slots, then trim)
function smMat(sp, m) {
  if (typeof m === 'number') return m;
  if (m == null) return 0;
  if (m in SMOOTH_MATS) return SMOOTH_MATS[m];
  if (m[0] === '#' || m.startsWith('rgb')) {
    const acc = sp.acc || (sp.acc = new Map());
    if (!acc.has(m)) { if (acc.size >= 2) return SMOOTH_MATS.trim; acc.set(m, acc.size ? 47 : 46); }
    return acc.get(m);
  }
  return SMOOTH_MATS.trim;
}
// The material table the shader takes: [r, g, b, lit] and [reflect, grazing, highlight, tightness] per slot.
// o: {paint, paint2, hub, lit (headlamps on), tail (tail lamps on), broken: [lens slot k, ...], dmg: [[slot, color], ...]}
function smoothMatTable(sp, o = {}) {
  const mc = new Float32Array(SM_NMAT * 4), mp = new Float32Array(SM_NMAT * 4);
  const set = (i, M) => { const c = smCol(M.c); mc[i * 4] = c[0] / 255; mc[i * 4 + 1] = c[1] / 255; mc[i * 4 + 2] = c[2] / 255; mc[i * 4 + 3] = M.em; mp[i * 4] = M.rb; mp[i * 4 + 1] = M.rg; mp[i * 4 + 2] = M.ks; mp[i * 4 + 3] = M.sh; };
  SMOOTH_FIXED.forEach((M, i) => { if (M) set(i, M); });
  const pc = smCol(o.paint || sp.paint || '#888888');
  set(0, {c: pc, em: 0, rb: 0.07, rg: 0.5, ks: 0.55, sh: 60});
  set(4, {c: pc.map(x => x * 0.42), em: 0, rb: 0.02, rg: 0.1, ks: 0.05, sh: 10});
  set(29, {c: o.paint2 ? smCol(o.paint2) : pc.map(x => x + (255 - x) * 0.35), em: 0, rb: 0.07, rg: 0.5, ks: 0.55, sh: 60});
  const hub = o.hub || (sp.wheel && sp.wheel.hub);
  if (hub) { const h = smCol(hub); set(17, {c: h, em: 0.05, rb: 0.2, rg: 0.35, ks: 0.5, sh: 30}); set(13, {c: h, em: 0.05, rb: 0.2, rg: 0.35, ks: 0.5, sh: 30}); }
  if (o.glass) set(2, Object.assign({}, SMOOTH_FIXED[2], {c: smCol(o.glass)}));   // (a cosmetic window tint, 405-cosmetics.js)
  for (const [k, v] of Object.entries(sp.mats || {})) { const i = smMat(sp, k); const base = SMOOTH_FIXED[i] || SMOOTH_FIXED[3]; set(i, typeof v === 'string' || Array.isArray(v) ? {...base, c: v} : {...base, ...v}); }
  if (sp.acc) for (const [c, i] of sp.acc) set(i, {c, em: 0, rb: 0.05, rg: 0.35, ks: 0.4, sh: 40});
  for (let k = 0; k < SM_NLENS; k++) set(SM_LENS0 + k, o.broken && o.broken.includes(k) ? SMOOTH_FIXED[12] : o.lit ? SM_LIT.lens : sp.mats && sp.mats.lens ? {...SMOOTH_FIXED[11], em: 0, c: sp.mats.lens} : SMOOTH_FIXED[11]);   // (mats.lens: unlit lamps behind closed doors)
  if (o.tail) set(7, SM_LIT.red);
  if (o.dmg) for (const [i, c] of o.dmg) set(i, {c, em: 0, rb: 0.03, rg: 0.25, ks: 0.15, sh: 20});
  return {mc, mp};
}
// A grid surface: rows x cols points (flat [u, v, z] arrays), their normals, a material per quad, and whether the rows
// close round (a loft's section). pull: kept for the old callers, unused.
function celGrid(rows, cols, wrap, pt, matOf, pull = 0, ref = null) {
  const P = new Float64Array(rows * cols * 3), N = new Float64Array(rows * cols * 3), qc = wrap ? cols : cols - 1, M = new Uint8Array((rows - 1) * qc);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) P.set(pt(i, j), (i * cols + j) * 3);
  const at = (i, j) => (i * cols + j) * 3;
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(rows - 1, i + 1), j0 = wrap ? (j - 1 + cols) % cols : Math.max(0, j - 1), j1 = wrap ? (j + 1) % cols : Math.min(cols - 1, j + 1);
    const a = at(i1, j), b = at(i0, j), c = at(i, j1), d = at(i, j0), o = at(i, j);
    const du = [P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]], dr = [P[c] - P[d], P[c + 1] - P[d + 1], P[c + 2] - P[d + 2]];
    let n = [du[1] * dr[2] - du[2] * dr[1], du[2] * dr[0] - du[0] * dr[2], du[0] * dr[1] - du[1] * dr[0]];
    // outward: away from the middle of the body (or the given direction)
    const R = ref ? ref(i, j) : [P[o] * 0.25, P[o + 1], P[o + 2] - 0.55];
    let L = Math.hypot(...n);
    if (L < 1e-9) { n = R; L = Math.hypot(...n) || 1; }
    if (n[0] * R[0] + n[1] * R[1] + n[2] * R[2] < 0) L = -L;
    N[o] = n[0] / L; N[o + 1] = n[1] / L; N[o + 2] = n[2] / L;
  }
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < qc; j++) M[i * qc + j] = matOf(i, j);
  return {P, N, rows, cols, wrap, M, pull};
}
// A patch laid over the body: f(a, b) gives a surface point for a, b in 0-1; pushed out along the surface by off meters
function celPatch(f, na, nb, off, mat, pull = 6e-5) {
  const g = celGrid(na + 1, nb + 1, false, (i, j) => f(i / na, j / nb), () => mat, pull);
  for (let k = 0; k < g.P.length; k += 3) for (let e = 0; e < 3; e++) g.P[k + e] += g.N[k + e] * off;
  return g;
}
// A box with a flat face per side (faces: top, side, front (+u), back (-u)); returns grids
function celBox(u0, u1, v0, v1, z0, z1, m, pull = 3e-5) {
  const q = (pts, n, mat) => { const g = celGrid(2, 2, false, (i, j) => pts[i * 2 + j], () => mat, pull); for (let k = 0; k < 12; k += 3) g.N.set(n, k); return g; };
  return [q([[u0, v0, z1], [u0, v1, z1], [u1, v0, z1], [u1, v1, z1]], [0, 0, 1], m.top),
    q([[u0, v1, z0], [u0, v1, z1], [u1, v1, z0], [u1, v1, z1]], [0, 1, 0], m.side), q([[u0, v0, z0], [u0, v0, z1], [u1, v0, z0], [u1, v0, z1]], [0, -1, 0], m.side),
    q([[u1, v0, z0], [u1, v0, z1], [u1, v1, z0], [u1, v1, z1]], [1, 0, 0], m.front), q([[u0, v0, z0], [u0, v0, z1], [u0, v1, z0], [u0, v1, z1]], [-1, 0, 0], m.back)];
}
// A small block with rounded edges (a pop-up, a mirror, a bumper): a loft along u with a rounded-rectangle section, its
// edges at both ends turned on a quarter circle of radius rr into flat end faces; the front face and its edge can take
// their own material (a lamp's lens). NR points round, nk steps round each end's edge; zf: the top's height at the
// front end (the top slopes from z1 at the back: a tailfin); ex: the section's squareness (1: an ellipse)
function celRound(u0, u1, v0, v1, z0, z1, mat, faceMat = mat, rr = 0.02, NR = 24, nk = 4, zf = null, ex = 0.35) {
  const vc = (v0 + v1) / 2, zc = (z0 + z1) / 2, hv = (v1 - v0) / 2, hz = (z1 - z0) / 2, uc = (u0 + u1) / 2, ST = [[u0, 0, 1]];   // [u, edge offset, collapsed]
  for (let k = 0; k <= nk; k++) { const ph = k / nk * Math.PI / 2; ST.push([u0 + rr * (1 - Math.cos(ph)), rr * (1 - Math.sin(ph)), 0]); }
  for (let k = nk; k >= 0; k--) { const ph = k / nk * Math.PI / 2; ST.push([u1 - rr * (1 - Math.cos(ph)), rr * (1 - Math.sin(ph)), 0]); }
  ST.push([u1, 0, 1]);
  const ring = [];
  for (let j = 0; j < NR; j++) { const a = j / NR * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); ring.push([Math.sign(c) * Math.pow(Math.abs(c), ex), Math.sign(s) * Math.pow(Math.abs(s), ex)]); }
  const top = zf == null ? null : u => z1 + (zf - z1) * (u - u0) / (u1 - u0);
  const at = top ? (i, j) => { const [u, off, col] = ST[i], t = top(u), c = (z0 + t) / 2, h = (t - z0) / 2; return col ? [u, vc, c] : [u, vc + ring[j][0] * (hv - off), c + ring[j][1] * (h - off)]; }
    : (i, j) => { const [u, off, col] = ST[i]; return col ? [u, vc, zc] : [u, vc + ring[j][0] * (hv - off), zc + ring[j][1] * (hz - off)]; };
  const k = 4 * Math.max(hv, hz) / (u1 - u0), f0 = ST.length - 2 - nk / 2;
  return celGrid(ST.length, NR, true, at, i => i >= f0 ? faceMat : mat, 2e-5, (i, j) => { const p = at(i, j); return [(p[0] - uc) * k, p[1] - vc, p[2] - (top ? (z0 + top(p[0])) / 2 : zc)]; });
}
// A cylinder filling a box, along u, v or z (an exhaust, a roll bar, a fuel tank): a rounded block with an elliptical section
function smCyl(u0, u1, v0, v1, z0, z1, mat, axis = 'u', NR = 16) {
  if (axis === 'u') return celRound(u0, u1, v0, v1, z0, z1, mat, mat, 0.005, NR, 2, null, 1);
  // built along u in a turned frame, then its coordinates turned round (u, v, z) -> (z, u, v) or (v, z, u)
  const g = axis === 'v' ? celRound(v0, v1, z0, z1, u0, u1, mat, mat, 0.005, NR, 2, null, 1) : celRound(z0, z1, u0, u1, v0, v1, mat, mat, 0.005, NR, 2, null, 1);
  for (const A of [g.P, g.N]) for (let k = 0; k < A.length; k += 3) { const a = A[k], b = A[k + 1], c = A[k + 2]; if (axis === 'v') { A[k] = c; A[k + 1] = a; A[k + 2] = b; } else { A[k] = b; A[k + 1] = c; A[k + 2] = a; } }
  return g;
}
// A round tube along a path of [u, v, z] points (a windshield's frame)
function smTube(path, rad, mat, NR = 8) {
  const n = path.length, fr = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t) || 1, T = t.map(x => x / l);
    const up = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = [T[1] * up[2] - T[2] * up[1], T[2] * up[0] - T[0] * up[2], T[0] * up[1] - T[1] * up[0]], l1 = Math.hypot(...e1);
    const E1 = e1.map(x => x / l1), E2 = [T[1] * E1[2] - T[2] * E1[1], T[2] * E1[0] - T[0] * E1[2], T[0] * E1[1] - T[1] * E1[0]];
    return [E1, E2];
  });
  const at = (i, j) => { const a = j / NR * Math.PI * 2, [E1, E2] = fr[i], c = Math.cos(a) * rad, s = Math.sin(a) * rad; return [path[i][0] + E1[0] * c + E2[0] * s, path[i][1] + E1[1] * c + E2[1] * s, path[i][2] + E1[2] * c + E2[2] * s]; };
  return celGrid(n, NR, true, at, () => mat, 0, (i, j) => { const p = at(i, j); return [p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]]; });
}
// Which way to mirror a part or decal lying between x0 and x1 across the car: wholly on the right, both sides
const smMirror = (x0, x1, o) => (o && o.one) || Math.min(x0, x1) < 0 ? [1] : [1, -1];
// A part leaning fore and aft: its top moved forward by run (opts.run)
const smRun = (g, run, z0, z1) => { for (let q = 0; q < g.P.length; q += 3) g.P[q] += run * (g.P[q + 2] - z0) / (z1 - z0); };
// The body's shape from a profile: the plan width W(u), the sill with its arches z0(u), and the section's half(u, r)
function smoothLoft(sp) {
  const C = {Wmax: sp.W, uN0: sp.nose[0], uN: sp.nose[1], mN: sp.nose[2], uT0: sp.tail[0], uT: sp.tail[1], mT: sp.tail[2], axles: sp.axles, track: sp.track};
  C.zs = smK(sp.zs, 0.8); C.cr = smK(sp.cr, 0); C.zb = smK(sp.zb, 0.3); C.rt = smK(sp.rt, 0.09);
  const rb0 = smK(sp.rb, 0.06), wv = sp.wv ? smK(sp.wv, 1) : null, kc = sp.bulge == null ? 0.95 : 1 - sp.bulge;
  C.arch = sp.axles.map((a, i) => { const Q = sp.archProf && sp.archProf[i]; if (Q) { const R = Math.max(...Q.map(k => Math.abs(k[0]))); return [a, R, Math.max(...Q.map(k => k[1])) - R, Q]; } const q = sp.arch ? (Array.isArray(sp.arch[0]) ? sp.arch[i] || sp.arch[0] : sp.arch) : [sp.r + 0.06, sp.r - 0.01]; return [a, q[0], q[1]]; });
  C.W = u => {
    const w = u > C.uN0 ? C.Wmax * Math.pow(Math.max(0, 1 - Math.pow((u - C.uN0) / (C.uN - C.uN0), C.mN)), 1 / C.mN)
      : u < C.uT0 ? C.Wmax * Math.pow(Math.max(0, 1 - Math.pow((C.uT0 - u) / (C.uT0 - C.uT), C.mT)), 1 / C.mT) : C.Wmax;
    return wv ? w * wv(u) : w;
  };
  C.z0 = u => { let z = C.zb(u); for (const [a, RA, AZ, Q] of C.arch) { const d = u - a; if (Q) { for (let i = 1; i < Q.length; i++) if (d >= Q[i - 1][0] && d <= Q[i][0]) z = Math.max(z, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * (d - Q[i - 1][0]) / Math.max(1e-6, Q[i][0] - Q[i - 1][0])); } else if (Math.abs(d) < RA) z = Math.max(z, AZ + Math.sqrt(RA * RA - d * d)); } return z; };
  const fz = sp.fender ? smK(sp.fender.z, 0.6) : null, fin = sp.fender ? smK(sp.fender.in, 0) : null;
  const opens = (sp.open || []).map(o => ({u0: o.u[0], u1: o.u[1], floor: o.floor, wall: o.wall ?? 0.04, m: smMat(sp, o.mat || 'bed')}));
  C.openAt = u => { for (const o of opens) if (u > o.u0 && u < o.u1) return o; return null; };
  C.opens = opens;
  // A point on the right half of the section at u: r runs 0-5 from the bottom center, round the lower corner (1-2), up
  // the side (2-3), round the shoulder (3-4) and across the top to the center (5). Returns [v, z].
  C.half = (u, r) => {
    const W = C.W(u), zb = C.z0(u), zs = Math.max(C.zs(u), zb + 0.02), H = zs - zb, Wc = W * kc;
    const d = fz ? Math.min(fin(u), W * 0.6) : 0, Wu = d > 0.002 ? W - d : Wc;   // (the side's width at the shoulder: in from W above a fender line)
    const rt = Math.min(C.rt(u), 0.45 * H, Wu * 0.95), rb = Math.min(rb0(u), 0.3 * H, Wc * 0.95), cr = C.cr(u);
    const seg = Math.min(4, Math.floor(r)), t = r - seg;
    if (seg === 0) return [t * (Wc - rb), zb];
    if (seg === 1) { const a = -Math.PI / 2 + t * Math.PI / 2; return [Wc - rb + rb * Math.cos(a), zb + rb + rb * Math.sin(a)]; }
    if (seg === 2) {
      if (Wu !== Wc) {   // out to W at the fender line, a rounded step in, then straight up
        const rf = Math.min(d, 0.05), zf = clamp(fz(u), zb + rb + 0.02, Math.max(zb + rb + 0.02, zs - rt - rf - 0.01));
        if (t <= 0.5) { const s = t / 0.5; return [Wc + (W - Wc) * Math.sin(s * Math.PI / 2), zb + rb + s * (zf - zb - rb)]; }
        if (t <= 0.62) { const a = (t - 0.5) / 0.12 * Math.PI / 2; return [Wu + (W - Wu) * Math.cos(a), zf + rf * Math.sin(a)]; }
        return [Wu, zf + rf + (t - 0.62) / 0.38 * (zs - rt - zf - rf)];
      }
      const s = 2 * t - 1; return [Wc + (W - Wc) * (1 - s * s), zb + rb + t * (H - rb - rt)];
    }
    if (seg === 3) { const a = t * Math.PI / 2; return [Wu - rt + rt * Math.cos(a), zs - rt + rt * Math.sin(a)]; }
    const o = opens.length ? C.openAt(u) : null;
    if (o) {   // open: across the rim, down the inner wall, across the floor
      const w0 = Wu - rt, wi = Math.max(0.05, Math.min(w0, Wu - o.wall)), fl = clamp(o.floor, zb + 0.02, zs - 0.02);
      if (t <= 0.15) return [w0 + (wi - w0) * t / 0.15, zs];
      if (t <= 0.55) return [wi, zs + (fl - zs) * (t - 0.15) / 0.4];
      return [wi * (1 - (t - 0.55) / 0.45), fl];
    }
    const w = Wu - rt; return [w * (1 - t), zs + cr * (1 - (1 - t) * (1 - t))];
  };
  // Points on the surface by other coordinates (for the patches): the side at a height, the top at a v, the nose or tail
  // at a v and height (found by halving the search)
  const bis = (f, lo, hi, n = 26) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; };
  C.side = (u, z, s) => { const r = bis(r => C.half(u, r)[1] < z, 1, 4); return [u, s * C.half(u, r)[0], z]; };
  C.top = (u, v) => { const r = bis(r => C.half(u, r)[0] > Math.abs(v), 3, 5); return [u, v, C.half(u, r)[1]]; };
  // A point by its distance round the plan outline at height z from the car's center line (negative: the left side),
  // so a lamp can wrap from the nose or tail onto the side
  const OUT = new Map();   // (each height's outline is worked out once)
  const outline = (z, nose) => {
    const u0 = nose ? C.uN : C.uT, u1 = nose ? C.uN0 - 0.5 : C.uT0 + 0.5, key = z.toFixed(5) + nose;
    let pts = OUT.get(key);
    if (!pts) { pts = []; for (let k = 0; k <= 48; k++) { const t = k / 48, u = u0 + (u1 - u0) * (1 - Math.cos(t * Math.PI / 2)); pts.push([u, Math.abs(C.side(u, z, 1)[1])]); } OUT.set(key, pts); }
    return pts;
  };
  C.around = (arc, z, nose) => {
    const a = Math.abs(arc), s = arc < 0 ? -1 : 1, u1 = nose ? C.uN0 - 0.5 : C.uT0 + 0.5, pts = outline(z, nose);
    let L = 0;
    for (let k = 1; k < pts.length; k++) {
      const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      if (L + d >= a) { const t = (a - L) / d, u = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t; return C.side(u, z, s); }
      L += d;
    }
    return C.side(u1, z, s);
  };
  // The other way: how far round the outline (at height z) the point nearest (u, |v|) is
  C.arcOf = (u, v, z, nose) => {
    const pts = outline(z, nose);
    let L = 0, best = 1e9, at = 0;
    for (let k = 0; k < pts.length; k++) {
      if (k) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      const d = Math.hypot(pts[k][0] - u, pts[k][1] - Math.abs(v));
      if (d < best) { best = d; at = L; }
    }
    return at;
  };
  return C;
}
// The profile in use for a car: its own car.smooth, else one worked out from its boxes; defaults filled in (kept)
const SM_SPECS = new Map();
function smoothSpec(id) {
  let sp = SM_SPECS.get(id);
  if (sp) return sp;
  const car = CARS[id], sh = car.shape || {}, raw = car.smooth || smoothFromShape(car);
  sp = Object.assign({}, raw);
  sp.id = id; sp.paint = car.paint;
  sp.axles = sp.axles || sh.axles || [-1.3, 1.3]; sp.track = sp.track ?? sh.track ?? 0.75; sp.r = sp.r ?? car.r ?? 0.3; sp.tw = sp.tw ?? sh.tw ?? 0.1;
  sp.duals = sp.duals ?? sh.duals; sp.allDuals = sp.allDuals ?? sh.allDuals;
  const w = sp.wheel || {};
  sp.wheel = {style: w.style || 'alloy', spokes: w.spokes || 8, hub: w.hub || sh.hub || (w.style === 'steel' || w.style === 'truck' ? '#4c4d4b' : '#8e8f8a'), w: w.w ?? sp.tw};
  SM_SPECS.set(id, sp);
  return sp;
}
// Build a car's mesh at a level of detail, a little at a time: a generator that yields between pieces, so the mesh
// can be built in idle moments (smoothMeshFor drains it at once). Returns the raw grids.
function* smGen(id, lod) {
  const sp = smoothSpec(id), C = smoothLoft(sp), M = SMOOTH_MATS, L1 = lod > 0, mi = m => smMat(sp, m);
  const out = [], pods = [], pocket = [], lenses = [];
  let pop = null;
  // The lower body: stations along the car, dense round the wheel arches and the round ends
  let U = [];
  const nE = L1 ? 6 : 12, du = L1 ? 0.12 : 0.05;
  for (let k = 0; k <= nE; k++) U.push(C.uT0 - (C.uT0 - C.uT) * Math.pow(Math.cos(k / nE * Math.PI / 2), 2 / C.mT));
  for (let u = C.uT0 + du; u < C.uN0 - du / 2; u += du) U.push(u);
  const AD = L1 ? [-0.05, -0.012, 0.012, 0.05] : [-0.06, -0.03, -0.012, -0.003, 0.003, 0.012, 0.03, 0.06];
  for (const [a, RA] of C.arch) for (const e of [a - RA, a + RA]) for (const d of AD) U.push(e + d);
  for (const [a, , , Q] of C.arch) if (Q) for (const k of Q) U.push(a + k[0] - 0.003, a + k[0] + 0.003);
  for (let k = nE; k >= 0; k--) U.push(C.uN0 + (C.uN - C.uN0) * Math.pow(Math.cos(k / nE * Math.PI / 2), 2 / C.mN));
  for (const o of C.opens) for (const e of [o.u0, o.u1]) U.push(e - 0.002, e + 0.002);
  U = U.filter(u => u >= C.uT - 1e-9 && u <= C.uN + 1e-9);
  U.sort((a, b) => a - b);
  if (sp.refine) {   // (a stepped profile: more stations where the shoulder or the sill climbs quickly)
    const V = [U[0]];
    for (let i = 1; i < U.length; i++) {
      const a = U[i - 1], b = U[i], j = Math.max(Math.abs(C.zs(b) - C.zs(a)), Math.abs(C.zb(b) - C.zb(a)), Math.abs(C.W(b) - C.W(a)) * (a > C.uT0 && b < C.uN0 ? 1 : 0));
      const n = a > C.uT0 && b < C.uN0 ? Math.min(4, Math.floor(j / (L1 ? 0.08 : 0.04))) : 0;
      for (let k = 1; k <= n; k++) V.push(a + (b - a) * k / (n + 1));
      V.push(b);
    }
    U = V;
  }
  U = U.filter((u, i) => i === 0 || u - U[i - 1] > 0.002);
  let RH = L1 ? [0, 1, 1.5, 2, 2.33, 2.67, 3, 3.33, 3.67, 4, 4.33, 4.67, 5] : [0, 1, 1.33, 1.67, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5];
  if (sp.fender) RH = RH.filter(r => r <= 2 || r >= 3).concat(L1 ? [2.25, 2.45, 2.5, 2.56, 2.62, 2.8] : [2.15, 2.3, 2.42, 2.48, 2.5, 2.53, 2.56, 2.6, 2.62, 2.7, 2.85]).sort((a, b) => a - b);
  if (C.opens.length) RH = RH.filter(r => r <= 4).concat(L1 ? [4.15, 4.35, 4.55, 4.75, 5] : [4.08, 4.15, 4.2, 4.35, 4.5, 4.55, 4.6, 4.8, 5]);
  const ring = RH.map(r => [r, 1]).concat(RH.slice(1, -1).reverse().map(r => [r, -1]));
  out.push(celGrid(U.length, ring.length, true, (i, j) => { const [v, z] = C.half(U[i], ring[j][0]); return [U[i], v * ring[j][1], z]; }, (i, j) => {
    const r0 = ring[j][0], r1 = ring[(j + 1) % ring.length][0];
    if (r0 < 1.6 && r1 < 1.6) return M.under;
    if (C.opens.length && r0 >= 4.15 && r1 >= 4.15) { const o = C.openAt(U[i]) || C.openAt(U[i + 1]); if (o) return o.m; }
    return M.paint;
  }));
  yield;
  // The greenhouse: stations from its back to its front, with a station on every edge of the glass. A section's right
  // half: buried under the belt, the belt, the top of the window seal, up the side, then round the roof's edge to the
  // middle of the top.
  if (sp.gh) {
    const g = sp.gh, zr = smK(g.zr), Wb = smK(g.Wb), Wt = smK(g.Wt), g0 = g.zr[0][0], g1 = g.zr[g.zr.length - 1][0];
    const ws = g.ws || [g1 + 1, g1 + 1], rw = g.rw || [g0 - 1, g0 - 1], sd = g.side, pil = g.pillars || [], rg = g.roofGlass;
    let G = [];
    for (let u = g0; u <= g1 + 1e-4; u += L1 ? 0.12 : 0.04) G.push(u);
    G.push(g1, ws[0], ws[1], rw[0], rw[1]);
    if (sd) G.push(sd[0]);
    if (g.lean) G.push(sd[1]);
    for (const p of pil) G.push(p[0], p[1]);
    if (rg) G.push(rg[0], rg[1]);
    for (const p of g.mats || []) G.push(p[0], p[1]);
    G = G.filter(u => u >= g0 - 1e-9 && u <= g1 + 1e-4);
    G.sort((a, b) => a - b); G = G.filter((u, i) => i === 0 || u - G[i - 1] > 0.006);
    const nS = L1 ? 2 : 4, nR = L1 ? 7 : 14, belt = g.belt || 0.55, seal = g.seal ?? 0.035;
    const gSec = u => {
      const z1 = zr(u), zs = C.zs(u), buried = z1 - zs < 0.012, zb = buried ? z1 - 0.03 : zs, hG = Math.max(0.004, z1 - zb), wb = Wb(u), wt = Wt(u);
      const zs2 = zb + belt * hG, pts = [[1, zb - 0.06], [1, zb], [1, zb + Math.min(seal, 0.25 * hG)]];
      for (let k = 1; k <= nS; k++) pts.push([1, pts[2][1] + (zs2 - pts[2][1]) * k / nS]);
      for (let k = 1; k <= nR; k++) { const a = k / nR * Math.PI / 2; pts.push([Math.pow(Math.cos(a), 2 / 3), zs2 + (z1 - zs2) * Math.pow(Math.sin(a), 2 / 3)]); }
      return pts.map(([cv, z]) => [cv * (wb + (wt - wb) * clamp((z - zb) / hG, 0, 1)), z]);
    };
    const SEC = G.map(gSec), HN = 3 + nS + nR, gcols = HN * 2 - 1, qG = Math.round(nR * 4 / 14), qP = Math.round(nR * 6 / 14), edge = g.edge ?? 1;
    const gm0 = mi(g.mat || 'paint'), gmAt = u => { for (const p of g.mats || []) if (u >= p[0] && u <= p[1]) return mi(p[2]); return gm0; }, sealM = mi(g.sealMat || 'trim');
    // (lean: the points round the side glass's rear edge slide along the surface with their height, most at the edge
    // itself, easing to nothing 0.4 m ahead of it, 0.26 m behind it and across the roof)
    const leanU = (u, h, z) => {
      const d = u - sd[1], q = h - 2 - nS, w = clamp(d > 0 ? 1 - d / 0.4 : 1 + d / 0.26, 0, 1) * clamp((qP - q) / Math.max(1, qP - qG), 0, 1);
      return u + sd[2] * Math.max(0, z - sd[3]) * w;
    };
    const PTS = g.lean && G.map((u, i) => SEC[i].map(([v, z], h) => {
      let u1 = u; for (let k = 0; k < 3; k++) { u1 = leanU(u, h, z); if (u1 === u) break; [v, z] = gSec(u1)[h]; }
      return [u1, v, z];
    }));
    const gPt = (i, j) => { const h = j < HN ? j : gcols - 1 - j; if (PTS) { const [u, v, z] = PTS[i][h]; return [u, j < HN ? v : -v, z]; } const [v, z] = SEC[i][h]; return [G[i], j < HN ? v : -v, z]; };
    out.push(celGrid(G.length, gcols, false, gPt, (i, j) => {
      const hq = j < HN - 1 ? j : gcols - 2 - j, uc = (G[i] + G[i + 1]) / 2, gm = gmAt(uc), zc = (SEC[i][hq][1] + SEC[i][hq + 1][1] + SEC[i + 1][hq][1] + SEC[i + 1][hq + 1][1]) / 4;
      const sideGlass = !!sd && uc <= sd[0] && uc >= sd[1] + (g.lean ? 0 : (zc - sd[3]) * sd[2]);
      if (hq === 0) return gm;
      if (hq === 1) return sideGlass ? sealM : gm;
      const q = hq - 2 - nS;
      if (q < qG) { if (!sideGlass) return gm; for (const p of pil) if (uc >= p[0] && uc <= p[1]) return mi(p[2] || 'trim'); return M.glass; }
      if (q < qP) return gm;
      if (uc > ws[0]) return M.glass;
      if (uc > ws[1]) return sealM;
      if (uc >= rw[0]) return rg && uc >= rg[0] && uc <= rg[1] && !(rg[2] && hq >= HN - 3) ? (g.rgMat ? mi(g.rgMat) : M.glass) : gm;
      if (uc >= rw[1]) return sealM;
      return q >= qP + edge ? M.glass : gm;
    }));
    // flat walls closing an upright end: the section's rows from the belt up, columns across, glass in a window
    for (const [key, i] of [['back', 0], ['front', G.length - 1]]) {
      const b = g[key];
      if (!b) continue;
      const sec = SEC[i], u = G[i], nc = L1 ? 4 : 8, gm = gmAt(u), win = b.win, inset = b.inset ?? 0.08;
      out.push(celGrid(HN - 1, nc * 2 + 1, false, (r, c) => { const [v, z] = sec[r + 1]; return [u, v * (c / nc - 1), z]; }, (r, c) => {
        const zc = (sec[r + 1][1] + sec[r + 2][1]) / 2, vw = Math.min(sec[r + 1][0], sec[r + 2][0]), vc = Math.abs((c + 0.5) / nc - 1) * vw;
        return win && zc > win[0] && zc < win[1] && vc < vw - inset ? M.glass : gm;
      }, 0, () => [i ? 1 : -1, 0, 0]));
    }
    yield;
  }
  // An open car's windshield in its frame
  if (sp.wsFrame) {
    const f = sp.wsFrame, [ub, ut] = f.u, [zb, zt] = f.z, wb = f.w[0], wt = f.w[1] ?? f.w[0] - 0.08, bow = f.bow ?? 0.06, n = L1 ? 3 : 8, fm = mi(f.mat || 'trim');
    const at = (a, b) => [ub + (ut - ub) * a - bow * b * b, b * (wb + (wt - wb) * a), zb + (zt - zb) * a];
    out.push(celGrid(3, 2 * n + 1, false, (i, j) => at(i / 2, j / n - 1), () => M.glass, 0, () => [1, 0, 0.6]));
    const top = [], sides = [[], []];
    for (let j = 0; j <= 2 * n; j++) top.push(at(1, j / n - 1));
    for (let k = 0; k <= 4; k++) { sides[0].push(at(k / 4, -1)); sides[1].push(at(k / 4, 1)); }
    out.push(smTube(top, f.t ?? 0.022, fm, L1 ? 5 : 8), smTube(sides[0], f.t ?? 0.022, fm, L1 ? 5 : 8), smTube(sides[1], f.t ?? 0.022, fm, L1 ? 5 : 8));
  }
  // Patches on the panels: both sides, the nose, the tail and the top (coarser far away, the thin seams left out)
  const st = L1 ? 3 : 1;
  const sideP = (u0, u1, z0, z1, mat, s, off = 0.0025) => celPatch((a, b) => C.side(u0 + (u1 - u0) * a, z0 + (z1 - z0) * b, s), Math.max(1, Math.ceil((u1 - u0) / (0.04 * st))), Math.max(1, Math.ceil((z1 - z0) / (0.04 * st))), off, mat);
  const endP = (v0, v1, z0, z1, mat, nose, off = 0.003) => celPatch((a, b) => C.around(v0 + (v1 - v0) * a, z0 + (z1 - z0) * b, nose), Math.max(2, Math.ceil(Math.abs(v1 - v0) / (0.03 * st))), Math.max(1, Math.ceil((z1 - z0) / (0.03 * st))), off, mat);
  const topP = (u0, u1, v0, v1, mat, off = 0.0025) => celPatch((a, b) => C.top(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b), Math.max(1, Math.ceil((u1 - u0) / (0.05 * st))), Math.max(1, Math.ceil((v1 - v0) / (0.05 * st))), off, mat);
  for (const d of sp.decals || []) {
    const [pl, a0, a1, b0, b1, mat, o = {}] = d;
    let m = mi(mat);
    if (L1 && (m === M.seam || o.fine)) continue;
    if (o.lens && lenses.length < SM_NLENS) { m = SM_LENS0 + lenses.length; lenses.push({slot: lenses.length, i: o.part ?? -1}); }
    if (pl === 'side') { for (const s of o.s ? [o.s] : [-1, 1]) out.push(sideP(a0, a1, b0, b1, m, s, o.off ?? 0.0025)); }
    else if (pl === 'nose' || pl === 'tail') { for (const s of smMirror(a0, a1, o)) out.push(endP(s * a0, s * a1, b0, b1, m, pl === 'nose', o.off ?? 0.003)); }
    else if (pl === 'top') { for (const s of smMirror(b0, b1, o)) out.push(topP(a0, a1, s * b0, s * b1, m, o.off ?? 0.0025)); }
    yield;
  }
  // Pop-up headlamps: down, the cover lies flush in the hood corner, outlined by its shut line from behind the lamp all
  // the way to the hood's front lip (the outer line follows the fender as the nose rounds in). Raised, the whole cover
  // tilts up on a hinge along its back edge: a wedge, its top the body-color cover running to the hood's lip, its sides
  // black, the lamps in its tall front face (pop: the hinge and how far it turns down to lie flush), out of a dark pocket
  if (sp.popups) {
    const P = sp.popups, [uB, uL] = P.u, vIn = P.vIn, uF = P.front ?? uL - 0.025, rise = P.rise ?? 0.15, vMid = P.vMid ?? 0.6, nl = P.lenses ?? 2, nW = L1 ? 4 : 10;
    for (const s of [-1, 1]) {
      const vEdge = u => C.half(u, 3.5)[0] - 0.012;
      if (!L1) {
        const line = (fu, fv, nu) => celPatch((a, b) => C.top(fu(a), s * fv(a, b)), nu, 1, 0.0025, M.seam);
        out.push(line(a => uB + (uL - uB) * a, (a, b) => vIn - 0.004 + 0.008 * b, 10), line(a => uB + (uL - uB) * a, (a, b) => vEdge(uB + (uL - uB) * a) - 0.004 + 0.008 * b, 10),
          line(a => uB + 0.008 * a, (a, b) => vIn + (vEdge(uB) - vIn) * b, 1), line(a => uL - 0.008 + 0.008 * a, (a, b) => vIn + (vEdge(uL) - vIn) * b, 1));
      }
      const hz = u => C.top(u, s * vMid)[2], Hz = hz(uB) + 0.004, Tz = hz(uF) + rise, vI = vIn + 0.006, vO = u => vEdge(u) - 0.006;
      const zt = u => Hz + (u - uB) / (uF - uB) * (Tz - Hz), zb = u => hz(u) - 0.035, WU = []; for (let k = 0; k <= nW; k++) WU.push(uB + (uF - uB) * k / nW);
      pods.push(celGrid(WU.length, 2, false, (i, j) => [WU[i], s * (j ? vO(WU[i]) : vI), zt(WU[i])], () => M.paint, 0, () => [0, 0, 1]),
        celGrid(WU.length, 2, false, (i, j) => [WU[i], s * vO(WU[i]), j ? zt(WU[i]) : zb(WU[i])], () => M.trim, 0, () => [0, s, 0]),
        celGrid(WU.length, 2, false, (i, j) => [WU[i], s * vI, j ? zt(WU[i]) : zb(WU[i])], () => M.trim, 0, () => [0, -s, 0]),
        celGrid(2, 2, false, (i, j) => [uF, s * (j ? vO(uF) : vI), i ? zt(uF) : zb(uF)], () => M.trim, 0, () => [1, 0, 0]));
      const span = (vO(uF) - vI - 0.012) / nl;
      for (let k = 0; k < nl; k++) {
        const a = vI + 0.012 + k * span, b = a + span - 0.012, slot = lenses.length < SM_NLENS ? lenses.length : SM_NLENS - 1;
        if (lenses.length < SM_NLENS) lenses.push({slot, i: -1});
        pods.push(...celBox(uF, uF + 0.01, s > 0 ? a : -b, s > 0 ? b : -a, hz(uF) + 0.012, Tz - 0.016, {top: M.trim, side: M.trim, front: SM_LENS0 + slot, back: M.trim}, 6e-5));
      }
      if (s > 0) pop = {hu: uB, hz: Hz, down: Math.atan2(Tz - Hz, uF - uB) - Math.atan2(hz(uL - 0.005) - Hz, uL - 0.005 - uB)};
      pocket.push(celPatch((a, b) => { const u = uB + 0.006 + (uL - uB - 0.012) * a; return C.top(u, s * (vIn + 0.006 + (vEdge(u) - vIn - 0.012) * b)); }, L1 ? 5 : 10, L1 ? 2 : 4, 0.0015, M.liner));
    }
    yield;
  }
  // Solid parts (mirrors, bumpers, spoilers, tailpipes) and the wheel-well liners
  const NR = L1 ? 12 : 24, nk = L1 ? 2 : 4;
  for (const p of sp.parts || []) {
    const [type, u0, u1, v0, v1, z0, z1, mat, o = {}] = p;
    let m = mi(mat), fm = o.face != null ? mi(o.face) : m;
    if (o.lens && lenses.length < SM_NLENS) {   // (a lamp: its lens lights up and can break)
      const L = SM_LENS0 + lenses.length; lenses.push({slot: lenses.length, i: o.part ?? -1});
      if (fm === M.lens) fm = L; if (m === M.lens) m = L;
    }
    for (const s of smMirror(v0, v1, o)) {
      const V0 = s > 0 ? v0 : -v1, V1 = s > 0 ? v1 : -v0;
      if (type === 'box') out.push(...celBox(u0, u1, V0, V1, z0, z1, {top: o.top ? mi(o.top) : m, side: o.side ? mi(o.side) : m, front: o.front ? mi(o.front) : m, back: o.back ? mi(o.back) : m}));
      else if (type === 'cyl') {
        const g = smCyl(u0, u1, V0, V1, z0, z1, m, o.axis || 'u', L1 ? 8 : 16);
        if (o.rise) for (let q = 0; q < g.P.length; q += 3) g.P[q + 2] += o.rise * (g.P[q] - u0) / (u1 - u0);   // (a slanted tube: a roll bar's brace)
        if (o.run) smRun(g, o.run, z0, z1);
        out.push(g);
      }
      else {
        const g = celRound(u0, u1, V0, V1, z0, z1, m, fm, Math.min(o.rr ?? 0.02, (u1 - u0) / 2.01, (V1 - V0) * 0.495, (z1 - z0) * 0.495), NR, nk, o.zf ?? null);
        if (o.rise) for (let q = 0; q < g.P.length; q += 3) g.P[q + 2] += o.rise * (g.P[q] - u0) / (u1 - u0);   // (a slanted plate: a fender's turned-down end)
        if (o.run) smRun(g, o.run, z0, z1);
        out.push(g);
      }
    }
  }
  if (sp.liner !== 0) {
    const lv = (sp.liner && sp.liner.v) || [sp.track - sp.tw - 0.04, sp.track - sp.tw - 0.02], Lm = {top: M.liner, side: M.liner, front: M.liner, back: M.liner};
    for (const s of [-1, 1]) for (const [a, RA, AZ] of C.arch) {
      if (sp.liner && sp.liner.round) {   // a disc filling the opening: under a low hood a square liner's corners stand through it
        for (const g of [1, -1]) { const d = smCyl(a - RA, a + RA, g > 0 ? lv[0] : -lv[1], g > 0 ? lv[1] : -lv[0], AZ - RA, AZ + RA, M.liner, 'v', L1 ? 12 : 24); for (let q = 2; q < d.P.length; q += 3) d.P[q] = Math.max(d.P[q], 0.15); out.push(d); }
        continue;
      }
      const h = RA - 0.01, lz = (sp.liner && sp.liner.z) || [Math.max(AZ - 0.06, Math.min(C.zb(a - h), C.zb(a + h))), AZ + RA + 0.02];
      if (a - h < C.uT || a + h > C.uN) continue;   // (an axle beyond the body: a semi's drive axles)
      out.push(...celBox(a - h, a + h, ...(s > 0 ? lv : [-lv[1], -lv[0]]), lz[0], lz[1], Lm));
    }
  }
  // The wheels: where each sits (two side by side on a dual axle)
  const frontU = Math.max(...sp.axles), wheels = [];
  for (const u of sp.axles) for (const s of [-1, 1]) {
    if (sp.duals && (u !== frontU || sp.allDuals)) for (const o of [-1, 1]) wheels.push({u, v: s * (sp.track + o * (sp.tw + 0.015)), side: s, front: false});
    else wheels.push({u, v: s * sp.track, side: s, front: u === frontU});
  }
  return {grids: out, pods, pocket, lenses, pop, wheels, wheel: sp.wheel, loft: C, spec: sp};
}
// Grids into one indexed mesh: a vertex per grid point and material, two triangles a quad (those of no area left out);
// lists: {name: [grids]}, each name's triangles one range of the index list
function smPack(lists) {
  const P = [], N = [], Mt = [], I = [], groups = {}, bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
  for (const [name, grids] of Object.entries(lists)) {
    const first = I.length;
    for (const g of grids) {
      const qc = g.wrap ? g.cols : g.cols - 1, map = new Map(), GP = g.P, GN = g.N;
      const vert = (k, m) => {
        const key = k * 64 + m;
        let ix = map.get(key);
        if (ix === undefined) {
          ix = Mt.length; map.set(key, ix);
          P.push(GP[k * 3], GP[k * 3 + 1], GP[k * 3 + 2]); N.push(GN[k * 3], GN[k * 3 + 1], GN[k * 3 + 2]); Mt.push(m);
          if (name === 'body') for (let e = 0; e < 3; e++) { bb[e * 2] = Math.min(bb[e * 2], GP[k * 3 + e]); bb[e * 2 + 1] = Math.max(bb[e * 2 + 1], GP[k * 3 + e]); }
        }
        return ix;
      };
      const tri = (a, b, c, m) => {
        const ax = GP[a * 3], ay = GP[a * 3 + 1], az = GP[a * 3 + 2], ux = GP[b * 3] - ax, uy = GP[b * 3 + 1] - ay, uz = GP[b * 3 + 2] - az, vx = GP[c * 3] - ax, vy = GP[c * 3 + 1] - ay, vz = GP[c * 3 + 2] - az;
        const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
        if (cx * cx + cy * cy + cz * cz < 1e-20) return;   // (no area: a collapsed end, a seam of a closed ring)
        I.push(vert(a, m), vert(b, m), vert(c, m));
      };
      for (let i = 0; i < g.rows - 1; i++) for (let j = 0; j < qc; j++) {
        const j2 = (j + 1) % g.cols, A = i * g.cols + j, B = (i + 1) * g.cols + j, C = (i + 1) * g.cols + j2, D = i * g.cols + j2, m = g.M[i * qc + j];
        tri(A, B, C, m); tri(A, C, D, m);
      }
    }
    groups[name] = [first, I.length - first];
  }
  const n = Mt.length;
  return {positions: new Float32Array(P), normals: new Float32Array(N), materials: new Uint8Array(Mt), indices: n > 65535 ? new Uint32Array(I) : new Uint16Array(I), nVerts: n, nTris: I.length / 3, groups, bbox: bb};
}
// A car's mesh at a level of detail (0 full, 1 reduced), built once (see the top of this file for what it holds)
const SM_MESH = new Map();
function smoothMeshFor(id, lod = 0) {
  const key = id + ':' + lod;
  let m = SM_MESH.get(key);
  if (m) return m;
  const gen = smGen(id, lod);
  let r = gen.next();
  while (!r.done) r = gen.next();
  m = smFinish(id, lod, r.value);
  return m;
}
function smFinish(id, lod, raw) {
  const m = smPack({body: raw.grids, pocket: raw.pocket, pods: raw.pods}), sp = raw.spec, sh = CARS[id].shape;
  Object.assign(m, {id, lod, pop: raw.pop, lenses: raw.lenses, wheels: raw.wheels, wheel: raw.wheel, spec: sp, frontU: Math.max(...sp.axles), wb: Math.max(...sp.axles) - Math.min(...sp.axles)});
  m.len = sh && sh.parts ? Math.max(...sh.parts.map(p => p[2])) - Math.min(...sh.parts.map(p => p[1])) : m.bbox[1] - m.bbox[0];
  m.materialTable = smoothMatTable(sp, {paint: CARS[id].paint});
  SM_MESH.set(id + ':' + lod, m);
  return m;
}
// A wheel, built round its axle in its own frame: x and z across the face (radius 1 = the tire's radius), y outward in
// meters for a tire 0.19 m wide (the shader scales y to the car's tire). The tire's profile is turned round the axle;
// the face is a cover, a dish, a steel wheel or spokes. Shared by every car with the same style.
const SM_WHEEL = new Map();
// The wheels sold as cosmetic parts only (405-cosmetics.js). pat: one spoke's share of the turn, in equal steps, 1 where there is
// metal and 0 where you see through; the box wheels, the garage's and the card pictures read the same pattern (wheelRuns).
// face: the profile from the tire in to the hub, 7 points as the others have (from: how far out the metal starts, for a big rim on
// thin rubber); lip and cap: materials of the outer ring and the hub; twist: how far the spokes lean round, in radians
const WHEEL_X = {
  wire: {pat: '100', lip: 'chrome', cap: 'chrome', face: [[0.62, 0.097], [0.58, 0.07], [0.44, 0.078], [0.27, 0.094], [0.17, 0.112], [0.1, 0.13], [0, 0.134]]},
  fan: {pat: '11110', lip: 'rim', cap: 'black', twist: 0.55, face: [[0.62, 0.097], [0.585, 0.103], [0.44, 0.107], [0.3, 0.109], [0.19, 0.111], [0.12, 0.116], [0, 0.118]]},
  twin: {pat: '1101100000', lip: 'chrome', cap: 'rimdk', face: [[0.62, 0.097], [0.575, 0.082], [0.43, 0.09], [0.29, 0.096], [0.17, 0.1], [0.11, 0.106], [0, 0.108]]},
  big: {pat: '11100', lip: 'chrome', cap: 'chrome', metal: 'chrome', from: 0.79, face: [[0.79, 0.097], [0.75, 0.07], [0.55, 0.092], [0.34, 0.115], [0.2, 0.128], [0.12, 0.134], [0, 0.136]]}
};
// A wheel's metal as [from, to] in turns (0 to 1), its runs of 1s joined up; gaps: the see-through parts instead
function wheelRuns(style, spokes, gaps) {
  const p = WHEEL_X[style].pat, n = p.length, out = [], on = gaps ? '0' : '1';
  for (let i = 0; i < n; i++) if (p[i] === on && p[(i + n - 1) % n] !== on) { let j = i; while (p[(j + 1) % n] === on && j - i < n) j++; for (let k = 0; k < spokes; k++) out.push([(k + i / n) / spokes, (k + (j + 1) / n) / spokes]); }
  return out;
}
function smoothWheelMesh(style = 'cover', spokes = 5, lod = 0) {
  const key = style + spokes + ':' + lod;
  let m = SM_WHEEL.get(key);
  if (m) return m;
  const tire = [[0.6, -0.095], [0.9, -0.095], [0.97, -0.083], [1, -0.06], [1, 0.06], [0.97, 0.083], [0.9, 0.095], [0.62, 0.095]];
  const FACE = {cover: [[0.62, 0.097], [0.5, 0.104], [0.35, 0.111], [0.18, 0.115], [0, 0.116]], dish: [[0.62, 0.097], [0.5, 0.104], [0.35, 0.111], [0.18, 0.115], [0, 0.116]],
    steel: [[0.62, 0.097], [0.56, 0.085], [0.44, 0.078], [0.32, 0.084], [0.22, 0.098], [0.13, 0.104], [0, 0.108]],
    truck: [[0.62, 0.097], [0.57, 0.072], [0.45, 0.06], [0.34, 0.064], [0.27, 0.09], [0.16, 0.11], [0, 0.114]],
    alloy: [[0.62, 0.097], [0.6, 0.104], [0.5, 0.101], [0.36, 0.097], [0.24, 0.101], [0.14, 0.108], [0, 0.11]]};
  const Z = WHEEL_X[style];
  if (Z) { FACE[style] = Z.face; if (Z.from) { tire[0][0] = Z.from - 0.02; tire[7][0] = Z.from; tire[6][0] = 0.93; tire[1][0] = 0.93; } }
  const prof = tire.concat(FACE[style] || FACE.alloy), np = prof.length;
  const profN = prof.map((q, k) => { const a = prof[Math.max(0, k - 1)], b = prof[Math.min(np - 1, k + 1)], nr = b[1] - a[1], nw = -(b[0] - a[0]), l = Math.hypot(nr, nw) || 1; return [nr / l, nw / l]; });   // square to the profile
  const alloy = !(style in FACE) || style === 'alloy', per0 = Math.max(2, Math.ceil(24 / spokes)), per = lod ? Math.max(2, Math.ceil(per0 / 2)) : per0;
  const NS = Z ? spokes * Z.pat.length : alloy ? spokes * per : lod ? 12 : 24, M = SMOOTH_MATS;
  const matOf = (a, p) => {
    if (p < 7) return M.tire;
    if (Z) return p <= 8 ? M[Z.lip] : p >= 12 ? M[Z.cap] : Z.pat[a % Z.pat.length] === '1' ? M[Z.metal || 'rim'] : M.rimdk;
    if (style === 'cover') return p === 9 && a % (lod ? 2 : 4) === 0 ? M.slot : M.cover;   // (six slots in the cover)
    if (style === 'dish') return M.rim;
    if (!alloy) return p === 10 && a % (lod ? 2 : 3) === 0 ? M.slot : p >= np - 3 ? M.chrome : M.rim;
    if (p >= 9 && p <= 11) return a % per < Math.ceil(per * 0.45) ? M.rim : M.rimdk;   // (spokes and the dark gaps between them)
    return p === np - 2 ? M.rimdk : M.rim;
  };
  const g = {rows: NS + 1, cols: np, wrap: false, P: new Float64Array((NS + 1) * np * 3), N: new Float64Array((NS + 1) * np * 3), M: new Uint8Array(NS * (np - 1))};
  for (let a = 0; a <= NS; a++) for (let p = 0; p < np; p++) {
    const an = a / NS * Math.PI * 2 + (Z && Z.twist && p > 8 ? Z.twist * (1 - prof[p][0] / prof[8][0]) : 0), c = Math.cos(an), s = Math.sin(an), o = (a * np + p) * 3;
    g.P[o] = c * prof[p][0]; g.P[o + 1] = prof[p][1]; g.P[o + 2] = s * prof[p][0];
    g.N[o] = c * profN[p][0]; g.N[o + 1] = profN[p][1]; g.N[o + 2] = s * profN[p][0];
  }
  for (let a = 0; a < NS; a++) for (let p = 0; p < np - 1; p++) g.M[a * (np - 1) + p] = matOf(a, p);
  m = smPack({wheel: [g]});
  m.style = style; m.spokes = spokes; m.lod = lod;
  SM_WHEEL.set(key, m);
  return m;
}
// Extra solid parts for one car (a mod's flares, a wing, a bull bar): [[kind, u0, u1, v0, v1, z0, z1], ...] in the box
// model's kinds, as rounded blocks; kept by the caller's key
const SM_KIND_MAT = {p: 'paint', s: 'paint', r: 'paint', bf: 'paint', k: 'trim', sk: 'trim', rk: 'trim', ks: 'trim', i: 'cabin', c: 'chrome', g: 'glass', rg: 'glass',
  hl: 'lens', hlt: 'lens', pl: 'lens', pu: 'trim', tl: 'red', am: 'amber', tr: 'dred', w: 'plate', rw: 'plate', wd: 'wood', gn: 'green', mf: 'flag',
  dw: 'white', rd: 'white', dy: 'yellow', db: 'yellow', dr: 'flag', dk: 'black', dn: 'black', rn: 'black', pp: 'trim', wc: 'cover'};
const SM_EXTRA = new Map();
function smoothExtraMesh(key, parts) {
  let m = SM_EXTRA.get(key);
  if (m) return m;
  const grids = [];
  for (const [k, u0, u1, v0, v1, z0, z1] of parts) {
    const mat = SMOOTH_MATS[SM_KIND_MAT[k] || 'paint'], rr = Math.min(0.03, (u1 - u0) / 3, (v1 - v0) / 3, (z1 - z0) / 3);
    if (u1 - u0 > 0.002 && v1 - v0 > 0.002 && z1 - z0 > 0.002) grids.push(celRound(u0, u1, v0, v1, z0, z1, mat, mat, rr, 16, 2));
  }
  m = smPack({body: grids});
  if (SM_EXTRA.size > 24) SM_EXTRA.clear();
  SM_EXTRA.set(key, m);
  return m;
}
// Damage on a career car: the plan's patches as colored patches over the panels (cached per plan); returns
// {mesh, cols: [[slot, color], ...]}
const SM_DMG = new Map();
function smoothDamageMesh(id, plan) {
  const key = id + '|' + plan.key;
  let d = SM_DMG.get(key);
  if (!d) {
    const sp = smoothSpec(id), C = smoothLoft(sp), cols = [];
    const grids = plan.patches.slice(0, 8).map((p, k) => {
      const s = p.v0 + p.v1 > 0 ? 1 : -1, uc = (p.u0 + p.u1) / 2, lo = C.z0(uc) + 0.045, hi = Math.max(lo + 0.03, C.zs(uc) - 0.02);
      const z0 = clamp(p.z0, lo, hi - 0.02), z1 = clamp(Math.max(z0 + 0.02, p.z1), z0 + 0.02, hi);
      cols.push([SM_DMG0 + k, smCol(p.look[0])]);
      return celPatch((a, b) => C.side(p.u0 + (p.u1 - p.u0) * a, z0 + (z1 - z0) * b, s), Math.max(1, Math.ceil((p.u1 - p.u0) / 0.05)), Math.max(1, Math.ceil((z1 - z0) / 0.05)), 0.005, SM_DMG0 + k);
    });
    d = {mesh: smPack({body: grids}), cols, key};
    if (SM_DMG.size > 12) SM_DMG.clear();
    SM_DMG.set(key, d);
  }
  return d;
}
// Which cars take a smooth body: anything with a profile or a box model, except those without wheels or with moving
// parts (the horse, Boom, the buggy), bikes and trikes, and trailers (their origin is the kingpin)
function smoothCapable(id) {
  const car = CARS[id];
  if (!car) return false;
  if (car.smooth) return true;
  const sh = car.shape;
  return !!(sh && sh.parts && sh.parts.length && sh.axles && sh.axles.length >= 2 && !sh.noWheels && !sh.anim && !sh.bike && !sh.trike && !sh.shadowU && !car.horse && !sh.wheelCol);
}
