/* ---------- The walk-around garage (the 3D story mode's first room) ---------- */
// The career's garage as a place: a block-walled shop you walk round in first person (WASD, the mouse or the arrow keys
// to look), with every car you own parked in a bay, the current one on the two-post lift in the workshop end, and a
// workbench, pegboard, tool chest, shelves, tires and a compressor. Look at a car to read its name and condition; E
// drives it (as My Garage's Drive), C makes it the current car; E at the side door, or Esc, goes back to the career.
// The building grows with the garage's size (two rows of bays, half the cars a side).
//
// How it is drawn: on the WebGL ground's canvas (GLT.cv), copied onto the main canvas, then the 2D readouts on top.
// The room is one static mesh with its own shader (position, normal, color, a pattern number): the patterns (concrete,
// block, pegboard, roll-up door slats, wood) and the lights (the nearest 16 fluorescent fixtures and the daylight from
// the windows) are worked out per pixel. Cars that can take a smooth body (Settings > Car models: Realistic) are drawn
// by the smooth shader (203) with the same camera, built one a frame as you walk in; the rest, and every car until
// its smooth body is ready, are boxes from its shape in the room's shader. The camera is the game's, truly tilted
// (uTilt, TILT_GLSL in 100), and both shaders share one depth buffer exactly.
// The main loop hands its frames here while GW.on (frame, 300-main-loop.js).
const GW = {on: false, x: 0, y: 0, yaw: 0, pitch: 0, bob: 0, step: 0, keys: {}, drag: null, L: 20, gl: null, prog: null, loc: null, room: null, shade: null,
  cars: [], obst: [], lights: [], door: null, spots: [], target: null, msg: '', msgT: 0, fail: false, last: 0, W: 15, spec: null};
const GW_WD = 15, GW_H = 4.6, GW_BAY = 3.4, GW_SHOP = 9, GW_EYE = 1.66, GW_R = 0.28;
// Colors as 0-1 numbers, from '#rrggbb'
const gwRgb = h => {
  if (h[0] !== '#') { const m = h.match(/[\d.]+/g); return [m[0] / 255, m[1] / 255, m[2] / 255]; }   // ('rgb(r, g, b)', as tint() gives)
  const n = parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
};

// ---- The mesh builder: 11 floats a vertex (position, normal, color with alpha, pattern), triangles, no indices
function gwMesh() { return {v: []}; }
function gwTri(M, a, b, c, n, col, k) {
  for (const p of [a, b, c]) M.v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], col[3] ?? 1, k);
}
function gwQuad(M, a, b, c, d, n, col, k) { gwTri(M, a, b, c, n, col, k); gwTri(M, a, c, d, n, col, k); }
// An upright box; col is one color or {top, side, xp, xn, yp, yn, bot} (each face falls back to side, then the first
// color given); faces listed in skip are left out (a box against a wall)
function gwBox(M, x0, x1, y0, y1, z0, z1, col, k = 0, skip = '') {
  const C = typeof col === 'string' ? {side: col} : col, base = C.side || C.top || C.xp || C.yp;
  const f = n => gwRgb(C[n] || C.side || base), K = typeof k === 'number' ? {} : k, kk = n => typeof k === 'number' ? k : (K[n] ?? K.side ?? 0);
  if (!skip.includes('t')) gwQuad(M, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], f('top'), kk('top'));
  if (z0 > 0.001) gwQuad(M, [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [0, 0, -1], f('bot'), kk('bot'));
  if (!skip.includes('X')) gwQuad(M, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0], f('xp'), kk('xp'));
  if (!skip.includes('x')) gwQuad(M, [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [-1, 0, 0], f('xn'), kk('xn'));
  if (!skip.includes('Y')) gwQuad(M, [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0], f('yp'), kk('yp'));
  if (!skip.includes('y')) gwQuad(M, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], f('yn'), kk('yn'));
}
// A cylinder along an axis ('x', 'y' or 'z') through (cx, cy, cz), radius r, from a0 to a1 along the axis, with caps
function gwCyl(M, axis, cx, cy, cz, r, a0, a1, col, capCol = col, k = 0, n = 16) {
  const c = gwRgb(col), cc = gwRgb(capCol);
  const P = (a, t) => { const p = Math.cos(t) * r, q = Math.sin(t) * r;
    return axis === 'z' ? [cx + p, cy + q, a] : axis === 'x' ? [a, cy + p, cz + q] : [cx + p, a, cz + q]; };
  const N = t => { const p = Math.cos(t), q = Math.sin(t); return axis === 'z' ? [p, q, 0] : axis === 'x' ? [0, p, q] : [p, 0, q]; };
  const ax = axis === 'z' ? [0, 0, 1] : axis === 'x' ? [1, 0, 0] : [0, 1, 0], ctr = a => axis === 'z' ? [cx, cy, a] : axis === 'x' ? [a, cy, cz] : [cx, a, cz];
  for (let i = 0; i < n; i++) {
    const t0 = i / n * Math.PI * 2, t1 = (i + 1) / n * Math.PI * 2, tm = (t0 + t1) / 2;
    gwQuad(M, P(a0, t0), P(a0, t1), P(a1, t1), P(a1, t0), N(tm), c, k);
    gwTri(M, ctr(a1), P(a1, t0), P(a1, t1), ax, cc, k);
    if (axis !== 'z' || a0 > 0.001) gwTri(M, ctr(a0), P(a0, t1), P(a0, t0), ax.map(x => -x), cc, k);
  }
}
// A soft dark patch on the floor (a contact shadow): an inner rectangle at alpha a fading to nothing over `fe` meters
function gwBlob(M, x0, x1, y0, y1, fe, a, z = 0.004) {
  const xs = [x0 - fe, x0, x1, x1 + fe], ys = [y0 - fe, y0, y1, y1 + fe], A = (i, j) => (i === 1 || i === 2) && (j === 1 || j === 2) ? a : 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const p = (ii, jj) => [xs[ii], ys[jj], z], q = [0, 0, 1];
    const va = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], al = [A(i, j), A(i + 1, j), A(i + 1, j + 1), A(i, j + 1)];
    for (const [s, t, u] of [[0, 1, 2], [0, 2, 3]]) for (const w of [s, t, u]) M.v.push(...va[w], ...q, 0, 0, 0, al[w], 12);
  }
}

// ---- Where everything goes
// Two rows of bays down the building past the workshop: row A against the front wall (the roll-up doors, cars nose in,
// facing the aisle), row B against the back wall (nose to the wall); the current car on the lift
function gwLayout() {
  const cur = CAREER.cars.find(c => c.uid === CAREER.current) || null, rest = CAREER.cars.filter(c => c !== cur);
  const nb = Math.max(4, Math.ceil(Math.max(garageMax(), rest.length) / 2));
  GW.L = GW_SHOP + nb * GW_BAY + 0.4;
  GW.nb = nb;
  const slots = [];
  if (cur) slots.push({car: cur, x: 4.9, y: GW_WD / 2, h: 0, lift: true});
  rest.forEach((car, i) => {
    const row = i % 2, bay = Math.floor(i / 2), b = rosterOf(car).body, E = CARS[b] ? gwExtent(b) : [-2.2, 2.2], len = E[1] - E[0];
    const y = row ? Math.min(GW_WD - 3.15, GW_WD - 0.85 - len / 2) : Math.max(3.15, 0.35 + len / 2);   // (a long truck stands out into the aisle, clear of the wall)
    slots.push({car, x: GW_SHOP + (bay + 0.5) * GW_BAY, y, h: Math.PI / 2, row});
  });
  return slots;
}
// A car's extent in its own frame (u0, u1, v0, v1, z1), from its box model
function gwExtent(b) {
  const C = CARS[b], sh = C && (C.shape || C.sideShape), P = sh && sh.parts;
  if (!P || !P.length) return [-2.2, 2.2, -0.85, 0.85, 1.4];
  let u0 = 9, u1 = -9, v0 = 9, v1 = -9, z1 = 0;
  for (const p of P) { u0 = Math.min(u0, p[1]); u1 = Math.max(u1, p[2]); v0 = Math.min(v0, p[3]); v1 = Math.max(v1, p[4]); z1 = Math.max(z1, p[6]); }
  if (sh.axles && sh.axles.length) { const r = C.r || 0.3; u0 = Math.min(u0, Math.min(...sh.axles) - r); u1 = Math.max(u1, Math.max(...sh.axles) + r); }
  return [u0, u1, Math.min(v0, -(sh.track || 0.7) - (sh.tw || 0.1)), Math.max(v1, (sh.track || 0.7) + (sh.tw || 0.1)), z1];
}
// A car's added parts as the drawing code takes them: its cosmetics, or a three-wheeler's wheelie bar (as applyMods, 410)
function carLook(b, m) {
  let X = null; try { X = cosmBuild(b, m); } catch (e) {}
  const n = !X && isAtc(b) ? tierOf(m.wheelie) : 0, t = n && ATC_PARTS.wheelie.tiers[n];
  return t && t.parts ? {cosmParts: t.parts, cosmKey: 'whbar' + n} : X;
}
// Everything one parked car needs: its id as drawn (a changed top is its own copy), paint (rusted), frame and extent
function gwCarEntry(s) {
  const car = s.car, b = rosterOf(car).body, C = CARS[b];
  if (!C) return null;
  const X = carLook(b, car.parts || {}), id = (X && X.topId) || b;
  const paint = rustPaint(paintOf(car), car.rust);
  const E = gwExtent(id), fx = Math.cos(s.h), fy = Math.sin(s.h), uc = (E[0] + E[1]) / 2;
  const ox = s.x - fx * uc, oy = s.y - fy * uc;   // (the car's origin, so the middle of its length sits in the bay)
  // its footprint in the world (headings are multiples of 90 degrees, so it stays a box)
  const cx = [E[0], E[1]].flatMap(u => [E[2], E[3]].map(v => [ox + fx * u - fy * v, oy + fy * u + fx * v]));
  const bx = [Math.min(...cx.map(p => p[0])), Math.max(...cx.map(p => p[0])), Math.min(...cx.map(p => p[1])), Math.max(...cx.map(p => p[1]))];
  return {car, b, id, X, paint, ox, oy, fx, fy, E, bx, lift: !!s.lift, row: s.row, smooth: null, boxGpu: null, tried: false};
}
// A box of a parked car that a dent reaches, its faces in pushed-in tiles (dentQuad, 143) lit as the flat face would be
function gwDentBox(M, e, D, dz, u0, u1, v0, v1, z0, z1, [side, top, end], k = 9) {
  const W = (u, v, z) => [e.ox + e.fx * u - e.fy * v, e.oy + e.fy * u + e.fx * v, z];
  const face = (n, col, ...q) => dentQuad(D, dz, col, ...q, (a, b, c, d, f, g, h, i, j, k, l, m) => gwQuad(M, W(a, b, c), W(d, f, g), W(h, i, j), W(k, l, m), n, [DQ_R / 255, DQ_G / 255, DQ_B / 255], k));
  const f = [e.fx, e.fy, 0], r = [-e.fy, e.fx, 0], neg = n => n.map(x => -x);
  face(f, end || side, u1, v0, z0, u1, v1, z0, u1, v1, z1, u1, v0, z1); face(neg(f), end || side, u0, v0, z0, u0, v1, z0, u0, v1, z1, u0, v0, z1);
  face(r, side, u0, v1, z0, u1, v1, z0, u1, v1, z1, u0, v1, z1); face(neg(r), side, u0, v0, z0, u1, v0, z0, u1, v0, z1, u0, v0, z1);
  face([0, 0, 1], top, u0, v0, z1, u1, v0, z1, u1, v1, z1, u0, v1, z1);
}
// A car's box model as a mesh in the world (the fallback, and the Retro look)
// with its dents and wear, and its own rims in black tires
function gwCarBoxes(M, e) {
  const C = CARS[e.id], sh = C.shape || C.sideShape;
  if (!sh || !sh.parts) return;
  const look = shapeLook(C, e.paint, e.X && e.X.glass, false, false), dz = (e.X && e.X.rideDz) || 0;
  const parts = e.X && e.X.cosmParts ? sh.parts.concat(e.X.cosmParts) : sh.parts;
  const D = dentState(e.car.dents, e.id), plan = C.shape && !sh.anim && wearBody(e.car) < 85 ? damagePlan(C, wearSeed(e.car), wearBody(e.car), e.paint) : null;
  DENT_CELL = 0.16;   // (set, the tiles no dent touches are drawn as one, 143: a bent car costs little)
  const W = (u, v) => [e.ox + e.fx * u - e.fy * v, e.oy + e.fy * u + e.fx * v];
  const along = Math.abs(e.fx) > 0.5;   // (the car lies along x: its front and back faces are the x faces)
  const dirt = M.wash ? null : dirtOfCar(e.car), DB = dirt && dirtShape(e.id), pat = kind => M.wash ? 30 + kind : kind ? 9 : 23;   // (mud and dust, mixed into the colors as in Classic: 193)
  const put = (u0, u1, v0, v1, z0, z1, cols, kind = 0) => {
    if (dirt) {
      const nz = z1 - z0 > 0.24 ? 3 : z1 - z0 > 0.1 ? 2 : 1, nu = Math.min(6, Math.ceil((u1 - u0) / 0.6)), bent = D && dentReaches(D, u0, u1, v0, v1, z0, z1);
      if (!bent && (nz > 1 || nu > 1)) { for (let i = 0; i < nu; i++) for (let j = 0; j < nz; j++) one(u0 + (u1 - u0) * i / nu, u0 + (u1 - u0) * (i + 1) / nu, v0, v1, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz, cols, kind, j === nz - 1); return; }
    }
    one(u0, u1, v0, v1, z0, z1, cols, kind, true);
  };
  const one = (u0, u1, v0, v1, z0, z1, cols, kind, lid) => {
    if (dirt) { const um = (u0 + u1) / 2, zm = (z0 + z1) / 2, f = (c, k, u, z) => dirtMix(c, kind, k, u, z, DB, [dirt, 1], null); cols = [f(cols[0], 0, um, zm), lid ? f(cols[1], 1, um, z1) : cols[1], f(cols[2] || cols[0], 2, um, zm)]; }
    if (D && dentReaches(D, u0, u1, v0, v1, z0, z1)) return gwDentBox(M, e, D, dz, u0, u1, v0, v1, z0 + dz, z1 + dz, cols, pat(kind));
    const a = W(u0, v0), c = W(u1, v1);
    const sideC = cols[0], topC = cols[1], endC = cols[2] || cols[0];
    const F = {top: topC, side: sideC};
    // the u faces (front and back) get the end color
    if (along) { F.xp = F.xn = endC; } else { F.yp = F.yn = endC; }
    gwBox(M, Math.min(a[0], c[0]), Math.max(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[1], c[1]), z0 + dz, z1 + dz, F, pat(kind));
  };
  parts.forEach((p, i) => {
    if (riderPart(p, sh)) return;   // (parked: nobody aboard)
    const m = plan && plan.mods.get(i), q = (m && m.box) || p; let cols = look[p[0]] || look.p;
    if ((plan && m === null) || (D && D.mods.get(i) === null)) return;   // (knocked or fallen off)
    if ((m && m.broken) || (D && D.mods.has(i))) cols = [cols[0], cols[1], '#3a3630'];   // (a smashed lamp)
    put(q[1], q[2], q[3], q[4], q[5], q[6], cols, dirtKind(p[0]));
  });
  if (plan) for (const q of plan.patches) put(q.u0, q.u1, q.v0, q.v1, q.z0, q.z1, q.look);
  DENT_CELL = 0;
  if (sh.noWheels) return;
  const ws = (e.X && e.X.wheelStyle) || {}, r = ws.r || C.r || 0.3, tw = ws.w || sh.tw || 0.1, tr = (sh.track || 0.7) + (ws.track || 0), hub = ws.hub || sh.hub || '#8f9194';
  const face = ws.face || 0.68, ns = ws.spokes || 5, sw = 5 / ns;
  const axles = sh.axles || [], wd = c => dirt ? dirtMix(c, 3, 0, 0, 0, DB, [dirt, 1], null) : c, rub = wd('#1c1b1a'), hubC = wd(hub), spk = wd('#2b2a28');
  axles.forEach((u, i) => {
    const one = sh.bike || (sh.trike && i === axles.length - 1 && u === Math.max(...axles));
    const two = sh.duals && (u !== Math.max(...axles) || sh.allDuals) ? tw + 0.015 : 0;   // (dual tires)
    for (const v of one ? [0] : two ? [-tr - two, -tr + two, tr - two, tr + two] : [-tr, tr]) {
      const w = W(u, v), ax = along ? 'y' : 'x', c0 = (along ? w[1] : w[0]) - tw, c1 = (along ? w[1] : w[0]) + tw;
      const rr = one && sh.rF && u > 0 ? sh.rF : r;
      gwCyl(M, ax, w[0], w[1], rr, rr, c0, c1, rub, rub, M.wash ? 33 : 11, 22);
      for (const [a, d] of [[c0 - 0.004, -1], [c1 + 0.004, 1]]) {
        const n = along ? [0, d, 0] : [d, 0, 0], P = (q, t, o = 0) => along ? [w[0] + Math.cos(t) * q * rr, a + d * o, rr + Math.sin(t) * q * rr] : [a + d * o, w[1] + Math.cos(t) * q * rr, rr + Math.sin(t) * q * rr];
        for (let j = 0; j < 20; j++) gwTri(M, P(0, 0), P(face, j * Math.PI / 10), P(face, (j + 1) * Math.PI / 10), n, gwRgb(hubC), M.wash ? 33 : 9);
        if (WHEEL_X[ws.style]) { for (const [t0, t1] of wheelRuns(ws.style, ns, true)) gwQuad(M, P(0.16, t0 * Math.PI * 2, 0.003), P(face * 0.9, t0 * Math.PI * 2, 0.003), P(face * 0.9, t1 * Math.PI * 2, 0.003), P(0.16, t1 * Math.PI * 2, 0.003), n, gwRgb(spk), M.wash ? 33 : 9); continue; }   // (a cosmetic wheel's own pattern)
        for (let j = 0; j < ns; j++) { const t = 0.3 + j * Math.PI * 2 / ns, f = face - 0.1; gwQuad(M, P(0.2, t - 0.35 * sw, 0.003), P(f, t - 0.42 * sw, 0.003), P(f, t + 0.42 * sw, 0.003), P(0.2, t + 0.35 * sw, 0.003), n, gwRgb(spk), M.wash ? 33 : 9); }
      }
    }
  });
}

// ---- Building the room
function gwBuild(slots) {
  const M = gwMesh(), S = gwMesh(), L = GW.L, W = GW_WD, H = GW_H;
  const obst = [], lights = [];
  const solid = (x0, x1, y0, y1) => obst.push([x0, x1, y0, y1]);
  const wallC = '#d6d2c8', lowC = '#6d737b', trimC = '#3e4247', steel = '#5b6066', yel = '#e0b72a';
  // Floor and ceiling
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb('#8e8b85'), 1);
  gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], gwRgb('#7b7e82'), 13);
  // Walls: painted block, a gray band along the bottom. Front wall (y 0) has a roll-up door per row-A bay; back wall
  // (y W) high windows per bay and the side door in the workshop end
  const doorW = 2.9, doorH = 2.75;
  const wallX = (x0, x1, y, inward, z0 = 0, z1 = H) => {   // a stretch of wall along x at y, facing inward (+1 or -1)
    if (x1 - x0 < 0.01 || z1 - z0 < 0.01) return;
    const n = [0, inward, 0];
    const q = (za, zb, col) => { if (zb - za > 0.001) inward > 0 ? gwQuad(M, [x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb], n, gwRgb(col), 2) : gwQuad(M, [x1, y, za], [x0, y, za], [x0, y, zb], [x1, y, zb], n, gwRgb(col), 2); };
    if (z0 < 1.1) { q(z0, Math.min(1.1, z1), lowC); q(Math.min(1.1, z1), z1, wallC); } else q(z0, z1, wallC);
  };
  const wallY = (y0, y1, x, inward, z0 = 0, z1 = H) => {
    if (y1 - y0 < 0.01) return;
    const n = [inward, 0, 0];
    const q = (za, zb, col) => { if (zb - za > 0.001) inward > 0 ? gwQuad(M, [x, y1, za], [x, y0, za], [x, y0, zb], [x, y1, zb], n, gwRgb(col), 3) : gwQuad(M, [x, y0, za], [x, y1, za], [x, y1, zb], [x, y0, zb], n, gwRgb(col), 3); };
    if (z0 < 1.1) { q(z0, Math.min(1.1, z1), lowC); q(Math.min(1.1, z1), z1, wallC); } else q(z0, z1, wallC);
  };
  // the front wall with its doors
  let x = 0;
  const doors = [];
  for (let i = 0; i < GW.nb; i++) doors.push(GW_SHOP + (i + 0.5) * GW_BAY);
  doors.unshift(4.9);   // (the workshop has a door too, in front of the lift)
  for (const dx of doors) {
    const d0 = dx - doorW / 2, d1 = dx + doorW / 2;
    wallX(x, d0, 0, 1); wallX(d0, d1, 0, 1, doorH, H); x = d1;
    // the door: slatted steel, closed, a row of little windows, a bottom seal, the drum housing over it, the track
    gwQuad(M, [d0, 0.06, 0], [d1, 0.06, 0], [d1, 0.06, doorH], [d0, 0.06, doorH], [0, 1, 0], gwRgb('#cfcdc6'), 7);
    for (let k = 0; k < 4; k++) { const w0 = d0 + 0.25 + k * (doorW - 0.5) / 4, w1 = w0 + (doorW - 0.5) / 4 - 0.1;
      gwQuad(M, [w0, 0.065, 1.72], [w1, 0.065, 1.72], [w1, 0.065, 1.98], [w0, 0.065, 1.98], [0, 1, 0], gwRgb('#bcd2e6'), 10); }
    gwBox(M, d0, d1, 0.06, 0.1, 0, 0.05, '#2a2a2a', 0);
    gwBox(M, d0 - 0.12, d0, 0.0, 0.12, 0, doorH + 0.1, steel, 9); gwBox(M, d1, d1 + 0.12, 0.0, 0.12, 0, doorH + 0.1, steel, 9);
    gwBox(M, d0 - 0.15, d1 + 0.15, 0, 0.42, doorH + 0.15, doorH + 0.55, '#9a9da1', 9, 'y');
    gwCyl(M, 'x', 0, 0.3, doorH + 0.35, 0.03, d0 - 0.3, d1 + 0.3, '#3a3d40');
    gwBox(M, dx + 0.6, dx + 1.0, 0.06, 0.12, 0.38, 0.45, '#2a2a2a', 9);   // the handle
    // daylight round the door's edges and through its windows
    lights.push([dx, 0.7, 1.9, 0.7, [0.62, 0.74, 0.95]]);
    // yellow bollards beside the workshop's door (the bays' doors stand too close together for them)
    if (dx < GW_SHOP) for (const bx of [d0 - 0.32, d1 + 0.32]) { gwCyl(M, 'z', bx, 0.32, 0, 0.11, 0, 1.05, yel, '#c49a1c', 9, 12); solid(bx - 0.13, bx + 0.13, 0.19, 0.45); }
  }
  wallX(x, L, 0, 1);
  // the back wall: windows high up between the bays, and the side door at x 7.3 in the workshop end
  const sideDoor = [7.0, 7.95];
  wallX(0, sideDoor[0], W, -1); wallX(sideDoor[0], sideDoor[1], W, -1, 2.15, H);
  gwQuad(M, [sideDoor[1], W - 0.04, 0], [sideDoor[0], W - 0.04, 0], [sideDoor[0], W - 0.04, 2.15], [sideDoor[1], W - 0.04, 2.15], [0, -1, 0], gwRgb('#6f4a3a'), 9);
  gwBox(M, sideDoor[0] + 0.1, sideDoor[0] + 0.24, W - 0.1, W - 0.04, 1.0, 1.06, '#c9c9c4', 9);   // its handle
  gwBox(M, sideDoor[0] - 0.08, sideDoor[1] + 0.08, W - 0.1, W, 2.15, 2.22, steel, 9);
  gwBox(M, sideDoor[0] + 0.12, sideDoor[1] - 0.12, W - 0.16, W - 0.02, 2.42, 2.62, {side: '#1d5f34', yn: '#2fd06a'}, {side: 0, yn: 6});   // the EXIT sign
  GW.door = {x: (sideDoor[0] + sideDoor[1]) / 2, y: W - 0.2};
  wallX(sideDoor[1], L, W, -1, 0, 2.9);
  // windows: a band at 2.9-3.7 m with a frame every bay
  let wx = sideDoor[1];
  const winC = [];
  for (let i = 0; i < GW.nb; i++) winC.push(GW_SHOP + (i + 0.5) * GW_BAY);
  for (const c of winC) {
    const w0 = Math.max(wx + 0.3, c - 1.1), w1 = Math.min(L - 0.3, c + 1.1);
    if (w1 - w0 < 0.6) continue;
    wallX(wx, w0, W, -1, 2.9, H);
    gwQuad(M, [w1, W - 0.05, 2.9], [w0, W - 0.05, 2.9], [w0, W - 0.05, 3.7], [w1, W - 0.05, 3.7], [0, -1, 0], gwRgb('#c8dcf0'), 10);
    for (const fx of [w0, (w0 + w1) / 2, w1]) gwBox(M, fx - 0.03, fx + 0.03, W - 0.1, W - 0.03, 2.9, 3.7, '#4a4e53', 9);
    gwBox(M, w0, w1, W - 0.14, W - 0.03, 2.86, 2.9, '#4a4e53', 9);
    wallX(w0, w1, W, -1, 3.7, H);
    lights.push([(w0 + w1) / 2, W - 0.8, 3.3, 0.55, [0.66, 0.78, 0.98]]);
    wx = w1;
  }
  wallX(wx, L, W, -1, 2.9, H);
  // the end walls
  wallY(0, W, 0, 1); wallY(0, W, L, -1);
  // Steel roof trusses every bay, purlins along them, conduit
  for (let tx = 1.5; tx < L - 0.5; tx += GW_BAY) {
    gwBox(M, tx - 0.06, tx + 0.06, 0, W, H - 0.5, H - 0.38, steel, 9);
    for (let ty = 0.75; ty < W; ty += 1.5) gwBox(M, tx - 0.025, tx + 0.025, ty - 0.025, ty + 0.025, H - 0.38, H, steel, 9);
  }
  for (const py of [2.5, 5, 7.5, 10, 12.5]) gwBox(M, 0, L, py - 0.05, py + 0.05, H - 0.12, H, '#6a6e73', 9);
  // Fluorescent fixtures in rows over the bays and the aisle, and over the workshop
  const fix = (fx, fy) => {
    gwBox(M, fx - 1.25, fx + 1.25, fy - 0.16, fy + 0.16, 3.62, 3.7, '#e9e8e2', 9);
    gwBox(M, fx - 1.2, fx + 1.2, fy - 0.12, fy - 0.04, 3.585, 3.62, '#ffffff', 6);
    gwBox(M, fx - 1.2, fx + 1.2, fy + 0.04, fy + 0.12, 3.585, 3.62, '#ffffff', 6);
    for (const cx of [fx - 1.0, fx + 1.0]) gwBox(M, cx - 0.004, cx + 0.004, fy - 0.004, fy + 0.004, 3.7, H - 0.38, '#222', 0);
    lights.push([fx, fy, 3.5, 1.0, [1.0, 0.98, 0.93]]);
  };
  for (const fy of [4.4, 10.6]) for (let fx = 2.6; fx < GW_SHOP - 1; fx += 3.2) fix(fx, fy);
  for (let i = 0; i < GW.nb; i++) { const fx = GW_SHOP + (i + 0.5) * GW_BAY; fix(fx, 3.2); fix(fx, GW_WD - 3.2); if (i % 2 === 0) fix(fx + GW_BAY / 2, GW_WD / 2); }
  // Floor paint: yellow bay lines, a walkway line down the aisle, wheel stops
  const paintF = (x0, x1, y0, y1, c) => gwQuad(M, [x0, y0, 0.002], [x1, y0, 0.002], [x1, y1, 0.002], [x0, y1, 0.002], [0, 0, 1], gwRgb(c), 1);
  for (let i = 0; i <= GW.nb; i++) { const bx = GW_SHOP + i * GW_BAY; paintF(bx - 0.05, bx + 0.05, 0.3, 5.9, yel); paintF(bx - 0.05, bx + 0.05, W - 5.9, W - 0.3, yel); }
  paintF(GW_SHOP, L, 5.85, 5.95, yel); paintF(GW_SHOP, L, W - 5.95, W - 5.85, yel);
  for (let i = 0; i < GW.nb; i++) {   // wheel stops at the wall end of each row-B bay
    const bx = GW_SHOP + (i + 0.5) * GW_BAY;
    gwBox(M, bx - 0.85, bx - 0.25, W - 0.75, W - 0.6, 0, 0.11, {side: '#a9a59c', top: yel}, 1);
    gwBox(M, bx + 0.25, bx + 0.85, W - 0.75, W - 0.6, 0, 0.11, {side: '#a9a59c', top: yel}, 1);
  }
  // A drain grate down the middle of the workshop
  gwQuad(M, [2.2, 7.38, 0.003], [7.6, 7.38, 0.003], [7.6, 7.62, 0.003], [2.2, 7.62, 0.003], [0, 0, 1], gwRgb('#3b3c3d'), 14);

  // ---- The workshop end
  // The two-post lift, its posts either side of the current car
  for (const py of [GW_WD / 2 - 1.75, GW_WD / 2 + 1.75]) {
    gwBox(M, 4.6, 5.2, py - 0.22, py + 0.22, 0, 0.02, '#4c4f52', 9);
    gwBox(M, 4.72, 5.08, py - 0.16, py + 0.16, 0, 3.6, {side: '#2357a8', top: '#1d4a8f'}, 9);
    gwBox(M, 4.78, 5.02, py - (py < 7.5 ? 0.2 : -0.16), py - (py < 7.5 ? 0.16 : -0.2), 0.3, 3.3, '#9a9da1', 9);
    gwBox(M, 5.08, 5.28, py - 0.1, py + 0.1, 0.2, 0.7, '#202224', 9);   // the motor and pump (one side) / the lock (other)
    solid(4.6, 5.2, py - 0.22, py + 0.22);
    // swing arms folded under the car
    gwBox(M, 3.4, 4.75, py + (py < 7.5 ? 0.02 : -0.1), py + (py < 7.5 ? 0.1 : -0.02), 0.08, 0.14, '#d8b62a', 9);
    gwBox(M, 5.05, 6.4, py + (py < 7.5 ? 0.02 : -0.1), py + (py < 7.5 ? 0.1 : -0.02), 0.08, 0.14, '#d8b62a', 9);
  }
  gwBox(M, 4.72, 5.08, GW_WD / 2 - 1.91, GW_WD / 2 + 1.91, 3.6, 3.75, '#2357a8', 9);   // the overhead beam
  // The workbench along the end wall: steel legs, a wood top, a shelf, drawers
  const bench = [0, 0.75, 2.2, 7.4];
  gwBox(M, 0.02, 0.75, 2.2, 7.4, 0.88, 0.94, {side: '#6e4a2c', top: '#a77a4e'}, 8, 'x');
  for (const ly of [2.25, 4.8, 7.3]) for (const lx of [0.06, 0.66]) gwBox(M, lx, lx + 0.05, ly - 0.025, ly + 0.025, 0, 0.88, steel, 9);
  gwBox(M, 0.05, 0.72, 2.25, 7.35, 0.15, 0.18, '#7a5434', 8);
  gwBox(M, 0.08, 0.7, 5.0, 6.2, 0.45, 0.86, {side: '#8a9097', xp: '#9aa1a8'}, 9);
  for (const dz of [0.52, 0.65, 0.78]) gwBox(M, 0.7, 0.71, 5.1, 6.1, dz, dz + 0.05, '#cfd2d4', 9);
  solid(...bench);
  // on the bench: a vise, a radio, a coffee can of bolts, a lamp, an oily rag, a part on a cloth
  gwBox(M, 0.5, 0.72, 6.7, 6.95, 0.94, 1.02, '#25507a', 9); gwBox(M, 0.42, 0.62, 6.75, 6.9, 1.02, 1.14, '#25507a', 9); gwCyl(M, 'x', 0, 6.82, 1.08, 0.012, 0.62, 0.92, '#c0c0c0');
  gwBox(M, 0.12, 0.34, 2.6, 2.95, 0.94, 1.12, {side: '#2b2b2b', xp: '#3d3d3d'}, 9); gwBox(M, 0.18, 0.2, 2.65, 2.7, 1.12, 1.35, '#aaa', 9);
  gwCyl(M, 'z', 0.35, 3.4, 0, 0.07, 0.94, 1.08, '#b03a2a', '#555', 9, 12);
  gwCyl(M, 'z', 0.3, 4.2, 0, 0.06, 0.94, 0.96, '#333', '#333', 9, 10); gwBox(M, 0.28, 0.32, 4.18, 4.22, 0.96, 1.3, '#333', 9); gwBox(M, 0.25, 0.45, 4.12, 4.28, 1.3, 1.36, '#d24b2a', 9);
  gwBox(M, 0.3, 0.6, 5.3, 5.62, 0.94, 0.945, '#7a2620', 0);
  gwBox(M, 0.3, 0.55, 4.6, 5.0, 0.945, 1.1, {side: '#5b5f63', top: '#7a7f84'}, 9);   // a cylinder head on a rag
  // The pegboard over the bench, with tools hung on it
  gwBox(M, 0.0, 0.03, 2.3, 7.3, 1.15, 2.35, {side: '#b08a5a', xp: '#b9925f'}, {side: 8, xp: 5}, 'x');
  const tool = (y, z0, len, w, c) => gwBox(M, 0.03, 0.06, y - w / 2, y + w / 2, z0 - len, z0, c, 9);
  for (let i = 0; i < 9; i++) tool(2.6 + i * 0.1, 2.05, 0.14 + i * 0.025, 0.025, '#b9bcbf');   // a row of combination wrenches
  for (let i = 0; i < 5; i++) { tool(3.7 + i * 0.16, 2.1, 0.22, 0.03, '#d22b2b'); tool(3.7 + i * 0.16, 1.86, 0.06, 0.05, '#e7e4dc'); }   // screwdrivers
  tool(4.7, 2.2, 0.32, 0.05, '#6a4a2a'); gwBox(M, 0.03, 0.08, 4.62, 4.78, 2.14, 2.2, '#3b3e42', 9);   // a hammer
  tool(5.0, 2.2, 0.3, 0.04, '#2b2b2b'); tool(5.25, 2.15, 0.26, 0.05, '#2b6fd2'); tool(5.5, 2.2, 0.35, 0.03, '#9a9da0');
  for (let i = 0; i < 6; i++) gwCyl(M, 'x', 0, 5.9 + i * 0.12, 1.55, 0.03 + i * 0.004, 0.03, 0.08, '#c9cbcd', '#8a8c8e', 9, 10);   // sockets
  gwBox(M, 0.03, 0.08, 6.6, 7.1, 1.35, 1.75, '#c4c4bc', 9);   // a calendar
  gwBox(M, 0.08, 0.081, 6.65, 7.05, 1.55, 1.72, '#b8312a', 0);
  gwBox(M, 0.03, 0.06, 3.3, 3.9, 1.4, 1.42, '#333', 9);   // a long bar
  // A red rolling tool chest beside the bench
  const tc = [0.05, 0.75, 7.7, 8.9];
  gwBox(M, tc[0], tc[1], tc[2], tc[3], 0.1, 1.05, {side: '#b31b1b', xp: '#c42222', top: '#2a2a2a'}, 9, 'x');
  gwBox(M, tc[0], tc[1] - 0.05, tc[2] + 0.05, tc[3] - 0.05, 1.05, 1.55, {side: '#b31b1b', xp: '#c42222', top: '#9a1616'}, 9, 'x');
  for (const dz of [0.25, 0.45, 0.62, 0.77, 0.9, 1.15, 1.3, 1.43]) gwBox(M, dz > 1 ? 0.7 : 0.75, (dz > 1 ? 0.7 : 0.75) + 0.02, tc[2] + 0.15, tc[3] - 0.15, dz, dz + 0.02, '#d8dadc', 9);
  for (const cy of [tc[2] + 0.15, tc[3] - 0.15]) gwCyl(M, 'y', 0.6, cy, 0.05, 0.05, cy - 0.03, cy + 0.03, '#222', '#555', 9, 10);
  solid(tc[0], tc[1], tc[2], tc[3]);
  // Steel shelving in the corner by the doors, with boxes, oil, a battery, filters
  const sh = [0.05, 0.6, 9.6, 12.4];
  for (const sx of [0.06, 0.56]) for (const sy of [sh[2], sh[3] - 0.05]) gwBox(M, sx, sx + 0.04, sy, sy + 0.05, 0, 2.2, '#3a5a8a', 9);
  const rnd = seeded(77);
  for (const sz of [0.12, 0.7, 1.3, 1.9]) {
    gwBox(M, 0.06, 0.6, sh[2], sh[3], sz, sz + 0.03, '#8a8c8e', 9);
    let y = sh[2] + 0.08;
    while (y < sh[3] - 0.3) {
      const w = 0.2 + rnd() * 0.45, h = 0.15 + rnd() * 0.35, kind = rnd();
      if (kind < 0.45) gwBox(M, 0.1, 0.55, y, y + w, sz + 0.03, sz + 0.03 + h, rnd() < 0.5 ? '#a8865a' : '#9a7a4e', 8);   // cardboard
      else if (kind < 0.75) { for (let j = 0; j < 3 && y + 0.13 * j < sh[3] - 0.15; j++) gwBox(M, 0.25, 0.37, y + j * 0.13, y + j * 0.13 + 0.1, sz + 0.03, sz + 0.3, ['#e3b51f', '#1d4f9c', '#c62b23'][(j + Math.floor(kind * 10)) % 3], 9); y += 0.25; }   // quarts of oil
      else gwBox(M, 0.15, 0.45, y, y + 0.32, sz + 0.03, sz + 0.25, {side: '#222', top: '#444'}, 9);   // a battery
      y += w + 0.06;
    }
  }
  solid(sh[0], sh[1], sh[2], sh[3]);
  // Tires stacked in the corner by the front wall, and a spare against the lift
  for (const [ty, n] of [[13.4, 4], [14.25, 3]]) for (let i = 0; i < n; i++) { gwCyl(M, 'z', 0.6, ty, 0, 0.34, 0.02 + i * 0.22, 0.22 + i * 0.22, '#1d1c1b', '#2a2928', 11, 18); gwCyl(M, 'z', 0.6, ty, 0, 0.2, 0.22 + i * 0.22, 0.225 + i * 0.22, '#0e0e0e', '#0e0e0e', 0, 14); }
  solid(0.2, 1.0, 13.0, 14.65);
  // An upright air compressor by the side door, a hose coiled on the wall
  gwCyl(M, 'z', 5.6, 14.35, 0, 0.3, 0.1, 1.5, '#b21e1e', '#a01a1a', 9, 18);
  gwBox(M, 5.45, 5.75, 14.2, 14.5, 1.5, 1.8, '#333', 9); gwCyl(M, 'z', 5.6, 14.35, 0, 0.05, 1.8, 1.9, '#777', '#777', 9, 8);
  gwCyl(M, 'y', 6.3, W - 0.03, 1.5, 0.22, W - 0.12, W - 0.03, '#d8b62a', '#b89a20', 9, 16);
  solid(5.25, 5.95, 14.0, 14.7);
  // An oil drum used as a trash can, a fire extinguisher on the wall, a floor jack, a drain pan and a creeper
  gwCyl(M, 'z', 8.4, 14.4, 0, 0.29, 0, 0.88, '#2a5d8f', '#1a1a1a', 9, 18); solid(8.1, 8.7, 14.1, 14.7);
  gwCyl(M, 'z', 0.12, 9.2, 0, 0.08, 1.0, 1.45, '#c8201f', '#c8201f', 9, 12); gwBox(M, 0.08, 0.16, 9.17, 9.23, 1.45, 1.55, '#222', 9);
  gwBox(M, 2.0, 2.9, 1.2, 1.5, 0.05, 0.2, '#c8201f', 9); gwBox(M, 2.9, 3.5, 1.32, 1.38, 0.15, 0.85, '#c8201f', 9);   // the jack and its handle
  for (const [jx, jy] of [[2.05, 1.22], [2.05, 1.48], [2.8, 1.22], [2.8, 1.48]]) gwCyl(M, 'y', jx, jy, 0.05, 0.05, jy - 0.02, jy + 0.02, '#222', '#555', 9, 8);
  solid(1.95, 3.55, 1.1, 1.6);
  gwCyl(M, 'z', 7.2, 7.5, 0, 0.38, 0, 0.08, '#1a1a1a', '#0b0b0b', 9, 18);   // a drain pan
  gwBox(M, 7.6, 8.55, 2.1, 2.55, 0.08, 0.12, {side: '#222', top: '#3a3a3a'}, 9);   // a creeper
  // A shop sign over the bench: a plain painted board
  gwBox(M, 0.0, 0.05, 3.2, 6.4, 2.6, 3.2, {side: '#1d2731', xp: '#22303c'}, 9, 'x');
  gwBox(M, 0.05, 0.06, 3.3, 6.3, 2.68, 2.72, '#e0b72a', 0); gwBox(M, 0.05, 0.06, 3.3, 6.3, 3.08, 3.12, '#e0b72a', 0);
  // Contact shadows under the workshop things
  gwBlob(S, 0.05, 0.75, 2.2, 7.4, 0.35, 0.28); gwBlob(S, tc[0], tc[1], tc[2], tc[3], 0.3, 0.4); gwBlob(S, sh[0], sh[1], sh[2], sh[3], 0.3, 0.3);
  gwBlob(S, 0.3, 0.9, 13.1, 14.6, 0.25, 0.45);
  // Darker along the foot of every wall (where light hardly reaches)
  gwBlob(S, 0.1, L - 0.1, 0.1, 0.12, 0.45, 0.22); gwBlob(S, 0.1, L - 0.1, W - 0.12, W - 0.1, 0.45, 0.22);
  gwBlob(S, 0.1, 0.12, 0.1, W - 0.1, 0.45, 0.22); gwBlob(S, L - 0.12, L - 0.1, 0.1, W - 0.1, 0.45, 0.22);
  return {M, S, obst, lights};
}

// ---- The room's shader
// It belongs to the graphics context it was made on. Changing Graphics (Full or Low) starts a new context (glReset), and
// so does coming back from one the browser dropped: the shader is then made again. (Before, the old one was kept, could
// not be used, and the room came out in the last car's shader: black walls, with the floor and bench in its paint.)
const gwStale = () => !GW.prog || GW.gl !== GLT.gl || GLT.ok !== true || GW.gl.isContextLost();
function gwInitGL() {
  if (GLT.gl && (GLT.ok === false || GLT.gl.isContextLost())) glReset();   // (dropped by the browser: start afresh)
  if (!gwStale()) return true;
  if (GLT.ok === null) GLT.ok = glInit();
  if (!GLT.ok || !GLT.gl) return false;
  try {
    const P = gwProgram(GLT.gl); GW.loc = P.loc; GW.prog = P.prog; GW.gl = GLT.gl; GW.room = GW.shade = null; for (const c of GW.cars) c.boxGpu = null;   // (what was on an old context is gone)
    return true;
  } catch (e) { console.warn('Garage shader failed:', e.message); return false; }
}
// The room's shader (wash: with the car's dirt in it as well, pattern 30 and up: 409-wash)
function gwProgram(gl, wash) {
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
      attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; attribute float aK;
      uniform vec3 uCam; uniform vec2 uCS; uniform float uF; uniform vec2 uCtr; uniform vec2 uSize; uniform vec2 uNF; ${TILT_GLSL}
      varying vec3 vP; varying vec3 vN; varying vec4 vC; varying float vK;
      void main() {
        vP = aP; vN = aN; vC = aC; vK = aK;
        float dx = aP.x - uCam.x, dy = aP.y - uCam.y;
        float f = dx * uCS.x + dy * uCS.y, r = dy * uCS.x - dx * uCS.y, u = aP.z - uCam.z; tilt(f, u);
        float near = uNF.x, far = uNF.y;
        gl_Position = vec4((2.0 * uCtr.x / uSize.x - 1.0) * f + 2.0 * uF * r / uSize.x,
                           (1.0 - 2.0 * uCtr.y / uSize.y) * f + 2.0 * uF * u / uSize.y,
                           (f * (far + near) - 2.0 * far * near) / (far - near), f);
      }`));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
      ${wash ? '#define WASH 1' : ''}
      precision ${hp} float;
      varying vec3 vP; varying vec3 vN; varying vec4 vC; varying float vK;
      uniform vec3 uCam; uniform vec4 uL[16]; uniform vec3 uLC[16]; uniform vec2 uRoom;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      ${hp !== 'highp' ? '' : wash ? `uniform vec4 uCar; ${DIRT_GLSL}` : `uniform vec4 uK[7]; uniform vec4 uCar; ${CAR_NOISE_GLSL} ${RUST_GLSL}`}
      void main() {
        ${wash ? 'if (uWx.w > 0.5) { gl_FragColor = vec4(0.0); return; }' : ''}
        int k = int(vK + 0.5);
        if (k == 12) { gl_FragColor = vec4(0.0, 0.0, 0.0, vC.a); return; }   // a contact shadow
        vec3 col = vC.rgb, N = normalize(vN), V = normalize(uCam - vP);
        if (dot(N, V) < 0.0) N = -N;
        float spec = 0.0, shine = 40.0;
        if (k == 23) {   // a car's paint, and the rust on it (192). uCar: where it stands and which way it points
          k = 9;
          ${hp === 'highp' ? `if (uK[6].w > 0.5) {
            vec2 d = vP.xy - uCar.xy; vec3 b = vec3(dot(d, uCar.zw), d.y * uCar.z - d.x * uCar.w, vP.z), m = vec3(dot(N.xy, uCar.zw), N.y * uCar.z - N.x * uCar.w, N.z), Nr = m; vec4 mc = vec4(col, 0.0), mp = vec4(0.0);
            vec3 q = vec3(0.8 * b.x + 0.6 * b.z, 0.0, 0.8 * b.z - 0.6 * b.x); q = vec3(q.x, 0.8 * b.y + 0.6 * q.z, 0.8 * q.z - 0.6 * b.y);
            carRust(b, m, kn(q * 3.3 + 9.0), kn(q * 11.0 + 3.0), kn(q * 34.0), kn(q * 88.0), 0.0, mc, mp, Nr); col = mc.rgb; if (distance(col, vC.rgb) > 0.08) k = 0;
          }` : ''}
        }
        ${wash ? WASH_BOX_GLSL : ''}
        if (k == 1) {   // sealed concrete: grain, broad mottling, oil stains, saw-cut joints every 4 m, a soft sheen
          float n1 = noise(vP.xy * 3.0), n2 = noise(vP.xy * 0.35), n3 = noise(vP.xy * 37.0);
          col *= 0.86 + 0.1 * n2 + 0.05 * n1 + 0.06 * n3;
          float st = smoothstep(0.66, 0.82, noise(vP.xy * 0.55 + 17.0)) * smoothstep(0.3, 0.6, noise(vP.xy * 2.1 + 3.0));
          col *= 1.0 - 0.32 * st;
          vec2 g = abs(fract(vP.xy / 4.0 + 0.5) - 0.5) * 4.0;
          col *= mix(0.6, 1.0, smoothstep(0.004, 0.012, min(g.x, g.y)));
          spec = 0.35 + 0.25 * st; shine = 70.0;
          ${wash ? WASH_FLOOR_GLSL : ''}
        } else if (k == 2 || k == 3) {   // painted concrete block, 16 x 8 inch courses, running bond
          float a = k == 2 ? vP.x : vP.y, row = floor(vP.z / 0.2032);
          float bx = fract((a + mod(row, 2.0) * 0.2032) / 0.4064), bz = fract(vP.z / 0.2032);
          float mort = min(min(bx, 1.0 - bx) * 0.4064, min(bz, 1.0 - bz) * 0.2032);
          col *= mix(0.8, 1.0, smoothstep(0.002, 0.008, mort));
          col *= 0.95 + 0.07 * noise(vec2(a, vP.z) * 11.0);
        } else if (k == 4 || k == 5) {   // pegboard: holes an inch apart
          float a = k == 4 ? vP.x : vP.y; vec2 q = fract(vec2(a, vP.z) / 0.0254) - 0.5;
          col *= mix(0.3, 1.0, smoothstep(0.13, 0.19, length(q)));
        } else if (k == 6) { gl_FragColor = vec4(col * 1.15, 1.0); return; }   // a lit tube or sign
        else if (k == 7) {   // a roll-up door: panels with ribs
          float s = fract(vP.z / 0.55);
          col *= 0.8 + 0.2 * smoothstep(0.0, 0.08, s) * smoothstep(1.0, 0.9, s);
          col *= 0.96 + 0.04 * step(0.5, fract(vP.z / 0.11));
          spec = 0.2; shine = 20.0;
        } else if (k == 8) { col *= 0.84 + 0.18 * noise(vec2((vP.x + vP.y) * 2.0, vP.z * 45.0)); }   // wood grain
        else if (k == 9) { spec = 0.3; shine = 30.0; }   // painted metal
        else if (k == 10) { gl_FragColor = vec4(mix(col, vec3(1.0), 0.15 * noise(vP.xz * 4.0 + vP.yz * 4.0)), 1.0); return; }   // daylight through glass
        else if (k == 11) { col *= 0.9 + 0.1 * noise(vec2(atan(vP.y, vP.x), vP.z) * 20.0); spec = 0.08; shine = 12.0; }   // rubber
        else if (k == 13) { col *= 0.9 + 0.1 * step(0.5, fract((vP.x + vP.y * 0.0) / 0.2)); }   // the ribbed steel ceiling
        else if (k == 14) { vec2 q = fract(vP.xy / 0.05); col *= mix(0.25, 1.0, step(0.35, min(q.x, q.y))); }   // a drain grate
        else if (k == 15 || k == 16) {   // corrugated steel (a storage unit's walls): ribs every 7.6 cm, along x or y
          float a = k == 15 ? vP.x : vP.y, w = sin(a / 0.076 * 6.2832);
          col *= 0.86 + 0.14 * w; spec = 0.25; shine = 18.0;
        } else if (k == 17) {   // polished showroom tile, 60 cm squares with thin grout, glossy
          vec2 q = abs(fract(vP.xy / 0.6 + 0.5) - 0.5) * 0.6;
          col *= mix(0.78, 1.0, smoothstep(0.002, 0.006, min(q.x, q.y))) * (0.96 + 0.05 * noise(floor(vP.xy / 0.6) * 3.1));
          spec = 0.9; shine = 120.0;
        } else if (k == 18) { gl_FragColor = vec4(col, 1.0); return; }   // a screen or a sign lit from inside
        else if (k == 19) {   // grass: blades, clumps and worn patches (19 to 22 are outdoors: the Marketplace photos, 409-market-photos.js)
          col *= 0.62 + 0.3 * noise(vP.xy * 26.0) + 0.22 * noise(vP.xy * vec2(70.0, 9.0)) + 0.2 * noise(vP.xy * 1.1);
          col = mix(col, vec3(0.47, 0.42, 0.29), 0.45 * smoothstep(0.6, 0.85, noise(vP.xy * 0.7 + 40.0)));
        } else if (k == 20) { col *= 0.66 + 0.34 * noise(vP.xy * 21.0) + 0.24 * noise(vP.xy * 7.0) - 0.12 * noise(vP.xy * 0.8); }   // gravel
        else if (k == 21) {   // old asphalt: grain, patches and a few cracks
          col *= 0.84 + 0.2 * noise(vP.xy * 60.0) + 0.14 * noise(vP.xy * 0.6);
          col *= 1.0 - 0.35 * smoothstep(0.035, 0.0, abs(noise(vP.xy * 0.45 + 9.0) - 0.5));
        } else if (k == 22) { col *= 0.76 + 0.24 * smoothstep(0.0, 0.16, fract(vP.z / 0.19)); }   // lap siding
        // light: the fixtures and windows (each a point with its own color), soft wrap, falling off with distance
        vec3 dif = vec3(0.0), spc = vec3(0.0);
        for (int i = 0; i < 16; i++) {
          vec4 L = uL[i];
          if (L.w <= 0.0) continue;
          vec3 d = L.xyz - vP; float dd = dot(d, d); vec3 l = d * inversesqrt(dd);
          float att = L.w / (1.0 + dd * 0.09);
          dif += uLC[i] * att * max(0.0, dot(N, l) * 0.85 + 0.15);
          if (spec > 0.0) spc += uLC[i] * att * spec * pow(max(0.0, dot(N, normalize(l + V))), shine);
        }
        // the room's bounce light, darker low in the corners
        float wallD = min(min(vP.x, uRoom.x - vP.x), min(vP.y, uRoom.y - vP.y));
        float ao = 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.9, wallD)) * (1.0 - smoothstep(0.0, 1.6, vP.z));
        vec3 amb = vec3(0.17, 0.175, 0.185) + vec3(0.05) * N.z;
        vec3 c = col * (amb + dif * 0.55) * ao + spc * 0.5;
        c = c / (1.0 + c * 0.35);   // (soft highlights)
        gl_FragColor = vec4(c * vC.a, vC.a);
      }`));
    gl.bindAttribLocation(prog, 0, 'aP'); gl.bindAttribLocation(prog, 1, 'aN'); gl.bindAttribLocation(prog, 2, 'aC'); gl.bindAttribLocation(prog, 3, 'aK');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const loc = {};
    for (const k of ['uCam', 'uCS', 'uF', 'uCtr', 'uSize', 'uNF', 'uL', 'uLC', 'uRoom', 'uK', 'uRs', 'uCar']) loc[k] = gl.getUniformLocation(prog, k);
    return {prog, loc};
}
function gwUpload(M) {
  if (!M.v.length) return null;
  const gl = GLT.gl, b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.v), gl.STATIC_DRAW);
  return {b, n: M.v.length / 11};
}
function gwFree() {
  const gl = GLT.gl;
  if (!gl) return;
  if (GW.gl === gl) for (const g of [GW.room, GW.shade, ...GW.cars.map(c => c.boxGpu)]) if (g) gl.deleteBuffer(g.b);   // (an old context's went with it)
  GW.room = GW.shade = null;
}

// ---- Entering and leaving
// A room is a spec: layout() places the cars, build(slots) makes the mesh (and may give the room's width W, its door,
// other things to look at as spots [{x, y, z, r, kind, ...}] and where you stand on coming in, spawn), and title(),
// status(), lines(T), use(T, key) and leave() run its readouts and keys. The career garage is the default.
const GW_GARAGE = {kind: 'garage', layout: () => gwLayout(), build: s => gwBuild(s)};
function gwEnter(spec = GW_GARAGE) {
  if (!CAREER) careerLoad();
  if (!gwInitGL()) { alert('The walk-around garage needs WebGL, which this browser has turned off.'); return false; }
  endDrive();
  gwFree();
  GW.spec = spec;
  const slots = spec.layout();
  const B = spec.build(slots);
  GW.W = B.W || GW_WD; GW.spots = B.spots || [];
  GW.cars = slots.map(gwCarEntry).filter(Boolean);
  // the cars: shadows, footprints to bump into, and their box models (until a smooth body is ready, or for good)
  for (const e of GW.cars) {
    const [x0, x1, y0, y1] = e.bx;
    gwBlob(B.S, x0 + 0.25, x1 - 0.25, y0 + 0.15, y1 - 0.15, 0.45, 0.5);
    B.obst.push([x0 + 0.05, x1 - 0.05, y0 + 0.05, y1 - 0.05, e]);
    const cm = gwMesh(); gwCarBoxes(cm, e); e.boxGpu = gwUpload(cm);
  }
  GW.room = gwUpload(B.M); GW.shade = gwUpload(B.S);
  GW.obst = B.obst; GW.lights = B.lights;
  GW.real = SETTINGS.models === 'real' && smInit();
  // in by the side door, looking toward the lift
  if (B.spawn) { GW.x = B.spawn.x; GW.y = B.spawn.y; GW.yaw = B.spawn.yaw; GW.pitch = B.spawn.pitch ?? -0.08; }
  else { GW.x = GW.door.x; GW.y = GW_WD - 1.0; GW.yaw = Math.atan2(GW_WD / 2 - GW.y, 4.9 - GW.x) + 0.15; GW.pitch = -0.08; }
  GW.keys = {}; GW.target = null; GW.msg = B.msg !== undefined ? B.msg : CAREER.cars.length ? '' : 'Nothing in here yet. The market has cheap cars.'; GW.msgT = 5;
  GW.on = true; GW.last = GW.t0 = performance.now();
  for (const id of ['overlay', 'title', 'garage', 'lessons', 'check', 'career']) $(id).hidden = true;
  document.body.classList.add('gw'); setMusic(null);
  $('gwHelp').hidden = false;
  $('gwHelp').innerHTML = padHelp(spec.help || GW_HELP);
  return true;
}
const GW_HELP = $('gwHelp').innerHTML;
function gwExit(to = 'home') {
  if (!GW.on) return;
  GW.on = false; mgClose();
  if (document.pointerLockElement && !(SM3.on && to === 'none')) document.exitPointerLock();   // (into a story drive: kept, for mouse look, so the browser's notice does not come back)
  document.body.classList.remove('gw'); $('gwHelp').hidden = true;
  gwFree();
  if (to === 'drive' || to === 'none') return;
  showCareer(to);
}

// ---- Each frame
function gwFrame(dt) {
  if (!GW.on) return;
  // the graphics context changed while you stood here: the room is made again on the new one, with you where you were
  if (!mgOn() && gwStale()) {
    if (!gwInitGL()) return;
    const {x, y, yaw, pitch, keys, msg, msgT} = GW;
    gwEnter(GW.spec); Object.assign(GW, {x, y, yaw, pitch, keys, msg, msgT});
  }
  // smooth bodies, one a frame
  if (GW.real && !gwStale()) for (const e of GW.cars) if (!e.tried && smoothCapable(e.id)) { e.tried = true; e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null; break; }
  if (mgOn()) { mgFrame(dt); return; }   // (a close-up of the work has the screen: 409-mechanic.js)
  gwMove(dt);
  gwDraw();
  { const c = gwCam(); drawOwnLegs(GW.pitch, {F: c.F, y: c.cy}, c.z, GW.step * Math.PI, 0.6); }   // (your own legs, looking down)
  gwHud(dt);
}
function gwMove(dt) {
  const K = GW.keys, k = c => !!K[c];
  const turn = (k('ArrowLeft') ? -1 : 0) + (k('ArrowRight') ? 1 : 0), look = (k('ArrowUp') ? 1 : 0) + (k('ArrowDown') ? -1 : 0);
  GW.yaw += turn * 1.9 * dt; GW.pitch = clamp(GW.pitch + look * 1.9 * dt, ...pitchLim(true));
  const [fwd, side, pace] = padPace((k('KeyW') ? 1 : 0) - (k('KeyS') ? 1 : 0), (k('KeyD') ? 1 : 0) - (k('KeyA') ? 1 : 0));   // (a controller's stick: 296)
  const sp = ((k('ShiftLeft') || k('ShiftRight')) ? 3.6 : 1.7) * pace, len = Math.hypot(fwd, side) || 1;
  const c = Math.cos(GW.yaw), s = Math.sin(GW.yaw);
  let dx = (fwd * c - side * s) / len * sp * dt, dy = (fwd * s + side * c) / len * sp * dt;
  const moving = fwd || side;
  // move in small steps and push out of anything solid
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.1));
  for (let i = 0; i < n; i++) { GW.x += dx / n; GW.y += dy / n; gwCollide(); }
  if (moving) { GW.step += Math.hypot(dx, dy) * (sp > 2 ? 1.6 : 1.9); GW.bob = Math.sin(GW.step * Math.PI) * (sp > 2 ? 0.035 : 0.022); }
  else GW.bob *= Math.pow(0.02, dt);
}
function gwCollide() {
  const r = GW_R;
  GW.x = clamp(GW.x, 0.15 + r, GW.L - 0.15 - r); GW.y = clamp(GW.y, 0.2 + r, GW.W - 0.15 - r);
  if (GW.spec.kind === 'garage' && GW.x < 0.8 + r && GW.y > 2.2 && GW.y < 7.4) GW.x = 0.75 + r;   // (the bench, as an edge, so the corner is not sticky)
  for (const o of GW.obst) {
    const x0 = o[0] - r, x1 = o[1] + r, y0 = o[2] - r, y1 = o[3] + r;
    if (GW.x <= x0 || GW.x >= x1 || GW.y <= y0 || GW.y >= y1) continue;
    const pl = GW.x - x0, pr = x1 - GW.x, pd = GW.y - y0, pu = y1 - GW.y, m = Math.min(pl, pr, pd, pu);
    if (m === pl) GW.x = x0; else if (m === pr) GW.x = x1; else if (m === pd) GW.y = y0; else GW.y = y1;
  }
}
// The camera for this frame (the game's: forward f, right r, up, tilted by p)
function gwCam() {
  const F = VH * 0.78, c = Math.cos(GW.yaw), s = Math.sin(GW.yaw);
  return {x: GW.x, y: GW.y, z: GW_EYE + GW.bob, c, s, F, p: GW.pitch, cx: VW / 2, cy: VH / 2, w: VW, h: VH};
}
// (cam and R, a room's {room, shade, cars, lights, L, W}, are this garage's own unless given: the home menu's, 399)
function gwDraw(cam = gwCam(), R = GW) {
  const gl = GLT.gl, pw = Math.round(VW * DPR), ph = Math.round(VH * DPR);
  if (GLT.cv.width !== pw || GLT.cv.height !== ph) { GLT.cv.width = pw; GLT.cv.height = ph; }
  gl.viewport(0, 0, pw, ph); gl.disable(gl.SCISSOR_TEST);
  gl.clearColor(0.08, 0.08, 0.09, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gwPaint(cam, R);
  glBlit();
}
// The room and its cars, into whatever part of the canvas is set up (the Marketplace's photos too, 409-market-photos.js:
// R.sun lights the smooth cars its own way)
const GW_K = new Float32Array(28);
function gwPaint(cam, R) {
  const gl = GLT.gl;
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
  for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
  // the room (and the box-model cars), then the shadows on the floor
  gl.useProgram(GW.prog);
  const L = GW.loc;
  tiltGL(gl, GW.prog, cam.p || 0); gl.uniform3f(L.uCam, cam.x, cam.y, cam.z); gl.uniform2f(L.uCS, cam.c, cam.s); gl.uniform1f(L.uF, cam.F);
  gl.uniform2f(L.uCtr, cam.cx, cam.cy); gl.uniform2f(L.uSize, cam.w, cam.h); gl.uniform2f(L.uNF, 0.06, 150);
  gl.uniform2f(L.uRoom, R.L, R.W);
  // the 16 lights nearest the eye
  const near = R.lights.map(l => [Math.hypot(l[0] - cam.x, l[1] - cam.y), l]).sort((a, b) => a[0] - b[0]).slice(0, 16);
  const LP = new Float32Array(64), LC = new Float32Array(48);
  near.forEach(([, l], i) => { LP.set([l[0], l[1], l[2], l[3]], i * 4); LC.set(l[4], i * 3); });
  gl.uniform4fv(L.uL, LP); gl.uniform3fv(L.uLC, LC);
  const draw = g => { if (!g) return; gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 44, 12);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 44, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 44, 40);
    gl.drawArrays(gl.TRIANGLES, 0, g.n); };
  draw(R.room);
  for (const e of R.cars) if (!e.smooth) {
    const rs = L.uK && e.id && e.car && rustArr(e.car, e.id, (e.X && e.X.rideDz) || 0); if (L.uK) { GW_K[27] = rs ? rs.count : 0; gl.uniform4fv(L.uK, e.washK || GW_K); }   // (its rust: 192)
    if (rs) { gl.uniform4fv(L.uRs, rs); gl.uniform4f(L.uCar, e.ox, e.oy, e.fx, e.fy); }
    if (e.washK) { gl.uniform4f(L.uWx, 0, 0, 0, 1); gl.colorMask(false, false, false, false); draw(e.boxGpu); gl.colorMask(true, true, true, true); gl.uniform4fv(L.uWx, e.washX); }   // (its depth first: its dirt is worked out once for each pixel, not for every box behind it)
    draw(e.boxGpu);
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  draw(R.shade);
  gl.depthMask(true); gl.disable(gl.BLEND);
  gl.disableVertexAttribArray(3);
  // the smooth cars, with the smooth bodies' own shader and the same camera
  if (R.cars.some(e => e.smooth)) gwDrawSmooth(cam, R.cars, R.sun);
}
function gwDrawSmooth(cam, cars, lit) {   // (lit: {dir, k, amb, tone}, or the garage's own fixtures)
  const gl = GLT.gl, L = CELG.loc;
  gl.useProgram(CELG.prog);
  tiltGL(gl, CELG.prog, cam.p || 0); gl.uniform3f(L.uCam, cam.x, cam.y, cam.z); gl.uniform2f(L.uCS, cam.c, cam.s); gl.uniform1f(L.uF, cam.F); gl.uniform2f(L.uCtr, cam.cx, cam.cy); gl.uniform2f(L.uSize, cam.w, cam.h);
  gl.uniform2f(L.uRoll, 1, 0); gl.uniform2f(L.uNF, 0.06, 150); gl.uniform3f(L.uClip, 0, 0, 0);
  // the light from overhead fixtures, a little from the windows' side; dimmer and warmer than outdoors
  const Q = lit || {dir: [0.25, 0.35, 0.9], k: 0.85, amb: [0.42, 0.2], tone: [0.86, 0.85, 0.82]}, sun = Q.dir, sl = Math.hypot(...sun);
  gl.uniform3f(L.uSun, sun[0] / sl, sun[1] / sl, sun[2] / sl); gl.uniform1f(L.uSunK, Q.k); gl.uniform2f(L.uAmb, ...Q.amb);
  gl.uniform3f(L.uNight, ...Q.tone); gl.uniform1f(L.uAlpha, 1); gl.uniform1f(L.uPt, 0); gl.uniform3f(L.uPod, 0, 0, 0);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
  const bind = b => { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24); };
  const range = (b, grp) => { if (grp && grp[1]) gl.drawElements(gl.TRIANGLES, grp[1], b.type, grp[0] * b.sz); };
  for (const e of cars) {
    const g = e.smooth;
    if (!g) continue;
    const m = g.m, sp = m.spec, X = e.X, ws = (X && X.wheelStyle) || null, C = CARS[e.id];
    const car = e.car, plan = wearBody(car) < 85 && C.shape ? damagePlan(C, wearSeed(car), wearBody(car), e.paint) : null;
    const dmg = plan && plan.patches.length ? smDmgGpu(e.id, plan) : null;
    const mt = smMatFor(sp, m, e.paint, false, false, plan, dmg, ws && ws.hub, X && X.glass);
    gl.uniform4fv(L.uMc, mt.mc); gl.uniform4fv(L.uMp, mt.mp);
    gl.uniform3f(L.uFx, e.fx, e.fy, 0); gl.uniform3f(L.uRx, -e.fy, e.fx, 0); gl.uniform3f(L.uUx, 0, 0, 1);
    const dz = (X && X.rideDz) || 0, tr = (ws && ws.r) || C.r || 0.3;
    gl.uniform1f(L.uTr, tr);
    smDent(gl, L, dentState(car.dents, e.id));   // (its crash damage: 143-dents.js)
    const dirt = e.washD || dirtOfCar(car), rusty = car.rust > RUST_FROM ? car : null; smDirt(gl, L, dirt || rusty ? dirtPack(e.dirtA || (e.dirtA = new Float32Array(DIRT_N)), [dirt || DIRT_NONE, 1, rusty], e.id, tr, dz, 0) : null);   // (and what it was driven through: 193)
    gl.uniform1f(L.uWheel, 0); gl.uniform3f(L.uO, e.ox, e.oy, dz);
    bind(g); range(g, m.groups.body);
    if (dmg) { bind(dmg); range(dmg, dmg.m.groups.body); }
    const xg = X && X.cosmParts && X.cosmParts.length ? smExtraGpu(X.cosmParts, X.cosmKey) : null;
    if (xg) { bind(xg); range(xg, xg.m.groups.body); }
    const W = sp.wheel, wg = smWheelGpu((ws && ws.style) || W.style, (ws && ws.spokes) || W.spokes, 0);
    if (wg) {
      const k = ((ws && ws.w) || W.w) / 0.095, dv = (ws && ws.track) || 0;
      gl.uniform1f(L.uWheel, 1); gl.uniform3f(L.uO, e.ox, e.oy, 0); gl.uniform1f(L.uWdz, 0); bind(wg);
      for (const q of m.wheels) { gl.uniform4f(L.uW, q.u, q.v + q.side * dv, 0, 0); gl.uniform1f(L.uSide, q.side * k); range(wg, wg.m.groups.wheel); }
      gl.uniform1f(L.uWheel, 0);
    }
  }
  smDent(gl, L, null); smDirt(gl, L, null);
}
// What the eye is on: a car within 4.5 m (a ray against its footprint and height), or the side door within 2.2 m
function gwAim() {
  const c = Math.cos(GW.yaw), s = Math.sin(GW.yaw), tz = Math.tan(GW.pitch), ez = GW_EYE + GW.bob;
  let best = null, bt = 4.5;
  for (const e of GW.cars) {
    const [x0, x1, y0, y1] = e.bx, z1 = e.E[4] + 0.05;
    let t0 = 0, t1 = bt;
    for (const [o, d, lo, hi] of [[GW.x, c, x0, x1], [GW.y, s, y0, y1]]) {
      if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; } continue; }
      let a = (lo - o) / d, b = (hi - o) / d; if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    // the height: the ray must pass under the roof and over the floor while inside the footprint
    const za = ez + tz * t0, zb = ez + tz * t1;
    if (t0 <= t1 && Math.min(za, zb) <= z1 && Math.max(za, zb) >= 0 && t0 < bt) { bt = t0; best = {car: e}; }
  }
  if (!best && GW.door && Math.hypot(GW.door.x - GW.x, GW.door.y - GW.y) < 2.2) {
    const a = Math.atan2(GW.door.y - GW.y, GW.door.x - GW.x), d = Math.abs(((a - GW.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 0.6) best = {door: true};
  }
  // the room's other things (a computer, a desk, a cot): within reach and roughly where you look, the nearest
  if (!best) {
    let bd = 9;
    for (const sp of GW.spots) {
      const dd = Math.hypot(sp.x - GW.x, sp.y - GW.y);
      if (dd > (sp.r || 2.2)) continue;
      const a = Math.atan2(sp.y - GW.y, sp.x - GW.x), d = Math.abs(((a - GW.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const el = Math.atan2((sp.z ?? 1) - ez, Math.max(0.3, dd)), de = Math.abs(el - GW.pitch);
      const m = sp.kind === 'tool' ? 4 + d + de : dd;   // (your tools, 409-garage-tools.js, only when there is nothing to use: the one nearest the dot)
      if (d < (sp.ang || 0.5) && de < 0.75 && m <= bd) { bd = m; best = {spot: sp}; }
    }
  }
  return best;
}
// The 2D readouts: a dot in the middle, what you are looking at, the money and day, a message
function gwHud(dt) {
  GW.target = gwAim();
  const T = GW.target;
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.textAlign = 'left'; ctx.globalAlpha = 1;   // (the drive's last frame may leave these set)
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(VW / 2, VH / 2, T ? 3.5 : 2, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 15px "Barlow Condensed", system-ui, sans-serif'; ctx.textBaseline = 'top';
  // top left: where you are
  const sp = GW.spec, title = sp.title ? sp.title() : 'YOUR GARAGE', status = sp.status ? sp.status() : `Day ${CAREER.day}  ·  ${fmt$(CAREER.money)}  ·  ${CAREER.cars.length}/${garageMax()} cars`;
  ctx.font = '500 14px "IBM Plex Mono", monospace'; const pw = Math.max(250, ctx.measureText(status).width + 22);
  ctx.fillStyle = 'rgba(12,14,16,0.62)'; ctx.fillRect(14, 14, pw, 50);
  ctx.font = '600 15px "Barlow Condensed", system-ui, sans-serif';
  ctx.fillStyle = '#e0b72a'; ctx.fillText(title, 24, 20);
  ctx.fillStyle = '#e8e6e0'; ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText(status, 24, 40);
  GW.lines = null;
  if (T) {
    let lines = sp.lines ? sp.lines(T) : null;
    if (lines) {}
    else if (lines = [], T.door) lines.push(['Side door', '#e8e6e0', 18], ['E: back to the career menus', '#b8b4aa', 14]);
    else {
      const e = T.car, car = e.car, cur = car.uid === CAREER.current;
      lines.push([carTitle(car) + (cur ? '   IN USE' : ''), cur ? '#e0b72a' : '#e8e6e0', 18]);
      lines.push([`Engine ${Math.round(car.engine)}%  ·  Body ${Math.round(car.body)}%  ·  Rust ${Math.round(car.rust || 0)}%  ·  ${Math.round(car.miles).toLocaleString('en-US')} mi`, '#b8b4aa', 14]);
      lines.push(['E: drive it' + (cur ? '' : '   C: make it the current car'), '#9fd08a', 14]);
    }
    GW.lines = lines;
    if (touchOn() && !PAD.live) lines = lines.filter(([t]) => !/(^|\s)[ECXR]: |^Press [ECXR] /.test(t));   // (those are buttons on a phone: tcRoomActs)
    if (lines.length) {
    const w = Math.max(...lines.map(([t, , sz]) => { ctx.font = `600 ${sz}px "Barlow Condensed", system-ui, sans-serif`; return ctx.measureText(padRoom(t)).width; })) + 32;
    const h = lines.reduce((a, l) => a + l[2] + 6, 14), x = VW / 2 - w / 2, y = VH / 2 + 34;
    ctx.fillStyle = 'rgba(12,14,16,0.7)'; ctx.fillRect(x, y, w, h);
    let yy = y + 9;
    for (const [t, col, sz] of lines) { ctx.font = `600 ${sz}px "Barlow Condensed", system-ui, sans-serif`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(padRoom(t), VW / 2, yy); yy += sz + 6; }
    ctx.textAlign = 'left'; }
  }
  if (sp.hud) sp.hud(dt, T);   // (a room's own readouts: the story's work in progress)
  if (GW.msgT > 0 && GW.msg) {
    GW.msgT -= dt;
    ctx.globalAlpha = Math.min(1, GW.msgT); ctx.font = '600 18px "Barlow Condensed", system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(12,14,16,0.7)'; const w = ctx.measureText(padRoom(GW.msg)).width + 30; ctx.fillRect(VW / 2 - w / 2, 80, w, 32);
    ctx.fillStyle = '#e8e6e0'; ctx.fillText(padRoom(GW.msg), VW / 2, 87); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// E on what you are looking at
function gwUse(key) {
  const T = GW.target;
  if (GW.spec.use) return GW.spec.use(T, key);
  if (!T) return;
  if (T.door && key === 'E') return gwExit('home');
  if (!T.car) return;
  const car = T.car.car;
  if (key === 'C' && car.uid !== CAREER.current) {
    CAREER.current = car.uid; careerSave();
    GW.msg = carTitle(car) + ' is your current car now'; GW.msgT = 3;
    return;
  }
  if (key === 'E') {
    if (!rosterOf(car).body) { GW.msg = 'That one is not drivable yet'; GW.msgT = 3; return; }
    careerSave(); gwExit('drive'); careerDrive(car);
  }
}
// Keys and the mouse, taken before the game's own handlers while the garage is open
addEventListener('keydown', e => {
  if (!GW.on || e.timeStamp < GW.t0) return;   // (not the key press that brought you in: Backspace from a drive)
  if (!$('settings').hidden) return;
  const code = keyMap(e.code);
  e.stopImmediatePropagation();
  if (code === 'KeyF' && !e.repeat) { toggleFullscreen(); return; }
  if (mgKey(e)) return;   // (a mechanic game, 409-mechanic.js)
  if (GW.spec.keyFirst && GW.spec.keyFirst(e)) return;   // (a room's own window, the computer, takes the keys while open)
  if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'Backspace') { e.preventDefault(); if (GW.spec.leave) GW.spec.leave(); else gwExit('home'); return; }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  GW.keys[e.code] = true; GW.keys[code] = true;
  if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) gwUse('E');
  if (!e.repeat && e.code === 'KeyC') gwUse('C');
  if (!e.repeat && e.code === 'KeyX') gwUse('X');
  if (!e.repeat && e.code === 'KeyR') gwUse('R');
  if (!e.repeat && e.code === bindOf('photo') && SM3.on && GW.target && GW.target.car && GW.spec.kind === 'unit') stFromGarage(GW.target.car.car);   // (its picture taken: 409-studio-wall.js)
}, true);
addEventListener('keyup', e => { if (!GW.on) return; e.stopImmediatePropagation(); GW.keys[e.code] = false; GW.keys[keyMap(e.code)] = false; }, true);
addEventListener('blur', () => { GW.keys = {}; });
cv.addEventListener('mousedown', e => {
  if (!GW.on || mgOn()) return;
  GW.drag = {x: e.clientX, y: e.clientY};
  if (cv.requestPointerLock && !document.pointerLockElement) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) {} }
});
addEventListener('mouseup', () => { GW.drag = null; });
addEventListener('mousemove', e => {
  if (!GW.on) return;
  if (mgOn()) return mgMouse(e);
  let mx = 0, my = 0;
  if (document.pointerLockElement === cv) { mx = e.movementX; my = e.movementY; }
  else if (GW.drag) { mx = e.clientX - GW.drag.x; my = e.clientY - GW.drag.y; GW.drag = {x: e.clientX, y: e.clientY}; }
  else return;
  GW.yaw += mx * 0.0024; GW.pitch = clamp(GW.pitch - my * 0.0024, ...pitchLim(true));
});
