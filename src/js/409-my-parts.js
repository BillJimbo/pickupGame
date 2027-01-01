/* ---------- My Parts: everything you own, on one page of the garage computer ---------- */
// 2026-12-29, the user: "is there any way i can see what parts i have"; and "let me sell parts too": CrankCase buys
// back what is on the shelf and spare parts at half price (s3SellPart). It shows what is on the shelf and on the way
// (CAREER.inv, 409-diy.js), then car by car what is fitted (partsList), what is owned but off the car (car.owned), and each
// set of tires with its wear and the patches it can still take (310), then your tools.
function s3MineName(car, key, val) {
  const body = rosterOf(car).body, eng = (car.parts || {}).engine, cat = key.split(':')[0];
  if (cat === 'engine') return ENGINES[val] ? ENGINES[val].name : null;
  if (cat === 'box') return boxName(body, val);
  if (cat === 'fi') {   // (kept by the kind of engine it goes on)
    const L = {diesel: FI_DIESEL, dieselNA: FI_DIESEL_NA, factory: FI_FACTORY, blown: FI_BLOWN, petrol: FI_PETROL}[key.slice(3)], o = (L || []).find(x => x[0] === val);
    return o ? o[1] + ' kit' + (key === ownedKey(car, 'fi') ? '' : ' (for another engine)') : null;
  }
  const T = COSM_TIERS[cat] || partTiersFor(cat, body, eng), t = T && (COSM_TIERS[cat] && cosmCapable(body) ? cosmTierOf(body, cat, val) : T.tiers[val]);
  return t ? `${t.name} (${T.name.toLowerCase()})` : null;
}
// Owned, but not on the car now: [{key, val, name}]. Tires have their own lines
function s3MineSpare(car) {
  const p = car.parts || {}, out = [];
  for (const [key, list] of Object.entries(car.owned || {})) {
    const cat = key.split(':')[0]; if (TIRE_CATS.includes(cat)) continue;
    const on = cat === 'fi' ? (key === ownedKey(car, 'fi') ? p.fi : null) : cat === 'engine' || cat === 'box' ? p[cat] : tierOf(p[cat]);
    for (const v of list) if (v !== on && !(cat === 'engine' && v === car.factoryEngine)) { const name = !partIsDiy(rosterOf(car).body, cat, v, p.engine) && s3MineName(car, key, v); if (name) out.push({key, val: v, name}); }
  }
  return out;
}
// ---- Selling: half of what it costs new (tires by the tread left as well). A part sold leaves the car's own price too:
// carValue counts half of partsSpent, so without that it would be paid for twice
const S3_SELL = 0.5;
function s3PartNew(car, key, val) {
  const r = rosterOf(car), cat = key.split(':')[0];
  if (COSM_TIERS[cat]) return (cosmTierOf(r.body, cat, val).price || 0) * tierMul(r.tier);
  if (cat === 'fi') { const L = {diesel: PART_PRICES.fiDiesel, dieselNA: PART_PRICES.fiDieselNA, factory: PART_PRICES.fiFactory, blown: PART_PRICES.fiBlown, petrol: PART_PRICES.fi}[key.slice(3)]; return Math.round(((L || {})[val] || 0) * tierMul(r.tier) * 0.7); }
  return s3ItemPrice(car, `part:${cat}:${val}`) || 0;
}
const s3PartWorth = (car, key, val) => Math.round(s3PartNew(car, key, val) * S3_SELL * (TIRE_CATS.includes(key) ? setTread(car, key + ':' + val) / 100 : 1));
// (one bought before its job became free goes back for all it cost)
const s3ShelfFree = it => { const [k, cat, v] = it.key.split(':'); return k === 'part' && partIsDiy(it.body, cat, s3Val(cat, v), ((CAREER.cars.find(c => c.uid === it.uid) || {}).parts || {}).engine); };
const s3ShelfWorth = it => Math.round((it.price ?? (S3_UNI[it.key] || {}).price ?? 0) * (s3ShelfFree(it) ? 1 : S3_SELL));
function s3SellPart(car, key, val) {   // a spare one of this car's: what it brought, or 0
  const list = (car.owned || {})[key], cat = key.split(':')[0], tire = TIRE_CATS.includes(key), i = list ? list.indexOf(val) : -1;
  if (i < 0 || (tire ? tireSetKey(car.parts) === key + ':' + val : !s3MineSpare(car).some(q => q.key === key && q.val === val))) return 0;
  const got = s3PartWorth(car, key, val);
  car.partsSpent = Math.max(0, (car.partsSpent || 0) - s3PartNew(car, key, val));
  list.splice(i, 1);
  if (tire) for (const k of ['treads', 'patches']) if (car[k]) delete car[k][key + ':' + val];   // (another set bought later is new)
  CAREER.money += got; careerSave();
  return got;
}
// A Sell button; anything worth $100 or more asks once more
let S3_ASK = {id: '', t: 0};
const s3SellBtn = (id, worth) => { const ask = S3_ASK.id === id && Date.now() - S3_ASK.t < 8000; return `<button type="button" class="cr-btn${ask ? '' : ' ghost'}" data-sell="${id}">${ask ? `Sell it for ${fmt$(worth)}?` : `Sell · ${fmt$(worth)}`}</button>`; };
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-sell]'); if (!b || SM3.pc !== 'mine') return;
  const id = b.dataset.sell, [uid, key, raw] = id.split('|'), it = uid === 'shelf' ? CAREER.inv[Number(key)] : null, car = it ? null : CAREER.cars.find(c => c.uid === Number(uid));
  if (!it && !car) return;
  const val = it ? 0 : s3Val(key.split(':')[0], raw), worth = it ? s3ShelfWorth(it) : s3PartWorth(car, key, val);
  let note = '';
  if (worth >= 100 && !(S3_ASK.id === id && Date.now() - S3_ASK.t < 8000)) S3_ASK = {id, t: Date.now()};
  else {
    S3_ASK = {id: '', t: 0};
    const name = it ? s3InvName(it) : s3MineName(car, key, val);
    if (it) { if (it.arrive > CAREER.day || it.key.startsWith('tool:')) return; CAREER.inv.splice(Number(key), 1); CAREER.money += worth; careerSave(); }
    else if (!s3SellPart(car, key, val)) return;
    sfx('ding'); note = `Sold: ${name}, ${fmt$(worth)}.`;
  }
  const top = $('s3pc').querySelector('.pc-body').scrollTop;
  s3PcRender(note); $('s3pc').querySelector('.pc-body').scrollTop = top;
  const again = [...$('s3pc').querySelectorAll('[data-sell]')].find(x => x.dataset.sell === id); if (again) again.focus({preventScroll: true});
});
function s3MineTires(car) {
  const body = rosterOf(car).body; if (CARS[body].horse) return [];
  const on = tireSetKey(car.parts), eng = (car.parts || {}).engine, keys = ['stock'];
  for (const cat of TIRE_CATS) for (const v of ownedOf(car, cat)) keys.push(cat + ':' + v);
  if (!keys.includes(on)) keys.push(on);
  return keys.sort((a, b) => (b === on) - (a === on)).map(k => {
    const [cat, v] = k.split(':'), T = k === 'stock' ? null : partTiersFor(cat, body, eng), n = patchesLeft(car, k), w = setTread(car, k);
    return {cat, v: Number(v), name: k === 'stock' ? 'Stock tires' : T ? T.tiers[Number(v)].name : 'Tires', on: k === on, w, n};
  });
}
function s3MinePage() {
  s3DiyInit();
  const head = t => `<h4 class="bs-h" style="margin:18px 0 4px">${t}</h4>`, row = (b, sub, right = '', btn = '') => `<div class="pp-row"><div><b>${b}</b>${sub ? `<div class="sub">${sub}</div>` : ''}</div><span class="cr-price">${right}</span>${btn || '<span></span>'}</div>`;
  const tool = it => it.key.startsWith('tool:');
  // Alike ones on one line, with how many
  const stack = (L, sell) => { const M = new Map(); for (const it of L) { const n = s3InvName(it), m = M.get(n) || M.set(n, {it, n: 0}).get(n); m.n++; } return [...M].map(([n, m]) => row(n, s3MineFits(m.it), '× ' + m.n, sell ? s3SellBtn('shelf|' + CAREER.inv.indexOf(m.it), s3ShelfWorth(m.it)) : '')).join(''); };
  const shelf = CAREER.inv.filter(it => it.arrive <= CAREER.day && !tool(it)), way = CAREER.inv.filter(it => it.arrive > CAREER.day);
  const cars = CAREER.cars.map(car => {
    const fit = partsList(car), spare = s3MineSpare(car), line = (k, t) => `<div class="sub"><span style="color:#8fa3b8">${k}</span> ${t}</div>`;
    return `<div class="cr-card"><h3>${carTitle(car)}</h3>${line('Fitted:', fit.length ? fit.join(', ') : 'nothing, bone stock')}${spare.length ? '' : line('Spare:', 'nothing')}${spare.map(q => `<div class="cr-row"><span class="sub"><span style="color:#8fa3b8">Spare:</span> ${q.name}</span>${s3SellBtn(`${car.uid}|${q.key}|${q.val}`, s3PartWorth(car, q.key, q.val))}</div>`).join('')}
      ${s3MineTires(car).map(t => `<div class="cr-row"><span class="sub">${t.name}${t.on ? ' (on the car)' : ''}</span><span class="sub"><b style="color:${condColor(t.w)}">${Math.round(t.w)}%</b> · ${t.n > 0 ? `${t.n} patch${t.n === 1 ? '' : 'es'} left` : 'no patches left'}${!t.on && t.cat !== 'stock' ? ' ' + s3SellBtn(`${car.uid}|${t.cat}|${t.v}`, s3PartWorth(car, t.cat, t.v)) : ''}</span></div>`).join('')}</div>`;
  }).join('');
  return `<p class="pc-tip">Fit parts and do repairs at a car: look at it and ${touchOn() && !PAD.live ? "use its Work button" : padRoom("press R")}. CrankCase buys back kits and spare parts at half price, Curb Appeal's too, and tires by the tread left. To sell a part that is on a car, take it off first. Stock parts always stay with the car.</p>
    ${head('On the shelf')}${shelf.length ? stack(shelf, true) : '<p class="sub">Nothing waiting to be used.</p>'}
    ${way.length ? head('On the way') + stack(way) : ''}
    ${head('On and for your cars')}${cars ? `<div class="cr-list">${cars}</div>` : '<p class="sub">No cars.</p>'}
    ${head('Tools')}${CAREER.tools.map(id => s3Tool(id)).filter(Boolean).map(t => row(t.name, t.what)).join('') || '<p class="sub">None.</p>'}`;
}
// Who a thing on the shelf is for
function s3MineFits(it) {
  if (it.key.startsWith('tool:')) return 'Tool';
  if (S3_UNI[it.key]) return 'Fits any car';
  if (s3ShelfFree(it)) return 'Not needed any more: that job is free now. Sell it back for all it cost';
  if (!/^(svc|panel):|^paint$/.test(it.key)) return CAREER.cars.some(c => rosterOf(c).body === it.body) ? 'Ready to fit' : "Doesn't fit any car you have now";
  const car = CAREER.cars.find(c => c.uid === it.uid);
  if (car && it.set && it.set !== tireSetKey(car.parts)) return `Put the ${s3TireSet(car, it.set)} on to use it`;
  return car ? 'Ready to use' : 'For a car you no longer have';
}
