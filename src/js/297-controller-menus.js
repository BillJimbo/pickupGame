/* ---------- controller: menus, the map and photo mode ---------- */
// Menus work by looking, not by a list of screens: whatever covers the game (padRoot, the topmost layer with buttons in it)
// is searched for its buttons, sliders, lists and boxes (padItems), and the D-pad or the left stick moves a ring to the
// nearest one that way (padMove). A new screen made of ordinary buttons therefore works with nothing added here. A presses
// what the ring is on, B is Esc, the bumpers change tabs (or jump between sections), the triggers turn the page and the
// right stick scrolls. A list opens as a panel of buttons and a text box as an on-screen keyboard, so nothing needs a mouse.
const PAD_HUD = new Set(['stats', 'dash', 'pedals', 'check', 'log', 'bigMsg', 'drift', 'touch', 'gwHelp', 'chatBox', 'ogBar', 'ogBig', 'saveStrip', 'padRing', 'padBar', 'padMsg', 'padWiz']);
const PAD_SEL = 'button,select,textarea,summary,a[href],input:not([type=file]):not([type=hidden]),[role=button],[tabindex="0"]:not(canvas)';
// (what is inside a closed <details> still has a place on the page, so asking for its rectangle is not enough)
const padSeen = el => el.getClientRects().length > 0 && (el.checkVisibility ? el.checkVisibility({visibilityProperty: true}) : getComputedStyle(el).visibility !== 'hidden' && !(el.parentElement.closest('details:not([open])') && el.tagName !== 'SUMMARY'));
function padRoot() {
  let best = null, bz = -1;
  for (const el of document.body.children) {
    if (el.hidden || PAD_HUD.has(el.id) || !/^(DIV|SECTION|DIALOG|MAIN|ASIDE)$/.test(el.tagName)) continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || !el.querySelector(PAD_SEL)) continue;
    const z = parseInt(cs.zIndex) || 0; if (z >= bz) { bz = z; best = el; }
  }
  if (!best) return null;
  // A window open inside it (a dialog over a page) has the buttons to itself
  // (looked for a few times a second: the garage has tens of thousands of elements to search)
  if (PAD.top === best && --PAD.topN > 0 && (!PAD.inner || PAD.inner.isConnected && padSeen(PAD.inner))) return PAD.inner || best;
  PAD.top = best; PAD.topN = 8;
  const inner = [...best.querySelectorAll('[role=dialog],[aria-modal=true],dialog[open]')].filter(d => padSeen(d) && d.querySelector(PAD_SEL)).pop();
  PAD.inner = inner && inner !== best && best.id !== 'pause' ? inner : null;
  return PAD.inner || best;
}
function padItems(root) {
  const L = [...root.querySelectorAll(PAD_SEL)].filter(el => !el.disabled && padSeen(el));
  const strip = $('saveStrip'); if (strip) L.push(...strip.querySelectorAll('button'));
  return L;
}
// The picture of an item, to find it again after its page has been written afresh
const padSign = el => el.tagName + '#' + el.id + JSON.stringify(el.dataset || {}) + (Object.keys(el.dataset || {}).length || el.id ? '' : el.textContent.trim().slice(0, 60));
const padScroller = el => { for (let p = el; p && p !== document.body; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; };
function padSet(el, quiet) {
  PAD.cur = el; if (!el) return;
  PAD.sign = padSign(el); PAD.rect = el.getBoundingClientRect(); PAD.signs[PAD.rootId] = PAD.sign;
  if (!quiet) el.scrollIntoView({block: 'nearest', inline: 'nearest'});
  if (!(el.tagName === 'INPUT' && el.type !== 'range' && el.type !== 'checkbox') && el.tagName !== 'TEXTAREA') el.focus({preventScroll: true});
  // a little room above and below it, so the next thing shows and nothing sticky covers it
  const sc = !quiet && padScroller(el);
  if (sc) { const r = el.getBoundingClientRect(), q = sc.getBoundingClientRect(), t = Math.max(0, q.top), b = Math.min(innerHeight, q.bottom), m = Math.min(70, (b - t) / 5); if (r.height < b - t - 2 * m) { if (r.top < t + m) sc.scrollTop -= t + m - r.top; else if (r.bottom > b - m) sc.scrollTop += r.bottom - b + m; } }
  PAD.rect = el.getBoundingClientRect();
}
// Where to start on a screen: what already has the focus, what the ring was last on there, or the main button
function padFirst(root) {
  const L = padItems(root); if (!L.length) return null;
  const act = document.activeElement; if (act && act !== document.body && L.includes(act) && root.contains(act)) return act;
  const was = PAD.signs[PAD.rootId], b = was && L.find(el => padSign(el) === was); if (b) return b;
  const main = root.querySelector('[data-pad-first],.mode,#ovBtn'); if (main && L.includes(main)) return main;
  const on = L.filter(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  return on.find(el => !/^(Close|Done|Back)\b/.test(el.textContent.trim())) || on[0] || L[0];   // (not on the way out)
}
// The nearest item that way: how far along, plus how far off to the side (which counts for more)
function padNext(from, L, dx, dy) {
  const a = from.getBoundingClientRect ? from.getBoundingClientRect() : from; let best = null, bs = 1e9;
  for (const el of L) {
    if (el === from) continue;
    const b = el.getBoundingClientRect(), cx = (b.left + b.right - a.left - a.right) / 2, cy = (b.top + b.bottom - a.top - a.bottom) / 2;
    let far, gap, off;
    if (dx) { if (cx * dx <= 2) continue; far = dx > 0 ? b.left - a.right : a.left - b.right; gap = Math.max(0, b.top - a.bottom, a.top - b.bottom); off = Math.abs(cy); if (gap > 0 && Math.abs(cy) > Math.abs(cx) * 1.5) continue; }
    else { if (cy * dy <= 2) continue; far = dy > 0 ? b.top - a.bottom : a.top - b.bottom; gap = Math.max(0, b.left - a.right, a.left - b.right); off = Math.abs(cx); if (Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) > Math.min(a.height, b.height) * 0.5) continue; }   // (beside it, not above or below)
    if (far < -Math.min(a.height, b.height, 40)) far = Math.abs(dx ? cx : cy);   // (one inside the other: by their middles)
    const s = Math.max(0, far) + gap * (dx ? 4 : 1.2) + off * (dx ? 0.3 : 0.12);
    if (s < bs) { bs = s; best = el; }
  }
  return best;
}
function padMove(dx, dy) {
  const root = PAD.root, cur = PAD.cur;
  if (cur && dx && cur.tagName === 'INPUT' && cur.type === 'range') { padSlide(cur, dx); return; }
  const L = padItems(root), to = padNext(cur || PAD.rect || root, L, dx, dy);
  if (to) { padSet(to); if (AU) sfx('switch', 0.4); }
  else if (dy) { const s = padScroller(cur || root); if (s) s.scrollBy(0, dy * 120); }
}
function padSlide(el, d) {
  const lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max, st = +el.step || 1, n = Math.max(1, Math.round((hi - lo) / st / 100)) * (PAD.reps > 14 ? 4 : PAD.reps > 6 ? 2 : 1);
  const v = clamp(+el.value + d * st * n, lo, hi); if (v === +el.value) return;
  el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); el._padCh = true;
}
const padSlideDone = el => { if (el && el._padCh) { el._padCh = false; el.dispatchEvent(new Event('change', {bubbles: true})); } };
function padPress() {
  const el = PAD.cur; if (!el) return;
  const act = navigator.userActivation, hand = !act || act.isActive;
  if (el.tagName === 'SELECT') { padListOpen(el); return; }
  if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit)$/.test(el.type)) { padKbOpen(el); return; }
  if (!hand && (el.id === 'fsBtn')) { padSay(`Browsers only open full screen from a key or a click: press ${keyName(bindOf('fs'))}.`); return; }
  PAD.clicking = true; try { el.click(); } finally { PAD.clicking = false; }
}
// Choosing a file is the one thing left that a browser only allows from a real click
document.addEventListener('click', e => { if (PAD.clicking && e.target.type === 'file') padSay('Choosing a file needs the mouse or the keyboard.'); }, true);

// The tabs of a screen: its row of tabs if it has one, or else its sections in turn
function padTabs(root, d) {
  const row = root.id === 'studioUi' ? root.querySelector('.ph-tabs') : [...root.querySelectorAll('.cr-nav,[role=tablist],[data-pad-tabs]')].find(padSeen);
  if (row && (row.classList.contains('cr-nav') || root.id === 'studioUi' || !root.querySelector('section'))) {
    const bs = [...row.querySelectorAll('button')].filter(b => !b.disabled && padSeen(b)), i = bs.findIndex(b => b.classList.contains('on') || b.getAttribute('aria-selected') === 'true');
    if (bs.length) {
      const b = bs[(Math.max(0, i) + d + bs.length) % bs.length], at = padSign(b); PAD.clicking = true; try { b.click(); } finally { PAD.clicking = false; }
      const now = padItems(padRoot() || root).find(el => padSign(el) === at); if (now) padSet(now); return;
    }
  }
  const L = padItems(root), of = el => el.closest('section,.tt-step,#cmStage,.cars,fieldset,.car-fam') || root, groups = [...new Set(L.map(of))], i = groups.indexOf(PAD.cur ? of(PAD.cur) : groups[0]);
  const g = groups[clamp(i + d, 0, groups.length - 1)], to = L.find(el => of(el) === g); if (to) padSet(to);
}
function padPage(d) {
  const s = padScroller(PAD.cur || PAD.root) || [...PAD.root.querySelectorAll('*')].find(p => p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)); if (!s) return;
  const y = PAD.cur ? PAD.cur.getBoundingClientRect() : {left: innerWidth / 2, top: innerHeight / 2}, was = s.scrollTop; s.scrollTop += d * s.clientHeight * 0.8;
  const L = padItems(PAD.root).filter(el => s.contains(el)); let best = null, bd = 1e9;
  for (const el of L) { const r = el.getBoundingClientRect(), k = Math.hypot(r.left - y.left, (r.top - y.top) * 2); if (r.top > 0 && r.bottom < innerHeight && k < bd) { bd = k; best = el; } }
  if (s.scrollTop === was) best = d > 0 ? L[L.length - 1] : L[0];
  if (best) padSet(best);
}
function padBack(root) {
  if (root.id === 'padList' || root.id === 'padKb') { padPopClose(); return; }
  if (root.id === 'title') return;
  if (root.id === 'overlay') { padTap('=Backspace'); return; }
  if (root.id === 'studio' && STUDIO && STUDIO.kind === 'photo') { padTap('=Escape'); return; }
  // a screen with its own Back button goes back a step at a time
  const bs = root.id === 'garage' ? [] : [...root.querySelectorAll('button')].filter(b => !b.disabled && /^((‹ |← )?(Back|Cancel|No)|.*\(Esc\))$/.test(b.textContent.trim()) && padSeen(b)), back = bs.find(b => !/\(Esc\)$/.test(b.textContent.trim())) || bs[0];
  if (back && root.id !== 'pause' && root.id !== 'settings') { PAD.clicking = true; try { back.click(); } finally { PAD.clicking = false; } return; }
  padTap('=Escape');
}
// The D-pad or the left stick as one direction, repeating while it is held, faster after a while
function padDir(v, ax, dt, pad = true, stick = true) {
  let x = 0, y = 0;
  if (pad) { x = (v[15] > 0.5) - (v[14] > 0.5); y = (v[13] > 0.5) - (v[12] > 0.5); }
  if (stick && !x && !y) { const t = PAD.dir ? 0.4 : 0.6; if (Math.abs(ax[0]) > t && Math.abs(ax[0]) > Math.abs(ax[1])) x = Math.sign(ax[0]); else if (Math.abs(ax[1]) > t) y = Math.sign(ax[1]); }
  if (x && y) x = 0;
  const d = x || y ? x + ',' + y : '';
  if (d !== PAD.dir) { PAD.dir = d; PAD.reps = 0; PAD.repT = 0.38; if (!d) padSlideDone(PAD.cur); return d ? [x, y] : null; }
  if (!d) return null;
  PAD.repT -= dt; if (PAD.repT > 0) return null;
  PAD.reps++; PAD.repT = PAD.reps > 10 ? 0.055 : 0.11; return [x, y];
}
function padMenuStep(mode, v, ax, down, dt) {
  const root = PAD.root, id = root ? root.id || root.className : mode;
  if (id !== PAD.rootId) { padSlideDone(PAD.cur); PAD.rootId = id; PAD.cur = null; PAD.dir = ''; }
  if (mode === 'map') { padMapStep(v, ax, down, dt); padRing(true); return; }
  if (mode === 'photo') { padPhotoStep(root, v, ax, down, dt); padRing(!!root); return; }
  if (PAD.went) { const f = PAD.went; PAD.went = null; padFollow(root, f); }
  // what the ring was on has gone (the page was written again): the same thing in the new page, or whatever is nearest
  if (PAD.cur && (!PAD.cur.isConnected || !root.contains(PAD.cur) || !padSeen(PAD.cur) || PAD.cur.disabled)) padRefind(root);
  if (!PAD.cur) { const f = padFirst(root); if (f) padSet(f); }
  const wake = PAD.woke, to = padDir(v, ax, dt);
  padRing(true);
  if (wake && !down.some(b => b === 1 || b === 9)) return;   // (the press that picks the controller up only shows the ring)
  if (to) padMove(to[0], to[1]);
  if (Math.abs(padDead(ax[3])) > 0) { const s = padScroller(PAD.cur || root); if (s) s.scrollTop += padDead(ax[3]) * 1100 * dt; }
  for (const b of down) {
    if (b === 0) { PAD.went = PAD.cur; padPress(); return; }
    if (b === 1) { PAD.went = PAD.cur; padBack(root); return; }
    if (b === 9) { if (root.id === 'padKb') padPopClose(true); else if (root.id === 'pause' || root.id === 'settings') padTap('=Escape'); else if (root.id === 'overlay') padTap('=Escape'); return; }
    if (b === 4 || b === 5) { padTabs(root, b === 4 ? -1 : 1); return; }
    if (b === 6 || b === 7) { padPage(b === 6 ? -1 : 1); return; }
    if (b === 2 && root.id === 'padKb') { padKbKey('del'); return; }
    if (b === 3) { const f = PAD.cur && PAD.cur.closest('.car-card,.car-fam'), s = f && f.querySelector('.tt-fav'); if (s && padSeen(s)) { PAD.clicking = true; try { s.click(); } finally { PAD.clicking = false; } } return; }
  }
}
// A screen that moved the focus itself when something was chosen (the car map does, a step in or a step out) knows
// best where to go on from. A make's list puts it on Back, for the keyboard: the ring starts on the first car instead
function padFollow(root, was) {
  let a = document.activeElement; if (!a || a === document.body || a === was || !root.contains(a)) return;
  if (a.id === 'cmBack') a = [...root.querySelectorAll('.cars button')].find(b => !b.disabled && padSeen(b)) || a;
  if (a !== PAD.cur && padSeen(a) && a.matches(PAD_SEL)) padSet(a);
}
function padRefind(root) {
  const L = padItems(root), same = L.find(el => padSign(el) === PAD.sign); if (same) { padSet(same, true); return; }
  const r = PAD.rect; let best = null, bd = 1e9;
  if (r) for (const el of L) { const q = el.getBoundingClientRect(), d = Math.hypot(q.left - r.left, q.top - r.top); if (d < bd) { bd = d; best = el; } }
  if (best) padSet(best); else PAD.cur = null;
}
// Leaving the menus: nothing keeps the focus (Space on a keyboard would press it), and the ring goes
function padMenuLeave(mode) {
  if (mode === 'menu' || mode === 'map' || mode === 'photo') return;
  padSlideDone(PAD.cur); PAD.cur = null; PAD.rootId = ''; PAD.dir = ''; padRing(false);
  const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur();
}
// The ring round what is chosen, and the line that says what the buttons do here
function padRing(on) {
  let el = $('padRing'), bar = $('padBar');
  if (!el) { if (!on) return; el = document.createElement('div'); el.id = 'padRing'; bar = document.createElement('div'); bar.id = 'padBar'; document.body.append(el, bar); }
  const c = on && PAD.cur && PAD.cur.isConnected ? PAD.cur : null;
  el.hidden = !c; bar.hidden = !on;
  if (c) {
    const r = c.getBoundingClientRect(), s = [r.left - 4, r.top - 4, r.width + 8, r.height + 8].map(Math.round).join();
    if (s !== PAD.ringAt) { PAD.ringAt = s; const [x, y, w, h] = s.split(','); el.style.cssText = `transform:translate(${x}px,${y}px);width:${w}px;height:${h}px`; }
  }
  if (!on) return;
  const same = [PAD.rootId, PAD.sign, !!c, PAD.kind, !!PAD.root].join('|'); if (same === PAD.barAt) return; PAD.barAt = same;
  const id = PAD.rootId, k = b => `<b>${padName(b)}</b>`, t = c && c.tagName, H = [];
  if (id === 'wmap') H.push(`<b>Left stick</b> move`, `${k(6)}${k(7)} zoom`, `${k(0)} ${c ? 'select' : 'choose, again to set'}`, '<b>D-pad</b> buttons and list', `${k(3)} fast travel`, `${k(2)} clear`, `${k(1)} close`);
  else if (PAD.mode === 'photo') H.push('<b>Sticks</b> camera', `${k(6)}${k(7)} distance`, ...(PAD.root ? ['<b>D-pad</b> panel', `${k(0)} select`, `${k(4)}${k(5)} tabs`] : []), `${k(2)} snap`, `${k(3)} ${PAD.root ? 'hide' : 'show'} panel`, `${k(1)} done`);
  else {
    H.push(t === 'INPUT' && c.type === 'range' ? '<b>← →</b> adjust' : `${k(0)} select`); if (id !== 'title') H.push(`${k(1)} ${id === 'pause' ? 'carry on' : 'back'}`);
    if (id === 'padKb') H.push(`${k(2)} delete`, `${k(9)} done`); else if (id !== 'title' && id !== 'pause' && id !== 'overlay' && id !== 'padList' && PAD.root) { const nav = PAD.root.querySelector('.cr-nav'), tabs = nav && padSeen(nav); if (tabs || PAD.root.querySelectorAll('section,.tt-step,.car-fam').length > 1) H.push(`${k(4)}${k(5)} ${tabs ? 'tabs' : 'sections'}`); }
    if (id === 'garage' && c && c.closest('.car-card,.car-fam')) H.push(`${k(3)} favorite`);
  }
  bar.innerHTML = H.join('<i> · </i>');
}

// ---- A list or a text box, opened as a panel of buttons over everything
function padPop(id, html) {
  padPopClose(); const el = document.createElement('div'); el.id = id; el.innerHTML = html; document.body.appendChild(el); PAD.popBack = PAD.sign;
  el.addEventListener('click', e => { if (e.target === el) padPopClose(); }); return el;
}
function padPopClose(keep) {
  const el = $('padList') || $('padKb'); if (!el) return;
  if (el.id === 'padKb' && PAD.kbIn) { const b = PAD.kbIn; PAD.kbIn = null; if (b.isConnected) b.dispatchEvent(new Event('change', {bubbles: true})); }
  el.remove(); PAD.cur = null;
}
function padListOpen(sel) {
  const row = o => `<button type="button" data-i="${[...sel.options].indexOf(o)}"${o.disabled ? ' disabled' : ''}${o.selected ? ' class="on"' : ''}>${netEsc(o.textContent)}</button>`;
  const html = [...sel.children].map(c => c.tagName === 'OPTGROUP' ? `<div class="lbl">${netEsc(c.label)}</div>${[...c.children].map(row).join('')}` : row(c)).join('');
  const el = padPop('padList', `<div class="pl-card">${html}</div>`);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return; padPopClose();
    if (sel.selectedIndex === +b.dataset.i) return;
    sel.selectedIndex = +b.dataset.i; sel.dispatchEvent(new Event('input', {bubbles: true})); sel.dispatchEvent(new Event('change', {bubbles: true}));
  });
  PAD.root = el; PAD.rootId = 'padList'; const on = el.querySelector('.on'); if (on) padSet(on);
}
function padKbOpen(box) {
  PAD.kbIn = box;
  const el = padPop('padKb', `<div class="pl-card"><div class="lbl">${netEsc(box.getAttribute('aria-label') || box.placeholder || 'Text')}</div><output></output>
    <div class="kb">${[...'1234567890QWERTYUIOPASDFGHJKL-ZXCVBNM\'. '].map(c => `<button type="button" data-c="${netEsc(c)}">${c === ' ' ? 'Space' : netEsc(c)}</button>`).join('')}</div>
    <div class="kb2"><button type="button" data-c="del">Delete</button><button type="button" data-c="done">Done</button></div></div>`);
  el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) padKbKey(b.dataset.c); });
  padKbKey('');
}
function padKbKey(c) {
  const el = $('padKb'), box = PAD.kbIn; if (!el || !box) return;
  if (c === 'done') { padPopClose(); return; }
  const v = box.value, most = box.maxLength > 0 ? box.maxLength : 40, low = most > 6 && /[a-zA-Z]$/.test(v);   // (a name: a capital, then small letters)
  if (c === 'del') box.value = v.slice(0, -1); else if (c && v.length < most) box.value = v + (low ? c.toLowerCase() : c);
  if (c) box.dispatchEvent(new Event('input', {bubbles: true}));
  el.querySelector('output').textContent = box.value || ' ';
}

// ---- The world map (361): the stick moves it, the triggers zoom, and the D-pad reaches its buttons and the list of places
function padMapStep(v, ax, down, dt) {
  const [x, y] = padStick(ax[0], ax[1]), z = padTrig(v[7]) - padTrig(v[6]), root = PAD.root;
  if (x || y) { WM.x += x * 900 * dt / WM.k; WM.y += y * 900 * dt / WM.k; wmHold(); }
  if (z) wmZoom(Math.exp(z * 1.9 * dt));
  if (x || y || z) { WM.keyed = true; if (PAD.cur) { PAD.cur = null; WM.cv.focus({preventScroll: true}); } }
  if (PAD.cur && (!PAD.cur.isConnected || PAD.cur.disabled || !padSeen(PAD.cur))) padRefind(root);
  const to = padDir(v, ax, dt, true, false);
  if (to) { if (PAD.cur) padMove(to[0], to[1]); else { const f = root.querySelector('.wm-acts button:not([disabled]),.wm-list button'); if (f) padSet(f); } }
  if (PAD.cur && padDead(ax[3])) { const s = padScroller(PAD.cur); if (s) s.scrollTop += padDead(ax[3]) * 1100 * dt; }
  for (const b of down) {
    if (b === 0) { if (PAD.cur) padPress(); else padTap('=Enter'); return; }
    if (b === 1 || b === 8 || b === 9) { padTap('=Escape'); return; }
    if (b === 2) padTap('=KeyX'); else if (b === 3) padTap('=KeyT'); else if (b === 11) { PAD.cur = null; padTap('=KeyC'); }
    else if (b === 4 || b === 5) {   // the places in the list, one after another
      const L = [...root.querySelectorAll('.wm-list button')], i = L.findIndex(q => q.classList.contains('on')); if (L.length) { L[i < 0 ? 0 : (i + (b === 5 ? 1 : -1) + L.length) % L.length].click(); PAD.cur = null; WM.keyed = true; }
    }
  }
}

// ---- Photo mode (409-studio): the sticks fly the camera, the D-pad works the panel
function padPhotoStep(root, v, ax, down, dt) {
  const R = STUDIO; if (!R || !R.cam) return; const c = R.cam, [x, y] = padStick(ax[0], ax[1]), [a, b] = padStick(ax[2], ax[3]), z = padTrig(v[7]) - padTrig(v[6]);
  c.yaw -= x * 1.6 * dt; c.z = clamp(c.z - y * (1 + c.z * 0.6) * dt * 1.4, 0.15, 30);
  c.pan = clamp(c.pan + a * 2.5 * dt, -5, 5); c.aim = clamp(c.aim - b * 1.8 * dt * (SETTINGS.padInvert === 'on' ? -1 : 1), -0.6, 3);
  if (z) c.dist = clamp(c.dist * Math.exp(-z * 1.2 * dt), 2.2, 60);
  if (root) {
    if (PAD.cur && (!PAD.cur.isConnected || !padSeen(PAD.cur) || PAD.cur.disabled)) padRefind(root);
    const to = padDir(v, ax, dt, true, false);
    if (to) { if (PAD.cur) padMove(to[0], to[1]); else { const f = root.querySelector('.ph-row button,.ph-row input,.ph-row select'); if (f) padSet(f); } }
  }
  for (const q of down) {
    if (q === 0 && root) { padPress(); return; }
    if (q === 1 || q === 9) { padTap('=Escape'); return; }
    if (q === 2) { padTap('=Enter'); return; }
    if (q === 3) { padTap('=KeyH'); return; }
    if ((q === 4 || q === 5) && root) { padTabs(root, q === 4 ? -1 : 1); return; }
  }
}
