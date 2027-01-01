/* ---------- the story's clock in its menus ---------- */
// The clock (408) runs on while you are in a menu of the story's own (2026-12-31, the user: "add time passing when in menus (not
// pause menu)"): the garage computer, the workbench, Bill's pages, the order board at Gino's, a sign-in tent, the storage office and
// the big map. It stands still on the pause screen and its pages (Wait, Rumors, the phone's menu behind the three bars), the
// settings, a loading screen, a cutscene or anybody talking to you, a race's own cards, and in a hidden tab.
// What follows from it:
//   each game minute the clocks, dates and countdowns on the page are written again in place, nothing else (mcTick)
//   news (a place closing, a delivery) comes on a strip that covers no button and takes no click (mcSay)
//   a new day at 6 am draws the page again (mcNewDay), with its scrolling, focus, open sections and photo kept (mcKeep). It waits
//   while a button is held down or a list is open (mcHold), so nothing changes between press and release; and the page takes no
//   click for a moment after, so one meant for what was there before can't buy, bid on or sell what is there now
//   the room behind is made again as you get up, if the day or your tools changed (mcRoomAgain)
const MC = {again: false, askT: 0, min: -1, gate: '', wait: 0, guard: 0, room: '', down: false, upT: -1e9, sayT: 0};
const MC_TURN = (24 + 6) * 60;
const mcBoardUp = () => !!SM3.board && !$('overlay').hidden;
const mcOpen = () => !!SM3.pc || (!!SM3.shop && !$('career').hidden) || mcBoardUp() || WM.open;
// Does the story's clock run now? (408 asks, each frame)
function s3ClockRuns() {
  if (LOAD.on || INTRO || document.hidden || SM3.talk || !$('settings').hidden || !$('intro').hidden) return false;
  if (PAUSED) return WM.open && EVT === null && RACE === null;
  if (!$('overlay').hidden) return !!SM3.board;
  return $('career').hidden || !!SM3.shop;
}

// ---- Hands on something: a button or slider held down (or just let go), a list open
addEventListener('pointerdown', () => { MC.down = true; }, true);
for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, e => { if (t === 'blur' && e.target !== window) return; MC.down = false; MC.upT = performance.now(); }, true);   // (blur: the window's, not a button's)
const mcBusy = () => MC.down || performance.now() - MC.upT < 80 || (document.activeElement || {}).tagName === 'SELECT';
// The clock's next minute: it stops just short of 6 am while your hands are busy, ten seconds at most
function mcHold(m0, m1, dt) {
  if (m1 < MC_TURN || !mcOpen() || !mcBusy() || (MC.wait += dt) > 10) { MC.wait = 0; return m1; }
  return Math.max(m0, MC_TURN - 0.01);
}
addEventListener('click', e => {
  if (performance.now() < MC.guard && e.target.closest && e.target.closest('#s3pc,#career,#overlay')) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);

// ---- Telling you something without moving the page
function mcSay(text, secs = 6) {
  let el = $('s3say');
  if (!el) { el = document.createElement('div'); el.id = 's3say'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = s3HomeSay(text); el.classList.add('on');
  clearTimeout(MC.sayT); MC.sayT = setTimeout(() => el.classList.remove('on'), secs * 1000);
}
function mcTell(text, secs) { if (mcOpen()) mcSay(text, secs + 1); else if (GW.on) { GW.msg = text; GW.msgT = secs; } else log(text); }

// ---- Drawing the page again
const mcSig = e => e.tagName + '#' + e.id + JSON.stringify(e.dataset);
function mcKeep(root, box, draw) {
  const at = document.activeElement, sig = at && root.contains(at) ? mcSig(at) : '', top = box().scrollTop, thumbs = root.querySelector('.mk-thumbs'), left = thumbs ? thumbs.scrollLeft : 0;
  const strips = [...root.querySelectorAll('.cs-tabs,.cc-nav')].map(n => [n.className, n.scrollLeft, n.scrollTop]);
  const det = new Map([...root.querySelectorAll('details')].map(d => [(d.querySelector('summary') || d).textContent, d.open]));
  draw();
  for (const d of root.querySelectorAll('details')) { const o = det.get((d.querySelector('summary') || d).textContent); if (o !== undefined) d.open = o; }
  box().scrollTop = top;
  const th = root.querySelector('.mk-thumbs'); if (th) th.scrollLeft = left;
  for (const [c, x, y] of strips) { const n = root.querySelector('.' + c); if (n) { n.scrollLeft = x; n.scrollTop = y; } }
  const to = sig && [...root.querySelectorAll('button,select,input,summary,[tabindex]')].find(e => !e.disabled && mcSig(e) === sig);
  if (to) to.focus({preventScroll: true, focusVisible: false});
}
function mcDraw(note) {
  MC.again = false; MC.min = -1;
  if (SM3.pc) {
    const el = $('s3pc'), menu = pcMenuUp(), old = el.querySelector('.pc-note');
    mcKeep(el, mkBody, () => s3PcRender(note !== undefined ? note : old ? old.innerHTML : ''));
    if (menu) pcStart(true);
  } else if (SM3.shop && !$('career').hidden) {
    const sh = SM3.shop, car = typeof sh === 'object';
    if (car && !CAREER.cars.includes(sh)) return s3ShopClose();
    mcKeep($('career'), () => $('career'), () => { if (car) { renderCareer('bill'); $('crTitle').textContent = 'Workbench'; } else if (sh === 'lessons') s3LessonsOpen(); else if (SM3.page) SM3.page(); });
  } else if (mcBoardUp() && !s3Closed(SM3.board.at)) mcKeep($('overlay'), () => $('overlay'), SM3.board.again);   // (closed: the old board stays, to be put away)
}
// 6 am with a page up (from s3ClockTick)
function mcNewDay(t) {
  t = t.trim();
  if (!mcOpen()) { if (GW.on) { GW.msg = t; GW.msgT = 7; } else log(t); return; }
  if (SM3.pc && mkSite()) {   // (the ads are new and some auctions have closed: the one you were reading may be gone)
    if (MKP.open && mkOpenIx() < 0) { t += SM3.pc === 'auction' ? ' The auction you were looking at has closed.' : ' The ad you were reading has come down.'; MKP.open = null; MKP.top = 0; mkBody().scrollTop = 0; }
    else if (MKP.open) MKP.list = mkOpenIx();
    if (SM3.pc === 'market') { MKP.top = 0; if (!MKP.open) mkBody().scrollTop = 0; }
    const at = document.activeElement; if (at && at.dataset && at.dataset.i !== undefined) at.blur();   // (never left on the same place in a new list)
  }
  if (SM3.pc) mcDraw(t); else { mcDraw(); mcSay(t, 12); }
  MC.guard = performance.now() + 600;
}

// ---- Each frame the clock runs with a page up
function mcTick() {
  if (!mcOpen()) { MC.min = -1; MC.gate = ''; MC.again = false; return; }
  // pages with buttons that go by opening hours
  const gate = SM3.pc === 'races' ? 'r' + (!!s3Closed('fair') || s3Clock() + 30 >= S3_HOURS.fair[1] * 60) : SM3.shop === 'billwork' ? 'b' + !!s3Closed('bills') : '';
  if (gate && MC.gate[0] === gate[0] && MC.gate !== gate) MC.again = true;
  MC.gate = gate;
  if (!MC.again) MC.askT = performance.now();
  else if (!mcBusy() || performance.now() - MC.askT > 10000) mcDraw();
  const m = Math.floor(s3Clock()); if (m === MC.min) return;
  MC.min = m;
  if (SM3.pc) {
    const el = $('s3pc'), tray = el.querySelector('.pc-tray'), html = pcTray();
    if (tray) { const d = document.createElement('div'); d.innerHTML = html; if (d.firstElementChild.outerHTML !== tray.outerHTML) tray.replaceWith(d.firstElementChild); }
    if (SM3.pc === 'wait') mcWait();
    mcDue(el);
  } else if (SM3.shop) { crDayPut(); $('crMoney').textContent = fmt$(CAREER.money); mcDue($('career')); }
  else if (WM.open) mcMap();
}
function mcDue(el) { for (const s of el.querySelectorAll('[data-due]')) { const t = s3DueText({due: +s.dataset.due}); s.textContent = 'low' in s.dataset ? t.toLowerCase() : t; } }
// The Wait page: its times move on, its buttons stay where they are (unless there is one more or fewer)
function mcWait() {
  const box = mkBody(), d = document.createElement('div'); d.innerHTML = s3HomeSay(s3WaitPage());
  const a = [...box.querySelectorAll('[data-wait]')], b = [...d.querySelectorAll('[data-wait]')];
  if (a.length !== b.length || !a.length) { if (a.length || b.length) MC.again = true; return; }
  a.forEach((q, i) => { q.dataset.wait = b[i].dataset.wait; q.innerHTML = b[i].innerHTML; });
  const p = box.querySelector('.pc-tip'); if (p) p.innerHTML = d.querySelector('.pc-tip').innerHTML;
}
// The big map: the date and time at its head, and when a flatbed would have you there
function mcMap() {
  if (!WM.el) return;
  WM.el.querySelector('.wm-now').textContent = SM3.on ? `${s3Today()} · ${s3TimeText()}` : '';
  const q = WM.el.querySelector('.wm-eta'); if (q && SM3.on) q.textContent = s3TimeText(s3Clock() + +q.dataset.min);
}
// The head of the workbench and Bill's pages: the date and time in the story, the day's number in the older career
function crDayPut() {
  $('crDayN').textContent = SM3.on ? '' : 'Day ';
  $('crDay').textContent = SM3.on ? `${s3Today()} · ${s3TimeText()}` : CAREER.day;
}

// ---- The room behind the computer, as it was when you sat down
const mcRoom = () => `${CAREER.day}|${(CAREER.tools || []).length}`;
function mcRoomAgain() {   // (up from the desk: an auction car has come, or a new tool stands there)
  if (!GW.on || !MC.room || MC.room === mcRoom()) return;
  const p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch}; s3GarAgain(); Object.assign(GW, p); MC.room = mcRoom();
}
