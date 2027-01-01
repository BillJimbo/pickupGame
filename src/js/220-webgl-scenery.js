/* ---------- the WebGL scenery ---------- */
// Stage 2: the trees, houses, offices, the speedway's stands, walls and crowd, and the forest's fans, on the graphics
// chip. Everything that does not move is baked once per map (and again when the state's trees change, or snow, or the
// Low setting) into meshes grouped in 128 m chunks; a frame only picks the chunks in reach. The depth buffer sorts it,
// against the WebGL ground too, so a hill hides a tree exactly. Each vertex carries its object's center and reach.
// Cars, smoke and the rest are still painted in 2D, far to near, and must sort with all this, so the scenery is drawn
// in slices: the shader keeps only objects whose center lies in a distance range, the picture is copied into the 2D
// canvas, the 2D objects nearer than that range are painted over it, then the next slice goes on top of them. That is
// the same order the 2D painter used. Slices are only cut where scenery really lies between two 2D objects, at most
// GLS_SLICES a frame (the gaps holding the fewest objects are merged first). Objects with a reach over 400 m (the
// stands and light towers) sort behind everything, as they did in 2D.
const GLS = {prog: null, loc: null, key: '', city: null, parts: [], chunks: [], dyn: null, dynN: 0, dynD: null, ds: new Float32Array(4096)};
const GLS_CHUNK = 128, GLS_SLICES = 8;
function glsInit() {
  const gl = GLT.gl;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
    attribute vec3 aPos; attribute vec4 aCol; attribute vec3 aC;
    uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uSlice; uniform vec2 uRoll;
    uniform vec3 uSC; uniform vec3 uSX; uniform vec3 uSY; uniform vec3 uSZ; uniform float uSnow; ${TILT_GLSL}
    varying vec4 vCol; varying vec3 vL; varying vec3 vW;
    void main() {
      float d = length(aC.xy - uCam.xy), sd = aC.z > 400.0 ? d + 1000000.0 : d;
      if (d > aC.z || sd < uSlice.x || sd >= uSlice.y) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vCol = vec4(0.0); return; }
      float dx = aPos.x - uCam.x, dy = aPos.y - uCam.y;
      float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aPos.z - uCam.z; tilt(f, u);
      float near = 0.5, far = 2000.0;   // (the same camera and depth as the ground's shader)
      gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * (r * uRoll.x + u * uRoll.y) / uSize.x,
                         (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * (u * uRoll.x - r * uRoll.y) / uSize.y,
                         (f * (far + near) - 2.0 * far * near) / (far - near), f);
      vCol = aCol;
      if (uSnow > 0.0) vCol.rgb = mix(vCol.rgb, vec3(0.8), uSnow * 0.38 * smoothstep(0.01, 0.06, vCol.g - vCol.b));   // (changing snow dusts the trees: 091)
      vec3 q = aPos - uSC; vL = vec3(dot(q, uSX), dot(q, uSY), dot(q, uSZ)); vW = aPos - uCam;   // (the sun's shadow map, 225)
    }`));
  // The fragments: the color as built, darkened where a face that looks toward the sun is in another thing's shadow (225).
  // The face's normal comes from how its position changes across the screen (the boxes and polygons are flat)
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0, dv = !!gl.getExtension('OES_standard_derivatives');
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, (dv ? '#extension GL_OES_standard_derivatives : enable\n' : '') + `
    precision ${hp ? 'highp' : 'mediump'} float; varying vec4 vCol; varying vec3 vL; varying vec3 vW;
    uniform vec3 uSun; uniform float uRoof; uniform float uAir; uniform vec3 uAirC;
    ${SHADOW_GLSL}
    ${dv ? DIRT_BOX_GLSL : ''}
    void main() {
      vec3 c = vCol.rgb; float al = vCol.a;
      ${dv ? `float step1 = uKon < 0.5 && al > 0.97 && al < 0.997 ? 1.0 : 0.0; if (step1 > 0.5) al = 1.0;   // (a house roof's stepped boxes: GLS_ROOFS)
      if (uRoof > 0.0 && vCol.a > 0.5) {   // the story's snow, on whatever faces up: roofs, walls' tops, the crowns of trees (092)
        vec3 q = normalize(cross(dFdx(vW), dFdy(vW)));
        c = mix(c, vec3(0.86, 0.88, 0.91), uRoof * max(smoothstep(0.35, 0.75, abs(q.z)), step1 * 0.88) * 0.92);
      }` : ''}
      ${dv ? `if (uKon > 0.5) {   // a dirty car's boxes (193): what each is made of is in the alpha
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        if (dot(n, vW) > 0.0) n = -n;
        c = boxDirt(c, al, vW, n); al = 1.0;
      }` : ''}
      ${dv ? `if (uShK > 0.0 && vCol.a > 0.5) {
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        if (dot(n, vW) > 0.0) n = -n;
        float ndl = dot(n, uSun);
        if (ndl > 0.0) c *= 1.0 - uShK * (1.0 - shadowVis(vL, n, ndl)) * 0.45 * min(1.0, ndl * 1.6);
      }` : ''}
      if (uAir > 0.0) c = mix(c, uAirC, 1.0 - exp(-length(vW) * uAir));   // (the haze off the sea: 184)
      gl_FragColor = vec4(c * al, al);
    }`));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  GLS.prog = prog; GLS.dv = dv;
  const U = n => gl.getUniformLocation(prog, n);
  GLS.loc = {pos: gl.getAttribLocation(prog, 'aPos'), col: gl.getAttribLocation(prog, 'aCol'), c: gl.getAttribLocation(prog, 'aC'),
    cam: U('uCam'), cs: U('uCS'), F: U('uF'), ctr: U('uCtr'), size: U('uSize'), slice: U('uSlice'), roll: U('uRoll'),
    sc: U('uSC'), sx: U('uSX'), sy: U('uSY'), sz: U('uSZ'), sun: U('uSun'), snow: U('uSnow'), roof: U('uRoof'), kOn: U('uKon'), K: U('uK'), Rs: U('uRs'), kO: U('uKo'), kF: U('uKf'), kR: U('uKr'), kU: U('uKu'), kP: U('uKp'), kN: U('uKn'), sh: shadowLocs(gl, prog)};
  GLS.dyn = gl.createBuffer();
}
// A color as [r, g, b]: from [r, g, b], '#rrggbb' or 'rgb(r,g,b)' (the 2D code's shadeCol and tint make these)
const GLS_COLS = new Map();
// The colors the towns' houses are roofed in (340, 350). Their roofs are boxes in steps, mostly upright from the street, so box()
// marks them (alpha 253, drawn solid) for the story's snow to lie on their sides as well
const GLS_ROOFS = new Set(['#5a3d33', '#3e3e44', '#6b5440', '#4a3a2e', '#55402f', '#36383c', '#2e3a4a', '#5a4a3a', '#2f3a44', '#6a4b3a']);
function glsCol(c) {
  if (typeof c !== 'string') return c;
  let v = GLS_COLS.get(c);
  if (!v) {
    if (c[0] === '#') { const n = parseInt(c.slice(1), 16); v = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
    else v = c.match(/[\d.]+/g).slice(0, 3).map(Number);
    GLS_COLS.set(c, v);
  }
  return v;
}
// The mesh builder: objects go in the chunk under their center; a chunk is split where its 16-bit indices would run out
function glsBuilder() {
  const chunks = new Map(); let cur = null, cx = 0, cy = 0, reach = 260;
  const part = () => ({v: [], o: [], t: [], n: 0});
  const B = {
    obj(x, y, r) {
      x += GOX; y += GOY;   // (a region's things, into the world's frame)
      cx = x; cy = y; reach = r;
      const k = Math.floor(x / GLS_CHUNK) + ',' + Math.floor(y / GLS_CHUNK);
      cur = chunks.get(k);
      if (!cur) { cur = {x: (Math.floor(x / GLS_CHUNK) + 0.5) * GLS_CHUNK, y: (Math.floor(y / GLS_CHUNK) + 0.5) * GLS_CHUNK, reach: 0, parts: [part()], objs: []}; chunks.set(k, cur); }
      cur.reach = Math.max(cur.reach, r); cur.objs.push(x, y, r);
    },
    // A flat convex polygon of [x, y, z] points; alpha under 255 goes in the see-through list, drawn after the solid one
    poly(pts, col, alpha = 255) {
      if (cur.parts[cur.parts.length - 1].n + pts.length > 65000) cur.parts.push(part());
      const P = cur.parts[cur.parts.length - 1], c = glsCol(col), n0 = P.n;
      const packed = ((alpha & 255) << 24 | (Math.min(255, c[2]) & 255) << 16 | (Math.min(255, c[1]) & 255) << 8 | (Math.min(255, c[0]) & 255)) >>> 0;
      for (const p of pts) P.v.push(p[0] + GOX, p[1] + GOY, p[2], packed, cx, cy, reach);
      const L = alpha < 250 ? P.t : P.o;
      for (let i = 1; i < pts.length - 1; i++) L.push(n0, n0 + i, n0 + i + 1);
      P.n += pts.length;
    },
    // poly() for a tree's faces, solid, without arrays: n corners from xyz (x, y, z each), the color as r, g, b numbers
    polyN(xyz, n, r, g, b) {
      if (cur.parts[cur.parts.length - 1].n + n > 65000) cur.parts.push(part());
      const P = cur.parts[cur.parts.length - 1], n0 = P.n, v = P.v;
      const packed = (255 << 24 | (Math.min(255, b) & 255) << 16 | (Math.min(255, g) & 255) << 8 | (Math.min(255, r) & 255)) >>> 0;
      for (let k = 0; k < n; k++) v.push(xyz[k * 3] + GOX, xyz[k * 3 + 1] + GOY, xyz[k * 3 + 2], packed, cx, cy, reach);
      for (let i = 1; i < n - 1; i++) P.o.push(n0, n0 + i, n0 + i + 1);
      P.n += n;
    },
    // A pool of light on the ground: a disc fading from the middle (alpha a) to nothing at its rim, in the see-through list
    pool(x, y, r, col, a) {
      const n = 14;
      if (cur.parts[cur.parts.length - 1].n + n * 2 + 1 > 65000) cur.parts.push(part());
      const P = cur.parts[cur.parts.length - 1], c = glsCol(col), n0 = P.n, rgb = (c[2] & 255) << 16 | (c[1] & 255) << 8 | (c[0] & 255);
      const put = (px, py, al) => P.v.push(px + GOX, py + GOY, elev(px, py) + 0.05, (Math.round(al) << 24 | rgb) >>> 0, cx, cy, reach);
      put(x, y, a);
      for (const [k, al] of [[0.45, a * 0.34], [1, 0]]) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; put(x + Math.cos(t) * r * k, y + Math.sin(t) * r * k, al); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, p = n0 + 1 + i, q = n0 + 1 + j; P.t.push(n0, p, q, p, p + n, q + n, p, q + n, q); }
      P.n += n * 2 + 1;
    },
    // The 2D code's own box, in a car-style frame: its corners stand on the ground under each (as proj() does)
    box(cp, u0, u1, v0, v1, z0, z1, side, top, end) {
      const rx = -cp.hy, ry = cp.hx;
      const P = (u, v, z) => { const x = cp.x + cp.hx * u + rx * v, y = cp.y + cp.hy * u + ry * v; return [x, y, (cp.zb === undefined ? elev(x, y) : cp.zb) + z]; };   // (zb: a frame with a height of its own, over sloping ground)
      const al = u1 - u0 > 1.5 && v1 - v0 > 0.8 && GLS_ROOFS.has(side) ? 253 : 255;   // (not a shutter or a door in the same color)
      const q = (a, b, c, d, col) => B.poly([P(...a), P(...b), P(...c), P(...d)], col, al);
      q([u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1], end);
      q([u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1], end);
      q([u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1], side);
      q([u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1], side);
      q([u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1], top);
      if (z0 > 1.7) { const g = glsCol(side); q([u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0], [g[0] * 0.72, g[1] * 0.72, g[2] * 0.72]); }   // (over your head: its underside)
    },
    chunks
  };
  return B;
}
// A tapered cylinder, as frustum(), every side lit by the sun the same way. (Written into scratch arrays, GLS_FR the two
// rings and GLS_FQ a face, and handed to B.polyN: the same corners, colors and order as when each was an array.)
const GLS_FR = new Float64Array(64), GLS_FQ = new Float64Array(48);
function glsFrustum(B, cx, cy, z0, z1, r0, r1, n, rot, rgb, lift, cap) {
  const R = GLS_FR, Q = GLS_FQ;
  for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); R[i * 4] = cx + ca * r0; R[i * 4 + 1] = cy + sa * r0; R[i * 4 + 2] = cx + ca * r1; R[i * 4 + 3] = cy + sa * r1; }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = rot + (i + 0.5) / n * Math.PI * 2, l = (0.6 + 0.42 * Math.max(0, Math.cos(a) * SUN_V[0] + Math.sin(a) * SUN_V[1])) * lift;
    Q[0] = R[i * 4]; Q[1] = R[i * 4 + 1]; Q[2] = z0; Q[3] = R[j * 4]; Q[4] = R[j * 4 + 1]; Q[5] = z0;
    Q[6] = R[j * 4 + 2]; Q[7] = R[j * 4 + 3]; Q[8] = z1; Q[9] = R[i * 4 + 2]; Q[10] = R[i * 4 + 3]; Q[11] = z1;
    B.polyN(Q, 4, rgb[0] * l, rgb[1] * l, rgb[2] * l);
  }
  if (cap) {
    const l = 1.12 * lift;
    for (let i = 0; i < n; i++) { Q[i * 3] = R[i * 4 + 2]; Q[i * 3 + 1] = R[i * 4 + 3]; Q[i * 3 + 2] = z1; }
    B.polyN(Q, n, rgb[0] * l, rgb[1] * l, rgb[2] * l);
  }
}
// One tree, the same shapes as drawTree at its near detail (Low: its far detail, two pine layers, no second lump)
function glsTree(B, t, snow, low) {
  if (low && t.lite) return;   // (one of a thick wood that Low leaves out: 409-z-hillside-house)
  if (t.kind === 'rail') return glsRail(B, t, low);   // (Old Notch Road's guard rails are baked with its trees: 182)
  if (SEA.on) { const c = seaTree(t); if (!c) return glsBareTree(B, t, low); t = Object.assign({}, t, {rgb: c}); }   // (the story's season: 092)
  const base = elev(t.cx, t.cy), rgb = snow ? t.rgb.map(v => v + (238 - v) * 0.38) : t.rgb;
  B.obj(t.cx, t.cy, low ? 150 : 260);
  glsFrustum(B, t.cx, t.cy, base, base + t.trunk + (t.kind === 'pine' ? 0.3 : 0.6), t.tr, t.tr * 0.75, 4, t.rot, t.trunkRgb || TRUNK_RGB, 1, false);
  if (t.kind === 'pine') {
    const n = low ? 4 : 7, L = low ? 2 : t.layers, span = t.h - t.trunk, step = span / L;
    for (let k = 0; k < L; k++) {
      const z0 = base + t.trunk + k * step * 0.82, z1 = k === L - 1 ? base + t.h : z0 + step * 1.45, r0 = t.r * (1 - k * 0.2), r1 = k === L - 1 ? 0 : r0 * 0.2;
      glsFrustum(B, t.cx, t.cy, z0, z1, r0, Math.max(r1, 0.001), n, t.rot + k * 0.4, rgb, 0.92 + k * 0.07, false);
    }
  } else {
    const n = low ? 5 : 8, zc = base + t.trunk, zm = zc + (t.h - t.trunk) * 0.45, zt = base + t.h;
    const blob = (cx, cy, s, lift) => {
      glsFrustum(B, cx, cy, zc + (t.h - t.trunk) * (1 - s) * 0.3, zm, t.r * 0.55 * s, t.r * s, n, t.rot, rgb, 0.9 * lift, false);
      glsFrustum(B, cx, cy, zm, zm + (zt - zm) * s, t.r * s, t.r * 0.5 * s, n, t.rot, rgb, lift, true);
    };
    blob(t.cx, t.cy, 1, 1);
    if (t.lump && !low) blob(t.cx + Math.cos(t.lump.a) * t.r * 0.6, t.cy + Math.sin(t.lump.a) * t.r * 0.6, t.lump.s, 1);
  }
}
// A broadleaf in winter, as drawBareTree: each limb a thin three-sided spike
const GLS_LEG = new Float64Array(9);
function glsBareTree(B, t, low) {
  const base = elev(t.cx, t.cy), c = t.trunkRgb || TRUNK_RGB, Q = GLS_LEG;
  B.obj(t.cx, t.cy, low ? 150 : 260);
  glsFrustum(B, t.cx, t.cy, base, base + t.trunk, t.tr, t.tr * 0.75, 4, t.rot, c, 1, false);
  seaBranches(t, base, !low, (x0, y0, z0, x1, y1, z1, r0) => {
    // (across the limb: one way level, the other up and down, so it shows from every side)
    // (the trunk carried up runs straight up, no way across it: without its own answer it came out with no width at all, and
    // the limbs hung in the air)
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, h = Math.hypot(dx, dy), L = Math.hypot(h, dz), ex = h > 1e-6 ? dx / h : 1, ey = h > 1e-6 ? dy / h : 0, ux = -ey, uy = ex, vx = -ex * dz / L, vy = -ey * dz / L, vz = h / L;
    for (let k = 0; k < 3; k++) {
      const a = k * 2.0944, b = a + 2.0944, l = 0.72 + 0.28 * Math.sin((a + b) / 2), put = (o, q) => { const p = Math.cos(q) * r0, s = Math.sin(q) * r0; Q[o] = x0 + ux * p + vx * s; Q[o + 1] = y0 + uy * p + vy * s; Q[o + 2] = z0 + vz * s; };
      put(0, a); put(3, b); Q[6] = x1; Q[7] = y1; Q[8] = z1;
      B.polyN(Q, 3, c[0] * l, c[1] * l, c[2] * l);
    }
  });
}
// The speedway: its walls and fence (6 m pieces), then the stands, crowd and light towers, as the 2D drawing laid them out
function glsStadium(B, low) {
  stadium();
  const lit = (nx, ny) => 0.62 + 0.4 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1]);
  const shade = (c, l) => glsCol(c).map(v => v * l);
  for (const [s, s6] of ovalWallPieces()) {
    // The outer wall, its blue band, the see-through catch fence, a post and the top rail
    const a = ovalPt(s, OV_OUTER), b = ovalPt(s6, OV_OUTER), m = ovalPt((s + s6) / 2, OV_OUTER), top = OV_BASE + 1.1;
    const ea = 2 * OV_TRACK * ovalBank(a[0]), eb = 2 * OV_TRACK * ovalBank(b[0]), w = ovalO((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), l = lit(-w.nx, -w.ny);
    const face = (z0a, z0b, z1a, z1b) => [[a[0], a[1], z0a], [b[0], b[1], z0b], [b[0], b[1], z1b], [a[0], a[1], z1a]];
    B.obj(m[0], m[1], 420);
    B.poly(face(ea, eb, top, top), shade('#e8e6e0', l));
    const inx = -w.nx * 0.03, iny = -w.ny * 0.03;   // (the band a little proud of the wall, toward the track)
    B.poly([[a[0] + inx, a[1] + iny, top - 0.25], [b[0] + inx, b[1] + iny, top - 0.25], [b[0] + inx, b[1] + iny, top - 0.05], [a[0] + inx, a[1] + iny, top - 0.05]], shade('#1d4f9c', l));
    B.poly(face(top, top, top + 3.5, top + 3.5), [200, 206, 214], 56);
    const sl = Math.max(0.5, s6 - s), tx = (b[0] - a[0]) / sl, ty = (b[1] - a[1]) / sl;
    for (const [px, py] of [[tx * 0.05, ty * 0.05], [w.nx * 0.05, w.ny * 0.05]]) B.poly([[a[0] - px, a[1] - py, top], [a[0] + px, a[1] + py, top], [a[0] + px, a[1] + py, top + 3.5], [a[0] - px, a[1] - py, top + 3.5]], [154, 157, 162]);
    B.poly(face(top + 3.46, top + 3.46, top + 3.54, top + 3.54), [154, 157, 162]);
  }
  ovalGateWalls((x, y, pts, l) => { B.obj(x, y, 420); B.poly(pts, shade('#cfcabf', l)); });
  for (let s = 0; s < OVAL_L; s += 6) {
    // The inner wall and its red band
    const c = ovalPt(s, OV_INNER), d = ovalPt(s + 6, OV_INNER), mi = ovalPt(s + 3, OV_INNER), wi = ovalO(mi[0], mi[1]), li = lit(wi.nx, wi.ny);
    const zc = elev(c[0], c[1]), zd = elev(d[0], d[1]);
    B.obj(mi[0], mi[1], 420);
    B.poly([[c[0], c[1], zc], [d[0], d[1], zd], [d[0], d[1], zd + 0.9], [c[0], c[1], zc + 0.9]], shade('#dedad2', li));
    const ox = wi.nx * 0.03, oy = wi.ny * 0.03;
    B.poly([[c[0] + ox, c[1] + oy, zc + 0.7], [d[0] + ox, d[1] + oy, zd + 0.7], [d[0] + ox, d[1] + oy, zd + 0.86], [c[0] + ox, c[1] + oy, zc + 0.86]], shade('#b5271f', li));
  }
  for (const ch of STADIUM.chunks) {
    const sec = ch.sec, o0 = OV_STAND, o1 = OV_STAND + sec.depth, f = 2.2, h = sec.h;
    const steps = Math.max(1, Math.round((ch.b - ch.a) / 7)), ds = (ch.b - ch.a) / steps, mq = ovalPt((ch.a + ch.b) / 2, OV_STAND + sec.depth * 0.4);
    const pt = (s, o, z) => { const q = ovalPt(s, o); return [q[0], q[1], OV_BASE + z]; };
    const seat = (s, t, up = 0) => pt(s, o0 + sec.depth * t, f + (h - f) * t + up);
    B.obj(mq[0], mq[1], 900);
    for (let k = 0; k < steps; k++) {
      const s0 = ch.a + k * ds, s1 = s0 + ds;
      B.poly([pt(s0, o1, 0), pt(s1, o1, 0), pt(s1, o1, h), pt(s0, o1, h)], shade('#7d7a74', 0.8));   // the back wall
      B.poly([seat(s0, 0), seat(s1, 0), seat(s1, 1), seat(s0, 1)], shade(sec.seat, 0.9));             // the seats, rising away
      if (!low) for (let r = 1; r < 14; r++) B.poly([seat(s0, r / 14 - 0.004, 0.03), seat(s1, r / 14 - 0.004, 0.03), seat(s1, r / 14 + 0.004, 0.03), seat(s0, r / 14 + 0.004, 0.03)], [0, 0, 0], 33);
      B.poly([pt(s0, o0, 0), pt(s1, o0, 0), pt(s1, o0, f), pt(s0, o0, f)], shade(sec.fascia, 0.95));   // the fascia
    }
    for (const a of sec.tunnels) if (a >= ch.a && a < ch.b) {   // the stair aisles and tunnel mouths
      B.poly([seat(a - 0.6, 0, 0.04), seat(a + 0.6, 0, 0.04), seat(a + 0.6, 1, 0.04), seat(a - 0.6, 1, 0.04)], shade('#b8b4ac', 0.9));
      B.poly([seat(a - 2.2, 0.32, 0.06), seat(a + 2.2, 0.32, 0.06), seat(a + 2.2, 0.46, 0.06), seat(a - 2.2, 0.46, 0.06)], '#1c1b1a');
    }
    if (!low) for (const [cs, t, col] of sec.crowd) {   // the crowd: a shirt and a head, facing the track
      if (cs < ch.a || cs >= ch.b || sec.tunnels.some(a => Math.abs(cs - a) < 1)) continue;
      const p = seat(cs, t, 0.02), q = seat(cs + 1, t, 0.02), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
      const w = 0.16, z0 = p[2], z1 = z0 + 0.4, hr = 0.09, zh = z1 + hr, hx = ux * hr, hy = uy * hr;
      B.poly([[p[0] - ux * w, p[1] - uy * w, z0], [p[0] + ux * w, p[1] + uy * w, z0], [p[0] + ux * w, p[1] + uy * w, z1], [p[0] - ux * w, p[1] - uy * w, z1]], col);
      B.poly([[p[0] - hx, p[1] - hy, zh], [p[0] - hx * 0.5, p[1] - hy * 0.5, zh - hr], [p[0] + hx * 0.5, p[1] + hy * 0.5, zh - hr], [p[0] + hx, p[1] + hy, zh], [p[0] + hx * 0.5, p[1] + hy * 0.5, zh + hr], [p[0] - hx * 0.5, p[1] - hy * 0.5, zh + hr]], '#d9b48f');
    }
    for (const [s, on, dir] of [[ch.a, ch.first, 1], [ch.b, ch.last, -1]]) if (on) {
      const next = STADIUM.sections.find(o => o !== sec && Math.abs(((dir > 0 ? o.s1 : o.s0) - s + OVAL_L * 1.5) % OVAL_L - OVAL_L / 2) < 2);
      const gap = !next || next.h < h - 1 || next.depth < sec.depth - 2;
      if (gap) B.poly([pt(s, o0, 0), pt(s, o0, f), pt(s, o1, h), pt(s, o1, 0)], shade('#a29e96', 0.85));
      else B.poly([seat(s - 0.12, 0, 0.05), seat(s + 0.12, 0, 0.05), seat(s + 0.12, 1, 0.05), seat(s - 0.12, 1, 0.05)], [30, 30, 30]);
    }
    if (sec.roof) for (let k = 0; k < steps; k++) {   // the main grandstand's roof, on posts
      const s0 = ch.a + k * ds, s1 = s0 + ds;
      B.poly([pt(s0, o0 + sec.depth * 0.25, h + 5), pt(s1, o0 + sec.depth * 0.25, h + 5), pt(s1, o1 + 2, h + 6.5), pt(s0, o1 + 2, h + 6.5)], '#3a3d42');
      if (k % 2 === 0) B.poly([seat(s0 - 0.15, 0.35), seat(s0 + 0.15, 0.35), pt(s0 + 0.15, o0 + sec.depth * 0.35, h + 5.2), pt(s0 - 0.15, o0 + sec.depth * 0.35, h + 5.2)], '#55585e');
    }
  }
  for (const s of STADIUM.towers) {   // a pole, a dark head and its lamps, facing the track
    const q = ovalPt(s, OV_STAND + 30), e = ovalPt(s + 1, OV_STAND + 30), L = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, ux = (e[0] - q[0]) / L, uy = (e[1] - q[1]) / L, nx = -uy, ny = ux;
    const b0 = OV_BASE, t = OV_BASE + 42, Q = (u, z, o = 0) => [q[0] + ux * u + nx * o, q[1] + uy * u + ny * o, z];
    B.obj(q[0], q[1], 900);
    B.poly([Q(-0.4, b0), Q(0.4, b0), Q(0.4, t), Q(-0.4, t)], '#6a6d72');
    B.poly([[q[0] - nx * 0.4, q[1] - ny * 0.4, b0], [q[0] + nx * 0.4, q[1] + ny * 0.4, b0], [q[0] + nx * 0.4, q[1] + ny * 0.4, t], [q[0] - nx * 0.4, q[1] - ny * 0.4, t]], '#6a6d72');
    B.poly([Q(-4, t - 0.5), Q(4, t - 0.5), Q(4, t + 2.5), Q(-4, t + 2.5)], '#2a2c30');
    for (const o of [-0.15, 0.15]) for (let i = 0; i < 4; i++) B.poly([Q(-3.6 + i * 1.9, t + 1.1, o), Q(-2.2 + i * 1.9, t + 1.1, o), Q(-2.2 + i * 1.9, t + 2.1, o), Q(-3.6 + i * 1.9, t + 2.1, o)], '#fff8dc');
  }
  // The scoreboard pylon, with its lit position bars
  const pq = ovalPt(200, -60), cp = {x: pq[0], y: pq[1], hx: 1, hy: 0};
  B.obj(pq[0], pq[1], 399);
  B.box(cp, -1.5, 1.5, -1, 1, 0, 24, '#22252b', '#2c3038', '#22252b');
  const pz = elev(pq[0], pq[1]);
  for (const side of [-1.03, 1.03]) for (let i = 0; i < 6; i++) { const z = pz + 22 - i * 2.6, y = pq[1] + side; B.poly([[pq[0] - 1.2, y, z - 1.4], [pq[0] + 1.2, y, z - 1.4], [pq[0] + 1.2, y, z], [pq[0] - 1.2, y, z]], '#f0c040'); }
}
// Bake the map's scenery into buffers. The trees (S.city's with a kind) are only sorted into their chunk's cell here and
// baked when the camera comes near (glsTreeCells): the open world has 44,000, which took 2.4 s and 160 MB to bake at once
function glsBuild(snow, low) {
  const gl = GLT.gl;
  for (const c of GLS.chunks) for (const p of c.parts) { gl.deleteBuffer(p.vb); gl.deleteBuffer(p.ib); }
  const B = glsBuilder(), cells = new Map();
  GLS.cells = [];
  const R = MAP_KIND === 'world' && WORLD.regions.find(q => q.kind === 'notch'), rails = isNotchMap() ? notchRailPieces() : isCoastMap() ? coastRailPieces() : R ? withRegion(R, notchRailPieces) : [];   // (Old Notch Road's guard rails: 182)
  for (const b of rails.length ? S.city.concat(rails) : S.city) {
    if (b.kind) {
      const x = b.cx + GOX, y = b.cy + GOY, k = Math.floor(x / GLS_CHUNK) + ',' + Math.floor(y / GLS_CHUNK);   // (as B.obj files it)
      let cell = cells.get(k);
      if (!cell) { cell = {x: (Math.floor(x / GLS_CHUNK) + 0.5) * GLS_CHUNK, y: (Math.floor(y / GLS_CHUNK) + 0.5) * GLS_CHUNK, reach: low ? 150 : 260, d: 0, trees: [], ch: null}; cells.set(k, cell); GLS.cells.push(cell); }
      cell.trees.push(b);
      continue;
    }
    // The plain block buildings: four walls standing on the ground
    B.obj(b.cx, b.cy, low ? 150 : 260);
    const cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
    cs.forEach(([x, y], k) => { const [x2, y2] = cs[(k + 1) % 4]; B.poly([[x, y, elev(x, y)], [x2, y2, elev(x2, y2)], [x2, y2, elev(x2, y2) + b.h], [x, y, elev(x, y) + b.h]], k % 2 ? b.c1 : b.c2); });
  }
  if (isOvalMap()) glsStadium(B, low);
  if (isNightMap()) glsNight(B, low);
  if (isTrailMap()) glsTrail(B);
  if (isOffMap()) glsOff(B);
  if (isRaceway()) glsRaceway(B);
  // The towns reuse their own box drawing: drawBox and drawBoxNow hand their boxes to the builder while GLS_REC is set
  GLS_REC = B.box;
  if (MAP_KIND === 'suburb') suburbBake(B, low);
  if (MAP_KIND === 'willow') {
    const D = willowData();
    for (const h of D.houses) { B.obj(h.x, h.y, low ? 150 : 320); drawWillowHouse(h); }
    for (const e of D.extras) { if (LOC && e.kind === 'closed') continue; B.obj(e.x, e.y, 300); drawWillowExtra(e); }
  }
  if (MAP_KIND === 'world') worldBake(B, low);   // the open world: each region's houses and rocks
  if (MAP_KIND === 'city') cityBake(B, low);
  GLS_REC = null;
  GLS.chunks = [...B.chunks.values()];
  for (const c of GLS.chunks) glsUpload(c);
}
// A chunk's parts onto the chip (their arrays then let go)
function glsUpload(c) {
  const gl = GLT.gl;
  c.objs = new Float32Array(c.objs);
  for (const p of c.parts) {
    const buf = new ArrayBuffer(p.n * 28), f = new Float32Array(buf), u = new Uint32Array(buf);
    for (let i = 0, n = p.v.length; i < n; i += 7) { f[i] = p.v[i]; f[i + 1] = p.v[i + 1]; f[i + 2] = p.v[i + 2]; u[i + 3] = p.v[i + 3]; f[i + 4] = p.v[i + 4]; f[i + 5] = p.v[i + 5]; f[i + 6] = p.v[i + 6]; }
    p.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    p.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(p.o.concat(p.t)), gl.STATIC_DRAW);
    p.nO = p.o.length; p.nT = p.t.length; p.v = p.o = p.t = null;
  }
}
// The trees' cells, each frame: a cell whose chunk would be drawn this frame (glsRender's own test: in its reach, not
// wholly behind the lens) is baked now; the rest within GLS_TREE_AHEAD m more of their reach, in any direction, a few
// milliseconds a frame, nearest first (so turning round or switching the camera finds them ready); those beyond
// GLS_TREE_DROP m more are let go again. A cell's trees go in a chunk of their own.
const GLS_TREE_AHEAD = 250, GLS_TREE_DROP = 450, GLS_WANT = [];
function glsTreeCells(snow, low) {
  const cells = GLS.cells;
  if (!cells || !cells.length) return;
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), want = GLS_WANT;
  want.length = 0;
  for (const cell of cells) {
    const dx = cell.x - CAMX, dy = cell.y - CAMY, d = Math.hypot(dx, dy), r = cell.reach + 91;
    cell.d = d;
    if (cell.ch) { if (d > r + GLS_TREE_DROP) glsTreeDrop(cell); else if (cell.old) want.push(cell); continue; }
    if (d <= r && dx * c + dy * s >= -91) glsTreeBake(cell, snow, low);
    else if (d <= r + GLS_TREE_AHEAD) want.push(cell);
  }
  if (!want.length) return;
  want.sort((a, b) => a.d - b.d);
  const t0 = performance.now(), budget = low ? 1.5 : 3;
  for (const cell of want) { if (performance.now() - t0 > budget) break; glsTreeBake(cell, snow, low); }
  want.length = 0;
}
function glsTreeBake(cell, snow, low) {
  if (cell.ch) glsTreeDrop(cell);   // (last season's)
  cell.old = false;
  const B = glsBuilder();
  for (const t of cell.trees) glsTree(B, t, snow, low);
  for (const ch of B.chunks.values()) { glsUpload(ch); GLS.chunks.push(ch); cell.ch = ch; }
}
function glsTreeDrop(cell) {
  const gl = GLT.gl, ch = cell.ch, i = GLS.chunks.indexOf(ch);
  if (i >= 0) GLS.chunks.splice(i, 1);
  for (const p of ch.parts) { gl.deleteBuffer(p.vb); gl.deleteBuffer(p.ib); }
  cell.ch = null;
}
// The forest's fans move every frame, so they are written fresh: flat figures turned to face the camera, as they were
// drawn in 2D (legs, jacket, head, hat, and near a car their raised arms and waving flags)
function glsFans(dt) {
  if (!FANS) FANS = buildFans();
  const t = performance.now() / 1000, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), rx = -s, ry = c, low = LOWG(), reach = low ? 100 : 200;
  const out = GLS.dynD || (GLS.dynD = new ArrayBuffer(4 * 1024 * 1024)), f = new Float32Array(out), u = new Uint32Array(out), maxV = f.length / 7 - 16;
  let n = 0;
  const objs = [];
  for (const cl of FANS) {
    const q = roadside(((cl.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, 0), dx = q.x - CAMX, dy = q.y - CAMY, d = Math.hypot(dx, dy);
    if (d > reach || dx * c + dy * s < -14) continue;
    objs.push(d);
    for (const fan of cl.group) {
      if (n > maxV) break;
      const p = roadside(((fan.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, fan.side * (CFG.RW + fan.off + fan.dodge)), near = Math.hypot(p.x - S.x, p.y - S.y);
      fan.dodge += ((near < 22 ? clamp((22 - near) / 12, 0, 1) * 2.4 : 0) - fan.dodge) * Math.min(1, dt * 4);   // jump back as a car comes
      const excited = near < 40, bob = Math.max(0, Math.sin(t * (excited ? 9 : 2) + fan.ph)) * (excited ? 0.12 : 0.03);
      const z = elev(p.x, p.y) + bob, H = fan.h, w = 0.42, hr = 0.11, dNear = Math.hypot(p.x - CAMX, p.y - CAMY);
      // A polygon given as [across, up] in the figure's own plane
      const put = (x, up, col) => { f[n * 7] = p.x + rx * x; f[n * 7 + 1] = p.y + ry * x; f[n * 7 + 2] = z + up; u[n * 7 + 3] = col; f[n * 7 + 4] = q.x; f[n * 7 + 5] = q.y; f[n * 7 + 6] = 399; n++; };
      const pack = col => { const v = glsCol(col); return (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0; };
      const tri = (pts, col) => { const k = pack(col); for (let i = 1; i < pts.length - 1; i++) { put(pts[0][0], pts[0][1], k); put(pts[i][0], pts[i][1], k); put(pts[i + 1][0], pts[i + 1][1], k); } };
      const line = (a, b, wd, col) => { const dx2 = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx2, dz) || 1, nx = -dz / L * wd / 2, nz = dx2 / L * wd / 2; tri([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], col); };
      const zj = H * 0.84, zh = zj + hr;
      tri([[-w * 0.4, 0], [w * 0.4, 0], [w * 0.4, H * 0.47], [-w * 0.4, H * 0.47]], fan.legs);
      tri([[-w / 2, H * 0.44], [w / 2, H * 0.44], [w / 2, zj], [-w / 2, zj]], fan.jacket);
      tri(Array.from({length: 8}, (_, i) => [Math.cos(i * Math.PI / 4) * hr, zh + Math.sin(i * Math.PI / 4) * hr]), '#d9b48f');
      if (fan.hat) tri([[-hr, zj + hr * 1.2], [hr, zj + hr * 1.2], [hr, zj + hr * 2.1], [-hr, zj + hr * 2.1]], fan.hat);
      if (!low && excited && dNear < F / 3) for (const sd of [-1, 1]) line([sd * w / 2, H * 0.8], [sd * w * 0.9, H * (1.02 + bob)], 0.09, fan.jacket);
      if (!low && fan.flag && dNear < F / 2) {
        const sx = w * 0.9, zs = H * 1.15, wave = Math.sin(t * 6 + fan.ph) * 0.15;
        line([sx, H * 0.7], [sx, zs], 0.04, '#6b5a44');
        tri([[sx, zs], [sx + 0.7, zs - wave], [sx + 0.7, zs - 0.45 - wave], [sx, zs - 0.45]], fan.flag);
      }
    }
  }
  GLS.dynN = n; GLS.fanDs = objs;
  const gl = GLT.gl;
  gl.bindBuffer(gl.ARRAY_BUFFER, GLS.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out, 0, n * 7), gl.DYNAMIC_DRAW);
}
// Is the scenery on the graphics chip this frame? (after the ground has tried, so GLT.ok is known)
const glsOn = () => {
  if (SETTINGS.renderer === 'classic' || GLT.ok !== true || GLS.fail) return false;
  if (!GLS.prog) { try { glsInit(); } catch (e) { GLS.fail = true; console.warn('WebGL scenery off:', e); return false; } }
  return true;
};
// Paint the frame's 2D items and the scenery together, far to near
function glsRender(items, dt) {
  const gl = GLT.gl, L = GLS.loc, T = GLT, low = LOWG(), snow = snowGround();
  const key = MAP_KIND + '|' + snow + '|' + low;
  if (key !== GLS.key || (GLS.city !== S.city && !isNightMap())) { glsBuild(snow, low); GLS.key = key; GLS.city = S.city; }
  if (GLS.sea !== SEA.key) { GLS.sea = SEA.key; if (GLS.cells) for (const q of GLS.cells) q.old = !!q.ch; }   // (a new day's season: the trees made again, 092)
  glsTreeCells(snow, low);
  if (NIGHT_WORLD) nightCellsStep(low);   // (Midnight City in the open world, baked as you come near: 185)
  if (isForestMap() && !SHOWCASE) glsFans(dt); else { GLS.dynN = 0; GLS.fanDs = null; }
  if (isNightMap()) glsNightGlows(); else GLS.glowN = 0;
  // The chunks in reach, and how far every object in them is (to know where a slice is needed)
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), vis = [];
  let nd = 0, ds = GLS.ds;
  for (const ch of GLS.chunks) {
    const dx = ch.x - CAMX, dy = ch.y - CAMY, d = Math.hypot(dx, dy);
    if (d > ch.reach + 91 || dx * c + dy * s < -91) continue;
    vis.push(ch);
    const o = ch.objs;
    if (nd + o.length / 3 > ds.length) { const bigger = new Float32Array(Math.max(ds.length * 2, nd + o.length / 3)); bigger.set(ds.subarray(0, nd)); ds = GLS.ds = bigger; }
    for (let i = 0; i < o.length; i += 3) { const od = Math.hypot(o[i] - CAMX, o[i + 1] - CAMY); if (od <= o[i + 2]) ds[nd++] = o[i + 2] > 400 ? od + 1e6 : od; }
  }
  if (GLS.fanDs) { for (const d of GLS.fanDs) { if (nd >= ds.length) break; ds[nd++] = d; } }
  for (const d of GLC.ds) { if (nd >= ds.length) break; ds[nd++] = d; }
  glcUpload();
  shadowPass();   // the sun's view of everything recorded so far: the shadow map (225)
  const sorted = ds.subarray(0, nd).sort();
  const below = v => { let a = 0, b = nd; while (a < b) { const m = (a + b) >> 1; if (sorted[m] < v) a = m + 1; else b = m; } return a; };
  // One slice: only the scenery whose center lies in [near, far); the depth stays, so it still sorts with what went before
  // (the canvas is the screen's size; the cockpit roll is turned in the shader, VIEW_ROLL, so the copy is 1:1)
  gl.useProgram(GLS.prog);
  tiltGL(gl, GLS.prog); gl.uniform3f(L.cam, CAMX, CAMY, CAMZ); gl.uniform2f(L.cs, c, s); gl.uniform1f(L.F, F); gl.uniform2f(L.ctr, VW / 2, HOR); gl.uniform2f(L.size, VW, VH);
  gl.uniform2f(L.roll, Math.cos(VIEW_ROLL), Math.sin(VIEW_ROLL));
  if (GSH.on) { shadowBox(gl, L.sc, L.sx, L.sy, L.sz); gl.uniform3f(L.sun, GSH.sd[0], GSH.sd[1], GSH.sd[2]); }
  shadowUniforms(gl, L.sh);
  gl.enableVertexAttribArray(L.pos); gl.enableVertexAttribArray(L.col); gl.enableVertexAttribArray(L.c);
  airUniforms(gl, GLS.prog, oceanFor() ? airNow() : null);
  const attribs = () => { gl.vertexAttribPointer(L.pos, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(L.col, 4, gl.UNSIGNED_BYTE, true, 28, 12); gl.vertexAttribPointer(L.c, 3, gl.FLOAT, false, 28, 16); };
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const CELG_CAM = {c, s, cx: VW / 2, cy: HOR, w: VW, h: VH, roll: VIEW_ROLL};
  const roof = SEA.on && !low ? smooth01(0.08, 0.6, wxCover()) : 0;
  const slice = (near, far) => {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (LP.pend) lineOverlay();   // (the racing line, painted on the road: 364)
    if (SKID.pend) skidOverlay();   // (the first slice: the skid marks lie on the ground, 363)
    if (GSH.pend) { shadowOverlay(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }   // (the first slice: the ground's shadows go down first)
    gl.uniform2f(L.slice, near, far);
    gl.depthMask(true);
    gl.uniform1f(L.roof, roof);
    for (const ch of vis) for (const p of ch.parts) {
      if (!p.nO) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); attribs();
      gl.drawElements(gl.TRIANGLES, p.nO, gl.UNSIGNED_SHORT, 0);
    }
    if (roof) gl.uniform1f(L.roof, 0);   // (not the cars and people)
    if (GLS.dynN) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.dyn); attribs(); gl.drawArrays(gl.TRIANGLES, 0, GLS.dynN); }
    if (GLC.n) { gl.bindBuffer(gl.ARRAY_BUFFER, GLC.vbo); attribs(); dirtDraw(gl, L); }
    if (SMG.n) smoothDraw(near, far, CELG_CAM);   // the smooth bodies (Realistic), with their own shader
    gl.depthMask(false);   // the see-through faces (the catch fence, the seat rows) after the solid ones
    for (const ch of vis) for (const p of ch.parts) {
      if (!p.nT) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, p.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib); attribs();
      gl.drawElements(gl.TRIANGLES, p.nT, gl.UNSIGNED_SHORT, p.nO * 2);
    }
    if (GLS.glowN) { gl.bindBuffer(gl.ARRAY_BUFFER, GLS.glow); attribs(); gl.drawArrays(gl.TRIANGLES, 0, GLS.glowN); }
    if (GLC.nT) { gl.bindBuffer(gl.ARRAY_BUFFER, GLC.tbo); attribs(); gl.drawArrays(gl.TRIANGLES, 0, GLC.nT); }
    if (GLC.nG) { gl.bindBuffer(gl.ARRAY_BUFFER, GLC.gbo); attribs(); gl.drawArrays(gl.TRIANGLES, 0, GLC.nG); }
    gl.depthMask(true);
    glBlit();
  };
  // Where to cut: wherever scenery lies between two neighboring 2D items, keeping at most GLS_SLICES cuts (Low graphics: 3)
  const n = items.length, maxCuts = low ? 3 : GLS_SLICES;
  const between = (a, b) => below(b) - below(a);
  let thresh = 1;
  { const counts = []; let up = 1e9; for (let i = 0; i < n; i++) { const k = between(items[i].d, up); if (k) counts.push(k); up = items[i].d; }
    if (counts.length > maxCuts) { counts.sort((a, b) => b - a); thresh = counts[maxCuts - 1]; } }
  let far = 1e9, lastD = 1e9;
  for (let i = 0; i < n; i++) {
    const d = items[i].d;
    if (between(d, lastD) >= thresh && between(d, far) > 0) { slice(d, far); far = d; }
    if (GSH.pend || SKID.pend || LP.pend) shadowGroundOnly();   // (no slice came first: the ground's shadows on their own, before anything stands on them)
    items[i].fn();
    lastD = d;
  }
  if ((nd && between(0, far) > 0) || (!n && (GLC.nG || GLC.nT))) slice(0, far);
  if (GSH.pend || SKID.pend || LP.pend) shadowGroundOnly();   // (with nothing left in 2D, the whole world in one go)
  gl.disableVertexAttribArray(L.pos); gl.disableVertexAttribArray(L.col); gl.disableVertexAttribArray(L.c);
  gl.disable(gl.BLEND);
}
// The ground's shadows as a layer of their own, copied over the ground picture
function shadowGroundOnly() {
  const gl = GLT.gl;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  if (LP.pend) lineOverlay();
  if (SKID.pend) skidOverlay();   // (your skid marks, under the shadows: 363)
  shadowOverlay();
  glBlit();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
// True when a hill between the camera and (x, y) hides the ground there, so objects standing on it are not drawn
function hiddenByTerrain(x, y) {
  const bz = elev(x, y), dx = x - CAMX, dy = y - CAMY, n = 24;
  for (let i = 1; i < n; i++) {
    const t = i / n, sx = CAMX + dx * t, sy = CAMY + dy * t;
    const sightZ = CAMZ + (bz - CAMZ) * t;
    if (elev(sx, sy) > sightZ + 0.8) return true;
  }
  return false;
}

// Driving school lot detail. Painted lines lie on the ground, and standing pieces are drawn in the item list.
// The lot is 300 m by 140 m, laid out in zones, one per lesson:
//   south lane (y 2-14): the long run for shifting up
//   pull-away pad (x 20-50, y 24-36): open concrete, a start line and a 30 m line
//   parking bays (x 120-210, y 20-54): two rows of 3 m bays, where the first lesson starts
//   hill lane (y 66-84, x 130+): flat, then a 10% ramp from 180 m to 230 m
//   stop-box lane (y 104-116, x 0-100): a painted box 20 to 40 m from its start line
// Filled like the raceway's markings: a flat strip of width w on the ground, drawn with polyFill
function lotPaint(x1, y1, x2, y2, w, col = '#ece8dc') {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  // Long lines are cut into 6 m pieces, so each piece follows the ground over the ramp
  const n = Math.max(1, Math.ceil(L / 6));
  const nx = -dy / L * w / 2, ny = dx / L * w / 2;
  for (let i = 0; i < n; i++) {
    const ax = x1 + dx * i / n, ay = y1 + dy * i / n, bx = x1 + dx * (i + 1) / n, by = y1 + dy * (i + 1) / n;
    const pts = [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]].map(([x, y]) => camSp(x, y, 0.02));
    if (pts.every(p => p[2] < 0.3)) continue;
    if (hiddenByTerrain(ax, ay) && hiddenByTerrain(bx, by)) continue;
    clipFill(pts, col);
  }
}
function drawLotMarks() {
  const W = 300, H = 140, e = 1, Y = '#e8c84a';
  // Curb lines 1 m in from the edge all round
  lotPaint(e, e, W - e, e, 0.3); lotPaint(W - e, e, W - e, H - e, 0.3);
  lotPaint(W - e, H - e, e, H - e, 0.3); lotPaint(e, H - e, e, e, 0.3);
  // South lane: edge line, start line and arrows
  lotPaint(0, 14, W, 14, 0.25);
  lotPaint(10, 3, 10, 13, 0.4, Y);
  for (const x of [40, 140, 240]) { lotPaint(x, 8, x + 5, 8, 0.35); lotPaint(x + 5, 8, x + 3.5, 9.5, 0.35); lotPaint(x + 5, 8, x + 3.5, 6.5, 0.35); }
  // Pull-away pad: an outline, a yellow start line and a white line 30 m on
  lotPaint(16, 22, 56, 22, 0.25); lotPaint(56, 22, 56, 38, 0.25); lotPaint(56, 38, 16, 38, 0.25); lotPaint(16, 38, 16, 22, 0.25);
  lotPaint(20, 24, 20, 36, 0.4, Y); lotPaint(50, 24, 50, 36, 0.4);
  // Parking bays: two rows of 3 m bays with a line across the back of each row
  for (let k = 0; k <= 30; k++) {
    const x = 120 + k * 3;
    lotPaint(x, 20, x, 34, 0.25);
    lotPaint(x, 40, x, 54, 0.25);
  }
  lotPaint(120, 34, 210, 34, 0.25); lotPaint(120, 40, 210, 40, 0.25);
  // Hill lane: edge lines all the way up, a yellow start line, and the stop window on the ramp (50 to 70 m from the start)
  lotPaint(140, 68, 296, 68, 0.25); lotPaint(140, 82, 296, 82, 0.25);
  lotPaint(140, 68, 140, 82, 0.4, Y);
  lotPaint(190, 68, 190, 82, 0.35); lotPaint(210, 68, 210, 82, 0.35);
  // Stop-box lane: edge lines, a yellow start line and a box from 20 m to 40 m, with a cross inside it
  lotPaint(0, 104, 100, 104, 0.25); lotPaint(0, 116, 100, 116, 0.25);
  lotPaint(20, 104, 20, 116, 0.4, Y);
  lotPaint(40, 104, 40, 116, 0.4); lotPaint(60, 104, 60, 116, 0.4);
  lotPaint(40, 105, 60, 115, 0.2); lotPaint(40, 115, 60, 105, 0.2);
}
// Standing pieces of the lot: grass islands, light poles and a few parked cars
function addLotItems(items, dist) {
  const add = (cx, cy, fn) => { if (!hiddenByTerrain(cx, cy)) glcItem(items, dist(cx, cy), cx, cy, fn); };
  // Grass islands at each end of the bay rows and between the pad and the bays
  for (const [x0, x1, y0, y1] of [[212, 218, 20, 54], [112, 118, 20, 54], [60, 100, 26, 34]]) {
    const cp = {x: (x0 + x1) / 2, y: (y0 + y1) / 2, hx: 1, hy: 0};
    add(cp.x, cp.y, () => drawBox(cp, -(x1 - x0) / 2, (x1 - x0) / 2, -(y1 - y0) / 2, (y1 - y0) / 2, 0, 0.3, '#5b7a3c', '#6f9150', '#4a6630', null));
  }
  // Light poles, kept clear of every lane
  for (const [x, y] of [[60, 60], [160, 60], [100, 125], [180, 125], [270, 125], [270, 40]]) {
    const cp = {x, y, hx: 1, hy: 0};
    add(x, y, () => {
      drawBox(cp, -0.2, 0.2, -0.2, 0.2, 0, 6, '#4a4844', '#5a5853', '#3c3a36', null);
      drawBox(cp, -0.8, 0.8, -0.5, 0.5, 6, 6.3, '#2c2b28', '#3a3936', '#222220', null);
    });
  }
  // Parked cars nosed toward the aisle, leaving bay 129-132 free for the first lesson
  const cars = [[127.5, 23.5, '#b8232b'], [136.5, 23.5, '#e8e4da'], [148.5, 23.5, '#3b4a5e'], [166.5, 23.5, '#8a8f96'],
                [130.5, 50.5, '#2f6b6e'], [154.5, 50.5, '#d8c690'], [187.5, 50.5, '#b8232b']];
  for (const [cx, cy, col] of cars) {
    const cp = {x: cx, y: cy, hx: 1, hy: 0}, roof = tint(col, -0.2);
    add(cx, cy, () => {
      drawBox(cp, -1.1, 1.1, -2.6, 2.6, 0.3, 1.0, col, tint(col, 0.1), tint(col, -0.15), null);
      drawBox(cp, -0.7, 0.7, -1.9, 1.7, 1.0, 1.4, '#141b23', '#1c2630', '#141b23', null);
      drawBox(cp, -0.7, 0.7, -1.9, 1.7, 1.4, 1.45, roof, roof, roof, null);
    });
  }
}
// The parking lot's paint: the lot's edge line, and the stall rows (a line down the middle of each double row and a
// line between every pair of stalls, 2.8 m apart). Only lines near the camera are drawn.
// Hay bales round the outside of the dirt course's bends, a bale every 3 m where the track turns hard enough
let DIRT_BALES = [];   // (a let, swapped per region in the open world)
function placeBales() {
  const head = u => { const a = pointAt(((u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN); return Math.atan2(a.dy, a.dx); };
  for (let u = 0; u < ROUTE_LEN; u += 3) {
    const turn = wrapA(head(u + 8) - head(u - 8)) / 16;   // radians per meter, + when bending right
    if (Math.abs(turn) < 0.018) continue;
    const side = turn > 0 ? -1 : 1, p = roadside(u, side * (CFG.RW + 1.8));   // on the outside of the bend
    if (distToRoad(p.x, p.y) < CFG.RW + 1.2) continue;   // never on another piece of the track
    DIRT_BALES.push({x: p.x, y: p.y, hx: p.dx, hy: p.dy});
  }
}
function addDirtItems(items, dist) {
  for (const b of DIRT_BALES) {
    const d = dist(b.x, b.y);
    if (d < 160 && !hiddenByTerrain(b.x, b.y)) glcItem(items, d, b.x, b.y, () => drawBox(b, -0.6, 0.6, -0.35, 0.35, 0, 0.45, '#c9a64e', '#dcbf6a', '#b39040', null));
  }
}
function drawPlotMarks() {
  const near = (x, y) => Math.hypot(x - CAMX, y - CAMY) < 160;
  const {W, H, rows, rowX, rowD} = PLOT;
  lotPaint(1, 1, W - 1, 1, 0.3); lotPaint(W - 1, 1, W - 1, H - 1, 0.3); lotPaint(W - 1, H - 1, 1, H - 1, 0.3); lotPaint(1, H - 1, 1, 1, 0.3);
  // The course: a solid white line down each side, in pieces of up to 10 m so only the near ones are drawn
  const R = CFG.RW;
  for (const g of SEGS) {
    const n = Math.max(1, Math.ceil(g.len / 10)), rx = -g.dy, ry = g.dx;
    for (let i = 0; i < n; i++) {
      const s0 = g.len * i / n, s1 = g.len * (i + 1) / n + 0.3, mx = g.ax + g.dx * (s0 + s1) / 2, my = g.ay + g.dy * (s0 + s1) / 2;
      if (!near(mx, my)) continue;
      for (const o of [-R, R]) lotPaint(g.ax + g.dx * s0 + rx * o, g.ay + g.dy * s0 + ry * o, g.ax + g.dx * s1 + rx * o, g.ay + g.dy * s1 + ry * o, 0.3);
    }
  }
  for (const y0 of rows) {
    const mid = y0 + rowD / 2;
    for (let x = rowX[0]; x < rowX[1]; x += 40) if (near(x + 20, mid)) lotPaint(x, mid, Math.min(rowX[1], x + 40), mid, 0.2);
    for (let x = rowX[0]; x <= rowX[1]; x += 2.8) if (near(x, mid)) { lotPaint(x, y0, x, mid - 0.2, 0.15); lotPaint(x, mid + 0.2, x, y0 + rowD, 0.15); }
  }
}
// Its standing pieces: light poles on islands down the middle of each row, and cars parked here and there
function addPlotItems(items, dist) {
  const add = (cx, cy, fn) => { if (dist(cx, cy) < 220) glcItem(items, dist(cx, cy), cx, cy, fn); };
  for (const y0 of PLOT.rows) {
    const mid = y0 + PLOT.rowD / 2;
    for (const x of [110, 200, 290]) {
      const cp = {x, y: mid, hx: 1, hy: 0};
      add(x, mid, () => {
        drawBox(cp, -1.5, 1.5, -0.6, 0.6, 0, 0.18, '#b9b4a8', '#cfcabd', '#a19c90', null);
        drawBox(cp, -0.15, 0.15, -0.15, 0.15, 0, 8, '#4a4844', '#5a5853', '#3c3a36', null);
        drawBox(cp, -1.0, 1.0, -0.4, 0.4, 8, 8.3, '#2c2b28', '#3a3936', '#222220', null);
      });
    }
  }
  const cols = ['#b8232b', '#e8e4da', '#3b4a5e', '#8a8f96', '#2f6b6e', '#d8c690', '#151517', '#1f4e8c'];
  let n = 0;
  for (const y0 of PLOT.rows) for (const side of [0, 1]) for (let k = 3; k < 92; k += 7 + (k * 13) % 11) {
    const x = PLOT.rowX[0] + k * 2.8 + 1.4, y = y0 + (side ? PLOT.rowD * 0.75 : PLOT.rowD * 0.25), col = cols[n++ % cols.length];
    if (x > PLOT.rowX[1] - 2) continue;
    const cp = {x, y, hx: 1, hy: 0}, roof = tint(col, -0.2);
    add(x, y, () => {
      drawBox(cp, -0.9, 0.9, -2.3, 2.3, 0.3, 1.0, col, tint(col, 0.1), tint(col, -0.15), null);
      drawBox(cp, -0.7, 0.7, -1.5, 1.3, 1.0, 1.4, '#141b23', '#1c2630', '#141b23', null);
      drawBox(cp, -0.7, 0.7, -1.5, 1.3, 1.4, 1.45, roof, roof, roof, null);
    });
  }
}
// The cockpit camera rolls with the ground under the car (a banked turn, a cambered road), so the horizon tilts and the
// cab stays square to the driver; the cab itself is drawn afterwards, unrotated. Smoothed, so bumps do not jitter it.
// The 2D painting is turned by the canvas transform (VIEW_PAD: how far past the screen's edges a fill must reach so no
// corner is left bare); the WebGL passes turn their vertices by VIEW_ROLL in the shaders instead, so their canvas stays
// the screen's size and is copied 1:1 (glBlit). (It used to grow the WebGL canvas by the pad on every side, up to five
// times the pixels on a steep side slope, reallocated in steps as the roll eased in: the lag-out when turning sideways
// on a hill or changing camera there.)
let VIEW_PAD = 0, VIEW_ROLL = 0;
// The pad for a roll of a: the screen's corners turned back about the pivot (VW / 2, HOR), past the screen's edges
function rollPad(a) {
  const c = Math.cos(a), s = Math.sin(a), cx = VW / 2, lo = VH - HOR;
  let p = 0;
  for (let i = 0; i < 4; i++) {
    const dx = i & 1 ? cx : -cx, dy = i & 2 ? lo : -HOR, x = dx * c + dy * s, y = dy * c - dx * s;
    p = Math.max(p, -cx - x, x - cx, -HOR - y, y - lo);
  }
  return Math.ceil(p) + 2;
}
function draw(dt) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  setCam(dt);
  let roll = 0;
  if ((VIEW === 'cockpit' || VIEW === 'bumper') && !SHOWCASE && S.hz <= 0.02) {
    const rx = -Math.sin(S.h) * 0.8, ry = Math.cos(S.h) * 0.8;
    roll = Math.atan((elev(S.x + rx, S.y + ry) - elev(S.x - rx, S.y - ry)) / 1.6);
    if (CFG.trikeTips && S.sb && S.sb.tilt) roll -= S.sb.tilt;   // (leaning with the three-wheeler)
  }
  S.camRoll = (S.camRoll || 0) + (roll - (S.camRoll || 0)) * Math.min(1, dt * 8);
  if (STUDIO && STUDIO.kind === 'photo') S.camRoll = STUDIO.cam.roll;   // (photo mode's tilt)
  const rolled = Math.abs(S.camRoll) > 0.003 && (VIEW === 'cockpit' || VIEW === 'bumper' || (STUDIO && STUDIO.kind === 'photo')) && !SHOWCASE;
  const tr = S.camRoll * CPC;   // (looking at your lap or the sky, less of the roll is across the picture)
  VIEW_PAD = rolled ? rollPad(tr) : 0; VIEW_ROLL = rolled ? tr : 0;
  if (rolled) { ctx.save(); ctx.translate(VW / 2, HOR); ctx.rotate(tr); ctx.translate(-VW / 2, -HOR); }
  drawSky();
  updateTyreSmoke(dt); updateExhaust(dt);
  if (S.hover && !SHOWCASE && Math.random() < 0.7) { const c = [[1.2, -0.7], [1.2, 0.7], [-1.2, -0.7], [-1.2, 0.7]][Math.floor(Math.random() * 4)]; puff(1, [236, 240, 244], 0.4, 0.7, S.v, [c[0], c[1], 0.05]); }   // the lift jets
  if (S.thrust && !SHOWCASE && Math.random() < 0.8) puff(2, [238, 242, 246], 0.38, 0.45, S.v + 22, [pipeU(), (Math.random() - 0.5) * 0.4, 0.47]);   // the thrusters' plumes
  // Ground layer: roads first, so nothing that stands on the ground is ever painted under them
  drawTerrain();
  if (MAP_KIND === 'lot') drawLotMarks();
  if (isPlot()) drawPlotMarks();
  if (MAP_KIND === 'drift' && !SHOWCASE) drawDriftMarks();   // the drift park's zones (403)
  if (!SHOWCASE && RACE !== null) drawRaceMarks();
  if (!SHOWCASE && EVT !== null) drawEventMarks();
  if (MAP_KIND === 'suburb') drawSuburbMarks();
  if (MAP_KIND === 'willow') drawWillowMarks();
  if (MAP_KIND === 'world') worldEach(380, R => { if (R.kind === 'plot') drawPlotMarks(); if (R.kind === 'willow') drawWillowMarks(); if (R.kind === 'suburb') drawSuburbMarks(); if (R.kind === 'lot') drawLotMarks(); if (R.kind === 'drift') drawDriftMarks(); if (R.kind === 'night') drawNightGround(); }); if (MAP_KIND === 'world') s3PizzaMarks(); s3GarPaint();   // the story's Gino's boxes (409-pizza.js)   // the open world: each nearby region's own
  if (isNightMap()) drawNightGround();
  drawHeadBeams();   // headlight beams lighting the ground
  const onWay = !SHOWCASE && drawWayLine();   // the route to your waypoint, painted on the road (362)
  LP.pend = false; if (!SHOWCASE && !onWay && racingLineOn()) { if (MAP_KIND === 'world') withRegion(worldLineRegion(), () => drawRacingLine(dt)); else drawRacingLine(dt); }   // the GT-style driving line (in the open world, the track you are on)
  if (!SHOWCASE) skidDraw();   // your skid marks (363)
  // Standing objects, far to near
  const items = [];
  const dist = (x, y) => Math.hypot(x - CAMX, y - CAMY);
  const glS = glsOn();   // the trees, towns, stadium, fans and vehicles are on the graphics chip (glsRender), or else painted here
  glcBegin(glS);
  if (MAP_KIND === 'lot') addLotItems(items, dist);
  if (isPlot()) addPlotItems(items, dist);
  if (isDirt()) addDirtItems(items, dist);
  if (isMxMap()) addMxItems(items, dist);
  if (isNotchMap()) addNotchItems(items, dist);
  if (isCoastMap()) addCoastItems(items, dist);
  if (isOvalMap() && !glS) addOvalItems(items, dist);
  if (MAP_KIND === 'airfield') addAirfieldItems(items, dist);
  if (isForestMap() && !SHOWCASE && !glS) addFanItems(items, dist, dt);
  if (MAP_KIND === 'world') worldItems(items, dist, glS);
  if (SHOWCASE) {
    const p = SHOW_POSE();
    glcItem(items, dist(p.x, p.y), p.x, p.y, () => { WEAR_CAR = SHOW.car.own; drawOther(SHOW.car.b, p.x, p.y, p.h, SHOW.car.paint, SHOW.car.opt); WEAR_CAR = null; });   // (your story car with its own wear and dents)
  } else if (VIEW !== 'cockpit' && VIEW !== 'bumper') { if (GLC.on) glcItem(items, dist(S.x, S.y), S.x, S.y, drawPlayerCar); else items.push({d: 9, fn: drawPlayerCar}); }
  // The semi's trailer, on its kingpin over the fifth wheel, pointing back along S.trlH (sorted by the middle of its box)
  if (S.trailerKg && !S.trk && S.trl && S.trlH !== undefined) {
    const H = trailerHitch(), mx = H.x - Math.cos(S.trlH) * 7.1, my = H.y - Math.sin(S.trlH) * 7.1;
    const fn = () => drawOther('trailer53', H.x, H.y, S.trlH, CARS.trailer53.paint);
    if (GLC.on) glcItem(items, dist(mx, my), mx, my, fn); else items.push({d: dist(mx, my), fn});
  }
  if (!SHOWCASE && RACE !== null) addRaceItems(items, dist);
  if (!SHOWCASE && EVT !== null) addEventItems(items, dist);
  addDebrisItems(items, dist);   // what your car has shed (143)
  if (!SHOWCASE) addNetItems(items, dist);   // online: the other players' cars
  if (STUDIO) studioItems(items, dist);   // photo mode's other cars, people and wheel smoke (409-studio-extras.js)
  if (!SHOWCASE) addExhaustItems(items, dist);
  if (MAP_KIND === 'suburb' && !glS) addSuburbItems(items, dist);
  if (MAP_KIND === 'willow') addWillowItems(items, dist, glS);
  if (MAP_KIND === 'city' && !glS) addCityItems(items, dist);
  if (MAP_KIND === 'city' && !SHOWCASE) citySignalItems(items, dist);   // the traffic lights change, so they are drawn each frame
  if (isNightMap()) addNightItems(items, dist, glS);
  if (isTrailMap()) addTrailItems(items, dist, glS);
  if (isOffMap()) addOffItems(items, dist, glS);
  if (isRaceway() && !SHOWCASE) addRacewayItems(items, dist, glS);
  const treeFar = LOWG() ? 150 : 260, cfx = Math.cos(CAMYAW), cfy = Math.sin(CAMYAW);
  if (!glS) for (const b of S.city) {
    if ((b.cx - CAMX) * cfx + (b.cy - CAMY) * cfy < -8) continue;   // behind the camera: never on screen
    const d = dist(b.cx, b.cy);
    if (d < treeFar && !b.lite && !hiddenByTerrain(b.cx, b.cy)) items.push({d, fn: () => b.kind ? drawTree(b, d) : drawBuilding(b, false)});
  }
  for (const car of SHOWCASE ? [] : S.traffic) {
    const cp = carPos(car), d = dist(cp.x, cp.y);
    if (d < 200 && !hiddenByTerrain(cp.x, cp.y)) items.push({d, fn: () => drawCar(car)});
  }
  for (const i of CFG.lights) if (!hiddenByTerrain(ROUTE[i][0], ROUTE[i][1])) items.push({d: dist(ROUTE[i][0], ROUTE[i][1]), fn: () => drawLight(i)});
  addBirdItems(items, dt);   // birds in the fields and overhead (366)
  // On WebGL the particles are recorded before the world goes in, so scenery and cars hide what is behind them
  if (glS) { GLC.rec = true; drawBooms(); drawTyreSmoke(); drawDust(); GLC.rec = false; if (isTrailMap()) trailRipples(); if (MAP_KIND === 'world') worldEach(300, R => { if (R.kind === 'trail') trailRipples(); }); }
  // Rain or snow falls over the finished picture; the autumn leaves, on a dry day, go in with the world (after the dust, so over it)
  const wet = wxFall() && !SHOWCASE && !(isNightMap() && nightCover(CAMX, CAMY) === 2) && !bfUnder();   // (bfUnder: in a barn, 409-z-barn-finds)
  if (!wet && isFallMap() && !SHOWCASE && !(SEA.on && (SEA.w[2] < 0.5 || SEA.cover > 0.3))) addLeafItems(items, dt);
  items.sort((a, b) => b.d - a.d);
  if (glS) glsRender(items, dt); else for (const it of items) it.fn();
  if (!glS) { drawBooms(); drawTyreSmoke(); }
  // Dust, then a lens vignette
  if (!glS) drawDust();
  if (wet) drawRain(dt);
  if (VIEW === 'walk' && WK.on && CAMP && !SHOWCASE) drawOwnLegs(CAMP, {F, y: HOR}, CAMZ - elev(CAMX, CAMY), WK.bob, 1);   // (your own legs, looking down)
  drawTodGrade();   // time of day: the colored light over everything in the world
  drawNetTags();    // online: names over the other players' cars
  if (rolled) { ctx.restore(); VIEW_PAD = 0; VIEW_ROLL = 0; }   // the cab, gauges and overlays are not rolled
  const vig = ctx.createRadialGradient(VW / 2, VH * 0.5, VH * 0.3, VW / 2, VH * 0.5, Math.max(VW * 0.7, VH * 0.75));   // (the second on a phone held upright, or it turns into a porthole)
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VW, VH);
  if (STUDIO || cineNow()) { if (STUDIO && rpInCar()) drawInterior(); return; }   // (the Studio: no cockpit or HUD in a replay or a photo, but a race replay has its driver's seat)
  if (VIEW === 'cockpit' && !SHOWCASE) drawInterior();
  if (!WK.on) drawRollGauge();   // three-wheelers: the roll inclinometer, in either camera
  drawNosGauge();    // nitrous: what is left in the bottle
  if ((MAP_KIND === 'suburb' || MAP_KIND === 'city' || MAP_KIND === 'willow') && !SHOWCASE) drawMinimap();
  if (MAP_KIND === 'world' && !SHOWCASE) wkAsS(() => drawWorldHud(dt));   // (on foot, the map follows you)   // the open world's map and region names
  else if (EVT !== null && !SHOWCASE) drawRaceMap();   // races: the course with you and the field
  else if (!SHOWCASE && LESSON === null && RACE === null && LOOP_MAPS.includes(MAP_KIND)) drawRaceMap(true);   // a free drive on a course: where you are
}

