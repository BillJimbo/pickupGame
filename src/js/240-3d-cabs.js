/* ---------- 3D cabs ---------- */
// A cab modeled in the car's own frame (u forward from the car's center, v to the right, z up from the ground) and
// projected from the driver's eye, so it has real depth instead of being a picture laid over the screen. The pitch of
// the road tilts the world, not the cab, so cab points use a fixed horizon (hor) with no slope term.
// Anything closer than a few centimeters to the eye is clipped off before projecting.
// (A rider on a three-wheeler always gets the handlebar view: there is no 2D cockpit for one)
function has3dCab() { return !SHOWCASE && ((CFG.ix && (CFG.ix.bike || CFG.ix.horse)) || (SETTINGS.cockpit !== '2d' && !!cabSpec(CFG.body))); }
function eyePos() { const e = cabSpec(CFG.body).eye; return {u: e.u + SWAY.u, v: e.v + SWAY.v + (SWAY.vb || 0), z: e.z + SWAY.z}; }
// Where the cab is in a car: the hand-built pickup's figures, or worked out from the car's 3D model (see cabGeom)
function cabSpec(body) { return body === CFG.body && cabGLOn() ? scGeo(body) : CAB3D[body] || cabGeom(body); }   // (the smooth cabins have their own eye: 243)
// The eye's view of a point in the car's frame: [right, up, forward], in meters
function cabCam(E, u, v, z) {
  const x = v - E.v, f = u - E.u;
  return LOOK.on ? [x * LOOK.c - f * LOOK.s, z - E.z, x * LOOK.s + f * LOOK.c] : [x, z - E.z, f];   // (mouse look: the head turned by LOOK.yaw, 409-walk.js)
}
// Clips a polygon (in eye space) to what is in front of the near plane
function clipNear(pts, near = 0.04) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ain = a[2] >= near, bin = b[2] >= near;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (near - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]); }
  }
  return out;
}
function cabScreen(H0, c) { return [VW / 2 + c[0] * F / c[2], H0 + LOOK.dy - c[1] * F / c[2]]; }
// A flat polygon in the car's frame, filled; darkened with the time of day (`cabShade`, 241) unless lit (a display, a lamp)
function cabPoly(E, H0, pts, col, lit) {
  const c = clipNear(pts.map(p => cabCam(E, ...p)));
  if (c.length < 3) return;
  seamFill(c.map(q => cabScreen(H0, q)), lit ? col : isNightMap() && !SHOWCASE ? nightTint(col, nightCover(S.x, S.y) === 2 ? -1 : 0) : NIGHT_WORLD && NIGHT_TUNNEL ? nightTint(cabShade(col), 1) : cabShade(col));
}
// A box in the car's frame: only the faces turned toward the eye are drawn (at most three, so they never overlap).
// cols: top, bottom, back (the face toward the rear, u0), front (u1), side.
function cabBox(E, H0, u0, u1, v0, v1, z0, z1, cols) {
  const side = cols.side || cols.back, P = cabPoly.bind(null, E, H0);
  if (E.u < u0) P([[u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1]], cols.back);
  if (E.u > u1) P([[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1]], cols.front || cols.back);
  if (E.v < v0) P([[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1]], side);
  if (E.v > v1) P([[u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1]], side);
  if (E.z > z1) P([[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1]], cols.top || cols.back);
  if (E.z < z0) P([[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0]], cols.bottom || cols.back);
}
// The dash's instruments are flat 2D widgets drawn as if the head faced forward. Looking round, they are drawn into a
// canvas of their own just as they would be looking ahead, then laid onto the dash a patch at a time: a grid of small
// triangles over the instrument's area (hv by hz meters either side of u, v, z, a plane facing back down the car), each
// with its own exact mapping from the straight-ahead picture to the turned one. One mapping for the whole widget (as
// before) could not follow the perspective, so at wide angles the dials ballooned; per patch it follows it closely.
const FLAT = {cv: null, x: null, A: [], B: []};
function cabFlat(E, H0, u, v, z, fn, hv = 0.2, hz = 0.13) {
  if (!LOOK.on) return fn();
  const nv = Math.max(2, Math.ceil(2 * hv / 0.09)), nz = Math.max(2, Math.ceil(2 * hz / 0.09)), A = FLAT.A, B = FLAT.B;
  // the grid's corners in the turned picture (A) and the straight-ahead one (B)
  const keep = [LOOK.on, LOOK.dy];
  let n = 0, any = false, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nv; i++, n++) {
    const pv = v - hv + 2 * hv * i / nv, pz = z + hz - 2 * hz * j / nz;
    LOOK.on = keep[0]; LOOK.dy = keep[1]; A[n] = cabPoint(E, H0, u, pv, pz);
    LOOK.on = false; LOOK.dy = 0; const b = B[n] = cabPoint(E, H0, u, pv, pz);
    if (b) { x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x); y1 = Math.max(y1, b.y); }
    if (A[n]) any = true;
  }
  LOOK.on = keep[0]; LOOK.dy = keep[1];
  if (!any || x1 < x0) return;
  // the widget, drawn straight ahead into the scratch canvas (the same size and transform as the screen)
  if (!FLAT.cv) { FLAT.cv = document.createElement('canvas'); FLAT.x = FLAT.cv.getContext('2d'); }
  const fc = FLAT.cv, fx = FLAT.x, main = ctx, m = main.getTransform();
  if (fc.width !== cv.width || fc.height !== cv.height) { fc.width = cv.width; fc.height = cv.height; }
  const sx = Math.max(0, Math.floor(x0 * m.a + m.e) - 2), sy = Math.max(0, Math.floor(y0 * m.d + m.f) - 2);
  const sw = Math.min(fc.width, Math.ceil(x1 * m.a + m.e) + 2) - sx, sh = Math.min(fc.height, Math.ceil(y1 * m.d + m.f) + 2) - sy;
  if (sw <= 0 || sh <= 0) return;
  fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(sx, sy, sw, sh);
  fx.save(); fx.setTransform(m);
  ctx = fx; LOOK.on = false; LOOK.dy = 0;
  try { fn(); } finally { ctx = main; LOOK.on = keep[0]; LOOK.dy = keep[1]; fx.restore(); }
  // each triangle of the grid copied onto the screen with the mapping its three corners give
  const tri = (a0, a1, a2, b0, b1, b2) => {
    if (!a0 || !a1 || !a2 || !b0 || !b1 || !b2) return;
    const b1x = b1.x - b0.x, b1y = b1.y - b0.y, b2x = b2.x - b0.x, b2y = b2.y - b0.y;
    const a1x = a1.x - a0.x, a1y = a1.y - a0.y, a2x = a2.x - a0.x, a2y = a2.y - a0.y;
    const dB = b1x * b2y - b2x * b1y, dA = a1x * a2y - a2x * a1y;
    if (Math.abs(dB) < 1e-6 || dA * dB <= 0) return;   // (seen from behind, or edge on)
    const i00 = b2y / dB, i01 = -b2x / dB, i10 = -b1y / dB, i11 = b1x / dB;
    const m00 = a1x * i00 + a2x * i10, m01 = a1x * i01 + a2x * i11, m10 = a1y * i00 + a2y * i10, m11 = a1y * i01 + a2y * i11;
    const tx = a0.x - (m00 * b0.x + m01 * b0.y), ty = a0.y - (m10 * b0.x + m11 * b0.y);
    // the clip grown half a pixel round its middle, so no hairline seams show between neighbors
    const cx = (a0.x + a1.x + a2.x) / 3, cy = (a0.y + a1.y + a2.y) / 3, g = p => { const dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1; return [p.x + dx / l * 0.6, p.y + dy / l * 0.6]; };
    const p0 = g(a0), p1 = g(a1), p2 = g(a2);
    // the source: this triangle's corner box in the scratch canvas's pixels
    const qx0 = Math.max(sx, Math.floor(Math.min(b0.x, b1.x, b2.x) * m.a + m.e) - 2), qy0 = Math.max(sy, Math.floor(Math.min(b0.y, b1.y, b2.y) * m.d + m.f) - 2);
    const qx1 = Math.min(sx + sw, Math.ceil(Math.max(b0.x, b1.x, b2.x) * m.a + m.e) + 2), qy1 = Math.min(sy + sh, Math.ceil(Math.max(b0.y, b1.y, b2.y) * m.d + m.f) + 2);
    if (qx1 <= qx0 || qy1 <= qy0) return;
    main.save(); main.beginPath(); main.moveTo(p0[0], p0[1]); main.lineTo(p1[0], p1[1]); main.lineTo(p2[0], p2[1]); main.closePath(); main.clip();
    main.transform(m00, m10, m01, m11, tx, ty);
    main.drawImage(fc, qx0, qy0, qx1 - qx0, qy1 - qy0, (qx0 - m.e) / m.a, (qy0 - m.f) / m.d, (qx1 - qx0) / m.a, (qy1 - qy0) / m.d);
    main.restore();
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nv; i++) {
    const k = j * (nv + 1) + i, k1 = k + 1, k2 = k + nv + 1, k3 = k2 + 1;
    tri(A[k], A[k1], A[k3], B[k], B[k1], B[k3]); tri(A[k], A[k3], A[k2], B[k], B[k3], B[k2]);
  }
}
function cabPoint(E, H0, u, v, z) {
  const c = cabCam(E, u, v, z);
  if (c[2] < 0.05) return null;
  const s = cabScreen(H0, c);
  return {x: s[0], y: s[1], k: F / c[2]};
}
// 1990 pickup in 3D: a long white hood, a tall square dash with a hooded binnacle, upright pillars, vinyl door cards,
// a bench-style passenger seat, a big thin-rimmed four-spoke wheel and the long floor stick
function drawPickupInterior3D() {
  const E = eyePos(), H0 = VH * CAB3D.pickup.hor, B = (...a) => cabBox(E, H0, ...a), Q = pts => col => cabPoly(E, H0, pts, col), full = SETTINGS.quality === 'full';
  const paint = CFG.paint || '#e8e4da', vinyl = '#2c2823', vinylTop = '#3a352e', dark = '#1c1916', trim = '#24201c';
  // The cabin around you from the cabin kit (241): the bed through the back window, the doors, the headliner, the back
  // wall with its sliding window, the bench seat
  const K = cabinKit('pickup');
  if (K) { ckDraw(K.far, E, H0, full); }
  // The hood and the cowl in front of the glass
  const hoodC = {top: tint(paint, -0.04), back: tint(paint, -0.2), side: tint(paint, -0.12)}, dst = playerDentState();
  if (dst) cabDentBox(dst, E, H0, 1.75, 2.62, -0.92, 0.92, 0.42, 1.26, hoodC); else B(1.75, 2.62, -0.92, 0.92, 0.42, 1.26, hoodC);
  B(1.62, 1.75, -0.92, 0.92, 0.42, 1.28, {top: tint(paint, -0.28), back: tint(paint, -0.3)});
  if (dst) cabCracks(E, H0, 1.66, 1.32, 1.32, 1.84, 0.84);
  cabDirt(E, H0, 1.66, 1.32, 1.32, 1.84, 0.84);   // (193)
  // Outside mirrors, seen past the pillars
  if (full) for (const s of [-1, 1]) B(1.42, 1.5, s > 0 ? 0.95 : -1.08, s > 0 ? 1.08 : -0.95, 1.4, 1.5, {back: '#5e7083', top: '#151310', side: '#151310', front: '#151310'});
  if (K) { ckDraw(K.shell, E, H0, full); ckDraw(K.rear, E, H0, full); }
  // The dash: a tall flat top and a square face, with a knee panel below
  B(1.4, 1.66, -0.88, 0.88, 0.92, 1.32, {top: vinylTop, back: vinyl});
  B(1.3, 1.4, -0.88, 0.88, 0.5, 0.92, {top: trim, back: trim});
  // Passenger side of the dash face: two vents, a cassette radio and the glovebox line
  if (full) for (const v of [0.3, 0.52]) { B(1.395, 1.4, v, v + 0.18, 1.22, 1.3, {back: '#141210'}); for (let k = 1; k < 4; k++) B(1.393, 1.395, v, v + 0.18, 1.22 + k * 0.02, 1.223 + k * 0.02, {back: '#2e2a25'}); }
  B(1.395, 1.4, 0.3, 0.7, 1.08, 1.18, {back: '#141210'}); B(1.393, 1.395, 0.37, 0.63, 1.12, 1.145, {back: '#6b8f4e'});
  // The binnacle: a square hood over the dials in front of the driver
  B(1.34, 1.48, -0.64, -0.12, 1.3, 1.44, {top: trim, back: dark, side: trim});
  B(1.335, 1.34, -0.6, -0.16, 1.31, 1.42, {back: '#0e0c0a'});
  // Pillars and the header over the glass
  for (const [a, b] of [[-0.92, -0.8], [0.8, 0.92]]) Q([[1.66, a, 1.32], [1.66, b, 1.32], [1.32, b, 1.86], [1.32, a, 1.86]])('#1d1a17');
  Q([[1.36, -0.92, 1.8], [1.36, 0.92, 1.8], [1.28, 0.92, 1.87], [1.28, -0.92, 1.87]])('#2b2722');
  // The bench seat and the console-less floor (the cabin's walls, headliner and back wall were drawn first, from the kit)
  if (K) ckDraw(K.mid, E, H0, full);
  // Dials in the binnacle: speedo and tach, the gear letter and fuel
  cabFlat(E, H0, 1.33, -0.38, 1.37, () => {
  const sp = cabPoint(E, H0, 1.33, -0.5, 1.37), tc = cabPoint(E, H0, 1.33, -0.26, 1.37), mid = cabPoint(E, H0, 1.33, -0.38, 1.37);
  if (sp && tc && mid) {
    const r = 0.045 * mid.k;
    clusterGauges(tc.x, sp.x, mid.y, r);
    clusterGear(mid.x, mid.y - r * 0.5, r * 0.45);
    miniGauge(mid.x, mid.y + r * 0.45, r * 0.3, fuelFrac(), 'FUEL');
  }
  }, 0.26, 0.1);
  // The pedal readout low on the dash, and the boost gauge on the pillar if fitted
  cabFlat(E, H0, 1.39, -0.76, 1.21, () => { const pd0 = cabPoint(E, H0, 1.39, -0.86, 1.3), pd1 = cabPoint(E, H0, 1.39, -0.67, 1.12);
  if (pd0 && pd1) dashPedals(pd0.x, pd0.y, pd1.x - pd0.x, pd1.y - pd0.y, '#1a1714'); }, 0.1, 0.09);
  if (CFG.turbo || CFG.sc) cabFlat(E, H0, 1.55, -0.78, 1.5, () => { const pb = cabPoint(E, H0, 1.55, -0.78, 1.5); if (pb) pillarBoost(pb.x, pb.y, 0.03 * pb.k); }, 0.07, 0.07);
  // The long floor stick: its knob moves through the gate (sideways across the gate, forward and back along it)
  const g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots, [gx, gy] = slots[String(g)] || slots['0'], [nx, ny] = slots['0'];
  const half = S.grinding ? 0.5 : 1, base = cabPoint(E, H0, 1.45, 0.2, 0.55);
  const knob = cabPoint(E, H0, 1.3 - (gy - ny) / 30 * 0.07 * half, 0.16 + (gx - nx) / 35 * 0.06, 1.18);
  if (base && knob) {
    ctx.strokeStyle = '#141210'; ctx.lineCap = 'round'; ctx.lineWidth = 0.014 * knob.k;
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(knob.x, knob.y); ctx.stroke();
    ctx.fillStyle = '#0f0d0b'; ctx.beginPath(); ctx.arc(knob.x, knob.y, 0.03 * knob.k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a352e'; ctx.beginPath(); ctx.arc(knob.x - 0.009 * knob.k, knob.y - 0.009 * knob.k, 0.009 * knob.k, 0, Math.PI * 2); ctx.fill();
  }
  // The steering wheel: a thin rim and four spokes in a plane tilted back toward the driver, turned by the steering
  const C = {u: 1.28, v: -0.38, z: 1.17}, R = 0.2, tilt = 0.45, rot = -(S.swA || 0);
  const rimPt = a => { const x = Math.cos(a + rot), y = Math.sin(a + rot);   // x across the wheel, y up its face
    return cabPoint(E, H0, C.u - y * R * Math.sin(tilt), C.v + x * R, C.z + y * R * Math.cos(tilt)); };
  const col = cabPoint(E, H0, 1.42, -0.38, 1.12), hub = cabPoint(E, H0, C.u, C.v, C.z);
  if (col && hub) { ctx.strokeStyle = '#151310'; ctx.lineWidth = 0.05 * hub.k; ctx.beginPath(); ctx.moveTo(col.x, col.y); ctx.lineTo(hub.x, hub.y); ctx.stroke(); }
  ctx.strokeStyle = '#151310'; ctx.lineCap = 'round';
  for (const a of [0, Math.PI, Math.PI * 1.38, Math.PI * 1.62]) {
    const p = rimPt(a); if (!p || !hub) continue;
    ctx.lineWidth = 0.022 * hub.k; ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
  const pts = []; for (let i = 0; i <= 40; i++) pts.push(rimPt(i / 40 * Math.PI * 2));
  for (let i = 0; i < 40; i++) {
    const a = pts[i], b = pts[i + 1]; if (!a || !b) continue;
    ctx.lineWidth = 0.02 * (a.k + b.k) / 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  onWheel(E, H0, C, tilt, rot, k => { ctx.fillStyle = '#24201c'; ctx.beginPath(); ctx.ellipse(0, 0, 0.07 * k, 0.055 * k, 0, 0, Math.PI * 2); ctx.fill(); });
}
// Every other car shares one 3D cab, shaped by its own 3D model and tuned by its cockpit settings (ix). From the
// model come the windshield line (the front of the main glass), the belt line (where the glass starts), the roof
// and the width; the nose of the model itself is drawn ahead of the glass, so pop-ups, fender humps, scoops and
// stripes all show over the dash. From ix come the colors, a curved pod or a square binnacle, the wheel, an open
// top, a cockpit-style console and the R34's screen.
const CAB_GEOM = {};
function cabGeom(body) {
  if (CAB_GEOM[body] !== undefined) return CAB_GEOM[body];
  const car = CARS[body], src = car.cab3d || car.shape;   // (a cab3d outline, where a car has one, takes priority)
  if (!src || !(car.ix || car.cab3d)) return (CAB_GEOM[body] = null);
  const parts = src.parts, glass = parts.filter(p => p[0] === 'g');
  const main = glass.reduce((a, b) => (b[6] > a[6] || (b[6] === a[6] && b[2] - b[1] > a[2] - a[1])) ? b : a);
  const ws = main[2], belt = main[5], top = main[6], hw = Math.max(main[4], -main[3]) + 0.03;
  const roof = parts.find(p => (p[0] === 'r' || p[0] === 'rk') && p[5] >= top - 0.02 && p[2] > ws - 0.6);
  // The eye sits a little over half way up the side glass: 18 to 24 cm above the window line, so the roof never
  // touches it and the dash and its readouts sit where they can be seen (the box models' glass is shorter than a real car's)
  const ix = car.ix || car.cab3d.ix, eyeZ = belt + clamp(0.58 * (top - belt), 0.18, 0.24), eyeU = ws - 0.98;
  // The nose, as seen through the glass: every exterior part ahead of the windshield, cut off at the glass
  const front = parts.filter(p => p[2] > ws && !['g', 'r', 'rk', 'rg', 'i', 'tl', 's', 'sk'].includes(p[0]) && p[6] <= belt + 0.4)
    .map(p => [p[0], Math.max(p[1], ws - 0.02), p[2], p[3], p[4], p[5], p[6]]);
  // The boxy models have near-upright glass; a real windshield leans back, its top at least 45 cm behind its base
  // The header rail over the glass: far enough back that it sits about 22 degrees above the eye, as in a real car
  const roofFront = clamp(eyeU + (top - eyeZ) / 0.4, eyeU + 0.2, Math.min(roof ? roof[2] : ws - 0.25, ws - 0.45));
  return (CAB_GEOM[body] = {ws, belt, top, hw, roofFront, open: !!ix.open || !roof, ix, front,
    eye: {u: eyeU, v: -hw * 0.43, z: eyeZ}, hor: 0.38, paint: car.paint || (car.cab3d && car.cab3d.paint)});
}
// The colors for an exterior part seen from inside, in the car's own paint where it is painted
function cabPartCols(k, paint) {
  const P = {top: tint(paint, -0.02), back: tint(paint, -0.22), side: tint(paint, -0.1), front: tint(paint, -0.22)};
  const solid = c => ({top: c, back: tint(c, -0.15), side: tint(c, -0.08), front: tint(c, -0.15)});
  return ({k: solid('#161413'), sk: solid('#161413'), c: solid('#c9c9c4'), hl: solid('#d9d6cc'), hlt: solid('#e8e4d0'), pu: solid('#1d2630'),
    w: solid('#e8e4da'), rw: solid('#e8e4da')})[k] || P;
}
function drawCab3D() {
  const G = cabGeom(CFG.body), ix = G.ix, E = eyePos(), H0 = VH * G.hor, full = SETTINGS.quality === 'full';
  const B = (...a) => cabBox(E, H0, ...a), Q = (pts, col) => cabPoly(E, H0, pts, col);
  // The cabin itself (seats, doors, pillars, headliner, the back of the car, the dash's details): the car's own, from the
  // cabin kit (241); null only if its model has no glass
  const K = cabinKit(CFG.body);
  const paint = CFG.paint || G.paint || '#888888', dash = K ? K.dashCol : ix.dash, dashTop = ckT(dash, 0.12), trim = ix.trim, deep = tint(ix.dash, -0.25);
  const {ws, belt, top, hw} = G, rf = G.open ? ws - 0.25 : G.roofFront, driverV = G.eye.v;
  // The instruments are laid out from the eye, not the window line, so every dial, the pedal readout and the gear
  // gate land on screen whatever the car's shape: D is 30 cm below the eye
  const D = G.eye.z - 0.3;
  // Behind you, through the rear glass: the trunk lid, the bed, a wing
  if (K) ckDraw(K.far, E, H0, full);
  // The nose through the glass, far parts first
  const fr = G.front.slice().sort((a, b) => (b[1] + b[2]) - (a[1] + a[2]));
  const dst = playerDentState();   // (crumpled in a crash: 143-dents.js)
  for (const [k, u0, u1, v0, v1, z0, z1] of fr) if (dst && dentReaches(dst, u0, u1, v0, v1, z0, z1)) cabDentBox(dst, E, H0, u0, u1, v0, v1, z0, z1, cabPartCols(k, paint)); else B(u0, u1, v0, v1, z0, z1, cabPartCols(k, paint));
  if (dst) cabCracks(E, H0, ws, belt + 0.03, rf, top, hw);
  cabDirt(E, H0, ws, belt + 0.03, rf, top, hw);   // (193)
  // Outside mirrors on the doors
  if (full) for (const s of [-1, 1]) B(ws - 0.08, ws, s > 0 ? hw : -hw - 0.13, s > 0 ? hw + 0.13 : -hw, belt + 0.04, belt + 0.13,
    {back: '#5e7083', top: '#151310', side: '#151310', front: '#151310'});
  // The cabin's walls and floor, then the back seats (or cargo area, sleeper, cage)
  if (K) { ckDraw(K.shell, E, H0, full); ckDraw(K.rear, E, H0, full); }
  // The dash: a top that meets the glass, and its face, with a lower panel for the knees
  B(ws - 0.42, ws + 0.02, -hw, hw, belt - 0.42, belt + 0.03, {top: dashTop, back: dash});
  B(ws - 0.52, ws - 0.42, -hw, hw, belt - 0.75, belt - 0.42, {top: deep, back: deep});
  // A cockpit-style console angles toward the driver: a raised block in the middle of the dash
  if (ix.wrap) B(ws - 0.5, ws - 0.42, -0.02, 0.24, belt - 0.5, belt - 0.02, {back: ckT(dash, -0.12), side: ckT(dash, -0.2), top: dashTop});
  const bu = ws - 0.48, bz = D - 0.03;
  // Some cars have their own dashboard (ix.style): the Mk3 VW Cabrio's and the 1991 Celica's, drawn by cabDashVW and
  // cabDashT180; the rest share the generic binnacle, with their own details from the cabin kit
  const CX = {B, Q, E, H0, G, ix, ws, belt, top, hw, D, bu, bz, driverV, dash, dashTop, trim, deep, full, paint};
  if (ix.style === 'vw') cabDashVW(CX);
  else if (ix.style === 't180') cabDashT180(CX);
  else {
  if (K) ckDraw(K.dash, E, H0, full);
  else if (full) {
    for (const v of [0.3, 0.5]) { B(ws - 0.425, ws - 0.42, v, v + 0.16, belt - 0.1, belt - 0.02, {back: '#101012'}); for (let k = 1; k < 3; k++) B(ws - 0.428, ws - 0.425, v, v + 0.16, belt - 0.1 + k * 0.027, belt - 0.097 + k * 0.027, {back: '#2c2c30'}); }
    B(ws - 0.425, ws - 0.42, 0.3, 0.66, belt - 0.22, belt - 0.13, {back: '#101012'}); B(ws - 0.428, ws - 0.425, 0.36, 0.6, belt - 0.19, belt - 0.165, {back: '#4f8fbf'});
  }
  // The binnacle over the dials: a square hood, or a curved pod (a narrower second step on top); a chrome-ringed one on
  // the old cars with a painted metal dash
  const bw = K && (K.S.cluster === 'semi' || K.S.cluster === 'tft') ? 0.3 : 0.24;
  B(bu, ws - 0.3, driverV - bw, driverV + bw, bz, D + 0.14, {top: deep, back: tint(ix.dash, -0.35), side: deep});
  if (ix.cluster === 'pod') B(bu + 0.02, ws - 0.3, driverV - bw + 0.05, driverV + bw - 0.05, D + 0.14, D + 0.17, {top: deep, back: deep, side: deep});
  B(bu - 0.005, bu, driverV - bw + 0.03, driverV + bw - 0.03, bz + 0.01, D + 0.12, {back: '#0b0b0c'});
  }
  if (K && ix.style) ckDraw(K.dash, E, H0, full);   // (the styled dashes draw their own stack: the kit adds only its extras there)
  // The passenger's seat and the console between the seats
  if (K) ckDraw(K.mid, E, H0, full);
  else {
    // (no cabin kit: the old plain cabin)
    for (const [a, b] of [[-hw, -hw + 0.1], [hw - 0.1, hw]]) Q([[ws, a, belt + 0.02], [ws, b, belt + 0.02], [rf, b, top], [rf, a, top]], trim);
    if (!G.open) B(E.u - 0.8, rf, -hw, hw, top + 0.01, top + 0.08, {bottom: tint(trim, 0.15)});
  }
  // Dials, gear letter, fuel and temperature in the binnacle
  cabFlat(E, H0, bu - 0.006, driverV, D + 0.055, () => {
  const sp = cabPoint(E, H0, bu - 0.006, driverV - 0.11, D + 0.055), tc = cabPoint(E, H0, bu - 0.006, driverV + 0.11, D + 0.055), mid = cabPoint(E, H0, bu - 0.006, driverV, D + 0.055);
  if (ix.style) cabDialsStyled(CX);
  else if (sp && tc && mid) {
    const r = 0.048 * mid.k;
    if (ix.digital) digitalCluster(ix.digital, mid.x, mid.y, tc.x - sp.x + 3.3 * r, 2.4 * r);
    else if (K) ckCluster(K, sp, tc, mid, full);
    else {
    clusterGauges(tc.x, sp.x, mid.y, r);
    clusterGear(mid.x, mid.y - r * 0.55, r * 0.42);
    if (full) { miniGauge(sp.x - r * 1.55, mid.y + r * 0.15, r * 0.5, fuelFrac(), 'FUEL'); miniGauge(tc.x + r * 1.55, mid.y + r * 0.15, r * 0.5, tempFrac(), 'TEMP'); }
    }
  }
  }, 0.36, 0.16);
  // Live extras: screens, a clock, a dash-top tach, gauges in the stack
  if (K && full) ckWidgets(K, E, H0);
  // The pedal readout at the left of the dash face (the shift lever itself shows the gear; no gate diagram)
  cabFlat(E, H0, ws - 0.425, -hw + 0.12, D + 0.02, () => { const pd0 = cabPoint(E, H0, ws - 0.425, -hw + 0.05, D + 0.08), pd1 = cabPoint(E, H0, ws - 0.425, -hw + 0.2, D - 0.04);
  if (pd0 && pd1) dashPedals(pd0.x, pd0.y, pd1.x - pd0.x, pd1.y - pd0.y, deep); }, 0.1, 0.09);
  if (CFG.turbo || CFG.sc) cabFlat(E, H0, ws - 0.05, -hw + 0.12, belt + 0.12, () => { const pb = cabPoint(E, H0, ws - 0.05, -hw + 0.12, belt + 0.12); if (pb) pillarBoost(pb.x, pb.y, 0.028 * pb.k); }, 0.07, 0.07);
  if (ix.screen) {
    const a = cabPoint(E, H0, ws - 0.3, 0.12, belt + 0.12), b = cabPoint(E, H0, ws - 0.3, 0.36, belt + 0.04);
    if (a && b) { rrect(a.x, a.y, b.x - a.x, b.y - a.y, 3, '#0b0d10'); ctx.fillStyle = '#7fd4ff'; ctx.font = `${Math.round((b.y - a.y) * 0.45)}px "IBM Plex Mono", monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BOOST ' + (boostNow() * CFG.boostPsi).toFixed(1), (a.x + b.x) / 2, (a.y + b.y) / 2); }
  }
  // The stick (or the automatic's lever) and the parking brake
  if (K) ckShifter(K, E, H0, G, D);
  else if (!isColumnShift()) {
    const g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots, [gx, gy] = slots[String(g)] || slots['0'], [nx, ny] = slots['0'];
    const half = S.grinding ? 0.5 : 1, base = cabPoint(E, H0, ws - 0.55, 0.06, D - 0.65);
    const knob = cabPoint(E, H0, ws - 0.62 - (gy - ny) / 30 * 0.05 * half, 0.06 + (gx - nx) / 35 * 0.045, D - 0.2);
    if (base && knob) {
      ctx.strokeStyle = '#2a2a2e'; ctx.lineCap = 'round'; ctx.lineWidth = 0.014 * knob.k;
      ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(knob.x, knob.y); ctx.stroke();
      ctx.fillStyle = '#0f0f11'; ctx.beginPath(); ctx.arc(knob.x, knob.y, 0.026 * knob.k, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The wheel: set low enough that its rim passes under the dials rather than across them
  const C = {u: E.u + 0.5, v: driverV, z: G.eye.z - 0.45}, R = ix.wheel === 3 ? 0.175 : 0.185, tilt = 0.38, rot = -(S.swA || 0);
  const rimPt = a => { const x = Math.cos(a + rot), y = Math.sin(a + rot); return cabPoint(E, H0, C.u - y * R * Math.sin(tilt), C.v + x * R, C.z + y * R * Math.cos(tilt)); };
  const hub = cabPoint(E, H0, C.u, C.v, C.z), colm = cabPoint(E, H0, C.u + 0.16, C.v, C.z - 0.08);
  // (the cars without their own styled dash take the wheel of their era and kind from the kit; a big truck wheel is wider)
  if (K && !ix.style) ckWheel(K, E, H0, C, K.S.wheel === 'big' ? 0.24 : K.S.wheel === 'horn' || K.S.wheel === 'wood' ? 0.2 : K.S.wheel === 'race' ? 0.165 : R, tilt);
  ctx.strokeStyle = '#141416'; ctx.lineCap = 'round';
  if (!(K && !ix.style) && colm && hub) { ctx.lineWidth = 0.05 * hub.k; ctx.beginPath(); ctx.moveTo(colm.x, colm.y); ctx.lineTo(hub.x, hub.y); ctx.stroke(); }
  // Three on the tree: a chrome lever out of the column's right side just behind the wheel, angled up so its black knob
  // shows past the rim. Toward you or away picks the plane (R and 1, or 2 and 3), up or down the gear.
  if (isColumnShift()) {
    const L = columnLeverPos(), pv = cabPoint(E, H0, C.u + 0.09, C.v + 0.03, C.z - 0.045);
    const mid = cabPoint(E, H0, C.u + 0.05 + L.pull * 0.015, C.v + 0.17, C.z + 0.04 + L.up * 0.02);
    const end = cabPoint(E, H0, C.u + 0.01 + L.pull * 0.035, C.v + 0.3, C.z + 0.105 + L.up * 0.035);
    if (pv && mid && end) {
      ctx.fillStyle = '#1a1a1c'; ctx.beginPath(); ctx.arc(pv.x, pv.y, 0.024 * pv.k, 0, Math.PI * 2); ctx.fill();   // the collar
      ctx.strokeStyle = '#8f8f8a'; ctx.lineWidth = 0.016 * pv.k; ctx.beginPath(); ctx.moveTo(pv.x, pv.y); ctx.lineTo(mid.x, mid.y); ctx.lineTo(end.x, end.y); ctx.stroke();
      ctx.strokeStyle = '#d6d6d0'; ctx.lineWidth = 0.006 * pv.k; ctx.beginPath(); ctx.moveTo(pv.x, pv.y - 0.004 * pv.k); ctx.lineTo(mid.x, mid.y - 0.004 * mid.k); ctx.lineTo(end.x, end.y - 0.003 * end.k); ctx.stroke();   // its shine
      ctx.fillStyle = '#0e0e10'; ctx.beginPath(); ctx.arc(end.x, end.y, 0.022 * end.k, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(end.x - 0.007 * end.k, end.y - 0.007 * end.k, 0.007 * end.k, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (K && !ix.style) return;
  ctx.strokeStyle = '#141416';
  const spokes = ix.style === 'vw' ? [-0.12, Math.PI + 0.12, Math.PI * 1.36, Math.PI * 1.64] : ix.wheel === 3 ? [0, Math.PI, Math.PI * 1.5] : [0, Math.PI, Math.PI * 1.38, Math.PI * 1.62];
  for (const a of spokes) { const p = rimPt(a); if (!p || !hub) continue; ctx.lineWidth = 0.026 * hub.k; ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
  const pts = []; for (let i = 0; i <= 40; i++) pts.push(rimPt(i / 40 * Math.PI * 2));
  for (let i = 0; i < 40; i++) { const a = pts[i], b = pts[i + 1]; if (!a || !b) continue; ctx.lineWidth = (ix.wheel === 3 ? 0.028 : 0.022) * (a.k + b.k) / 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  // A center stripe at the top of the rim, so you can see the wheel turn even when only its top shows
  const m0 = rimPt(Math.PI / 2 - 0.07), m1 = rimPt(Math.PI / 2 + 0.07);
  if (m0 && m1) { ctx.strokeStyle = ix.wheel === 3 ? '#c9c4b8' : '#5a5a60'; ctx.lineWidth = (ix.wheel === 3 ? 0.03 : 0.024) * m0.k; ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke(); }
  if (hub && ix.style === 'vw') {
    // The 2001 Cabrio's wheel: a big padded airbag hub, a rounded square, with the VW roundel in the middle
    onWheel(E, H0, C, tilt, rot, k => {
      ctx.fillStyle = '#18181a'; ctx.beginPath(); ctx.ellipse(0, 0, 0.115 * k, 0.085 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = Math.max(1, 0.006 * k); ctx.stroke();
      vwRoundel(0, 0, 0.024 * k, 0);
    });
  } else if (hub && ix.style === 't180') {
    // The Celica's three-spoke wheel: a wide padded center with the Toyota emblem
    onWheel(E, H0, C, tilt, rot, k => { ctx.fillStyle = '#26272b'; ctx.beginPath(); ctx.ellipse(0, 0, 0.075 * k, 0.055 * k, 0, 0, Math.PI * 2); ctx.fill(); toyotaEmblem(0, 0, 0.016 * k, 0); });
  } else onWheel(E, H0, C, tilt, rot, k => { ctx.fillStyle = '#1f1f22'; ctx.beginPath(); ctx.ellipse(0, 0, 0.055 * k, 0.045 * k, 0, 0, Math.PI * 2); ctx.fill(); });
}
// Draws the middle of a 3D steering wheel (its pad, badge and buttons) as one piece with the rim: the canvas is laid onto
// the wheel's own plane, tilted and turned exactly as the rim's points are, so fn can draw round (0, 0) as if looking
// straight at a wheel held straight (y down, in pixels at the hub's distance). C, tilt, rot: as for the rim.
function onWheel(E, H0, C, tilt, rot, fn) {
  const c = Math.cos(rot), s = Math.sin(rot), e = 0.05;
  const at = (lx, ly) => { const x = lx * c + ly * s, y = lx * s - ly * c; return cabPoint(E, H0, C.u - y * Math.sin(tilt), C.v + x, C.z + y * Math.cos(tilt)); };
  const o = at(0, 0), a = at(e, 0), b = at(-e, 0), d = at(0, e), f = at(0, -e);
  if (!o || !a || !b || !d || !f) return;
  const k = 2 * e * o.k;
  ctx.save(); ctx.transform((a.x - b.x) / k, (a.y - b.y) / k, (d.x - f.x) / k, (d.y - f.y) / k, o.x, o.y);
  fn(o.k); ctx.restore();
}
// Badges on the wheel hubs
function vwRoundel(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#c9cdd2'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c3f8c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8ebef'; ctx.lineWidth = Math.max(1, r * 0.14); ctx.lineJoin = 'round'; ctx.beginPath();
  ctx.moveTo(-r * 0.45, -r * 0.55); ctx.lineTo(0, r * 0.1); ctx.lineTo(r * 0.45, -r * 0.55);                      // the V
  ctx.moveTo(-r * 0.7, -r * 0.2); ctx.lineTo(-r * 0.35, r * 0.62); ctx.lineTo(0, r * 0.1); ctx.lineTo(r * 0.35, r * 0.62); ctx.lineTo(r * 0.7, -r * 0.2);   // the W
  ctx.stroke(); ctx.restore();
}
function toyotaEmblem(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.strokeStyle = '#b9bcc2'; ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.4, r, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -r * 0.35, r * 0.8, r * 0.38, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.34, r * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
// A disc of a knob on a dash face (u, v, z in the car's frame), with a white pointer at angle a
function cabKnob(CX, u, v, z, rad, col, a) {
  if (CX.mesh) { CX.mesh.knob([u + 0.008, v, z], [-1, 0, 0], rad, 0.016, scM(col), a !== undefined ? scM('#e8e8e2') : null); return; }   // (into a smooth cabin: 244)
  const p = cabPoint(CX.E, CX.H0, u, v, z); if (!p) return;
  const r = rad * p.k;
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = Math.max(1, r * 0.15); ctx.stroke();
  if (a !== undefined) { ctx.strokeStyle = '#e8e8e2'; ctx.lineWidth = Math.max(1, r * 0.18); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.sin(a) * r * 0.85, p.y - Math.cos(a) * r * 0.85); ctx.stroke(); }
}
// The Mk3 VW Cabrio's dashboard (the 2001 Cabrio and Greta): a long flat black dash; a rounded hood over the instruments
// that curls forward at the top; the center stack, from the top: two tall vents with the red hazard switch between them,
// the radio, then the three round heater knobs (temperature, fan, where the air goes) over a row of buttons (A/C,
// recirculation, rear window); round-ended vents at each end of the dash; and the glovebox in front of the passenger
function cabDashVW(CX) {
  const {B, Q, ws, belt, hw, D, bu, bz, driverV: dv, dash, deep, full} = CX, face = ws - 0.425, black = '#111113', slat = '#2c2c30';
  // The instrument hood: a box with an arched lip across its front, curling over the dials
  B(bu, ws - 0.3, dv - 0.25, dv + 0.25, bz, D + 0.12, {top: deep, back: tint(dash, -0.35), side: deep});
  const arc = []; for (let i = 0; i <= 12; i++) { const t = i / 12, v = dv - 0.25 + t * 0.5; arc.push([bu - 0.025, v, D + 0.1 + 0.022 * Math.sin(t * Math.PI)]); }
  Q(arc.concat([[bu, dv + 0.25, D + 0.09], [bu, dv - 0.25, D + 0.09]]), tint(dash, -0.12));
  B(bu - 0.005, bu, dv - 0.225, dv + 0.225, bz + 0.01, D + 0.11, {back: '#070708'});
  // The center stack's surround, a little proud of the dash
  B(face - 0.012, face, -0.125, 0.125, belt - 0.4, belt - 0.015, {back: tint(dash, 0.05), side: deep});
  const f = face - 0.014;
  for (const [v0, v1] of [[-0.115, -0.025], [0.025, 0.115]]) {   // the two tall center vents
    B(f - 0.003, f, v0, v1, belt - 0.15, belt - 0.03, {back: black});
    if (full) for (let k = 1; k < 6; k++) B(f - 0.005, f - 0.003, v0 + 0.004, v1 - 0.004, belt - 0.15 + k * 0.02, belt - 0.145 + k * 0.02, {back: slat});
  }
  B(f - 0.004, f, -0.018, 0.018, belt - 0.11, belt - 0.07, {back: '#2a2a2e'});   // the hazard switch, a red triangle on it
  const hz = !CX.mesh && cabPoint(CX.E, CX.H0, f - 0.005, 0, belt - 0.09);
  if (hz) { const r = 0.011 * hz.k; ctx.strokeStyle = '#d0281c'; ctx.lineWidth = Math.max(1, r * 0.35); ctx.beginPath(); ctx.moveTo(hz.x, hz.y - r); ctx.lineTo(hz.x + r * 0.95, hz.y + r * 0.7); ctx.lineTo(hz.x - r * 0.95, hz.y + r * 0.7); ctx.closePath(); ctx.stroke(); }
  // The radio: a black face, an amber display, two knobs, a cassette slot
  B(f - 0.004, f, -0.1, 0.1, belt - 0.235, belt - 0.165, {back: '#0c0c0e'});
  B(f - 0.006, f - 0.004, -0.045, 0.045, belt - 0.205, belt - 0.185, {back: '#c98f2c'});
  B(f - 0.006, f - 0.004, -0.04, 0.04, belt - 0.226, belt - 0.218, {back: '#202024'});
  cabKnob(CX, f - 0.008, -0.075, belt - 0.2, 0.011, '#232327'); cabKnob(CX, f - 0.008, 0.075, belt - 0.2, 0.011, '#232327');
  // The heater: three round knobs (the left one's dial runs blue to red), and the buttons under them
  const kz = belt - 0.29;
  B(f - 0.003, f, -0.115, 0.115, belt - 0.335, belt - 0.25, {back: '#151517'});
  const tp = !CX.mesh && cabPoint(CX.E, CX.H0, f - 0.004, -0.07, kz);
  if (tp) { const r = 0.03 * tp.k; ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.strokeStyle = '#2f6fd0'; ctx.beginPath(); ctx.arc(tp.x, tp.y, r, Math.PI * 0.75, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = '#d0381c'; ctx.beginPath(); ctx.arc(tp.x, tp.y, r, Math.PI * 1.5, Math.PI * 2.25); ctx.stroke(); }
  cabKnob(CX, f - 0.01, -0.07, kz, 0.021, '#2a2a2e', 0.5); cabKnob(CX, f - 0.01, 0, kz, 0.021, '#2a2a2e', -0.9); cabKnob(CX, f - 0.01, 0.07, kz, 0.021, '#2a2a2e', 1.4);
  if (full) for (const [v, led] of [[-0.06, '#5fc46a'], [0, '#d9a42a'], [0.06, '#d9a42a']]) {
    B(f - 0.005, f, v - 0.022, v + 0.022, belt - 0.37, belt - 0.345, {back: '#2a2a2e'});
    B(f - 0.007, f - 0.005, v - 0.005, v + 0.005, belt - 0.362, belt - 0.355, {back: led});
  }
  // Round-ended vents at the ends of the dash
  for (const v of [-hw + 0.09, hw - 0.17]) { B(face - 0.004, face, v, v + 0.08, belt - 0.11, belt - 0.04, {back: black}); if (full) for (let k = 1; k < 4; k++) B(face - 0.006, face - 0.004, v + 0.005, v + 0.075, belt - 0.11 + k * 0.018, belt - 0.106 + k * 0.018, {back: slat}); }
  // The glovebox: its outline and latch on the passenger side
  if (full) { B(face - 0.004, face, 0.24, 0.62, belt - 0.4, belt - 0.395, {back: '#0c0c0e'}); B(face - 0.004, face, 0.24, 0.62, belt - 0.255, belt - 0.25, {back: '#0c0c0e'}); B(face - 0.006, face - 0.004, 0.4, 0.46, belt - 0.29, belt - 0.275, {back: '#2c2c30'}); }
}
// The 1991 Celica's dashboard (gray, as most of them were): a wide hood over the dials; the center console angled toward
// the driver (its passenger edge comes back into the cabin), with two vents, the cassette radio, and the climate
// controls as three sliders (temperature, fan, where the air goes) over a row of buttons; long vents at the dash ends
function cabDashT180(CX) {
  const {B, Q, ws, belt, hw, D, bu, bz, driverV: dv, dash, deep, full} = CX, black = '#141518', slat = '#3a3c42';
  // The hood: wide and squared, with a soft lip
  B(bu, ws - 0.3, dv - 0.28, dv + 0.28, bz, D + 0.13, {top: deep, back: tint(dash, -0.3), side: deep});
  B(bu - 0.03, bu, dv - 0.28, dv + 0.28, D + 0.1, D + 0.14, {top: tint(dash, -0.05), back: tint(dash, -0.15), side: deep, bottom: deep});
  B(bu - 0.005, bu, dv - 0.255, dv + 0.255, bz + 0.01, D + 0.1, {back: '#08090a'});
  // The angled console face: u comes back toward the cabin as v goes to the passenger side
  const fu = v => ws - 0.43 - 0.2 * (v + 0.02), v0 = -0.02, v1 = 0.24;
  const panel = (va, vb, za, zb, col, lift = 0) => Q([[fu(va) - lift, va, za], [fu(vb) - lift, vb, za], [fu(vb) - lift, vb, zb], [fu(va) - lift, va, zb]], col);
  // its side wall, so it reads as a raised block
  Q([[ws - 0.42, v1 + 0.005, belt - 0.02], [fu(v1), v1 + 0.005, belt - 0.02], [fu(v1), v1 + 0.005, belt - 0.42], [ws - 0.42, v1 + 0.005, belt - 0.42]], tint(dash, -0.18));
  panel(v0, v1, belt - 0.42, belt - 0.02, tint(dash, 0.04));
  for (const [a, b] of [[0.0, 0.1], [0.12, 0.22]]) { panel(a, b, belt - 0.13, belt - 0.04, black, 0.002); if (full) for (let k = 1; k < 6; k++) panel(a + k * 0.0167 - 0.002, a + k * 0.0167 + 0.002, belt - 0.13, belt - 0.04, slat, 0.004); }
  panel(0.01, 0.21, belt - 0.215, belt - 0.15, '#0c0d0f', 0.002);             // the cassette radio
  panel(0.05, 0.13, belt - 0.19, belt - 0.172, '#7fd08a', 0.004);             // its green display
  panel(0.03, 0.19, belt - 0.208, belt - 0.2, '#25272c', 0.004);              // the tape slot
  // the climate sliders: three slots with a lever in each, then the buttons
  panel(0.0, 0.22, belt - 0.31, belt - 0.235, '#1a1b1f', 0.002);
  for (const [z, pos, col] of [[belt - 0.25, 0.35, '#c44a2a'], [belt - 0.272, 0.6, '#e8e8e2'], [belt - 0.294, 0.2, '#e8e8e2']]) {
    panel(0.02, 0.2, z - 0.003, z + 0.003, '#060607', 0.004);
    const lv = 0.02 + 0.18 * pos; panel(lv - 0.009, lv + 0.009, z - 0.009, z + 0.009, col, 0.008);
  }
  if (full) for (const [a, led] of [[0.02, '#5fc46a'], [0.09, '#d9a42a'], [0.16, '#d9a42a']]) { panel(a, a + 0.05, belt - 0.355, belt - 0.33, '#2c2e33', 0.003); panel(a + 0.02, a + 0.03, belt - 0.347, belt - 0.34, led, 0.005); }
  // the long vents at the dash ends, and the glovebox line
  for (const v of [-hw + 0.08, hw - 0.2]) { B(ws - 0.425, ws - 0.42, v, v + 0.12, belt - 0.09, belt - 0.04, {back: black}); if (full) for (let k = 1; k < 7; k++) B(ws - 0.428, ws - 0.425, v + k * 0.017 - 0.002, v + k * 0.017 + 0.002, belt - 0.09, belt - 0.04, {back: slat}); }
  if (full) { B(ws - 0.425, ws - 0.42, 0.3, 0.64, belt - 0.39, belt - 0.385, {back: '#1e1f23'}); B(ws - 0.428, ws - 0.425, 0.44, 0.5, belt - 0.27, belt - 0.255, {back: '#4a4c52'}); }
}
// The styled cars' dials. VW: tach on the left with the temperature gauge set in its foot, speedometer on the right with
// fuel in its foot, white on black with red needles, a strip of warning lamps and the gear between them. Celica:
// speedometer left, tachometer right, white on black with orange needles, small fuel and temperature dials outboard
function cabDialsStyled(CX) {
  const {E, H0, ix, bu, D, driverV: dv, full} = CX;
  const L = cabPoint(E, H0, bu - 0.006, dv - 0.115, D + 0.05), R = cabPoint(E, H0, bu - 0.006, dv + 0.115, D + 0.05), M = cabPoint(E, H0, bu - 0.006, dv, D + 0.05);
  if (!L || !R || !M) return;
  const r = 0.056 * M.k;
  const tach = (x, st) => dashGauge(x, M.y, r, S.rpm / CFG.gaugeMax, CFG.gaugeMax / 1000, k => String(k), 'RPM x1000', CFG.redZone / CFG.gaugeMax, st);
  const speed = (x, st) => UNITS === 'mph' ? dashGauge(x, M.y, r, Math.abs(S.v) * 2.23694 / 140, 7, k => String(k * 20), 'MPH', undefined, st)
    : dashGauge(x, M.y, r, Math.abs(S.v) * 3.6 / 220, 11, k => k % 2 ? '' : String(k * 20), 'KM/H', undefined, st);
  if (ix.style === 'vw') {
    const st = {face: '#09090a', ring: '#1e1e21', tick: '#e8e8e4', ink: '#f2f2ee', needle: '#e3401b', hub: '#2a2a2e', sub: '#9a9a9e'};
    tach(L.x, st); speed(R.x, st);
    // the small gauges set into the foot of each dial
    if (full) { miniGauge(L.x, M.y + r * 0.62, r * 0.3, tempFrac(), 'TEMP'); miniGauge(R.x, M.y + r * 0.62, r * 0.3, fuelFrac(), 'FUEL'); }
    // the warning lamps between the dials (dark until lit), and the gear
    const lamps = [['#c4161c', S.engineOn ? 0 : 1], ['#ff8a1a', tractionLit() ? 1 : 0], ['#5fc46a', S.regenMode ? 1 : 0], ['#2f6fd0', 0]];   // (the green one: Greta's regen mode)
    lamps.forEach(([c, on], i) => { ctx.fillStyle = on ? c : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(M.x, M.y - r * 0.75 + i * r * 0.22, Math.max(1.5, r * 0.06), 0, Math.PI * 2); ctx.fill(); });
    clusterGear(M.x, M.y + r * 0.35, r * 0.36);
    // the odometer strip
    const od = String(Math.round(48000 + (S.odo || 0) / 1609)).padStart(6, '0');
    ctx.fillStyle = '#0d1a10'; ctx.fillRect(M.x - r * 0.4, M.y + r * 0.78, r * 0.8, r * 0.18);
    ctx.fillStyle = '#9fd8a8'; ctx.font = `${Math.round(r * 0.14)}px "IBM Plex Mono", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(od, M.x, M.y + r * 0.87);
  } else {
    const st = {face: '#0b0c0e', ring: '#26282d', tick: '#e2e2dc', ink: '#ececE6', needle: '#ff6a1a', hub: '#3a3c42', sub: '#a0a2a8'};
    speed(L.x, st); tach(R.x, st);
    clusterGear(M.x, M.y - r * 0.2, r * 0.38);
    if (full) { miniGauge(L.x - r * 1.45, M.y + r * 0.2, r * 0.42, fuelFrac(), 'FUEL'); miniGauge(R.x + r * 1.45, M.y + r * 0.2, r * 0.42, tempFrac(), 'TEMP'); }
  }
}
// The rider's view on a three-wheeler: no cab at all, just the sky, the machine under you and the rider's own body. The
// front wheel and its fender (and the Mazda-Go's girder fork) turn with the bars, the bars turn in the rider's gloved
// hands, the knees and the tank sit below, and the only instrument is a little readout on the headlight (gear, speed).
// Everything is in the machine's frame from ix.bike, drawn from the rider's eye with the same helpers as the 3D cabs.
function drawBikeView() {
  if (CFG.ix.bike.kit) return drawKitBikeView();   // (a kit motorcycle: 242-bike-view.js)
  const bk = CFG.ix.bike, E = eyePos(), H0 = VH * CAB3D[CFG.body].hor, R = CFG.rider;
  const B = (...a) => cabBox(E, H0, ...a), Q = (pts, col) => cabPoly(E, H0, pts, col), paint = CFG.paint || CARS[CFG.body].paint;
  const steer = S.steer * 0.9, cs = Math.cos(steer), sn = Math.sin(steer), piv = bk.pivot;
  // A point turned with the bars, about the steering head
  const T = (u, v, z) => [piv + (u - piv) * cs - v * sn, (u - piv) * sn + v * cs, z];
  const turnedBox = (u0, u1, v0, v1, z0, z1, top, side) => {
    const c = [T(u0, v0, z1), T(u1, v0, z1), T(u1, v1, z1), T(u0, v1, z1)];
    Q([T(u0, v0, z0), T(u1, v0, z0), T(u1, v0, z1), T(u0, v0, z1)], side); Q([T(u0, v1, z0), T(u1, v1, z0), T(u1, v1, z1), T(u0, v1, z1)], side);
    Q(c, top);
  };
  // The front tire (a fat balloon on the ATC), then its fender over it
  const f = bk.front, tw = f.w * 1.6;
  turnedBox(f.u - f.r, f.u + f.r, -tw, tw, 0, f.r * 2 - 0.02, '#1c1a18', '#141210');
  if (bk.fork) for (const s of [-1, 1]) turnedBox(f.u - 0.04, f.u + 0.02, s * 0.12 - 0.02, s * 0.12 + 0.02, f.r, bk.bar.z - 0.02, '#1a1a1a', '#121212');
  const [fu0, fu1, fv, fz0, fz1] = bk.fender;
  turnedBox(fu0, fu1, -fv, fv, fz0, fz1, tint(paint, 0.05), tint(paint, -0.2));
  // The tank between the knees
  const [tu0, tu1, tv, tz0, tz1] = bk.tank;
  B(tu0, tu1, -tv, tv, tz0, tz1, {top: tint(paint, 0.08), side: tint(paint, -0.15), back: tint(paint, -0.1)});
  // The rider's knees and thighs in their trousers
  const kn = bk.knees;
  for (const s of [-1, 1]) B(E.u + 0.05, kn.u + 0.08, s * kn.v - 0.07, s * kn.v + 0.07, kn.z - 0.12, kn.z, {top: tint(R.legs, 0.08), side: tint(R.legs, -0.12), back: R.legs});
  // The headlight nacelle with its little readout, turned with the bars
  const bu = bk.bar.u, bz = bk.bar.z, hw = bk.bar.hw;
  turnedBox(bu + 0.02, bu + 0.12, -0.08, 0.08, bz - 0.06, bz + 0.07, '#1d1d1f', '#151517');
  const rd = cabPoint(E, H0, ...T(bu + 0.02, 0, bz + 0.04));
  if (rd) {
    const k = rd.k, spd = Math.round(Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6));
    rrect(rd.x - 0.06 * k, rd.y - 0.025 * k, 0.12 * k, 0.05 * k, 0.008 * k, '#0b0c0d');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = S.gear === 0 && S.engineOn ? '#5fc46a' : '#e8c84a'; ctx.font = `700 ${Math.round(0.035 * k)}px "Barlow Condensed", Impact, sans-serif`;
    ctx.fillText(S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : String(S.gear), rd.x - 0.03 * k, rd.y);
    ctx.fillStyle = '#c9d6c2'; ctx.font = `600 ${Math.round(0.022 * k)}px "IBM Plex Mono", monospace`; ctx.fillText(String(spd), rd.x + 0.025 * k, rd.y);
    if (S.hot && Math.floor(S.t * 2.5) % 2 === 0) { ctx.fillStyle = '#ff5a4a'; ctx.fillText('HOT', rd.x, rd.y - 0.04 * k); }
  }
  // The bars, the grips, and the rider's arms reaching out to them
  const gl = cabPoint(E, H0, ...T(bu, -hw, bz)), gr = cabPoint(E, H0, ...T(bu, hw, bz)), mid = cabPoint(E, H0, ...T(bu + 0.03, 0, bz + 0.02));
  ctx.lineCap = 'round';
  if (gl && gr && mid) {
    ctx.strokeStyle = '#b9b9b4'; ctx.lineWidth = 0.025 * mid.k;
    ctx.beginPath(); ctx.moveTo(gl.x, gl.y); ctx.quadraticCurveTo(mid.x, mid.y, gr.x, gr.y); ctx.stroke();
  }
  for (const s of [-1, 1]) {
    const grip = cabPoint(E, H0, ...T(bu, s * hw, bz)), sh = cabPoint(E, H0, E.u + 0.06, s * 0.2, E.z - 0.26), el = cabPoint(E, H0, (E.u + bu) / 2, s * (hw + 0.1), bz + 0.02);
    if (!grip) continue;
    // Sleeves: shoulder (just below and beside the eye) to elbow to wrist
    if (sh && el) { ctx.strokeStyle = R.top; ctx.lineWidth = 0.075 * el.k; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(el.x, el.y); ctx.lineTo(grip.x, grip.y); ctx.stroke(); }
    // The grip and the gloved hand wrapped round it, with a lever in front on the ATC's left (the brake)
    ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.ellipse(grip.x, grip.y, 0.05 * grip.k, 0.03 * grip.k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = R.hands; ctx.beginPath(); ctx.ellipse(grip.x, grip.y + 0.008 * grip.k, 0.048 * grip.k, 0.042 * grip.k, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tint(R.hands, 0.15); ctx.beginPath(); ctx.ellipse(grip.x - s * 0.015 * grip.k, grip.y - 0.006 * grip.k, 0.022 * grip.k, 0.016 * grip.k, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The pedal readout in the corner: there is no dash to put it on
  const u = Math.min(VW, VH * 1.6) / 1000;
  dashPedals(14 * u, VH - 150 * u, 120 * u, 120 * u, 'rgba(10,10,10,0.6)');
}
// The view from the saddle (or the buggy's seat): the horse ahead of you, its neck and head bobbing with the stride and
// its ears up, drawn from the same moving model as outside; your gloved hands and the reins; and a small readout of
// the gait, the speed and the horse's wind
function drawHorseView() {
  const E = eyePos(), H0 = VH * CAB3D[CFG.body].hor, R = CFG.rider, car = CARS[CFG.body];
  const coat = (CFG.horse && CFG.horse.coat) || CFG.paint || car.paint, sh3 = c => ({top: tint(c, 0.12), side: tint(c, -0.1), back: c, front: tint(c, -0.2), bottom: tint(c, -0.3)});
  const col = {p: sh3(car.horse && car.horse.coat ? CFG.paint || car.paint : coat), hc: sh3(coat), k: sh3('#1a1614'), wd: sh3('#6b4a2c'), c: sh3('#c9a34a'), rk: sh3('#161413')};
  const parts = car.shape.anim().filter(q => !['rh', 'rj', 'rp', 'rs'].includes(q[0]) && q[2] > E.u + 0.12 && q[0] !== 'rk')
    .sort((a, b) => Math.hypot((b[1] + b[2]) / 2 - E.u, (b[5] + b[6]) / 2 - E.z) - Math.hypot((a[1] + a[2]) / 2 - E.u, (a[5] + a[6]) / 2 - E.z));
  for (const [k, u0, u1, v0, v1, z0, z1] of parts) cabBox(E, H0, Math.max(u0, E.u + 0.1), u1, v0, v1, z0, z1, col[k] || col.p);
  // Hands out in front holding the reins, which run to the bit
  const head = parts.find(q => q[0] === 'k' && q[1] > E.u + 1.2 && q[5] > 1.5) || [0, E.u + 1.6, E.u + 1.7, 0, 0, 1.7, 1.75];
  const bit = cabPoint(E, H0, head[1], 0, (head[5] + head[6]) / 2);
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const hand = cabPoint(E, H0, E.u + 0.42, s * 0.13, E.z - 0.42), sh = cabPoint(E, H0, E.u + 0.05, s * 0.22, E.z - 0.3);
    if (!hand) continue;
    if (bit) { ctx.strokeStyle = '#4a3220'; ctx.lineWidth = Math.max(1.5, 0.012 * hand.k); ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.quadraticCurveTo((hand.x + bit.x) / 2, Math.max(hand.y, bit.y) + 0.06 * hand.k, bit.x + s * 4, bit.y); ctx.stroke(); }
    if (sh) { ctx.strokeStyle = R.top; ctx.lineWidth = 0.08 * hand.k; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(hand.x, hand.y); ctx.stroke(); }
    ctx.fillStyle = R.hands; ctx.beginPath(); ctx.ellipse(hand.x, hand.y, 0.045 * hand.k, 0.035 * hand.k, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The readout: gait, speed and the horse's wind
  const u = Math.min(VW, VH * 1.6) / 1000, x = VW / 2, y = VH - 70 * u;
  const gait = S.gear === -1 ? 'BACKING UP' : !S.engineOn ? 'AT REST' : ({walk: 'WALK', trot: 'TROT', canter: 'CANTER', gallop: 'GALLOP'})[gaitOf(Math.abs(S.v))] || 'STANDING';
  rrect(x - 110 * u, y - 34 * u, 220 * u, 62 * u, 6 * u, 'rgba(12,12,12,0.6)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8c84a'; ctx.font = `700 ${Math.round(22 * u)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillText(gait, x - 40 * u, y - 12 * u);
  ctx.fillStyle = '#e8e4da'; ctx.font = `600 ${Math.round(18 * u)}px "IBM Plex Mono", monospace`; ctx.fillText(Math.round(Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6)) + (UNITS === 'mph' ? ' mph' : ' km/h'), x + 55 * u, y - 12 * u);
  rrect(x - 95 * u, y + 10 * u, 190 * u, 8 * u, 3 * u, '#2a2a2a');
  rrect(x - 95 * u, y + 10 * u, Math.max(4 * u, 190 * u * clamp(S.soc, 0, 1)), 8 * u, 3 * u, S.soc < 0.15 ? '#c4161c' : '#5fc46a');
  ctx.fillStyle = '#9a958a'; ctx.font = `${Math.round(10 * u)}px "IBM Plex Mono", monospace`; ctx.fillText('WIND', x - 108 * u, y + 14 * u);
  dashPedals(14 * u, VH - 150 * u, 120 * u, 120 * u, 'rgba(10,10,10,0.6)');
}
// Boom's own eyes, low to the ground: his arms pumping up from the
// bottom corners with the stride (fur sleeves and tan paws with dark claws), the tips of his quills flicking in at the
// top corners at a sprint. Curled up, the world is seen through a ring of quills turning with the roll. The readout
// shows his gait, the speed and his breath
function drawBoomView() {
  const E = eyePos(), H0 = VH * CAB3D.boom.hor, car = CARS.boom, fur = CFG.paint || car.paint, sp = Math.abs(S.v), ph = S.gaitPh || 0, run = clamp(sp / 18, 0, 1);
  const u = Math.min(VW, VH * 1.6) / 1000;
  if (S.ball) {
    // a ring of quills round the edge, turning as the ball rolls
    const cx = VW / 2, cy = VH / 2, R0 = Math.hypot(VW, VH) * 0.5, n = 28;
    ctx.fillStyle = 'rgba(20,26,36,0.55)'; ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(cx, cy, R0 * 0.72, 0, Math.PI * 2, true); ctx.fill();
    for (let k = 0; k < n; k++) {
      const a = (S.ballA || 0) * 0.5 + k * Math.PI * 2 / n, r1 = R0 * (0.56 + 0.07 * (k % 2)), w = 0.06;
      ctx.fillStyle = k % 2 ? BOOM_COLS.qb : BOOM_COLS.qt;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a - w) * R0 * 1.05, cy + Math.sin(a - w) * R0 * 1.05); ctx.lineTo(cx + Math.cos(a + w) * R0 * 1.05, cy + Math.sin(a + w) * R0 * 1.05); ctx.fill();
    }
  } else {
    // arms pumping: the paw swings forward and up, then back down out of sight
    ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const a = (ph + (sd > 0 ? 0 : 0.5)) * Math.PI * 2, sw = (sp > 0.2 ? 0.06 + 0.22 * run : 0.02) * Math.sin(a);
      const hand = cabPoint(E, H0, E.u + 0.3 + sw * 0.8, sd * 0.2, E.z - 0.32 + Math.max(0, sw) * 0.8), sh = cabPoint(E, H0, E.u + 0.12, sd * 0.27, E.z - 0.45);
      if (!hand || !sh) continue;
      ctx.strokeStyle = fur; ctx.lineWidth = 0.1 * hand.k; ctx.beginPath(); ctx.moveTo(sh.x, sh.y + VH * 0.2); ctx.lineTo(hand.x, hand.y); ctx.stroke();
      ctx.fillStyle = BOOM_COLS.sn; ctx.beginPath(); ctx.ellipse(hand.x, hand.y, 0.045 * hand.k, 0.037 * hand.k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a201a';
      for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.ellipse(hand.x + c * 0.018 * hand.k, hand.y - 0.034 * hand.k, 0.007 * hand.k, 0.011 * hand.k, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    // quill tips flicking in at the top corners as he sprints
    if (run > 0.4) for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const x0 = sd < 0 ? 0 : VW, j = Math.sin(ph * 37 + k * 2) * 6 * u, L = (60 + 40 * run) * u;
      ctx.fillStyle = k % 2 ? BOOM_COLS.qb : BOOM_COLS.qt;
      ctx.beginPath(); ctx.moveTo(x0, k * 26 * u); ctx.lineTo(x0 - sd * (L + j), k * 26 * u + 18 * u); ctx.lineTo(x0, k * 26 * u + 22 * u); ctx.fill();
    }
  }
  // The readout: gait, speed and breath
  const x = VW / 2, y = VH - 70 * u;
  const gait = S.ball ? 'ROLLING' : S.gear === -1 ? 'BACKING UP' : !S.engineOn ? 'RESTING' : boomGait(sp);
  rrect(x - 110 * u, y - 34 * u, 220 * u, 62 * u, 6 * u, 'rgba(12,12,12,0.6)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5fb0ff'; ctx.font = `700 ${Math.round(22 * u)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillText(gait, x - 40 * u, y - 12 * u);
  ctx.fillStyle = '#e8e4da'; ctx.font = `600 ${Math.round(18 * u)}px "IBM Plex Mono", monospace`; ctx.fillText(Math.round(sp * (UNITS === 'mph' ? 2.23694 : 3.6)) + (UNITS === 'mph' ? ' mph' : ' km/h'), x + 55 * u, y - 12 * u);
  rrect(x - 95 * u, y + 10 * u, 190 * u, 8 * u, 3 * u, '#2a2a2a');
  rrect(x - 95 * u, y + 10 * u, Math.max(4 * u, 190 * u * clamp(S.soc, 0, 1)), 8 * u, 3 * u, S.soc < 0.15 ? '#c4161c' : '#5fc46a');
  ctx.fillStyle = '#9a958a'; ctx.font = `${Math.round(10 * u)}px "IBM Plex Mono", monospace`; ctx.fillText('BREATH', x - 112 * u, y + 14 * u);
  dashPedals(14 * u, VH - 150 * u, 120 * u, 120 * u, 'rgba(10,10,10,0.6)');
}
function drawInterior() {
  if (CFG.ix && CFG.ix.boom) { drawBoomView(); return; }
  if (CFG.ix && CFG.ix.horse) { drawHorseView(); return; }
  if (CFG.ix && CFG.ix.bike) { drawBikeView(); return; }
  if (has3dCab()) { if (cabGLOn()) drawSmoothCab(); else if (CFG.body === 'pickup') drawPickupInterior3D(); else drawCab3D(); return; }
  if (CFG.body === 'celica') drawCelicaInterior(); else if (CFG.body === 'ram') drawRamInterior();
  else if (CARS[CFG.body] && CARS[CFG.body].ix) drawSportInterior(CARS[CFG.body].ix); else drawPickupInterior();
}

