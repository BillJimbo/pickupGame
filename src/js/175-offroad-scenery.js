/* ---------- What stands on the off-road trails ---------- */
// The ground is 046's; this is everything on it: the colors, the woods, the obstacles in the road, the water, the
// landmarks, what the surface does to the car, and the racers finding their way through. Whatever stands still is kept as
// polygons in an object ({x, y, reach, R, polys}), so the graphics chip bakes it once (glsOff) and Classic paints the
// same faces far to near (addOffItems). Solid things go in the same 16 m grid as Boulder Canyon's rocks (trailRocks).

/* Shapes, each adding faces to a list: {pts, col, nx, ny (the way it faces, if it is upright), a (see-through)} */
const offLit = (nx, ny) => 0.62 + 0.4 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1]);
const offCol = (c, l) => rgbS(Math.min(255, c[0] * l), Math.min(255, c[1] * l), Math.min(255, c[2] * l));
// A tapered trunk or cone from (x, y, z0) to (x1, y1, z1)
function offCone(out, x, y, z0, z1, r0, r1, n, rot, rgb, lift = 1, x1 = x, y1 = y, cap = false) {
  const P = [], T = [];
  for (let i = 0; i < n; i++) { const a = rot + i / n * 6.2832, c = Math.cos(a), s = Math.sin(a); P.push([x + c * r0, y + s * r0, z0]); T.push([x1 + c * r1, y1 + s * r1, z1]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = rot + (i + 0.5) / n * 6.2832, nx = Math.cos(a), ny = Math.sin(a); out.push({pts: r1 > 0.01 ? [P[i], P[j], T[j], T[i]] : [P[i], P[j], T[i]], col: offCol(rgb, offLit(nx, ny) * lift), nx, ny}); }
  if (cap) out.push({pts: T, col: offCol(rgb, 1.12 * lift)});
}
// A log lying on its side: its middle at (x, y, z), pointing along (ax, ay), with pale cut ends
function offLog(out, x, y, z, ax, ay, len, r, rgb, end = [176, 142, 98], n = 8) {
  const sx = -ay, sy = ax, h = len / 2, ring = e => Array.from({length: n}, (_, i) => { const a = (i + 0.5) / n * 6.2832; return [x + ax * e + sx * Math.cos(a) * r, y + ay * e + sy * Math.cos(a) * r, z + Math.sin(a) * r]; }), A = ring(-h), B = ring(h);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = (i + 1) / n * 6.2832, c = Math.cos(a), up = Math.sin(a), l = up > 0.3 ? 0.8 + 0.3 * up : offLit(sx * c, sy * c) * 0.9;
    out.push(Math.abs(c) > 0.5 && up < 0.5 ? {pts: [A[i], B[i], B[j], A[j]], col: offCol(rgb, l), nx: sx * Math.sign(c), ny: sy * Math.sign(c)} : {pts: [A[i], B[i], B[j], A[j]], col: offCol(rgb, l)});
  }
  out.push({pts: A, col: offCol(end, offLit(-ax, -ay)), nx: -ax, ny: -ay}, {pts: B, col: offCol(end, offLit(ax, ay)), nx: ax, ny: ay});
}
// A box in a frame {x, y, hx, hy}, between absolute heights
function offBox(out, cp, u0, u1, v0, v1, z0, z1, rgb, top = rgb) {
  const P = (u, v, z) => [cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v, z];
  const side = (a, b, nu, nv) => { const nx = cp.hx * nu - cp.hy * nv, ny = cp.hy * nu + cp.hx * nv; out.push({pts: [P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)], col: offCol(rgb, offLit(nx, ny)), nx, ny}); };
  side([u0, v0], [u0, v1], -1, 0); side([u1, v0], [u1, v1], 1, 0); side([u0, v0], [u1, v0], 0, -1); side([u0, v1], [u1, v1], 0, 1);
  out.push({pts: [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], col: offCol(top, 1.05)});
}
// A pitched roof over a frame, its ridge along u
function offRoof(out, cp, u0, u1, v, z0, z1, rgb, wall) {
  const P = (u, w, z) => [cp.x + cp.hx * u - cp.hy * w, cp.y + cp.hy * u + cp.hx * w, z];
  for (const e of [u0, u1]) { const s = e === u0 ? -1 : 1, i = e - s * 0.5; out.push({pts: [P(i, -v + 0.4, z0), P(i, v - 0.4, z0), P(i, 0, z1 - 0.15)], col: offCol(wall, offLit(cp.hx * s, cp.hy * s)), nx: cp.hx * s, ny: cp.hy * s}); }
  for (const s of [-1, 1]) out.push({pts: [P(u0, s * v, z0 - 0.15), P(u1, s * v, z0 - 0.15), P(u1, 0, z1), P(u0, 0, z1)], col: offCol(rgb, 0.3 + 0.75 * offLit(-cp.hy * s, cp.hx * s))});
}
// Blades from one spot: ferns, reeds, grass, palm leaves (out: how far they reach, up: how high they start, droop: how far the tips fall)
function offTuft(out, x, y, z, n, reach, h, w, droop, rgb, rnd) {
  const r0 = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = r0 + i / n * 6.2832 + rnd() * 0.5, c = Math.cos(a), s = Math.sin(a), k = 0.75 + rnd() * 0.5, m = reach * 0.55 * k, e = reach * k, col = offCol(rgb, 0.78 + rnd() * 0.4);
    const mid = [x + c * m, y + s * m, z + h * k], tip = [x + c * e, y + s * e, z + (h - droop) * k];
    out.push({pts: [[x, y, z], [mid[0] - s * w, mid[1] + c * w, mid[2]], tip, [mid[0] + s * w, mid[1] - c * w, mid[2]]], col});
  }
}

/* The colors. sf (the road raster's code) is not needed: offLook says where on the trail a point is, to the centimeter */
const offNoise = (x, y) => Math.sin(x / 7.3 + 1.7 * Math.sin(y / 11.1)) * Math.sin(y / 6.1 + 1.3 * Math.sin(x / 13.7));
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function offGround(x, y) {
  const K = MAP_KIND, Q = OFFROAD[K], h = offElev(x, y), L = offLook(x, y), a = Math.abs(L.o), u = L.u, kd = OFF_KINDS[L.k], n1 = offNoise(x, y), n2 = offNoise(y * 3.1 + 40, x * 2.7);
  const edge = Q.rw + 0.25 * Math.sin(u / 3.1) + 0.2 * Math.sin(u / 1.27 + L.o), onT = smooth01(edge + 0.7, edge - 0.5, a);   // the track, with a ragged edge
  const rut = a < 2 ? Math.max(0, 1 - Math.abs(a - 0.85) / 0.4) : 0;   // the two wheel tracks worn into it
  const slope = K === 'frost' || K === 'cedar' ? Math.hypot(offElev(x + 1, y) - h, offElev(x, y + 1) - h) : 0;
  let c;
  if (K === 'frost') {
    c = mix3([234, 240, 248], [214, 225, 240], 0.5 + 0.5 * n1);
    const rock = smooth01(0.62, 0.95, slope + 0.1 * n2); if (rock) c = mix3(c, [104 + 14 * n2, 106 + 14 * n2, 114 + 14 * n2], rock * 0.9);
    c = mix3(c, mix3(mix3([184, 196, 214], [204, 213, 226], smooth01(0.5, 0.1, a)), [146, 160, 184], rut), onT * 0.92);   // packed gray-blue by the wheels
    if (a > edge - 0.2 && a < edge + 1.5) c = mix3(c, [250, 252, 255], 0.75 * (1 - Math.abs(a - edge - 0.65) / 0.85));
    if (kd === 'ice') { const crack = Math.abs(Math.sin(x / 5.1 + 2.3 * Math.sin(y / 7.7)) * Math.cos(y / 4.3 - 1.9 * Math.sin(x / 9.1))) < 0.035; c = mix3(c, crack ? [228, 240, 248] : [138 + 12 * n1, 184 + 10 * n1, 212], a < 90 && a > Q.rw && Math.hypot((x - Q.pool[0]) / Q.pool[2], (y - Q.pool[1]) / Q.pool[3]) >= 1 ? onT : 0.92); }
    if (kd === 'drift') c = mix3(c, [250, 252, 255], 0.9);
    if (kd === 'rock') c = mix3([112, 114, 122], [206, 214, 226], 0.35 + 0.3 * n2);
    return c;
  }
  if (K === 'dunes') {
    const lee = offElev(x + 1, y) - h, rip = Math.sin((x + 1.4 * Math.sin(y / 5)) * 2.3) * 4;   // (ripples across the wind; the steep side in its own shade)
    c = [224 + rip + 5 * n1, 186 + rip + 5 * n1, 128 + rip + 4 * n1];
    c = mix3(c, [186, 140, 86], smooth01(0.06, 0.32, -lee));
    c = mix3(c, mix3([190, 146, 94], [160, 118, 74], rut), onT * 0.85);
    if (kd === 'soft') c = mix3(c, [240, 210, 158], onT * (0.75 + 0.2 * n2));
    if (kd === 'rock') c = [170, 126, 88];
    const q = Math.hypot((x - Q.pool[0]) / (Q.pool[2] + 9), (y - Q.pool[1]) / (Q.pool[3] + 9));
    if (h < Q.zw - 0.02) return mix3([168, 150, 104], [40, 92, 92], clamp((Q.zw - h) / 1.2, 0, 1));
    if (q < 1.25) c = mix3(c, [104 + 14 * n2, 126 + 14 * n2, 60], smooth01(1.25, 0.95, q + 0.12 * n1) * (1 - onT));
    return c;
  }
  if (h < Q.zw - 0.03 && kd !== 'planks') { const k = clamp((Q.zw - h) / 1.3, 0, 1); return K === 'bayou' ? mix3([70, 64, 42], [30, 34, 24], k) : mix3([118, 112, 92], [46, 58, 50], k); }
  if (K === 'cedar') {
    c = mix3([78, 94, 48], [90, 80, 54], smooth01(-0.2, 0.9, n1 + 0.4 * n2));   // moss, and brown needles
    c = mix3(c, [58, 82, 40], smooth01(0.35, 0.8, offNoise(x * 0.4 + 9, y * 0.4)) * 0.6);
    c = mix3(c, [96, 78, 60], smooth01(0.55, 0.95, slope));
    if (h < Q.zw + 0.7) c = mix3(c, [128, 122, 104], 0.75);   // the creek's gravel
    c = mix3(c, mix3(mix3([132, 100, 68], [100, 92, 54], smooth01(0.45, 0.1, a) * 0.6), [88, 64, 44], rut), onT);
    if (kd === 'rock') c = mix3([124, 122, 114], [92, 104, 74], 0.3 + 0.3 * n2);
  } else {   // the swamp
    c = mix3([92, 104, 52], [70, 78, 44], 0.5 + 0.5 * n1);
    c = mix3([62, 54, 38], c, smooth01(Q.zw + 0.05, Q.zw + 0.5, h));   // black mud along the water
    c = mix3(c, mix3([116, 98, 70], [86, 70, 48], rut), onT);
    if (kd === 'corduroy') c = mix3(c, [82, 64, 44], onT);
    if (kd === 'planks') c = a < 2.7 ? [112, 92, 66] : [40, 40, 28];
  }
  if (kd === 'mud') c = mix3(c, n2 > 0.35 ? [96, 94, 86] : mix3([70, 52, 36], [50, 38, 28], rut), onT);   // puddles standing in the ruts
  return c;
}
const offDetail = () => { const k = OFF_KINDS[OL.k]; return MAP_KIND === 'frost' ? (k === 'ice' ? 0.12 : 0.2) : k === 'mud' ? 0.35 : MAP_KIND === 'dunes' ? 0.22 : 0.95; };   // (how much grain the ground's shader adds, right after offGround)

/* The woods: ordinary trees (140's makeTree), planted once per trail from a fixed seed, thickest along the road */
function offWoods() {
  const K = MAP_KIND, Q = OFFROAD[K];
  if (Q.woods) return Q.woods;
  const H = Q.H || offHeights(K), rnd = seeded(7001 + K.length * 31 + K.charCodeAt(0)), out = [], cells = new Map();
  const want = {cedar: [2300, 1500], frost: [900, 1500], dunes: [0, 0], bayou: [900, 700]}[K];   // [along the road, anywhere]
  const clear = (x, y, r) => { const i = Math.floor(x / 6), j = Math.floor(y / 6); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of cells.get((i + a) * 100003 + j + b) || []) if (Math.hypot(t.cx - x, t.cy - y) < r) return false; return true; };
  const plant = (x, y, small) => {
    const h = offElev(x, y), a = Math.abs(offLook(x, y).o);
    if (a < Q.rw + (small ? 1.6 : 2.4) || OL.k === 2) return;
    if (K === 'frost' && (h > 62 + rnd() * 10 || Math.hypot((x - Q.pool[0]) / (Q.pool[2] + 4), (y - Q.pool[1]) / (Q.pool[3] + 4)) < 1)) return;   // the treeline, and the lake
    if (h < Q.zw + (K === 'bayou' ? 0.15 : 0.5) || !clear(x, y, small ? 1.3 : 2.6)) return;
    const pine = K === 'frost' || (K === 'cedar' && rnd() < 0.55), t = makeTree(x, y, pine, rnd, {h: small ? 2 + rnd() * 2.4 : K === 'cedar' ? 15 + rnd() * 11 : K === 'frost' ? 7 + rnd() * 8 : 7 + rnd() * 6});
    if (K === 'frost') { const g = 0.8 + rnd() * 0.4, k = 0.22 + rnd() * 0.3; t.rgb = [44 * g, 82 * g, 66 * g].map(v => v + (238 - v) * k); }   // dusted with snow for good
    if (K === 'cedar') { t.rgb = t.rgb.map((v, i) => v * [0.98, 1.02, 0.85][i]); if (!small) t.trunk = Math.max(t.trunk, 2.6); }
    if (K === 'bayou') t.rgb = mix3(t.rgb, [92, 104, 62], 0.55);
    if (small) t.lump = null;
    t.small = small; out.push(t);
    const k = Math.floor(x / 6) * 100003 + Math.floor(y / 6); (cells.get(k) || cells.set(k, []).get(k)).push(t);
  };
  for (let k = 0; k < want[0]; k++) { const i = Math.floor(rnd() * H.pts.length), p = H.pts[i], q = H.pts[(i + 1) % H.pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, o = (rnd() < 0.5 ? -1 : 1) * (Q.rw + 1.7 + Math.pow(rnd(), 1.6) * 34); plant(p[0] - (q[1] - p[1]) / l * o, p[1] + (q[0] - p[0]) / l * o, k % 3 === 0 && K !== 'frost'); }
  for (let k = 0; k < want[1]; k++) plant(H.x0 - 60 + rnd() * (H.w + 120), H.y0 - 60 + rnd() * (H.h + 120), false);
  return (Q.woods = out);
}

/* What stands on the trail: made on first use, after each setMap */
const OFF_BARK = [104, 72, 54];
function offData() {
  if (LOC && LOC.offD) return LOC.offD;   // (in the open world each trail keeps its own)
  if (OFF_D && !LOC) return OFF_D;
  const K = MAP_KIND, Q = OFFROAD[K], H = Q.H || offHeights(K), L = ROUTE_LEN, W = Q.rw, rnd = seeded(9100 + K.charCodeAt(0) * 7), low = LOWG();
  const objs = [], stakes = [], water = [], grid = new Map(), road = [];
  const obj = (x, y, reach, R = 4) => { const o = {x, y, reach, R, polys: []}; objs.push(o); return o.polys; };
  // (a solid spot belongs to the object just made, o: the open world leaves some out near its county roads, and both go together)
  const solid = (x, y, r, h, msg = '', o = objs[objs.length - 1]) => { if (o && o.x === x && o.y === y) o.r = r; const R = {x, y, r, h, msg, o}, c = Math.ceil((r + 2) / 16); for (let a = -c; a <= c; a++) for (let b = -c; b <= c; b++) { const k = (Math.floor(x / 16) + a) + ',' + (Math.floor(y / 16) + b); (grid.get(k) || grid.set(k, []).get(k)).push(R); } return R; };
  const side = (u, o) => roadside(((u % L) + L) % L, o);
  const kindAt = u => H.kind[Math.min(H.kind.length - 1, Math.floor((((u % L) + L) % L) / L * H.kind.length))], wetAt = u => H.wet[Math.min(H.wet.length - 1, Math.floor((((u % L) + L) % L) / L * H.wet.length))];
  const freeAt = (u, m) => { for (let s = -m; s <= m; s += 2) if (kindAt(u + s) || wetAt(u + s) || H.logs.some(F => Math.abs(F.u - u - s) < 3)) return false; return true; };

  /* The things that can stand in the way, each about r across at the ground */
  const boulder = (x, y, r, h, rgb) => {
    const R = {x, y, r, h, rot: rnd() * 6.28, rgb: rgb || {cedar: [98, 104, 84], frost: [112, 114, 122], dunes: [178, 132, 92], bayou: [96, 94, 80]}[K]}, o = {x, y, reach: r > 8 ? 700 : 399, R: r + 2, polys: trailRockPolys(R, rnd, low)};
    if (K === 'frost' || K === 'cedar') for (const [i, q] of o.polys.entries()) if (q.nx === undefined || i >= o.polys.length - 1 - (low ? 5 : 7) * (K === 'frost' ? 2 : 1)) q.col = offCol(K === 'frost' ? [236, 242, 250] : [86, 104, 58], q.nx === undefined ? 1 : offLit(q.nx, q.ny));   // capped with snow, or moss
    objs.push(o); return solid(x, y, r, h);
  };
  const cedarTree = (x, y, r) => {   // an old giant: flared roots, a bare trunk, drooping tiers of green far overhead
    const z = offElev(x, y) - 0.5, h = 26 + rnd() * 12, rot = rnd() * 6, P = obj(x, y, 330, 7), bark = [OFF_BARK[0] + rnd() * 16, OFF_BARK[1] + rnd() * 10, OFF_BARK[2] + rnd() * 6], n = low ? 5 : 8;
    offCone(P, x, y, z, z + 1.7, r * 1.45, r * 1.02, n, rot, bark, 0.9);
    offCone(P, x, y, z + 1.7, z + h * 0.8, r * 1.02, r * 0.3, n, rot, bark);
    const g = [[62, 98, 52], [70, 106, 54], [54, 90, 54]][Math.floor(rnd() * 3)], T = low ? 3 : 5, z0 = z + h * 0.34;
    for (let k = 0; k < T; k++) { const zk = z0 + (h * 0.66) * k / T, w = (r * 2.4 + 2.2) * (1 - k / T * 0.72); offCone(P, x, y, zk, zk + h * 0.66 / T * 1.55, w, k === T - 1 ? 0.01 : w * 0.24, low ? 5 : 8, rot + k * 0.5, g, 0.84 + k * 0.08); }
    return solid(x, y, r * 1.15, 30, 'Into a tree!');
  };
  const cypress = (x, y, r) => {   // a swamp cypress: a fluted, swollen foot, a gray trunk, a flat crown hung with moss, knees round it
    const z = offElev(x, y) - 0.6, h = 13 + rnd() * 7, rot = rnd() * 6, P = obj(x, y, 300, 6), n = low ? 5 : 8, bark = [118 + rnd() * 14, 106 + rnd() * 12, 88 + rnd() * 10], top = z + h;
    offCone(P, x, y, z, z + 2.6, r * 1.5, r * 0.62, n, rot, bark, 0.86); offCone(P, x, y, z + 2.6, top, r * 0.62, r * 0.25, n, rot, bark);
    for (let k = 0; k < 3; k++) { const a = rot + k * 2.1, d = k ? 1.9 : 0, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d, w = 3.4 - k * 0.6, zk = top - 1.6 + (k ? -1.6 * k + 0.6 : 0.7), g = [[84, 100, 54], [74, 92, 50], [96, 106, 60]][k];
      offCone(P, cx, cy, zk - 0.7, zk + 0.4, w * 0.5, w, low ? 5 : 8, rot, g, 0.8); offCone(P, cx, cy, zk + 0.4, zk + 1.5, w, w * 0.45, low ? 5 : 8, rot, g, 1, cx, cy, true);
      if (!low) for (let m = 0; m < 4; m++) { const b = rnd() * 6.28, mx = cx + Math.cos(b) * w * 0.8, my = cy + Math.sin(b) * w * 0.8, l = 1.4 + rnd() * 2, e = 0.16 + rnd() * 0.12; P.push({pts: [[mx - Math.sin(b) * e, my + Math.cos(b) * e, zk], [mx + Math.sin(b) * e, my - Math.cos(b) * e, zk], [mx, my, zk - l]], col: 'rgb(146,152,122)'}); } }
    if (!low) for (let k = 0; k < 4; k++) { const a = rnd() * 6.28, d = r * 1.7 + rnd() * 1.1, kx = x + Math.cos(a) * d, ky = y + Math.sin(a) * d; if (Math.abs(offLook(kx, ky).o) > W) offCone(P, kx, ky, offElev(kx, ky) - 0.2, offElev(kx, ky) + 0.3 + rnd() * 0.5, 0.14, 0.03, 5, a, bark, 0.9); }
    return solid(x, y, r * 1.2, 20, 'Into a cypress!');
  };
  const stump = (x, y, r) => { const z = offElev(x, y) - 0.4, P = obj(x, y, 200, 2), h = 0.7 + rnd() * 0.5; offCone(P, x, y, z, z + 0.75, r * 1.4, r, 8, rnd() * 6, OFF_BARK, 0.85); offCone(P, x, y, z + 0.75, z + 0.4 + h, r, r * 0.95, 8, rnd() * 6, OFF_BARK, 1, x, y, false); P.push({pts: Array.from({length: 8}, (_, i) => [x + Math.cos(i * 0.785) * r * 0.95, y + Math.sin(i * 0.785) * r * 0.95, z + 0.4 + h]), col: 'rgb(172,140,98)'}); return solid(x, y, r, h, 'Into a stump!'); };
  const palm = (x, y) => { const z = offElev(x, y) - 0.2, h = 6 + rnd() * 4, a = rnd() * 6.28, P = obj(x, y, 330, 5); let px = x, py = y, pz = z; for (let k = 1; k <= 4; k++) { const b = 0.45 * k * k / 6, nx = x + Math.cos(a) * b * 1.6, ny = y + Math.sin(a) * b * 1.6, nz = z + h * k / 4; offCone(P, px, py, pz, nz, 0.26 - k * 0.025, 0.24 - k * 0.025, 6, a, [140, 112, 80], 0.92 + (k & 1) * 0.08, nx, ny); px = nx; py = ny; pz = nz; } offTuft(P, px, py, pz - 0.1, 9, 3.4, 0.9, 0.34, 2.2, [84, 118, 52], rnd); solid(x, y, 0.35, 10, 'Into a palm!'); };

  /* In the road: one from a side leaving a gap, a slalom of two, or a gate of two. The gap is never under 3.2 m */
  const block = (u, inner, sd) => {   // something whose near side stands `inner` from the middle of the road, on side sd
    let r, R, o;
    if (K === 'cedar' && rnd() < 0.62) { r = 0.7 + rnd() * 0.55; o = sd * (inner + r * 1.15); const p = side(u, o); R = cedarTree(p.x, p.y, r); }
    else if (K === 'bayou') { r = 0.65 + rnd() * 0.5; o = sd * (inner + r * 1.2); const p = side(u, o); R = rnd() < 0.75 ? cypress(p.x, p.y, r) : stump(p.x, p.y, r * 1.15); }
    else { r = K === 'cedar' ? 1.1 + rnd() * 0.9 : 1.5 + rnd() * 1.6; o = sd * (inner + r); const p = side(u, o); R = boulder(p.x, p.y, r, r * (1 + rnd() * 0.6)); }
    road.push({u: ((u % L) + L) % L, lat: o, w: R.r, L: R.r * 2});
  };
  let sd = 1, n = 0;
  const [gap0, gapR] = {cedar: [46, 44], frost: [80, 80], dunes: [110, 130], bayou: [52, 50]}[K], tight = K === 'dunes' ? 1.2 : 0.35;
  for (let u = 90; u < L - 70;) {
    if (!freeAt(u, 12)) { u += 6; continue; }
    const k = n++ % 4;
    if (k === 1 && freeAt(u + 22, 8)) { block(u, -tight, sd); block(u + 21 + rnd() * 5, -tight, -sd); u += 26; }
    else if (k === 3 && K !== 'dunes') { const o = (rnd() - 0.5) * 1.2; block(u, 1.75 + o, 1); block(u + 1, 1.75 - o, -1); }
    else block(u, -tight - rnd() * 0.4, sd);
    sd = rnd() < 0.7 ? -sd : sd; u += gap0 + rnd() * gapR;
  }

  /* Along the edges, so there is no wandering off it (the dunes are open) */
  for (const s of [-1, 1]) for (let u = 30; u < L - 16; u += {cedar: 9, frost: 13, dunes: 70, bayou: 13}[K] * (0.7 + rnd())) {
    if (wetAt(u) || OFF_KINDS[kindAt(u)] === 'planks') continue;
    const o = s * (W + 2 + rnd() * 4.5), p = side(u, o); if (Math.abs(offLook(p.x, p.y).o) < W + 1.6) continue;
    if (K === 'cedar') { if (rnd() < 0.4) cedarTree(p.x, p.y, 0.6 + rnd() * 0.7); else if (rnd() < 0.6) boulder(p.x, p.y, 0.7 + rnd(), 0.8 + rnd()); else stump(p.x, p.y, 0.5 + rnd() * 0.4); }
    else if (K === 'bayou') { if (rnd() < 0.8) cypress(p.x, p.y, 0.5 + rnd() * 0.6); else stump(p.x, p.y, 0.5 + rnd() * 0.3); }
    else { const r = 0.7 + rnd() * rnd() * 2.4; boulder(p.x, p.y, r, r * (0.9 + rnd() * 0.7)); }
  }
  // and further off: more giants in the forest, cypresses standing in the water, outcrops on the mountain and in the sand
  for (let k = 0; k < {cedar: 260, frost: 90, dunes: 34, bayou: 420}[K]; k++) {
    const x = H.x0 + rnd() * H.w, y = H.y0 + rnd() * H.h; if (Math.abs(offLook(x, y).o) < W + 5 || OL.k === 2) continue;
    if (K === 'cedar') { if (offElev(x, y) > Q.zw + 1) cedarTree(x, y, 0.7 + rnd() * 0.9); }
    else if (K === 'bayou') cypress(x, y, 0.5 + rnd() * 0.7);
    else if (Math.abs(OL.o) > 24) { const r = K === 'dunes' ? 3 + rnd() * rnd() * 13 : 2 + rnd() * rnd() * 11; if (Math.hypot(x - Q.pool[0], y - Q.pool[1]) > Q.pool[3] + r + 14) boulder(x, y, r, r * (0.8 + rnd() * 0.9)); }
  }
  if (K === 'frost') for (let k = 0, m = 0; k < 400 && m < 13; k++) {   // bare summits standing round the outside
    const a = rnd() * 6.28, d = 400 + rnd() * 170, x = 350 + Math.cos(a) * d, y = 350 + Math.sin(a) * d, r = 34 + rnd() * 40;
    let near = 1e9; for (let i = 0; i < H.pts.length; i += 4) near = Math.min(near, Math.hypot(H.pts[i][0] - x, H.pts[i][1] - y));
    if (near < r + 34) continue;
    m++; const P = obj(x, y, 700, r), z = offElev(x, y) - 14, h = r * (1.3 + rnd() * 0.8), n = low ? 5 : 8, rot = rnd() * 6, sx = x + (rnd() - 0.5) * r * 0.5, sy = y + (rnd() - 0.5) * r * 0.5, rgb = [118, 124, 138];
    offCone(P, x, y, z, z + h * 0.42, r * 1.35, r * 0.72, n, rot, rgb); offCone(P, x, y, z + h * 0.42, z + h * 0.62, r * 0.72, r * 0.44, n, rot, rgb, 1.08, (x + sx) / 2, (y + sy) / 2);
    offCone(P, (x + sx) / 2, (y + sy) / 2, z + h * 0.62, z + h, r * 0.45, 0.01, n, rot, [236, 242, 250], 1, sx, sy); solid(x, y, r, h);
  }
  // The trees near the road are solid too
  if (K !== 'dunes') for (const t of offWoods()) if (!t.small && Math.abs(offLook(t.cx, t.cy).o) < 22) solid(t.cx, t.cy, t.tr + 0.12, 8, 'Into a tree!', null).tree = true;   // (solid while it is drawn: treeDrawn, 330)

  /* Fallen logs: across the road (046 raises the ground over them), and lying about in the woods */
  for (const F of H.logs) { const z = H.prof[F.i0 + 1], len = 2 * W + 3 + rnd() * 3, o = (rnd() - 0.5) * 2, r = F.up * 1.15; offLog(obj(F.x, F.y, 260, 8), F.x - F.dy * o, F.y + F.dx * o, z + F.up - r + 0.04, -F.dy, F.dx, len, r, K === 'cedar' ? [106, 80, 58] : [100, 88, 70]); }
  if (K === 'cedar' || K === 'bayou') for (let k = 0; k < (K === 'cedar' ? 110 : 50); k++) {
    const u = rnd() * L, p = side(u, (rnd() < 0.5 ? -1 : 1) * (W + 5 + rnd() * 12)), a = rnd() * 6.28, l = 3 + rnd() * 7, r = 0.22 + rnd() * 0.4, c = Math.cos(a), s = Math.sin(a);
    if ([-l / 2, 0, l / 2].some(e => Math.abs(offLook(p.x + c * e, p.y + s * e).o) < W + 1.5)) continue;
    offLog(obj(p.x, p.y, 200, l), p.x, p.y, offElev(p.x, p.y) + r * 0.6, c, s, l, r, K === 'cedar' ? (rnd() < 0.5 ? [92, 96, 58] : [100, 74, 54]) : [104, 94, 76]);
    for (let e = -l / 2 + r; e <= l / 2 - r; e += 1.6) solid(p.x + c * e, p.y + s * e, r, r * 1.5, 'Into a log!');
  }
  /* Log roads and plank bridges */
  for (const F of H.feats) {
    if (F.kind === 'corduroy' || F.kind === 'planks') {
      const deck = F.kind === 'planks', w = deck ? 2.45 : W, st = deck ? 0.42 : 0.5;
      for (let u = F.a + (deck ? 0 : 3); u < F.b - (deck ? 0 : 3); u += 6) {   // (in 6 m pieces)
        const m = side(u + 3, 0), P = obj(m.x, m.y, 220, 6);
        for (let v = u; v < Math.min(u + 6, F.b); v += st) {
          const p = side(v, 0), z = offElev(p.x, p.y) + 0.035, l = 0.86 + rnd() * 0.24, e = rnd() * 0.25, Z = (s, o) => [p.x + p.dx * s + p.rx * o, p.y + p.dy * s + p.ry * o, z];
          P.push({pts: [Z(0.02, -w - e), Z(st - 0.05, -w - e), Z(st - 0.05, w + e), Z(0.02, w + e)], col: offCol(deck ? [150, 124, 88] : [118, 94, 66], l)});
        }
        if (deck) for (const s of [-1, 1]) {   // a curb log down each side, on posts standing in the water
          const p = side(u + 3, s * (w + 0.05)), z = offElev(m.x, m.y); offLog(P, p.x, p.y, z + 0.14, p.dx, p.dy, 6.1, 0.13, [122, 98, 70]);
          offCone(P, p.x, p.y, Q.zw - 1.6, z + 0.1, 0.16, 0.16, 6, 0, [84, 70, 52], 0.9);
          P.push({pts: [[p.x - p.dx * 3, p.y - p.dy * 3, z - 0.35], [p.x + p.dx * 3, p.y + p.dy * 3, z - 0.35], [p.x + p.dx * 3, p.y + p.dy * 3, z + 0.03], [p.x - p.dx * 3, p.y - p.dy * 3, z + 0.03]], col: 'rgb(84,68,48)'});
        }
      }
    }
  }
  /* Markers: orange stakes at the fords, tall snow poles, red flags over the dunes, reflector posts where the bog begins */
  const mark = (u, o, h, col, top) => { const p = side(u, o); stakes.push({x: p.x, y: p.y, h, col, top}); };
  for (let u = 0, on = false; u < L; u += 2) { const w = K === 'cedar' && wetAt(u); if (w && !on) for (let s = u - 3; s < u + 40 && (s < u + 4 || wetAt(s - 4)); s += 6) for (const q of [-1, 1]) mark(s, q * (W + 0.2), 1.3, '#ee5a1d'); on = w; }
  if (K === 'frost') for (let u = 10; u < L; u += 24) for (const q of [-1, 1]) mark(u + (q > 0 ? 12 : 0), q * (W + 1.1), 2.6, '#e8541c', '#1d1f24');
  if (K === 'dunes') for (let u = 20; u < L; u += 46) mark(u, ((u / 46) & 1 ? 1 : -1) * (W + 1.2), 3.2, '#e9e4d8', '#d8301f');
  for (const F of H.feats) if (F.kind === 'mud' || F.kind === 'wade') for (const u of [F.a, F.b]) for (const q of [-1, 1]) mark(u, q * (W + 0.5), 1.1, F.kind === 'mud' ? '#d9b32a' : '#ee5a1d', '#f2f0e6');

  /* Ferns, reeds and grass */
  const tufts = low ? 0 : {cedar: 1300, frost: 0, dunes: 260, bayou: 1300}[K];
  for (let k = 0; k < tufts; k++) {
    const u = rnd() * L, p = side(u, (rnd() < 0.5 ? -1 : 1) * (W + 1 + Math.pow(rnd(), 1.5) * 13)), h = offElev(p.x, p.y); if (Math.abs(offLook(p.x, p.y).o) < W + 0.8 || (K !== 'bayou' && h < Q.zw)) continue;
    const P = obj(p.x, p.y, 75, 1.5);
    if (K === 'cedar') offTuft(P, p.x, p.y, h, 6, 0.9 + rnd() * 0.5, 0.5 + rnd() * 0.3, 0.12, 0.3, [80, 116, 48], rnd);
    else if (K === 'dunes') offTuft(P, p.x, p.y, h, 7, 0.45, 0.6, 0.03, -0.25, [168, 158, 92], rnd);
    else { const z = Math.max(h, Q.zw - 0.3); if (h < Q.zw - 0.7) { const r = 0.25 + rnd() * 0.35; for (let m = 0; m < 3; m++) { const lx = p.x + rnd() * 2 - 1, ly = p.y + rnd() * 2 - 1; if (offElev(lx, ly) < Q.zw - 0.1) P.push({pts: Array.from({length: 7}, (_, i) => [lx + Math.cos(i * 0.8 + m) * r, ly + Math.sin(i * 0.8 + m) * r, Q.zw + 0.03]), col: offCol([92, 128, 58], 0.85 + rnd() * 0.3)}); } } else offTuft(P, p.x, p.y, z, 6, 0.3, 1.5 + rnd() * 0.7, 0.035, -0.5, rnd() < 0.5 ? [122, 128, 70] : [104, 118, 60], rnd); }
  }

  /* The water: flat sheets, one to every patch of ground that dips under it (none on the frozen lake) */
  if (!Q.ice) {
    const C = 12, col = {cedar: [62, 104, 106], dunes: [48, 122, 128], bayou: [84, 100, 92]}[K], al = K === 'bayou' ? 150 : 160;
    for (let y = H.y0; y < H.y0 + H.h; y += C) for (let x = H.x0; x < H.x0 + H.w; x += C) {
      let deep = false; for (let a = 0; a <= C && !deep; a += 2) for (let b = 0; b <= C; b += 2) if (offElev(x + a, y + b) < Q.zw - 0.02) { deep = true; break; }
      if (deep) water.push({x: x + C / 2, y: y + C / 2, col, al, mid: offElev(x + C / 2, y + C / 2) < Q.zw, pts: [[x, y, Q.zw], [x + C, y, Q.zw], [x + C, y + C, Q.zw], [x, y + C, Q.zw]]});
    }
  }

  /* Landmarks, one or two to a trail */
  const spot = (f, o) => { const p = side(f * L, o), s = Math.sign(o); return {x: p.x, y: p.y, hx: p.dx, hy: p.dy, s, z: Math.min(...[-3, 0, 3].flatMap(a => [-2, 0, 2].map(b => offElev(p.x + p.dx * a - p.dy * b, p.y + p.dy * a + p.dx * b))))}; };
  const wall = (cp, a, b, h) => { for (let u = -a + 0.9; u <= a - 0.8; u += 1.2) for (let v = -b + 0.9; v <= b - 0.8; v += 1.2) if (Math.abs(u) > a - 2.2 || Math.abs(v) > b - 2.2) solid(cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v, 0.95, h, 'Into the wall!'); };
  const cabin = (cp, wood, roof, snow, stilts = 0) => {
    const P = obj(cp.x, cp.y, 399, 8), z = cp.z + stilts, f = -cp.s, F = (u0, u1, z0, z1, col) => { const v = f * 2.53, Z = (u, w) => [cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v, w]; P.push({pts: [Z(u0, z + z0), Z(u1, z + z0), Z(u1, z + z1), Z(u0, z + z1)], col, nx: -cp.hy * f, ny: cp.hx * f}); };
    if (stilts) { for (const u of [-3.4, 0, 3.4]) for (const v of [-2.3, 2.3]) offBox(P, cp, u - 0.13, u + 0.13, v - 0.13, v + 0.13, cp.z - 1.2, z, [92, 78, 58]); offBox(P, cp, -4.4, 4.4, Math.min(f * 4.3, -2.7), Math.max(f * 4.3, 2.7), z - 0.2, z, [120, 100, 74]); }
    else offBox(P, cp, -3.7, 3.7, -2.7, 2.7, z - 0.8, z + 0.25, [120, 116, 108]);
    offBox(P, cp, -3.5, 3.5, -2.5, 2.5, z, z + 2.7, wood);
    if (!stilts) for (let k = 1; k < 9; k++) F(-3.5, 3.5, k * 0.3, k * 0.3 + 0.04, offCol(wood, 0.6));   // (the joints between its logs)
    F(-0.5, 0.5, 0.1, 2.1, offCol(wood, 0.45)); for (const w of [-2.2, 2.2]) { F(w - 0.6, w + 0.6, 0.95, 2, '#e6dcc0'); F(w - 0.5, w + 0.5, 1.05, 1.9, '#3a4650'); }
    offRoof(P, cp, -4.1, 4.1, 3.3, z + 2.65, z + 4.5, snow ? [238, 243, 250] : roof, wood);
    offBox(P, cp, 2, 2.7, -0.9, -0.2, z + 3, z + 5.2, [116, 106, 98]); wall(cp, 3.6, 2.6, 4);
    return P;
  };
  if (K === 'cedar') { const cp = spot(0.327, 15); cabin(cp, [122, 88, 60], [84, 92, 70]); const q = spot(0.334, 9), P = obj(q.x, q.y, 200, 3); for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) offLog(P, q.x + q.hx * (k * 0.42 + r * 0.21 - 1), q.y + q.hy * (k * 0.42 + r * 0.21 - 1), q.z + 0.2 + r * 0.36, -q.hy, q.hx, 1.6, 0.2, [118, 88, 62]); solid(q.x, q.y, 1.2, 1.4, 'Into the woodpile!'); }
  if (K === 'frost') { const cp = spot(0.968, 13); const P = cabin(cp, [132, 92, 62], null, true), z = cp.z; offCone(P, cp.x - cp.hx * 5, cp.y - cp.hy * 5, z - 0.5, z + 7, 0.07, 0.05, 6, 0, [200, 204, 210]); const a = [cp.x - cp.hx * 5, cp.y - cp.hy * 5]; P.push({pts: [[a[0], a[1], z + 6.9], [a[0] - cp.hx * 1.7, a[1] - cp.hy * 1.7, z + 6.7], [a[0] - cp.hx * 1.7, a[1] - cp.hy * 1.7, z + 5.8], [a[0], a[1], z + 5.9]], col: '#d8301f'}); }
  if (K === 'bayou') { cabin(spot(0.345, -14), [128, 116, 96], [118, 82, 62], false, 1.5); cabin(spot(0.68, 13), [112, 120, 112], [96, 100, 104], false, 1.4); }
  if (K === 'dunes') {
    for (let k = 0; k < 30; k++) { const a = rnd() * 6.28, e = 1.12 + rnd() * 0.3; palm(Q.pool[0] + Math.cos(a) * (Q.pool[2] + 3) * e, Q.pool[1] + Math.sin(a) * (Q.pool[3] + 3) * e); }
    // a ruined mud-brick house: broken walls standing in the sand
    const cp = spot(0.325, 17), P = obj(cp.x, cp.y, 500, 9), z = cp.z - 0.6, c = [196, 150, 104];
    for (const [a, b, d, e, h] of [[-5, -1, -4, -3.5, 3.4], [0.6, 5, -4, -3.5, 2.6], [-5, -4.5, -4, 1, 3], [-5, -4.5, 1, 4, 1.4], [4.5, 5, -4, -0.5, 2.2], [-5, 1, 3.5, 4, 1.8]]) { offBox(P, cp, a, b, d, e, z, z + h + 0.6, c); for (let u = a + 0.4; u < b; u += 1) for (let v = d + 0.3; v < e; v += 1) solid(cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v, 0.55, h, 'Into the wall!'); }
    // an old wooden oil derrick, seen from all over
    const q = spot(0.47, -34), D = obj(q.x, q.y, 700, 14), t = q.z + 21, beam = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; D.push({pts: [[a[0] - nx, a[1] - ny, a[2] - (l > 1 && Math.abs(a[2] - b[2]) < 1 ? w : 0)], [b[0] - nx, b[1] - ny, b[2]], [b[0] + nx, b[1] + ny, b[2] + 0.01], [a[0] + nx, a[1] + ny, a[2]]], col: 'rgb(98,76,56)'}, {pts: [[a[0], a[1], a[2] - w], [b[0], b[1], b[2] - w], [b[0], b[1], b[2] + w], [a[0], a[1], a[2] + w]], col: 'rgb(116,90,66)'}); };
    const at = (i, z01) => { const w = 3.6 - 2.7 * z01, a = i * Math.PI / 2 + 0.785; return [q.x + Math.cos(a) * w * 1.414, q.y + Math.sin(a) * w * 1.414, q.z - 0.6 + (t - q.z + 0.6) * z01]; };
    for (let i = 0; i < 4; i++) { offCone(D, ...at(i, 0).slice(0, 2), at(i, 0)[2], t, 0.17, 0.12, 5, 0, [110, 86, 62], 1, ...at(i, 1).slice(0, 2)); for (let k = 0; k < 6; k++) { beam(at(i, k / 6), at((i + 1) % 4, k / 6), 0.1); beam(at(i, k / 6), at((i + 1) % 4, (k + 1) / 6), 0.07); } solid(...at(i, 0).slice(0, 2), 0.35, 15, 'Into the derrick!'); }
    offBox(D, {x: q.x, y: q.y, hx: 1, hy: 0}, -1.3, 1.3, -1.3, 1.3, t, t + 1, [122, 94, 68]);
  }
  const D = {objs, stakes, water, grid, road: road.sort((a, b) => a.u - b.u)};
  if (LOC) LOC.offD = D; else OFF_D = D;
  return D;
}

/* What the surface does to the car */
// Grip there, as a share of the plain track's, and extra drag (m/s/s at rest, and per m/s)
const OFF_FEEL = {'': [1.1, -0.7, 0], mud: [0.88, -0.6, 0.32], ice: [0.42, -1, 0], drift: [1, -0.6, 0.42], soft: [0.95, -0.6, 0.24], corduroy: [1, -0.6, 0], planks: [1, -0.8, 0], rock: [1.35, -0.7, 0], whoops: [1.1, -0.7, 0], jump: [1.1, -0.7, 0], wade: [1.25, -0.5, 0]};   // ('' the plain track, packed down by everyone before you). The bogs drag with speed, not at a crawl, so a two-wheel-drive car can always work its way out
const OFF_TOLD = {mud: 'Mud hole. Keep it rolling in a low gear, and don\'t stop in the middle.', ice: 'Ice! Off the pedals, small movements.', drift: 'A drift across the road. Carry some speed into it.', soft: 'Soft sand. Keep your foot in it.', planks: 'A plank bridge. Line it up: it is only as wide as it looks.', corduroy: 'A log road. It will shake.', wade: 'The road is flooded here. Stay between the posts.', log: 'A log across the trail. Ease the wheels over it.', jump: 'A crest. The far side is steep.'};
// Grip of the ground itself (surfGrip): snow by the tires' own snow figures, never quite as bad as a snowed-on road since
// the trail is packed and cold; the other trails are ordinary loose ground
const frostSnow = () => clamp((CFG.snowGrip || 0.38) * 1.4, 0.44, CFG.snowTop || 0.7);   // (the tire menu's ice bar reads this too, 410)
const offGrip = () => (S.offFeel ? S.offK === 'ice' && CFG.iceGrip ? CFG.iceGrip : S.offFeel[0] : 1) * (MAP_KIND === 'frost' ? frostSnow() * (0.75 + 0.25 * clamp((S.tread ?? 100) / 100, 0, 1)) : 1);
const offDrag = () => S.offFeel ? S.offFeel[1] + S.offFeel[2] * Math.abs(S.v) - (MAP_KIND === 'frost' ? 0.4 : 0) : MAP_KIND === 'dunes' && Math.abs(S.offO || 0) > OFFROAD.dunes.rw ? 0.7 : 0;
function offStep(dt) {
  const K = MAP_KIND, Q = OFFROAD[K], D = offData(), L = offLook(S.x, S.y), kd = OFF_KINDS[L.k], down = !(S.hz > 0.05), v = Math.abs(S.v);
  S.offO = L.o; S.offK = down ? kd : ''; S.offFeel = down && Math.abs(L.o) < (kd === 'ice' ? 200 : Q.rw + 0.9) && OFF_FEEL[kd] || null;
  const depth = Q.ice ? 0 : Math.max(0, Q.zw - offElev(S.x, S.y));
  S.water = S.hz > depth ? 0 : depth;
  waterStep(dt, depth, K === 'cedar' ? 'A creek. Stay between the stakes: the ford is shallow, the water beside it is not.' : K === 'dunes' ? 'Into the oasis!' : 'Black water. It is only shallow on the road.');
  // Said once a drive, as the first of each comes up
  const told = S.offTold || (S.offTold = {}), next = kd && kd !== 'log' ? kd : (OFFROAD[K].H.logs.some(F => { const m = F.u - L.u; return m > 0 && m < 14; }) ? 'log' : '');
  if (next && OFF_TOLD[next] && !told[next] && v > 0.5 && !SHOWCASE) { told[next] = true; log(OFF_TOLD[next], 'warn'); }
  // Going nowhere with the wheels spinning: what to do about it, now and then
  S.offStuck = down && v < 0.6 && S.thr > 0.4 && S.gear !== 0 && Math.abs(S.ww) > 1.5 ? (S.offStuck || 0) + dt : Math.min(0, S.offStuck || 0);
  if (S.offStuck > 3) { S.offStuck = -25; log(CFG.partTime || CFG.lowRange ? 'The wheels are just spinning. Low range ({k:h}) and less throttle.' : 'The wheels are just spinning. Ease off, back up, and take a run at it. Dirt tires help a lot.', 'warn'); }
  // Thrown up by the wheels: mud in clods, snow off a drift, sand
  if (down && v > 1.5 && DUST.length < 420 && (kd === 'mud' || kd === 'drift' || kd === 'soft') && Math.random() < dt * 60) {
    const c = Math.cos(S.h), s = Math.sin(S.h), spin = Math.max(0, Math.abs(S.ww) - v), col = {mud: ['58,44,32', '78,60,44'], drift: ['246,249,253', '226,234,244'], soft: ['232,202,150', '214,180,126']}[kd];
    for (const q of [-0.9, 0.9]) for (let n = 0; n < (kd === 'drift' ? 3 : 2); n++) DUST.push({x: S.x - c * (n ? 1.5 : -1.4) - s * q, y: S.y - s * (n ? 1.5 : -1.4) + c * q, z: 0.2, vx: -c * (spin * 0.4 + v * 0.1) + (Math.random() - 0.5) * 3 - s * q * 1.5, vy: -s * (spin * 0.4 + v * 0.1) + (Math.random() - 0.5) * 3 + c * q * 1.5, vz: 1.2 + Math.random() * (2 + v * 0.18), life: 1, col: col[Math.random() < 0.5 ? 0 : 1], a: kd === 'mud' ? 2.4 : 0.9, sz: kd === 'mud' ? 0.04 + Math.random() * 0.08 : 0.08 + Math.random() * 0.12, grav: true});
  }
  if (kd !== S.offWas) { if (v > 3 && down && (kd === 'mud' || kd === 'drift')) sfx(kd === 'mud' ? 'splash' : 'knock', clamp(v / 30, 0.1, 0.4)); if (v > 3 && kd === 'planks') sfx('knock'); S.offWas = kd; }
  trailRocks(D);
}

/* Drawing it */
const offInView = (x, y, m) => (x - CAMX) * Math.cos(CAMYAW) + (y - CAMY) * Math.sin(CAMYAW) > -m;
const offStake = (q, box) => { const cp = {x: q.x, y: q.y, hx: 1, hy: 0}; box(cp, -0.05, 0.05, -0.05, 0.05, 0, q.h, q.col, q.col, q.col); if (q.top) { if (MAP_KIND === 'dunes') box(cp, 0.05, 0.85, -0.02, 0.02, q.h - 0.55, q.h, q.top, q.top, q.top); else box(cp, -0.06, 0.06, -0.06, 0.06, q.h - 0.35, q.h - 0.12, q.top, q.top, q.top); } };
function addOffItems(items, dist, glS) {
  if (glS) return;
  const D = offData(), low = LOWG();
  for (const o of D.objs) { const d = dist(o.x, o.y), far = Math.min(o.reach, low ? 110 : 190 + o.R * 4); if (d < far && offInView(o.x, o.y, o.R + 3)) items.push({d, fn: () => { for (const q of o.polys) if (q.nx === undefined || (CAMX - q.pts[0][0]) * q.nx + (CAMY - q.pts[0][1]) * q.ny > 0) polyFill(q.pts.map(p => projZ(p[0], p[1], p[2])), q.col); }}); }
  for (const w of D.water) { const d = dist(w.x, w.y); if (w.mid && d < 130 && offInView(w.x, w.y, 9)) items.push({d: d + 9, fn: () => polyFill(w.pts.map(p => projZ(p[0], p[1], p[2])), `rgba(${w.col},${w.al / 255})`)}); }
  for (const q of D.stakes) { const d = dist(q.x, q.y); if (d < 120 && offInView(q.x, q.y, 3)) items.push({d, fn: () => offStake(q, (...a) => drawBox(...a, null))}); }
}
function glsOff(B) {
  const D = offData();
  for (const o of D.objs) { B.obj(o.x, o.y, LOC ? Math.min(o.reach, 380) : o.reach); for (const q of o.polys) B.poly(q.pts, q.col); }
  for (const w of D.water) { B.obj(w.x, w.y, 399); B.poly(w.pts, w.col, w.al); }
  for (const q of D.stakes) { B.obj(q.x, q.y, 260); offStake(q, B.box); }
}

/* The racers. On these trails and in Boulder Canyon the road has things standing in it: roadBlocks lists them (u round the
   lap, lat across the road, their size), aiLane (400) counts them as stopped cars so a racer picks the gap, and
   aiTrail holds it to a speed it can make that gap at, and down for bogs, ice and logs */
const hasBlocks = () => isOffMap() || isTrailMap();
const roadBlocks = () => isOffMap() ? offData().road : isTrailMap() ? trailData().road : [];
// The blocks in the next `far` meters for a racer at u (progress, laps and all), as [meters ahead, block]
function blocksAhead(u, far) {
  const L = RX.L || ROUTE_LEN, m = ((u % L) + L) % L, out = [];
  for (const b of roadBlocks()) { const d = ((b.u - m + 6) % L + L) % L - 6; if (d < far) out.push([d, b]); }
  return out;
}
function aiTrail(ai) {
  const d = aiDims(ai); let v = 99;
  for (const [m, b] of blocksAhead(ai.u, 60)) {
    const over = d.w + b.w + 0.3 - Math.abs(b.lat - ai.lat);   // still this far from clear of it
    if (over <= 0) continue;
    const gap = m - (d.L + b.L) / 2;
    if (gap > 0 && over > 0.3) { ai.v = Math.min(ai.v, Math.sqrt(16 * gap)); if (gap < 1.4) ai.lat += (Math.sign(ai.lat - b.lat) || 1) * 0.012; }   // (it never drives into one: hard on the brakes, then edging round)
    if (gap > 0) v = Math.min(v, 0.3 + Math.max(0, gap - 1.4) * 0.8 / Math.max(0.35, over));   // no faster than it can ease across in time, down to a stop if a car beside it is in the way
    else if (m > -(d.L + b.L) / 2 && over > 0.3) { v = Math.min(v, 1.2); ai.lat += (Math.sign(ai.lat - b.lat) || 1) * Math.min(over - 0.3, 0.03); }   // rubbing against it: squeezed off
  }
  if (isOffMap()) {
    const Q = OFFROAD[MAP_KIND], H = Q.H, n = H.kind.length, i = Math.floor((((ai.u % H.len) + H.len) % H.len) / H.len * n);
    for (let k = 0; k < 14; k++) { const q = OFF_KINDS[H.kind[(i + k) % n]], lim = {mud: 6, ice: 7, drift: 8, soft: 9, wade: 6, planks: 8, corduroy: 8, rock: 5, whoops: 7}[q] || 99; v = Math.min(v, Math.sqrt(lim * lim + 2 * 3 * k * 2)); }
    for (const F of H.logs) { const m = ((F.u - ai.u) % H.len + H.len) % H.len; if (m < 30) v = Math.min(v, Math.sqrt(16 + 6 * m)); }
  }
  return v;
}
