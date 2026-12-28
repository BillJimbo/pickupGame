/* ---------- controller: its settings tab ---------- */
// Settings > Controller: the sticks, rumble, the gear lever, a button for every action, and, for a controller whose
// layout the browser does not know, a step by step set-up (padWiz) that asks for each button in turn. The buttons are kept
// in SETTINGS.padBinds (action -> button of the standard layout) and a layout set up by hand in SETTINGS.padMaps, by the
// controller's id, so both travel with the exported save.
SET_TABS.splice(SET_TABS.findIndex(t => t.id === 'controls') + 1, 0, {id: 'controller', name: 'Controller', groups: [
  ['Your controller', () => padStatusRows()],
  ['Driving', [
    SET_ROW.gears,
    {key: 'padShift', name: 'Shifting', note: 'Right stick: push it like an H-pattern gear lever. The bumpers become the clutch and the e-brake, and pressing the stick is neutral. Manual gearboxes only.', opts: [['bumpers', 'Bumpers'], ['stick', 'Right stick']]},
    {key: 'padSteer', name: 'Steering at speed', note: 'Eased keeps a small push from throwing the car off the road. A slide always gives you the full lock.', opts: [['eased', 'Eased'], ['full', 'Full lock']]}]],
  ['Sticks and rumble', [
    {key: 'padSens', name: 'Steering sensitivity', note: 'Higher turns the wheel more for a small push. All the way is always full lock.', slide: [50, 200, 10]},
    {key: 'padDead', name: 'Dead zone', note: 'Raise it if the car or the view drifts with nobody touching the sticks.', slide: [2, 40, 1]},
    {key: 'padLook', name: 'Look speed', note: 'How fast the right stick turns your head on foot.', slide: [30, 250, 10]},
    {key: 'padInvert', name: 'Invert look', note: 'On: push the right stick up to look down.', opts: ON_OFF},
    {key: 'padRumble', name: 'Rumble', note: 'Wheelspin, curbs, crashes and missed gears. Not every browser has it.', opts: ON_OFF}]],
  ['Buttons', () => padBindRows(), 'pad']]});
for (const [, rows] of SET_TABS.find(t => t.id === 'controller').groups) if (Array.isArray(rows)) for (const r of rows) SET_ROW[r.key] = r;

function padStatusRows() {
  const g = PAD.gp || padList()[0], name = g && g.id.replace(/\s*\(.*$/, '').slice(0, 48), own = g && (SETTINGS.padMaps || {})[g.id];
  if (PAD.blocked) return setRow('Not allowed on this page', `This page is shown inside another site that has not let it use controllers. Play at ${PLAY_URL} instead.`, '', ' off');
  if (!g) return setRow('None found', 'Plug it in or pair it, then press any button on it: browsers keep a controller hidden until then.', '', ' off');
  return setRow(netEsc(name || 'Controller'), own ? 'Using the layout you set up by hand.' : g.mapping === 'standard' ? 'Connected. The browser knows its layout.' : 'Connected, but the browser does not know its layout. If the buttons are wrong, set it up by hand.',
    (own ? setButton('data-pad="forget"', 'Forget layout') : '') + setButton('data-pad="wiz"', 'Set up by hand…'));
}
function padBindRows() {
  return `<p class="set-note">Pick an action, then press the button you want for it. If the button is already in use, the two swap. A * marks one you changed. In menus, ${padName(0)} always selects and ${padName(1)} always goes back.</p><div class="set-binds">`
    + PAD_ACTS.map(([id, name, def]) => `<div class="set-bind"><span>${name}</span><button type="button" data-padbind="${id}" class="set-btn${PAD.cap === id ? ' on' : ''}">${PAD.cap === id ? 'Press a button…' : padName(padBindOf(id)) + (padBindOf(id) !== def ? ' *' : '')}</button></div>`).join('') + '</div>';
}
// A button for an action. One that had it gets the other's; Pause must always have one, or there would be no way out of a drive
function setPadBind(id, b) {
  const old = padBindOf(id), where = padAct(id)[3], other = PAD_ACTS.find(a => a[0] !== id && a[3] === where && padBindOf(a[0]) === b), m = Object.assign({}, SETTINGS.padBinds || {});
  if (other && other[0] === 'pause' && old < 0) { padSay(`${padName(b)} is Pause. Give Pause another button first.`); return; }
  m[id] = b; if (other) m[other[0]] = old;
  for (const a of PAD_ACTS) if (m[a[0]] === a[2]) delete m[a[0]];
  SETTINGS.padBinds = m; saveSettings();
}
function padCaptured(b) { const id = PAD.cap; PAD.cap = null; clearTimeout(PAD.capT); if (b < 16) setPadBind(id, b); renderSettings(); }
$('settings').addEventListener('click', e => {
  const b = e.target.closest('[data-padbind]'), p = e.target.closest('[data-pad]'), r = e.target.closest('[data-bind="reset-pad"]');
  if (r) { SETTINGS.padBinds = {}; Object.assign(SETTINGS, PAD_DEFAULTS); saveSettings(); renderSettings(); }
  else if (b) {
    PAD.cap = PAD.cap === b.dataset.padbind ? null : b.dataset.padbind; clearTimeout(PAD.capT);
    if (PAD.cap) { if (!PAD.live) { const k = Object.keys(PAD.seen)[0]; if (!k) { PAD.cap = null; padSay('Press any button on the controller first, so the browser can see it.'); } } PAD.capT = setTimeout(() => { PAD.cap = null; if (!$('settings').hidden) renderSettings(); }, 6000); }
    renderSettings();
  } else if (p && p.dataset.pad === 'wiz') padWizStart();
  else if (p && p.dataset.pad === 'forget') { const g = PAD.gp || padList()[0]; if (g && SETTINGS.padMaps) { delete SETTINGS.padMaps[g.id]; saveSettings(); } renderSettings(); }
});

// ---- Setting a controller up by hand: each control in turn, whatever the browser calls it
const PAD_WIZ = [['the bottom face button', 'A, or ✕'], ['the right face button', 'B, or ○'], ['the left face button', 'X, or □'], ['the top face button', 'Y, or △'], ['the left bumper', 'LB, L1'], ['the right bumper', 'RB, R1'],
  ['the left trigger, all the way', 'LT, L2'], ['the right trigger, all the way', 'RT, R2'], ['the small button on the left', 'View, Select, Share'], ['the small button on the right', 'Menu, Start, Options'],
  ['the left stick in, like a button', 'L3'], ['the right stick in, like a button', 'R3'], ['the D-pad up'], ['the D-pad down'], ['the D-pad left'], ['the D-pad right'], null,
  ['the left stick to the right'], ['the left stick down, toward you'], ['the right stick to the right'], ['the right stick down, toward you']];
function padWizStart() {
  const g = PAD.gp || padList()[0]; if (!g) { padSay('Press any button on the controller first, so the browser can see it.'); return; }
  padSetLive(false);
  PAD.wiz = {id: g.id, ix: g.index, at: 0, t: 0, base: null, calm: 0, map: {b: new Array(PAD_N).fill(null), a: [null, null, null, null]}, used: []};
  let el = $('padWiz'); if (!el) { el = document.createElement('div'); el.id = 'padWiz'; document.body.appendChild(el); el.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) b.dataset.w === 'skip' ? padWizNext() : padWizEnd(false); }); }
  el.hidden = false; padWizShow();
}
function padWizShow() {
  const W = PAD.wiz, s = PAD_WIZ[W.at], n = PAD_WIZ.length - 1, i = W.at > 16 ? W.at - 1 : W.at;
  $('padWiz').innerHTML = `<div class="pl-card"><div class="lbl">Controller set-up, ${i + 1} of ${n}</div><h2>${W.at > 16 ? 'Push' : 'Press'} ${s[0]}</h2><p>${s[1] ? `Often marked ${s[1]}. ` : ''}No such button? Wait, and it moves on.</p>
    <div class="pz-menu"><button type="button" data-w="skip">Skip this one</button><button type="button" data-w="no">Cancel</button></div><u><i></i></u></div>`;
}
function padWizNext() { const W = PAD.wiz; if (!W) return; do W.at++; while (W.at < PAD_WIZ.length && !PAD_WIZ[W.at]); W.t = 0; W.calm = 0; if (W.at >= PAD_WIZ.length) padWizEnd(true); else padWizShow(); }
function padWizEnd(keep) {
  const W = PAD.wiz; PAD.wiz = null; $('padWiz').hidden = true;
  if (keep && W.map.b.filter(Boolean).length < 4) { keep = false; padSay('Too few buttons were pressed, so nothing was changed.'); }
  if (keep) { SETTINGS.padMaps = Object.assign({}, SETTINGS.padMaps, {[W.id]: W.map}); saveSettings(); padSay('Controller set up. Its layout is saved.'); }
  for (const M of Object.values(PAD.seen)) { M.rest = M.last = null; M.was.fill(false); }
  if (!$('settings').hidden) renderSettings();
}
function padWizStep(L, dt) {
  const W = PAD.wiz, g = L.find(q => q.index === W.ix && q.id === W.id); if (!g) { padWizEnd(false); return; }
  const b = g.buttons.map(padVal), a = [...g.axes];
  W.t += dt; const bar = $('padWiz').querySelector('u i'); if (bar) bar.style.width = clamp(W.t / 10, 0, 1) * 100 + '%';
  // Everything let go first: how it rests is what a press is measured from
  if (!W.base) { W.calm = W.prev && b.every((v, i) => Math.abs(v - W.prev.b[i]) < 0.05) && a.every((v, i) => Math.abs(v - W.prev.a[i]) < 0.05) && b.every(v => v < 0.3) ? W.calm + dt : 0; W.prev = {b, a}; if (W.calm > 0.35) W.base = {b, a}; return; }
  if (W.wait) { if (b.every((v, i) => Math.abs(v - W.base.b[i]) < 0.3) && a.every((v, i) => Math.abs(v - W.base.a[i]) < 0.3)) W.wait = false; else return; }
  let got = null, most = 0.6;
  if (W.at <= 16) b.forEach((v, i) => { if (v - W.base.b[i] > most) { most = v - W.base.b[i]; got = 'b' + i; } });
  if (!got) a.forEach((v, i) => { const d = v - W.base.a[i]; if (Math.abs(d) > most) { most = Math.abs(d); got = W.at > 16 ? [i, Math.sign(d)] : `a${i}:${+W.base.a[i].toFixed(2)}:${Math.abs(W.base.a[i]) > 1.05 ? +v.toFixed(2) : Math.sign(d)}`; } });
  if (got !== null) {
    // (an axis is still on its way: wait until it stops, so the far end is what is kept)
    const now = JSON.stringify(got); if (now !== W.hold || typeof got !== 'string' || got[0] === 'a') { if (now !== W.hold) { W.hold = now; W.holdT = 0; return; } W.holdT += dt; if (W.holdT < 0.08) return; }
    W.hold = ''; if (W.at > 16) W.map.a[W.at - 17] = got; else W.map.b[W.at] = got;
    W.wait = true; padWizNext(); return;
  }
  W.hold = ''; if (W.t > 10) padWizNext();
}
