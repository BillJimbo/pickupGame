/* ---------- the Settings menu ---------- */
// Each row is a label and a few choice chips (data-set="key:value"); the volume is a slider. Changes apply at once
// and are saved. The cockpit row sets two settings: 3D or 2D, and how detailed the 3D cab is.
const SET_ROWS = [
  ['units', 'Speed units', '', [['mph', 'mph'], ['kph', 'km/h']]],
  ['cockpit', 'Cockpit view', '3D cabs have real depth and move with the car. Simple drops the small details for speed.', [['3d-full', '3D detailed'], ['3d-simple', '3D simple'], ['2d', 'Classic 2D']]],
  ['sway', 'Head movement', 'In 3D cabs, your head leans in corners and tips forward under braking.', [['on', 'On'], ['off', 'Off']]],
  ['view', 'Start drives in', 'V still switches during a drive.', [['cockpit', 'Cockpit'], ['bumper', 'Bumper camera'], ['chase', 'Chase camera']]],
  ['renderer', 'Renderer', 'WebGL draws the ground on the graphics chip, which is much faster. Classic is the old way: use it if the ground looks wrong or runs slowly on your computer.', [['gl', 'WebGL'], ['classic', 'Classic']]],
  ['gfx', 'Graphics', 'Low is faster on slow machines: it draws at a lower resolution without smoothed edges, with coarser ground, simpler trees and crowds, a shorter view distance, fewer smooth car bodies and less rain, snow and falling leaves. Also on the title screen.', [['full', 'Full'], ['low', 'Low']]],
  ['terrain', 'Classic ground detail', 'Only for the Classic renderer: High draws its ground in finer columns, which is slower.', [['high', 'High'], ['normal', 'Normal']]],
  ['shadows', 'Shadows', 'Real shadows from the sun on the WebGL renderer: trees, buildings, hills and cars cast onto the ground and onto each other, and every car\'s shadow moves with it. Low is cheapest and only near you, for slow machines. Ultra reaches farthest and softens each shadow\'s edge by how high its caster is, sharp where a post meets the ground, soft under a tree.', [['off', 'Off'], ['low', 'Low'], ['high', 'High'], ['ultra', 'Ultra']]],
  ['models', 'Car models', 'Realistic draws every car as a smooth, curved, lit body on the WebGL renderer (yours, rivals, traffic, parked cars, ghosts and online players; the nearest dozen or so, farther ones stay blocks), and the 1991 Celica inside too. Retro keeps every car built from blocks.', [['retro', 'Retro'], ['real', 'Realistic']]],
  ['pixel', 'Pixel filter', 'SNES draws the game at a 16-bit console\'s 224 lines, with big square pixels and its 15-bit colors. It also runs faster.', [['off', 'Off'], ['snes', 'SNES']]],
  ['engineSound', 'Engine sound', 'Modeled builds each engine\'s sound from its firing pulses traveling through modeled exhaust and intake pipes. Classic is the older, simpler voice.', [['modeled', 'Modeled'], ['classic', 'Classic']]],
  ['music', 'Title music', '', [['on', 'On'], ['off', 'Off']]],
  ['line', 'Racing line', 'A driving line on the road ahead, like Gran Turismo\'s: green to stay flat out, yellow to lift and coast, red to brake. It follows your car and your speed. {k:line} switches it during a drive.', [['on', 'On'], ['off', 'Off']]],
  ['tips', 'Pop-up tips', 'The hints and notes that pop up while you drive. Off still shows warnings about damage and penalties.', [['on', 'On'], ['off', 'Off']]]
];
// How fast the pedals and the steering move when you press the keys, 50% to 200% of standard
const DRIVER_SLIDERS = [
  ['thrRate', 'Throttle speed', 'How quickly the throttle opens and closes.'],
  ['brakeRate', 'Brake speed', 'How quickly the brake goes on and comes off.'],
  ['clutchRate', 'Clutch speed', 'How quickly the clutch pedal travels.'],
  ['steerRate', 'Steering speed', 'How quickly the wheel turns.']
];
function settingValue(key) {
  if (key === 'cockpit') return SETTINGS.cockpit === '2d' ? '2d' : '3d-' + SETTINGS.quality;
  if (key === 'sway' || key === 'music' || key === 'tips') return SETTINGS[key] ? 'on' : 'off';
  if (key === 'shadows') return SETTINGS.shadows || (LOWG() ? 'low' : 'high');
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
  ['lights', 'Headlights on / off', 'KeyL'], ['view', 'Change camera (hold: trackside on / off)', 'KeyV'], ['line', 'Racing line on / off', 'KeyG'], ['map', 'World map (open world)', 'KeyM'], ['enter', 'Go inside (story)', 'KeyT'], ['fs', 'Full screen', 'KeyF'], ['photo', 'Photo mode', 'KeyP']];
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
const SAVE_KEYS = ['pt-career', 'pt-settings', 'pt-lessons', 'pt-mods', 'pt-ttfav'];
function exportSave(btn) {
  const keys = {};
  for (const k of SAVE_KEYS) { try { const v = localStorage.getItem(k); if (v !== null) keys[k] = v; } catch (e) {} }
  if (!keys['pt-settings']) keys['pt-settings'] = JSON.stringify(SETTINGS);
  offerFile(`pickup-trial-save-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({format: 'pickup-trial-save', v: 1, date: new Date().toISOString(), keys}), btn, 'Save exported');
}
// Reading one back: it has to be ours, with only our keys, each a string that parses (the lesson count a number)
let SET_IMPORT = null;   // a checked save waiting for the player to confirm
function readSave(text) {
  const o = JSON.parse(text);
  if (!o || o.format !== 'pickup-trial-save' || typeof o.keys !== 'object') throw new Error('That is not a Pickup Trial save file.');
  const keys = {};
  for (const k of SAVE_KEYS) if (k in o.keys) {
    const v = o.keys[k];
    if (typeof v !== 'string' || v.length > 5e6) throw new Error('This save file is damaged.');
    if (k === 'pt-lessons') { if (!/^\d{1,2}$/.test(v)) throw new Error('This save file is damaged.'); }
    else JSON.parse(v);
    keys[k] = v;
  }
  if (!Object.keys(keys).length) throw new Error('This save file is empty.');
  let money = null; try { money = keys['pt-career'] ? JSON.parse(keys['pt-career']).money : null; } catch (e) {}
  return {keys, date: typeof o.date === 'string' ? o.date.slice(0, 10) : '', money};
}
function importSave() {
  try { for (const k of SAVE_KEYS) localStorage.removeItem(k); for (const [k, v] of Object.entries(SET_IMPORT.keys)) localStorage.setItem(k, v); }
  catch (e) { SET_IMPORT = {error: 'This browser would not store the save (storage may be blocked here).'}; renderSettings(); return; }
  location.reload();   // start afresh from the loaded save
}
function renderSettings() {
  $('setRows').innerHTML = SET_ROWS.map(([key, label, note, opts]) => `<div class="set-row"><span>${label}${note ? `<small>${kt(note)}</small>` : ''}</span>
    <div class="set-chips">${opts.map(([v, name]) => `<button type="button" data-set="${key}:${v}"${settingValue(key) === v ? ' class="on"' : ''}>${name}</button>`).join('')}</div></div>`).join('') +
    `<div class="set-row"><span>Sound volume</span><input type="range" id="setVol" min="0" max="100" step="5" value="${SETTINGS.volume}"></div>` +
    '<div class="lbl" style="margin-top:14px">Driver</div>' +
    DRIVER_SLIDERS.map(([key, label, note]) => `<div class="set-row"><span>${label}<small>${note}</small></span>
      <span><input type="range" data-slide="${key}" min="50" max="200" step="10" value="${SETTINGS[key] || 100}"> <b data-slidev="${key}">${SETTINGS[key] || 100}%</b></span></div>`).join('') +
    // Career: start over, asked twice
    '<div class="lbl" style="margin-top:14px">Career</div>' +
    (SET_RESET ? `<div class="set-row"><span style="color:#e2552f">Start over? Your money, cars, parts, race results and unlocks will all be gone, and the intro plays again.</span>
        <div class="set-chips"><button type="button" data-reset="yes" style="background:#b8231f;color:#fff">Yes, start over</button><button type="button" data-reset="no">Cancel</button></div></div>`
      : `<div class="set-row"><span>New career<small>Wipe the career save and begin again with $0 and the ATC.</small></span>
        <div class="set-chips"><button type="button" data-reset="ask">Start a new career</button></div></div>`) +
    // Save data: export to a file, import from one (asked once more before it replaces anything)
    '<div class="lbl" style="margin-top:14px">Save data</div>' +
    `<div class="set-row"><span>Export your save<small>Your career, lessons, settings and Test Track setups, as one file. Keep it as a backup, or import it on another browser or computer.</small></span>
      <div class="set-chips"><button type="button" data-save="export">Export save</button></div></div>` +
    (SET_IMPORT && SET_IMPORT.keys ? `<div class="set-row"><span style="color:#e2552f">Load this save${SET_IMPORT.date ? ' from ' + SET_IMPORT.date : ''}${SET_IMPORT.money !== null && SET_IMPORT.money !== undefined ? ' (' + fmt$(SET_IMPORT.money) + ' in the bank)' : ''}? It replaces everything saved here, and the game restarts.</span>
        <div class="set-chips"><button type="button" data-save="yes" style="background:#b8231f;color:#fff">Yes, load it</button><button type="button" data-save="no">Cancel</button></div></div>`
      : `<div class="set-row"><span>Import a save${SET_IMPORT && SET_IMPORT.error ? `<small style="color:#e2552f">${SET_IMPORT.error}</small>` : '<small>Load a save file exported from this game.</small>'}</span>
        <div class="set-chips"><button type="button" data-save="pick">Import save…</button></div></div>`) +
    // Controls: click an action, then press its new key
    '<div class="lbl" style="margin-top:14px">Controls</div>' +
    '<div class="set-row"><span><small>Click an action, then press the key you want for it (Esc cancels). A key already in use swaps over. The arrow keys, C for the clutch and Enter to start still work too; Esc, ` and Backspace are fixed.</small></span>' +
    `<div class="set-chips"><button type="button" data-bind="reset">Reset controls</button></div></div>` +
    '<div class="set-binds">' + ACTIONS.map(([id, label, def]) => `<div class="set-bind"><span>${label}</span><button type="button" data-bind="${id}"${SET_CAPTURE === id ? ' class="on"' : ''}>${SET_CAPTURE === id ? 'Press a key…' : keyName(bindOf(id))}${bindOf(id) !== def && SET_CAPTURE !== id ? ' *' : ''}</button></div>`).join('') + '</div>';
}
let SET_RESET = false;
function applySetting(key, v) {
  if (key === 'units') { if (UNITS !== v) toggleUnits(); }
  else if (key === 'cockpit') { SETTINGS.cockpit = v === '2d' ? '2d' : '3d'; if (v !== '2d') SETTINGS.quality = v.slice(3); }
  else if (key === 'sway' || key === 'tips') SETTINGS[key] = v === 'on';
  else if (key === 'music') { SETTINGS.music = v === 'on'; setMusic(SETTINGS.music ? musicHere() : null); }
  else if (key === 'gfx') { setGraphics(v); renderSettings(); return; }
  else SETTINGS[key] = v;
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
function openSettings() { renderSettings(); $('settings').hidden = false; }
function closeSettings() { $('settings').hidden = true; SET_RESET = false; SET_CAPTURE = null; SET_IMPORT = null; refreshKeyTexts(); }
// Labels and card texts already on the page that name keys, brought up to date with the controls
function refreshKeyTexts() {
  document.querySelectorAll('.k-fs').forEach(x => { x.textContent = keyLabel('fs'); });
  document.querySelectorAll('.k-x').forEach(x => { x.textContent = keyLabel('x'); });
  if (!FS_BLOCKED) $('fsBtn').textContent = document.fullscreenElement ? `Exit full screen (${keyLabel('fs')})` : `Full screen (${keyLabel('fs')})`;
  for (const [id, car] of Object.entries(CARS)) { const ul = $('spec-' + id); if (ul) ul.innerHTML = car.specs.map(s => `<li>${kt(s)}</li>`).join(''); }
  document.querySelectorAll('#garage .car-card').forEach(card => { const b = card.querySelector('.car-blurb'), C = CARS[(card.querySelector('[data-car]') || {}).dataset?.car]; if (b && C && C.blurb) b.textContent = kt(C.blurb); });
  // (the mods panels only while the garage is up: showGarage builds them every time it opens, so at load they wait)
  if (typeof buildModLists === 'function' && !$('garage').hidden) buildModLists();
}
$('setBtn').addEventListener('click', openSettings);
// "Download the game" on the title screen, wherever the game is on a website: the whole game as one HTML file.
// On the claude.ai artifact it goes through the site's own save prompt; on its own page (GitHub Pages) it is a plain
// download; embedded in someone else's site (where downloads are usually blocked) it opens the game's own page in a new
// tab, which starts the download (#download). Opened as a plain file there is nothing to offer, so it stays hidden
function downloadGame(btn) {
  const url = URL.createObjectURL(new Blob([SOURCE_HTML], {type: 'text/html'}));
  const a = document.createElement('a'); a.href = url; a.download = 'pickup-trial.html'; document.body.appendChild(a); a.click(); a.remove();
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
      try { await dl.save({filename: 'pickup-trial.html', data: SOURCE_HTML}); b.textContent = 'Downloaded'; }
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
  if (bd) { const id = bd.dataset.bind; if (id === 'reset') { SETTINGS.binds = {}; KEYMAP = null; saveSettings(); SET_CAPTURE = null; } else SET_CAPTURE = SET_CAPTURE === id ? null : id; renderSettings(); return; }
  const r = e.target.closest('[data-reset]');
  if (r) { const v = r.dataset.reset; SET_RESET = v === 'ask'; if (v === 'yes') { closeSettings(); newCareer(); } else renderSettings(); return; }
  const b = e.target.closest('[data-set]'); if (b) { const [k, v] = b.dataset.set.split(':'); applySetting(k, v); }
});
$('settings').addEventListener('input', e => {
  const sk = e.target.dataset.slide;
  if (sk) { SETTINGS[sk] = Number(e.target.value); saveSettings(); $('settings').querySelector(`[data-slidev="${sk}"]`).textContent = SETTINGS[sk] + '%'; return; }
  if (e.target.id !== 'setVol') return;
  SETTINGS.volume = Number(e.target.value); saveSettings();
  if (AU) AU.master.gain.value = 0.8 * SETTINGS.volume / 100;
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
  initAudio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code) || code !== e.code) e.preventDefault();
  // Esc, or the backtick/tilde key (for browsers where Esc leaves full screen), heads for the title. During a drive it
  // asks first and pauses; pressing it again while asked leaves. From a menu, or once the drive is over, it just goes.
  if (e.code === 'Escape' || e.code === 'Backquote' || e.key === '`' || e.key === '~') {
    e.preventDefault();
    const inMenu = !$('garage').hidden || !$('lessons').hidden || !$('career').hidden;
    if (PAUSED) { quitRace('title'); return; }
    if (!inMenu && !S.finished && !e.repeat) { askQuitRace('title'); return; }
    showTitle(); return;
  }
  if (!$('garage').hidden || !$('lessons').hidden || !$('career').hidden) return;
  if (e.repeat) return;
  // While the quit prompt is up: Backspace again quits, Enter keeps driving, nothing else reaches the car
  if (PAUSED) { if (e.code === 'Backspace') quitRace('races'); else if (e.code === 'Enter') resumeRace(); return; }
  KEYS[code] = true;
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
    case 'KeyL': if (!e.repeat) lightsKey(); break;   // headlights on and off (the Celica's pop-ups)
    case 'KeyV': if (S.tip) { S.tipCam = !S.tipCam; break; } VHOLD = {t0: performance.now(), on: false}; break;   // (a tap switches, a hold turns the trackside camera on or off: see vHoldStep)
    case 'KeyG': if (!e.repeat) { SETTINGS.line = SETTINGS.line === 'off' ? 'on' : 'off'; saveSettings(); log(SETTINGS.line === 'off' ? 'Racing line off.' : hasRacingLine() ? 'Racing line on: green flat out, yellow lift, red brake.' : 'Racing line on (not on this map).'); } break;
    case 'KeyM': if (!e.repeat && MAP_KIND === 'world' && WORLD) { WORLD.big = !WORLD.big; sfx('switch'); } break;   // the open world's map, open or closed
    case 'Backspace': if (SM3.on && CAREER_CAR && EVT === null) { s3Home(); break; } if (LESSON !== null) showLessons(); else if ((RACE !== null || EVT !== null) && S.started && !S.finished) askQuitRace('races'); else if (CAREER_CAR) showCareer(RACE !== null || EVT !== null ? 'races' : 'garage'); else showGarage(); break;
  }
});
addEventListener('keyup', e => {
  const code = keyMap(e.code);
  KEYS[code] = false;
  if (code === 'Space' && S.handPull) { S.hand = false; S.handPull = false; }   // a handbrake turn ends when its key comes up
  // A quick tap of K or J that started while the lock was on releases it
  if (code === 'KeyK' || code === 'KeyJ') {
    const k = code === 'KeyK' ? 'K' : 'J';
    if (HOLD_WAS[k] && performance.now() - HOLD_T0[k] < 250) { if (k === 'K') THR_HOLD = null; else CLU_HOLD = null; }
    HOLD_WAS[k] = false;
  }
});
addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });
$('gate').addEventListener('click', e => { if (e.target.dataset.g !== undefined) { initAudio(); shift(Number(e.target.dataset.g)); } });

// Leaving a drive part way: the game pauses (the clock stops) and asks first. A pizza run or a race says what you
// lose; any other drive just asks.
let PAUSED = false;
let QUIT_TO = 'races';   // where quitting goes: back to the Races tab (Backspace) or the title (Esc or `)
function askQuitRace(dest) {
  PAUSED = true; QUIT_TO = dest;
  for (const k in KEYS) KEYS[k] = false;
  THR_HOLD = null; CLU_HOLD = null;
  const run = RACE !== null || EVT !== null, again = dest === 'title' ? 'Esc or ` again' : 'Backspace again';
  $('overlay').querySelector('.lbl').textContent = EVT !== null ? RX.ev.series.name : RACE !== null ? "Gino's Pizza"
    : LESSON !== null ? 'Driving School' : CAREER_CAR ? 'Career' : OW || TT_MAP === 'world' ? 'Open World' : 'Test Track';
  showOverlay(run ? 'Quit the race?' : 'Leave this drive?',
    `<p>${run ? `Are you sure you want to quit the race? ${EVT === -1 ? 'This run will not be recorded.' : EVT !== null ? "You'll retire and win nothing." : "The order goes to another driver and Gino won't pay for this run."}`
      : 'Are you sure you want to stop driving and go back to the title screen?'}</p>
    <p class="keys">${again} to ${run ? 'quit' : 'leave'}, Enter to keep driving.</p>
    <button type="button" id="ovKeep" style="background:transparent;color:inherit;border:1px solid var(--line)">Keep driving</button>`,
    run ? 'Quit the race' : 'Leave', () => quitRace(QUIT_TO));
  $('ovKeep').onclick = resumeRace;
}
function resumeRace() { PAUSED = false; $('overlay').hidden = true; }
function quitRace(dest) { PAUSED = false; if (EVT === -2) { s3RaceQuit(dest); if (dest === 'title') showTitle(); return; } if (EVT === -1) showGarage(); else if (RACE !== null || EVT !== null) showCareer('races'); if (dest === 'title') showTitle(); }

