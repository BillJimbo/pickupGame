/* ---------- the Marketplace: what each seller photographs, and how they write ---------- */
// A listing's photos and its wording, worked out from the listing itself (its ad, l.ad, and dice of its own from mkSeed),
// so nothing about them is saved, they are the same every time, and older saves' listings have them too.
//   mkShoot(l)  {q: how good a job the seller did, 0 to 1, shots: [take...], miss: [what no photo shows], title, text}
// A take is what mkRender (409-market-photos.js) needs, plus cap: what the seller wrote under it.
//
// The rule: a photo never lies. It shows the car as it is; all a seller can do is leave a side out. So an open seller shows
// you the dent, close up; a coy one leaves out what the ad does not mention; and a slick one only ever takes the good side
// (mkTrouble says which that is). The page prints what is not pictured, which is the clue.

// ---- The sellers' habits. q: how good at it; like: what tends to go wrong; by: the light they pick; say: how they write
const MK_FOLK = {
  walt: {q: 0.36, like: ['thumb', 'blur', 'tilt'], by: ['day', 'gray', 'noon'], say: 'story', dog: 1},
  skip: {q: 0.56, like: ['crop', 'junk'], by: ['gray', 'day'], say: 'terse'},
  carla: {q: 0.82, like: ['tilt'], by: ['day', 'noon'], say: 'plain'},
  jonah: {q: 0.45, like: ['far', 'junk', 'dark'], by: ['gray', 'dusk'], say: 'lower'},
  ray: {q: 0.6, like: ['night', 'far', 'crop'], by: ['flash', 'dusk', 'day'], say: 'dealer'},
  priya: {q: 0.95, like: [], by: ['day', 'gray'], say: 'list'},
  greg: {q: 0.88, like: ['tilt'], by: ['noon', 'day'], say: 'proud', stamp: 1},
  marcus: {q: 0.72, like: ['art'], by: ['dusk'], say: 'arty'},
  linda: {q: 0.78, like: ['tilt', 'thumb'], by: ['day', 'gray'], say: 'plain'},
  tony: {q: 0.3, like: ['night', 'dark', 'blur'], by: ['flash', 'dark'], say: 'caps'},
  hannah: {q: 0.52, like: ['sun', 'junk', 'tilt'], by: ['noon', 'day'], say: 'chatty', dog: 1},
  omar: {q: 0.48, like: ['window', 'far', 'crop'], by: ['gray', 'day'], say: 'terse'},
  beth: {q: 0.26, like: ['thumb', 'blur', 'sun'], by: ['noon', 'day'], say: 'chatty'},
  dale: {q: 0.08, like: ['dark', 'crop', 'blur', 'junk'], by: ['day', 'dark', 'flash'], say: 'typo'}
};
const MK_BADQ = 0.22;   // (under this it is a truly bad ad: one photo, or none)
const mkIs = l => { const C = CARS[rosterOf(l).body]; return {horse: !!C.horse, bike: !!(C.shape && C.shape.bike), elec: !!C.electric, C}; };
const mkSideName = (l, s) => mkIs(l).bike || mkIs(l).horse ? s > 0 ? 'right side' : 'left side' : s > 0 ? "passenger's side" : "driver's side";

// ---- What is wrong with it, by where it is: [{n: the way it faces, w: how bad, kind, p: where}]
function mkFlaws(l) {
  const id = rosterOf(l).body, C = CARS[id], sh = C.shape || C.sideShape, out = []; if (C.horse) return out;
  for (const d of l.dents || []) out.push({kind: 'body', n: [-d[3], -d[4]], w: 0.35 + d[5] * 6, p: [d[0], d[1], d[2]], dent: 1});
  if (l.body < 85 && sh) for (const p of damagePlan({body: id, shape: sh}, l.wear || 1, l.body, '#888888').patches) { const s = p.v0 + p.v1 > 0 ? 1 : -1; out.push({kind: 'body', n: [0, s], w: 0.12 + Math.min(0.5, (p.u1 - p.u0) * (p.z1 - p.z0)), p: [(p.u0 + p.u1) / 2, p.v0, (p.z0 + p.z1) / 2]}); }
  for (const q of mkRust(l)) out.push({kind: 'rust', n: [0, q.s], w: q.r * 2.2, p: [q.u, null, q.z]});
  return out;
}
// How much of it a photo from this angle gives away, of the kinds asked for
const mkTrouble = (F, a, kinds) => F.reduce((t, f) => { const k = f.n[0] * Math.cos(a) + f.n[1] * Math.sin(a); return t + (kinds.includes(f.kind) && k > 0.2 ? f.w * k : 0); }, 0);

// ---- The photo set
function mkShoot(l) {
  const lot = mkIsLot(l), A = l.ad, key = lot ? 'lot' + mkLKey(l) : [mkLKey(l), A.spot, A.who, A.t, SETTINGS.models].join('|');   // (a BidRun lot: 409-market-z-bidrun.js)
  if (MK_SETS.has(key)) return MK_SETS.get(key);
  if (MK_SETS.size > 60) MK_SETS.clear();
  const S = lot ? brShoot(l) : mkMakeSet(l); MK_SETS.set(key, S); return S;
}
const MK_SETS = new Map();
function mkMakeSet(l) {
  const A = l.ad, H = A.hide || {}, W = MK_FOLK[A.who] || MK_FOLK.dale, rnd = seeded(mkSeed(l, 'shoot')), pick = a => a[Math.floor(rnd() * a.length)], one = p => rnd() < p, is = mkIs(l), F = mkFlaws(l), id = rosterOf(l).body, E = gwExtent(id), sh = is.C.shape || is.C.sideShape, r = is.C.r || 0.3;
  const q = clamp(W.q + (rnd() - 0.5) * 0.3, 0.02, 1), light = pick(W.by), shots = [], secret = ['body', 'rust'].filter(k => k in H);
  // the views that give away what the ad leaves out are left out too
  const all = ['frontR', 'frontL', 'right', 'left', 'rearR', 'rearL', 'front', 'rear'], bad = v => mkTrouble(F, MK_VIEW[v], secret), least = Math.min(...all.map(bad)), ok = all.filter(v => !secret.length || bad(v) <= least + 0.08), has = v => ok.includes(v);
  const side = secret.length ? (bad('right') <= bad('left') ? 1 : -1) : one(0.5) ? 1 : -1, LR = s => s > 0 ? 'R' : 'L', best = [`front${LR(side)}`, side > 0 ? 'right' : 'left', `rear${LR(side)}`, 'front', 'rear'].find(has) || ok[0];
  const add = (v, o = {}) => { const t = {v, a: v in MK_VIEW ? (rnd() - 0.5) * 0.24 : 0, dist: 1, ...o, fx: {light, ...(o.fx || {})}}; if (W.stamp) t.fx.stamp = '1/ 1/98 12:0' + shots.length % 10 + 'AM'; shots.push(t); return t; };
  const close = (p, n, o) => add('spot', {p, n: Math.hypot(...n) ? n : [0, 1], ...o}), wide = s => s * Math.max(Math.abs(E[2]), E[3]) * 0.93;
  const wheel = (o = {}) => { const ax = sh.axles, u = one(0.6) ? Math.max(...ax) : Math.min(...ax); return close([u, is.bike ? 0 : wide(side), r], [0, side], {near: 1.35, slant: side * 0.35 * (u > 0 ? -1 : 1), up: 0.2, what: 'wheel', ...o}); };
  const can = {engine: !is.horse && !is.bike && !('engine' in H), seats: !is.horse && !is.bike && mkHasCabin(id), gauges: !is.horse, tread: !is.horse && !('tread' in H), dipstick: !is.horse && !is.elec && !l.nr && !('oil' in H), motor: is.bike && !('engine' in H), face: is.horse};
  const motor = o => close([(sh.axles[0] + sh.axles[1]) / 2, side * 0.12, 0.42], [0, side], {near: 1.15, slant: 0.3, up: 0.25, what: 'motor', ...o});
  const face = o => close([E[1] - 0.25, 0, E[4] - 0.42], [1, side * 0.5], {near: 1.5, slant: 0.3, up: 0.05, what: 'face', ...o});

  // ---- What goes wrong with a photo, by name; n: how badly
  const spoil = (t, k, n = 1) => {
    const f = t.fx, ang = t.v in MK_VIEW;
    if (k === 'thumb') f.thumb = (one(0.5) ? 1 : -1) * (0.62 + rnd() * 0.35 * n); else if (k === 'tilt') f.tilt = (one(0.5) ? 1 : -1) * (0.07 + rnd() * 0.1 * n);
    else if (k === 'blur') { if (one(0.5)) f.blur = 5 + rnd() * 6 * n; else f.shake = (0.35 + rnd() * 0.5) * n; } else if (k === 'dark') { f.light = 'dark'; f.under = 0.1 + rnd() * 0.2 * n; f.grain = 1; }
    else if (k === 'night') { f.light = 'flash'; f.grain = 0.7; f.hot = 0.3 + rnd() * 0.4; } else if (k === 'sun') f.sun = 1;
    else if (k === 'crop' && ang) { f.panX = (one(0.5) ? 1 : -1) * (0.22 + rnd() * 0.16 * n); f.panY = (rnd() - 0.3) * 0.2; t.dist *= 0.86; } else if (k === 'far' && has('front')) { t.v = 'front'; t.a = (one(0.5) ? 1 : -1) * 0.24; t.dist = 2.4 + rnd() * 1.4 * n; f.panX = (rnd() - 0.5) * 0.3; f.panY = 0.08; }
    else if (k === 'junk' && ang) { t.prop = pick(['bins', 'mower', 'bike', 'pool', 'grill', 'wash']); t.off = rnd() - 0.5; } else if (k === 'window' && ang) { f.window = 1; t.dist *= 1.25; f.light = 'gray'; f.panX = 0; }
    else if (k === 'art') { f.tilt = (one(0.5) ? 1 : -1) * (0.1 + rnd() * 0.14); if (ang) t.z = 0.55 + rnd() * 0.3; }
    return t;
  };

  if (q < MK_BADQ) {   // ---- A truly bad ad: one photo of a kind, or none at all
    const kinds = ['none', 'dark', 'crop', 'far', 'wheel', 'tarp', 'thumb', 'flash', 'window', 'junk', 'dash', 'smear'].filter(k => k !== 'dash' || can.gauges).filter(k => k !== 'tarp' || !is.horse).filter(k => k !== 'wheel' || !is.horse), k = pick(kinds);
    if (k === 'dark') { const t = spoil(add(best), 'dark', 1.4); t.fx.tilt = 0.06; } else if (k === 'crop') { const t = spoil(add(best), 'crop'); t.fx.panX = Math.sign(t.fx.panX) * 0.44; t.dist = 0.72; }
    else if (k === 'far') { const t = add(has('front') ? 'front' : best); spoil(t, 'far', 2); if (has('front')) t.dist = 4.6; else t.fx.blur = 9; } else if (k === 'wheel') spoil(wheel({near: 0.95}), 'tilt', 1.5); else if (k === 'tarp') add(best, {tarp: 1});
    else if (k === 'thumb') { const t = spoil(add(best), 'thumb', 1.6); t.fx.thumb = Math.sign(t.fx.thumb) * 1.5; t.fx.blur = 5; } else if (k === 'flash') { const t = spoil(add(best), 'night'); t.fx.over = 0.12; t.dist = 1.25; } else if (k === 'window') spoil(add(best), 'window');
    else if (k === 'junk') { const t = spoil(add(best), 'junk'); t.prop = pick(['wash', 'bins', 'pool']); t.off = 0.1; } else if (k === 'dash') add('gauges', {fx: {shake: 0.35}}); else if (k === 'smear') { const t = add(best); t.fx.smear = 1; t.fx.blur = 6; t.fx.sun = one(0.5) ? 1 : 0; }
  } else if (A.t === 'slick') {   // ---- The same good corner, again and again
    const n = q > 0.75 ? 6 : q > 0.45 ? 4 : 2;
    for (let i = 0; i < n; i++) add(i === 2 && ok.length > 1 ? pick(ok) : best, {a: (i % 2 ? -1 : 1) * i * 0.045, dist: 1 + i * 0.07, z: i === 3 ? 0.7 : undefined});
    if (can.seats && one(0.6)) add('seats'); if (can.gauges && one(0.4)) add('gauges'); if (can.engine && one(0.5) && !l.nr) add('engine'); if (can.face) face(); if (can.motor && one(0.5)) motor();
  } else {   // ---- Everybody else: the outside, then the parts that matter, as far as they got
    const out = [best, ...['frontL', 'rearR', 'left', 'right', 'rearL', 'frontR', 'rear', 'front'].filter(v => v !== best && has(v))], n = q > 0.8 ? 5 : q > 0.5 ? 3 : 2;
    // (walk round it: whichever of the rest shows the most that is new)
    const seen = [MK_VIEW[best]], list = [best]; while (list.length < n && list.length < out.length) { const v = out.filter(x => !list.includes(x)).map(x => [x, Math.min(...seen.map(s => Math.abs(angleWrapMk(MK_VIEW[x] - s))))]).sort((a, b) => b[1] - a[1])[0][0]; list.push(v); seen.push(MK_VIEW[v]); }
    list.forEach(v => add(v));
    if (q > 0.5) { if (can.face) face(); if (can.motor) motor(); if (can.engine) add('engine'); if (can.seats) add('seats'); }
    if (q > 0.66 && can.gauges) add('gauges'); if (q > 0.8) { if (can.tread) add('tread'); if (can.dipstick) add('dipstick'); }
    if (q <= 0.5 && one(0.5)) { const o = ['seats', 'gauges', 'engine'].filter(k => can[k]); if (o.length) add(pick(o)); }
    // Nothing to hide: the worst of it, close up
    if (A.t === 'open' && q > 0.4) {
      const top = k => F.filter(f => f.kind === k).sort((a, b) => b.w - a.w)[0], d = F.filter(f => f.dent).sort((a, b) => b.w - a.w).slice(0, q > 0.8 ? 2 : 1), ru = l.rust > 25 && top('rust');
      for (const f of d) close(f.p, f.n, {near: 1.55, slant: 0.65, what: 'dent', s: f.n}); if (ru) close([ru.p[0], wide(ru.n[1]), ru.p[2]], ru.n, {near: 1.3, slant: 0.35, up: 0.15, what: 'rust', s: ru.n});
    } else if (q > 0.66 && !('tread' in H) && !is.horse && !is.bike) wheel();
  }
  // The ordinary bad luck of the so-so ones: some photos spoiled, never all of them past use
  if (q >= MK_BADQ && W.like.length) shots.forEach((t, i) => {
    if (one(q > 0.8 ? 0.12 : q > 0.5 ? 0.34 : 0.62)) spoil(t, pick(W.like), i ? 1.1 : 0.5);
    if (W.dog && t.v in MK_VIEW && !t.prop && i && one(0.4)) { t.prop = 'dog'; t.off = rnd() - 0.5; }
  });
  shots.forEach((t, i) => { t.j = rnd() - 0.5; t.fx.jpg = q > 0.8 ? 0.86 : q > 0.4 ? 0.74 : 0.5; });
  const S = {q, shots, miss: mkMissing(l, shots, is), who: A.who}; mkWords(l, S, W, rnd, is, F); return S;
}
const angleWrapMk = a => Math.atan2(Math.sin(a), Math.cos(a));
const MK_CAB = new Map();   // (which cars have a cabin to photograph)
function mkHasCabin(id) { if (!MK_CAB.has(id)) { let k = false; try { const K = !CARS[id].horse && !(CARS[id].shape && CARS[id].shape.bike) && cabinKit(id); k = !!(K && K.G && K.shell && K.shell.length && !CARS[id].atc && !CARS[id].trikeTips); } catch (e) { k = false; } MK_CAB.set(id, k); } return MK_CAB.get(id); }
// What none of the photos shows. A photo too far gone to see anything in does not count
function mkMissing(l, shots, is) {
  const got = new Set();
  for (const t of shots) {
    const f = t.fx, a = t.v in MK_VIEW ? MK_VIEW[t.v] + (t.a || 0) : null; if (t.v === 'spot') got.add(t.what); else got.add(t.v);
    if (a === null || t.tarp || f.light === 'dark' || t.dist > 3 || Math.abs(f.thumb || 0) > 1.2 || f.smear || Math.abs(f.panX || 0) > 0.4) continue;
    if (Math.cos(a) > 0.3) got.add('nose'); if (Math.cos(a) < -0.3) got.add('tail'); if (Math.sin(a) > 0.3) got.add('R'); if (Math.sin(a) < -0.3) got.add('L');
  }
  const out = [], no = (k, t) => { if (!got.has(k)) out.push(t); };
  no('nose', 'the front'); no('tail', 'the back'); no('R', `the ${mkSideName(l, 1)}`); no('L', `the ${mkSideName(l, -1)}`);
  if (is.horse) return out;
  if (is.bike) no('motor', 'the engine'); else { no('engine', is.elec ? 'the motor' : 'the engine'); if (mkHasCabin(rosterOf(l).body)) no('seats', 'the interior'); }
  no('gauges', 'the odometer'); no('tread', 'the tires'); return out;
}

// ---- The words. Each way of writing: how it opens, how it ends, and what the photos are called
const MK_SAY = {
  story: {open: ['Had this one a good long while.', 'My neighbor said put it on the computer, so here it is.', 'Been in the barn, mostly.'], end: ['Come by after chores. The dog is friendly.', 'I am not much with a camera. Better to come see it.', 'Coffee is on. Bring boots.'], none: 'The camera is my granddaughter\'s and she took it back to school.',
    cap: {out: ['There she is.', 'Same truck, other end.', 'That is the barn behind it.', 'Dog got in this one.'], seats: ['Inside. Sat in it many a morning.'], engine: ['The motor.'], gauges: ['The dials.'], dent: ['This is where I backed into the gate.'], rust: ['Rust. There is no use hiding it.']}},
  terse: {open: ['For sale.', 'As pictured.', 'Selling.'], end: ['No trades.', 'Serious only.', 'Come look or don\'t.'], none: 'Photos on request.', cap: {out: [''], seats: [''], engine: ['Engine.'], gauges: ['Miles.'], dent: ['Dent.'], rust: ['Rust.']}},
  plain: {open: ['Selling because we don\'t need it anymore.', 'Good honest vehicle, priced to go.', 'I need the space.'], end: ['Happy to answer questions.', 'You\'re welcome to look it over in daylight.', 'Please call before you come.'], none: 'Sorry, no photos yet. I will add some this weekend.',
    cap: {out: ['From the front corner.', 'The other side.', 'Walking around it.', 'Another angle.'], front: ['Straight on.'], rear: ['The back.'], left: ['Driver\'s side.'], right: ['Passenger\'s side.'], seats: ['Interior.'], engine: ['Under the hood.'], gauges: ['Odometer, as of this morning.'], tread: ['Penny test on the front tire.'], dipstick: ['Oil, checked today.'], wheel: ['One of the wheels.'], dent: ['The dent on the {s}. You should know about it.'], rust: ['Rust on the {s}.']}},
  lower: {open: ['selling this', 'dont drive it much out here', 'its been at the cabin'], end: ['no signal here so be patient', 'come up the dirt road till it stops', 'might trade for firewood splitter'], none: 'no pics phone is bad up here', cap: {out: ['', 'its the one in the middle', 'front ish'], seats: ['inside'], engine: ['motor'], gauges: ['miles'], dent: ['theres a dent'], rust: ['some rust']}},
  dealer: {open: ['WOW! Where do I start?', 'You will NOT find another one like it.', 'Just in! Priced to MOVE!'], end: ['First with cash drives it home. Phone is ringing!', 'I have three people coming to see it today.', 'Don\'t think. Drive!'], none: 'Too hot to photograph! Come see it before it\'s gone!',
    cap: {out: ['LOOK at that stance!', 'Her best side!', 'Same great car, one step to the left!', 'They don\'t make them like this!', 'Picture it in YOUR driveway!'], seats: ['Luxury!'], engine: ['Purrs!'], gauges: ['Barely broken in!'], dent: ['Character!'], rust: ['Patina!']}},
  list: {open: ['Details below, photos in order, walking around clockwise.', 'I have tried to photograph everything you would ask about.'], end: ['If I missed anything, ask and I will photograph it.', 'Price is based on condition; I can show you the math.'], none: 'Photos to follow tonight.',
    cap: {out: ['Exterior.'], front: ['Front, square on.'], rear: ['Rear, square on.'], left: ['Full driver\'s side.'], right: ['Full passenger\'s side.'], frontR: ['Front corner, passenger\'s side.'], frontL: ['Front corner, driver\'s side.'], rearR: ['Rear corner, passenger\'s side.'], rearL: ['Rear corner, driver\'s side.'], seats: ['Interior, from the passenger\'s door.'], engine: ['Engine bay, not cleaned for the photo.'], gauges: ['Odometer: {m}.'], tread: ['Tread depth, with a penny for scale. About {t}% left.'], dipstick: ['Dipstick, wiped once and dipped again.'], wheel: ['Wheel and tire.'], dent: ['Dent, {s}.'], rust: ['Corrosion, {s}.']}},
  proud: {open: ['I have loved this machine.', 'Hate to see it go, but there is another one in the garage.', 'Washed it twice for these.'], end: ['To a good home only.', 'I may cry when you drive off. Ignore it.', 'Ask me about the wax I use.'], none: 'The camera ate the photos. New ones Sunday.',
    cap: {out: ['What a shape.', 'Look at that line.', 'I could look at it all day.', 'And again from here.'], seats: ['Every mile of it from this seat.'], engine: ['The heart of it.'], gauges: ['Every mile a good one.'], tread: ['Lincoln approves, or he doesn\'t. You decide.'], dipstick: ['I check it every Sunday.'], wheel: ['Did the wheels with a toothbrush.'], dent: ['It hurts me to post this one.'], rust: ['The rust. I have made my peace with it.']}},
  arty: {open: ['Shot at golden hour.', 'Some cars are transport. This is a mood.', 'Steel, light, distance.'], end: ['Serious lookers only. Bring your eyes.', 'Prints available.', 'Film grain is intentional.'], none: 'I am between cameras.',
    cap: {out: ['Untitled no. 4', 'Departure', 'Study in light', 'What the road remembers', 'Waiting (ii)'], seats: ['Solitude, seated'], engine: ['Heart, exposed'], gauges: ['Time, measured'], tread: ['Lincoln, falling'], wheel: ['Circle'], dent: ['Memory, {s}'], rust: ['Autumn, {s}'], motor: ['Heart, exposed'], face: ['Portrait']}},
  caps: {open: ['FOR SALE.', 'I KNOW WHAT I HAVE.', 'READ THE WHOLE AD.'], end: ['NO LOWBALLERS. I KNOW WHAT I HAVE.', 'IF THE AD IS UP IT IS STILL HERE.', 'DO NOT ASK IF IT IS AVAILABLE.'], none: 'CAMERA BROKE. COME LOOK AT IT.', cap: {out: ['HERE IT IS', 'STILL HERE', 'NOT DARK IN PERSON'], seats: ['SEATS. HAS THEM'], engine: ['ENGINE'], gauges: ['MILES'], dent: ['CAME LIKE THAT'], rust: ['ITS OLD']}},
  chatty: {open: ['Hi neighbors!!', 'Ok so this is my first time selling anything on here!', 'Sad day!! We are finally letting it go.'], end: ['Kids say hi!', 'Text me, call me, honk, whatever!', 'I also have a couch if anybody needs a couch.'], none: 'Pics coming, the kids have the camera!!', cap: {out: ['Ta da!!', 'Oops, me again lol', 'Isn\'t it cute?', 'The light was so pretty!'], seats: ['We vacuumed!!'], engine: ['Engine-y things??'], gauges: ['So many adventures!'], dent: ['Ok so this happened.'], rust: ['A little crunchy here!'], face: ['Such a sweetie!!']}},
  typo: {open: ['selling my vehical', 'runs when parked', 'somone buy this'], end: ['cash or good fishing rod', 'im home exept when im not', 'dont call after 7'], none: 'pics on requst', cap: {out: ['this is it', 'pic'], gauges: ['milage'], wheel: ['has 4 of these i think'], seats: [''], engine: ['']}}
};
const MK_FILES = ['DSC000{n}.JPG', 'IMG_00{n}.JPG', 'PICT00{n}.JPG', 'photo{n}.bmp', 'NEWPIC~{n}.JPG'];
function mkWords(l, S, W, rnd, is, F) {
  const A = l.ad, H = A.hide || {}, V = MK_SAY[W.say], pick = a => a[Math.floor(rnd() * a.length)], r = rosterOf(l), full = `${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}`, file = pick(MK_FILES), n0 = 10 + Math.floor(rnd() * 60), slick = A.t === 'slick', deck = {};
  const deal = (k, a) => { if (!deck[k] || !deck[k].length) deck[k] = a.slice(); return deck[k].splice(Math.floor(rnd() * deck[k].length), 1)[0]; };   // (no caption twice until all are used)
  S.shots.forEach((t, i) => {
    const k = t.v === 'spot' ? t.what : t.v, ang = k in MK_VIEW, c = V.cap; let a = t.tarp ? {typo: ['its under there'], caps: ['UNDER THE TARP']}[W.say] || ['It\'s under there.'] : c[k] && !(is.bike && (k === 'left' || k === 'right')) ? c[k] : ang ? c.out : k === 'motor' ? c.engine : null;
    if (t.prop === 'dog' && rnd() < 0.7) a = ['Dog not included.']; else if (t.prop === 'pool') a = ['Pool not included.'];
    const s = t.s ? Math.abs(t.s[1]) > 0.5 ? mkSideName(l, Math.sign(t.s[1])) : t.s[0] > 0 ? 'front' : 'back' : '';
    let q = a ? deal(k in c && !t.prop && !t.tarp ? k : t.prop || (t.tarp ? 'tarp' : 'out'), a) : ''; if (!/truck/i.test(r.cls || '') && q === 'Same truck, other end.') q = 'Same one, other end.'; if (is.horse && /car|made|wax/i.test(q)) q = '';
    if (is.bike || is.horse) q = q.replace(/driver's/g, 'left').replace(/passenger's/g, 'right').replace('Engine bay', 'Engine').replace('Under the hood', 'The engine');
    t.cap = q.replace('{s}', s).replace('{m}', l.miles.toLocaleString('en-US')).replace('{t}', treadOf(l)) || file.replace('{n}', n0 + i);
  });
  // what they own up to, what they brag about, and what a slick one says instead
  const g = {engine: l.engine, body: l.body, rust: 100 - l.rust, oil: l.oil, tread: treadOf(l)}, own = [], brag = [];
  const no = {engine: 'The engine is tired.', body: l.dents ? 'It has dents.' : 'The body has seen things.', rust: 'There is rust.', oil: 'It is due for an oil change.', tread: 'The tires are worn.'}, yes = {engine: 'It runs strong.', body: 'The body is straight.', rust: 'Hardly any rust.', tread: 'Plenty of tread on the tires.'};
  for (const k of INSPECT_KEYS) { if (is.horse && k !== 'body' || k === 'engine' && l.nr || is.elec && k === 'oil') continue; if (k in H) { if (slick && yes[k]) brag.push(yes[k]); } else if (g[k] < (k === 'oil' ? 30 : k === 'tread' ? 40 : 64)) { if (A.t === 'open') own.push(no[k]); } else if (g[k] >= 80 && yes[k]) brag.push(yes[k]); }
  if (is.horse) { own.length = brag.length = 0; if (A.t === 'open') own.push('Eats like a horse.'); }
  const L = [pick(V.open), l.note, ...(W.say === 'typo' ? [] : own), ...brag.slice(0, slick ? 3 : 1)]; if (A.t === 'coy') L.push(pick(['A few things to talk about when you get here.', 'I didn\'t get a photo of everything.', 'Ask me about it in person.']));
  if (!S.shots.length) L.push(V.none); L.push(pick(V.end));
  const low = s => s.toLowerCase().replace(/['.]/g, ''), typo = s => low(s).replace(/ie/g, 'ei').replace(/ll/g, 'l').replace(/the /g, 'teh '), style = {caps: s => s.toUpperCase(), lower: low, typo}[W.say] || (s => s);
  S.text = W.say === 'list' ? L.slice(0, 1).concat(L.slice(1, -1).map(s => '- ' + s), L.slice(-1)) : [L.map(style).join(W.say === 'lower' || W.say === 'typo' ? ', ' : ' ')];
  const yy = String(l.year || r.year).slice(2), nm = r.name;
  S.title = {caps: `${full} ${l.nr ? 'NOT RUNNING' : 'RUNS'} NO LOWBALLERS`.toUpperCase(), lower: `${yy} ${nm}`.toLowerCase(), typo: mkSlip(`${yy} ${nm}`.toLowerCase(), rnd), dealer: `*** ${full} *** ${pick(['MUST SEE', 'WONT LAST', 'L@@K'])}!`, list: `${full}, ${l.miles.toLocaleString('en-US')} miles`, proud: `My beautiful ${full}`, chatty: `${full}!! ${pick(['Needs a new home!', 'Please take it!', 'Great memories!'])}`, story: `${full}, been in the family`, arty: `${full}. ${pick(['Dusk.', 'Quiet.', 'Alone.'])}`}[W.say] || full;
  if (l.nr && !/run/i.test(S.title)) S.title += W.say === 'lower' || W.say === 'typo' ? ' (dosent run)' : ' (not running)';
}
// A word typed in a hurry: two letters of the longest one change places
function mkSlip(s, rnd) { const w = s.split(' '), i = w.reduce((m, q, j) => q.length > w[m].length ? j : m, 0), q = w[i]; if (q.length < 4 || /\d/.test(q)) return s; const k = 1 + Math.floor(rnd() * (q.length - 2)); w[i] = q[k] === q[k + 1] ? q.slice(0, k) + q.slice(k + 1) : q.slice(0, k) + q[k + 1] + q[k] + q.slice(k + 2); return w.join(' '); }
