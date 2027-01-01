/* ---------- Round wheels ---------- */
// Every vehicle's wheels are short many-sided drums (a tire with a tread band and two flat sides), turning with the
// road: on each visible side a hub of alternating light and dark sectors (the spokes or hubcap) and a dark center cap,
// so you can see them roll. Your own car's front wheels also steer, and each axle turns at its own speed (driven
// wheels spin with wheelspin, locked ones stop: S.waF / S.waR, advanced in frame()). Anything else gets its turn from
// how far it has moved since the last frame (spinFor: a short list of recent wheel sets matched by body and nearness),
// with its steering guessed from how fast it is turning. Drawn in one piece among a model's queued boxes (wheels go
// first), through glcBox's buffer on WebGL (glcFaces) or painted on Classic.
const WHEEL_SPIN = [];
function spinFor(body, x, y, h, r, wb) {
  const now = performance.now();
  let best = null, bd = 4;
  for (const e of WHEEL_SPIN) if (e.body === body) { const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
  if (!best) { best = {body, x, y, h, a: Math.random() * 6.28, st: 0, v: 0, t: now}; WHEEL_SPIN.push(best); if (WHEEL_SPIN.length > 80) WHEEL_SPIN.splice(0, 20); }
  const dx = x - best.x, dy = y - best.y, ds = dx * Math.cos(h) + dy * Math.sin(h);
  if (Math.abs(ds) > 0.01) {
    best.a += ds / r;
    const ft = (now - best.t) / 1000;   // its speed, smoothed (for body roll: sideways force = speed^2 x turning)
    if (ft > 0.001 && ft < 0.5) best.v += (ds / ft - best.v) * 0.3;
    const k = clamp(wrapA(h - best.h) / ds * wb, -0.5, 0.5);   // turning rate over distance x wheelbase: the steering angle
    best.st += (k - best.st) * 0.25;
    best.x = x; best.y = y; best.h = h;
  } else if (now - best.t > 300) { best.st *= 0.9; best.v *= 0.9; }
  best.t = now;
  if (Math.random() < 0.01) for (let i = WHEEL_SPIN.length - 1; i >= 0; i--) if (now - WHEEL_SPIN[i].t > 3000) WHEEL_SPIN.splice(i, 1);
  return best;
}
// [front turn, rear turn, steer] for the vehicle being drawn now
function wheelTurns(body, r, wb) {
  if (DRAW_PLAYER && !SHOWCASE) return [S.waF || 0, S.waR || 0, S.steer || 0];
  const d = dbWheels(S.x, S.y); if (d) return d;   // (a drift battle's rival: 403-drift-battles.js)
  const e = spinFor(body, S.x, S.y, S.h, r, wb);
  return [e.a, e.a, e.st];
}
// Advance your own wheels: the driven axle at the wheel speed (S.ww, so it spins up), the other at road speed, a locked axle stopped
function wheelStep(dt) {
  const r = CFG.r || 0.3, dr = CFG.drive || 'rear', w = S.ww ?? S.v;
  S.waF = ((S.waF || 0) + (S.lockF ? 0 : dr !== 'rear' ? w : S.v) / r * dt) % 6283.2;
  S.waR = ((S.waR || 0) + (S.lockR || S.handPull ? 0 : dr !== 'front' ? w : S.v) / r * dt) % 6283.2;
}
// The colors: a tire, its sides, the two hub colors and the center cap (the buggy's wheels are all wood)
function wheelLook(sh) {
  if (sh && sh.wheelCol) { const c = sh.wheelCol; return {tread: tint(c, -0.1), side: c, a: tint(c, 0.18), b: tint(c, -0.3), cap: tint(c, -0.4), n: 12}; }
  const hub = (sh && sh.hub) || '#8e8f8a';
  if (sh && sh.rF) return {tread: '#1c1a18', side: '#141210', a: hub, b: sh.cast ? '#262523' : tint(hub, -0.68), cap: '#3a3836', n: sh.cast ? 10 : 18, face: sh.cast ? 0.74 : 0.8};   // (a kit motorcycle: wire spokes, or cast ones)
  return {tread: '#1c1a18', side: '#141210', a: hub, b: tint(hub, -0.42), cap: '#2a2826', n: 8};
}
function drawWheel(cp, u, v, r, hw, spin, steer, W) {
  if (GLS_REC) return;
  if (!MODEL_Q) { drawWheelNow(cp, u, v, r, hw, spin, steer, W); return; }
  const rx = -cp.hy, ry = cp.hx, lu = (CAMX - cp.x) * cp.hx + (CAMY - cp.y) * cp.hy, lv = (CAMX - cp.x) * rx + (CAMY - cp.y) * ry;
  const e = mqEntry(1e9 + Math.hypot(lu - u, lv - v));   // (a pooled queue entry: queued() draws it with drawWheelNow)
  e.wh = true; e.cp = cp; e.u0 = u; e.u1 = v; e.v0 = r; e.v1 = hw; e.z0 = spin; e.z1 = steer; e.side = W;
}
function drawWheelNow(cp, u, v, r, hw, spin, steer, W) {
  const R = RIGID, rx = -cp.hy, ry = cp.hx;
  const wdz = R && CUR_WHEEL ? wheelDz(R, u - r, u + r, v - hw, v + hw) : 0;
  const ex = CAMX - (R ? R.ox : cp.x), ey = CAMY - (R ? R.oy : cp.y), ez = CAMZ - (R ? R.oz : elev(cp.x, cp.y));
  const E = R ? [ex * R.fx + ey * R.fy + ez * R.fz, ex * R.rx + ey * R.ry + ez * R.rz, ex * R.ux + ey * R.uy + ez * R.uz - wdz] : [ex * cp.hx + ey * cp.hy, ex * rx + ey * ry, ez - LIFT];
  const cs = Math.cos(steer), sn = Math.sin(steer);
  const L = (du, dv, z) => [u + du * cs - dv * sn, v + du * sn + dv * cs, z];   // the wheel's own frame (du forward, dv across) to the car's
  const far = Math.hypot(E[0] - u, E[1] - v), N = far < 25 ? 14 : far < 80 ? 10 : 8;
  const sees = (n, p) => (E[0] - p[0]) * n[0] + (E[1] - p[1]) * n[1] + (E[2] - p[2]) * n[2] > 0;
  const polys = [];
  // The tread: one face per side of the drum
  for (let i = 0; i < N; i++) {
    const a0 = i / N * 6.2832 - spin, a1 = (i + 1) / N * 6.2832 - spin, am = (a0 + a1) / 2;
    const n = [Math.cos(am) * cs, Math.cos(am) * sn, Math.sin(am)], p = L(Math.cos(am) * r, 0, r + Math.sin(am) * r);
    if (!sees(n, p)) continue;
    polys.push([[L(Math.cos(a0) * r, -hw, r + Math.sin(a0) * r), L(Math.cos(a1) * r, -hw, r + Math.sin(a1) * r), L(Math.cos(a1) * r, hw, r + Math.sin(a1) * r), L(Math.cos(a0) * r, hw, r + Math.sin(a0) * r)], i % 2 ? W.tread : tint(W.tread, 0.06)]);
  }
  // Each side that faces the eye: the tire's flat side, then the hub's sectors and the center cap just proud of it
  for (const sd of [-1, 1]) {
    const n = [-sd * sn, sd * cs, 0], c0 = L(0, sd * hw, r);
    if (!sees(n, c0)) continue;
    const ring = (rr, off, a0) => Array.from({length: N}, (_, i) => { const a = a0 + i / N * 6.2832 - spin; return L(Math.cos(a) * rr, sd * (hw + off), r + Math.sin(a) * rr); });
    polys.push([ring(r, 0, 0), W.side]);
    if (W.x) {   // (a cosmetic wheel with a pattern of its own, WHEEL_X in 200: the lip, the dark behind, then each run of metal)
      const R0 = r * (W.face || 0.62), sect = (a0, a1, q0, q1, off) => { const m = Math.max(1, Math.ceil((a1 - a0) / 0.5)), P = []; for (let j = 0; j <= m; j++) { const a = a0 + (a1 - a0) * j / m; P.push(L(Math.cos(a) * q1, sd * (hw + off), r + Math.sin(a) * q1)); } for (let j = q0 ? m : 0; j >= 0; j--) { const a = a0 + (a1 - a0) * j / m; P.push(L(Math.cos(a) * q0, sd * (hw + off), r + Math.sin(a) * q0)); if (!q0) break; } return P; };
      polys.push([ring(R0, 0.005, 0), W.lip], [ring(R0 * 0.9, 0.009, 0), W.b]);
      for (const [t0, t1] of wheelRuns(W.x, W.spokes)) polys.push([sect(t0 * 6.2832 - spin, t1 * 6.2832 - spin, 0, R0 * 0.9, 0.013), W.a]);
      polys.push([ring(r * (W.x === 'wire' ? 0.13 : 0.16), 0.018, 0.3), W.cap]);
      continue;
    }
    const K = W.n, rr = r * (W.face || 0.62), o = 0.006;   // (face: a cosmetic rim's share of the radius, bigger for a plus-size wheel)
    for (let k = 0; k < K; k++) {
      const a0 = k / K * 6.2832 - spin, a1 = (k + 1) / K * 6.2832 - spin, pts = [L(0, sd * (hw + o), r)];
      for (let j = 0; j <= 2; j++) { const a = a0 + (a1 - a0) * j / 2; pts.push(L(Math.cos(a) * rr, sd * (hw + o), r + Math.sin(a) * rr)); }
      polys.push([pts, k % 2 ? W.b : W.a]);
    }
    polys.push([ring(r * 0.17, o * 2, 0.3), W.cap]);
  }
  if (GLC.rec) { glcFaces(cp, wdz, polys); return; }
  if (DIRT.cur) for (const q of polys) q[1] = dirtMix(q[1], 3, 0, u, 0.3 + (q[0][0][2] || 0) * 0.5, DIRT.shape, DIRT.cur, null);
  const P = R ? (a) => { const q = rigidPt(R, a[0], a[1], a[2], 0); return projZ(q[0], q[1], q[2] + wdz); }
    : (a) => proj(cp.x + cp.hx * a[0] + rx * a[1], cp.y + cp.hy * a[0] + ry * a[1], a[2] + LIFT);
  for (const [pts, col] of polys) seamFill(pts.map(P), NIGHT_K !== null ? nightTint(col, NIGHT_K) : col);
}
// Any car's model, by its body
// A vehicle is rigid: while it is drawn, its parts are placed in one frame, rotated to rest on the ground under its wheels
// (the height at each axle sets the pitch, at each side the roll): forward, right and up axes square to each other, so
// its uprights lean with the body and nothing stretches. Read by glcBox, drawBoxNow and drawCarLights through rigidPt.
let RIGID = null;
const LEANED = {oz: 0, gu: 0, gv: 0, tilt: 0};   // (another rider's motorcycle, leaned: rigidPlane)
let RIDE = null;   // the body's own height and angles, for a vehicle on springs or in the air (S.sb, a ghost's pose)
let COSM_DRAW = null;   // the cosmetic mods of the car being drawn (CFG for yours, a ghost's or online player's opt), set by drawModelOf
function rigidPlane(b) {
  const C = CARS[b] || {}, c = Math.cos(S.h), s = Math.sin(S.h); let P = RIDE || groundPlane(b); const gu = P.gu, oz0 = P.oz, tv = C.travel || [0.14, 0.2];
  let gv = P.gv;
  // Everything but your own car (which rolls on its springs in rideStep): AI racers, traffic, ghosts, online players and
  // the title cars lean in corners too, from how hard they are turning (spinFor tracks their speed and turning; the
  // wheels read the same entry this frame), by the same bodyRollOf, held to the body's travel
  if (!RIDE && !(DRAW_PLAYER && !SHOWCASE)) {
    const roll = bodyRollOf(C), sh = C.shape || C.sideShape;
    if (roll) {
      const wb = sh && sh.axles && sh.axles.length ? axleSpan(sh)[1] - axleSpan(sh)[0] : 2.5, e = spinFor(b, S.x, S.y, S.h, C.r || 0.3, wb);
      gv += clamp(roll * e.v * e.v * e.st / wb / 9.81, -tv[1] * 0.8, tv[1] * 0.8);
    } else if (sh && sh.bike && !P.tilt && !P.wh) {   // a motorcycle leans into the turn instead, by what balances it (as yours does, trikeStep)
      const wb = axleSpan(sh)[1] - axleSpan(sh)[0], e = spinFor(b, S.x, S.y, S.h, C.r || 0.3, wb), a = Math.atan(e.v * e.v * e.st / wb / 9.81) * BIKE_LEAN;
      LEANED.oz = P.oz; LEANED.gu = P.gu; LEANED.gv = P.gv; LEANED.tilt = clamp(a, -0.75, 0.75); P = LEANED;
    }
  }
  // Forward along the slope; right square to it, along the side slope; up square to both
  const fl = Math.hypot(1, gu); let fx = c / fl, fy = s / fl, fz = gu / fl; const d = -s * fx + c * fy + gv * fz;
  let rx = -s - d * fx, ry = c - d * fy, rz = gv - d * fz; const rl = Math.hypot(rx, ry, rz); rx /= rl; ry /= rl; rz /= rl;
  let ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx, ox = S.x, oy = S.y, oz = oz0, tb = tv[0], td = tv[1], under = false;
  if (P.held) tb = td = 0;   // (strapped to a trailer's deck, 409-trailer.js: its wheels stand on that, not on the ground)
  if (P.wh) {   // a wheelie: turned about the rear wheels' contact with the ground
    const W = P.wh, ca = Math.cos(W), sa = Math.sin(W), sh = C.shape || C.sideShape, uR = axleSpan(sh)[0], k = clamp((0.16 - W) / 0.12, 0, 1);
    const f2 = [ca * fx + sa * ux, ca * fy + sa * uy, ca * fz + sa * uz], u2 = [ca * ux - sa * fx, ca * uy - sa * fy, ca * uz - sa * fz];
    ox += uR * (fx - f2[0]); oy += uR * (fy - f2[1]); oz += uR * (fz - f2[2]); tb *= k; td *= k; under = W > 0.1;
    [fx, fy, fz] = f2; [ux, uy, uz] = u2;
  }
  if (P.tilt) {   // rolled about its length (a three-wheeler leaning or going over): any angle, all the way round. The wheels stop following the ground.
    const A = P.tilt, ca = Math.cos(A), sa = Math.sin(A), t = P.tv || 0, k = clamp((0.11 - Math.abs(A)) / 0.045, 0, 1);   // (the balloon tires squash to about 4 degrees with every wheel down; past that the inside wheel leaves the ground with the body)
    ox += rx * t; oy += ry * t; oz += P.dz || 0; tb *= k; td *= k; under = under || Math.abs(A) > 0.35;
    const r2 = [ca * rx - sa * ux, ca * ry - sa * uy, ca * rz - sa * uz], u2 = [sa * rx + ca * ux, sa * ry + ca * uy, sa * rz + ca * uz];
    [rx, ry, rz] = r2; [ux, uy, uz] = u2;
  }
  return {ox, oy, oz, tb, td, under, fx, fy, fz, rx, ry, rz, ux, uy, uz};
}
// A point on the vehicle (forward, right, up from its center on the ground) in the world, with the body's own pitch on its
// springs as a small rotation (so that too stays rigid)
function rigidPt(R, u, v, z, pt = 0) {
  const U = u - z * pt, Z = z + u * pt;
  return [R.ox + R.fx * U + R.rx * v + R.ux * Z, R.oy + R.fy * U + R.ry * v + R.uy * Z, R.oz + R.fz * U + R.rz * v + R.uz * Z + LIFT];
}
// On Realistic (WebGL) any car that can take one is drawn as a smooth body (smoothDrawCar, 203-smooth-gl.js), unless it
// is too far or over the cap; otherwise its boxes. opt: another car's mods for the smooth body (see smoothDrawCar).
function drawModelOf(b, opt) {
  COSM_DRAW = opt || (DRAW_PLAYER && !SHOWCASE ? CFG : null);   // (cosmetic mods: read by the box model and the lamps)
  // A top put up or taken off (404-tops.js): draw its copy of the car, standing in as the body for the moment
  const top = COSM_DRAW && COSM_DRAW.topId, keepBody = CFG.body;
  if (top && CARS[top] && CARS[top].topOf === b) { if (CFG.body === b) CFG.body = top; b = top; }
  const night = isNightMap() && !SHOWCASE, C = CARS[b], tun = !night && NIGHT_WORLD && nightTunnelAt(S.x, S.y);
  RIGID = rigidPlane(b);
  DENT_ON = SHOWCASE ? WEAR_CAR && dentState(WEAR_CAR.dents, b) : DRAW_PLAYER ? playerDentState() : otherDentState(b); DENT_DZ = (COSM_DRAW && COSM_DRAW.rideDz) || 0;   // (crash damage: 143-dents.js; other cars', 144; the home menu's: your story car's own)
  if (tun) NIGHT_K = 1;   // (by day in the open world's tunnel: dimmer than out in the sun)
  if (night) NIGHT_K = nightCarLevel(S.x, S.y);   // (Midnight City: the parts darken, and its lamps come on)
  if (FLAME_LIT.size) flameDraw(b, true);   // (backfire flames: 192)
  const n0 = GLC.n; DIRT.cur = GLS_REC ? null : dirtFor(b); DIRT.box = !!DIRT.cur && GLC.rec && !!GLS.dv; if (DIRT.cur) DIRT.shape = dirtShape(b);   // (mud, dust, snow, rain: 193)
  if (SETTINGS.models === 'real' && GLC.rec && smoothDrawCar(b, opt)) { /* recorded: drawn by glsRender with the scenery */ }
  else if (C && C.shape) queued(() => drawShapeModelRaw(C));
  else if (b === 'ram') drawRamModel();
  else drawTruckModel();
  if (DIRT.cur) { dirtBoxes(n0, b, RIGID); DIRT.cur = null; DIRT.box = false; }
  if (tun) NIGHT_K = null;
  if (night) { NIGHT_K = null; drawCarLights(b); }
  else if (!SHOWCASE && !PARKED_CAR && (DRAW_PLAYER ? S.lightsOn || flashOwn() || (NIGHT_CAR && NIGHT_CAR.brake) : othersLit() || (NIGHT_CAR && (NIGHT_CAR.brake || NIGHT_CAR.blink || NIGHT_CAR.flash)))) drawCarLights(b, true);   // (glowing over the time of day's grade)
  if (FLAME_LIT.size) flameDraw(b, false);
  brakeGlow(b);   // (discs hot enough to shine: 095)
  RIGID = null; COSM_DRAW = null; CFG.body = keepBody; DENT_ON = null; DENT_CELL = 0;
}
// The player's car from outside, whichever it is
function drawPlayerCar() { if (STUDIO && STUDIO.empty) PARKED_CAR = 'empty'; BODY_PITCH = S.pitch; DRAW_PLAYER = true; LIFT = S.sb ? 0 : S.hz || 0; RIDE = S.sb || null; NIGHT_CAR = {brake: S.brake > 0.1}; drawModelOf(CFG.body); RIDE = null; NIGHT_CAR = null; LIFT = 0; DRAW_PLAYER = false; BODY_PITCH = 0; if (STUDIO && STUDIO.empty) PARKED_CAR = false; }
let LIFT = 0;   // how high a hop has the player's car off the ground, while it is drawn
// Another car (an AI racer) at a spot, in its own paint. The models read the paint and wheel size from the live
// settings, so those are swapped in for the moment it is drawn.
function drawOther(body, x, y, h, paint, opt) {
  const keep = [CFG.paint, CFG.body, CFG.r];
  CFG.paint = paint; CFG.body = body; CFG.r = CARS[body].r;
  drawPosed(() => drawModelOf(body, opt), x, y, h);
  [CFG.paint, CFG.body, CFG.r] = keep; DENT_CAR = null;
}
// Shift a hex color toward white (t > 0) or black (t < 0). Remembered (per color, then per t), since the models ask for
// the same few shades of their paint every frame. (The memo hangs on the function: tint runs at load in 020, before a
// const here would exist)
function tint(hex, t) {
  const M = tint.memo || (tint.memo = new Map());
  let m = M.get(hex);
  if (!m) { if (M.size > 2000) M.clear(); M.set(hex, m = new Map()); }
  let s = m.get(t);
  if (s === undefined) {
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t));
    s = `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
    m.set(t, s);
  }
  return s;
}
// Pickup-sized sedan: four wheels, a body box, and a glass cabin box on top
function drawCar(car) {
  const cp = carPos(car);
  const c0 = proj(cp.x, cp.y, 0);
  if (!c0 || c0[2] > 200) return;
  const k = F / c0[2];
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(c0[0], c0[1], 2.4 * k, 0.4 * k, 0, 0, Math.PI * 2); ctx.fill();
  for (const u of [-1.4, 1.4]) for (const v of [-0.9, 0.9]) drawWheel(cp, u, v, 0.3, 0.12, 0, 0, wheelLook(null));
  drawBox(cp, -2.2, 2.2, -0.9, 0.9, 0.25, 0.9, car.col, tint(car.col, 0.15), tint(car.col, -0.15), ['#fff6d6', '#d02a1e']);
  drawBox(cp, -1.1, 0.9, -0.8, 0.8, 0.9, 1.5, '#1d2630', '#2a3440', '#1d2630', null);
}

function drawBooms() {
  for (const b of BOOMS) {
    const q = proj(b.x, b.y, 1.2);
    if (!q) continue;
    const [x, y, f] = q, k = F / f, age = b.age;
    if (GLC.rec) {   // the flash, then sparks flying out and darkening to smoke, in meters on a plane facing the camera
      const cc = Math.cos(CAMYAW), ss = Math.sin(CAMYAW), z = elev(b.x, b.y) + 1.2, spread = 0.6 + age * 1.6;
      if (age < 0.15) glcDisc(b.x, b.y, z, 1.6, 255, 250, 230, 1 - age / 0.15, 0);
      for (const p of b.parts) {
        const o = Math.cos(p.a) * p.s * spread * 0.08, up = -Math.sin(p.a) * p.s * spread * 0.08 + age * 0.6, r = (1 - age / 2.5) * (0.25 + p.r * 0.35);
        const col = age < 0.5 ? [255, 242, 168] : age < 1.2 ? [255, 138, 42] : [60, 55, 50], al = age < 1.2 ? 1 : Math.max(0, 1 - age / 2.5);
        glcDisc(b.x - ss * o, b.y + cc * o, z + up, Math.max(0.05, r), col[0], col[1], col[2], al, al);
      }
      continue;
    }
    if (age < 0.15) {
      ctx.fillStyle = 'rgba(255,250,230,' + (1 - age / 0.15) + ')';
      ctx.beginPath(); ctx.arc(x, y, k * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    const spread = 0.6 + age * 1.6;
    for (const p of b.parts) {
      const px = x + Math.cos(p.a) * p.s * spread * k * 0.08;
      const py = y + Math.sin(p.a) * p.s * spread * k * 0.08 - age * k * 0.6;
      const r = (1 - age / 2.5) * k * (0.25 + p.r * 0.35);
      ctx.fillStyle = age < 0.5 ? '#fff2a8' : age < 1.2 ? '#ff8a2a' : 'rgba(60,55,50,' + Math.max(0, 1 - age / 2.5) + ')';
      ctx.beginPath(); ctx.arc(px, py, Math.max(1, r), 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Dust kicked up by the wheels when the truck runs off the road. Particles live in the world, under the wheels.
const DUST = [];
// Spray in the wet: a fine mist thrown up behind a car's wheels at speed (yours, and the field's in a race)
function spray(x, y, h, v) {
  const thick = Math.min(1, S.rain) * 0.5;   // (less off a road that is only damp)
  if (v < 6 || DUST.length > 420) return;
  const c = Math.cos(h), s = Math.sin(h), n = v > 18 ? 2 : 1;
  for (let k = 0; k < n; k++) for (const side of [-0.9, 0.9]) if (Math.random() < thick) DUST.push({
    x: x - c * 1.9 - s * side + (Math.random() - 0.5) * 0.4, y: y - s * 1.9 + c * side + (Math.random() - 0.5) * 0.4, z: 0.2,
    vx: c * v * 0.25 + (Math.random() - 0.5) * 1.5, vy: s * v * 0.25 + (Math.random() - 0.5) * 1.5, vz: 0.6 + Math.random() * 1.2, life: 0.7, col: '205,210,216', a: 0.2, grow: 1.0
  });
}
function drawDust() {
  const c = Math.cos(S.h), s = Math.sin(S.h);
  if (S.rain && !SHOWCASE && !S.finished) {
    spray(S.x, S.y, S.h, Math.abs(S.v));
    if (RX && RX.ais) for (const ai of RX.ais) { const p = aiPose(ai); if (Math.hypot(p.x - S.x, p.y - S.y) < 90) spray(p.x, p.y, p.h, ai.v); }
  }
  // On loose ground: dust from every wheel, thicker while sliding or spinning; and stones and clods flung back from the
  // driven wheels when they spin or the car slides
  wetSpray();   // (the traffic's: 093)
  const sliding = S.spin || S.lockF || S.lockR || (S.tireUse || 0) > 0.9 || Math.abs(Math.atan2(S.vy, Math.max(1, Math.abs(S.v)))) > 0.15;
  const OD = isOffMap() ? OFFROAD[MAP_KIND] : null, clods = OD ? OD.clod : ['92,78,60', '120,100,74'];   // (the off-road trails throw up their own ground: snow, sand, mud)
  const dry = !(S.water > 0.05) && !(OD && (S.offK === 'ice' || S.offK === 'planks'));   // (a river throws up water, not dust)
  if (dry && onDirt() && Math.abs(S.v) > 2 && sliding && DUST.length < 380) for (const side of [-0.95, 0.95]) for (let n = 0; n < 2; n++) if (Math.random() < 0.6) {
    const back = S.spin ? Math.max(4, S.ww - S.v) : Math.abs(S.v) * 0.3;
    DUST.push({x: S.x - c * 1.7 - s * side, y: S.y - s * 1.7 + c * side, z: 0.2,
      vx: -c * back * (0.4 + Math.random() * 0.5) + (Math.random() - 0.5) * 3, vy: -s * back * (0.4 + Math.random() * 0.5) + (Math.random() - 0.5) * 3,
      vz: 1.5 + Math.random() * 3, life: 1, col: clods[Math.random() < 0.5 ? 0 : 1], a: 2.5, sz: 0.04 + Math.random() * 0.06, grav: true});
  }
  if (dry && onDirt() && Math.abs(S.v) > 2 && DUST.length < 300) for (const u of [-1.7, 1.5]) for (const v of [-0.95, 0.95]) {
    if (Math.random() < (sliding ? 0.6 : 0.25) * (OD ? OD.dusty : 1)) DUST.push({col: OD ? OD.dust : undefined,
      x: S.x + c * u - s * v + (Math.random() - 0.5) * 0.4, y: S.y + s * u + c * v + (Math.random() - 0.5) * 0.4, z: 0.15,
      vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2, vz: 0.8 + Math.random() * 1.2, life: 1
    });
  }
  for (let i = DUST.length - 1; i >= 0; i--) {
    const p = DUST[i];
    p.life -= 0.025;
    if (p.life <= 0) { DUST.splice(i, 1); continue; }
    p.x += p.vx * 0.016; p.y += p.vy * 0.016; p.z += p.vz * 0.016;
    if (p.grav) { p.vz -= 9.8 * 0.016; const fl = p.floor || 0; if (p.z < fl) { if (p.floor) { DUST.splice(i, 1); continue; } p.z = 0; p.vz = 0; p.vx *= 0.6; p.vy *= 0.6; p.life -= 0.05; } }   // a stone falls back
    const q = proj(p.x, p.y, p.z);
    if (!q || q[2] < 2) continue;
    const k = F / q[2];
    const near = p.col ? clamp((q[2] - 6) / 10, 0, 1) : 1;   // spray right in front of the lens fades out instead of fogging the screen
    if (near <= 0) continue;
    if (GLC.rec) {
      const rgb = glcRgb(p.col || '190,170,130'), R = Math.max(0.8 * q[2] / F, Math.min(60 * q[2] / F, p.sz || 0.35 + (1 - p.life) * (p.grow || 0.8))), a = clamp(p.life * (p.a || 0.4) * near, 0, 1);
      // (a stone is solid; a cloud is soft, and stands on the ground rather than half under it)
      if (p.grav) glcDisc(p.x, p.y, elev(p.x, p.y) + p.z + R, R, rgb[0], rgb[1], rgb[2], a, a); else glcDisc(p.x, p.y, elev(p.x, p.y) + p.z + R * 0.4, R * 1.2, rgb[0], rgb[1], rgb[2], Math.min(1, a * 1.5), 0);
      continue;
    }
    ctx.fillStyle = `rgba(${p.col || '190,170,130'},${p.life * (p.a || 0.4) * near})`;
    ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(0.8, Math.min(60, (p.sz || 0.35 + (1 - p.life) * (p.grow || 0.8)) * k)), 0, Math.PI * 2); ctx.fill();
  }
}

// Rain and snow are real drops and flakes in the world, like the leaves: each has a place and a height and falls (rain
// fast and straight, snow slowly, weaving), in a box round the camera that is thickest near it. One that reaches the
// ground or is left behind comes back somewhere else in the box, so you drive into them and they rush past and away
// instead of sliding with the view. Each is drawn as the streak it makes in a short exposure (WX_EXPO): its own fall plus
// the camera's movement, so at speed the near ones streak toward you and the sides, standing still they fall straight.
const RAIN = [], FLAKES = [], WX_EXPO = 0.035, WX_CAM = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0};
// The camera's own speed, from how it moved since the last frame (a cut to a new spot is not a speed)
function wxCamStep(dt) {
  const C = WX_CAM;
  if (dt > 0) {
    const vx = (CAMX - C.x) / dt, vy = (CAMY - C.y) / dt, vz = (CAMZ - C.z) / dt;
    if (Math.hypot(vx, vy, vz) < 150) { const k = Math.min(1, dt * 12); C.vx += (vx - C.vx) * k; C.vy += (vy - C.vy) * k; C.vz += (vz - C.vz) * k; }
    else { C.vx = C.vy = C.vz = 0; }
  }
  C.x = CAMX; C.y = CAMY; C.z = CAMZ;
}
// A place in the box round the camera: fwd meters ahead (more of them near), spread wider further out, at a height
// between the ground and above the top of the view
// (top: a drop that reached the ground starts again at the top, so they stay spread evenly up and down)
function wxSpawn(p, far, topUp, top) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW); let fwd = 0.4 + Math.random() ** 1.5 * far, side = (Math.random() - 0.5) * (4 + fwd * 1.8), w = wxWide();
  if (w && Math.random() < w * 0.75) { fwd = (Math.random() - 0.35) * 12; side = (Math.random() - 0.5) * 12; }   // (looking up or down: all round you)
  p.x = CAMX + c * fwd - s * side; p.y = CAMY + s * fwd + c * side;
  const g = elev(p.x, p.y), hi = Math.max(0.5, CAMZ - g + topUp + Math.max(0, fwd) * 0.5 + 8 * Math.max(0, CPS)); p.z = g + (top ? hi * (0.9 + Math.random() * 0.1) : Math.random() * hi);
}
// How far the camera is tilted up or down, 0 to 1, for where the drops fall
const wxWide = () => smooth01(0.25, 0.8, Math.abs(CAMP));
// Where a world point lands on the screen ([x, y, forward]), with a near plane close to the lens; null behind it
function wxProj(x, y, z, near) {
  const dx = x - CAMX, dy = y - CAMY, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), fwd = dx * c + dy * s;
  return camPt(fwd, dy * c - dx * s, z - CAMZ, near);
}
// Inside your own car in the cockpit view nothing falls: drops nearer than the windshield are not drawn there
const wxNear = () => VIEW === 'cockpit' ? 1.6 : 0.3;
function drawRain(dt) {
  const wf = wxFall();
  if (wxFlakes()) return drawSnow(dt);
  const hy = horY(), haze = ctx.createLinearGradient(0, hy - VH * 0.25, 0, hy + VH - HOR);
  const hz = isNightMap() ? [30, 28, 44] : [150, 158, 168];   // (at night the rain's haze is dark, with a little city glow)
  haze.addColorStop(0, `rgba(${hz},${0.5 * wf})`); haze.addColorStop(0.35, `rgba(${hz.map(v => v - 10)},${0.28 * wf})`); haze.addColorStop(1, `rgba(${hz.map(v => v - 22)},${0.12 * wf})`);
  ctx.fillStyle = haze; ctx.fillRect(0, 0, VW, VH);
  wxCamStep(dt);
  const n = Math.round((LOWG() ? 300 : 800) * wf), far = 28, near = wxNear(), C = WX_CAM, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  if (RAIN.length > n) RAIN.length = n;
  while (RAIN.length < n) { const d = {fall: 8 + Math.random() * 2.5}; wxSpawn(d, far, 6); RAIN.push(d); }
  const wind = [0.8, 0.4], wide = 5 * wxWide();
  // Two strokes: the far drops faint and thin, the near ones a little brighter
  const paths = [new Path2D(), new Path2D()];
  for (const d of RAIN) {
    d.x += wind[0] * dt; d.y += wind[1] * dt; d.z -= d.fall * dt;
    const dx = d.x - CAMX, dy = d.y - CAMY, fwd = dx * c + dy * s, lat = dy * c - dx * s;
    if (fwd < -1 - wide || fwd > far + 4 || Math.abs(lat) > 3 + wide * 1.5 + fwd * 1.0) { wxSpawn(d, far, 6); continue; }
    if (d.z < elev(d.x, d.y)) { wxSpawn(d, far, 6, true); continue; }
    // The streak: where the drop is, and where it was against the camera a moment ago
    const a = wxProj(d.x, d.y, d.z, near);
    if (!a) continue;
    const b = wxProj(d.x - (wind[0] - C.vx) * WX_EXPO, d.y - (wind[1] - C.vy) * WX_EXPO, d.z + (d.fall + C.vz) * WX_EXPO, near);
    if (!b || a[0] < -50 || a[0] > VW + 50 || a[1] < -50 || a[1] > VH + 50) continue;
    const P = paths[fwd < 6 ? 1 : 0];
    P.moveTo(b[0], b[1]); P.lineTo(a[0], a[1]);
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(205,215,228,0.3)'; ctx.lineWidth = 1; ctx.stroke(paths[0]);
  ctx.strokeStyle = 'rgba(215,224,236,0.42)'; ctx.lineWidth = 1.6; ctx.stroke(paths[1]);
  ctx.lineCap = 'butt';
}
// Snow (rain on the mountain pass): a pale haze and flakes drifting down slowly, weaving side to side; they stream past
// and streak at speed
function drawSnow(dt) {
  const wf = wxFall();
  const hy = horY(), haze = ctx.createLinearGradient(0, hy - VH * 0.3, 0, hy + VH - HOR);
  haze.addColorStop(0, `rgba(225,230,236,${0.55 * wf})`); haze.addColorStop(0.4, `rgba(215,220,228,${0.25 * wf})`); haze.addColorStop(1, `rgba(210,215,222,${0.08 * wf})`);
  ctx.fillStyle = haze; ctx.fillRect(0, 0, VW, VH);
  wxCamStep(dt);
  const n = Math.round((LOWG() ? 350 : 950) * wf), far = 34, EX = 0.015,   // (a shorter exposure than rain: a slow flake is a dot, a passing one a streak)
    near = wxNear(), C = WX_CAM, t = performance.now() / 1000, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  if (FLAKES.length > n) FLAKES.length = n;
  while (FLAKES.length < n) { const f = {r: 0.012 + Math.random() * 0.02, fall: 0.8 + Math.random() * 0.7, ph: Math.random() * 6}; wxSpawn(f, far, 4); FLAKES.push(f); }
  const wind = [0.6, 0.3], wide = 5 * wxWide();
  ctx.strokeStyle = 'rgba(250,252,255,0.85)'; ctx.lineCap = 'round';
  // Flakes in three sizes on screen, each size one stroke (a dot when still, a streak at speed)
  const paths = [new Path2D(), new Path2D(), new Path2D()], widths = [1.4, 2.6, 4.4];
  for (const f of FLAKES) {
    const wx = Math.sin(t * 1.3 + f.ph) * 0.5, wy = Math.cos(t * 0.9 + f.ph * 1.7) * 0.3;   // weaving
    f.x += (wind[0] + wx) * dt; f.y += (wind[1] + wy) * dt; f.z -= f.fall * dt;
    const dx = f.x - CAMX, dy = f.y - CAMY, fwd = dx * c + dy * s, lat = dy * c - dx * s;
    if (fwd < -1 - wide || fwd > far + 4 || Math.abs(lat) > 3 + wide * 1.5 + fwd * 1.0) { wxSpawn(f, far, 4); continue; }
    if (f.z < elev(f.x, f.y)) { wxSpawn(f, far, 4, true); continue; }
    const a = wxProj(f.x, f.y, f.z, near);
    if (!a || a[0] < -50 || a[0] > VW + 50 || a[1] < -50 || a[1] > VH + 50) continue;
    const b = wxProj(f.x - (wind[0] + wx - C.vx) * EX, f.y - (wind[1] + wy - C.vy) * EX, f.z + (f.fall + C.vz) * EX, near) || a;
    const px = f.r * 2 * F / a[2], k = px < 1.8 ? 0 : px < 3.5 ? 1 : 2;
    if (px < 0.6) continue;
    paths[k].moveTo(b[0], b[1]); paths[k].lineTo(a[0] + 0.01, a[1]);
  }
  for (let k = 0; k < 3; k++) { ctx.lineWidth = widths[k]; ctx.stroke(paths[k]); }
  ctx.lineCap = 'butt';
}
// Tire smoke: puffs from the driven wheels while they spin (the rears, the fronts on a front-drive car, all four with
// all-wheel drive), drifting back and up, and from locked wheels. Placed at the model's own wheels (its axles and track).
const TYRE_SMOKE = [];
function smokeWheels(front) {
  const sh = CARS[CFG.body] && (CARS[CFG.body].shape || CARS[CFG.body].sideShape) || {}, ax = sh.axles && sh.axles.length ? sh.axles : null;
  const u = ax ? (front ? Math.max(...ax) : Math.min(...ax)) : front ? CFG.a : -CFG.b;
  const v = sh.bike || (front && sh.trike) ? 0 : (sh.track || 0.8) + (sh.duals && !front ? (sh.tw || 0.12) : 0);
  return v ? [[u, -v], [u, v]] : [[u, 0]];
}
function updateTyreSmoke(dt) {
  const c = Math.cos(S.h), s = Math.sin(S.h);
  if (S.spin && S.engineOn) {
    const spots = CFG.drive === 'awd' ? smokeWheels(true).concat(smokeWheels(false)) : smokeWheels(CFG.drive === 'front');
    for (const [u, v] of spots) if (Math.random() < 0.5) TYRE_SMOKE.push({
      x: S.x + c * u - s * v, y: S.y + s * u + c * v, z: 0.35,
      vx: -c * 2 + (Math.random() - 0.5) * 2, vy: -s * 2 + (Math.random() - 0.5) * 2,
      vz: 1 + Math.random() * 1.5, age: 0
    });
  }
  // Locked wheels on pavement smoke too: the fronts when the brakes lock them, the rears on a handbrake pull
  if ((S.lockF || S.lockR) && !onDirt() && Math.abs(S.v) > 3) for (const [on, front] of [[S.lockF, true], [S.lockR, false]]) if (on) for (const [u, v] of smokeWheels(front)) {
    if (Math.random() < 0.35) TYRE_SMOKE.push({x: S.x + c * u - s * v, y: S.y + s * u + c * v, z: 0.3,
      vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5, vz: 0.6 + Math.random(), age: 0});
  }
  // Overheated tires smoke in a slide, driven or not (096)
  if (CFG.tire && S.trF !== undefined && !onDirt() && !S.rain) for (const [T, slip, front] of [[S.trF, S.vsF, true], [S.trR, S.vsR, false]]) if (T > CFG.tire.k.hot && slip > 1.5) for (const [u, v] of smokeWheels(front)) {
    if (Math.random() < 0.2) TYRE_SMOKE.push({x: S.x + c * u - s * v, y: S.y + s * u + c * v, z: 0.3, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5, vz: 0.6 + Math.random(), age: 0});
  }
  for (let i = TYRE_SMOKE.length - 1; i >= 0; i--) {
    const p = TYRE_SMOKE[i];
    p.age += dt;
    if (p.age > 1.8) { TYRE_SMOKE.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  }
}
function drawTyreSmoke() {
  for (const p of TYRE_SMOKE) {
    const q = proj(p.x, p.y, p.z);
    if (!q || q[2] > 150 || q[2] < 4) continue;
    const k = F / q[2], t = p.age / 1.8;
    if (GLC.rec) { glcDisc(p.x, p.y, elev(p.x, p.y) + p.z + 0.15, Math.max(0.3, (0.3 + t) * 0.28), 215, 212, 205, (1 - t) * 0.45, 0); continue; }
    ctx.fillStyle = `rgba(215,212,205,${(1 - t) * 0.3})`;
    ctx.beginPath(); ctx.arc(q[0], q[1], Math.min(40, Math.max(1.5, (0.3 + t * 1.0) * k * 0.2)), 0, Math.PI * 2); ctx.fill();
  }
}

// Exhaust smoke from the tailpipe. Every engine puffs when it catches and leaves a faint haze at idle. A diesel blows
// black smoke under throttle, more at high revs and while the turbo is still spooling, and much more with power mods
// (rolling coal). A worn-out engine (CFG.oilBurn, career cars) burns oil and trails blue-gray smoke.
const EXHAUST = [];
function pipeU() {
  if (CFG.body === 'ram') return -3.25; if (CFG.body === 'pickup') return -2.35;
  const sh = CARS[CFG.body] && CARS[CFG.body].shape;
  return sh ? Math.min(...sh.parts.map(q => q[1])) - 0.05 : -2.2;
}
function puff(n, col, alpha, size, speed, at) {
  // From the tailpipe, or from somewhere else on the car (at: along, across, height)
  const c = Math.cos(S.h), s = Math.sin(S.h), u = at ? at[0] : pipeU(), side = at ? at[1] : -0.55, z0 = at ? at[2] : 0.35;
  for (let k = 0; k < n && EXHAUST.length < 400; k++) EXHAUST.push({
    x: S.x + c * u - s * side, y: S.y + s * u + c * side, z: z0,
    vx: c * (S.v - speed) + (Math.random() - 0.5) * 0.8, vy: s * (S.v - speed) + (Math.random() - 0.5) * 0.8, vz: (at ? 1.2 : 0.3) + Math.random() * 0.7,
    age: 0, life: 1.6 + Math.random() * 1.4, size, col, a: alpha
  });
}
function updateExhaust(dt) {
  flameStep(dt);   // backfires (192)
  brakeSmoke(dt);   // (095)
  if (S.engineOn && !SHOWCASE && !CFG.electric) {
    if (S.rpm > CFG.idle * 1.3 && !S.puffed) { S.puffed = true; puff(6, [90, 90, 92], CFG.diesel ? 0.5 : 0.22, 0.4, 2); }   // the catch
    const load = S.thr, revs = clamp(S.rpm / CFG.redline, 0, 1);
    if (CFG.diesel) {
      // Black smoke: throttle times revs, plus extra while the boost lags behind the throttle, scaled up by more fuel
      const lag = CFG.turbo ? clamp(load - (S.boost || 0), 0, 1) : 0;
      const soot = clamp(load * (0.25 + 0.75 * revs) + 0.6 * lag, 0, 1.5) * (CFG.tqMul || 1);
      if (Math.random() < soot * 40 * dt) puff(1, [18, 17, 16], 0.25 + 0.35 * Math.min(1, soot), 0.45 + 0.4 * soot, 3 + 3 * load);
    }
    if (CFG.oilBurn && Math.random() < CFG.oilBurn * (0.3 + load) * 25 * dt) puff(1, [120, 130, 150], 0.18 + 0.15 * CFG.oilBurn, 0.5, 2);
    if (Math.random() < 1.2 * dt) puff(1, [200, 200, 205], 0.05, 0.25, 1);   // the faint idle haze
  } else S.puffed = false;
  // Boiling coolant: white steam pouring up from the front of the hood (air-cooled engines have none to boil)
  if (S.temp > 118 && !SHOWCASE && !CFG.aircooled) {
    const front = CFG.body === 'ram' ? 2.6 : CFG.body === 'pickup' ? 1.9 : 1.5, hz = CFG.body === 'ram' ? 1.5 : CFG.body === 'pickup' ? 1.1 : 0.8;
    if (Math.random() < clamp((S.temp - 118) / 10, 0.3, 1) * 55 * dt) puff(1, [235, 235, 238], 0.55, 0.9, 0, [front + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.8, hz]);
  }
  for (let i = EXHAUST.length - 1; i >= 0; i--) {
    const p = EXHAUST[i];
    p.age += dt;
    if (p.age > p.life) { EXHAUST.splice(i, 1); continue; }
    const drag = Math.exp(-dt * 1.5);
    p.vx *= drag; p.vy *= drag;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
  }
}
// Each puff goes into the scene's far-to-near list, so smoke behind the car stays behind it
function addExhaustItems(items, dist) {
  if (GLC.on) {   // on the graphics chip: a soft puff, full color in the middle, fading to nothing at the edge
    for (const p of EXHAUST) {
      const d = dist(p.x, p.y);
      if (d > 150 || d < 1.5) continue;
      const t = p.age / p.life, rgb = p.col, z = elev(p.x, p.y) + p.z;
      glcDisc(p.x, p.y, z, Math.min(30, (p.size + t * 2.2) * 0.45), rgb[0], rgb[1], rgb[2], clamp((1 - t) * p.a, 0, 1), 0);
    }
    return;
  }
  for (const p of EXHAUST) items.push({d: dist(p.x, p.y), fn: () => {
    const q = proj(p.x, p.y, p.z);
    if (!q || q[2] > 150 || q[2] < 1.5) return;
    // A soft puff: full color in the middle, fading to nothing at the edge
    const k = F / q[2], t = p.age / p.life, rad = Math.min(80, Math.max(1, (p.size + t * 2.2) * k * 0.45)), c = p.col.join(',');
    const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad);
    g.addColorStop(0, `rgba(${c},${(1 - t) * p.a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], rad, 0, Math.PI * 2); ctx.fill();
  }});
}


// ---- Terrain: a heightfield ray march, column by column, so hills hide what is behind them ----
// The road, curbs, lines and dashes are kept in a map of the track so the ground can be colored per sample.
const RM = {R: 0.5, ox: 0, oy: 0, w: 0, h: 0, d: null};
// The mountain pass: the ground by height (with a little patchiness so the bands are not straight): a muted alpine
// meadow low down, gray-brown scree and rock further up, snowfields on the tops; and a cooler, lighter weathered road
const ALP = (() => { const m = [122, 120, 76], r = [128, 120, 108], out = [];   // tawny alpine grass to gray-brown scree
  for (let k = 0; k <= 8; k++) out.push(m.map((v, i) => Math.round(v + (r[i] - v) * k / 8)));
  out.push([226, 231, 236]); return out; })();
const PASS_PAL = {1: [86, 88, 94], 7: [92, 86, 78]};
// ...and under snow: white everywhere but the road, which stays dark and wet so it still reads, with snowy shoulders
const SNOW_PAL = {0: [226, 230, 236], 1: [74, 76, 82], 3: [232, 232, 230], 4: [222, 206, 140], 7: [196, 200, 206]};
function alpineGround(g, wx, wy) {
  const h = g + 2.5 * (Math.sin(wx * 0.11 + 2 * Math.sin(wy * 0.07)) + Math.sin(wy * 0.13 - wx * 0.05));
  return h > 21 ? ALP[9] : ALP[Math.round(clamp((h - 3) / 13, 0, 1) * 8)];   // (the hills here run from about -36 to +36 m)
}
const TERRAIN_PAL = {30: [84, 104, 42], 31: [66, 86, 36], 32: [92, 92, 74], 26: [182, 42, 34], 27: [186, 176, 152], 28: [66, 65, 64], 29: [84, 84, 86], 25: [74, 106, 48], 21: [52, 86, 98], 22: [186, 156, 112], 23: [148, 138, 126], 24: [168, 158, 138], 0: [74, 106, 48], 1: [52, 50, 46], 2: [120, 116, 108], 3: [233, 228, 214], 4: [216, 201, 142], 5: [234, 226, 207], 6: [150, 112, 72], 7: [112, 82, 52],
  8: [96, 136, 60], 9: [88, 86, 82], 10: [158, 154, 146], 11: [66, 66, 68],
  12: [140, 140, 136], 13: [158, 156, 150], 14: [112, 136, 74], 15: [100, 124, 66], 16: [62, 62, 64], 17: [228, 188, 58], 18: [226, 184, 54], 19: [122, 114, 100]};   // 18-19: Old Notch Road's double yellow line and gravel shoulders   // 12-17: the airfield's runway, apron, grass stripes, taxiway and its yellow paint   // 8-11: the speedway's light mowing stripes, apron, concrete and parking lot   // 6, 7: the dirt course and its berms
let NOTCH_PRIO = null;
function buildRoadMap() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of SEGS) for (const [x, y] of [[g.ax, g.ay], [g.ax + g.dx * g.len, g.ay + g.dy * g.len]]) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const pad = NIGHT_WORLD && isNightCity() ? 95 : 40;   // (in the open world the city's side streets run on out of it)
  RM.ox = x0 - pad; RM.oy = y0 - pad;
  RM.w = Math.ceil((x1 - x0 + pad * 2) / RM.R); RM.h = Math.ceil((y1 - y0 + pad * 2) / RM.R);
  RM.d = new Uint8Array(RM.w * RM.h);
  const put = (x, y, v) => {
    const i = Math.floor((x - RM.ox) / RM.R), j = Math.floor((y - RM.oy) / RM.R);
    if (i < 0 || j < 0 || i >= RM.w || j >= RM.h) return;
    if (NOTCH_PRIO) { if (NOTCH_PRIO[v] >= NOTCH_PRIO[RM.d[j * RM.w + i]]) RM.d[j * RM.w + i] = v; return; }   // (Old Notch Road never crosses itself: its paint wins over asphalt, asphalt over gravel)
    if (v !== 1 && RM.d[j * RM.w + i] === 1) return;   // asphalt wins: no edge lines or sidewalk across a junction
    if (v === 7 && RM.d[j * RM.w + i] === 6) return;   // and the dirt track wins over a berm on the inside of a tight bend
    RM.d[j * RM.w + i] = v;
  };
  if (isWillow()) {   // Willow Bend: each cell by its distance to the nearest street, so curves and junctions come out clean:
    // asphalt, a concrete curb, a strip of grass, the sidewalk (no painted lines on these streets)
    const W = CFG.RW, M = W + WB_WALK + 0.5, D = new Float32Array(RM.w * RM.h).fill(99), R = RM.R;
    for (const g of SEGS) {
      const i0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - M - RM.ox) / R)), i1 = Math.min(RM.w - 1, Math.floor((Math.max(g.ax, g.bx) + M - RM.ox) / R));
      const j0 = Math.max(0, Math.floor((Math.min(g.ay, g.by) - M - RM.oy) / R)), j1 = Math.min(RM.h - 1, Math.floor((Math.max(g.ay, g.by) + M - RM.oy) / R));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const d = segDist(RM.ox + (i + 0.5) * R, RM.oy + (j + 0.5) * R, g.ax, g.ay, g.bx, g.by), k = j * RM.w + i;
        if (d < D[k]) D[k] = d;
      }
    }
    for (let k = 0; k < D.length; k++) { const d = D[k]; RM.d[k] = d < W ? 1 : d < W + 0.5 ? 2 : d < W + WB_WALK - 1.5 ? 0 : d < W + WB_WALK ? 2 : 0; }
    return;
  }
  if (MAP_KIND === 'suburb' || MAP_KIND === 'city') { townRoadMap(); return; }
  const W = CFG.RW, SW = W + 2.2;
  const nightMap = isNightCity(), notch = isNotchMap() || isCoastMap();
  NOTCH_PRIO = notch ? {0: 0, 19: 1, 1: 2, 3: 3, 18: 4} : null;
  SEGS.forEach((g, idx) => {
    const rx = -g.dy, ry = g.dx;
    const W = nightMap ? nightHw(g.u0) : CFG.RW, SW = W + 2.2;   // (Midnight City's ramps are narrower)
    for (let s = 0; s <= g.len; s += 0.2) {
      for (let o = -SW; o <= SW; o += 0.2) {
        const x = g.ax + g.dx * s + rx * o, y = g.ay + g.dy * s + ry * o;
        const ao = Math.abs(o);
        let v = ao > W ? 2 : 1;
        if (ao <= W && ao >= W - 0.25) v = 3;                                   // edge lines
        if (isDirt()) { if (ao > W + 1.2) continue; v = ao > W - 0.8 ? 7 : 6; }   // the dirt course: packed dirt, darker berms, no lines
        if (notch) {   // a country road: worn fog lines a little in from the edge, a double yellow down the middle, gravel shoulders
          if (ao > W + 1.1) continue;
          v = ao > W ? 19 : ao >= W - 0.62 && ao <= W - 0.2 ? 3 : ao <= 0.26 ? 18 : 1;   // (as wide as the 0.5 m raster can show: the double yellow reads as one band)
        }
        if (CFG.lights.includes(idx + 1) && s >= g.len - 8 && s <= g.len - 7.2 && ao <= W) v = 5; // stop bar
        put(x, y, v);
      }
    }
  });
  if (isTrailMap()) {   // Boulder Canyon's ledges are bare rock
    const H = TRAIL_H || (TRAIL_H = trailHeights());
    for (const g of SEGS) for (const [a, b] of H.steps) {
      if (g.u0 > Math.max(a, b) || g.u0 + g.len < Math.min(a, b)) continue;
      const rx = -g.dy, ry = g.dx;
      for (let s = 0; s <= g.len; s += 0.25) for (let o = -CFG.RW; o <= CFG.RW; o += 0.25) {
        const i = Math.floor((g.ax + g.dx * s + rx * o - RM.ox) / RM.R), j = Math.floor((g.ay + g.dy * s + ry * o - RM.oy) / RM.R);
        if (i >= 0 && j >= 0 && i < RM.w && j < RM.h) RM.d[j * RM.w + i] = 20;
      }
    }
  }
  if (nightMap) for (const q of NIGHT_WORLD ? nightData(true).stubs : (nightData(), NIGHT.stubs)) {   // the streets that carry on past the walls
    const rx = -q.dy, ry = q.dx;
    for (let s = 2; s <= q.wall + q.len; s += 0.2) for (let o = -q.hw; o <= q.hw; o += 0.2) {
      const x = q.x + q.dx * s + rx * o, y = q.y + q.dy * s + ry * o, i = Math.floor((x - RM.ox) / RM.R), j = Math.floor((y - RM.oy) / RM.R);
      if (i >= 0 && j >= 0 && i < RM.w && j < RM.h && RM.d[j * RM.w + i] !== 1) RM.d[j * RM.w + i] = Math.abs(o) > q.hw - 0.25 ? 3 : 1;
    }
  }
}
// Maple Grove and Downtown (2026-12-20): each cell by its distance to the nearest street, with the two nearest streets'
// distances blended where they meet (a smooth minimum), so every corner has a rounded curb; asphalt, a white edge line,
// the sidewalk (Downtown is paved right to the buildings; Union Square is grass), and Downtown's crosswalks and stop
// bars at the junctions with traffic lights
function townRoadMap() {
  const W = CFG.RW, city = MAP_KIND === 'city', M = W + 8, R = RM.R, n = RM.w * RM.h;
  const D1 = new Float32Array(n).fill(99), D2 = new Float32Array(n).fill(99), L1 = new Int16Array(n).fill(-2);
  for (const g of SEGS) {
    const i0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - M - RM.ox) / R)), i1 = Math.min(RM.w - 1, Math.floor((Math.max(g.ax, g.bx) + M - RM.ox) / R));
    const j0 = Math.max(0, Math.floor((Math.min(g.ay, g.by) - M - RM.oy) / R)), j1 = Math.min(RM.h - 1, Math.floor((Math.max(g.ay, g.by) + M - RM.oy) / R));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = segDist(RM.ox + (i + 0.5) * R, RM.oy + (j + 0.5) * R, g.ax, g.ay, g.bx, g.by), k = j * RM.w + i;
      if (g.li === L1[k]) { if (d < D1[k]) D1[k] = d; }
      else if (d < D1[k]) { if (L1[k] !== -2) D2[k] = D1[k]; D1[k] = d; L1[k] = g.li; }
      else if (d < D2[k]) D2[k] = d;
    }
  }
  const K = city ? 7 : 6, P = city ? CITY_PARK : null;
  for (let k = 0; k < n; k++) {
    const a = D1[k], b = D2[k], h = Math.max(K - Math.abs(a - b), 0) / K, d = Math.min(a, b) - h * h * K * 0.25;
    let v = d < W - 0.25 ? 1 : d < W ? 3 : city ? 2 : d < W + 2.2 ? 2 : 0;
    if (d > W + (city ? 4 : 2.4)) {   // off the street: a town's own grounds
      const x = RM.ox + (k % RM.w + 0.5) * R, y = RM.oy + (Math.floor(k / RM.w) + 0.5) * R;
      if (city) {   // Union Square's lawn with paths in from the corners and round the monument; City Hall's plaza in pavers
        if (inRect(P, x, y)) {
          const cx = x - 420, cy = y - 420, r = Math.hypot(cx, cy);
          v = r < 4 || Math.abs(r - 13) < 1.6 || Math.abs(Math.abs(cx) - Math.abs(cy)) < 1.4 || Math.abs(r - 26) < 1 ? 24 : 25;   // (25: grass that Downtown's paved default leaves alone)
        } else if (inRect(CITY_PLAZA, x, y) && y < 64) v = 23;
      } else v = mgGround(x, y, v);
    }
    RM.d[k] = v;
  }
  if (!city) for (const A of mgStops().arms) for (let a = W + 1.0; a <= W + 1.5; a += R / 2) for (let c = 0.3; c < W - 0.3; c += R / 2) {
    // Maple Grove's stop lines: across the lane coming in, just short of the junction
    const x = A.x + A.dx * a + A.dy * c, y = A.y + A.dy * a - A.dx * c, i = Math.floor((x - RM.ox) / R), j = Math.floor((y - RM.oy) / R);
    if (i < 0 || j < 0 || i >= RM.w || j >= RM.h) continue;
    const k = j * RM.w + i; if (RM.d[k] === 1) RM.d[k] = 3;
  }
  if (city) for (const q of CITY_SIGNALS) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    // each approach: a zebra crosswalk just outside the junction, and a stop bar across the lane coming in
    for (let a = W + 1; a <= W + 6; a += R) for (let c = -W; c <= W; c += R / 2) {
      const x = q.x + dx * a + dy * c, y = q.y + dy * a - dx * c, i = Math.floor((x - RM.ox) / R), j = Math.floor((y - RM.oy) / R);
      if (i < 0 || j < 0 || i >= RM.w || j >= RM.h) continue;
      const k = j * RM.w + i;
      if (a <= W + 4.2 && Math.abs(c) < W - 0.5 && Math.floor((c + 20) / 0.75) % 2 === 0 && RM.d[k] === 1) RM.d[k] = 3;
      if (a >= W + 5 && a <= W + 5.5 && c > 0.2 && c < W - 0.3) RM.d[k] = 3;
    }
  }
}
// Maple Grove's grounds off the streets (palette 21 water, 22 sand and infield, 24 gravel path, 3 white lines, 1 asphalt)
function mgGround(x, y, v) {
  if (inRect(MG_PARK, x, y)) {
    const pr = Math.hypot(x - MG_POND.x, y - MG_POND.y), a = Math.atan2(y - MG_POND.y, x - MG_POND.x), edge = MG_POND.r + 2.2 * Math.sin(a * 3 + 1) + 1.2 * Math.sin(a * 5);
    if (pr < edge) return 21;
    if (pr < edge + 1.2) return 2;   // the stone rim
    if (Math.abs(pr - MG_POND.r - 6) < 1.1) return 24;   // the path round the pond
    for (const [a, b] of MG_PATHS) if (segDist(x, y, a[0], a[1], b[0], b[1]) < 1.2) return 24;
    if (Math.hypot(x - MG_PLAY.x, y - MG_PLAY.y) < MG_PLAY.r) return 22;
    const dx = x - MG_DIAMOND.x, dy = y - MG_DIAMOND.y, m = Math.abs(dx) + Math.abs(dy);   // (home plate at the south corner)
    if ((m > 10.5 && m < 14 && dy > -14) || Math.hypot(dx, dy) < 2.2 || Math.hypot(dx, dy - 14) < 3) return 22;
    return v;
  }
  if (inRect(MG_FIELD, x, y, 0.3)) {   // the soccer field's lines: the touchlines, halfway line, center circle and boxes
    const F = MG_FIELD, cx = (F.x0 + F.x1) / 2, cy = (F.y0 + F.y1) / 2, L = 0.28;
    const near = (a, b) => Math.abs(a - b) < L;
    if (near(x, F.x0) || near(x, F.x1) || near(y, F.y0) || near(y, F.y1) || near(x, cx) || Math.abs(Math.hypot(x - cx, y - cy) - 7) < L) return 3;
    for (const gx of [F.x0, F.x1]) { const ux = Math.abs(x - gx); if ((near(ux, 14) && Math.abs(y - cy) < 12) || (ux < 14 && near(Math.abs(y - cy), 12))) return 3; }
    return v;
  }
  if (inRect(MG_CHURCH_LOT, x, y)) return Math.abs(((y - MG_CHURCH_LOT.y0) % 5.2) - 0.1) < 0.2 && x > MG_CHURCH_LOT.x0 + 1 && x < MG_CHURCH_LOT.x1 - 6 ? 3 : 1;
  return v;
}
function surfaceAt(x, y) {
  if (MAP_KIND === 'world' || MAP_KIND === 'link') return worldSurface(x, y);
  if (isRaceway()) return rwSurface(x, y);
  if (MAP_KIND === 'oval' || MAP_KIND === 'ovalR') return ovalSurface(x, y);
  if (MAP_KIND === 'airfield') {   // the course's edge lines over the airfield's own surfaces; off the runway it is taxiway asphalt
    const i = Math.floor((x - RM.ox) / RM.R), j = Math.floor((y - RM.oy) / RM.R), v = (i >= 0 && j >= 0 && i < RM.w && j < RM.h) ? RM.d[j * RM.w + i] : 0;
    if (v === 3) return 3;
    const b = airfieldSurface(x, y);
    return v === 1 && (b === 14 || b === 15) ? 16 : b;
  }
  if (isPlot()) return x < 0 || y < 0 || x > PLOT.W || y > PLOT.H ? 0 : 1;   // all asphalt; the lines are painted by drawPlotMarks
  if (MAP_KIND === 'lot') {
    // Pale concrete, with dark pavement lanes: the long south lane, the hill lane and the stop-box lane
    if (y >= 2 && y <= 14) return 1;
    if (y >= 66 && y <= 84 && x >= 130) return 1;
    if (y >= 104 && y <= 116 && x <= 100) return 1;
    return 2;
  }
  const i = Math.floor((x - RM.ox) / RM.R), j = Math.floor((y - RM.oy) / RM.R);
  const v = (i >= 0 && j >= 0 && i < RM.w && j < RM.h) ? RM.d[j * RM.w + i] : 0;
  if (!v && NIGHT_WORLD && isNightCity()) return nightApron(x, y) < 0 ? 2 : 0;   // (paved to the edge of the city, then the country: 185)
  return v || (MAP_KIND === 'city' || isNightMap() ? 2 : 0);   // downtown is paved: concrete wherever there is no road
}
// The sun's direction: low at sunset on the title, high at midday in the game modes
const SUN_DIR_SUNSET = (() => { const a = 1.1, v = [Math.cos(a), Math.sin(a), 0.35], n = Math.hypot(...v); return v.map(c => c / n); })();
const SUN_DIR_DAY = (() => { const a = 1.1, v = [Math.cos(a), Math.sin(a), 1.4], n = Math.hypot(...v); return v.map(c => c / n); })();
const ELEV = (x, y) => elev(x, y);
function drawTerrain() {
  if (!RM.d) buildRoadMap();
  if (SETTINGS.renderer !== 'classic' && glTerrain()) return;   // WebGL draws the ground on the graphics chip (see GLT)
  GSH.on = false;   // (no sun shadows on the Classic ground: 225)
  const SD = SUN.shade;
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  const low = LOWG(), step = low ? 8 : SETTINGS.terrain === 'high' ? 3 : 4;   // column width in pixels: Low graphics, or the Settings' Classic ground detail
  const grow = low ? 1.05 : 1.035;   // low: wider columns, longer strides, cheaper shading
  const snow = snowGround(), wet = SHOWCASE || snow ? 1 : wxDim(), cover = wxCover();   // wet ground is darker; snow is not
  const pass = !SHOWCASE && isPassMap();   // the mountain pass has its own ground and road colors
  const forest = !SHOWCASE && isFallMap();   // the forest stage and Old Notch Road: a floor of fallen leaves
  const nightG = isNightMap(), trailG = isTrailMap(), offG = isOffMap(), coastG = isCoastMap(), elev = coastG ? coastTop : ELEV;   // (the Coast Highway: the sea is the floor of it, 184)
  for (let x = -VIEW_PAD; x < VW + VIEW_PAD; x += step) {   // (past the screen's sides while the cockpit view is rolled)
    const k = (x + 2 - VW / 2) / F;              // lateral ratio for this column
    let top = VH + VIEW_PAD;
    // The lot samples the ground more finely over its hill, so the smooth crest does not come out saw-toothed; everywhere
    // else the normal step is plenty (sampling the whole view finely made the lot several times slower)
    const lotMap = MAP_KIND === 'lot';
    let fine = false;   // on the lot, only over the hill-start mound (the rest is flat), and only within 60 m
    for (let fwd = 1.5; fwd < 240 && top > 0; fwd *= fine ? 1.012 : grow) {   // past the horizon too: a hill ahead can rise above it
      const wx = CAMX + fwd * (c - k * s), wy = CAMY + fwd * (s + k * c);
      fine = lotMap && fwd < 60 && wx > 165 && wy > 45 && wy < 105;
      const g = elev(wx, wy), y = HOR + (CAMZ - g) * F / fwd;
      if (y < top) {
        // Shade by slope against the sun, so the hills read as hills
        const gx = low ? elev(wx + 1, wy) - g : (elev(wx + 1, wy) - elev(wx - 1, wy)) / 2, gy = low ? elev(wx, wy + 1) - g : (elev(wx, wy + 1) - elev(wx, wy - 1)) / 2;
        const n = Math.hypot(gx, gy, 1);
        const dot = Math.max(0, (-gx * SD[0] - gy * SD[1] + SD[2]) / n);
        const sf = surfaceAt(wx, wy), b = (0.45 + 0.6 * dot) * wet;
        let base = coastG ? coastClassic(wx, wy, sf, snow) : MAP_KIND === 'world' ? worldGroundRgb(wx, wy, sf) : trailG ? trailGround(wx, wy, sf) : offG ? offGround(wx, wy) : isRaceway() ? rwGround(wx, wy, sf, snow) : nightG ? nightGround(wx, wy, sf) : forest && sf === 0 ? forestFloor(wx, wy) : snow ? SNOW_PAL[sf] || SNOW_PAL[0] : pass ? (sf === 0 ? alpineGround(g, wx, wy) : PASS_PAL[sf] || TERRAIN_PAL[sf]) : TERRAIN_PAL[sf];
        if (SEA.on) base = seaTint(base);
        if (cover) base = wxSnowOn(base, MAP_KIND === 'world' && !(SEA.on && WS.conn) ? WS.sf : sf, cover);   // (snow building up or melting: 091)
        ctx.fillStyle = `rgb(${base[0] * b | 0},${base[1] * b | 0},${base[2] * b | 0})`;
        ctx.fillRect(x, Math.floor(y), step, Math.ceil(top - y) + 1);
        top = y;
      }
    }
  }
}

