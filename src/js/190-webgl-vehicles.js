/* ---------- the WebGL vehicles ---------- */
// Stage 3: every vehicle goes on the graphics chip. While a frame's items are gathered, each vehicle's own drawing code
// runs at once with GLC.rec set: drawBoxNow hands its faces to glcBox instead of painting them, into a buffer written
// fresh each frame and drawn by glsRender with the scenery, so the depth buffer sorts them against buildings, trees and
// the ground exactly. The boxes still run in their usual order; a later one is pulled a hair toward the camera so that it
// wins where two faces lie in the same plane, as it did when painted last. A shadow is still painted in 2D, which now
// lands on the ground under everything, since this all happens before the first slice is copied in. Car lamps become
// halos facing the camera. On the Classic renderer none of this runs and the models paint themselves as before.
const GLC = {on: false, rec: false, cx: 0, cy: 0, seq: 0, reach: 399, ds: [], n: 0, nT: 0, nG: 0, o: null, t: null, g: null, vbo: null, tbo: null, gbo: null, dirt: [], nDirt: 0};   // (dirt: the stretches of the solid list that are dirty cars, 193)
const GLC_V = 180000;   // vertices kept for each list (a car is about 700)
function glcList() { const b = new ArrayBuffer(GLC_V * 28); return {f: new Float32Array(b), u: new Uint32Array(b)}; }
function glcBegin(on) {
  GLC.on = on; GLC.rec = false; GLC.ds.length = 0; GLC.n = GLC.nT = GLC.nG = GLC.nDirt = 0; DIRT.used = 0; smFrame(on);   // (smFrame: the smooth bodies' records, cap and idle building)
  if (on && !GLC.o) { const gl = GLT.gl; GLC.o = glcList(); GLC.t = glcList(); GLC.g = glcList(); GLC.vbo = gl.createBuffer(); GLC.tbo = gl.createBuffer(); GLC.gbo = gl.createBuffer(); }
}
// A vehicle (or anything else made of boxes) for this frame: recorded now on WebGL, or left to the painter on Classic
function glcItem(items, d, x, y, fn, reach = 399) {
  if (!GLC.on) { items.push({d, fn}); return; }
  GLC.rec = true; GLC.cx = x + GOX; GLC.cy = y + GOY; GLC.seq = 0; GLC.reach = reach;   // (into the world's frame from a region's)
  fn();
  GLC.rec = false; GLC.reach = 399; GLC.ds.push(reach > 400 ? d + 1e6 : d);   // (as with scenery: over 400 m of reach sorts first)
}
// A box's faces, as two triangles each. Every box of every vehicle comes through here each frame (a car is about a
// hundred), so it makes no closures or arrays: the box's frame is held in GQ_* while its faces are written by glcQuad,
// which works out each corner once (the two corners the triangles share are copied). The corners, the faces and their
// order are as they always were.
let GQ_R = null, GQ_cp = null, GQ_rx = 0, GQ_ry = 0, GQ_pt = 0, GQ_wdz = 0, GQ_k = 1, GQ_a = 255, GQ_f = null, GQ_u = null, GQ_n = 0;
function glcPut(U, V, Z, c) {
  const R = GQ_R, pt = GQ_pt;
  let x, y, z;
  if (R) {
    const Ur = U - Z * pt, Zr = Z + U * pt;   // (rigidPt, written out)
    x = R.ox + R.fx * Ur + R.rx * V + R.ux * Zr; y = R.oy + R.fy * Ur + R.ry * V + R.uy * Zr; z = R.oz + R.fz * Ur + R.rz * V + R.uz * Zr + LIFT + GQ_wdz;
  } else { const cp = GQ_cp; x = cp.x + cp.hx * U + GQ_rx * V; y = cp.y + cp.hy * U + GQ_ry * V; z = elev(x, y) + Z + U * pt + LIFT; }
  const o = GQ_n * 7, f = GQ_f, k = GQ_k;
  f[o] = CAMX + (x - CAMX) * k + GOX; f[o + 1] = CAMY + (y - CAMY) * k + GOY; f[o + 2] = CAMZ + (z - CAMZ) * k; GQ_u[o + 3] = c; f[o + 4] = GLC.cx; f[o + 5] = GLC.cy; f[o + 6] = GLC.reach; GQ_n++;
}
function glcQuad(col, au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dz) {
  if (GQ_n > GLC_V - 6) return;
  const q = glsCol(NIGHT_K !== null ? nightTint(col, NIGHT_K) : col), p = (GQ_a << 24 | Math.min(255, q[2]) << 16 | Math.min(255, q[1]) << 8 | Math.min(255, q[0])) >>> 0;
  const o = GQ_n * 7, u = GQ_u;
  glcPut(au, av, az, p); glcPut(bu, bv, bz, p); glcPut(cu, cv, cz, p);
  for (let j = 0; j < 7; j++) { u[o + 21 + j] = u[o + j]; u[o + 28 + j] = u[o + 14 + j]; }   // (a and c again, bit for bit)
  GQ_n += 2;
  glcPut(du, dv, dz, p);
}
// A tile of a dented face, in the color dentQuad worked out (DQ_R, DQ_G, DQ_B)
function glcDentTile(au, av, az, bu, bv, bz, cu, cv, cz, du, dv, dz) {
  if (GQ_n > GLC_V - 6) return;
  const p = (GQ_a << 24 | DQ_B << 16 | DQ_G << 8 | DQ_R) >>> 0, o = GQ_n * 7, u = GQ_u;
  glcPut(au, av, az, p); glcPut(bu, bv, bz, p); glcPut(cu, cv, cz, p);
  for (let j = 0; j < 7; j++) { u[o + 21 + j] = u[o + j]; u[o + 28 + j] = u[o + 14 + j]; }
  GQ_n += 2;
  glcPut(du, dv, dz, p);
}
// A box's underside, seen from below (a lamp's arm, an awning, a sign over your head): its side a shade darker
const GLC_UNDER = new Map();
function glcUnder(c) { let v = GLC_UNDER.get(c); if (!v) { if (GLC_UNDER.size > 600) GLC_UNDER.clear(); const g = glsCol(c); GLC_UNDER.set(c, v = `rgb(${g[0] * 0.72 | 0},${g[1] * 0.72 | 0},${g[2] * 0.72 | 0})`); } return v; }
function glcBox(cp, u0, u1, v0, v1, z0, z1, side, top, end) {
  const R = RIGID, wdz = R && CUR_WHEEL ? wheelDz(R, u0, u1, v0, v1) : 0, rx = -cp.hy, ry = cp.hx, ex = CAMX - (R ? R.ox : cp.x), ey = CAMY - (R ? R.oy : cp.y), ez = CAMZ - (R ? R.oz : elev(cp.x, cp.y));
  // (which faces turn toward the eye, measured in the vehicle's own frame)
  const cu = R ? ex * R.fx + ey * R.fy + ez * R.fz : ex * cp.hx + ey * cp.hy, cv = R ? ex * R.rx + ey * R.ry + ez * R.rz : ex * rx + ey * ry, camZ = R ? ex * R.ux + ey * R.uy + ez * R.uz : ez;
  const alpha = Math.round(ctx.globalAlpha * 255), L = alpha < 255 ? GLC.t : GLC.o;
  GQ_R = R; GQ_cp = cp; GQ_rx = rx; GQ_ry = ry; GQ_pt = CUR_PITCH; GQ_wdz = wdz; GQ_k = 1 - GLC.seq++ * 1.5e-5; GQ_a = alpha === 255 && DIRT.box ? DIRT_CODE[CUR_WHEEL ? 3 : DIRT.now] : alpha; GQ_f = L.f; GQ_u = L.u;
  GQ_n = alpha < 255 ? GLC.nT : GLC.n;
  if (DENT_ON && !CUR_WHEEL && R && dentReaches(DENT_ON, u0, u1, v0, v1, z0 - DENT_DZ, z1 - DENT_DZ)) {   // (pushed in here: 143-dents.js)
    const st = DENT_ON, dz = DENT_DZ, T = glcDentTile;
    if (cu > u1) dentQuad(st, dz, end, u1, v0, z0, u1, v1, z0, u1, v1, z1, u1, v0, z1, T);
    if (cu < u0) dentQuad(st, dz, end, u0, v0, z0, u0, v1, z0, u0, v1, z1, u0, v0, z1, T);
    if (cv > v1) dentQuad(st, dz, side, u0, v1, z0, u1, v1, z0, u1, v1, z1, u0, v1, z1, T);
    if (cv < v0) dentQuad(st, dz, side, u0, v0, z0, u1, v0, z0, u1, v0, z1, u0, v0, z1, T);
    if (camZ > z1) dentQuad(st, dz, top, u0, v0, z1, u1, v0, z1, u1, v1, z1, u0, v1, z1, T);
    if (alpha < 255) GLC.nT = GQ_n; else GLC.n = GQ_n;
    return;
  }
  if (cu > u1) glcQuad(end, u1, v0, z0, u1, v1, z0, u1, v1, z1, u1, v0, z1);
  if (cu < u0) glcQuad(end, u0, v0, z0, u0, v1, z0, u0, v1, z1, u0, v0, z1);
  if (cv > v1) glcQuad(side, u0, v1, z0, u1, v1, z0, u1, v1, z1, u0, v1, z1);
  if (cv < v0) glcQuad(side, u0, v0, z0, u1, v0, z0, u1, v0, z1, u0, v0, z1);
  if (R && R.under && camZ < z0) glcQuad(end, u0, v0, z0, u1, v0, z0, u1, v1, z0, u0, v1, z0);   // (its underside, on a machine rolled over)
  else if (!R && z0 > 1 && camZ < z0) glcQuad(z1 - z0 < 0.08 ? side : glcUnder(side), u0, v0, z0, u1, v0, z0, u1, v1, z0, u0, v1, z0);   // (overhead; a thin one is a lens or a light, as bright below)
  if (camZ > z1) glcQuad(top, u0, v0, z1, u1, v0, z1, u1, v1, z1, u0, v1, z1);
  if (alpha < 255) GLC.nT = GQ_n; else GLC.n = GQ_n;
}
// Flat polygons in a vehicle's own frame ([u, v, z] corners, already culled), into the same list as glcBox: the round wheels
function glcFaces(cp, wdz, polys) {
  const R = RIGID, rx = -cp.hy, ry = cp.hx, alpha = Math.round(ctx.globalAlpha * 255), L = alpha < 255 ? GLC.t : GLC.o, f = L.f, u = L.u, cx = GLC.cx, cy = GLC.cy;
  let n = alpha < 255 ? GLC.nT : GLC.n;
  for (const [pts, col] of polys) {
    if (n > GLC_V - pts.length * 3) break;
    const k = 1 - GLC.seq++ * 1.5e-5, q = glsCol(NIGHT_K !== null ? nightTint(col, NIGHT_K) : col), c = ((alpha === 255 && DIRT.box ? DIRT_CODE[3] : alpha) << 24 | Math.min(255, q[2]) << 16 | Math.min(255, q[1]) << 8 | Math.min(255, q[0])) >>> 0;
    const W = pts.map(([U, V, Z]) => { if (R) { const w = rigidPt(R, U, V, Z, 0); w[2] += wdz; return w; } const x = cp.x + cp.hx * U + rx * V, y = cp.y + cp.hy * U + ry * V; return [x, y, elev(x, y) + Z + LIFT]; });
    const put = w => { const o = n * 7; f[o] = CAMX + (w[0] - CAMX) * k + GOX; f[o + 1] = CAMY + (w[1] - CAMY) * k + GOY; f[o + 2] = CAMZ + (w[2] - CAMZ) * k; u[o + 3] = c; f[o + 4] = cx; f[o + 5] = cy; f[o + 6] = GLC.reach; n++; };
    for (let i = 1; i < W.length - 1; i++) { put(W[0]); put(W[i]); put(W[i + 1]); }
  }
  if (alpha < 255) GLC.nT = n; else GLC.n = n;
}
// A flat polygon of [x, y, z] world points in the solid list (a cone's side, a windsock's band)
function glcPoly(pts, col) {
  const q = glsCol(col), p = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0, f = GLC.o.f, u = GLC.o.u, k = 1 - GLC.seq++ * 1.5e-5;
  const put = v => { const o = GLC.n * 7; f[o] = CAMX + (v[0] - CAMX) * k + GOX; f[o + 1] = CAMY + (v[1] - CAMY) * k + GOY; f[o + 2] = CAMZ + (v[2] - CAMZ) * k; u[o + 3] = p; f[o + 4] = GLC.cx; f[o + 5] = GLC.cy; f[o + 6] = GLC.reach; GLC.n++; };
  for (let i = 1; i < pts.length - 1 && GLC.n < GLC_V - 3; i++) { put(pts[0]); put(pts[i]); put(pts[i + 1]); }
}
// A disc facing the camera, its own center its place in the depth order: for smoke, dust and sparks. The alpha can fade
// from the middle to the rim (0-1). (These share the list drawn last, depth tested but leaving no depth behind.)
function glcDisc(x, y, z, R, r, g, b, aMid, aRim) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), L = GLC.g, f = L.f, u = L.u, A = (aMid * 255 + 0.5) | 0, B = (aRim * 255 + 0.5) | 0;
  if (GLC.nG > GLC_V - 24) return;
  const mid = (A << 24 | b << 16 | g << 8 | r) >>> 0, rim = (B << 24 | b << 16 | g << 8 | r) >>> 0, n = R > 0.25 ? 8 : 5;
  const put = (X, Y, Z, col) => { const o = GLC.nG * 7; f[o] = X + GOX; f[o + 1] = Y + GOY; f[o + 2] = Z; u[o + 3] = col; f[o + 4] = x + GOX; f[o + 5] = y + GOY; f[o + 6] = 399; GLC.nG++; };
  for (let i = 0; i < n; i++) {
    const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832;
    put(x, y, z, mid);
    put(x - s * Math.cos(a0) * R - c * CPS * Math.sin(a0) * R, y + c * Math.cos(a0) * R - s * CPS * Math.sin(a0) * R, z + CPC * Math.sin(a0) * R, rim);
    put(x - s * Math.cos(a1) * R - c * CPS * Math.sin(a1) * R, y + c * Math.cos(a1) * R - s * CPS * Math.sin(a1) * R, z + CPC * Math.sin(a1) * R, rim);
  }
}
// A particle's color, as the 2D code keeps it: an [r, g, b] array or 'r,g,b' text
const glcRgb = col => typeof col === 'string' ? col.split(',').map(Number) : col;
// A traffic cone: a dark base and a four-sided spike with a white band, or lying on its side where it was knocked
function glcCone(c, d) {
  const z = elev(c.x, c.y), Q = (dx, dy, h) => [c.x + dx, c.y + dy, z + h];
  if (c.down) {
    const ex = Math.cos(c.a) * 0.36, ey = Math.sin(c.a) * 0.36, nx = -ey * 0.5, ny = ex * 0.5;
    glcPoly([Q(-ex + nx, -ey + ny, 0.05), Q(-ex - nx, -ey - ny, 0.05), Q(ex, ey, 0.09)], '#e8571c');
    return;
  }
  const w = 0.17, b = 0.22;
  glcPoly([Q(-b, -b, 0.04), Q(b, -b, 0.04), Q(b, b, 0.04), Q(-b, b, 0.04)], '#2a2a2a');
  for (const [ax, ay, bx, by] of [[-w, -w, w, -w], [w, -w, w, w], [w, w, -w, w], [-w, w, -w, -w]]) {
    glcPoly([Q(ax, ay, 0.04), Q(bx, by, 0.04), Q(0, 0, 0.7)], '#ee5a1d');
    if (d < 70) glcPoly([Q(ax * 0.65, ay * 0.65, 0.27), Q(bx * 0.65, by * 0.65, 0.27), Q(bx * 0.45, by * 0.45, 0.41), Q(ax * 0.45, ay * 0.45, 0.41)], '#f2f0ea');
  }
}
// A lamp: a soft disc facing the camera with a bright core, a little in front of the part it is on
function glcHalo(x, y, z, rad, r, g, b, alpha) {
  const dx = CAMX - x, dy = CAMY - y, dz = CAMZ - z, d = Math.hypot(dx, dy, dz) || 1, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), L = GLC.g, f = L.f, u = L.u, cx = GLC.cx, cy = GLC.cy;
  const px = x + dx / d * 0.5, py = y + dy / d * 0.5, pz = z + dz / d * 0.5, R0 = Math.max(rad, d * 0.0035);
  const put = (X, Y, Z, col) => { const o = GLC.nG * 7; f[o] = X + GOX; f[o + 1] = Y + GOY; f[o + 2] = Z; u[o + 3] = col; f[o + 4] = cx; f[o + 5] = cy; f[o + 6] = 399; GLC.nG++; };
  const disc = (R, cr, cg, cb, a) => {
    const mid = (Math.round(a * 255) << 24 | cb << 16 | cg << 8 | cr) >>> 0, rim = (cb << 16 | cg << 8 | cr) >>> 0;
    for (let i = 0; i < 10 && GLC.nG < GLC_V - 3; i++) {
      const a0 = i / 10 * Math.PI * 2, a1 = (i + 1) / 10 * Math.PI * 2;
      put(px, py, pz, mid);
      put(px - s * Math.cos(a0) * R - c * CPS * Math.sin(a0) * R, py + c * Math.cos(a0) * R - s * CPS * Math.sin(a0) * R, pz + CPC * Math.sin(a0) * R, rim);
      put(px - s * Math.cos(a1) * R - c * CPS * Math.sin(a1) * R, py + c * Math.cos(a1) * R - s * CPS * Math.sin(a1) * R, pz + CPC * Math.sin(a1) * R, rim);
    }
  };
  disc(R0, r, g, b, 0.62 * alpha);
  disc(R0 * 0.34, Math.min(255, r + 110), Math.min(255, g + 110), Math.min(255, b + 110), alpha);
}
function glcUpload() {
  const gl = GLT.gl, send = (vb, L, n) => { if (n) { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L.f.buffer, 0, n * 7), gl.DYNAMIC_DRAW); } };
  send(GLC.vbo, GLC.o, GLC.n); send(GLC.tbo, GLC.t, GLC.nT); send(GLC.gbo, GLC.g, GLC.nG);
}

