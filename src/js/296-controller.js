/* ---------- game controllers ---------- */
// A gamepad, through the browser's Gamepad API. The sticks and triggers are analog and go in where the touch controls do
// (TOUCH, read by physics); every button presses the key its action is on (padKey), so it runs through the same handlers
// as a keyboard. Menus are in 297, the settings tab in 298. PAD itself is declared in 010, as kt() asks for it early.
// PAD.live: the controller was the last thing used. Only then does it steer, or change what the hints say. Any key or
// click ends it, and a clear press or push of a stick starts it again, so a controller lying on the desk (or one whose stick
// has drifted) never gets in a keyboard's way.
const PAD_N = 17;   // the standard layout: A B X Y LB RB LT RT View Menu L3 R3, the D-pad (up, down, left, right), the logo button
// What each button does in a drive: [action, name, its standard button, where it counts (a button can do one thing in each)]
const PAD_ACTS = [['throttle', 'Gas', 7], ['brake', 'Brake', 6], ['up', 'Shift up', 5], ['down', 'Shift down', 4], ['clutch', 'Clutch (hold)', 2], ['ebrake', 'E-brake', 0],
  ['x', 'Nitrous, thrusters, assist motor', 1], ['enter', 'Get out, go inside (story, stopped)', 1, 'story'], ['view', 'Change camera (hold: trackside)', 3], ['map', 'World map', 8], ['pause', 'Pause', 9],
  ['lights', 'Headlights (hold: flash)', 12], ['crank', 'Start or stop the engine', 13], ['radio', 'Radio (hold: off)', 14], ['h', 'Special ability', 15],
  ['horn', 'Horn', 10], ['chat', 'Quick chat (in an online room)', 11, 'online'], ['line', 'Racing line', 11], ['neutral', 'Neutral', -1], ['rev', 'Reverse', -1], ['photo', 'Photo mode', -1], ['stats', 'Extended stats', -1]]
  .filter(a => a[0] === 'pause' || ACTIONS.some(b => b[0] === a[0]));
const padAct = id => PAD_ACTS.find(a => a[0] === id);
const padBindOf = id => { const b = (SETTINGS.padBinds || {})[id], a = padAct(id); return Number.isInteger(b) ? b : a ? a[2] : -1; };
const PAD_LABELS = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', 'D-pad ↑', 'D-pad ↓', 'D-pad ←', 'D-pad →', 'Guide'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad ↑', 'D-pad ↓', 'D-pad ←', 'D-pad →', 'PS'],
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', 'D-pad ↑', 'D-pad ↓', 'D-pad ←', 'D-pad →', 'Home']};
const padKindOf = id => /054c|playstation|dualshock|dualsense|^wireless controller/i.test(id) ? 'ps' : /057e|nintendo|joy-?con|^pro controller/i.test(id) ? 'nin' : 'xbox';
const padName = b => b < 0 ? 'Not set' : PAD_LABELS[PAD.kind][b] || 'Button ' + b;

// ---- What the hints call things while the controller is in use
// The right stick as a gear lever (Settings): only for a real H gate. The bumpers are then the clutch and the e-brake
const padStickShift = () => SETTINGS.padShift === 'stick' && !!CFG.gate && !CFG.gate.labels && !CFG.auto && !CFG.electric && !CFG.cvt && !CFG.sequential && !CFG.horse && !boxOn();
function padKeyLabel(id) {
  const H = padStickShift(), n = k => padName(padBindOf(k));
  if (H && (id === 'rev' || /^g\d$/.test(id))) return 'the right stick';
  if (H && id === 'neutral') return 'R3';
  if (H && id === 'clutch') return n('down');
  if (H && id === 'ebrake') return n('up');
  if (H && (id === 'up' || id === 'down')) return 'the right stick';
  if (id === 'left') return 'the left stick ←'; if (id === 'right') return 'the left stick →';
  if (id === 'holdThr') return n('throttle'); if (id === 'holdClu') return n('clutch');
  if (/^g\d$/.test(id)) return n('up');
  if ((id === 'rev' || id === 'neutral') && padBindOf(id) < 0) return n('down');
  if (!padAct(id) || padBindOf(id) < 0) return id === 'photo' || id === 'map' ? `${n('pause')} (then ${id === 'map' ? 'World map' : 'Photo mode'})` : keyName(bindOf(id));
  return n(id);
}
// The keys a text names outright (Esc, Backspace, W A S D)
const padText = t => PAD.live ? t.replace(/Esc or Backspace/g, padName(padBindOf('pause'))).replace(/Esc or `/g, padName(1)).replace(/\bBackspace\b/g, padName(padBindOf('pause'))) : t;
// In a room or on foot: the letters of its readouts ("E: drive it out   R: work on it", "Hold E")
const PAD_ROOM = {E: 0, R: 2, C: 3, X: 5};
const padRoom = t => PAD.live && typeof t === 'string' ? padText(t).replace(/(^|\s)([ECXR]): /g, (m, s, k) => s + padName(PAD_ROOM[k]) + ': ').replace(/\b(press|hold) ([ECXR])\b/gi, (m, w, k) => w + ' ' + padName(PAD_ROOM[k]))
  .replace(/Esc: save/, padName(9) + ': save') : t;
function padHelp(html) {   // the line along the bottom of a room
  if (!PAD.live) return html;
  const home = /save and quit/.test(html), q = html.replace(/<b>WASD<\/b> walk/, '<b>Left stick</b> walk').replace(/ · <b>Shift<\/b> run/, '').replace(/<b>click<\/b>, then the mouse( or arrows)? to look/, `<b>right stick</b> look · <b>${padName(7)}</b> run`);
  return q.replace(/<b>([ECXR])<\/b>/g, (m, k) => `<b>${padName(PAD_ROOM[k])}</b>`).replace(/<b>Esc<\/b>/g, `<b>${padName(home ? 9 : 1)}</b>`);
}
// The controls at the start of a drive (showIntro, 260)
function padKeysLine() {
  const H = padStickShift(), k = id => `<b>${padKeyLabel(id)}</b>`;
  return `${k('throttle')} gas · ${k('brake')} brake · <b>left stick</b> steer · ${H ? '<b>right stick</b> gear lever, <b>R3</b> neutral' : `${k('down')} ${k('up')} shift down / up · <b>right stick</b> look`} · ${k('clutch')} clutch · ${k('ebrake')} e-brake · ${k('crank')} start the engine`
    + `${CFG.nosHp ? ` · ${k('x')} nitrous` : ''}${CFG.thrusters ? ` · ${k('x')} air thrusters · ${k('h')} hop (hold to fly)` : ''}${CFG.rearAssist ? ` · ${k('x')} rear motor · ${k('h')} regen mode` : ''}${CFG.partTime || CFG.lowRange ? ` · ${k('h')} low range` : ''}`
    + `${TT_MAP === 'world' ? ` · ${k('map')} world map` : ''} · ${k('lights')} headlights · ${k('radio')} radio · ${k('view')} camera, hold for trackside · ${k('pause')} pause`;
}
// ...and on the pause screen (pauseKeys, 292)
function padPauseKeys() {
  const n = id => padKeyLabel(id), h = CFG.horse;
  if (WK.on) return [['Left stick', 'Walk'], [padName(7), 'Run (hold)'], ['Right stick', 'Look'], [padName(0), 'Get in, go inside'], [padName(8), 'World map']];
  const H = padStickShift(), hand = !CFG.auto && !CFG.electric && !CFG.cvt;
  return [[`${n('throttle')} ${n('brake')}`, h ? 'Go, slow down' : 'Gas, brake'], ['Left stick', 'Steer'], hand && !CFG.autoClutch && !footOn() && [n('clutch'), 'Clutch'],
    H ? ['Right stick', 'Gear lever'] : [`${n('down')} ${n('up')}`, 'Shift down, up'], H ? ['R3', 'Neutral'] : ['Right stick', 'Look around'], [n('crank'), h ? 'Get ready' : 'Start or stop'], [n('ebrake'), 'E-brake'],
    !h && !CFG.noLights && [n('lights'), 'Headlights (hold: flash)'], [n('horn'), 'Horn'], MP && netOn() && [n('chat'), 'Quick chat'], (CFG.nosHp || CFG.thrusters || CFG.rearAssist) && [n('x'), CFG.nosHp ? 'Nitrous (hold)' : CFG.thrusters ? 'Thrusters (hold)' : 'Assist motor (hold)'],
    (CFG.partTime || CFG.lowRange || CFG.rearAssist || CFG.thrusters || h && h.biped) && [n('h'), CFG.partTime ? '2H, 4H, 4L' : CFG.lowRange ? 'Low range' : CFG.rearAssist ? 'Regen mode' : CFG.thrusters ? 'Hop (hold: fly)' : 'Ball (hold)'],
    [n('view'), 'Camera (hold: trackside)'], [n('radio'), 'Radio (hold: off)'], MAP_KIND === 'world' && [n('map'), 'World map'], SM3.on && EVT === null && [n('enter'), 'Get out, go inside (stopped)']].filter(Boolean);
}

// ---- Reading it
// Some pages may not use controllers at all (a frame without permission throws): then PAD.blocked, and nothing else changes
function padList() {
  if (PAD.blocked || !navigator.getGamepads) return [];
  try { return [...(navigator.getGamepads() || [])].filter(g => g && g.connected !== false && g.buttons && g.axes); }
  catch (e) { PAD.blocked = true; return []; }
}
// (a trigger counts as pressed long before its end, so its value is what matters; some buttons only say pressed)
const padVal = b => b.value || (b.pressed ? 1 : 0);
// One raw input by its code: 'b3' a button, 'a2+' half an axis, 'a5:-1:1' an axis from its rest to its end (a trigger, or one
// direction of a D-pad that is an axis)
function padRaw(g, c) {
  if (c[0] === 'b') { const b = g.buttons[+c.slice(1)]; return b ? padVal(b) : 0; }
  const [ax, from, to] = c.slice(1).split(':').map(Number), v = g.axes[ax] || 0;
  if (Math.abs(from) > 1.05) return Math.abs(v - to) < 0.1 ? 1 : 0;   // (a D-pad that rests outside the range: each direction its own value)
  return clamp((v - from) / ((to - from) || 1), 0, 1);
}
// The controller as the standard layout: 17 buttons 0 to 1, and the sticks (left x, left y, right x, right y; down is +)
function padRead(g, M) {
  const map = (SETTINGS.padMaps || {})[g.id], v = new Array(PAD_N).fill(0);
  if (map) {
    for (let i = 0; i < PAD_N; i++) if (map.b[i]) v[i] = padRaw(g, map.b[i]);
    return {v, ax: [0, 1, 2, 3].map(i => { const a = map.a[i]; return a ? clamp((g.axes[a[0]] || 0) * a[1], -1, 1) : 0; })};
  }
  for (let i = 0; i < PAD_N; i++) if (g.buttons[i]) v[i] = padRaw(g, 'b' + i);
  if (g.mapping !== 'standard' && g.axes.length > 9) {   // the usual odd D-pad: one axis, eight values round the clock, resting outside them
    const a = g.axes[9]; if (Math.abs(a) > 1.05) M.hat = true;
    else if (M.hat) { const k = Math.round((a + 1) * 3.5); if (k === 7 || k <= 1) v[12] = 1; if (k >= 1 && k <= 3) v[15] = 1; if (k >= 3 && k <= 5) v[13] = 1; if (k >= 5) v[14] = 1; }
  }
  // (of an unknown one, an axis that rested at its end when first seen is a trigger, not a stick held over)
  if (!M.a0) M.a0 = [...g.axes];
  return {v, ax: [0, 1, 2, 3].map(i => g.mapping !== 'standard' && Math.abs(M.a0[i] || 0) > 0.9 ? 0 : clamp(g.axes[i] || 0, -1, 1))};
}
// A stick past its dead zone, 0 to 1 over the rest of its travel
function padDead(x) { const d = clamp((SETTINGS.padDead ?? 12) / 100, 0.02, 0.6), a = Math.abs(x); return a <= d ? 0 : Math.sign(x) * Math.min(1, (a - d) / (0.96 - d)); }
function padStick(x, y) {   // both ways at once, by how far it is pushed (so a diagonal does not stick to an axis)
  const r = Math.hypot(x, y), k = padDead(r); return r > 0 && k > 0 ? [x / r * k, y / r * k] : [0, 0];
}

// ---- Keys for its buttons
const padCode = k => k[0] === '=' ? k.slice(1) : bindOf(k);
function padKey(k, down) {
  PAD.sending = true;
  try { document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code: padCode(k), key: '', bubbles: true, cancelable: true})); } finally { PAD.sending = false; }
}
const padTap = k => { padKey(k, true); padKey(k, false); };
const padHold = (b, k) => { padKey(k, true); PAD.held.set(b, k); };
function padRelease() {
  for (const k of PAD.held.values()) padKey(k, false);
  PAD.held.clear(); PAD.walk[0] = PAD.walk[1] = 0; PAD.gate = 0;
  if (PAD.ana) { TOUCH.st = TOUCH.thr = TOUCH.brk = TOUCH.clu = 0; PAD.ana = false; }
}
function padSetLive(on) {
  if (PAD.live === on) return;
  if (!on) { padRelease(); for (const M of Object.values(PAD.seen)) M.rest = M.last ? M.last.slice() : null; }
  PAD.live = on; document.body.classList.toggle('pad', on);
  padHintsRefresh();
}
// The hints already on the screen, written again when the last thing used changes
function padHintsRefresh() {
  try {
    refreshKeyTexts(true);
    if (pauseUp() && !PAUSE.ask) { const bs = [...$('pause').querySelectorAll('button')], i = bs.indexOf(document.activeElement); showPause(); const b = $('pause').querySelectorAll('button')[Math.max(0, i)]; if (b) b.focus({preventScroll: true}); }
    if (!$('settings').hidden) renderSettings();
    if (!$('overlay').hidden && OV_RAW && $('ovB').innerHTML === OV_RAW.drawn) { $('ovT').textContent = kt(OV_RAW.title); $('ovB').innerHTML = kt(OV_RAW.html); OV_RAW.drawn = $('ovB').innerHTML; }
    if (GW.on && GW.spec) $('gwHelp').innerHTML = padHelp(GW.spec.help || GW_HELP);
    if (WM.open) WM.el.querySelector('.wm-help').textContent = wmHelpText();
    if (STUDIO && STUDIO.kind === 'photo' && !$('studioUi').hidden) photoPanel();
  } catch (e) { console.error('controller hints:', e); }
}
// A short message over everything, menus too
function padSay(text, ms = 4200) {
  let el = $('padMsg'); if (!el) { el = document.createElement('div'); el.id = 'padMsg'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.classList.add('on'); clearTimeout(PAD.msgT); PAD.msgT = setTimeout(() => el.classList.remove('on'), ms);
}
// The keyboard or the mouse: the game is theirs again (first in line, before the rooms and the map take their keys)
addEventListener('keydown', () => { if (!PAD.sending && !PAD.clicking) padSetLive(false); }, true);
addEventListener('pointerdown', () => { if (!PAD.clicking) padSetLive(false); }, true);
for (const t of ['pointerup', 'keydown']) addEventListener(t, e => { if (e.isTrusted) for (const c of [AU && AU.c, MUS]) if (c && c.state === 'suspended') c.resume().catch(() => {}); }, true);
addEventListener('gamepadconnected', () => { PAD.look = 0; }); addEventListener('gamepaddisconnected', () => { PAD.look = 0; });

// ---- Every frame (from frame, 300)
function padFrame(now) {
  if (PAD.blocked) return;
  try { padStep(now, clamp((now - PAD.t) / 1000, 0, 0.05)); }
  catch (e) { if (!PAD.err) { PAD.err = true; console.error('controller error (the game carries on):', e); } }
  PAD.t = now;
}
function padStep(now, dt) {
  if (!Object.keys(PAD.seen).length && now < PAD.look) return;   // (none here: a look twice a second)
  const L = padList(); PAD.look = now + 500;
  let cur = null;
  for (const g of L) {
    const key = g.index + '|' + g.id; let M = PAD.seen[key];
    if (!M) { M = PAD.seen[key] = {rest: null, last: null, was: new Array(PAD_N).fill(false), here: false}; }
    if (!M.here) {
      M.here = true; const odd = g.mapping !== 'standard' && !(SETTINGS.padMaps || {})[g.id];
      if (!PAD.live) PAD.kind = padKindOf(g.id);
      padSay(odd ? 'Controller connected. Its layout is unknown: if the buttons are wrong, set it up in Settings, Controller.' : `Controller connected. Its buttons are in Settings, Controller.${gearAid() === 'manual' ? ' An auto clutch is in there too.' : ''}`, 5500);
    }
    if (key === PAD.key) cur = g;
    const R = padRead(g, M); M.R = R; const all = [...R.v, ...R.ax];
    if (!M.rest) M.rest = all.slice();
    // A clear press or push, away from where that control has been resting, makes it the one in use
    let woke = false;
    if (!PAD.live || key !== PAD.key) {
      woke = all.some((v, i) => Math.abs(v) > 0.5 && Math.abs(v - M.rest[i]) > 0.5 && !(M.last && Math.abs(M.last[i]) > 0.5 && Math.abs(M.last[i] - M.rest[i]) > 0.5));
      for (let i = 0; i < all.length; i++) M.rest[i] += (all[i] - M.rest[i]) * 0.02;
    }
    if (woke) M.was = M.was.map((q, i) => !!M.last && M.last[i] > 0.5);   // (only what was pressed just now counts as a press)
    M.last = all;
    if (woke && !PAD.wiz) {
      if (PAD.key !== key) padRelease();
      PAD.key = key; PAD.id = g.id; PAD.kind = padKindOf(g.id); PAD.woke = !PAD.live; cur = g;
      if (PAD.live) padHintsRefresh(); else padSetLive(true);
      padSound(now);
    }
  }
  for (const k in PAD.seen) if (!L.some(g => g.index + '|' + g.id === k)) {   // unplugged, or out of battery
    const was = PAD.seen[k].here; delete PAD.seen[k];
    if (was && k === PAD.key) { PAD.key = ''; padGone(); }
  }
  PAD.gp = cur;
  if (PAD.wiz) { padWizStep(L, dt); return; }
  if (!cur || !PAD.live) return;
  const M = PAD.seen[PAD.key], v = M.R.v, ax = M.R.ax, down = [], up = [];
  for (let i = 0; i < PAD_N; i++) { const on = M.was[i] ? v[i] > 0.35 : v[i] > 0.5; if (on !== M.was[i]) (on ? down : up).push(i); M.was[i] = on; }
  for (const b of up) if (PAD.held.has(b)) { const k = PAD.held.get(b); PAD.held.delete(b); padKey(k, false); }
  if (LOAD.on) { padRelease(); return; }   // (no buttons behind a loading screen, 015)
  if (PAD.cap && down.length) { padCaptured(down[0]); return; }
  const mode = padMode();
  if (mode !== PAD.mode) { padRelease(); padMenuLeave(mode); PAD.mode = mode; }
  if (mode === 'drive') padDrive(v, ax, down, dt);
  else if (mode === 'walk' || mode === 'room') padWalkStep(mode, v, ax, down, dt);
  else if (mode === 'roll') { if (down.includes(9)) padTap('=Escape'); else if (down.length) rollSkip(); }   // (a rolling start's film: any button but the menu's skips)
  else if (mode === 'intro') { if (down.includes(0)) padTap('=Space'); else if (down.includes(9)) padTap('=Escape'); }
  else if (mode === 'replay') { if (down.includes(1) || down.includes(9)) padTap('=Escape'); else if (down.length && STUDIO.race) rpWake(); }   // (any other button brings a race replay's bar back)
  else if (mode === 'over') { if (down.includes(0) || down.includes(1) || down.includes(9)) padTap('=Backspace'); }
  else { if (STUDIO && STUDIO.race && down.length) rpWake(); padMenuStep(mode, v, ax, down, dt); }
  PAD.woke = false;
  padRumbleStep(now, mode);
}
// What is on the screen decides what the buttons do
function padMode() {
  if (INTRO) return 'intro';
  const root = PAD.root = padRoot();
  if (root) return root.id === 'wmap' ? 'map' : root.id === 'studioUi' ? 'photo' : 'menu';
  if (STUDIO) return STUDIO.kind === 'photo' ? 'photo' : STUDIO.kind === 'replay' ? 'replay' : 'over';
  if (GW.on) return 'room';
  if (WK.on) return 'walk';
  if (rollFilm()) return 'roll';
  return S.finished ? 'over' : 'drive';
}
function padGone() {
  const driving = PAD.live && canPause() && $('overlay').hidden;
  padSetLive(false); padRelease(); PAD.mode = ''; padMenuLeave('');
  padSay(driving && !MP ? 'Controller disconnected. The game is paused.' : 'Controller disconnected.');
  if (driving && !MP) showPause();   // (never online: the others drive on, and so does the car)
}
// Browsers only start sound after a key or a click on the page: said once, if it is still waiting
function padSound(now) {
  if (PAD.sound) return; PAD.sound = true;
  setTimeout(() => { if (PAD.live && [AU && AU.c, MUS].some(c => c && c.state === 'suspended')) padSay('No sound yet? Click the page or press any key once: the browser waits for that.', 7000); }, 2500);
}

// ---- Driving
// The left stick: fine near the middle (padSens moves the curve, never the full lock at the end). At speed all of the stick's
// travel covers only the angles the tires can use, since a small slip of the thumb would otherwise throw the car off; a
// slide gives the whole lock back at once, to catch it. Settings can turn that off
function padSteer(x) {
  const a = padDead(x); if (!a) return 0;
  let s = Math.sign(a) * Math.pow(Math.abs(a), 1.6 * Math.pow(100 / clamp(SETTINGS.padSens ?? 100, 50, 200), 0.8));
  const v = Math.abs(S.v);
  if (SETTINGS.padSteer !== 'full' && !CFG.trikeTips && !CFG.horse && !S.tip && v > 4) {
    const slide = clamp((Math.abs(Math.atan2(S.vy - CFG.b * S.r, v)) - 0.05) / 0.05, 0, 1);
    const most = clamp((CFG.wb * 9.81 * CFG.muR * 1.05 / (v * v) + (onDirt() ? 0.27 : 0.17)) / 0.5, 0.3, 1);
    s *= most + (1 - most) * slide;
  }
  return s;
}
const padTrig = v => clamp((v - 0.05) / 0.92, 0, 1);
// The action a button stands for right now
function padActFor(b) {
  if (padStickShift()) {
    if (b === 11) return 'neutral';
    if (b === padBindOf('down')) return 'clutch';
    if (b === padBindOf('up')) return 'ebrake';
  }
  if (b === padBindOf('enter') && SM3.on && EVT === null && CAREER_CAR && Math.abs(S.v) < 1.5) return 'enter';
  if (b === padBindOf('chat') && netOn() && MP) return 'chat';
  const a = PAD_ACTS.find(q => !q[3] && padBindOf(q[0]) === b);
  return a ? a[0] : null;
}
function padDrive(v, ax, down, dt) {
  PAD.ana = true;
  if (PAUSED) { TOUCH.st = TOUCH.thr = TOUCH.brk = 0; if (down.includes(1) || down.includes(9)) padTap('=Escape'); return; }
  const at = id => { const b = padBindOf(id); return b < 0 ? 0 : padTrig(v[b]); };
  TOUCH.st = padSteer(ax[0]); TOUCH.thr = at('throttle'); TOUCH.brk = at('brake');
  if (TOUCH.thr > 0.05) THR_HOLD = null;
  down = chatPad(down);   // (quick chat open: the D-pad picks from it, 381)
  for (const b of down) {
    const a = padActFor(b);
    if (a === 'pause') { padTap('=Escape'); return; }
    if (a && a !== 'throttle' && a !== 'brake') padHold(b, a);
  }
  if (padStickShift()) padGate(ax[2], ax[3], dt); else padLook(ax[2], ax[3], dt);
}
// The right stick turns your head, and lets it go back
function padLook(x, y, dt) {
  if (!lookDriving() || !lookOk()) return;
  const [a, b] = padStick(x, y), k = 1 - Math.exp(-dt / 0.09);
  if (!a && !b) { if (PAD.looking) { LOOK.stick = true; PAD.looking = false; } return; }   // (let go: back sooner than after the mouse)
  PAD.looking = true; LOOK.idle = 0;
  const lim = VIEW === 'cockpit' ? 2.2 : Math.PI, up = SETTINGS.padInvert === 'on' ? b : -b;
  LOOK.yaw += (a * lim - LOOK.yaw) * k; const [dn, hi] = pitchLim(); LOOK.pitch += ((up > 0 ? up * hi : -up * dn) - LOOK.pitch) * k;
}
// The right stick as the lever: a push toward a gear's place in the gate selects it, and the lever stays there when the
// stick springs back. The place has to hold still a moment, so a flick across the gate does not catch the gear beside it
function padGate(x, y, dt) {
  const r = Math.hypot(x, y), G = CFG.gate.slots;
  if (r < 0.4) { PAD.gate = 0; PAD.gateG = null; return; }
  if (PAD.gate < 0 || r < 0.65 || Math.abs(y) < 0.4) return;
  const cols = [...new Set(Object.keys(G).filter(g => g !== '0').map(g => G[g][0]))].sort((a, b) => a - b), ys = Object.values(G).map(p => p[1]), mid = (Math.min(...ys) + Math.max(...ys)) / 2;
  const col = cols[Math.round(clamp((x / 0.68 + 1) / 2, 0, 1) * (cols.length - 1))];
  const g = Object.keys(G).find(k => k !== '0' && G[k][0] === col && (G[k][1] < mid) === (y < 0));
  if (g === undefined || g !== PAD.gateG) { PAD.gateG = g === undefined ? null : g; PAD.gate = 0; return; }
  PAD.gate += dt;
  if (PAD.gate > 0.045) { PAD.gate = -1; padTap(g === '-1' ? 'rev' : 'g' + g); }
}

// ---- On foot, outside and in the rooms
// The steps are analog (padPace, asked by wkStep and gwMove); looking turns the head directly
function padPace(fwd, side) {
  const w = PAD.walk; if (!w[0] && !w[1]) return [fwd, side, 1];
  return [-w[1], w[0], Math.min(1, Math.hypot(w[0], w[1]))];
}
function padWalkStep(mode, v, ax, down, dt) {
  if (mode === 'room' && mgOn()) { PAD.walk[0] = PAD.walk[1] = 0; return mgPad(v, ax, down, dt); }   // (a mechanic game)
  if (PAUSED) { PAD.walk[0] = PAD.walk[1] = 0; return; }
  [PAD.walk[0], PAD.walk[1]] = padStick(ax[0], ax[1]);
  const [a, b] = padStick(ax[2], ax[3]), k = (SETTINGS.padLook ?? 100) / 100 * dt, sq = q => q * (0.35 + 0.65 * Math.abs(q)), W = mode === 'room' ? GW : WK;
  W.yaw += sq(a) * 2.7 * k; W.pitch = clamp(W.pitch + sq(b) * (SETTINGS.padInvert === 'on' ? 1 : -1) * 2.7 * k, ...pitchLim(mode === 'room'));
  for (const q of down) {
    if (q === 0) padHold(q, '=KeyE');
    else if (q === 7 || q === 10) padHold(q, '=ShiftLeft');
    else if (q === 9) { padTap('=Escape'); return; }
    else if (mode === 'room') {
      if (q === 2) padHold(q, '=KeyR'); else if (q === 3) padHold(q, '=KeyC'); else if (q === 5) padHold(q, '=KeyX'); else if (q === 8 && SM3.on) { padTap('photo'); return; }   // (photograph the car you look at)
      else if (q === 1) { if (/save and quit/.test((GW.spec && GW.spec.help) || '')) { GW.msg = `${padName(9)} saves and quits. The door is the way out.`; GW.msgT = 3; } else { padTap('=Escape'); return; } }
    } else if (q === 8) { padTap('map'); return; }
    else if (q === 2) padHold(q, '=KeyE');
  }
}

// ---- Rumble: subtle, and never where the browser or the controller has none
function padBuzz(strong, weak, ms) {
  if (SETTINGS.padRumble === 'off' || !PAD.live || !PAD.gp) return;
  try {
    const g = PAD.gp, m = g.vibrationActuator, h = g.hapticActuators && g.hapticActuators[0];
    const p = m && m.playEffect ? m.playEffect('dual-rumble', {startDelay: 0, duration: ms, strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1)}) : h && h.pulse ? h.pulse(clamp(Math.max(strong, weak), 0, 1), ms) : null;
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
// A knock (from damageBody, 080): amount as the body damage it did
function padBump(amount, sp) { const k = clamp(Math.max(amount / 12, (sp || 0) / 18), 0.15, 0.9); if (k > PAD.bump) PAD.bump = k; }
function padRumbleStep(now, mode) {
  if (mode !== 'drive' || PAUSED || S.finished) { PAD.bump = 0; PAD.grinds = S.grinds; return; }
  if (PAD.bump) { padBuzz(PAD.bump, PAD.bump * 0.6, 140 + 160 * PAD.bump); PAD.bump = 0; PAD.buzzT = now + 160; return; }
  if (S.grinds > PAD.grinds) { PAD.grinds = S.grinds; padBuzz(0.45, 0.5, 130); PAD.buzzT = now + 130; return; }
  PAD.grinds = S.grinds;
  if (now < PAD.buzzT) return;
  let s = 0, w = 0; const v = Math.abs(S.v), up = S.hz > 0.02;
  if (S.grinding) { s = 0.12; w = 0.35; }
  if (!up && !CFG.horse && S.engineOn) { const spin = Math.abs(S.ww - S.v); if (spin > 3) w = Math.max(w, Math.min(0.3, 0.08 + (spin - 3) / 45)); }
  if (!up && v > 4) {
    if (S.off) w = Math.max(w, Math.min(0.22, 0.05 + v / 180));
    const T = 0.75, lx = -Math.sin(S.h) * T, ly = Math.cos(S.h) * T;   // (a curb under either side of the car)
    if (isRaceway() && [1, -1].some(k => padCurb(S.x + lx * k, S.y + ly * k))) { s = Math.max(s, 0.22); w = Math.max(w, 0.25); }
  }
  if (s || w) { padBuzz(s, w, 120); PAD.buzzT = now + 95; }
}
function padCurb(x, y) { const Q = RACEWAYS[MAP_KIND], L = rwLook(x, y), a = Math.abs(L.o); return a > Q.rw && a < Q.rw + 1 && !!(rwEdge(Q.B, L.o, L.u) & 1); }
