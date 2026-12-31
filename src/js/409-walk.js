/* ---------- Walking around outside (story mode) ---------- */
// Stopped anywhere out in the world, T gets you out of the car: you stand by the driver's door and walk in first
// person (WASD, Shift to run, the mouse or the arrows to look; a click captures the mouse). The car stays parked where
// you left it, engine off. E (or T) beside it gets you back in; in a place's yellow box it takes you inside on foot,
// and coming back out puts you on foot at the door with the car still where you parked it.
const WK = {on: false, x: 0, y: 0, yaw: 0, pitch: 0, keys: {}, step: 0, bob: 0, prev: 'cockpit', drag: null, t0: 0};
const WK_EYE = 1.65, WK_R = 0.3;

// The parked car's footprint in its own frame (u along it, v across), from its box model
const WK_FOOT = {};
function wkFoot(body) {
  if (WK_FOOT[body]) return WK_FOOT[body];
  const C = CARS[body] || {}, sh = C.shape || C.sideShape, ps = sh && sh.parts ? sh.parts : null;
  let f = {u0: -2.2, u1: 2.2, w: 0.9};
  if (ps && ps.length) f = {u0: Math.min(...ps.map(p => p[1])), u1: Math.max(...ps.map(p => p[2])), w: Math.max(...ps.map(p => Math.max(Math.abs(p[3]), Math.abs(p[4]))))};
  return (WK_FOOT[body] = f);
}
// How far the walker is from the car's outline (0 or less: touching it)
function wkCarGap(x, y) {
  const f = wkFoot(CFG.body), c = Math.cos(S.h), s = Math.sin(S.h), dx = x - S.x, dy = y - S.y;
  const u = dx * c + dy * s, v = -dx * s + dy * c;
  return Math.hypot(Math.max(f.u0 - u, 0, u - f.u1), Math.max(Math.abs(v) - f.w, 0));
}
// Push a point out of a rectangle given in a frame at (ox, oy) with forward (fx, fy); returns the moved point
function wkPushRect(x, y, ox, oy, fx, fy, u0, u1, v0, v1) {
  const dx = x - ox, dy = y - oy, u = dx * fx + dy * fy, v = -dx * fy + dy * fx;
  if (u < u0 - WK_R || u > u1 + WK_R || v < v0 - WK_R || v > v1 + WK_R) return null;
  const pu = clamp(u, u0, u1), pv = clamp(v, v0, v1), du = u - pu, dv = v - pv, dd = Math.hypot(du, dv);
  let nu, nv;
  if (dd > 1e-4) { if (dd >= WK_R) return null; nu = pu + du / dd * WK_R; nv = pv + dv / dd * WK_R; }
  else {   // inside: out through the nearest face
    const m = Math.min(u - u0, u1 - u, v - v0, v1 - v);
    nu = m === u - u0 ? u0 - WK_R : m === u1 - u ? u1 + WK_R : u; nv = m === v - v0 ? v0 - WK_R : m === v1 - v ? v1 + WK_R : v;
  }
  return [ox + nu * fx - nv * fy, oy + nu * fy + nv * fx];
}
// Everything else solid on foot, across the world: Willow Bend's houses, fences, walls and parked cars, Maple Grove's
// and Downtown's buildings and Gino's shops, and every tree trunk. One hash of 16 m cells (rectangles in their own
// frames, trunks as circles), built the first time you get out (about 44,000 trees: a few tens of ms)
function wkWorldGrid() {
  if (!WORLD) return null;
  if (WORLD.wkGrid) return WORLD.wkGrid;
  const G = new Map(), put = (o, r) => {
    for (let i = Math.floor((o.x - r) / 16); i <= Math.floor((o.x + r) / 16); i++) for (let j = Math.floor((o.y - r) / 16); j <= Math.floor((o.y + r) / 16); j++) {
      const k = i + ',' + j; let L = G.get(k); if (!L) G.set(k, L = []); L.push(o);
    }
  };
  for (const R of WORLD.regions) {
    const ox = R.ox, oy = R.oy;
    if (R.kind === 'willow') {
      const seen = new Set();
      for (const L of willowData().grid.values()) for (const o of L) {
        if (seen.has(o) || o.what === 'barricade') continue; seen.add(o);
        if (o.r !== undefined) continue;   // (its trees come with the world's own, below)
        const rad = Math.max(...o.rects.map(([u0, u1, v0, v1]) => Math.max(Math.hypot(u0, v0), Math.hypot(u1, v1), Math.hypot(u0, v1), Math.hypot(u1, v0))));
        put({x: o.x + ox, y: o.y + oy, hx: o.hx, hy: o.hy, rects: o.rects}, rad + 1);
      }
    } else if (isOffMap(R.kind)) {   // the trails' boulders, big trees, logs and cabins
      const seen = new Set();
      if (R.offD) for (const L of R.offD.grid.values()) for (const o of L) if (!seen.has(o)) { seen.add(o); if (o.h > 0.7 && !o.tree) put({x: o.x + ox, y: o.y + oy, r: o.r}, o.r + 1); }
    } else if (R.kind === 'suburb' || R.kind === 'city' || R.kind === 'coyote' || R.kind === 'night' || isRaceway(R.kind)) {   // houses, buildings, the landmarks and the pond (330's townSolids; trees come below)
      for (const o of townSolids(R.kind).list) {
        if (o.what === 'tree') continue;
        if (o.r !== undefined) put({x: o.x + ox, y: o.y + oy, r: o.r}, o.r + 1);
        else put({x: o.x + ox, y: o.y + oy, hx: o.hx, hy: o.hy, rects: o.rects}, o.rad);
      }
    }
  }
  for (const t of worldTrees()) put({x: t.cx, y: t.cy, r: Math.max(0.25, (t.tr || 0.3) + 0.05)}, 1);
  return (WORLD.wkGrid = G);
}
// Solid things outside: your car, the places' buildings and everything in the grid above
function wkCollide(x, y) {
  const f = wkFoot(CFG.body);
  let p = wkPushRect(x, y, S.x, S.y, Math.cos(S.h), Math.sin(S.h), f.u0, f.u1, -f.w, f.w);
  if (p) [x, y] = p;
  p = s3MeetWalk(x, y); if (p) [x, y] = p;   // (a car you came to see, and its seller: 409-meetups)
  [x, y] = hlWalk(x, y);   // (the car trailer and cars waiting for a tow: 409-trailer)
  for (const P of s3PadsOf() || []) {
    if (x < P.bb[0] - 5 || x > P.bb[2] + 5 || y < P.bb[1] - 5 || y > P.bb[3] + 5) continue;
    // the pad's frame: u along (P.hx, P.hy), v along (-P.hy, P.hx)
    for (const b of P.blds) { p = wkPushRect(x, y, P.px, P.py, P.hx, P.hy, b[0], b[1], b[2], b[3]); if (p) [x, y] = p; }
  }
  const L = (wkWorldGrid() || new Map()).get(Math.floor(x / 16) + ',' + Math.floor(y / 16));
  if (L) for (const o of L) {
    if (o.r !== undefined) {   // a trunk
      const ex = x - o.x, ey = y - o.y, d = Math.hypot(ex, ey), m = o.r + WK_R;
      if (d < m && d > 1e-4) { x = o.x + ex / d * m; y = o.y + ey / d * m; }
      continue;
    }
    for (const r of o.rects) { p = wkPushRect(x, y, o.x, o.y, o.hx, o.hy, r[0], r[1], r[2], r[3]); if (p) [x, y] = p; }
  }
  return [x, y];
}

// Out of the car, at the driver's door (the left side)
function wkStart(at) {
  if (Math.abs(S.v) > 0.6) { log('Stop first to get out.'); return; }
  if (S.engineOn) { S.engineOn = false; S.rpm = 0; }
  S.cranking = 0; S.v = 0; S.vy = 0; S.r = 0; S.thr = 0; S.brake = 0;
  for (const k in KEYS) KEYS[k] = false;
  const f = wkFoot(CFG.body), lx = Math.sin(S.h), ly = -Math.cos(S.h);   // (the driver's side, as the cockpit camera has it)
  if (at) { WK.x = at.x; WK.y = at.y; WK.yaw = at.h; }
  else { WK.x = S.x + lx * (f.w + 0.55); WK.y = S.y + ly * (f.w + 0.55); WK.yaw = S.h; }   // (facing the way the car points)
  [WK.x, WK.y] = wkCollide(WK.x, WK.y);
  WK.pitch = -0.05; WK.keys = {}; WK.step = 0; WK.bob = 0; WK.t0 = performance.now();
  WK.prev = VIEW === 'walk' ? WK.prev : VIEW; VIEW = 'walk'; WK.on = true; camS = null;
  if (!at) { sfx('switch'); log(PAD.live ? `You get ${CFG.trikeTips ? 'off' : 'out'}. Walk with the left stick, look with the right, hold ${padName(7)} to run; ${padName(0)} by the ${wkRide()} to get back ${CFG.trikeTips ? 'on' : 'in'}.` : touchOn() ? `You get ${CFG.trikeTips ? 'off' : 'out'}. Walk with the stick, push it all the way to run, drag to look round.` : `You get ${CFG.trikeTips ? 'off' : 'out'}. Walk with {k:throttle}{k:left}{k:brake}{k:right}, Shift to run; E by the ${wkRide()} to get back ${CFG.trikeTips ? 'on' : 'in'}.`); }
}
function wkStop() {
  if (!WK.on) return;
  WK.on = false; WK.keys = {}; if (VIEW === 'walk') VIEW = WK.prev || 'cockpit';   // (the mouse stays captured: it looks around from the seat)
  lookReset();
}
// A frame on foot: look, walk, footsteps (the car's physics waits)
function wkStep(dt) {
  bfStep(); if (bfHold()) { S.t += dt; worldLifeStep(dt); return; }   // (watching the cover come off: 409-z-barn-finds)
  const K = WK.keys, k = c => !!K[c];
  WK.yaw += ((k('ArrowRight') ? 1 : 0) - (k('ArrowLeft') ? 1 : 0)) * 1.9 * dt;
  WK.pitch = clamp(WK.pitch + ((k('ArrowUp') ? 1 : 0) - (k('ArrowDown') ? 1 : 0)) * 1.9 * dt, ...pitchLim());
  const [fwd, side, pace] = padPace((k('KeyW') ? 1 : 0) - (k('KeyS') ? 1 : 0), (k('KeyD') ? 1 : 0) - (k('KeyA') ? 1 : 0));   // (a controller's stick: 296)
  const run = k('ShiftLeft') || k('ShiftRight'), sp = (run ? 4.5 : 1.7) * pace, len = Math.hypot(fwd, side) || 1;
  const c = Math.cos(WK.yaw), s = Math.sin(WK.yaw);
  // (+side is to the right: the right of a heading h is (-sin h, cos h) here, as the cameras have it)
  const dx = (fwd * c - side * s) / len * sp * dt, dy = (fwd * s + side * c) / len * sp * dt;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.1));
  for (let i = 0; i < n; i++) [WK.x, WK.y] = wkCollide(WK.x + dx / n, WK.y + dy / n);
  if (WORLD && WORLD.bounds) { const B = WORLD.bounds; WK.x = clamp(WK.x, B[0] + 20, B[2] - 20); WK.y = clamp(WK.y, B[1] + 20, B[3] - 20); }
  if (fwd || side) {
    const d = Math.hypot(dx, dy); WK.step += d; WK.bob += d * (run ? 2.4 : 3.2);
    if (WK.step > (run ? 1.3 : 0.75)) { WK.step = 0; sfx('paw', padAt(WK.x, WK.y) || !onDirt() ? 1 : 0); }
  }
  S.t += dt;
  worldLifeStep(dt);   // the traffic keeps moving while you walk (365)
}
// The camera tilted by p with the horizon's place k down the screen (Classic slides the picture instead)
function walkTilt(p, k = 0.5) { if (tiltOK()) { camTilt(p); HOR = VH * k; } else HOR = VH * k + Math.tan(clamp(p, -0.7, 0.7)) * F; }
// The camera while walking (from setCam): a person's eye, bobbing a little with each step
function wkCam() {
  if (bfCam()) return;
  F = VH * 0.85;
  CAMX = WK.x; CAMY = WK.y; CAMYAW = WK.yaw;
  CAMZ = elev(WK.x, WK.y) + WK_EYE + Math.abs(Math.sin(WK.bob)) * 0.035;
  walkTilt(WK.pitch);
}
// Which place's yellow box the walker stands in
function wkZone() {
  return s3ZoneAt(WK.x, WK.y, 1);
}
const wkNearCar = () => wkCarGap(WK.x, WK.y) < 1.4;
// (what you left standing there: a car, a motorcycle, a three-wheeler)
const wkRide = () => isBike(CFG.body) ? 'bike' : CFG.trikeTips ? 'trike' : 'car';
// E (or T) on foot: get back in, or go inside a place
function wkUse() {
  hlKeep();
  if (bfUse()) return;   // (a barn: its doors, the cover, the owner: 409-z-barn-finds)
  if (s3MeetUse()) return;   // (looking a seller's car over, or talking to them: 409-meetups)
  if (hlUse()) return;   // (the car trailer: 409-trailer)
  if (wkNearCar()) { wkStop(); sfx('switch'); log(`Back ${CFG.trikeTips ? 'on' : 'in'} the ${wkRide()}. Press {k:crank} to start.`); return; }
  const P = wkZone();
  if (!P) { log(`Nothing here. Walk back to your ${wkRide()} to get ${CFG.trikeTips ? 'on' : 'in'}.`); return; }
  if (copsSayNo()) return;   // (a chase: 367)
  if (s3GarOf(P)) { s3GarGo(P, true); return; }   // (your garages: 409-garages.js)
  { const shut = s3Closed(P.id); if (shut) { log(shut); return; } }   // (opening hours, 408's clock)
  careerSave();
  SM3.foot = {x: S.x, y: S.y, h: S.h};   // (where the car is parked: it stays there while you are inside)
  SM3.out = {car: CAREER_CAR, at: P.id}; wkStop();
  if (P.id === 'bills') s3EnterBills(); else s3EnterDealer(P.id);
}
// Coming back out of a place you walked into: the car where you parked it, you at the door (from s3Spawn and s3IntroLog)
function wkSpawnCar() {
  const f = SM3.foot; if (!f) return false;
  S.x = f.x; S.y = f.y; S.h = f.h; return true;
}
function wkSpawnDone() {
  const f = SM3.foot; if (!f) return false;
  SM3.foot = null;
  const p = s3PoseAt(SM3.spawn);   // the door, facing the road
  if (!p) return false;
  wkStart({x: p.x, y: p.y, h: p.h});
  log('Back outside. Your car is where you left it.');
  return true;
}
// The minimap and the big map follow the walker, with a mark where the car is
function wkAsS(fn) {
  if (!WK.on) return fn();
  const k = [S.x, S.y, S.h]; S.x = WK.x; S.y = WK.y; S.h = WK.yaw;
  WK.car = {x: k[0], y: k[1]}; WK.was = k;
  try { fn(); } finally { [S.x, S.y, S.h] = k; WK.was = null; }
}
function wkCarMark(x, y) {
  ctx.fillStyle = '#ffe48a'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
// The prompt on foot (from s3Hud)
function wkPrompt() {
  if (WK.was) { const w = WK.was, k = [S.x, S.y, S.h]; [S.x, S.y, S.h] = w; WK.was = null; try { return wkPrompt(); } finally { [S.x, S.y, S.h] = k; WK.was = w; } }   // (asked from inside wkAsS, by the readouts: the car is where it is parked, not under you)
  if (BF.act || bfLook()) return bfPrompt();   // (409-z-barn-finds)
  const m = s3MeetPrompt(); if (m) return padRoom(m);
  const h = hlPrompt(); if (h) return h;
  if (wkNearCar()) return padRoom(CFG.trikeTips ? 'E: get on' : 'E: get in');
  const P = wkZone();
  return P ? padRoom(kt(`E: ${s3GarOf(P) ? s3GarPrompt(P).replace(/^park in/, 'go into') : 'go into ' + P.name}`)) : null;
}

// Keys and the mouse while walking, before the game's own handlers (Esc, Backspace, the map and full screen still go through)
addEventListener('keydown', e => {
  if (!WK.on || GW.on || PAUSED || !$('settings').hidden) return;
  const code = keyMap(e.code);
  if (['Escape', 'Backquote', 'Backspace'].includes(e.code) || code === 'KeyM' || code === 'KeyF') return;
  e.stopImmediatePropagation();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  WK.keys[e.code] = true; WK.keys[code] = true;
  if (!e.repeat && (e.code === 'KeyE' || code === 'KeyT' || e.code === 'Enter') && performance.now() - WK.t0 > 150) wkUse();
}, true);
addEventListener('keyup', e => { if (!WK.on) return; e.stopImmediatePropagation(); WK.keys[e.code] = false; WK.keys[keyMap(e.code)] = false; }, true);
addEventListener('blur', () => { WK.keys = {}; });
cv.addEventListener('mousedown', e => {
  if (!WK.on || GW.on) return;
  WK.drag = {x: e.clientX, y: e.clientY};
  if (cv.requestPointerLock && !document.pointerLockElement) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) {} }
});
addEventListener('mouseup', () => { WK.drag = null; });
addEventListener('mousemove', e => {
  if (!WK.on || GW.on) return;
  let mx = 0, my = 0;
  if (document.pointerLockElement === cv) { mx = e.movementX; my = e.movementY; }
  else if (WK.drag) { mx = e.clientX - WK.drag.x; my = e.clientY - WK.drag.y; WK.drag = {x: e.clientX, y: e.clientY}; }
  else return;
  WK.yaw += mx * 0.0024; WK.pitch = clamp(WK.pitch - my * 0.0024, ...pitchLim());
});

// ---- Mouse look while driving: with the mouse captured (in the story it stays captured from walking and the rooms, so
// the browser's "pointer hidden" notice shows once; anywhere a click on the picture captures it), moving it turns your
// head in the cockpit (the cab and the world together) or swings the chase and bumper cameras round. A little after the mouse
// goes still the view drifts back to the front (lookStep). Not in the Classic 2D cockpit (it cannot turn).
// (LOOK itself is declared in 100-renderer.js, beside VIEW: setCam runs at load)
function lookReset() { LOOK.yaw = 0; LOOK.pitch = 0; LOOK.idle = 9; LOOK.stick = false; LOOK.back = -1; LOOK.on = false; LOOK.c = 1; LOOK.s = 0; LOOK.dy = LOOK.p = LOOK.sp = 0; LOOK.cp = 1; }
function lookOk() { return VIEW === 'chase' || VIEW === 'bumper' || (VIEW === 'cockpit' && has3dCab()); }
function lookStep(dt) {
  if (SHOWCASE || !lookOk()) { lookReset(); return; }
  LOOK.idle += dt;
  // Back to the front: hold, then drift back, starting and ending softly. Each step shrinks what is left by the curve's
  // ratio, so anything else that sets the view (replays, a new camera) is not overwritten.
  const [hold, time] = {slow: [3, 2], fast: [1, 0.8]}[SETTINGS.lookBack] || [2, 1.3];   // seconds held, seconds drifting back (setCam runs this at load, so no const up top)
  if (LOOK.idle <= (LOOK.stick ? 0.15 : hold)) LOOK.back = -1;
  else if (LOOK.yaw || LOOK.pitch) {
    if (!(LOOK.back >= 0)) { LOOK.back = 0; LOOK.dur = time * (LOOK.stick ? 0.65 : 1) * (0.8 + 0.4 * Math.abs(LOOK.yaw) / Math.PI); }   // (longer from looking back)
    const left = t => { const u = clamp(t / LOOK.dur, 0, 1); return 1 - u * u * (3 - 2 * u); };
    const was = left(LOOK.back); LOOK.back += dt;
    const k = was > 0 ? left(LOOK.back) / was : 0;
    LOOK.yaw *= k; LOOK.pitch *= k;
  } else LOOK.back = -1;
  if (Math.abs(LOOK.yaw) < 1e-4 && Math.abs(LOOK.pitch) < 1e-4) { LOOK.yaw = 0; LOOK.pitch = 0; }
  LOOK.on = VIEW === 'cockpit' && (LOOK.yaw !== 0 || LOOK.pitch !== 0);
  LOOK.c = Math.cos(LOOK.yaw); LOOK.s = Math.sin(LOOK.yaw);
  // Up and down: a true tilt of the camera (camTilt) and of the head in the cab (cabCam), or on Classic a slid picture
  const t = tiltOK(), q = clamp(LOOK.pitch, ...pitchLim());
  LOOK.p = t ? q : 0; LOOK.cp = Math.cos(LOOK.p); LOOK.sp = Math.sin(LOOK.p); LOOK.dy = t ? 0 : Math.tan(q) * F;
}
function lookDriving() { return !GW.on && !WK.on && !SHOWCASE && $('title').hidden && $('overlay').hidden && !PAUSED && !S.finished; }
cv.addEventListener('mousedown', () => {
  if (!lookDriving() || document.pointerLockElement || !cv.requestPointerLock) return;
  try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) {}
});
addEventListener('mousemove', e => {
  if (!lookDriving() || document.pointerLockElement !== cv || !lookOk()) return;
  const lim = VIEW === 'cockpit' ? 2.2 : Math.PI;
  LOOK.yaw = clamp(LOOK.yaw + e.movementX * 0.0024, -lim, lim); LOOK.pitch = clamp(LOOK.pitch - e.movementY * 0.0024, ...pitchLim());
  LOOK.idle = 0; LOOK.stick = false;
});
