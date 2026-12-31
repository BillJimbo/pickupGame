/* ---------- Old Notch Road up close: a smooth edge and its guard rails ---------- */
// The user: "make the guardrail on old notch road one of the ones with wood and metal like the image shown, and also
// smooth out the edges of the road as they are currently jagged". The road itself (NOTCH_ROUTE, SEGS), where the rails
// stand and what they do to a car (080) are as they were, so saved ghosts stay valid; this is only how they are drawn.
//
// The route is a point every 6 m joined by straight pieces, which showed as corners in the lines and edges of a tight
// bend. smoothRoad gives each piece the curve through its neighbors (Catmull-Rom, at most 17 cm off the straight piece),
// and the ground's painter (160, and 360 in the open world) measures from that.
function smoothRoad(segs) {
  if (!segs.length || segs[0].sub) return segs;   // (SEGS is refilled in place: the mark is on its pieces, not on the list)
  const N = 6;
  segs.forEach((g, i) => {
    const a = segs[i - 1], b = segs[i + 1];
    g.pv = a || null; g.nx = b || null;
    g.cr = [a ? [a.ax, a.ay] : [2 * g.ax - g.bx, 2 * g.ay - g.by], [g.ax, g.ay], [g.bx, g.by], b ? [b.bx, b.by] : [2 * g.bx - g.ax, 2 * g.by - g.ay]];
    g.sub = [];
    let p = [g.ax, g.ay];
    for (let k = 1; k <= N; k++) { const q = crAt(g.cr, k / N), len = Math.hypot(q.x - p[0], q.y - p[1]) || 1e-6; g.sub.push({ax: p[0], ay: p[1], dx: (q.x - p[0]) / len, dy: (q.y - p[1]) / len, len}); p = [q.x, q.y]; }
  });
  return segs;
}
// A spot on a piece's curve, t from 0 to 1, and which way the road runs there
function crAt(c, t) {
  const f = k => 0.5 * (2 * c[1][k] + (c[2][k] - c[0][k]) * t + (2 * c[0][k] - 5 * c[1][k] + 4 * c[2][k] - c[3][k]) * t * t + (3 * c[1][k] - c[0][k] - 3 * c[2][k] + c[3][k]) * t * t * t);
  const g = k => 0.5 * (c[2][k] - c[0][k] + 2 * (2 * c[0][k] - 5 * c[1][k] + 4 * c[2][k] - c[3][k]) * t + 3 * (3 * c[1][k] - c[0][k] - 3 * c[2][k] + c[3][k]) * t * t);
  const dx = g(0), dy = g(1), n = Math.hypot(dx, dy) || 1;
  return {x: f(0), y: f(1), dx: dx / n, dy: dy / n};
}
// How far a spot is from the smooth center line, right of it over 0, given the straight piece nearest to it
function smoothOff(g, x, y) {
  let b = 1e18, side = 1;
  for (const q of [g.pv, g, g.nx]) if (q) for (const s of q.sub) {
    const px = x - s.ax, py = y - s.ay, t = Math.max(0, Math.min(s.len, px * s.dx + py * s.dy)), ex = px - s.dx * t, ey = py - s.dy * t, d = ex * ex + ey * ey;
    if (d < b) { b = d; side = py * s.dx - px * s.dy >= 0 ? 1 : -1; }
  }
  return side * Math.sqrt(b);
}
// The road at u meters along it, on the smooth line
function smoothPointAt(u) {
  smoothRoad(SEGS);
  let lo = 0, hi = SEGS.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (u <= SEGS[m].u0 + SEGS[m].len) hi = m; else lo = m + 1; }
  const g = SEGS[lo];
  return crAt(g.cr, clamp((u - g.u0) / g.len, 0, 1));
}

// ---- The guard rails: a blue-gray W-beam bolted to chunky, weathered wooden posts, from the user's photo. Baked with the
// trees near you (glsBuild files them in the same cells), in 4 m pieces that share their ends, so a run is one unbroken
// ribbon round a bend. Each end of a run turns away from the road. Classic draws them as boxes (addNotchItems, 080).
// The beam's section, from the top: how far it stands out toward the road, and its height
const RAIL_W = [[0, 0.775], [0.075, 0.735], [0.08, 0.675], [0.005, 0.635], [0.005, 0.595], [0.08, 0.555], [0.075, 0.495], [0, 0.455]];
const RAIL_STEEL = [128, 145, 160], RAIL_WOODS = [[156, 92, 50], [142, 80, 42], [166, 104, 60], [130, 78, 46]];
// The pieces, in the world's own coordinates (the frame the trees are in)
function notchRailPieces() {
  const P = notchRails().pieces, out = [], at = (u, o, e) => {
    const q = smoothPointAt(u), a = CFG.RW + RAIL_GAP + 0.7 * e * e, nx = -q.dy * o, ny = q.dx * o, x = q.x + nx * a, y = q.y + ny * a;
    const px = x + nx * 0.3, py = y + ny * 0.3;
    return {x: x + GOX, y: y + GOY, z: elev(q.x + nx * (CFG.RW + 0.3), q.y + ny * (CFG.RW + 0.3)), zp: elev(px, py), nx, ny, dx: q.dx, dy: q.dy};
  };
  for (let i = 0; i < P.length; i++) {
    const q = P[i], first = !P[i - 1] || P[i - 1].o !== q.o || P[i - 1].u !== q.u - 4, last = !P[i + 1] || P[i + 1].o !== q.o || P[i + 1].u !== q.u + 4;
    const e = k => Math.max(first ? 1 - k / 2 : 0, last ? k / 2 - 1 : 0);   // (0 along the run, 1 at its very end)
    const p = [0, 1, 2, 3, 4].map(k => at(q.u + k, q.o, e(k)));
    out.push({kind: 'rail', cx: p[2].x, cy: p[2].y, p, first, last, n: i});
  }
  return out;
}
const RAIL_Q = new Float64Array(12);
function glsRail(B, t, low) {
  const Q = RAIL_Q, S3 = RAIL_STEEL, nearK = low ? 2 : 1;
  B.obj(t.cx, t.cy, low ? 120 : 200);
  const quad = (a, b, c, d, r, g, bl) => { Q.set(a, 0); Q.set(b, 3); Q.set(c, 6); Q.set(d, 9); B.polyN(Q, 4, r, g, bl); };
  const pt = (p, v, z) => [p.x - p.nx * v, p.y - p.ny * v, p.z + z];   // (v: toward the road)
  for (let k = 0; k < 4; k += nearK) {
    const a = t.p[k], b = t.p[k + nearK];
    for (let i = 0; i < RAIL_W.length - 1; i++) {
      const [v0, z0] = RAIL_W[i], [v1, z1] = RAIL_W[i + 1], n = Math.hypot(v1 - v0, z0 - z1), up = (v1 - v0) / n, out = (z0 - z1) / n;   // (which way the strip looks: up, and out to the road)
      const l = 0.6 + 0.3 * up + 0.24 * Math.max(0, out * -(a.nx * SUN_V[0] + a.ny * SUN_V[1])) - (i === 3 ? 0.12 : 0);
      quad(pt(a, v0, z0), pt(b, v0, z0), pt(b, v1, z1), pt(a, v1, z1), S3[0] * l, S3[1] * l, S3[2] * l);
    }
  }
  // the end of a run: a flat plate rounded away from the road
  for (const [on, p, s] of [[t.first, t.p[0], -1], [t.last, t.p[4], 1]]) if (on) {
    const m = {x: p.x + p.dx * s * 0.28 + p.nx * 0.1, y: p.y + p.dy * s * 0.28 + p.ny * 0.1, z: p.z, nx: p.nx, ny: p.ny};
    quad(pt(p, 0.02, 0.79), pt(m, 0.02, 0.77), pt(m, 0.02, 0.46), pt(p, 0.02, 0.44), S3[0] * 0.78, S3[1] * 0.78, S3[2] * 0.78);
  }
  // The posts, 2 m apart: a block between the beam and the post, both square timber, no two quite alike
  for (const k of t.last ? [0, 2, 4] : [0, 2]) {
    const p = t.p[k], h = Math.sin(t.cx * 7.13 + t.cy * 3.7 + k * 2.1) * 4375.85, r = h - Math.floor(h), W = RAIL_WOODS[Math.floor(r * 4)], top = 0.8 + 0.05 * (r * 7 % 1), zb = Math.min(p.zp, p.z) - p.z - 0.15;
    const c = (u, v, z) => [p.x + p.dx * u + p.nx * v, p.y + p.dy * u + p.ny * v, p.z + z];
    const timber = (u0, u1, v0, v1, z0, z1, m, n, back) => {
      const face = (ax, av, bx, bv, nx, ny, N) => {   // (its grain: upright strips, each a shade of its own, on the faces that show)
        const l = (0.62 + 0.42 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1])) * m; if (low) N = Math.min(N, 1);
        for (let i = 0; i < N; i++) {
          const f = i / N, g = (i + 1) / N, s = l * (low ? 1 : 0.9 + 0.2 * ((r * 13 + i * 0.37 + av * 3) % 1));
          quad(c(ax + (bx - ax) * f, av + (bv - av) * f, z0), c(ax + (bx - ax) * g, av + (bv - av) * g, z0), c(ax + (bx - ax) * g, av + (bv - av) * g, z1), c(ax + (bx - ax) * f, av + (bv - av) * f, z1), W[0] * s, W[1] * s, W[2] * s);
        }
      };
      face(u0, v0, u1, v0, -p.nx, -p.ny, 1); face(u0, v1, u1, v1, p.nx, p.ny, back); face(u0, v0, u0, v1, -p.dx, -p.dy, n); face(u1, v0, u1, v1, p.dx, p.dy, n);
      const l = 1.04 * m; quad(c(u0, v0, z1), c(u1, v0, z1), c(u1, v1, z1), c(u0, v1, z1), W[0] * l * 0.94, W[1] * l, W[2] * l * 1.12);   // (the cut top, grayer)
    };
    timber(-0.1, 0.1, 0.01, 0.17, 0.42, top - 0.02, 0.92, 2, 0);   // (its back is against the post)
    timber(-0.1, 0.1, 0.18, 0.4, zb, top, 1, 3, 2);
    if (low) continue;
    const q = (u, z, v) => pt({x: p.x + p.dx * u, y: p.y + p.dy * u, z: p.z, nx: p.nx, ny: p.ny}, v, z);
    if (k === 0 && t.n % 3 === 0) quad(q(-0.05, 0.64, 0.05), q(0.05, 0.64, 0.05), q(0.05, 0.59, 0.05), q(-0.05, 0.59, 0.05), 226, 206, 140);   // a reflector in the valley of every sixth post
    else quad(q(-0.02, 0.632, 0.02), q(0.02, 0.632, 0.02), q(0.02, 0.598, 0.02), q(-0.02, 0.598, 0.02), 74, 82, 90);   // the bolt
  }
}
