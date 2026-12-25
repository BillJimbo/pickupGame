/* ---------- Smooth cabins: every car's interior as a real, lit 3D room (Car models: Realistic) ---------- */
// With Car models on Realistic and the WebGL renderer, the 3D cockpit of every car with a cabin is a smooth mesh instead
// of the cabin kit's flat faces: a padded dash swept across the car, a hooded binnacle, a stack of vents, radio and
// heater, stuffed seats with seams and bolsters, door cards with armrests and cranks, pillars, headliner, carpet, the
// back seats, bed wall or cargo area, a wheel and a shifter of the right kind. This file builds the mesh (pure
// geometry); 244 adds the dash, wheel and shifters, 245-smooth-cabin-gl.js lights and draws it. What a car gets comes from the same places as the flat cab: where its
// glass, roof and tail are (`cabinGeo`) and its style (`cabinStyle`: its era, then its line in CABIN). Give a new car a
// CABIN line and both cabs follow.
// Everything is in the car's frame (u forward, v right, z up), built once per car, paint and gearbox when first drawn.

// Materials: a color and a kind, which the shader turns into grain, weave, gloss or reflection
const SC_K = {plastic: 0, leather: 1, cloth: 2, carpet: 3, chrome: 4, paint: 5, glass: 6, lit: 7, rubber: 8, wood: 9, felt: 10, mirror: 11, gloss: 12, suede: 13, alu: 14,
  grille: 15, heat: 16, stitch: 17, plaid: 18, stripe: 19, perf: 20, web: 21};
const SC_MATS = new Map();
function scM(col, kind = 'plastic') {
  const key = col + kind; let m = SC_MATS.get(key);
  if (!m) {
    let a = 255, c;
    if (col.startsWith('rgba')) { const q = col.slice(5, -1).split(',').map(Number); c = q.slice(0, 3); a = Math.round(q[3] * 255); } else c = glsCol(col);
    SC_MATS.set(key, m = {r: Math.round(clamp(c[0], 0, 255)), g: Math.round(clamp(c[1], 0, 255)), b: Math.round(clamp(c[2], 0, 255)), k: SC_K[kind], a});
  }
  return m;
}
const scLerp = (a, b, t) => a + (b - a) * t;
const scSm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SC_X = [1, 0, 0], SC_Y = [0, 1, 0], SC_Z = [0, 0, 1];
// A profile's corners rounded off: points [x, y, radius], each corner turned into a little arc
function scRound(pts, n = 4) {
  const out = [];
  pts.forEach((p, i) => {
    const a = pts[i - 1], b = pts[i + 1], r = p[2] || 0;
    if (!a || !b || !r) { out.push([p[0], p[1]]); return; }
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(r, la * 0.49, lb * 0.49);
    const s = [p[0] + (a[0] - p[0]) / la * d, p[1] + (a[1] - p[1]) / la * d], e = [p[0] + (b[0] - p[0]) / lb * d, p[1] + (b[1] - p[1]) / lb * d];
    for (let k = 0; k <= n; k++) { const t = k / n, q = 1 - t; out.push([q * q * s[0] + 2 * q * t * p[0] + t * t * e[0], q * q * s[1] + 2 * q * t * p[1] + t * t * e[1]]); }
  });
  return out;
}

// The mesh being built: a point, a normal, a color and kind, the shade of its corner and a pattern coordinate per vertex
class ScMesh {
  constructor(full) { this.p = []; this.n = []; this.c = []; this.t = []; this.i = []; this.occ = []; this.full = full; this.xf = null; this.ranges = {}; this.from = 0; }
  // Everything since the last mark becomes the part called name (the wheel, the lever... each turned on its own)
  mark(name) { this.ranges[name] = [this.from, this.i.length - this.from]; this.from = this.i.length; }
  at(p) { const f = this.xf; return f ? [f.o[0] + f.X[0] * p[0] + f.Y[0] * p[1] + f.Z[0] * p[2], f.o[1] + f.X[1] * p[0] + f.Y[1] * p[1] + f.Z[1] * p[2], f.o[2] + f.X[2] * p[0] + f.Y[2] * p[1] + f.Z[2] * p[2]] : p; }
  dir(p) { const f = this.xf; return f ? [f.X[0] * p[0] + f.Y[0] * p[1] + f.Z[0] * p[2], f.X[1] * p[0] + f.Y[1] * p[1] + f.Z[1] * p[2], f.X[2] * p[0] + f.Y[2] * p[1] + f.Z[2] * p[2]] : p; }
  vert(p, n, m, s = 0, t = 0) {
    const q = this.at(p), k = this.dir(n), id = this.p.length / 3;
    this.p.push(q[0], q[1], q[2]); this.n.push(k[0], k[1], k[2]); this.c.push(m.r, m.g, m.b, m.k, m.a); this.t.push(s, t);
    return id;
  }
  // A sheet of R by C points; smooth normals from its neighbors unless o.nrm gives them. m: a material, or one per point
  grid(R, C, at, m, o = {}) {
    const P = [], wrap = o.wrap, base = this.p.length / 3;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) P.push(at(i, j));
    const g = (i, j) => P[clamp(i, 0, R - 1) * C + (wrap ? (j + C) % C : clamp(j, 0, C - 1))];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      let n = o.nrm && o.nrm(i, j);
      if (!n) {
        const a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1);
        const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = d[0] - c[0], y2 = d[1] - c[1], z2 = d[2] - c[2];
        n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2];
        const L = Math.hypot(n[0], n[1], n[2]);
        n = L < 1e-10 ? (o.pole || SC_Z) : [n[0] / L, n[1] / L, n[2] / L];
      }
      const uv = o.uv ? o.uv(i, j) : null;
      this.vert(P[i * C + j], n, typeof m === 'function' ? m(i, j) : m, uv ? uv[0] : 0, uv ? uv[1] : 0);
    }
    const qc = wrap ? C : C - 1;
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < qc; j++) {
      if (o.skip && o.skip(i, j)) continue;
      const j2 = (j + 1) % C, a = base + i * C + j, b = base + (i + 1) * C + j, c = base + (i + 1) * C + j2, d = base + i * C + j2;
      this.i.push(a, b, c, a, c, d);
    }
  }
  // A flat (or bulging) panel between four corners a b c d in order round it
  quad(a, b, c, d, m, nu = 1, nv = 1, bulge) {
    const e1 = v3.sub(b, a), e2 = v3.sub(d, a), n = v3.norm(v3.cross(e1, e2)), l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
    this.grid(nu + 1, nv + 1, (i, j) => {
      const s = i / nu, t = j / nv, k = bulge ? 16 * s * (1 - s) * t * (1 - t) : 0;
      return [0, 1, 2].map(x => (a[x] * (1 - s) + b[x] * s) * (1 - t) + (d[x] * (1 - s) + c[x] * s) * t + (bulge ? bulge[x] * k : 0));
    }, m, {nrm: bulge ? null : () => n, pole: n, uv: (i, j) => [i / nu * l1, j / nv * l2]});
  }
  // A block with rounded edges: its middle c, its axes X Y Z (unit) and half sizes h, edge radius r. o.div: how many
  // cells across each flat; o.xs / o.ys: extra stations; o.disp(x, y): how far the +Z face stands out there; o.mat(face
  // axis, side, x, y, z); o.post: the finished local point moved (a taper); o.skip: faces left out, as '-z +x'
  rbox(c, X, Y, Z, h, r, m, o = {}) {
    r = Math.min(r, h[0] * 0.98, h[1] * 0.98, h[2] * 0.98);
    const seg = o.seg || (r < 0.004 || !this.full ? 1 : r < 0.012 ? 2 : 3), div = o.div || [1, 1, 1];
    const list = k => {
      const q = h[k] - r, a = []; for (let i = seg; i >= 1; i--) a.push(-q - r * Math.tan(i / seg * Math.PI / 4));
      for (let i = 0; i <= div[k]; i++) a.push(-q + 2 * q * i / div[k]);
      for (let i = 1; i <= seg; i++) a.push(q + r * Math.tan(i / seg * Math.PI / 4));
      const ex = k === 0 ? o.xs : k === 1 ? o.ys : null;
      if (ex) { for (const e of ex) if (Math.abs(e) < q) a.push(e); a.sort((x, y) => x - y); return a.filter((x, i) => !i || x - a[i - 1] > 4e-4); }
      return a;
    };
    const L = [list(0), list(1), list(2)], in3 = [h[0] - r, h[1] - r, h[2] - r], post = o.post;
    const world = p => { if (post) p = post(p); return [c[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], c[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], c[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]]; };
    const wdir = n => [X[0] * n[0] + Y[0] * n[1] + Z[0] * n[2], X[1] * n[0] + Y[1] * n[1] + Z[1] * n[2], X[2] * n[0] + Y[2] * n[1] + Z[2] * n[2]];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      if (o.skip && o.skip.includes((s < 0 ? '-' : '+') + 'xyz'[a])) continue;
      const b = (a + 1) % 3, d = (a + 2) % 3, A = L[b], B = L[d], loc = [], nr = [], top = a === 2 && s > 0 && o.disp;
      for (const qa of A) for (const qb of B) {
        const q = [0, 0, 0]; q[a] = s * h[a]; q[b] = qa; q[d] = qb;
        const I = q.map((x, k) => clamp(x, -in3[k], in3[k])), e = v3.sub(q, I), n = v3.norm(e), p = v3.add(I, v3.mul(n, r));
        if (top) p[2] += o.disp(p[0], p[1]);
        loc.push(p); nr.push(n);
      }
      const nb = B.length;
      this.grid(A.length, nb, (i, j) => world(loc[i * nb + j]), o.mat ? (i, j) => { const p = loc[i * nb + j]; return o.mat(a, s, p[0], p[1], p[2]) || m; } : m,
        {nrm: (i, j) => top && i && j && i < A.length - 1 && j < nb - 1 ? null : wdir(nr[i * nb + j]), uv: (i, j) => { const p = loc[i * nb + j]; return [p[0], p[1]]; }});
    }
    if (h[0] * h[1] * h[2] > 1.2e-5 && !o.ghost) this.solid(c, X, Y, Z, h);
  }
  // Something that keeps the light off its neighbors (for the shading worked into the corners, `shade`)
  solid(c, X, Y, Z, h) { this.occ.push({c: this.at(c), X: this.dir(X), Y: this.dir(Y), Z: this.dir(Z), h, r: Math.hypot(h[0], h[1], h[2])}); }
  box(u0, u1, v0, v1, z0, z1, m, r = 0.006, o) {
    if (u1 < u0) [u0, u1] = [u1, u0]; if (v1 < v0) [v0, v1] = [v1, v0]; if (z1 < z0) [z0, z1] = [z1, z0];
    this.rbox([(u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2], SC_X, SC_Y, SC_Z, [(u1 - u0) / 2, (v1 - v0) / 2, (z1 - z0) / 2], r, m, o);
  }
  // A round (or oval: ry) tube along a path, its ends closed. r may be a function of 0-1 along it
  tube(path, r, m, o = {}) {
    const NR = o.seg || (this.full ? 10 : 6), R = path.length, F = [];
    let w = o.w || (Math.abs(v3.norm(v3.sub(path[1], path[0]))[2]) > 0.9 ? SC_X : SC_Z);
    for (let i = 0; i < R; i++) {
      const T = o.closed ? v3.norm(v3.sub(path[(i + 1) % (R - 1)], path[(i + R - 2) % (R - 1)])) : v3.norm(v3.sub(path[Math.min(R - 1, i + 1)], path[Math.max(0, i - 1)]));
      const W = typeof w === 'function' ? w(i) : w, n2 = v3.norm(v3.sub(W, v3.mul(T, v3.dot(W, T)))); F.push([v3.cross(T, n2), n2, T]);
      if (typeof w !== 'function' && !o.w) w = n2;
    }
    const rad = i => typeof r === 'function' ? r(i / (R - 1)) : r, k = o.ry || 1;
    // (the closed ends: two more rings drawn in to the middle, rounded)
    const ends = o.closed || o.flat ? 0 : 2, rows = R + 2 * ends;
    const at = (i, j) => {
      const q = clamp(i - ends, 0, R - 1), a = j / NR * Math.PI * 2, e = i < ends ? ends - i : i > R - 1 + ends ? i - R + 1 - ends : 0, rr = rad(q);
      const sh = e === 0 ? 1 : e === 1 ? 0.72 : 0.01, out = e === 0 ? 0 : (e === 1 ? 0.7 : 1) * rr * 0.6 * (i < ends ? -1 : 1), [n1, n2, T] = F[q];
      const x = rr * sh * Math.cos(a), y = rr * k * sh * Math.sin(a);
      return [path[q][0] + n1[0] * x + n2[0] * y + T[0] * out, path[q][1] + n1[1] * x + n2[1] * y + T[1] * out, path[q][2] + n1[2] * x + n2[2] * y + T[2] * out];
    };
    this.grid(rows, NR, at, typeof m === 'function' ? i => m(clamp(i - ends, 0, R - 1) / (R - 1)) : m, {wrap: true, nrm: (i, j) => {
      const e = i < ends ? -1 : i > R - 1 + ends ? 1 : 0, q = clamp(i - ends, 0, R - 1), a = j / NR * Math.PI * 2, [n1, n2, T] = F[q], tip = i === 0 || i === rows - 1;
      const n = v3.add(v3.mul(n1, Math.cos(a)), v3.mul(n2, Math.sin(a) / k)); return v3.norm(ends && e ? v3.add(v3.mul(n, tip ? 0.01 : 0.7), v3.mul(T, e)) : n);
    }});
  }
  // Rings round an axis from a point: prof is [[distance along, radius], ...]
  lathe(p, ax, prof, m, seg = 0) {
    seg = seg || (this.full ? 16 : 10);
    const e1 = v3.norm(v3.cross(ax, Math.abs(ax[2]) < 0.9 ? SC_Z : SC_X)), e2 = v3.cross(ax, e1), R = prof.length;
    this.grid(R, seg, (i, j) => { const a = j / seg * Math.PI * 2, r = prof[i][1], d = prof[i][0], x = r * Math.cos(a), y = r * Math.sin(a);
      return [p[0] + ax[0] * d + e1[0] * x + e2[0] * y, p[1] + ax[1] * d + e1[1] * x + e2[1] * y, p[2] + ax[2] * d + e1[2] * x + e2[2] * y]; }, m,
    {wrap: true, pole: ax, uv: (i, j) => { const a = j / seg * Math.PI * 2, r = prof[i][1]; return [r * Math.cos(a), r * Math.sin(a)]; }});
  }
  // A flat round face with a little lip; a knob with a ribbed side and a white pointer
  disc(p, ax, r, m, lip = 0.002) { this.lathe(p, ax, [[0, r], [lip, r], [lip, r * 0.98], [lip, 0]], m); }
  knob(p, ax, r, h, m, mark) {
    this.lathe(p, ax, [[0, r * 1.05], [h * 0.75, r * 0.94], [h, r * 0.8], [h, 0]], m);
    if (mark) { const e1 = v3.norm(v3.cross(ax, Math.abs(ax[2]) < 0.9 ? SC_Z : SC_X)), up = v3.cross(e1, ax), d = Math.hypot(...up); this.rbox(v3.add(p, v3.add(v3.mul(ax, h), v3.mul(up, r * 0.45 / d))), e1, v3.mul(up, 1 / d), ax, [r * 0.07, r * 0.32, 0.0006], 0, mark, {ghost: 1}); }
  }
  // The shade in corners, creases and footwells: how much each point is hemmed in by the solids near it (looked for a
  // little way out along its normal), kept per vertex. Done once, in about 30 ms a car
  shade(room) {
    const P = this.p, N = this.n, n = P.length / 3, ao = new Uint8Array(n), O = this.occ, cell = new Map(), G = 0.25;   // (cell: which solids reach each quarter-meter block, so a point only asks its neighbors)
    const H = [0.025, 0.09, 0.24], W = [0.3, 0.42, 0.42];
    const nearOf = (x, y, z) => {
      const a = Math.floor(x / G), b = Math.floor(y / G), c = Math.floor(z / G), key = (a + 50) * 10000 + (b + 50) * 100 + c;
      let l = cell.get(key);
      if (!l) { l = O.filter(o => Math.hypot((a + 0.5) * G - o.c[0], (b + 0.5) * G - o.c[1], (c + 0.5) * G - o.c[2]) < o.r + 0.24 + 0.22); cell.set(key, l); }
      return l;
    };
    for (let k = 0; k < n; k++) {
      const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2]; let nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2];
      const L = nearOf(x, y, z);
      const sdf = (px, py, pz) => {
        let d = Math.min(room.hw - Math.abs(py), pz - room.fz, 1);   // (the walls and the floor)
        if (pz < room.belt) d = Math.min(d, room.toe - px, px - room.back);
        if (!room.open) d = Math.min(d, room.top - pz);
        for (let i = 0; i < L.length; i++) {
          const o = L[i], a = px - o.c[0], b = py - o.c[1], c = pz - o.c[2], h = o.h;
          const qx = Math.abs(a * o.X[0] + b * o.X[1] + c * o.X[2]) - h[0], qy = Math.abs(a * o.Y[0] + b * o.Y[1] + c * o.Y[2]) - h[1], qz = Math.abs(a * o.Z[0] + b * o.Z[1] + c * o.Z[2]) - h[2];
          const mx = Math.max(qx, qy, qz), e = mx < 0 ? mx : Math.sqrt((qx > 0 ? qx * qx : 0) + (qy > 0 ? qy * qy : 0) + (qz > 0 ? qz * qz : 0));
          if (e < d) d = e;
        }
        return d;
      };
      // which side of the face is open: the one with more room in front of it
      if (k < (this.floorN || 0) ? nz < 0 : sdf(x + nx * 0.03, y + ny * 0.03, z + nz * 0.03) < sdf(x - nx * 0.03, y - ny * 0.03, z - nz * 0.03)) { nx = -nx; ny = -ny; nz = -nz; }
      let s = 0;
      for (let i = 0; i < 3; i++) { const h = H[i], d = sdf(x + nx * h, y + ny * h, z + nz * h); s += W[i] * clamp((h - d) / h, 0, 1); }
      ao[k] = Math.round(255 * clamp(1 - s, 0.12, 1));
    }
    this.ao = ao;
  }
  // Packed for the chip: 12 bytes of place, 12 of normal, 4 of color and kind, 4 of shade and see-through, 8 of pattern
  pack() {
    const n = this.p.length / 3, buf = new ArrayBuffer(n * 40), f = new Float32Array(buf), b = new Uint8Array(buf);
    for (let k = 0; k < n; k++) {
      const o = k * 10, q = k * 40 + 24;
      f[o] = this.p[k * 3]; f[o + 1] = this.p[k * 3 + 1]; f[o + 2] = this.p[k * 3 + 2]; f[o + 3] = this.n[k * 3]; f[o + 4] = this.n[k * 3 + 1]; f[o + 5] = this.n[k * 3 + 2];
      b[q] = this.c[k * 5]; b[q + 1] = this.c[k * 5 + 1]; b[q + 2] = this.c[k * 5 + 2]; b[q + 3] = this.c[k * 5 + 3]; b[q + 4] = this.ao ? this.ao[k] : 255; b[q + 5] = this.c[k * 5 + 4];
      f[o + 8] = this.t[k * 2]; f[o + 9] = this.t[k * 2 + 1];
    }
    return {verts: buf, idx: new Uint32Array(this.i), n};
  }
}

// ---- The cabin's measurements: the flat cab's (`cabinGeo`), with the driver sitting a little further back, as in a real
// car, so more of the cabin is in view; the Celicas (style 't180') use the 1991 Celica's own cockpit figures
const SC_GEO = {};
function scGeo(body) {
  if (SC_GEO[body] !== undefined) return SC_GEO[body];
  let G0 = null; try { G0 = cabinGeo(body); } catch (e) { G0 = null; }
  if (!G0) return (SC_GEO[body] = null);
  const car = CARS[body], ix = G0.ix || car.ix || {}, S = cabinStyle(body), G = Object.assign({}, G0, {ix});
  let eye;
  if (ix.style === 't180') {
    if (body === 'celica') Object.assign(G, {ws: 0.95, belt: 0.9, top: 1.25, hw: 0.8, roofFront: 0.13});
    G.cel = [G.ws - 0.95, G.belt - 0.9, G.hw / 0.8];   // (the Celica's dash moved to this car's)
    eye = {u: CEL_CAB.eye.u + G.cel[0], v: CEL_CAB.eye.v * G.cel[2], z: CEL_CAB.eye.z + G.cel[1]};
  } else {
    const e = G0.eye, truck = ['wall', 'jump', 'crew', 'sleeper'].includes(S.rear), back = truck ? G0.rt : G0.rb;
    eye = {u: Math.min(e.u, Math.max(G0.ws - 1.1, Math.min(back + 0.42, e.u))), v: e.v, z: e.z};
  }
  G.eye = eye; G.fz = Math.max(0.16, eye.z - 1.0); G.sz = eye.z - 0.72; G.D = eye.z - 0.3;
  G.hor = body === 'pickup' ? CAB3D.pickup.hor : G0.hor || 0.38;
  G.rf = G.open ? G.ws - 0.25 : Math.min(G.roofFront, G.ws - 0.42);
  // how far the side glass leans in toward the roof: from the smooth body where there is one
  let lean = 0.06; try { const g = smoothCapable(body) && smoothSpec(body).gh; if (g) lean = smK(g.Wb, 0.7)(eye.u) - smK(g.Wt, 0.64)(eye.u); } catch (e) { void e; }
  G.lean = clamp(lean, 0.015, 0.12);
  G.hwAt = z => G.hw - G.lean * clamp((z - G.belt) / (G.top - G.belt), 0, 1.1);
  return (SC_GEO[body] = G);
}

// ---- Building one car's cabin
function scBuild(body, paint, box) {
  const G = scGeo(body), S = cabinStyle(body), M = new ScMesh(SETTINGS.quality === 'full' && !LOWG()), E = G.eye, ix = G.ix;
  const K = {G, S, w: [], box, paint, full: M.full, ix};
  const {ws, belt, hw, rt, rb, tail} = G;
  // the car's own materials
  const vinyl = S.pat === 'perf' || S.pat === 'pleat' && S.era !== 3 && S.era !== 4 || S.stitch || S.year >= 2020, race = S.seat === 'race';
  const trimC = S.trim, dc = S.bodyDash || S.dash === 'metal' ? ckT(paint, -0.05) : S.dashCol;
  const c = K.m = {
    trim: S.bare ? scM(ckT(paint, -0.1), 'paint') : scM(trimC, S.era <= 2 ? 'leather' : 'plastic'), trimD: scM(ckT(trimC, -0.3)), trimL: scM(ckT(trimC, 0.08), S.era <= 2 ? 'leather' : 'plastic'),
    card: S.bare ? scM(ckT(paint, -0.12), 'paint') : scM(ckT(trimC, -0.02), S.era <= 2 ? 'leather' : 'plastic'),
    seat: scM(S.seatCol, race || !vinyl ? 'cloth' : 'leather'), seatD: scM(ckT(S.seatCol, -0.12), race || !vinyl ? 'cloth' : 'leather'),
    ins: scM(S.ins, S.pat === 'plaid' ? 'plaid' : S.pat === 'stripe' ? 'stripe' : S.pat === 'perf' ? 'perf' : S.stitch ? 'suede' : vinyl ? 'leather' : 'cloth'),
    carpet: scM(S.carpet, S.floor === 'rubber' ? 'rubber' : S.floor === 'metal' ? 'alu' : 'carpet'), mat: scM(ckT(S.carpet, -0.14), S.floor === 'carpet' ? 'carpet' : 'rubber'),
    liner: S.bare ? scM(ckT(paint, -0.2), 'paint') : scM(S.liner, 'felt'), pillar: S.bare ? scM(ckT(paint, -0.15), 'paint') : scM(ckT(S.era >= 4 ? S.liner : trimC, S.era >= 4 ? -0.06 : 0.02), S.era >= 4 ? 'plastic' : 'leather'),
    dash: scM(dc, S.dash === 'metal' ? 'paint' : S.era <= 2 ? 'leather' : 'plastic'), dashT: scM(ckT(dc, S.dash === 'metal' ? -0.02 : 0.06), S.dash === 'metal' ? 'paint' : S.era <= 2 ? 'leather' : 'plastic'), dashD: scM(ckT(S.dash === 'metal' ? '#1c1c1e' : dc, -0.25)),
    black: scM('#121214'), blk2: scM('#1c1c1f'), dark: scM('#060607'), rub: scM('#141416', 'rubber'), slat: scM('#2c2c30'), gloss: scM('#0b0b0d', 'gloss'),
    chrome: scM('#c9cbcd', 'chrome'), alu: scM('#a9adb2', 'alu'), white: scM('#e8e8e2'), red: scM('#c4161c'), web: scM(S.harness || '#1b1b1d', 'web'), leather: scM('#17171a', 'leather'), post: scM('#8a8e94', 'chrome')
  };
  c.handle = S.handle === 'chrome' ? c.chrome : S.handle === 'silver' ? c.alu : c.blk2;
  c.accent = S.accent ? scM(S.accent, /^#(5a3|6b4|4a2|3a24|8a6)/.test(S.accent) ? 'wood' : S.era <= 1 ? 'chrome' : 'alu') : null;
  // where things are: the back of the cabin, the B pillar
  K.truck = ['wall', 'jump', 'crew', 'sleeper'].includes(S.rear);
  K.cargo = ['cargo', 'rows3', 'side'].includes(S.rear) || (!K.truck && rb - tail < 0.45 && S.rear !== 'none' && S.rear !== 'shelf');
  K.back = K.truck ? rt : K.cargo ? tail + 0.1 : rb;
  K.ub = Math.max(S.doors === 4 ? E.u - 0.34 : E.u - 0.58, K.back + 0.12);
  K.face = ws - 0.42; K.wall = hw - 0.02; K.dv = E.v; K.pv = -E.v;
  K.sw = race ? 0.46 : Math.min(0.52, 2 * (hw - 0.09 - Math.abs(E.v)));   // (a seat's width)
  K.cw = clamp(Math.abs(E.v) - K.sw / 2 - 0.012, 0.055, 0.13);           // (the console's half width)
  M.K = K; CK.B = M;
  try {
    scShell(M, K); scDoors(M, K); scRoof(M, K); scRearArea(M, K); scDash(M, K); scConsole(M, K);
    for (const v of [K.pv, K.dv]) if (S.seat === 'bench') { if (v > 0) scBench(M, K); } else scSeat(M, K, v);
    if (S.cage) scCage(M, K);
    if (!smoothCapable(body)) for (const [k, u0, u1, v0, v1, z0, z1] of G.front) M.box(u0, u1, v0, v1, z0, z1, scM(k === 'c' ? '#c9c9c4' : k === 'k' || k === 'sk' ? '#161413' : k === 'hl' ? '#d9d6cc' : paint, k === 'c' ? 'chrome' : k === 'k' ? 'plastic' : 'paint'), 0.03);
    M.mark('cabin');
    // the boost gauge's cup on its stalk (drawn only on an engine that makes boost)
    const bp = [ws - 0.08, -hw + 0.13, belt + 0.1]; M.lathe([bp[0] + 0.045, bp[1], bp[2]], [-1, 0, 0], [[0, 0], [0, 0.022], [0.012, 0.034], [0.044, 0.038]], c.black, 20); M.tube([[bp[0] + 0.025, bp[1], bp[2] - 0.03], [bp[0] + 0.03, bp[1], belt - 0.01]], 0.007, c.black, {seg: 6});
    M.mark('boost');
    scGlass(M, K); M.mark('glass');
    scWheel(M, K); M.mark('wheel');
    scShifter(M, K);
  } finally { CK.B = null; M.xf = null; }
  M.shade({hw: K.wall, fz: G.fz, belt, top: G.top, toe: ws - 0.3, back: K.back, open: !!G.open});
  K.ranges = M.ranges;
  return {K, mesh: M.pack(), ranges: M.ranges};
}

// ---- Floor, pedals, pillars
function scShell(M, K) {
  const {G, S, m: c} = K, {ws, belt, top, hw, fz} = G, E = G.eye, w = K.wall, u0 = K.back, u1 = ws - 0.6, tun = CARS[CFG.body] && CARS[CFG.body].drive === 'front' ? 0.06 : 0.14;
  // the floor and the tunnel down its middle in one sheet, rising into the toe board
  const VS = [-w, -w + 0.05, -0.45, -0.3, -0.2, -0.15, -0.11, -0.06, 0, 0.06, 0.11, 0.15, 0.2, 0.3, 0.45, w - 0.05, w], US = [];
  for (let u = u0; u < u1; u += 0.12) US.push(u);
  US.push(u1, u1 + 0.05, u1 + 0.14, u1 + 0.22, u1 + 0.24);
  const rise = u => { const t = clamp((u - u1) / 0.24, 0, 1); return t * t * 0.34 + t * 0.06; };
  M.grid(US.length, VS.length, (i, j) => { const v = VS[j], h = tun * (1 - scSm(0.09, 0.19, Math.abs(v))); return [US[i], v, fz + Math.max(rise(US[i]), h + rise(US[i]) * 0.6)]; }, c.carpet); M.floorN = M.p.length / 3;   // (the shading takes these as facing up)
  // floor mats with a raised edge, a heel pad on the driver's
  if (S.floor !== 'metal') for (const v of [K.dv, K.pv]) {
    const v0 = v < 0 ? -w + 0.05 : 0.2, v1 = v < 0 ? -0.2 : w - 0.05;
    M.box(E.u + 0.02, u1 + 0.02, v0, v1, fz - 0.004, fz + 0.01, c.mat, 0.006, {ghost: 1});
    if (v < 0 && S.era >= 2) for (let k = 0; k < 5; k++) M.box(E.u + 0.2, E.u + 0.36, v - 0.07 + k * 0.032, v - 0.052 + k * 0.032, fz + 0.008, fz + 0.014, c.rub, 0.003, {ghost: 1});
  }
  // the pedals: rubber pads with ribs on bent arms (two without a clutch pedal), the dead pedal beside them
  const zp = fz + 0.17, up = ws - 0.66;
  for (const [dv, hv, hz, long] of K.box.noClutch ? [[0.13, 0.026, 0.06, 1], [-0.02, 0.055, 0.03]] : [[0.14, 0.024, 0.06, 1], [0.02, 0.034, 0.03], [-0.13, 0.034, 0.03]]) {
    const n = v3.norm([-1, 0, 0.55]), up2 = v3.norm([0.55, 0, 1]), p = [up, K.dv + dv, zp], face = S.era >= 6 && S.seat === 'sport' ? c.alu : c.rub;
    M.rbox(p, SC_Y, up2, n, [hv, hz, 0.007], 0.006, face, {ghost: 1});
    if (M.full) for (let k = -2; k <= 2; k++) M.rbox(v3.add(p, v3.add(v3.mul(up2, k * hz * 0.36), v3.mul(n, 0.007))), SC_Y, up2, n, [hv * 0.85, 0.002, 0.002], 0.0015, c.black, {ghost: 1});
    M.tube(crPath([v3.add(p, v3.mul(n, -0.004)), [up + 0.07, K.dv + dv, zp + (long ? 0.09 : 0.06)], [up + 0.13, K.dv + dv, zp + 0.3]], 3), 0.007, c.blk2, {seg: 6});
  }
  if (S.era >= 4) M.rbox([up + 0.03, K.dv - 0.26, fz + 0.1], SC_Y, v3.norm([0.8, 0, 1]), v3.norm([-1, 0, 0.8]), [0.035, 0.1, 0.006], 0.005, c.rub, {ghost: 1});
  // the pillars beside the windshield, thicker at the foot, and the header over it
  const ht = G.hwAt(top), rf = G.rf;
  for (const s of [-1, 1]) {
    M.tube(crPath([[ws + 0.02, s * (hw - 0.02), belt - 0.02], [scLerp(ws, rf, 0.5) + 0.02, s * (G.hwAt((belt + top) / 2) - 0.012), (belt + top) / 2 + 0.01], [rf - 0.02, s * (ht - 0.01), top + 0.005]], 5), t => 0.038 - 0.007 * t, c.pillar, {ry: 0.62, w: [0, -s, -0.3]});
    if (S.cage || S.bare) continue;
  }
  M.tube(crPath([[rf, -ht, top - 0.004], [rf + 0.02, 0, top + 0.008], [rf, ht, top - 0.004]], 6), 0.034, G.open ? c.trim : c.pillar, {ry: 0.7, w: [-0.3, 0, -1]});
  // the B pillars, with the belts: the webbing down from the ring, the reel's slot
  const post = (u, wd, belts) => { for (const s of [-1, 1]) {
    const z1 = top - 0.01, vb = hw - 0.02;
    M.tube([[u, s * vb, belt - 0.03], [u - 0.004, s * (G.hwAt((belt + z1) / 2) - 0.02), (belt + z1) / 2], [u - 0.012, s * (G.hwAt(z1) - 0.02), z1 + 0.02]], wd, c.pillar, {ry: 0.32, w: [0, -s, 0], flat: 1});
    if (belts && S.era >= 2) {
      const vr = G.hwAt(top - 0.14) - 0.055, r = [u + 0.005, s * vr, top - 0.14];
      M.box(r[0] - 0.024, r[0] + 0.024, s * vr - 0.008, s * vr + 0.008, r[2] - 0.016, r[2] + 0.022, c.blk2, 0.006, {ghost: 1});
      const l = [u + 0.02, s * (hw - 0.06), belt - 0.48]; M.quad([r[0] - 0.02, r[1], r[2]], [l[0] - 0.02, l[1], l[2]], [l[0] + 0.024, l[1], l[2]], [r[0] + 0.02, r[1], r[2]], c.web, 6, 1);
    }
  } };
  if (!G.open && !S.hardtop) post(K.ub + 0.01, 0.055, true);
  else if (S.era >= 2 && G.open) for (const s of [-1, 1]) M.quad([K.ub, s * (hw - 0.05), belt + 0.03], [K.ub + 0.03, s * (hw - 0.06), belt - 0.5], [K.ub + 0.075, s * (hw - 0.06), belt - 0.5], [K.ub + 0.045, s * (hw - 0.05), belt + 0.03], c.web, 6, 1);
  K.post = post;
}

// ---- The doors, and the rear doors or quarter trim behind them
function scDoors(M, K) {
  const {G, S, m: c} = K, {ws, belt, top, hw, fz} = G, E = G.eye, w = K.wall, soft = S.era >= 4;
  const prof = (soft ? crPath([[-0.022, belt - 0.03], [-0.018, belt + 0.003], [0.008, belt + 0.01], [0.036, belt], [0.044, belt - 0.03], [0.036, belt - 0.07], [0.016, belt - 0.13], [0.014, belt - 0.22], [0.036, belt - 0.27], [0.034, belt - 0.33], [0.014, belt - 0.42], [0.008, fz + 0.04], [0.004, fz]], 3)
    : scRound([[-0.022, belt - 0.03], [-0.022, belt + 0.004, 0.006], [0.026, belt + 0.004, 0.012], [0.03, belt - 0.03, 0.012], [0.008, belt - 0.045, 0.006], [0.008, belt - 0.3], [0.008, fz + 0.12, 0.01], [0.012, fz + 0.1], [0.012, fz]], 3));
  const card = (s, u0, u1, front) => {
    const n = Math.max(2, Math.round((u1 - u0) / 0.1)), at = (u, off, z) => [u, s * (w - off), z], IN = [0, -s, 0];
    M.grid(n + 1, prof.length, (i, j) => at(u0 + (u1 - u0) * i / n, prof[j][0], prof[j][1]), c.card);
    M.box(u0 + 0.002, u0 + 0.01, s * (w - 0.05), s * w, fz, belt + 0.004, c.dark, 0.001, {ghost: 1});   // the gap at the door's edge
    const L = u1 - u0, um = (u0 + u1) / 2;
    if (L < 0.24) return;
    // the padded insert in the seats' cloth or vinyl, pleated where they are
    const iu0 = u0 + 0.05, iu1 = front ? Math.min(u1 - 0.24, u0 + 0.85) : u1 - 0.05, pl = S.pat === 'pleat' || S.doorPleat;
    if (!S.bare && iu1 - iu0 > 0.12) {
      const hx = (iu1 - iu0) / 2, xs = []; if (pl) for (let x = -hx + 0.06; x < hx - 0.03; x += 0.06) xs.push(x - 0.008, x, x + 0.008);
      M.rbox([(iu0 + iu1) / 2, s * (w - 0.016), belt - 0.165], SC_X, SC_Z, IN, [hx, 0.07, 0.012], 0.01, scM(S.pat === 'plaid' || S.pat === 'stripe' ? S.seatCol : S.ins, c.seat.k === SC_K.leather ? 'leather' : 'cloth'), {xs, div: [6, 3, 1], ghost: 1,
        disp: (x, y) => { let d = 0.006 * (1 - (x / hx) ** 2) * (1 - (y / 0.07) ** 2); if (pl) for (let q = -hx + 0.06; q < hx - 0.03; q += 0.06) d -= 0.005 * Math.exp(-(((x - q) / 0.005) ** 2)); return d; }});
      if (S.accent && S.era >= 4) M.rbox([(iu0 + iu1) / 2, s * (w - 0.036), belt - 0.075], SC_X, SC_Z, IN, [hx, 0.012, 0.006], 0.005, c.accent, {ghost: 1});
      else if (S.era <= 2) M.rbox([(iu0 + iu1) / 2, s * (w - 0.014), belt - 0.07], SC_X, SC_Z, IN, [hx, 0.004, 0.005], 0.003, c.chrome, {ghost: 1});
    }
    if (S.bare) {   // a stripped door: a bare panel, a pull strap
      if (front) { M.tube(crPath([at(um - 0.14, 0.02, belt - 0.2), at(um, 0.05, belt - 0.215), at(um + 0.14, 0.02, belt - 0.2)], 4), 0.012, scM(S.harness || '#2a2a2c', 'web'), {ry: 0.3, w: IN}); M.tube(crPath([at(um + 0.2, 0.012, belt - 0.14), at(um + 0.27, 0.03, belt - 0.145)], 3), 0.008, c.alu); }
      return;
    }
    // the armrest: a stuffed pad on the older ones, a molded shelf with a pull cup on the newer
    const au = front ? E.u + 0.1 : um, al = front ? 0.25 : Math.min(0.2, L * 0.36), az = belt - 0.255;
    M.rbox([au, s * (w - 0.045), az], SC_X, [0, -s, 0], SC_Z, [al, 0.038, 0.03], 0.022, soft ? c.card : c.seat, {div: [6, 1, 1], post: p => [p[0], p[1] * (1 - 0.35 * scSm(0.5, 1, p[0] / al)), p[2] - 0.018 * scSm(0.2, 1, p[0] / al)], mat: soft ? (a, q, x, y) => a === 2 && q > 0 && Math.abs(y) < 0.03 && x < al * 0.4 ? c.seat : null : null});
    if (soft) M.box(au + 0.05, au + 0.15, s * (w - 0.062), s * (w - 0.032), az + 0.018, az + 0.027, c.dark, 0.006, {ghost: 1});
    else if (front) M.tube(crPath([at(au + 0.02, 0.02, belt - 0.13), at(au + 0.06, 0.05, belt - 0.135), at(au + 0.16, 0.05, belt - 0.135), at(au + 0.2, 0.02, belt - 0.13)], 3), 0.009, S.handle === 'chrome' ? c.chrome : c.blk2, {ry: 0.7, w: IN});
    // the handle that opens the door in its cup, the lock knob, the crank or the window switches
    const hu = front ? u1 - 0.17 : um + al + 0.02;
    if (front || S.doors === 4) {
      M.rbox(at(hu, 0.03, belt - 0.115), SC_X, SC_Z, IN, [0.05, 0.022, 0.008], 0.007, c.dark, {ghost: 1});
      M.rbox(at(hu + 0.006, 0.042, belt - 0.113), SC_X, SC_Z, IN, [0.036, 0.009, 0.005], 0.004, c.handle, {ghost: 1});
      M.lathe(at(Math.max(u0 + 0.1, u1 - 0.75), 0.01, belt), SC_Z, [[0, 0.0065], [0.028, 0.0065], [0.036, 0.005], [0.038, 0]], S.handle === 'chrome' ? c.chrome : c.black, 8);
      if (S.win === 'crank') {
        const h = at(au + (front ? 0.06 : 0.02), 0.018, belt - 0.4), a = front ? 0.6 : -0.9, dx = Math.sin(a), dz = Math.cos(a), arm = S.handle === 'chrome' ? c.chrome : c.blk2, e = [h[0] + dx * 0.095, h[1] - s * 0.032, h[2] + dz * 0.095];
        M.lathe(h, IN, [[0, 0.026], [0.012, 0.022], [0.022, 0.014], [0.024, 0]], arm);
        M.tube(crPath([[h[0], h[1] - s * 0.018, h[2]], [h[0] + dx * 0.05, h[1] - s * 0.027, h[2] + dz * 0.05], e], 3), 0.0075, arm, {seg: 7});
        M.lathe(e, IN, [[-0.004, 0.006], [0.004, 0.012], [0.02, 0.0135], [0.032, 0.011], [0.036, 0]], c.blk2, 10);
      } else for (let k = 0; k < (front && s < 0 ? 4 : 1); k++) M.rbox(at(au + 0.02 + (k >> 1) * 0.035 - (front ? 0 : 0.03), 0.058 - (k % 2) * 0.022, az + 0.03), SC_X, SC_Y, SC_Z, [0.013, 0.008, 0.005], 0.003, c.black, {ghost: 1});
    }
    // the speaker's grille and the door pocket low down
    if (S.speakers) M.lathe(at(front ? u1 - 0.2 : u1 - 0.16, 0.008, fz + 0.2), IN, [[0, 0.078], [0.008, 0.076], [0.011, 0.068], [0.009, 0.064], [0.012, 0]], (i => i > 2 ? scM('#101012', 'grille') : c.card), 24);
    if (S.era >= 3 && front) {
      M.rbox([u0 + (L - 0.34) / 2, s * (w - 0.032), fz + 0.12], SC_X, SC_Z, IN, [Math.max(0.1, (L - 0.42) / 2), 0.065, 0.025], 0.014, c.card, {div: [2, 1, 1]});
      M.box(u0 + 0.06, u0 + L - 0.4, s * (w - 0.046), s * (w - 0.014), fz + 0.178, fz + 0.187, c.dark, 0.004, {ghost: 1});
    }
    if (front && S.wing && !G.open) for (const [a, b, r] of [[[ws - 0.3, belt + 0.005], [ws - 0.31, belt + (top - belt) * Math.min(0.95, 0.31 / (ws - G.rf))], 0.007], [[ws - 0.3, belt + 0.02], [ws - 0.07, belt + 0.02], 0.005]]) M.tube([[a[0], s * (G.hwAt(a[1]) - 0.012), a[1]], [b[0], s * (G.hwAt(b[1]) - 0.012), b[1]]], r, c.chrome, {seg: 6});   // a vent window's frame
    if (front && S.splitWin) M.tube([[u0 + 0.05, s * (G.hwAt(belt + 0.13) - 0.01), belt + 0.13], [ws - 0.12, s * (G.hwAt(belt + 0.13) - 0.01), belt + 0.13]], 0.011, c.black, {seg: 6});
    if (front && S.strap) M.tube([at(u0 + 0.12, 0.02, belt + 0.2), at(u0 + 0.12, 0.03, belt - 0.08)], 0.012, c.web, {ry: 0.3, w: IN});
  };
  for (const s of [-1, 1]) {
    card(s, K.ub + 0.03, ws - 0.36, true);
    if (K.ub - K.back > 0.1) card(s, K.back, K.ub + 0.02, false);
  }
}

// ---- Headliner, visors, mirror
function scRoof(M, K) {
  const {G, S, m: c, ub, back} = K, {ws, belt, top, rt} = G, E = G.eye, rf = G.rf;
  if (!G.open) {
    const u0 = K.cargo ? back + 0.05 : rt, u1 = rf, z = top + 0.012, hT = G.hwAt(top);
    const hole = S.roof === 'sunroof' ? [E.u - 0.22, E.u + 0.24, -0.34, 0.34] : S.roof === 'glass' ? [E.u - 0.75, rf - 0.09, -hT + 0.13, hT - 0.13]
      : null;
    K.hole = hole;
    const US = [u0, u1], VS = [-hT - 0.012, -hT + 0.02, -hT + 0.06, -hT * 0.6, -hT * 0.3, 0, hT * 0.3, hT * 0.6, hT - 0.06, hT - 0.02, hT + 0.012];
    for (let u = u0 + 0.12; u < u1 - 0.05; u += 0.12) US.push(u);
    if (hole) { US.push(hole[0], hole[1]); VS.push(hole[2], hole[3]); }
    US.sort((a, b) => a - b); VS.sort((a, b) => a - b);
    // crowned across, turned down into the rail along each side; the old ones sag between their bows
    const zAt = (u, v) => { const q = Math.abs(v) / hT, bow = S.era <= 2 && !S.bare ? 0.004 * Math.cos((u - u0) / 0.24 * Math.PI * 2) : 0; return z - 0.02 * q * q - 0.035 * scSm(0.9, 1.0, q) + bow; };
    M.grid(US.length, VS.length, (i, j) => [US[i], VS[j], zAt(US[i], VS[j])], c.liner, {skip: (i, j) => hole && US[i] >= hole[0] - 1e-6 && US[i + 1] <= hole[1] + 1e-6 && VS[j] >= hole[2] - 1e-6 && VS[j + 1] <= hole[3] + 1e-6});
    if (hole) {   // its frame
      const [a, b, p, q] = hole, r = 0.012, zr = z - 0.012, m2 = S.roof === 'glass' ? c.black : c.liner;
      for (const [A, B] of [[[a, p], [b, p]], [[a, q], [b, q]], [[a, p], [a, q]], [[b, p], [b, q]]]) M.tube([[A[0], A[1], zr], [B[0], B[1], zr]], r, m2, {seg: 6});
      if (S.roof === 'sunroof') M.box(b + 0.03, b + 0.09, -0.03, 0.03, z - 0.03, z - 0.01, c.blk2, 0.008);
    }
    if (S.roof === 'ttop' || S.roof === 'targa') {
      const a = E.u - 0.42, b = rf - 0.03, hv = hT - 0.12;
      for (const [p, q] of S.roof === 'ttop' ? [[-hv, -0.07], [0.07, hv]] : [[-hv, hv]]) {
        M.box(a, b, p, q, z - 0.05, z - 0.02, scM(ckT(S.liner, -0.1), 'felt'), 0.014, {div: [2, 2, 1]});
        for (const v of [p + 0.08, q - 0.08]) M.box(b - 0.07, b - 0.03, v - 0.018, v + 0.018, z - 0.062, z - 0.046, c.blk2, 0.006);   // latches
      }
      M.box(a - 0.05, a - 0.005, -hT + 0.03, hT - 0.03, z - 0.055, z - 0.015, c.trimD, 0.012);
      if (S.roof === 'ttop') M.box(a, b, -0.055, 0.055, z - 0.045, z - 0.012, c.trimD, 0.012);
    }
    // the dome light, grab handles over the doors, an overhead console with its map lights, a screen for the back
    M.rbox([E.u - 0.28, 0, z - 0.022], SC_X, SC_Y, [0, 0, -1], [0.055, 0.075, 0.009], 0.007, c.trimL, {ghost: 1}); M.rbox([E.u - 0.28, 0, z - 0.031], SC_X, SC_Y, [0, 0, -1], [0.04, 0.058, 0.006], 0.006, scM('#e6dfca'), {ghost: 1});
    if (S.era >= 3 || K.truck || S.suv) for (const [u, s] of [[E.u + 0.1, 1], [ub - 0.4, -1], [ub - 0.4, 1]]) if (u > back + 0.25) M.tube(crPath([[u - 0.1, s * (hT - 0.035), z - 0.05], [u - 0.08, s * (hT - 0.06), z - 0.085], [u + 0.08, s * (hT - 0.06), z - 0.085], [u + 0.1, s * (hT - 0.035), z - 0.05]], 3), 0.0105, c.pillar);
    if (S.overhead) {
      M.rbox([rf - 0.2, 0, z - 0.032], SC_X, SC_Y, [0, 0, -1], [0.15, 0.1, 0.026], 0.018, c.pillar); M.box(rf - 0.353, rf - 0.345, -0.05, 0.05, z - 0.045, z - 0.022, scM('#3a8fd0', 'lit'), 0.002);
      for (const v of [-0.06, 0.06]) M.disc([rf - 0.26, v, z - 0.057], [0, 0, -1], 0.022, scM('#e8e4d8'));
    } else if (S.era >= 4) { M.rbox([rf - 0.1, 0.01, z - 0.026], SC_X, SC_Y, [0, 0, -1], [0.07, 0.07, 0.014], 0.01, c.pillar); for (const v of [-0.03, 0.05]) M.disc([rf - 0.12, v, z - 0.039], [0, 0, -1], 0.014, scM('#e8e4d8')); }
    if (S.dvd) { M.box(ub - 0.35, ub - 0.05, -0.17, 0.17, z - 0.05, z - 0.01, c.blk2, 0.014); M.quad([ub - 0.06, -0.15, z - 0.05], [ub - 0.2, -0.15, z - 0.23], [ub - 0.2, 0.15, z - 0.23], [ub - 0.06, 0.15, z - 0.05], c.gloss); }
    // sun visors, folded up, with the mirror's flap
    if (!S.bare) for (const s of [-1, 1]) {
      M.rbox([rf - 0.115, s * (hT * 0.52 + 0.02), z - 0.034], SC_X, SC_Y, v3.norm([-0.12, 0, -1]), [0.075, hT * 0.36, 0.009], 0.009, scM(ckT(S.liner, -0.05), 'felt'), {ghost: 1});
      if (S.era >= 4) M.rbox([rf - 0.115, s * (hT * 0.52), z - 0.0445], SC_X, SC_Y, v3.norm([-0.12, 0, -1]), [0.03, 0.06, 0.002], 0.002, c.pillar, {ghost: 1});
    }
  }
  // the rear-view mirror on its stem (a wide race mirror in the rally car)
  const zm = Math.min(top - 0.055, G.eye.z + 0.13), wm = S.bare && S.cage ? 0.17 : 0.115, um = rf + 0.03, n = v3.norm(v3.add(v3.norm(v3.sub([E.u, E.v, E.z], [um, 0.02, zm])), [-1, 0, 0])), r = v3.norm(v3.cross(SC_Z, n)), up = v3.cross(n, r);
  M.rbox([um, 0.02, zm], r, up, n, [wm, 0.032, 0.013], 0.012, c.black, {ghost: 1}); M.rbox(v3.add([um, 0.02, zm], v3.mul(n, 0.0125)), r, up, n, [wm - 0.008, 0.025, 0.0015], 0.001, scM('#8fa0b0', 'mirror'), {ghost: 1});
  M.tube([[um + 0.012, 0.02, zm + 0.02], [um + 0.03, 0.01, top + 0.005]], 0.008, c.black, {seg: 6});
  if (S.dice) for (const [d, l] of [[-0.02, 0.16], [0.045, 0.2]]) { M.tube([[um - 0.01, 0.02 + d * 0.4, zm - 0.02], [um - 0.012, 0.02 + d, zm - l + 0.03]], 0.0012, c.white, {seg: 4}); M.box(um - 0.034, um + 0.01, 0.02 + d - 0.022, 0.02 + d + 0.022, zm - l - 0.014, zm - l + 0.03, scM(S.dice, 'cloth'), 0.007); }
  if (S.spot) { M.tube([[ws - 0.1, -G.hw + 0.07, belt + 0.14], [ws - 0.34, -G.hw + 0.14, belt + 0.03]], 0.01, c.black); M.lathe([ws - 0.34, -G.hw + 0.14, belt + 0.03], v3.norm([-1, 0.2, -0.45]), [[0, 0.01], [0.01, 0.022], [0.06, 0.024], [0.08, 0.018], [0.082, 0]], c.blk2); }
  if (S.horn) { M.tube([[rf - 0.16, -G.hw + 0.14, top], [rf - 0.18, -G.hw + 0.14, belt + 0.06]], 0.003, scM('#c9b88a', 'web'), {seg: 5}); M.box(rf - 0.2, rf - 0.16, -G.hw + 0.12, -G.hw + 0.16, belt + 0.03, belt + 0.06, c.blk2, 0.008); }
}

// ---- The back of the cabin: a truck's wall, a trunk's shelf, a cargo area, the folded top; and what sits there
function scRearArea(M, K) {
  const {G, S, m: c, ub, back, wall: w} = K, {belt, top, hw, rt, rb, fz, sz} = G, E = G.eye, hT = G.hwAt(top);
  if (K.truck) {
    const u = rt + 0.015, wv = hw - 0.26, z0 = belt + 0.05, z1 = top - 0.06, pan = (v0, v1, a, b, m = c.trim) => M.quad([u, v0, a], [u, v1, a], [u, v1, b], [u, v0, b], m, Math.max(1, Math.round((v1 - v0) / 0.15)), Math.max(1, Math.round((b - a) / 0.15)));
    if (S.rear === 'sleeper') {
      pan(-w, -0.45, fz, top + 0.02); pan(0.45, w, fz, top + 0.02); pan(-0.45, 0.45, top - 0.15, top + 0.02); pan(-0.45, 0.45, fz, fz + 0.45, c.trimD);
      M.box(u - 0.72, u - 0.02, -w, w, fz + 0.42, fz + 0.58, scM('#3a2c22', 'leather'), 0.02); M.box(u - 0.7, u - 0.05, -w + 0.04, w - 0.04, fz + 0.58, fz + 0.7, scM('#6a5844', 'cloth'), 0.05, {div: [4, 6, 1]});
      M.quad([u - 0.75, -w, fz], [u - 0.75, w, fz], [u - 0.75, w, top], [u - 0.75, -w, top], scM('#3a302a', 'leather'), 6, 4);
      M.grid(18, 4, (i, j) => [u - 0.03 + 0.018 * Math.sin(i * 1.9), -0.46 + i * 0.011, scLerp(fz + 0.6, top - 0.13, j / 3)], scM('#6a4a2c', 'cloth'));   // the curtain, drawn back
      M.box(u - 0.02, u + 0.015, -0.47, -0.44, fz + 0.42, top - 0.1, c.trimL, 0.008); M.box(u - 0.02, u + 0.015, 0.44, 0.47, fz + 0.42, top - 0.1, c.trimL, 0.008);
    } else {
      pan(-w, w, fz, z0); pan(-w, -wv, z0, top + 0.01); pan(wv, w, z0, top + 0.01); pan(-wv, wv, z1, top + 0.01);
      for (const [a, b] of [[[-wv, z0], [wv, z0]], [[-wv, z1], [wv, z1]], [[-wv, z0], [-wv, z1]], [[wv, z0], [wv, z1]]]) M.tube([[u + 0.004, a[0], a[1]], [u + 0.004, b[0], b[1]]], 0.011, c.rub, {seg: 6});
      if (S.slider) { for (const v of [-0.17, 0.17]) M.tube([[u, v, z0], [u, v, z1]], 0.008, c.black, {seg: 6}); M.box(u, u + 0.022, -0.02, 0.02, (z0 + z1) / 2 - 0.022, (z0 + z1) / 2 + 0.022, c.blk2, 0.005); }
      if (S.era >= 4) M.box(u, u + 0.02, -0.09, 0.09, top - 0.045, top - 0.02, scM('#5a1614', 'gloss'), 0.005);
    }
    for (const s of [-1, 1]) M.tube([[rt + 0.02, s * (hw - 0.03), belt - 0.02], [rt + 0.02, s * (hT - 0.02), top + 0.01]], 0.04, c.pillar, {seg: 8, flat: 1});
  } else if (G.open) {
    // the folded top under its boot behind the seats, a bulkhead under it
    const two = S.rear === 'none' || S.rear === 'shelf', u1 = two ? E.u - 0.36 : Math.max(back + 0.28, E.u - 1.25), u0 = Math.min(back - 0.02, u1 - 0.24);
    M.box(u0, u1, -hw + 0.02, hw - 0.02, belt - 0.12, belt + 0.075, scM(S.make === 'Mazda' || S.era >= 3 ? '#1b1b1d' : ckT(S.seatCol, -0.05), 'cloth'), 0.06, {div: [3, 10, 1]});
    for (let k = -3; k <= 3; k++) M.lathe([u1 - 0.03, k * hw * 0.26, belt + 0.045], v3.norm([0.7, 0, 1]), [[0, 0.007], [0.004, 0.006], [0.005, 0]], c.chrome, 8);
    M.quad([u1 - 0.02, -w, fz], [u1 - 0.02, w, fz], [u1 - 0.02, w, belt - 0.06], [u1 - 0.02, -w, belt - 0.06], c.carpet, 8, 4);
  } else {
    // the pillars beside the rear window, the shelf or tailgate under it
    for (const s of [-1, 1]) {
      const p = (u, z, q = 0.02) => [u, s * (G.hwAt(z) - q), z], wide = clamp((rt - rb) * 0.4, 0.16, 0.3);
      M.quad(p(rb - 0.01, belt - 0.02), p(rb + wide + 0.05, belt - 0.02), p(rt + 0.2, top + 0.01, 0.025), p(rt - 0.02, top + 0.01, 0.025), c.pillar, 4, 8, [0, -s * 0.014, 0]);
      const iv = G.hwAt(belt) - 0.13, it = hT - 0.12;   // (and its inner side, in toward the glass)
      M.quad(p(rb - 0.01, belt - 0.02), [rb - 0.02, s * iv, belt - 0.02], [rt - 0.03, s * it, top + 0.01], p(rt - 0.02, top + 0.01, 0.025), c.pillar, 2, 8);
      if (K.cargo && ub - back > 0.7) { const uc = Math.max(back + 0.4, E.u - 1.42); M.tube([[uc, s * (hw - 0.025), belt - 0.02], [uc, s * (hT - 0.025), top + 0.01]], 0.06, c.pillar, {ry: 0.34, w: [0, -s, 0], flat: 1}); }
    }
    M.tube([[rt, -hT, top - 0.002], [rt - 0.01, 0, top + 0.004], [rt, hT, top - 0.002]], 0.028, c.pillar, {ry: 0.6, w: [0.4, 0, -1]});
    if (K.cargo) {
      const b = back;
      M.quad([b, -w, fz], [b, w, fz], [rb + 0.01, w - 0.02, belt], [rb + 0.01, -w + 0.02, belt], c.trimD, 6, 4); M.tube([[rb + 0.015, -w + 0.03, belt], [rb + 0.015, w - 0.03, belt]], 0.022, c.trim);
      for (const s of [-1, 1]) M.box(b + 0.05, Math.min(b + 0.85, ub - 0.25), s * (w - 0.17), s * w, fz, fz + 0.32, c.trimD, 0.07, {div: [3, 1, 2]});   // over the wheels
      M.box(b + 0.02, Math.min(b + 1.2, ub - 0.2), -w + 0.02, w - 0.02, fz, fz + 0.07, c.carpet, 0.012, {div: [6, 6, 1]});
      if (S.era >= 4 && M.full) for (const v of [-0.4, 0.4]) M.tube([[b + 0.1, v - 0.03, fz + 0.074], [b + 0.1, v, fz + 0.09], [b + 0.1, v + 0.03, fz + 0.074]], 0.004, c.chrome, {seg: 6});
    } else {
      // the shelf under the rear window, with its speakers and the high brake lamp
      const two = S.rear === 'none' || S.rear === 'shelf' || S.rear === 'battery', u1 = two ? Math.min(E.u - 0.42, rb + 0.6) : Math.min(E.u - 1.02, rb + 0.7);
      if (u1 > rb + 0.04) M.quad([rb - 0.04, -w, belt - 0.004], [u1, -w, belt - 0.02], [u1, w, belt - 0.02], [rb - 0.04, w, belt - 0.004], scM(ckT(S.trim, -0.12), S.bare ? 'paint' : 'carpet'), 5, 10);
      M.quad([Math.max(rb, u1 - 0.01), -w, fz], [Math.max(rb, u1 - 0.01), w, fz], [u1, w, belt - 0.02], [u1, -w, belt - 0.02], S.bare ? c.trim : c.carpet, 8, 5);
      if (S.speakers && u1 - rb > 0.18) for (const s of [-1, 1]) M.lathe([(rb + u1) / 2, s * hw * 0.55, belt - 0.012], SC_Z, [[0, 0.085], [0.012, 0.08], [0.01, 0.07], [0.014, 0]], i => i > 1 ? scM('#101012', 'grille') : c.black, 20);
      if (S.year >= 1986) M.box(rb + 0.05, rb + 0.12, -0.1, 0.1, belt - 0.01, belt + 0.035, scM('#3a0f0e', 'gloss'), 0.01);
    }
  }
  // the back seats
  const ru = ub - 0.36, z0 = fz + 0.36, bh = clamp(belt - z0 + 0.1, 0.38, 0.62), many = S.rear === 'rows3';
  const row = (uc, v0, v1, o = {}) => {
    const W = v1 - v0, vm = (v0 + v1) / 2, L = 0.46, d = {ins: c.ins, side: c.seat, insX: W / 2 - 0.05, pleat: S.pat === 'pleat' ? 0.09 : 0, split: o.split, bol: 0.012, coarse: 1};
    scCushion(M, [uc, vm, z0 - 0.07], SC_Y, SC_X, SC_Z, W, L, 0.15, d);
    const lean = v3.norm([-0.24, 0, 1]), n = [lean[2], 0, -lean[0]], hb = (o.h || bh);
    scCushion(M, v3.add([uc - L / 2 - 0.02, vm, z0 - 0.03], v3.mul(lean, hb / 2)), SC_Y, lean, n, W, hb, 0.12, d);
    if (o.heads && S.headrest && S.era >= 4) for (const v of o.split ? [v0 + W * 0.18, v1 - W * 0.18] : [vm]) scHeadrest(M, K, v3.add([uc - L / 2 - 0.05, v, z0 - 0.03], v3.mul(lean, hb + 0.005)), lean, n, 0.8);
  };
  if (['bench', 'crew', 'rows3'].includes(S.rear) || (S.rear === 'cargo' && (S.doors === 4 || ub - back > 0.9))) {
    const uc = Math.max(back + 0.34, Math.min(ru, E.u - 0.86));
    row(uc, -hw + 0.07, hw - 0.07, {split: 1, heads: 1});
    if (many && uc - back > 1.05) row(uc - 0.84, -hw + 0.12, hw - 0.12, {split: 1, heads: 1, h: 0.42});
    if (S.foldup) for (const s of [-1, 1]) scCushion(M, [back + 0.52, s * (w - 0.09), belt - 0.12], SC_X, SC_Z, [0, -s, 0], 0.6, 0.5, 0.11, {ins: c.ins, side: c.seat, insX: 0.24, bol: 0.01, coarse: 1});
    if (K.cargo && !S.foldup && !many && uc - back > 0.65) M.box(back + 0.08, uc - 0.42, -w + 0.03, w - 0.03, belt - 0.04, belt - 0.02, scM('#1b1b1d', 'leather'), 0.008, {div: [3, 6, 1]});   // the cargo cover
  } else if (S.rear === 'plus2' || S.rear === 'cargo') {
    const uc = Math.max(back + 0.3, E.u - 0.8);
    for (const s of [-1, 1]) row(uc, s < 0 ? -hw + 0.12 : 0.09, s < 0 ? -0.09 : hw - 0.12, {h: Math.min(bh, 0.44)});
    M.box(uc - 0.24, uc + 0.22, -0.075, 0.075, fz, z0 - 0.02, c.trim, 0.03);
  } else if (S.rear === 'jump') for (const s of [-1, 1]) {
    scCushion(M, [(back + ub) / 2 - 0.05, s * (w - 0.12), fz + 0.36], SC_X, [0, 1, 0], SC_Z, Math.max(0.24, ub - back - 0.28), 0.22, 0.07, {ins: c.ins, side: c.seat, insX: 0.1, bol: 0.006, coarse: 1});
    scCushion(M, [(back + ub) / 2 - 0.05, s * (w - 0.03), belt - 0.18], SC_X, SC_Z, [0, -s, 0], Math.max(0.24, ub - back - 0.28), 0.26, 0.05, {ins: c.ins, side: c.seat, insX: 0.1, bol: 0.006, coarse: 1});
  } else if (S.rear === 'side') for (const s of [-1, 1]) {
    scCushion(M, [back + 0.55, s * (w - 0.18), fz + 0.38], SC_X, [0, 1, 0], SC_Z, 0.9, 0.36, 0.1, {ins: c.seat, side: c.seat, insX: 0.4, pleat: 0.09, bol: 0.006, coarse: 1});
    scCushion(M, [back + 0.55, s * (w - 0.04), belt - 0.1], SC_X, SC_Z, [0, -s, 0], 0.9, 0.3, 0.07, {ins: c.seat, side: c.seat, insX: 0.4, pleat: 0.09, bol: 0.006, coarse: 1});
  } else if (S.rear === 'battery') {
    const uc = Math.max(back + 0.36, E.u - 0.84);
    M.box(uc - 0.3, uc + 0.16, -0.46, 0.46, fz, fz + 0.32, scM('#3f4247', 'alu'), 0.02, {div: [2, 3, 2]}); M.box(uc - 0.28, uc + 0.14, -0.44, 0.44, fz + 0.32, fz + 0.345, c.blk2, 0.01);
    for (let k = 0; k < 7; k++) M.box(uc - 0.22, uc + 0.08, -0.36 + k * 0.115, -0.33 + k * 0.115, fz + 0.342, fz + 0.36, c.black, 0.006);
    for (const v of [-0.3, 0.3]) M.tube(crPath([[uc + 0.15, v, fz + 0.2], [uc + 0.24, v, fz + 0.18], [ub - 0.05, v * 0.5, fz + 0.03], [ub + 0.2, v * 0.3, fz + 0.02]], 4), 0.013, scM('#e8761c', 'rubber'));
    M.box(uc + 0.158, uc + 0.163, -0.1, 0.1, fz + 0.16, fz + 0.26, scM('#e8c21c'), 0.001);
  } else if (S.rear === 'shelf' || S.rear === 'none' || S.rear === 'cage') {
    // a two-seater: the carpeted bulkhead behind the seats
    const u = G.open ? null : Math.max(rb + 0.02, E.u - 0.5);
    if (u !== null && u > rb + 0.62) { M.quad([u, -w, fz], [u, w, fz], [u - 0.06, w, belt - 0.03], [u - 0.06, -w, belt - 0.03], S.bare ? c.trim : c.carpet, 8, 5); M.quad([rb, -w, belt - 0.03], [u - 0.06, -w, belt - 0.03], [u - 0.06, w, belt - 0.03], [rb, w, belt - 0.03], S.bare ? c.trim : c.carpet, 6, 8); }
  }
  if (S.partition) {   // the cage behind a police car's front seat
    const u = E.u - 0.46, bar = (a, b) => M.tube([a, b], 0.0045, c.black, {seg: 5, flat: 1});
    for (let k = 0; k <= 16; k++) { const v = -w + 0.05 + k * (2 * w - 0.1) / 16, q = v * (hT / hw); bar([u, v, belt - 0.05], [u, q, top - 0.03]); }
    for (let k = 0; k <= 6; k++) { const z = scLerp(belt - 0.05, top - 0.03, k / 6), q = G.hwAt(z) - 0.06; bar([u, -q, z], [u, q, z]); }
    M.box(u - 0.01, u + 0.01, -w + 0.04, w - 0.04, fz + 0.2, belt - 0.04, c.blk2, 0.006, {div: [1, 6, 4]});
  }
  if (S.extinguisher) { M.tube([[E.u - 0.06, 0.03, fz + 0.12], [E.u + 0.2, 0.03, fz + 0.12]], 0.045, scM('#c4161c', 'paint'), {seg: 16}); M.box(E.u + 0.22, E.u + 0.27, 0.015, 0.045, fz + 0.1, fz + 0.15, c.black, 0.008); for (const u of [E.u, E.u + 0.14]) M.box(u, u + 0.02, -0.02, 0.08, fz + 0.07, fz + 0.085, c.alu, 0.003); }
}
function scCage(M, K) {
  const {G, S, m: c} = K, {ws, belt, top, hw, fz} = G, E = G.eye, r = 0.02, cg = S.cage === true ? scM('#dcdcd8', 'paint') : scM(S.cage, 'plastic'), hu = E.u - 0.42, z1 = top - 0.035, wT = G.hwAt(top) - 0.05, w = hw - 0.07, rf = G.rf, T = (...p) => M.tube(p.length > 2 ? crPath(p, 4) : p, r, cg, {seg: 12});
  T([hu, -w, fz], [hu, -w, belt], [hu, -wT, z1 - 0.06], [hu, -wT + 0.08, z1], [hu, 0, z1], [hu, wT - 0.08, z1], [hu, wT, z1 - 0.06], [hu, w, belt], [hu, w, fz]);
  T([hu, -w, fz + 0.1], [hu, wT, z1 - 0.06]); T([hu, -w, belt - 0.08], [hu, w, belt - 0.08]);
  for (const s of [-1, 1]) {
    T([hu, s * (wT - 0.02), z1 - 0.01], [rf - 0.06, s * (wT - 0.02), z1 - 0.01], [rf + 0.06, s * wT, z1 - 0.05], [ws - 0.3, s * (w + 0.01), belt], [ws - 0.36, s * w, fz + 0.1]);
    T([hu, s * w, fz + 0.15], [ws - 0.36, s * w, belt - 0.1]); T([hu, s * w, belt - 0.08], [ws - 0.36, s * w, fz + 0.18]); T([hu, s * (wT - 0.05), z1 - 0.02], [K.back + 0.3, s * (w - 0.1), fz + 0.25]);
  }
  T([rf - 0.03, -wT, z1 - 0.015], [rf - 0.03, wT, z1 - 0.015]); void S;
}

// ---- Seats: a cushion is a stuffed block, X across, Y along, Z out toward whoever sits on it: an insert between seams, raised
// bolsters, pleats sewn into it
function scCushion(M, ctr, X, Y, Z, W, L, T, o) {
  const xi = o.insX || W / 2 - 0.08, yi = L / 2 - (o.insY || 0.05), xs = [], ys = [-yi - 0.004, -yi, -yi + 0.004, yi - 0.004, yi, yi + 0.004], P = [];
  for (const s of [-1, 1]) xs.push(s * xi, s * (xi - 0.004), s * (xi + 0.004), s * (xi - 0.014), s * (xi + 0.014));
  if (o.pleat) for (let x = 0; x < xi - 0.02; x += o.pleat) for (const q of x ? [-x, x] : [0]) { P.push(q); xs.push(q - 0.007, q, q + 0.007); }
  if (o.split) { P.push(0); xs.push(-0.007, 0, 0.007); }
  const bol = o.bol || 0, HW = W / 2, HL = L / 2, n = o.coarse ? [Math.max(4, Math.round(W / 0.14)), 4, 1] : [10, 8, 2];
  const disp = (x, y) => {
    const ax = Math.abs(x), fy = 1 - scSm(0.72, 1, Math.abs(y) / HL), fx = 1 - scSm(0.9, 1, ax / HW);
    let d = 0.012 * (1 - (x / HW) ** 2) * fy + bol * scSm(xi - 0.03, xi + 0.35 * (HW - xi) + 0.012, ax) * fx * (1 - scSm(0.55, 1, Math.abs(y) / HL));
    if (Math.abs(y) < yi + 0.01) d -= 0.006 * Math.exp(-(((ax - xi) / 0.005) ** 2));
    if (ax < xi + 0.01) { d -= 0.006 * Math.exp(-(((Math.abs(y) - yi) / 0.005) ** 2)); if (Math.abs(y) < yi) for (const q of P) d -= 0.006 * Math.exp(-(((x - q) / 0.0055) ** 2)); }
    return d * fx;
  };
  M.rbox(ctr, X, Y, Z, [HW, HL, T / 2], Math.min(0.05, T * 0.42), o.side, {xs, ys, div: n, disp, post: o.post,
    mat: (a, s, x, y) => a === 2 && s > 0 && Math.abs(x) < xi && Math.abs(y) < yi ? o.ins : a === 2 && s < 0 ? o.backM || null : null});
  if (o.stitch && M.full) for (const s of [-1, 1]) {   // the contrast stitching beside each seam
    const p = []; for (let k = 0; k <= 10; k++) { const y = -yi + 2 * yi * k / 10; let q = [s * (xi + 0.008), y, T / 2 + disp(s * (xi + 0.008), y) + 0.0006]; if (o.post) q = o.post(q); p.push(v3.add(ctr, v3.add(v3.mul(X, q[0]), v3.add(v3.mul(Y, q[1]), v3.mul(Z, q[2]))))); }
    M.tube(p, 0.0012, o.stitch, {seg: 4, flat: 1});
  }
}
function scHeadrest(M, K, p, up, n, k = 1) {
  const {m: c} = K;
  for (const s of [-1, 1]) M.tube([v3.add(p, [0, s * 0.055, 0]), v3.add(v3.add(p, [0, s * 0.055, 0]), v3.mul(up, 0.09))], 0.006, c.post, {seg: 7});
  M.rbox(v3.add(p, v3.mul(up, 0.06 + 0.085 * k)), SC_Y, up, n, [0.13 * k, 0.085 * k, 0.048], 0.035, c.seat, {div: [4, 3, 1], disp: (x, y) => 0.008 * (1 - (x / (0.13 * k)) ** 2) * (1 - (y / (0.085 * k)) ** 2), post: q => [q[0] * (1 - 0.14 * scSm(0, 1, q[1] / (0.085 * k))), q[1], q[2]]});
}
function scSeat(M, K, vc) {
  const {G, S, m: c} = K, E = G.eye, sz = G.sz, fz = G.fz, W = K.sw, cu = E.u + 0.06, sport = S.seat === 'sport', race = S.seat === 'race', out = vc < 0 ? -1 : 1;
  const st = S.stitch ? scM(S.stitch, 'stitch') : null, bol = race ? 0.075 : sport ? 0.045 : S.era >= 3 ? 0.022 : 0.006, pleat = S.pat === 'pleat' ? 0.055 : 0, ins = W / 2 - (race ? 0.09 : sport ? 0.1 : S.era >= 3 ? 0.085 : 0.05);
  const shell = race ? scM('#1a1a1c', 'gloss') : S.era >= 3 ? c.blk2 : c.seatD, Yc = v3.norm([1, 0, 0.12]), Zc = v3.norm([-0.12, 0, 1]);
  // the runners and the frame under it
  if (!race) for (const s of [-1, 1]) M.box(cu - 0.24, cu + 0.24, vc + s * W * 0.32 - 0.014, vc + s * W * 0.32 + 0.014, fz, fz + 0.03, c.blk2, 0.004, {ghost: 1});
  M.box(cu - 0.2, cu + 0.19, vc - W / 2 + 0.04, vc + W / 2 - 0.04, fz + 0.03, sz - 0.12, race ? shell : c.blk2, 0.02);
  scCushion(M, [cu + 0.02, vc, sz - 0.065], SC_Y, Yc, Zc, W, 0.5, 0.15, {ins: c.ins, side: race ? c.seat : c.seat, insX: ins, insY: 0.045, bol, pleat, stitch: st, post: p => [p[0], p[1], p[2] - 0.03 * scSm(0.6, 1, p[1] / 0.25)]});
  // the back, leaning; wider at the shoulders of a sports seat, narrower at the top of a plain one; a race seat is one tall shell
  const bh = race ? 0.84 : sport ? 0.66 : S.era <= 1 ? 0.5 : 0.61, lean = v3.norm([-0.27, 0, 1]), n = [lean[2], 0, -lean[0]], foot = [cu - 0.2, vc, sz - 0.04];
  const post = race ? p => { const y = p[1] / (bh / 2); return [p[0] * (1 - 0.34 * scSm(0.25, 0.7, y)), p[1], p[2]]; } : p => { const y = p[1] / (bh / 2); return [p[0] * (1 - (sport ? 0.16 : 0.1) * scSm(0.2, 1, y)), p[1], p[2]]; };
  scCushion(M, v3.add(foot, v3.mul(lean, bh / 2)), SC_Y, lean, n, W, bh, race ? 0.13 : 0.125, {ins: c.ins, side: c.seat, insX: ins, insY: race ? 0.22 : 0.07, bol: bol * 1.15, pleat, stitch: st, post, backM: race ? shell : S.era >= 3 ? c.trim : c.seatD});
  const topP = v3.add(foot, v3.mul(lean, bh - 0.01));
  if (race) {
    for (const s of [-1, 1]) {   // the harness, through its slots and down to the buckle, in the team's color
      const a = v3.add(v3.add(foot, v3.mul(lean, bh * 0.72)), v3.mul(n, 0.066)), b = v3.add(v3.add(foot, v3.mul(lean, bh * 0.3)), v3.mul(n, 0.075)), e = [cu - 0.02, vc, sz + 0.035];
      M.tube(crPath([[a[0], vc + s * 0.08, a[2]], [b[0], vc + s * 0.07, b[2]], [e[0], vc + s * 0.02, e[2]]], 5), 0.024, c.web, {ry: 0.1, w: n, seg: 8});
      M.tube(crPath([[cu - 0.1, vc + s * W * 0.5, sz - 0.02], [cu - 0.04, vc + s * W * 0.3, sz + 0.03], e], 4), 0.022, c.web, {ry: 0.1, w: SC_Z, seg: 8});
      M.rbox([a[0] + 0.002, vc + s * 0.08, a[2] + 0.02], SC_Y, lean, n, [0.034, 0.014, 0.004], 0.004, c.dark, {ghost: 1});
    }
    M.lathe([cu - 0.02, vc, sz + 0.036], v3.norm([0.2, 0, 1]), [[0, 0.03], [0.012, 0.028], [0.016, 0.02], [0.017, 0]], c.alu);
  } else {
    if (S.headrest) { if (S.era >= 6 && sport) M.rbox(v3.add(topP, v3.mul(lean, 0.085)), SC_Y, lean, n, [0.12, 0.11, 0.05], 0.04, c.seat, {div: [3, 3, 1]}); else scHeadrest(M, K, topP, lean, n); }
    // the recliner's lever, the buckle on its stalk, the belt across the empty seat
    M.rbox([cu - 0.14, vc + out * (W / 2 + 0.012), sz - 0.1], SC_X, SC_Z, [0, out, 0], [0.09, 0.03, 0.012], 0.012, c.blk2, {ghost: 1}); M.tube([[cu - 0.12, vc + out * (W / 2 + 0.03), sz - 0.085], [cu + 0.01, vc + out * (W / 2 + 0.032), sz - 0.07]], 0.008, c.black, {seg: 7});
    if (S.era >= 1) { const b = [cu - 0.15, vc - out * (W / 2 - 0.01), sz + 0.03]; M.tube([[b[0] - 0.02, b[1] - out * 0.005, sz - 0.12], b], 0.009, c.blk2, {seg: 6}); M.rbox(b, SC_Y, v3.norm([-0.1, 0, 1]), v3.norm([1, 0, 0.1]), [0.02, 0.032, 0.01], 0.007, S.era <= 1 ? c.chrome : c.blk2, {ghost: 1}); M.rbox(v3.add(b, [0.002, 0, 0.026]), SC_Y, SC_X, SC_Z, [0.012, 0.005, 0.008], 0.003, c.red, {ghost: 1}); }
    // a map pocket on its back
    if (S.era >= 3 && M.full) { const q = v3.add(v3.add(foot, v3.mul(lean, bh * 0.36)), v3.mul(n, -0.068)); M.rbox(q, SC_Y, lean, v3.mul(n, -1), [W * 0.34, bh * 0.2, 0.008], 0.007, c.seat, {ghost: 1}); }
  }
}
function scBench(M, K) {
  const {G, S, m: c} = K, E = G.eye, sz = G.sz, fz = G.fz, cu = E.u + 0.06, W = 2 * (G.hw - 0.08), lean = v3.norm([-0.25, 0, 1]), n = [lean[2], 0, -lean[0]], bh = S.era <= 1 ? 0.5 : 0.56;
  M.box(cu - 0.2, cu + 0.2, -W / 2 + 0.03, W / 2 - 0.03, fz, sz - 0.12, c.seatD, 0.02);
  const o = {ins: c.ins, side: c.seat, insX: W / 2 - 0.05, insY: 0.05, bol: 0.006, pleat: S.pat === 'pleat' ? 0.065 : 0, split: 1};
  scCushion(M, [cu + 0.02, 0, sz - 0.065], SC_Y, v3.norm([1, 0, 0.1]), v3.norm([-0.1, 0, 1]), W, 0.5, 0.15, o);
  scCushion(M, v3.add([cu - 0.2, 0, sz - 0.04], v3.mul(lean, bh / 2)), SC_Y, lean, n, W, bh, 0.13, Object.assign({backM: c.seatD}, o));
  if (S.headrest) for (const v of [K.pv, K.dv]) scHeadrest(M, K, v3.add([cu - 0.2, v, sz - 0.04], v3.mul(lean, bh - 0.01)), lean, n, 0.9);
  if (S.era >= 1) for (const v of [-0.07, 0.07]) { const b = [cu - 0.12, v, sz + 0.035]; M.rbox(b, SC_Y, SC_X, SC_Z, [0.02, 0.032, 0.009], 0.006, S.era <= 1 ? c.chrome : c.blk2, {ghost: 1}); M.rbox(v3.add(b, [0.02, 0, 0.007]), SC_Y, SC_X, SC_Z, [0.011, 0.006, 0.005], 0.003, c.red, {ghost: 1}); }
}
