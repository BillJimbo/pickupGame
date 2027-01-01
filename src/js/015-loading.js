/* ---------- loading screens ---------- */
// One loading screen (#loading) for every wait long enough to notice: building the open world, a track's first picture,
// the drive out of a story room. The work is synchronous, so the screen is painted first (two animation frames), then
// the work runs, then one frame of the game is drawn behind it, then it comes down. Nothing is slowed for quick ones:
// they run at once, as before. There is no progress bar, since the work is one block; the moving stripe is a CSS
// transform, which the browser keeps moving while the game's script is busy.
// loadThen(dest, work): dest = {key, est, later, name, sub, car, mods, paint}. Call it last: when the screen is used,
// work runs after loadThen has returned. Keys, clicks and controller buttons are swallowed while it is up (this file
// loads early so its capture listeners come first).
const LOAD = {on: false, phase: '', job: null, el: null, t0: 0, pend: null, cost: {}, seen: {}, speed: 1, run: false,
  held: new Set(), upAt: 0, tip: -1, inFrame: false, t00: performance.now()};
const LOAD_MIN = 150, LOAD_SHOWN = 350;   // ms: the shortest wait that gets a screen; the shortest it stays, so it never flashes

// Short driving tips, all true of this game. Keys as {k:action}, filled in by kt(). A second entry says when it applies.
const LOAD_TIPS = [
  ['Press the clutch all the way down ({k:clutch}) before picking a gear, or it grinds. Grinding wears the engine.', () => !footOn()],
  ['Watch your downshifts. Too low a gear at speed over-revs the engine and damages it fast.', () => !footOn()],
  ['Moving off early at the start of a race adds 3 seconds to your time.'],
  ['{k:line} turns the racing line on and off.'],
  ['Tap {k:view} to change the camera. Hold it for the trackside cameras.'],
  ['{k:lights} switches the headlights. Hold it to flash them.'],
  ['{k:radio} changes the radio station. Hold it to switch the radio off.'],
  ['{k:photo} opens photo mode in any drive.'],
  ['{k:map} opens the world map in the open world. Drive to a place once and you can fast travel there.'],
  ['{k:ebrake} is the e-brake. Set it when you stop on a slope.'],
  ['Rain and snow cut your grip. Brake earlier than you think.'],
  ['Close behind another car there is less air to push through. Tuck in on the straight, then pull out to pass.'],
  ['Trucks and vans leave the biggest slipstream. It needs speed: below about 50 mph there is hardly any.'],
  ['Wheelspin and sliding wear out tires faster than anything else.'],
  ['Mid- and rear-engined cars can swing the tail out if you lift off in a corner.'],
  ['A heavy nose pushes wide at the limit. Slow down on the way in, then use the gas on the way out.'],
  ['Hot brakes fade. On a long way down, a low gear does the work for them.'],
  ['Dents are not just looks: a bent car grips, brakes and runs a little worse.'],
  ['A hard-working engine runs hot. Air over the radiator cools it, so ease off and keep rolling.']];

function loadEl() {
  if (LOAD.el) return LOAD.el;
  const el = document.createElement('div'); el.id = 'loading'; el.hidden = true; el.setAttribute('role', 'status');
  el.innerHTML = '<div class="ld-card"><div class="ld-brand">@GAME_CAPS@</div><div class="lbl">Loading</div><h2></h2><p class="ld-sub"></p>' +
    '<div class="ld-car"></div><div class="ld-bar" aria-hidden="true"><i></i></div><p class="ld-tip"><b>Tip</b> <span></span></p></div>';
  document.body.appendChild(el);
  return LOAD.el = el;
}
function loadShow(d) {
  const el = loadEl(), q = s => el.querySelector(s);
  q('h2').textContent = d.name || 'One moment';
  let sub = d.sub || '', pic = '';
  try {
    if (d.car && CARS[d.car]) {
      pic = sideSvg(cosmView(d.car, d.mods || {}, d.paint));
      sub = [sub, d.carName || carLabel(d.car)].filter(Boolean).join(' · ');
    }
  } catch (e) { console.warn('loading picture:', e); }
  q('.ld-sub').textContent = sub; q('.ld-car').innerHTML = pic;
  const tips = LOAD_TIPS.filter(t => { try { return !t[1] || t[1](); } catch (e) { return true; } });
  LOAD.tip = LOAD.tip < 0 ? Math.floor(Math.random() * tips.length) : (LOAD.tip + 1) % tips.length;
  q('.ld-tip span').textContent = kt(tips[LOAD.tip % tips.length][0]);
  el.hidden = false; LOAD.on = true; LOAD.t0 = performance.now();
  // nothing underneath keeps the focus or stays pressed
  if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
  loadLetGo();
}
function loadLetGo() {
  for (const k in KEYS) KEYS[k] = false;
  THR_HOLD = null; CLU_HOLD = null; VHOLD = null; hornKey(false);
}
function loadHide() {
  if (!LOAD.on) return;
  LOAD.on = false; LOAD.phase = ''; LOAD.job = null; LOAD.upAt = performance.now();
  if (LOAD.el) LOAD.el.hidden = true;
  loadLetGo();
}
// Something else took the screen away while we waited (a network message, a menu): the job is dropped
function loadCancel() { if (LOAD.run) return; LOAD.pend = null; loadHide(); }
// Called once the next paint has happened (or after 200 ms, in a tab that paints nothing)
function loadNextPaint(fn) {
  let done = false;
  const go = () => { if (!done) { done = true; fn(); } };
  requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 200);
}
// How long this is likely to take: what it took last time, else the given figure, stretched on a slower computer
function loadEst(d) {
  const later = LOAD.seen[d.key], k = d.key + (later ? '+' : '');
  return LOAD.cost[k] !== undefined ? LOAD.cost[k] : (later && d.later !== undefined ? d.later : d.est || 0) * LOAD.speed;
}
function loadRun(job) {
  LOAD.run = true;
  try { job.work(); return true; }
  catch (e) {
    console.error('loading failed:', e);
    loadHide(); LOAD.pend = null;
    try { showTitle(); padSay('That could not be loaded. Try again.'); } catch (e2) { console.error(e2); }   // (padSay shows over menus too)
    return false;
  }
  finally { LOAD.run = false; }
}
function loadThen(dest, work) {
  if (LOAD.run) { work(); return; }   // (already inside a loading job)
  initAudio();   // (now, inside the click: some phones only start sound from one)
  const job = {d: dest, work, key: dest.key + (LOAD.seen[dest.key] ? '+' : '')};
  if (!LOAD.on && loadEst(dest) < LOAD_MIN) {
    LOAD.seen[dest.key] = true;
    const t0 = performance.now();
    work();
    LOAD.pend = {key: job.key, work: performance.now() - t0, skip: LOAD.inFrame};   // (plus the next frame drawn: loadDrawn)
    return;
  }
  LOAD.job = job; LOAD.phase = 'wait';
  if (!LOAD.on) loadShow(dest); else LOAD.t0 = performance.now();
  loadNextPaint(() => {
    if (LOAD.job !== job) return;   // (dropped, or replaced by a later one)
    LOAD.seen[dest.key] = true;
    const t0 = performance.now();
    if (!loadRun(job)) return;
    LOAD.pend = {key: job.key, work: performance.now() - t0}; LOAD.phase = 'draw';
  });
  setTimeout(() => { if (LOAD.job === job) loadHide(); }, 30000);   // (never stuck)
}
// From frame() (300): true while the game should stand still behind the screen
const loadHold = () => LOAD.on && LOAD.phase !== 'draw';
// ...and after a frame has been drawn (ms: how long it took): time the job, and take the screen down. Only the game's own
// time counts, never the wait for the browser to get round to it
function loadDrawn(ms) {
  const P = LOAD.pend;
  if (P && P.skip) P.skip = false;
  else if (P) { LOAD.pend = null; LOAD.cost[P.key] = P.work + ms; }
  if (LOAD.phase !== 'draw') return;
  LOAD.phase = 'hold';
  const job = LOAD.job;
  loadNextPaint(() => setTimeout(() => { if (LOAD.job === job) loadHide(); }, Math.max(0, LOAD_SHOWN - (performance.now() - LOAD.t0))));
}
// The page's own first screen (#boot, in index.html): down once the title is drawn. The script's own run time tells
// how fast this computer is, for the estimates above (about 250 ms on a quick one)
function loadBooted() {
  LOAD.speed = Math.min(3, Math.max(1, (performance.now() - LOAD.t00) / 250));
  loadNextPaint(bootDone);
}
function bootDone() { const el = document.getElementById('boot'); if (el && el.remove) el.remove(); }
addEventListener('error', bootDone);   // (an error while starting up: show whatever there is)

// Where each kind of place is and how long its first picture takes on a quick computer (first visit, later visits), ms
const LOAD_COST = {world: [1500, 380], notch: [280, 80], coast: [700, 120], freeway: [260, 260], night: [160, 110], trail: [280, 100], cedar: [300, 100],
  frost: [280, 100], dunes: [260, 90], bayou: [300, 100], suburb: [180, 130], willow: [180, 130],
  lakeside: [180, 80], kestrel: [180, 80], mesa: [200, 80], drift: [170, 80]};
function loadDest(map, o) {
  const base = map.replace(/R$/, ''), c = LOAD_COST[map] || LOAD_COST[base] || [60, 40];
  const name = {world: 'Open World', lot: 'Training lot', suburb: 'Maple Grove', city: 'Downtown', willow: 'Willow Bend', notch: 'Old Notch Road', coast: 'Coast Highway',
    strip: 'Drag strip', freeway: 'Freeway', night: 'Midnight City'}[base] || MAP_NAMES[map] || MAP_NAMES[base] || '';
  // (the track already laid out and drawn costs next to nothing; a world built once costs only its return)
  const here = MAP_KIND === map && GLT.tiles && GLT.tiles.size > 0, built = map === 'world' && WORLD;
  return Object.assign({key: here ? 'here:' + map : map, est: here ? 0 : built ? c[1] : c[0], later: here ? 0 : c[1], name}, o);
}

// ---- Nothing gets through while it is up (and a key that was pressed then stays ignored until it is let go)
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return;   // (the browser's own shortcuts)
  const late = e.repeat && (LOAD.held.has(e.code) || (performance.now() - LOAD.upAt < 500 && /^(Enter|NumpadEnter|Space|Escape|Backspace)$/.test(e.code)));
  if (!LOAD.on && !late) { LOAD.held.delete(e.code); return; }
  LOAD.held.add(e.code); e.preventDefault(); e.stopImmediatePropagation();
}, true);
addEventListener('keyup', e => { LOAD.held.delete(e.code); if (LOAD.on) e.preventDefault(); }, true);
for (const t of ['pointerdown', 'mousedown', 'click', 'dblclick', 'contextmenu', 'wheel', 'touchstart'])
  addEventListener(t, e => { if (LOAD.on) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } }, {capture: true, passive: false});
