/* ---------- Downtown: office blocks, storefronts and Gino's third shop ---------- */
// Buildings stand along the east-west streets, two to each side of every block, set back behind the sidewalk (front
// face 9 m from the middle of the street), 10 to 52 m tall with a dark shopfront at street level and window bands up
// the front. Each carries a road frame like a Maple Grove house (see atRoad), so deliveries can find its door.
const CITY = (() => {
  const rnd = seeded(9191), walls = ['#8a8f96', '#b9b4a8', '#6e7782', '#a89a86', '#c9c4b8', '#7a6a5a', '#9fa9b4', '#5e6670', '#b0a48e', '#d8d3c6'];
  const shopC = {x: 300, y: 2 * CITY_GAP}, buildings = [];
  for (let k = 0; k < CITY_N; k++) for (let b = 0; b < CITY_N - 1; b++) for (const [u0, u1] of [[12, 58], [62, 108]]) for (const side of [1, -1]) {
    const line = k * CITY_GAP, a = b * CITY_GAP + (u0 + u1) / 2, w = u1 - u0;
    const dx = side, dy = 0, rx = -dy, ry = dx;   // facing the street: the frame runs so the building is on the +r side
    const depth = 24 + rnd() * 14, off = 9 + depth / 2, cx = side > 0 ? a : a, x = cx + rx * off, y = line + ry * off;
    if (Math.abs(a - shopC.x) < 40 && Math.abs(line - shopC.y) < 1 && side > 0) continue;   // Gino's lot
    if (y < -60 || y > (CITY_N - 1) * CITY_GAP + 60) continue;
    const num = Math.round(a / 2) * 2 + (side > 0 ? 1 : 0);
    buildings.push({x, y, dx, dy, w, d: depth, h: 10 + Math.floor(rnd() * 15) * 3, col: walls[Math.floor(rnd() * walls.length)],
      addr: `${num} ${CITY_H[k]}`, road: {cx: a, cy: line, dx, dy, rx, ry}});
  }
  const shop = {x: shopC.x, y: shopC.y + 17.5, dx: 1, dy: 0, road: {cx: shopC.x, cy: shopC.y, dx: 1, dy: 0, rx: 0, ry: 1}};
  return {buildings, shop, n: CITY_N, gap: CITY_GAP};
})();
function drawOffice(b) {
  queued(() => {
    const cp = {x: b.x, y: b.y, hx: b.dx, hy: b.dy}, hw = b.w / 2, hd = b.d / 2;
    drawBox(cp, -hw, hw, -hd, hd, 0, b.h, b.col, tint(b.col, 0.12), tint(b.col, -0.12), null);
    // The shopfront and the window bands run the full width and stand 20 cm proud, so they always sort in front of the wall
    drawBox(cp, -hw, hw, -hd - 0.2, -hd, 0.2, 3.6, '#1c2630', '#1c2630', '#2a3440', null);   // the shopfront glass
    for (let z = 5.5; z < b.h - 1.5; z += 3.5) drawBox(cp, -hw, hw, -hd - 0.2, -hd, z, z + 1.4, '#26313c', '#26313c', '#34424f', null);   // window bands
    drawBox(cp, -hw - 0.2, hw + 0.2, -hd - 0.2, hd + 0.2, b.h, b.h + 0.6, tint(b.col, -0.25), tint(b.col, -0.15), tint(b.col, -0.3), null);   // the parapet
  });
}
function addCityItems(items, dist) {
  for (const b of CITY.buildings) { const d = dist(b.x, b.y); if (d < 260) items.push({d, fn: () => drawOffice(b)}); }
  const sh = CITY.shop, ds = dist(sh.x, sh.y);
  if (ds < 300) items.push({d: ds, fn: () => drawShop(sh)});
}
