/* ---------- The shopping carts of the story's two parts sites: CrankCase Parts and Curb Appeal Customs ---------- */
// 2026-12-31, the user: "add shopping cart to curb appeal", "shopping cart can be added to from the work menu, same thing for
// performance parts, but the computer must be used to buy parts". So each site has a cart. Its pages and the workbench's buttons
// put things in; only the cart's own page, on a garage computer, buys, and buys everything at once (cartBuy).
//   CAREER.carts   {crank: [...], curb: [...]}, in the story save, each line {key, uid, n}: what (the same keys as CAREER.inv, 409-diy.js),
//                  the car it is for (null for tools and kits that fit any car), and how many (kits that fit any car only)
//   cartState      how a thing stands for a car now: k is buy, or why it can't be bought (fitted, owned, shelf, way, free, full, big,
//                  none, nofit, gone). Nothing about price or fit is saved: a line is looked at again each time it is shown or bought
//   cartLines      the cart's lines with that and their names and prices; only the lines that stand as buy are charged for
//   cartToggle     what every "Add to cart" button does (data-cart="store|uid|keys|n"): in, or out again if it is in already
//   cartPage       the cart's page, in either site (CART.open says whose). Styles: css/crankcase-site.css
const CART = {open: ''};
const CART_NAME = {crank: 'CrankCase', curb: 'Curb Appeal'};
const cartStore = key => key.startsWith('cosm:') ? 'curb' : 'crank';
const cartLoose = key => !!S3_UNI[key] || key.startsWith('tool:');   // (not for one car)
function cartOf(store) {
  if (!CAREER.carts || typeof CAREER.carts !== 'object') CAREER.carts = {};
  if (!Array.isArray(CAREER.carts[store])) CAREER.carts[store] = [];
  return CAREER.carts[store];
}
const cartFind = (car, key) => cartOf(cartStore(key)).find(e => e.key === key && (cartLoose(key) || (car && e.uid === car.uid)));
const cartN = (car, key) => { const e = cartFind(car, key); return e ? e.n || 1 : 0; };
const cartCount = store => cartOf(store).reduce((a, e) => a + (e.n || 1), 0);

// What of a kind of part is on the car, and does this one go on it as it is now (another engine can change that)?
const partOn = (car, cat) => { const p = car.parts || {}, b = rosterOf(car).body; return cat === 'engine' ? p.engine || b : cat === 'box' ? boxOf(b, p) : cat === 'fi' ? p.fi || 'none' : tierOf(p[cat]); };
function partGoes(car, cat, v) {
  const b = rosterOf(car).body, eng = (car.parts || {}).engine;
  if (cat === 'engine') return swapsFor(b).slice(1).includes(v);
  if (cat === 'box') return boxesFor(b).includes(v) && v !== factoryBox(b);
  if (cat === 'fi') return v !== 'none' && fiListFor(b, eng).some(o => o[0] === v);
  if (!partCatsFor(b, eng).includes(cat)) return false;
  const T = partTiersFor(cat, b, eng); return !!(v > 0 && T && T.tiers[v]);
}
function cartState(car, key) {
  s3DiyInit();
  const inv = CAREER.inv;
  if (key.startsWith('tool:')) {
    const t = s3Tool(key.slice(5)), it = inv.find(i => i.key === key); if (!t) return {k: 'none', price: 0};
    return {k: CAREER.tools.includes(t.id) ? 'owned' : it ? 'way' : t.big ? 'big' : 'buy', price: t.price, it, room: 1};
  }
  if (S3_UNI[key]) { const U = S3_UNI[key], n = s3UniCount(key), way = s3UniCount(key, true), room = (U.max || S3_UNI_MAX) - n - way; return {k: room > 0 ? 'buy' : 'full', price: U.price, n, way, room}; }
  if (!car || !CAREER.cars.includes(car)) return {k: 'gone', price: 0};
  if (key.startsWith('cosm:')) { const [, cat, n] = key.split(':'); return COSM_TIERS[cat] && cat !== 'top' && COSM_TIERS[cat].tiers[n] && cosmCapable(rosterOf(car).body) ? csState(car, cat, Number(n)) : {k: 'nofit', price: 0}; }
  const it = s3FindItem(car, key), way = s3FindItem(car, key, true);
  if (!key.startsWith('part:')) {   // (a kit or a panel, made up for this one car)
    const kind = key.slice(4), gone = key.startsWith('panel:') ? !panelList(car).some(q => q.id === key.slice(6)) : key.startsWith('svc:') && (!S3_SVC[kind] || S3_SVC[kind].fx && !(car.nr && car.nr.k === kind));
    return gone ? {k: 'none', price: 0} : {k: it ? 'shelf' : way ? 'way' : 'buy', price: s3ItemPrice(car, key), it: it || way};
  }
  const [, cat, raw] = key.split(':'), v = s3Val(cat, raw), body = rosterOf(car).body;
  if (!partGoes(car, cat, v)) return {k: 'nofit', price: 0};
  const price = s3ItemPrice(car, key);
  if (partOn(car, cat) === v) return {k: 'fitted', price};
  if (ownedOf(car, cat).includes(v)) return {k: 'owned', price};
  if (partIsDiy(body, cat, v, (car.parts || {}).engine)) return {k: 'free', price: 0};
  // (a part on the shelf fits any car of its model: with two of them that want it, a second can be ordered)
  const mine = inv.filter(i => i.key === key && i.body === body).length;
  if (mine >= cartWant(body, cat, v)) return {k: it ? 'shelf' : 'way', price, it: it || way};
  return {k: 'buy', price, more: mine > 0};
}
const cartWant = (body, cat, v) => CAREER.cars.filter(c => rosterOf(c).body === body && !ownedOf(c, cat).includes(v)).length;
const CART_WHY = {fitted: 'Already on the car', owned: 'You own it already', shelf: 'Already on your shelf', way: 'Already on its way', free: 'This job needs no parts now', full: 'Your shelf is full of these', big: 'There is no room for it', none: 'The car does not need this now', nofit: 'No longer fits the car', gone: 'For a car you no longer have'};
// Two cars alike are told apart by number, here and in both sites' lists of cars
const cartCar = c => { const L = CAREER.cars.filter(o => carTitle(o) === carTitle(c)); return carTitle(c) + (L.length > 1 ? ` (no. ${L.indexOf(c) + 1})` : ''); };
const cartItemName = (car, key) => cartRawName(car, key).replace(/^(.*?)(\w+) \((\w+)\)$/, (all, a, b, c) => b.toLowerCase() === c ? a + b : all);   // (not "Sport exhaust (exhaust)")
function cartRawName(car, key) {
  if (key.startsWith('tool:')) return (s3Tool(key.slice(5)) || {name: 'Tool'}).name;
  if (S3_UNI[key]) return S3_UNI[key].name;
  if (key === 'paint') return 'Paint kit';
  const [kind, cat, raw] = key.split(':');
  if (kind === 'panel') return (PANEL_JOBS[cat] || {name: 'Body panel'}).name;
  if (kind === 'svc') return `${(S3_SVC[cat] || {name: 'Repair'}).name} kit${key === 'svc:tires' && car ? ` (${s3TireSet(car)})` : ''}`;
  if (kind === 'cosm') { const T = COSM_TIERS[cat]; return !T || !T.tiers[raw] ? 'Cosmetic part' : `${car && cosmCapable(rosterOf(car).body) ? cosmTierOf(rosterOf(car).body, cat, Number(raw)).name : T.tiers[raw].name} (${T.name.toLowerCase()})`; }
  return car && partGoes(car, cat, s3Val(cat, raw)) ? s3PartName(rosterOf(car).body, cat, s3Val(cat, raw), (car.parts || {}).engine) : 'Part';
}
function cartLines(store) {
  const seen = {};
  return cartOf(store).map(e => {
    const car = cartLoose(e.key) ? null : CAREER.cars.find(c => c.uid === e.uid) || null, q = cartState(car, e.key);
    let k = q.k, n = e.n || 1;
    if (k === 'buy' && S3_UNI[e.key]) n = Math.min(n, q.room);
    if (k === 'buy' && car && /^(part|cosm):/.test(e.key)) {   // (the same part for two cars of one model: each needs its own, no more than that)
      const [, cat, raw] = e.key.split(':'), body = rosterOf(car).body, id = e.key + '|' + body, v = store === 'curb' ? Number(raw) : s3Val(cat, raw);
      if (CAREER.inv.filter(i => i.key === e.key && i.body === body).length + (seen[id] || 0) >= cartWant(body, cat, v)) k = 'shelf'; else seen[id] = (seen[id] || 0) + 1;
    }
    return {e, car, k, n, ok: k === 'buy', each: q.price, price: k === 'buy' ? q.price * n : 0, room: q.room || 1, name: k === 'gone' || k === 'nofit' ? e.name || cartItemName(car, e.key) : cartItemName(car, e.key)};
  });
}
const cartTotal = store => cartLines(store).reduce((a, l) => a + l.price, 0);

// ---- In and out
function cartPut(car, key, n = 1) {   // how many are in it then
  const q = cartState(car, key), e = cartFind(car, key); if (q.k !== 'buy') return 0;
  n = S3_UNI[key] ? Math.max(0, Math.min(n, q.room)) : 1;
  if (!n) { cartDrop(car, key); return 0; }
  if (e) { if (S3_UNI[key]) e.n = n; } else cartOf(cartStore(key)).push(Object.assign({key, uid: cartLoose(key) ? null : car.uid, name: cartItemName(car, key)}, S3_UNI[key] ? {n} : {}));
  return n;
}
function cartDrop(car, key) { const L = cartOf(cartStore(key)), i = L.indexOf(cartFind(car, key)); if (i >= 0) L.splice(i, 1); return i >= 0; }
function cartToggle(car, keys, n = 1) {   // what to say about it, or '' if there was nothing to do
  const at = CART_NAME[cartStore(keys[0])], names = keys.map(k => cartItemName(car, k));
  if (keys.every(k => cartFind(car, k))) { keys.forEach(k => cartDrop(car, k)); careerSave(); return `Out of your ${at} cart: ${names.join(', ')}.`; }
  const got = keys.map((k, i) => { const m = cartFind(car, k) ? 0 : cartPut(car, k, n); return m ? (m > 1 ? m + ' × ' : '') + names[i] : ''; }).filter(Boolean);
  if (!got.length) return '';
  careerSave(); return `In your ${at} cart: ${got.join(', ')}.${SM3.pc ? '' : ' Buy it on a garage computer.'}`;
}
const cartAttr = (car, keys, n = 1) => `data-cart="${cartStore(keys[0])}|${car ? car.uid : ''}|${keys.join(',')}|${n}"`;
// The workbench's button: Add to cart with its price, or what is in it and out again
function cartBtn(car, keys, n = 1, tool = '') {
  keys = [].concat(keys); const L = keys.map(k => cartState(car, k)); if (L.some(q => q.k !== 'buy')) return '';
  const inIt = keys.every(k => cartFind(car, k)), sum = L.reduce((a, q) => a + q.price, 0) * n;
  return `<button type="button" class="cr-btn${inIt || tool ? ' ghost' : ''}" ${cartAttr(car, keys, n)} aria-pressed="${inIt}">${inIt ? `${tool || (n > 1 ? cartN(car, keys[0]) : '')}${tool || n > 1 ? ' in' : 'In'} your cart · take out` : `${tool || 'Add' + (n > 1 ? ' ' + n : '')} to cart · ${fmt$(sum)}`}</button>`;
}
// What a blocked job is short of that CrankCase sells (s3GateHtml, 409-diy.js): its part or patches, and the tools you lack
function cartGateBtns(g) {
  const out = [], J = g.J || {}, tools = (J.tools || []).filter(t => !s3ToolHere(t) && cartState(null, 'tool:' + t).k === 'buy');
  if (J.item) {
    const want = J.item === 'svc:rust' ? rustPatches(g.car) - s3UniCount(J.item) - s3UniCount(J.item, true) : g.item || s3FindItem(g.car, J.item, true) ? 0 : 1;
    if (want > 0) out.push(cartBtn(g.car, J.item, want));
  }
  if (tools.length) out.push(cartBtn(g.car, tools.map(t => 'tool:' + t), 1, tools.length > 1 ? 'Tools' : 'Tool'));
  return out.join('');
}
function cartBenchLine() {   // (at the head of the workbench)
  const L = ['crank', 'curb'].filter(s => cartOf(s).length).map(s => `${CART_NAME[s]} ${cartCount(s)} (${fmt$(cartTotal(s))})`);
  return L.length ? `<p class="sub cart-line">In your carts: ${L.join(', ')}. Nothing is bought until you order on a garage computer.</p>` : '';
}

// ---- Buying: everything that stands as buy, at once, or nothing if you can't pay for it all
function cartBuy(store) {
  s3DiyInit();
  const L = cartLines(store), good = L.filter(l => l.ok), total = good.reduce((a, l) => a + l.price, 0), bad = L.filter(l => !l.ok);
  if (!good.length || total > CAREER.money) return '';
  for (const l of good) {
    const key = l.e.key, r = l.car && rosterOf(l.car), when = {price: l.each, arrive: CAREER.day + 1, due: s3NowMin() + PP_MIN};
    if (!l.car) for (let i = 0; i < l.n; i++) CAREER.inv.push(Object.assign({key, name: l.name}, when));
    else CAREER.inv.push(Object.assign({key, body: r.body, uid: l.car.uid, name: `${l.name} for ${/^(part|cosm):/.test(key) ? 'the ' + r.name : 'your ' + carTitle(l.car)}`}, when, key === 'svc:tires' ? {set: tireSetKey(l.car.parts)} : {}));
  }
  CAREER.money -= total; CAREER.carts[store] = []; careerSave();
  const n = good.reduce((a, l) => a + l.n, 0);
  return `Ordered: ${n === 1 ? good[0].name : n + ' things'}, ${fmt$(total)}. ${n === 1 ? "It's" : "They're"} here in about ${PP_MIN} minutes.${bad.length ? ` Left out, and not charged for: ${bad.map(l => l.name).join(', ')}.` : ''}`;
}

// ---- The page
const cartTab = (store, cls) => { const n = cartCount(store); return `<button type="button" class="${cls}${CART.open === store ? ' on' : ''}" data-sc="open"><svg viewBox="0 0 24 20" width="22" height="18" aria-hidden="true"><path d="M1 2h4l3 11h11l3-8H7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="10" cy="17" r="2" fill="currentColor"/><circle cx="18" cy="17" r="2" fill="currentColor"/></svg><span>Cart${n ? ` (${n}) · ${fmt$(cartTotal(store))}` : ': empty'}</span></button>`; };
function cartPage(store) {
  const L = cartLines(store), good = L.filter(l => l.ok), bad = L.length - good.length, total = good.reduce((a, l) => a + l.price, 0), short = total - CAREER.money;
  const back = `<button type="button" class="sc-back" data-sc="back">${L.length ? 'Keep shopping' : 'Back to the shop'}</button>`;
  if (!L.length) return `<div class="sc"><h3>Your cart is empty</h3><p>Put parts in it here, or from the work menu at a car. Nothing is paid for until you order.</p>${back}</div>`;
  const rows = L.map((l, i) => `<div class="sc-row${l.ok ? '' : ' bad'}"><div><b>${l.name}</b><small>${l.car ? 'For your ' + cartCar(l.car) : l.e.key.startsWith('tool:') ? 'For your garages' : S3_UNI[l.e.key] ? 'Fits any car' : ''}</small>${l.ok ? '' : `<small class="sc-why">${CART_WHY[l.k] || 'Not for sale now'}. It won't be ordered.</small>`}</div>
      ${S3_UNI[l.e.key] && l.ok ? `<span class="sc-n"><button type="button" data-sc="less" data-i="${i}" aria-label="One fewer"${l.n > 1 ? '' : ' disabled'}>−</button><b>${l.n}</b><button type="button" data-sc="more" data-i="${i}" aria-label="One more"${l.n < l.room ? '' : ' disabled'}>+</button></span>` : '<span></span>'}
      <span class="sc-price">${l.ok ? fmt$(l.price) : '—'}</span><button type="button" class="sc-out" data-sc="out" data-i="${i}" aria-label="Take out: ${l.name}">Take out</button></div>`).join('');
  return `<div class="sc"><h3>Your cart</h3><div class="sc-list">${rows}</div>
    <div class="sc-sum"><div><span>Total</span><b>${fmt$(total)}</b></div><div><span>Your cash</span><b>${fmt$(CAREER.money)}</b></div>${short > 0 ? `<div class="sc-short"><span>Short by</span><b>${fmt$(short)}</b></div>` : `<div><span>Cash after</span><b>${fmt$(CAREER.money - total)}</b></div>`}</div>
    ${short > 0 ? '<p class="sc-tell">Not enough cash for all of it. Take something out, or come back with more: the cart is kept.</p>' : ''}${bad ? `<p class="sc-tell">${bad === 1 ? 'One thing here' : bad + ' things here'} can't be ordered any more. ${good.length ? 'Ordering leaves it out and does not charge for it.' : 'Take it out to clear the cart.'}</p>` : ''}
    <div class="sc-go">${back}<button type="button" class="sc-buy" data-sc="go"${!good.length || short > 0 ? ' disabled' : ''}>${!good.length ? 'Nothing to order' : short > 0 ? `You need ${fmt$(short)} more` : `Place order · ${fmt$(total)}`}</button></div>
    <p class="sc-note">All of it comes in about ${PP_MIN} minutes.${store === 'crank' ? ' Repair kits are priced for the car as it is now.' : ''}</p></div>`;
}
function cartShow(store, note = '') { if (!CART.open !== !store) mkBody().scrollTop = 0; CART.open = store; mcDraw(note); }
// Escape goes back from the cart to its shop (s3PcKey, 408)
function cartKey(e) {
  if (!CART.open || (e.code !== 'Escape' && e.code !== 'Backquote') || pcMenuUp()) return false;
  e.preventDefault(); cartShow(''); return true;
}
document.addEventListener('click', e => { const p = e.target.closest && e.target.closest('#s3pc [data-pc]'); if (p && p.dataset.pc !== 'start') CART.open = ''; }, true);   // (off to another page: first, before that page is drawn)
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cart]');
  if (c && !c.disabled && SM3.on) {
    const [, uid, keys, n] = c.dataset.cart.split('|'), car = CAREER.cars.find(q => q.uid === Number(uid)) || null, say = cartToggle(car, keys.split(','), Number(n) || 1);
    if (say) { sfx(/^In /.test(say) ? 'ding' : 'clunk'); mcSay(say, 4); }
    return mcDraw();
  }
  const b = e.target.closest('#s3pc [data-sc]'); if (!b || b.disabled) return;
  const store = SM3.pc === 'looks' ? 'curb' : SM3.pc === 'parts' ? 'crank' : ''; if (!store) return;
  const k = b.dataset.sc, L = cartOf(store), i = Number(b.dataset.i), q = L[i];
  if (k === 'open') return cartShow(CART.open ? '' : store);
  if (k === 'back') return cartShow('');
  if (k === 'go') { const say = cartBuy(store); if (!say) return mcDraw(); sfx('ding'); return cartShow('', say); }
  if (!q) return;
  if (k === 'out') L.splice(i, 1);
  else { const l = cartLines(store)[i]; q.n = Math.max(1, Math.min(l.room, l.n + (k === 'more' ? 1 : -1))); }
  careerSave(); mcDraw('');
  if (k === 'out') { const T = $('s3pc').querySelectorAll('[data-sc="out"]'), to = T[Math.min(i, T.length - 1)] || $('s3pc').querySelector('[data-sc="back"]'); if (to) to.focus({preventScroll: true, focusVisible: false}); }   // (the next one down)
});
