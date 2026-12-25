/* ---------- What stands at the raceways ---------- */
// The ground is 047's. This is the rest: grass and desert colors, tire walls, the pit building and its wall, grandstands
// with people in them, the start gantry, braking boards, the drift park's floodlights, warehouse and cones, the lake and
// the mesa's rocks. Whatever stands still is polygons in an object, as on the off-road trails (175's shapes), baked once
// by glsRaceway and painted by addRacewayItems on Classic. Solid things go through townSolids (330), all but the cones.
const RW_D = {};   // made once a track, the first time it is drawn or driven
const RW_CONES = {};
function rwGrass(x, y) {   // (bare ground: mown stripes near the track, rough beyond; the mesa's red earth)
  const Q = RACEWAYS[MAP_KIND], n = offNoise(x, y), a = Math.abs(rwLook(x, y).o);
  if (Q.desert) { const m = offNoise(y * 2.3 + 11, x * 1.9); return [178 + 14 * n + 8 * m, 118 + 11 * n + 5 * m, 78 + 9 * n]; }
  if (Q.lake) { const d = Q.lake.z + 0.5 - rwElev(MAP_KIND, x, y); if (d > 0) return mix3([150, 138, 104], [70, 78, 62], clamp(d / 1.4, 0, 1)); }   // the shore
  if (a < 24) return Math.floor(RL_AT.u / 12) % 2 ? [88, 128, 56] : [78, 114, 50];
  return [74 + 7 * n, 106 + 9 * n, 48 + 5 * n];
}
// The ground's color by its surface code (rwSurface's), under snow too
const RW_SNOW = {26: [196, 92, 84], 27: [214, 216, 220], 28: [150, 154, 162], 29: [112, 114, 120]};
function rwGround(x, y, sf, snow) {
  if (snow) return RW_SNOW[sf] || SNOW_PAL[sf] || SNOW_PAL[0];
  return sf === 0 ? rwGrass(x, y) : TERRAIN_PAL[sf];
}
// Letters as little quads on an upright plane: from p, along (dx, dy), each cell s meters
function rwText(out, txt, x, y, z, dx, dy, s, col) {
  const font = ch => ch === 'Z' ? '#####...#...#...#...#####' : NIGHT_FONT[ch] || SC_FONT[ch];
  let k = -(txt.length * 6 - 1) / 2;
  for (const ch of txt) {
    const g = font(ch);
    if (g) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      if (g[r * 5 + c] !== '#') continue;
      let e = c; while (e < 4 && g[r * 5 + e + 1] === '#') e++;   // (a run of cells as one piece)
      const a = (k + c) * s, b = (k + e + 1) * s, z1 = z + (5 - r) * s, z0 = z1 - s;
      out.push({pts: [[x + dx * a, y + dy * a, z0], [x + dx * b, y + dy * b, z0], [x + dx * b, y + dy * b, z1], [x + dx * a, y + dy * a, z1]], col}); c = e;
    }
    k += 6;
  }
}
// In the open world (its own copy, under K + '@') nothing stands on the county roads that come in: the walls are open there
const rwKey = K => NIGHT_WORLD && WORLD && WORLD.linkSegs ? K + '@' : K;
function racewayData(K = MAP_KIND) {
  const key = rwKey(K);
  if (RW_D[key]) return RW_D[key];
  const D = RW_D[K] || rwMake(K);
  if (key === K) return D;
  const R = WORLD.regions.find(q => q.kind === K), clear = (x, y, m) => !nearLink(x + R.ox, y + R.oy, m);
  return (RW_D[key] = {cars: D.cars, objs: D.objs.filter(o => clear(o.x, o.y, Math.min(o.R, 3) + 1)), lamps: D.lamps.filter(L => clear(L.x, L.y, 3)),
    solids: D.solids.filter(o => clear(o.x, o.y, (o.r !== undefined ? Math.min(o.r, 3) : 3) + 1))});
}
function rwMake(K) {
  const Q = RACEWAYS[K], B = rwBuild(Q), W = Q.rw, D = RW_D[K] = {objs: [], solids: [], lamps: [], cars: []}, rnd = seeded(7300 + Object.keys(RACEWAYS).indexOf(K));
  const E = (x, y) => rwElev(K, x, y), obj = (x, y, reach, R) => { const polys = []; D.objs.push({x, y, reach, R, polys}); return polys; };
  const far = (x, y) => Math.abs(rwLook(x, y, Q).o), solid = (cp, rects, what) => D.solids.push({x: cp.x, y: cp.y, hx: cp.hx, hy: cp.hy, rects, what});
  const place = (u, o) => { const p = B.at(u); return {x: p.x - p.dy * o, y: p.y + p.dx * o, hx: p.dx, hy: p.dy}; };
  const [pa, pb] = Q.pit, mid = (pa + pb) / 2;
  // Tire walls behind the traps: stacks in black, with a red or white one every so often, on a low bank of board
  const off = W + (Q.paved ? Q.paved + 1.5 : 16.5);
  for (const s of [-1, 1]) for (let u = 0; u < B.len - 3; u += 4) {
    if (!(B.edge[s > 0 ? 1 : 0][Math.floor(u / 2)] & 4)) continue;
    const cp = place(u + 2, s * off); if (far(cp.x, cp.y) < off - 0.6) continue;   // (not on another stretch of road, nor doubled up inside a bend)
    if (Math.abs(cp.y) < off + 12 && cp.x > pa - 50 && cp.x < pb + 50) continue;   // (the pits have walls of their own)
    // (each length runs to where the next one starts, so the wall has no gaps round the outside)
    const a = place(u, s * off), b = place(u + 4, s * off), l = Math.hypot(b.x - a.x, b.y - a.y); cp.hx = (b.x - a.x) / l; cp.hy = (b.y - a.y) / l; cp.x = (a.x + b.x) / 2; cp.y = (a.y + b.y) / 2;
    const P = obj(cp.x, cp.y, 330, 3), z = Math.min(E(a.x, a.y), E(b.x, b.y)) - 0.3, h = l / 2 + 0.03, k = Math.floor(u / 4) % 6, c = k === 0 ? [196, 44, 34] : k === 3 ? [226, 224, 218] : [34, 34, 36];
    offBox(P, cp, -h, h, -0.55, 0.55, z, z + 0.82, [30, 30, 32], [44, 44, 47]); offBox(P, cp, -h, h, -0.5, 0.5, z + 0.85, z + 1.35, c, c.map(v => Math.min(255, v + 14)));
    solid(cp, [[-h, h, -0.55, 0.55]], 'barrier');
  }
  // Concrete walls down the start straight: the pit wall on the right, the crowd's on the left, painted with the county's own signs
  const ADS = ["BILLS GARAGE", "GINOS PIZZA", "CRANKCASE PARTS", "CEDAR STORAGE", "BIDRUN"], AC = [[180, 40, 34], [36, 110, 66], [40, 70, 130], [150, 96, 40], [60, 60, 66]];
  const wall = (x0, x1, y, ads) => { for (let x = x0, i = 0; x < x1 - 0.1; x += 12, i++) {
    const e = Math.min(x1, x + 12), cp = {x: (x + e) / 2, y, hx: 1, hy: 0}, h = (e - x) / 2, P = obj(cp.x, y, 400, 7), z = Math.min(E(x, y), E(e, y)), c = ads ? AC[i % 5] : [204, 202, 196];
    offBox(P, cp, -h, h, -0.2, 0.2, z - 0.4, z + 1.05, c, [214, 212, 206]);
    if (ads && h > 5.5) rwText(P, ADS[i % 5], cp.x, y + 0.215, z + 0.28, 1, 0, 0.115, '#f4f0e4');
    solid(cp, [[-h, h, -0.2, 0.2]], 'barrier'); } };
  wall(pa, pb, W + 4.6, false); wall(pa - 30, pb + 20, -W - (Q.paved ? 7.6 : 6), true);
  // The pit building: garages with their doors up on the lane, a glazed floor over them, a flat roof with the track's name
  const py = W + 21, bz = Math.max(E(mid, py - 7), E(pa + 8, py - 7), E(pb - 8, py - 7)) - 0.05;
  for (let x = pa + 8, i = 0; x < pb - 17; x += 10, i++) {
    const cp = {x: x + 5, y: py, hx: 1, hy: 0}, P = obj(cp.x, py, 500, 8);
    offBox(P, cp, -5, 5, -6, 6, bz - 2.5, bz + 7.6, [214, 212, 206], [150, 150, 152]);
    offBox(P, cp, -4.2, 4.2, -6.1, -5.95, bz, bz + 3.4, [32, 33, 36]); offBox(P, cp, -4.2, 4.2, -6.2, -6.05, bz + 2.8, bz + 3.4, AC[i % 4]);
    offBox(P, cp, -5, 5, -7.4, -6, bz + 3.8, bz + 4.05, [120, 122, 126]);   // the balcony
    offBox(P, cp, -4.7, 4.7, -6.12, -5.95, bz + 4.7, bz + 6.7, [54, 78, 96]);
    solid(cp, [[-5, 5, -6, 6]], 'building');
  }
  { const P = obj(mid, py - 6.3, 500, 14), s = 0.36, w = Q.sign.length * 3 * s + 1; offBox(P, {x: mid, y: py - 6.4, hx: 1, hy: 0}, -w, w, -0.12, 0.12, bz + 7.7, bz + 10.1, [28, 30, 36]); rwText(P, Q.sign, mid, py - 6.56, bz + 8, -1, 0, s, '#f2c14e'); }   // (read from the track: it faces -y, so its letters run the other way)
  // The gantry over the start line, its lamps and the name again for whoever comes down the straight
  { const x = 3, P = obj(x, 0, 700, 10), z = E(x, 0), cp = {x, y: 0, hx: 1, hy: 0}, g = W + 3.4;
    for (const s of [-1, 1]) { offBox(P, cp, -0.3, 0.3, s * g - 0.3, s * g + 0.3, z - 0.6, z + 6.8, [70, 74, 82]); solid({x, y: s * g, hx: 1, hy: 0}, [[-0.3, 0.3, -0.3, 0.3]], 'post'); }
    offBox(P, cp, -0.35, 0.35, -g - 0.3, g + 0.3, z + 5.4, z + 7.2, [24, 26, 32]); rwText(P, Q.sign, x - 0.37, 0, z + 5.72, 0, 1, Math.min(0.23, (g * 1.8) / (Q.sign.length * 6)), '#f4f0e4');
    for (let i = -g; i < g - 0.1; i += 0.5) for (const r of [0, 1]) if ((Math.round((i + g) / 0.5) + r) % 2) P.push({pts: [[x - 0.37, i, z + 5.0 + r * 0.2], [x - 0.37, i + 0.5, z + 5.0 + r * 0.2], [x - 0.37, i + 0.5, z + 5.2 + r * 0.2], [x - 0.37, i, z + 5.2 + r * 0.2]], col: '#f2f0ea'}); }
  // Grandstands: rows of seats stepping up and back from a frame whose +v side looks at the track, with people in most seats
  const SH = ['#c8443a', '#e8e4da', '#3a6ea8', '#e0b040', '#3e8a56', '#2c2c34', '#a85a9a', '#e07a34'], SK = ['#e0b090', '#c68a62', '#8a5a3c', '#f0c8a8'], low = LOWG();
  const stand = (cp, half, rows, roof) => {
    const at = (u, v) => [cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v], zb = Math.max(E(...at(-half, 0)), E(...at(half, 0)), E(...at(0, 0)));
    for (let u0 = -half; u0 < half - 0.1; u0 += 12) {
      const u1 = Math.min(half, u0 + 12), c = at((u0 + u1) / 2, -rows * 0.45), P = obj(c[0], c[1], 500, 9);
      for (let r = 0; r < rows; r++) offBox(P, cp, u0, u1, -(r + 1) * 0.9, -r * 0.9, zb - 2.5, zb + 0.9 + r * 0.45, r % 2 ? [62, 88, 128] : [72, 100, 142], [96, 124, 166]);
      offBox(P, cp, u0, u1, -rows * 0.9 - 0.2, -rows * 0.9, zb - 2.5, zb + 2 + rows * 0.45, [150, 150, 150]);
      for (let r = 0; r < rows; r++) for (let u = u0 + 0.5; u < u1 - 0.3; u += low ? 2 : 0.8) {
        if (rnd() < 0.34) continue;
        const [x, y] = at(u, -(r + 0.55) * 0.9), z = zb + 0.9 + r * 0.45, q = (w, a, b, col) => P.push({pts: [[x - cp.hx * w, y - cp.hy * w, z + a], [x + cp.hx * w, y + cp.hy * w, z + a], [x + cp.hx * w, y + cp.hy * w, z + b], [x - cp.hx * w, y - cp.hy * w, z + b]], col});
        q(0.21, 0, 0.62, SH[Math.floor(rnd() * 8)]); q(0.1, 0.62, 0.88, SK[Math.floor(rnd() * 4)]);
      }
      if (roof) { const t = zb + rows * 0.45 + 4; offBox(P, cp, u0, u1, -rows * 0.9 - 0.4, 0.6, t, t + 0.25, [196, 60, 48], [206, 204, 198]); offBox(P, cp, u0, u0 + 0.25, -rows * 0.9, -rows * 0.9 + 0.25, zb, t, [120, 122, 128]); offBox(P, cp, u0, u0 + 0.2, -1.2, -1, zb, t, [120, 122, 128]); }
    }
    solid(cp, [[-half, half, -rows * 0.9 - 0.2, 0]], 'building');
  };
  stand({x: mid - 5, y: -W - (Q.paved ? 10 : 9), hx: 1, hy: 0}, Math.min(66, (pb - pa) / 2 - 2), 11, true);
  // ...and small ones where the best bends are, looking across the trap (+v toward the road, so the frame runs the way the
  // road does on its left and against it on its right)
  const best = B.bends.filter(b => b.r < 60 && b.u0 > 120 && b.u1 < B.len - 120).sort((a, b) => a.r - b.r).slice(0, 4);
  for (const b of best) {
    const o = -b.side * (off + 5), cp = place((b.u0 + b.u1) / 2, o), half = 12;
    if (o > 0) { cp.hx = -cp.hx; cp.hy = -cp.hy; }
    if ([[-half, 0], [half, 0], [0, -8], [-half, -8], [half, -8], [0, 0]].every(([u, v]) => far(cp.x + cp.hx * u - cp.hy * v, cp.y + cp.hy * u + cp.hx * v) > W + 9 && !(Q.lake && Math.hypot((cp.x - Q.lake.x) / Q.lake.rx, (cp.y - Q.lake.y) / Q.lake.ry) < 1.4))) stand(cp, half, 6, false);
  }
  // Braking boards before a bend that ends a fast stretch: 150, 100 and 50 m, on its outside
  B.bends.forEach((b, i) => {
    const p = B.bends[(i - 1 + B.bends.length) % B.bends.length], gap = ((b.u0 - p.u1) % B.len + B.len) % B.len;
    if (Q.drift || gap < 90 || b.r > 100) return;
    for (const m of [150, 100, 50]) if (m < gap) {
      const cp = place(b.u0 - m, -b.side * (W + 3)), z = E(cp.x, cp.y), P = obj(cp.x, cp.y, 260, 2);
      if (Math.abs(cp.y) < W + 8 && cp.x > pa - 45 && cp.x < pb + 45) continue;   // (the pit wall is in the way)
      offBox(P, cp, 0, 0.06, -0.08, 0.08, z - 0.2, z + 0.7, [90, 90, 90]); offBox(P, cp, -0.03, 0.03, -0.75, 0.75, z + 0.6, z + 1.6, [240, 238, 230]);
      rwText(P, String(m).replace(/5/g, 'S').replace(/0/g, 'O').replace(/1/g, 'I'), cp.x - cp.hx * 0.045, cp.y - cp.hy * 0.045, z + 0.82, -cp.hy, cp.hx, m > 99 ? 0.082 : 0.11, '#15161a');
    }
  });
  if (Q.drift) {
    // Floodlights all round, and the old brick smokehouse the place is named after
    for (let u = 20; u < B.len - 10; u += 62) for (const s of [Math.floor(u / 62) % 2 ? 1 : -1]) {
      const cp = place(u, s * (off + 2.2)); if (far(cp.x, cp.y) < off + 1.5 || (cp.y > -W - 24 && cp.y < W + 30 && cp.x > pa - 20 && cp.x < pb + 20)) continue;
      const v = -s, P = obj(cp.x, cp.y, 600, 3); offBox(P, cp, -0.16, 0.16, -0.16, 0.16, -0.2, 13, [104, 108, 114]); offBox(P, cp, -1.7, 1.7, v * 0.35 - 0.15, v * 0.35 + 0.15, 12.4, 13.8, [60, 62, 68]);
      for (let i = 0; i < 4; i++) { const a = -1.5 + i * 0.78, w = v * 0.35 + v * 0.17, q = (e, z) => [cp.x + cp.hx * e - cp.hy * w, cp.y + cp.hy * e + cp.hx * w, z]; P.push({pts: [q(a, 12.6), q(a + 0.62, 12.6), q(a + 0.62, 13.6), q(a, 13.6)], col: '#fff6da'}); }
      solid(cp, [[-0.16, 0.16, -0.16, 0.16]], 'post');
      const c = place(u, s * 2); D.lamps.push({x: cp.x - cp.hy * v * 0.6, y: cp.y + cp.hx * v * 0.6, z: 13.1, gx: c.x, gy: c.y});
    }
    const cp = {x: 70, y: 78, hx: 1, hy: 0}, P = obj(70, 78, 700, 26); offBox(P, cp, -24, 24, -11, 11, -0.2, 8.5, [140, 74, 56]); offRoof(P, cp, -24.6, 24.6, 11.8, 8.6, 13, [84, 82, 84], [140, 74, 56]);
    for (let i = -20; i <= 20; i += 8) { offBox(P, cp, i - 1.5, i + 1.5, -11.06, -10.95, 3, 6.2, [52, 62, 70]); offBox(P, cp, i - 1.5, i + 1.5, 10.95, 11.06, 3, 6.2, [52, 62, 70]); }
    offCone(P, 100, 84, -0.2, 26, 2.1, 1.4, 12, 0, [150, 80, 60], 1, 100, 84, true); rwText(P, 'SMOKEHOUSE', 70, 66.9, 6.7, -1, 0, 0.3, '#f2e4c4');
    solid(cp, [[-24, 24, -11, 11]], 'building'); D.solids.push({x: 100, y: 84, r: 2, what: 'building'});
  }
  if (Q.desert) for (let i = 0, t = 0; i < 90 && t < 900; t++) {   // red boulders and slabs over the mesa
    const x = -420 + rnd() * 1640, y = -230 + rnd() * 1240, big = rnd() < 0.2, r = big ? 4 + rnd() * 9 : 0.8 + rnd() * 2.2;
    if (far(x, y) < off + r + 6 || (Math.abs(y) < 45 && x > pa - 60 && x < pb + 60)) continue;
    i++; const z = E(x, y) - 0.8, c = [168 + rnd() * 24, 92 + rnd() * 18, 60 + rnd() * 14], h = r * (big ? 1 + rnd() * 1.2 : 0.8), P = obj(x, y, big ? 700 : 300, r), a = rnd() * 6;
    offCone(P, x, y, z, z + h * 0.6, r, r * 0.88, 7, a, c, 0.92); offCone(P, x, y, z + h * 0.6, z + h, r * 0.8, r * 0.6, 7, a + 0.2, c, 1.06, x, y, true); D.solids.push({x, y, r: r * 0.92, what: 'rock'});
  }
  if (Q.desert) for (let i = 0; i < 420; i++) {   // and dry scrub, thickest near the road
    const p = place(rnd() * B.len, (rnd() < 0.5 ? -1 : 1) * (W + 5 + rnd() ** 2 * 60)), a = far(p.x, p.y), e = rwUnder(p.x, p.y, rwLook(p.x, p.y, Q));
    if (a < W + 3 || e || (Math.abs(p.y) < 45 && p.x > pa - 60 && p.x < pb + 60)) continue;
    const r = 0.35 + rnd() * 0.75, z = E(p.x, p.y) - 0.1, P = obj(p.x, p.y, 170, r), g = [122 + rnd() * 30, 118 + rnd() * 20, 66 + rnd() * 16];
    offCone(P, p.x, p.y, z, z + r * 0.7, r * 0.8, r, 5, rnd() * 6, g, 0.8); offCone(P, p.x, p.y, z + r * 0.7, z + r * 1.25, r, r * 0.35, 5, rnd() * 6, g, 1.1, p.x, p.y, true);
  }
  // Cars in the paddock, noses to the pit building's back wall
  const pool = Q.drift ? ['ae86', 's13', 'fd93', 'supra4', 'miata90', 'mustang07'] : ['miata90', 'vette5', 'nsx91', 'c964', 'r34', 'wrx16', 'z3290', 'mustang18'];
  pool.filter(b => CARS[b]).forEach((body, i) => { const x = pa + 14 + i * 5.2, y = py + 11.5; if (x > pb - 14) return; D.cars.push({body, x, y, h: -Math.PI / 2, paint: CARS[body].paint || ROSTER.find(r => r.body === body).paint}); solid({x, y, hx: 0, hy: -1}, [[-2.1, 2.1, -0.85, 0.85]], 'car'); });
  return D;
}
const rwSolids = (kind, put) => { for (const o of racewayData(kind).solids) put(o); };
// Where a tree may stand: clear of the road, its traps and walls, everything built, and the lake
function rwTreeOk(x, y) {
  const Q = RACEWAYS[MAP_KIND], [pa, pb] = Q.pit, k = Q.lake;
  if (Math.abs(rwLook(x, y).o) < Q.rw + 23 || (x > pa - 70 && x < pb + 70 && y > -60 && y < 60)) return false;
  if (k && Math.hypot((x - k.x) / k.rx, (y - k.y) / k.ry) < 1.25) return false;
  return !townBlocked(MAP_KIND, x, y, 4) && !(Q.drift && Math.hypot(x - 74, y - 78) < 42);
}
// The lake's surface, as a flat see-through sheet in rings
function rwLakePolys(k) {
  const out = [], n = 28, P = (r, i) => [k.x + k.rx * r * Math.cos(i / n * 6.2832), k.y + k.ry * r * Math.sin(i / n * 6.2832), k.z];
  for (const [a, b] of [[0, 0.4], [0.4, 0.8], [0.8, 1.2]]) for (let i = 0; i < n; i++) out.push(a ? [P(a, i), P(b, i), P(b, i + 1), P(a, i + 1)] : [P(0, 0), P(b, i), P(b, i + 1)]);
  return out;
}
function glsRaceway(B) {
  const Q = RACEWAYS[MAP_KIND];
  for (const o of racewayData().objs) { B.obj(o.x, o.y, o.reach); for (const q of o.polys) B.poly(q.pts, q.col); }
  if (Q.lake) for (const p of rwLakePolys(Q.lake)) { B.obj(p[1][0], p[1][1], 399); B.poly(p, [64, 104, 128], 205); }
}
// The cones: at the drift park, on the inside of each zone. Knocked flying like the airfield's, back on the next drive
function rwCones() {
  if (RW_CONES.k === MAP_KIND && RW_CONES.S === S) return RW_CONES.list;
  const list = [];
  for (const Z of driftZones()) if (Z.clip) for (let u = Z.u0; u <= Z.u1; u += 5) { const q = roadside(u, Z.side * (CFG.RW + 0.45)); list.push({x: q.x, y: q.y, down: false, a: 0}); }
  Object.assign(RW_CONES, {k: MAP_KIND, S, list});
  return list;
}
function addRacewayItems(items, dist, glS) {
  const D = racewayData(), Q = RACEWAYS[MAP_KIND], low = LOWG();
  for (const c of D.cars) { const d = dist(c.x, c.y); if (d < (low ? 90 : 170) && offInView(c.x, c.y, 4)) glcItem(items, d, c.x, c.y, () => { PARKED_CAR = true; drawOther(c.body, c.x, c.y, c.h, c.paint); PARKED_CAR = false; }); }
  if (Q.drift) for (const c of rwCones()) {
    if (!c.down && (S.hz || 0) < 0.4 && Math.hypot(S.v, S.vy) > 2 && rwCarHits(c)) { const a = S.h + Math.atan2(S.vy, S.v), fl = Math.min(8, Math.hypot(S.v, S.vy) * 0.25); c.down = true; c.a = a + (Math.random() - 0.5) * 1.5; c.x += Math.cos(a) * fl; c.y += Math.sin(a) * fl; sfx('knock'); }
    const d = dist(c.x, c.y); if (d < (low ? 90 : 180) && offInView(c.x, c.y, 1)) glcItem(items, d, c.x, c.y, () => drawCone(c, d));
  }
  if (glS) return;
  for (const o of D.objs) { const d = dist(o.x, o.y), f = Math.min(o.reach, low ? 140 : 260 + o.R * 6); if (d < f && offInView(o.x, o.y, o.R + 3)) items.push({d, fn: () => { for (const q of o.polys) if (q.nx === undefined || (CAMX - q.pts[0][0]) * q.nx + (CAMY - q.pts[0][1]) * q.ny > 0) polyFill(q.pts.map(p => projZ(p[0], p[1], p[2])), q.col); }}); }
  if (Q.lake) for (const p of rwLakePolys(Q.lake)) { const d = dist(p[1][0], p[1][1]); if (d < 240 && offInView(p[1][0], p[1][1], 12)) items.push({d: d + 14, fn: () => polyFill(p.map(q => projZ(q[0], q[1], q[2])), 'rgba(64,104,128,0.8)')}); }
}
const rwCarHits = c => { const dx = c.x - S.x, dy = c.y - S.y, u = dx * Math.cos(S.h) + dy * Math.sin(S.h), v = -dx * Math.sin(S.h) + dy * Math.cos(S.h); return Math.abs(u) < 2.2 && Math.abs(v) < 1; };   // (the car's own outline, since here it goes sideways)
// Driving: the walls and buildings, the gravel (it stops a car, as it is meant to) and the lake
function racewayStep(dt) {
  solidStep(townSolids(MAP_KIND).grid);
  if (!(S.hz > 0.05) && rwSurface(S.x, S.y) === 27) { const k = 1 - Math.min(0.5, 0.55 * dt); S.v *= k; S.vy *= k; }
  if (RACEWAYS[MAP_KIND].lake) { const d = rwDepth(S.x, S.y); S.water = S.hz > 0.05 ? 0 : d; waterStep(dt, S.water, 'Into the lake!'); }
}
// The floodlights after dark: the whole park is lit (RW_FLOOD in todMulNow, 100, so the cars and the crowd are too), and the
// lamps themselves glow, queued for after the grade
const RW_FLOOD = [176, 184, 210];
// (How lit it is where the camera stands, 0-1. In the open world it comes up as you drive in, and with the clock)
function rwFloodK() {
  if (SHOWCASE) return 0;
  if (MAP_KIND === 'drift') return todNow() === 'night' ? 1 : 0;
  const R = driftRegion(); if (!R) return 0;
  const M = todMixNow(), n = M ? (M.k1 === 'night' ? 1 - M.w : 0) + (M.k2 === 'night' ? M.w : 0) : todNow() === 'night' ? 1 : 0;
  return n && n * smooth01(80, 0, boxDist(R, CAMX, CAMY));
}
const rwFloodlit = () => rwFloodK() > 0.5;
function rwGlows() {
  if (SHOWCASE || !isDusk()) return;
  const R = driftRegion();
  if (MAP_KIND === 'drift') rwLampGlows(); else if (R && boxDist(R, CAMX, CAMY) < 700) withRegion(R, rwLampGlows);
}
function rwLampGlows() {
  for (const L of racewayData().lamps) if (offInView(L.x, L.y, 0)) LAMP_Q.push({x: L.x + GOX, y: L.y + GOY, z: L.z, rad: 3.4, r: 232, g: 238, b: 255, a: isDark() ? 0.95 : 0.5});
}
