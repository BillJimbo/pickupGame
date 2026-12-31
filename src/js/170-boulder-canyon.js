/* ---------- Boulder Canyon ---------- */
// The rock-crawling trail ('trail'): a long loop of narrow dirt (CFG.RW 3.4) through red canyon country. Three things make
// it hard. Giant boulders stand in the road itself, leaving gaps not much wider than a car, and hitting one stops you
// dead (trailStep: solid, with two circles for the car). Rivers cross it again and again: the road is a shallow ford
// (TRAIL_FORD deep) marked by orange stakes, and either side the channel drops away; past a car's wading depth (wadeOf)
// the water floods the intake and the engine is finished, though a snorkel laughs at it. And rock ledges climb steeply
// out of the road, where low range earns its keep. The heights are one grid (trailHeights), built once and read by elev.
let TRAIL_H = null, TRAIL_D = null;
function trailHeights() {
  // The route as evenly spaced points, with the distance along it
  const pts = [], n0 = TRAIL_ROUTE.length;
  let u = 0;
  for (let i = 0; i < n0; i++) { const a = TRAIL_ROUTE[i], b = TRAIL_ROUTE[(i + 1) % n0], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(1, Math.round(l / 2)); for (let k = 0; k < s; k++) { pts.push([a[0] + (b[0] - a[0]) * k / s, a[1] + (b[1] - a[1]) * k / s, u + l * k / s]); } u += l; }
  const L = u, n = pts.length;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const G = {x0: Math.floor(x0 - 260), y0: Math.floor(y0 - 260)}; G.w = Math.ceil(x1 - x0 + 520); G.h = Math.ceil(y1 - y0 + 520);
  const hills = (x, y) => Math.max(TRAIL_ZW + 1.4, 15 + 12 * Math.sin(x / 190 + 0.6) * Math.cos(y / 170) + 6 * Math.sin(x / 73 - y / 91 + 1.7) + 2.2 * Math.sin(x / 23 + y / 31));
  // The rivers: how far each cell is from the nearest channel, as a share of that channel's half width
  const riv = new Float32Array(G.w * G.h).fill(9), mid = [];
  for (const R of TRAIL_RIVERS) {
    const w = R.w;
    for (let i = 0; i < R.pts.length - 1; i++) {
      const a = R.pts[i], b = R.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.ceil(l / 3);
      for (let k = 0; k <= s; k++) {
        const x = a[0] + (b[0] - a[0]) * k / s, y = a[1] + (b[1] - a[1]) * k / s, r = w + 12;
        mid.push([x, y, w]);
        for (let j = Math.max(0, Math.floor(y - r - G.y0)); j <= Math.min(G.h - 1, Math.ceil(y + r - G.y0)); j++) for (let e = Math.max(0, Math.floor(x - r - G.x0)); e <= Math.min(G.w - 1, Math.ceil(x + r - G.x0)); e++) {
          const q = Math.hypot(G.x0 + e - x, G.y0 + j - y) / w, o = j * G.w + e;
          if (q < riv[o]) riv[o] = q;
        }
      }
    }
  }
  const inRiver = p => { const e = Math.round(p[0] - G.x0), j = Math.round(p[1] - G.y0); return e >= 0 && j >= 0 && e < G.w && j < G.h && riv[j * G.w + e] < 1.15; };
  // The road's height: the hills smoothed along it, forced down to the ford at every river, with its grade held back
  let prof = pts.map(p => hills(p[0], p[1]));
  for (let pass = 0; pass < 2; pass++) { const P = prof.slice(), W = 22; prof = prof.map((_, i) => { let a = 0; for (let k = -W; k <= W; k += 2) a += P[(i + k + n) % n]; return a / (W + 1); }); }
  const anchor = pts.map(inRiver), fordZ = TRAIL_ZW - TRAIL_FORD;
  for (let i = 0; i < n; i++) if (anchor[i]) prof[i] = fordZ;
  const g = 0.19 * 2;   // (a 19% grade at most, over the 2 m between points)
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n * 2; i++) { const a = i % n, b = (i + 1) % n; if (!anchor[b]) prof[b] = clamp(prof[b], prof[a] - g, prof[a] + g); }
    for (let i = n * 2; i > 0; i--) { const a = i % n, b = (i - 1 + n) % n; if (!anchor[b]) prof[b] = clamp(prof[b], prof[a] - g, prof[a] + g); }
  }
  // Round off the corners the grade limit leaves, so an ordinary crest does not throw a car (the fords' own level is kept)
  for (let pass = 0; pass < 3; pass++) { const P = prof.slice(); for (let i = 0; i < n; i++) { if (anchor[i]) continue; let a = 0; for (let k = -4; k <= 4; k++) a += P[(i + k + n) % n]; prof[i] = a / 9; } }
  // The rock ledges: a steep slab climbing from the road, a flat top and a drop back down. Kept clear of the fords.
  const steps = [];
  for (const [f, up, len] of [[0.075, 1.9, 6], [0.2, 2.4, 7], [0.335, 2.8, 8], [0.47, 2.2, 6], [0.585, 3.2, 8.5], [0.72, 2.6, 7], [0.86, 3.4, 9]]) {
    let i0 = Math.floor(f * n);
    while (anchor.slice(i0, i0 + 30).some(Boolean)) i0 = (i0 + 20) % n;
    const up0 = Math.round(len / 2), flat = 7, dn = Math.round(len * 0.6);
    for (let k = 0; k <= up0 + flat + dn; k++) { const z = k <= up0 ? up * k / up0 : k <= up0 + flat ? up : up * (1 - (k - up0 - flat) / dn); prof[(i0 + k) % n] += z; }
    steps.push([pts[i0][2], pts[(i0 + up0 + flat + dn) % n][2]]);
  }
  // The jumps: a ramp up to a lip, then the road falls away sharply. Fast enough and you fly. Clear of fords and ledges.
  const jumps = [];
  for (const [f, up] of [[0.135, 1.5], [0.4, 2], [0.53, 1.6], [0.79, 2.3]]) {
    let i0 = Math.floor(f * n);
    const clear = i => !anchor.slice(i, i + 30).some(Boolean) && !steps.some(([a, b]) => Math.abs(pts[i][2] - a) < 90 || Math.abs(pts[i][2] - b) < 90);
    let guard = 0; while (!clear(i0) && guard++ < 40) i0 = (i0 + 20) % n;
    const run = 6, drop = 3;   // (12 m up, 6 m down: 2 m apart)
    for (let k = 0; k <= run + drop; k++) { const z = k <= run ? up * k / run : up * (1 - (k - run) / drop); prof[(i0 + k) % n] += z; }
    jumps.push([pts[i0][2], pts[(i0 + run + drop) % n][2]]);
  }
  G.jumps = jumps;
  // Stamp the road into the grid, nearest point wins
  const near = new Float32Array(G.w * G.h).fill(1e9), road = new Float32Array(G.w * G.h), Rr = TRAIL_RW + 22;
  for (let i = 0; i < n; i++) {
    // (the height along this piece of road, not just its first point's: that left a stair step every 2 m)
    const [x, y] = pts[i], b = pts[(i + 1) % n], z = prof[i], z2 = prof[(i + 1) % n], sx = b[0] - x, sy = b[1] - y, sl = sx * sx + sy * sy || 1;
    for (let j = Math.max(0, Math.floor(y - Rr - G.y0)); j <= Math.min(G.h - 1, Math.ceil(y + Rr - G.y0)); j++) for (let e = Math.max(0, Math.floor(x - Rr - G.x0)); e <= Math.min(G.w - 1, Math.ceil(x + Rr - G.x0)); e++) {
      const px = G.x0 + e - x, py = G.y0 + j - y, t = clamp((px * sx + py * sy) / sl, 0, 1), d = Math.hypot(px - sx * t, py - sy * t), o = j * G.w + e;
      if (d < near[o]) { near[o] = d; road[o] = z + (z2 - z) * t; }
    }
  }
  // Everything together: the hills, cut by the channels, blended into the road (tightly beside a river, so the deep water
  // comes right up to the ford's edge). Everything but a channel stays above the water.
  G.d = new Float32Array(G.w * G.h);
  for (let j = 0; j < G.h; j++) for (let e = 0; e < G.w; e++) {
    const o = j * G.w + e, x = G.x0 + e, y = G.y0 + j, q = riv[o], T = hills(x, y), bank = smooth01(1.75, 0.95, q);
    const bed = TRAIL_ZW - 1.7 * Math.max(0, 1 - q * q) + Math.max(0, q - 1) * 3;
    const hr = T + (bed - T) * bank, nr = near[o];
    let z = hr;
    if (nr < Rr) { const b = 14 + (3 - 14) * bank, f = smooth01(TRAIL_RW + 1.2 + b, TRAIL_RW + 1.2, nr); z = hr + (road[o] - hr) * f; }
    G.d[o] = z;
  }
  G.riv = riv; G.prof = prof; G.pts = pts; G.steps = steps; G.anchor = anchor; G.len = L;
  return G;
}
function trailElev(x, y) {
  const H = TRAIL_H || (TRAIL_H = trailHeights()), fx = x - H.x0, fy = y - H.y0, i = Math.floor(fx), j = Math.floor(fy);
  if (i < 0 || j < 0 || i >= H.w - 1 || j >= H.h - 1) return TRAIL_ZW + 8;
  const a = fx - i, b = fy - j, o = j * H.w + i, d = H.d;
  return (d[o] * (1 - a) + d[o + 1] * a) * (1 - b) + (d[o + H.w] * (1 - a) + d[o + H.w + 1] * a) * b;
}
// The colors of the canyon: bands of red rock and sand by height, sage scrub, gravel at the water, and a dark bed under it
function trailGround(x, y, sf) {
  const h = trailElev(x, y);
  if (sf === 20) { const v = 118 + 16 * Math.sin(x * 1.3 + y * 0.9); return [v * 1.2, v * 0.92, v * 0.74]; }   // a rock ledge
  if (h < TRAIL_ZW - 0.05) { const k = clamp((TRAIL_ZW - h) / 1.7, 0, 1); return [96 - 52 * k, 90 - 40 * k, 72 - 24 * k]; }   // under the water
  if (sf === 6 || sf === 7) { const v = sf === 7 ? 0.82 : 1, w = 8 * Math.sin(x * 0.8 + y * 0.6); return [(158 + w) * v, (120 + w) * v, (84 + w * 0.7) * v]; }
  if (h < TRAIL_ZW + 0.9) return [156, 140, 112];   // the gravel banks
  const band = Math.sin(h * 1.15 + x / 180) * 0.5 + 0.5, sage = Math.max(0, Math.sin(x / 17 + y / 23) * Math.sin(x / 41 - y / 29) - 0.25) * 1.2;
  const r = 182 - 38 * band, g = 132 - 40 * band, b = 92 - 26 * band;
  return [r + (112 - r) * sage, g + (120 - g) * sage, b + (78 - b) * sage];
}
// A boulder: stacked rings of lumpy sides, lit by the sun, sunk a little into the ground. Kept as polygons for either renderer.
function trailRockPolys(R, rnd, low) {
  const n = low ? 5 : 7, base = (isOffMap() ? offElev(R.x, R.y) : trailElev(R.x, R.y)) - 0.5, rings = [[0, 1], [0.3, 1.02], [0.62, 0.84], [0.86, 0.52], [1, 0.16]], rad = Array.from({length: n}, () => 0.82 + rnd() * 0.36);
  const P = (k, i) => { const a = R.rot + i / n * 6.2832, q = rings[k][1] * R.r * rad[(i + k) % n]; return [R.x + Math.cos(a) * q, R.y + Math.sin(a) * q, base + rings[k][0] * (R.h + 0.5)]; };
  const out = [], rgb = R.rgb;
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = R.rot + (i + 0.5) / n * 6.2832, nx = Math.cos(a), ny = Math.sin(a), l = (0.52 + 0.48 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1])) * (0.86 + k * 0.1), j = (i + 1) % n;
    out.push({pts: [P(k, i), P(k, j), P(k + 1, j), P(k + 1, i)], col: rgbS(rgb[0] * l, rgb[1] * l, rgb[2] * l), nx, ny});
  }
  out.push({pts: Array.from({length: n}, (_, i) => P(4, i)), col: rgbS(rgb[0] * 1.1, rgb[1] * 1.1, rgb[2] * 1.1)});
  return out;
}
const TRAIL_ROCKS_RGB = [[150, 96, 68], [128, 84, 62], [166, 122, 86], [112, 92, 80], [140, 104, 84]];
function trailData() {
  if (TRAIL_D) return TRAIL_D;
  const H = TRAIL_H || (TRAIL_H = trailHeights()), rnd = seeded(4242), L = ROUTE_LEN, W = TRAIL_RW, rocks = [], stakes = [], water = [], grid = new Map(), road = [], low = LOWG();
  const onLedge = u => H.steps.concat(H.jumps).some(([a, b]) => { const m = ((u - a) % L + L) % L; return m < ((b - a + L) % L) + 8 || m > L - 8; });
  const inWater = u => { const p = pointAt(((u % L) + L) % L); return trailElev(p.x, p.y) < TRAIL_ZW + 0.05; };
  const add = (x, y, r, h) => {
    const R = {x, y, r, h, rot: rnd() * 6.28, rgb: TRAIL_ROCKS_RGB[Math.floor(rnd() * 5)]};
    R.polys = trailRockPolys(R, rnd, low);
    rocks.push(R);
    const c = Math.ceil((r + 2) / 16);
    for (let a = -c; a <= c; a++) for (let b = -c; b <= c; b++) { const k = (Math.floor(x / 16) + a) + ',' + (Math.floor(y / 16) + b); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(R); }
    return R;
  };
  const at = (u, o, r, h) => { const p = roadside(((u % L) + L) % L, o); road.push({u: ((u % L) + L) % L, lat: o, w: r, L: r * 2}); return add(p.x, p.y, r, h); };   // (road: what stands in it, for the racers: 175)
  // The ones in the way. Every so often: one giant from a side leaving a gap, a slalom of two from opposite sides, or a
  // narrows with a rock each side. The gap is never under 3.2 m. None on a ledge, nor just past the start.
  let side = 1, kind = 0;
  for (let u = 110; u < L - 90;) {
    if (onLedge(u) || onLedge(u + 40) || inWater(u) || inWater(u + 30)) { u += 12; continue; }
    const k = kind++ % 4, r = 2.5 + rnd() * 1.4;
    if (k === 0 || k === 2) {   // a slalom
      at(u, side * (W + r - 3.1), r, r * (1.2 + rnd() * 0.6));
      at(u + 24 + rnd() * 8, -side * (W + r - 3.1), 2.3 + rnd() * 1.4, r * (1.1 + rnd() * 0.6));
      u += 36;
    } else if (k === 1) {       // a giant, half across the road
      const g = 5.5 + rnd() * 3.5; at(u, side * (W + g - 3.2), g, g * (1.3 + rnd() * 0.7));
      side = -side; u += 14;
    } else {                    // the narrows: 3.2 m between two rocks
      const off = (rnd() - 0.5) * 1.6, a = 2.6 + rnd(), b = 2.6 + rnd();
      at(u, off + 1.6 + a, a, a * 1.4); at(u + 1.5, off - 1.6 - b, b, b * 1.4);
      u += 10;
    }
    side = -side; u += 60 + rnd() * 70;
  }
  // The rivers: a rock in nearly every ford, and orange stakes down both edges of the shallow line
  const crossed = [];
  for (let u = 0, on = false; u < L; u += 2) { const w = inWater(u); if (w && !on) crossed.push(u); on = w; }
  crossed.forEach((c, i) => {
    let e = c; while (inWater(e) && e < c + 200) e += 2;
    for (let s = c - 3; s <= e + 3; s += 7) for (const sd of [-1, 1]) { const p = roadside(((s % L) + L) % L, sd * (W + 0.2)); stakes.push({x: p.x, y: p.y}); }
    if (e - c > 10 && i % 5 !== 4) at((c + e) / 2, (i % 2 ? 1 : -1) * 1.7, 1.25, 1.5);
  });
  // Rocks lining the trail, close enough that you cannot just wander off it
  for (const sd of [-1, 1]) for (let u = 40; u < L - 20; u += 7 + rnd() * 13) {
    if (inWater(u)) continue;
    const r = 0.8 + Math.pow(rnd(), 2) * 2.6, p = roadside(u, sd * (W + 0.9 + r * 0.75 + rnd() * 4));
    add(p.x, p.y, r, r * (0.9 + rnd() * 0.9));
  }
  // Giant towers standing about the canyon, well off the road
  for (let k = 0; k < 500 && rocks.length < 1400; k++) {
    const x = H.x0 + 40 + rnd() * (H.w - 80), y = H.y0 + 40 + rnd() * (H.h - 80), r = 9 + rnd() * rnd() * 18;
    if (distToRoad(x, y) < W + r + 10 || trailElev(x, y) < TRAIL_ZW + 1.5) continue;
    if (rocks.length > 60 && rnd() < 0.86) continue;
    add(x, y, r, r * (1 + rnd() * 1.5));
  }
  // The water: flat strips down each channel, with the current for its ripples
  for (const R of TRAIL_RIVERS) for (let i = 0; i < R.pts.length - 1; i++) {
    const a = R.pts[i], b = R.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, s = Math.ceil(l / 14), w = R.w * 1.25;
    for (let k = 0; k < s; k++) {
      const t0 = l * k / s, t1 = l * (k + 1) / s + 1.5, nx = -dy, ny = dx, Q = (t, o) => [a[0] + dx * t + nx * o, a[1] + dy * t + ny * o, TRAIL_ZW];
      water.push({x: a[0] + dx * (t0 + t1) / 2, y: a[1] + dy * (t0 + t1) / 2, dx, dy, w, pts: [Q(t0, -w), Q(t1, -w), Q(t1, w), Q(t0, w)]});
    }
  }
  TRAIL_D = {rocks, stakes, water, grid, road, crossings: crossed.length};
  return TRAIL_D;
}
// How deep a car can wade before water reaches its intake. A snorkel (a car's own wade figure) goes far deeper.
const wadeOf = () => CFG.wade || (CFG.horse ? 1.4 : clamp(0.25 + (CFG.cgH || 0.5) * 0.9, 0.45, 1));
// What the water does as you drive through it: a splash on the way in, then bow waves off the front wheels, rooster tails off
// the rear and a mist hanging over it all, growing with speed and depth. Drops arc up and die on the water (p.floor).
function splashDrops(n, x, y, z0, depth, ang, spread, sp, vUp) {
  for (let k = 0; k < n && DUST.length < 560; k++) {
    const a = ang + (Math.random() - 0.5) * spread, s = sp * (0.35 + Math.random() * 0.9);
    DUST.push({x: x + (Math.random() - 0.5) * 0.3, y: y + (Math.random() - 0.5) * 0.3, z: z0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: vUp * (0.45 + Math.random() * 0.8), life: 0.9 + Math.random() * 0.5, col: Math.random() < 0.7 ? '226,238,243' : '186,214,224', a: 0.95, sz: 0.05 + Math.random() * 0.1, grav: true, floor: depth});
  }
}
function splashMist(n, x, y, z0, vx, vy) {
  for (let k = 0; k < n && DUST.length < 560; k++) DUST.push({x: x + (Math.random() - 0.5) * 0.6, y: y + (Math.random() - 0.5) * 0.6, z: z0, vx: vx + (Math.random() - 0.5) * 1.4, vy: vy + (Math.random() - 0.5) * 1.4, vz: 0.5 + Math.random() * 1.1, life: 0.75, col: '222,233,238', a: 0.2, grow: 1.3});
}
function bigSplash(a, depth) {
  sfx('splash', a);
  const c = Math.cos(S.h), s = Math.sin(S.h), n = Math.round(14 + a * 46);
  for (let k = 0; k < n; k++) splashDrops(1, S.x + c * (Math.random() - 0.5) * 3, S.y + s * (Math.random() - 0.5) * 3, depth + 0.1, depth, Math.random() * 6.28, 0.6, 1.5 + a * 4.5, 3 + a * 6);
  splashMist(Math.round(4 + a * 14), S.x, S.y, depth + 0.2, S.v * c * 0.3, S.v * s * 0.3);
}
function splashStep(dt, depth) {
  const v = Math.abs(S.v), sign = S.v >= 0 ? 1 : -1, c = Math.cos(S.h), s = Math.sin(S.h);
  if (!S.inWater) { S.inWater = true; if (v > 1 && S.hz < 0.5) bigSplash(clamp(v / 14, 0.2, 1) * clamp(depth / 0.3, 0.5, 1), depth); }
  if (v < 1.2 || S.hz > 0.1) return;
  S.splT = (S.splT || 0) - dt;
  if (S.splT > 0) return;
  S.splT = 0.024;
  const k = clamp(v / 12, 0.15, 1.3), wetK = clamp(depth / 0.35, 0.5, 1.4), fr = 1.5 * sign, re = -1.5 * sign, fan = S.h + (sign < 0 ? Math.PI : 0), track = 0.9;
  for (const side of [-1, 1]) {
    // A bow wave thrown out sideways and forward from each front wheel
    const fx = S.x + c * fr - s * side * track, fy = S.y + s * fr + c * side * track, out = fan + side * 1.1;
    if (Math.random() < 0.85 * k) splashDrops(1 + Math.round(k * 1.5), fx, fy, depth + 0.08, depth, out, 0.7, (1.4 + v * 0.42) * wetK, 1.8 + v * 0.33);
    // A rooster tail flung up and back by each rear wheel
    const rx = S.x + c * re - s * side * track, ry = S.y + s * re + c * side * track;
    if (Math.random() < 0.8 * k) splashDrops(1 + Math.round(k), rx, ry, depth + 0.08, depth, fan + Math.PI, 0.55, v * 0.3 * wetK, 2.2 + v * 0.42);
    if (Math.random() < 0.2 * k) splashMist(1, rx, ry, depth + 0.15, c * S.v * 0.35, s * S.v * 0.35);
  }
}
function trailStep(dt) {
  const D = trailData(), z = trailElev(S.x, S.y), depth = Math.max(0, TRAIL_ZW - z);
  S.water = S.hz > depth ? 0 : depth;
  waterStep(dt, depth, 'River! Stay between the stakes: the ford is shallow, the channel beside it is not.');
  // The boulders: solid. The car is two circles, nose and tail; a hit stops what is going into the rock and turns the car.
  trailRocks(D);
}
// In the water (Boulder Canyon's rivers, the open world's river): a bow wave and a warning, and once it is over the
// intake the engine drowns
function waterStep(dt, depth, msg) {
  if (depth > 0.08) {
    splashStep(dt, depth);
    const w = wadeOf();
    if (!S.waterTold) { S.waterTold = true; sfx('knock'); log(msg, 'warn'); }
    if (depth > w * 0.8 && !S.deepTold) { S.deepTold = true; log('Too deep! Water is nearly at the intake. Back out!', 'bad'); }
    if (depth <= w * 0.5) S.deepTold = false;
    if (depth > w && S.engineOn && !CFG.horse && !S.dead) { S.floodT = (S.floodT || 0) + dt; if (S.floodT > 0.3) { log('Water in the intake! The engine has drowned.', 'bad'); engineDies(); } } else S.floodT = 0;
  } else { S.waterTold = false; S.inWater = false; }
}
function trailRocks(D) {
  const c = Math.cos(S.h), s = Math.sin(S.h);
  for (const end of [1.55, -1.55]) {
    const px = S.x + c * end, py = S.y + s * end, list = D.grid.get(Math.floor(px / 16) + ',' + Math.floor(py / 16));
    if (!list) continue;
    for (const R of list) {
      const dx = px - R.x, dy = py - R.y, d = Math.hypot(dx, dy) || 0.01, over = R.r * 0.92 + 0.95 - d;
      if (over <= 0 || S.hz > R.h || R.tree && !treeDrawn(R)) continue;   // (a jump can clear a low rock)
      const nx = dx / d, ny = dy / d;   // the way out of the rock
      S.x += nx * over; S.y += ny * over;
      let vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c;
      const vn = vx * nx + vy * ny;
      if (vn < 0) {
        vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
        S.r += clamp(end * (nx * s - ny * c) * vn * 0.12, -1.5, 1.5);
        if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.5, nx, ny, -vn, R.msg && R.r < 1.6 ? 'post' : 'rock', end); if (vn < -7) log(R.msg || 'Into the rocks!', 'bad'); }
      }
      S.v = vx * c + vy * s; S.vy = -vx * s + vy * c; S.ww = S.v;
    }
  }
}
// The Classic renderer's rocks, water and stakes
function addTrailItems(items, dist, glS) {
  const D = trailData(), cf = Math.cos(CAMYAW), sf = Math.sin(CAMYAW), front = (x, y, m) => (x - CAMX) * cf + (y - CAMY) * sf > -m;
  if (glS) return;
  for (const R of D.rocks) { const d = dist(R.x, R.y); if (d < 200 + R.r && front(R.x, R.y, R.r + 4)) items.push({d, fn: () => { for (const q of R.polys) if (q.nx === undefined || (CAMX - q.pts[0][0]) * q.nx + (CAMY - q.pts[0][1]) * q.ny > 0) polyFill(q.pts.map(p => projZ(p[0], p[1], p[2])), q.col); }}); }
  for (const w of D.water) { const d = dist(w.x, w.y); if (d < 160 && front(w.x, w.y, 16)) items.push({d: d + 8, fn: () => polyFill(w.pts.map(p => projZ(p[0], p[1], p[2])), 'rgba(56,104,120,0.6)')}); }
  for (const q of D.stakes) { const d = dist(q.x, q.y); if (d < 120 && front(q.x, q.y, 4)) items.push({d, fn: () => drawBox({x: q.x, y: q.y, hx: 1, hy: 0}, -0.05, 0.05, -0.05, 0.05, 0, 1.3, '#ee5a1d', '#ee5a1d', '#c94a15', null)}); }
}
// The same on the graphics chip: baked once, the water see-through
function glsTrail(B) {
  const D = trailData();
  for (const R of D.rocks) { B.obj(R.x, R.y, R.r > 8 ? 800 : 399); for (const q of R.polys) B.poly(q.pts, q.col); }
  for (const w of D.water) { B.obj(w.x, w.y, 399); B.poly(w.pts, [58, 108, 124], 165); }
  for (const q of D.stakes) { B.obj(q.x, q.y, 300); B.box({x: q.x, y: q.y, hx: 1, hy: 0}, -0.05, 0.05, -0.05, 0.05, 0, 1.3, '#ee5a1d', '#ee5a1d', '#c94a15'); }
}
// Ripples running with the current near the camera: pale, thin and fading, drawn with the particles
function trailRipples() {
  const D = trailData(), t = performance.now() / 1000, L = GLC.g, f = L.f, u = L.u;
  for (const w of D.water) {
    const dx = w.x - CAMX, dy = w.y - CAMY;
    if (dx * dx + dy * dy > 8100) continue;
    for (let i = 0; i < 5; i++) {
      const ph = (i * 2.399) % 1, o = (((i * 37) % 11) / 5.5 - 1) * w.w * 0.8, along = ((t * 1.6 + i * 3.1) % 14) - 7, nx = -w.dy, ny = w.dx;
      const x0 = w.x + w.dx * along + nx * o, y0 = w.y + w.dy * along + ny * o;
      if (trailElev(x0, y0) > TRAIL_ZW - 0.1 || GLC.nG > GLC_V - 7) continue;
      const q = [[0, -0.05], [1.6, -0.05], [1.6, 0.05], [0, -0.05], [1.6, 0.05], [0, 0.05]];
      for (const [a, b] of q) { const o2 = GLC.nG * 7; f[o2] = x0 + w.dx * a + nx * b; f[o2 + 1] = y0 + w.dy * a + ny * b; f[o2 + 2] = TRAIL_ZW + 0.03; u[o2 + 3] = (70 << 24 | 240 << 16 | 235 << 8 | 225) >>> 0; f[o2 + 4] = x0; f[o2 + 5] = y0; f[o2 + 6] = 399; GLC.nG++; }
    }
  }
}

