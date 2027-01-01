/* ---------- trees ---------- */
// A tree: a pine (a thin trunk under three or four stacked, tapering layers of foliage, lighter toward the top) or a
// broadleaf (a trunk under a rounded canopy, eight-sided, bulging out then in, with a lit top when seen from above, and
// sometimes a second lump to break the outline). Sizes, colors and the turn of the shape vary tree by tree. Every face is
// lit by the sun's direction (no ground shadow), and distant trees are drawn with fewer sides.
const TRUNK_RGB = [92, 68, 48];
// (makeTree runs while the first state is built, near the top of the script, so its colors live inside it)
function makeTree(cx, cy, pine, rnd, extra) {
  const PINE_RGB = [[43, 74, 58], [48, 82, 62], [38, 66, 54], [52, 80, 56]], LEAF_RGB = [[63, 107, 52], [76, 125, 60], [88, 124, 66], [70, 112, 46], [58, 98, 50]];
  const t = Object.assign({}, extra, {cx, cy, kind: pine ? 'pine' : 'broad', rot: rnd() * Math.PI});
  if (pine) Object.assign(t, {r: 1.4 + rnd() * 1.1, h: (extra.h || 10) * (0.9 + rnd() * 0.3) + 2, trunk: 1.1 + rnd() * 0.8, tr: 0.17 + rnd() * 0.07,
    layers: 3 + Math.floor(rnd() * 2), rgb: PINE_RGB[Math.floor(rnd() * PINE_RGB.length)]});
  // In autumn the broadleaf trees turn: orange, red, gold, russet and brown, with the odd one still green
  const AUTUMN_RGB = [[204, 104, 36], [178, 56, 32], [218, 164, 46], [150, 72, 36], [122, 60, 34], [206, 132, 42], [188, 84, 30], [86, 108, 50]];
  if (!pine && extra.autumn) LEAF_RGB.splice(0, LEAF_RGB.length, ...AUTUMN_RGB);
  // New England at peak: mostly gold and yellow (birches, beeches, hickories), orange and the odd scarlet maple, some still green
  const PEAK_RGB = [[236, 186, 44], [244, 204, 64], [228, 168, 36], [248, 214, 82], [222, 150, 30], [240, 140, 28], [232, 108, 26], [214, 128, 34], [206, 62, 30], [176, 176, 52], [118, 140, 50], [92, 116, 46]];
  if (!pine && extra.peak) LEAF_RGB.splice(0, LEAF_RGB.length, ...PEAK_RGB);
  const wide = extra.peak && !pine ? 1.3 : 1;   // (tall, spreading hardwoods)
  if (!pine) Object.assign(t, {r: (2 + rnd() * 1.8) * wide, h: Math.max(5.5, (extra.h || 8) * (0.85 + rnd() * 0.3)), trunk: 0, tr: 0.22 + rnd() * 0.12,
    rgb: LEAF_RGB[Math.floor(rnd() * LEAF_RGB.length)], lump: rnd() < 0.55 ? {a: rnd() * Math.PI * 2, s: 0.5 + rnd() * 0.25} : null});
  if (!pine) t.trunk = t.h * (0.28 + rnd() * 0.1);
  if (!pine && extra.birch) Object.assign(t, {trunkRgb: [222, 220, 210], rgb: [[238, 196, 60], [244, 210, 74], [226, 176, 44]][Math.floor(rnd() * 3)], r: t.r * 0.75, trunk: t.h * 0.42});   // white bark, gold leaves
  const half = t.r;   // its footprint, for spacing and the town's filters
  return Object.assign(t, {x0: cx - half, x1: cx + half, y0: cy - half, y1: cy + half});
}
// A world point at an absolute height (proj adds the ground height under each point; a tree has one base for all of it)
function projZ(wx, wy, z) {
  const dx = wx - CAMX, dy = wy - CAMY, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  const fwd = dx * c + dy * s;
  return camPt(fwd, dy * c - dx * s, z - CAMZ);
}
const SUN_V = [Math.cos(SUN_AZ), Math.sin(SUN_AZ)];
const shadeRgb = (c, l) => `rgb(${Math.min(255, c[0] * l) | 0},${Math.min(255, c[1] * l) | 0},${Math.min(255, c[2] * l) | 0})`;
// One band of a tree: an n-sided frustum from radius r0 at z0 to r1 at z1, drawing only the sides facing the camera,
// each lit by how squarely it faces the sun; cap: the top too, when the camera looks down on it
function frustum(cx, cy, z0, z1, r0, r1, n, rot, rgb, lift, cap) {
  const P0 = [], P1 = [];
  for (let i = 0; i < n; i++) {
    const a = rot + i / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const p0 = projZ(cx + ca * r0, cy + sa * r0, z0), p1 = projZ(cx + ca * r1, cy + sa * r1, z1);
    if (!p0 || !p1) return;
    P0.push(p0); P1.push(p1);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = rot + (i + 0.5) / n * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a), rm = (r0 + r1) / 2;
    if ((CAMX - cx - nx * rm) * nx + (CAMY - cy - ny * rm) * ny <= 0) continue;   // facing away
    polyFill([P0[i], P0[j], P1[j], P1[i]], shadeRgb(rgb, (0.6 + 0.42 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1])) * lift));
  }
  if (cap && CAMZ > z1) polyFill(P1, shadeRgb(rgb, 1.12 * lift));
}
function drawTree(t, d) {
  const low = LOWG(), base = elev(t.cx, t.cy), far = low || d > 140;   // (low graphics: every tree drawn as a far one)
  const sn = wxCover();
  if (SEA.on) { const c = seaTree(t); if (!c) return drawBareTree(t, base, !far, sn); t = Object.assign({}, t, {rgb: c}); }   // (the story's season: 092)
  if (sn) t = Object.assign({}, t, {rgb: t.rgb.map(v => v + (238 - v) * 0.38 * sn)});   // (building up: 091)
  else if (snowGround()) t = Object.assign({}, t, {rgb: t.snowRgb || (t.snowRgb = t.rgb.map(v => v + (238 - v) * 0.38))});   // dusted with snow
  frustum(t.cx, t.cy, base, base + t.trunk + (t.kind === 'pine' ? 0.3 : 0.6), t.tr, t.tr * 0.75, 4, t.rot, t.trunkRgb || TRUNK_RGB, 1, false);
  if (t.kind === 'pine') {
    // Stacked layers, each narrower and a little lighter, overlapping the one below; the top one comes to a point
    const n = low ? 4 : far ? 5 : 7, L = low ? 2 : t.layers, span = t.h - t.trunk, step = span / L;
    for (let k = 0; k < L; k++) {
      const z0 = base + t.trunk + k * step * 0.82, z1 = k === L - 1 ? base + t.h : z0 + step * 1.45;
      const r0 = t.r * (1 - k * 0.2), r1 = k === L - 1 ? 0 : r0 * 0.2;
      frustum(t.cx, t.cy, z0, z1, r0, r1, n, t.rot + k * 0.4, t.rgb, 0.92 + k * 0.07, false);
    }
  } else {
    // A rounded canopy: out from the trunk to its widest, then in to a lit top
    const n = far ? 5 : 8, zc = base + t.trunk, zm = zc + (t.h - t.trunk) * 0.45, zt = base + t.h;
    const blob = (cx, cy, s, lift) => {
      frustum(cx, cy, zc + (t.h - t.trunk) * (1 - s) * 0.3, zm, t.r * 0.55 * s, t.r * s, n, t.rot, t.rgb, 0.9 * lift, false);
      frustum(cx, cy, zm, zm + (zt - zm) * s, t.r * s, t.r * 0.5 * s, n, t.rot, t.rgb, lift, true);
    };
    if (t.lump && !low) {   // a smaller lump to one side, drawn first when it is the far side
      const lx = t.cx + Math.cos(t.lump.a) * t.r * 0.6, ly = t.cy + Math.sin(t.lump.a) * t.r * 0.6;
      const behind = Math.hypot(lx - CAMX, ly - CAMY) > d;
      if (behind) blob(lx, ly, t.lump.s, 0.95);
      blob(t.cx, t.cy, 1, 1);
      if (!behind) blob(lx, ly, t.lump.s, 1.04);
    } else blob(t.cx, t.cy, 1, 1);
  }
}
// A broadleaf in winter (092): its trunk, then each limb as a stroke
function drawBareTree(t, base, near, sn) {
  const c = (t.trunkRgb || TRUNK_RGB).map(v => v + (238 - v) * 0.3 * sn);
  frustum(t.cx, t.cy, base, base + t.trunk, t.tr, t.tr * 0.75, 4, t.rot, c, 1, false);
  ctx.strokeStyle = shadeRgb(c, 0.9); ctx.lineCap = 'round';
  seaBranches(t, base, near, (x0, y0, z0, x1, y1, z1, r0, r1) => {
    const a = projZ(x0, y0, z0), b = projZ(x1, y1, z1); if (!a || !b) return;
    ctx.lineWidth = Math.max(0.7, (r0 + r1) * F / a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  });
  ctx.lineCap = 'butt';
}
function drawBuilding(b, near) {
  const cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
  const bot = cs.map(([x, y]) => proj(x, y, 0)), top = cs.map(([x, y]) => proj(x, y, b.h));
  if (bot.some(p => !p) || top.some(p => !p)) return;
  const vis = [S.y < b.y0, S.x > b.x1, S.y > b.y1, S.x < b.x0];
  for (let k = 0; k < 4; k++) {
    if (!vis[k]) continue;
    const j = (k + 1) % 4;
    polyFill([bot[k], bot[j], top[j], top[k]], k % 2 ? b.c1 : b.c2);
    if (near) windows(b, cs[k], cs[j]);
  }
}

// Traffic signal on the right-hand curb, 9 m before the corner it guards
function drawLight(i) {
  const A = SEGS[i - 1];
  const px = ROUTE[i][0] - A.dx * 9 - A.dy * (CFG.RW + 1.5), py = ROUTE[i][1] - A.dy * 9 + A.dx * (CFG.RW + 1.5);
  const base = proj(px, py, 0), top = proj(px, py, 5.2), hd = proj(px, py, 3.4);
  if (!base || !top || !hd) return;
  const k = F / base[2], x = base[0];
  ctx.fillStyle = '#2b2b2b'; ctx.fillRect(x - 0.12 * k, top[1], 0.24 * k, base[1] - top[1]);
  ctx.fillStyle = '#17150f'; ctx.fillRect(x - 0.35 * k, top[1], 0.7 * k, hd[1] - top[1]);
  const green = greenAt(i);
  const lamps = [[4.9, green ? '#2a0d09' : '#ff3b2b'], [4.2, '#3a2e10'], [3.7, green ? '#5cff7a' : '#1a2a1c']];
  for (const [z, col] of lamps) {
    const p = proj(px, py, z);
    if (!p) continue;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], 0.14 * k, 0, Math.PI * 2); ctx.fill();
  }
}

// Oncoming cars show headlamps, cars going the same way show tail lamps
// A box in the car's own frame (u along travel, v across, z up). Only faces the lens can see are drawn.
// A car is drawn one box at a time, farthest from the camera first, so the parts that sit in front always paint last
let MODEL_Q = null;
let GLS_REC = null;   // set while the WebGL scenery is being baked: boxes go to its builder instead of the screen
let QFIRST = false;   // set while drawing the wheels: they always go down before the body, whatever the camera angle
// A fixed sort key for parts that must go at a set point: glass after the body, spoiler after the glass, roof last
let QKEY = null;
// The queue's entries are reused from a pool (MQ_POOL), each holding a box's or a wheel's arguments, so a model with a
// hundred boxes makes no closures or argument arrays a frame (every box of every car goes through here each frame)
const MQ_POOL = [];
let MQ_USED = 0;
function queued(fn) {
  const prev = MODEL_Q, q = [], base = MQ_USED;
  MQ_CP = null; MODEL_Q = q; fn(); MODEL_Q = prev;
  q.sort((a, b) => b.d - a.d);
  for (const e of q) {
    if (e.wh) { CUR_PITCH = 0; CUR_WHEEL = true; drawWheelNow(e.cp, e.u0, e.u1, e.v0, e.v1, e.z0, e.z1, e.side); CUR_WHEEL = false; }
    else { CUR_PITCH = e.pz; CUR_WHEEL = e.wheel; DIRT.now = e.dk; drawBoxNow(e.cp, e.u0, e.u1, e.v0, e.v1, e.z0, e.z1, e.side, e.top, e.end, e.lamps); CUR_PITCH = 0; CUR_WHEEL = false; DIRT.now = 0; }
  }
  MQ_USED = base;   // (a queue drawn inside fn has already given its entries back)
}
function mqEntry(d) {
  const e = MQ_POOL[MQ_USED] || (MQ_POOL[MQ_USED] = {d: 0, wh: false, cp: null, u0: 0, u1: 0, v0: 0, v1: 0, z0: 0, z1: 0, side: null, top: null, end: null, lamps: null, pz: 0, wheel: false, dk: 0});
  MQ_USED++; e.d = d; MODEL_Q.push(e);
  return e;
}
// The ground under a model's frame, for the boxes' sort: one elev() per model, not per box (forgotten by each queued())
let MQ_CP = null, MQ_X = 0, MQ_Y = 0, MQ_Z = 0;
function drawBox(cp, u0, u1, v0, v1, z0, z1, side, top, end, lamps) {
  if (GLS_REC) return GLS_REC(cp, u0, u1, v0, v1, z0, z1, side, top, end, lamps);
  if (!MODEL_Q) return drawBoxNow(cp, u0, u1, v0, v1, z0, z1, side, top, end, lamps);
  // Sort by the box's nearest point to the camera, so a big box is judged by the face that is actually in front
  const rx = -cp.hy, ry = cp.hx;
  const lu = (CAMX - cp.x) * cp.hx + (CAMY - cp.y) * cp.hy, lv = (CAMX - cp.x) * rx + (CAMY - cp.y) * ry;
  if (cp !== MQ_CP || cp.x !== MQ_X || cp.y !== MQ_Y) { MQ_CP = cp; MQ_X = cp.x; MQ_Y = cp.y; MQ_Z = cp.zb === undefined ? elev(cp.x, cp.y) : cp.zb; }
  const camZ = CAMZ - MQ_Z;
  // Parts given a fixed key keep their place in the order; parts that share a key sort among themselves by distance
  const near = Math.hypot(lu - clamp(lu, u0, u1), lv - clamp(lv, v0, v1), camZ - clamp(camZ, z0, z1));
  const e = mqEntry(QFIRST ? 1e9 : QKEY !== null ? QKEY + near : near);
  e.wh = false; e.cp = cp; e.u0 = u0; e.u1 = u1; e.v0 = v0; e.v1 = v1; e.z0 = z0; e.z1 = z1; e.side = side; e.top = top; e.end = end; e.lamps = lamps;
  e.pz = QFIRST ? 0 : BODY_PITCH;   // wheels stay put; the body pitches over them
  e.wheel = QFIRST; e.dk = DIRT.kind;   // (what it is made of, for the dirt: 193)
}
let CUR_WHEEL = false;   // a wheel is being drawn: it stays on the ground within its travel while the body moves on its springs
const wheelDz = (R, u0, u1, v0, v1) => { const q = rigidPt(R, (u0 + u1) / 2, (v0 + v1) / 2, 0); return clamp(elev(q[0], q[1]) - q[2], -R.td, R.tb); };
let BODY_PITCH = 0, CUR_PITCH = 0;   // the player's body pitch while its model is queued, and while a box is drawn
function drawBoxNow(cp, u0, u1, v0, v1, z0, z1, side, top, end, lamps) {
  if (GLC.rec) return glcBox(cp, u0, u1, v0, v1, z0, z1, side, top, end);   // (on the graphics chip: see GLC)
  const rx = -cp.hy, ry = cp.hx, pt = CUR_PITCH;
  const R = RIGID, wdz = R && CUR_WHEEL ? wheelDz(R, u0, u1, v0, v1) : 0, P = R ? (u, v, z) => { const q = rigidPt(R, u, v, z, pt); return projZ(q[0], q[1], q[2] + wdz); }
    : cp.zb !== undefined ? (u, v, z) => projZ(cp.x + cp.hx * u + rx * v, cp.y + cp.hy * u + ry * v, cp.zb + z)
    : (u, v, z) => proj(cp.x + cp.hx * u + rx * v, cp.y + cp.hy * u + ry * v, z + u * pt + LIFT);
  const ex = CAMX - cp.x, ey = CAMY - cp.y, ez = CAMZ - (R ? R.oz : cp.zb !== undefined ? cp.zb : elev(cp.x, cp.y));
  const cu = R ? ex * R.fx + ey * R.fy + ez * R.fz : ex * cp.hx + ey * cp.hy;
  const cv = R ? ex * R.rx + ey * R.ry + ez * R.rz : ex * rx + ey * ry;
  const camZ = R ? ex * R.ux + ey * R.uy + ez * R.uz : ez;
  if (DIRT.cur && !CUR_WHEEL && R && ctx.globalAlpha > 0.99) return dirtBoxNow(P, cu, cv, camZ, u0, u1, v0, v1, z0, z1, side, top, end);   // (dirty: 193)
  const quad = (a, b, c, d, col) => seamFill([P(...a), P(...b), P(...c), P(...d)], NIGHT_K !== null ? nightTint(col, NIGHT_K) : col);
  const dot = (u, v, z, col) => {
    const p = P(u, v, z);
    if (!p) return;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1], 0.14 * F / p[2], 0, Math.PI * 2); ctx.fill();
  };
  if (DENT_ON && !CUR_WHEEL && R && dentReaches(DENT_ON, u0, u1, v0, v1, z0 - DENT_DZ, z1 - DENT_DZ)) {   // (pushed in here: 143-dents.js)
    const T = (a, b, c, d, e, f, g, h, i, j, k, l) => seamFill([P(a, b, c), P(d, e, f), P(g, h, i), P(j, k, l)], `rgb(${DQ_R | 0},${DQ_G | 0},${DQ_B | 0})`), st = DENT_ON, dz = DENT_DZ;
    if (cu > u1) dentQuad(st, dz, end, u1, v0, z0, u1, v1, z0, u1, v1, z1, u1, v0, z1, T, 0.24);
    if (cu < u0) dentQuad(st, dz, end, u0, v0, z0, u0, v1, z0, u0, v1, z1, u0, v0, z1, T, 0.24);
    if (cv > v1) dentQuad(st, dz, side, u0, v1, z0, u1, v1, z0, u1, v1, z1, u0, v1, z1, T, 0.24);
    if (cv < v0) dentQuad(st, dz, side, u0, v0, z0, u1, v0, z0, u1, v0, z1, u0, v0, z1, T, 0.24);
    if (camZ > z1) dentQuad(st, dz, top, u0, v0, z1, u1, v0, z1, u1, v1, z1, u0, v1, z1, T, 0.24);
    return;
  }
  if (cu > u1) {
    quad([u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1], end);
    if (lamps) { dot(u1, -0.6, 0.6, lamps[0]); dot(u1, 0.6, 0.6, lamps[0]); }
  }
  if (cu < u0) {
    quad([u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1], end);
    if (lamps) { dot(u0, -0.6, 0.6, lamps[1]); dot(u0, 0.6, 0.6, lamps[1]); }
  }
  if (cv > v1) quad([u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1], side);
  if (cv < v0) quad([u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1], side);
  if (R && R.under && camZ < z0) quad([u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0], end);   // (its underside, on a machine rolled over)
  if (camZ > z1) quad([u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1], top);
}
// Fill a face and stroke its edge in the same color, so neighboring faces meet without hairline gaps
function seamFill(pts, col) {
  if (pts.length < 3 || pts.some(p => !p)) return;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
// A soft shadow under a model, so it sits on the road
function shadowUnder(cp, len, wid) {
  if (RIDE && RIDE.held) return;   // (on a trailer's deck, 409-trailer.js: the trailer's own shadow is enough)
  const q = proj(cp.x, cp.y, 0.02);
  if (!q) return;
  const k = F / q[2];
  if (shadowQ() !== 'off') return;   // (with Shadows on, the cars' real shadows (225) stand in for it, even at night)
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(q[0], q[1], len * k, wid * k * 0.35, 0, 0, Math.PI * 2); ctx.fill();
}
// The truck seen from outside: wheels, a white body and cab, and a dark windshield
function drawTruckModel() { queued(drawTruckModelRaw); }
function drawTruckModelRaw() { drawShapeModelRaw(CARS.pickup); }
// 2007 Ram 3500: a crew cab with a long bed and dual rear wheels, a tall hood with the chrome crosshair grille,
// a chrome bumper and big tow mirrors. Wheels go down first, glass after the body, the roof last.
function drawRamModel() { queued(drawRamModelRaw); }
function drawRamModelRaw() {
  const cp = {x: S.x, y: S.y, hx: Math.cos(S.h), hy: Math.sin(S.h)};
  if (!SHOWCASE) shadowUnder(cp, 3.4, 1.45);
  const red = (SHOWCASE ? SHOW.car.paint : CFG.paint) || '#9e1b1f', rt = tint(red, 0.1), rb = tint(red, -0.15), chrome = '#c9c9c4', chT = '#e2e2dc', chD = '#9a9a95';
  const tire = ['#2a2724', '#36322e', '#201e1b'];
  const dmg = handDamage('ram', red), st = dmg ? dmg.step : 0, sag = st >= 2 ? 0.07 : 0, D = DENT_ON;   // a sagging bumper from 70% body
  // Tires: singles at the front, duals at the back
  QFIRST = true;
  const W = wheelLook({hub: '#b9b9b4'}), [aF, aR, wst] = wheelTurns('ram', 0.4, 4.05);
  for (const s of [-1, 1]) {
    drawWheel(cp, 2.15, s * 0.86, 0.4, 0.15, aF, clamp(wst, -0.6, 0.6), W);
    for (const v of [0.8, 1.15]) drawWheel(cp, -1.9, s * v, 0.4, 0.15, aR, 0, W);
  }
  QFIRST = false;
  // Body: one solid lower body the full length, with the dually fender flares at the back
  drawBox(cp, -3.2, 3.2, -1.0, 1.0, 0.55, 1.1, red, rt, rb, null);
  drawBox(cp, -2.7, -1.1, -1.34, -1.0, 0.6, 1.12, red, rt, rb, null);
  drawBox(cp, -2.7, -1.1, 1.0, 1.34, 0.6, 1.12, red, rt, rb, null);
  // Tall hood, with a chrome grille face and the body-color crosshair across it
  drawBox(cp, 1.4, 3.2, -0.98, 0.98, 1.1, 1.52, red, rt, chrome, null);
  drawBox(cp, 3.2, 3.24, -0.07, 0.07, 0.7, 1.5, red, rt, red, null);
  drawBox(cp, 3.2, 3.24, -0.62, 0.62, 1.06, 1.14, red, rt, red, null);
  // Headlamps either side of the grille, and the chrome bumper below
  for (const s of [-1, 1]) { const smashed = st >= 5 || (st >= 3 && s > 0) || (D && D.lampF.some((x, i) => x && Math.sign(lampSpots('ram').fronts[i].v) === s));   // smashed lamps go dark: the right one first
    drawBox(cp, 3.18, 3.23, s > 0 ? 0.64 : -0.97, s > 0 ? 0.97 : -0.64, 1.12, 1.4, smashed ? '#2a2724' : '#d9d6cc', smashed ? '#36322e' : '#d9d6cc', smashed ? '#3a3630' : '#fff6d6', null); }
  if (st < 4 && !(D && D.bf > 1)) drawBox(cp, 3.2, 3.38, -1.0, 1.0, 0.5 - sag, 0.78 - sag, chrome, chT, chD, null);   // below 40% the front bumper is gone
  // Bed: dark floor, walls and tailgate, with red tail lamps on the back corners
  drawBox(cp, -3.15, -0.65, -0.88, 0.88, 1.1, 1.14, '#2d2a27', '#3a3631', '#2d2a27', null);
  const wall = tint(red, -0.06);
  drawBox(cp, -3.2, -0.65, -1.0, -0.88, 1.1, 1.48, wall, rt, rb, null);
  drawBox(cp, -3.2, -0.65, 0.88, 1.0, 1.1, 1.48, wall, rt, rb, null);
  drawBox(cp, -3.2, -3.08, -0.88, 0.88, 1.1, 1.48, wall, rt, rb, null);
  for (const s of [-1, 1]) drawBox(cp, -3.24, -3.2, s > 0 ? 0.78 : -1.0, s > 0 ? 1.0 : -0.78, 1.1, 1.45, '#c23a2a', '#c23a2a', '#e04a32', null);
  // Crew cab: the body up to the window line, then glass, then the roof
  drawBox(cp, -0.6, 1.4, -0.98, 0.98, 1.1, 1.55, red, rt, rb, null);
  QKEY = -5e8; DIRT.kind = 1; drawBox(cp, -0.5, 1.25, -0.95, 0.95, 1.55, 1.92, '#141b23', '#1c2630', '#141b23', null); DIRT.kind = 0; QKEY = null;
  QKEY = -1e9; drawBox(cp, -0.55, 1.18, -0.93, 0.93, 1.92, 2.0, red, rt, rb, null); QKEY = null;
  // Tow mirrors on the doors
  for (const s of [-1, 1]) drawBox(cp, 1.0, 1.18, s > 0 ? 1.0 : -1.38, s > 0 ? 1.38 : -1.0, 1.5, 1.82, '#1b1a18', '#2a2825', '#1b1a18', null);
  if (dmg) drawDamagePatches(cp, dmg);
  rustFlat(cp, 'ram');
}
// The Celica ST coupe: drawn from its parts list (CARS.celica.shape) like the roster cars
// (smooth on WebGL within 70 m of the camera; farther off, on Classic, or if its shader fails, the box model)
function drawCelicaModel() { if (SETTINGS.models === 'real' && GLC.rec && !LOC && Math.hypot(CAMX - S.x, CAMY - S.y) < 70 && celgInit()) drawCelicaSmooth(); else queued(() => drawShapeModelRaw(CARS.celica)); }
// A roster car seen from outside, built from its parts list (see the key above the roster cars).
// Same order as the hand-built cars: wheels first, then the body by distance, glass (-5e8), spoilers (-6e8), roof last (-1e9).
// Visible damage on your career car's model, worse as its body condition falls. Each car has its own fixed layout of
// damage (seeded by its uid), revealed step by step: scuffs along the sides below 85%, a gray primer fender and a
// sagging front bumper below 70%, a dent and a smashed headlight below 55%, the rear bumper gone and a door in another
// color below 40%, and more of the same below 25%. Painted damage goes on as thin patches laid on the body's side (the
// biggest painted box), standing a couple of centimeters proud so the depth sort shows them on the near side only.
let DRAW_PLAYER = false, PARKED_CAR = false;   // (PARKED_CAR: a parked car in Willow Bend, its lamps off)
// WEAR_CAR: another car being drawn with its own wear, not just clean paint (a listing you have gone to see: 409-meetups.js;
// your story car on the home menu: 220, 399).
// CFG.ownLook: a copy of a story car whose looks your free-drive car has (a Studio shoot, 409-studio-cars.js).
// wornCar(player): whose wear the model being drawn shows, or null
let WEAR_CAR = null;
const DMG_CACHE = [];   // (the last few plans: yours, and the one you are looking at)
const wornCar = player => { const c = player && !SHOWCASE ? CAREER_CAR || CFG.ownLook : WEAR_CAR; return c && wearBody(c) < 85 ? c : null; };
const wearSeed = c => c.wear !== undefined ? c.wear : c.uid;   // (a car from a meetup keeps the look it had there)
function damagePlan(car, uid, body, paint) {
  const step = body < 25 ? 5 : body < 40 ? 4 : body < 55 ? 3 : body < 70 ? 2 : body < 85 ? 1 : 0;
  const key = car.body + ':' + uid + ':' + step + ':' + paint;
  for (const p of DMG_CACHE) if (p.key === key) return p;
  const parts = car.shape.parts, rnd = seeded(uid * 7919 + 13), mods = new Map(), patches = [];
  const minU = Math.min(...parts.map(q => q[1])), maxU = Math.max(...parts.map(q => q[2]));
  const main = parts.filter(q => ['p', 's'].includes(q[0])).reduce((m, q) => (q[2] - q[1]) * (q[6] - q[5]) > (m[2] - m[1]) * (m[6] - m[5]) ? q : m);
  const W = main[4] + 0.02, zb = main[5], zt = main[6], h = zt - zb;
  const [ra, fa] = axleSpan(car.shape), mid = (fa + ra) / 2;
  const base = /^#[0-9a-f]{6}$/i.test(paint) ? paint : '#888888';
  const dark = c => [c, tint(c, 0.06), tint(c, -0.2)], primer = ['#8f8e88', '#a2a19a', '#7a7974'];
  const side = () => (rnd() < 0.5 ? -1 : 1);
  const patch = (sd, u0, u1, z0, z1, look) => {
    u0 = clamp(u0, main[1] + 0.02, main[2] - 0.02); u1 = clamp(u1, main[1] + 0.04, main[2] - 0.02); z0 = clamp(z0, zb + 0.01, zt - 0.02); z1 = clamp(z1, zb + 0.03, zt - 0.01);
    // Laid on the outermost painted box under it (a fender flare stands out further than the body)
    const w = Math.max(W, ...parts.filter(q => ['p', 's'].includes(q[0]) && q[1] < u1 && q[2] > u0 && q[5] < z1 && q[6] > z0).map(q => q[4] + 0.02));
    patches.push({v0: sd > 0 ? w - 0.005 : -w - 0.015, v1: sd > 0 ? w + 0.015 : -w + 0.005, u0, u1, z0, z1, look});
  };
  // Short end pieces only: a bumper is chrome or black trim within 30 cm of the end, under 70 cm long and over 50 cm wide (not a tailpipe)
  const bumper = front => parts.map((q, i) => i).filter(i => ['c', 'k'].includes(parts[i][0]) && parts[i][6] < 0.8 && parts[i][2] - parts[i][1] < 0.7 && parts[i][4] - parts[i][3] > 0.5
    && (front ? parts[i][2] > maxU - 0.3 : parts[i][1] < minU + 0.3));
  const lamps = parts.map((q, i) => i).filter(i => ['hl', 'pl'].includes(parts[i][0])).sort(() => rnd() - 0.5);   // (pl: a pop-up's lens)
  const s1 = side(), s2 = -s1;
  if (step >= 1) for (let n = 0; n < 2; n++) {   // scuffs: long gray streaks low on the sides
    const u = ra + rnd() * (fa - ra), z = zb + h * (0.15 + rnd() * 0.4);
    patch(n ? s2 : s1, u - 0.3 - rnd() * 0.3, u + 0.3 + rnd() * 0.3, z, z + 0.04 + rnd() * 0.04, dark(mixHex(base, '#6a665e', 0.45)));
  }
  if (step >= 2) {
    patch(s1, fa - 0.4, fa + 0.5, zb + h * 0.1, zt - h * 0.1, primer);   // a primer front fender
    for (const i of bumper(true)) { const q = parts[i].slice(); q[5] -= 0.07; q[6] -= 0.07; mods.set(i, {box: q}); }   // sagging
  }
  if (step >= 3) {
    const u = mid + (rnd() - 0.5) * 0.4;
    patch(s2, u - 0.3, u + 0.3, zb + h * 0.3, zb + h * 0.75, dark(mixHex(base, '#000000', 0.35)));   // a dent's shadow
    if (lamps[0] !== undefined) mods.set(lamps[0], {broken: true});
  }
  if (step >= 4) {
    for (const i of bumper(false)) mods.set(i, null);   // the rear bumper has fallen off
    const other = PAINTS[1 + Math.floor(rnd() * (PAINTS.length - 1))][1];
    patch(s1, mid - 0.45, mid + 0.35, zb + h * 0.05, zt - h * 0.05, dark(other));   // a scrapyard door in another color
  }
  if (step >= 5) {
    patch(s2, ra - 0.5, ra + 0.4, zb + h * 0.1, zt - h * 0.1, primer);   // a primer rear quarter
    const u = mid + (rnd() - 0.5) * 0.6;
    patch(s1, u - 0.25, u + 0.25, zb + h * 0.2, zb + h * 0.55, dark(mixHex(base, '#1a1816', 0.35)));
    if (lamps[1] !== undefined) mods.set(lamps[1], {broken: true});
  }
  const plan = {key, mods, patches, step};
  DMG_CACHE.unshift(plan); if (DMG_CACHE.length > 4) DMG_CACHE.pop();
  return plan;
}
// The damage patches lie flat on the body side, so the nearest-point sort would put a patch near the end of a long body
// box behind it. They are drawn after the body instead (sorted with the glass), and only on the side facing the camera.
function drawDamagePatches(cp, plan) {
  const camV = -(CAMX - cp.x) * cp.hy + (CAMY - cp.y) * cp.hx;
  QKEY = -4.9e8;
  for (const q of plan.patches) if ((q.v0 + q.v1) * camV > 0) drawBox(cp, q.u0, q.u1, q.v0, q.v1, q.z0, q.z1, q.look[0], q.look[1], q.look[2], null);
  QKEY = null;
}
// The hand-built Ram: its damage is laid out from its side-view parts list (sideShape, the same boxes)
const handDamage = (id, paint) => { const w = wornCar(DRAW_PLAYER); return w && damagePlan({body: id, shape: CARS[id].sideShape}, wearSeed(w), wearBody(w), paint); };
// A box model's colors by part kind: [side, top, end] for each. Built once per car, paint, window tint (gt) and lamp
// state (lit: headlamps, tail: tail lamps) and kept (SHAPE_LOOKS), not rebuilt for every car every frame; never changed
// once made. SHAPE_LEN: a parts list's length, for the shadow.
const SHAPE_LOOKS = new WeakMap(), SHAPE_LEN = new WeakMap();
// The fixed sort keys of the parts that must go at a set point (see QKEY)
const SHAPE_KEY_OF = {dw: -4.9e8, dy: -4.9e8, dr: -4.9e8, dk: -4.9e8, dn: -4.95e8, db: -5.06e8, rd: -1.02e9, rn: -1.03e9, ks: -4.9e8, g: -5e8, i: -5e8, pu: -5e8, pp: -5e8, pl: -5.05e8, s: -6e8, sk: -6e8, r: -1e9, rk: -1e9, rg: -1.05e9, rw: -1.1e9};
function shapeLook(car, paint, gt, lit, tail) {
  let m = SHAPE_LOOKS.get(car);
  if (!m) SHAPE_LOOKS.set(car, m = new Map());
  const key = paint + '|' + (gt || '') + '|' + (lit ? 1 : 0) + (tail ? 1 : 0);
  let look = m.get(key);
  if (look) return look;
  if (m.size > 32) m.clear();
  const P = [paint, tint(paint, 0.1), tint(paint, -0.15)], blk = ['#161413', '#1f1c1a', '#121010'];
  const glass = gt ? [gt, tint(gt, 0.07), gt] : ['#141b23', '#1c2630', '#141b23'];   // (gt: a window tint)
  look = {
    p: P, s: P, r: P, k: blk, sk: blk, rk: blk, i: ['#131212', '#1a1817', '#131212'], c: ['#c9c9c4', '#e2e2dc', '#9a9a95'],
    g: glass, rg: glass, hl: [blk[0], blk[1], '#fff6d6'], hlt: [blk[0], '#e8e4d0', '#e8e4d0'], tl: ['#a8261c', '#c23a2a', '#d8402c'],
    pu: ['#1d2630', '#2a3440', '#fff6d6'], w: ['#e8e4da', '#f2eee4', '#d8d3c6'], rw: ['#e8e4da', '#f2eee4', '#d8d3c6'],
    wd: ['#8a5a32', '#9c6a3c', '#6e4626'],   // a wooden cargo bed
    gn: ['#1f6a3a', '#2a7a46', '#185a30'],   // Gino's green
    bf: [P[0], '#2c2723', P[2]],              // a pickup bed: painted sides, a dark floor on top
    hc: (c => [c, tint(c, 0.1), tint(c, -0.15)])((car.horse && car.horse.coat) || '#7a4a2a'),   // the buggy horse's coat
    pp: [blk[0], P[1], blk[2]], pl: [blk[0], blk[1], '#fff6d6'],   // a raised pop-up: black housing under a painted cover, and its lens
    am: ['#c27a22', '#d68c30', '#e89a3a'], tr: ['#4a1210', '#5a1712', '#6a1a14'], ks: blk,   // amber lamps, a dark red tail panel, side trim
    wc: ['#7e7f7b', '#9a9b97', '#7e7f7b'],   // silver plastic wheel covers
    ...BOOM_LOOK, ...DECAL_LOOK
  };
  if (car.cols) for (const k in car.cols) look[k] = [car.cols[k], tint(car.cols[k], 0.12), tint(car.cols[k], -0.15)];   // (a motorcycle's own extra colors, xa xb xc: 022-bike-kit.js)
  if (lit) { look.hl = [blk[0], '#fff8e0', '#ffffff']; look.pl = [blk[0], '#fff8e0', '#ffffff']; look.hlt = ['#fff8e0', '#ffffff', '#ffffff']; look.pu = ['#1d2630', '#2a3440', '#ffffff']; }
  if (tail) look.tl = ['#e0301e', '#f04a34', '#ff5a3c'];
  // The rider: helmet or cap, jacket, trousers and gloves (or bare hands), in the machine's own colors
  const R = car.rider || {hat: '#c4161c', top: '#2c4a7a', legs: '#3a4f6e', hands: '#1a1a1a'}, sh3 = c => [c, tint(c, 0.12), tint(c, -0.15)];
  Object.assign(look, {rh: sh3(R.hat), rj: sh3(R.top), rp: sh3(R.legs), rs: sh3(R.hands)});
  m.set(key, look);
  return look;
}
function drawShapeModelRaw(car) {
  const sh = car.shape, cp = {x: S.x, y: S.y, hx: Math.cos(S.h), hy: Math.sin(S.h)};
  // Cosmetic mods (COSM_DRAW, set by drawModelOf; 405-cosmetics.js): the body moved by the ride height, the extra parts
  // after the car's own (so a damage plan's indexes still hold), and other wheels
  const X = COSM_DRAW && (COSM_DRAW.cosmParts || COSM_DRAW.rideDz) ? COSM_DRAW : null, cdz = X ? X.rideDz || 0 : 0, ws = COSM_DRAW && COSM_DRAW.wheelStyle;
  let parts = sh.anim && CFG.body === car.body ? sh.anim() : X ? cosmBoxParts(sh.parts, X) : sh.parts;   // a horse's legs move with its stride
  if (car.body === 'celica' && celPop() > 0.5) parts = parts.concat(cdz ? CEL_POP_BOXES.map(p => [p[0], p[1], p[2], p[3], p[4], p[5] + cdz, p[6] + cdz]) : CEL_POP_BOXES);   // (Classic: the pop-ups snap up half way)
  if (PARKED_CAR === 'empty' && parts === sh.parts) parts = sh.empty || (sh.empty = sh.parts.filter(q => !riderPart(q, sh)));   // (a bike on its stand: nobody aboard)
  if ((WK.on && DRAW_PLAYER) || (PARKED_CAR === 'empty' && sh.anim)) parts = parts.filter(q => !riderPart(q, sh));   // (you got off and are walking: an empty seat; 409-walk.js)
  let len = parts === sh.parts ? SHAPE_LEN.get(parts) : undefined;
  if (len === undefined) { len = Math.max(...parts.map(p => p[2])) - Math.min(...parts.map(p => p[1])); if (parts === sh.parts) SHAPE_LEN.set(parts, len); }
  if (!SHOWCASE) shadowUnder(sh.shadowU ? {x: cp.x + cp.hx * sh.shadowU, y: cp.y + cp.hy * sh.shadowU, hx: cp.hx, hy: cp.hy} : cp, len / 2 + 0.1, 1.0);   // (a trailer's body sits behind its origin, the kingpin)
  const paint = (SHOWCASE ? SHOW.car.paint : (CFG.body === car.body || (car.topOf && CARS[CFG.body] === car)) && CFG.paint) || car.paint;   // (or its copy with the top changed: 404-tops.js)
  // Lit lamps: the headlamp lenses white-hot, the tail lamps a brighter red
  const lit = !SHOWCASE && !PARKED_CAR && (DRAW_PLAYER ? ownLightsLit() : otherLit(car.body === 'celica'));
  const tail = !SHOWCASE && !PARKED_CAR && (DRAW_PLAYER ? S.lightsOn || (NIGHT_CAR && NIGHT_CAR.brake) : othersLit() || !!(NIGHT_CAR && NIGHT_CAR.brake));
  const look = shapeLook(car, paint, COSM_DRAW && COSM_DRAW.glass, lit, tail), P = look.p, keyOf = SHAPE_KEY_OF;
  // Wheels: a tire at each corner, sized from the car's rolling radius
  QFIRST = true;
  const tr = (ws && ws.r) || (CFG.body === car.body ? CFG.r : car.r), wv = (ws && ws.track) || 0, wtw = (ws && ws.w) || sh.tw;   // (cosmetic wheels: their radius, extra track and tire width)
  const frontU = axleSpan(sh)[1];
  const wc = sh.wheelCol ? [sh.wheelCol, tint(sh.wheelCol, 0.12), tint(sh.wheelCol, -0.15)] : ['#161413', '#1f1c1a', '#161413'];   // (the buggy's wheels are wood)
  if (!sh.noWheels) {
    const W = ws ? cosmWheelLook(sh, ws) : wheelLook(sh), rearU = Math.min(...sh.axles), [aF, aR, st] = wheelTurns(car.body, tr, frontU - rearU);
    for (const u of sh.axles) for (const s of (sh.bike || (sh.trike && u === frontU) ? [0] : [-1, 1])) {
      // Dual tires (a semi's drive axles and its trailer's): two side by side at each end of the axle, with a little gap
      if (sh.duals && (u !== frontU || sh.allDuals)) for (const o of [-1, 1]) drawWheel(cp, u, s * (sh.track + o * (sh.tw + 0.015)), tr, sh.tw, aR, 0, W);
      else if (sh.rF && u === frontU) drawWheel(cp, u, 0, sh.rF, sh.twF, aF * tr / sh.rF, clamp(st, -0.6, 0.6), W);   // (a motorcycle's front wheel is its own size)
      else drawWheel(cp, u, s * (sh.track + wv), tr, wtw, u === frontU ? aF : aR, u === frontU ? clamp(st, -0.6, 0.6) : 0, W);
    }
  }
  QFIRST = false;
  const worn = sh.anim ? null : wornCar(DRAW_PLAYER), plan = worn && damagePlan(car, wearSeed(worn), wearBody(worn), paint), D = DENT_ON;
  const camV = -(CAMX - cp.x) * cp.hy + (CAMY - cp.y) * cp.hx, camU = (CAMX - cp.x) * cp.hx + (CAMY - cp.y) * cp.hy;   // where the camera is, in the car's frame
  const ord = classicKeys(car, parts, camU, camV, CAMZ - elev(cp.x, cp.y));   // (142: the Classic renderer's true order, for the cars that ask for it)
  parts.forEach((part, idx) => {
    let [k, u0, u1, v0, v1, z0, z1] = part, c = look[k] || P;
    if (k === 'wc') return;   // (the old flat wheel covers: the round wheels' hubs take sh.hub's color)
    if ((k === 'ks' || DECAL_SIDE[k]) && (v0 + v1) * camV < 0) return;   // side trim and decals lie on the body: only the near side's, drawn after the body
    if (k === 'pl' && camU < u1) return;   // a pop-up's lens: drawn after its housing, and only seen from ahead
    if (D && D.mods.has(idx) && D.mods.get(idx) === null) return;   // knocked off in a crash (143-dents.js)
    const d = plan && plan.mods.get(idx);
    if (plan && plan.mods.has(idx) && d === null) return;   // fallen off
    if (d && d.box) { [, u0, u1, v0, v1, z0, z1] = d.box; z0 += cdz; z1 += cdz; }   // (a loose part, moved with the body)
    if ((d && d.broken) || (D && D.mods.has(idx))) c = [c[0], c[1], '#3a3630'];   // the lamp lens smashed: dark
    QKEY = ord ? ord[idx] : keyOf[k] ?? null;
    if (DIRT.cur) DIRT.kind = dirtKind(k);
    drawBox(cp, u0, u1, v0, v1, z0, z1, c[0], c[1], c[2], null);
  });
  QKEY = null; DIRT.kind = 0;
  if (plan) drawDamagePatches(cp, cdz ? cosmShiftPlan(plan, cdz) : plan);
  if (!sh.anim) rustFlat(cp, car.body, cdz);   // (192: the shader does it where it can)
}

