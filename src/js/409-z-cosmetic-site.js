/* ---------- Curb Appeal Customs: the cosmetic parts site on the garage computer ---------- */
// The cosmetic mods (405-cosmetics.js) as a shop (2026-12-31; the user: "add a website for cosmetic parts", the parts there were
// and new ones). Pick one of your cars and a category, and any part is shown on that car before you pay: its own paint, dents and
// the parts already on it, from any side. What you order comes like a CrankCase order, about ten minutes later, and waits on the
// shelf (CAREER.inv) under the key cosm:<category>:<tier>. Fitting it is the workbench's job as before (s3LightJob, 409-diy.js):
// cosmFit takes the part off the shelf, and nothing is paid then. The workbench's own price buttons order from here too.
//   CS: the car (uid), category, tier, angle and close-up on show. csState: how a part stands for a car. csOrder: buys one.
//   csDraw: the picture, by the walk-around garage's renderer as the Marketplace's photos are (409-market-photos.js), so it works
//   with both kinds of car models; without WebGL it is the side drawing from the cards.
// Not sold here: tops, which are free at the workbench. Styles: css/cosmetic-site.css
const CS = {uid: null, cat: 'rims', n: 0, a: 0.7, near: false, scene: null, drag: null, due: false};
const CS_NEW = {wing: [5], skirts: [2], rims: [6, 7, 8, 9], rack: [5, 6], hood: [3], tint: [4, 5], lamps: [1, 2]};
const CS_ORDER = ['rims', 'ride', 'flares', 'wing', 'splitter', 'skirts', 'hood', 'bumper', 'lamps', 'rack', 'tint', 'flaps'];   // (wheels first: what everybody comes for)
// Where you stand to see each kind of part: the angle round the car from its nose, and the place a close-up looks at [along, height]
const CS_VIEW = {wing: [2.45, G => [G.uBack, G.deckZ + 0.15]], splitter: [0.55, G => [G.uMax, G.lowF + 0.1]], bumper: [0.55, G => [G.uMax, 0.55]], lamps: [0.4, G => [G.uMax, 0.5]], hood: [0.62, G => [G.wsU + 0.5, G.noseTop]],
  rims: [1.15, G => [G.uF, G.r]], flares: [1.05, G => [G.uF, G.r * 1.6]], ride: [1.35, G => [G.mid, G.r]], skirts: [1.3, G => [G.mid, G.sill]], flaps: [2.1, G => [G.uR, G.r]], tint: [1.1, G => [G.mid, Math.max(1, G.roofZ - 0.2)]], rack: [0.8, G => [G.bed ? G.bed.u1 : G.mid, Math.max(1, G.roofZ)]]};
const csCats = id => { const L = cosmCatsFor(id); return CS_ORDER.filter(c => L.includes(c)); };
const csCar = () => CAREER.cars.find(c => c.uid === CS.uid);
const csKey = (cat, n) => `cosm:${cat}:${n}`;
const csPrice = (car, cat, n) => { const r = rosterOf(car); return Math.round((cosmTierOf(r.body, cat, n).price || 0) * tierMul(r.tier)); };
// How a part stands for a car: {k: 'stock' | 'nofit' | 'fitted' | 'owned' | 'shelf' | 'way' | 'buy', price, it, more}. A part on the
// shelf fits any car of its model, so with two of them you can order a second (more: one is there already)
function csState(car, cat, n) {
  const body = rosterOf(car).body, key = csKey(cat, n), price = csPrice(car, cat, n), on = cosmTier(body, car.parts, cat);
  if (!cosmFits(body, cat, n)) return {k: 'nofit', price};
  if (on === n) return {k: n ? 'fitted' : 'stock', price};
  if (!n) return {k: 'stock', price, off: true};
  if (ownedOf(car, cat).includes(n)) return {k: 'owned', price};
  const mine = (CAREER.inv || []).filter(it => it.key === key && it.body === body), it = s3FindItem(car, key), way = s3FindItem(car, key, true);
  const need = CAREER.cars.filter(c => rosterOf(c).body === body && !ownedOf(c, cat).includes(n)).length;
  if (mine.length >= need) return it ? {k: 'shelf', price, it} : {k: 'way', price, it: way};
  return {k: 'buy', price, more: mine.length > 0};
}
function csOrder(car, cat, n) {
  s3DiyInit();
  if (!car || !COSM_TIERS[cat] || cat === 'top' || !(n > 0)) return '';
  const q = csState(car, cat, n), r = rosterOf(car); if (q.k !== 'buy' || q.price > CAREER.money) return '';
  const name = `${cosmTierOf(r.body, cat, n).name} (${COSM_TIERS[cat].name.toLowerCase()}) for the ${r.name}`;
  CAREER.money -= q.price;
  CAREER.inv.push({key: csKey(cat, n), body: r.body, uid: car.uid, name, price: q.price, arrive: CAREER.day + 1, due: s3NowMin() + PP_MIN}); careerSave();
  return `Ordered: ${name}, ${fmt$(q.price)}. It's here in about ${PP_MIN} minutes.`;
}

// ---- The page
function csPick(car, cat, n) {   // (with no tier asked for: the one on the car, or the first that fits)
  const body = rosterOf(car).body, L = csCats(body);
  CS.uid = car.uid; if (!L.length) return;
  CS.cat = L.includes(cat) ? cat : L[0];
  const T = COSM_TIERS[CS.cat].tiers;
  CS.n = n !== undefined && cosmFits(body, CS.cat, n) ? n : cosmTier(body, car.parts, CS.cat) || T.findIndex((_, i) => i && cosmFits(body, CS.cat, i));
}
function csPage() {
  s3DiyInit();
  const cars = CAREER.cars;
  if (!csCar()) { const c = cars.find(c => c.uid === CAREER.current && cosmCapable(rosterOf(c).body)) || cars.find(c => cosmCapable(rosterOf(c).body)) || cars[0]; if (c) csPick(c, CS.cat); }
  const car = csCar(), top = x => `<div class="cs-top"><b>Curb Appeal <i>Customs</i></b>${x}</div>`, head = top('<span>Wheels, wings and things. If it bolts on, it ships.</span>');
  if (!car) return `<div class="cs">${head}<p class="cs-none">You need a car before you can dress one up. Try the Marketplace.</p></div>`;
  const r = rosterOf(car), body = r.body, cats = csCats(body);
  const same = c => { const L = cars.filter(o => carTitle(o) === carTitle(c)); return L.length > 1 ? ` (no. ${L.indexOf(c) + 1})` : ''; };   // (two alike: told apart by number)
  const sel = `<div class="cs-car"><label>Show parts on <select id="csCar">${cars.map(c => `<option value="${c.uid}"${c === car ? ' selected' : ''}>${carTitle(c)}${same(c)}</option>`).join('')}</select></label></div>`;
  const foot = `<p class="cs-foot">Parts arrive in about ${PP_MIN} minutes. Fitting them takes no tools or lessons: look at the car and ${touchOn() && !PAD.live ? 'use its Work button' : padRoom('press R')}. Tops to swap are free, at the workbench.<br>Visitor no. ${(48213 + CAREER.day * 37).toLocaleString('en-US')} · Best viewed at 1024 x 768</p>`;
  if (!cats.length) return `<div class="cs">${top(sel)}<p class="cs-none">Sorry, we have nothing that fits the ${r.name}. We do cars, vans, SUVs and pickups: no bikes, three-wheelers, trailers or livestock.</p>${foot}</div>`;
  if (!cats.includes(CS.cat) || !cosmFits(body, CS.cat, CS.n)) csPick(car, CS.cat);
  const cat = CS.cat, n = CS.n, T = COSM_TIERS[cat], tv = cosmTierOf(body, cat, n), q = csState(car, cat, n), kind = COSM_KIND_NAME[cosmBody(body).kind], m = Object.assign({}, car.parts, {[cat]: n});
  const way = (CAREER.inv || []).filter(it => it.key.startsWith('cosm:')).sort((a, b) => b.arrive - a.arrive);
  const tabs = cats.map(c => { const on = cosmTier(body, car.parts, c); return `<button type="button" data-cs="cat" data-c="${c}"${c === cat ? ' class="on" aria-current="true"' : ''}><svg class="ic"><use href="#ic-${COSM_TIERS[c].icon}"/></svg><span>${COSM_TIERS[c].name}${on ? '<small>fitted</small>' : CS_NEW[c] && CS_NEW[c].some(i => cosmFits(body, c, i)) ? '<small class="new">new!</small>' : ''}</span></button>`; }).join('');
  const tag = (s, i) => s.k === 'nofit' ? '<em class="no">Does not fit</em>' : s.k === 'fitted' ? '<em class="on">On the car</em>' : s.k === 'stock' ? `<em${s.off ? '' : ' class="on"'}>${s.off ? 'Without it' : 'On the car'}</em>` : s.k === 'owned' ? '<em class="on">Yours</em>' : s.k === 'shelf' ? '<em class="on">On your shelf</em>' : s.k === 'way' ? '<em class="on">On its way</em>' : `<em class="pr">${fmt$(s.price)}</em>`;
  const tiles = T.tiers.map((_, i) => { const s = csState(car, cat, i), v = cosmTierOf(body, cat, i); return `<button type="button" class="cs-tile${i === n ? ' on' : ''}" data-cs="see" data-n="${i}"${i === n ? ' aria-current="true"' : ''}${s.k === 'nofit' ? ` disabled title="Does not fit a ${kind}"` : ''}>${(CS_NEW[cat] || []).includes(i) && s.k !== 'nofit' ? '<i class="cs-new">New</i>' : ''}<b>${v.name}</b>${tag(s, i)}</button>`; }).join('');
  const short = q.price - CAREER.money;
  const act = q.k === 'buy' ? `<button type="button" class="cs-buy" data-cs="buy"${short > 0 ? ' disabled' : ''}>${short > 0 ? `You need ${fmt$(short)} more` : q.more ? 'Order another' : 'Order it'}</button>${q.more ? '<p>You have one coming or on the shelf already, and it fits either of these cars.</p>' : ''}`
    : `<p class="cs-have">${q.k === 'fitted' ? 'This is on the car now.' : q.k === 'owned' ? 'You own this one. Put it back on at the car, for free.' : q.k === 'shelf' ? 'It is on your shelf. Fit it at the car: it is paid for.' : q.k === 'way' ? `On the truck: ${s3DueHtml(q.it, true)}. It is paid for.` : q.off ? 'How the car looks without one. Take yours off at the car, for free.' : 'How the car is now.'}</p>`;
  csSoon();
  return `<div class="cs">${top(sel)}<nav class="cs-tabs" aria-label="Kinds of parts">${tabs}</nav><div class="cs-main"><div class="cs-show"><div class="cs-pic" id="csPic"><canvas width="960" height="520" role="img" aria-label="Your ${carTitle(car)} with: ${tv.name}"></canvas></div>
      <div class="cs-turn"><button type="button" data-cs="turn" data-d="-1" aria-label="Turn the car left">⟲ Turn</button><button type="button" data-cs="near" aria-pressed="${CS.near}">${CS.near ? 'Whole car' : 'Close up'}</button><button type="button" data-cs="turn" data-d="1" aria-label="Turn the car right">Turn ⟳</button></div></div>
    <div class="cs-info"><small>${T.name}</small><h3>${tv.name}</h3>${n && q.k === 'buy' ? `<strong>${fmt$(q.price)}</strong>` : ''}<p class="cs-stat">${tv.stat || ''}</p><p>${tv.note || ''}</p><p class="cs-sum"><b>The whole car this way:</b> ${cosmSummary(body, m).replace('Stock: no cosmetic parts fitted.', 'stock.')}</p>${act}</div></div>
    <div class="cs-tiles">${tiles}</div>
    ${way.length ? `<div class="cs-way"><b>Your orders</b>${way.map(it => `<span>${it.name}: ${it.arrive > CAREER.day ? s3DueHtml(it, true) : 'on your shelf'}</span>`).join('')}</div>` : ''}${foot}</div>`;
}

// ---- The picture
function csSoon() { if (CS.due) return; CS.due = true; queueMicrotask(() => { CS.due = false; csDraw(); }); }   // (after the page is in, before it is seen)
function csSceneFree() { const Q = CS.scene; CS.scene = null; if (Q && Q.gl === GLT.gl && !Q.gl.isContextLost()) for (const g of [Q.room, Q.shade, Q.e.boxGpu]) if (g) Q.gl.deleteBuffer(g.b); }
function csScene(car, parts) {
  const body = rosterOf(car).body, real = SETTINGS.models === 'real' && smInit(), key = [car.uid, body, cosmSig(body, parts), car.paint, car.rust, car.body, JSON.stringify(car.dents || 0).length, real].join('|'), Q = CS.scene;
  if (Q && Q.key === key && Q.gl === GLT.gl) return Q;
  csSceneFree();
  const e = gwCarEntry({car: Object.assign({}, car, {parts}), x: MK_O, y: MK_O, h: 0}); if (!e) return null;
  if (real && smoothCapable(e.id)) e.smooth = smSafe(e.id + ':0', () => smBody(e.id, 0, true)) || null;
  if (!e.smooth) { const m = gwMesh(); gwCarBoxes(m, e); e.boxGpu = gwUpload(m); }
  // a turntable, and the car's shadow on it
  const M = gwMesh(), sh = gwMesh(), R = Math.hypot(e.E[1] - e.E[0], e.E[3] - e.E[2]) / 2 + 0.35;
  gwCyl(M, 'z', MK_O, MK_O, 0, R, -0.16, 0, '#2a2338', '#4a4560', 0, 64); gwCyl(M, 'z', MK_O, MK_O, 0, R + 0.05, -0.1, -0.05, '#c8f032', '#c8f032', 6, 64);
  gwBlob(sh, e.bx[0] + 0.2, e.bx[1] - 0.2, e.bx[2] + 0.1, e.bx[3] - 0.1, 0.4, 0.6, 0.02);
  return (CS.scene = {key, gl: GLT.gl, e, R, room: gwUpload(M), shade: gwUpload(sh)});
}
function csDraw() {
  const box = $('csPic'), car = CAREER && csCar(); if (!box || !car || SM3.pc !== 'looks') return;
  const parts = Object.assign({}, car.parts, {[CS.cat]: CS.n}), cv = box.querySelector('canvas'); let ok = false;
  if (cv) try { ok = csPaint(cv, car, parts); } catch (e) { console.warn('Cosmetic site picture failed:', e && e.message); }
  if (!ok) { box.innerHTML = sideSvg(cosmView(rosterOf(car).body, parts, paintOf(car))); box.classList.add('flat'); const t = box.parentNode.querySelector('.cs-turn'); if (t) t.hidden = true; }   // (no WebGL: seen from the side, as on the cards)
}
function csPaint(cv, car, parts) {
  if (!gwInitGL()) return false;
  const Q = csScene(car, parts); if (!Q) return false;
  const gl = GLT.gl, W = cv.width, H = cv.height, k = LOWG() ? 1 : 1.5, w = Math.round(W * k), h = Math.round(H * k), e = Q.e, E = e.E, o = MK_O, V = CS_VIEW[CS.cat], a = CS.a;
  // The camera: far enough to hold the whole car, or close on the part
  const look = (x, y, z, tx, ty, tz, lens) => { const d = Math.hypot(tx - x, ty - y) || 1e-3, F = w * lens; return {x, y, z, c: (tx - x) / d, s: (ty - y) / d, F, cx: w / 2, cy: h / 2 + (tz - z) / d * F, w, h}; };
  const dz = (e.X && e.X.rideDz) || 0, top = Math.max(E[4] + dz, ...((e.X && e.X.cosmParts) || []).map(p => p[6] + dz)), at = [o, o, top * 0.44], lens = 1.25;
  if (CS.near && V) { const [u, z] = V[1](cosmGeom(rosterOf(car).body)); at[0] = e.ox + u; at[2] = z + dz; if (/^(rims|flares|skirts|flaps)$/.test(CS.cat)) at[1] = o + Math.sign(Math.sin(a) || 1) * E[3] * 0.8; }
  const P = [E[0], E[1]].flatMap(u => [E[2], E[3]].flatMap(v => [0, top].map(z => [e.ox + u, e.oy + v, z])));
  let d = 3, cam;
  for (; d < 40; d += 0.2) { cam = look(o + Math.cos(a) * d, o + Math.sin(a) * d, 1.15 + d * 0.13, o, o, top * 0.44, lens); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, out = false;
    for (const p of P) { const dx = p[0] - cam.x, dy = p[1] - cam.y, f = dx * cam.c + dy * cam.s; if (f < 0.4) { out = true; break; } const px = cam.cx + cam.F * (dy * cam.c - dx * cam.s) / f, py = cam.cy - cam.F * (p[2] - cam.z) / f; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    if (!out && x0 > w * 0.05 && x1 < w * 0.95 && y0 > h * 0.06 && y1 < h * 0.93) break; }
  if (CS.near) { const q = CS.cat === 'ride' || CS.cat === 'rack' || CS.cat === 'skirts' || CS.cat === 'tint' ? 3.9 : 2.9; cam = look(at[0] + Math.cos(a) * q, at[1] + Math.sin(a) * q, Math.max(0.5, at[2] + 0.5), ...at, lens * 0.9); }
  const n = [0.35 * cam.c * -1 - 0.5 * cam.s, 0.35 * cam.s * -1 + 0.5 * cam.c, 0.8], far = (q, k2, c) => [o + q[0] * 200, o + q[1] * 200, q[2] * 200, k2 * 3601, c];   // (the lights stand with the camera, so no side is ever dark)
  const R = {room: Q.room, shade: Q.shade, cars: [e], L: 2 * o, W: 2 * o, lights: [far(n, 1.25, [1, 0.98, 0.95]), far([0, 0, 1], 0.6, [0.85, 0.88, 1]), far([-cam.c, -cam.s, 0.25], 0.7, [1, 0.97, 1])], sun: {dir: n, k: 1, amb: [0.52, 0.18], tone: [1, 1, 1]}};
  const gc = GLT.cv; if (gc.width < w || gc.height < h) { gc.width = Math.max(gc.width, w); gc.height = Math.max(gc.height, h); }
  gl.viewport(0, gc.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, gc.height - h, w, h); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gwPaint(cam, R); gl.disable(gl.SCISSOR_TEST);
  const g = cv.getContext('2d'), s = g.createRadialGradient(W / 2, H * 0.5, 30, W / 2, H * 0.5, W * 0.62); s.addColorStop(0, '#8b7bb8'); s.addColorStop(0.55, '#43356e'); s.addColorStop(1, '#171126');
  g.fillStyle = s; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(gc, 0, 0, w, h, 0, 0, W, H);
  return true;
}

// ---- Getting about. Keys, from s3PcKey (408): left and right turn the car, unless a list has them
function csPadKey(e) {
  if (e.code === 'Escape' && SM3.pc === 'looks' && !pcMenuUp()) csSceneFree();   // (on the way out: the picture's model goes)
  if (SM3.pc !== 'looks' || pcMenuUp() || (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') || (document.activeElement || {}).tagName === 'SELECT') return false;
  e.preventDefault(); csTurn(e.code === 'ArrowLeft' ? -1 : 1); return true;
}
function csTurn(d, by = Math.PI / 6) { CS.a = wrapA(CS.a + d * by); csDraw(); }
function csAgain(note) {   // the page again, where it was scrolled to, with the focus where it was
  const el = $('s3pc'), at = document.activeElement, sig = at && el.contains(at) ? mcSig(at) : '', y = mkBody().scrollTop, nav = el.querySelector('.cs-tabs'), x = nav ? nav.scrollLeft : 0;
  s3PcRender(note); mkBody().scrollTop = y; const nv = el.querySelector('.cs-tabs'); if (nv) nv.scrollLeft = x;
  const to = sig && [...el.querySelectorAll('button,select')].find(b => !b.disabled && mcSig(b) === sig) || (sig && el.querySelector('.cs-tile.on')); if (to) to.focus({preventScroll: true, focusVisible: false});
}
document.addEventListener('click', e => {
  const p = e.target.closest('#s3pc [data-pc]'); if (p && p.dataset.pc !== 'start') csSceneFree();
  const b = e.target.closest('#s3pc [data-cs]'); if (!b || b.disabled || SM3.pc !== 'looks') return;
  const k = b.dataset.cs, car = csCar(); if (!car) return;
  if (k === 'cat') { csPick(car, b.dataset.c); CS.a = CS_VIEW[CS.cat][0]; CS.near = false; return csAgain(); }
  if (k === 'see') { CS.n = Number(b.dataset.n); return csAgain(); }
  if (k === 'near') { CS.near = !CS.near; return csAgain(); }
  if (k === 'turn') return csTurn(Number(b.dataset.d));
  if (k === 'buy') { const say = csOrder(car, CS.cat, CS.n); if (say) { sfx('ding'); csAgain(say); } }
});
document.addEventListener('change', e => { if (e.target.id !== 'csCar') return; const c = CAREER.cars.find(c => c.uid === Number(e.target.value)); if (c) { csPick(c, CS.cat); csAgain(); } });
// A mouse or finger across the picture turns the car (up and down still scrolls the page)
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#s3pc .cs-pic:not(.flat)')) CS.drag = {x: e.clientX, a: CS.a}; });
document.addEventListener('pointermove', e => { const D = CS.drag; if (!D) return; CS.a = wrapA(D.a - (e.clientX - D.x) * 0.009); if (!D.raf) D.raf = requestAnimationFrame(() => { D.raf = 0; csDraw(); }); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { CS.drag = null; });
