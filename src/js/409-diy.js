/* ---------- Story mode: doing the work yourself ----------
   In the story you fix and build your own cars. Uncle Bill teaches you how (lessons at his garage), the parts
   and tools come from CrankCase Parts (an app on the unit's computer, delivered in about ten minutes), and the work needs the
   right tools in the place you do it. The storage unit has whatever tools you have bought, except a lift (the roof is too
   low); Bill's bay has all of his for a fee a job. The bench is the career's Bill's Shop page (crBill) with every button
   checked here (s3Gate): skill, tools, part. Pick a job, close the bench, and do it by hand in a close-up of the work
   (409-mechanic.js); a job with no such game yet is done by holding E on the car.
   Saved in the story save: CAREER.skills, CAREER.tools, CAREER.inv (parts and kits, on order until their day). */

const S3_BAY_FEE = 20;   // Bill's bay, his tools and his coffee, a job
const s3BayFee = () => CAREER && CAREER.cupWon ? 0 : S3_BAY_FEE;   // (nothing once the garage is his: 409-season.js)
const S3_SKILLS = [
  {id: 'basics', name: 'Basics', price: 0, need: [], what: 'Oil and filters, tires, stripping weight out.',
    say: "\"Righty-tighty. Drain plug, filter, five quarts. And never, ever get under a car on just the jack.\""},
  {id: 'bolt', name: 'Bolt-ons', price: 120, need: ['basics'], what: 'Exhausts, intakes and carb jets, ECU tunes, radiators, nitrous.',
    say: "\"Penetrating oil the night before. Rusty exhaust bolts are a test of character.\""},
  {id: 'chassis', name: 'Suspension and tires', price: 200, need: ['basics'], what: 'Springs, shocks and coilovers; mounting and balancing tires.',
    say: "\"A spring compressor will take your face off if you let it. Respect it.\""},
  {id: 'body', name: 'Bodywork and paint', price: 300, need: ['basics'], what: 'Dents and filler, welding in new metal, laying down paint.',
    say: "\"Ninety percent of a paint job is sanding. The other ten is more sanding.\""},
  {id: 'drive', name: 'Drivetrain', price: 400, need: ['bolt', 'chassis'], what: 'Clutches and flywheels, gear sets, swapping transmissions.',
    say: "\"Support the engine before you drop the transmission. Ask me how I know.\""},
  {id: 'engine', name: 'Engine building', price: 700, need: ['drive'], what: 'Rebuilds, turbos and superchargers, engine swaps.',
    say: "\"Torque to spec, in order, in steps. A head gasket doesn't care how strong you are.\""}
];
const S3_TOOLS = [
  {id: 'hand', name: 'Hand tool set', price: 120, what: 'Sockets, wrenches, screwdrivers, a hammer. You start with Bill\'s old set.'},
  {id: 'jack', name: 'Floor jack and stands', price: 180, what: 'Anything under the car: exhausts, suspension, gearboxes, tires.'},
  {id: 'tire', name: 'Tire changer and balancer', price: 650, what: 'Mounting and balancing new tires.'},
  {id: 'air', name: 'Air compressor and impact gun', price: 350, what: 'Suspension bolts, body tools, and air for the spray gun.'},
  {id: 'laptop', name: 'Tuning laptop and cables', price: 250, what: 'Flashing an ECU, overclocking a motor controller.'},
  {id: 'weld', name: 'MIG welder', price: 550, what: 'Cutting out rust and welding in new metal.'},
  {id: 'spray', name: 'Spray gun and paint tent', price: 300, what: 'A respray (needs the compressor too).'},
  {id: 'hoist', name: 'Engine hoist and stand', price: 450, what: 'Pulling an engine to rebuild or swap it.'},
  {id: 'lift', name: 'Two-post lift', price: 3200, what: 'Transmission and engine swaps. Needs a garage with a tall ceiling: not the storage unit.', big: true}
];
const s3Skill = id => S3_SKILLS.find(k => k.id === id), s3Tool = id => S3_TOOLS.find(t => t.id === id);
function s3DiyInit() {
  if (!CAREER.skills) CAREER.skills = [];
  if (!CAREER.tools) CAREER.tools = ['hand'];   // (Bill's old socket set came with the unit)
  if (!CAREER.inv) CAREER.inv = [];
  // Rust kits from before patches were sold one by one did a whole car: each turns into as many patches as it cost
  for (const it of CAREER.inv.filter(i => i.key === 'svc:rust' && i.uid !== undefined)) {
    const U = S3_UNI['svc:rust'], n = Math.max(1, Math.round(it.price / U.price));
    CAREER.inv.splice(CAREER.inv.indexOf(it), 1, ...Array.from({length: n}, () => ({key: it.key, name: U.name, price: U.price, arrive: it.arrive})));
  }
}
const s3Place = () => GW.on && GW.spec === S3_BILLS_SPEC ? 'bills' : 'unit';
const s3HasSkill = id => (CAREER.skills || []).includes(id);
const s3ToolHere = id => s3Place() === 'bills' || (id !== 'lift' && (CAREER.tools || []).includes(id)) || s3GarTool(id);   // (no lift fits in the unit; some garages come with their own tools)

// What a job takes: the skill, the tools, how long you hold E, and the part it uses up (null: a stock or owned part)
const S3_SVC = {
  oil: {skill: 'basics', tools: ['hand'], secs: 5, name: 'Oil change', k: 0.6, min: 15},
  patch: {skill: 'basics', tools: ['hand'], secs: 4, name: 'Patch the tires', k: 1, min: 0},
  tires: {skill: 'basics', tools: ['jack', 'tire'], secs: 8, name: 'New tires', k: 0.85, min: 40},
  engine: {skill: 'engine', tools: ['hand', 'hoist'], secs: 16, name: 'Engine rebuild', k: 0.45, min: 60},
  rust: {skill: 'body', tools: ['weld'], secs: 12, name: 'Rust repair', k: 0.35, min: 25},
  body: {skill: 'body', tools: ['hand', 'air'], secs: 10, name: 'Bodywork', k: 0.4, min: 30}
};
// Kits that fit any car: one price, kept on the shelf, as many as you like (2026-12-29, the user: "make certain parts
// universal, like oil changes and tire patching kits"). Older saves' oil kits, ordered for one car, count as these too.
const S3_UNI = {'svc:oil': {name: 'Oil change kit', price: 30, sub: 'Oil and a filter.'}, 'svc:patch': {name: 'Tire patch kit', price: PATCH.price, sub: `Plugs, patches and glue for a set of tires. ${PATCH.gain}% back, ${PATCH.max} times a set.`},
  'svc:rust': {name: 'Rust repair patch', price: 55, max: 12, sub: 'Sheet metal, wire wheels and seam sealer. Each one mends up to 10% of rust.'},
  'svc:battery': {name: 'Battery', price: 110, sub: 'For a car with a dead one.'}};
const S3_UNI_MAX = 9, RUST_PTS = 10;   // (a rusty car takes several patches; one job uses what it needs, or as many as you have)
const rustPatches = car => Math.max(1, Math.ceil(car.rust / RUST_PTS - 0.01));
const s3InvName = it => S3_UNI[it.key] ? S3_UNI[it.key].name : it.name;
const s3UniCount = (key, pending) => (CAREER.inv || []).filter(it => it.key === key && (pending ? it.arrive > CAREER.day : it.arrive <= CAREER.day)).length;
const S3_PART = {
  engine: {skill: 'engine', tools: ['hoist', 'lift'], secs: 20}, box: {skill: 'drive', tools: ['jack', 'lift'], secs: 16},
  fi: {skill: 'engine', tools: ['hand', 'jack'], secs: 12}, exhaust: {skill: 'bolt', tools: ['jack'], secs: 6},
  flywheel: {skill: 'drive', tools: ['jack'], secs: 10}, transmission: {skill: 'drive', tools: ['jack'], secs: 10},
  suspension: {skill: 'chassis', tools: ['jack', 'air'], secs: 8}, tyres: {skill: 'chassis', tools: ['jack', 'tire'], secs: 6},
  dirt: {skill: 'chassis', tools: ['jack', 'tire'], secs: 6}, winter: {skill: 'chassis', tools: ['jack', 'tire'], secs: 6}, cooling: {skill: 'bolt', tools: ['hand'], secs: 6},
  nitrous: {skill: 'bolt', tools: ['hand'], secs: 5}, weight: {skill: 'basics', tools: ['hand'], secs: 8},
  brakes: {skill: 'bolt', tools: ['hand', 'jack'], secs: 8}, wheelie: {skill: 'bolt', tools: ['hand'], secs: 6}, tow: {skill: 'bolt', tools: ['hand', 'jack'], secs: 7}
};
// A job that needs no parts (diy in the tier tables, 410): stripping the interior, the mixture and timing, a reflash. Free here,
// with the tools and the skill, so it is not on CrankCase and there is nothing to sell afterward
function partIsDiy(body, cat, val, eng) {
  if (S3_PART[cat] === undefined && cat !== 'ecu') return false;
  const T = cat === 'engine' || cat === 'box' || cat === 'fi' ? null : partTiersFor(cat, body, eng), t = T && T.tiers[val];
  return !!(t && t.diy);
}
const s3Val = (cat, raw) => cat === 'fi' || cat === 'engine' || cat === 'box' ? String(raw) : Number(raw);
function s3PartName(body, cat, val, eng) {
  if (cat === 'engine') return ENGINES[val].name;
  if (cat === 'box') return boxName(body, val);
  if (cat === 'fi') { const o = fiListFor(body, eng).find(x => x[0] === val); return o ? o[1] + ' kit' : val; }
  const T = partTiersFor(cat, body, eng), n = T.tiers[val].name; return n + (cat === 'winter' || (TIRE_CATS.includes(cat) && /tire/i.test(n)) ? '' : ` (${T.name.toLowerCase()})`);
}
function s3Job(car, act, cat, raw) {
  const r = rosterOf(car), body = r.body, p = car.parts || {};
  if (act === 'svc') { const J = S3_SVC[cat]; return J ? Object.assign({}, J, {item: 'svc:' + cat}) : null; }   // (fuel: just the gas can)
  if (act === 'panel') return s3PanelJob(cat);   // (321-panel-repairs.js)
  if (act === 'paint') return {skill: 'body', tools: ['air', 'spray'], secs: 14, name: 'Respray', item: 'paint'};
  const val = s3Val(cat, raw);
  if (cat === 'stability') return {lesson: true};   // (the ATC's training is Bill teaching you, not a part)
  const stock = val === 'none' || val === 0 || val === body || (cat === 'box' && val === factoryBox(body));
  const owned = ownedOf(car, cat).includes(val);
  let J = S3_PART[cat] || {skill: 'bolt', tools: ['hand'], secs: 6};
  if (cat === 'ecu') {   // tuning: a laptop for an ECU or a motor controller, hand tools for carbs and injection pumps
    const T = partTiersFor('ecu', body, p.engine);
    J = CARS[body].horse ? {skill: 'basics', tools: [], secs: 3} : {skill: 'bolt', tools: [T === PART_TIERS.ecu || T === OVERCLOCK ? 'laptop' : 'hand'], secs: T === PART_TIERS.ecu || T === OVERCLOCK ? 4 : 7};
  }
  const free = !stock && partIsDiy(body, cat, val, p.engine);
  const name = free ? s3PartName(body, cat, val, p.engine) : stock ? 'Refit the stock ' + (cat === 'fi' ? 'setup' : cat === 'engine' ? 'engine' : cat === 'box' ? 'transmission' : TIRE_CATS.includes(cat) ? 'tires' : partTiersFor(cat, body, p.engine)?.name.toLowerCase() || cat)
    : (owned ? 'Refit ' : 'Fit ') + s3PartName(body, cat, val, p.engine);
  return Object.assign({}, J, {name, item: stock || owned || free ? null : `part:${cat}:${val}`, stock, free});
}
// A part's price on CrankCase: what Bill charged, less his labor. Kits are sized to the car's wear when ordered.
// A set of tires is a set of tires: the kit costs a full one, and fitting it pays back what the old set has left
// (s3TireBack), so it comes to the wear on the day it is fitted. It was priced by the wear when ordered, so a kit bought
// cheap with good tires on could go on once they were worn out. It is for one kind of tire too (it.set).
const s3TireKit = (car, full) => Math.max(Math.round(S3_SVC.tires.min * tierMul(rosterOf(car).tier)), Math.round((full ? tireSetPrice(car) : repairCost(car, 'tires')) * S3_SVC.tires.k));
const s3TireBack = (car, it) => it ? Math.max(0, it.price - s3TireKit(car)) : 0;
const s3TireSet = (car, k = tireSetKey(car.parts)) => k === 'stock' ? 'stock tires' : partTiersFor(k.split(':')[0], rosterOf(car).body, (car.parts || {}).engine).tiers[Number(k.split(':')[1])].name.toLowerCase();
// The other kits are sized to the damage on the day they are ordered. If it has got clearly worse since (a crash, a blown
// engine), the job takes more parts: the difference is paid when it is done. A little wear on the way is let go.
function s3KitMore(car, key, it) {
  if (!it || S3_UNI[key] || key === 'svc:tires' || !/^(svc|panel):|^paint$/.test(key)) return 0;
  const now = s3ItemPrice(car, key), more = Math.round(now - it.price);
  return more > Math.max(25 * tierMul(rosterOf(car).tier), now * 0.15) ? more : 0;
}
function s3ItemPrice(car, key) {
  if (S3_UNI[key]) return S3_UNI[key].price;
  if (key === 'svc:tires') return s3TireKit(car, true);
  const r = rosterOf(car), tm = tierMul(r.tier), p = car.parts || {};
  if (key.startsWith('svc:')) { const kind = key.slice(4), J = S3_SVC[kind]; return Math.max(Math.round(J.min * tm), Math.round(repairCost(car, kind) * J.k * (kind === 'engine' && car.nr && car.nr.k === kind ? 2.2 : 1))); }   // (a blown engine needs more than rings and gaskets: 409-nonrunners.js)
  if (key.startsWith('panel:')) return s3PanelPrice(car, key.slice(6));
  if (key === 'paint') return Math.max(Math.round(60 * tm), Math.round(repairCost(car, 'paint') * 0.4));
  const [, cat, raw] = key.split(':'), val = s3Val(cat, raw);
  if (cat === 'engine') return swapPrice(r.body, val).engine;
  if (cat === 'box') return Math.round(boxPrice(r.body, val) * tm * 0.6);
  if (cat === 'fi') return Math.round(fiPricesFor(r.body, p.engine)[val] * tm * 0.7);
  return partIsDiy(r.body, cat, val, p.engine) ? 0 : Math.round(partTiersFor(cat, r.body, p.engine).tiers[val].price * tm * 0.7);
}
// The part for this job in your stock: kits go with the car they were ordered for, parts with its model
function s3FindItem(car, key, pending = false) {
  if (S3_UNI[key]) return (CAREER.inv || []).find(it => it.key === key && (pending ? it.arrive > CAREER.day : it.arrive <= CAREER.day));
  const body = rosterOf(car).body;
  return (CAREER.inv || []).find(it => it.key === key && (/^(svc|panel):|^paint$/.test(key) ? it.uid === car.uid && (!it.set || it.set === tireSetKey(car.parts)) : it.body === body) && (pending ? it.arrive > CAREER.day : it.arrive <= CAREER.day));
}
// Can it be done here and now? {ok, why, label, J, item, fee}; null for what is not gated (fuel)
function s3Gate(car, act, cat, raw) {
  s3DiyInit();
  const J = s3Job(car, act, cat, raw);
  if (!J) return null;
  const at = s3Place();
  if (J.lesson) return at === 'bills' ? {ok: true, lesson: true} : {ok: false, lesson: true, why: 'Bill teaches this at his garage'};
  const why = [];
  if (!s3HasSkill(J.skill)) why.push(`Learn ${s3Skill(J.skill).name.toLowerCase()} from Bill`);
  for (const t of J.tools) if (!s3ToolHere(t)) why.push(t === 'lift' ? 'Needs a lift: Bill\'s bay, or a garage with one' : `Needs ${/^[aeiou]/i.test(s3Tool(t).name) ? 'an' : 'a'} ${s3Tool(t).name.toLowerCase()}`);
  if (act === 'part' && cat === 'wheelie' && Number(raw) && CAREER.hauler && CAREER.hauler.on === car.uid) why.push('Unhitch the trailer first');
  let item = null;
  if (J.item) {
    item = s3FindItem(car, J.item);
    if (!item) why.push(s3FindItem(car, J.item, true) ? 'Part on order: ' + s3DueText(s3FindItem(car, J.item, true)).toLowerCase() : `Order it on CrankCase (${fmt$(s3ItemPrice(car, J.item))})`);
  }
  const fee = at === 'bills' ? s3BayFee() : 0;
  const more = s3KitMore(car, J.item || '', item);   // (worse than when the kit was ordered)
  if (!why.length && fee > CAREER.money) why.push(`The bay is ${fmt$(fee)}`);
  else if (!why.length && fee + more > CAREER.money) why.push(`Worse than when you ordered the kit: needs ${fmt$(more)} more in parts`);
  const rn = J.item === 'svc:rust' && item ? Math.min(s3UniCount(J.item), rustPatches(car)) : 0;
  const label = (rn ? `Use ${rn} of ${rustPatches(car)} patch${rustPatches(car) === 1 ? '' : 'es'} needed` : act === 'svc' || act === 'paint' || act === 'panel' ? 'Do it' : J.stock ? 'Refit stock' : J.free ? 'Do it: no parts needed' : item ? 'Install' : 'Fit (owned)') + (fee ? ` · ${fmt$(fee)}` : '');
  return {ok: !why.length, why: why.join(' · '), label: label + ` · ${workText(workMin(car, act, cat))}` + (more ? ` · ${fmt$(more)} more parts` : ''), J, item, fee, more};
}
function s3GateHtml(g, attrs) {
  return g.ok ? `<button class="cr-btn" ${attrs}>${g.label}</button>` : `<span class="sub s3why">${g.why}</span>`;
}
function s3BenchLine(car) {
  s3DiyInit();
  const at = s3Place(), n = (CAREER.inv || []).filter(it => it.arrive <= CAREER.day && !it.key.startsWith('tool:')).length;
  return (at === 'bills' ? `Bill's bay: all his tools, ${s3BayFee() ? fmt$(s3BayFee()) + ' a job' : 'free for family'}. ` : s3GarBenchLine())
    + `Skills: ${CAREER.skills.length ? CAREER.skills.map(id => s3Skill(id).name).join(', ') : 'none yet (Bill teaches you)'}. `
    + `${n} part${n === 1 ? '' : 's'} waiting. Pick a job to start on it.`;
}

// Picking a job on the bench: the click is taken before the career's own handler (unless it is a lesson, which Bill
// charges for there); the bench closes and you hold E on the car
$('career').addEventListener('click', e => {
  if (!SM3.on || !SM3.shop || SM3.shop === 'lessons') return;
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const act = b.dataset.act;
  if (act !== 'svc' && act !== 'part' && act !== 'paint' && act !== 'panel') return;
  const car = SM3.shop, ds = Object.assign({}, b.dataset);
  if (act === 'svc' && ds.kind === 'fuel') { e.stopImmediatePropagation(); return s3LightJob(car, act, ds, 'Fill the tank'); }
  const [cat, raw] = act === 'part' ? ds.key.split(':') : [ds.kind];
  const g = s3Gate(car, act, cat, raw);
  if (!g || (g.lesson && g.ok)) return;   // (Bill's lessons at his garage: the career pays for them as before)
  e.stopImmediatePropagation();
  if (!g.ok) return;
  if (act === 'paint' && (car.paint || null) === (ds.col || null)) return;
  GW.work = {car, act, ds, name: g.J.name + (act === 'paint' ? ' ' + ((PAINTS.find(p => (p[1] || null) === (ds.col || null)) || ['its color'])[0]) : ''), secs: g.J.secs, t: 0, spec: GW.spec, tick: 0};
  s3ShopClose();
  if (mgOpen(GW.work)) return;   // (straight to the work, by hand: 409-mechanic.js)
  GW.msg = `${touchOn() && !PAD.live ? 'Hold the button by' : 'Hold E on'} the ${carTitle(car)}: ${GW.work.name}`; GW.msgT = 4;
}, true);

// Gas and cosmetic mods take no skill or tools: straight to the work. Gas is paid for when it is done; a cosmetic part was paid
// for when it was ordered (409-z-cosmetic-site.js), and comes off the shelf
function s3LightJob(car, act, ds, name) {
  GW.work = {car, act, ds, name, secs: 0, t: 0, spec: GW.spec, tick: 0};
  s3ShopClose(); mgOpen(GW.work);
}
function s3LightDone(W) {
  const [cat, n] = (W.ds.key || '').split(':');
  if ((W.act === 'cosm' ? cosmFit(W.car, cat, Number(n)) : crApplyJob(W.car, W.act, W.ds)) === false) { GW.msg = W.act === 'cosm' ? 'Could not finish: the part is not on your shelf.' : 'Could not finish: not enough cash.'; GW.msgT = 4; return; }
  const how = mgResult(W, W.car), C = workClock(workMinOf(W)); careerSave(); workShown(`Done: ${W.name}.${how}`, C);
}
function s3WorkShown(msg) {   // the room again, with the car as it is now
  const sp = GW.spec, p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch};
  gwEnter(sp); Object.assign(GW, p);   // (rebuilt: new paint and ride height show)
  if (typeof sfx === 'function') sfx('clunk');
  GW.msg = msg; GW.msgT = 4;
}

// The work by holding E looking at the car, as it was before every job had a game: kept for a job that has none. A ratchet clicking, a bar filling; done, the part goes on.
function s3WorkHud(dt, T) {
  const W = GW.work;
  if (!W) return;
  if (W.spec !== GW.spec || !W.cust && !CAREER.cars.includes(W.car)) { GW.work = null; return; }
  const on = GW.keys.KeyE && T && T.car && T.car.car === W.car;
  if (on) {
    W.t += dt; W.tick -= dt;
    if (W.tick <= 0 && AU) { W.tick = 0.16 + Math.random() * 0.14; for (let i = 0; i < 3; i++) burst(0.012, 2400 + Math.random() * 1800, 5, 0.22, 'highpass', i * 0.035); }
  }
  const k = clamp(W.t / W.secs, 0, 1), w = 320, x = VW / 2 - w / 2, y = VH - 130;
  const say = (on ? 'Working: ' : padRoom('Look at the car and hold E: ')) + W.name;
  ctx.font = '600 16px "Barlow Condensed", system-ui, sans-serif'; const bw = Math.max(w, ctx.measureText(say).width) + 24;
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(VW / 2 - bw / 2, y - 30, bw, 56);
  ctx.textAlign = 'center'; ctx.fillStyle = on ? '#e0b72a' : '#e8e6e0'; ctx.fillText(say, VW / 2, y - 24);
  ctx.fillStyle = '#2b2d30'; ctx.fillRect(x, y, w, 12); ctx.fillStyle = '#e0b72a'; ctx.fillRect(x, y, w * k, 12);
  ctx.textAlign = 'left';
  if (k >= 1) s3FinishJob(W);
}
function s3FinishJob(W) {
  GW.work = null;
  if (mgLight(W)) return s3LightDone(W);
  const car = W.car, [cat, raw] = W.act === 'part' ? W.ds.key.split(':') : [W.ds.kind];
  const g = s3Gate(car, W.act, cat, raw);
  if (!g || !g.ok) { GW.msg = 'Could not finish: ' + (g ? g.why : 'nothing to do'); GW.msgT = 4; return; }
  const rust0 = car.rust, min = workMin(car, W.act, cat), rn = g.J.item === 'svc:rust' ? Math.min(s3UniCount('svc:rust'), rustPatches(car)) : 0;   // (rust: as many patches as it needs, or you have)
  if (rn) W.ds.pts = rn * RUST_PTS;
  const back = g.J.item === 'svc:tires' ? s3TireBack(car, g.item) : 0;
  if (crApplyJob(car, W.act, W.ds, true) === false) { GW.msg = 'Nothing to do there.'; GW.msgT = 3; return; }
  for (let i = 1; i < rn; i++) CAREER.inv.splice(CAREER.inv.findIndex(it => it !== g.item && it.key === 'svc:rust' && it.arrive <= CAREER.day), 1);
  if (g.item) { CAREER.inv.splice(CAREER.inv.indexOf(g.item), 1); if (W.act === 'part') car.partsSpent = (car.partsSpent || 0) + g.item.price; }
  CAREER.money += back - g.fee - (g.more || 0);
  W.kit = !!g.item;   // (mgAdds)
  const how = mgResult(W, car);   // (done by hand: how well, 409-mechanic.js)
  if (rn) car.rust = Math.min(car.rust, rust0);   // (rough welding never leaves more rust than there was)
  const runs = dcFixed(car, W.act, cat);   // (a car that didn't run: 409-nonrunners.js)
  const C = workClock(min);   // (the hours it took: 409-work-time.js)
  careerSave();
  workShown(`Done: ${W.name}.${runs ? ' It runs!' : ''}${how}${back ? ` You got ${fmt$(back)} for the old set.` : ''}${g.more ? ` It took ${fmt$(g.more)} more in parts.` : ''}` + (g.fee ? ` Bill takes ${fmt$(g.fee)} for the bay.` : ''), C);
}
S3_UNIT_SPEC.hud = s3WorkHud; S3_BILLS_SPEC.hud = s3WorkHud;

// Deliveries: a courier, about ten minutes of the story's clock after you order (2026-12-31, the user: "make crankcase just
// deliver things in like 10 minutes"; it used to be the next morning). An order keeps arrive as tomorrow, which is what the
// rest of the code reads as "on its way", with due the minute it comes; an order from before has no due and gets one now.
// Tools go on the shelf, parts and kits into your stock.
const PP_MIN = 10;
const s3NowMin = () => CAREER.day * 1440 + s3Clock();
const s3DueText = it => { const m = Math.ceil((it.due === undefined ? s3NowMin() + PP_MIN : it.due) - s3NowMin()); return m <= 1 ? 'Any minute now' : `Here in ${m} min`; };
// ... in a page, where it counts down (409-z-menu-clock.js writes it again each minute)
const s3DueHtml = (it, low) => { if (it.due === undefined) it.due = s3NowMin() + PP_MIN; const t = s3DueText(it); return `<span data-due="${it.due}"${low ? ' data-low' : ''}>${low ? t.toLowerCase() : t}</span>`; };
const s3Dropped = got => got.length ? [`${got.every(it => it.key.startsWith('cosm:')) ? 'Curb Appeal' : got.some(it => it.key.startsWith('cosm:')) ? 'The courier' : 'CrankCase'} dropped off ${got.length === 1 ? 'your order: ' + got[0].name : got.length + ' boxes'}.`] : [];
function s3TakeIn(got) {
  for (const it of got) { it.arrive = CAREER.day; delete it.due; if (it.key.startsWith('tool:')) { CAREER.tools.push(it.key.slice(5)); CAREER.inv.splice(CAREER.inv.indexOf(it), 1); } }
  return s3Dropped(got);
}
function s3DeliverDue() {   // (as the clock runs, 408; after waiting, 409-wait; and after a job, 409-work-time)
  const now = s3NowMin(), got = [], bills = jcPartsDue(now);   // (and Bill's, for the customer's car you are on)
  for (const it of CAREER.inv || []) if (it.arrive > CAREER.day) { if (it.due === undefined) it.due = now + PP_MIN; if (it.due <= now) got.push(it); }
  return got.length ? s3TakeIn(got).concat(bills) : bills;
}
function s3Deliver() { s3DiyInit(); return s3TakeIn(CAREER.inv.filter(it => it.arrive === CAREER.day)); }   // (a new day: what was still on its way)
// It came while you were about: said, and a new tool stands in the garage you are in
function s3DropTick() {
  const n = (CAREER.tools || []).length, got = s3DeliverDue(); if (!got.length) return;
  careerSave(); sfx('ding');
  if (mcOpen()) { mcSay(got.join(' ')); if (!SM3.pc || SM3.pc === 'parts' || SM3.pc === 'looks' || SM3.pc === 'mine' || SM3.pc === 'jobs') MC.again = true; return; }   // (a page is up: told on it, and its buttons brought up to date)
  if (!GW.on) return log(got.join(' '), 'ok');
  const msg = (GW.msgT > 0 && GW.msg ? GW.msg + ' ' : '') + got.join(' ');
  if (CAREER.tools.length > n && s3Place() === 'unit' && !GW.work && !MG.on && !SM3.talk) { const p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch}; s3GarAgain(); Object.assign(GW, p); }
  GW.msg = msg; GW.msgT = 5;
}

// ---- CrankCase Parts: the parts site on the unit's computer
function s3PartsPage() {
  s3DiyInit();
  if (!SM3.ppTab) SM3.ppTab = 'kits';
  if (!CAREER.cars.find(c => c.uid === SM3.ppCar)) SM3.ppCar = CAREER.current || (CAREER.cars[0] && CAREER.cars[0].uid);
  const car = CAREER.cars.find(c => c.uid === SM3.ppCar), tab = SM3.ppTab;
  const tabs = [['kits', 'Repair kits'], ['perf', 'Performance'], ['swap', 'Engines and transmissions'], ['tools', 'Tools'], ['orders', 'Orders']]
    .map(([k, n]) => `<button class="cr-btn${tab === k ? '' : ' ghost'}" data-pc="pp-tab" data-t="${k}">${n}</button>`).join(' ');
  const carSel = car && tab !== 'tools' && tab !== 'orders' ? `<label class="sub">For your <select id="ppCar" style="font:inherit;background:#1f2a36;color:#e8e6e0;border:1px solid #31404f;padding:3px">
    ${CAREER.cars.map(c => `<option value="${c.uid}"${c === car ? ' selected' : ''}>${carTitle(c)}</option>`).join('')}</select></label>` : '';
  const needs = J => J ? `Needs ${s3Skill(J.skill).name.toLowerCase()}${J.tools.length ? ' · ' + J.tools.map(t => s3Tool(t).name.toLowerCase()).join(', ') : ''}` : '';
  const row = (key, name, sub, J) => {
    const price = s3ItemPrice(car, key), have = s3FindItem(car, key), pend = s3FindItem(car, key, true), short = price > CAREER.money;
    return `<div class="pp-row"><div><b>${name}</b><div class="sub">${sub}</div><div class="sub" style="color:#8fa3b8">${needs(J)}</div></div>
      <span class="cr-price">${fmt$(price)}</span>
      <button class="cr-btn" data-pc="pp-buy" data-key="${key}"${have || pend || short ? ' disabled' : ''}>${have ? 'In your stock' : pend ? s3DueHtml(pend) : short ? 'Not enough cash' : 'Order'}</button></div>`;
  };
  let body = '';
  const uni = tab !== 'kits' ? '' : `<h4 class="bs-h" style="margin:10px 0 4px">Fits any car</h4>` + Object.entries(S3_UNI).map(([key, U]) => {
    const n = s3UniCount(key), way = s3UniCount(key, true), short = U.price > CAREER.money, full = n + way >= (U.max || S3_UNI_MAX);
    return `<div class="pp-row"><div><b>${U.name}</b><div class="sub">${U.sub}${key === 'svc:rust' && car && car.rust > 0.5 ? ` This car needs ${rustPatches(car)}.` : ''}</div><div class="sub" style="color:#8fa3b8">${needs(S3_SVC[key.slice(4)])}${n || way ? ` · you have ${n}${way ? `, ${way} on the way` : ''}` : ''}</div></div>
      <span class="cr-price">${fmt$(U.price)}</span><button class="cr-btn" data-pc="pp-buy" data-key="${key}"${short || full ? ' disabled' : ''}>${full ? 'Shelf full' : short ? 'Not enough cash' : 'Order'}</button></div>`;
  }).join('') + (car ? `<h4 class="bs-h" style="margin:16px 0 4px">For this car</h4>` : '');
  if (!car && tab === 'kits') body = uni;
  else if (!car && tab !== 'tools' && tab !== 'orders') body = '<p class="pc-tip">No car to buy parts for.</p>';
  else if (tab === 'kits') {
    const r = rosterOf(car);
    body = uni + `<p class="pc-tip">Sized for this car as it is now. If it gets much worse before you do the job, you pay for the extra parts then.</p>` +
      Object.entries(S3_SVC).filter(([kind, J]) => !S3_UNI['svc:' + kind]).filter(([kind, J]) => !J.fx || car.nr && car.nr.known && car.nr.k === kind).sort((a, b) => (b[1].fx ? 1 : 0) - (a[1].fx ? 1 : 0)).map(([kind, J]) => row('svc:' + kind, J.name + ' kit', J.fx ? J.what : kind === 'tires' ? `A full set of ${s3TireSet(car)}, mounted and balanced by you. You get money back for what is left on the old ones: ${fmt$(s3TireBack(car, {price: s3ItemPrice(car, 'svc:tires')}))} as they are now.` : kind === 'engine' ? 'Gaskets, rings, bearings, a timing set.' : 'Filler, sandpaper, clips and trim.', J)).join('')
      + row('paint', 'Paint kit', 'Primer, base and clear in any color.', {skill: 'body', tools: ['air', 'spray']}) + s3PanelRows(car, row);
  } else if (tab === 'perf' || tab === 'swap') {
    const r = rosterOf(car), p = car.parts || {}, out = [];
    const cats = tab === 'perf' ? partCatsFor(r.body, p.engine).filter(c => c !== 'stability').concat(fiListFor(r.body, p.engine).length > 1 ? ['fi'] : []) : ['engine', 'box'];
    let tireHead = false;
    for (const cat of cats) {
      const vals = cat === 'engine' ? swapsFor(r.body).slice(1) : cat === 'box' ? boxesFor(r.body).filter(k => k !== factoryBox(r.body)) : cat === 'fi' ? fiListFor(r.body, p.engine).map(o => o[0]).filter(v => v !== 'none') : partTiersFor(cat, r.body, p.engine).tiers.map((_, i) => i).slice(1);
      const list = vals.filter(v => !ownedOf(car, cat).includes(v) && !partIsDiy(r.body, cat, v, p.engine));   // (no parts in it: nothing to order)
      if (!list.length) continue;
      const T = cat === 'engine' ? {name: 'Engine swaps'} : cat === 'box' ? {name: 'Transmissions'} : cat === 'fi' ? {name: 'Forced induction'} : partTiersFor(cat, r.body, p.engine);
      // (tires: one heading, with Road, Dirt and Winter under it)
      const tire = TIRE_CATS.includes(cat), many = tire && tireCatsFor(r.body, p.engine).length > 1;
      if (!tire || !tireHead) out.push(`<h4 class="bs-h" style="margin:10px 0 4px">${many ? 'Tires' : T.name}</h4>`);
      if (tire) tireHead = true;
      if (many) out.push(`<div class="bs-grp">${TIRE_GROUPS[cat]}</div>`);
      for (const v of list) {
        const J = s3Job(car, 'part', cat, v), sub = cat === 'engine' ? ENGINES[v].spec : cat === 'box' ? '' : cat === 'fi' ? fiStat(r.body, p.engine, v) : T.tiers[v].stat;
        out.push(row(`part:${cat}:${v}`, s3PartName(r.body, cat, v, p.engine), sub || '', J));
      }
    }
    body = `<p class="pc-tip">Parts that fit the ${r.name}. Parts you already own aren't listed, and neither are jobs that need no parts: a stripped interior, or changing the mixture, timing or engine map. Those are free at the car if you have the tools.${tab === 'swap' ? ' The big jobs need a lift: Bill\'s bay has one.' : ''}</p>` + (out.join('') || '<p class="sub">Nothing more for this one.</p>');
  } else if (tab === 'tools') {
    body = `<p class="pc-tip">Tools come in about ${PP_MIN} minutes and stand in every garage you have. Bill's bay has all of them.</p>` + S3_TOOLS.map(t => {
      const own = CAREER.tools.includes(t.id), pend = CAREER.inv.find(it => it.key === 'tool:' + t.id), short = t.price > CAREER.money;
      return `<div class="pp-row"><div><b>${t.name}</b><div class="sub">${t.what}</div></div><span class="cr-price">${fmt$(t.price)}</span>
        <button class="cr-btn" data-pc="pp-tool" data-id="${t.id}"${own || pend || short || t.big ? ' disabled' : ''}>${own ? 'Owned' : pend ? s3DueHtml(pend) : t.big ? 'No room for it yet' : short ? 'Not enough cash' : 'Order'}</button></div>`;
    }).join('');
  } else {
    const it = CAREER.inv.filter(i => !i.key.startsWith('cosm:')).sort((a, b) => a.arrive - b.arrive);
    body = `<p class="pc-tip">Orders arrive about ${PP_MIN} minutes after you place them, and the clock runs while you sit here.</p>` + (it.length ? it.map(i => `<div class="pp-row"><div><b>${s3InvName(i)}</b><div class="sub">${i.arrive > CAREER.day ? 'On the truck: ' + s3DueHtml(i, true) : 'In your stock'}</div></div><span class="cr-price">${fmt$(i.price)}</span><span></span></div>`).join('') : '<p class="sub">Nothing on order and nothing in stock.</p>');
  }
  return `<div class="cr-row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${tabs}<span style="flex:1"></span>${carSel}</div>${body}`;
}
function s3Order(car, key) {
  if (S3_UNI[key]) {
    const U = S3_UNI[key];
    if (U.price > CAREER.money || s3UniCount(key) + s3UniCount(key, true) >= (U.max || S3_UNI_MAX)) return '';
    CAREER.money -= U.price; CAREER.inv.push({key, name: U.name, price: U.price, arrive: CAREER.day + 1, due: s3NowMin() + PP_MIN}); careerSave();
    return `Ordered: ${U.name}, ${fmt$(U.price)}. It's here in about ${PP_MIN} minutes and fits any car.`;
  }
  if (!car) return '';
  const price = s3ItemPrice(car, key), r = rosterOf(car);
  if (price > CAREER.money || s3FindItem(car, key) || s3FindItem(car, key, true)) return '';
  const name = key.startsWith('panel:') ? `${PANEL_JOBS[key.slice(6)].name} for your ${carTitle(car)}` : key.startsWith('svc:') ? `${S3_SVC[key.slice(4)].name} kit for your ${carTitle(car)}${key === 'svc:tires' ? ` (${s3TireSet(car)})` : ''}` : key === 'paint' ? `Paint kit for your ${carTitle(car)}`
    : (() => { const [, cat, raw] = key.split(':'); return `${s3PartName(r.body, cat, s3Val(cat, raw), (car.parts || {}).engine)} for the ${r.name}`; })();
  CAREER.money -= price;
  CAREER.inv.push(Object.assign({key, body: r.body, uid: car.uid, name, price, arrive: CAREER.day + 1, due: s3NowMin() + PP_MIN}, key === 'svc:tires' ? {set: tireSetKey(car.parts)} : {}));
  careerSave();
  return `Ordered: ${name}, ${fmt$(price)}. It's here in about ${PP_MIN} minutes.`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc^="pp-"]');
  if (!b || b.disabled) return;
  const k = b.dataset.pc, car = CAREER.cars.find(c => c.uid === SM3.ppCar);
  if (k === 'pp-tab') { SM3.ppTab = b.dataset.t; return s3PcRender(); }
  if (k === 'pp-buy') return s3PcRender(s3Order(car, b.dataset.key));
  if (k === 'pp-tool') {
    const t = s3Tool(b.dataset.id);
    if (!t || t.big || CAREER.tools.includes(t.id) || t.price > CAREER.money || CAREER.inv.find(it => it.key === 'tool:' + t.id)) return;
    CAREER.money -= t.price; CAREER.inv.push({key: 'tool:' + t.id, name: t.name, price: t.price, arrive: CAREER.day + 1, due: s3NowMin() + PP_MIN}); careerSave();
    return s3PcRender(`Ordered: ${t.name}, ${fmt$(t.price)}. It's here in about ${PP_MIN} minutes.`);
  }
});
document.addEventListener('change', e => { if (e.target.id === 'ppCar') { SM3.ppCar = Number(e.target.value); s3PcRender(); } });

// ---- Lessons with Bill: in order, as many as you can pay for (the one-a-day limit was dropped 2026-12-21)
function s3LessonsOpen(note = '') {
  s3DiyInit();
  GW.keys = {};
  if (document.pointerLockElement) document.exitPointerLock();
  SM3.shop = 'lessons'; document.body.classList.add('s3shop');
  const lbl = document.querySelector('#career .cr-top .lbl'); if (lbl) lbl.textContent = "Bill's Garage";
  $('career').hidden = false; $('crTitle').textContent = 'Lessons with Bill';
  const cards = S3_SKILLS.map(k => {
    const have = s3HasSkill(k.id), missing = k.need.filter(n => !s3HasSkill(n)), short = k.price > CAREER.money;
    const btn = have ? '<span class="bs-fitted">Learned</span>' : missing.length ? `<span class="sub s3why">First: ${missing.map(n => s3Skill(n).name.toLowerCase()).join(', ')}</span>`
      : `<button class="cr-btn" data-s3l="${k.id}"${short ? ' disabled' : ''}>${short ? 'Need ' + fmt$(k.price) : k.price ? 'Learn · ' + fmt$(k.price) : 'Learn · free'}</button>`;
    return `<div class="bs-tile"><div class="top"><svg class="ic"><use href="#ic-wrench"/></svg><div><b>${k.name}</b><div class="sub">${k.what}</div></div></div>
      ${have ? `<div class="sub" style="font-style:italic">${k.say}</div>` : ''}<div class="cr-row"><span></span>${btn}</div></div>`;
  }).join('');
  $('crBody').innerHTML = `<p class="cr-bill">${note || s3BillAdvice() || (CAREER.skills.length ? '"What do you want to learn today, kid?"' : '"I\'m not doing your work for you. But I\'ll show you how. Start with the basics."')}</p>
    ${jcBillHtml()}<div class="cr-row" style="margin-bottom:8px"><span class="sub">Lessons go in order. The work needs the tools too: order them on CrankCase, or use my bay (${s3BayFee() ? fmt$(s3BayFee()) + ' a job' : 'free'}).</span><button class="cr-btn" id="s3ShopDone" type="button">Done (Esc)</button></div>
    <div class="bs-svc">${cards}</div>`;
  $('career').scrollTop = 0;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-s3l]');
  if (!b || b.disabled || SM3.shop !== 'lessons') return;
  const k = s3Skill(b.dataset.s3l);
  if (!k || s3HasSkill(k.id) || k.price > CAREER.money || k.need.some(n => !s3HasSkill(n))) return;
  CAREER.money -= k.price; CAREER.skills.push(k.id); careerSave();
  s3LessonsOpen(`You learned ${k.name.toLowerCase()}. Bill: ${k.say}`);
});
