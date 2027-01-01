/* ---------- the Settings menu ---------- */
// Five tabs (SET_TABS), each a few groups of rows, every row the same shape: a name and a short note on the left, its
// control on the right in one fixed column. Three kinds of control: a set of choices (data-set="key:value"), a slider,
// or a button. Choices always run from less to more (Off before On, Low before High). Changes apply at once and are
// saved. A row is {key, name, note, opts: [[value, label], ...]} or {key, name, note, slide: [min, max, step]}; needs()
// gives the reason a setting does nothing right now (another one rules it out), and grays it out.
const ON_OFF = [['off', 'Off'], ['on', 'On']], needsGL = () => SETTINGS.renderer === 'classic' ? 'Needs the WebGL renderer.' : '';
const SET_TABS = [
  {id: 'graphics', name: 'Graphics', groups: [
    ['Quality', [
      {key: 'gfx', name: 'Graphics', note: 'Low is much faster on slow computers: a lower resolution, a shorter view and simpler detail.', opts: [['low', 'Low'], ['full', 'Full']]},
      {key: 'shadows', name: 'Shadows', note: 'Real sun shadows. Low only reaches near you; Ultra reaches farthest, with the softest edges.', opts: [['off', 'Off'], ['low', 'Low'], ['high', 'High'], ['ultra', 'Ultra']], needs: needsGL},
      {key: 'skids', name: 'Skid marks', note: 'What your tires leave when they slide: black on pavement, tracks on dirt, grass and snow. The oldest fade away.', opts: ON_OFF},
      {key: 'models', name: 'Car models', note: 'Retro builds every car from blocks. Realistic gives the nearest ones smooth, curved bodies.', opts: [['retro', 'Retro'], ['real', 'Realistic']], needs: needsGL},
      {key: 'pixel', name: 'Pixel filter', note: 'SNES draws the game like a 16-bit console: big square pixels and fewer colors. Also faster.', opts: [['off', 'Off'], ['snes', 'SNES']]}]],
    ['Renderer', [
      {key: 'renderer', name: 'Renderer', note: 'WebGL uses the graphics chip and is much faster. Try Classic only if the ground looks wrong.', opts: [['classic', 'Classic'], ['gl', 'WebGL']]},
      {key: 'terrain', name: 'Ground detail', note: 'How finely the Classic renderer draws the ground. High is slower.', opts: [['normal', 'Normal'], ['high', 'High']],
        needs: () => SETTINGS.renderer !== 'classic' ? 'Only for the Classic renderer.' : LOWG() ? 'Set by Low graphics.' : ''}]]]},
  {id: 'driving', name: 'Driving', groups: [
    ['Camera', [
      {key: 'view', name: 'Start drives in', note: '{k:view} changes the camera during a drive.', opts: [['cockpit', 'Cockpit'], ['bumper', 'Bumper'], ['chase', 'Chase']]},
      {key: 'cockpit', name: 'Cockpit', note: 'The 3D cabs have real depth. Simple leaves out the small details for speed.', opts: [['2d', 'Classic 2D'], ['3d-simple', '3D simple'], ['3d-full', '3D detailed']]},
      {key: 'sway', name: 'Head movement', note: 'Your head leans in corners and tips forward under braking.', opts: ON_OFF, needs: () => SETTINGS.cockpit === '2d' ? 'Only in the 3D cockpits.' : ''},
      {key: 'lookBack', name: 'Camera return', note: 'How soon and how fast the view drifts back to the front after you look around.', opts: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']]}]],
    ['Gears', [
      {key: 'gears', name: 'Clutch and gears', note: 'Auto clutch works the pedal for you. Automatic picks the gears too. Driving School always teaches the real thing.', opts: [['manual', 'Manual'], ['clutch', 'Auto clutch'], ['auto', 'Automatic']]}]],
    ['Open world', [
      {key: 'police', name: 'Police', note: 'Patrol cars that chase you for speeding or hitting cars. Off takes them off the roads.', opts: ON_OFF},
      {key: 'wayLine', name: 'Route line', note: 'A purple line on the road that leads to your waypoint. Set a waypoint on the map ({k:map}).', opts: ON_OFF}]],
    ['On screen', [
      {key: 'units', name: 'Speed units', note: 'Miles or kilometers, everywhere in the game.', opts: [['mph', 'mph'], ['kph', 'km/h']]},
      {key: 'line', name: 'Racing line', note: 'Painted on the road ahead: green flat out, yellow lift, red brake. {k:line} switches it during a drive.', opts: ON_OFF},
      {key: 'tips', name: 'Pop-up tips', note: 'Hints while you drive. Warnings about damage and penalties always show.', opts: ON_OFF},
      {key: 'xstats', name: 'Extended stats', note: 'Mileage, fuel, distance, temperature and power, under the damage diagram. {k:stats} opens and closes it during a drive.', opts: [['off', 'Closed'], ['on', 'Open']]}]],
    ['Multiplayer', [
      {key: 'onlineSig', name: 'Horns and messages', note: 'What other players send you. One player can be muted in the room\'s list.', opts: ON_OFF}]]]},
  {id: 'sound', name: 'Sound', groups: [
    ['Sound', [
      {key: 'volume', name: 'Volume', note: 'Everything: engines, effects and music.', slide: [0, 100, 5]},
      {key: 'music', name: 'Menu music', note: 'On the title screen, in the garage and in the other menus.', opts: ON_OFF},
      {key: 'engineSound', name: 'Engine sound', note: 'Modeled sends each engine\'s firing pulses through its own intake and exhaust. Classic is simpler.', opts: [['classic', 'Classic'], ['modeled', 'Modeled']]},
      {key: 'rivalVol', name: 'Other cars', note: 'How loud rivals, traffic, police and other players are. 0% is off.', slide: [0, 100, 5]}]]]},
  {id: 'controls', name: 'Controls', groups: [
    ['Touch', [
      {key: 'touch', name: 'Touch controls', note: 'Pedals, steering and buttons on the screen. Auto shows them on phones and tablets.', opts: [['off', 'Off'], ['auto', 'Auto'], ['on', 'On']]},
      {key: 'touchSteer', name: 'Touch steering', note: 'Slide your thumb for a little or a lot of steering, or press left and right buttons.', opts: [['slide', 'Slide'], ['buttons', 'Buttons']], needs: () => touchOn() ? '' : 'Only with touch controls.'}]],
    // How fast the pedals and the steering move when you press the keys, 50% to 200% of standard (DS(k))
    ['Pedals and steering', [
      {key: 'thrRate', name: 'Throttle speed', note: 'How quickly it opens and closes when you press the key.', slide: [50, 200, 10]},
      {key: 'brakeRate', name: 'Brake speed', note: 'How quickly the brake goes on and comes off.', slide: [50, 200, 10]},
      {key: 'clutchRate', name: 'Clutch speed', note: 'How quickly the clutch pedal travels.', slide: [50, 200, 10]},
      {key: 'steerRate', name: 'Steering speed', note: 'How quickly the wheel turns.', slide: [50, 200, 10]}], 'speeds'],
    ['Keys', null, 'keys']]},
  // Radio: the car radio's volume and hosts, then the stations (radioGroups, 375), drawn after these rows
  {id: 'radio', name: 'Radio', groups: [
    ['Radio', [
      {key: 'radioVol', name: 'Radio volume', note: 'In the car, {k:radio} tunes to the next station. Hold it to switch the radio off.', slide: [0, 100, 5]},
      {key: 'radioDj', name: 'Hosts', note: 'A few words from the station\'s host between songs, in your browser\'s own voice.', opts: ON_OFF}]]]},
  {id: 'data', name: 'Save data', groups: []}
];
const SET_ROW = {};   // each row by its key
for (const T of SET_TABS) for (const [, rows] of T.groups) for (const r of Array.isArray(rows) ? rows : []) SET_ROW[r.key] = r;
function settingValue(key) {
  if (key === 'cockpit') return SETTINGS.cockpit === '2d' ? '2d' : '3d-' + SETTINGS.quality;
  if (key === 'sway' || key === 'music' || key === 'tips') return SETTINGS[key] ? 'on' : 'off';
  if (key === 'shadows') return SETTINGS.shadows || (LOWG() ? 'low' : 'high');
  if (SET_ROW[key].slide) return SETTINGS[key] ?? 100;
  return SETTINGS[key];
}
// Controls: every action's key can be changed in Settings (SETTINGS.binds, action -> key code). The game itself still
// reads the default keys: each press is translated (keyMap) from the key you chose to the default one it stands for, and
// a default key whose action has moved is switched off. The arrow keys, C (clutch) and Enter (start) stay as extras;
// Esc, the backtick and Backspace are fixed
const ACTIONS = [['throttle', 'Throttle', 'KeyW'], ['brake', 'Brake / rein back', 'KeyS'], ['left', 'Steer left', 'KeyA'], ['right', 'Steer right', 'KeyD'],
  ['clutch', 'Clutch', 'ShiftLeft'], ['crank', 'Start / stop the engine', 'KeyI'], ['ebrake', 'E-brake / handbrake', 'Space'],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ['g' + n, 'Gear ' + n, 'Digit' + n]), ['rev', 'Reverse', 'KeyR'], ['neutral', 'Neutral', 'KeyN'],
  ['up', 'Shift up', 'KeyE'], ['down', 'Shift down', 'KeyQ'],
  ['x', 'Nitrous / thrusters / assist motor', 'KeyX'], ['h', 'Special ability', 'KeyH'], ['holdThr', 'Hold the throttle', 'KeyK'], ['holdClu', 'Hold the clutch', 'KeyJ'],
  ['lights', 'Headlights on / off (hold: flash)', 'KeyL'], ['view', 'Change camera (hold: trackside)', 'KeyV'], ['line', 'Racing line on / off', 'KeyG'], ['stats', 'Extended stats, open / closed', 'KeyO'], ['map', 'World map (open world)', 'KeyM'], ['enter', 'Go inside (story)', 'KeyT'], ['fs', 'Full screen', 'KeyF'], ['photo', 'Photo mode', 'KeyP'], ['radio', 'Radio: next station (hold: off)', 'KeyB'],
  ['horn', 'Horn', 'KeyZ'], ['flash', 'Flash the headlights', 'KeyY'], ['chat', 'Quick chat (online)', 'KeyU']];
// The Controls tab lists them in these groups (an action left out of all of them joins the last)
const BIND_GROUPS = [['Driving', ['throttle', 'brake', 'left', 'right', 'clutch', 'ebrake', 'crank', 'lights', 'horn', 'flash']],
  ['Gears', ['up', 'down', 'neutral', 'rev', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8']],
  ['Extras', ['x', 'h', 'holdThr', 'holdClu', 'radio', 'chat']], ['Camera and screen', ['view', 'photo', 'line', 'stats', 'map', 'enter', 'fs']]];
for (const [id] of ACTIONS) if (!BIND_GROUPS.some(g => g[1].includes(id))) BIND_GROUPS[BIND_GROUPS.length - 1][1].push(id);
const FIXED_KEYS = ['Escape', 'Backquote', 'Backspace', 'Enter', 'Tab', 'MetaLeft', 'MetaRight'];
let KEYMAP = null, SET_CAPTURE = null;
const bindOf = id => (SETTINGS.binds || {})[id] || ACTIONS.find(a => a[0] === id)[2];
function buildKeyMap() {
  const m = {}, b = SETTINGS.binds || {};
  for (const [id, , def] of ACTIONS) if (b[id] && b[id] !== def) m[b[id]] = def;
  for (const [id, , def] of ACTIONS) if (b[id] && b[id] !== def && !(def in m)) m[def] = 'Unbound';
  KEYMAP = m;
}
const keyMap = code => { if (!KEYMAP) buildKeyMap(); return code in KEYMAP ? KEYMAP[code] : code; };
const keyName = c => ({Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt',
  AltRight: 'Right Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', CapsLock: 'Caps Lock', Comma: ',', Period: '.', Slash: '/', Semicolon: ';',
  Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backslash: '\\'})[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
// Binding a key: one already used by another action swaps the two
function setBind(id, code) {
  const b = Object.assign({}, SETTINGS.binds || {}), old = bindOf(id);
  const other = ACTIONS.find(([o]) => o !== id && bindOf(o) === code);
  b[id] = code; if (other) b[other[0]] = old;
  for (const [a, , def] of ACTIONS) if (b[a] === def) delete b[a];   // back on its default: nothing to remember
  SETTINGS.binds = b; KEYMAP = null; saveSettings();
}
// Offering a file to the player: on the website through its own save prompt (the "downloads" capability), elsewhere as
// a plain download. btn (optional) says how it went
async function offerFile(name, text, btn, done) {
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({filename: name, data: text}); if (btn) btn.textContent = done || 'Saved'; }
      catch (e) { if (btn) btn.textContent = e && e.code === 'declined' ? 'Not saved' : 'Saving is not available here'; }
      return;
    }
  }
  const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  if (btn) btn.textContent = done || 'Saved';
}
// Save data: everything the game keeps in this browser, as one file to keep or carry to another browser or computer
const SAVE_KEYS = ['pt-career', 'pt-story3d', 'pt-settings', 'pt-lessons', 'pt-mods', 'pt-ttfav', 'pt-ttlast', 'pt-drift', 'pt-world', 'pt-book', 'pt-daily'];
function exportSave(btn) {
  const keys = {};
  for (const k of SAVE_KEYS) { const v = saveRead(k); if (v !== null) keys[k] = v; }
  if (!keys['pt-settings']) keys['pt-settings'] = JSON.stringify(SETTINGS);
  offerFile(`@GAME_FILE@-save-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({format: 'pickup-trial-save', v: 2, date: new Date().toISOString(), keys}), btn, 'Save exported');
}
// Reading one back: it has to be ours, with only our keys, each a string that parses (the lesson count a number)
let SET_IMPORT = null;   // a checked save waiting for the player to confirm
// (saveCheck is also what an online save goes through, 299: only our keys, and only text of the right kind)
function saveCheck(from) {
  const keys = {};
  for (const k of SAVE_KEYS) if (Object.prototype.hasOwnProperty.call(from, k)) {
    const v = from[k];
    if (typeof v !== 'string' || v.length > 5e6) throw new Error('This save file is damaged.');
    if (k === 'pt-lessons') { if (!/^\d{1,2}$/.test(v)) throw new Error('This save file is damaged.'); }
    else JSON.parse(v);
    keys[k] = v;
  }
  return keys;
}
function readSave(text) {
  const o = JSON.parse(text);
  if (!o || o.format !== 'pickup-trial-save' || typeof o.keys !== 'object') throw new Error('That is not a @GAME@ save file.');
  const keys = saveCheck(o.keys);
  if (!Object.keys(keys).length) throw new Error('This save file is empty.');
  let money = null; try { money = keys['pt-story3d'] ? JSON.parse(keys['pt-story3d']).money : null; } catch (e) {}
  // (files from before version 2 never held the story: loading one leaves the story here alone)
  return {keys, story: 'pt-story3d' in keys || o.v >= 2, date: typeof o.date === 'string' ? o.date.slice(0, 10) : '', money};
}
function importSave() {
  try { saveReplace(SAVE_KEYS.filter(k => (k !== 'pt-story3d' || SET_IMPORT.story) && (!['pt-book', 'pt-daily'].includes(k) || k in SET_IMPORT.keys)), SET_IMPORT.keys); }
  catch (e) { SET_IMPORT = {error: 'This browser would not store the save (storage may be blocked here).'}; renderSettings(); return; }
  location.reload();   // start afresh from the loaded save
}
let SET_TAB = 'graphics';
const setRow = (name, note, ctl, cls = '') => `<div class="set-row${cls}"><div><b>${name}</b><small>${note}</small></div><div class="set-ctl">${ctl}</div></div>`;
const setGroup = (name, body, btn = '') => `<section><div class="set-h"><h2>${name}</h2>${btn}</div>${body}</section>`;
const setButton = (attr, label, cls = '') => `<button type="button" class="set-btn${cls}" ${attr}>${label}</button>`;
function settingRow(r) {
  const v = settingValue(r.key), why = r.needs ? r.needs() : '', dis = why ? ' disabled' : '';
  return setRow(r.name, why || kt(r.note), r.slide
    ? `<input type="range" data-slide="${r.key}" aria-label="${r.name}" min="${r.slide[0]}" max="${r.slide[1]}" step="${r.slide[2]}" value="${v}"><b data-slidev="${r.key}">${v}%</b>`
    : `<div class="seg" role="group" aria-label="${r.name}">${r.opts.map(([o, name]) => `<button type="button" data-set="${r.key}:${o}" aria-pressed="${v === o}"${v === o ? ' class="on"' : ''}${dis}>${name}</button>`).join('')}</div>`, why ? ' off' : '');
}
// The keys: click one, then press the new key for it
function bindGroups() {
  const row = id => {
    const [, label, def] = ACTIONS.find(a => a[0] === id), on = SET_CAPTURE === id, moved = bindOf(id) !== def;
    return `<div class="set-bind"><span>${label}</span><button type="button" data-bind="${id}" class="set-btn${on ? ' on' : ''}">${on ? 'Press a key…' : keyName(bindOf(id)) + (moved ? ' *' : '')}</button></div>`;
  };
  return `<p class="set-note">Click a key, then press the one you want instead (Esc cancels). If it is already in use, the two swap. A * marks a key you changed.
      The arrow keys, C (clutch) and Enter (start) also work; Esc, \` and Backspace are fixed.</p>` +
    BIND_GROUPS.map(([name, ids]) => `<div class="lbl">${name}</div><div class="set-binds">${ids.map(row).join('')}</div>`).join('');
}
// Save data: export to a file, import from one, reset the story; the last two ask once more before they replace anything
function dataGroups() {
  const I = SET_IMPORT, ask = I && I.keys, err = I && I.error;
  return setGroup('Backup',
    setRow('Export your save', 'Your story, career, lessons, Collection Book, settings and Test Track setups in one file.', setButton('data-save="export"', 'Export save')) +
    (ask ? setRow(`Load this save${I.date ? ' from ' + I.date : ''}?`, `${I.money !== null && I.money !== undefined ? 'Its story has ' + fmt$(I.money) + ' in the bank. ' : ''}It replaces what is saved here, and the game restarts.`,
        setButton('data-save="no"', 'Cancel') + setButton('data-save="yes"', 'Yes, load it', ' danger'), ' ask')
      : setRow('Import a save', err ? err : 'Load a file exported from this game, here or on another computer.', setButton('data-save="pick"', 'Import save…'), err ? ' ask' : ''))) +
    setGroup('Story', storyResetRow()) + onlineRows();   // (299-online-profile.js)
}
function storyResetRow() {
  const kept = 'Settings, favorites, Test Track setups and driving lessons are kept.';
  if (saveRead(S3_KEY) === null) return setRow('Reset story', 'There is no story to reset yet.', setButton('data-reset="ask" disabled', 'Reset story…'), ' off');
  // (without dev mode, what the story unlocked for the Test Track is in the story's save and goes with it)
  return SET_RESET
    ? setRow('Reset the story?', `Your story money, cars, garages, race results and progress will be lost for good.${DEV ? '' : ' Test Track cars and parts the story unlocked will lock again.'} ${kept}`,
      setButton('data-reset="no"', 'Cancel') + setButton('data-reset="yes"', 'Yes, reset story', ' danger'), ' ask')
    : setRow('Reset story', `Start the story over from the beginning. ${kept}`, setButton('data-reset="ask"', 'Reset story…'));
}
// Wipe the story's save (and only that) and go to the title, which then offers a new story. Leaving for the title comes
// first: it saves a story that is being played and lets go of it, so nothing is left to write the old one back
function resetStory() {
  closeSettings();
  if (TC.menu) tcMenu(false);   // (the phone's menu, if Settings was opened from it)
  if (GW.on) gwExit('none');
  showTitle();
  SM3.race = null; EVT = null;   // (a story race that was under way)
  saveDrop(S3_KEY);
  homeRender();
}
function renderSettings() {
  // The rows are written afresh, so the button that had the keyboard's focus gets it back
  const was = document.activeElement, at = was && was.closest('#settings') && ['set', 'bind', 'save', 'reset', 'tab', 'padbind', 'pad'].find(k => was.dataset[k]);
  const sel = at && `[data-${at}="${was.dataset[at]}"]`, T = SET_TABS.find(x => x.id === SET_TAB);
  $('setNav').innerHTML = SET_TABS.map(x => `<button type="button" data-tab="${x.id}" aria-pressed="${x === T}"${x === T ? ' class="on"' : ''}>${x.name}</button>`).join('');
  $('setRows').innerHTML = T.id === 'data' ? dataGroups() : T.groups.map(([name, rows, reset]) =>
    setGroup(name, typeof rows === 'function' ? rows() : rows ? rows.map(settingRow).join('') : bindGroups(), reset ? setButton(`data-bind="reset-${reset}"`, 'Reset') : '')).join('') +
    (T.id === 'radio' ? radioGroups() : '');
  if (sel) { const b = $('settings').querySelector(sel); if (b) b.focus({preventScroll: true}); }
}
let SET_RESET = false;
function applySetting(key, v) {
  if (key === 'units') { if (UNITS !== v) toggleUnits(); }
  else if (key === 'cockpit') { SETTINGS.cockpit = v === '2d' ? '2d' : '3d'; if (v !== '2d') SETTINGS.quality = v.slice(3); }
  else if (key === 'sway' || key === 'tips') SETTINGS[key] = v === 'on';
  else if (key === 'music') { SETTINGS.music = v === 'on'; setMusic(SETTINGS.music ? musicHere() : null); }
  else if (key === 'gfx') { setGraphics(v); renderSettings(); return; }
  else SETTINGS[key] = v;
  if (key === 'touch') { touchApply(); resize(); }
  if (key === 'pixel') resize();   // the pixel filter changes the drawing resolution
  saveSettings(); renderSettings();
}
// Graphics, Full or Low (LOWG): applied at once. The resolution changes, and the WebGL context is made again, since
// whether its edges are smoothed can only be chosen when it is made (glReset); everything else reads LOWG() as it draws
function setGraphics(v) {
  const was = SETTINGS.gfx;
  SETTINGS.gfx = v === 'low' ? 'low' : 'full';
  if (SETTINGS.gfx !== was) { resize(); glReset(); }
  saveSettings(); gfxLabel();
}
const gfxLabel = () => { $('gfxBtn').textContent = 'Graphics: ' + (LOWG() ? 'Low' : 'Full'); };
$('gfxBtn').addEventListener('click', () => { setGraphics(LOWG() ? 'full' : 'low'); if (!$('settings').hidden) renderSettings(); });
gfxLabel();
function openSettings() { renderSettings(); $('settings').hidden = false; $('setRows').scrollTop = 0; }
function closeSettings() { $('settings').hidden = true; SET_RESET = false; SET_CAPTURE = null; SET_IMPORT = null; PAD.cap = null; refreshKeyTexts(); if (!$('title').hidden) homeRender(); }
// Labels and card texts already on the page that name keys, brought up to date with the controls
function refreshKeyTexts(light) {
  document.querySelectorAll('.k-fs').forEach(x => { x.textContent = keyLabel('fs'); });
  document.querySelectorAll('.k-x').forEach(x => { x.textContent = keyLabel('x'); });
  document.querySelectorAll('.k-stats').forEach(x => { x.textContent = keyLabel('stats'); });
  if (touchOn()) $('fsBtn').textContent = 'Full screen';
  else if (!FS_BLOCKED) $('fsBtn').textContent = document.fullscreenElement ? `Exit full screen (${keyLabel('fs')})` : `Full screen (${keyLabel('fs')})`;
  for (const [id, car] of Object.entries(CARS)) { const ul = $('spec-' + id); if (ul) ul.innerHTML = car.specs.map(s => `<li>${kt(s)}</li>`).join(''); }
  document.querySelectorAll('#garage .car-card').forEach(card => { const b = card.querySelector('.car-blurb'), C = CARS[(card.querySelector('[data-car]') || {}).dataset?.car]; if (b && C && C.blurb) b.textContent = kt(C.blurb); });
  // (the mods panels only while the garage is up: showGarage builds them every time it opens, so at load they wait)
  if (!light && typeof buildModLists === 'function' && !$('garage').hidden) buildModLists();   // (light: only which controls are in use has changed)
}
$('setBtn').addEventListener('click', openSettings);
// "Download the game" on the title screen, wherever the game is on a website: the whole game as one HTML file.
// On the claude.ai artifact it goes through the site's own save prompt; on its own page (GitHub Pages) it is a plain
// download; embedded in someone else's site (where downloads are usually blocked) it opens the game's own page in a new
// tab, which starts the download (#download). Opened as a plain file there is nothing to offer, so it stays hidden
function downloadGame(btn) {
  const url = URL.createObjectURL(new Blob([SOURCE_HTML], {type: 'text/html'}));
  const a = document.createElement('a'); a.href = url; a.download = '@GAME_FILE@.html'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  if (btn) btn.textContent = 'Downloaded';
}
if (SOURCE_HTML && /^https?:$/.test(location.protocol)) {
  const b = $('dlBtn'), embedded = window.top !== window;
  const plain = () => { b.style.display = '';
    b.addEventListener('click', () => { if (embedded) window.open(PLAY_URL + '#download', '_blank', 'noopener'); else downloadGame(b); }); };
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(dl => {
    if (!dl) return;
    b.style.display = '';
    b.addEventListener('click', async () => {
      try { await dl.save({filename: '@GAME_FILE@.html', data: SOURCE_HTML}); b.textContent = 'Downloaded'; }
      catch (e) { b.textContent = e && e.code === 'declined' ? 'Download the game' : e && e.code === 'rate_limited' ? 'One moment, try again' : 'Download not available here'; }
    });
  }).catch(() => {});
  else plain();
  // Sent here from an embedded copy: start the download, once
  if (!embedded && location.hash === '#download') { history.replaceState(null, '', location.pathname + location.search); setTimeout(() => downloadGame(b), 400); }
}
$('setDone').addEventListener('click', closeSettings);
$('saveFile').addEventListener('change', e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (f.size > 2e7) { SET_IMPORT = {error: 'That file is too big to be a save.'}; renderSettings(); return; }
  f.text().then(t => { SET_IMPORT = readSave(t); renderSettings(); })
    .catch(err => { SET_IMPORT = {error: err instanceof SyntaxError ? 'That file could not be read as a save.' : err.message}; renderSettings(); });
});
$('settings').addEventListener('click', e => {
  const tb = e.target.closest('[data-tab]');
  if (tb) { SET_TAB = tb.dataset.tab; SET_RESET = false; SET_CAPTURE = null; SET_IMPORT = null; renderSettings(); $('setRows').scrollTop = 0; return; }
  const sv = e.target.closest('[data-save]');
  if (sv) {
    const v = sv.dataset.save;
    if (v === 'export') exportSave(sv);
    else if (v === 'pick') $('saveFile').click();
    else if (v === 'yes' && SET_IMPORT && SET_IMPORT.keys) importSave();
    else { SET_IMPORT = null; renderSettings(); }
    return;
  }
  const bd = e.target.closest('[data-bind]');
  if (bd) {
    const id = bd.dataset.bind; if (id === 'reset-pad') return;   // (the controller's own: 298)
    if (id === 'reset-keys') { SETTINGS.binds = {}; KEYMAP = null; saveSettings(); SET_CAPTURE = null; }
    else if (id === 'reset-speeds') { for (const k of ['thrRate', 'brakeRate', 'clutchRate', 'steerRate']) SETTINGS[k] = 100; saveSettings(); }
    else SET_CAPTURE = SET_CAPTURE === id ? null : id;
    renderSettings(); return;
  }
  const r = e.target.closest('[data-reset]');
  if (r) {
    const v = r.dataset.reset; SET_RESET = v === 'ask';
    if (v === 'yes') return resetStory();
    renderSettings();
    $('settings').querySelector(`[data-reset="${SET_RESET ? 'no' : 'ask'}"]`).focus({preventScroll: true});   // (keys and controllers: on to Cancel, and back)
    return;
  }
  const b = e.target.closest('[data-set]'); if (b) { const [k, v] = b.dataset.set.split(':'); applySetting(k, v); }
});
$('settings').addEventListener('input', e => {
  const sk = e.target.dataset.slide;
  if (!sk) return;
  SETTINGS[sk] = Number(e.target.value); saveSettings();
  $('settings').querySelector(`[data-slidev="${sk}"]`).textContent = SETTINGS[sk] + '%';
  if (sk !== 'volume') return;
  if (AU) AU.master.gain.value = PAUSED ? 0 : 0.8 * SETTINGS.volume / 100 * (coastOn() ? COAST_VOL : 1);
  if (MUS_BUS) MUS_BUS.m.gain.value = 0.22 * SETTINGS.volume / 100 * (MUS_KIND ? MUS_TRACKS[MUS_KIND].gain : 1);
});
addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' && e.target.type === 'text' || e.target.tagName === 'TEXTAREA')) return;   // typing a name
  if (!$('settings').hidden) {
    if (SET_CAPTURE) {   // choosing a key for an action
      e.preventDefault();
      if (e.code !== 'Escape' && !FIXED_KEYS.includes(e.code)) setBind(SET_CAPTURE, e.code);
      SET_CAPTURE = null; renderSettings(); return;
    }
    if (e.code === 'Escape' || e.code === 'Backquote') closeSettings(); return;
  }
  const code = keyMap(e.code);   // the key the player chose, as the default key the game reads
  if (code === 'KeyF' && !e.repeat) { toggleFullscreen(); return; }
  if (!$('title').hidden) return;   // no game keys on the title screen
  if (PAUSED && !$('pause').hidden) { pauseKey(e); return; }
  initAudio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || code !== e.code) e.preventDefault();
  // Esc, or the backtick/tilde key (for browsers where Esc leaves full screen), pauses a drive (292) and
  // carries on again. From a menu, or once the drive is over, it goes to the title.
  if (e.code === 'Escape' || e.code === 'Backquote' || e.key === '`' || e.key === '~') {
    e.preventDefault();
    const inMenu = !$('garage').hidden || !$('lessons').hidden || !$('career').hidden;
    if (e.repeat) return;   // (held to leave full screen: not also out to the title)
    if (PAUSED) { tcMenu(false); return; }   // (the phone's menu, with a keyboard attached)
    if (!inMenu && !S.finished) { showPause(); return; }
    showTitle(); return;
  }
  if (!$('garage').hidden || !$('lessons').hidden || !$('career').hidden) return;
  if (e.repeat) return;
  if (PAUSED) return;   // nothing reaches the car
  KEYS[code] = true;
  if (rollKey(e, code)) return;   // (rolling up to the line: held keys count from GO, 404)
  if (code === 'KeyK' || code === 'KeyJ') {
    const k = code === 'KeyK' ? 'K' : 'J';
    HOLD_WAS[k] = (k === 'K' ? THR_HOLD : CLU_HOLD) !== null;
    HOLD_T0[k] = performance.now();
    if (k === 'K' && THR_HOLD === null) THR_HOLD = S.thr;
    if (k === 'J' && CLU_HOLD === null) CLU_HOLD = S.clutch;
  }
  switch (code) {
    case 'KeyI': case 'Enter': if (S.engineOn) shutOff(); else startEngine(); break;
    case 'Digit1': shift(1); break;
    case 'Digit2': shift(2); break;
    case 'Digit3': shift(3); break;
    case 'Digit4': shift(4); break;
    case 'Digit5': shift(5); break;
    case 'Digit6': shift(6); break;
    case 'Digit7': shift(7); break;
    case 'Digit8': shift(8); break;
    case 'KeyR': shift(-1); break;
    case 'KeyN': shift(0); break;
    case 'KeyE': shiftStep(1); break;
    case 'KeyQ': shiftStep(-1); break;
    // The e-brake: at a standstill or crawling it is the parking brake (press to set, press again to release); pulled on
    // the move it is a handbrake turn, held only while Space is down (it locks the rear wheels: see physics)
    case 'Space':
      if (e.repeat) break;
      if (Math.abs(S.v) > 3 && !S.hand) { S.hand = true; S.handPull = true; }
      else { S.hand = !S.hand; S.handPull = false; log(S.hand ? 'E-brake on.' : 'E-brake off.'); }
      break;
    // H: the Tesla's hop; on Greta it switches her regen mode (the rear motor braking hard to charge) on or off
    case 'KeyH': if (e.repeat) break; if (CFG.partTime) transferKey(); else if (CFG.lowRange) lowRangeKey(); else if (CFG.horse && CFG.horse.biped) { /* Boom: held, it curls him into a ball (horseStride) */ } else if (CFG.rearAssist) { S.regenMode = !S.regenMode; log(S.regenMode ? 'Regen mode: the rear motor slows the car and charges the battery. Any throttle ends it.' : 'Regen mode off.', 'ok'); } else hop(); break;
    case 'KeyL': if (!e.repeat) { lightsKey(); lightsHold(true); } break;
    case 'KeyZ': hornKey(true); break;     // the horn, for as long as it is held (376)
    case 'KeyY': flashKey(); break;
    case 'KeyU': chatKey(); break;         // quick chat, online (381)
    case 'KeyB': if (!e.repeat) radioKeyDown(); break;   // the radio (375): a tap tunes on, a hold switches it off   // headlights on and off (the Celica's pop-ups)
    case 'KeyV': if (S.tip) { S.tipCam = !S.tipCam; break; } VHOLD = {t0: performance.now(), on: false}; break;   // (a tap switches, a hold turns the trackside camera on or off: see vHoldStep)
    case 'KeyG': if (!e.repeat) { SETTINGS.line = SETTINGS.line === 'off' ? 'on' : 'off'; saveSettings(); log(SETTINGS.line === 'off' ? 'Racing line off.' : hasRacingLine() ? 'Racing line on: green flat out, yellow lift, red brake.' : 'Racing line on (not on this map).'); } break;
    case 'KeyO': SETTINGS.xstats = SETTINGS.xstats === 'on' ? 'off' : 'on'; saveSettings(); sfx('switch'); break;   // the extended stats, top left (253 follows the setting)
    case 'KeyM': if (!e.repeat && MAP_KIND === 'world' && WORLD) { WORLD.big = !WORLD.big; sfx('switch'); } break;   // the open world's map, open or closed
    case 'Backspace': if (S.finished) leaveDrive('races'); else showPause(); break;   // (as Esc: the pause screen, with the way out on it; once a drive is over, straight back)
  }
});
addEventListener('keyup', e => {
  const code = keyMap(e.code);
  KEYS[code] = false;
  if (code === 'KeyB') radioKeyUp();
  if (code === 'KeyZ') hornKey(false);
  if (code === 'KeyL') lightsHold(false);
  if (code === 'Space' && S.handPull) { S.hand = false; S.handPull = false; }   // a handbrake turn ends when its key comes up
  // A quick tap of K or J that started while the lock was on releases it
  if (code === 'KeyK' || code === 'KeyJ') {
    const k = code === 'KeyK' ? 'K' : 'J';
    if (HOLD_WAS[k] && performance.now() - HOLD_T0[k] < 250) { if (k === 'K') THR_HOLD = null; else CLU_HOLD = null; }
    HOLD_WAS[k] = false;
  }
});
addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; hornKey(false); });
$('gate').addEventListener('click', e => { if (e.target.dataset.g !== undefined) { initAudio(); shift(Number(e.target.dataset.g)); } });

// Paused: by the pause screen (292), a question on it, or the phone's menu (295)
let PAUSED = false;
function quitRace(dest) { PAUSED = false; if (streetOn()) { srEnd('left'); return leaveDrive(dest); } if (EVT === -2) { s3RaceQuit(dest); if (dest === 'title') showTitle(); return; } if (EVT === -1 && DAILY) dailyOpen(); else if (EVT === -1) showGarage(); else if (RACE !== null || EVT !== null) showCareer('races'); if (dest === 'title') showTitle(); }

