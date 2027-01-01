/* ---------- CrankCase Parts: the auto parts site on the garage computer ---------- */
// Made over 2026-12-31 (the user: "also remodel the crankcase page"): a parts store's site of its time, navy, yellow and red. Your car
// at the top, the departments down the side, and every part that goes on that car with how it stands: for sale, in the cart, on
// its way, on the shelf, owned, or on the car. The lists come from the game's own tables (partCatsFor, partTiersFor, S3_SVC, S3_UNI,
// S3_TOOLS), so a new part shows up by itself. What is in the cart is bought on its page (409-z-cart.js).
//   SM3.ppCar   the car shown (uid)      CC.at   the department: home, service, body, tires, a parts category, tools, orders
//   ccDepts     the departments there are for a car      ccRow   one thing for sale
// Styles: css/crankcase-site.css
const CC = {at: 'home'};
const CC_TAG = {buy: 'Fits', cart: 'In your cart', fitted: 'On the car', owned: 'You own it', shelf: 'On your shelf', free: 'No parts needed', full: 'Shelf full', big: 'No room for it', none: 'Not needed'};
const ccPartName = (car, cat) => cat === 'engine' ? 'Engine swaps' : cat === 'box' ? 'Transmissions' : cat === 'fi' ? 'Turbos and superchargers' : cat === 'tires' ? 'Tires' : partTiersFor(cat, rosterOf(car).body, (car.parts || {}).engine).name;
function ccDepts(car) {   // [[heading, [{id, name, icon, cats}]]]
  const out = [['Repair', [{id: 'service', name: 'Service and engine', icon: 'oil'}, {id: 'body', name: 'Body and paint', icon: 'paint'}]]];
  if (car) {
    const b = rosterOf(car).body, eng = (car.parts || {}).engine, L = [];
    for (const c of partCatsFor(b, eng)) {
      if (c === 'stability') continue;   // (the ATC's training is Bill's lesson, not a part)
      if (!TIRE_CATS.includes(c)) { const T = partTiersFor(c, b, eng); L.push({id: c, name: T.name, icon: T.icon, cats: [c]}); }
      else if (!L.some(d => d.id === 'tires')) L.push({id: 'tires', name: 'Tires', icon: 'tyre', cats: tireCatsFor(b, eng)});
    }
    if (fiListFor(b, eng).length > 1) L.push({id: 'fi', name: 'Turbos and superchargers', icon: 'turbo', cats: ['fi']});
    if (swapsFor(b).length > 1) L.push({id: 'engine', name: 'Engine swaps', icon: 'engine', cats: ['engine']});
    if (boxesFor(b).length > 1) L.push({id: 'box', name: 'Transmissions', icon: 'gearbox', cats: ['box']});
    if (L.length) out.push(['Performance', L]);
  }
  out.push(['Store', [{id: 'tools', name: 'Tools', icon: 'wrench'}, {id: 'orders', name: 'Your orders', icon: 'can'}]]);
  return out;
}
const ccIc = (n, c = 'ic') => `<svg class="${c}"><use href="#ic-${n}"/></svg>`;
// What fitting it takes, with what you lack marked
function ccNeeds(J) {
  if (!J || !J.skill) return '';
  const tick = (ok, t) => `<span class="${ok ? 'ok' : 'no'}">${ok ? '✓' : '✗'} ${t}</span>`;
  return `<div class="cc-needs"><i>To fit it:</i>${tick(s3HasSkill(J.skill), s3Skill(J.skill).name + ' lesson')}${J.tools.map(t => tick(t !== 'lift' && CAREER.tools.includes(t) || s3GarTool(t), s3Tool(t).name.toLowerCase())).join('')}</div>`;
}
function ccRow(car, key, name, stat, note, icon, J, n = 1) {
  const q = cartState(car, key), inIt = cartN(car, key), uni = !!S3_UNI[key], k = q.k === 'buy' && inIt ? 'cart' : q.k, have = uni && (q.n || q.way) ? `You have ${q.n || 0}${q.way ? `, and ${q.way} on the way` : ''}.` : '';
  const tag = k === 'way' ? `On its way: ${s3DueHtml(q.it, true)}` : k === 'buy' && (uni || !car || key.startsWith('tool:')) ? (key.startsWith('tool:') ? 'For sale' : 'Fits any car') : k === 'buy' && q.more ? `One ${s3FindItem(car, key) ? 'on your shelf' : 'on its way'}, room for another` : CC_TAG[k];
  const step = uni && k === 'cart' ? `<span class="sc-n"><button type="button" data-cc="n" data-key="${key}" data-d="-1" aria-label="One fewer">−</button><b>${Math.min(inIt, q.room)}</b><button type="button" data-cc="n" data-key="${key}" data-d="1" aria-label="One more"${inIt < q.room ? '' : ' disabled'}>+</button></span>` : '';
  const btn = k === 'buy' || k === 'cart' ? `<button type="button" class="cc-add${k === 'cart' ? ' in' : ''}" ${cartAttr(cartLoose(key) ? null : car, [key], n)} aria-pressed="${k === 'cart'}">${k === 'cart' ? 'Take out' : n > 1 ? `Add ${n} to cart` : 'Add to cart'}</button>` : '';
  return `<div class="cc-row ${k}"><span class="cc-pic">${ccIc(icon || 'wrench')}</span><div class="cc-what"><b>${name}</b>${stat ? `<span class="cc-stat">${stat}</span>` : ''}${note ? `<p>${note}</p>` : ''}${have ? `<p>${have}</p>` : ''}${k === 'fitted' || k === 'owned' ? '' : ccNeeds(J)}</div>
    <div class="cc-buy"><em>${tag}</em>${q.price && k !== 'fitted' && k !== 'owned' ? `<strong>${fmt$(q.price)}${uni ? '<small> each</small>' : ''}</strong>` : ''}${step}${btn}</div></div>`;
}
const CC_UNI_IC = {'svc:oil': 'oil', 'svc:patch': 'tyre', 'svc:rust': 'rust', 'svc:battery': 'wrench'};
function ccUni(car, key) { const U = S3_UNI[key], n = key === 'svc:rust' && car ? Math.max(1, Math.min(U.max || 9, rustPatches(car) - s3UniCount(key) - s3UniCount(key, true))) : 1; return ccRow(car, key, U.name, '', U.sub + (key === 'svc:rust' && car && car.rust > 0.5 ? ` Your ${carTitle(car)} needs ${rustPatches(car)}.` : ''), CC_UNI_IC[key], S3_SVC[key.slice(4)], n); }
function ccKit(car, kind) {
  const J = S3_SVC[kind], key = 'svc:' + kind;
  return ccRow(car, key, J.name + ' kit', '', J.fx ? J.what : kind === 'tires' ? `A full set of ${s3TireSet(car)}. You get money back for what is left on the old ones: ${fmt$(s3TireBack(car, {price: s3ItemPrice(car, key)}))} as they are now.` : kind === 'engine' ? 'Gaskets, rings, bearings and a timing set.' : 'Filler, sandpaper, clips and trim.', {tires: 'tyre', engine: 'engine', body: 'body'}[kind] || 'wrench', J);
}
const ccPanel = (car, q) => ccRow(car, 'panel:' + q.id, PANEL_JOBS[q.id].name, '', q.id === 'glass' ? 'Glass and seals.' : q.id.startsWith('lamps') ? 'Lamps, bulbs and trim.' : 'A straight one, painted to match.', 'body', s3PanelJob(q.id));
const ccPaint = car => ccRow(car, 'paint', 'Paint kit', '', 'Primer, base and clear in any color.', 'paint', {skill: 'body', tools: ['air', 'spray']});
const ccFault = car => car.nr && car.nr.known && S3_SVC[car.nr.k] && S3_SVC[car.nr.k].fx ? S3_UNI['svc:' + car.nr.k] ? ccUni(car, 'svc:' + car.nr.k) : ccKit(car, car.nr.k) : '';
function ccPart(car, cat, v) {
  const b = rosterOf(car).body, eng = (car.parts || {}).engine, T = ['engine', 'box', 'fi'].includes(cat) ? null : partTiersFor(cat, b, eng), t = T && T.tiers[v];
  const stat = cat === 'engine' ? `${ENGINES[v].hp} hp` : cat === 'fi' ? fiStat(b, eng, v) : t ? t.stat : '', note = cat === 'engine' ? ENGINES[v].spec + '.' : cat === 'fi' ? (fiListFor(b, eng).find(o => o[0] === v) || [])[2] : t ? kt(t.note || '') : '';
  return ccRow(car, `part:${cat}:${v}`, cat === 'engine' ? ENGINES[v].name : cat === 'box' ? boxName(b, v) : t ? t.name : s3PartName(b, cat, v, eng), stat || '', note || '', t ? T.icon : cat === 'fi' ? FI_ICON[v] : cat === 'box' ? 'gearbox' : 'engine', s3Job(car, 'part', cat, v));
}
function ccPartRows(car, cat) {
  const b = rosterOf(car).body, eng = (car.parts || {}).engine;
  const vals = cat === 'engine' ? swapsFor(b).slice(1) : cat === 'box' ? boxesFor(b) : cat === 'fi' ? fiListFor(b, eng).map(o => o[0]) : partTiersFor(cat, b, eng).tiers.map((_, i) => i);
  return vals.filter(v => partGoes(car, cat, v)).map(v => ccPart(car, cat, v)).join('');
}
// The front page: what this car could do with, going by its condition
function ccWants(car) {
  if (dcHides(car)) return `<p class="cc-tip">Your ${carTitle(car)} doesn't run, and you don't know why yet. Look at the car and find the fault first: then you know what to buy.</p>`;
  const out = [ccFault(car)], tread = treadOf(car);
  if (car.oil < 60) out.push(ccUni(car, 'svc:oil'));
  if (tread < 30 || tread < 60 && patchWhyNot(car)) out.push(ccKit(car, 'tires')); else if (tread < 60) out.push(ccUni(car, 'svc:patch'));
  if (car.engine < 75) out.push(ccKit(car, 'engine'));
  if (car.rust > 10) out.push(ccUni(car, 'svc:rust'));
  const P = panelList(car); if (P.length) out.push(...P.slice(0, 3).map(q => ccPanel(car, q))); else if (car.body < 75) out.push(ccKit(car, 'body'));
  const rows = out.filter(Boolean).join('');
  return rows ? `<h3>Your ${carTitle(car)} could use</h3>${rows}` : `<p class="cc-tip good">Your ${carTitle(car)} is in good shape: nothing it needs today.</p>`;
}
function ccMain(car, D) {
  const at = CC.at, title = (t, s = '') => `<h3>${t}</h3>${s ? `<p class="cc-tip">${s}</p>` : ''}`, none = '<p class="cc-tip">You need a car to shop for these. Try the Marketplace.</p>';
  if (at === 'home') {
    const tiles = D.map(([h, L]) => `<h3>${h}</h3><div class="cc-tiles">${L.map(d => `<button type="button" data-cc="at" data-at="${d.id}">${ccIc(d.icon)}<b>${d.name}</b></button>`).join('')}</div>`).join('');
    return (car ? ccWants(car) : none) + tiles;
  }
  if (at === 'service') return title('Service and engine', 'Kits for one car are sized for it as it is now. If it gets much worse before you do the job, you pay for the extra parts then.')
    + (car ? ccFault(car) : '') + ccUni(car, 'svc:oil') + ccUni(car, 'svc:patch') + (car && car.nr && car.nr.known && car.nr.k === 'battery' ? '' : ccUni(car, 'svc:battery')) + (car ? ccKit(car, 'tires') + ccKit(car, 'engine') : none);
  if (at === 'body') { const P = car ? panelList(car) : []; return title('Body and paint') + ccUni(car, 'svc:rust') + (car ? ccKit(car, 'body') + ccPaint(car) + (P.length ? title('Panels for your crash damage') + P.map(q => ccPanel(car, q)).join('') : '') : none); }
  if (at === 'tools') return title('Tools', `Tools stand in every garage you have. Bill's bay has all of them.`) + S3_TOOLS.map(t => ccRow(null, 'tool:' + t.id, t.name, '', t.what, {tire: 'tyre', laptop: 'chip', spray: 'paint', hoist: 'engine', weld: 'rust'}[t.id])).join('');
  if (at === 'orders') {
    const L = CAREER.inv.filter(i => !i.key.startsWith('cosm:')), way = L.filter(i => i.arrive > CAREER.day), shelf = L.filter(i => i.arrive <= CAREER.day);
    const list = (A, say) => A.map(i => `<div class="cc-order"><b>${s3InvName(i)}</b><span>${say(i)}</span><i>${fmt$(i.price)}</i></div>`).join('');
    return title('Your orders', `Orders come about ${PP_MIN} minutes after you place them, and the clock runs while you sit here.`) + `<h4>On the truck</h4>${list(way, i => s3DueHtml(i)) || '<p class="cc-tip">Nothing on its way.</p>'}<h4>On your shelf</h4>${list(shelf, s3MineFits) || '<p class="cc-tip">Nothing in stock.</p>'}<p class="cc-tip">To sell something back, see My Parts.</p>`;
  }
  const d = D.flatMap(g => g[1]).find(q => q.id === at), many = d.cats.length > 1, r = rosterOf(car), eng = (car.parts || {}).engine;
  const on = at === 'tires' ? s3TireSet(car) : at === 'engine' ? ENGINES[partOn(car, at)].name : at === 'box' ? boxName(r.body, partOn(car, at)) : at === 'fi' ? (fiListFor(r.body, eng).find(o => o[0] === partOn(car, at)) || ['', 'none'])[1] : partTiersFor(at, r.body, eng).tiers[partOn(car, at)].name;
  return title(d.name, `Everything here fits your ${carTitle(car)}. On it now: ${on.toLowerCase() === on ? on : on[0] + on.slice(1)}.${at === 'engine' || at === 'box' ? " This is a big job and needs a lift: Bill's bay has one." : ''}`)
    + d.cats.map(c => (many ? `<h4>${TIRE_GROUPS[c]}</h4>` : '') + ccPartRows(car, c)).join('');
}
function s3PartsPage() {
  s3DiyInit();
  if (!CAREER.cars.find(c => c.uid === SM3.ppCar)) SM3.ppCar = CAREER.current || (CAREER.cars[0] && CAREER.cars[0].uid);
  const car = CAREER.cars.find(c => c.uid === SM3.ppCar) || null, D = ccDepts(car);
  if (CC.at !== 'home' && !D.some(g => g[1].some(d => d.id === CC.at))) CC.at = 'home';   // (another car may not take that kind of part)
  const r = car && rosterOf(car), pic = car ? sideSvg(cosmCapable(r.body) ? cosmView(r.body, car.parts || {}, paintOf(car)) : Object.assign({}, CARS[r.body], {paint: paintOf(car)})) : '';
  const head = `<div class="cc-top"><button type="button" class="cc-logo" data-cc="at" data-at="home" aria-label="CrankCase Parts, front page"><b>CrankCase</b><i>PARTS</i></button><span class="cc-line">Parts, kits and tools, at your door in ${PP_MIN} minutes</span>${cartTab('crank', 'cc-cart')}</div>
    ${car ? `<div class="cc-car"><span class="cc-side">${pic}</span><label>Shopping for <select id="ppCar">${CAREER.cars.map(c => `<option value="${c.uid}"${c === car ? ' selected' : ''}>${cartCar(c)}</option>`).join('')}</select></label></div>` : ''}`;
  const item = (id, name, icon) => `<button type="button" data-cc="at" data-at="${id}"${CC.at === id && !CART.open ? ' class="on" aria-current="true"' : ''}>${ccIc(icon)}<span>${name}</span></button>`;
  const nav = `<nav class="cc-nav" aria-label="Departments">${item('home', 'Front page', 'rack')}${D.map(([h, L]) => `<h4>${h}</h4>${L.map(d => item(d.id, d.name, d.icon)).join('')}`).join('')}</nav>`;
  return `<div class="cc">${head}<div class="cc-cols">${nav}<div class="cc-main">${CART.open === 'crank' ? cartPage('crank') : ccMain(car, D)}</div></div><p class="cc-foot">CrankCase buys back kits and spare parts at half price: see My Parts. Fit parts at the car, with its work menu.</p></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-cc]'); if (!b || b.disabled || SM3.pc !== 'parts') return;
  if (b.dataset.cc === 'at') { CC.at = b.dataset.at; CART.open = ''; mcDraw(''); const nv = $('s3pc').querySelector('.cc-nav'), on = nv && nv.querySelector('.on'); if (on) nv.scrollLeft = on.offsetLeft - nv.offsetLeft - (nv.clientWidth - on.offsetWidth) / 2;   // (a phone's row of departments)
    const t = $('s3pc').querySelector('.cc-cols'), y = t ? t.offsetTop : 0; if (mkBody().scrollTop > y) mkBody().scrollTop = y; return; }
  if (b.dataset.cc === 'n') { const key = b.dataset.key, n = cartN(null, key) + Number(b.dataset.d); cartPut(null, key, n); careerSave(); mcDraw(''); }
});
document.addEventListener('change', e => { if (e.target.id === 'ppCar') { SM3.ppCar = Number(e.target.value); mcDraw(''); } });
