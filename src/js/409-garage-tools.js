/* ---------- Story mode: the tools you own, standing in your garages ----------
   Every tool in CAREER.tools (S3_TOOLS, 409-diy.js) is a real thing in the room: against a wall, on the shelf or on the
   bench. A tool on order is not in CAREER.tools until the morning it arrives, so it is not there before.
   S3_GT_AT says where each one goes in each garage. A garage's own furniture that already is that tool (the Main St bay's
   bench, jack and air; most of the warehouse) is only named (`has`), never drawn a second time. Bill's garage is his.
   The models are part of the room's one mesh, made in the room's build (s3GarUnitRack and s3GarDone, 409-garages.js, call
   s3GtPut), so they cost nothing a frame and come back with the room after a Graphics change or a lost WebGL context.

   Each model is drawn in its own frame against a wall: u along the wall, v out from it into the room, z up. */

// ---- The drawing frame. wall: 'L' (x 0), 'R' (x L), 'F' (the door wall, y 0), 'B' (the back wall); c: the middle, along
// the wall; at: where that wall is
function s3GtFrame(R, wall, c, at) {
  const M = R.M, side = wall === 'L' || wall === 'R', s = wall === 'L' || wall === 'F' ? 1 : -1;
  const P = (u, v, z) => side ? [at + s * v, c + u, z] : [c + u, at + s * v, z];
  const rect = (u0, u1, v0, v1) => { const a = P(u0, v0), b = P(u1, v1); return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1])]; };
  const T = {
    P, peg: side ? 5 : 4,   // (the pegboard pattern for this wall)
    // (col.front: the face toward the room)
    box: (u0, u1, v0, v1, z0, z1, col, k = 9) => gwBox(M, ...rect(u0, u1, v0, v1), z0, z1, col.front ? {side: col.side, [(side ? 'x' : 'y') + (s > 0 ? 'p' : 'n')]: col.front} : col, k),
    // a cylinder along u, v or z, from a0 to a1 on that axis
    cyl(ax, u, v, z, r, a0, a1, col, cap = col, k = 9, n = 14) {
      if (ax === 'z') { const p = P(u, v, 0); return gwCyl(M, 'z', p[0], p[1], 0, r, a0, a1, col, cap, k, n); }
      const p = ax === 'u' ? P(a0, v, z) : P(u, a0, z), q = ax === 'u' ? P(a1, v, z) : P(u, a1, z), i = p[0] === q[0] ? 1 : 0;
      gwCyl(M, i ? 'y' : 'x', p[0], p[1], z, r, Math.min(p[i], q[i]), Math.max(p[i], q[i]), col, cap, k, n);
    },
    // a round bar, hose or cable through points [u, v, z]
    tube(pts, r, col, k = 9, n = 6) {
      const C = gwRgb(col), W = pts.map(p => P(...p));
      for (let i = 0; i + 1 < W.length; i++) {
        const a = W[i], b = W[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, e = d.map(x => x / l);
        const h = Math.abs(e[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        let A = cr(e, h); const m = Math.hypot(...A); A = A.map(x => x / m); const B = cr(e, A);
        const N = t => A.map((x, j) => x * Math.cos(t) + B[j] * Math.sin(t)), at = (p, q) => p.map((x, j) => x + q[j] * r);
        for (let j = 0; j < n; j++) { const p = N(j / n * 6.2832), q = N((j + 1) / n * 6.2832); gwQuad(M, at(a, p), at(a, q), at(b, q), at(b, p), N((j + 0.5) / n * 6.2832), C, k); }
      }
    },
    // a hoop, or a coil of hose (turns), facing out from the wall ('v') or lying flat ('z')
    ring(ax, u, v, z, rad, r, col, turns = 1, k = 9, n = 18) {
      const pts = []; for (let i = 0; i <= n * turns; i++) { const t = i / n * 6.2832, o = i / n * r * 1.7; pts.push(ax === 'v' ? [u + Math.cos(t) * rad, v + o, z + Math.sin(t) * rad] : [u + Math.cos(t) * rad, v + Math.sin(t) * rad, z + o]); }
      T.tube(pts, r, col, k, 5);
    },
    quad(a, b, c2, d, n, col, k = 9) { const o = P(0, 0, 0), q = P(n[0], n[1], n[2]); gwQuad(M, P(...a), P(...b), P(...c2), P(...d), q.map((x, i) => x - o[i]), gwRgb(col), k); },
    solid: (u0, u1, v0, v1) => R.obst.push(rect(u0, u1, v0, v1)),
    shade: (u0, u1, v0, v1, a = 0.35) => gwBlob(R.S, ...rect(u0, u1, v0, v1), 0.14, a),
    caster(u, v, r = 0.04) { T.cyl('u', u, v, r, r, u - 0.015, u + 0.015, '#1b1b1c', '#8a8d90', 11, 10); T.box(u - 0.022, u + 0.022, v - 0.02, v + 0.02, r, r * 2 + 0.02, '#8a8d90'); }
  };
  return T;
}

// ---- The tools. Each takes its frame T and a place's options o
const S3_GT = {
  // Bill's old set: a pegboard of wrenches, screwdrivers and sockets, his red steel box on the shelf under it
  hand(T) {
    const st = '#c3c6c9';
    T.box(-0.6, 0.6, 0, 0.02, 1.22, 1.95, {side: '#b08a5a', front: '#b9925f'}, T.peg); for (const z of [1.21, 1.94]) T.box(-0.62, 0.62, 0, 0.03, z, z + 0.025, '#6e4a2c', 8);
    for (let i = 0; i < 9; i++) {   // combination wrenches, big to small: an open end and a box end
      const u = -0.53 + i * 0.06, l = 0.27 - i * 0.017, z = 1.88, r = 0.017 - i * 0.0009;
      T.tube([[u, 0.035, z], [u, 0.035, z - l]], 0.0062 - i * 0.0003, st); T.cyl('v', u, 0, z, r, 0.026, 0.044, st, '#7f8386', 9, 10);
      for (const s of [-1, 1]) T.box(u + s * r * 0.85 - 0.004, u + s * r * 0.85 + 0.004, 0.028, 0.042, z - l - r * 1.5, z - l + 0.004, st);
    }
    for (let i = 0; i < 6; i++) {   // screwdrivers, clear red and yellow handles
      const u = 0.07 + i * 0.052, l = 0.2 - (i % 3) * 0.03, c = i % 2 ? '#e0a21a' : '#c81f1c';
      T.cyl('z', u, 0.042, 0, 0.0135, 1.79, 1.88, c, '#2a2a2a', 9, 8); T.cyl('z', u, 0.042, 0, 0.0042, 1.79 - l, 1.79, st, st, 9, 6);
    }
    T.tube([[0.46, 0.045, 1.5], [0.46, 0.045, 1.84]], 0.013, '#a5713c', 8); T.box(0.395, 0.51, 0.028, 0.062, 1.83, 1.866, '#3a3d40'); T.cyl('u', 0, 0.045, 1.848, 0.019, 0.375, 0.4, '#8f9397', '#c3c6c9', 9, 10);   // a ball-peen hammer
    for (const [u, c] of [[0.53, '#1f4e9c'], [-0.42, '#c81f1c'], [-0.3, '#1b1b1c']]) {   // pliers, their dipped handles down
      const z = c === '#1f4e9c' ? 1.72 : 1.5; for (const s of [-1, 1]) T.tube([[u + s * 0.006, 0.036, z], [u + s * 0.024, 0.036, z - 0.05], [u + s * 0.02, 0.036, z - 0.13]], 0.0075, c); T.tube([[u, 0.036, z + 0.05], [u, 0.036, z - 0.01]], 0.011, '#6f7376');
    }
    T.box(-0.12, 0.34, 0.02, 0.05, 1.29, 1.31, '#c81f1c');   // a rail of sockets, and the ratchet over them
    for (let i = 0; i < 11; i++) T.cyl('z', -0.095 + i * 0.041, 0.05, 0, 0.009 + i * 0.0009, 1.31, 1.345 + i * 0.0015, '#d3d6d8', '#3a3d40', 9, 8);
    T.tube([[0, 0.04, 1.43], [0.22, 0.04, 1.43]], 0.009, st); T.cyl('v', 0.23, 0, 1.43, 0.021, 0.026, 0.056, st, '#8f9397', 9, 12); T.tube([[-0.03, 0.04, 1.43], [0.06, 0.04, 1.43]], 0.0135, '#2a2a2a');
    T.box(-0.6, 0.6, 0, 0.32, 0.9, 0.93, {side: '#6e4a2c', top: '#a77a4e'}, 8);
    for (const u of [-0.5, 0.5]) { T.box(u - 0.012, u + 0.012, 0, 0.015, 0.62, 0.9, '#5b6066'); T.tube([[u, 0.01, 0.64], [u, 0.27, 0.89]], 0.01, '#5b6066'); }
    const b0 = -0.57, b1 = -0.09, r = '#b3221d';   // the box: a peaked lid, chrome latches, a bar handle
    T.box(b0, b1, 0.05, 0.27, 0.93, 1.07, r); T.box(b0 - 0.004, b1 + 0.004, 0.046, 0.274, 1.07, 1.078, '#7a1512');
    T.quad([b0, 0.27, 1.078], [b1, 0.27, 1.078], [b1, 0.19, 1.135], [b0, 0.19, 1.135], [0, 0.58, 0.81], '#c22a24'); T.quad([b0, 0.05, 1.078], [b1, 0.05, 1.078], [b1, 0.13, 1.135], [b0, 0.13, 1.135], [0, -0.58, 0.81], r); T.quad([b0, 0.13, 1.135], [b1, 0.13, 1.135], [b1, 0.19, 1.135], [b0, 0.19, 1.135], [0, 0, 1], '#c22a24');
    for (const [u, n] of [[b0, -1], [b1, 1]]) T.quad([u, 0.05, 1.078], [u, 0.27, 1.078], [u, 0.19, 1.135], [u, 0.13, 1.135], [n, 0, 0], r);
    for (const u of [b0 + 0.09, b1 - 0.09]) T.box(u - 0.018, u + 0.018, 0.274, 0.282, 1.03, 1.1, '#d3d6d8');
    T.tube([[b0 + 0.13, 0.16, 1.135], [b0 + 0.15, 0.16, 1.17], [b1 - 0.15, 0.16, 1.17], [b1 - 0.13, 0.16, 1.135]], 0.008, '#c3c6c9');
    T.solid(-0.62, 0.62, 0, 0.32); T.shade(-0.6, 0.6, 0.02, 0.28, 0.25);
    return [0, 0.1, 1.35];
  },
  // A low steel floor jack along the wall with its handle standing at the end, and a pair of ratchet stands
  jack(T) {
    const r = '#c1241d', v = 0.23, st = '#b4b8bb';
    for (const s of [-1, 1]) {   // the side plates, deep at the handle's end and low at the saddle's
      const y = v + s * 0.105; T.box(0.12, 0.5, y - 0.008, y + 0.008, 0.045, 0.15, r); T.box(-0.12, 0.12, y - 0.008, y + 0.008, 0.045, 0.105, r); T.box(0.18, 0.4, y + s * 0.008 - 0.002, y + s * 0.008 + 0.002, 0.075, 0.115, '#f1efe8');
      T.cyl('v', -0.1, 0, 0.045, 0.045, y - 0.03, y + 0.03, '#8b8f92', '#c3c6c9', 9, 12); T.cyl('v', 0.46, 0, 0.032, 0.032, y - 0.02, y + 0.02, '#2a2b2d', '#8b8f92', 9, 10);
    }
    T.cyl('u', 0, v, 0.1, 0.04, 0.14, 0.4, '#2a2b2d', '#2a2b2d', 9, 12); T.box(0.36, 0.5, v - 0.07, v + 0.07, 0.06, 0.16, '#2a2b2d');   // the pump
    for (const s of [-0.05, 0.05]) T.tube([[0.2, v + s, 0.12], [-0.08, v + s, 0.155]], 0.014, r); T.cyl('z', -0.09, v, 0, 0.058, 0.15, 0.185, '#1c1d1e', '#33353a', 11, 14); T.box(-0.13, -0.05, v - 0.06, v + 0.06, 0.135, 0.152, st);
    T.tube([[0.47, v, 0.15], [0.52, v, 0.32]], 0.024, '#2a2b2d'); T.tube([[0.52, v, 0.3], [0.7, v, 1.02]], 0.015, st, 9, 8); T.tube([[0.665, v, 0.88], [0.71, v, 1.06]], 0.021, '#1c1d1e', 11, 8);
    for (const u of [-0.45, -0.24]) {   // the stands: four splayed legs, a ratchet column, a cradle
      for (const a of [-1, 1]) for (const b of [-1, 1]) T.tube([[u + a * 0.028, v + b * 0.028, 0.27], [u + a * 0.085, v + b * 0.095, 0.012]], 0.0115, r, 9, 4);
      for (const b of [-1, 1]) T.tube([[u - 0.075, v + b * 0.083, 0.05], [u + 0.075, v + b * 0.083, 0.05]], 0.007, r, 9, 4); for (const a of [-1, 1]) T.tube([[u + a * 0.075, v - 0.083, 0.05], [u + a * 0.075, v + 0.083, 0.05]], 0.007, r, 9, 4);
      T.box(u - 0.036, u + 0.036, v - 0.036, v + 0.036, 0.25, 0.3, r); T.box(u - 0.017, u + 0.017, v - 0.017, v + 0.017, 0.24, 0.385, st); T.box(u - 0.025, u + 0.025, v - 0.055, v + 0.055, 0.375, 0.39, st); for (const b of [-1, 1]) T.box(u - 0.025, u + 0.025, v + b * 0.05 - 0.007, v + b * 0.05 + 0.007, 0.385, 0.415, st);
      T.tube([[u + 0.036, v, 0.28], [u + 0.09, v, 0.3]], 0.007, '#1c1d1e');
    }
    T.solid(-0.56, 0.74, 0, 0.36); T.shade(-0.5, 0.5, 0.1, 0.34);
    return [0.15, 0.25, 0.3];
  },
  // The tire changer: a red cabinet, a turntable with a wheel on it, the post and its mounting head. The balancer beside
  // it (o.bal: where, a frame of its own), its shaft and hood to the side and a readout on top
  tire(T, o) {
    const r = '#b5221d', st = '#a9adb0';
    T.box(-0.29, 0.29, 0.06, 0.6, 0.05, 0.58, {side: r, top: '#2c2e31'}); T.box(-0.27, 0.27, 0.08, 0.58, 0, 0.05, '#1c1d1e'); T.box(-0.2, 0.2, 0.6, 0.604, 0.36, 0.48, '#f1efe8', 0); T.box(-0.17, 0.17, 0.604, 0.606, 0.405, 0.435, r, 0);
    for (const u of [-0.17, 0, 0.17]) { T.box(u - 0.035, u + 0.035, 0.6, 0.68, 0.075, 0.09, '#d0b32a'); T.box(u - 0.012, u + 0.012, 0.58, 0.64, 0.06, 0.076, '#1c1d1e'); }
    T.cyl('z', 0, 0.35, 0, 0.07, 0.58, 0.66, st); T.cyl('z', 0, 0.35, 0, 0.21, 0.66, 0.685, st, '#8b8f92', 9, 20);
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785, x = Math.cos(a) * 0.2, y = Math.sin(a) * 0.2; T.box(x - 0.025, x + 0.025, 0.35 + y - 0.025, 0.35 + y + 0.025, 0.685, 0.715, '#2c2e31'); }
    // the wheel: a tire standing proud of an alloy rim with five spokes
    T.cyl('z', 0, 0.35, 0, 0.29, 0.73, 0.91, '#1d1c1b', '#262524', 11, 26); T.cyl('z', 0, 0.35, 0, 0.27, 0.91, 0.925, '#1d1c1b', '#2a2928', 11, 26); T.cyl('z', 0, 0.35, 0, 0.19, 0.925, 0.931, '#c9ccce', '#6b6f73', 9, 24); T.cyl('z', 0, 0.35, 0, 0.045, 0.93, 0.945, '#d6d9db', '#e4e6e8', 9, 12);
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; T.tube([[Math.cos(a) * 0.03, 0.35 + Math.sin(a) * 0.03, 0.934], [Math.cos(a) * 0.18, 0.35 + Math.sin(a) * 0.18, 0.934]], 0.014, '#d6d9db'); }
    T.box(-0.05, 0.05, 0.03, 0.13, 0.58, 1.5, r); T.box(-0.038, 0.038, 0.08, 0.36, 1.4, 1.48, r); T.box(-0.022, 0.022, 0.29, 0.334, 1.0, 1.62, '#d3d6d8'); T.cyl('z', 0, 0.312, 0, 0.035, 1.62, 1.66, '#1c1d1e', '#1c1d1e', 11, 10); T.box(-0.045, 0.045, 0.33, 0.35, 1.41, 1.47, '#1c1d1e');
    T.box(0.0, 0.1, 0.27, 0.35, 0.965, 1.01, '#8b8f92'); T.tube([[0.08, 0.31, 0.985], [0.14, 0.33, 0.95]], 0.016, '#8b8f92');   // the mounting head, down at the bead
    T.box(0.29, 0.315, 0.14, 0.5, 0.22, 0.44, '#1c1d1e', 11); T.tube([[0.31, 0.12, 0.62], [0.335, 0.3, 0.64], [0.33, 0.46, 0.34]], 0.02, r);   // the bead breaker and its rubber pad
    T.tube([[-0.24, 0.12, 0.6], [-0.27, 0.1, 1.0]], 0.009, '#d3d6d8');   // the tire iron
    T.solid(-0.34, 0.35, 0, 0.66); T.shade(-0.29, 0.31, 0.06, 0.62);
    const B = o.bal; if (B) {
      const g = '#c9ccc8', d = '#34383c';
      B.box(-0.27, 0.06, 0.08, 0.48, 0, 0.8, {side: g, top: d}); B.box(-0.28, 0.07, 0.07, 0.49, 0, 0.05, '#1c1d1e'); B.box(-0.24, 0.03, 0.48, 0.484, 0.52, 0.62, '#1f5fa8', 0);
      B.cyl('u', 0, 0.28, 0.72, 0.045, 0.06, 0.1, d); B.cyl('u', 0, 0.28, 0.72, 0.016, 0.1, 0.33, '#d3d6d8', '#d3d6d8', 9, 10);
      for (let i = 0; i < 4; i++) B.cyl('u', 0, 0.28, 0.72, 0.055 - i * 0.01, 0.14 + i * 0.02, 0.16 + i * 0.02, '#a9adb0', '#a9adb0', 9, 14);   // the centering cone
      B.cyl('u', 0, 0.28, 0.72, 0.035, 0.26, 0.29, d); for (const s of [-1, 1]) B.tube([[0.275, 0.28, 0.72], [0.275, 0.28 + s * 0.08, 0.72 + s * 0.03]], 0.01, '#c81f1c');   // the wing nut
      const hood = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 3.1416; hood.push([0.28 + Math.cos(a) * 0.23, 0.72 + Math.sin(a) * 0.3]); }   // the hood over the wheel
      for (let i = 0; i < 10; i++) { const [a, b] = [hood[i], hood[i + 1]]; B.quad([0.07, a[0], a[1]], [0.3, a[0], a[1]], [0.3, b[0], b[1]], [0.07, b[0], b[1]], [0, (a[0] + b[0]) / 2 - 0.28, (a[1] + b[1]) / 2 - 0.72], '#2f6fc0'); }
      B.quad([-0.26, 0.42, 0.86], [0.04, 0.42, 0.86], [0.04, 0.2, 1.06], [-0.26, 0.2, 1.06], [0, 0.67, 0.74], d); B.quad([-0.23, 0.391, 0.89], [0.01, 0.391, 0.89], [0.01, 0.291, 0.98], [-0.23, 0.291, 0.98], [0, 0.67, 0.74], '#0c0d0e', 0);
      for (const u of [-0.2, -0.16, -0.12, -0.06, -0.02]) B.quad([u, 0.375, 0.908], [u + 0.024, 0.375, 0.908], [u + 0.024, 0.318, 0.96], [u, 0.318, 0.96], [0, 0.67, 0.74], '#ff4a30', 18);   // the readout's red digits
      B.box(-0.26, 0.04, 0.18, 0.2, 0.8, 1.06, d); for (const u of [-0.26, 0.036]) B.box(u, u + 0.004, 0.2, 0.41, 0.8, 0.88, d);
      B.solid(-0.28, 0.32, 0, 0.5); B.shade(-0.27, 0.1, 0.08, 0.48);
    }
    return [0, 0.4, 0.95];
  },
  // An upright compressor on wheels, the pump and motor on top; its yellow hose and the impact gun on the wall over it
  air(T) {
    const r = '#b51f1c', d = '#26282b', v = 0.3;
    T.cyl('z', 0, v, 0, 0.21, 0.2, 0.92, r, r, 9, 22); T.cyl('z', 0, v, 0, 0.17, 0.92, 0.965, r, r, 9, 20); T.cyl('z', 0, v, 0, 0.17, 0.155, 0.2, r, r, 9, 20);
    for (const s of [-1, 1]) { T.cyl('u', 0, 0.14, 0.09, 0.09, s * 0.21 - 0.022, s * 0.21 + 0.022, '#1b1b1c', '#242425', 11, 16); T.cyl('u', 0, 0.14, 0.09, 0.045, s * 0.21 - 0.025, s * 0.21 + 0.025, '#c3c6c9', '#c3c6c9', 9, 12); T.tube([[s * 0.13, v + 0.13, 0.2], [s * 0.15, v + 0.16, 0]], 0.014, d); }
    T.box(-0.1, 0.1, v + 0.17, v + 0.218, 0.52, 0.64, '#f1efe8', 0); T.box(-0.08, 0.08, v + 0.218, v + 0.221, 0.56, 0.6, d, 0);   // the maker's plate
    T.box(-0.19, 0.19, v - 0.13, v + 0.13, 0.965, 0.985, d);
    T.cyl('u', 0, v, 1.07, 0.075, -0.19, 0, '#3a3e42', '#26282b', 9, 14); for (let i = 0; i < 6; i++) T.cyl('u', 0, v, 1.07, 0.081, -0.17 + i * 0.026, -0.16 + i * 0.026, '#4a4e52', '#4a4e52', 9, 14);   // the motor
    T.box(0.03, 0.15, v - 0.07, v + 0.07, 0.985, 1.12, '#5a5e62'); for (let i = 0; i < 5; i++) T.box(0.02, 0.16, v - 0.08, v + 0.08, 1.12 + i * 0.022, 1.13 + i * 0.022, '#7d8286'); T.box(0.04, 0.14, v - 0.06, v + 0.06, 1.12, 1.25, '#5a5e62');   // the pump's finned cylinder
    T.cyl('u', 0, v, 1.12, 0.12, 0.165, 0.19, d, d, 9, 18); T.tube([[0.1, v + 0.06, 1.23], [0.13, v + 0.15, 1.16], [0.09, v + 0.17, 0.95]], 0.01, '#b98046');   // the belt guard, the copper line down to the tank
    T.box(-0.16, -0.08, v + 0.13, v + 0.2, 0.985, 1.08, '#1c1d1e'); T.cyl('v', -0.02, 0, 1.03, 0.03, v + 0.14, v + 0.165, '#c3c6c9', '#f4f2ea', 9, 14); T.cyl('v', 0.055, 0, 1.03, 0.024, v + 0.14, v + 0.165, '#c3c6c9', '#f4f2ea', 9, 14); T.box(-0.022, -0.018, v + 0.165, v + 0.168, 1.03, 1.052, r, 0);
    T.tube([[-0.18, 0.12, 0.75], [-0.18, 0.06, 1.12], [0.18, 0.06, 1.12], [0.18, 0.12, 0.75]], 0.013, d);
    T.box(-0.03, 0.03, 0, 0.09, 1.7, 1.73, '#5b6066'); T.ring('v', 0, 0.03, 1.62, 0.15, 0.011, '#e0b21c', 4); T.tube([[0.15, 0.09, 1.6], [0.2, 0.12, 1.3], [0.2, 0.2, 1.05], [0.1, v + 0.15, 1.0]], 0.011, '#e0b21c');
    // the impact gun, on a hook in the middle of the coil
    T.box(-0.02, 0.02, 0, 0.1, 1.66, 1.675, '#8b8f92'); T.cyl('u', 0, 0.1, 1.63, 0.034, -0.09, 0.06, '#c3c6c9', d, 9, 14); T.cyl('u', 0, 0.1, 1.63, 0.027, 0.06, 0.09, d); T.cyl('u', 0, 0.1, 1.63, 0.012, 0.09, 0.12, '#d3d6d8', '#d3d6d8', 9, 8); T.cyl('u', 0, 0.1, 1.63, 0.018, 0.115, 0.155, '#1c1d1e', '#55595d', 9, 10);
    T.box(-0.07, -0.025, 0.08, 0.12, 1.5, 1.61, d, 11); T.box(-0.025, -0.012, 0.09, 0.11, 1.565, 1.6, r); T.cyl('z', -0.047, 0.1, 0, 0.01, 1.475, 1.5, '#b98046', '#b98046', 9, 8);
    T.solid(-0.25, 0.25, 0, 0.53); T.shade(-0.2, 0.2, 0.08, 0.5);
    return [0, 0.25, 1.1];
  },
  // A laptop open on a fuel map, a blue interface box and the plug for the car's port. o.z: the shelf or bench it is on
  laptop(T, o) {
    const z = (o.z || 0.93) + 0.002, d = '#2a2c30';
    T.box(-0.18, 0.18, 0.08, 0.31, z, z + 0.018, d); T.box(-0.155, 0.155, 0.11, 0.2, z + 0.018, z + 0.02, '#101113', 0); T.box(-0.045, 0.045, 0.225, 0.29, z + 0.018, z + 0.019, '#3c3f44', 0);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) T.box(-0.15 + i * 0.0252, -0.129 + i * 0.0252, 0.113 + j * 0.0215, 0.13 + j * 0.0215, z + 0.02, z + 0.022, '#34373c', 0);
    const S = (u, h, e = 0) => [u, 0.085 - h * 0.3 + e, z + 0.02 + h], n = [0, 0.957, 0.29], H = 0.235;   // the screen, leaning back
    T.quad(S(-0.18, 0), S(0.18, 0), S(0.18, H), S(-0.18, H), n, d); T.quad(S(-0.18, 0, -0.008), S(0.18, 0, -0.008), S(0.18, H, -0.008), S(-0.18, H, -0.008), [0, -0.957, -0.29], '#4a4e54'); T.quad(S(-0.18, H, -0.008), S(0.18, H, -0.008), S(0.18, H), S(-0.18, H), [0, 0, 1], d);
    T.quad(S(-0.168, 0.012, 0.001), S(0.168, 0.012, 0.001), S(0.168, H - 0.01, 0.001), S(-0.168, H - 0.01, 0.001), n, '#10161e', 18); T.quad(S(-0.168, H - 0.026, 0.002), S(0.168, H - 0.026, 0.002), S(0.168, H - 0.01, 0.002), S(-0.168, H - 0.01, 0.002), n, '#2f6fc0', 18);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {   // the map: green and lean where it idles, red where it works
      const t = (i / 8 + j / 6) / 2, c = t < 0.35 ? '#3f9a56' : t < 0.55 ? '#a9b83a' : t < 0.75 ? '#e0a42a' : '#d4492c', u = -0.158 + i * 0.0225, h = 0.022 + j * 0.026;
      T.quad(S(u, h, 0.002), S(u + 0.0205, h, 0.002), S(u + 0.0205, h + 0.023, 0.002), S(u, h + 0.023, 0.002), n, c, 18);
    }
    T.tube([0, 1, 2, 3, 4, 5].map(i => S(0.06 + i * 0.02, 0.03 + 0.15 * Math.sin(i / 5 * 2), 0.004)), 0.0016, '#7fe0ff', 18, 4);
    T.box(0.21, 0.28, 0.16, 0.27, z, z + 0.026, '#1f62b8'); T.tube([[0.18, 0.13, z + 0.01], [0.23, 0.12, z + 0.01], [0.245, 0.16, z + 0.012]], 0.004, '#1c1d1e'); T.ring('z', 0.245, 0.085, z + 0.006, 0.045, 0.005, '#1c1d1e', 3, 11, 12); T.box(0.19, 0.225, 0.285, 0.31, z, z + 0.022, '#1c1d1e', 0); T.tube([[0.245, 0.27, z + 0.012], [0.235, 0.297, z + 0.012], [0.225, 0.297, z + 0.012]], 0.005, '#1c1d1e');
    return [0, 0.2, z + 0.1];
  },
  // A blue MIG welder on its cart: wire feeder and knobs at the front end, a gas bottle strapped behind, gun, clamp, helmet
  weld(T) {
    const b = '#1c58a6', d = '#202225', v = 0.24, st = '#c3c6c9';
    for (const s of [-1, 1]) { T.box(-0.36, 0.42, v + s * 0.15 - 0.012, v + s * 0.15 + 0.012, 0.14, 0.165, d); T.cyl('v', 0.3, 0, 0.11, 0.11, v + s * 0.17 - 0.018, v + s * 0.17 + 0.018, '#1b1b1c', '#242425', 11, 18); T.cyl('v', 0.3, 0, 0.11, 0.055, v + s * 0.17 - 0.021, v + s * 0.17 + 0.021, st, st, 9, 14); T.caster(-0.3, v + s * 0.13, 0.045); T.tube([[-0.34, v + s * 0.13, 0.16], [-0.34, v + s * 0.13, 0.4]], 0.01, d); }
    T.box(-0.36, 0.42, v - 0.16, v + 0.16, 0.165, 0.18, '#33363a'); T.box(-0.36, 0.17, v - 0.15, v + 0.15, 0.39, 0.405, '#33363a'); T.tube([[0.15, v - 0.13, 0.17], [0.15, v - 0.13, 0.4]], 0.01, d); T.tube([[0.15, v + 0.13, 0.17], [0.15, v + 0.13, 0.4]], 0.01, d);
    T.box(-0.3, 0.16, v - 0.115, v + 0.115, 0.41, 0.8, b); T.box(-0.312, -0.3, v - 0.115, v + 0.115, 0.41, 0.8, d); T.box(-0.24, 0.1, v + 0.115, v + 0.118, 0.62, 0.7, '#f1efe8', 0); T.box(-0.21, -0.02, v + 0.118, v + 0.12, 0.645, 0.675, b, 0);
    for (let i = 0; i < 6; i++) T.box(-0.02, 0.1, v + 0.115, v + 0.117, 0.45 + i * 0.022, 0.46 + i * 0.022, '#0e2c55', 0);   // louvers
    for (const z of [0.71, 0.62]) T.cyl('u', 0, v - 0.05, z, 0.026, -0.335, -0.312, '#101113', st, 9, 14); T.box(-0.315, -0.312, v + 0.01, v + 0.085, 0.67, 0.73, '#ff5a34', 18); T.box(-0.318, -0.312, v + 0.03, v + 0.06, 0.59, 0.62, '#c81f1c');
    T.tube([[-0.2, v, 0.8], [-0.18, v, 0.84], [0.06, v, 0.84], [0.08, v, 0.8]], 0.012, d);
    // the gun and its cable, looped over the hook; the ground clamp's cable
    T.box(0.13, 0.165, v + 0.115, v + 0.15, 0.755, 0.77, st);
    T.tube([[-0.312, v, 0.5], [-0.38, v + 0.02, 0.47], [-0.36, v + 0.12, 0.33], [-0.2, v + 0.17, 0.27], [0.02, v + 0.17, 0.32], [0.12, v + 0.15, 0.55], [0.14, v + 0.14, 0.77]], 0.013, '#1b1b1c', 11); T.tube([[0.14, v + 0.14, 0.77], [0.12, v + 0.16, 0.68], [0.1, v + 0.17, 0.62]], 0.017, d); T.tube([[0.1, v + 0.17, 0.62], [0.06, v + 0.175, 0.58]], 0.013, '#b98046');
    T.tube([[-0.312, v - 0.06, 0.47], [-0.36, v - 0.06, 0.38], [-0.34, v + 0.08, 0.24], [-0.2, v + 0.12, 0.2]], 0.01, '#1b1b1c', 11); for (const s of [0.005, 0.03]) T.tube([[-0.2, v + 0.12, 0.19 + s], [-0.08, v + 0.12, 0.18 + s * 1.6]], 0.01, '#b98046');
    T.cyl('z', 0.31, v, 0, 0.088, 0.18, 1.0, '#6f7a80', '#6f7a80', 9, 18); T.cyl('z', 0.31, v, 0, 0.089, 0.88, 1.0, '#2f7a4c', '#2f7a4c', 9, 18); T.cyl('z', 0.31, v, 0, 0.06, 1.0, 1.04, '#2f7a4c', '#2f7a4c', 9, 16); T.cyl('z', 0.31, v, 0, 0.018, 1.04, 1.1, '#c79a3a', '#c79a3a', 9, 10); T.cyl('z', 0.31, v, 0, 0.032, 1.1, 1.115, '#1c1d1e', '#1c1d1e', 9, 12);
    for (const z of [0.5, 0.78]) T.cyl('z', 0.31, v, 0, 0.0905, z, z + 0.012, st, st, 9, 18);   // the chain round it
    T.tube([[0.31, v, 1.07], [0.24, v, 1.07]], 0.013, '#c79a3a'); for (const u of [0.24, 0.29]) T.cyl('v', u, 0, u === 0.24 ? 1.07 : 1.11, 0.026, v + 0.02, v + 0.04, '#c79a3a', '#f4f2ea', 9, 12); T.tube([[0.24, v, 1.06], [0.2, v - 0.06, 0.9], [0.165, v - 0.05, 0.7]], 0.007, '#1b1b1c', 11);
    // the helmet, face to the room
    T.box(-0.27, -0.06, v - 0.09, v + 0.06, 0.845, 1.06, d, 0); T.quad([-0.27, v + 0.06, 1.06], [-0.06, v + 0.06, 1.06], [-0.075, v + 0.1, 0.99], [-0.255, v + 0.1, 0.99], [0, 0.87, 0.5], d); T.box(-0.255, -0.075, v + 0.06, v + 0.1, 0.88, 0.99, d, 9); T.box(-0.225, -0.105, v + 0.1, v + 0.104, 0.915, 0.975, '#2f6b45', 9); T.box(-0.235, -0.095, v + 0.1, v + 0.102, 0.905, 0.985, '#4a4e52', 0);
    T.solid(-0.4, 0.44, 0, 0.44); T.shade(-0.34, 0.4, 0.06, 0.42);
    return [0, 0.25, 0.75];
  },
  // The spray gun, a respirator and a sheet of paint chips on a board; the paint tent rolled up in its bag, its poles
  // and white sheeting with it, and two cans on the floor
  spray(T, o) {   // (o.low: the board lower, under a shelf)
    const st = '#d3d6d8', d = '#26282b', q = o.low ? -0.16 : 0;
    T.box(-0.32, 0.12, 0, 0.018, 1.3 + q, 1.72 + q, {side: '#8a7558', front: '#a08a68'}, 8);
    const u = -0.18, z = 1.5 + q, v = 0.07;   // the gun: cup on top, nozzle to the side, a hose fitting under the grip
    T.box(u - 0.006, u + 0.006, 0.018, 0.08, z - 0.035, z - 0.025, '#8b8f92'); T.tube([[u - 0.05, v, z], [u + 0.045, v, z]], 0.017, st, 9, 10); T.cyl('u', 0, v, z, 0.026, u - 0.085, u - 0.05, '#c79a3a', st, 9, 14); T.tube([[u + 0.03, v, z - 0.005], [u + 0.055, v, z - 0.12]], 0.014, st, 9, 8); T.tube([[u - 0.015, v, z - 0.015], [u + 0.012, v, z - 0.08]], 0.005, d); T.tube([[u + 0.045, v, z], [u + 0.075, v, z]], 0.01, '#c79a3a');
    T.cyl('z', u - 0.015, v, 0, 0.012, z + 0.015, z + 0.045, st, st, 9, 10); T.cyl('z', u - 0.015, v, 0, 0.026, z + 0.045, z + 0.06, d); T.cyl('z', u - 0.015, v, 0, 0.044, z + 0.06, z + 0.155, '#3d5a78', '#1c1d1e', 9, 16);
    const m = 0.02;   // the respirator: a gray face piece, two pink filters, its straps up to a nail
    T.box(m - 0.035, m + 0.035, 0.02, 0.075, 1.43 + q, 1.51 + q, '#7d8286', 11); for (const s of [-1, 1]) { T.cyl('v', m + s * 0.06, 0, 1.45 + q, 0.037, 0.03, 0.065, '#c9869c', '#d79bb0', 0, 14); T.tube([[m + s * 0.03, 0.03, 1.5 + q], [m, 0.025, 1.65 + q]], 0.005, d); }
    ['#c4161c', '#e0b72a', '#1f5fa8', '#2f7a4c', '#f1efe8', '#6a2a7a', '#d8701f', '#26282b'].forEach((c, i) => T.box(-0.08 + (i % 4) * 0.045, -0.042 + (i % 4) * 0.045, 0.018, 0.021, 1.335 + q + (i >> 2) * 0.035, 1.363 + q + (i >> 2) * 0.035, c, 0));
    const x = 0.24, w = 0.15, bag = '#2b4a78';   // the tent's bag, stood on its end
    T.cyl('z', x, w, 0, 0.115, 0, 1.05, bag, '#1d3557', 11, 18); T.cyl('z', x, w, 0, 0.1, 1.05, 1.09, bag, '#1d3557', 11, 18); for (const y of [0.25, 0.8]) T.cyl('z', x, w, 0, 0.1175, y, y + 0.035, '#1c1d1e', '#1c1d1e', 11, 18);
    for (const s of [-0.03, 0.03]) T.tube([[x + s, w + 0.116, 0.27], [x + s, w + 0.15, 0.52], [x + s, w + 0.116, 0.8]], 0.009, '#1c1d1e', 11);
    for (const [a, b, h] of [[-0.05, 0.03, 1.42], [-0.02, -0.05, 1.5], [0.04, -0.03, 1.38], [0.055, 0.035, 1.46], [0, 0.055, 1.34]]) T.tube([[x + a, w + b, 1.05], [x + a * 1.2, w + b * 0.8, h]], 0.011, '#e4e6e4');
    T.cyl('z', x, w, 0, 0.05, 1.09, 1.26, '#f3f5f5', '#dfe4e6', 0, 12);   // the sheeting
    for (const [cu, c] of [[-0.24, '#b3261e'], [-0.05, '#1f4e8c']]) { T.cyl('z', cu, 0.13, 0, 0.082, 0, 0.19, '#c9ccce', '#d8dadc', 9, 18); T.cyl('z', cu, 0.13, 0, 0.0835, 0.035, 0.155, c, c, 9, 18); T.cyl('z', cu, 0.13, 0, 0.062, 0.19, 0.194, '#a9adb0', '#c9ccce', 9, 18); }
    T.solid(-0.34, 0.37, 0, 0.27); T.shade(-0.3, 0.33, 0.04, 0.24);
    return [0, 0.15, 1.2];
  },
  // The engine hoist, folded up to stand against a wall (o.open: set up, its boom out), and the engine stand beside it
  hoist(T, o) {
    const c = '#d8701f', d = '#26282b', st = '#c3c6c9', p = o.open ? 1.45 : 0;
    if (o.open) {
      for (const s of [-1, 1]) { T.box(s * 0.36 - 0.035, s * 0.36 + 0.035, 0.1, p + 0.1, 0.1, 0.17, c); T.caster(s * 0.36, 0.16, 0.045); T.caster(s * 0.36, p + 0.02, 0.045); T.tube([[s * 0.32, 0.18, 0.15], [s * 0.03, 0.18, 0.95]], 0.017, c); }
      T.box(-0.36, 0.36, 0.1, 0.18, 0.1, 0.18, c); T.box(-0.045, 0.045, 0.09, 0.18, 0.18, 1.45, c);
      T.tube([[0, 0.05, 1.43], [0, 0.85, 1.72]], 0.042, c, 9, 4); T.tube([[0, 0.8, 1.7], [0, 1.25, 1.863]], 0.03, d, 9, 4); T.tube([[0, 0.2, 0.62], [0, 0.42, 1.2]], 0.038, d, 9, 12); T.tube([[0, 0.42, 1.2], [0, 0.55, 1.58]], 0.017, st, 9, 10);
      for (let i = 0; i < 9; i++) T.box(i % 2 ? -0.012 : -0.004, i % 2 ? 0.012 : 0.004, 1.226, 1.238, 1.82 - i * 0.036, 1.85 - i * 0.036, st); T.tube([[0, 1.232, 1.52], [0, 1.26, 1.47], [0, 1.24, 1.43], [0, 1.205, 1.45]], 0.011, '#8b2a22');
      T.solid(-0.42, 0.42, 0, 0.3); T.solid(-0.42, -0.3, 0.3, p + 0.12); T.solid(0.3, 0.42, 0.3, p + 0.12); T.shade(-0.38, 0.38, 0.1, 1.5, 0.22);
    } else {
      T.box(-0.27, 0.27, 0.12, 0.19, 0.1, 0.17, c); for (const s of [-1, 1]) {
        T.caster(s * 0.23, 0.13, 0.045); T.caster(s * 0.23, 0.42, 0.045); T.box(s * 0.23 - 0.03, s * 0.23 + 0.03, 0.13, 0.46, 0.1, 0.16, c);
        T.box(s * 0.18 - 0.032, s * 0.18 + 0.032, 0.3, 0.365, 0.17, 1.28, c); T.box(s * 0.18 - 0.036, s * 0.18 + 0.036, 0.296, 0.369, 1.28, 1.3, d); T.caster(s * 0.18, 0.4, 0.035);   // the legs, swung up and pinned
        T.cyl('u', 0, 0.33, 0.24, 0.012, s * 0.18 - 0.05, s * 0.18 + 0.05, st);
      }
      T.box(-0.045, 0.045, 0.1, 0.19, 0.17, 1.5, c); T.box(-0.055, 0.055, 0.09, 0.2, 1.42, 1.52, d);
      T.tube([[0, 0.15, 1.47], [0, 0.46, 0.72]], 0.036, c, 9, 4); T.tube([[0, 0.45, 0.75], [0, 0.5, 0.62]], 0.027, d, 9, 4);   // the boom, let down
      T.tube([[0, 0.21, 0.45], [0, 0.26, 0.85]], 0.034, d, 9, 12); T.tube([[0, 0.26, 0.85], [0, 0.28, 1.08]], 0.015, st, 9, 10); T.tube([[0.05, 0.22, 0.5], [0.12, 0.3, 0.8]], 0.011, st);
      for (let i = 0; i < 6; i++) T.box(i % 2 ? -0.012 : -0.004, i % 2 ? 0.012 : 0.004, 0.496, 0.508, 0.585 - i * 0.034, 0.614 - i * 0.034, st); T.tube([[0, 0.502, 0.42], [0, 0.53, 0.38], [0, 0.505, 0.34], [0, 0.475, 0.36]], 0.011, '#8b2a22');
      T.box(-0.02, 0.02, 0.19, 0.194, 1.1, 1.36, '#f1efe8', 0);
      T.solid(-0.3, 0.3, 0, 0.5); T.shade(-0.26, 0.26, 0.1, 0.46);
    }
    // the stand: a T on casters, a post, and the turning head with its four arms
    const u = o.su || 0.68, g = '#8f2420';
    T.box(u - 0.3, u + 0.3, 0.09, 0.15, 0.08, 0.14, g); T.box(u - 0.03, u + 0.03, 0.15, 0.48, 0.08, 0.14, g); for (const s of [-1, 1]) T.caster(u + s * 0.27, 0.12, 0.035); T.caster(u, 0.45, 0.035);
    T.box(u - 0.035, u + 0.035, 0.09, 0.16, 0.14, 0.86, g); T.tube([[u, 0.15, 0.5], [u, 0.42, 0.14]], 0.018, g); T.cyl('v', u, 0, 0.84, 0.05, 0.07, 0.24, g, st, 9, 16); T.cyl('v', u, 0, 0.84, 0.095, 0.24, 0.255, '#3a3d40', '#4d5154', 9, 18);
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { T.tube([[u + a * 0.05, 0.262, 0.84 + b * 0.05], [u + a * 0.14, 0.262, 0.84 + b * 0.13]], 0.013, st, 9, 4); T.cyl('v', u + a * 0.14, 0, 0.84 + b * 0.13, 0.02, 0.25, 0.34, st, '#3a3d40', 9, 10); }
    T.tube([[u - 0.16, 0.1, 0.93], [u + 0.16, 0.1, 0.93]], 0.011, st); T.tube([[u, 0.1, 0.86], [u, 0.1, 0.93]], 0.014, st);
    T.solid(u - 0.32, u + 0.32, 0, 0.5); T.shade(u - 0.28, u + 0.28, 0.08, 0.5, 0.28);
    return [0.2, 0.25, 0.9];
  }
};

// ---- Where they stand: [wall, the middle along it, options]. bal: the balancer's own [wall, middle]; on: the wall is not
// the room's (an inside one). has: furniture the garage already came with that is this tool, [x, y, z] to point at
const S3_GT_AT = {
  storage: {L: 7.2, W: 10, at: {hand: ['L', 3.42], jack: ['L', 3.42], laptop: ['L', 3.75], air: ['L', 4.62], tire: ['F', 6.83, {bal: ['F', 0.34]}], spray: ['B', 3.6], hoist: ['R', 6.4], weld: ['R', 7.95]}},
  unit4: {L: 14.4, W: 10, at: {hand: ['L', 3.5], jack: ['L', 3.5], laptop: ['L', 3.83], air: ['L', 4.75], tire: ['F', 0.5, {bal: ['F', 13.8]}], spray: ['L', 5.55], weld: ['R', 3.5], hoist: ['R', 4.7]}},
  bay: {L: 21, W: 13, at: {laptop: ['L', 6.4, {z: 0.94}], tire: ['F', 13.5, {bal: ['F', 14.3]}], hoist: ['F', 15.35, {open: true, su: 0.85}], weld: ['B', 4.1], spray: ['B', 5.2]},
    has: {hand: [0.4, 4.6, 1.5], jack: [7.5, 7.6, 0.2], air: [20.5, 12.4, 1.1]}},
  house: {L: 15, W: 9, at: {hand: ['R', 2.3], jack: ['R', 2.3], laptop: ['R', 2.63], weld: ['R', 3.75], hoist: ['R', 4.7], air: ['L', 4.72, {on: 5.12}], tire: ['L', 5.6, {on: 5.12, bal: ['L', 6.4]}], spray: ['L', 7.35, {on: 5.12, low: true}]}},
  ware: {L: 34, W: 22, own: true, at: {laptop: ['L', 8.2, {z: 0.94}], weld: ['F', 11.45]},
    has: {hand: [0.4, 5.2, 1.5], jack: [8.4, 11, 0.2], tire: [0.55, 15.9, 1], air: [0.5, 14.7, 1.1], spray: [3.4, 17.6, 1.4], hoist: [9.2, 14.2, 1]}}
};
// Into a room just built (R: its mesh M, shadows S, obst and spots). The tools' spots give way to anything you can use
// (gwAim, 407)
function s3GtPut(id, R) {
  const G = S3_GT_AT[id], own = CAREER.tools || ['hand'];
  if (!G) return R;
  const spot = (t, x, y, z) => { const q = s3Tool(t); R.spots.push({x, y, z, r: 2.3, ang: 0.3, kind: 'tool', lines: [[q.name, '#e8e6e0', 18], [q.what, '#b8b4aa', 14]]}); };
  for (const t in G.has || {}) spot(t, ...G.has[t]);
  for (const t in G.at) {
    if (!own.includes(t) && !G.own) continue;   // (the warehouse came with its welder and laptop)
    const [wall, c, o = {}] = G.at[t], at = w => o.on ?? {L: 0, F: 0, R: G.L, B: G.W}[w], T = s3GtFrame(R, wall, c, at(wall));
    const p = T.P(...S3_GT[t](T, o.bal ? Object.assign({}, o, {bal: s3GtFrame(R, ...o.bal, at(o.bal[0]))}) : o));
    spot(t, ...p);
    if (o.bal) spot(t, ...s3GtFrame(R, ...o.bal, at(o.bal[0])).P(0, 0.3, 0.9));
  }
  return R;
}
