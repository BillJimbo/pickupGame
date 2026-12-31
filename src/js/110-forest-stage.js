/* ---------- the forest stage ---------- */
// A Group B style forest rally stage in autumn ('forest', 'forestR'): narrow gravel through dense woods, with the crowd
// packed along the roadside, thickest at the bends and crests. Fans stand just off the road in little groups, in jackets
// and hats, some with flags; they bob and cheer, throw their arms up as a car comes, and jump back out of its way.
let FANS = null;
function buildFans() {
  const rnd = seeded(1986), L = ROUTE_LEN, out = [];
  const jackets = ['#c4302b', '#2f6fb3', '#e8c84a', '#2f7a46', '#e8e4da', '#1b1b1b', '#d98a3a', '#6b3fa0', '#8a5a3a', '#4a6b8a'];
  const head = u => { const a = pointAt(((u % L) + L) % L); return Math.atan2(a.dy, a.dx); };
  for (let u = 20; u < L - 20; u += 12) {
    const bend = Math.abs(wrapA(head(u + 25) - head(u - 25)));          // how hard the road turns here
    if (rnd() > 0.12 + bend * 1.6) continue;                             // crowds gather at the bends
    const n = 3 + Math.floor(rnd() * (6 + bend * 18)), side = rnd() < 0.5 ? -1 : 1, group = [];
    for (let k = 0; k < n; k++) group.push({u: u + (rnd() - 0.5) * 14, side: rnd() < 0.8 ? side : -side, off: 1.2 + rnd() * 3.4,
      h: 1.55 + rnd() * 0.3, jacket: jackets[Math.floor(rnd() * jackets.length)], legs: rnd() < 0.6 ? '#2a3140' : '#4a4038',
      hat: rnd() < 0.4 ? jackets[Math.floor(rnd() * jackets.length)] : null, flag: rnd() < 0.12 ? jackets[Math.floor(rnd() * jackets.length)] : null, ph: rnd() * 6.3, dodge: 0});
    out.push({u, group});
  }
  return out;
}
function drawFans(cl, dt) {
  const t = performance.now() / 1000, pts = [];
  for (const f of cl.group) {
    const p = roadside(((f.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, f.side * (CFG.RW + f.off + f.dodge));
    const near = Math.hypot(p.x - S.x, p.y - S.y);
    f.dodge += ((near < 22 ? clamp((22 - near) / 12, 0, 1) * 2.4 : 0) - f.dodge) * Math.min(1, dt * 4);   // jump back as a car comes
    pts.push({f, p, d: Math.hypot(p.x - CAMX, p.y - CAMY), excited: near < 40});
  }
  pts.sort((a, b) => b.d - a.d);
  for (const {f, p, excited} of pts) {
    const bob = Math.max(0, Math.sin(t * (excited ? 9 : 2) + f.ph)) * (excited ? 0.12 : 0.03);
    const b = proj(p.x, p.y, bob), tp = proj(p.x, p.y, f.h + bob);
    if (!b || !tp || b[2] > 200) continue;
    const k = F / b[2], H = b[1] - tp[1], w = Math.max(1, 0.42 * k), x = b[0];
    ctx.fillStyle = f.legs; ctx.fillRect(x - w * 0.4, b[1] - H * 0.47, w * 0.8, H * 0.47);                 // legs
    ctx.fillStyle = f.jacket; ctx.fillRect(x - w / 2, b[1] - H * 0.84, w, H * 0.4);                        // jacket
    const hr = Math.max(1, 0.11 * k);
    ctx.fillStyle = '#d9b48f'; ctx.beginPath(); ctx.arc(x, b[1] - H * 0.84 - hr, hr, 0, Math.PI * 2); ctx.fill();   // head
    if (f.hat) { ctx.fillStyle = f.hat; ctx.fillRect(x - hr, b[1] - H * 0.84 - hr * 2.1, hr * 2, hr * 0.9); }
    if (excited && k > 3 && !LOWG()) {   // arms up, cheering
      ctx.strokeStyle = f.jacket; ctx.lineWidth = Math.max(1, 0.09 * k); ctx.beginPath();
      ctx.moveTo(x - w / 2, b[1] - H * 0.8); ctx.lineTo(x - w * 0.9, b[1] - H * (1.02 + bob)); ctx.moveTo(x + w / 2, b[1] - H * 0.8); ctx.lineTo(x + w * 0.9, b[1] - H * (1.02 + bob)); ctx.stroke();
    }
    if (f.flag && k > 2 && !LOWG()) {   // a flag on a stick, waving
      const sx = x + w * 0.9, sy = b[1] - H * 1.15, wave = Math.sin(t * 6 + f.ph) * 0.15 * k;
      ctx.strokeStyle = '#6b5a44'; ctx.lineWidth = Math.max(1, 0.04 * k); ctx.beginPath(); ctx.moveTo(sx, b[1] - H * 0.7); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.fillStyle = f.flag; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 0.7 * k, sy + wave); ctx.lineTo(sx + 0.7 * k, sy + 0.45 * k + wave); ctx.lineTo(sx, sy + 0.45 * k); ctx.fill();
    }
  }
}
function addFanItems(items, dist, dt) {
  if (!FANS) FANS = buildFans();
  for (const cl of FANS) {
    const p = roadside(((cl.u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN, 0), d = dist(p.x, p.y);
    if (d < (LOWG() ? 100 : 200) && !hiddenByTerrain(p.x, p.y)) items.push({d, fn: () => drawFans(cl, dt)});
  }
}
// Autumn: a warm low-sun sky (SKY_KINDS.autumn), a forest floor carpeted in fallen leaves, and leaves drifting
// down past the car (LEAVES)
const isForestMap = () => MAP_KIND === 'forest' || MAP_KIND === 'forestR';
const isFallMap = () => isForestMap() || isNotchMap();   // autumn woods: the forest stage and Old Notch Road (sky, leafy floor, falling leaves)
const LEAF_FLOOR = [[122, 78, 38], [146, 102, 44], [96, 70, 42], [104, 98, 52], [160, 86, 36]];
function forestFloor(wx, wy) {   // a speckled carpet of fallen leaves
  const h = Math.sin(Math.floor(wx / 2.5) * 12.9898 + Math.floor(wy / 2.5) * 78.233) * 43758.5453;
  return (SEA.on ? SEA.floor : LEAF_FLOOR)[Math.floor((h - Math.floor(h)) * LEAF_FLOOR.length)];
}
// Falling leaves (the forest stage and Old Notch Road): each leaf is a real thing in the world, at a place and a height,
// drifting down on a light breeze with a flutter and a tumble, then lying on the ground a moment before it is gone. They
// are scattered round the camera, mostly ahead, and a leaf left behind (or too far off) comes back somewhere ahead, so
// you drive through them and they stream past and shrink away instead of sliding with the view. A car going by throws
// the ones near it up and along in its wake. They are put among the frame's standing objects before the world is drawn
// (addLeafItems), as the birds are, so trees, people and cars in front hide them.
const LEAVES = [], LEAF_WIND = [0.7, 0.35];   // the breeze, m/s
const LEAF_LIFT = 0.05;   // on the graphics chip, how far over the ground a lying leaf is drawn, m
function leafSpawn(f, fresh) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  const fwd = fresh ? 1.5 + Math.random() ** 1.6 * 45 : 20 + Math.random() * 30, side = (Math.random() - 0.5) * (8 + fwd * 1.2);   // (more of them near)
  f.x = CAMX + c * fwd - s * side; f.y = CAMY + s * fwd + c * side;
  f.z = elev(f.x, f.y) + (fresh ? Math.random() * 10 : 3 + Math.random() * 8);
  f.vx = LEAF_WIND[0]; f.vy = LEAF_WIND[1]; f.vz = 0; f.lie = 0;
}
// Once a frame: move the leaves, then hand over the ones in sight
function addLeafItems(items, dt) {
  const nLeaves = LOWG() ? 60 : 170, t = performance.now() / 1000;
  if (LEAVES.length > nLeaves) LEAVES.length = nLeaves;
  while (LEAVES.length < nLeaves) {
    const f = {s: 0.08 + Math.random() * 0.06,   // (a little bigger than life, so they read on screen)
      fall: 0.6 + Math.random() * 0.7, ph: Math.random() * 6, spin: 2 + Math.random() * 3,
      col: ['#c4602b', '#d9a42a', '#a8402a', '#8a5a2a', '#e08a30'][Math.floor(Math.random() * 5)]};
    leafSpawn(f, true); LEAVES.push(f);
  }
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), cc = Math.cos(S.h), sc = Math.sin(S.h), sp = Math.abs(S.v), k = Math.min(1, dt * 1.2);
  const vis = [];
  for (const f of LEAVES) {
    const g = elev(f.x, f.y);
    if (f.lie > 0) {   // on the ground: lying still a moment
      f.lie += dt; f.z = g + 0.02;
      if (f.lie > 2.5) { leafSpawn(f, false); continue; }
    } else {
      // The breeze carries it (any kick from a car dies away), it flutters side to side and sinks at its own pace
      f.vx += (LEAF_WIND[0] - f.vx) * k; f.vy += (LEAF_WIND[1] - f.vy) * k; f.vz += (0 - f.vz) * k;
      const fl = Math.sin(t * 1.7 + f.ph) * 0.6;
      f.x += (f.vx - s * fl) * dt; f.y += (f.vy + c * fl) * dt;
      f.z += (f.vz - f.fall * (0.7 + 0.3 * Math.sin(t * 2.3 + f.ph))) * dt;
      if (f.z <= g + 0.02) { f.z = g + 0.02; f.lie = dt; }
    }
    // A car rushing past: the air it shoves aside throws leaves near it up and along
    if (sp > 6) {
      const dx = f.x - S.x, dy = f.y - S.y, d = Math.hypot(dx, dy);
      if (d < 3 && f.z < (S.sb ? S.sb.oz : g) + 2.2) {
        const push = (1 - d / 3) * sp;
        f.vx = cc * S.v * 0.5 + dx / (d + 0.1) * push * 0.15; f.vy = sc * S.v * 0.5 + dy / (d + 0.1) * push * 0.15; f.vz = 1 + push * 0.08;
        if (f.lie) { f.lie = 0; f.z += 0.05; }
      }
    }
    const dx = f.x - CAMX, dy = f.y - CAMY, fwd = dx * c + dy * s, lat = dy * c - dx * s;
    if (fwd < -2 || fwd > 60 || Math.abs(lat) > 12 + fwd * 1.1) { leafSpawn(f, false); continue; }
    const dp = CAMP ? fwd * CPC + (f.z - CAMZ) * CPS : fwd; if (dp > 0.6) vis.push([dp, f, lat, fwd]);   // (the graphics chip cuts everything off at half a meter)
  }
  // Farthest first, each a small tumbling oval, gone by 0.6 m from the lens and by 60 m out
  vis.sort((a, b) => b[0] - a[0]);
  const near = [1e9, 1e9, 1e9, 1e9];
  for (const [fwd, f, lat, along] of vis) {   // (fwd: how deep in the picture)
    const [x, y] = camPt(along, lat, f.z - CAMZ, 0.5), r = Math.min(40, f.s * F / fwd);
    if (r < 0.5 || x < -50 - VIEW_PAD || x > VW + 50 + VIEW_PAD || y < -50 - VIEW_PAD || y > VH + 50 + VIEW_PAD) continue;
    const a = f.lie ? f.ph : t * f.spin + f.ph, flat = f.lie ? 0.35 : Math.abs(Math.sin(a * 0.7)) * 0.7 + 0.3;
    const al = clamp((fwd - 0.6) / 0.6, 0, 1) * clamp((60 - fwd) / 15, 0, 1), d = Math.hypot(f.x - CAMX, f.y - CAMY);
    if (GLC.on) {
      glcLeaf(f, fwd, r, a, r * 0.55 * flat, al);
      const b = d < 6 ? 0 : d < 14 ? 1 : d < 28 ? 2 : 3; near[b] = Math.min(near[b], d);
    } else if (fwd < 6 || !birdHidden(f.x, f.y, f.z + 0.1)) items.push({d, fn: () => paintLeaf(f, x, y, r, a, flat, al)});
  }
  // Where the frame may be cut into slices goes by how many things stand between its 2D objects, so the leaves count
  // only as four (the nearest in each stretch of distance): all of them would outvote the trees. The nearest of all is
  // one of the four, so the last slice always comes and no leaf is missed.
  if (GLC.on) for (const d of near) if (d < 1e9) GLC.ds.push(d);
}
// A leaf painted at (x, y) on the screen, r pixels from the middle to the tip (Classic)
function paintLeaf(f, x, y, r, a, flat, al) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, flat);
  ctx.globalAlpha = al;
  ctx.fillStyle = f.col; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// The same leaf on the graphics chip: an oval facing the camera, r by w pixels (each way from its middle), in the list
// drawn last (tested against the depth of everything solid). Near the ground, part of that oval would be below it and
// cut off, so the leaf is slid along its own lines of sight, which changes its depth but not where it is on the screen:
// a lying one is laid onto the ground, each corner by itself, and a falling one comes toward the camera as a whole
// until its lowest corner is clear.
const LEAF_PTS = new Float32Array(48), LEAF_PL = [0, 0, 0];
// The flat piece of the drawn ground at (x, y), as height = a + b x + c y (the ground's mesh: 160's grid and its triangles,
// which cut the corners elev goes round, by up to a foot on Old Notch Road)
function leafGround(x, y) {
  const st = GLT_T / GLT_G, i = Math.floor(x / st), j = Math.floor(y / st), u = x / st - i, v = y / st - j, P = LEAF_PL;
  const zb = elev((i + 1) * st, j * st), zc = elev(i * st, (j + 1) * st), za = u + v < 1 ? elev(i * st, j * st) : elev((i + 1) * st, (j + 1) * st);
  P[1] = (u + v < 1 ? zb - za : za - zc) / st; P[2] = (u + v < 1 ? zc - za : za - zb) / st; P[0] = zb - P[1] * (i + 1) * st - P[2] * j * st;
}
function glcLeaf(f, fwd, r, a, w, al) {
  const n = r > 12 ? 16 : r > 4 ? 10 : 6, L = GLC.g, b = L.f, W = LEAF_PTS, P = LEAF_PL, q = glsCol(f.col), c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), m = fwd / F, ca = Math.cos(a), sa = Math.sin(a);
  if (GLC.nG > GLC_V - n * 3) return;
  if (w < 0.5) { al *= w / 0.5; w = 0.5; }   // (edge on and far off: never thinner than a pixel, only fainter, or it would blink)
  const col = (Math.round(al * 255) << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0;
  leafGround(f.x, f.y);
  // up: how far the camera is above that piece of ground, carried on flat (below it, the ground faces away and hides the leaf)
  const up = CAMZ - P[0] - P[1] * CAMX - P[2] * CAMY;
  let kMin = 1;
  for (let i = 0; i < n; i++) {
    const e = i / n * 6.2832, u = Math.cos(e) * r, v = Math.sin(e) * w, R = (u * ca - v * sa) * m, o = i * 3,   // (the screen's y runs down)
    U = (u * sa + v * ca) * m, x = f.x - s * R + c * CPS * U - CAMX, y = f.y + c * R + s * CPS * U - CAMY, z = f.z - CPC * U - CAMZ;
    // k: how far along its line of sight, camera to corner, the corner meets the ground
    const k = up > LEAF_LIFT ? clamp((up - LEAF_LIFT) / Math.max(0.01, P[1] * x + P[2] * y - z), 0.7, 1.25) : 1, kk = f.lie ? k : 1;
    kMin = Math.min(kMin, k);
    W[o] = x * kk; W[o + 1] = y * kk; W[o + 2] = z * kk;
  }
  const k = f.lie ? 1 : kMin, cx = f.x + GOX, cy = f.y + GOY;
  const put = i => {
    const o = GLC.nG * 7, e = i * 3;
    b[o] = CAMX + W[e] * k + GOX; b[o + 1] = CAMY + W[e + 1] * k + GOY; b[o + 2] = CAMZ + W[e + 2] * k; L.u[o + 3] = col;
    b[o + 4] = cx; b[o + 5] = cy; b[o + 6] = 399; GLC.nG++;
  };
  for (let i = 1; i < n - 1; i++) { put(0); put(i); put(i + 1); }
}
