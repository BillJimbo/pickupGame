/* ---------- Maple Grove: the suburb's houses, trees and minimap ---------- */
// Houses line both sides of every street, three to a block, 15 m back from the middle of the road, each facing it with a
// driveway and a mailbox. A house carries its own little road frame (center point, along-street and toward-house
// directions) so deliveries can find the box out front. Gino's second shop takes three lots on Elm St.
const SUBURB = (() => {
  const rnd = seeded(4242), walls = ['#d8cdb4', '#b9c4cc', '#c9b79a', '#a9b98e', '#d6b8a8', '#e8e4da', '#9fb3c8', '#c99a9a', '#bfae88', '#cfc3a0'];
  const roofs = ['#5a3d33', '#3e3e44', '#6b5440', '#4a3a2e', '#55402f', '#36383c'];
  const shopC = {x: 250, y: 200}, houses = [];
  const add = (cx, cy, dx, dy, addr) => {
    const rx = -dy, ry = dx, x = cx + rx * 15, y = cy + ry * 15;
    if (Math.hypot(x - shopC.x, y - (shopC.y + 16)) < 24) return;   // Gino's lot
    houses.push({x, y, dx, dy, addr, col: walls[Math.floor(rnd() * walls.length)], roof: roofs[Math.floor(rnd() * roofs.length)],
      garage: rnd() < 0.5, road: {cx, cy, dx, dy, rx, ry}});
  };
  for (let k = 0; k < SUBURB_N; k++) for (let b = 0; b < SUBURB_N - 1; b++) for (const off of [30, 50, 70]) {
    const a = b * SUBURB_GAP + off, line = k * SUBURB_GAP;
    // East-west street: houses on both sides (odd numbers on the south side, even on the north)
    add(a, line, 1, 0, `${a + 1} ${H_STREETS[k]}`); add(a, line, -1, 0, `${a} ${H_STREETS[k]}`);
    // North-south avenue: the same, along the avenue
    add(line, a, 0, -1, `${a + 1} ${V_STREETS[k]}`); add(line, a, 0, 1, `${a} ${V_STREETS[k]}`);
  }
  const shop = {x: shopC.x, y: shopC.y + 16.5, dx: 1, dy: 0, road: {cx: shopC.x, cy: shopC.y, dx: 1, dy: 0, rx: 0, ry: 1}};
  return {houses, shop, n: SUBURB_N, gap: SUBURB_GAP};
})();
// The town a map or a delivery belongs to (Maple Grove or Downtown), and the house or building nearest a spot in it
const townFor = map => map === 'city' ? CITY : map === 'suburb' ? SUBURB : null;
const townHouse = (T, at) => (T.houses || T.buildings).reduce((b, h) => Math.hypot(h.x - at[0], h.y - at[1]) < Math.hypot(b.x - at[0], b.y - at[1]) ? h : b);
// Trees: a few in every back yard, and a scatter round the edge of town. Same shape as the circuit's (city boxes).
function suburbTrees() {
  const rnd = seeded(77), out = [], end = (SUBURB_N - 1) * SUBURB_GAP;
  const tree = (cx, cy) => { const w = 3 + rnd() * 2.5, g = ['#3f6b34', '#4c7d3c', '#2f5a2a'][Math.floor(rnd() * 3)];
    out.push(makeTree(cx, cy, rnd() < 0.25, rnd, {x0: cx - w / 2, x1: cx + w / 2, y0: cy - w / 2, y1: cy + w / 2, h: 6 + rnd() * 6, c1: g, c2: tint(g, -0.15)})); };
  for (let bx = 0; bx < SUBURB_N - 1; bx++) for (let by = 0; by < SUBURB_N - 1; by++)
    for (let k = 0; k < 3; k++) tree(bx * SUBURB_GAP + 50 + (rnd() - 0.5) * 40, by * SUBURB_GAP + 50 + (rnd() - 0.5) * 40);
  for (let k = 0; k < 70; k++) {
    const a = rnd() * Math.PI * 2, r = end * 0.75 + 40 + rnd() * 120;
    tree(end / 2 + Math.cos(a) * r, end / 2 + Math.sin(a) * r);
  }
  return out;
}
// A point in a road frame: du along the street, off toward the house side
const atRoad = (rd, du, off) => ({x: rd.cx + rd.dx * du + rd.rx * off, y: rd.cy + rd.dy * du + rd.ry * off});
// Ground layer: a driveway up to every nearby house, and to Gino's
function drawSuburbMarks() {
  for (const h of SUBURB.houses.concat([SUBURB.shop])) {
    if (Math.hypot(h.x - CAMX, h.y - CAMY) > 110) continue;
    const a = atRoad(h.road, 0, CFG.RW + 2.2), b = atRoad(h.road, 0, Math.hypot(h.x - h.road.cx, h.y - h.road.cy) - 3.5);
    lotPaint(a.x, a.y, b.x, b.y, 3, '#7d7a74');
  }
}
function addSuburbItems(items, dist) {
  for (const h of SUBURB.houses) {
    const d = dist(h.x, h.y);
    if (d < 140 && !hiddenByTerrain(h.x, h.y)) items.push({d, fn: () => drawHouse(h, h.col, h.roof, h.garage)});
  }
  const sh = SUBURB.shop, ds = dist(sh.x, sh.y);
  if (ds < 300) items.push({d: ds, fn: () => drawShop(sh)});
}
// The minimap, top right under the delivery panel: the streets, Gino's, the next drop and you (an arrow, north up)
function drawMinimap() {
  const size = Math.min(170, VW * 0.2), chk = $('check');
  const x0 = VW - size - 12, y0 = chk.hidden ? 12 : chk.offsetTop + chk.offsetHeight + 8;
  const T = isWillow() ? willowData() : townFor(MAP_KIND) || SUBURB, pad = 14;
  const [bx0, by0, bx1, by1] = T.bounds || [0, 0, (T.n - 1) * T.gap, (T.n - 1) * T.gap], k = (size - pad * 2) / Math.max(bx1 - bx0, by1 - by0);
  const ox = x0 + pad + ((size - pad * 2) - (bx1 - bx0) * k) / 2, oy = y0 + pad + ((size - pad * 2) - (by1 - by0) * k) / 2;
  const P = (x, y) => [ox + (x - bx0) * k, oy + (y - by0) * k];
  ctx.fillStyle = 'rgba(22,19,15,.88)'; ctx.strokeStyle = '#3d3528'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(x0, y0, size, size); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6a6256'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const g of SEGS) { const a = P(g.ax, g.ay), b = P(g.bx, g.by); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  const dot = (x, y, r, col) => { const p = P(x, y); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); };
  if (T.shop) dot(T.shop.x, T.shop.y, 4, '#95c46e');
  if (RACE !== null && RS && !S.finished && RS.spots[RS.drop]) {
    const h = RS.spots[RS.drop].house, pulse = 4 + 2 * Math.sin(performance.now() / 180);
    dot(h.x, h.y, pulse, '#f0a93a');
  }
  const p = P(S.x, S.y), c = Math.cos(S.h), sn = Math.sin(S.h);
  ctx.fillStyle = '#eae2cf'; ctx.beginPath();
  ctx.moveTo(p[0] + c * 7, p[1] + sn * 7); ctx.lineTo(p[0] - c * 4 - sn * 4, p[1] - sn * 4 + c * 4); ctx.lineTo(p[0] - c * 4 + sn * 4, p[1] - sn * 4 - c * 4);
  ctx.closePath(); ctx.fill();
}
