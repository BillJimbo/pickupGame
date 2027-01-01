/* ---------- the pause screen ---------- */
// Esc (or Backspace, or the backtick key, where Esc leaves full screen) during a drive or on foot stops the game and opens #pause:
// what you are driving and where, the things you may want (carry on, restart, settings, photo mode, the map, leaving) and
// the keys that work right now, as the player has set them. The same key again carries on. Quitting a race or a delivery asks first
// in the same panel (askQuitRace). On a phone the ☰ menu (295) pauses instead, but the question is
// this one. PAUSED (290) is what stops the physics, the clocks and, in updateAudio, the engine's sound.
const PAUSE = {t0: 0, ask: null, lock: false};   // when it opened; where a quit being asked about goes; was the mouse captured
const pauseUp = () => !$('pause').hidden;
function canPause() {
  return !LOAD.on && !PAUSED && !S.finished && !SHOWCASE && !GW.on && !STUDIO && !INTRO && $('title').hidden && $('garage').hidden && $('lessons').hidden && $('career').hidden && $('settings').hidden;
}
function pauseHold() {   // the game held still: nothing stays pressed
  if (!PAUSED) PAUSE.lock = !!document.pointerLockElement;
  PAUSED = true; VHOLD = null;
  for (const k in KEYS) KEYS[k] = false;
  WK.keys = {}; THR_HOLD = null; CLU_HOLD = null;
  if (S.handPull) { S.hand = false; S.handPull = false; }
  if (document.pointerLockElement) document.exitPointerLock();
}
const pauseMode = () => EVT !== null ? RX.ev.series.name : RACE !== null || SP ? "Gino's Pizza" : LESSON !== null ? 'Driving School' : SM3.on ? 'Story' : CAREER_CAR ? 'Career'
  : MP ? 'Multiplayer' : TT_MAP === 'world' ? 'Open World' : 'Test Track';
const pausePlace = () => ({world: 'Open world', lot: 'Training lot', suburb: 'Maple Grove', city: 'Downtown', willow: 'Willow Bend', notch: 'Old Notch Road', coast: 'Coast Highway', strip: 'Drag strip', freeway: 'Freeway'})[MAP_KIND]
  || MAP_NAMES[MAP_KIND] || MAP_NAMES[MAP_KIND.replace(/R$/, '')] || '';
const pauseRun = () => (RACE !== null || EVT !== null) && S.started || streetOn();   // something is lost by leaving
const pauseAgain = () => !MP && (LESSON !== null || (!CAREER_CAR && !SM3.on && RACE === null && (EVT === null || EVT === -1)));
// The keys worth knowing in this drive, by what the car has
function pauseKeys() {
  if (PAD.live) return padPauseKeys();
  if (WK.on) return [['W A S D', 'Walk'], ['Shift', 'Run'], ['Mouse', 'Look (click first)'], ['E', 'Get in, go inside'], ['{k:map}', 'World map']];
  const hand = !CFG.auto && !CFG.electric && !CFG.cvt, n = Object.keys(CFG.ratios).filter(g => g > 0).length, h = CFG.horse;
  return [['{k:throttle} {k:brake}', h ? 'Go, slow down' : 'Throttle, brake'], ['{k:left} {k:right}', 'Steer'],
    hand && !CFG.autoClutch && !footOn() && ['{k:clutch}', 'Clutch'], ['{k:down} {k:up}', 'Shift down, up'], hand && n && [gearKeys(n), 'Gears'], ['{k:rev} {k:neutral}', 'Reverse, neutral'],
    ['{k:crank}', h ? 'Get ready' : 'Start or stop'], ['{k:ebrake}', 'E-brake'], !h && !CFG.noLights && ['{k:lights}', 'Headlights (hold: flash)'], ['{k:horn}', 'Horn'], MP && netOn() && ['{k:chat}', 'Quick chat'],
    (CFG.nosHp || CFG.thrusters || CFG.rearAssist) && ['{k:x}', CFG.nosHp ? 'Nitrous (hold)' : CFG.thrusters ? 'Thrusters (hold)' : 'Assist motor (hold)'],
    (CFG.partTime || CFG.lowRange || CFG.rearAssist || CFG.thrusters || h && h.biped) && ['{k:h}', CFG.partTime ? '2H, 4H, 4L' : CFG.lowRange ? 'Low range' : CFG.rearAssist ? 'Regen mode' : CFG.thrusters ? 'Hop (hold: fly)' : 'Ball (hold)'],
    ['{k:view}', 'Camera (hold: trackside)'], ['{k:line}', 'Racing line'], ['{k:stats}', 'Extended stats'], ['{k:radio}', 'Radio (hold: off)'], ['{k:photo}', 'Photo mode'],
    MAP_KIND === 'world' && ['{k:map}', 'World map'], SM3.on && EVT === null && ['{k:enter}', 'Get out, go inside']].filter(Boolean);
}
function showPause() {
  pauseHold(); PAUSE.ask = null; PAUSE.t0 = performance.now();
  const run = pauseRun(), items = [['go', WK.on ? 'Keep walking' : run ? 'Keep going' : 'Keep driving'],
    ogLive() && ['ogre', OG.g === 'tag' ? OG.it === NET.me ? 'Back to the start' : 'Back to the start (+10 s as it)' : ogIsCop(ogMine()) ? 'Back to the start' : 'Give up and go to the start'],
    pauseAgain() && ['again', LESSON !== null ? 'Restart the lesson' : EVT !== null ? 'Restart the run' : 'Restart the drive'], ['settings', 'Settings'],
    !WK.on && !ogOn() && ['photo', 'Photo mode'], MAP_KIND === 'world' && ['map', 'World map'], s3WaitOn() && ['wait', 'Wait'], bfMenuOn() && ['rumors', 'Rumors'],
    ['back', run ? EVT === -1 ? 'Quit the run' : RACE !== null ? 'Quit the delivery' : 'Quit the race' : SM3.on ? 'Back to your unit' : LESSON !== null ? 'Back to the lessons' : CAREER_CAR ? 'Back to the career' : DAILY ? 'Back to the challenge' : 'Back to the garage'],
    ['title', 'Title screen']].filter(Boolean);
  const where = [WK.on ? 'On foot' : CFG.name, pausePlace(), seasonName(), wxWord()].filter(Boolean).join(' · ');
  $('pause').innerHTML = `<div class="pz-card" role="dialog" aria-label="Paused"><div class="lbl">${netEsc(pauseMode())}</div><h2>Paused</h2><p class="pz-where">${netEsc(where)}</p>
    ${MP ? `<p class="pz-note">${mpRacing() ? 'The race goes on without you.' : ogLive() ? 'The game goes on while you wait here.' : 'Everyone else keeps driving.'}</p>` : ''}
    <div class="pz-cols"><div class="pz-menu">${items.map(([k, n]) => `<button type="button" data-pz="${k}">${n}</button>`).join('')}</div>
    <dl class="pz-keys">${pauseKeys().map(([k, n]) => `<dt>${kt(k)}</dt><dd>${n}</dd>`).join('')}</dl></div>
    <p class="pz-foot">Esc or Backspace to carry on · ↑ ↓ and Enter to choose</p></div>`;
  $('pause').hidden = false; $('pause').querySelector('button').focus({preventScroll: true});
}
// Quitting part way through something: asked first. dest: 'races' (back where it was started from) or 'title'
function askQuitRace(dest) {
  pauseHold(); PAUSE.ask = dest; PAUSE.t0 = performance.now();
  const what = EVT === -1 ? 'run' : RACE !== null ? 'delivery' : 'race';
  $('pause').innerHTML = `<div class="pz-card pz-ask" role="dialog" aria-label="Quit?"><div class="lbl">${netEsc(pauseMode())}</div><h2>Quit the ${what}?</h2>
    <p>${streetOn() ? srQuitText() : EVT === -1 ? 'This run will not be recorded.' : EVT !== null ? "You'll retire and win nothing." : "The order goes to another driver and Gino won't pay for this run."}</p>
    <div class="pz-menu"><button type="button" data-pz="go">Keep going</button><button type="button" data-pz="quit" class="bad">Quit the ${what}</button></div></div>`;
  $('pause').hidden = false; $('pause').querySelector('button').focus({preventScroll: true});
}
function resumeRace() {
  PAUSED = false; $('pause').hidden = true; PAUSE.ask = null;
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  // The mouse goes back to looking round if it was (a browser may refuse for a second after Esc: then a click does it)
  if (PAUSE.lock && cv.requestPointerLock) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  PAUSE.lock = false;
}
// Out of a drive, back to wherever it was started from, or to the title
function leaveDrive(dest) {
  PAUSED = false; $('pause').hidden = true;
  if (dest === 'title') showTitle();
  else if (SM3.on && CAREER_CAR && EVT === null) s3Home();
  else if (LESSON !== null) showLessons();
  else if (CAREER_CAR) showCareer(RACE !== null || EVT !== null ? 'races' : 'garage');
  else if (DAILY) dailyOpen();   // (the daily challenge's card: 372)
  else showGarage();
}
function pausePick(k) {
  if (k === 'settings') { openSettings(); return; }
  if (k === 'wait') { s3WaitShow(); return; }   // (409-wait.js)
  if (k === 'rumors') { bfShow(); return; }     // (409-z-barn-finds.js)
  if (k === 'back' && SM3.on && copsOn()) { resumeRace(); copsSayNo(); return; }   // (no way out of a chase: 367)
  if (k === 'back' || k === 'title') { const dest = k === 'title' ? 'title' : 'races'; if (pauseRun()) askQuitRace(dest); else leaveDrive(dest); return; }
  if (k === 'quit') { const dest = PAUSE.ask; $('pause').hidden = true; quitRace(dest); return; }
  if (k !== 'go') PAUSE.lock = false;
  resumeRace();
  if (k === 'ogre') ogRespawn();
  else if (k === 'again') { $('overlay').hidden = true; reset(); }
  else if (k === 'photo') { $('overlay').hidden = true; studioPhotoOn(false); }
  else if (k === 'map' && WORLD) WORLD.big = true;
}
$('pause').addEventListener('click', e => { const b = e.target.closest('[data-pz]'); if (b) pausePick(b.dataset.pz); });
// Its keys, from the game's key handler (290). Enter and Space press the button in focus by themselves
function pauseKey(e) {
  const bs = [...$('pause').querySelectorAll('button')], at = bs.indexOf(document.activeElement);
  const step = e.code === 'ArrowDown' || e.code === 'KeyS' ? 1 : e.code === 'ArrowUp' || e.code === 'KeyW' ? -1 : 0;
  if (step) { e.preventDefault(); bs[at < 0 ? 0 : (at + step + bs.length) % bs.length].focus(); return; }
  if (e.repeat) { e.preventDefault(); return; }
  if (e.code === 'Escape' || e.code === 'Backquote' || e.key === '`' || e.key === '~' || e.code === 'Backspace') {
    e.preventDefault();
    if (performance.now() - PAUSE.t0 < 250) return;   // (the same press that opened it, see below)
    if (PAUSE.ask) showPause(); else resumeRace();
  } else if ((e.code === 'Enter' || e.code === 'Space') && at < 0) { e.preventDefault(); bs[0].focus(); }
}
// With the mouse captured the browser keeps the first Esc for itself, to let the mouse go, so losing the mouse without the
// game having asked for it (Esc, or switching to another window) pauses too
if (document.exitPointerLock) {
  const free = document.exitPointerLock;
  document.exitPointerLock = function () { PAUSE.free = true; return free.call(document); };
}
document.addEventListener('pointerlockchange', () => {
  const asked = PAUSE.free; PAUSE.free = false;
  if (document.pointerLockElement || asked || touchOn() || !canPause()) return;
  showPause(); PAUSE.lock = true;
});
