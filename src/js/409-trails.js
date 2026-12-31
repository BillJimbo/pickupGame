/* ---------- Route 9: the story's trail races ---------- */
// A third ladder beside the season's (409-season.js) and the dirt bikes' (409-twowheels.js): the four off-road trails (046),
// raced in trucks, SUVs and four-wheel drives. It opens with a podium in the Mall Lot Dash, runs Cedar Hollow, Blackwater
// Bayou, Sidewinder Dunes and Frostbite Ridge one after another, and has a trophy of its own (a brass mailbox, for your
// desk). It does not count toward the County Cup's four: Vic's bet stays as it was. The rival is Opal Tibbs, who carried
// the mail over these trails for forty-one years and was never late. Once.
//
// Boulder Canyon (tr5) is an extra, open once you have crossed the bayou. A race here is `tr: 1-5` (the duel has none), its ladder's name is `ladder`, and the one with the trophy has `brass`:
// the line the results say when you first win it (which also makes it a race that takes a win, not a podium).
const s3Rough = body => s3Four(body) && !CARS[body].electric && (CARS[body].drive === 'awd' || !!CARS[body].partTime || isTrucky({body}));
const s3RoughClass = max => ({rule: `Trucks, SUVs and four-wheel drives up to ${max} hp`, max, ok: c => s3Rough(rosterOf(c).body) && carHp(c) <= max,
  why: c => !s3Rough(rosterOf(c).body) ? 'Trucks, SUVs and four-wheel drives only' : `Yours makes ${carHp(c)} hp: the limit is ${max}`});
Object.assign(S3_CLASS, {rough: s3RoughClass(250), rougher: s3RoughClass(450)});
// The fields: things with a frame under them, about as strong as what you brought, so an old Hilux meets old trucks
const s3RoughNear = (lo, hi, max) => r => {
  const c = CAREER_CAR, h = c && s3Rough(rosterOf(c).body) ? carHp(c) : 0;
  return s3Rough(r.body) && isTrucky(r) && r.hp <= max && (!h || (r.hp >= Math.min(h, 230) * lo && r.hp <= Math.max(h, 110) * hi));
};
Object.assign(S3_POOL, {rough: s3RoughNear(0.6, 1.5, 250), rougher: s3RoughNear(0.6, 1.6, 420)});

S3_CAST.opal = {name: 'Opal Tibbs', paint: '#5b8aa3', look: {shirt: '#5b8aa3', hair: '#dcd8d0', pants: '#4a4238', tall: 1.58},
  who: 'Carried the mail on Rural Route 9 for forty-one years, over every trail in the county. Never late. Once.',
  pre: ['Low gear, light foot. The mail does not bounce.', 'I know every rut out there by its first name, dear.', 'You may follow me. You will not enjoy it.', 'Forty-one years, and I have never once needed second gear up that bank.'],
  pass: ['Coming through with the mail!', 'On your left, dear!', 'Signed, sealed, passed.'],
  passed: ['Well! Special delivery.', 'Mind the next rut. His name is Gerald.', 'Go on, then. I shall catch you in the mud.'],
  hit: ['That is tampering with the mail!', 'Fragile, dear! It says so on the box!'],
  won: 'On time, as usual.', lost: 'Well, I never. Early! Nobody has been early on this road since me.'};
S3_VOICE.Opal = {pitch: 1.15, rate: 0.88};

// (side: which side of the road the tent stands on, the flatter one; cars: room behind it for the rivals' own)
addTravelBlock(() => SM3.race && EVT !== null ? 'Not in the middle of a race.' : null);
Object.assign(S3_VENUES, {
  cedar: {name: 'Cedar Hollow', col: '#4a7a3a', side: -1, cars: true}, bayou: {name: 'Blackwater Bayou', col: '#7a6a2a', side: -1, cars: true},
  dunes: {name: 'Sidewinder Dunes', col: '#c8782a', cars: true}, trail: {name: 'Boulder Canyon', col: '#a84a2a', side: -1, cars: true}, frost: {name: 'Frostbite Ridge', col: '#3a6aa8', side: -1, cars: true}
});
// The ground under those four tents, in the open world only: a shelf 22 m long and 8 m deep level with the road beside it,
// easing back into the land over 7 m (the trails run along hillsides, and the bayou's verge is under water). Worked out
// once, when the world is up; the trails' own maps, where the races run, are left as they are.
const S3_SHELF = {u0: -17, u1: 5, d: 8.4, ease: 7};
let S3_SHELVES = [], S3_SHELVES_W = null, S3_SHELF_AT = [];   // (the shelves, the world they are for, and their middles as plain numbers: x, y, x, y ...)
function s3Shelves() {
  if (!WORLD || !WORLD.regions || !WORLD.pads) return false;   // (still being built)
  const out = [];
  for (const k in S3_VENUES) if (OFFROAD[k]) {
    const F = s3Venue(k); if (!F) continue;
    const z = []; for (let i = 0; i <= 4; i++) { const u = S3_SHELF.u0 + (S3_SHELF.u1 - S3_SHELF.u0) * i / 4; z.push(worldNatural(F.x + F.hx * u, F.y + F.hy * u)); }
    out.push({F, z});
  }
  S3_SHELVES = out; S3_SHELF_AT = out.flatMap(q => [q.F.x, q.F.y]); S3_SHELVES_W = WORLD;
  return true;
}
// (asked for every height in the world, tens of thousands of times a frame on Classic, so nearly every call ends in the loop's first line)
function s3TentElev(x, y, n) {
  if (S3_SHELVES_W !== WORLD && !s3Shelves()) return n;
  const A = S3_SHELF_AT;
  for (let i = 0; i < A.length; i += 2) if (Math.abs(x - A[i]) < 32 && Math.abs(y - A[i + 1]) < 32) return s3ShelfElev(S3_SHELVES[i / 2], x, y, n);
  return n;
}
function s3ShelfElev({F, z}, x, y, n) {
  const dx = x - F.x, dy = y - F.y, {u0, u1, d, ease} = S3_SHELF, u = dx * F.hx + dy * F.hy, v = (-dx * F.hy + dy * F.hx) * F.side - F.rw;
  if (v <= 0) return n;
  const o = Math.hypot(Math.max(0, u0 - u, u - u1), Math.max(0, v - d)); if (o >= ease) return n;
  const q = clamp((u - u0) / (u1 - u0), 0, 1) * 4, i = Math.min(3, Math.floor(q)), zs = z[i] + (z[i + 1] - z[i]) * (q - i);
  return n + (zs - n) * (1 - smooth01(0, ease, o)) * smooth01(0, 1.2, v);
}
const S3_TRAILS = [
  {id: 'tr1', tr: 1, name: 'Cedar Hollow Mail Run', map: 'cedar', laps: 1, fee: 60, prize: 800, cls: 'rough', pace: 0.77, skill: 0.6, need: 'rk2', cast: [s3Who('opal', 'lc40', null, -0.08)], blurb: 'One lap under the big cedars: logs to climb, mud to wade, a creek to ford. Any truck will get round. Dirt tires get round faster.'},
  {id: 'tr2', tr: 2, name: 'Blackwater Bayou Crossing', map: 'bayou', laps: 1, fee: 90, prize: 1200, cls: 'rough', pace: 0.8, skill: 0.66, need: 'tr1', cast: [s3Who('opal', 'lc40'), s3Who('hank', 'explorer91')], blurb: 'One lap of a causeway through the swamp. The road is dry in most places. The places are not marked.'},
  {id: 'tr3', tr: 3, name: 'Sidewinder Dunes Dash', map: 'dunes', laps: 1, fee: 130, prize: 1800, cls: 'rougher', pace: 0.8, skill: 0.7, need: 'tr2', cast: [s3Who('opal', 'lc40'), s3Who('hank', 'f15077')], blurb: 'One lap of open sand: jumps, whoops, and soft patches that eat anything going slowly.'},
  {id: 'tr4', tr: 4, name: 'Route 9 Winter Mail', map: 'frost', laps: 1, fee: 250, prize: 4000, cls: 'rougher', pace: 0.79, skill: 0.74, need: 'tr3', cast: [s3Who('opal', 'lc40'), s3Who('dex', 'lc300')],
    brass: 'You won the Route 9 Winter Mail. The trophy is a mailbox, in brass, with the flag up, and it goes on your desk.', blurb: 'One lap over Frostbite Ridge, for the trophy: ice, drifts, a frozen lake, and the refuge hut at the top of the route. Dex has brought a Land Cruiser with the plastic still on the seats. Studded winter tires turn the ice back into a road.'},
  {id: 'tr5', tr: 5, name: 'Boulder Canyon Parcel Post', map: 'trail', laps: 1, fee: 150, prize: 2000, cls: 'rougher', pace: 0.8, skill: 0.68, need: 'tr2', cast: [s3Who('opal', 'lc40'), s3Who('hank', 'f15077')], blurb: 'One lap of the canyon: ledges to climb, a river to wade, and boulders the county has never got round to moving. Low range earns its keep.'},
  {id: 'du_opal', duel: 'opal', name: 'Opal, winner keeps', map: 'bayou', laps: 1, fee: 1200, cls: 'rougher', pace: 0.86, skill: 0.8, need: 'tr4', needWin: true, cast: [s3Who('opal', 'lc40')], blurb: '"The bayou, once round. I could do it asleep. In 2003 I did. Beat me and the truck is yours, dear: she ought to go to somebody with a route."'}
].map(e => s3MakeRace(Object.assign(e, {ladder: 'Route 9'})));
S3_RACES.push(...S3_TRAILS);
const s3TrOpen = () => S3_TRAILS.some(e => e.tr && s3RaceOpen(e)), s3TrDone = () => s3Won('tr4');
// The next one worth driving: a podium where that opens something, a win on the ridge
const s3TrNext = () => S3_TRAILS.find(e => e.tr && s3RaceOpen(e) && (e.brass ? !s3Won(e.id) : !s3Podium(e.id))) || null;

// On the computer: RaceDay's section and Your Season's trophy card (card: the race card RaceDay draws for every race)
const s3TrailsPage = card => !s3TrOpen() ? '' : `<details${s3TrDone() ? '' : ' open'} style="margin-bottom:12px"><summary style="cursor:pointer;color:#ffe48a;font:700 20px 'Barlow Condensed',sans-serif">Route 9${s3TrDone() ? ' · trophy won' : ''}</summary>
    <p class="pc-tip">The old mail trails, on the side. Trucks, SUVs and four-wheel drives. Slow down for the mud, the logs and the ice: everyone has to, and hitting a tree costs more than lifting. The Marketplace and Beltway Auto Sales usually have a truck.</p><div class="cr-list">${S3_TRAILS.filter(e => e.tr).map(card).join('')}</div></details>`;
const s3TrailsCup = () => !s3TrOpen() ? '' : `<div class="cr-card" style="opacity:${s3TrDone() ? 1 : 0.5}"><h3>${s3TrDone() ? medalIcon(1) : ''}Route 9 Winter Mail</h3><div class="sub">${s3TrDone() ? 'Won' : 'The trails, on the side'}</div></div>`;
// On the desk in your unit, by the letter: the brass mailbox, its flag up
function s3TrailsTrophy(M) {
  if (!s3TrDone()) return;
  const x = 0.63, y = 1.2, z = 0.76, g = '#d8a83a', h = '#f4d97a';
  gwBox(M, x - 0.07, x + 0.07, y - 0.06, y + 0.06, z, z + 0.025, '#3a2616', 8); gwBox(M, x - 0.012, x + 0.012, y - 0.012, y + 0.012, z + 0.025, z + 0.12, '#6a4a2a', 8);
  gwBox(M, x - 0.085, x + 0.085, y - 0.04, y + 0.04, z + 0.12, z + 0.165, g, 9); gwCyl(M, 'x', 0, y, z + 0.165, 0.04, x - 0.085, x + 0.085, g, h, 9, 14);   // the box, round on top
  gwBox(M, x + 0.085, x + 0.09, y - 0.01, y + 0.01, z + 0.165, z + 0.185, h, 9);   // the door's pull
  gwBox(M, x + 0.02, x + 0.028, y + 0.04, y + 0.046, z + 0.14, z + 0.245, '#b01e1a', 9); gwBox(M, x - 0.02, x + 0.028, y + 0.04, y + 0.046, z + 0.22, z + 0.245, '#b01e1a', 9);
}

// ---- The scenes
S3_BEATS.push(
  {id: 'opal', title: 'Special delivery', due: () => s3Podium('rk2'), steps: [
    s3Line('s3opal', 'Opal', 'Unit fourteen? Letter for you. It went to unit forty first, so it has had an adventure.'),
    s3Line('s3opal', 'You', "I didn't know the mail came out here."),
    s3Line('s3opal', 'Opal', 'It does not, dear. I retired in Sprummer. Forty-one years on Rural Route 9. That one is on my own time.'),
    s3Line('s3opal', 'You', "It's from... the Route 9 Trail Club?"),
    s3Line('s3opal', 'Opal', 'That is me, mostly. We race the old mail trails. The cedars, the bayou, the dunes, and the ridge if it will have you. Low gear, light foot. Bring something with a frame under it.'),
    s3Card('s3trcard', 'Trail races are open to trucks, SUVs and four-wheel drives, starting at Cedar Hollow in the far northwest. RaceDay on your computer can tow you there.')]},
  {id: 'opalBill', title: 'Swamp', due: () => s3Podium('tr2'), steps: [
    s3Line('bill', 'Bill', "That's swamp. There is swamp in my floor drain."), s3Line('bill', 'You', 'Opal Tibbs says hello.'),
    s3Line('bill', 'Bill', "Opal! She brought me every parts order for thirty years. Drove through the flood of eighty-six with a crankshaft on her lap."),
    s3Line('bill', 'You', 'She says she was never late.'), s3Line('billThink', 'Bill', '...', {hold: 1800}),
    s3Line('bill', 'Bill', "Once. Don't ask her about it. And roll into the mud, kid, don't charge it. Speed's like money: it goes quicker than you think in a hole.")]},
  {id: 'opalLate', title: 'The late one', due: () => s3Podium('tr3'), steps: [
    s3Line('s3opalCab', 'You', "What's in the box?"), s3Line('s3opalCab', 'Opal', 'December of ninety-three. A parcel for the warden at the refuge hut, up on Frostbite Ridge. I got as far as the lake, and then there was no road. Only white.'),
    s3Line('s3opalCab', 'You', 'You turned around?'), s3Line('s3opalCab', 'Opal', 'I turned around. By Sprummer the warden had gone, and left no address. It has ridden with me ever since.'),
    s3Line('s3opalCab', 'You', "Thirty-three years? It's wearing a seat belt."), s3Line('s3opalCab', 'Opal', 'It is a parcel, dear, not an animal.'),
    s3Line('s3opalCab', 'Opal', 'The Winter Mail goes right past that hut, and somebody has had a light on up there since Fallinter. Get there before me and you may carry it to the door.')]},
  {id: 'opalDone', title: 'Delivered', due: () => s3Won('tr4'), steps: [
    s3Line('s3hut', 'You', "You're the warden?"), s3Line('s3hut', 'Ranger', "My mother was. I took the job in September. Is that... that's my grandmother's handwriting."),
    s3Line('s3hut', 'Opal', 'Rural Route 9. I am sorry for the delay.'), s3Line('s3hut', 'You', 'So what is it?'),
    s3Line('s3hut', 'Ranger', "It's a fruitcake."), s3Line('s3hut', 'You', 'From 1993?'),
    s3Line('s3hut', 'Ranger', "It's fine. It's completely fine. That's sort of the trouble with them."),
    s3Line('s3hut', 'Opal', 'Then that is everything delivered.'),
    s3Card('s3brass', 'The brass mailbox is on your desk. Opal will race you once more, for her truck: Blackwater Bayou, one on one.')]},
  {id: 'opalKeys', title: 'The passenger seat', due: () => s3Won('du_opal'), steps: [
    s3Line('s3opalKeys', 'Opal', 'She pulls left in the wet, and there is a blanket behind the seat. Do not let your uncle modernize her.'),
    s3Line('s3opalKeys', 'You', 'What will you drive?'), s3Line('s3opalKeys', 'Opal', 'I am seventy-one, dear. I thought I might be a passenger. I hear it is very relaxing.'),
    s3Line('s3opalKeys', 'You', 'And what do I put on the passenger seat?'), s3Line('s3opalKeys', 'Opal', 'Whatever is late.')]}
);
S3_VOICE.Ranger = {pitch: 1.3, rate: 1.04};

// ---- The pictures
// Opal from the waist up: a slate-blue cardigan over a white collar, a silver bun, round glasses, the strap of her mailbag
function s3OpalAt(K, g, x, top, o = {}) {
  const {u, rr, circle, poly} = K, hair = '#dcd8d0';
  circle(x, top - 6 * u, 34 * u, hair);   // the bun
  s3Portrait(K, x, top, {coat: '#5b8aa3', shirt: '#f2efe6', skin: '#e6bd9c', skinD: '#c99a78', hair, brow: -2});
  g.fillStyle = hair; g.beginPath(); g.ellipse(x, top + 50 * u, 66 * u, 62 * u, 0, Math.PI, 0); g.fill();
  poly([[x - 66 * u, top + 48 * u], [x - 48 * u, top + 48 * u], [x - 57 * u, top + 88 * u]], hair); poly([[x + 66 * u, top + 48 * u], [x + 48 * u, top + 48 * u], [x + 57 * u, top + 88 * u]], hair);
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 4 * u; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 24 * u, top + 78 * u, 18 * u, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(x - 6 * u, top + 76 * u); g.lineTo(x + 6 * u, top + 76 * u); g.stroke();
  for (let i = 0; i < 3; i++) circle(x + 1 * u, top + (350 + i * 46) * u, 6 * u, '#e8e0cc');   // buttons
  if (!o.noBag) { poly([[x - 84 * u, top + 186 * u], [x - 58 * u, top + 180 * u], [x + 112 * u, top + 420 * u], [x + 92 * u, top + 436 * u]], '#7a5230'); rr(x + 62 * u, top + 410 * u, 150 * u, 120 * u, 12 * u, '#8a6038'); rr(x + 58 * u, top + 404 * u, 158 * u, 56 * u, 12 * u, '#6e4a2a'); circle(x + 137 * u, top + 456 * u, 7 * u, '#d8b05a'); }
  s3Smile(K, g, x, top + 118 * u, 20, 12);
}
// Her truck side on, from its own model in her own blue (loaded once as an image, like 409-twowheels.js's s3BikePic)
let S3_OPALPIC = null;
function s3OpalTruck(g, x, y, w) {
  if (!S3_OPALPIC) {
    let v = sideSvg(Object.assign({}, CARS.lc40, {paint: S3_CAST.opal.paint, noRider: true})); if (!/xmlns=/.test(v)) v = v.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    S3_OPALPIC = new Image(); S3_OPALPIC.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(v.replace('<svg', '<svg width="960" height="480"'));
  }
  if (S3_OPALPIC.complete && S3_OPALPIC.naturalWidth) g.drawImage(S3_OPALPIC, x, y, w, w / 2);
}
function s3OpalScene(g, W, H, t) {
  const K = sceneKit(g, W, H), {u, cx, R, rr, ell, poly} = K, gy = H * 0.72;
  // outside the storage units in the morning: the orange roll-up doors, number 14 with its door half up, her truck
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#8fb4d6'); sky.addColorStop(1, '#f0e2c6'); R(0, 0, W, gy, sky);
  R(0, H * 0.2, W, gy - H * 0.2, '#b9bdc0'); R(0, H * 0.18, W, 18 * u, '#8f9296'); g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 2 * u; for (let x = 0; x < W; x += 16 * u) { g.beginPath(); g.moveTo(x, H * 0.21); g.lineTo(x, gy); g.stroke(); }
  for (let i = -2; i < 4; i++) {
    const x = cx + (i * 330 - 80) * u, open = i === 0, y0 = H * 0.32;
    if (x > W || x + 270 * u < 0) continue;
    R(x, y0, 270 * u, gy - y0, open ? '#1c1a18' : '#d8692a'); for (let k = 0; k < (open ? 4 : 13); k++) R(x, y0 + k * 22 * u, 270 * u, 19 * u, k % 2 ? '#d8692a' : '#cf6226');
    rr(x + 100 * u, H * 0.245, 70 * u, 42 * u, 4 * u, '#f2f2ee'); K.text(String(14 + i), x + 135 * u, H * 0.245 + 22 * u, 30, '#2a2a2a');
  }
  R(0, gy, W, H - gy, '#7a766e'); for (let i = 0; i < 40; i++) ell((i * 233.7) % W, gy + 12 * u + (i * 61.3) % (H - gy), 12 * u, 2.5 * u, 0, i % 2 ? '#86827a' : '#6e6a62');
  s3OpalTruck(g, cx - 640 * u, gy + 60 * u - 560 * u * 0.42, 560 * u);
  s3OpalAt(K, g, cx + 230 * u, H * 0.2);
  const w = Math.sin(t * 2) * 3 * u, lx = cx + 70 * u, ly = H * 0.2 + 404 * u + w;   // the letter, held out
  poly([[lx - 52 * u, ly], [lx + 50 * u, ly - 14 * u], [lx + 58 * u, ly + 48 * u], [lx - 44 * u, ly + 62 * u]], '#f6f0de'); poly([[lx - 52 * u, ly], [lx + 50 * u, ly - 14 * u], [lx + 4 * u, ly + 32 * u]], '#e4dabf'); rr(lx + 28 * u, ly - 4 * u, 18 * u, 20 * u, 2 * u, '#b8442e');
}
// In her cab: the dashboard, the windshield with the dunes outside, and the parcel belted into the passenger seat
function s3OpalCabScene(g, W, H, t) {
  const K = sceneKit(g, W, H), {u, cx, R, rr, ell, poly, circle} = K;
  R(0, 0, W, H, '#2e3a40');
  const sky = g.createLinearGradient(0, H * 0.08, 0, H * 0.5); sky.addColorStop(0, '#e89a58'); sky.addColorStop(1, '#f6d8a0'); rr(W * 0.04, H * 0.07, W * 0.92, H * 0.45, 26 * u, sky);
  g.save(); g.beginPath(); g.roundRect(W * 0.04, H * 0.07, W * 0.92, H * 0.45, 26 * u); g.clip();
  for (const [y, a, c] of [[0.36, 0.05, '#d8a468'], [0.42, 0.035, '#c08a50'], [0.47, 0.025, '#a87440']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * (y + a * Math.sin(x / W * 7 + y * 40))); g.lineTo(W, H); g.fill(); }
  g.restore(); R(cx - 7 * u, H * 0.07, 14 * u, H * 0.45, '#2e3a40');   // the split windshield's bar
  R(0, H * 0.52, W, H * 0.09, '#5b8aa3'); R(0, H * 0.52, W, 6 * u, '#7aa6bc');
  // the passenger seat, the parcel in brown paper and string, its label, and the belt
  const px = cx + 250 * u, py = H * 0.56;
  rr(px - 170 * u, H * 0.42, 340 * u, 330 * u, 34 * u, '#4a3a2e'); rr(px - 190 * u, H * 0.86, 380 * u, 140 * u, 30 * u, '#5a4636');
  poly([[px - 120 * u, py + 40 * u], [px + 120 * u, py + 40 * u], [px + 120 * u, H * 0.875], [px - 120 * u, H * 0.875]], '#b98a56'); poly([[px - 120 * u, py + 40 * u], [px - 92 * u, py], [px + 148 * u, py], [px + 120 * u, py + 40 * u]], '#cfa26c'); poly([[px + 120 * u, py + 40 * u], [px + 148 * u, py], [px + 148 * u, H * 0.83], [px + 120 * u, H * 0.875]], '#9a6e40');
  R(px - 5 * u, py + 40 * u, 7 * u, H * 0.875 - py - 40 * u, '#ece2c8'); R(px - 120 * u, py + 104 * u, 240 * u, 6 * u, '#ece2c8');
  rr(px - 102 * u, py + 54 * u, 84 * u, 42 * u, 3 * u, '#f4eeda'); for (let i = 0; i < 3; i++) R(px - 94 * u, py + (62 + i * 10) * u, (62 - i * 14) * u, 3 * u, '#4a4a52');
  K.text('DEC 1993', px + 62 * u, py + 74 * u, 20, '#a03a2a', '"IBM Plex Mono", monospace', 500);
  poly([[px + 118 * u, H * 0.42], [px + 146 * u, H * 0.42], [px - 126 * u, H * 0.9], [px - 156 * u, H * 0.9]], 'rgba(36,36,40,0.92)'); rr(px - 158 * u, H * 0.875, 40 * u, 30 * u, 4 * u, '#a8acb0');
  // the thin steering wheel in front of her
  s3OpalAt(K, g, cx - 260 * u, H * 0.2, {noBag: true});
  g.strokeStyle = '#1c1c1e'; g.lineWidth = 13 * u; g.beginPath(); g.ellipse(cx - 260 * u, H * 0.95, 200 * u, 120 * u, 0, Math.PI, 0); g.stroke(); circle(cx - 385 * u, H * 0.2 + 438 * u, 24 * u, '#e6bd9c'); circle(cx - 135 * u, H * 0.2 + 438 * u, 24 * u, '#e6bd9c');
}
// The refuge hut at dusk: snow, a lit doorway, the ranger in it with the parcel, Opal on the step
function s3HutScene(g, W, H, t) {
  const K = sceneKit(g, W, H), {u, cx, R, rr, circle, poly} = K, gy = H * 0.76;
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#26365a'); sky.addColorStop(1, '#8a8fae'); R(0, 0, W, gy, sky);
  poly([[0, gy], [0, H * 0.4], [W * 0.14, H * 0.22], [W * 0.27, H * 0.42], [W * 0.42, H * 0.18], [W * 0.62, H * 0.46], [W * 0.8, H * 0.26], [W, H * 0.44], [W, gy]], '#4f5f86'); poly([[W * 0.36, H * 0.265], [W * 0.42, H * 0.18], [W * 0.49, H * 0.27], [W * 0.44, H * 0.25], [W * 0.41, H * 0.285]], '#dfe6f2');
  const x0 = cx - 330 * u, x1 = cx + 330 * u, top = H * 0.24;   // the hut: log walls, a door, a window, snow on the roof
  R(x0, top, x1 - x0, gy - top, '#6e4c34'); for (let y = top, i = 0; y < gy; y += 30 * u, i++) R(x0, y, x1 - x0, 5 * u, '#54382a');
  poly([[x0 - 50 * u, top + 12 * u], [cx, H * 0.04], [x1 + 50 * u, top + 12 * u], [x1 + 50 * u, top - 24 * u], [cx, H * -0.02], [x0 - 50 * u, top - 24 * u]], '#eef3fa'); poly([[x0, top], [cx, H * 0.06], [x1, top]], '#5e4030');
  K.text('REFUGE', cx, top - 26 * u, 30, '#e8d8b0');
  R(cx - 110 * u, H * 0.3, 220 * u, gy - H * 0.3, '#ffcf7a'); const glow = g.createRadialGradient(cx, H * 0.55, 20 * u, cx, H * 0.55, 420 * u); glow.addColorStop(0, 'rgba(255,205,120,0.5)'); glow.addColorStop(1, 'rgba(255,205,120,0)'); R(0, 0, W, H, glow);
  R(0, gy, W, H - gy, '#dfe6f0'); poly([[cx - 110 * u, gy], [cx + 110 * u, gy], [cx + 230 * u, H], [cx - 230 * u, H]], '#f6dcae');
  s3Portrait(K, cx, H * 0.3, {coat: '#3f5a3a', shirt: '#c8b88a', skin: '#a8744e', skinD: '#8a5a3a', hair: '#1c1816', brow: -4});
  g.fillStyle = '#1c1816'; g.beginPath(); g.ellipse(cx, H * 0.3 + 48 * u, 65 * u, 58 * u, 0, Math.PI, 0); g.fill(); rr(cx - 72 * u, H * 0.3 + 36 * u, 16 * u, 90 * u, 8 * u, '#1c1816'); rr(cx + 56 * u, H * 0.3 + 36 * u, 16 * u, 90 * u, 8 * u, '#1c1816');
  s3Smile(K, g, cx, H * 0.3 + 116 * u, 24, 18);
  const py = H * 0.3 + 330 * u; rr(cx - 100 * u, py, 200 * u, 120 * u, 4 * u, '#b98a56'); R(cx - 4 * u, py, 8 * u, 120 * u, '#ece2c8'); R(cx - 100 * u, py + 56 * u, 200 * u, 7 * u, '#ece2c8'); circle(cx - 104 * u, py + 66 * u, 23 * u, '#a8744e'); circle(cx + 104 * u, py + 66 * u, 23 * u, '#a8744e');
  s3OpalAt(K, g, cx - 400 * u, H * 0.27);
  for (let i = 0; i < 90; i++) { const q = (t * (0.05 + (i % 7) * 0.012) + i * 0.137) % 1; circle(((i * 173.3 + Math.sin(t + i) * 14) * u) % W, q * H, (1.6 + i % 3) * u, 'rgba(255,255,255,0.8)'); }
}
Object.assign(S3_SCENES, {
  s3opal: s3OpalScene, s3opalCab: s3OpalCabScene, s3hut: s3HutScene,
  s3opalKeys(g, W, H, t) {   // a clearing among the cedars, the truck, Opal with the keys held out
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, poly, ell} = K, gy = H * 0.7;
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#a8c0a0'); sky.addColorStop(1, '#e6e2c0'); R(0, 0, W, gy, sky);
    for (let i = 0; i < 16; i++) { const x = (i * 0.137 % 1) * W * 1.1 - 40 * u, w = (22 + i * 9 % 30) * u; R(x, 0, w, gy, i % 2 ? '#5a4436' : '#6a5040'); R(x, 0, w * 0.3, gy, 'rgba(0,0,0,0.18)'); }
    for (let i = 0; i < 9; i++) ell(W * i / 8, -10 * u, 170 * u, (90 + i * 37 % 60) * u, 0, i % 2 ? '#4a6a3a' : '#3e5c32');
    R(0, gy, W, H - gy, '#6e5a3e'); for (let i = 0; i < 60; i++) ell((i * 211.3) % W, gy + 10 * u + (i * 57.7) % (H - gy), 14 * u, 3 * u, 0, i % 2 ? '#7a6646' : '#5c6a3a');
    s3OpalTruck(g, cx - 660 * u, gy + 80 * u - 760 * u * 0.42, 760 * u);
    s3OpalAt(K, g, cx + 300 * u, H * 0.2, {noBag: true});
    const kx = cx + 175 * u, ky = H * 0.2 + 462 * u; g.strokeStyle = '#d8b05a'; g.lineWidth = 5 * u; g.beginPath(); g.arc(kx, ky + 14 * u, 13 * u, 0, 7); g.stroke();
    g.save(); g.translate(kx, ky + 26 * u); g.rotate(Math.sin(t * 2.4) * 0.25); g.fillStyle = '#c8ccd0'; g.fillRect(-5 * u, 0, 10 * u, 46 * u); g.fillRect(5 * u, 30 * u, 8 * u, 6 * u); g.restore();
  },
  s3trcard(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R} = K; R(0, 0, W, H, '#100f0e');
    const s = 34 * u, off = (t * 12 * u) % (s * 2); for (let i = -2; i < W / s + 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) R(i * s + off, H * 0.09 + j * s, s, s, 'rgba(242,238,228,0.10)');
    K.text('ON THE SIDE', cx, H * 0.27, 26, '#e8c84a', '"IBM Plex Mono", monospace', 500); K.text('ROUTE 9', cx, H * 0.36, 78, '#f2eee4');
    const spot = g.createRadialGradient(cx, H * 0.66, 10 * u, cx, H * 0.66, 420 * u); spot.addColorStop(0, 'rgba(120,160,110,0.55)'); spot.addColorStop(1, 'rgba(120,160,110,0)'); R(0, H * 0.4, W, H * 0.6, spot);
    s3OpalTruck(g, cx - 330 * u, H * 0.42, 660 * u);
  },
  s3brass(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, poly} = K, y = H * 0.7; spotStage(g, W, H, K, 'EVERYTHING DELIVERED', 'Route 9 Winter Mail');
    rr(cx - 120 * u, y + 40 * u, 240 * u, 34 * u, 6 * u, '#3a2616'); R(cx - 14 * u, y - 60 * u, 28 * u, 102 * u, '#6a4a2a');
    const gold = g.createLinearGradient(0, y - 230 * u, 0, y - 60 * u); gold.addColorStop(0, '#f8e29a'); gold.addColorStop(0.5, '#d8a83a'); gold.addColorStop(1, '#9a6e22');
    rr(cx - 170 * u, y - 230 * u, 340 * u, 172 * u, 22 * u, gold); g.fillStyle = '#b98a2a'; g.beginPath(); g.moveTo(cx + 90 * u, y - 58 * u); g.lineTo(cx + 90 * u, y - 150 * u); g.arc(cx + 130 * u, y - 150 * u, 40 * u, Math.PI, 0); g.lineTo(cx + 170 * u, y - 58 * u); g.fill(); circle(cx + 130 * u, y - 176 * u, 7 * u, '#f8e29a');
    R(cx - 96 * u, y - 300 * u, 10 * u, 150 * u, '#b01e1a'); R(cx - 96 * u, y - 300 * u, 64 * u, 40 * u, '#c8281e'); K.text('9', cx - 10 * u, y - 140 * u, 96, '#6a4a14');
    const q = (t * 0.35) % 1; if (q < 0.5) poly([[cx + (-170 + q * 640) * u, y - 226 * u], [cx + (-140 + q * 640) * u, y - 226 * u], [cx + (-200 + q * 640) * u, y - 62 * u], [cx + (-230 + q * 640) * u, y - 62 * u]].map(([a, b]) => [clamp(a, cx - 168 * u, cx + 168 * u), b]), 'rgba(255,255,255,0.28)');
  }
});
