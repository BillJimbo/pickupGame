/* ---------- My Parts: everything you own, on one page of the garage computer ---------- */
// 2026-12-29, the user: "is there any way i can see what parts i have". It only reads: what is on the shelf and on the way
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
  const T = COSM_TIERS[cat] || partTiersFor(cat, body, eng), t = T && T.tiers[val];
  return t ? `${t.name} (${T.name.toLowerCase()})` : null;
}
// Owned, but not on the car now. Tires have their own lines
function s3MineSpare(car) {
  const p = car.parts || {}, out = [];
  for (const [key, list] of Object.entries(car.owned || {})) {
    const cat = key.split(':')[0]; if (cat === 'tyres' || cat === 'dirt') continue;
    const on = cat === 'fi' ? (key === ownedKey(car, 'fi') ? p.fi : null) : cat === 'engine' || cat === 'box' ? p[cat] : tierOf(p[cat]);
    for (const v of list) if (v !== on && !(cat === 'engine' && v === car.factoryEngine)) { const n = s3MineName(car, key, v); if (n) out.push(n); }
  }
  return out;
}
function s3MineTires(car) {
  const body = rosterOf(car).body; if (CARS[body].horse) return [];
  const on = tireSetKey(car.parts), eng = (car.parts || {}).engine, keys = ['stock'];
  for (const cat of ['tyres', 'dirt']) for (const v of ownedOf(car, cat)) keys.push(cat + ':' + v);
  if (!keys.includes(on)) keys.push(on);
  return keys.sort((a, b) => (b === on) - (a === on)).map(k => {
    const [cat, v] = k.split(':'), T = k === 'stock' ? null : partTiersFor(cat, body, eng), n = patchesLeft(car, k), w = setTread(car, k);
    return {name: k === 'stock' ? 'Stock tires' : T ? T.tiers[Number(v)].name : 'Tires', on: k === on, w, n};
  });
}
function s3MinePage() {
  s3DiyInit();
  const head = t => `<h4 class="bs-h" style="margin:18px 0 4px">${t}</h4>`, row = (b, sub, right = '') => `<div class="pp-row"><div><b>${b}</b>${sub ? `<div class="sub">${sub}</div>` : ''}</div><span class="cr-price">${right}</span><span></span></div>`;
  const tool = it => it.key.startsWith('tool:');
  // Alike ones on one line, with how many
  const stack = L => { const M = new Map(); for (const it of L) { const n = s3InvName(it), m = M.get(n) || M.set(n, {it, n: 0}).get(n); m.n++; } return [...M].map(([n, m]) => row(n, s3MineFits(m.it), '× ' + m.n)).join(''); };
  const shelf = CAREER.inv.filter(it => it.arrive <= CAREER.day && !tool(it)), way = CAREER.inv.filter(it => it.arrive > CAREER.day);
  const cars = CAREER.cars.map(car => {
    const fit = partsList(car), spare = s3MineSpare(car), line = (k, t) => `<div class="sub"><span style="color:#8fa3b8">${k}</span> ${t}</div>`;
    return `<div class="cr-card"><h3>${carTitle(car)}</h3>${line('Fitted:', fit.length ? fit.join(', ') : 'nothing, bone stock')}${line('Spare:', spare.length ? spare.join(', ') : 'nothing')}
      ${s3MineTires(car).map(t => `<div class="cr-row"><span class="sub">${t.name}${t.on ? ' (on the car)' : ''}</span><span class="sub"><b style="color:${condColor(t.w)}">${Math.round(t.w)}%</b> · ${t.n > 0 ? `${t.n} patch${t.n === 1 ? '' : 'es'} left` : 'no patches left'}</span></div>`).join('')}</div>`;
  }).join('');
  return `<p class="pc-tip">Fit parts and do repairs at a car: look at it and ${touchOn() && !PAD.live ? "use its Work button" : padRoom("press R")}. A car's stock parts always stay with it. Order more on CrankCase Parts.</p>
    ${head('On the shelf')}${shelf.length ? stack(shelf) : '<p class="sub">Nothing waiting to be used.</p>'}
    ${way.length ? head('Arriving tomorrow') + stack(way) : ''}
    ${head('On and for your cars')}${cars ? `<div class="cr-list">${cars}</div>` : '<p class="sub">No cars.</p>'}
    ${head('Tools')}${CAREER.tools.map(id => s3Tool(id)).filter(Boolean).map(t => row(t.name, t.what)).join('') || '<p class="sub">None.</p>'}`;
}
// Who a thing on the shelf is for
function s3MineFits(it) {
  if (it.key.startsWith('tool:')) return 'Tool';
  if (S3_UNI[it.key]) return 'Fits any car';
  if (!/^(svc|panel):|^paint$/.test(it.key)) return CAREER.cars.some(c => rosterOf(c).body === it.body) ? 'Ready to fit' : "Doesn't fit any car you have now";
  return CAREER.cars.some(c => c.uid === it.uid) ? 'Ready to use' : 'For a car you no longer have';
}
