/* ---------- main loop ---------- */
let last = performance.now();
// The camera key: a tap steps through cockpit, bumper and chase; a hold (over 0.35 s) switches the cinematic trackside
// camera on, and it stays on after the key comes up. Holding it again (or a tap) goes back to the view you were in.
let VHOLD = null, CINE_PREV = 'cockpit';
function vHoldStep(now) {
  if (!VHOLD) return;
  if (KEYS.KeyV) {
    if (!VHOLD.on && now - VHOLD.t0 > 350) {
      VHOLD.on = true;
      if (VIEW === 'cinema') VIEW = CINE_PREV; else { CINE_PREV = VIEW; VIEW = 'cinema'; }
      camS = null;
    }
    return;
  }
  if (!VHOLD.on) VIEW = VIEW === 'cinema' ? CINE_PREV : VIEW === 'cockpit' ? 'bumper' : VIEW === 'bumper' ? 'chase' : 'cockpit';
  camS = null; VHOLD = null;
}
// The main loop. The next frame is asked for first, and an error inside one frame is caught and reported (once per
// message, to the console) instead of stopping the game: before this, any one bad frame froze everything for good.
const FRAME_ERRS = new Set();
function frame(now) {
  requestAnimationFrame(frame);
  try {
    tcFrame(); padFrame(now);
    if (loadHold()) { last = now; netTick(); updateAudio(); }   // (behind a loading screen, 015: the game stands still)
    else {
      const t0 = performance.now();
      try { LOAD.inFrame = true; frameBody(now); } finally { LOAD.inFrame = false; loadDrawn(performance.now() - t0); }
    }
  }   // (tcFrame: the on-screen controls, 295; padFrame: a game controller, 296)
  catch (e) {
    const k = String(e && e.message);
    if (!FRAME_ERRS.has(k)) { FRAME_ERRS.add(k); console.error('frame error (the game carries on):', e); }
    try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } catch (e2) {}
  }
}
function frameBody(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  s3ClockTick(dt);   // the story's clock (408): the time of day moves on
  wxTick(dt);        // and the weather (091)
  if (!PAUSED) SIG.t += dt;   // Downtown's traffic lights (330)
  cineGuard();   // (a film's camera given back, however the film ended: 404)
  if (GW.on) { gwFrame(dt); updateAudio(); return; }   // (audio too, so a drive's engine winds down behind a room)   // the walk-around garage (407) has the screen
  if (STUDIO) { studioFrame(dt); return; }   // a Studio replay or photo mode (409-studio.js) has the screen
  if (!cineNow()) vHoldStep(performance.now());
  if (!S.finished && !PAUSED) dirtStep(dt);   // mud, dust, snow and rain on the cars (193), parked ones too
  if (WK.on) { if (!PAUSED) wkStep(dt); }   // on foot (409-walk.js): the parked car waits
  else if (rollOn()) { if (!PAUSED) rollFrame(dt); }   // rolling up to the line (404-race-roll.js)
  else if (coastOn()) coastFrame(dt);   // driving on behind the results (404-z-race-coast.js)
  else if (!S.finished && !PAUSED) {
    const n = Math.max(1, Math.ceil(dt / (1 / 120)));
    for (let i = 0; i < n; i++) physics(dt / n);
    skidStep(dt);   // the marks its tires leave (363)
    debrisStep(dt);
    if (MAP_KIND === 'drift' || MAP_KIND === 'world') driftStep(dt);   // the drift park keeps score (403)
    if (LESSON !== null && S.started && !S.finished) lessonTick();
    if (RACE !== null && !S.finished) raceTick(dt);
    if (isNightMap() && !S.finished && $('overlay').hidden) trafficStep(dt);
    if (EVT !== null && !S.finished) eventTick(dt);
    skidOthers(dt);   // the marks the rivals and the police leave (363)
    if (CAREER_CAR) careerTick(dt);
    wheelStep(dt);
    bookStep(dt);   // the Collection Book counts your meters (409-collection-book.js)
  }
  if (EVT !== null) rpTick();   // a race: recorded for a replay, and its button put on the results (409-replays.js)
  if ((BF.act || BF.puffs.length) && !PAUSED) bfFrameStep(dt);   // (a barn's doors or a car's cover moving: 409-z-barn-finds)
  if (HL.win && !PAUSED) hlFrame(dt);   // the car trailer's winch (409-trailer.js)
  ogFrame();   // online games (381)
  netTick();   // online: send where you are
  if (SHOWCASE && !$('title').hidden) homeShow(dt);   // the home menu's Story tile and its scenes (399)
  else { draw(dt); if (PIXEL()) pixelPass(); }
  hud(); updateAudio();
}
// Leaving a drive for any menu: the engine goes off, the car stops and every running noise (grinding, boost, a held
// throttle) is cleared, so nothing keeps sounding behind the menus. Any new drive starts from a fresh state.
function endDrive() {
  bookFlush();   // (the Collection Book's last meters)
  DAILY = null;   // (the daily challenge is over: 372-daily.js)
  loadCancel();   // (a drive still waiting behind a loading screen is off)
  wkStop(); lookReset();   // (out of walking, if you were; the view to the front)
  Object.assign(S, {engineOn: false, rpm: 0, cranking: 0, grinding: false, cut: false, v: 0, ww: 0, vy: 0, r: 0, thr: 0, brake: 0,
    boost: 0, sc: 0, spin: false, nos: false, finished: true});
  for (const k in KEYS) KEYS[k] = false;
  THR_HOLD = null; CLU_HOLD = null; PAUSED = false; $('pause').hidden = true;
  EXHAUST.length = 0; TYRE_SMOKE.length = 0;
  if (AU) { AU.grind.level = 0; AU.grind.kick = 0; }
}
function showGarage() {
  const fresh = !$('title').hidden;   // (from the title screen: the car map opens on the world, else where it was left)
  if (document.pointerLockElement) document.exitPointerLock();   // (a menu: the mouse is needed)
  endDrive();
  if (EVT === -1) EVT = null;   // a Test Track timed run ends here
  SHOWCASE = false; document.body.classList.remove('on-title'); setMusic('menu');
  $('overlay').hidden = true;
  $('title').hidden = true;
  $('lessons').hidden = true;
  $('check').hidden = true;
  $('career').hidden = true;
  buildModLists(); applyGarageLocks();   // the career may have unlocked more since last time
  MP_RACE = null; ogLeave();   // (an online race or game ends here for you, finished or not)
  document.body.classList.toggle('mp', MP);
  $('garageLbl').textContent = MP ? 'Multiplayer' : 'Test Track';
  $('garageH1').textContent = MP ? 'Race or drive with friends' : 'Set up your drive';
  $('modeHead').innerHTML = MP ? '<b>3</b>Room' : '<b>3</b>Mode';
  renderGhostInfo(); renderNet(); updateTTSetup();
  $('garage').hidden = false;
  cmOpen(fresh);
}
function showTitle() {
  if (document.pointerLockElement) document.exitPointerLock();   // (a menu: the mouse is needed)
  ogLeave();
  s3Off();   // (leaving the story mode, if in it: saved, and the career's own save back next time)
  endDrive();
  // The title scene is set on the circuit, so coming back from the driving school puts the circuit back
  if (MAP_KIND !== 'circuit') { setMap('circuit'); S = newState(); camS = null; }
  bigMsg('');
  SHOWCASE = true; document.body.classList.add('on-title'); if (MUS) setMusic('title');
  $('overlay').hidden = true;
  $('garage').hidden = true;
  $('lessons').hidden = true;
  $('check').hidden = true;
  $('career').hidden = true;
  $('studio').hidden = true;
  $('title').hidden = false;
  homeRender();   // (your story car, the figures: 399)
}
// The Test Track (whose first track is the open world, free drive only), and Multiplayer: the same garage with its Mode
// step replaced by the online room (body.mp hides the mode buttons). Each opens on the track last picked by hand.
function openGarage(mp) {
  LESSON = null; CAREER_CAR = null; RACE = null; EVT = null; MP = mp;
  if (mp) TT_MODE = 'online'; else if (TT_MODE === 'online') TT_MODE = 'free';
  if (!(mp && NET && NET.status === 'on')) TT_MAP = TT_PICK;   // (in a room already: the room's track)
  document.querySelectorAll('#mapPick button').forEach(x => x.classList.toggle('on', x.dataset.map === TT_MAP));
  showGarage();
}
$('modeTest').addEventListener('click', () => openGarage(false));
$('modeMulti').addEventListener('click', () => openGarage(true));
function buildGate() {
  const labels = CFG.gate.labels || {'-1': 'R'}, ty = {};
  let s = '';
  for (const [g, [x, y]] of Object.entries(CFG.gate.slots)) {
    if (g === '0') continue;
    const up = y < 60;
    s += `<circle class="slot" data-g="${g}" cx="${x}" cy="${y}" r="10"/>`;
    // An H gate's numbers sit above or below the gate; a gate that names its own slots (sequential, automatic) has them
    // beside each slot, since its slots stand in one line
    s += CFG.gate.labels ? `<text class="slot-t" x="${x + 22}" y="${y + 5}">${labels[g] || g}</text>` : `<text class="slot-t" x="${x}" y="${up ? 20 : 108}">${labels[g] || g}</text>`;
  }
  $('gateG').innerHTML = s;
  $('gateLines').setAttribute('d', CFG.gate.lines);
}
// Copies a car's figures into the live settings
// Fuel tank, liters: the car's own, or from its mass (about 40 for a small car, 130 for the Ram)
const tankFor = id => CARS[id].tank || Math.round(clamp(CARS[id].mass / 24, 35, 130));
function applyCarDefaults(id, eng) {
  // The car with its engine (a swapped one if fitted). Settings only some cars have go back to their defaults first,
  // so nothing carries over from the last car.
  const C = effCar(id, eng);
  Object.assign(CFG, {bare: 0, auxBeams: null, brakeFan: 0, guard: 0, flaps: 0, dirtTire: 0, studs: 0, iceGrip: 0, snowTop: 0.7, ownLook: null, travel: null, mid: false, rearEngine: false, antiLag: 0, dirtBike: false, noLights: false, manualName: null, named: false, lowRange: null, lowOn: false, partTime: false, bodyRoll: 0, leafHop: false, heavySteer: false, brakeMul: 1, semi: false, Ks: 6000, mw: 60, snowBase: null, wade: null, fuel: null, abs: false, tcs: false, rearAssist: null, horse: null, thrusters: null, tank: 0, eff: null, tireWear: 1, wetGrip: 0.74, snowGrip: 0.38, slideDrop: null, inertia: 3, offBoost: null, cam: null, hybrid: null, eAxle: null, aircooled: false, autoClutch: false, shiftTime: null, sequential: false, noReverse: false, cvt: null, pizzaCare: 1, nosHp: 0, nosSecs: 0, suspCg: 1, suspPitch: 1, suspDirt: 1, offGrip: null, offDrag: null, ix: null, rider: null, overRev: null, trikeTips: false, tipAccel: null, wheelieA: null, rollMul: 1, auto: false, dct: false, box: 'manual', stallRpm: 2300, electric: false, battery: null, dragMul: 1, awdFront: null, frontDriveShare: undefined, grip: null, stiff: null, cgH: 0.8, twinTurbo: false, bovStock: false, rattle: 0, rust: 0, oilBurn: 0, llt: 0.12, dfF: 0, dfR: 0, mRot: 0, rideDz: 0, cosmParts: null, cosmKey: null, topId: null, wheelStyle: null, glass: null, dragMu: 0, barAng: 0, barL: 0, whMax: 0}, C);   // (dfF ... glass: the cosmetic parts, 405-cosmetics.js)
  // Handling balance from the car's layout (CFG.llt, the share of front cornering grip lost at 1 g as weight moves to the
  // outside tires): a nose-heavy front-drive car pushes wide at the limit, rear-drive cars with the engine in front are
  // in between, mid- and rear-engined cars turn in sharply and can step out on a lift, and tall trucks and SUVs, rolling
  // onto their outside tires, push the most. (The weight split does its own part: a tail-heavy car's rear needs more
  // slip to carry its load.) A car may set its own llt.
  CFG.llt = C.llt ?? ((C.drive === 'front' ? 0.16 : C.mid ? 0.08 : C.rearEngine ? 0.06 : C.drive === 'awd' ? 0.13 : 0.12) + ((C.cgH ?? 0.5) >= 0.65 ? 0.05 : 0));
  if (C.trikeTips) CFG.llt = 0;   // (the three-wheelers keep their own balance)
  CFG.engineKey = eng && ENGINES[eng] ? eng : id;
  if (!CFG.tank) CFG.tank = tankFor(id);
  CFG.bodyRoll = bodyRollOf(C);   // how far the body leans in corners (every car now; Bill's truck has its own)
  CFG.redZone = C.redline;   // the tach's red zone: the factory redline, whatever the tune does to the limiter
  if (C !== CARS[id]) CFG.power = `${C.hp} hp`;
  // The power the radiator was sized for (heatWork): the stock engine's. A swap brings its own radiator, squeezed a little if it
  // is much stronger than the car was built for; a big rig's is sized to pull its load up a grade, and an air-cooled engine's own fan
  // keeps blowing over it however slowly the car climbs.
  const hpE = parseFloat(C.hp) || 100;
  CFG.heatHp = hpE * ((parseFloat(CARS[id].hp) || hpE) / hpE) ** 0.3 * (C.semi ? 1.4 : C.aircooled ? 1.15 : 1);
  CFG.ratios = Object.assign({}, C.ratios);   // a copy, so transmission tuning never changes the car's own figures
  CFG.tractionMul = C.tractionMul || 1;
  CFG.gearLoss = C.gearLoss || 1;   // a manual that sends its power the long way round (step gears, a shaft back past the engine): the share that gets through
  CFG.launchGrip = C.launchGrip || 1;   // extra bite off the line, straight ahead only (launchBite, 090)
  CFG.curve = C.curve || null;   // only some engines have a table; never carry one over
  // Start every car stock; the Test Track garage fits mods on top afterwards
  Object.assign(CFG, CFG_BASE, {dirtGrip: 0.62, looseMul: 1, dirtDrag: 1.2, overclockWear: 0, coolDrop: 0, coolTau: 1, tqMul: 1, revMul: 1, turbo: false, exhaust: false, boostPsi: 0, modNames: [], paint: null, bov: false, stockTurbo: false, diesel: false, sc: false, twin: false, boostGain: 0.45, spoolRate: 1.3});
  // A factory turbo (the Cummins) is always fitted
  if (C.grip) { CFG.muF = C.grip[0]; CFG.muR = C.grip[1]; }
  if (!C.trikeTips) CFG.muF = CFG.muR;   // no front-grip handicap on anything but the three-wheelers
  if (C.stiff) { CFG.Cf = C.stiff[0]; CFG.Cr = C.stiff[1]; }
  else if (!C.trikeTips && !C.horse) {
    // Cornering stiffness (N of sideways force per radian of slip) grows with the weight on the tire: about 14 times the
    // axle's load at the rear and 10 at the front (softer at the front, as on real cars: roll stiffness, steering
    // compliance), which gives a mild, real understeer of about 1.6 degrees of extra steering per g; more for a nose-heavy
    // front-driver or a tall truck, less for a mid- or rear-engined car. (It used to be 60,000 for every car, so heavy
    // trucks needed two or three times the slip angle of a small car to corner, and felt vague.)
    const kf = (C.drive === 'front' ? 9.5 : C.mid || C.rearEngine ? 10.5 : 10) * ((C.cgH ?? 0.5) >= 0.65 ? 0.92 : 1);
    CFG.Cf = kf * C.mass * 9.81 * C.b / C.wb; CFG.Cr = 14 * C.mass * 9.81 * C.a / C.wb;
  }
  CFG.muBrake0 = CFG.muF + CFG.muR;   // the stock tires' grip: braking scales from here as tires and suspension change it
  CFG.brakes = C.horse || !C.r ? null : brakeSpec(id, 0); CFG.tire = tireSpec(id);   // drums or discs, and how much heat they take (095)
  CFG.stockSC = !!C.stockSC;
  if (C.stockSC) Object.assign(CFG, {sc: true, boostPsi: C.boostPsi});   // a factory supercharger: its whine and its boost gauge
  if (C.stockTurbo) Object.assign(CFG, {turbo: true, stockTurbo: true, boostPsi: C.boostPsi, spoolLo: C.spoolLo, spoolHi: C.spoolHi, spool0: [C.spoolLo, C.spoolHi],
    twin: !!C.twinTurbo, bov: !!C.bovStock});
  CFG.diesel = !!C.diesel;
  $('next').textContent = CFG.power;
}
