/* ---------- touch controls (phones and tablets) ---------- */
// The same game with its controls on the screen. Steering and the pedals are analog (TOUCH, read by physics); every
// other button presses the key its action is on (tcKey), so it goes through the same handlers as a keyboard and follows
// the Controls settings. What shows depends on where you are (tcMode): driving, on foot or in a room (a thumb stick and
// named buttons), the Studio, a cutscene, or nothing over a menu.
const TC = {mode: '', el: null, held: new Set(), menu: false, tall: false, stick: {}, look: null, acts: '', nudge: 0, sr: 0};
// A key press: an action's own key, or a fixed one ('=KeyE')
const tcCode = k => k[0] === '=' ? k.slice(1) : bindOf(k);
function tcKey(k, down) {
  document.body.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code: tcCode(k), key: '', bubbles: true, cancelable: true}));
  if (down) TC.held.add(k); else TC.held.delete(k);
}
const tcTap = k => { tcKey(k, true); tcKey(k, false); };
// Everything let go (a menu opened, the game changed what is on screen)
function tcRelease() {
  for (const k of [...TC.held]) tcKey(k, false);
  TOUCH.st = TOUCH.thr = TOUCH.brk = TOUCH.clu = 0; TC.stick = {}; TC.look = null;
  if (TC.el) { TC.el.querySelectorAll('.dn').forEach(b => b.classList.remove('dn')); TC.el.querySelectorAll('.tc-ped i').forEach(i => { i.style.height = 0; }); $('tcKnob').style.transform = $('tcStickK').style.transform = ''; }
}
function tcBuild() {
  const el = TC.el = document.createElement('div'); el.id = 'touch'; el.hidden = true;
  const ped = (id, name) => `<div class="tc-ped" id="${id}" data-ped><i></i><span>${name}</span></div>`;
  const btn = (k, name, id = '', cls = '') => `<button type="button" data-k="${k}"${id ? ` id="${id}"` : ''} class="tc-b ${cls}">${name}</button>`;
  el.innerHTML = `
    <button type="button" id="tcMenuB" class="tc-b" aria-label="Menu">☰</button><button type="button" id="tcClose" class="tc-b"></button>
    <div id="tcL"><div class="tc-row">${btn('ebrake', 'E-BRAKE', 'tcHand')}${btn('x', 'BOOST', 'tcX')}${btn('h', 'SPECIAL', 'tcH')}${ped('tcClu', 'CLUTCH')}</div>
      <div id="tcSteer"><b>◀</b><b>▶</b><i id="tcKnob"></i></div>
      <div class="tc-row" id="tcLR">${btn('left', '◀', '', 'big')}${btn('right', '▶', '', 'big')}</div></div>
    <div id="tcMid"><button type="button" class="tc-b go" id="tcStart">START</button>${btn('enter', 'USE', 'tcEnter', 'go')}<div class="tc-row" id="tcSig">${btn('horn', 'HORN', 'tcHorn')}${btn('chat', 'CHAT', 'tcChat')}</div><div id="tcHud"><b id="tcSpd"></b><u><i id="tcRev"></i></u></div></div>
    <div id="tcR"><div id="tcGears">${btn('up', '▲', '', 'gear')}<b id="tcGear">N</b>${btn('down', '▼', '', 'gear')}</div>${ped('tcBrk', 'BRAKE')}${ped('tcThr', 'GAS')}</div>
    <div id="tcStick"><i id="tcStickK"></i></div><div id="tcActs"></div>
    <div id="tcMenu" class="panel" hidden></div>
    <div id="tcTurn" class="panel"><b>Turn your phone sideways</b><span>There is much more road to see, and room for both thumbs.</span><button type="button" id="tcTall">Play upright</button></div>`;
  document.body.appendChild(el);
  // Each finger belongs to the control it landed on, until it lifts
  const own = (node, on, off) => {
    let id = null;
    node.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { node.setPointerCapture(id); } catch (err) {} on(e, true); });
    node.addEventListener('pointermove', e => { if (e.pointerId === id) on(e, false); });
    const up = e => { if (e.pointerId !== id) return; id = null; off(e); };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(t, up);
  };
  el.addEventListener('contextmenu', e => e.preventDefault());
  tcOwnKeys = b => own(b, (e, first) => { if (first) { b.classList.add('dn'); tcKey(b.dataset.k, true); } }, () => { if (b.classList.contains('dn')) { b.classList.remove('dn'); tcKey(b.dataset.k, false); } });
  el.querySelectorAll('[data-k]').forEach(tcOwnKeys);
  // Pedals: the higher your thumb, the further down it goes; the top half is all the way
  for (const [id, key] of [['tcThr', 'thr'], ['tcBrk', 'brk'], ['tcClu', 'clu']]) own($(id), (e, first) => {
    const r = $(id).getBoundingClientRect(), low = key === 'thr' ? 0.35 : 0.2, v = clamp(low + (r.bottom - e.clientY) / (r.height * 0.6) * (1 - low), low, 1);   // (the first third of the gas hardly moves a car)
    TOUCH[key] = v; $(id).firstChild.style.height = v * 100 + '%'; $(id).classList.add('dn');
    if (first && key === 'thr') { initAudio(); if (!S.engineOn && S.cranking <= 0 && (S.gear === 0 || footOn())) startEngine(); }   // (the gas starts the engine)
  }, () => { TOUCH[key] = 0; $(id).firstChild.style.height = 0; $(id).classList.remove('dn'); });
  // Steering: slide from where the thumb lands. Gentle near the middle, full lock at the end
  let x0 = 0;
  own($('tcSteer'), (e, first) => {
    if (first) x0 = e.clientX;
    const reach = $('tcSteer').offsetWidth * 0.36, x = clamp((e.clientX - x0) / reach, -1, 1);
    TOUCH.st = Math.abs(x) < 0.04 ? 0 : Math.sign(x) * Math.pow(Math.abs(x), 1.5); $('tcKnob').style.transform = `translateX(${x * reach}px)`;
  }, () => { TOUCH.st = 0; $('tcKnob').style.transform = ''; });
  // The thumb stick on foot: the walking keys, and running when it is pushed right out
  own($('tcStick'), e => {
    const r = $('tcStick').getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left) / R - 1, y = (e.clientY - r.top) / R - 1;
    const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
    $('tcStickK').style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`;
    tcStickKeys({throttle: y < -0.35, brake: y > 0.35, left: x < -0.35, right: x > 0.35, '=ShiftLeft': d > 0.92});
  }, () => { $('tcStickK').style.transform = ''; tcStickKeys({}); });
  $('tcStart').addEventListener('click', () => { initAudio(); startEngine(); });
  $('tcMenuB').addEventListener('click', () => tcMenu(!TC.menu));
  $('tcClose').addEventListener('click', () => tcTap('=Escape'));
  $('tcTall').addEventListener('click', () => { TC.tall = true; });
  $('tcMenu').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) tcPick(b.dataset.m); });
}
let tcOwnKeys = null;
function tcStickKeys(want) {
  for (const k of ['throttle', 'brake', 'left', 'right', '=ShiftLeft']) if (!!want[k] !== !!TC.stick[k]) { TC.stick[k] = !!want[k]; tcKey(k, !!want[k]); }
}
// The menu behind ☰: everything else a drive has keys for. The game waits while it is open
function tcMenu(open) {
  if (open === TC.menu) return;
  tcRelease(); TC.menu = open; PAUSED = open; $('tcMenu').hidden = !open;
  if (!open) return;
  const story = SM3.on && EVT === null, run = RACE !== null || EVT !== null, fs = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
  const items = [['close', 'Keep driving'], ...(WK.on ? [] : [['view', 'Camera'], ...(CFG.horse || CFG.noLights ? [] : [['lights', S.lightsOn ? 'Lights off' : 'Lights on']]), ...(CFG.horse || CFG.noLights ? [] : [['flash', 'Flash the headlights']]), ['radio', 'Radio: next station'], ['line', SETTINGS.line === 'off' ? 'Racing line on' : 'Racing line off'], ...(ogOn() ? [] : [['photo', 'Photo mode']])]),
    ...(ogLive() ? [['ogre', OG.g === 'tag' ? 'Back to the start (+10 s)' : ogIsCop(ogMine()) ? 'Back to the start' : 'Give up, to the start']] : []),    ...(MAP_KIND === 'world' ? [['map', 'World map']] : []), ...(s3WaitOn() ? [['wait', 'Wait']] : []), ...(bfMenuOn() ? [['rumors', 'Rumors']] : []), ...(fs || FS_BLOCKED ? [['fs', document.fullscreenElement ? 'Leave full screen' : 'Full screen']] : []), ['settings', 'Settings'],
    ['back', story ? 'Back to your unit' : run ? 'Quit the race' : LESSON !== null ? 'Back to the lessons' : CAREER_CAR ? 'Back to the career' : 'Back to the garage'], ['title', 'Title screen']];
  $('tcMenu').innerHTML = items.map(([k, n]) => `<button type="button" data-m="${k}">${n}</button>`).join('');
}
function tcPick(k) {
  if (k === 'settings') { openSettings(); return; }
  tcMenu(false);
  if (k === 'back') { if (S.finished) leaveDrive('races'); else pausePick('back'); }
  else if (k === 'title' || k === 'wait' || k === 'rumors') pausePick(k);
  else if (k === 'fs') toggleFullscreen();
  else if (k === 'ogre') ogRespawn();
  else if (k === 'view') VIEW = cineNow() ? VIEW : VIEW === 'cinema' ? CINE_PREV : VIEW === 'chase' ? 'cockpit' : VIEW === 'cockpit' ? 'bumper' : 'chase', camS = null;
  else if (k !== 'close') tcTap(k);
}
// Settings > Touch controls switched
function touchApply() {
  const on = touchOn();
  document.body.classList.toggle('touch', on);
  if (on && !TC.el) tcBuild();
  if (!on && TC.el) { tcRelease(); TC.el.hidden = true; TC.mode = ''; }
  if (on) $('stats').querySelector('details').open = false;
  refreshKeyTexts();
}
// What the controls should be showing now
function tcMode() {
  if (PAD.live) return 'off';   // (a controller in use: the buttons on the screen wait for a finger)
  if (INTRO) return 'intro';
  if (MAP_KIND === 'world' && WORLD && WORLD.big && !GW.on) return 'off';   // (the big map: a tap closes it)
  if (!$('settings').hidden || !$('overlay').hidden || !$('pause').hidden || !$('s3pc').hidden || !$('career').hidden) return 'off';
  if (GW.on) return 'room';
  if (STUDIO) return STUDIO.kind === 'menu' || STUDIO.race ? 'off' : 'studio';   // (a race replay has its own bar)
  if (SHOWCASE || !$('title').hidden || !$('garage').hidden || !$('lessons').hidden) return 'off';
  if (WK.on) return 'walk';
  if (rollFilm()) return 'off';   // (a tap on the picture skips)
  return S.finished ? 'off' : 'drive';
}
// Every frame: the right controls, and what is written on them
function tcFrame() {
  if (!touchOn()) return;
  if (!TC.el) touchApply();
  const el = TC.el, m = tcMode();
  if (m !== TC.mode) {
    if (TC.menu && m !== 'off') tcMenu(false);
    if (TC.menu && $('settings').hidden) { TC.menu = false; $('tcMenu').hidden = true; }
    tcRelease(); TC.mode = m; el.hidden = m === 'off'; el.className = 'm-' + m; TC.acts = '';
    TC.sr = parseFloat(getComputedStyle(el).paddingRight) || 0;
    if (m === 'drive' && navigator.wakeLock && !TC.lock) navigator.wakeLock.request('screen').then(l => { TC.lock = l; l.addEventListener('release', () => { TC.lock = null; }); }).catch(() => {});
  }
  const show = (id, on) => { const d = on ? '' : 'none', s = $(id).style; if (s.display !== d) s.display = d; };
  const say = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
  if (m === 'off') return;
  const play = m === 'drive' || m === 'walk' || m === 'room';
  show('tcTurn', play && !TC.tall && innerHeight > innerWidth);
  say('tcClose', m === 'intro' ? 'Skip ▸▸' : m === 'studio' ? '✕' : 'Leave');
  if (m === 'room' || m === 'walk') tcActs(m === 'room' ? tcRoomActs() : WK.on && wkPrompt() ? [['=KeyE', wkPrompt().replace(/^E: /, '')]] : []);
  if (m !== 'drive') return;
  const slide = SETTINGS.touchSteer !== 'buttons', stopped = Math.abs(S.v) < 1.5;
  show('tcSteer', slide); show('tcLR', !slide);
  show('tcStart', !S.engineOn && S.cranking <= 0 && !S.dead);
  show('tcEnter', SM3.on && EVT === null && !!CAREER_CAR && stopped);
  if (SM3.on) say('tcEnter', hlDrive() ? 'TRAILER' : s3AtVenue() ? 'RACES' : s3AtGinos() ? 'ORDERS' : s3ZoneHere() ? 'GO IN' : 'GET OUT');
  const x = CFG.nosHp ? ['NITROUS', S.nosLeft] : CFG.thrusters ? ['THRUST', S.airTank] : CFG.rearAssist ? ['ASSIST', S.soc] : null;
  show('tcX', !!x);
  if (x) { say('tcX', x[0]); $('tcX').style.setProperty('--fill', Math.round(clamp(x[1], 0, 1) * 100) + '%'); }
  const h = CFG.partTime ? (!S.fwd ? '2H' : S.low ? '4L' : '4H') : CFG.lowRange ? (S.low ? 'LOW' : 'HIGH') : CFG.horse && CFG.horse.biped ? 'BALL' : CFG.rearAssist ? 'REGEN' : CFG.thrusters ? 'HOP' : null;
  show('tcH', !!h); if (h) say('tcH', h);
  $('tcHand').classList.toggle('on', !!S.hand);
  show('tcChat', MP && netOn());
  // A clutch pedal only when it is yours to work (the driving school, or the aid turned off)
  show('tcClu', !footOn() && !CFG.auto && !CFG.electric && !CFG.autoClutch);
  say('tcGear', S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : CFG.electric || CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : (boxOn() ? 'D' : '') + S.gear);
  show('tcHud', VIEW !== 'cockpit');
  say('tcSpd', fmtSpeed());
  const f = clamp(S.rpm / CFG.gaugeMax, 0, 1); $('tcRev').style.width = f * 100 + '%'; $('tcRev').style.background = S.rpm > (CFG.redZone || CFG.redline) ? 'var(--bad)' : '';
}
// In a room, a button for each key the readout offers for what you are looking at ("E: drive it out   R: work on it")
function tcRoomActs() {
  if (mgOn()) return mgTouchActs();
  const T = GW.target, out = [];
  for (const [t] of GW.lines || []) {
    for (const p of t.matchAll(/(?:^|\s)(?:Hold )?([ECXR]): (.+?)(?=\s{2,}|$)/g)) out.push(['=Key' + p[1], p[2]]);
    const again = /^Press ([ECXR]) again to ([^.]+)/.exec(t); if (again) out.push(['=Key' + again[1], 'Yes, ' + again[2]]);
  }
  if (SM3.on && T && T.car && GW.spec && GW.spec.kind === 'unit') out.push(['photo', 'Photograph it']);   // (409-studio-wall.js)
  return T ? out : [];
}
function tcActs(list) {
  list = list.map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)]);
  const key = JSON.stringify(list); if (key === TC.acts) return;
  // A button being held (working on a car) stays the same one while only its words change
  const box = $('tcActs'), old = [...box.children];
  if (old.length === list.length && old.every((b, i) => b.dataset.k === list[i][0])) old.forEach((b, i) => { b.textContent = list[i][1]; });
  else { for (const b of old) if (b.classList.contains('dn')) tcKey(b.dataset.k, false); box.innerHTML = ''; for (const [k, n] of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tc-b go'; b.dataset.k = k; b.textContent = n; tcOwnKeys(b); box.appendChild(b); } }
  TC.acts = key;
}
// The corner maps' place: under the race panel on a computer; on a phone smaller, beside the panel, so the pedals stay clear
function mapBox(most, share) {
  const chk = $('check');
  if (!touchOn()) { const size = Math.min(most, VW * share); return {size, x0: VW - size - 12, y0: (most === 200 && !ogOn()) || chk.hidden ? 12 : chk.offsetTop + chk.offsetHeight + 8}; }
  const size = Math.min(most, VW * 0.3, VH * 0.29);
  return {size, x0: ((most === 200 && !ogOn()) || chk.hidden || STUDIO ? VW - 12 - TC.sr : chk.getBoundingClientRect().left - 8) - size, y0: 12};
}
// A finger on the picture looks around, as the mouse does (and never captures a pointer)
cv.addEventListener('touchstart', e => { if (touchOn()) e.preventDefault(); }, {passive: false});
cv.addEventListener('pointerdown', e => {
  if (!touchOn() || e.pointerType === 'mouse') return;
  if (MAP_KIND === 'world' && WORLD && WORLD.big && !GW.on) { WORLD.big = false; return; }   // (a tap closes the world map)
  if (!TC.look) TC.look = {id: e.pointerId, x: e.clientX, y: e.clientY};
});
cv.addEventListener('pointermove', e => {
  const L = TC.look; if (!L || e.pointerId !== L.id) return;
  const k = 0.0052, dx = (e.clientX - L.x) * k, dy = (e.clientY - L.y) * k; L.x = e.clientX; L.y = e.clientY;
  if (mgOn()) {}   // (the finger aims: 409-mechanic.js)
  else if (GW.on) { GW.yaw += dx; GW.pitch = clamp(GW.pitch - dy, ...pitchLim(true)); }
  else if (WK.on) { WK.yaw += dx; WK.pitch = clamp(WK.pitch - dy, ...pitchLim()); }
  else if (!STUDIO && lookDriving() && lookOk()) { const lim = VIEW === 'cockpit' ? 2.2 : Math.PI; LOOK.yaw = clamp(LOOK.yaw + dx, -lim, lim); LOOK.pitch = clamp(LOOK.pitch - dy, ...pitchLim()); LOOK.idle = 0; LOOK.stick = false; }
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (TC.look && TC.look.id === e.pointerId) TC.look = null; });
// Phones only allow sound once a finger has lifted, and must fall silent when the page is put away
for (const t of ['pointerup', 'touchend', 'click']) document.addEventListener(t, () => { if (touchOn()) for (const c of [AU && AU.c, MUS]) if (c && c.state !== 'running') c.resume().catch(() => {}); }, true);
document.addEventListener('visibilitychange', () => {
  if (!touchOn()) return;
  if (document.hidden) tcRelease();
  for (const c of [AU && AU.c, MUS]) if (c) (document.hidden ? c.suspend() : c.resume()).catch(() => {});
});
addEventListener('orientationchange', () => { setTimeout(resize, 120); setTimeout(resize, 500); });
