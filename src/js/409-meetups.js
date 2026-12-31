/* ---------- Story mode: marketplace meetups ---------- */
// Pick a car on the computer's Marketplace, arrange to meet its seller, drive out there and look the car over before you
// pay (2026-12-29). The ad is only the seller's word: some sellers tell you everything, some leave the bad parts out and a
// few shade the truth. The car itself never lies: walking round it (409-inspect.js) shows the numbers it really has.
//
// Everything about it hangs on the listing itself, in CAREER.market.list, so there is one copy of the car and of the deal:
//   l.ad    the ad (s3Ad, made once): {spot, who, t: the seller's way, hide: {key: what they claim, or null for "doesn't
//           say"}, over: {key: what that adds to the price}, low: how far they will come down}; l.fair: the price before that
//   l.seen  what you know for certain; l.deal: {price, pat, said, asked, shook}; l.meet: {until (the last day they hold it)}
//   l.wear, l.dents, l.dentLoss: its looks, which go with it when you buy (s3AddCar)
// One meetup at a time. The seller holds the car that day and the next, 8 am to 9 pm; then it is gone (s3MeetNight). Buying
// is a single step (s3MeetBuy): the money, the sold flag, the car in your garage and the save, all at once or not at all.
// Only then do you pick who drives it home, so quitting at any point loses nothing.
S3_HOURS.meet = [8, 21];

// ---- Where sellers live: five yards of their own by the county roads (pads, as the story's other places), driveways in
// Maple Grove and Willow Bend, and two bays at the mall. yard: a spot in the pad's frame; who: always this person.
const S3_MEETS = {
  mfarm: {at: "Tillman's farm, southwest of Willow Bend", yard: [5, 11], who: 'walt'},
  mbody: {at: "Dugan's Body Shop, on the road north from Willow Bend", yard: [6, 11], who: 'skip'},
  mstand: {at: "Mendes Farm Stand, north of the Beltway", yard: [6, 10], who: 'carla'},
  mcabin: {at: 'the Reed place, southwest of the Beltway', yard: [5, 11], who: 'jonah'},
  mtow: {at: "Lomax Towing, between the mall and the airfield", yard: [5, 11], who: 'ray'},
  mall1: {at: 'the mall parking lot, by the road into town', lot: [95.2, 49, -1]},
  mall2: {at: 'the mall parking lot, south side', lot: [172.8, 179, 1]}
};
for (const a of ['143 Maple St', '513 Maple St', '581 Oak St', '117 Elm St', '144 Birch St', '133 Pine St', '541 Pine St', '163 4th Ave']) S3_MEETS['mg:' + a] = {at: `${a}, Maple Grove`, house: ['suburb', a]};
for (const a of ['119 Willow Bend Dr', '766 Willow Bend Dr', '269 Heron Way', '615 Heron Way', '907 Aspen Ct', '219 Cedar Knoll Ct']) S3_MEETS['wb:' + a] = {at: `${a}, Willow Bend`, house: ['willow', a]};

// ---- The sellers. t: open (says it all), coy (leaves things out), slick (says it is better than it is); none: it varies
const S3_SELLERS = {
  walt: {name: 'Walt Tillman', t: 'open', shirt: '#7a8a96', pants: '#2a3550', skin: '#e8b890', hair: '#dcd8d0', hat: '#5a4a30', tall: 1.8},
  skip: {name: 'Skip Dugan', t: 'coy', shirt: '#2a3550', pants: '#2a3550', skin: '#d9a77a', hair: '#7a3018', tall: 1.74},
  carla: {name: 'Carla Mendes', t: 'open', shirt: '#3a7a3c', pants: '#5a4a3a', skin: '#b07a50', hair: '#1b1b1b', hat: '#d8c690', tall: 1.64},
  jonah: {name: 'Jonah Reed', shirt: '#c4302b', pants: '#3a4a5a', skin: '#e8b890', hair: '#5a3a1e', tall: 1.86},
  ray: {name: 'Ray Lomax', t: 'slick', shirt: '#e0a43a', pants: '#1b1b1b', skin: '#d9a77a', hair: '#1b1b1b', hat: '#1b1b1b', tall: 1.78},
  priya: {name: 'Priya Nair', shirt: '#6b3fa0', pants: '#1b1b1b', skin: '#b07a50', hair: '#1b1b1b', tall: 1.62},
  greg: {name: 'Greg Olsen', shirt: '#2f6fd0', pants: '#c8b89a', skin: '#f0c8a0', hair: '#c8a060', tall: 1.82},
  marcus: {name: 'Marcus Webb', shirt: '#e8e4da', pants: '#2a3550', skin: '#7a4f30', hair: '#1b1b1b', tall: 1.84},
  linda: {name: 'Linda Cho', shirt: '#d86a9a', pants: '#2a3550', skin: '#f0c8a0', hair: '#2a1d14', tall: 1.6},
  tony: {name: 'Tony Russo', shirt: '#1b1b1b', pants: '#7a7468', skin: '#d9a77a', hair: '#8a8a8a', tall: 1.72},
  hannah: {name: 'Hannah Frye', shirt: '#b85a2a', pants: '#3a4a5a', skin: '#f0c8a0', hair: '#7a3018', tall: 1.68},
  omar: {name: 'Omar Haddad', shirt: '#7a8a96', pants: '#1b1b1b', skin: '#d9a77a', hair: '#1b1b1b', tall: 1.78},
  beth: {name: 'Beth Kowalski', shirt: '#3a7a3c', pants: '#c8b89a', skin: '#f0c8a0', hair: '#c8a060', tall: 1.66},
  dale: {name: 'Dale Stout', shirt: '#c4302b', pants: '#2a3550', skin: '#f0c8a0', hair: '#5a3a1e', hat: '#2a3550', tall: 1.8}
};
const S3_TOWNSFOLK = ['priya', 'greg', 'marcus', 'linda', 'tony', 'hannah', 'omar', 'beth', 'dale'];
const S3_SELLER_SAYS = {
  hello: {open: ['"Thanks for coming out. Look it over as long as you like."', '"There it is. Ask me anything, I\'ve got nothing to hide."'], coy: ['"That\'s the one. It\'s a good car. Mostly."', '"Have a look. I put what I could think of in the ad."'], slick: ['"You\'re just in time. I\'ve got somebody else coming at noon."', '"Cleanest one in the county. Honestly, I\'m asking too little."']},
  clean: {open: '"No, it\'s all in the ad. What you see is what you get."', coy: '"Nothing I can think of."', slick: '"Runs like a top. I\'d drive it to the coast tomorrow."'},
  own: {coy: '"Well, since you ask. Go and look at the {k}, I should have put that in."'},
  caught: {open: '"Fair enough."', coy: '"Ah. You found that. All right, I can take some off."', slick: '"Huh. Would you look at that. Must have happened this morning. Fine, less for you."'},
  deal: {open: '"That\'s fair. You\'ve got a deal."', coy: '"Yeah, okay. I can live with that."', slick: '"You\'re robbing me. Deal."'},
  counter: ['"Can\'t do that. How about {p}?"', '"You\'re a bit light. {p} and we\'re talking."', '"Meet me in the middle: {p}."'],
  low: ['"Be serious."', '"For that I\'ll keep it and park it on the lawn."'],
  last: '"{p}, and that\'s the last I\'ll go. Take it or leave it."',
  sold: {open: '"She\'s yours. Look after her."', coy: '"Pleasure. No returns, mind."', slick: '"Good choice. Cash is fine. Cash is great."'}
};
const S3_AD_NAMES = {engine: 'engine', body: 'body', rust: 'rust', oil: 'oil', tread: 'tires'};
const s3Seller = l => S3_SELLERS[l.ad.who] || S3_SELLERS.dale;
const s3SellerFirst = l => s3Seller(l).name.split(' ')[0];
const s3Say = (l, key) => { const q = S3_SELLER_SAYS[key], a = q[l.ad.t] || q; return Array.isArray(a) ? s3Pick(a) : a; };
const s3MeetStep$ = p => p < 3000 ? 25 : p < 12000 ? 50 : 100;
const s3Round$ = p => { const s = s3MeetStep$(p); return Math.max(100, Math.round(p / s) * s); };

// ---- The ad: made once for each listing (an older save's listings get theirs when they are next looked at)
function s3Ads() {
  const list = (CAREER.market && CAREER.market.list) || [], used = new Set(list.filter(l => l.ad).flatMap(l => [l.ad.spot, l.ad.who]).concat(dcWaiting().map(c => c.spot), jtSpots()));   // (places and people taken; jtSpots: Ray's calls)
  for (const l of list) if (!l.ad || !S3_MEETS[l.ad.spot]) { s3Ad(l, used); used.add(l.ad.spot); used.add(l.ad.who); }
  return list;
}
function s3Ad(l, used) {
  const rnd = seeded([...(l.id + ':' + l.miles + ':' + l.year)].reduce((a, ch) => a * 31 + ch.charCodeAt(0) >>> 0, 7)), pick = a => a[Math.floor(rnd() * a.length)], r = rosterOf(l), C = CARS[r.body], f = wkFoot(r.body);
  // where: a horse or anything too long for a driveway stands in one of the yards
  const yards = Object.keys(S3_MEETS).filter(k => S3_MEETS[k].yard), all = Object.keys(S3_MEETS), can = C.horse ? ['mfarm', 'mstand', 'mcabin'] : f.u1 - f.u0 > 5.5 ? yards : all, open = can.filter(k => !used.has(k));
  const pool = open.length ? open : can, yard = pool.filter(k => S3_MEETS[k].yard), spot = yard.length && rnd() < 0.45 ? pick(yard) : pick(pool);
  const folk = S3_TOWNSFOLK.filter(k => !used.has(k)), who = S3_MEETS[spot].who || pick(folk.length ? folk : S3_TOWNSFOLK), roll = rnd();
  if (l.ad) { l.ad.spot = spot; l.ad.who = who; return l.ad; }   // (only its place was gone: the ad and the price stay)
  let t = S3_SELLERS[who].t || (roll < 0.45 ? 'open' : roll < 0.8 ? 'coy' : 'slick');
  // the parts a seller would rather not mention, the worst first
  const bad = INSPECT_KEYS.filter(k => !(C.horse && k !== 'engine' && k !== 'body') && !(l.nr && k === 'engine')).map(k => ({k, g: k === 'rust' ? 100 - l.rust : k === 'tread' ? treadOf(l) : l[k]}))
    .filter(q => q.g < (q.k === 'oil' ? 30 : q.k === 'tread' ? 40 : 64)).sort((a, b) => a.g - b.g);
  if (!bad.length) t = 'open';
  const hide = {}, over = {}, cond = (l.engine + l.body + (100 - l.rust)) / 300, base = l.price / (0.45 + 0.75 * cond);
  l.fair = l.price;
  if (t !== 'open') for (const q of bad.slice(0, rnd() < 0.55 ? 2 : 1)) {
    const say = t === 'slick' ? Math.min(88, Math.round(q.g + 24 + rnd() * 18)) : 78, up = say - q.g;   // (how much better the ad has it)
    if (up <= 0) continue;
    hide[q.k] = t === 'slick' ? (q.k === 'rust' ? 100 - say : say) : null;
    over[q.k] = Math.max(25, Math.round((q.k === 'tread' ? tireSetPrice(l) * up / 100 * 0.6 : q.k === 'oil' ? 40 * tierMul(r.tier) : base * 0.75 * up / 300) / 25) * 25);
  }
  if (!Object.keys(hide).length) t = 'open';
  if (!l.sold) l.price = s3Round$(l.fair + Object.values(over).reduce((a, b) => a + b, 0));
  l.wear = 1000 + Math.floor(rnd() * 90000);
  inspectDents(l, rnd);
  return (l.ad = {spot, who, t, hide, over, low: +(0.87 + rnd() * 0.08).toFixed(3)});
}
const s3AskPrice = l => l.deal ? l.deal.price : l.price;
// The least they will take now: what the car is worth to them, plus whatever they have not been caught at
const s3MeetFloor = l => { const said = (l.deal && l.deal.said) || {}; let p = l.fair * l.ad.low; for (const k in l.ad.over) if (!said[k]) p += l.ad.over[k]; return s3Round$(p); };
const s3Deal = l => l.deal || (l.deal = {price: l.price, pat: 3, said: {}});
// The ad's picture: from before whatever it leaves out
function s3AdPhoto(l) {
  const H = l.ad.hide, seen = l.seen || {}, v = (k, d) => k in H && !seen[k] ? H[k] === null ? d : H[k] : l[k];
  return marketPhoto(Object.assign({}, l, {price: s3AskPrice(l), body: v('body', 78), rust: v('rust', 22)}), rosterOf(l));
}
// The condition as you know it: the ad's word until you have seen for yourself
function s3AdBars(l) {
  const r = rosterOf(l), horse = CARS[r.body].horse, seen = l.seen || {}, rows = [];
  for (const k of INSPECT_KEYS) {
    if (horse && k !== 'engine' && k !== 'body') continue;
    if (k === 'engine' && l.nr && !seen[k]) { rows.push('<span>Engine</span><div class="cr-bar"></div><span style="color:#e2552f">doesn\'t run</span>'); continue; }
    const F = inspectFact(l, k), hid = !seen[k] && k in l.ad.hide, v = hid ? l.ad.hide[k] : F.v;
    if (v === null) { rows.push(`<span>${F.label}</span><div class="cr-bar"></div><span style="color:#e3a24a">not in the ad</span>`); continue; }
    rows.push(`<span>${F.label}</span><div class="cr-bar"><i style="width:${v}%;background:${condColor(k === 'rust' ? 100 - v : v)}"></i></div><span>${v}%${seen[k] ? ' ✓' : ''}</span>`);
  }
  if (!horse && !CARS[r.body].electric) rows.push(`<span>Fuel</span><div class="cr-bar"><i style="width:${l.fuelPct}%;background:${condColor(l.fuelPct)}"></i></div><span>${l.fuelPct}%</span>`);
  return `<div class="cr-bars">${rows.join('')}</div>`;
}

// ---- Arranging it, on the computer (from s3PcRender's Marketplace page)
const s3Meet = () => { const L = SM3.on && CAREER && CAREER.market && CAREER.market.list; if (L) for (const l of L) if (l.meet && !l.sold && l.ad) return l; return null; };
function s3MarketPage() {
  const now = s3Meet();
  return `<p class="pc-tip">Private sellers. The bars are what the ad says; ✓ marks what you have seen for yourself. Meet a seller to look the car over and talk about the price, or buy it unseen and have it dropped off at your unit. Cars that don't run are cheap, but they have to be hauled home and fixed.${s3Free() <= 0 ? ' <b style="color:#e2552f">Your unit has no space for another car.</b>' : ''} Bikes fit in beside the cars.</p>${dcWaitHtml()}<div class="cr-list">` +
    s3Ads().map((l, i) => {
      const r = rosterOf(l), price = s3AskPrice(l), short = price - CAREER.money, full = s3Free(l.id) <= 0, can = !l.sold && short <= 0 && !full;
      return `<div class="cr-card">${s3AdPhoto(l)}<h3>${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}</h3>
        <div class="sub">${l.miles.toLocaleString('en-US')} miles · ${l.fe ? ENGINES[l.fe].hp : r.hp} hp · ${r.drive}${l.fb === 'auto' ? ' · automatic' : ''}</div>${l.nr ? '<div style="color:#e2552f;font-weight:700">DOES NOT RUN</div>' : ''}${s3AdBars(l)}
        <div class="note">${s3Seller(l).name}: "${l.note}"</div><div class="sub">At ${S3_MEETS[l.ad.spot].at}</div>
        <div class="cr-row"><span class="cr-price">${fmt$(price)}</span>${l.sold ? '' : `<button class="cr-btn" data-pc="meet" data-i="${i}">${l === now ? 'Call it off' : 'Meet the seller'}</button>`}</div>
        ${l === now ? `<div class="sub" style="color:#9fd08a">Meetup set: ${s3MeetWhen(l)}. It's on your map.</div>` : ''}
        ${l.nr ? dcCardRows(l, i) : `<div class="cr-row"><span></span><button class="cr-btn ghost" data-pc="buy" data-i="${i}"${can ? '' : ' disabled'}>${l.sold ? 'Sold' : full ? 'Unit full' : short > 0 ? `Need ${fmt$(short)} more` : 'Buy it unseen'}</button></div>`}</div>`;
    }).join('') + '</div>';
}
const s3MeetWhen = l => `${l.meet.until > CAREER.day ? 'today or tomorrow' : 'today'}, ${s3HourText(S3_HOURS.meet[0])} to ${s3HourText(S3_HOURS.meet[1])}`;
document.addEventListener('click', e => {
  const b = e.target.closest('#s3pc [data-pc="meet"]');
  if (!b || !SM3.on) return;
  const l = CAREER.market.list[Number(b.dataset.i)], was = s3Meet();
  if (!l || l.sold || !l.ad) return;
  if (was) s3MeetEnd(was);
  if (was === l) { careerSave(); return s3PcRender(`You call it off. The ad is still up today.`); }
  l.meet = {until: CAREER.day + 1}; SM3.sold = null; careerSave(); sfx('ding');
  s3PcRender(`${s3Seller(l).name}: "Come by ${s3MeetWhen(l)}. ${S3_MEETS[l.ad.spot].at.replace(/^./, c => c.toUpperCase())}."${was ? ` You call off ${s3SellerFirst(was)}'s ${rosterOf(was).name}.` : ''} The green mark on the map shows the way.`);
});
function s3MeetEnd(l) { delete l.meet; const w = WM.way; if (w && w.meet) clearWaypoint(); }
// The day turns over (s3EndDay): the car you are to look at is held one more day, and longer if you are standing there
function s3MeetNight(old) {
  const l = old && old.list && old.list.find(q => q.meet && !q.sold && q.ad); if (!l) return [];
  const name = `${s3SellerFirst(l)}'s ${l.year} ${rosterOf(l).name}`;
  CAREER.market.list.unshift(l);   // (first: the scene is found through the list)
  if (!GW.on && s3MeetNear(60)) l.meet.until = Math.max(l.meet.until, CAREER.day);
  if (CAREER.day > l.meet.until) { CAREER.market.list.shift(); s3MeetEnd(l); return [`${name} went to another buyer.`]; }
  return [`You can still see ${name} today.`];
}

// ---- Out in the world: where the car and its seller stand (worked out once for each car and world)
function s3MeetPlace(id, f) {
  if (id.startsWith('bf:')) return bfPlace(id.slice(3), f);   // (a car in a barn: 409-z-barn-finds)
  const Q = S3_MEETS[id], half = (f.u1 - f.u0) / 2, off = (f.u1 + f.u0) / 2; let x, y, dx, dy;   // (dx, dy: the way it points, out toward the road)
  if (Q.yard) { const P = (s3PadsOf() || []).find(q => q.id === id); if (!P) return null; [x, y] = s3World(P, Q.yard[0], P.v0 + Q.yard[1]); dx = P.hy; dy = -P.hx; }
  else {
    const R = WORLD.regions.find(q => q.kind === (Q.house ? Q.house[0] : 'plot')); if (!R) return null;
    if (Q.lot) { x = R.ox + Q.lot[0]; y = R.oy + Q.lot[1]; dx = 0; dy = Q.lot[2]; }
    else if (Q.house[0] === 'suburb') { const h = SUBURB.houses.find(q => q.addr === Q.house[1]); if (!h) return null; const rd = h.road, du = h.du || 0, m = 8.7; x = R.ox + rd.cx + rd.dx * du + rd.rx * m; y = R.oy + rd.cy + rd.dy * du + rd.ry * m; dx = -rd.rx; dy = -rd.ry; }
    else { const h = willowData().houses.find(q => q.addr === Q.house[1]); if (!h) return null; const rx = -h.dy, ry = h.dx, v = Math.min(...h.rects.map(q => q[2])) - half - 0.8; x = R.ox + h.x + h.dx * h.driveU + rx * v; y = R.oy + h.y + h.dy * h.driveU + ry * v; dx = -rx; dy = -ry; }
  }
  return {x: x - dx * off, y: y - dy * off, h: Math.atan2(dy, dx)};
}
// Clear ground for somebody to stand on
function s3MeetFree(x, y) {
  if (spotBlocked(x, y, 0, 0, 0, 0.45)) return false;
  const P = padAt(x, y); if (!P) return true;
  const q = s3Local(P, x, y); return !P.blds.some(b => q.u > b[0] - 0.5 && q.u < b[1] + 0.5 && q.v > b[2] - 0.5 && q.v < b[3] + 0.5);
}
function s3MeetScene() {
  if (!SM3.on || !WORLD || !WORLD.pads || EVT !== null) return null;
  const l = s3Meet() || (SM3.sold && SM3.sold.l); if (!l) { SM3.mt = null; return null; }
  const M = SM3.mt; if (M && M.l === l && M.W === WORLD) return M;
  const body = rosterOf(l).body, f = wkFoot(body), p = s3MeetPlace(l.ad.spot, f); if (!p) return null;
  const c = Math.cos(p.h), s = Math.sin(p.h), w = f.w + 1.25; let who = null;
  for (const [u, v] of [[f.u1 - 0.6, -w], [f.u1 - 0.6, w], [f.u0 + 0.5, -w], [f.u0 + 0.5, w], [f.u1 + 1.4, 1.2]]) { const x = p.x + c * u - s * v, y = p.y + s * u + c * v; if (!who || (who.bad && s3MeetFree(x, y))) who = {x, y, bad: !s3MeetFree(x, y)}; if (!who.bad) break; }
  const L = s3Seller(l), n = l.paint || rosterOf(l).paint;
  return (SM3.mt = {l, W: WORLD, body, x: p.x, y: p.y, h: p.h, hx: c, hy: s, u0: f.u0, u1: f.u1, w: f.w, paint: mixHex(n, '#6b4226', l.rust / 100 * 0.6),
    ped: Object.assign({ph: 0, stop: 1, cheer: 0, pants: '#2a3550', hat: null}, L, {x: who.x, y: who.y, h: p.h}), told: false});
}
const s3MeetNear = m => { const M = s3MeetScene(); if (!M) return null; const me = WK.on ? WK : S; return Math.abs(me.x - M.x) < m && Math.abs(me.y - M.y) < m && Math.hypot(me.x - M.x, me.y - M.y) < m ? M : null; };
const s3SellerOut = () => { const h = S3_HOURS.meet, m = s3Clock(); return !!SM3.sold || !!SM3.talk || m >= h[0] * 60 && m < h[1] * 60; };   // (outside, waiting for you)
// The way there, on the maps and the turn card, unless you have marked somewhere yourself (from s3IntroLog, as a drive starts)
function s3MeetWay() {
  const M = s3Meet() && s3MeetScene(); if (!M || WM.way || s3MeetNear(120)) return;
  const w = setWaypoint(M.x, M.y, `${s3SellerFirst(M.l)}'s ${rosterOf(M.l).name}`); if (w) w.meet = true;
}
// Each step out in the world (from s3WorldStep, driving): the car is solid, and the seller says hello
function s3MeetStep() {
  const M = s3MeetNear(160);
  if (!M) { if (SM3.sold && SM3.mt) { SM3.sold = null; SM3.mt = null; } return; }   // (bought, and you have driven off: it has been dropped off)
  if (!(SM3.sold && SM3.sold.nr) && (S.hz || 0) < 1.2 && Math.abs(S.x - M.x) < 12 && Math.abs(S.y - M.y) < 12) {
    const v0 = Math.abs(S.v); for (const e of [1.55, -1.55]) tlPushOut(M, S.x + Math.cos(S.h) * e, S.y + Math.sin(S.h) * e, e, true);
    if (v0 > 2 && v0 - Math.abs(S.v) > 1.5 && s3SellerOut()) log(`${s3SellerFirst(M.l)}: "Hey! Watch the car!"`, 'warn');
  }
  if (!M.told && !SM3.sold && s3MeetNear(45)) {
    M.told = true; if (WM.way && WM.way.meet) clearWaypoint();
    log(s3SellerOut() ? `That's the ${rosterOf(M.l).name}, and ${s3SellerFirst(M.l)} next to it. Stop and press {k:enter} to get out.` : `That's the ${rosterOf(M.l).name}, but nobody is out. ${s3SellerFirst(M.l)} is around from ${s3HourText(S3_HOURS.meet[0])} to ${s3HourText(S3_HOURS.meet[1])}.`);
  }
}
// On foot: round the car and the seller (from wkCollide)
function s3MeetWalk(x, y) {
  const M = SM3.mt; if (!M || Math.abs(x - M.x) > 12 || Math.abs(y - M.y) > 12) return null;
  const q = SM3.sold && SM3.sold.nr ? null : wkPushRect(x, y, M.x, M.y, M.hx, M.hy, M.u0, M.u1, -M.w, M.w); if (q) [x, y] = q;
  const ex = x - M.ped.x, ey = y - M.ped.y, d = Math.hypot(ex, ey); if (d < 0.6 && d > 1e-3 && s3SellerOut()) { x = M.ped.x + ex / d * 0.6; y = M.ped.y + ey / d * 0.6; }
  return [x, y];
}

// ---- What you are looking at on foot: {ped} or {spot}, or null (your own car wins if you face it)
function s3MeetLook() {
  if (!WK.on) return null;
  const M = s3MeetNear(9); if (!M) return null;
  const ang = (x, y) => Math.abs(wrapA(Math.atan2(y - WK.y, x - WK.x) - WK.yaw)), dp = Math.hypot(M.ped.x - WK.x, M.ped.y - WK.y);
  let T = s3SellerOut() && dp < 2.4 && ang(M.ped.x, M.ped.y) < 0.75 ? {M, ped: true, a: ang(M.ped.x, M.ped.y)} : null;
  if (!T && !SM3.sold) { const q = inspectTarget(M, WK.x, WK.y, WK.yaw); if (q) T = {M, spot: q, a: ang(M.x, M.y)}; }
  return T && wkNearCar() && ang(S.x, S.y) < T.a ? null : T;
}
function s3MeetPrompt() {
  const T = s3MeetLook(); if (!T) return null;
  return T.ped ? `E: talk to ${s3SellerFirst(T.M.l)}` : `E: ${T.spot.act}`;
}
function s3MeetUse() {
  const T = s3MeetLook(); if (!T) return false;
  if (copsSayNo()) return true;   // (a chase: 367)
  if (T.ped) { SM3.sold ? s3MeetSoldTalk() : s3MeetTalk(s3Say(T.M.l, 'hello')); return true; }
  s3MeetCheck(T.M.l, T.spot.sees); return true;
}
// Checking a spot: what it really is, beside what the ad said
function s3MeetCheck(l, keys) {
  l.seen = l.seen || {};
  const out = []; let bad = false;
  for (const k of keys) {
    const F = inspectFact(l, k); if (!F.text) continue;
    const lied = k in l.ad.hide, said = l.ad.hide[k];
    out.push(F.text + (lied && !l.seen[k] ? said === null ? ' The ad left that out.' : ` The ad said ${said}%, and it is more like ${F.v}%.` : ''));
    if (k === 'engine' && l.nr) l.nr.known = 1;
    if (lied) bad = true; if (INSPECT_KEYS.includes(k)) l.seen[k] = 1;
  }
  careerSave(); sfx('switch');
  log(out.join(' '), bad ? 'bad' : 'say');
}

// ---- Talking: what is wrong with it, the price, and buying it
function s3MeetOpen(title, html, btn, close) {
  if (WK.on) WK.keys = {};
  if (typeof PAD === 'object' && PAD.walk) PAD.walk[0] = PAD.walk[1] = 0;
  $('overlay').querySelector('.lbl').textContent = 'Marketplace meetup';
  SM3.talk = close; showOverlay(title, html, btn, close);
  // (the focus starts on the harmless button, never on Buy, and after an answer goes back to the same kind of button)
  const b = SM3.mtAt && $('ovB').querySelector(`[data-s3mt="${SM3.mtAt}"]:not([disabled])`); SM3.mtAt = null;
  if (!touchOn()) (b || $('ovBtn')).focus({preventScroll: true});
}
const s3MeetClose = () => { SM3.talk = null; $('overlay').hidden = true; };
function s3MeetTalk(say) {
  const M = s3MeetScene(), l = M && M.l; if (!l || l.sold) return s3MeetClose();
  const D = s3Deal(l), r = rosterOf(l), p = D.price, short = p - CAREER.money, full = l.nr ? dcWaiting().length >= DC_WAIT_MAX : s3Free(l.id) <= 0, seen = l.seen || {}, btn = (k, t, o = '') => `<button type="button" class="cr-btn ${k === 'buy' ? '' : 'ghost'}" data-s3mt="${k}"${o}>${t}</button>`;
  const raise = D.shook ? [] : Object.keys(l.ad.over).filter(k => seen[k] && !D.said[k]);
  const offers = D.shook || D.pat <= 0 ? [] : [...new Set([0.94, 0.87, 0.77].map(k => s3Round$(p * k)))].filter(o => o < p);
  const row = L => L.length ? `<div class="cr-row" style="justify-content:flex-start;margin-top:8px">${L.join('')}</div>` : '';
  const checks = INSPECT_KEYS.filter(k => !seen[k] && !(CARS[r.body].horse && k !== 'engine' && k !== 'body')).map(k => S3_AD_NAMES[k]);
  s3MeetOpen(s3Seller(l).name, `<p style="font-style:italic">${say}</p>
    <div class="cr-card" style="text-align:left"><h3>${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}</h3>
      <div class="sub">${l.miles.toLocaleString('en-US')} miles · ${checks.length ? `not checked yet: ${checks.join(', ')}` : 'you have checked everything'}</div>${s3AdBars(l)}
      <div class="cr-row"><span class="cr-price">${fmt$(p)}</span><span class="sub">You have ${fmt$(CAREER.money)}.${D.shook ? ' You shook on it.' : ''}</span></div></div>
    ${row([btn('buy', full ? l.nr ? 'Too many cars waiting for a tow' : 'No space at home' : short > 0 ? `You need ${fmt$(short)} more` : `Buy it for ${fmt$(p)}`, full || short > 0 ? ' disabled' : ''), D.asked ? '' : btn('ask', 'Anything wrong with it?')].filter(Boolean))}
    ${row(raise.map(k => btn('raise', `Point out the ${S3_AD_NAMES[k]}`, ` data-k="${k}"`)))}
    ${row(offers.map(o => btn('offer', `Offer ${fmt$(o)}`, ` data-p="${o}"`)))}
    ${row([btn("leave", "Not for me")])}<div style="height:14px"></div>`, 'Keep looking', s3MeetClose);
}
function s3MeetAsk(l) {
  const D = s3Deal(l), left = Object.keys(l.ad.over).filter(k => !(l.seen || {})[k]); D.asked = 1; careerSave();
  if (l.ad.t !== 'coy' || !left.length) return s3Say(l, 'clean');
  return S3_SELLER_SAYS.own.coy.replace('{k}', S3_AD_NAMES[left[0]]);
}
function s3MeetRaise(l, k) {
  const D = s3Deal(l); if (D.shook || D.said[k] || !(l.seen || {})[k] || !(k in l.ad.over)) return s3Say(l, 'hello');
  D.said[k] = 1; D.price = Math.min(D.price, Math.max(s3MeetFloor(l), s3Round$(D.price - l.ad.over[k]))); careerSave();
  return s3Say(l, 'caught');
}
function s3MeetOffer(l, o) {
  const D = s3Deal(l), low = s3MeetFloor(l);
  if (D.shook || D.pat <= 0 || !(o > 0) || o >= D.price) return s3Say(l, 'hello');
  if (o >= low) { D.price = o; D.shook = 1; careerSave(); sfx('ding'); return s3Say(l, 'deal'); }
  const rude = o < low * 0.86; D.pat -= rude ? 2 : 1;
  if (!rude || D.pat <= 0) D.price = Math.min(D.price, Math.max(low, s3Round$((D.price + low) / 2)));
  careerSave();
  return (D.pat <= 0 ? S3_SELLER_SAYS.last : rude ? s3Pick(S3_SELLER_SAYS.low) : s3Pick(S3_SELLER_SAYS.counter)).replace('{p}', fmt$(D.price));
}
// Buying, here or from the computer: all of it in one go, then the save. The car is in your garage from this moment
function s3MarketBuy(l, how = 'marketplace') {
  const p = l && s3AskPrice(l);
  if (!l || l.sold || l.nr || !CAREER.market.list.includes(l) || !(CAREER.money >= p) || s3Free(l.id) <= 0) return null;
  CAREER.money -= p; l.sold = true; if (l.meet) s3MeetEnd(l);
  const c = s3AddCar(l, how); careerSave(); S3G.t = -1;
  return c;
}
function s3MeetBuy(l) {
  if (copsSayNo()) return s3MeetClose();
  if (l.nr) return dcMeetBuy(l);   // (it doesn't run: 409-nonrunners.js)
  const c = s3MarketBuy(l); if (!c) return s3MeetTalk('"Come back when you can take it."');
  SM3.sold = {l, uid: c.uid}; if (SM3.mt) SM3.mt.l = l; sfx('ding');
  s3MeetSoldTalk();
}
// It is yours: who takes it home? (Asked again if you talk to them before you leave)
function s3MeetSoldTalk() {
  const q = SM3.sold, c = q && CAREER.cars.find(k => k.uid === q.uid); if (!c) return s3MeetClose();
  if (q.nr) { if (c.spot) return dcSoldTalk(c, q.l); log(`${s3SellerFirst(q.l)}: "Good luck with it."`); return s3MeetClose(); }
  const n = s3SellerFirst(q.l), mine = rosterOf(CAREER_CAR).name, home = s3GarPark(s3CarAt(c)), back = s3GarPark(s3CarAt(CAREER_CAR));
  s3MeetOpen(s3Seller(q.l).name, `<p style="font-style:italic">${S3_SELLER_SAYS.sold[q.l.ad.t]}</p><p><b>The ${carTitle(c)} is yours.</b> Its space is in ${home}.</p>
    <p>Drive it home yourself and ${n} brings your ${mine} back to ${back}, or leave it to ${n} and carry on in the ${mine}.</p>
    <div class="cr-row" style="justify-content:flex-start"><button type="button" class="cr-btn" data-s3mt="take"${SP ? ' disabled' : ''}>${SP ? 'Deliver the pizzas first' : 'Drive it home'}</button></div>`,
    `${n} drops it off`, () => { s3MeetClose(); log(`${n} will have it in ${home} by the time you are back.`, 'ok'); });
}
function s3MeetTake() {
  const q = SM3.sold, M = SM3.mt, c = q && CAREER.cars.find(k => k.uid === q.uid);
  if (!c || !M || SP) return;
  s3MeetClose(); if (copsSayNo()) return;
  SM3.mpose = {x: M.x, y: M.y, h: M.h, say: `${s3SellerFirst(q.l)} will bring your ${rosterOf(CAREER_CAR).name} back to ${s3GarPark(s3CarAt(CAREER_CAR))}. Press {k:crank} to start.`};
  SM3.sold = null; SM3.mt = null; wkStop(); SM3.foot = null;
  s3Drive(c, 'm:' + q.l.ad.spot);
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3mt]');
  if (!b || b.disabled || !SM3.on || !SM3.talk) return;
  const k = b.dataset.s3mt, l = s3Meet(); SM3.mtAt = k === 'offer' || k === 'raise' ? k : null;
  if (k === 'take') return s3MeetTake();
  if (!l || SM3.sold) return;
  if (k === 'buy') return s3MeetBuy(l);
  if (k === 'ask') return s3MeetTalk(s3MeetAsk(l));
  if (k === 'raise') return s3MeetTalk(s3MeetRaise(l, b.dataset.k));
  if (k === 'offer') return s3MeetTalk(s3MeetOffer(l, Number(b.dataset.p)));
  if (k === 'leave') { s3MeetEnd(l); SM3.mt = null; careerSave(); s3MeetClose(); log(`You pass on the ${rosterOf(l).name}. The ad stays up today.`); }
});
// Keys while they are talking (before the walking keys, 409-walk): Esc or Backspace closes, the arrows move between the buttons
addEventListener('keydown', e => {
  if (!SM3.talk || $('overlay').hidden || PAUSED || !$('settings').hidden) return;
  e.stopImmediatePropagation();
  if (['Escape', 'Backquote', 'Backspace'].includes(e.code)) { e.preventDefault(); if (!e.repeat) $('ovBtn').click(); return; }
  if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) return void e.preventDefault();   // (held: not a second answer)
  const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.code]; if (!d) return;
  e.preventDefault(); const bs = [...$('ovB').querySelectorAll('[data-s3mt]:not([disabled])'), $('ovBtn')], i = bs.indexOf(document.activeElement);
  bs[(i + d + bs.length) % bs.length].focus();
}, true);

// ---- Drawing: the car as it is, its seller and a sign by it; a marker over it; the marks on the maps; the card on foot
function s3MeetItems(items, dist) {
  const M = s3MeetScene(); if (!M) return;
  const d = dist(M.x, M.y); if (d > (LOWG() ? 220 : 350)) return;
  M.dents = M.l.dents; M.dentRun = S.dentRun;
  if (!(SM3.sold && SM3.sold.nr)) glcItem(items, d, M.x, M.y, () => { PARKED_CAR = 'empty'; WEAR_CAR = M.l; DENT_CAR = M; drawOther(M.body, M.x, M.y, M.h, M.paint); WEAR_CAR = null; PARKED_CAR = false; });
  if (d > 22 && !SM3.sold) glcItem(items, d - 0.5, M.x, M.y, () => {   // a green marker over it, to find the right driveway
    const cp = {x: M.x, y: M.y, hx: M.hx, hy: M.hy};
    drawBox(cp, -0.07, 0.07, -0.07, 0.07, 3.4, 7.4, '#d9d4c6', '#e8e4da', '#c4beb0', null); drawBox(cp, -0.6, 0.6, -0.6, 0.6, 7.4, 8.8, '#5fc46a', '#7fe08a', '#48a052', null);
  });
  if (d < 120 && !SM3.sold) glcItem(items, d - 0.2, M.x, M.y, () => s3MeetSign(M));
  if (!s3SellerOut() || d > 130) return;
  const p = M.ped, me = WK.on ? WK : S; if (Math.hypot(me.x - p.x, me.y - p.y) < 14) p.h += wrapA(Math.atan2(me.y - p.y, me.x - p.x) - p.h) * 0.08;   // (turns to face you)
  p.lod = d > 45; glcItem(items, dist(p.x, p.y), p.x, p.y, () => drawPed(p));
}
function s3MeetSign(M) {   // FOR SALE, on a board leaning by the front corner away from the seller
  const u = M.u1 + 0.35, cp = {x: M.x, y: M.y, hx: M.hx, hy: M.hy}, box = (a, b, c, e, z0, z1, col) => drawBox(cp, a, b, c, e, z0, z1, col, col, col, null);
  const front = (CAMX - cp.x) * cp.hx + (CAMY - cp.y) * cp.hy > u, a = front ? u + 0.04 : u - 0.012;   // (the lettering after the board, on the side you see: Classic sorts by distance)
  queued(() => { box(u, u + 0.04, -0.42, 0.42, 0.12, 0.72, '#b3261e'); for (const v of [-0.36, 0.31]) box(u + 0.005, u + 0.035, v, v + 0.05, 0, 0.12, '#8a5a32'); });
  queued(() => { box(a, a + 0.012, -0.3, 0.3, 0.46, 0.6, '#f4f1e8'); box(a, a + 0.012, -0.2, 0.2, 0.24, 0.36, '#f4f1e8'); });
}
const S3_MEET_COL = '#5fc46a';
function s3MeetDot(x, y, r) {
  ctx.fillStyle = S3_MEET_COL; ctx.strokeStyle = '#0c1a0e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0c1a0e'; ctx.font = `700 ${Math.round(r * 1.7)}px "Barlow Condensed", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.fillText('$', x, y + r * 0.62);
}
function s3MeetMini(x0, y0, size, k) {
  const M = s3Meet() && s3MeetScene(); if (!M) return;
  ctx.save(); s3MeetDot(clamp(x0 + size / 2 + (M.x - S.x) * k, x0 + 7, x0 + size - 7), clamp(y0 + size / 2 + (M.y - S.y) * k, y0 + 7, y0 + size - 7), 5.5); ctx.restore();
}
addMapIcons(() => {
  const M = s3Meet() && s3MeetScene(); if (!M) return [];
  const l = M.l; return [{id: 'meet:' + l.ad.spot, name: `${l.year} ${rosterOf(l).name}, for sale`, cat: 'meet', x: M.x, y: M.y, sub: `${s3Seller(l).name}, ${fmt$(s3AskPrice(l))} · ${s3MeetWhen(l)}`, draw: (x, y, r) => s3MeetDot(x, y, r * 0.9)}];
});
// What the ad said and what you have found, while you walk round it (from s3Hud)
function s3MeetHud(x1, y) {
  const M = !SM3.sold && s3MeetNear(14); if (!M || !WK.on) return;
  const l = M.l, seen = l.seen || {}, horse = CARS[M.body].horse;
  const rows = INSPECT_KEYS.filter(k => !(horse && k !== 'engine' && k !== 'body')).map(k => {
    const F = inspectFact(l, k), hid = k in l.ad.hide, ad = hid ? l.ad.hide[k] : F.v;
    if (k === 'engine' && l.nr) return [F.label, seen[k] ? F.v + '%' : '?', "ad: doesn't run", seen[k] ? condColor(F.good) : 'rgba(232,230,224,0.55)', true];
    return [F.label, seen[k] ? F.v + '%' : '?', ad === null ? 'not in the ad' : `ad: ${ad}%`, seen[k] ? condColor(F.good) : 'rgba(232,230,224,0.55)', seen[k] && hid];
  });
  const w = 206, h = 48 + rows.length * 16;
  ctx.save(); ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(x1 - w, y, w, h); ctx.fillStyle = S3_MEET_COL; ctx.fillRect(x1 - w, y, 3, h);
  ctx.textAlign = 'left'; ctx.font = '700 14px "Barlow Condensed", system-ui, sans-serif'; ctx.fillStyle = '#ffe48a'; ctx.fillText(`${l.year} ${rosterOf(l).name}`.slice(0, 32), x1 - w + 10, y + 17);
  ctx.font = '500 11.5px system-ui, sans-serif';
  rows.forEach(([a, b, c, col, bad], i) => { const yy = y + 35 + i * 16; ctx.fillStyle = 'rgba(232,230,224,0.8)'; ctx.fillText(a, x1 - w + 10, yy); ctx.fillStyle = col; ctx.fillText(b, x1 - w + 72, yy); ctx.fillStyle = bad ? '#ff9a7a' : 'rgba(232,230,224,0.6)'; ctx.fillText(c, x1 - w + 116, yy); });
  ctx.fillStyle = 'rgba(232,230,224,0.8)'; ctx.fillText(`${s3SellerFirst(l)} asks ${fmt$(s3AskPrice(l))}`, x1 - w + 10, y + h - 6);
  ctx.restore();
}

// ---- The five yards: gravel pads beside the county roads, always there, a seller in one only when you have a meetup
const s3MeetYard = (id, name, ends, t, side, blds) => S3_PLACES.push({id, name, ends, t, side, w: 34, d: 30, meet: true, lot: [], build: P => blds.map(([a, b, back, deep, h, col, roof]) => [a, b, P.v1 - back - deep, P.v1 - back, h, col, roof, 'yard'])});
s3MeetYard('mfarm', "Tillman's Farm", ['willow', 'circuit'], 0.42, 1, [[-15, -4, 2, 9, 4.6, '#8f2f26', '#4a4038'], [9, 12.4, 3, 3.4, 8.5, '#b9bec2', '#8c9196']]);
s3MeetYard('mbody', "Dugan's Body Shop", ['willow', 'pass'], 0.14, 1, [[-15, -1, 2, 9, 4.4, '#c9c3b6', '#5a5048'], [7, 13, 2, 2.5, 2.6, '#2f5d8f', '#24486e']]);
s3MeetYard('mstand', 'Mendes Farm Stand', ['ring', 'forest'], 0.26, -1, [[-15, -6, 2, 7, 3.4, '#e8e4da', '#5a3d33'], [-14, -8, 17, 2.4, 1.0, '#a8743f', '#8a5a32']]);
s3MeetYard('mcabin', 'The Reed Place', ['ring', 'coyote'], 0.34, 1, [[-14, -4, 3, 7, 3.0, '#7a5232', '#3e3e44'], [8, 12, 2, 3, 2.4, '#6e4a2c', '#4a3a2e']]);
s3MeetYard('mtow', 'Lomax Towing', ['plot', 'airfield'], 0.66, 1, [[-15, -4, 3, 4, 3.0, '#d8d3c6', '#8c8f93'], [6, 14, 2, 2.6, 2.6, '#b85a2a', '#94481f']]);
{
  // (a stepped roof along u, over the box b; posts of a fence along the back)
  const roof = (box, b, col, n, up) => { const [u0, u1, v0, v1, h] = b, d = (v1 - v0) / 2; for (let i = 0; i < n; i++) { const k = d * i / n; box(u0 - 0.3, u1 + 0.3, v0 - 0.3 + k, v1 + 0.3 - k, h + 0.35 + up * i / n, h + 0.35 + up * (i + 1) / n, col, tint(col, 0.08)); } };
  const fence = (box, P, col) => { for (let u = -16.6; u <= 16.7; u += 3.02) box(u - 0.06, u + 0.06, P.v1 - 0.5, P.v1 - 0.38, 0, 1.15, col); for (const z of [0.45, 0.95]) box(-16.6, 16.6, P.v1 - 0.47, P.v1 - 0.41, z, z + 0.12, col); };
  const mail = (box, P, col) => { box(13.95, 14.05, P.v0 + 0.95, P.v0 + 1.05, 0, 1.0, '#6e4a2c'); box(13.8, 14.2, P.v0 + 0.75, P.v0 + 1.25, 1.0, 1.28, col); };
  S3_GAR_DRAW.mfarm = (P, box) => {
    const b = P.blds[0], v = b[2]; roof(box, b, '#4a4038', 4, 2.6);
    box(-11.4, -7.6, v - 0.08, v, 0, 3.4, '#e8e4da'); box(-11.2, -9.6, v - 0.12, v - 0.08, 0.15, 3.25, '#7a251e'); box(-9.4, -7.8, v - 0.12, v - 0.08, 0.15, 3.25, '#7a251e'); box(-10, -9, v - 0.08, v, 4.0, 4.8, '#e8e4da');
    const s = P.blds[1]; for (let z = 1.4; z < 8; z += 1.6) box(s[0] - 0.04, s[1] + 0.04, s[2] - 0.04, s[3] + 0.04, z, z + 0.1, '#8c9196'); box(s[0] + 0.5, s[1] - 0.5, s[2] + 0.5, s[3] - 0.5, 8.8, 9.7, '#a9aeb2');
    for (const [u, w] of [[-14, 0], [-12.6, 0], [-13.3, 1]]) box(u - 0.65, u + 0.65, v - 2.6, v - 1.6, w * 0.8, w * 0.8 + 0.78, '#c9a94e', '#d8b95e');   // hay
    fence(box, P, '#e8e4da'); mail(box, P, '#1b1b1b');
  };
  S3_GAR_DRAW.mbody = (P, box) => {
    const b = P.blds[0], v = b[2];
    for (const u of [-12, -7.6]) { box(u - 1.8, u + 1.8, v - 0.08, v, 0, 3.2, '#d9d6cc'); for (let z = 0.6; z < 3; z += 0.6) box(u - 1.8, u + 1.8, v - 0.1, v - 0.08, z, z + 0.04, '#a9a69c'); }
    box(-4.4, -3.4, v - 0.08, v, 0, 2.1, '#2f5d8f'); box(-2.9, -1.4, v - 0.06, v, 1.0, 2.0, '#2c3c4c'); box(-13, -3, v - 0.14, v, 3.5, 4.25, '#2f5d8f'); box(-11.5, -4.5, v - 0.17, v - 0.14, 3.72, 4.02, '#f4f1e8');
    for (const [u, w, n] of [[1, 2.6, 4], [1.9, 2.5, 3]]) for (let i = 0; i < n; i++) box(u - 0.34, u + 0.34, P.v1 - w - 0.34, P.v1 - w + 0.34, i * 0.22, i * 0.22 + 0.2, '#1d1c1b', '#2a2928');
    const d = P.blds[1]; box(d[0] + 0.2, d[1] - 0.2, d[2] - 0.05, d[2], 0.2, 2.4, '#28507c'); mail(box, P, '#2f5d8f');
  };
  S3_GAR_DRAW.mstand = (P, box) => {
    const b = P.blds[0], v = b[2], s = P.blds[1]; roof(box, b, '#5a3d33', 4, 1.9);
    box(-11.2, -10.2, v - 0.08, v, 0, 2.1, '#3a7a3c'); for (const u of [-13.4, -8.6]) { box(u - 0.6, u + 0.6, v - 0.06, v, 1.0, 2.2, '#f2eee4'); box(u - 0.5, u + 0.5, v - 0.09, v - 0.06, 1.1, 2.1, '#2c3c4c'); }
    for (const u of [s[0], s[1]]) for (const w of [s[2], s[3]]) box(u - 0.06, u + 0.06, w - 0.06, w + 0.06, 0, 2.6, '#8a5a32');   // the stand: a striped awning over crates
    for (let i = 0, u = s[0] - 0.3; u < s[1] + 0.3; u += 0.66, i++) box(u, u + 0.66, s[2] - 0.6, s[3] + 0.3, 2.6, 2.72, i % 2 ? '#f2eee4' : '#3a7a3c');
    ['#c4302b', '#e0a43a', '#3a7a3c', '#d8701f', '#c4302b'].forEach((c, i) => { const u = s[0] + 0.7 + i * 1.15; box(u - 0.45, u + 0.45, s[2] + 0.2, s[2] + 1.0, 1.36, 1.44, '#8a5a32'); box(u - 0.4, u + 0.4, s[2] + 0.25, s[2] + 0.95, 1.44, 1.58, c, tint(c, 0.15)); });
    fence(box, P, '#8a7558'); mail(box, P, '#3a7a3c');
  };
  S3_GAR_DRAW.mcabin = (P, box) => {
    const b = P.blds[0], v = b[2]; roof(box, b, '#3e3e44', 4, 2.1);
    for (let z = 0.3; z < 3; z += 0.36) box(b[0] - 0.06, b[1] + 0.06, v - 0.06, v, z, z + 0.05, '#5a3a22');
    box(-9.5, -8.5, v - 0.1, v, 0, 2.1, '#2d4a2f'); for (const u of [-12, -6]) box(u - 0.7, u + 0.7, v - 0.09, v, 1.0, 2.0, '#2c3c4c');
    box(b[0], b[1], v - 2.2, v, 0, 0.12, '#8a6a48'); for (const u of [-13.8, -10.4, -7.6, -4.2]) box(u - 0.08, u + 0.08, v - 2.15, v - 2.0, 0.12, 2.6, '#6e4a2c'); box(b[0] - 0.2, b[1] + 0.2, v - 2.4, v, 2.6, 2.75, '#3e3e44');   // the porch
    box(-6, -5.2, b[3] - 1.4, b[3] - 0.6, 3, 6.2, '#8a8378');   // the chimney
    for (let i = 0; i < 4; i++) box(2, 5.4 - i * 0.4, P.v1 - 1.6, P.v1 - 0.9, i * 0.28, i * 0.28 + 0.26, i % 2 ? '#8a6238' : '#7a5230');   // firewood
    mail(box, P, '#c4302b');
  };
  S3_GAR_DRAW.mtow = (P, box) => {
    const b = P.blds[0], v = b[2];
    box(-10.4, -9.4, v - 0.08, v, 0.3, 2.3, '#5a3d2b'); for (const u of [-13, -6.4]) box(u - 0.9, u + 0.9, v - 0.06, v, 1.2, 2.2, '#2c3c4c'); box(-10.8, -9, v - 1.2, v, 0, 0.3, '#8a8378'); box(b[0], b[1], v - 0.08, v, 2.55, 2.95, '#e0a43a');
    const c = P.blds[1]; for (let u = c[0] + 0.4; u < c[1]; u += 0.8) box(u - 0.05, u + 0.05, c[2] - 0.05, c[2], 0.1, 2.5, '#94481f');
    for (let u = -16.6; u <= 16.7; u += 3.02) box(u - 0.04, u + 0.04, P.v1 - 0.5, P.v1 - 0.42, 0, 2.2, '#8c9196'); for (const z of [0.1, 1.1, 2.1]) box(-16.6, 16.6, P.v1 - 0.47, P.v1 - 0.45, z, z + 0.05, '#8c9196');
    for (const [u, w, n] of [[1, 3, 5], [1.8, 3.1, 3], [1.3, 3.9, 4]]) for (let i = 0; i < n; i++) box(u - 0.34, u + 0.34, P.v1 - w - 0.34, P.v1 - w + 0.34, i * 0.22, i * 0.22 + 0.2, '#1d1c1b', '#2a2928');
    mail(box, P, '#e0a43a');
  };
}
