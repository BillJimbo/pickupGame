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
// down past the car (screen-space, like the snow, swirling outward with speed)
const isForestMap = () => MAP_KIND === 'forest' || MAP_KIND === 'forestR';
const isFallMap = () => isForestMap() || isNotchMap();   // autumn woods: the forest stage and Old Notch Road (sky, leafy floor, falling leaves)
const LEAF_FLOOR = [[122, 78, 38], [146, 102, 44], [96, 70, 42], [104, 98, 52], [160, 86, 36]];
function forestFloor(wx, wy) {   // a speckled carpet of fallen leaves
  const h = Math.sin(Math.floor(wx / 2.5) * 12.9898 + Math.floor(wy / 2.5) * 78.233) * 43758.5453;
  return LEAF_FLOOR[Math.floor((h - Math.floor(h)) * LEAF_FLOOR.length)];
}
// Falling leaves (the forest stage and Old Notch Road): each leaf is a real thing in the world, at a place and a height,
// drifting down on a light breeze with a flutter and a tumble, then lying on the ground a moment before it is gone. They
// are scattered round the camera, mostly ahead, and a leaf left behind (or too far off) comes back somewhere ahead, so
// you drive through them and they stream past and shrink away instead of sliding with the view. A car going by throws
// the ones near it up and along in its wake.
const LEAVES = [], LEAF_WIND = [0.7, 0.35];   // the breeze, m/s
function leafSpawn(f, fresh) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  const fwd = fresh ? 1.5 + Math.random() ** 1.6 * 45 : 20 + Math.random() * 30, side = (Math.random() - 0.5) * (8 + fwd * 1.2);   // (more of them near)
  f.x = CAMX + c * fwd - s * side; f.y = CAMY + s * fwd + c * side;
  f.z = elev(f.x, f.y) + (fresh ? Math.random() * 10 : 3 + Math.random() * 8);
  f.vx = LEAF_WIND[0]; f.vy = LEAF_WIND[1]; f.vz = 0; f.lie = 0;
}
function drawLeaves(dt) {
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
    if (fwd > 0.25) vis.push([fwd, f, lat]);
  }
  // Nearest last, each a small tumbling oval
  vis.sort((a, b) => b[0] - a[0]);
  for (const [fwd, f, lat] of vis) {
    const x = VW / 2 + lat * F / fwd, y = HOR + (CAMZ - f.z) * F / fwd, r = Math.min(40, f.s * F / fwd);
    if (r < 0.5 || x < -50 || x > VW + 50 || y < -50 || y > VH + 50) continue;
    const a = f.lie ? f.ph : t * f.spin + f.ph;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, f.lie ? 0.35 : Math.abs(Math.sin(a * 0.7)) * 0.7 + 0.3);
    ctx.globalAlpha = clamp(fwd / 1.2, 0, 1) * clamp((60 - fwd) / 15, 0, 1);
    ctx.fillStyle = f.col; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}
