/* ---------- Rolling starts ---------- */
// The races a rolling start suits (rollOk) begin with the whole grid driving up to the line in formation: a few camera
// shots, then the view moves into the camera you drive with, counts 3, 2, 1, and the car is yours at the line.
//
// Nothing is simulated until then. Every car runs on rails, in the places the standing grid has, and where each one is
// depends only on the clock (RX.t, which counts up to 0 at the line). So skipping is a jump of the clock, and tires,
// brakes, fuel, damage, laps and cuts all start at the line, as they do from a standing start. rollFrame takes the place
// of physics and eventTick until the clock reaches 0 (300).
//
// Standing starts stay for everything else: the drag strip, drift battles, motocross, dirt, rally, trails and the parking
// lot, hillclimbs, Midnight City (its traffic stands still until green), runs against the clock, online races, and a field
// with something too slow in it.
const ROLL_FILM = 7.2, ROLL_COUNT = 3;   // seconds of film, then of counting down
const ROLL_BRIEF = 'A rolling start: everyone drives up to the line together. The car is already in gear, and it is yours on GO.';
const ROLL_MAPS = ['circuit', 'circuitR', 'short', 'shortR', 'oval', 'ovalR', 'airfield', 'airfieldR', 'pass', 'passR'];
const ROLL_NOT = ['hc1', 'hc2', 'hl3'];   // the hillclimbs: always from a standstill
const rollTop = () => { const g = Object.keys(CFG.ratios || {}).filter(k => +k > 0).length; return CFG.redline * Math.PI / 30 * CFG.r / ((CFG.cvt ? CFG.cvt.hi : CFG.ratios[g] || 1) * CFG.fd); };
function rollOk(ev) {
  if (!RX || RX.kind !== 'circuit' || ROUTE_OPEN || !RX.ais.length || ROLL_NOT.includes(ev.id)) return false;
  if (ev.mp || ev.ghostRun || ev.eco || ev.econ || ev.drift || ev.stage || ev.series.solo) return false;
  if (!ROLL_MAPS.includes(MAP_KIND) && !isRaceway()) return false;
  if (CFG.horse || CFG.hover || S.dead || S.fuel <= 0 && !CFG.electric || !(S.engineOn)) return false;
  return rollPace() >= 12;
}
// How fast they drive up: a bit over half what the slowest car there can do, 50 mph at most (65 on the speedway)
const rollPace = () => Math.min(isOvalMap() ? 29 : 22, 0.55 * Math.min(rollTop(), ...RX.ais.map(a => a.vTop || 99)));
const rollOn = () => EVT !== null && !!RX && !!RX.roll && RX.armed && RX.t < 0 && !S.finished;
const rollFilm = () => rollOn() && RX.t < -ROLL_COUNT;

// The way up to the line, worked out once: how far back they all are (d) and how fast they go (v), every 0.05 s before it
function rollTable() {
  const us = RX.ais.map(a => a.u).concat([-9 - 7 * RX.ais.length]), top = rollPace(), n = 260, vm = new Float32Array(n), L = RX.L;
  const kap = u => RX.kappa[Math.floor(((u % L) + L) % L / 2)] || 0;
  for (let j = 0; j < n; j++) { vm[j] = top; for (const u of us) { const k = kap(u - j * 2); if (k > 1e-4) vm[j] = Math.min(vm[j], Math.max(7, Math.sqrt(3.6 / k))); } }
  for (let j = n - 2; j >= 0; j--) vm[j] = Math.min(vm[j], Math.sqrt(vm[j + 1] ** 2 + 4 * 1.5));   // (speeding up gently...)
  for (let j = 1; j < n; j++) vm[j] = Math.min(vm[j], Math.sqrt(vm[j - 1] ** 2 + 4 * 2));           // (...and slowing down gently)
  const tab = []; let d = 0;
  for (let t = 0; t <= ROLL_FILM + ROLL_COUNT + 0.1; t += 0.05) { const q = Math.min(n - 1.01, d / 2), i = Math.floor(q), v = vm[i] + (vm[i + 1] - vm[i]) * (q - i); tab.push([d, v]); d += v * 0.05; }
  return tab;
}
function rollAt(t) {
  const T = RX.roll.tab, q = clamp(-t / 0.05, 0, T.length - 1.01), i = Math.floor(q), f = q - i;
  return {d: T[i][0] + (T[i + 1][0] - T[i][0]) * f, v: T[i][1] + (T[i + 1][1] - T[i][1]) * f};
}
// "Line up" on a race that rolls (from startEvent's go)
function rollStart() {
  RX.roll = {u0: -9 - 7 * RX.ais.length, lat: RX.ais.length % 2 ? 2.2 : -2.2, h: null, counted: false, side: 1};
  RX.roll.tab = rollTable();
  for (const ai of RX.ais) { ai.u0 = ai.u; ai.go = 9; ai.gear = ai.q.pull[Math.min(ai.q.pull.length - 1, Math.round(rollAt(0).v / RIVAL_DV))].g || 1; ai.vG = rollAt(0).v; }   // (already in gear, with the clutch home)
  RX.t = -(ROLL_FILM + ROLL_COUNT); RX.armed = true;
  S.gear = CFG.auto || CFG.electric ? 1 : rollGear(rollAt(0).v); S.clutch = 0; S.grinding = false; S.agear = 1; S.shiftT = 0; S.footT = 0;
  cineOn();
  rollPose(0);
  if (CFG.auto && !CFG.cvt) for (let i = 0; i < 40; i++) autoShift(0.2);
  if (CFG.cvt) S.cvtR = 0;
  rollPose(0);
}
// The gear for a speed: the lowest one that leaves the engine room to pull
function rollGear(v) {
  const n = topGear();
  for (let g = 1; g < n; g++) if (v / CFG.r * CFG.ratios[g] * CFG.fd * 60 / (2 * Math.PI) < CFG.idle + (CFG.redline - CFG.idle) * 0.62) return g;
  return n;
}
// Everyone where the clock says, and your car's wheels, revs and lean to match
function rollPose(dt) {
  const R = RX.roll, q = rollAt(RX.t), L = RX.L;
  for (const ai of RX.ais) { ai.u = ai.u0 - q.d; ai.v = q.v; }
  const u = R.u0 - q.d, p = routePose(((u % L) + L) % L, R.lat), h = Math.atan2(p.dy, p.dx);
  const acc = dt > 0 ? clamp((q.v - S.v) / dt, -4, 4) : 0, r = dt > 0 && R.h !== null ? clamp(wrapA(h - R.h) / dt, -1, 1) : 0; R.h = h;
  Object.assign(S, {x: p.x, y: p.y, h, v: q.v, ww: q.v, vy: 0, ax: 0, wh: 0, whV: 0, aloft: false, hz: 0, brake: 0, hand: false, handPull: false, nos: false});
  S.r = dt > 0 ? (S.r || 0) + (r - (S.r || 0)) * Math.min(1, dt * 10) : 0;
  S.steer = clamp(Math.atan(CFG.wb * S.r / Math.max(q.v, 4)), -0.4, 0.4);
  S.thr = approach(S.thr || 0, clamp(0.22 + acc * 0.12, 0.05, 0.6), dt * 1.5); S.clutch = 0;
  if (CFG.cvt) cvtStep(dt || 1); else if (CFG.auto) autoShift(dt);
  S.rpm = clamp(Math.abs(q.v / CFG.r * gearRatio()) * 60 / (2 * Math.PI), CFG.electric ? 0 : CFG.idle, CFG.redline);
  if (CARS[CFG.body].shape.bike) S.roll = Math.atan(q.v * S.r / 9.81) * 180 / Math.PI * BIKE_LEAN;   // (a motorcycle leans into it, as trikeStep has it)
  if (dt > 0) { rideStep(dt); wheelStep(dt); if (S.trailerKg) trailerStep(dt); }
  if (CARS[CFG.body].shape.bike && S.sb) { S.sb.tilt = S.roll * Math.PI / 180; S.sb.tv = 0; S.sb.dz = 0; }
  RX.prog = u; RX.lat = R.lat; RX.lastU = ((u % L) + L) % L;
}
// Every frame until the line, in place of the physics and the race (300)
function rollFrame(dt) {
  const R = RX.roll, film = rollFilm();
  S.t += dt; RX.t += dt; if (RX.t > -1e-5) RX.t = 0;
  rollPose(dt);
  if (!rollFilm()) {
    if (film || !R.counted) {   // into your own camera
      R.counted = true; cineOff();
      const g = CFG.electric || CFG.auto || boxOn() ? '' : ` You are in ${ordinal(S.gear)} gear.`;
      log(`The car is yours on GO.${g}`, 'ok');
    }
    if (RX.t < 0) bigMsg(String(Math.ceil(-RX.t)), '#e2552f');
  } else bigMsg('');
  if (Math.abs(RX.t - RX.uiAt) > 0.2) { RX.uiAt = RX.t; renderEventHud(); }
  if (RX.t >= 0) RX.uiAt = -1;
}
// Any of the skip keys, a tap or a button: on to the countdown
function rollSkip() {
  if (!rollFilm() || PAUSED) return false;
  RX.t = -ROLL_COUNT - 1e-4; camS = null; sfx('switch'); return true;
}
// A key while they roll up (290). True if it must not reach the car: the gears and the engine are not yours yet, but
// whatever is held down counts from GO
function rollKey(e, code) {
  if (!rollOn()) return false;
  if (rollFilm() && (e.code === 'Space' || e.code === 'Enter')) { KEYS[code] = false; rollSkip(); return true; }
  return !(['KeyL', 'KeyZ', 'KeyY', 'KeyB', 'KeyG', 'KeyO', 'Backspace'].includes(code) || code === 'KeyV' && !rollFilm());
}
cv.addEventListener('pointerdown', () => { rollSkip(); });

// ---- The film's cameras
// While a film runs the game draws from the chase view (so your car is in the picture) and CINE.view (made in 100) holds
// the camera you really use. cineGuard, first thing every frame, gives it back if a film ended any other way (quitting, restarting).
const cineNow = () => CINE.view !== null;
function cineOn(kind = 'roll') {
  if (CINE.view === null) CINE.view = VIEW === 'walk' ? 'chase' : VIEW;
  CINE.kind = kind; VIEW = 'chase'; VHOLD = null; camS = null;
  document.body.classList.add('cine'); document.body.classList.toggle('coast', kind === 'coast');
  let el = $('cine');
  if (!el) { el = document.createElement('div'); el.id = 'cine'; document.body.appendChild(el); }
  el.innerHTML = kind === 'roll' ? `<div class="cine-t"><b>${RX.ev.name}</b><span>${mapLabel(RX.ev)}</span></div><div class="cine-k">${PAD.live ? padName(0) + ' to skip' : touchOn() ? 'Tap to skip' : 'Space to skip'}</div>` : '';
  el.hidden = kind !== 'roll';
}
function cineOff() {
  if (CINE.view === null) return;
  VIEW = CINE.view; CINE.view = null; CINE.kind = '';
  if (!CINE.keep) camS = null;
  CINE.keep = false;
  document.body.classList.remove('cine', 'coast'); if ($('cine')) $('cine').hidden = true;
}
function cineGuard() { if (CINE.view !== null && !STUDIO && !(CINE.kind === 'roll' ? rollFilm() : coastOn())) cineOff(); }
// A camera at x, y, z looking at a point
function cineLook(x, y, z, tx, ty, tz, lens) {
  z = Math.max(z, elev(x, y) + 0.35);
  CAMX = x; CAMY = y; CAMZ = z; CAMYAW = Math.atan2(ty - y, tx - x); F = VH * 0.9 * lens;
  HOR = VH * 0.5 + Math.atan((tz - z) / Math.max(2, Math.hypot(tx - x, ty - y))) * F;
}
// From setCam (100): true if it set the picture
function cineCam(dt) {
  if (CINE.view === null || STUDIO || CINE.inner) return false;
  return CINE.kind === 'coast' ? coastCam(dt) : rollFilm() && rollCam(dt);
}
function rollCam(dt) {
  const R = RX.roll, L = RX.L, d = rollAt(RX.t).d, s = RX.t + ROLL_FILM + ROLL_COUNT, lead = RX.ais[0], at = (u, lat) => routePose(((u % L) + L) % L, lat);
  const gz = S.sb ? S.sb.oz : elev(S.x, S.y);
  if (s < 2.5) {   // ahead of the leader, low, looking back at the whole field as it closes up
    const a = at(lead.u + 17 - s * 2.6, 3.4 - s * 0.5), b = at(lead.u - 7, 0), z = elev(a.x, a.y);
    cineLook(a.x, a.y, z + 1.15, b.x, b.y, elev(b.x, b.y) + 0.9, 1.05);
  } else if (s < 4.8) {   // from beside the road, turning to follow them past
    if (!R.spot) {
      const u = lead.u0 - rollAt(-ROLL_FILM - ROLL_COUNT + 3.5).d;
      for (const [k, off] of [[1, 4], [-1, 4], [1, 2.2], [-1, 2.2], [1, 1], [-1, 1]]) { const q = at(u, k * (CFG.RW + off)); R.spot = {x: q.x, y: q.y}; if (camSpotFree(q.x, q.y, elev(q.x, q.y))) break; }
    }
    const k = (s - 2.5) / 2.3, b = at(lead.u + (R.u0 - lead.u0) * k * k, 0);
    cineLook(R.spot.x, R.spot.y, elev(R.spot.x, R.spot.y) + 1.5, b.x, b.y, elev(b.x, b.y) + 0.8, 1);
  } else {   // alongside your car (the outside, clear of the others), then into the camera you drive with
    const w = clamp((s - 4.8) / (ROLL_FILM - 4.8), 0, 1), q = at(R.u0 - d + 6.5 - w * 7, R.lat + Math.sign(R.lat) * 4);
    cineLook(q.x, q.y, Math.max(elev(q.x, q.y), gz) + 1.1, S.x, S.y, gz + 0.75, 1);
    const own = CINE.view, e = clamp((w - 0.45) / 0.55, 0, 1), k = e * e * (3 - 2 * e);
    if (k > 0 && own !== 'cinema') {
      const c = [CAMX, CAMY, CAMZ, CAMYAW, HOR, F];
      CINE.inner = true; VIEW = own;
      try { setCam(dt); } finally { CINE.inner = false; VIEW = 'chase'; }
      const m = own === 'chase' ? k : k * 0.86;   // (never through the roof: the last of the way is the cut)
      CAMX = c[0] + (CAMX - c[0]) * m; CAMY = c[1] + (CAMY - c[1]) * m; CAMZ = c[2] + (CAMZ - c[2]) * m; CAMYAW = c[3] + wrapA(CAMYAW - c[3]) * k; HOR = c[4] + (HOR - c[4]) * k; F = c[5] + (F - c[5]) * k;
      CINE.keep = own === 'chase';   // (the chase camera carries straight on)
    }
  }
  return true;
}
