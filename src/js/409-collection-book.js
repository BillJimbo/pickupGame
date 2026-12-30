/* ---------- the Collection Book ---------- */
// Every car in the game on one page, filled in as you drive it or own it in the story (2026-12-30; notes/modes.md).
// Driven: a quarter mile with you at the wheel, added up over any number of drives, in any mode that runs the car's
// physics (not replays, the Studio, the menus' pictures or walking). Owned: it has been in a story (or old career)
// garage, and it stays owned after it is sold. The list, the makes and the families come from ROSTER and familyOf, so a
// new car appears by itself. Saved in pt-book:
//   {v: 1, old: 1 (older saves have been looked through), rp: 1 (and saved replays), cars: {id: {m: meters driven,
//    d: 'day first driven', o: 1 owned, k: 1 driven (an older save shows it, with no distance)}}}
const BOOK_KEY = 'pt-book', BOOK_MIN = 402;   // meters: a quarter mile
const BK = {raw: null, data: null, id: null, acc: 0, next: 0, view: 'all', show: 'all', io: null, queue: [], timer: 0, from: null};

const bookIs = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const bookDriven = e => !!e && (e.k === 1 || e.m >= BOOK_MIN);
const bookHas = e => !!e && (e.o === 1 || bookDriven(e));

// ---- The save
// Only the fields the book writes, whatever the text holds (it also arrives from save files and online profiles)
function bookParse(text) {
  let o = null; try { o = JSON.parse(text); } catch (e) {}
  const D = {v: 1, cars: {}};
  if (!o || typeof o !== 'object' || !o.cars || typeof o.cars !== 'object') return D;
  if (o.old) D.old = 1;
  if (o.rp) D.rp = 1;
  for (const id of Object.keys(o.cars).slice(0, 2000)) {
    const q = o.cars[id];
    if (!/^[a-z][a-z0-9]{0,23}$/.test(id) || id === 'constructor' || !q || typeof q !== 'object') continue;
    const e = D.cars[id] = {};
    if (q.m > 0 && q.m < 1e10) e.m = Math.round(q.m * 10) / 10;
    if (/^\d{4}-\d\d-\d\d$/.test(q.d)) e.d = q.d;
    if (q.o) e.o = 1;
    if (q.k) e.k = 1;
  }
  return D;
}
// The same content is always the same text (the online profile compares hashes)
function bookText(D) {
  const cars = {};
  for (const id of Object.keys(D.cars).sort()) { const q = D.cars[id], e = cars[id] = {}; for (const f of ['m', 'd', 'o', 'k']) if (q[f]) e[f] = q[f]; }
  return JSON.stringify({v: 1, old: D.old, rp: D.rp, cars});
}
function bookData() {
  const raw = saveRead(BOOK_KEY);
  if (raw !== BK.raw || !BK.data) { BK.raw = raw; BK.data = bookParse(raw); }
  return BK.data;
}
function bookStore(D) { const t = bookText(D); BK.data = D; BK.raw = t; saveWrite(BOOK_KEY, t); }
// Two copies joined: a car filled in on either is filled in (online profiles, 299)
function bookJoin(here, there) {
  const A = bookParse(here), B = bookParse(there);
  for (const id in B.cars) {
    const a = A.cars[id] || (A.cars[id] = {}), b = B.cars[id];
    if (b.m > (a.m || 0)) a.m = b.m;
    if (b.d && (!a.d || b.d < a.d)) a.d = b.d;
    if (b.o) a.o = 1;
    if (b.k) a.k = 1;
  }
  if (B.old) A.old = 1;
  return bookText(A);
}
const bookAny = text => Object.keys(bookParse(text).cars).length > 0;

// ---- The cars
function bookCars() {   // one roster row a car, the same list as the Test Track's browser (395)
  const seen = new Set();
  return ROSTER.filter(r => { const c = CARS[r.body]; if (!c || !(c.shape || c.sideShape) || seen.has(r.body)) return false; seen.add(r.body); return true; });
}
function bookCount(D = bookData()) {
  let n = 0, driven = 0, owned = 0; const L = bookCars();
  for (const r of L) { const e = D.cars[r.body]; if (bookHas(e)) n++; if (bookDriven(e)) driven++; if (e && e.o) owned++; }
  return {n, driven, owned, total: L.length};
}

// ---- Filling it in
const bookDay = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
// The first time a car goes in, a short message: on the road in the log, over a menu or a room as a note of its own
function bookSay(ids) {
  if (!ids.length) return;
  const c = bookCount(), r = bookCars().find(r => r.body === ids[0]);
  if (!r) return;
  const what = ids.length === 1 ? `${r.year} ${r.name}` : `${ids.length} cars`;
  const text = `Added to your Collection Book: ${what} (${c.n} of ${c.total})`;
  if (S && !S.finished && $('title').hidden && !GW.on && !STUDIO) { log(text, 'say ok'); return; }
  let el = $('bookMsg');
  if (!el) { el = document.createElement('div'); el.id = 'bookMsg'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.classList.add('on'); clearTimeout(BK.msgT); BK.msgT = setTimeout(() => el.classList.remove('on'), 4200);
}
// Every car a story or career save holds, or ever held (its unlocks keep the sold ones)
function bookOwned(save, quiet) {
  if (!save || typeof save !== 'object' || save.story3d && !save.introSeen) return;
  const ids = new Set();
  for (const c of Array.isArray(save.cars) ? save.cars : []) { const r = c && ROSTER.find(r => r.id === c.id); if (r) ids.add(r.body); }
  for (const id of save.unlocks && Array.isArray(save.unlocks.cars) ? save.unlocks.cars : []) ids.add(id);
  let D = null; const fresh = [];
  for (const id of ids) {
    if (typeof id !== 'string' || !bookIs(CARS, id)) continue;
    D = D || bookData();
    const e = D.cars[id];
    if (e && e.o) continue;
    if (!bookHas(e)) fresh.push(id);
    (D.cars[id] = e || {}).o = 1;
    BK.changed = true;
  }
  if (!BK.changed) return;
  BK.changed = false;
  bookStore(D);
  if (!quiet) bookSay(fresh);
}
// Every frame of a drive (300), so it must cost next to nothing: meters pile up and are written down every 500
function bookStep(dt) {
  if (CFG.body !== BK.id) { bookFlush(); BK.id = CFG.body; bookAim(); }
  const v = Math.abs(S.v);
  if (v > 0.5 && v < 200) { BK.acc += v * dt; if (BK.acc >= BK.next) bookFlush(); }
}
function bookAim() {
  const e = bookData().cars[BK.id];
  BK.next = bookDriven(e) ? 500 : Math.max(0.5, Math.min(500, BOOK_MIN - (e && e.m || 0)));
}
function bookFlush() {
  const d = BK.acc, id = BK.id;
  BK.acc = 0;
  if (!(d > 0) || !bookIs(CARS, id)) return;
  const D = bookData(), e = D.cars[id] || (D.cars[id] = {}), had = bookHas(e), was = bookDriven(e);
  e.m = Math.round(((e.m || 0) + d) * 10) / 10;
  if (!was && bookDriven(e)) e.d = bookDay();
  bookStore(D);
  bookAim();
  if (!had && bookHas(e)) bookSay([id]);
}
addEventListener('pagehide', bookFlush);
document.addEventListener('visibilitychange', () => { if (document.hidden) bookFlush(); });

// ---- Older saves: what they can prove
// Once: the car last driven from the Test Track's list, and the Driving School's pickup if you have pulled away in it.
// Every time: the story's and career's cars (a save may have come in from another device). Saved race replays once
function bookBoot() {
  for (const k of [S3_KEY, 'pt-career']) { let o = null; try { o = JSON.parse(saveRead(k)); } catch (e) {} bookOwned(o, true); }
  const D = bookData();
  if (!D.old) {
    const mark = id => { if (typeof id === 'string' && bookIs(CARS, id)) (D.cars[id] || (D.cars[id] = {})).k = 1; };
    try { mark(JSON.parse(saveRead('pt-ttlast'))); } catch (e) {}
    if (loadProgress() >= 2) mark('pickup');
    D.old = 1;
    bookStore(D);
  }
  setTimeout(bookOldReplays, 0);   // (the replays' code is in a later file)
}
async function bookOldReplays() {
  if (bookData().rp || typeof indexedDB === 'undefined') return;
  let L; try { L = await rpList(); } catch (e) { return; }   // (looked for again next time)
  const D = bookData();
  for (const row of L) {
    if (typeof row.car !== 'string' || !bookIs(CARS, row.car)) continue;
    const e = D.cars[row.car] || (D.cars[row.car] = {}), t = new Date(row.t || NaN);
    e.k = 1;
    if (!isNaN(t) && (!e.d || bookDay(t) < e.d)) e.d = bookDay(t);
  }
  D.rp = 1;
  bookStore(D);
  bookHomeBtn();
}

// ---- The page
const bookEsc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const bookMetric = () => UNITS === 'kph';
const bookDist = m => bookMetric() ? `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km` : `${(m / 1609.344).toFixed(m < 16000 ? 1 : 0)} mi`;
const bookDate = d => new Date(d + 'T12:00').toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
const bookBar = (n, total) => `<i class="bk-bar"><s style="width:${total ? (n / total * 100).toFixed(1) : 0}%"></s></i>`;
function bookHomeBtn() {
  const b = $('bookBtn');
  if (!b) return;
  const c = bookCount();
  b.innerHTML = `Collection <b>${c.n}/${c.total}</b>`;
}
// One car. Missing: its outline and its name; in the book: its picture, figures and line
function bookCard(r, e) {
  const id = r.body, car = CARS[id], have = bookHas(e), driven = bookDriven(e), name = `${r.year} ${r.name}`;
  let body;
  if (have) {
    const eng = ENGINE_INFO[id] && ENGINE_INFO[id][0];
    const figs = [`${r.hp} hp`, bookMetric() ? `${r.kg.toLocaleString('en-US')} kg` : `${Math.round(r.kg * 2.20462).toLocaleString('en-US')} lb`, r.drive].join(' · ');
    const log = driven ? [e.m ? `${bookDist(e.m)} driven` : 'Driven', e.d ? `first ${bookDate(e.d)}` : ''].filter(Boolean).join(' · ')
      : e.m ? `Not driven yet: ${bookDist(e.m)} so far` : 'Not driven yet';
    body = `<span class="bk-figs">${bookEsc(figs)}</span>${eng ? `<span class="bk-eng">${bookEsc(eng)}</span>` : ''}` +
      (car.blurb ? `<span class="bk-blurb">${bookEsc(kt(car.blurb))}</span>` : '') + `<span class="bk-log">${log}</span>`;
  } else {
    body = `<span class="bk-log">${e && e.m ? `${bookDist(e.m)} of ${bookMetric() ? '0.4 km' : '0.25 mi'} so far` : 'Not driven yet'}</span>`;
  }
  const tags = (e && e.o ? '<em class="bk-own">Owned</em>' : '') + (driven ? '<em class="bk-drv">Driven</em>' : '');
  return `<div class="bk-card ${have ? 'have' : 'miss'}${e && e.o ? ' own' : ''}" tabindex="0" data-bkcar="${id}">` +
    `<div class="bk-art"></div>${tags ? `<div class="bk-tags">${tags}</div>` : ''}<b class="bk-name">${bookEsc(name)}</b>${body}</div>`;
}
// Nation, then make, then family: the car map's nations (397) and the browser's families. Models on their own come last
function bookList(D) {
  const nations = new Map(), fams = new Map();
  for (const r of bookCars()) {
    const make = MAKE_OF(r), nat = nationOf(make), family = familyOf(r.body).family || r.name;
    let N = nations.get(nat); if (!N) nations.set(nat, N = {id: nat, n: 0, total: 0, makes: new Map()});
    let M = N.makes.get(make); if (!M) N.makes.set(make, M = {make, n: 0, total: 0, rows: []});
    const has = bookHas(D.cars[r.body]) ? 1 : 0;
    N.total++; N.n += has; M.total++; M.n += has; M.rows.push({r, family, has});
    fams.set(family, (fams.get(family) || 0) + 1);
  }
  const order = Object.keys(NATIONS);
  return {fams, nations: [...nations.values()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))};
}
function bookMakeHtml(M, fams, D) {
  const show = q => BK.show === 'all' || (BK.show === 'have') === !!q.has;
  if (!M.rows.some(show)) return '';
  const groups = new Map(), singles = [];
  for (const q of M.rows) {
    if (fams.get(q.family) < 2) { singles.push(q); continue; }
    let g = groups.get(q.family); if (!g) groups.set(q.family, g = []);
    g.push(q);
  }
  const byYear = (a, b) => a.r.year - b.r.year || a.r.name.localeCompare(b.r.name);
  const grid = L => `<div class="bk-grid">${L.filter(show).sort(byYear).map(q => bookCard(q.r, D.cars[q.r.body])).join('')}</div>`;
  const sub = (name, L) => L.some(show) ? `<h4>${bookEsc(name)} <small>${L.filter(q => q.has).length}/${L.length}</small></h4>${grid(L)}` : '';
  let h = `<h3><span>${bookEsc(M.make)}</span><small>${M.n} of ${M.total}</small>${bookBar(M.n, M.total)}</h3>`;
  for (const [family, L] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) h += sub(family.startsWith(M.make + ' ') ? family.slice(M.make.length + 1) : family, L);
  h += groups.size ? sub('Other models', singles) : singles.some(show) ? grid(singles) : '';
  return `<section>${h}</section>`;
}
function bookRender() {
  const D = bookData(), c = bookCount(D), L = bookList(D), el = $('book');
  if (BK.view !== 'all' && !L.nations.some(N => N.id === BK.view)) BK.view = 'all';
  const tab = (k, html, n, total) => `<button type="button" data-bkn="${k}" aria-pressed="${BK.view === k}"${BK.view === k ? ' class="on"' : ''}>${html} <small>${n}/${total}</small></button>`;
  const seg = (k, name) => `<button type="button" data-bks="${k}" aria-pressed="${BK.show === k}"${BK.show === k ? ' class="on"' : ''}>${name}</button>`;
  let list = '';
  for (const N of L.nations) {
    if (BK.view !== 'all' && BK.view !== N.id) continue;
    const makes = [...N.makes.values()].sort((a, b) => b.total - a.total || a.make.localeCompare(b.make)).map(M => bookMakeHtml(M, L.fams, D)).join('');
    if (makes) list += `<h2>${cmFlag(N.id)}<span>${bookEsc(NATIONS[N.id].name)}</span><small>${N.n} of ${N.total}</small></h2>${makes}`;
  }
  el.innerHTML = `<div class="bk-head"><div class="bk-row"><h1>Collection Book</h1><button type="button" data-bk="close">Close</button></div>
      <div class="bk-total"><b>${c.n}</b><span>of ${c.total} cars</span>${bookBar(c.n, c.total)}<small>${c.driven} driven · ${c.owned} owned in the story</small></div></div>
    <p class="bk-tip">Drive a car a quarter mile to add it. A car you own in the story is in the book for good.</p>
    <nav class="bk-nations" aria-label="Nations">${tab('all', 'All', c.n, c.total)}${L.nations.map(N => tab(N.id, cmFlag(N.id) + bookEsc(NATIONS[N.id].name), N.n, N.total)).join('')}</nav>
    <div class="bk-show" role="group" aria-label="Show">${seg('all', 'Every car')}${seg('have', 'In the book')}${seg('miss', 'Still missing')}</div>
    <div class="bk-list">${list || `<p class="bk-none">${BK.show === 'have' ? 'Nothing here yet. Go and drive something.' : 'Nothing is missing here.'}</p>`}</div>`;
  bookWatch();
}

// ---- The pictures: drawn only as their cards come near the screen
function bookArt(card) {
  const id = card.dataset.bkcar, car = CARS[id], box = card.querySelector('.bk-art');
  if (!box || box.firstChild) return;
  const paint = paintable(id) ? cardPaint(id) : car.paint;
  let svg = sideSvg(Object.assign({}, car, {paint}));
  if (card.classList.contains('miss')) { box.innerHTML = svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#453d30"'); return; }
  box.innerHTML = svg;
  if (shotOn() && smoothCapable(id)) { BK.queue.push(id); if (!BK.timer) BK.timer = setTimeout(bookShot, 30); }
}
// Car models: Realistic: a still of the smooth body over the box drawing, one car a tick, shared with the browser's (396)
function bookShot() {
  BK.timer = 0;
  if ($('book').hidden) { BK.queue.length = 0; return; }
  const id = BK.queue.shift();
  if (id === undefined) return;
  const box = $('book').querySelector(`[data-bkcar="${id}"] .bk-art`), svg = box && box.querySelector('svg');
  if (svg) {
    const paint = paintable(id) ? cardPaint(id) : CARS[id].paint, key = id + '|' + paint + '|' + cosmSig(id, {});
    let url = SHOT.cache.get(key);
    if (!url) {
      const vb = svg.viewBox.baseVal;
      try { url = smShot(id, paint, Math.round((vb.width || 240) * 2), Math.round((vb.height || 110) * 2), null); } catch (e) { console.warn('Book picture of ' + id + ' failed:', e && e.message); }
      if (url) { if (SHOT.cache.size > 300) SHOT.cache.clear(); SHOT.cache.set(key, url); }
    }
    if (url) { const img = document.createElement('img'); img.alt = ''; img.src = url; box.replaceChildren(img); }
    else if (!GLT.ok) { BK.queue.length = 0; return; }   // (no WebGL: the box drawings stay)
  }
  if (BK.queue.length) BK.timer = setTimeout(bookShot, 30);
}
function bookWatch() {
  if (BK.io) BK.io.disconnect();
  BK.queue.length = 0;
  const cards = $('book').querySelectorAll('.bk-card');
  if (typeof IntersectionObserver !== 'function') { cards.forEach(bookArt); return; }
  BK.io = new IntersectionObserver(L => { for (const q of L) if (q.isIntersecting) { bookArt(q.target); BK.io.unobserve(q.target); } }, {root: $('book'), rootMargin: '300px'});
  cards.forEach(c => BK.io.observe(c));
}

// ---- Opening and closing: from the home menu, and from the computer in the story
function bookOpen() {
  bookFlush();
  BK.from = document.activeElement;
  $('book').hidden = false;
  bookRender();
  $('book').scrollTop = 0;
}
function bookClose() {
  $('book').hidden = true;
  if (BK.io) BK.io.disconnect();
  BK.queue.length = 0;
  $('book').innerHTML = '';
  bookHomeBtn();
  const from = BK.from; BK.from = null;
  if (from && from.isConnected && from !== document.body) from.focus({preventScroll: true});
}
// While it is open the keys are its own. True when it took the key (the story computer asks first, 408)
function bookKey(e) {
  if ($('book').hidden) return false;
  if (e.type !== 'keydown' || e.metaKey || e.ctrlKey || e.altKey) return true;
  const v = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code], at = document.activeElement;
  if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'Backspace') { e.preventDefault(); bookClose(); }
  else if (v) {
    e.preventDefault();
    const L = padItems($('book')), to = L.includes(at) ? padNext(at, L, v[0], v[1]) : L[0];
    if (to) { to.focus({focusVisible: true, preventScroll: true}); to.scrollIntoView({block: 'nearest'}); }
    else if (v[1]) $('book').scrollBy(0, v[1] * 160);
  } else if ((e.code === 'Enter' || e.code === 'Space') && at && at.classList.contains('bk-card')) { e.preventDefault(); at.click(); }
  return true;
}
addEventListener('keydown', e => { if (bookKey(e)) e.stopImmediatePropagation(); }, true);
$('book').addEventListener('click', e => {
  const card = e.target.closest('.bk-card'), n = e.target.closest('[data-bkn]'), s = e.target.closest('[data-bks]');
  if (e.target.closest('[data-bk="close"]')) { bookClose(); return; }
  if (card) { if (card.classList.contains('have')) card.classList.toggle('open'); return; }
  if (!n && !s) return;
  if (n) BK.view = n.dataset.bkn; else BK.show = s.dataset.bks;
  const top = $('book').scrollTop, hadFocus = e.target.closest('button') === document.activeElement;
  bookRender();
  $('book').scrollTop = top;
  if (hadFocus) $('book').querySelector(n ? `[data-bkn="${BK.view}"]` : `[data-bks="${BK.show}"]`).focus({preventScroll: true});
});
$('bookBtn').addEventListener('click', bookOpen);
bookBoot();
