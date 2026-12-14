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
// Autumn: a warm low-sun sky over a ridge of turning woods, a forest floor carpeted in fallen leaves, and leaves drifting
// down past the car (screen-space, like the snow, swirling outward with speed)
const SKY_AUTUMN = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  grad.addColorStop(0, '#4f7bb0'); grad.addColorStop(0.55, '#a9bfd4'); grad.addColorStop(0.85, '#e9cfa2'); grad.addColorStop(1, '#f2d3a0');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  const wrap = (x, fn) => [-SKY_W, 0, SKY_W].forEach(o => fn(x + o));
  const sx = SUN_AZ / (Math.PI * 2) * SKY_W, sy = SKY_H * 0.42;
  wrap(sx, x => {
    const glow = g.createRadialGradient(x, sy, 4, x, sy, 260);
    glow.addColorStop(0, 'rgba(255,226,170,0.95)'); glow.addColorStop(1, 'rgba(255,226,170,0)');
    g.fillStyle = glow; g.fillRect(x - 260, sy - 260, 520, 520);
    g.fillStyle = '#fff1d0'; g.beginPath(); g.arc(x, sy, 22, 0, Math.PI * 2); g.fill();
  });
  for (let i = 0; i < 30; i++) {
    const cx = Math.random() * SKY_W, cy = 40 + Math.random() * SKY_H * 0.45, rx = 70 + Math.random() * 130, ry = 10 + Math.random() * 14;
    wrap(cx, x => { g.fillStyle = 'rgba(255,240,220,0.5)'; g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); });
  }
  // Two ridges of woods: far and hazy, then nearer and russet
  for (const [base, amp, col] of [[95, 40, '#9c8a78'], [55, 22, '#8a5a34']]) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, SKY_H);
    for (let x = 0; x <= SKY_W; x += 4) { const u = 2 * Math.PI * x / SKY_W; g.lineTo(x, SKY_H - (base + amp * Math.sin(3 * u + base) + amp * 0.5 * Math.sin(7 * u + 1.3) + 4 * Math.sin(53 * u))); }
    g.lineTo(SKY_W, SKY_H); g.closePath(); g.fill();
  }
  return c;
})();
// The night sky over Midnight City: deep blue, stars, a moon, and a far skyline of lit towers with an orange city glow
const SKY_NIGHT = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d'), rnd = seeded(404);
  const grad = g.createLinearGradient(0, 0, 0, SKY_H);
  grad.addColorStop(0, '#04060f'); grad.addColorStop(0.55, '#0b1026'); grad.addColorStop(0.82, '#2a1c3c'); grad.addColorStop(0.95, '#5a2f46'); grad.addColorStop(1, '#7a4238');
  g.fillStyle = grad; g.fillRect(0, 0, SKY_W, SKY_H);
  for (let i = 0; i < 420; i++) {
    const y = rnd() * SKY_H * 0.72;
    g.fillStyle = `rgba(${215 + rnd() * 40 | 0},${215 + rnd() * 40 | 0},255,${0.25 + rnd() * 0.65})`;
    g.fillRect(rnd() * SKY_W, y, rnd() < 0.08 ? 2 : 1, rnd() < 0.08 ? 2 : 1);
  }
  const mx = SKY_W * 0.31, my = SKY_H * 0.26, mr = SKY_H * 0.05, halo = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
  halo.addColorStop(0, 'rgba(190,205,240,0.28)'); halo.addColorStop(1, 'rgba(190,205,240,0)');
  g.fillStyle = halo; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
  g.fillStyle = '#e4e7ee'; g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(160,168,186,0.5)'; g.beginPath(); g.arc(mx - mr * 0.3, my - mr * 0.15, mr * 0.2, 0, 7); g.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.28, 0, 7); g.fill();
  // Two rows of far towers: the farther bluer, each with its windows lit at random
  for (const [col, lo, hi, lit] of [['#141328', 0.1, 0.26, 0.2], ['#0a0a16', 0.04, 0.17, 0.32]]) {
    for (let x = 0; x < SKY_W;) {
      const w = 8 + rnd() * 22, h = SKY_H * (lo + rnd() * rnd() * hi), y = SKY_H - h;
      g.fillStyle = col; g.fillRect(x, y, w + 1, h);
      for (let wy = y + 2; wy < SKY_H - 2; wy += 3) for (let wx = x + 2; wx < x + w - 2; wx += 3) {
        if (rnd() > lit) continue;
        g.fillStyle = rnd() < 0.7 ? 'rgba(255,208,130,0.8)' : 'rgba(170,205,255,0.7)'; g.fillRect(wx, wy, 1, 1);
      }
      x += w + rnd() * 3;
    }
  }
  return c;
})();
// Boulder Canyon's sky: the day's, over a far line of flat-topped red mesas
const SKY_CANYON = (() => {
  const c = document.createElement('canvas');
  c.width = SKY_W; c.height = SKY_H;
  const g = c.getContext('2d'), rnd = seeded(77);
  g.drawImage(SKY_DAY, 0, 0);
  for (const [col, lo, hi] of [['#b8876a', 0.08, 0.22], ['#94573c', 0.04, 0.15]]) {
    g.fillStyle = col;
    for (let x = 0; x < SKY_W;) {
      const w = 30 + rnd() * 110, h = SKY_H * (lo + rnd() * hi), s = 6 + rnd() * 10;
      g.beginPath(); g.moveTo(x, SKY_H); g.lineTo(x + s, SKY_H - h); g.lineTo(x + w - s, SKY_H - h); g.lineTo(x + w, SKY_H); g.fill();
      x += w * (0.5 + rnd() * 0.9);
    }
  }
  return c;
})();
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
