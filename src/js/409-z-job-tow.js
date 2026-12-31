/* ---------- Story mode: towing for Ray ----------
   Ray Lomax has more calls than flatbeds, and passes some on (2026-12-30; the user chose "use your own truck"). Take a call
   from the job board, drive there with your own truck and car trailer, winch the car on, take it to Bill's, to Lomax Towing
   or to its owner's driveway, and unload it by the orange square. You keep the pay.

   The call you are on is CAREER.work.tow:
     spot, dest       where the car stands (JT_ROAD, or a place of S3_MEETS), and where it goes ('bills', 'mtow', or S3_MEETS)
     car              the customer's car. It lives only here, never in CAREER.cars, so it takes no garage space and can't be
                      kept, sold, stripped, raced or counted. Its uid is always 'tow': hlCar (409-trailer.js) finds it by that,
                      and the trailer then carries it like any other
     kind, who, pay, until, cond (100: not a scratch from you), on (it is on the trailer), p (where the trailer last was)
   It stays on the trailer and out on the road: a trailer with somebody's car on it never jumps anywhere (jtStay), and there
   is no fast travel with it (jtBlock). The board's distances come from a table, since the computer can ask before the world
   has been built.
   The table: miles and seconds by road to Bill's, to Lomax Towing, to Maple Grove and to Willow Bend (netRoute's own). */
const JT_ROAD = {   // spots along the county roads: straight, level, clear both sides, and away from the junctions. steep: the way there climbs a dirt hill of 12% or more, too much for a two-wheel-drive truck and a trailer in the snow. (No spots by way of the forest or the motocross park: their hills stop a small truck in the dry too)
  a1: {x: 3998, y: 4729, at: 'the road from Willow Bend to the Beltway', T: [0.3, 22, 3.8, 337, 1.6, 165, 0.7, 102]},
  a2: {x: 4289, y: 5275, at: 'the lower road from Willow Bend to the Beltway', T: [0.4, 36, 3.9, 336, 1.6, 163, 1.1, 142]},
  a3: {steep: 1, x: 3312, y: 3629, at: 'the pass road, north of Willow Bend', T: [1.4, 156, 4.5, 426, 2.3, 253, 1, 114]},
  a4: {steep: 1, x: 3286, y: 2704, at: 'the pass road, up in the foothills', T: [2, 203, 5.1, 472, 2.9, 300, 1.6, 161]},
  a5: {x: 5543, y: 4065, at: 'the valley road, north of the Beltway', T: [1.1, 78, 2.9, 283, 1.1, 134, 2.1, 202]},
  a6: {x: 5463, y: 3079, at: 'the valley road, on the way to the forest', T: [1.7, 128, 3.7, 331, 1.7, 184, 2.7, 252]},
  a7: {x: 8432, y: 5132, at: 'the airfield road, east of the mall', T: [3, 273, 0.5, 42, 3, 329, 4, 397]},
  a8: {x: 8648, y: 5464, at: 'the drag strip road', T: [3.1, 254, 1.7, 231, 3.1, 309, 4.1, 377]},
  a9: {x: 7609, y: 6547, at: 'the speedway road', T: [3.2, 203, 2.4, 252, 3.2, 259, 4.2, 327]},
  b1: {x: 8951, y: 4095, at: 'the road up to Old Notch', T: [4.3, 360, 0.9, 83, 4.3, 415, 5.2, 483]},
  b2: {x: 2598, y: 5611, at: 'the farm road, southwest of Willow Bend', T: [1.6, 124, 5, 425, 2.8, 252, 0.9, 81]},
  b3: {steep: 1, x: 3744, y: 3829, at: 'the quarry road', T: [1.2, 119, 4.1, 388, 1.9, 215, 1.1, 129]},
  b5: {x: 6983, y: 7673, at: 'the canyon road', T: [3.2, 204, 3, 289, 3.5, 286, 4.2, 328]},
  b6: {x: 4049, y: 6433, at: 'the bayou road', T: [1.4, 94, 4.8, 394, 1.6, 176, 2.3, 218]},
  b7: {x: 7238, y: 5070, at: 'the Beltway, by the mall exit', T: [2.1, 128, 1.5, 187, 2.1, 184, 3.1, 252]},
  b8: {x: 5713, y: 5059, at: 'the road from Maple Grove to Downtown', T: [1.3, 130, 2.9, 325, 0.5, 76, 2.2, 253]},
  b9: {x: 11089, y: 4795, at: 'the road into Midnight City', T: [4.9, 446, 1.4, 131, 4.9, 502, 5.9, 570]},
  c1: {x: 10724, y: 6024, at: 'the road to the motorsport park', T: [5, 432, 4.1, 383, 5, 488, 6, 556]},
  c3: {x: 5640, y: 7341, at: 'the south side of the Beltway', T: [2.2, 137, 3.6, 314, 2.5, 219, 3.2, 261]},
  c4: {x: 4552, y: 5732, at: 'the west side of the Beltway', T: [0.6, 40, 4, 341, 1.1, 136, 1.6, 164]},
  c5: {x: 3789, y: 7128, at: 'the badlands road', T: [1.9, 129, 4.8, 400, 2.2, 211, 2.9, 253]},
};
const JT_MEET = {   // the same for the driveways and lots of S3_MEETS (the yards have people of their own)
  mall1: [2.6, 195, 0.9, 120, 2.6, 251, 3.6, 319], mall2: [2.7, 209, 1.2, 186, 2.7, 264, 3.6, 332],
  'mg:143 Maple St': [1.1, 109, 3.3, 337, 0.2, 40, 2.1, 232], 'mg:513 Maple St': [1, 83, 3.2, 312, 0.4, 65, 1.9, 207], 'mg:581 Oak St': [1.1, 104, 3.3, 332, 0.4, 59, 2, 228],
  'mg:117 Elm St': [1.3, 135, 3.5, 363, 0.1, 20, 2.2, 259], 'mg:144 Birch St': [1.3, 143, 3.5, 371, 0.1, 15, 2.3, 266], 'mg:133 Pine St': [1.5, 145, 3.7, 389, 0.2, 30, 2.5, 269],
  'mg:541 Pine St': [1.3, 146, 3.6, 374, 0.4, 58, 2.3, 270], 'mg:163 4th Ave': [1, 94, 3.2, 322, 0.3, 49, 2, 218],
  'wb:119 Willow Bend Dr': [0.9, 109, 4.4, 424, 2.2, 252, 0.2, 35], 'wb:766 Willow Bend Dr': [0.6, 67, 4.2, 382, 1.9, 209, 0.4, 57], 'wb:269 Heron Way': [1, 124, 4.5, 439, 2.3, 266, 0.1, 15],
  'wb:615 Heron Way': [0.8, 92, 4.3, 407, 2.1, 234, 0.2, 32], 'wb:907 Aspen Ct': [0.6, 72, 4.2, 388, 2, 215, 0.5, 87], 'wb:219 Cedar Knoll Ct': [1.1, 141, 4.6, 456, 2.4, 283, 0.2, 27]
};
const JT_FAR = 9;   // m from the trailer's tail that the cable reaches past the usual 11 for these: nobody backs up to an inch on a shoulder
const JT = {left: null, sayT: 0};   // (left: the car you just dropped, standing there until you drive off)
const jtRow = id => (JT_ROAD[id] || {}).T || JT_MEET[id];
const jtGo = (spot, dest) => { const T = jtRow(spot), i = dest === 'bills' ? 0 : dest === 'mtow' ? 2 : dest.startsWith('mg:') ? 4 : 6; return {mi: T[i], s: T[i + 1]}; };
const jtAt = id => id === 'bills' ? "Bill's Garage" : id === 'mtow' ? 'Lomax Towing' : JT_ROAD[id] ? JT_ROAD[id].at : S3_MEETS[id].at;
const jtMi = mi => UNITS === 'kmh' ? `${(mi * 1.609).toFixed(1)} km` : `${mi.toFixed(1)} mi`;
const jtOn = () => { const W = SM3.on && CAREER && CAREER.work; return W && W.tow || null; };
const jtCar = uid => { const A = uid === 'tow' && jtOn(); return A ? A.car : null; };   // (for hlCar)
const jtHeld = () => { const A = jtOn(); return A && A.on ? A : null; };   // (their car is on your trailer)

// ---- Who calls
const JT_FOLK = [
  {name: 'Elena Voss', shirt: '#2f6f8f', pants: '#2a3550', skin: '#e8b890', hair: '#3a2416', tall: 1.67}, {name: 'Curtis Bell', shirt: '#c8b89a', pants: '#3a4a5a', skin: '#7a4f30', hair: '#1b1b1b', tall: 1.83},
  {name: 'June Park', shirt: '#b8322a', pants: '#1b1b1b', skin: '#f0c8a0', hair: '#1b1b1b', tall: 1.61}, {name: 'Hal Dempsey', shirt: '#4a6a3a', pants: '#5a4a3a', skin: '#f0c8a0', hair: '#c9c4ba', hat: '#5a4a30', tall: 1.76},
  {name: 'Rosa Vega', shirt: '#e0a43a', pants: '#2a3550', skin: '#b07a50', hair: '#1b1b1b', tall: 1.63}, {name: 'Devin Cole', shirt: '#6a6f76', pants: '#1b1b1b', skin: '#7a4f30', hair: '#1b1b1b', hat: '#8e2a22', tall: 1.8},
  {name: 'Grace Lin', shirt: '#e8e4da', pants: '#3a4a5a', skin: '#f0c8a0', hair: '#2a1d14', tall: 1.58}, {name: 'Pete Novak', shirt: '#2a3550', pants: '#7a7468', skin: '#e8b890', hair: '#7a3018', tall: 1.85}
];
// What happened. mul: on the pay, for the trouble; lat: how far off the road's edge it is
const JT_KINDS = {
  dead: {name: "won't start", mul: 1, say: ['"It was fine last night. Now it just sits there."', '"I turned the key and it said no. Can you take it?"', '"Third time this month. This time it\'s going to somebody who knows."'], got: '"Thank you. I never want to hear that click again."'},
  broke: {name: 'broke down', mul: 1.05, lat: 1.55, say: ['"It coughed twice and rolled to a stop. I pushed it off the road myself."', '"There was a smell, then a noise, then no more noise."', '"The needle went all the way to H. Is H bad?"'], got: '"You\'re a lifesaver. Mind the paint."'},
  crash: {name: 'crashed', mul: 1.2, lat: 2.3, say: ['"I\'m all right. The car isn\'t. A deer, would you believe."', '"I looked down for one second. One."', '"Nobody\'s hurt. It won\'t roll straight, so go easy with it."'], got: '"Go easy with it. It\'s had enough for one day."'},
  slid: {name: 'slid off the road', mul: 1.3, lat: 4.2, say: ['"The road went left. I didn\'t."', '"All-season tires, they said. Which season?"', '"I was doing twenty! Well. Thirty."'], got: '"Straight and slow, please. I\'ve seen enough of the scenery."'}
};
// Two who keep calling. at: where; every: how many days apart; the lines go in order, one a call, and the last one stays
const JT_REG = {
  pruitt: {name: 'Mrs. Pruitt', shirt: '#8a6ab0', pants: '#6a6058', skin: '#f0c8a0', hair: '#e8e4da', tall: 1.55, first: 2, every: 7, spot: 'wb:907 Aspen Ct', kind: 'dead', dest: 'bills', car: {id: 'corolla68', year: 1968, paint: '#cfe0d8', miles: 41200},
    say: ['"You\'re not Raymond. No matter. It won\'t start, dear, and I have church on Sunday."', '"It\'s you again! It started on Tuesday and I was so pleased I told everyone. Now look."', '"I bought it new. My husband said, get the Ford. He never let it go, and neither did I."',
      '"I baked. It\'s on the seat, wrapped in foil. The seat belt is for the pie."', '"My grandson says I should sell it. I said I should sell him."', '"William always says it will go another year. He\'s said it since 1986."'],
    done: ['Mrs. Pruitt calls Bill to ask if you eat enough.', 'Bill has a hook on the wall just for her keys.', 'Bill, quietly: "I set the points and don\'t charge her. Don\'t tell anyone."', 'The pie was peach. Bill took the bigger half.', 'Bill: "That car will outlive me. She will too."', 'Bill: "Another year, easy."']},
  tyler: {name: 'Tyler', shirt: '#1b1b1b', pants: '#2a3550', skin: '#e8b890', hair: '#c8a060', hat: '#c4302b', tall: 1.79, first: 4, every: 8, spots: ['a3', 'b3', 'a5', 'b2', 'c4'], kind: 'slid', dest: 'mg:541 Pine St', car: {id: 'ae86', year: 1985, paint: '#e8e4da', miles: 163000},
    say: ['"Okay, so, it was going great until it wasn\'t."', '"Don\'t tell my mom. She thinks I\'m at the library."', '"In the video he did it one-handed. ONE-handed."', '"I made it through the first corner this time! This is the second corner."', '"I got new tires for it! They were used. New to me."', '"I went to the drift park, like you said. This was on the way home."'],
    done: ['Tyler\'s mother is standing in the driveway. You leave quickly.', 'Tyler: "She found the library card. It\'s still in the wrapper."', 'Tyler: "What if I used TWO hands?"', 'Tyler: "That\'s one more corner than last time."', 'Tyler: "Where did you learn? Nobody? Same!"', 'Tyler\'s mother gives you a thermos of coffee. "I know. Believe me, I know."']}
};
const JT_RAY = {
  take: ['Ray: "Bless you. My guy\'s on his lunch. He\'s been on it since Monday."', 'Ray: "You haul it, you keep it. The money, I mean. Not the car."', 'Ray: "Two straps in front, two in back, and don\'t brake like you\'re mad at somebody."', 'Ray: "Swing wide, go slow, look sorry for them. That\'s the whole business."'],
  snow: ['Ray: "Snow! I love snow. Snow put my kids through school."', 'Ray: "Every ditch in the county has a car in it. Take your pick."'],
  nice: ['Ray: "That one\'s worth more than my house. Don\'t make me say it twice."', 'Ray: "No joyrides, no photos on the hood, no nothing. Winch, strap, drive."'],
  clean: ['Ray: "Not a mark on it. You want a job? Wait, you have one."', 'Ray: "They called to say thanks. Nobody calls to say thanks."', 'Ray: "Clean work. Don\'t get too good, I\'ve got a business to run."'],
  bent: ['Ray: "It was broken when you got it. It wasn\'t THAT broken."', 'Ray: "I told them it was like that already. Next time make it true."'],
  lost: 'Ray sent his own flatbed for'
};

// ---- The day's calls
// A model line first, then one of it: there are a dozen Corollas, and one of nearly everything else
function jtPick(L, rnd) { const G = {}; for (const r of L) { const k = r.id.replace(/[^a-z].*/, ''); (G[k] = G[k] || []).push(r); } const g = Object.values(G), a = g[Math.floor(rnd() * g.length)]; return a[Math.floor(rnd() * a.length)]; }
const jtPool = () => jtPool.L || (jtPool.L = ROSTER.filter(r => dcCan(r) && r.id !== 'billtruck' && !hlCap(r.body) || r.id === 's1098'));
function jtMakeCar(r, rnd, kind, fix) {
  const nice = r.price >= 45000, yrs = r.years || [r.year, r.year], pick = a => a[Math.floor(rnd() * a.length)];
  const c = {uid: 'tow', at: 'tow', id: r.id, year: yrs[0] + Math.floor(rnd() * (yrs[1] - yrs[0] + 1)), engine: Math.round(35 + rnd() * 45), body: kind === 'crash' ? Math.round(18 + rnd() * 30) : nice ? 96 : Math.round(80 + rnd() * 15), rust: nice ? 0 : Math.round(rnd() * 28), oil: 50,
    miles: Math.round((nice ? 12 + rnd() * 40 : 60 + rnd() * 140) * 1000), paint: rnd() < 0.4 && !nice ? pick(PAINTS.filter(q => q[1]))[1] : null, parts: {fi: 'none'}, partsSpent: 0, wear: Math.floor(rnd() * 90000)};
  if (fix) Object.assign(c, fix);
  if (kind === 'crash') inspectDents(c, rnd);
  return c;
}
// What it pays. Towing is meant to come out a bit better than a good evening of Gino's: about $5 for every second at the
// wheel, more of it with the car on, and more again for a heavy one, a ditch, snow, or something you'd rather not scratch
function jtPay(c, wx) {
  const out = jtGo(c.spot, 'bills'), back = jtGo(c.spot, c.dest), m = CARS[rosterOf(c.car).body].mass;
  return jbRound((220 + 3 * out.s + 5 * back.s) * (1 + 0.2 * clamp((m - 1000) / 1200, 0, 1)) * JT_KINDS[c.kind].mul * (wx === 'snow' ? 1.15 : 1) * (c.nice ? 1.2 : 1));
}
const jtMin = c => (jtGo(c.spot, 'bills').s + jtGo(c.spot, c.dest).s + 75) / 60;   // (minutes at the wheel, starting from Bill's or your unit)
function jtRoll(day) {
  const rnd = seeded(day * 9176 + 77), pick = a => a[Math.floor(rnd() * a.length)], wx = wxPlan(day).kind, W = CAREER.work, out = [];
  // places somebody is already using: today's sellers and your own cars waiting for a tow
  const used = new Set(((CAREER.market && CAREER.market.list) || []).filter(l => l.ad).map(l => l.ad.spot).concat(dcWaiting().map(c => c.spot)));
  if (W.tow) { used.add(W.tow.spot); used.add(W.tow.dest); }
  const folk = JT_FOLK.map((_, i) => i), who = () => folk.splice(Math.floor(rnd() * folk.length), 1)[0];
  const add = c => { c.id = `d${day}t${out.length}`; c.pay = jtPay(c, wx); used.add(c.spot); if (S3_MEETS[c.dest]) used.add(c.dest); out.push(c); };
  const snowy = wx === 'snow', roads = Object.keys(JT_ROAD).filter(k => !(snowy && JT_ROAD[k].steep)), doors = Object.keys(JT_MEET);
  for (const k in JT_REG) {   // the regulars, on their days (Tyler sooner if the roads are bad)
    const R = JT_REG[k], q = W.reg[k] || (W.reg[k] = {n: 0, day: 0}), wait = q.day ? q.day + (q.no ? 6 : R.every) - (k === 'tyler' && !q.no && wx !== 'clear' && wx !== 'cloud' ? 3 : 0) : R.first; if (day < wait || W.tow && W.tow.reg === k) continue;
    const spot = R.spot || pick(R.spots.filter(q => !(snowy && JT_ROAD[q].steep))); if (used.has(spot) || used.has(R.dest)) continue;
    q.day = day; q.no = 1;   // (no: nobody has come yet, so they ring again in six days)
    add({kind: R.kind, spot, dest: R.dest, reg: k, car: jtMakeCar(ROSTER.find(r => r.id === R.car.id), rnd, R.kind, R.car)});
  }
  const n = (wx === 'snow' ? 4 : wx === 'rain' ? 3 : 2) + (rnd() < 0.35 ? 1 : 0), pool = jtPool();
  for (let i = 0; i < n; i++) {
    const easy = i === 0, roll = rnd();   // (the first is close by and light, so any truck with a hitch has something to do)
    const kind = wx === 'snow' ? (roll < 0.65 ? 'slid' : roll < 0.8 ? 'crash' : 'dead') : wx === 'rain' ? (roll < 0.35 ? 'slid' : roll < 0.6 ? 'crash' : roll < 0.8 ? 'broke' : 'dead') : (roll < 0.45 ? 'broke' : roll < 0.78 ? 'dead' : 'crash');
    const at = (kind === 'dead' ? doors : roads).filter(k => !used.has(k) && (easy ? jtRow(k)[1] < 160 : Math.min(jtMin({spot: k, dest: 'bills'}), jtMin({spot: k, dest: 'mtow'})) < 10.5)); if (!at.length) continue;   // (fit, below: no trip over about ten minutes)
    const spot = pick(at), nice = !easy && rnd() < 0.16, cars = pool.filter(r => (nice ? r.price >= 45000 : r.price < 30000) && !out.some(c => c.car.id === r.id) && (!easy || CARS[r.body].mass <= 1100));
    // where to: Bill's, Ray's yard, or home. A driveway call goes to somebody who can fix it
    const fit = k => jtMin({spot, dest: k}) < 10.5, homes = doors.filter(k => !k.startsWith('mall') && !used.has(k) && fit(k)), h = rnd(), far = !fit('bills'), dest = far ? 'mtow' : easy ? (h < 0.6 || !homes.length ? 'bills' : pick(homes.filter(k => jtGo(spot, k).s < 200).concat('bills'))) : kind === 'dead' ? (h < 0.65 || !fit('mtow') ? 'bills' : 'mtow') : h < 0.4 ? 'bills' : h < 0.62 && fit('mtow') ? 'mtow' : homes.length ? pick(homes) : 'bills';
    const c = {kind, spot, dest, who: who(), line: Math.floor(rnd() * 3), side: rnd() < 0.5 ? 1 : -1, car: jtMakeCar(jtPick(cars, rnd), rnd, kind)}; if (nice) c.nice = 1;
    add(c);
  }
  return out;
}
const jtWho = c => c.reg ? JT_REG[c.reg] : JT_FOLK[c.who] || JT_FOLK[0], jtFirst = c => c.reg ? jtWho(c).name : jtWho(c).name.split(' ')[0];
const jtRegLine = (c, key) => { const L = JT_REG[c.reg][key]; return L[Math.min(L.length - 1, ((CAREER.work.reg[c.reg] || {}).n || 0))]; };
const jtSay = c => c.reg ? jtRegLine(c, 'say') : JT_KINDS[c.kind].say[c.line || 0];
const jtSpots = () => { const W = SM3.on && CAREER && CAREER.work; if (!W) return []; return (W.day === CAREER.day && W.list.tow || []).concat(W.tow || []).flatMap(c => [c.spot, c.dest]); };   // (so no seller stands there too: s3Ads)
// Why you can't take it: no truck, too heavy, no money for a trailer
function jtWhy(c) {
  const kg = hlKg(c.car), T = jbTrucks(), best = T[0], cap = hlLimit(best);
  if (jtOn()) return 'One call at a time.';
  if (!best) return `You need a truck that pulls ${hlLb(kg)}, like a ${jbTruckFor(kg)}.`;
  if (cap < kg) return `Too heavy: ${hlOver(kg, cap)} with the trailer, and your ${rosterOf(best).name} pulls ${hlLb(cap)}.${hlPackHint(best, kg) || ` A ${jbTruckFor(kg)} would do it.`}`;
  if (!CAREER.hauler && CAREER.money < HL_RENT) return `You need a trailer, and the rent is ${fmt$(HL_RENT)} a day.`;
  return '';
}
const jtTime = c => `about ${Math.round(jtMin(c))} min at the wheel: ${jtMi(jtGo(c.spot, 'bills').mi)} out, ${jtMi(jtGo(c.spot, c.dest).mi)} with it on`;
const jtWord = c => c.reg || !c.nice ? '' : ' <b class="jb-nice">Handle with care</b>';
jobKind({
  id: 'tow', name: "Ray's towing calls", icon: 'R', order: 10, truck: true,
  intro: () => `Ray Lomax passes on the calls his flatbed can't get to. Bring your own truck and a car trailer (${CAREER.hauler ? CAREER.hauler.own ? 'you own one' : 'you have one on rent' : `${fmt$(HL_RENT)} a day at Cedar Self Storage or Lomax Towing`}), and the pay is yours. Less if you bend their car.`,
  roll: jtRoll,
  rows: L => L.filter(c => !c.gone).map(c => ({id: c.id, title: `${carTitle(c.car)}${jtWord(c)}`, said: `${jtFirst(c)}'s car ${JT_KINDS[c.kind].name}.`, pay: fmt$(c.pay), place: `${jtCap(jtAt(c.spot))}, to ${jtAt(c.dest)}`,
    time: jtTime(c), needs: `a truck that pulls ${hlLb(hlKg(c.car))} (car and trailer), and a car trailer`, why: jtWhy(c), btn: 'Take the call'})),
  take(id) {
    const c = (jbWork().list.tow || []).find(q => q.id === id); if (!c || c.gone || jtWhy(c)) return '';
    c.gone = 1; const A = CAREER.work.tow = Object.assign({}, c, {until: CAREER.day + 1, cond: 100, on: false}); delete A.gone; JT.left = null;
    const say = s3Pick(c.nice ? JT_RAY.nice : wxPlan(CAREER.day).kind === 'snow' ? JT_RAY.snow : JT_RAY.take);
    return `${say} ${jtFirst(c)} is waiting on ${jtAt(c.spot).replace(/^(\d)/, 'the driveway at $1')}. It is on your map when you drive out${CAREER.hauler ? '' : ', but rent a trailer first: they have them right here at Cedar Self Storage'}.`;
  },
  active() {
    const A = jtOn(); if (!A) return null;
    const btn = (k, t, off) => `<button class="cr-btn ghost" data-pc="jb-${k}" data-kind="tow"${off ? ' disabled' : ''}>${off || t}</button>`, fee = jtRayFee(A);
    return {id: A.id, title: `Ray: ${carTitle(A.car)}`, said: jtSay(A), pay: fmt$(jtDue(A)), place: A.on ? `on your trailer, to ${jtAt(A.dest)}` : `${jtCap(jtAt(A.spot))}, to ${jtAt(A.dest)}`, time: `by ${jbDeadline(A.until)}`,
      state: A.on ? `${Math.round(A.cond)}% as you found it` : 'waiting for you', needs: A.on ? '' : `a truck that pulls ${hlLb(hlKg(A.car))}, and a car trailer`,
      html: `<div class="cr-row"><span class="jb-why">${A.on ? `Ray can come and get it off your trailer for ${fmt$(fee)}.` : ''}</span>${A.on ? btn('ray', `Have Ray take it · ${fmt$(fee)}`, CAREER.money < fee ? `Need ${fmt$(fee - CAREER.money)} more` : '') : btn('drop', 'Give the call back')}</div>`};
  },
  press(k) {
    const A = jtOn(); if (!A) return '';
    if (k === 'drop' && !A.on) { jtEnd(); return `Ray: "No problem. I'll send my guy. He's nearly done with his lunch."`; }
    if (k === 'ray' && A.on && CAREER.money >= jtRayFee(A)) { CAREER.money -= jtRayFee(A); jtEnd(); return `Ray winches the ${rosterOf(A.car).name} onto his flatbed. "Happens to everyone. Mostly to you."`; }
    return '';
  },
  day(notes) {
    const A = jtOn(); if (!A || CAREER.day <= A.until) return;
    if (!A.on) { notes.push(`${JT_RAY.lost} ${jtFirst(A)}'s ${rosterOf(A.car).name}: the call is gone.`); jtEnd(); }
    else if (CAREER.day > A.until + 3) { notes.push(`Ray came and took ${jtFirst(A)}'s ${rosterOf(A.car).name} off your trailer. No pay for that one.`); jtEnd(); }
    else notes.push(`${jtFirst(A)}'s ${rosterOf(A.car).name} is still on your trailer, and late. It pays ${fmt$(jtDue(A))} now.`);
  }
});
const jtCap = s => s.charAt(0).toUpperCase() + s.slice(1);
const jtRayFee = A => 150;
// What it pays now: a quarter less for each day late, and less for what you did to the car. Past 97% nobody can see it
const jtBent = A => A.cond >= 97 ? 1 : 0.25 + 0.7 * A.cond / 100;
const jtDue = A => jbRound(A.pay * jtBent(A) * Math.max(0.25, 1 - 0.25 * Math.max(0, CAREER.day - A.until)));
function jtEnd() {   // the call is over, one way or the other
  const T = CAREER.hauler; if (T && T.load === 'tow') { T.load = null; T.flip = false; }
  CAREER.work.tow = null; if (WORLD) { WORLD.jtP = null; if (WORLD.hlWait) delete WORLD.hlWait.tow; }
  if (HL.win && HL.win.o.car.uid === 'tow') HL.win = null;
  if (typeof WM === 'object' && WM.way && WM.way.job) clearWaypoint();
  if (MAP_KIND === 'world' && S.trk) hlApply();
}

// ---- Out in the world
// Where the car stands, and where it goes: {x, y, h}. A spot on a road is laid against the road's own middle there
function jtPose(id, f, c) {
  const J = JT_ROAD[id];
  if (J) {
    const n = netAt(J.x, J.y), K = JT_KINDS[c.kind], s = c.side || 1, lat = n.e.o.rw + (K.lat || 1.5) + f.w - 0.9, turn = c.kind === 'slid' ? 0.55 : c.kind === 'crash' ? 0.25 : 0, h = Math.atan2(n.dy, n.dx) + (s < 0 ? Math.PI : 0) + turn;
    return {x: n.x - n.dy * lat * s, y: n.y + n.dx * lat * s, h};
  }
  if (id === 'bills' || id === 'mtow') { const P = (s3PadsOf() || []).find(q => q.id === id); if (!P) return null; const [x, y] = s3World(P, id === 'bills' ? -16.5 : -10, P.v0 + (id === 'bills' ? 9 : 11)); return {x, y, h: Math.atan2(-P.hx, P.hy)}; }
  return s3MeetPlace(id, f);
}
function jtPlaces() {   // {o: the car standing there (null once it is on the trailer), to: where it goes, ped}: worked out once for each call and world
  const A = jtOn(); if (!A || !WORLD || !WORLD.pads || MAP_KIND !== 'world') return null;
  const Q = WORLD.jtP; if (Q && Q.id === A.id) return Q;
  const body = rosterOf(A.car).body, f = wkFoot(body), p = jtPose(A.spot, f, A), t = jtPose(A.dest, f, A); if (!p || !t) return null;
  const stand = q => ({car: A.car, job: true, body, x: q.x, y: q.y, h: q.h, hx: Math.cos(q.h), hy: Math.sin(q.h), u0: f.u0, u1: f.u1, w: f.w});
  // its driver: beside it, on the side away from the road if there is room
  let who = null; const W = f.w + 1.1;
  for (const [u, v] of [[f.u1 - 0.8, (A.side || 1) * W], [f.u0 + 0.6, (A.side || 1) * W], [f.u1 - 0.8, -W], [f.u1 + 1.3, 0.6]]) { const x = p.x + Math.cos(p.h) * u - Math.sin(p.h) * v, y = p.y + Math.sin(p.h) * u + Math.cos(p.h) * v; if (!who || s3MeetFree(x, y)) { who = {x, y}; if (s3MeetFree(x, y)) break; } }
  return (WORLD.jtP = {id: A.id, o: stand(p), to: stand(t), ped: Object.assign({ph: 0, stop: 1, cheer: 0, pants: '#2a3550', hat: null}, jtWho(A), {x: who.x, y: who.y, h: p.h})});
}
const jtWait = () => { const A = jtOn(), P = A && !A.on && jtPlaces(); return P ? P.o : null; };   // (for hlWaits)
const jtNear = (q, m) => { const me = WK.on ? WK : S; return Math.abs(q.x - me.x) < m && Math.abs(q.y - me.y) < m; };
function jtWay() {   // the way there, unless you marked somewhere yourself
  const A = jtOn(), P = A && jtPlaces(); if (!P || WM.way && !WM.way.job) return;
  const q = A.on ? P.to : P.o, w = setWaypoint(q.x, q.y, A.on ? `${jtCap(jtAt(A.dest).replace(/,.*/, ''))}: unload here` : `${jtFirst(A)}'s ${rosterOf(A.car).name}`); if (w) w.job = true;
}
// The winch is done (from hlFrame): their car is on
function jtLoaded() {
  const A = jtOn(); if (!A) return; A.on = true; jtKeepPose(); jtWay(); careerSave();
  log(`${A.reg ? '' : JT_KINDS[A.kind].got + ' '}The ${rosterOf(A.car).name} is on. Take it to ${jtAt(A.dest)}, and take it easy: leave room to stop.`, 'ok');
}
// The square to unload by: close enough with the trailer's tail
function jtDropAt() {
  const A = jtHeld(), T = A && hlOn(), P = T && T.load === 'tow' && !HL.win && jtPlaces(), p = P && hlPose(); if (!p) return null;
  const [x, y] = hlDir(p, HL_TAIL), [mx, my] = hlDir(p, -3), d = Math.min(Math.hypot(P.to.x - x, P.to.y - y), Math.hypot(P.to.x - mx, P.to.y - my)); return d < 17 ? P : null;
}
function jtUnload() {
  const P = jtDropAt(); if (!P || copsSayNo()) return;
  HL.win = {out: true, o: P.to, t: HL_WINCH, tick: 0, flip: hlT().flip}; S.v = 0; log(`Rolling the ${rosterOf(P.to.car).name} off. Stay where you are.`);
}
function jtRoll2(dt) {   // (from hlFrame) the winch paying out: the same way it went on, backward
  const W = HL.win, T = hlOn(); if (!T || T.load !== 'tow' || Math.abs(S.v) > 0.6) { HL.win = null; if (T) log('Hold still while it rolls off. Stop, and try again.', 'warn'); return; }
  W.t -= dt; W.tick -= dt; if (W.tick <= 0 && AU) { W.tick = 0.13; burst(0.014, 1200 + Math.random() * 400, 4, 0.12, 'bandpass'); }
  if (W.t <= 0) jtDone(W.o);
}
function jtDone(o) {
  const A = jtOn(), W = CAREER.work, pay = jtDue(A), late = CAREER.day > A.until, tip = A.cond >= 97 && !late ? jbRound(A.pay * 0.1) : 0, name = rosterOf(A.car).name;
  HL.win = null; CAREER.money += pay + tip; W.n.tow = (W.n.tow || 0) + 1;
  let say = A.cond >= 97 ? s3Pick(JT_RAY.clean) : A.cond < 80 ? s3Pick(JT_RAY.bent) : '';
  if (A.reg) { say = jtRegLine(A, 'done'); const q = W.reg[A.reg] || (W.reg[A.reg] = {n: 0, day: 0}); q.n++; q.day = CAREER.day; delete q.no; }
  jtEnd(); JT.left = Object.assign({}, o, {car: Object.assign({}, o.car, {uid: 'left'})}); careerSave(); sfx('ding');
  log(`The ${name} is off. ${fmt$(pay)}${tip ? ` and ${fmt$(tip)} on top for not leaving a mark` : ''}${A.cond < 97 ? `: ${Math.round(100 - A.cond)}% worse than you found it` : ''}${late ? ', and late' : ''}. ${say}`, A.cond < 80 ? 'warn' : 'ok');
}
// A knock (from damageBody, 080) or a sway: the car on the trailer feels it too
function jtHurt(a) {
  const A = jtHeld(), T = A && hlOn(); if (!T || T.load !== 'tow' || a <= 0.15) return;
  const was = A.cond; A.cond = Math.max(0, was - a * 1.8); A.car.body = Math.max(4, A.car.body - a);
  if (was >= 97 && A.cond < 97 || Math.floor(was / 10) !== Math.floor(A.cond / 10)) log(`${jtFirst(A)}'s ${rosterOf(A.car).name} took that too: ${Math.round(A.cond)}% as you found it. The pay is down to ${fmt$(jtDue(A))}.`, 'bad');
}
const jtKeepPose = () => { const A = jtHeld(), p = A && hlOn() && S.trk && hlPose(); if (p) { A.p = [+p.x.toFixed(2), +p.y.toFixed(2), +p.h.toFixed(4)]; delete A.home; } };
// Each step out in the world (from s3WorldStep)
function jtStep(dt) {
  if (JT.left && !jtNear(JT.left, 150)) JT.left = null;
  const A = jtOn(); if (!A || EVT !== null) return;
  JT.t = (JT.t || 0) + dt; if (JT.t < 0.5) { if (A.on && S.trk && (S.trSw || 0) > 0.2) jtHurt(dt * 3 * S.trSw); return; } JT.t = 0;
  jtKeepPose();
  const P = jtPlaces(); if (!P) return;
  if (!A.on && !A.met && jtNear(P.o, 45)) { A.met = 1; log(`${jtFirst(A)}: ${jtSay(A)} ${S.trk ? 'Stop with the trailer near the car, and press {k:enter} to winch it on.' : 'You need the trailer for this one.'}`, 'say'); }
  if (A.on && jtNear(P.to, 40) && !A.told) { A.told = 1; log(`This is it. Pull the trailer up by the orange square and press {k:enter} to unload.`); }
}
// The trailer stays out where it is, with their car on it, whenever you go somewhere without driving there: towed home, the
// title screen, a race day tow, driving another car home. Driving in through a garage's own door brings it along (A.home).
// uid: the car you are going to be in; at: where
function jtStay(uid, at) {
  const A = jtHeld(), T = CAREER.hauler; if (!A || !T || T.load !== 'tow' || !T.on) return false;
  if (A.home) { if (uid === T.on && (at || '').startsWith('v:')) { T.at = s3CarAt(hlCar(T.on)); T.on = null; delete T.hd; } return false; }
  if (!A.p || uid === T.on && at !== undefined) return false;
  Object.assign(T, {on: null, x: A.p[0], y: A.p[1], h: A.p[2]}); delete T.at; delete T.hd; return true;
}
const jtBlock = () => jtHeld() && hlOn() && hlT().load === 'tow' ? `Not with ${jtFirst(jtOn())}'s car on the trailer. It has to go by road.` : null;
jtBlock.travel = true;   // (only for fast travel: you can still wait and sleep, 409-wait.js)
addTravelBlock(jtBlock);

// ---- T at the wheel and E on foot, besides the trailer's own (from hlDrive and hlFoot): {say, run}, or null
const jtAct = () => jtDropAt() ? {say: `unload the ${rosterOf(jtOn().car).name}`, run: jtUnload} : null;
function jtFoot() {
  const P = !SM3.talk && jtPlaces(), A = jtOn(); if (!P) return null;
  if (A.on) { const p = jtDropAt() && hlPose(), [x, y] = p ? hlDir(p, -4) : [0, 0]; return p && Math.hypot(x - WK.x, y - WK.y) < 6 ? jtAct() : null; }   // (by the trailer)
  if (!jtNear(P.ped, 3)) return null;
  const d = Math.hypot(P.ped.x - WK.x, P.ped.y - WK.y); return d < 2.6 && Math.abs(wrapA(Math.atan2(P.ped.y - WK.y, P.ped.x - WK.x) - WK.yaw)) < 0.8 ? {say: `talk to ${jtFirst(A)}`, run: jtTalk} : null;
}
function jtTalk() {
  if (copsSayNo()) return; const A = jtOn(); if (!A || A.on) return;
  const kg = hlKg(A.car), T = hlOn(), why = !T ? 'Bring your truck with a car trailer on the back. They rent at Cedar Self Storage and at Lomax Towing.' : T.load ? 'There is a car on your trailer already.' : hlWeak(CAREER_CAR, A.car) || 'Get the back of the trailer close to the car, then press {k:enter} at the wheel, or E by the car.';
  s3MeetOpen(jtWho(A).name, `<p style="font-style:italic">${jtSay(A)}</p><p><b>${carTitle(A.car)}</b>, to ${jtAt(A.dest)} by ${jbDeadline(A.until)}. ${fmt$(jtDue(A))}, less if you bend it. With the trailer it is ${hlLb(kg)}.</p><p>${kt(why)}</p>
    <div class="cr-row" style="justify-content:flex-start"><button type="button" class="cr-btn ghost" data-s3mt="jt-drop">Give the call back to Ray</button></div>`, "I'm on it", s3MeetClose);
  $('overlay').querySelector('.lbl').textContent = "Ray's towing";
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3mt="jt-drop"]'); if (!b || !SM3.on || !SM3.talk) return;
  s3MeetClose(); const A = jtOn(); if (!A || A.on || copsSayNo()) return;
  log(`${jtFirst(A)} calls Ray again. Ray: "I'll send my guy."`); jtEnd(); careerSave();
});

// ---- Drawing: the driver, a marker over the car, the square to unload by (from hlDraw; the car itself is one of hlWaits)
function jtDraw(items, dist, car) {
  const L = JT.left; if (L) car(L.car, L.x, L.y, L.h, null);
  const A = jtOn(), P = A && jtPlaces(); if (!P) return;
  const q = A.on ? P.to : P.o, d = dist(q.x, q.y); if (d > (LOWG() ? 240 : 380)) return;
  const post = (z, a, b, c) => { const cp = {x: q.x, y: q.y, hx: q.hx, hy: q.hy}; drawBox(cp, -0.07, 0.07, -0.07, 0.07, z, z + 4, '#d9d4c6', '#e8e4da', '#c4beb0', null); drawBox(cp, -0.6, 0.6, -0.6, 0.6, z + 4, z + 5.4, a, b, c, null); };
  if (d > 20) glcItem(items, d - 0.5, q.x, q.y, () => post(A.on ? 1.2 : 3.2, '#e07a2a', '#f09a4a', '#b85a1a'));
  if (A.on) { glcItem(items, d + 0.5, q.x, q.y, () => { const cp = {x: q.x, y: q.y, hx: q.hx, hy: q.hy}, a = q.u0 - 0.5, b = q.u1 + 0.5, w = q.w + 0.45, bar = (u0, u1, v0, v1) => drawBox(cp, u0, u1, v0, v1, 0.01, 0.05, '#e07a2a', '#f09a4a', '#b85a1a', null); bar(a, b, -w, -w + 0.16); bar(a, b, w - 0.16, w); bar(a, a + 0.16, -w, w); bar(b - 0.16, b, -w, w); }); return; }
  if (d > 130) return;
  if (A.kind !== 'dead') glcItem(items, d - 0.3, q.x, q.y, () => { for (const [u, v] of [[q.u0 - 5, 0.2], [q.u0 - 9, -0.4]]) { const cp = {x: q.x + q.hx * u - q.hy * v, y: q.y + q.hy * u + q.hx * v, hx: q.hx, hy: q.hy}; drawBox(cp, -0.16, 0.16, -0.16, 0.16, 0, 0.04, '#2a2c2f', '#33363a', '#2a2c2f', null); drawBox(cp, -0.1, 0.1, -0.1, 0.1, 0.04, 0.4, '#e2652a', '#f0ede4', '#c9541f', null); drawBox(cp, -0.05, 0.05, -0.05, 0.05, 0.4, 0.62, '#f0ede4', '#e2652a', '#d9d5ca', null); } });   // (cones behind it)
  const p = P.ped, me = WK.on ? WK : S; if (Math.hypot(me.x - p.x, me.y - p.y) < 16) p.h += wrapA(Math.atan2(me.y - p.y, me.x - p.x) - p.h) * 0.08;
  p.lod = d > 45; glcItem(items, dist(p.x, p.y), p.x, p.y, () => drawPed(p));
}
// On the maps (from hlMarks): the car, or where it goes
function jtMarks() {
  const A = jtOn(), P = A && jtPlaces(); if (!P) return [];
  return [A.on ? {id: 'job:to', name: `Unload the ${rosterOf(A.car).name} here`, cat: 'meet', x: P.to.x, y: P.to.y, sub: `${jtCap(jtAt(A.dest))} · ${fmt$(jtDue(A))}`, t: '$'} : {id: 'job:car', name: `${jtFirst(A)}'s ${carTitle(A.car)}`, cat: 'meet', x: P.o.x, y: P.o.y, sub: `Ray's call · ${fmt$(jtDue(A))} · by ${jbDeadline(A.until)}`, t: '$'}];
}
// The card under the minimap, in place of the story's goal, while you are on a call. Returns whether it drew
function jtHud(x1, y, size) {
  const A = jtOn(), P = A && EVT === null && jtPlaces(); if (!P) return false;
  const q = A.on ? P.to : P.o, a = wrapA(Math.atan2(q.y - S.y, q.x - S.x) - S.h), d = Math.hypot(q.x - S.x, q.y - S.y), T = CAREER.hauler;
  const head = `${A.on ? 'Tow' : 'Fetch'}: ${rosterOf(A.car).name}`, where = `${A.on ? jtCap(jtAt(A.dest)).replace(/,.*/, '') : jtFirst(A)} · ${d < 90 ? 'close by,' : jtMi(d / 1609.34)} ${Math.abs(a) < 0.6 ? 'ahead' : Math.abs(a) > 2.5 ? 'behind' : a > 0 ? 'right' : 'left'}`;
  const sub = A.on ? hlOn() ? `Car ${Math.round(A.cond)}% · ${fmt$(jtDue(A))} · ${jbDeadline(A.until)}` : 'It is on your trailer: go and hitch it' : S.trk ? `${fmt$(jtDue(A))} · ${jbDeadline(A.until)}` : T ? 'Hitch your trailer first' : 'Rent a trailer first (T on the map)';
  ctx.save(); ctx.textAlign = 'left'; const F = (b, s) => { ctx.font = b ? '700 14px "Barlow Condensed", system-ui, sans-serif' : '500 11.5px system-ui, sans-serif'; return ctx.measureText(s).width; };
  const w = Math.max(size, F(1, head) + 18, F(0, where) + 16, F(0, sub) + 16); ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(x1 - w, y, w, 56); ctx.fillStyle = HL_COL; ctx.fillRect(x1 - w, y, 3, 56);
  F(1, ''); ctx.fillStyle = '#ffc48a'; ctx.fillText(head, x1 - w + 9, y + 18); F(0, ''); ctx.fillStyle = '#e8e6e0'; ctx.fillText(where, x1 - w + 9, y + 33); ctx.fillStyle = A.on && A.cond < 97 ? '#ff9a7a' : 'rgba(232,230,224,0.8)'; ctx.fillText(sub, x1 - w + 9, y + 48); ctx.restore();
  return true;
}
