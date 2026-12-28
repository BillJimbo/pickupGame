// The Test Track / Open World car browser (#garage .cars), grouped by model family (familyOf, 025-cars/zz-families.js).
// Every ROSTER car with a model gets a card. A family with one car is a plain .car-card at the top level; a family
// with several is a .car-fam: a card with the family's picture, name, year span, a chip per model and a toggle that
// opens it full width onto its models' own cards. Member cards are built the first time their family opens (load
// stays quick with 130 cars), so code that fills cards must cope with a card not existing yet ($('spec-' + id) can be
// null). What is listed is the car map's choice (398-car-map.js: cmShows). Sorting, favorites and release locks work per car and lift to the family: 310-career.js
// calls sortCarBrowser, filterCarBrowser and lockCard. Everything is worked out from ROSTER and familyOf at load, so
// a new defineCar generation lands in its family with no table to edit.
const CB = {fams: [], byId: {}, row: {}};   // families (in roster order); car id -> its family; car id -> its ROSTER row
// The picture on a family's card: its best-known model, if that is in the game; otherwise its newest
const FAMILY_FACE = {'Chevrolet Corvette': 'vette2', 'Toyota Pickup': 'pickup', 'Toyota Celica': 'celica', 'Mazda-Go': 'mazdago',
  'Subaru Impreza WRX': 'wrc99', 'Volkswagen Beetle': 'beetle67', 'Volkswagen Golf / Rabbit': 'gti84',
  'Toyota Corolla': 'ae86', 'Toyota Land Cruiser': 'lc40', 'Pontiac GTO': 'gto69'};
const DRIVE_NAME = {pickup: 'pickup'};   // "Drive the pickup", as its card always said (the base cars have no short name)
const cbEsc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const cbYears = r => r.years || [r.year, r.year];
const cbSpan = (a, b) => a === b ? String(a) : `${a}–${b}`;
const cbCard = (root, id) => root.querySelector(`.car-card[data-tt="${id}"]`);
// The Test Track paint swatches for a car (PAINTS, its factory color first); clicks are handled in 410 (data-paint)
function paintRowHtml(id) {
  const cur = (MODS[id] || {}).paint || null;
  return `<div class="tt-paint" data-paintcar="${id}"><span class="lbl">Paint</span>` +
    PAINTS.map(([name, col]) => `<button type="button" class="sw${(col || null) === cur ? ' on' : ''}" data-paint="${col || ''}" title="${name}${col ? '' : ' (' + cardPaint(id) + ')'}" style="background:${col || cardPaint(id)}"></button>`).join('') + '</div>';
}
// One car's card, the same wherever it shows (a one-car family at the top level, or a model inside an open family).
// EXTEND HERE: everything a car card holds is written by this one function, in this order: the favorite star
// (.tt-fav), the picture (a direct child <svg>, which paintCard redraws), the model chip (.car-gen, in a family only),
// the name (h2), the blurb, the specs (ul#spec-<id>), the paint row (.tt-paint[data-paintcar]), "Mods and tuning" (a
// <details> whose .mods[data-modcar] buildModLists fills, its summary's .tt-modn counted by refreshModCounts), the
// Peterbilt's trailer box and the Drive button ([data-car]: every [data-car] element is a Drive button, handled by
// one listener on #garage in 410). A new panel (cosmetic mods, a dyno) goes in as another <details> after the mods
// one: lockCard hides every details, .mods, ul, blurb and paint row of a locked car. A card is finished after it is
// in the page by buildModLists(root) and lockCard(card) (see cbFinish), so anything filled in later belongs there.
function carCardHtml(id) {
  const car = CARS[id], r = CB.row[id] || ROSTER.find(x => x.body === id), f = CB.byId[id], fav = TT_FAVS.has(id);
  const paint = paintable(id) ? (MODS[id] || {}).paint || cardPaint(id) : null, y = cbYears(r);
  return `<div class="car-card" tabindex="-1" data-tt="${id}" data-make="${cbEsc(MAKE_OF(r))}" data-year="${r.year}" data-hp="${r.hp}" data-kg="${r.kg}" data-name="${cbEsc(r.name)}">` +
    `<button type="button" class="tt-fav${fav ? ' on' : ''}" data-fav="${id}" title="${fav ? 'Remove from favorites' : 'Add to favorites'}" aria-pressed="${fav}">${starIcon(fav)}</button>` +
    sideSvg(cosmView(id, ttMods(id), paint)) +   // (with its cosmetic parts on: 405-cosmetics.js)
    (f && f.ids.length > 1 ? `<div class="car-gen">${cbEsc(familyOf(id).gen || r.year)} <span>${cbSpan(y[0], y[1])}</span></div>` : '') +
    `<h2>${r.year} ${r.name}</h2>` + (car.blurb ? `<p class="car-blurb">${kt(car.blurb)}</p>` : '') +
    `<ul id="spec-${id}">${(car.specs || []).map(s => `<li>${kt(s)}</li>`).join('')}</ul>` +
    (paintable(id) ? paintRowHtml(id) : '') +
    `<details><summary class="tt-modbtn"><svg class="ic"><use href="#ic-wrench"/></svg><span>Mods and tuning</span><span class="tt-modn"></span></summary><div class="mods" data-modcar="${id}"></div></details>` +
    cosmCardHtml(id) +   // "Cosmetic mods" (405-cosmetics.js; filled by buildModLists through buildCosmLists)
    dynoCardHtml(id) +   // "Dyno and charts" (406-dyno.js; drawn when it is opened)
    (car.semi ? `<label class="tt-trailer" style="display:flex;gap:8px;align-items:center;margin:4px 0 8px;cursor:pointer"><input type="checkbox" data-trailer="${id}"${(MODS[id] || {}).trailer === false ? '' : ' checked'}><span><b>Trailer</b> <small style="color:var(--dim)">a loaded 53-foot van, 27,000 kg (free drives)</small></span></label>` : '') +
    `<button data-car="${id}">Drive ${/'s /.test(car.short) || car.named ? '' : 'the '}${DRIVE_NAME[id] || car.short || car.name}</button></div>`;   // (no "the" before a possessive name)
}
// A family's card; famRefresh fills in the picture, words and chips, which change with locks, paint and the filter
function famHtml(f) {
  return `<div class="car-fam" id="fam-${f.n}" data-fam="${f.n}"><span class="fam-star" aria-hidden="true">${starIcon(true)}</span>` +
    `<button type="button" class="fam-head" aria-expanded="false" aria-controls="famb-${f.n}"><span class="fam-pic"></span>` +
    `<span class="fam-txt"><span class="lbl fam-meta"></span><b class="fam-name"></b><span class="fam-figs"></span></span><span class="fam-tog"></span></button>` +
    `<div class="fam-gens" role="group" aria-label="Models"></div><div class="fam-cars" id="famb-${f.n}" hidden></div></div>`;
}
// Builds the browser: the families in roster order of their first car, each family's cars in roster order (the sort
// then reorders both). Called once at load (410).
function buildRosterCards() {
  const box = document.querySelector('#garage .cars'), byName = new Map();
  CB.fams = []; CB.byId = {}; CB.row = {};
  for (const r of ROSTER) {
    const car = CARS[r.body];
    if (!car || !(car.shape || car.sideShape) || CB.row[r.body]) continue;
    CB.row[r.body] = r;
    const name = familyOf(r.body).family || r.name;
    let f = byName.get(name);
    if (!f) { f = {n: CB.fams.length, name, ids: [], el: null, built: false, open: false}; byName.set(name, f); CB.fams.push(f); }
    f.ids.push(r.body); CB.byId[r.body] = f;
  }
  box.innerHTML = CB.fams.map(f => f.ids.length > 1 ? famHtml(f) : carCardHtml(f.ids[0])).join('');
  for (const f of CB.fams) { f.built = f.ids.length === 1; f.el = f.built ? cbCard(box, f.ids[0]) : $('fam-' + f.n); f.order = f.ids.slice(); f.vis = f.ids; }
  CB.fams.forEach(famRefresh);
}
// Finishes cards just put in the page: their mods panels, and the release locks
function cbFinish(root) {
  buildModLists(root);
  root.querySelectorAll('.car-card').forEach(lockCard);
}
// A family's cards, built the first time they are needed
function famBuild(f) {
  if (f.built) return;
  const body = f.el.querySelector('.fam-cars');
  f.built = true;
  body.innerHTML = f.order.map(carCardHtml).join('');
  cbFinish(body);
  for (const id of f.ids) cbCard(body, id).style.display = f.vis.includes(id) ? '' : 'none';
}
// Opens or closes a family
function famOpen(f, open = !f.open) {
  if (open) famBuild(f);
  f.open = open; f.el.classList.toggle('open', open); f.el.querySelector('.fam-cars').hidden = !open;
  f.el.querySelector('.fam-head').setAttribute('aria-expanded', open);
  famRefresh(f);
}
// A family card's picture, words and model chips, from its cars' locks, favorites, paint, order and the filter
function famRefresh(f) {
  if (f.ids.length < 2) return;
  const el = f.el, n = f.ids.length, R = id => CB.row[id], unlocked = f.ids.filter(carUnlocked), dark = !unlocked.length;
  const pool = dark ? f.ids : unlocked, face = pool.includes(FAMILY_FACE[f.name]) ? FAMILY_FACE[f.name] : pool.reduce((a, b) => R(b).year >= R(a).year ? b : a);
  const paint = paintable(face) ? (MODS[face] || {}).paint || cardPaint(face) : null, fm = ttMods(face), key = face + paint + dark + cosmSig(face, fm);
  if (f.faceKey !== key) {   // (drawn again only when it changes)
    f.faceKey = key;
    const svg = sideSvg(cosmView(face, fm, paint));   // (with its cosmetic parts on)
    el.querySelector('.fam-pic').innerHTML = dark ? svg.replace(/fill="(?!none")[^"]*"/g, 'fill="#000"') : svg;   // a locked family is a silhouette
    el.querySelector('.fam-pic').dataset.face = face;   // (which car the picture is: 396-card-shots.js renders its smooth body)
  }
  const rows = (dark ? f.ids : unlocked).map(R), hp = rows.map(r => r.hp), drives = [...new Set(rows.map(r => r.drive))];
  el.classList.toggle('locked', dark);
  el.classList.toggle('fav', f.ids.some(id => TT_FAVS.has(id)));
  el.querySelector('.fam-name').textContent = dark ? '?' : f.name;
  el.querySelector('.fam-meta').textContent = [`${n} models`, cbSpan(Math.min(...f.ids.map(id => cbYears(R(id))[0])), Math.max(...f.ids.map(id => cbYears(R(id))[1]))),
    !DEV && !dark && unlocked.length < n ? `${unlocked.length} unlocked` : '', f.vis.length < n ? `${f.vis.length} shown` : ''].filter(Boolean).join(' · ');
  el.querySelector('.fam-figs').textContent = dark ? 'Buy one in the career to unlock this family.' : `${cbSpan(Math.min(...hp), Math.max(...hp))} hp · ${drives.join(', ')}`;
  el.querySelector('.fam-tog').textContent = f.open ? 'Hide' : f.vis.length < n ? `Show ${f.vis.length}` : `Show all ${n}`;
  const chips = f.order.map(id => { const lk = !carUnlocked(id), fav = TT_FAVS.has(id);
    return `<button type="button" data-gen="${id}" class="${lk ? 'locked' : ''}${fav ? ' fav' : ''}" title="${cbEsc(lk ? 'Locked' : R(id).year + ' ' + R(id).name)}"${f.vis.includes(id) ? '' : ' hidden'}>` +
      `${dark ? '?' : cbEsc(familyOf(id).gen || R(id).year)} <small>${R(id).year}</small></button>`; }).join('');
  if (f.chips !== chips) { f.chips = chips; el.querySelector('.fam-gens').innerHTML = chips; }
}
// Card order. Across the list: unlocked first (release), then anything with a favorite, then the chosen key; a family
// counts as its unlocked models (or all, if none are): its earliest year, most power, least weight, its own name.
// Inside a family: by year for Make and Year, else by the same key.
function sortCarBrowser() {
  const box = document.querySelector('#garage .cars'), R = id => CB.row[id];
  const cmp = {
    make: (a, b) => a.make.localeCompare(b.make) || a.year - b.year || a.y0 - b.y0 || a.name.localeCompare(b.name),
    year: (a, b) => a.year - b.year || a.y0 - b.y0 || a.name.localeCompare(b.name),   // (y0: the first model year)
    hp: (a, b) => b.hp - a.hp || a.name.localeCompare(b.name),
    kg: (a, b) => a.kg - b.kg || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name) || a.year - b.year
  }, by = cmp[GARAGE_SORT] || cmp.make, inner = GARAGE_SORT === 'make' ? cmp.year : by;
  const carKey = id => ({make: MAKE_OF(R(id)), year: R(id).year, y0: cbYears(R(id))[0], hp: R(id).hp, kg: R(id).kg, name: R(id).name});
  for (const f of CB.fams) {
    f.order = f.ids.slice().sort((a, b) => inner(carKey(a), carKey(b)));
    const open = f.ids.filter(carUnlocked), ks = (open.length ? open : f.ids).map(carKey);
    f.key = f.ids.length === 1 ? ks[0] : {make: ks[0].make, year: Math.min(...ks.map(k => k.year)), y0: Math.min(...ks.map(k => k.y0)), hp: Math.max(...ks.map(k => k.hp)), kg: Math.min(...ks.map(k => k.kg)), name: f.name};
    f.locked = !open.length; f.fav = f.ids.some(id => TT_FAVS.has(id));
    if (f.built && f.ids.length > 1) { const body = f.el.querySelector('.fam-cars'); body.append(...f.order.map(id => cbCard(body, id))); }
  }
  CB.rank = Object.keys(CB.row).sort((a, b) => by(carKey(a), carKey(b)));   // (every car on its own, for the flat list)
  box.append(...CB.fams.slice().sort((a, b) => a.locked - b.locked || b.fav - a.fav || by(a.key, b.key)).map(f => f.el));
  CB.fams.forEach(famRefresh);
}
// What the car map has chosen (cmShows, 398): a family shows if any of its models does, and shows only those inside.
// CB.flat (the favorites, a short search): no families, just the cars themselves, each in its own place in the order
function filterCarBrowser() {
  document.querySelector('#garage .cars').classList.toggle('flat', !!CB.flat);
  const rank = CB.flat ? new Map(CB.rank.map((id, i) => [id, i])) : null;
  for (const f of CB.fams) {
    f.vis = f.ids.filter(cmShows);
    f.el.style.display = f.vis.length ? '' : 'none';
    if (f.ids.length > 1) { if (CB.flat && f.vis.length) famBuild(f); f.el.querySelector('.fam-cars').hidden = !(f.open || (CB.flat && f.vis.length)); }
    if (f.built) for (const id of f.ids) cbCard(f.ids.length > 1 ? f.el : f.el.parentNode, id).style.order = rank ? rank.get(id) : '';
    if (f.ids.length > 1 && f.built) for (const id of f.ids) cbCard(f.el, id).style.display = f.vis.includes(id) ? '' : 'none';
    famRefresh(f);
  }
}
// Opening a family (its card's head), and jumping to one model (its chip): the family opens and the card is shown
$('garage').addEventListener('click', e => {
  const head = e.target.closest('.fam-head'), chip = !head && e.target.closest('[data-gen]');
  if (head) { famOpen(CB.fams[head.closest('.car-fam').dataset.fam]); return; }
  if (!chip) return;
  cbShow(chip.dataset.gen, cmCalm() ? 'instant' : 'smooth');
});
// Shows one car's card in the list, its family opened, with a flash to find it by
function cbShow(id, behavior) {
  const f = CB.byId[id];
  if (f.ids.length > 1) famOpen(f, true);
  const card = f.ids.length > 1 ? cbCard(f.el, id) : f.el;
  card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');   // (restarts the highlight)
  card.focus({preventScroll: true});
  card.scrollIntoView({block: 'nearest', behavior});
}
// A new paint color on the model a family's card shows goes on that picture too (after 410's handler has saved it)
$('garage').addEventListener('click', e => {
  const row = e.target.closest('[data-paint]') && e.target.closest('[data-paintcar]'), f = row && CB.byId[row.dataset.paintcar];
  if (f) setTimeout(() => famRefresh(f));
});
