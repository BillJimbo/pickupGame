/* ---------- Story mode: more garages ----------
   Four places beside Bill's old two-space unit, each a real one you drive to and walk round (rooms by 407's walker):
   - unit4: a double unit at Cedar Self Storage, 4 cars, rented by the day at the front office
   - bay:   a rented shop bay behind 192 Main St, Downtown, 6 cars, with a lift, a jack and air of its own
   - house: a house on Willow Bend Dr, 3 cars and a real bed (up at 6), bought
   - ware:  a warehouse out on the eastern plains, 12 cars and every tool, bought
   Every car is kept in one of them (car.at). One garage is home (CAREER.home): you sleep there, and anything you buy or
   win is delivered there. Cars move by being driven over: stop in the yellow box, go in, and the car lives there now.
   If the place is full the car waits outside while you look round (SM3.out, as at the dealers).
   Saved: CAREER.garages {id: {day, owed}}, CAREER.home, car.at. Saves without them have everything in the first unit. */

const S3_GARAGES = {
  storage: {name: 'Unit 14', word: 'unit', cars: 2, bikes: 2, tools: []},
  unit4: {name: 'Unit 22', word: 'unit', cars: 4, bikes: 2, rent: 25, down: 150, tools: [], where: 'Cedar Self Storage, rented at the front office',
    what: 'A double unit a few doors down from yours. Four spaces, two doors, room to swing a wrench. The roof is still too low for a lift.'},
  bay: {name: 'The Main St bay', word: 'shop', cars: 6, bikes: 2, rent: 60, down: 500, tools: ['lift', 'jack', 'air'], where: 'behind 192 Main St, Downtown',
    what: 'A block-walled shop bay in the alley behind the stores. Six spaces and a two-post lift, with a floor jack and shop air.'},
  house: {name: 'The house on Willow Bend', word: 'house', cars: 3, bikes: 2, price: 18000, tools: [], where: '1452 Willow Bend Dr, Willow Bend',
    what: 'Two floors, a blue front and an attached garage with room for three. A real bed: you are up at 6 instead of 7.'},
  ware: {name: 'The warehouse', word: 'warehouse', cars: 12, bikes: 4, price: 45000, tools: ['hand', 'jack', 'tire', 'air', 'laptop', 'weld', 'spray', 'hoist', 'lift'], where: 'on the eastern plains, by the road to Midnight City',
    what: 'Twelve spaces under one steel roof, and a full workshop: the lift, the hoist, the welder, the paint tent, all of it.'}
};
const S3_RIDE = 15;   // a cab between your garages
const s3HasGar = id => id === 'storage' || !!((CAREER.garages || {})[id]);
const s3HomeId = () => CAREER.home && s3HasGar(CAREER.home) ? CAREER.home : 'storage';
const s3GarIn = () => SM3.gar || s3HomeId();   // the garage you are in (or home, out of one)
const s3CarAt = c => c.at === 'tow' ? 'tow' : c.at && s3HasGar(c.at) ? c.at : s3HomeId();   // (a car just given to you has no place yet: it goes home)
const s3CarsAt = id => CAREER.cars.filter(c => !c.job && s3CarAt(c) === id);   // (at Bill's: 409-bill-work)
const s3GarHeld = id => CAREER.cars.filter(c => s3CarAt(c) === id);   // (with the ones at Bill's: their spaces are kept)
const s3GarFree = (id, bike) => S3_GARAGES[id][bike ? 'bikes' : 'cars'] - s3GarHeld(id).filter(c => s3IsBike(c) === !!bike).length;
// "your unit" in the story's messages, as the place that is home now
const s3HomeSay = t => { const w = S3_GARAGES[s3HomeId()].word; return w === 'unit' ? t : t.replace(/\b([Yy])our (?:storage )?unit\b/g, (m, y) => `${y}our ${w}`); };
// A save from before there were garages: everything stands in the first unit
function s3GarLoad(D) {
  if (!D.garages) D.garages = {};
  for (const id in D.garages) if (!S3_GARAGES[id]) delete D.garages[id];
  if (!D.home || (D.home !== 'storage' && !D.garages[D.home])) D.home = 'storage';
  for (const c of D.cars) if (!c.at || (c.at !== 'storage' && c.at !== 'tow' && !D.garages[c.at])) c.at = D.home;   // (tow: at the seller's or on the trailer)
  D.cars.forEach(bfOldDust);   // (409-z-barn-finds)
}
function s3GarSettle() { for (const c of CAREER.cars) c.at = s3CarAt(c); }   // (before home changes: gifts already delivered stay put)

// ---- Rent, by the day (from s3EndDay). What you can't pay goes on a tab, at most a week of it; three days behind, the
// landlord turns off the power: no work there until it is paid. The door always opens, so your cars are never lost.
function s3GarDay() {
  const notes = []; let paid = 0;
  for (const id in CAREER.garages) {
    const G = S3_GARAGES[id], g = CAREER.garages[id];
    if (!G.rent) continue;
    g.owed = Math.min((g.owed || 0) + G.rent, G.rent * 7);
    const p = Math.min(Math.max(0, CAREER.money), g.owed);
    CAREER.money -= p; g.owed -= p; paid += p;
    if (g.owed > 0) notes.push(`You owe ${fmt$(g.owed)} in rent for ${s3GarThe(id)}.${s3GarDark(id) ? ' The power is off there.' : ''}`);
  }
  if (paid) notes.unshift(`Rent paid: ${fmt$(paid)}.`);
  return notes;
}
const s3GarThe = id => S3_GARAGES[id].name.replace(/^The /, 'the ');
const s3GarPark = id => id === 'storage' ? 'your unit' : id === 'house' ? 'your garage' : s3GarThe(id);
const s3GarDark = id => { const G = S3_GARAGES[id], g = (CAREER.garages || {})[id]; return !!(G.rent && g && g.owed >= G.rent * 3); };
// The tools a place comes with, on top of your own (which travel with you)
const s3GarTool = id => { const at = s3GarIn(); return S3_GARAGES[at].tools.includes(id) && !s3GarDark(at); };
function s3GarBenchLine() {
  const at = s3GarIn(), G = S3_GARAGES[at];
  if (s3GarDark(at)) return `${G.name}: the power is off until the rent is paid. `;
  return G.tools.length > 5 ? `${G.name}: every tool there is. ` : G.tools.length ? `${G.name}: a lift, a jack and air, and your own tools. ` : `${at === 'storage' ? 'Your unit' : G.name}: your own tools, no lift. `;
}

// ---- Where they are. A place is a frame like a pad's (px, py, hx, hy: u along the front, v into the building, the front
// at v 0 for the ones in town), its yellow box, and gar, the garage it opens. The office only opens the rental board.
function s3GarPlaces() {
  if (!WORLD || !WORLD.pads) return [];
  if (WORLD.garP) return WORLD.garP;
  const out = [], st = WORLD.pads.find(P => P.id === 'storage');
  if (st) {
    const v = st.blds[0][2], sub = (id, gar, name, box) => { const [cx, cy] = s3World(st, (box.u0 + box.u1) / 2, (box.v0 + box.v1) / 2); out.push(Object.assign({}, st, {id, gar, name, box, cx, cy})); };
    sub('unit4', 'unit4', 'Unit 22', {u0: S3_U4_U - 3.2, u1: S3_U4_U + 3.2, v0: v - 7.5, v1: v - 0.6});
    sub('office', 'unit4', 'Cedar Self Storage, front office', {u0: -34, u1: -28, v0: st.v0 + 0.5, v1: st.v0 + 5.6});
  }
  for (const f of S3_GAR_FIND) { const P = f(); if (P) out.push(P); }
  return (WORLD.garP = out);
}
const S3_U4_U = 18.2;    // where along the storage building Unit 22's door is
const S3_GAR_FIND = [];  // each place in a town: a function giving its frame, or null
function s3GarFrame(id, name, px, py, hx, hy, half, out) {
  const P = {id, gar: id, name, px, py, hx, hy, blds: [], out, box: {u0: -half, u1: half, v0: -7.2, v1: -0.6}, cp: {x: px, y: py, hx, hy}};
  [P.cx, P.cy] = s3World(P, 0, -4);
  return P;
}
const s3GarZone = P => P.box || {u0: -3.2, u1: 3.2, v0: P.blds[0][2] - 7.8, v1: P.blds[0][2] - 0.8};
// The place whose yellow box a point is in, with m to spare (driving, 408; on foot, 409-walk)
function s3ZoneAt(x, y, m = 0) {
  for (const L of [s3GarPlaces(), s3PadsOf() || []]) for (const P of L) {
    if (P.meet) continue;   // (a seller's yard: nothing to go into, 409-meetups)
    if (Math.abs(x - P.cx) > 70 || Math.abs(y - P.cy) > 70) continue;
    const q = s3Local(P, x, y), Z = s3Zone(P);
    if (q.u > Z.u0 - m && q.u < Z.u1 + m && q.v > Z.v0 - m && q.v < Z.v1 + m) return P;
  }
  return null;
}
const s3GarPlace = id => s3GarPlaces().find(P => P.id === id) || null;
const s3GarOf = P => P.gar || (P.id === 'storage' ? 'storage' : null);
const s3GarPrompt = P => {
  const id = s3GarOf(P);
  if (P.id === 'office') return s3HasGar(id) ? 'the front office' : 'the front office: a unit for rent';
  return s3HasGar(id) ? `park in ${s3GarPark(id)}` : `${s3GarThe(id)}, ${S3_GARAGES[id].rent ? 'for rent' : 'for sale'}`;
};

// ---- Going in. T in the yellow box (or E on foot): the car is parked inside if there is a space, or waits outside
function s3GarGo(P, foot) {
  const id = s3GarOf(P), car = CAREER_CAR;
  if (P.id === 'office' || !s3HasGar(id)) return s3GarBoard(P);
  const Z = s3Zone(P), [zx, zy] = s3World(P, (Z.u0 + Z.u1) / 2, (Z.v0 + Z.v1) / 2);
  const here = !foot || Math.hypot(S.x - zx, S.y - zy) < 45;
  let fits = here && (s3CarAt(car) === id || s3GarFree(id, s3IsBike(car)) > 0);
  const pose = {x: S.x, y: S.y, h: S.h}, off = foot ? '' : hlUnload(id);   // (a car on the trailer goes in first: 409-trailer.js)
  if (off && !foot) fits = s3CarAt(car) === id || s3GarFree(id, s3IsBike(car)) > 0;
  hlKeep(); careerSave(); if (foot) wkStop();
  if (fits) { car.at = id; careerSave(); return s3EnterUnit(foot ? 'You walk in. The car is in its space.' : `${off ? off + ' ' : ''}You park ${off ? `the ${rosterOf(car).name}` : 'it'} in ${s3GarPark(id)}.`, id); }
  SM3.out = {car, at: P.id}; SM3.foot = foot ? pose : null;
  s3EnterUnit(here ? `${off ? off + ' The' : 'No space in here: the'} ${rosterOf(car).name} waits outside.` : '', id, true);
}
// Which garage s3EnterUnit opens: the one asked for, the one you are in, or home. A car towed home stays there if there is
// a space, or goes back to the garage it came from (and you with it).
function s3GarInto(at) {
  const car = CAREER_CAR;
  if (!at) {
    at = SM3.gar || s3HomeId();
    if (!SM3.gar && car && CAREER.cars.includes(car)) {
      if (s3CarAt(car) !== at && s3GarFree(at, s3IsBike(car)) > 0) car.at = at;
      at = s3CarAt(car);
    }
  }
  return (SM3.gar = at);
}
const s3GarSpec = id => id === 'storage' || !S3_GAR_SPECS[id] ? S3_UNIT_SPEC : S3_GAR_SPECS[id];
const s3GarAgain = () => gwEnter(s3GarSpec(s3GarIn()));   // the room you are in, rebuilt
// Driving a car out. With another waiting outside the two change places, if each fits where the other was
function s3GarOut(car) {
  if (s3Dead(car)) return;   // (409-nonrunners.js)
  const here = s3GarIn(), o = SM3.out && SM3.out.car;
  if (o && o !== car && CAREER.cars.includes(o)) {
    const back = s3CarAt(o), same = s3IsBike(o) === s3IsBike(car);
    if (!same && (s3GarFree(here, s3IsBike(o)) <= 0 || s3GarFree(back, s3IsBike(car)) <= 0)) { GW.msg = `The ${rosterOf(o).name} is still outside. Go back out and take it home first.`; GW.msgT = 4; return; }
    o.at = here; car.at = back;
  }
  s3Drive(car, here);
}
// Esc with your car outside: back out to it (true), instead of saving and quitting
function s3GarLeave() {
  if (!SM3.out) return false;
  s3LeaveDealer(); return true;
}
// A ride between garages: a cab, or your feet when you are broke
function s3GarRide(id) {
  const cab = CAREER.money >= S3_RIDE;
  if (cab) CAREER.money -= S3_RIDE;
  CAREER.clock = s3Clock() + (cab ? 20 : 90);
  s3PcClose(); careerSave();
  s3EnterUnit(cab ? `The cab drops you at ${s3GarThe(id)}.` : `You walk. It is ${s3TimeText()} by the time you get there.`, id);
}

// ---- In a room: what you are looking at, and E on it (the cars are 408's)
function s3GarSpotLines(sp) {
  const at = s3GarIn(), k = sp.kind, home = s3HomeId() === at;
  if (k === 'pc') return [['Computer', '#e8e6e0', 18], ['E: cars, auctions, races, parts and garages', '#9fd08a', 14]];
  if (k === 'keys') return [['Key rack', '#e8e6e0', 18], [home ? 'This is home: you sleep here, and new cars come here' : 'Not home: you sleep, and get deliveries, somewhere else', '#b8b4aa', 14], ['E: your garages', '#9fd08a', 14]];
  if (k === 'cot') return [[sp.name || 'Cot', '#e8e6e0', 18], home ? [`E: sleep until ${s3HourText(s3GarWake() / 60)} (end day ${CAREER.day})`, '#9fd08a', 14] : ['E: make this home, to sleep here', '#9fd08a', 14]];
  if (k === 'door' && !SM3.out && bwReady().length) return [['Roll-up door', '#e8e6e0', 18], ["E: a ride to Bill's, your car is ready", '#9fd08a', 14]];
  if (k === 'door') return SM3.out ? [['Roll-up door', '#e8e6e0', 18], [`E: back out to the ${rosterOf(SM3.out.car).name}`, '#9fd08a', 14]] : [['Roll-up door', '#e8e6e0', 18], ['Pick a car and press E to drive it out.  Esc: save and quit', '#b8b4aa', 14]];
  if (k === 'lift') return [['Two-post lift', '#e8e6e0', 18], [s3GarDark(at) ? 'The power is off until the rent is paid' : 'Your current car goes on it. Transmission and engine swaps can be done here', '#b8b4aa', 14]];
  return sp.lines || [];
}
function s3GarSpotUse(sp) {
  const at = s3GarIn();
  if (sp.kind === 'pc') return s3PcOpen();
  if (sp.kind === 'keys') return s3PcOpen('garages');
  if (sp.kind === 'door' && SM3.out) return void s3GarLeave();
  if (sp.kind === 'door' && bwReady().length) return bwRide();
  if (sp.kind !== 'cot') return;
  if (s3HomeId() !== at) return s3GarHome(at);
  s3Sleep();
}
function s3GarHome(id) {
  s3GarSettle(); CAREER.home = id; careerSave(); S3G.t = -1;
  if (GW.on) { const p = {x: GW.x, y: GW.y, yaw: GW.yaw, pitch: GW.pitch}; s3GarAgain(); Object.assign(GW, p); }   // (your trophies come along)
  GW.msg = `${S3_GARAGES[id].name} is home now. You sleep here, and new cars come here.`; GW.msgT = 5;
}
const s3GarWake = () => s3GarIn() === 'house' ? 6 * 60 : S3_WAKE;
const s3GarStatus = () => { const at = s3GarIn(), G = S3_GARAGES[at]; return `Day ${CAREER.day}, ${seasonName().toLowerCase()}  ·  ${s3TimeText()}  ·  ${fmt$(CAREER.money)}  ·  ${G.cars - s3GarFree(at)}/${G.cars} cars, ${G.bikes - s3GarFree(at, true)}/${G.bikes} bikes${s3HomeId() === at ? '  ·  home' : ''}`; };

// ---- The Garages page on the computer (and the key rack)
function s3GaragesPage() {
  const at = s3GarIn(), home = s3HomeId(), out = SM3.out;
  const rows = Object.keys(S3_GARAGES).map(id => {
    const G = S3_GARAGES[id], g = CAREER.garages[id], mine = s3HasGar(id), cars = mine ? s3GarHeld(id) : [];
    if (!mine) return `<div class="pp-row"><div><b>${G.name}</b><div class="sub">${G.what}</div><div class="sub" style="color:#8fa3b8">${G.cars} cars, ${G.bikes} bikes · ${G.where}</div></div>
      <span class="cr-price">${G.rent ? fmt$(G.rent) + ' a day' : fmt$(G.price)}</span><span class="sub">${G.rent ? `${fmt$(G.down)} to move in.` : 'For sale.'} ${id === 'unit4' ? 'Ask at the office.' : 'Sign there: it is on the map.'}</span></div>`;
    const b = [];
    if (id !== home) b.push(`<button class="cr-btn" data-pc="gar-home" data-id="${id}">Make it home</button>`);
    if (id !== at) b.push(out ? '<span class="sub">Your car is waiting outside</span>' : `<button class="cr-btn ghost" data-pc="gar-ride" data-id="${id}">${CAREER.money >= S3_RIDE ? `Take a cab · ${fmt$(S3_RIDE)}` : 'Walk there · an hour and a half'}</button>`);
    if (g && g.owed) b.push(`<button class="cr-btn" data-pc="gar-pay" data-id="${id}"${CAREER.money > 0 ? '' : ' disabled'}>Pay the rent you owe · ${fmt$(g.owed)}</button>`);
    else if (G.rent) b.push(cars.length ? '<span class="sub">Empty it to give it up</span>' : `<button class="cr-btn ghost" data-pc="gar-end" data-id="${id}">${SM3.garEnd === id ? 'Yes, give it up' : 'Give it up'}</button>`);
    return `<div class="pp-row"><div><b>${G.name}</b>${id === home ? ' <b style="color:#ffe48a">HOME</b>' : ''}${id === at ? ' <span class="sub">(you are here)</span>' : ''}
      <div class="sub">${cars.length ? cars.map(c => carTitle(c) + (c.job ? " (at Bill's)" : '')).join(', ') : 'No cars here'}</div><div class="sub" style="color:#8fa3b8">${G.cars - s3GarFree(id)}/${G.cars} cars, ${G.bikes - s3GarFree(id, true)}/${G.bikes} bikes${G.rent ? ` · ${fmt$(G.rent)} a day` : ''}</div></div><span></span>
      <span style="display:flex;flex-direction:column;gap:5px">${b.join('')}</span></div>`;
  }).join('');
  return `<p class="pc-tip">Home is where you sleep and where new cars are delivered. To move a car, drive it over and park it in the yellow box.</p>${bwGarHtml()}${rows}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc^="gar-"]');
  if (!b || b.disabled || !SM3.on) return;
  const k = b.dataset.pc, id = b.dataset.id, g = CAREER.garages[id];
  if (!s3HasGar(id)) return;
  const sure = SM3.garEnd === id; SM3.garEnd = null;
  if (k === 'gar-home') { s3GarHome(id); return s3PcRender(`${S3_GARAGES[id].name} is home now.`); }
  if (k === 'gar-ride' && !SM3.out) return s3GarRide(id);
  if (k === 'gar-pay' && g) { const p = Math.min(CAREER.money, g.owed); CAREER.money -= p; g.owed -= p; careerSave(); return s3PcRender(g.owed ? `Paid ${fmt$(p)}. You still owe ${fmt$(g.owed)}.` : 'All paid up.'); }
  if (k === 'gar-end' && g && !g.owed && !s3GarHeld(id).length) {
    if (!sure) { SM3.garEnd = id; return s3PcRender(`Give up ${s3GarThe(id)}? The ${fmt$(S3_GARAGES[id].down)} is not returned.`); }
    s3GarSettle(); delete CAREER.garages[id]; if (CAREER.home === id) CAREER.home = 'storage';
    careerSave();
    if (SM3.gar === id) { s3PcClose(); const o = SM3.out; if (o) return void s3GarLeave(); return s3EnterUnit(`You hand back the keys to ${s3GarThe(id)}.`, s3HomeId()); }
    s3PcRender(`You hand back the keys to ${s3GarThe(id)}.`);
  }
});

// ---- The board at a place you don't have yet: what it is, what it costs, and signing for it
function s3GarBoard(P) {
  const id = s3GarOf(P), G = S3_GARAGES[id], mine = s3HasGar(id), cost = G.rent ? G.down : G.price, short = cost - CAREER.money;
  if (WK.on) WK.keys = {};
  const own = Object.keys(CAREER.garages).some(k => CAREER.garages[k].owed > 0);
  const body = mine ? `<p>The woman at the desk looks up. "Unit 22? You're all set. The door's down the row on the right."</p>`
    : `<p>${G.what}</p><p>${G.cars} cars and ${G.bikes} bikes · ${G.where}</p>
      <div class="cr-row"><span class="cr-price">${G.rent ? `${fmt$(G.down)} to move in, then ${fmt$(G.rent)} a day` : fmt$(G.price)}</span>
      <button class="cr-btn" type="button" data-s3gar="${id}"${short > 0 || own ? ' disabled' : ''}>${own ? 'Pay the rent you owe first' : short > 0 ? `You need ${fmt$(short)} more` : G.rent ? 'Rent it' : 'Buy it'}</button></div>
      <p class="sub">You have ${fmt$(CAREER.money)}. ${G.rent ? 'Rent comes out each morning. You can give it up any time it is empty.' : 'It is yours for good, with nothing to pay after.'} You keep ${s3HomeSay('your unit') === 'your unit' ? 'your unit' : 'your other garages'} too.</p>`;
  $('overlay').querySelector('.lbl').textContent = G.rent ? 'For rent' : 'For sale';
  showOverlay(P.id === 'office' ? 'Cedar Self Storage' : G.name, body, mine ? 'Thanks' : 'Not now', () => { $('overlay').hidden = true; });
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3gar]');
  if (!b || b.disabled || !SM3.on) return;
  const id = b.dataset.s3gar, G = S3_GARAGES[id], cost = G && (G.rent ? G.down : G.price);
  if (!G || s3HasGar(id) || CAREER.money < cost) return;
  CAREER.money -= cost; CAREER.garages[id] = {day: CAREER.day, owed: 0}; careerSave();
  $('overlay').hidden = true; sfx('ding');
  log(`${G.name} is ${G.rent ? 'rented' : 'yours'}. ${id === 'unit4' ? 'Its door is down the row on the right: stop' : 'Stop'} in the yellow box to go in, and use the key rack inside to make it home.`, 'ok');
});

// ---- Outside: the yellow boxes on the ground, the doors and signs, the marks on the maps
function s3GarPaint() {
  if (!SM3.on || MAP_KIND !== 'world') return;
  for (const P of s3GarPlaces()) {
    if (Math.hypot(P.cx - CAMX, P.cy - CAMY) > 220) continue;
    const Z = s3Zone(P), c = [[Z.u0, Z.v0], [Z.u1, Z.v0], [Z.u1, Z.v1], [Z.u0, Z.v1]].map(([u, v]) => s3World(P, u, v));
    c.forEach((p, i) => { const q = c[(i + 1) % 4]; lotPaint(p[0], p[1], q[0], q[1], 0.16, '#e8c21e'); });
  }
}
// The storage building's second double door and the office's sign (from s3DrawPlace, baked with the rest)
const s3GarAtDoor = u => Math.abs(u - S3_U4_U) < 4.4;
function s3GarStorageDoor(box, v0, P) {
  for (const s of [-1, 1]) box(S3_U4_U + s * 1.4 - 1.3, S3_U4_U + s * 1.4 + 1.3, v0 - 0.08, v0, 0, 2.6, '#d8692a', '#d8692a', '#b9561f');
  box(S3_U4_U - 0.5, S3_U4_U + 0.5, v0 - 0.1, v0, 2.7, 3.05, '#f4f1e8');
  box(-34, -28, P.v0 + 5.85, P.v0 + 5.95, 2.55, 3.2, '#d8692a'); box(-33.4, -28.6, P.v0 + 5.8, P.v0 + 5.85, 2.72, 3.03, '#f4f1e8');   // the office's sign
}
const S3_GAR_DRAW = {};   // what each place adds to the world: a door, a sign (id: P => draw)
// A sign on two posts while it is for rent or for sale (drawn each frame: it goes when you sign)
const S3_GAR_SIGN = {};   // id: [u, v]
function s3GarSign(P) {
  const [u, v] = S3_GAR_SIGN[P.id], cp = P.cp, box = (a, b, c, d, z0, z1, col) => drawBox(cp, a, b, c, d, z0, z1, col, col, tint(col, -0.12));
  box(u - 0.62, u - 0.55, v - 0.04, v + 0.04, 0, 1.75, '#e8e4da'); box(u + 0.55, u + 0.62, v - 0.04, v + 0.04, 0, 1.75, '#e8e4da');
  box(u - 0.55, u + 0.55, v - 0.03, v + 0.03, 0.85, 1.6, '#b3261e');
  for (const s of [-1, 1]) { box(u - 0.42, u + 0.42, s > 0 ? v + 0.03 : v - 0.045, s > 0 ? v + 0.045 : v - 0.03, 1.27, 1.45, '#f4f1e8'); box(u - 0.3, u + 0.3, s > 0 ? v + 0.03 : v - 0.045, s > 0 ? v + 0.045 : v - 0.03, 1.0, 1.12, '#f4f1e8'); }
}
function s3GarBake(B) { for (const P of s3GarPlaces()) if (S3_GAR_DRAW[P.id]) { B.obj(P.cx, P.cy, 399); S3_GAR_DRAW[P.id](P); } }
function s3GarItems(items, dist, glS) {
  for (const P of s3GarPlaces().concat((s3PadsOf() || []).filter(q => q.gar))) {
    const d = dist(P.cx, P.cy); if (d > 300) continue;
    if (!glS && P.box && S3_GAR_DRAW[P.id]) items.push({d, fn: () => S3_GAR_DRAW[P.id](P)});
    if (SM3.on && S3_GAR_SIGN[P.id] && d < 160 && !s3HasGar(P.gar)) { const [x, y] = s3World(P, ...S3_GAR_SIGN[P.id]); glcItem(items, dist(x, y), x, y, () => s3GarSign(P)); }
  }
}
const s3GarMapped = () => s3GarPlaces().filter(P => P.id !== 'office');
const s3GarCol = P => P.gar || P.id === 'storage' ? (s3HasGar(s3GarOf(P)) ? '#e0b72a' : '#a59a80') : null;
// The new map (361), if it is there
if (typeof addMapIcons === 'function') {
  let key = '', list = [];
  addMapIcons(() => {
    if (!SM3.on || !CAREER || !CAREER.garages || !WORLD) return [];
    const k = Object.keys(CAREER.garages).join() + CAREER.home;
    if (k !== key || !list.length) { key = k; list = s3GarMapped().concat((s3PadsOf() || []).filter(P => P.gar)).map(P => ({id: 'gar-' + P.id, name: S3_GARAGES[P.gar].name, cat: 'place', x: P.cx, y: P.cy, col: s3GarCol(P), icon: 'G', sub: s3HasGar(P.gar) ? 'Your garage' : S3_GARAGES[P.gar].rent ? 'For rent' : 'For sale'})); }
    return list;
  });
}

// ---- The rooms. Pieces they share: walls and doors, lights, the desk (where 409-season stands the trophies), a rack of keys
const S3_GAR_SPECS = {};
function s3GarRoom(id, o) {
  const G = S3_GARAGES[id];
  S3_GAR_SPECS[id] = Object.assign({}, S3_UNIT_SPEC, {gar: id, title: () => o.title, build: o.build, layout: o.layout, wake: o.wake, hud: (dt, T) => S3_UNIT_SPEC.hud(dt, T)});
  if (o.sees) Object.assign(S3_GAR_SPECS[id], {lines: T => o.sees(T) ? S3_UNIT_SPEC.lines(T) : [], use: (T, key) => T && o.sees(T) && S3_UNIT_SPEC.use(T, key)});   // (nothing through an inside wall)
}
// Cars into their spaces: each space [x, the wall behind it (y), 1 nose to the back wall or -1 to the front one, lift]
function s3GarSlots(id, spaces, bikes) {
  const cars = s3CarsAt(id), out = [], li = spaces.findIndex(s => s[3]);
  let list = cars.filter(c => !s3IsBike(c)).slice(0, spaces.length);
  if (li >= 0) {   // the lift takes your current car, or the one there is no other space for
    const cur = list.find(c => c.uid === CAREER.current) || (list.length === spaces.length ? list[list.length - 1] : null), rest = list.filter(c => c !== cur);
    list = spaces.map((s, i) => i === li ? cur : rest.shift() || null);
  }
  list.forEach((car, i) => {
    if (!car) return;
    const [x, wall, dir, lift] = spaces[i], b = rosterOf(car).body, E = CARS[b] ? gwExtent(b) : [-2.2, 2.2], len = E[1] - E[0];
    out.push({car, x, y: lift ? wall : wall - dir * (0.45 + len / 2), h: dir * Math.PI / 2, lift: !!lift});
  });
  cars.filter(s3IsBike).slice(0, bikes.length).forEach((car, i) => out.push({car, x: bikes[i][0], y: bikes[i][1], h: Math.PI / 2}));
  return out;
}
// o: L, W, H, wall color, kx and ky (the wall pattern along x and along y), floor, ceil, doors [[x0, x1, height, color]]
function s3GarShell(o) {
  const R = {M: gwMesh(), S: gwMesh(), obst: [], lights: [], spots: [], W: o.W, door: null}, {M, lights, spots} = R, {L, W, H} = o, w = gwRgb(o.wall), steel = '#5b6066';
  GW.L = L;
  gwQuad(M, [0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 1], gwRgb(o.floor || '#8a8781'), 1);
  gwQuad(M, [0, 0, H], [0, W, H], [L, W, H], [L, 0, H], [0, 0, -1], gwRgb(o.ceil || '#9a9ea2'), 13);
  gwQuad(M, [L, W, 0], [0, W, 0], [0, W, H], [L, W, H], [0, -1, 0], w, o.kx);
  gwQuad(M, [0, W, 0], [0, 0, 0], [0, 0, H], [0, W, H], [1, 0, 0], w, o.ky);
  gwQuad(M, [L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H], [-1, 0, 0], w, o.ky);
  let x = 0;
  const wall = (a, b, z0) => { if (b > a) gwQuad(M, [a, 0, z0], [b, 0, z0], [b, 0, H], [a, 0, H], [0, 1, 0], w, o.kx); };
  for (const [a, b, h, col] of o.doors) {   // each roll-up door shut, a strip of light under it
    wall(x, a, 0); wall(a, b, h); x = b;
    gwQuad(M, [a, 0.05, 0.03], [b, 0.05, 0.03], [b, 0.05, h], [a, 0.05, h], [0, 1, 0], gwRgb(col), 7);
    gwQuad(M, [a, 0.06, 0], [b, 0.06, 0], [b, 0.06, 0.03], [a, 0.06, 0.03], [0, 1, 0], gwRgb(s3Glass('#fff4d6', '#3a3326')), 10);
    gwBox(M, a - 0.1, a, 0, 0.12, 0, h + 0.1, steel, 9); gwBox(M, b, b + 0.1, 0, 0.12, 0, h + 0.1, steel, 9);
    if (H - h > 0.5) gwBox(M, a - 0.1, b + 0.1, 0, 0.4, h + 0.05, h + 0.42, '#8f9296', 9, 'y');
    gwBox(M, (a + b) / 2 - 0.25, (a + b) / 2 + 0.25, 0.06, 0.12, 0.25, 0.32, '#2a2a2a', 9);
    lights.push([(a + b) / 2, 0.5, 0.4, s3Glass(0.45, 0.12), [1.0, 0.92, 0.75]]);
    spots.push({x: (a + b) / 2, y: 0.3, z: 1.3, r: 2.6, ang: 0.6, kind: 'door'});
  }
  wall(x, L, 0);
  gwBlob(R.S, 0.1, L - 0.1, W - 0.12, W - 0.1, 0.45, 0.22); gwBlob(R.S, 0.1, 0.12, 0.1, W - 0.1, 0.45, 0.22); gwBlob(R.S, L - 0.12, L - 0.1, 0.1, W - 0.1, 0.45, 0.22);
  return R;
}
// A fluorescent fixture along x, hung at z
function s3GarLamp(R, x, y, z, k = 1.2) {
  if (s3GarDark(s3GarIn())) { k *= 0.22; gwBox(R.M, x - 1.15, x + 1.15, y - 0.1, y + 0.1, z - 0.03, z, '#8a8a86', 9); }
  else gwBox(R.M, x - 1.15, x + 1.15, y - 0.1, y + 0.1, z - 0.03, z, '#ffffff', 6);
  gwBox(R.M, x - 1.2, x + 1.2, y - 0.15, y + 0.15, z, z + 0.08, '#e9e8e2', 9);
  R.lights.push([x, y, z - 0.35, k, [1.0, 0.98, 0.93]]);
}
// The desk and computer against the left wall, always in the same place in every room, so the trophies stand on it right
function s3GarDesk(R, wood = '#6e5a42', top = '#8a7558') {
  const M = R.M, steel = '#5b6066';
  gwBox(M, 0.05, 0.8, 1.0, 2.7, 0.72, 0.76, {side: wood, top}, 8, 'x');
  for (const [x, y] of [[0.1, 1.05], [0.72, 1.05], [0.1, 2.62], [0.72, 2.62]]) gwBox(M, x, x + 0.03, y, y + 0.03, 0, 0.72, steel, 9);
  gwBox(M, 0.12, 0.2, 1.55, 2.05, 0.76, 1.16, '#2b2d30', 9); gwBox(M, 0.2, 0.21, 1.58, 2.02, 0.79, 1.13, '#4fa3e0', 18); gwBox(M, 0.12, 0.3, 1.74, 1.86, 0.76, 0.79, '#2b2d30', 9);
  gwBox(M, 0.34, 0.5, 1.5, 2.1, 0.76, 0.78, '#1d1f22', 9); gwBox(M, 0.12, 0.5, 2.25, 2.45, 0.76, 1.2, '#1f2124', 9);
  gwBox(M, 0.95, 1.4, 1.6, 2.05, 0.42, 0.46, '#2a3a5a', 9); gwBox(M, 1.36, 1.4, 1.6, 2.05, 0.46, 0.9, '#2a3a5a', 9);
  for (const [x, y] of [[0.98, 1.63], [0.98, 2.02], [1.37, 1.63], [1.37, 2.02]]) gwBox(M, x - 0.015, x + 0.015, y - 0.015, y + 0.015, 0, 0.42, steel, 9);
  R.obst.push([0, 0.82, 1.0, 2.7]); gwBlob(R.S, 0.05, 0.8, 1.0, 2.7, 0.3, 0.3);
  R.lights.push([0.6, 1.8, 0.95, 0.12, [0.4, 0.65, 1.0]]);
  R.spots.push({x: 0.4, y: 1.8, z: 0.95, r: 2.4, ang: 0.55, kind: 'pc'});
  if (s3HomeId() === s3GarIn()) s3UnitTrophies(M);
}
// The key rack: a board of hooks on the front wall at x, or on a wall facing +x at (x, y)
function s3GarRack(R, x, y = 0) {
  const M = R.M, n = Math.min(6, 1 + Object.keys(CAREER.garages).length);
  if (y) gwBox(M, x, x + 0.04, y - 0.25, y + 0.25, 1.4, 1.75, '#7a5434', 8); else gwBox(M, x - 0.25, x + 0.25, 0.02, 0.06, 1.4, 1.75, '#7a5434', 8);
  for (let i = 0; i < n; i++) {   // a key with a colored tag for each garage
    const o = -0.19 + i * 0.076, c = ['#d8692a', '#e0b72a', '#2b6fd2', '#2f8a4a', '#b3261e', '#f2f2ee'][i];
    if (y) { gwBox(M, x + 0.04, x + 0.055, y + o - 0.006, y + o + 0.006, 1.5, 1.62, '#c9c9c4', 9); gwBox(M, x + 0.04, x + 0.055, y + o - 0.02, y + o + 0.02, 1.44, 1.51, c, 0); }
    else { gwBox(M, x + o - 0.006, x + o + 0.006, 0.06, 0.075, 1.5, 1.62, '#c9c9c4', 9); gwBox(M, x + o - 0.02, x + o + 0.02, 0.06, 0.075, 1.44, 1.51, c, 0); }
  }
  R.spots.push({x: y ? x : x, y: y || 0.05, z: 1.55, r: 2.0, ang: 0.4, kind: 'keys'});
}
// A cot with a sleeping bag along the right wall (x1 its outer edge), its head away from the door
function s3GarCot(R, x1, y0, blanket = '#2f5d8f') {
  const M = R.M;
  gwBox(M, x1 - 0.75, x1, y0, y0 + 1.95, 0.38, 0.44, '#4a5a3a', 0); gwBox(M, x1 - 0.7, x1 - 0.05, y0 + 0.15, y0 + 1.8, 0.44, 0.52, blanket, 8); gwBox(M, x1 - 0.65, x1 - 0.1, y0 + 1.45, y0 + 1.8, 0.52, 0.6, '#e8e4da', 8);
  for (const x of [x1 - 0.72, x1 - 0.03]) for (const y of [y0 + 0.03, y0 + 1.92]) gwBox(M, x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0, 0.38, '#5b6066', 9);
  R.obst.push([x1 - 0.78, x1 + 0.02, y0 - 0.02, y0 + 1.97]); gwBlob(R.S, x1 - 0.75, x1, y0, y0 + 1.95, 0.3, 0.3);
  R.spots.push({x: x1 - 0.35, y: y0 + 1, z: 0.5, r: 2.2, ang: 0.55, kind: 'cot'});
}
// Steel shelving along a wall: [x0, x1, y0, y1], with boxes and oil on it
function s3GarShelf(R, x0, x1, y0, y1, h = 1.9) {
  const M = R.M, alongX = x1 - x0 > y1 - y0;
  for (const x of [x0, x1 - 0.04]) for (const y of [y0, y1 - 0.04]) gwBox(M, x, x + 0.04, y, y + 0.04, 0, h, '#3a5a8a', 9);
  for (let z = 0.15, k = 0; z < h; z += 0.58, k++) {
    gwBox(M, x0, x1, y0, y1, z, z + 0.03, '#8a8c8e', 9);
    for (let a = 0.1, i = k; a + 0.42 < (alongX ? x1 - x0 : y1 - y0); a += 0.55, i++) {
      const c = i % 4 === 2 ? '#c42222' : i % 2 ? '#a8865a' : '#9a7a4e', q = z + 0.2 + (i % 3) * 0.08;
      if (alongX) gwBox(M, x0 + a, x0 + a + 0.4, y0 + 0.05, y1 - 0.05, z + 0.03, q, c, 8); else gwBox(M, x0 + 0.05, x1 - 0.05, y0 + a, y0 + a + 0.4, z + 0.03, q, c, 8);
    }
  }
  R.obst.push([x0, x1, y0, y1]);
}
const s3GarLine = (M, x0, x1, y0, y1, c = '#e0b72a') => gwQuad(M, [x0, y0, 0.002], [x1, y0, 0.002], [x1, y1, 0.002], [x0, y1, 0.002], [0, 0, 1], gwRgb(c), 1);
// A room finished: your tools in it (409-garage-tools.js), and where you stand
const s3GarDone = (R, spawn) => Object.assign(s3GtPut(s3GarIn(), R), {spawn, msg: s3CarsAt(s3GarIn()).length ? '' : bwEmptySay() || 'Empty. Drive a car over and park it here.'});
// The first unit gets a key rack too, by its door
function s3GarUnitRack(B) { s3GarRack({M: B.M, spots: B.spots}, 0.42); return s3GtPut('storage', B); }   // (and your tools: 409-garage-tools.js)
S3_UNIT_SPEC.wake = {x: S3_UNIT_W - 1.4, y: 1.8, yaw: Math.PI * 0.6};

// ---- Unit 22: two units knocked into one, 14.4 m wide, two doors
const S3_U4 = {L: 14.4, W: 10, H: 3.1};
s3GarRoom('unit4', {
  title: 'UNIT 22  ·  CEDAR SELF STORAGE', wake: {x: S3_U4.L - 1.4, y: 1.8, yaw: Math.PI * 0.6},
  layout: () => s3GarSlots('unit4', [2.35, 5.75, 9.15, 12.55].map(x => [x, S3_U4.W, 1]), [[4.05, S3_U4.W - 1.5], [10.85, S3_U4.W - 1.5]]),
  build() {
    const {L, W, H} = S3_U4, m = L / 2, R = s3GarShell({L, W, H, wall: '#b9bdc0', kx: 15, ky: 16, doors: [[1.2, 6.3, 2.6, '#d8692a'], [8.1, 13.2, 2.6, '#d8692a']]}), M = R.M;
    for (const y of [0.4, 3.4, W - 0.4]) gwBox(M, m - 0.08, m + 0.08, y - 0.08, y + 0.08, 0, H, '#7c8288', 9);   // posts where the partition stood
    R.obst.push([m - 0.1, m + 0.1, 0.3, 0.5], [m - 0.1, m + 0.1, 3.3, 3.5]);
    gwBox(M, m - 0.1, m + 0.1, 0, W, H - 0.22, H, '#7c8288', 9);
    for (const x of [3.6, 10.8]) { s3GarLamp(R, x, 2.4, H - 0.08, 1.5); s3GarLamp(R, x, 7, H - 0.08, 1.5); }
    s3GarDesk(R); s3GarRack(R, m - 0.55); s3GarCot(R, L - 0.1, 0.8);
    // a folding workbench between the doors' lanes, against nothing but the front wall: a vise, a coffee can of bolts
    gwBox(M, m + 0.2, m + 0.8, 0.1, 0.6, 0.84, 0.9, {side: '#6e4a2c', top: '#a77a4e'}, 8); gwBox(M, m + 0.25, m + 0.75, 0.15, 0.55, 0, 0.84, '#b31b1b', 9);
    gwCyl(M, 'z', m + 0.35, 0.3, 0, 0.06, 0.9, 1.05, '#25507a', '#8a8c8e', 9, 10); R.obst.push([m + 0.2, m + 0.8, 0, 0.6]);
    for (const x of [0.65, 4.05, 7.45, 10.85, 14.2]) s3GarLine(M, x - 0.05, x + 0.05, 4.4, W - 0.1);
    return s3GarDone(R, {x: m - 1.6, y: 1.6, yaw: Math.PI / 2, pitch: -0.06});
  }
});

// ---- The shop's furniture
// A two-post lift, the car's nose toward +y between its posts
function s3GarLift(R, cx, cy, col = '#2357a8', top = '#1d4a8f') {
  const M = R.M;
  for (const s of [-1, 1]) {
    const px = cx + s * 1.75, in0 = s < 0 ? 0.16 : -0.2;
    gwBox(M, px - 0.22, px + 0.22, cy - 0.3, cy + 0.3, 0, 0.02, '#4c4f52', 9);
    gwBox(M, px - 0.16, px + 0.16, cy - 0.18, cy + 0.18, 0, 3.6, {side: col, top}, 9);
    gwBox(M, px + in0, px + in0 + 0.04, cy - 0.12, cy + 0.12, 0.3, 3.3, '#9a9da1', 9); gwBox(M, px - 0.1, px + 0.1, cy + 0.18, cy + 0.38, 0.2, 0.7, '#202224', 9);
    const a0 = s < 0 ? 0.02 : -0.1;
    gwBox(M, px + a0, px + a0 + 0.08, cy - 1.5, cy - 0.15, 0.08, 0.14, '#d8b62a', 9); gwBox(M, px + a0, px + a0 + 0.08, cy + 0.15, cy + 1.5, 0.08, 0.14, '#d8b62a', 9);
    R.obst.push([px - 0.22, px + 0.22, cy - 0.3, cy + 0.3]);
    R.spots.push({x: px, y: cy, z: 1.4, r: 2, ang: 0.3, kind: 'lift'});
  }
  gwBox(M, cx - 1.91, cx + 1.91, cy - 0.18, cy + 0.18, 3.6, 3.75, col, 9);
}
// The bench and pegboard along the left wall, y0 to y1
function s3GarBench(R, y0, y1) {
  const M = R.M, tool = (y, z, len, w, c) => gwBox(M, 0.03, 0.06, y - w / 2, y + w / 2, z - len, z, c, 9);
  gwBox(M, 0.02, 0.78, y0, y1, 0.88, 0.94, {side: '#6e4a2c', top: '#a77a4e'}, 8, 'y'); gwBox(M, 0.05, 0.75, y0 + 0.05, y1 - 0.05, 0.15, 0.18, '#7a5434', 8);
  for (const y of [y0 + 0.05, (y0 + y1) / 2, y1 - 0.1]) for (const x of [0.06, 0.68]) gwBox(M, x, x + 0.05, y, y + 0.05, 0, 0.88, '#5b6066', 9);
  gwBox(M, 0, 0.03, y0 + 0.1, y1 - 0.1, 1.15, 2.4, {side: '#b08a5a', xp: '#b9925f'}, {side: 8, xp: 5}, 'x');
  for (let i = 0; i < 10; i++) tool(y0 + 0.4 + i * 0.1, 2.1, 0.14 + i * 0.025, 0.025, '#b9bcbf');
  for (let i = 0; i < 6; i++) { tool(y0 + 1.6 + i * 0.16, 2.15, 0.22, 0.03, '#2b6fd2'); tool(y0 + 1.6 + i * 0.16, 1.91, 0.06, 0.05, '#e7e4dc'); }
  tool(y0 + 2.8, 2.25, 0.32, 0.05, '#6a4a2a'); tool(y0 + 3.1, 2.25, 0.3, 0.04, '#2b2b2b'); tool(y0 + 3.35, 2.2, 0.26, 0.05, '#d22b2b');
  gwBox(M, 0.5, 0.72, y1 - 0.7, y1 - 0.45, 0.94, 1.02, '#25507a', 9); gwBox(M, 0.42, 0.62, y1 - 0.65, y1 - 0.5, 1.02, 1.14, '#25507a', 9);   // a vise
  gwBox(M, 0.12, 0.34, y0 + 0.4, y0 + 0.75, 0.94, 1.12, {side: '#2b2b2b', xp: '#3d3d3d'}, 9);   // a radio
  R.obst.push([0, 0.8, y0, y1]); gwBlob(R.S, 0.05, 0.75, y0, y1, 0.3, 0.35);
}
// A rolling tool chest against the left wall, and an air compressor standing at (x, y)
function s3GarChest(R, y, c = '#b31b1b') {
  const M = R.M, f = tint(c, 0.08);
  gwBox(M, 0.05, 0.75, y, y + 1.2, 0.1, 1.05, {side: c, xp: f, top: '#2a2a2a'}, 9); gwBox(M, 0.05, 0.7, y + 0.05, y + 1.15, 1.05, 1.55, {side: c, xp: f, top: c}, 9);
  for (const z of [0.25, 0.45, 0.62, 0.77, 0.9, 1.15, 1.3, 1.43]) { const x = z > 1 ? 0.7 : 0.75; gwBox(M, x, x + 0.02, y + 0.15, y + 1.05, z, z + 0.02, '#d8dadc', 9); }
  R.obst.push([0.05, 0.75, y, y + 1.2]);
}
function s3GarAir(R, x, y, c = '#b21e1e') {
  gwCyl(R.M, 'z', x, y, 0, 0.3, 0.1, 1.5, c, c, 9, 18); gwBox(R.M, x - 0.2, x + 0.2, y - 0.18, y + 0.18, 1.5, 1.78, '#2a2c2e', 9);
  R.obst.push([x - 0.32, x + 0.32, y - 0.32, y + 0.32]);
}
function s3GarTires(R, x, y, n) {
  for (let i = 0; i < n; i++) gwCyl(R.M, 'z', x, y, 0, 0.34, 0.02 + i * 0.22, 0.22 + i * 0.22, '#1d1c1b', '#2a2928', 11, 18);
  R.obst.push([x - 0.34, x + 0.34, y - 0.34, y + 0.34]);
}
// A jack on the floor
function s3GarJack(R, x, y) {
  const M = R.M;
  gwBox(M, x - 0.16, x + 0.16, y - 0.35, y + 0.35, 0.04, 0.16, '#c42222', 9); gwCyl(M, 'z', x, y + 0.25, 0, 0.07, 0.16, 0.22, '#2a2a2a', '#3a3a3a', 9, 10); gwBox(M, x - 0.02, x + 0.02, y - 0.95, y - 0.3, 0.16, 0.2, '#c9c9c4', 9);
}

// ---- The Main St bay: the back of a store Downtown, its door on the paved yard behind. You reach it between the buildings
S3_GAR_FIND.push(() => {
  const R = WORLD.regions.find(r => r.kind === 'city'), b = R && CITY.buildings.find(q => q.addr === '192 Main St');
  if (!b) return null;
  return s3GarFrame('bay', 'Main St bay', b.x + R.ox - b.dy * b.d / 2, b.y + R.oy + b.dx * b.d / 2, -b.dx, -b.dy, 3, 3);
});
S3_GAR_SIGN.bay = [4.6, -1.2];
S3_GAR_DRAW.bay = P => {
  const box = (a, b, c, d, z0, z1, col, side) => drawBox(P.cp, a, b, c, d, z0, z1, col, col, side || col);
  box(-2.3, 2.3, -0.08, 0, 0, 3.1, '#3f6ea8', '#335a8a'); for (let z = 0.5; z < 3; z += 0.5) box(-2.3, 2.3, -0.1, -0.08, z, z + 0.03, '#2c4f7a');
  box(-2.5, 2.5, -0.13, 0, 3.1, 3.25, '#8f9296'); box(-2.5, -2.3, -0.13, 0, 0, 3.1, '#8f9296'); box(2.3, 2.5, -0.13, 0, 0, 3.1, '#8f9296');
  box(-2.6, 2.6, -0.16, 0, 3.55, 4.45, '#22262b');   // the sign: BAY 6, in blocks (u runs right to left from the yard)
  const F = {B: ['110', '101', '110', '101', '110'], A: ['010', '101', '111', '101', '101'], Y: ['101', '101', '010', '010', '010'], 6: ['111', '100', '111', '101', '111']}, k = 0.12;
  let u = 14 * k / 2;
  for (const ch of 'BAY 6') { if (ch !== ' ') F[ch].forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === '1') box(u - (i + 1) * k, u - i * k, -0.2, -0.16, 4.3 - (j + 1) * k, 4.3 - j * k, '#f4f1e8'); }); u -= ch === ' ' ? 2 * k : 4 * k; }
  box(-0.3, 0.3, -0.5, 0, 3.4, 3.48, '#2a2a2a'); box(-0.2, 0.2, -0.48, -0.36, 3.3, 3.4, '#fff3cf');   // a lamp over the door
  box(3.4, 4.3, -0.06, 0, 0, 2.1, '#5a3d2b');   // the side door
};
const S3_BAY = {L: 21, W: 13, H: 4.4};
s3GarRoom('bay', {
  title: 'BAY 6  ·  BEHIND MAIN ST', wake: {x: 7.6, y: 3.0, yaw: Math.PI * 0.4},
  layout: () => s3GarSlots('bay', [[4.6, 6.6, 1, true], ...[9.2, 12.4, 15.6, 18.8].map(x => [x, S3_BAY.W, 1]), [18.8, 0, -1]], [[7.0, S3_BAY.W - 1.4], [2.2, S3_BAY.W - 1.4]]),
  build() {
    const {L, W, H} = S3_BAY, R = s3GarShell({L, W, H, wall: '#c9c3b6', kx: 2, ky: 3, floor: '#7f7b74', ceil: '#8e9296', doors: [[2.7, 6.5, 3.1, '#3f6ea8'], [9, 12.8, 3.1, '#3f6ea8']]}), M = R.M;
    gwBox(M, 0, L, W - 0.02, W, 1.0, 1.15, '#2c4f7a', 9); gwBox(M, L - 0.02, L, 0, W, 1.0, 1.15, '#2c4f7a', 9);
    for (const x of [4.6, 11, 17.2]) for (const y of [3.4, 9.2]) s3GarLamp(R, x, y, H - 0.1, 1.45);
    for (let x = 2; x < L; x += 4.6) gwBox(M, x - 0.06, x + 0.06, 0, W, H - 0.34, H - 0.12, '#5b6066', 9);   // the joists
    s3GarDesk(R); s3GarRack(R, 1.9); s3GarLift(R, 4.6, 6.6); s3GarBench(R, 3.4, 8.2); s3GarChest(R, 8.7, '#2357a8');
    s3GarCot(R, 8.1, 0.3, '#7a3a2a'); s3GarAir(R, L - 0.5, W - 0.6); s3GarShelf(R, L - 0.6, L - 0.05, 6.4, 9.6, 2.2); s3GarTires(R, L - 0.5, 10.4, 4); s3GarTires(R, L - 0.5, 11.2, 3);
    s3GarJack(R, 7.5, 7.6);
    gwCyl(M, 'z', 4.6, 6.6, 0, 0.35, 0, 0.06, '#1a1a1a', '#111', 9, 16);   // a drain pan under the lift
    for (const x of [7.6, 10.8, 14, 17.2, 20.3]) s3GarLine(M, x - 0.05, x + 0.05, 7.2, W - 0.3);
    s3GarLine(M, 17.2, 20.3, 5.85, 5.95); s3GarLine(M, 17.15, 17.25, 0.3, 5.9);
    return s3GarDone(R, {x: 7.6, y: 3.2, yaw: Math.PI * 0.4, pitch: -0.06});
  }
});

// ---- The house: a real one of Willow Bend's (350), its attached garage's door the way in. Inside, the room you live in
// on the left and the garage on the right, a doorway between them
S3_GAR_FIND.push(() => {
  const R = WORLD.regions.find(r => r.kind === 'willow'), h = R && willowData().houses.find(q => q.addr === '1452 Willow Bend Dr');
  if (!h) return null;
  const v = -3.5;   // (a colonial's garage front)
  return s3GarFrame('house', 'Your house', h.x + R.ox + h.dx * h.gu - h.dy * v, h.y + R.oy + h.dy * h.gu + h.dx * v, h.dx, h.dy, 2.4, 2);
});
S3_GAR_SIGN.house = [-6.5, -8.5];
const S3_HOUSE = {L: 15, W: 9, H: 2.9, in: 5, d0: 3.1, d1: 4.3};
s3GarRoom('house', {
  title: '1452 WILLOW BEND DR', wake: {x: 2.8, y: 6.2, yaw: -Math.PI * 0.35},
  layout: () => s3GarSlots('house', [7.1, 10.1, 13.1].map(x => [x, S3_HOUSE.W, 1]), [[8.6, S3_HOUSE.W - 1.4], [11.6, S3_HOUSE.W - 1.4]]),
  sees(T) {   // through the doorway, or on your side of the wall
    const w = S3_HOUSE.in + 0.06, t = T.spot || {x: (T.car.bx[0] + T.car.bx[1]) / 2, y: 0};
    if ((GW.x < w) === (t.x < w)) return true;
    const y = T.spot ? GW.y + (t.y - GW.y) * (w - GW.x) / (t.x - GW.x) : GW.y + Math.tan(GW.yaw) * (w - GW.x);
    return y > S3_HOUSE.d0 && y < S3_HOUSE.d1;
  },
  build() {
    const {L, W, H, in: I, d0, d1} = S3_HOUSE, R = s3GarShell({L, W, H, wall: '#dcd8cc', kx: 0, ky: 0, doors: [[5.9, 10.5, 2.2, '#e4e0d6'], [11.3, 14.3, 2.2, '#e4e0d6']]}), M = R.M;
    gwQuad(M, [0, 0, H - 0.01], [0, W, H - 0.01], [L, W, H - 0.01], [L, 0, H - 0.01], [0, 0, -1], gwRgb('#e6e3da'), 0);
    // the wall between, with its doorway
    const cream = '#e3d9c0', wc = {side: '#dcd8cc', xn: cream, xp: '#dcd8cc'};
    gwBox(M, I, I + 0.12, 0, d0, 0, H, wc, 0); gwBox(M, I, I + 0.12, d1, W, 0, H, wc, 0); gwBox(M, I, I + 0.12, d0, d1, 2.1, H, wc, 0);
    for (const y of [d0 - 0.08, d1]) gwBox(M, I - 0.03, I + 0.15, y, y + 0.08, 0, 2.15, '#f2eee4', 0);
    R.obst.push([I, I + 0.12, 0, d0], [I, I + 0.12, d1, W]);
    // the living side: a wood floor, warm walls, a front door, windows front and back, a rug
    gwQuad(M, [0, 0, 0.003], [I, 0, 0.003], [I, W, 0.003], [0, W, 0.003], [0, 0, 1], gwRgb('#8a5f3a'), 8);
    gwQuad(M, [I, W - 0.01, 0], [0, W - 0.01, 0], [0, W - 0.01, H], [I, W - 0.01, H], [0, -1, 0], gwRgb(cream), 0);
    gwQuad(M, [0.01, W, 0], [0.01, 0, 0], [0.01, 0, H], [0.01, W, H], [1, 0, 0], gwRgb(cream), 0);
    gwQuad(M, [0, 0.01, 0], [I, 0.01, 0], [I, 0.01, H], [0, 0.01, H], [0, 1, 0], gwRgb(cream), 0);
    gwBox(M, 3.3, 4.3, 0.01, 0.06, 0, 2.15, '#f2eee4', 0); gwBox(M, 3.38, 4.22, 0.06, 0.09, 0, 2.08, '#7a1f1f', 9); gwBox(M, 4.08, 4.14, 0.09, 0.14, 0.95, 1.01, '#d8b62a', 9);
    const win = (x0, x1, back) => {
      const y = back ? W - 0.03 : 0.03, a = back ? x1 : x0, b = back ? x0 : x1;
      gwBox(M, x0 - 0.08, x1 + 0.08, back ? W - 0.025 : 0.01, back ? W - 0.01 : 0.025, 0.92, 2.18, '#f2eee4', 0);
      gwQuad(M, [a, y, 1], [b, y, 1], [b, y, 2.1], [a, y, 2.1], [0, back ? -1 : 1, 0], gwRgb(s3Glass('#c8dcf0', '#18202e')), 10);
      gwBox(M, (x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, back ? W - 0.05 : 0.03, back ? W - 0.03 : 0.05, 1, 2.1, '#f2eee4', 0);
      if (!s3Night()) R.lights.push([(x0 + x1) / 2, back ? W - 0.7 : 0.7, 1.6, 0.6, [0.85, 0.92, 1.0]]);
    };
    win(1.2, 2.8, false); win(2.7, 4.1, true);
    gwQuad(M, [1.3, 3.4, 0.006], [3.7, 3.4, 0.006], [3.7, 5.4, 0.006], [1.3, 5.4, 0.006], [0, 0, 1], gwRgb('#7a3a34'), 0);
    gwQuad(M, [1.5, 3.6, 0.008], [3.5, 3.6, 0.008], [3.5, 5.2, 0.008], [1.5, 5.2, 0.008], [0, 0, 1], gwRgb('#b98a5a'), 0);
    // the bed in the back corner, its head to the left wall, a night table and a lamp
    gwBox(M, 0.02, 0.1, 6.95, 8.75, 0, 1.15, {side: '#5a3a24', xp: '#6e4a2c'}, 8); gwBox(M, 0.1, 2.15, 7.0, 8.7, 0.12, 0.34, '#5a3a24', 8);
    gwBox(M, 0.12, 2.12, 7.03, 8.67, 0.34, 0.58, '#f2eee4', 0); gwBox(M, 0.75, 2.14, 7.0, 8.7, 0.36, 0.62, {side: '#2f4f7a', top: '#3a5f8f'}, 0);
    for (const y of [7.15, 7.95]) gwBox(M, 0.15, 0.6, y, y + 0.62, 0.58, 0.7, '#ffffff', 0);
    R.obst.push([0, 2.2, 6.95, 8.8]); gwBlob(R.S, 0.1, 2.15, 7.0, 8.7, 0.3, 0.4);
    R.spots.push({x: 1.3, y: 7.8, z: 0.6, r: 2.6, ang: 0.6, kind: 'cot', name: 'Your bed'});
    gwBox(M, 0.05, 0.5, 6.35, 6.8, 0, 0.55, {side: '#6e4a2c', top: '#8a6038'}, 8); gwCyl(M, 'z', 0.27, 6.57, 0, 0.03, 0.55, 0.8, '#b98a2a', '#b98a2a', 9, 8); gwCyl(M, 'z', 0.27, 6.57, 0, 0.13, 0.8, 1.02, '#fff0c8', '#fff0c8', 6, 12);
    R.obst.push([0, 0.52, 6.3, 6.85]); R.lights.push([0.45, 6.57, 1.1, 0.5, [1.0, 0.84, 0.6]]);
    // a kitchen along the wall between: counter, sink, stove, cabinets, a refrigerator
    gwBox(M, I - 0.6, I, 5.4, 7.6, 0, 0.88, {side: '#4f6a5a', xn: '#5a7868'}, 9); gwBox(M, I - 0.63, I, 5.38, 7.62, 0.88, 0.93, '#d8d3c6', 0);
    for (const y of [5.94, 6.49, 7.04]) gwBox(M, I - 0.61, I - 0.6, y, y + 0.015, 0.1, 0.84, '#33463b', 0);
    gwBox(M, I - 0.5, I - 0.12, 5.6, 6.1, 0.931, 0.935, '#8a8f94', 9); gwBox(M, I - 0.12, I - 0.08, 5.83, 5.87, 0.93, 1.15, '#c9c9c4', 9);
    gwBox(M, I - 0.55, I - 0.08, 6.95, 7.5, 0.93, 0.945, '#1d1f22', 9); gwBox(M, I - 0.32, I, 5.4, 7.6, 1.5, 2.15, {side: '#4f6a5a', xn: '#5a7868'}, 9);
    gwBox(M, I - 0.7, I, 7.75, 8.5, 0, 1.75, {side: '#e8e6e0', xn: '#f2f0ea'}, 9); gwBox(M, I - 0.73, I - 0.7, 7.82, 7.85, 0.75, 1.55, '#9a9da1', 9);
    R.obst.push([I - 0.72, I, 5.38, 8.5]);
    gwBox(M, 0.01, 0.03, 4.0, 5.4, 1.3, 2.1, '#2a2a2a', 0); gwBox(M, 0.03, 0.035, 4.06, 5.34, 1.36, 2.04, '#c98a4a', 0); gwBox(M, 0.035, 0.04, 4.06, 5.34, 1.36, 1.6, '#3a4a3a', 0);   // a picture of the hills
    gwCyl(M, 'z', 2.5, 4.4, 0, 0.22, H - 0.1, H - 0.01, '#fff6e0', '#fff6e0', 6, 16); R.lights.push([2.5, 4.4, H - 0.45, 1.25, [1.0, 0.92, 0.78]]);
    // the garage side
    for (const x of [8.4, 12.2]) { s3GarLamp(R, x, 2.2, H - 0.1, 1.3); s3GarLamp(R, x, 6, H - 0.1, 1.1); }
    s3GarDesk(R, '#6a4528', '#94683e'); s3GarRack(R, I + 0.12, 2.3);
    gwBox(M, I + 0.12, I + 0.55, 5.0, 8.6, 1.6, 1.64, '#8a7558', 8); for (let i = 0; i < 5; i++) gwBox(M, I + 0.15, I + 0.5, 5.1 + i * 0.7, 5.6 + i * 0.7, 1.64, 1.9 + (i % 2) * 0.12, ['#a8865a', '#c42222', '#9a7a4e', '#2b6fd2', '#a8865a'][i], 8);
    s3GarTires(R, L - 0.45, 1.0, 3);
    return s3GarDone(R, {x: 5.8, y: 3.6, yaw: 0.35, pitch: -0.05});
  }
});

// ---- The warehouse: its own paved pad (408's S3_PLACES) on the road from the airfield to Midnight City
S3_PLACES.push({id: 'ware', gar: 'ware', name: 'Plains Road Warehouse', ends: ['airfield', 'night'], t: 0.38, side: -1, w: 62, d: 46, lot: [], build: P => [
  [-19, 19, P.v1 - 25, P.v1 - 2, 8, '#9aa7ae', '#59636b', 'ware'], [19, 26, P.v1 - 14, P.v1 - 2, 3.6, '#b8b2a4', '#59636b', 'lean']]});
S3_GAR_SIGN.ware = [12, 9];
S3_GAR_DRAW.ware = (P, box) => {
  const [u0, u1, v0] = P.blds[0];
  for (let u = u0 + 1; u < u1; u += 2) box(u - 0.06, u + 0.06, v0 - 0.07, v0, 0, 7.7, '#84919a');   // the sheet's ribs
  box(u0, u1, v0 - 0.1, v0, 0, 0.9, '#6d7478'); box(u0, u1, v0 - 0.1, v0, 6.2, 7.2, '#2f5d4a');   // a block footing, a green band
  for (const c of [0, -9, 9]) {   // the door you use, and a loading door either side
    const w = c ? 1.9 : 2.8, h = c ? 3.4 : 4.4;
    box(c - w - 0.2, c + w + 0.2, v0 - 0.14, v0, 0, h + 0.2, '#5b6066'); box(c - w, c + w, v0 - 0.18, v0 - 0.14, 0, h, c ? '#c9c4b8' : '#2f7a5a');
    for (let z = 0.6; z < h; z += 0.6) box(c - w, c + w, v0 - 0.2, v0 - 0.18, z, z + 0.04, c ? '#a9a498' : '#25614a');
    box(c - 0.3, c + 0.3, v0 - 0.9, v0, h + 0.6, h + 0.7, '#2a2a2a'); box(c - 0.22, c + 0.22, v0 - 0.88, v0 - 0.7, h + 0.5, h + 0.6, '#fff3cf');
  }
  for (let u = -17; u < 18; u += 3.4) box(u - 1.1, u + 1.1, v0 - 0.12, v0, 5.2, 5.9, '#2b4252');   // high windows
  const b = P.blds[1]; box(b[0] + 1, b[0] + 2, b[2] - 0.06, b[2], 0, 2.1, '#5a3d2b'); box(b[0] + 3, b[0] + 5.6, b[2] - 0.06, b[2], 1, 2.2, '#2b4252');
  for (const u of [-24, -26.2]) box(u - 0.9, u + 0.9, P.v1 - 8, P.v1 - 5, 0, 1.5, '#2f5d8f', '#24486e');   // two dumpsters
};
const S3_WARE = {L: 34, W: 22, H: 6.4};
s3GarRoom('ware', {
  title: 'PLAINS ROAD WAREHOUSE', wake: {x: 9.4, y: 3.0, yaw: Math.PI * 0.4},
  layout: () => s3GarSlots('ware', [[5.2, 9, 1, true], ...[11.6, 14.9, 18.2, 21.5, 24.8, 28.1, 31.4].map(x => [x, S3_WARE.W, 1]), ...[31.4, 28.1, 24.8, 21.5].map(x => [x, 0, -1])], [6.3, 7.3, 8.3, 9.3].map(x => [x, S3_WARE.W - 1.4])),
  build() {
    const {L, W, H} = S3_WARE, R = s3GarShell({L, W, H, wall: '#b4bcc0', kx: 15, ky: 16, floor: '#8c8a86', ceil: '#8e979c', doors: [[2.8, 7.6, 4.2, '#2f7a5a'], [12.4, 17.2, 4.2, '#2f7a5a']]}), M = R.M, steel = '#5b6066';
    for (let x = 3; x < L; x += 5.6) {   // the frames: columns on the long walls, trusses between them
      for (const y of [0.02, W - 0.24]) gwBox(M, x - 0.1, x + 0.1, y, y + 0.22, y < 1 ? 4.7 : 0, H, steel, 9);
      gwBox(M, x - 0.07, x + 0.07, 0, W, H - 0.16, H, steel, 9); gwBox(M, x - 0.06, x + 0.06, 0, W, H - 0.95, H - 0.83, steel, 9);
      for (let y = 1; y < W; y += 2) gwBox(M, x - 0.03, x + 0.03, y - 0.03, y + 0.03, H - 0.85, H - 0.14, steel, 9);
    }
    for (let x = 5.8; x < L; x += 5.6) gwQuad(M, [x + 1.4, W - 0.04, 4.6], [x - 1.4, W - 0.04, 4.6], [x - 1.4, W - 0.04, 5.3], [x + 1.4, W - 0.04, 5.3], [0, -1, 0], gwRgb(s3Glass('#c8dcf0', '#18202e')), 10);   // high windows
    for (const x of [4.4, 11.4, 18.4, 25.4, 31]) for (const y of [4, 11, 18]) s3GarLamp(R, x, y, 4.9, 1.9);
    gwBox(M, 0, L, W - 0.03, W, 1.1, 1.3, '#2f5d4a', 9); gwBox(M, L - 0.03, L, 0, W, 1.1, 1.3, '#2f5d4a', 9);
    s3GarDesk(R); s3GarRack(R, 8.4); s3GarCot(R, 10.4, 0.3, '#2f5d4a');
    s3GarLift(R, 5.2, 9, '#c8201f', '#a51a19'); s3GarBench(R, 4, 11); s3GarChest(R, 11.4); s3GarChest(R, 12.8, '#2a2c2e');
    s3GarAir(R, 0.5, 14.7); s3GarTires(R, L - 0.45, 8.6, 5); s3GarTires(R, L - 0.45, 9.4, 4); s3GarTires(R, L - 0.45, 10.2, 5); s3GarShelf(R, L - 0.65, L - 0.05, 11, 15.4, 2.4);
    s3GarJack(R, 8.4, 11);
    // the tire changer and balancer, by the chests
    gwBox(M, 0.15, 0.95, 15.5, 16.3, 0, 0.7, '#c8201f', 9); gwCyl(M, 'z', 0.55, 15.9, 0, 0.3, 0.7, 0.8, '#8a8f94', '#a9adb0', 9, 16); gwBox(M, 0.15, 0.3, 15.8, 16.0, 0.7, 1.9, '#5b6066', 9); gwBox(M, 0.15, 0.65, 15.84, 15.96, 1.8, 1.9, '#5b6066', 9);
    R.obst.push([0.1, 1, 15.4, 16.4]);
    // the engine hoist, an engine hanging from it
    const hx = 9.2, hy = 14.2, c = '#d8701f';
    for (const s of [-0.42, 0.34]) gwBox(M, hx + s, hx + s + 0.08, hy - 0.7, hy + 0.9, 0.06, 0.14, c, 9);
    gwBox(M, hx - 0.42, hx + 0.42, hy + 0.8, hy + 0.9, 0.06, 0.14, c, 9); gwBox(M, hx - 0.05, hx + 0.05, hy + 0.75, hy + 0.87, 0.14, 1.7, c, 9); gwBox(M, hx - 0.045, hx + 0.045, hy - 0.6, hy + 0.85, 1.7, 1.8, c, 9);
    gwBox(M, hx - 0.01, hx + 0.01, hy - 0.52, hy - 0.5, 1.15, 1.7, '#c9c9c4', 9);
    gwBox(M, hx - 0.24, hx + 0.24, hy - 0.85, hy - 0.2, 0.55, 1.0, '#4a4d50', 9); gwBox(M, hx - 0.2, hx + 0.2, hy - 0.8, hy - 0.25, 1.0, 1.14, '#8a2a24', 9);
    R.obst.push([hx - 0.45, hx + 0.45, hy - 0.9, hy + 0.95]); gwBlob(R.S, hx - 0.4, hx + 0.4, hy - 0.8, hy + 0.9, 0.3, 0.35);
    // the paint tent in the back corner: white sheets on a frame, open at the front, lit inside
    const tx = 5.3, ty = 17.2, th = 2.7;
    for (const [x, y] of [[0.12, ty], [tx, ty], [tx, W - 0.2], [0.12, W - 0.2]]) gwBox(M, x - 0.04, x + 0.04, y - 0.04, y + 0.04, 0, th, '#c9c9c4', 9);
    gwBox(M, tx - 0.02, tx + 0.02, ty, W - 0.05, 0, th, '#e9ecec', 0); gwBox(M, 0.05, 0.08, ty, W - 0.05, 0, th, '#e9ecec', 0); gwBox(M, 0.05, tx, W - 0.08, W - 0.04, 0, th, '#e9ecec', 0); gwBox(M, 0.05, tx, ty, W - 0.05, th, th + 0.03, '#e9ecec', 0);
    R.lights.push([2.7, 19.4, 2.2, s3GarDark(s3GarIn()) ? 0.2 : 1.1, [1.0, 1.0, 1.0]]); R.obst.push([tx - 0.08, tx + 0.08, ty, W]);
    gwCyl(M, 'z', 4.6, 21, 0, 0.14, 0, 0.35, '#b3261e', '#d8d3c6', 9, 12); gwCyl(M, 'z', 4.2, 21.2, 0, 0.14, 0, 0.35, '#1f4e8c', '#d8d3c6', 9, 12);
    gwBox(M, 1.0, 1.8, 19, 19.7, 0, 0.8, '#6e4a2c', 8); R.obst.push([1.0, 1.8, 19, 19.7]);   // a crate of masking paper
    for (let i = 0; i <= 7; i++) { const x = 9.95 + i * 3.3; s3GarLine(M, x - 0.05, x + 0.05, W - 6.2, W - 0.3); if (i > 2) s3GarLine(M, x - 0.05, x + 0.05, 0.3, 6.2); }
    return s3GarDone(R, {x: 10.6, y: 3.4, yaw: Math.PI * 0.35, pitch: -0.05});
  }
});
