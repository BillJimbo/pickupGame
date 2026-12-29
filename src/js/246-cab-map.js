/* ---------- The dashboard screens' map: the real roads round the car, heading up ---------- */
// Drawn by ckWidgets (241) for every 'screen' widget, in the Smooth cabins (245) and the Retro ones (240). In the open
// world the roads are the whole county's network (roadNet, 361); on a single map, its own pieces (SEGS); the parking lot
// has no roads, so its painted lines. Never elev: this runs every frame in the cockpit view, and only the pieces near the
// car are kept, as two paths in map coordinates (redone when the car has moved about 100 m) that are turned into place whole.
const CABMAP = {key: '', near: null, major: null, count: 0};
const CABMAP_DAY = {bg: '#aebaa8', road: '#ffffff', edge: '#7d8878', major: '#f4c24a', paint: '#e8e8e0', bar: 'rgba(16,22,30,0.88)'};
const CABMAP_NIGHT = {bg: '#0c141c', road: '#46586a', edge: '#1c2833', major: '#8a6c2c', paint: '#55606a', bar: 'rgba(4,7,11,0.9)'};

// The pieces of road within r meters of the car, the highways apart
function cabMapNear(world, r) {
  const list = world ? roadNet().segs : SEGS, cx = Math.floor(S.x / 100), cy = Math.floor(S.y / 100), rr = Math.ceil(r / 200) * 200;
  const key = `${MAP_KIND} ${cx} ${cy} ${rr} ${list.length} ${list.length ? list[0].ax : 0}`;
  if (key === CABMAP.key) return CABMAP;
  CABMAP.key = key; CABMAP.near = new Path2D(); CABMAP.major = new Path2D(); CABMAP.count = 0;
  const x0 = cx * 100 - rr, x1 = cx * 100 + 100 + rr, y0 = cy * 100 - rr, y1 = cy * 100 + 100 + rr;
  for (const g of list) {
    if (Math.max(g.ax, g.bx) < x0 || Math.min(g.ax, g.bx) > x1 || Math.max(g.ay, g.by) < y0 || Math.min(g.ay, g.by) > y1) continue;
    const o = world && g.e.o;
    const P = o && (o.ow || o.L && o.L.ring) ? CABMAP.major : CABMAP.near;
    P.moveTo(g.ax, g.ay); P.lineTo(g.bx, g.by); CABMAP.count++;
  }
  return CABMAP;
}

// The screen at (x, y), w by h: the map, your arrow low in the middle, the way to the waypoint, the story's goal when it
// is in range, and the speed (with the distance left) in a strip along the top
function ckScreen(x, y, w, h) {
  rrect(x, y, w, h, Math.min(w, h) * 0.06, '#0d141c');
  if (w < 8 || h < 6) return;
  const C = isDusk() || isNightMap() ? CABMAP_NIGHT : CABMAP_DAY, world = isWorld(), bar = h * 0.2;
  const ax = x + w / 2, ay = y + h * 0.74, ahead = 130 + Math.min(50, Math.abs(S.v)) * 3, k = (ay - y - bar) / ahead;
  const c = Math.cos(S.h), s = Math.sin(S.h), reach = Math.hypot(w / 2, ay - y) / k;
  // the world to the screen: the way you face is up, your right is right
  const X = (px, py) => ax + ((py - S.y) * c - (px - S.x) * s) * k, Y = (px, py) => ay - ((px - S.x) * c + (py - S.y) * s) * k;
  const to = (px, py) => ctx.moveTo(X(px, py), Y(px, py)), on = (px, py) => ctx.lineTo(X(px, py), Y(px, py));
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = C.bg; ctx.fillRect(x, y, w, h);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const road = Math.max(1.6, h * 0.065);
  if (MAP_KIND === 'lot') {   // the parking lot (drawLotMarks, 220): the pavement, its curb, the lane line and the bays
    ctx.fillStyle = C.edge; ctx.beginPath(); to(0, 0); on(300, 0); on(300, 140); on(0, 140); ctx.fill();
    ctx.strokeStyle = C.paint; ctx.lineWidth = Math.max(1, h * 0.015); ctx.beginPath();
    to(1, 1); on(299, 1); on(299, 139); on(1, 139); on(1, 1); to(0, 14); on(300, 14);
    for (let i = 0; i <= 30; i += 2) for (const [a, b] of [[20, 34], [40, 54]]) { to(120 + i * 3, a); on(120 + i * 3, b); }
    ctx.stroke();
  } else {
    const M = cabMapNear(world, reach);
    ctx.save(); ctx.transform(-s * k, -c * k, c * k, -s * k, X(0, 0), Y(0, 0));   // (as X and Y, for the whole path at once)
    for (const [P, col, width] of [[M.near, C.edge, 1.6], [M.major, C.edge, 2.2], [M.near, C.road, 1], [M.major, C.major, 1.5]]) { ctx.strokeStyle = col; ctx.lineWidth = road * width / k; ctx.stroke(P); }
    ctx.restore();
    if (MAP_KIND === 'strip') {   // the start line, the quarter mile and the half
      ctx.strokeStyle = '#e8331f'; ctx.lineWidth = Math.max(1, h * 0.03); ctx.beginPath();
      for (const u of [0, QUARTER, HALF]) { to(u, -CFG.RW - 4); on(u, CFG.RW + 4); }
      ctx.stroke();
    }
  }
  // the way to the waypoint (361), and its flag
  const way = world && WM.way && WM.way.route ? WM.way : null;
  if (way) {
    const R = way.route, a = lineAt(R, way.u);
    ctx.strokeStyle = WAY_COL; ctx.lineWidth = road * 0.75; ctx.beginPath(); to(a.x, a.y);
    for (let i = a.k + 1; i < R.pts.length; i++) on(R.pts[i][0], R.pts[i][1]);
    ctx.stroke();
    const [ex, ey] = R.pts[R.pts.length - 1];
    if (Math.hypot(ex - S.x, ey - S.y) < reach) wayPin(X(ex, ey), Y(ex, ey), Math.max(2.5, h * 0.07));
  }
  const G = world && SM3.on && !SP ? s3Goal() : null;
  if (G && G.x !== undefined && Math.hypot(G.x - S.x, G.y - S.y) < reach) s3Star(X(G.x, G.y), Y(G.x, G.y), Math.max(3, h * 0.09));
  // you
  const r = Math.max(3, h * 0.09);
  ctx.fillStyle = '#1f7ae0'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, r * 0.22); ctx.beginPath();
  ctx.moveTo(ax, ay - r); ctx.lineTo(ax + r * 0.72, ay + r * 0.8); ctx.lineTo(ax, ay + r * 0.38); ctx.lineTo(ax - r * 0.72, ay + r * 0.8); ctx.closePath(); ctx.stroke(); ctx.fill();
  // the strip
  const mph = UNITS === 'mph', font = Math.max(6, Math.round(bar * 0.85));
  ctx.fillStyle = C.bar; ctx.fillRect(x, y, w, bar);
  ctx.fillStyle = '#eef4fa'; ctx.font = `600 ${font}px "Barlow Condensed", sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(Math.round(Math.abs(S.v) * (mph ? 2.23694 : 3.6)) + (mph ? ' mph' : ' km/h'), x + w * 0.04, y + bar * 0.55);
  if (way) { ctx.fillStyle = '#d9b4ff'; ctx.textAlign = 'right'; ctx.fillText(distText(Math.max(0, way.route.len - way.u)), x + w * 0.96, y + bar * 0.55); }
  ctx.restore();
}
