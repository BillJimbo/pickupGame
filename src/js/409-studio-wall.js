/* ---------- the Studio's pages: the wall, the car picker, replays and films ---------- */
// The look is "Wall" (2026-12-30, picked by the user from three designs): picture tiles as on the home menu, a page to pick
// cars and a place, one for race replays and ghost films, and the gallery (409-studio-extras). All of them fill #studio,
// which covers the whole window; ST_PAGE says which is up. While shooting, the controls are a dock along the bottom
// (photoPanel, 409-studio-extras). What a shoot is made of is PIC (409-studio-cars.js).
let ST_PAGE = 'wall';
const stTop = (title, extra = '', back = '<button type="button" data-sw="home">Back</button>') => `<div class="sw-top">${back}<h2>${title}</h2>${extra}</div>`;
function stShow(page, html) {
  ST_PAGE = page; $('title').hidden = true; const el = $('studio');
  el.className = 'panel sw-' + page; el.innerHTML = kt(html); el.hidden = false; el.scrollTop = 0;
}
const stSide = (id, paint) => { try { return sideSvg(cosmView(id, ttMods(id), paint || cardPaintOf(id))); } catch (e) { return ''; } };

// ---- The wall ----
function studioMenu(msg) {
  const D = stStory(), own = stOwn(D), v = STUDIO_VIDEO, g = STUDIO_G, cur = own.find(c => c.uid === D.current) || own[0];
  stShow('wall', `${stTop('Studio', '', `<button type="button" id="stBack"${PIC.from ? ' title="Back to your garage"' : ''}>Back</button>`)}
    ${msg || v ? `<div class="sw-msg">${msg ? `<span class="st-msg">${msg}</span>` : ''}${v ? `<button type="button" class="go" id="stSaveVid">Save the video (${(v.blob.size / 1048576).toFixed(1)} MB, ${v.ext.toUpperCase()})</button>` : ''}</div>` : ''}
    <div class="sw-wall">
      <section class="sw-t sw-photo"><canvas id="swLive" aria-hidden="true"></canvas><img id="swHero" alt="" hidden><div class="sw-tx"><h3>Photo shoot</h3><p>Your cars, any place, any light</p>
        <p class="st-row"><button type="button" class="go" data-sw="own" data-pad-first>My story cars</button><button type="button" data-sw="any">Any car</button></p></div></section>
      <button type="button" class="sw-t sw-rep" data-rp="list"><span class="sw-art" id="swRep">${stSide('supra4', '#b51f24')}</span><span class="sw-tx"><b>Race replays</b><small id="swRepN">Watch your races again</small></span></button>
      <button type="button" class="sw-t sw-film" data-rp="film"><span class="sw-art">${stSide(g && CARS[g.car] ? g.car : cur ? rosterOf(cur).body : 'celica', '#cfd6da')}</span><span class="sw-tx"><b>Ghost films</b><small>Timed runs, with music and cameras</small></span></button>
      <section class="sw-gal"><p class="st-row"><button type="button" class="sw-gh" data-gal="enter"><b>Gallery</b></button><span class="st-dim" id="swGalN"></span></p><div class="sw-strip" id="swGal"></div></section>
    </div>`);
  // the photo tile: your newest photo, or until there is one the home menu's picture of your car
  const c = $('swLive'), h = $('hmLive'); if (h && h.width > 300) { c.width = h.width; c.height = h.height; c.getContext('2d').drawImage(h, 0, 0); }
  stWallFill();
}
async function stWallFill() {
  galFree();
  try { await galLoad(); } catch (e) { GAL.list = null; }
  const here = () => ST_PAGE === 'wall' && !$('studio').hidden && $('swGal'), L = GAL.list; if (!here()) return;
  $('swGalN').textContent = !L ? 'This browser saves photos as files' : L.length ? `${L.length} ${L.length === 1 ? 'photo' : 'photos'}, ${galMB(galBytes())}` : '';
  $('swGal').innerHTML = L && L.length ? L.slice(0, 14).map((p, i) => `<button type="button" data-gal="open:${i}" aria-label="${studioEsc(p.label)}"><img src="${p.thumb}" alt=""></button>`).join('') : kt('<p class="st-dim">Your photos hang here. {k:photo} takes one in any drive, too.</p>');
  if (L && L.length) try {
    const p = L.find(q => q.w > q.h) || L[0], b = await galGet(p); if (!here()) return;
    const u = URL.createObjectURL(b); GAL.urls.push(u); $('swHero').src = u; $('swHero').hidden = false;
  } catch (e) {}
  try { const R = await rpList(); if (here()) { $('swRepN').textContent = R.length ? `${R.length} saved` : 'Save one at the end of a race'; if (R[0] && CARS[R[0].car]) $('swRep').innerHTML = stSide(R[0].car); } } catch (e) {}
}

// ---- Picking cars and a place ----
const stMax = () => PH_MAX() + 1;
function stCarsPage(note) {
  const D = stStory(), own = stOwn(D);
  PIC.cars = PIC.cars.filter(q => q.own !== undefined ? own.some(c => c.uid === q.own) : CARS[q.id]);
  if (PIC.src === 'own' && !PIC.cars.length && !PIC.asked && own.length) PIC.cars = [{own: (own.find(c => c.uid === D.current) || own[0]).uid}];
  PIC.asked = true;
  const seg = (k, cur, list) => `<span class="st-seg">${list.map(([v, l]) => `<button type="button" data-sw="${k}:${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  stShow('cars', `${stTop(PIC.src === 'own' ? 'My story cars' : 'Any car', `<span class="st-seg" data-pad-tabs><button type="button" data-sw="src:own" class="${PIC.src === 'own' ? 'on' : ''}">My story cars</button><button type="button" data-sw="src:any" class="${PIC.src === 'any' ? 'on' : ''}">Any car</button></span>`)}
    <div class="sw-scroll" id="swList">${PIC.src === 'own' ? stOwnCards(own) : `<p class="st-row"><input type="search" id="swFind" placeholder="Find a car" aria-label="Find a car" value="${studioEsc(PIC.q)}" autocomplete="off"></p><div id="swAny">${stAnyCards()}</div>`}</div>
    <div class="sw-bar"><p class="st-row sw-set"><select id="swPlace" aria-label="Place">${stPlaceOpts(PIC.map)}</select>${seg('tod', PIC.tod, [['morning', 'Morning'], ['day', 'Day'], ['evening', 'Evening'], ['night', 'Night']])}<span id="swWx">${seg('wx', PIC.wx, [['dry', 'Dry'], ['rain', 'Rain'], ['snow', 'Snow']])}</span></p>
      <p class="st-row sw-goes"><span class="st-dim" id="swNote">${note ? studioEsc(note) : ''}</span><button type="button" id="swClear" data-sw="clear">Clear</button><button type="button" class="go" data-sw="shoot" id="swGo">Shoot</button></p></div>`);
  stMarks(); if (note) $('swNote').textContent = note;
}
function stOwnCards(own) {
  if (!own.length) return `<div class="sw-empty"><h3>No story cars yet</h3><p>Start the story and the cars you own there turn up here, just as they are. Uncle Bill gives you the first one.</p><p><button type="button" data-sw="src:any">Pick any car instead</button></p></div>`;
  return `<div class="sw-cards">${own.map(c => { const r = rosterOf(c), n = Array.isArray(c.dents) ? c.dents.length : 0;
    return `<button type="button" class="sw-car" data-pick="own:${c.uid}"><span class="sw-pic">${marketPhoto({id: c.id, miles: 0, body: c.body, rust: c.rust || 0, paint: c.paint || null, price: 0}, r, {garage: true, seed: c.uid * 101 + 7})}</span><i></i>
      <b>${studioEsc(carTitle(c))}</b><small>${studioEsc(stWhere(c))}</small><small>${c.nr ? '<em>Doesn\'t run</em> · ' : ''}Body ${Math.round(c.body)}% · Rust ${Math.round(c.rust || 0)}%${n ? ` · ${n} ${n === 1 ? 'dent' : 'dents'}` : ''}</small></button>`; }).join('')}</div>`;
}
function stAnyCards() {
  const w = PIC.q.toLowerCase().split(/\s+/).filter(Boolean), L = studioCars().filter(id => { const t = carLabel(id).toLowerCase(); return w.every(x => t.includes(x)); });
  // (the picked ones first, so they are never out of sight)
  const on = id => PIC.cars.some(q => q.own === undefined && q.id === id); L.sort((a, b) => on(b) - on(a));
  return !L.length ? '<p class="st-dim">No car by that name.</p>' : `<div class="sw-cards sw-any">${L.slice(0, PIC.n).map(id => `<button type="button" class="sw-car" data-pick="id:${id}"><span class="sw-pic">${stSide(id, (ttMods(id) || {}).paint)}</span><i></i><b>${studioEsc(carLabel(id))}</b></button>`).join('')}</div>${L.length > PIC.n ? `<p class="sw-more"><button type="button" data-sw="more">Show more (${L.length - PIC.n})</button></p>` : ''}`;
}
const stPickOf = v => { const [k, id] = v.split(/:(.*)/s); return k === 'own' ? {own: +id} : {id}; };
function stMarks() {   // which cards are picked, and in what order: the first is in the middle of the line-up
  for (const b of $('studio').querySelectorAll('[data-pick]')) { const i = PIC.cars.findIndex(q => stSame(q, stPickOf(b.dataset.pick))); b.classList.toggle('on', i >= 0); b.setAttribute('aria-pressed', i >= 0); b.querySelector('i').textContent = i >= 0 ? i + 1 : ''; }
  const n = PIC.cars.length, go = $('swGo'); go.disabled = !n; go.textContent = n > 1 ? `Shoot ${n} cars` : n ? 'Shoot it' : 'Pick a car';
  $('swClear').hidden = !n; $('swWx').hidden = PIC.map.startsWith('gar:'); $('swNote').textContent = n ? '' : `Pick up to ${stMax()}`;
}

// ---- Replays and films, on one page ---- (the list of replays: rpListDraw, 409-replays)
function stFilmHtml() {
  const g = STUDIO_G, V = studioVideoType(), seg = (name, cur, list) => `<span class="st-seg">${list.map(([v, l]) => `<button type="button" data-st-${name}="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`, row = (k, h) => `<div class="sw-row"><span class="st-k">${k}</span><div class="st-row">${h}</div></div>`;
  return `<section id="swFilm"><h3>Ghost films</h3><p class="st-dim">A ghost file (saved at the end of a timed run) played as a film, or recorded as a video with its music and engine sound.</p>
    <p class="st-row"><button type="button" id="stLoad">Load ghost file</button>${g ? `<span><b>${studioEsc(carLabel(g.car))}</b> · ${studioEsc(MAP_NAMES[g.map] || g.map)} · ${g.laps} ${g.laps === 1 ? 'lap' : 'laps'} · ${fmtRun(g.time)}${g.driver ? ' · ' + studioEsc(g.driver) : ''}</span>` : '<span class="st-dim">No ghost loaded</span>'}</p>
    ${row('Music', musicPicker())}${row('Engine sound', seg('engine', STUDIO_OPT.engine ? 'on' : 'off', [['on', 'On'], ['off', 'Off']]))}
    ${row('Cameras', seg('shots', STUDIO_OPT.shots, [['mix', 'Director'], ['track', 'Trackside'], ['chase', 'Chase'], ['air', 'Aerial'], ['board', 'Onboard']]))}
    ${row('Length', seg('len', STUDIO_OPT.len, [['full', 'Full run'], ['high', 'Highlights']]))}${row('Slow motion', seg('slow', STUDIO_OPT.slow, [['off', 'Off'], ['moments', 'Big moments'], ['half', 'Half speed']]))}
    <p class="st-row"><button type="button" class="go" id="stWatch"${g ? '' : ' disabled'}>Watch</button><button type="button" class="go" id="stRec"${g && V ? '' : ' disabled'}>Record video</button><span class="st-dim">${V ? 'Saves as ' + V.ext.toUpperCase() : 'This browser cannot record video'}. Esc stops.</span></p></section>`;
}

// ---- Clicks and keys ----
$('studio').addEventListener('click', e => {
  const p = e.target.closest('[data-pick]'), b = e.target.closest('[data-sw]');
  if (p) {
    const q = stPickOf(p.dataset.pick), i = PIC.cars.findIndex(x => stSame(x, q));
    if (i >= 0) PIC.cars.splice(i, 1); else if (PIC.cars.length >= stMax()) { $('swNote').textContent = `${stMax()} is the most in one picture.`; return; } else PIC.cars.push(q);
    return stMarks();
  }
  if (!b) return; const [k, v] = b.dataset.sw.split(/:(.*)/s);
  if (k === 'home') return studioOpen();
  if (k === 'own' || k === 'any') { PIC.src = k; return stCarsPage(); }
  if (k === 'src') { PIC.src = v; return stCarsPage(); }
  if (k === 'more') { PIC.n += 30; $('swAny').innerHTML = stAnyCards(); return stMarks(); }
  if (k === 'clear') { PIC.cars = []; return stMarks(); }
  if (k === 'tod' || k === 'wx') { PIC[k] = v; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (k === 'shoot') return studioShoot();
});
$('studio').addEventListener('change', e => { if (e.target.id === 'swPlace') { PIC.map = e.target.value; stMarks(); } });
$('studio').addEventListener('input', e => { if (e.target.id === 'swFind') { PIC.q = e.target.value; PIC.n = 30; $('swAny').innerHTML = stAnyCards(); stMarks(); } });
// Esc goes back a page, the arrow keys move between the buttons as a controller does (padNext, 297)
addEventListener('keydown', e => {
  if ($('studio').hidden || STUDIO || LOAD.on || !$('settings').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target, box = t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
  if (e.code === 'Escape') { const b = [...$('studio').querySelectorAll('button')].find(x => /^(Back|All photos)$/.test(x.textContent.trim())); if (b) { e.preventDefault(); b.click(); } return; }
  const v = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code]; if (!v || (box && (v[0] || t.tagName === 'SELECT'))) return;
  const L = padItems($('studio')), at = document.activeElement, to = L.includes(at) ? padNext(at, L, v[0], v[1]) : $('studio').querySelector('[data-pad-first]') || L[0];
  if (to) { e.preventDefault(); to.focus({focusVisible: true}); to.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
});

// ---- From the story's garage: "Photograph this car" (the photo key, looking at a car) ----
// The story is saved and left, as Esc does, and Back on the wall goes into that garage again
function stFromGarage(car) {
  if (GW.work || SM3.out) { GW.msg = GW.work ? 'Finish the job first.' : 'Your other car is waiting outside. Bring it in or take it home first.'; GW.msgT = 4; return; }
  const at = s3GarIn();
  s3Off(); gwExit('none'); showTitle();
  Object.assign(PIC, {cars: [{own: car.uid}], src: 'own', map: 'gar:' + at, from: {at}, asked: true});
  stCarsPage();
}
