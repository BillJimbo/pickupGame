// The Test Track's car map: the front of the car browser (395-car-browser.js) in the Test Track, the Open World and
// Multiplayer, which all share #garage. The world with a tag per nation -> the map zooms in to one nation and shows its
// makes -> a make's cards. Favorites have an island of their own in the middle of the Atlantic, one tap from their cars.
// The nations, their makes and the coastlines are in 397-car-map-data.js. CM says where you are, cmRender shows it, and
// the browser asks cmShows(id) which cars to list, so a new car or make needs nothing here.
//   nation  its NATIONS id, or null on the world view      make  one of its makes, '*' for all of them, or null
//   fav     the favorites                                  q     what is typed in the search box; it wins over the rest
const CM = {nation: null, make: null, fav: false, q: '', cam: '', lit: null};
const CM_FLAT = 24;   // a search with this many cars or fewer (and the favorites) lists them one by one, not by family
const cmLevel = () => CM.q.length > 1 ? 'search' : CM.fav ? 'fav' : CM.make ? 'make' : CM.nation ? 'nation' : 'world';
const cmCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cmNation = id => nationOf(MAKE_OF(CB.row[id]));
const cmFavs = () => Object.keys(CB.row).filter(id => TT_FAVS.has(id));   // (a save can name a car that is gone)
const cmN = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
const cmFlag = id => `<svg class="cm-flag" viewBox="0 0 24 16" aria-hidden="true">${NATIONS[id].flag}</svg>`;
// Search: every word typed has to be somewhere in the car's year, name, family, make, nation or drive ("jdm" and the
// like are not guessed at). Dashes and dots do not matter: rx7 finds the RX-7. Locked cars are not given away.
const cmPlain = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, '');
const CM_HAY = {};
function cmHay(id) {
  if (CM_HAY[id]) return CM_HAY[id];
  const r = CB.row[id], f = familyOf(id), all = [r.year, r.name, f.family, f.gen, MAKE_OF(r), NATIONS[cmNation(id)].name, r.drive].join(' ');
  return CM_HAY[id] = cmPlain(all) + ' ' + cmPlain(all.replace(/[-/().]/g, ' '));
}
function cmShows(id) {
  switch (cmLevel()) {
    case 'search': return carUnlocked(id) && cmPlain(CM.q).split(' ').every(w => cmHay(id).includes(w));
    case 'fav': return TT_FAVS.has(id);
    case 'make': return CM.make === '*' ? cmNation(id) === CM.nation : MAKE_OF(CB.row[id]) === CM.make;
    default: return false;   // (the map is showing, not the list)
  }
}
// {nation: {make: cars}}, from the browser's own list
function cmCount() {
  const out = {};
  for (const id in CB.row) { const n = cmNation(id), m = MAKE_OF(CB.row[id]); (out[n] = out[n] || {})[m] = (out[n][m] || 0) + 1; }
  return out;
}
const cmSum = o => Object.values(o).reduce((a, b) => a + b, 0);

/* The drawing. Miller's projection, in degrees, so Europe gets more room than on a plain grid */
const cmY = lat => -71.62 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * Math.PI / 180));
const cmPts = s => { const a = s.split(' ').map(Number), p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i], cmY(a[i + 1])]); return p; };
const cmPath = list => list.map(s => 'M' + cmPts(s).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(2)).join('L') + 'Z').join('');
const CM_ISLAND = {at: [-38, 29]};   // the favorites' island
// What the map zooms to for a nation: the box round its outline, or a bit of sea round its pin
function cmBox(id) {
  const n = NATIONS[id];
  if (!n.land) return [n.at[0] - 7, cmY(n.at[1]) - 6, n.at[0] + 7, cmY(n.at[1]) + 5];
  const P = LAND_NATION[id].slice(0, id === 'japan' ? 4 : 9).flatMap(cmPts), X = P.map(p => p[0]), Y = P.map(p => p[1]);   // (Okinawa would shrink the rest of Japan)
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
}
function cmBuild() {
  const counts = cmCount(), have = Object.keys(NATIONS).filter(id => counts[id]).sort((a, b) => cmSum(counts[b]) - cmSum(counts[a]));
  let grid = '';
  for (let x = -180; x <= 180; x += 15) grid += `M${x} -100V70`;
  for (let y = -45; y <= 75; y += 15) grid += `M-180 ${cmY(y).toFixed(2)}H180`;
  const isl = (at, body) => `<g transform="translate(${at[0]} ${cmY(at[1]).toFixed(2)})">${body}</g>`;
  $('cmLand').innerHTML = `<path class="cm-grid" d="${grid}"/><path class="cm-land" d="${cmPath(LAND_REST)}"/>` +
    Object.keys(LAND_NATION).map(id => `<path class="cm-land${counts[id] ? ' cm-has' : ''}"${counts[id] ? ` data-cm-nation="${id}"` : ''} d="${cmPath(LAND_NATION[id])}"/>`).join('') +
    `<path class="cm-lake" d="${cmPath(LAND_LAKES)}"/>` +
    // The favorites' island: a beach, a hill, a palm and the star over it
    isl(CM_ISLAND.at, '<g data-cm-fav><ellipse rx="8" ry="3.1" cy=".6" fill="#24505a"/><path d="M-6.2 .6C-5-1.4-2.4-1.9 0-1.8S5.4-1.3 6.2.5C5 1.9 2 2.2-.4 2.2S-5.2 1.9-6.2.6z" fill="#d8bd83"/><path d="M-4.2 .1C-3.2-1.9-1.4-2.6.2-2.3S3.4-1.3 4 0C2.4 1 .4 1.1-1 1.1S-3.6.8-4.2.1z" fill="#5f8048"/>' +
      '<path d="M1.9-.3C2-2 1.8-3.2 1.2-4.6" stroke="#8a6238" stroke-width=".55" fill="none" stroke-linecap="round"/><path d="M1.2-4.6C-.1-5.6-1.4-5.4-2.1-4.2M1.2-4.6C.5-6.1-.6-6.6-1.6-6.4M1.2-4.6C1.5-6.2 2.5-6.8 3.6-6.4M1.2-4.6C2.6-5.5 3.9-5 4.4-3.8" stroke="#6f9a52" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-2.9-7.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#f0c040"/></g>') +
    // The Uncharted Isle, and what swims round it
    (counts.isle ? isl(NATIONS.isle.at, '<g data-cm-nation="isle"><ellipse rx="6.4" ry="2.8" cy=".5" fill="#24505a"/><path d="M-4.6.7C-4.2-.7-2.8-.6-2.3-1.8-1.7-3.2-.4-3.4.5-2.3 1.2-1.5 2.3-1.9 3-.9 3.6-.1 4.6 0 4.7.8 3 1.9-3 1.9-4.6.7z" fill="#7d6a48"/><path d="M-1.5-2.6C-.9-3.3 0-3 .5-2.3L-.2-1.5-1-1.9z" fill="#d8d2c0"/></g>' +
      '<path d="M7.4 2.6c.3-2 1.9-2 2.1 0M10.4 2.6c.3-1.6 1.5-1.6 1.7 0M6.5 2.6C6.6.6 6-.6 4.9-.3" stroke="#4f8a80" stroke-width=".6" fill="none" stroke-linecap="round"/>') : '');
  $('cmTags').innerHTML = `<button type="button" class="cm-tag cm-favtag" data-cm-fav aria-label="Favorites"><span class="cm-star">${starIcon(true)}</span><b>Favorites</b><small></small></button>` +
    have.map(id => { const c = cmSum(counts[id]); return `<button type="button" class="cm-tag" data-cm-nation="${id}" aria-label="${NATIONS[id].name}, ${cmN(c, 'vehicle')}">${cmFlag(id)}<b>${NATIONS[id].name}</b><small>${c}</small></button>`; }).join('');
}
// Where the camera goes: [scale, x and y of the map's zero point] in the stage's pixels
function cmAim(W, H) {
  if (!CM.nation) {   // the world: Hawaii to the far side of Japan, from Lapland down as far as fits
    const s = W / 280, top = cmY(69), need = cmY(-38) - top;
    if (W < 640) return [s, 127 * s, 6 - top * s];
    return [s, 127 * s, H / s > need ? H / 2 - s * (top + need / 2) : -top * s];
  }
  const b = cmBox(CM.nation), tall = W < 640, aw = tall ? W : W * 0.36, ah = tall ? 150 : H, pad = tall ? 16 : Math.min(46, H * 0.1);
  const s = Math.min((aw - 2 * pad) / (b[2] - b[0]), (ah - 2 * pad - (tall ? 0 : 56)) / (b[3] - b[1]), W / 16);
  return [s, aw / 2 - s * (b[0] + b[2]) / 2 + (tall ? 0 : 6), ah / 2 + (tall ? 0 : 22) - s * (b[1] + b[3]) / 2];
}
// Points the camera, and on the world view sets the tags out: each starts at its place by its pin, then any that touch
// push each other apart, so Europe stays easy to tap on a small screen and when more nations join
function cmLayout(glide) {
  const st = $('cmStage'), W = st.clientWidth, H = st.clientHeight;
  if (!W || !H) return;   // (not on screen: the ResizeObserver calls again when it is)
  const [s, tx, ty] = cmAim(W, H), g = $('cmLand'), cam = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  if (CM.cam !== cam) {
    g.style.transition = glide && !cmCalm() ? '' : 'none';
    g.style.transform = CM.cam = cam;
    if (g.style.transition) { void g.getBoundingClientRect(); g.style.transition = ''; }
  }
  if (CM.nation) return;
  // A phone held upright: too narrow for tags on the map, so they sit in two columns under it and the map keeps its pins
  const up = W < 640;
  $('cmTags').classList.toggle('under', up);
  if (up) {
    $('cmLines').innerHTML = [...$('cmTags').querySelectorAll('[data-cm-nation]')].map(el => NATIONS[el.dataset.cmNation].at).map(a => `<circle cx="${(tx + s * a[0]).toFixed(1)}" cy="${(ty + s * cmY(a[1])).toFixed(1)}" r="2.5"/>`).join('');
    return;
  }
  const gap = 5, T = [...$('cmTags').children].map(el => {
    const fav = el.hasAttribute('data-cm-fav'), n = fav ? {at: CM_ISLAND.at, chip: [0, 36]} : NATIONS[el.dataset.cmNation];
    const ax = tx + s * n.at[0], ay = ty + s * cmY(n.at[1]);
    return {el, ax, ay, w: el.offsetWidth / 2 + gap / 2, h: el.offsetHeight / 2 + gap / 2, x: ax + n.chip[0], y: ay + n.chip[1], line: !fav && el.dataset.cmNation !== 'isle'};
  });
  for (let i = 0; i < 160; i++) {
    let moved = false;
    for (const t of T) { t.x = Math.max(t.w + 4, Math.min(W - t.w - 4, t.x)); t.y = Math.max(t.h + 4, Math.min(H - t.h - 4, t.y)); }
    for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) {
      const A = T[a], B = T[b], ox = A.w + B.w - Math.abs(A.x - B.x), oy = A.h + B.h - Math.abs(A.y - B.y);
      if (ox <= 0.5 || oy <= 0.5) continue;
      moved = true;
      if (oy <= ox) { const d = (A.y <= B.y ? -1 : 1) * oy / 2; A.y += d; B.y -= d; } else { const d = (A.x <= B.x ? -1 : 1) * ox / 2; A.x += d; B.x -= d; }
    }
    if (!moved) break;
  }
  let lines = '';
  for (const t of T) {
    t.el.style.left = t.x.toFixed(1) + 'px'; t.el.style.top = t.y.toFixed(1) + 'px';
    const w = t.w - gap / 2, h = t.h - gap / 2, ex = Math.max(t.x - w, Math.min(t.x + w, t.ax)), ey = Math.max(t.y - h, Math.min(t.y + h, t.ay));
    if (t.line && Math.hypot(ex - t.ax, ey - t.ay) > 6) lines += `<path d="M${t.ax.toFixed(1)} ${t.ay.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/><circle cx="${t.ax.toFixed(1)}" cy="${t.ay.toFixed(1)}" r="3"/>`;
  }
  $('cmLines').innerHTML = lines;
}
// A nation's makes, most cars first, with all of them together at the end
function cmMakesHtml(id) {
  const makes = cmCount()[id] || {}, list = Object.keys(makes).sort((a, b) => makes[b] - makes[a] || a.localeCompare(b)), n = cmSum(makes);
  const badge = m => MAKE_BADGE[m] || `<text x="20" y="26" font-size="17" font-weight="700" text-anchor="middle" fill="#d8d8d8" font-family="Arial,sans-serif">${cbEsc(m[0])}</text>`;
  const tile = (m, name, c, svg) => `<button type="button" class="cm-make" data-cm-make="${cbEsc(m)}"><svg viewBox="0 0 40 40" aria-hidden="true">${svg}</svg><b>${cbEsc(name)}</b><small>${c}</small></button>`;
  return `<div class="cm-title">${cmFlag(id)}<b>${NATIONS[id].name}</b><span>${cmN(n, 'vehicle')} · ${cmN(list.length, 'make')}</span></div><div class="cm-makes" role="group" aria-label="Makes">` +
    list.map(m => tile(m, m, makes[m], badge(m))).join('') +
    (list.length > 1 ? tile('*', 'All makes', n, '<path d="M9 9h9v9H9zM22 9h9v9h-9zM9 22h9v9H9zM22 22h9v9h-9z" fill="none" stroke="#f0a93a" stroke-width="2"/>') : '') + '</div>';
}
// Shows where CM says you are. focus: put the keyboard on the first thing there (after a choice made on the map)
function cmRender(opt = {}) {
  const lv = cmLevel(), map = lv === 'world' || lv === 'nation', flat = CB.flat;
  const n = map || lv === 'search' ? 0 : Object.keys(CB.row).filter(cmShows).length, hits = lv === 'search' ? Object.keys(CB.row).filter(cmShows).length : n;
  CB.flat = lv === 'fav' || (lv === 'search' && hits <= CM_FLAT);
  const st = $('cmStage'), box = document.querySelector('#garage .cars');
  st.hidden = !map; box.hidden = map; $('sortPick').hidden = map || hits < 2;
  st.classList.toggle('zoomed', lv === 'nation');
  if (!map || flat !== CB.flat) sortGarage();
  filterCarBrowser();
  const one = lv === 'make' && CM.make !== '*', by = k => $('sortPick').querySelector(`[data-sort="${k}"]`);
  by('make').hidden = one;   // (inside one make, sorting by make is sorting by year)
  by('year').classList.toggle('on', GARAGE_SORT === 'year' || (one && GARAGE_SORT === 'make'));
  if (lv === 'nation') $('cmPanel').innerHTML = cmMakesHtml(CM.nation);
  st.querySelectorAll('.cm-land').forEach(p => p.classList.toggle('on', !!CM.nation && p.dataset.cmNation === CM.nation));
  // The trail back: each step above this one is a button
  const cr = [['world', 'World map']], N = CM.nation && NATIONS[CM.nation];
  if (lv === 'search') cr.push(['', hits ? `${cmN(hits, 'match', 'matches')}` : 'No matches']);
  else if (lv === 'fav') cr.push(['', `Favorites (${n})`]);
  else { if (N) cr.push(['nation', N.name]); if (CM.make) cr.push(['', CM.make === '*' ? `All (${n})` : `${CM.make} (${n})`]); }
  $('cmCrumbs').innerHTML = cr.map(([go, name], i) => i < cr.length - 1 ? `<button type="button" data-cm-go="${go}">${cbEsc(name)}</button>` : `<b aria-current="true">${cbEsc(name)}</b>`).join('<i aria-hidden="true">›</i>');
  $('cmBack').hidden = lv === 'world';
  $('cmClear').hidden = !CM.q;
  if ($('cmFind').value !== CM.q && document.activeElement !== $('cmFind')) $('cmFind').value = CM.q;
  const last = cmLast(), L = $('cmLast');
  L.hidden = lv !== 'world' || !last;
  if (last) L.innerHTML = `<span>Last driven</span> <b>${cbEsc(CB.row[last].year + ' ' + CB.row[last].name)}</b>`;
  const none = $('cmNone'); none.hidden = map || hits > 0;
  if (!none.hidden) none.innerHTML = lv === 'fav' ? `<span class="cm-star">${starIcon(true)}</span><h3>The island is all yours</h3><p>Nothing is parked here yet. Tap the star on any car's card and it moves in, ready for next time.</p><button type="button" class="tt-btn" data-cm-go="world">Find a favorite</button>`
    : `<h3>No car matches “${cbEsc(CM.q)}”</h3><p>Try a make, a model, a year or a nation.</p><button type="button" class="tt-btn" data-cm-clear>Clear the search</button>`;
  $('cmTags').querySelector('.cm-favtag small').textContent = cmFavs().length;
  if (map) cmLayout(opt.glide);
  if (opt.focus) {
    const to = lv === 'world' ? (opt.from && [...$('cmTags').children].find(b => b.dataset.cmNation === opt.from)) || $('cmTags').children[0]
      : lv === 'nation' ? (opt.from && [...$('cmPanel').querySelectorAll('[data-cm-make]')].find(b => b.dataset.cmMake === opt.from)) || $('cmPanel').querySelector('[data-cm-make]') : $('cmBack');
    if (to) to.focus({preventScroll: true});
  }
  if (opt.top) cmTop(map);
}
// Brings the car step into view: the whole map if it is showing, else the top of the list
function cmTop(map) {
  const g = $('garage'), head = $('carHead').getBoundingClientRect(), low = innerHeight <= 480;   // (a phone on its side: no room for the heading)
  const y = g.scrollTop + (low ? head.bottom - 4 : head.top - 8) - g.getBoundingClientRect().top;
  if (map) { const r = $('cmStage').getBoundingClientRect(); if ((low || head.top >= 0) && r.top >= 40 && r.bottom <= innerHeight + 1) return; }
  g.scrollTo({top: y, behavior: map && !cmCalm() ? 'smooth' : 'instant'});
}
function cmGo(to, opt = {}) {
  const was = {nation: CM.nation, make: CM.make};
  if (!('q' in to)) { CM.q = ''; $('cmFind').value = ''; }
  Object.assign(CM, to);
  cmRender({glide: true, focus: true, top: true, from: CM.nation ? was.make : was.nation, ...opt});
}
// One step out: from a search to where it was typed, from the cars to the makes, from the makes to the world
function cmBack() {
  if (CM.q) cmGo({q: ''});
  else if (CM.fav) cmGo({fav: false, nation: null, make: null});
  else if (CM.make) cmGo({make: null});
  else if (CM.nation) cmGo({nation: null});
}
// The car last driven from this list (saved, pt-ttlast): a shortcut on the world view straight back to its card
function cmLast() {
  let id = null;
  try { id = JSON.parse(saveRead('pt-ttlast')); } catch (e) {}
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(CB.row, id) && carUnlocked(id) ? id : null;
}
function cmGoto(id) {
  cmGo({fav: false, nation: cmNation(id), make: MAKE_OF(CB.row[id])}, {focus: false});
  cbShow(id, 'instant');
}
// The garage opens (showGarage): from the title on the world map, back from a drive where you were
function cmOpen(fresh) {
  if (fresh) { Object.assign(CM, {nation: null, make: null, fav: false, q: ''}); $('cmFind').value = ''; $('garage').scrollTop = 0; }
  cmRender();
}
// Choices on the map, the trail and the list's bar. A nation can be picked by its tag or its land
$('garage').addEventListener('click', e => {
  const at = a => e.target.closest(`[${a}]`), nat = at('data-cm-nation'), mk = at('data-cm-make'), go = at('data-cm-go');
  if (at('data-cm-fav')) cmGo({fav: true, nation: null, make: null});
  else if (nat) { if (CM.nation !== nat.dataset.cmNation) cmGo({nation: nat.dataset.cmNation, make: null, fav: false}); }
  else if (mk) cmGo({make: mk.dataset.cmMake});
  else if (go) cmGo(go.dataset.cmGo === 'nation' ? {make: null} : {nation: null, make: null, fav: false});
  else if (at('data-cm-clear')) { cmGo({q: ''}, {focus: false}); $('cmFind').focus({preventScroll: true}); }
  else if (e.target.closest('#cmBack')) cmBack();
  else if (e.target.closest('#cmLast')) { const id = cmLast(); if (id) cmGoto(id); }
  const drive = at('data-car');
  if (drive && !drive.disabled) saveWrite('pt-ttlast', JSON.stringify(drive.dataset.car));
});
// The land lights up with its tag, and the tag with its land
for (const ev of ['mouseover', 'focusin']) $('cmStage').addEventListener(ev, e => {
  const el = e.target.closest('[data-cm-nation]'), id = el ? el.dataset.cmNation : null;
  if (id === CM.lit) return;
  CM.lit = id;
  $('cmStage').querySelectorAll('[data-cm-nation]').forEach(x => x.classList.toggle('hi', x.dataset.cmNation === id));
});
let CM_TYPE = 0;
$('cmFind').addEventListener('input', () => {
  clearTimeout(CM_TYPE);
  CM_TYPE = setTimeout(() => { CM.q = $('cmFind').value.trimStart(); cmRender(); }, 140);
});
$('cmFind').addEventListener('keydown', e => {
  if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); clearTimeout(CM_TYPE); if (CM.q) { $('cmFind').value = ''; cmGo({q: ''}, {focus: false}); } $('cmFind').blur(); }
  else if (e.code === 'Enter') { clearTimeout(CM_TYPE); CM.q = $('cmFind').value.trimStart(); cmRender({top: true}); }
});
// Keys: the arrows go from tag to tag (or make to make) the way they point, Enter picks, Esc or Backspace steps out.
// Kept from the game's own key listener (290-settings-menu.js), which would swallow the arrows and Space and take Esc
// to the title; from the world view Esc still does that.
function cmKey(e) {
  if ($('garage').hidden || !$('settings').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target, field = t.tagName === 'INPUT' && t.type === 'text', lv = cmLevel();
  if (field || t.tagName === 'CANVAS' || t.tagName === 'TEXTAREA') return;
  if (['Escape', 'Backquote', 'Backspace'].includes(e.code)) {
    if (lv === 'world') return;
    e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) cmBack();
    return;
  }
  const dir = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
  if (!dir) { if (e.code === 'Space') e.stopImmediatePropagation(); return; }
  e.stopImmediatePropagation();   // (the list and the sliders get their arrows back)
  if (lv !== 'world' && lv !== 'nation' || (t.closest && t.closest('.tt-steps'))) return;
  const all = [...(lv === 'world' ? $('cmTags') : $('cmPanel')).querySelectorAll('button')], cur = all.includes(t) ? t : null;
  e.preventDefault();
  const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  let to = cur ? null : all[0], best = 1e9;
  if (cur) { const c = mid(cur); for (const el of all) { const m = mid(el), dx = m[0] - c[0], dy = m[1] - c[1], on = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
    if (el !== cur && on > 4 && on + 2 * off < best) { best = on + 2 * off; to = el; } } }
  if (to) { to.focus({preventScroll: true}); to.scrollIntoView({block: 'nearest'}); if (!cur) cmTop(true); }
}
$('garage').addEventListener('keydown', cmKey);
addEventListener('keydown', e => { if (!$('garage').contains(e.target)) cmKey(e); }, true);   // (nothing focused yet)
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => cmLayout(false)).observe($('cmStage'));
