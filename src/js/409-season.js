/* ---------- The season: story mode's races, rivals and plot ---------- */
// What the story is about (2026-12-22). Uncle Bill's garage stands on land leased from Vic Dexter, who owns County
// Motors and runs the County Cup. In 1978 Vic beat Bill to the hillclimb by cutting the last hairpin, and Bill has
// lived with second place since. When you win the Fairground's Three-Wheeler Cup, Vic turns up to say the lease is not
// being renewed, and the argument ends in a bet: your season against his son Dex's. Win the County Cup and the garage
// is Bill's; lose and Vic gets the garage and the car under the cover, Bill's 1970 Corvette. The Cup is by invitation:
// it takes four trophies, and those are the four chapters before it.
//
// How it runs: S3_RACES is the ladder, chapter by chapter (S3_CHAPTERS). Each race is at a venue, one of the open
// world's own tracks (S3_VENUES), with a sign-in tent 25 m before its start line; you enter there (T) and the race
// runs at once on that track's own map (EVT -2, SM3.race). A chapter's races open one after another with a podium, and
// its trophy race has to be won. The rivals (S3_CAST) are the same people all season, each with a car of their own;
// CAREER.rivals counts how you stand against each, and most of them will put their car up in a duel (pink slips). The
// story's scenes (S3_BEATS) play after the race that earns them. s3Goal works out what comes next, for the HUD, the
// maps and the computer.

// ---- Who may race what
const s3Trike = body => !!(CARS[body] && CARS[body].shape && CARS[body].shape.trike && !CARS[body].shape.bike);   // (not the CR250R: three wheels)
const s3Four = body => { const C = CARS[body]; return !!C && !C.horse && !C.trikeTips && !C.semi && !(C.shape && (C.shape.trike || C.shape.bike)); };   // (cars and trucks: no bikes, horses or tractors)
const s3HpClass = (max, what = 'Cars') => ({rule: `${what} up to ${max} hp`, max, ok: c => !s3Dead(c) && s3Four(rosterOf(c).body) && carHp(c) <= max,
  why: c => !s3Four(rosterOf(c).body) ? 'Four wheels and a roof, please' : `Yours makes ${carHp(c)} hp: the limit is ${max}`});
const S3_CLASS = {
  trike: {rule: 'Three-wheelers only', ok: c => s3Trike(rosterOf(c).body), why: () => 'Three-wheelers only'},
  rookie: s3HpClass(150), dirt: s3HpClass(300, 'Cars and trucks'), sport: s3HpClass(400),
  open: {rule: 'Any car or truck', ok: c => !s3Dead(c) && s3Four(rosterOf(c).body), why: () => 'Four wheels and a roof, please'}
};
// The rest of a field: ordinary cars near the class's pace (no electric cars, nothing built or one of a kind)
const s3RaceField = (lo, hi, kg, extra) => r => s3Four(r.body) && !CARS[r.body].electric && r.hp >= lo && r.hp <= hi && r.kg <= kg && (!extra || extra(r));
const S3_POOL = {
  trike: r => s3Trike(r.body), rookie: s3RaceField(88, 150, 1450), sport: s3RaceField(225, 330, 1800), open: s3RaceField(300, 480, 1800),
  dirt: s3RaceField(130, 280, 1700, r => r.drive === 'AWD'),
  atc: r => r.body === 'atc110',
  near: r => { const c = CAREER_CAR, w = c ? carHp(c) / CARS[rosterOf(c).body].mass : 0.1, q = r.hp / r.kg; return s3RaceField(40, 700, 3500)(r) && q > w * 0.88 && q < w * 1.15; }   // (the drags: someone about as quick as you, pound for pound)
};

// ---- The regulars. pre: before a race; pass: going by you; passed: when you go by them; hit: when you run into them;
// won / lost: at the flag (they won, or you did)
const S3_CAST = {
  dex: {name: 'Dex', paint: '#121214', who: "Vic's son. Everything handed to him but the driving, which he learned himself.",
    pre: ['Try to keep me in sight.', "Dad's watching. So smile.", "You brought that? On purpose?"], pass: ['See ya.', 'Too slow!', 'Wave to the camera.'],
    passed: ['Lucky.', 'Enjoy it while it lasts.', 'Oh, come on!'], hit: ["Watch it! That's a County Motors car!", 'You did NOT just hit me.'], won: 'Same as always.', lost: 'That... okay. That was clean.'},
  june: {name: 'June Park', paint: '#2f6b4a', who: 'Teaches math at Maple Grove Elementary. Never brakes twice for the same corner.',
    pre: ['Slow in, fast out. Free lesson.', 'I have forty spelling tests to grade after this, so let\'s be quick.'], pass: ['Late apex!', 'Show your work!'],
    passed: ['Oh, nicely done.', 'Gold star.'], hit: ['That\'s a detention!', 'Hands to yourself!'], won: 'Nice and tidy. You\'re getting there.', lost: 'See? You were listening.'},
  hank: {name: 'Hank Boggs', paint: '#e8e4da', who: 'Retired deputy. Buys the old patrol cars at auction and never slows down for anything.',
    pre: ['Been chasing folks round this county for thirty years.', 'I know every bump out there. Hit most of them.'], pass: ['License and registration!', 'Pull over, son!'],
    passed: ['Let you off with a warning.', 'I got your plate number!'], hit: ['That\'s assaulting an officer!', 'Rubbing\'s racing!'], won: 'Case closed.', lost: 'Well, shoot. I\'d have had to let you go.'},
  rosa: {name: 'Rosa Quintero', paint: '#1f4fa3', who: 'Drives a gravel truck all week and a rally car all weekend.',
    pre: ['If you can see out the front window you\'re not trying.', 'Trust the gravel. It moves, you move.'], pass: ['Vamos!', 'Sideways is faster!'],
    passed: ['Okay! I like it!', 'Where did YOU come from?'], hit: ['Hey! I have to drive this to work!', 'Paint is cheap. Mine, I mean.'], won: 'The road moves. You have to move first.', lost: 'Ha! Now that is driving.'},
  lyle: {name: 'Professor Lyle', paint: '#8a1f2a', who: 'Taught physics for forty years. Has a graph for every corner.',
    pre: ['By my figures you finish four seconds back.', 'Friction is a budget. Do not overspend.'], pass: ['As calculated.', 'Conservation of momentum!'],
    passed: ['Curious.', 'I shall have to check my figures.'], hit: ['Newton\'s third law!', 'An inelastic collision. How vulgar.'], won: 'The numbers do not lie.', lost: 'An outlier. A very fast outlier.'}
};
const s3Who = (key, body, paint, skill = 0) => ({key, body, name: S3_CAST[key].name, paint: paint || S3_CAST[key].paint, skill});

// ---- The ladder
const S3_CHAPTERS = [
  {title: 'Three Wheels', trophy: 's3t3', name: 'Three-Wheeler Cup', cls: 'trike', text: "Bill's old ATC and the Fairground's dirt course."},
  {title: 'Four Wheels', trophy: 'rk3', name: 'Rookie Cup', cls: 'rookie', text: 'Buy a car making 150 hp or less, learn to work on it, and win at Pintail Lake Raceway.'},
  {title: 'Loose Ground', trophy: 'ds3', name: 'Fall Colors Rally', cls: 'dirt', text: 'Gravel, hills and trees. Anything up to 300 hp; four driven wheels help.'},
  {title: 'The Hill', trophy: 'hl3', name: 'Cedar Hillclimb', cls: 'sport', text: 'The race Bill lost in 1978. Up to 400 hp.'},
  {title: 'The County Cup', trophy: 'cup3', name: 'County Cup', cls: 'open', text: "Four rounds, points in each, and Bill's garage for the winner."}
];
// need: the race that opens it (a podium there; needWin: a win). purse: the win; half for second, 30% for third.
const S3_RACES = [
  {id: 's3t1', ch: 0, name: 'Fairground Sprint', map: 'dirt', laps: 2, fee: 40, prize: 250, cls: 'trike', skill: 0.64, blurb: 'Two laps of the Fairground dirt. A gentle field and a good first race.'},
  {id: 's3t2', ch: 0, name: 'Saturday Trike Heat', map: 'dirt', laps: 3, fee: 80, prize: 500, cls: 'trike', skill: 0.71, need: 's3t1', cast: [s3Who('dex', 'atc110')], blurb: 'Three laps, and Dex has borrowed a three-wheeler just to be in it.'},
  {id: 's3t3', ch: 0, name: 'Three-Wheeler Cup', map: 'dirt', laps: 4, fee: 120, prize: 1200, cls: 'trike', pool: 'atc', skill: 0.77, need: 's3t2', cast: [s3Who('dex', 'atc110')], blurb: 'Four laps against the quickest locals. Win it and you have a trophy.'},
  {id: 'rk1', ch: 1, name: 'Club Sprint', map: 'short', laps: 3, fee: 60, prize: 600, cls: 'rookie', skill: 0.68, need: 's3t3', needWin: true, cast: [s3Who('june', 'miata90')], blurb: 'Three laps of the Motorsport Park in ordinary cars, driven like they were not.'},
  {id: 'rk2', ch: 1, name: 'Mall Lot Dash', map: 'plot', laps: 2, fee: 80, prize: 800, cls: 'rookie', skill: 0.65, need: 'rk1', cast: [s3Who('hank', 'caprice85'), s3Who('june', 'miata90')], blurb: 'Two laps between the painted lines of the mall parking lot. Leave the lines and it costs you time.'},
  {id: 'rk3', ch: 1, name: 'Rookie Cup', map: 'lakeside', laps: 3, fee: 150, prize: 2200, cls: 'rookie', skill: 0.77, need: 'rk2', cast: [s3Who('dex', 's13'), s3Who('june', 'miata90')], blurb: 'Three laps of Pintail Lake, short and twisty, for the second trophy. Mind the lake. Dex has something his dad took in on trade.'},
  {id: 'ds1', ch: 2, name: 'Fairground Feature', map: 'dirt', laps: 4, fee: 120, prize: 1000, cls: 'dirt', skill: 0.72, need: 'rk3', needWin: true, cast: [s3Who('rosa', 'alltrac91')], blurb: 'The Fairground again, with four wheels and a lot more of everything.'},
  {id: 'ds2', ch: 2, name: 'Foothill Rally', map: 'rally', laps: 2, fee: 150, prize: 1400, cls: 'dirt', skill: 0.76, need: 'ds1', cast: [s3Who('rosa', 'wrx99')], blurb: 'Two laps of narrow gravel over the western foothills.'},
  {id: 'ds3', ch: 2, name: 'Fall Colors Rally', map: 'forest', laps: 2, fee: 250, prize: 3000, cls: 'dirt', skill: 0.79, need: 'ds2', cast: [s3Who('rosa', 'wrx99'), s3Who('dex', 'wrx16')], blurb: 'Two laps of the forest stage, with the whole county lining the road. The third trophy.'},
  {id: 'hl1', ch: 3, name: 'Farm Road Classic', map: 'circuit', laps: 3, fee: 200, prize: 2000, cls: 'sport', skill: 0.76, need: 'ds3', needWin: true, cast: [s3Who('lyle', 'z3290')], blurb: 'Three laps of the country road circuit, between the fences.'},
  {id: 'hl2', ch: 3, name: 'Runway Rumble', map: 'airfield', laps: 3, fee: 250, prize: 2500, cls: 'sport', skill: 0.79, need: 'hl1', cast: [s3Who('lyle', 'z3290'), s3Who('hank', 'caprice94')], blurb: 'Three laps of the airfield, half of it flat out down a runway.'},
  {id: 'hl3', ch: 3, name: 'Cedar Hillclimb', map: 'pass', laps: 2, fee: 400, prize: 4500, cls: 'sport', skill: 0.82, need: 'hl2', cast: [s3Who('dex', 'vette5'), s3Who('lyle', 'z3290')], blurb: 'Two laps over the mountain. Bill came second here in 1978. The fourth trophy.'},
  ...[['cup1', 'County Cup, round 1', 'oval', 6, 'Six laps of the Cedar Speedway, flat out on the banking.'], ['cup2', 'County Cup, round 2', 'kestrel', 3, 'Three laps of Kestrel Ridge, up over the hill and down the back of it.'],
    ['cupm', 'County Cup, round 3', 'mesa', 3, 'Three laps of Red Mesa, wide, fast and a long way from anywhere.'], ['cup3', 'County Cup, round 4', 'pass', 3, 'Three laps over the mountain. The last race of the season.']].map(([id, name, map, laps, blurb], i) =>
    ({id, ch: 4, name, map, laps, fee: 0, prize: 3000, cls: 'open', skill: 0.84, need: 'hl3', needWin: true, cup: i + 1, blurb,
      cast: [s3Who('dex', 'mustang24', null, 0.03), s3Who('rosa', 'grcorolla23'), s3Who('june', 'fd93'), s3Who('lyle', 'supra4'), s3Who('hank', 'g8gxp', '#1b2436')]})),
  // on the side: the drags, as often as you like; a run through the big city; and a rally stage on the road nobody can pass on
  {id: 'dr1', side: true, name: 'Friday Night Drags', map: 'strip', laps: 1, fee: 40, prize: 300, cls: 'open', skill: 0.8, pool: 'near', need: 's3t3', needWin: true, blurb: 'A quarter mile against somebody about as quick as you. They call it Friday Night whatever day it is.'},
  {id: 'ng1', side: true, name: 'Midnight City Run', map: 'night', laps: 1, fee: 250, prize: 2600, cls: 'open', skill: 0.8, need: 'hl1', cast: [s3Who('dex', 'vette5'), s3Who('june', 'fd93')], blurb: 'One lap of the big city, with the traffic still in it. The buses do not know there is a race on.'},
  {id: 'on1', side: true, stage: true, name: 'Old Notch Stage', map: 'notch', laps: 1, fee: 180, prize: 2200, cls: 'sport', skill: 0.78, need: 'ds3', cast: [s3Who('rosa', 'wrx99'), s3Who('lyle', 'z3290')], blurb: 'Five miles of back road through the fall woods, start to finish. It is too narrow to pass on, so the cars leave one at a time and the clock does the racing.'},
  // duels: one on one, their car against your stake
  {id: 'du_june', duel: 'june', name: 'June, one on one', map: 'short', laps: 3, fee: 500, cls: 'open', skill: 0.84, need: 'rk3', needWin: true, cast: [s3Who('june', 'miata90')], blurb: '"Three laps. If you win you can have the Miata, I\'ve been meaning to get something with a back seat."'},
  {id: 'du_hank', duel: 'hank', name: 'Hank at the strip', map: 'strip', laps: 1, fee: 700, cls: 'open', skill: 0.93, need: 'ds1', cast: [s3Who('hank', 'caprice94')], blurb: '"Quarter mile. My cruiser against whatever that is. Loser walks home."'},
  {id: 'du_rosa', duel: 'rosa', name: 'Rosa on the gravel', map: 'rally', laps: 2, fee: 1200, cls: 'open', skill: 0.85, need: 'ds3', needWin: true, cast: [s3Who('rosa', 'wrx99')], blurb: '"You want my car? Come and take it. On MY road."'},
  {id: 'du_lyle', duel: 'lyle', name: 'The Professor\'s wager', map: 'airfield', laps: 2, fee: 1500, cls: 'open', skill: 0.88, need: 'hl3', needWin: true, cast: [s3Who('lyle', 'z3290')], blurb: '"I propose an experiment. If my hypothesis fails, the car is yours."'},
  {id: 'du_dex', duel: 'dex', name: 'Dex, for real', map: 'passR', laps: 2, fee: 5000, cls: 'open', skill: 0.94, champ: true, cast: [s3Who('dex', 'mustang24')], blurb: '"No dads, no deeds. My car against five grand, down the mountain the wrong way."'}
].map(s3MakeRace);
// (a function, so the two-wheel races can use it: 409-twowheels.js)
function s3MakeRace(e) {
  return Object.assign(e, {s3: true, cast: e.cast || [], venue: e.map.replace(/R$/, ''), series: {id: 'season', bikes: e.cls === 'trail' || e.cls === 'moto', name: e.duel ? 'Pink slips' : e.ladder || e.mx ? e.ladder || 'Two wheels' : e.side ? e.map === 'strip' ? 'The drags' : 'On the side' : S3_CHAPTERS[e.ch].title, rule: S3_CLASS[e.cls].rule, skill: e.skill,
    pool: S3_POOL[e.pool || e.cls], cast: e.cast || [], field: e.duel ? 1 : 5, events: []}});
}
const s3RaceById = id => S3_RACES.find(e => e.id === id);
const s3RaceRec = id => (CAREER.events || {})[id] || null;
const s3Won = id => ((r => !!r && r.wins > 0)(s3RaceRec(id)));
const s3Run = id => ((r => !!r && r.runs > 0)(s3RaceRec(id)));
const s3Podium = id => ((r => !!r && r.best > 0 && r.best <= 3)(s3RaceRec(id)));
const s3Trophies = () => S3_CHAPTERS.slice(0, 4).filter(c => s3Won(c.trophy)).length;
const s3Cup = () => CAREER.cup || (CAREER.cup = {round: 1, pts: {}, tries: 0});
// Open to you now (whatever car you are in)
function s3RaceOpen(e) {
  if (e.champ && !CAREER.cupWon) return false;
  if (e.cup) return s3Trophies() === 4 && !CAREER.cupWon && s3Cup().round === e.cup;
  if (e.duel && s3Won(e.id)) return false;   // (a car can only be won once)
  return !e.need || (e.needWin ? s3Won(e.need) : s3Podium(e.need));
}
function s3RaceLock(e) {
  if (e.duel && s3Won(e.id)) return 'You won this one';
  if (e.champ) return 'Win the County Cup first';
  if (e.cup) return CAREER.cupWon ? 'The Cup is yours' : s3Trophies() < 4 ? `By invitation: ${s3Trophies()} of 4 trophies` : s3Cup().round > e.cup ? 'Run already' : `After round ${e.cup - 1}`;
  return `${e.needWin ? 'Win' : 'A podium in'} the ${s3RaceById(e.need).name} first`;
}
const s3Repeat = e => !e.cup && !e.duel && s3Won(e.id);   // (a race you have already won pays half)
const s3Purse = e => Math.round(e.prize * (s3Repeat(e) && !e.side ? 0.5 : 1));
const s3DuelRow = e => ROSTER.find(r => r.body === e.cast[0].body);

// ---- The venues: every track in the county that holds a race, with its sign-in tent
const S3_VENUES = {
  dirt: {name: 'the Fairground', col: '#c6262e'}, short: {name: 'the Motorsport Park', col: '#2a5aa8'}, plot: {name: 'the Mall parking lot', col: '#d8862a'},
  rally: {name: 'the Rally stage', col: '#7a4a2a'}, forest: {name: 'the Forest stage', col: '#b8561e'}, circuit: {name: 'the Country road circuit', col: '#2f7a3a'},
  airfield: {name: 'the Airfield', col: '#3a4a5a'}, pass: {name: 'the Mountain pass', col: '#4a6aa0'}, oval: {name: 'the Cedar Speedway', col: '#1c1c20'}, strip: {name: 'the Drag strip', col: '#8a1f6a'},
  lakeside: {name: 'Pintail Lake Raceway', col: '#1f6a7a', cars: true}, kestrel: {name: 'Kestrel Ridge Raceway', col: '#5a3a8a', cars: true, gap: 0.5}, mesa: {name: 'Red Mesa Raceway', col: '#b0402a', cars: true, gap: 0.5},
  night: {name: 'Midnight City', col: '#3a2a6a', gap: 0.37}, notch: {name: 'Old Notch Road', col: '#a8641e', u: 730, side: -1, cars: true}
};
const s3VenueName = k => S3_VENUES[k].name.replace(/^the /, '');
// A venue's sign-in: 25 m before the start line, the tent beside the track (gap: how far its front stands from the road's
// edge, 2.5 m unless the venue says; where a wall runs close by it just fits in front); spawn: where you come back out
function s3Venue(k) {
  if (!WORLD || !WORLD.regions || !S3_VENUES[k]) return null;
  const all = WORLD.venues || (WORLD.venues = {});
  if (all[k] !== undefined) return all[k];
  const R = WORLD.regions.find(q => q.kind === k);
  if (!R) return (all[k] = null);
  return (all[k] = withRegion(R, () => {
    const strip = k === 'strip', side = S3_VENUES[k].side || 1, rw = CFG.RW, at = S3_VENUES[k].u || ROUTE_LEN - 25;
    // (the strip is one straight along x with its start line at 0; everything else is a loop starting at its first point)
    // (Old Notch Road runs from one end to the other along a hillside, so its tent is at the first level ground: u)
    const a = strip ? {x: -16, y: 0, dx: 1, dy: 0} : roadside(at, 0), b = strip ? {x: -34, y: 2.2, dx: 1, dy: 0} : roadside(at - 30, 1.6);
    return {k, R, side, gap: S3_VENUES[k].gap || 2.5, x: a.x + R.ox, y: a.y + R.oy, hx: a.dx, hy: a.dy, rw, col: S3_VENUES[k].col, gate: strip ? 16 : 25,
      cp: {x: a.x + R.ox, y: a.y + R.oy, hx: a.dx, hy: a.dy}, spawn: {x: b.x + R.ox, y: b.y + R.oy, h: Math.atan2(b.dy, b.dx)}};
  }));
}
const s3Fair = () => s3Venue('dirt');   // (the Fairground: its crowd in 366 stands round the tent)
function s3AtVenue() {
  if (!WORLD || !SM3.on) return null;
  for (const k in S3_VENUES) { const F = s3Venue(k); if (F && Math.abs(S.x - F.x) < 12 && Math.abs(S.y - F.y) < 12 && Math.hypot(S.x - F.x, S.y - F.y) < 9 + F.rw * 0.4) return F; }
  return null;
}
// Kept clear of trees and rocks: the tent's ground and the way to it, and where the rivals park (cars)
function s3VenueNear(x, y, m) {
  for (const k in S3_VENUES) {
    const F = s3Venue(k); if (!F) continue;
    const dx = x - F.x, dy = y - F.y; if (dx * dx + dy * dy > 1600) continue;
    const u = dx * F.hx + dy * F.hy, v = (-dx * F.hy + dy * F.hx) * F.side;
    if (u < 5 + m && u > -(S3_VENUES[k].cars ? 16 : 5) - m && v > -m && v < F.rw + 8 + m) return true;
  }
  return false;
}
// The tent: a canopy on four poles with the venue's color on its valance, a table and a board, and flags at the start line
function s3DrawVenue(F) {
  const cp = F.cp, sd = F.side, v = F.rw + F.gap, L = tint(F.col, 0.25);
  const box = (u0, u1, v0, v1, z0, z1, side, top) => sd > 0 ? drawBox(cp, u0, u1, v0, v1, z0, z1, side, top || side, side) : drawBox(cp, u0, u1, -v1, -v0, z0, z1, side, top || side, side);
  for (const [u, w] of [[-2, v], [2, v], [-2, v + 3.5], [2, v + 3.5]]) box(u - 0.04, u + 0.04, w - 0.04, w + 0.04, 0, 2.4, '#c9ccd0');
  box(-2.2, 2.2, v - 0.2, v + 3.7, 2.4, 2.55, '#f2f2ee', '#f6f6f2');
  box(-2.2, 2.2, v - 0.22, v - 0.18, 1.95, 2.4, F.col); box(-1.8, 1.8, v - 0.24, v - 0.2, 2.1, 2.25, '#f2f2ee');
  box(-1.2, 1.2, v + 1.2, v + 1.9, 0.72, 0.78, '#8a5a32'); box(-1.1, 1.1, v + 1.25, v + 1.85, 0, 0.72, '#6a4428');
  box(-3, -0.4, v - 0.3, v - 0.25, 0.5, 1.3, '#e8c21e'); box(-2.8, -0.6, v - 0.32, v - 0.26, 0.75, 1.05, F.col);   // the sign-in board (in colors)
  for (const s of [3.2, 4.4]) { box(s - 0.03, s + 0.03, v - 0.03, v + 0.03, 0, 3.6, '#c9ccd0'); box(s + 0.03, s + 0.07, v - 0.02, v + 0.75, 1.5, 3.5, s < 4 ? F.col : L); }   // two feather flags
  const g = F.gate;
  for (const s of [-1, 1]) { const w = s * (F.rw + 0.8); drawBox(cp, g - 0.1, g + 0.1, w - 0.1, w + 0.1, 0, 3.2, '#9aa0a6', '#9aa0a6', '#9aa0a6'); drawBox(cp, g + 0.1, g + 0.15, w - 0.6, w + 0.6, 2.4, 3.2, s > 0 ? '#111' : '#f2f2ee', '#111', '#f2f2ee'); }
}
function s3VenueBake(B) { for (const k in S3_VENUES) { const F = s3Venue(k); if (F) { B.obj(F.x, F.y, 399); s3DrawVenue(F); } } }
// Not baked: the tents on Classic, and the people at them: an official, and at the venue of your next race the rivals
// who will be in it, each standing by their car
function s3VenueItems(items, dist, glS) {
  if (!SM3.on) return;
  for (const k in S3_VENUES) {
    const F = s3Venue(k); if (!F) continue;
    const d = dist(F.x, F.y); if (d > 420) continue;
    if (!glS) items.push({d: d + 6, fn: () => s3DrawVenue(F)});
    if (d > 140 || s3Closed('fair')) continue;
    for (const p of s3VenuePeople(F)) { const dp = dist(p.x, p.y); p.lod = dp > 45; glcItem(items, dp, p.x, p.y, () => drawPed(p)); }
    for (const c of F.cars) glcItem(items, dist(c.x, c.y), c.x, c.y, () => { PARKED_CAR = true; drawOther(c.body, c.x, c.y, c.h, c.paint); PARKED_CAR = false; });
  }
}
function s3VenuePeople(F) {
  const G = s3Goal(), m = [s3MxNext(), s3TrNext()].find(q => q && q.venue === F.k), e = G && G.race && G.race.venue === F.k ? G.race : m || null, key = e ? e.id : '-';
  if (F.key === key) return F.people;
  F.key = key; F.people = []; F.cars = [];
  const at = (u, v) => [F.x + F.hx * u - F.hy * v * F.side, F.y + F.hy * u + F.hx * v * F.side], v0 = F.rw + F.gap, base = Math.atan2(F.hy, F.hx);
  const add = (u, v, turn, o) => { const [x, y] = at(u, v); F.people.push(Object.assign({x, y, h: base + turn * F.side, ph: 0, stop: 1, tall: 1.75, cheer: 0, shirt: '#c6262e', pants: '#2a3550', skin: '#d9a88a', hair: '#5a4030', hat: null}, o)); };
  if (F.k !== 'dirt') add(0, v0 + 2.4, -Math.PI / 2, {shirt: F.col, hat: '#e8c21e'});   // (the Fairground's crowd has its own official)
  const looks = {dex: {shirt: '#1a1a1c', hair: '#efe0a0'}, june: {shirt: '#2f6b4a', hair: '#1c1a1a', tall: 1.62}, hank: {shirt: '#8a7a56', hat: '#5a4a30', tall: 1.85}, rosa: {shirt: '#1f4fa3', hat: '#d8b62a', skin: '#b98560', tall: 1.66}, lyle: {shirt: '#7a2a30', hair: '#dcd8d0', tall: 1.8}};
  // (their cars behind the tent, off the track; not at the strip or the speedway, where there is no room)
  if (e) e.cast.slice(0, 2).forEach((w, i) => {
    if (!isBike(w.body)) add(-6.5 - i * 6, v0 + 0.6, -Math.PI / 2 + 0.3 * (i ? 1 : -1), looks[w.key] || S3_CAST[w.key].look);
    if (isBike(w.body) || S3_VENUES[F.k].cars || ['short', 'plot', 'dirt', 'airfield', 'circuit'].includes(F.k)) { const [x, y] = at(-7.5 - i * 6, isBike(w.body) ? v0 + 0.8 : F.rw + 6.1); F.cars.push({x, y, h: base, body: w.body, paint: w.paint}); }
  });
  return F.people;
}

// ---- What comes next: the race the story is waiting for, and what is in the way of it. Worked out about twice a second
const S3G = {t: -1, g: null};
function s3Goal() {
  const now = performance.now();
  if (now - S3G.t < 500 && S3G.uid === (CAREER_CAR && CAREER_CAR.uid)) return S3G.g;
  S3G.t = now; S3G.uid = CAREER_CAR && CAREER_CAR.uid;
  return (S3G.g = CAREER && SM3.on ? s3GoalNow() : null);
}
const s3ChapterNow = () => CAREER.cupWon ? 5 : Math.min(4, s3Trophies() < 4 ? S3_CHAPTERS.findIndex(c => !s3Won(c.trophy)) : 4);
function s3GoalNow() {
  const n = s3ChapterNow();
  let e;
  if (n > 4) { e = S3_RACES.find(q => q.duel && s3RaceOpen(q)); if (!e) return null; }
  else if (n === 4) e = S3_RACES.find(q => q.cup === s3Cup().round);
  else e = S3_RACES.find(q => q.ch === n && s3RaceOpen(q) && (q.id === S3_CHAPTERS[n].trophy ? !s3Won(q.id) : !s3Podium(q.id)));
  if (!e) return null;
  const C = S3_CLASS[e.cls], trophy = n < 4 && e.id === S3_CHAPTERS[n].trophy, head = (trophy || e.duel ? 'Win: ' : e.cup ? '' : 'Next: ') + e.name;
  const spot = id => { const P = (s3PadsOf() || []).find(q => q.id === id) || s3GarPlace(id); return P ? {x: P.cx, y: P.cy} : {}; };
  const own = CAREER.cars.find(c => C.ok(c) && c.at !== 'tow');
  if (!own) return Object.assign({race: e, head, sub: `Get one for it: ${C.rule.toLowerCase()}`, place: 'Beltway Auto Sales, or the computer'}, spot('used'));
  if (CAREER_CAR && !C.ok(CAREER_CAR)) return Object.assign({race: e, head, sub: `Take the ${rosterOf(own).name}`, place: s3CarAt(own) === 'storage' ? 'in your unit' : 'in ' + s3GarThe(s3CarAt(own))}, spot(s3CarAt(own)));
  const F = s3Venue(e.venue), shut = s3Closed('fair');
  return Object.assign({race: e, head, sub: shut ? `Opens at ${s3HourText(S3_HOURS.fair[0])}` : C.rule, place: s3VenueName(e.venue)}, F ? {x: F.x, y: F.y} : {});
}
function s3GoalHud(x1, y, size) {
  if (streetOn() && touchOn()) return;   // (a street race's own panel is there on a phone)
  const G = s3Goal(); if (!G || WK.on) return;
  let where = G.place;
  if (G.x !== undefined) {
    const a = wrapA(Math.atan2(G.y - S.y, G.x - S.x) - S.h), d = Math.hypot(G.x - S.x, G.y - S.y);
    where += ` · ${UNITS === 'kmh' ? (d / 1000).toFixed(1) + ' km' : (d / 1609.34).toFixed(1) + ' mi'} ${Math.abs(a) < 0.6 ? 'ahead' : Math.abs(a) > 2.5 ? 'behind' : a > 0 ? 'right' : 'left'}`;
  }
  ctx.save(); ctx.textAlign = 'left';
  ctx.font = '700 14px "Barlow Condensed", system-ui, sans-serif'; const w0 = ctx.measureText(G.head).width + 24;
  ctx.font = '500 11.5px system-ui, sans-serif'; const w = Math.max(size, w0 + 8, ctx.measureText(where).width + 16, ctx.measureText(G.sub).width + 16);
  ctx.fillStyle = 'rgba(12,14,16,0.72)'; ctx.fillRect(x1 - w, y, w, 56); ctx.fillStyle = '#e0b72a'; ctx.fillRect(x1 - w, y, 3, 56);
  s3Star(x1 - w + 15, y + 13, 6);
  ctx.font = '700 14px "Barlow Condensed", system-ui, sans-serif'; ctx.fillStyle = '#ffe48a'; ctx.fillText(G.head, x1 - w + 26, y + 18);
  ctx.font = '500 11.5px system-ui, sans-serif'; ctx.fillStyle = '#e8e6e0'; ctx.fillText(where, x1 - w + 9, y + 33); ctx.fillStyle = 'rgba(232,230,224,0.7)'; ctx.fillText(G.sub, x1 - w + 9, y + 48);
  ctx.restore();
}
function s3Star(x, y, r) {
  ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  ctx.closePath(); ctx.stroke(); ctx.fill();
}
// The maps: a flag at every venue you can race at now (the rest faint on the big map), a star where the goal is
const s3VenueOpen = k => S3_RACES.some(e => e.venue === k && s3RaceOpen(e));
function s3VenueMini(x0, y0, size, k) {
  const G = s3Goal();
  for (const q in S3_VENUES) {
    const F = s3Venue(q); if (!F) continue;
    const x = x0 + size / 2 + (F.x - S.x) * k, y = y0 + size / 2 + (F.y - S.y) * k;
    if (x < x0 + 6 || y < y0 + 6 || x > x0 + size - 6 || y > y0 + size - 6 || (G && G.race && G.race.venue === q)) continue;   // (only those on the map; the goal has its star)
    ctx.globalAlpha = s3VenueOpen(q) ? 1 : 0.4; s3Flag(x, y, 5); ctx.globalAlpha = 1;
  }
}
function s3GoalMini(x0, y0, size, k) {
  const G = s3Goal(); if (!G || SP || G.x === undefined) return;
  s3Star(clamp(x0 + size / 2 + (G.x - S.x) * k, x0 + 8, x0 + size - 8), clamp(y0 + size / 2 + (G.y - S.y) * k, y0 + 8, y0 + size - 8), 7 + Math.sin(performance.now() / 300));
}

// ---- Entering: the board at the tent
function s3PrizeText(e) {
  if (e.duel) { const r = s3DuelRow(e); return `Win and the <b>${r.year} ${r.name}</b> is yours (or ${fmt$(s3DuelCash(e))}, if your unit is full)`; }
  const p = s3Purse(e);
  return e.map === 'strip' || e.drift ? `${fmt$(p)} for the win` : `Prize ${fmt$(p)} / ${fmt$(Math.round(p * 0.5))} / ${fmt$(Math.round(p * 0.3))}${s3Repeat(e) && !e.side ? ' (half: you have won it before)' : ''}`;
}
const s3DuelCash = e => Math.round(s3DuelRow(e).price * 0.7 / 100) * 100;
const s3LapText = e => e.drift ? 'a run each way' : e.stage ? 'start to finish' : e.map === 'strip' ? 'a quarter mile' : `${e.laps} ${e.laps === 1 ? 'lap' : 'laps'}`;
const s3CastText = e => e.cast.length ? `With ${e.cast.map(w => `<b>${w.name}</b>${s3Versus(w.key)}`).join(', ')}.` : '';
const s3Versus = k => { const v = (CAREER.rivals || {})[k]; return v ? ` (you ${v.beat || 0}, them ${v.lost || 0})` : ''; };
function s3RaceCard(e, foot) {
  const rec = s3RaceRec(e.id), trophy = e.mx === 5 || !!e.brass || S3_CHAPTERS.some(c => c.trophy === e.id);
  return `<div class="cr-card" style="margin:6px 0;text-align:left"><h3>${rec && rec.best && !e.duel ? medalIcon(rec.best) : ''}${e.name}${trophy && !e.cup ? ' <span class="tier">TROPHY</span>' : ''}</h3>
    <div class="sub">${s3VenueName(e.venue)} · ${s3LapText(e)} · ${e.series.rule}</div><div class="note">${e.blurb}</div>
    <div class="sub">${s3PrizeText(e)}. ${s3CastText(e)}</div>${foot}</div>`;
}
function s3TryRace() {
  const F = s3AtVenue(); if (!F) return;
  if (SP) { log('Deliver the pizzas first.'); return; }
  if (Math.abs(S.v) > 1.5) { log('Stop at the tent first.'); return; }
  if (copsSayNo()) return;   // (a chase: 367)
  { const shut = s3Closed('fair'); if (shut) { log(shut); return; } }
  const list = S3_RACES.filter(e => e.venue === F.k && !(e.ch > s3ChapterNow()) && !(e.duel && !s3RaceOpen(e)) && !(e.cup && !s3RaceOpen(e)));
  const cards = list.sort((a, b) => s3RaceOpen(b) - s3RaceOpen(a)).map(e => {
    const open = s3RaceOpen(e), C = S3_CLASS[e.cls], ok = open && C.ok(CAREER_CAR) && CAREER.money >= e.fee;
    const why = !open ? s3RaceLock(e) : !C.ok(CAREER_CAR) ? C.why(CAREER_CAR) : CAREER.money < e.fee ? `You have ${fmt$(CAREER.money)}` : '';
    return s3RaceCard(e, `<div class="cr-row"><span class="cr-price">${e.fee ? (e.duel ? 'Stake ' : 'Entry ') + fmt$(e.fee) : 'Free entry'}</span><button class="cr-btn" data-s3race="${e.id}"${ok ? '' : ' disabled'}>${why || 'Line up'}</button></div>`);
  }).join('');
  $('overlay').querySelector('.lbl').textContent = s3VenueName(F.k);
  showOverlay('Sign-in tent', `<p>${list.length ? `You're ${isBike(rosterOf(CAREER_CAR).body) || s3Trike(rosterOf(CAREER_CAR).body) ? 'on' : 'in'} the ${carTitle(CAREER_CAR)}, ${carHp(CAREER_CAR)} hp. Pay here and you're on the grid.` : 'Nothing for you here yet. RaceDay on your computer has every race and what opens it.'} You have ${fmt$(CAREER.money)}.</p>${cards}`,
    'Not now', () => { $('overlay').hidden = true; });
  SM3.board = {at: 'fair', again: s3TryRace, shut: '"Last call! Sign now or come back tomorrow."'};
}
$('ovB').addEventListener('click', ev => {
  const b = ev.target.closest('[data-s3race],[data-s3after]');
  if (!b || b.disabled || !SM3.on) return;
  if (b.dataset.s3after) { const e = SM3.race; if (b.dataset.s3after === 'again' && e) return s3EnterRace(e); return s3AfterRace(true); }
  s3EnterRace(s3RaceById(b.dataset.s3race));
});
function s3EnterRace(e) {
  const car = CAREER_CAR;
  if (!e || !car || !s3RaceOpen(e) || CAREER.money < e.fee || !S3_CLASS[e.cls].ok(car)) return;
  CAREER.money -= e.fee; careerSave();
  $('overlay').hidden = true; S3G.t = -1;
  // Losing a race a few times running takes a little off the field's pace (up to about a tenth), until you get on the podium
  const rec = s3RaceRec(e.id); e.series.skill = e.skill - Math.min(0.1, 0.025 * Math.max(0, ((rec && rec.miss) || 0) - 1));
  e.tod = s3TodKey(); SM3.race = e = wxRace(e); EVT = -2; TT_MAP = e.map;   // (raced at the clock's time of day)
  const body = rosterOf(car).body;
  loadThen(loadDest(e.map, {name: e.name, sub: s3VenueName(e.venue), car: body, carName: carTitle(car), mods: car.parts || {}, paint: car.paint}), () => chooseCar(body));
}
const s3Pick = a => a[Math.floor(Math.random() * a.length)];
function s3Briefing(ev, ais) {
  const talk = ais.filter(a => a.cast).slice(0, 3).map(a => `<p style="margin:4px 0"><b>${a.name}</b>: <i>"${s3Pick(S3_CAST[a.cast].pre)}"</i></p>`).join('');
  const rest = ais.filter(a => !a.cast), strip = ev.map === 'strip';
  if (ev.stage) return s3StageBriefing(ev);
  if (ev.econ) return erBriefing(ev);
  const cup = ev.cup ? `<p>${s3CupTable()}</p>` : '';
  return `${fuelWarn(RX.target)}<p>${s3VenueName(ev.venue)}, ${s3LapText(ev)}. ${ais.length === 1 ? `Just you and ${ais[0].name}, in ${ais[0].cast ? 'their' : 'a'} ${ais[0].r.year} ${ais[0].r.name}.` : 'You start at the back of the grid.'}${ev.map === 'night' ? ' <b>The traffic is real and it is not paying attention.</b>' : ''}${ev.rain ? ' <b>It is raining, and it will for the whole race: brake early.</b>' : ''}${ev.plowed ? ' <b>The snow has been plowed off and the track salted, so it grips as it always does.</b>' : ''}</p>
    ${talk}${ais.length > 1 ? `<p><b>The field:</b> ${ais.map(a => `${a.name} (${a.r.year} ${a.r.name})`).join(', ')}.</p>` : ''}${cup}
    <p>${s3PrizeText(ev)}.${strip || ais.length < 2 ? '' : ` A clean race, with no contact, adds ${fmt$(s3Bonus(ev, 0.2))}; leading at the end of lap one adds ${fmt$(s3Bonus(ev, 0.1))}.`}</p>
    <p class="keys">${RX.rolls ? ROLL_BRIEF : "The engine's running: clutch in, first gear, and go on green. Moving early costs 3 seconds."} Esc or Backspace pauses.</p>`;
}
const s3Bonus = (e, k) => Math.max(10, Math.round(e.prize * k / 10) * 10);

// ---- During the race: the rivals talk when places change hands or doors touch, and a note on the holeshot
function s3RaceChat(dt) {
  if (RX.t < 2 || RX.done !== null) return;
  RX.chatT = (RX.chatT || 0) - dt;
  const speak = (ai, kind) => { if (RX.chatT > 0) return; RX.chatT = 7; log(`${ai.name}: "${s3Pick(S3_CAST[ai.cast][kind])}"`, 'warn'); };
  for (const ai of RX.ais) {
    if (!ai.cast) continue;
    const gap = ai.u - RX.prog, side = gap > 4 ? 1 : gap < -4 ? -1 : 0;   // (a clear car's length, so side by side never chatters)
    if (side && side !== ai.side) { if (ai.side !== undefined && RX.t > 6 && Math.abs(gap) < 30) speak(ai, side > 0 ? 'pass' : 'passed'); ai.side = side; }
  }
  if (RX.hitBy) { if (RX.hitBy.cast) speak(RX.hitBy, 'hit'); RX.hitBy = null; }
  if (RX.kind !== 'strip' && RX.lap >= 1 && !RX.lap1) { RX.lap1 = true; if (RX.ais.length > 1 && playerPos() === 1) { RX.holeshot = true; log(`You lead at the end of lap one: ${fmt$(s3Bonus(RX.ev, 0.1))} bonus.`, 'ok'); } }
}

// ---- The flag: the results, the money, how you stand against the regulars, the Cup's points, and what it opened
const S3_POINTS = [10, 7, 5, 3, 2, 1];
function s3FinishRace() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  const ev = RX.ev, target = RX.target, strip = RX.kind === 'strip';
  const rows = RX.ais.map(ai => ({name: `${ai.name} (${ai.r.name})`, cast: ai.cast, ai, t: ai.fin !== null ? ai.fin : RX.t + (target - ai.u) / Math.max(ai.v, 8), me: false}))
    .concat((RX.stage || []).map(q => ({name: `${q.name} (${q.r.name})`, cast: q.cast, ai: q, t: q.fin, me: false})))   // (a rally stage: their times, 409-old-notch.js)
    .concat([{name: 'You (' + carTitle(CAREER_CAR) + ')', t: RX.done, me: true}]).sort((a, b) => a.t - b.t);
  const pos = rows.findIndex(r => r.me) + 1, wasOpen = S3_RACES.filter(s3RaceOpen), purse = s3Purse(ev);
  CAREER.events = CAREER.events || {};
  const rec = CAREER.events[ev.id] || (CAREER.events[ev.id] = {best: null, wins: 0, runs: 0}), firstWin = pos === 1 && !rec.wins;
  rec.runs++; if (pos === 1) rec.wins++; if (rec.best === null || pos < rec.best) rec.best = pos;
  rec.miss = pos <= (S3_CHAPTERS.some(c => c.trophy === ev.id) || ev.duel || ev.mx === 5 || ev.brass ? 1 : 3) ? 0 : (rec.miss || 0) + 1;
  CAREER.rivals = CAREER.rivals || {};
  for (const r of rows) if (r.cast) { const v = CAREER.rivals[r.cast] || (CAREER.rivals[r.cast] = {beat: 0, lost: 0}); if (r.t > RX.done) v.beat++; else v.lost++; }
  // the money
  const prize = ev.duel ? 0 : strip ? (pos === 1 ? purse : 0) : Math.round(([1, 0.5, 0.3][pos - 1] || 0) * purse);
  const field = RX.ais.length > 1, clean = field && !RX.hits ? s3Bonus(ev, 0.2) : 0, hole = RX.holeshot ? s3Bonus(ev, 0.1) : 0;
  CAREER.money += prize + clean + hole;
  // a duel: their car, or its worth if there is no room
  let extra = '';
  if (ev.duel) {
    const r = s3DuelRow(ev), w = ev.cast[0];
    if (pos === 1) {
      if (s3Free(r.id) > 0) { s3AddCar({id: r.id, year: r.year, engine: 90, body: 88, rust: 5, oil: 85, miles: isBike(r.body) ? 1900 : 61000, paint: w.paint, tread: 75}, 'duel'); extra = `<p style="color:var(--ok)">${w.name} hands you the keys. The <b>${r.year} ${r.name}</b> is in ${s3HomeSay('your unit')}.</p>`; }
      else { CAREER.money += s3DuelCash(ev); extra = `<p style="color:var(--ok)">Your unit is full, so ${w.name} buys the ${r.name} back from you for <b>${fmt$(s3DuelCash(ev))}</b>.</p>`; }
      CAREER.money += ev.fee;   // (and your stake back)
    } else extra = `<p>${w.name} keeps the car, and your ${fmt$(ev.fee)}. The offer stands.</p>`;
  }
  // the Cup's points
  if (ev.cup) extra = s3CupScore(ev, rows);
  const fuelP = fuelBill(), trophy = S3_CHAPTERS.findIndex(c => c.trophy === ev.id);
  S3G.t = -1; careerSave();
  const opened = S3_RACES.filter(e => s3RaceOpen(e) && !wasOpen.includes(e) && !e.cup);
  const rival = rows.find(r => r.cast), word = rival ? `<p><b>${rival.ai.name}</b>: <i>"${S3_CAST[rival.cast][rival.t < RX.done ? 'won' : 'lost']}"</i></p>` : '';
  const table = rows.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${ordinal(k + 1)}</td><td>${r.name}</td><td style="text-align:right">${k === 0 ? fmtClock(r.t) + '.' + Math.floor(r.t * 10 % 10) : '+' + (r.t - rows[0].t).toFixed(1) + ' s'}</td></tr>`).join('');
  const againOk = s3RaceOpen(ev) && !ev.cup && CAREER.money >= ev.fee && S3_CLASS[ev.cls].ok(CAREER_CAR);
  $('overlay').querySelector('.lbl').textContent = ev.series.name;
  if (firstWin) sfx('ding');
  showOverlay(pos === 1 ? `${ev.name}: you win!` : `${ev.name}: ${ordinal(pos)}`,
    `<table class="cr-table" style="margin-bottom:10px">${table}</table>
     ${firstWin && trophy >= 0 && trophy < 4 ? `<p style="color:var(--ok)"><b>You won the ${S3_CHAPTERS[trophy].name} trophy.</b> ${s3Trophies()} of the 4 the County Cup asks for.</p>` : firstWin && ev.mx === 5 ? '<p style="color:var(--ok)"><b>You won the Quarry Hill National.</b> It is a boot, in brass, and it goes on your desk.</p>' : firstWin && ev.brass ? `<p style="color:var(--ok)"><b>${ev.brass}</b></p>` : ''}
     ${ev.duel ? '' : `<p>${prize ? `Prize money <b>${fmt$(prize)}</b>.` : 'No prize money this time.'}${hole ? ` Led lap one <b>+${fmt$(hole)}</b>.` : ''}${clean ? ` Clean race <b>+${fmt$(clean)}</b>.` : field ? ` No clean-race bonus: contact ${RX.hits} ${RX.hits === 1 ? 'time' : 'times'}.` : ''}</p>`}
     ${RX.jump || RX.pen ? `<p>${RX.jump ? 'Includes 3 seconds for the jump start. ' : ''}${RX.pen ? `Includes ${penText()}.` : ''}</p>` : ''}
     ${extra}${word}${opened.length ? `<p style="color:var(--ok)">Open now: ${opened.map(e => `<b>${e.name}</b> (${s3VenueName(e.venue)})`).join(', ')}.</p>` : trophy >= 0 && trophy < 4 && !s3Won(ev.id) ? '<p>It takes a win to get the trophy.</p>' : ''}${fuelP}
     <div class="cr-row" style="gap:8px;margin-top:8px">${againOk ? `<button class="cr-btn" type="button" data-s3after="again">Race it again${ev.fee ? ' · ' + fmt$(ev.fee) : ''}</button>` : '<span></span>'}<button class="cr-btn ghost" type="button" data-s3after="home">Tow it home</button></div>`,
    'Back to the track', () => s3AfterRace());
}
// Back out at the venue, or home; a scene the race has earned plays first
function s3AfterRace(home) {
  const car = CAREER_CAR, e = SM3.race, k = e ? e.venue : 'dirt';
  $('overlay').hidden = true;
  s3StoryThen(() => { SM3.race = null; EVT = null; if (home) s3EnterUnit('Towed home.'); else s3Drive(car, 'v:' + k); });
}
// Quitting a race (Backspace or Esc): retired, the entry spent (a Cup round can be started over)
function s3RaceQuit(dest) {
  const e = SM3.race, car = CAREER_CAR; careerSave();
  if (dest === 'title') { EVT = null; SM3.race = null; return; }
  SM3.race = null; EVT = null; s3Drive(car, 'v:' + (e ? e.venue : 'dirt'));
  log(e && e.cup ? 'You retired. The round can be started over.' : 'You retired. The entry fee is spent.', 'bad');
}

// ---- The County Cup: four rounds, 10-7-5-3-2-1. The champion has the most points after the last (level on points,
// whoever finished the last round ahead). Lose and it starts again from round one.
const S3_CUP_N = S3_RACES.filter(e => e.cup).length;
const s3CupRows = () => { const c = s3Cup(); return ['me', 'dex', 'rosa', 'june', 'lyle', 'hank'].map(k => ({k, name: k === 'me' ? 'You' : S3_CAST[k].name, p: c.pts[k] || 0})).sort((a, b) => b.p - a.p); };
const s3CupTable = () => { const c = s3Cup(); return `<b>County Cup, round ${Math.min(S3_CUP_N, c.round)} of ${S3_CUP_N}.</b> ` + (c.round > 1 ? 'Points: ' + s3CupRows().map(r => `${r.name} ${r.p}`).join(', ') + '.' : '10 points for a win, then 7, 5, 3, 2 and 1. Most points after four rounds takes the Cup.'); };
function s3CupScore(ev, rows) {
  const c = s3Cup();
  rows.forEach((r, i) => { const k = r.me ? 'me' : r.cast; if (k) c.pts[k] = (c.pts[k] || 0) + (S3_POINTS[i] || 0); });
  const T = s3CupRows(), table = `<p><b>County Cup, after round ${ev.cup}:</b> ${T.map(r => `${r.k === 'me' ? '<b style="color:var(--accent)">You</b>' : r.name} ${r.p}`).join(', ')}.</p>`;
  if (ev.cup < S3_CUP_N) { c.round = ev.cup + 1; const n = S3_RACES.find(q => q.cup === c.round); return table + `<p>Round ${c.round} is at ${S3_VENUES[n.venue].name}.</p>`; }
  const top = T[0].p, me = c.pts.me || 0, order = rows.map(r => r.me ? 'me' : r.cast), champ = T.filter(r => r.p === top).sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k))[0].k;
  if (champ === 'me') { CAREER.cupWon = true; CAREER.money += 15000; return table + `<p style="color:var(--ok)"><b>You win the County Cup, by ${me - (T.find(r => r.k !== 'me').p)} ${me - T.find(r => r.k !== 'me').p === 1 ? 'point' : 'points'}.</b> The Cup pays ${fmt$(15000)}.</p>`; }
  c.round = 1; c.pts = {}; c.tries = (c.tries || 0) + 1;
  return table + `<p style="color:var(--bad)">${champ === 'dex' ? 'Dex' : S3_CAST[champ].name} takes the Cup.</p><p><b>Bill</b>: <i>"${champ === 'dex' ? "The bet was for the season, and there's another Cup next weekend. Vic can wait seven days." : "Dex didn't win it either, so Vic's got nothing. Same time next weekend, kid."}"</i></p>`;
}

// ---- RaceDay on the computer: every race, chapter by chapter, and a tow to the track
// The tow only goes where you have already been (the user: "you cannot fast travel to a race from raceday unless you've
// driven there first"): the same list of visited places as the map's fast travel, or a race run there
const S3_TOW = 15;
const s3BeenTo = k => !!wmSeen()['r:' + k] || S3_RACES.some(e => e.venue === k && s3RaceRec(e.id));
const s3TowCar = e => { const C = S3_CLASS[e.cls], cur = CAREER.cars.find(c => c.uid === CAREER.current); return cur && C.ok(cur) ? cur : CAREER.cars.find(c => C.ok(c) && c.at !== 'tow') || null; };
function s3RacesPage() {
  const now = s3ChapterNow(), shut = s3Closed('fair') || (s3Clock() + 30 >= S3_HOURS.fair[1] * 60 ? 'Too late today' : null);
  const card = e => {
    const open = s3RaceOpen(e), car = open && s3TowCar(e), been = s3BeenTo(e.venue), can = car && !shut && CAREER.money >= S3_TOW + e.fee;
    const act = !open ? `<span class="sub">${s3RaceLock(e)}</span>` : !car ? `<span class="sub" style="color:#e2774f">Nothing in your unit fits: ${e.series.rule.toLowerCase()}</span>`
      : !been ? `<button class="cr-btn" data-pc="rd-way" data-id="${e.id}"${SM3.rdWay === e.venue ? ' disabled>Waypoint set' : '>Set a waypoint'}</button>`
      : `<button class="cr-btn" data-pc="rd-tow" data-id="${e.id}"${can ? '' : ' disabled'}>${shut ? 'Opens at ' + s3HourText(S3_HOURS.fair[0]) : can || CAREER.money >= e.fee ? `Tow the ${rosterOf(car).name} there · ${fmt$(S3_TOW)}` : `You have ${fmt$(CAREER.money)}`}</button>`;
    // Enough to enter but not for the tow as well: say so (it read "Not enough cash" beside a fee you could pay)
    const drive = car && !been ? `<div class="sub">You haven't been to ${S3_VENUES[e.venue].name} yet. Drive there once, and you can take a tow after that.</div>` : car && !shut && !can && CAREER.money >= e.fee ? `<div class="sub" style="color:#e2774f">${e.fee ? `You can pay the ${e.duel ? 'stake' : 'entry'}, but not the ${fmt$(S3_TOW)} tow as well.` : `The tow is ${fmt$(S3_TOW)}, and you have ${fmt$(CAREER.money)}.`} Drive there instead: that's free.</div>` : '';
    return s3RaceCard(e, `<div class="cr-row"><span class="cr-price">${e.fee ? (e.duel ? 'Stake ' : 'Entry ') + fmt$(e.fee) : 'Free entry'}</span>${act}</div>${drive}`);
  };
  const G = s3Goal(), shown = S3_CHAPTERS.map((c, i) => i > now ? '' : `<details${i === now ? ' open' : ''} style="margin-bottom:12px"><summary style="cursor:pointer;color:#ffe48a;font:700 20px 'Barlow Condensed',sans-serif">${i + 1}. ${c.title}${s3Won(c.trophy) && i < 4 || (i === 4 && CAREER.cupWon) ? ' · trophy won' : ''}</summary>
    <p class="pc-tip">${c.text}${i === 4 ? ' ' + s3CupTable() : ''}</p><div class="cr-list">${S3_RACES.filter(e => e.ch === i).map(card).join('')}</div></details>`).reverse().join('');
  const side = S3_RACES.filter(e => (e.side && s3RaceOpen(e)) || (e.duel && (s3RaceOpen(e) || s3Won(e.id))));
  const bikes = s3MxOpen() ? `<details${s3Won('mx5') ? '' : ' open'} style="margin-bottom:12px"><summary style="cursor:pointer;color:#ffe48a;font:700 20px 'Barlow Condensed',sans-serif">Two wheels${s3Won('mx5') ? ' · trophy won' : ''}</summary>
    <p class="pc-tip">Dirt bikes, on the side. Trail bikes up to 20 hp have the Fairground scramble; everything after that takes a proper dirt bike. The Marketplace always has one.</p><div class="cr-list">${S3_MX.filter(e => e.mx).map(card).join('')}</div></details>` : '';
  return `<p class="pc-tip">${G ? `<b style="color:#ffe48a">${G.head}</b> · ${G.place} · ${G.sub}. ` : ''}Drive to a track and stop at its tent, or pay for a tow (half an hour) to one you've already driven to. You enter there either way. Races run ${s3HourText(S3_HOURS.fair[0])} to ${s3HourText(S3_HOURS.fair[1])}.</p>${shown}${bikes}${s3TrailsPage(card)}
    ${side.length ? `<h4 class="bs-h" style="margin:6px 0;color:#ffe48a">On the side</h4><div class="cr-list">${side.map(card).join('')}</div>` : ''}`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('#s3pc [data-pc^="rd-"]');
  if (!b || b.disabled || !SM3.on) return;
  if (b.dataset.pc === 'rd-play') { const q = b.dataset.id === 'intro' ? {steps: S3_INTRO} : S3_BEATS.find(x => x.id === b.dataset.id); if (q) { s3PcClose(); gwExit('none'); playIntro(() => s3EnterUnit(), q.steps); } return; }
  const e = s3RaceById(b.dataset.id), car = e && s3RaceOpen(e) && s3TowCar(e);
  if (b.dataset.pc === 'rd-way') {
    if (!e) return;
    SM3.rdWay = e.venue; sfx('switch'); s3PcRender(); return;   // (the roads may not be loaded yet in a garage: s3RaceWay sets it as you drive out)
  }
  if (e && !s3BeenTo(e.venue)) return;
  if (!car || CAREER.money < S3_TOW || s3Closed('fair')) return;
  CAREER.money -= S3_TOW; CAREER.clock = s3Clock() + 30;
  s3Drive(car, 'v:' + e.venue);
  log(`The tow truck drops you at ${S3_VENUES[e.venue].name}. {k:enter} at the tent to enter.`, 'ok');
});
function s3RaceWay() {
  const k = SM3.rdWay, F = k && s3Venue(k); if (!F) return;
  SM3.rdWay = null; setWaypoint(F.x, F.y, s3VenueName(k));
}
// Your Season: the bet, the trophies, the regulars and the scenes so far
function s3JournalPage() {
  const now = s3ChapterNow(), seen = S3_BEATS.filter(b => CAREER.story[b.id]), R = CAREER.rivals || {};
  const bet = CAREER.cupWon ? "The County Cup is on Bill's bench and the garage is in his name." : CAREER.story.vic ? "Vic Dexter wants Bill's garage for a car wash. The bet: win the County Cup and he signs the land over to Bill. Lose it to Dex and Vic gets the garage and Bill's Corvette." : 'You have a storage unit, a three-wheeler and somewhere to race it.';
  const cups = S3_CHAPTERS.slice(0, 4).map(c => `<div class="cr-card" style="opacity:${s3Won(c.trophy) ? 1 : 0.5}"><h3>${s3Won(c.trophy) ? medalIcon(1) : ''}${c.name}</h3><div class="sub">${s3Won(c.trophy) ? 'Won' : 'Not yet'}</div></div>`).join('');
  const folk = Object.keys(S3_CAST).filter(k => R[k]).map(k => `<div class="pp-row"><div><b>${S3_CAST[k].name}</b><div class="sub">${S3_CAST[k].who}</div></div><span class="cr-price">${R[k].beat} : ${R[k].lost}</span><span class="sub">you : them</span></div>`).join('');
  return `<p class="pc-tip">${bet}</p><h4 class="bs-h" style="color:#ffe48a">${now > 4 ? 'After the Cup' : `Chapter ${now + 1}: ${S3_CHAPTERS[now].title}`}</h4><p class="pc-tip">${now > 4 ? 'Duels, drags and whatever you feel like driving.' : S3_CHAPTERS[now].text}</p>
    <div class="cr-list">${cups}${s3MxOpen() ? `<div class="cr-card" style="opacity:${s3Won('mx5') ? 1 : 0.5}"><h3>${s3Won('mx5') ? medalIcon(1) : ''}Quarry Hill National</h3><div class="sub">${s3Won('mx5') ? 'Won' : 'Two wheels, on the side'}</div></div>` : ''}${s3TrailsCup()}</div>${folk ? `<h4 class="bs-h" style="color:#ffe48a;margin-top:14px">The regulars</h4>${folk}` : ''}
    ${bfJournal()}<h4 class="bs-h" style="color:#ffe48a;margin-top:14px">Watch again</h4><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="cr-btn ghost" data-pc="rd-play" data-id="intro">The unit</button>${seen.map(b => `<button class="cr-btn ghost" data-pc="rd-play" data-id="${b.id}">${b.title}</button>`).join('')}</div>`;
}

// ---- The story's scenes. One plays at a time, when its moment has come: after a race, on waking, on coming home
const S3_VOICE = {Bill: {pitch: 0.5, rate: 0.86}, You: {pitch: 1.3, rate: 1.05}, Dex: {pitch: 1.05, rate: 1.18}, Vic: {pitch: 0.7, rate: 0.98}, Rosa: {pitch: 1.35, rate: 1.1}, Mom: {pitch: 1.5, rate: 1.0}};
const s3Line = (scene, who, text, extra = {}) => Object.assign({scene, who, text, voice: S3_VOICE[who]}, extra);
const s3Card = (scene, text) => ({scene, who: '', text});
const S3_BEATS = [
  {id: 'dex', title: 'Dex', due: () => s3Run('s3t1'), steps: [
    s3Line('dex', 'Dex', 'That thing is older than I am.'), s3Line('dex', 'You', 'It finished.'),
    s3Line('dex', 'Dex', "I'm Dex. My dad owns County Motors. And the County Cup. Four rounds, every fast car around here, invitation only."),
    s3Line('dex', 'You', 'How do you get invited?'), s3Line('dex', 'Dex', "Four trophies. You've got zero. See you Saturday, three wheels.")]},
  {id: 'vic', title: 'The bet', due: () => s3Won('s3t3'), steps: [
    s3Line('s3vic', 'Vic', "Nice little place, Bill. Shame about the lease. It's up when the season ends, and I'm putting in a car wash."),
    s3Line('s3vic', 'Bill', "I've been on this lot thirty-one years, Vic."),
    s3Line('s3vic', 'Vic', "And second every one of them. Some people are just built that way. Ask him about the hillclimb, kid. Nineteen seventy-eight."),
    s3Line('s3vic', 'You', "Then race for it. The County Cup. If I win, Bill owns the land."),
    s3Line('s3vic2', 'Vic', "Ha! You, against my boy? Fine. But if Dex wins, I get the garage AND what's under that cover."),
    s3Line('billThink', 'Bill', '...', {hold: 2200}), s3Line('bill', 'Bill', "...Deal. That's one trophy, kid. You need three more just to get in the door. You'd better find something with a roof."),
    s3Card('s3ch2', 'Buy a car making 150 hp or less. Beltway Auto Sales and the computer both have some.')]},
  {id: 'wheels', title: 'Four wheels', due: () => CAREER.story.vic && CAREER.cars.some(c => S3_CLASS.open.ok(c)), steps: [
    s3Line('bill', 'Bill', "So that's the one. Huh. I've seen worse. I've sold worse."),
    s3Line('bill', 'Bill', "Come across the road and I'll teach you to do your own work. Good tires and fresh oil will beat a lazy driver's horsepower. Just mind the limit: tune it past one-fifty and the rookies won't have you.")]},
  {id: 'mom', title: 'Mom calls', due: () => s3Podium('rk1'), steps: [
    s3Line('phone', 'Mom', 'Honey? Your uncle called me. He was whistling. I have not heard that man whistle since I was in school.'),
    s3Line('phone', 'You', 'He told you about the bet?'),
    s3Line('phone', 'Mom', "He told me you were 'doing fine.' So I called Gino, and Gino told me everything. Wear your seat belt. And beat that awful Dexter boy."),
    s3Card('phone', 'Mom sent $300.')], reward: () => { CAREER.money += 300; }},
  {id: 'rosa', title: 'Rosa', due: () => s3Won('rk3'), steps: [
    s3Line('s3rosa', 'Rosa', "Two trophies! You're pretty tidy on pavement. Can you do it when the road is moving?"),
    s3Line('s3rosa', 'You', 'Moving how?'), s3Line('s3rosa', 'Rosa', "Gravel, amigo. Come out to the Fairground and bring something you don't love. You will be sideways, so get used to the view."),
    s3Card('s3ch3', 'Races on dirt and gravel, up to 300 hp. All-wheel drive and dirt tires are worth the money.')]},
  {id: 'tarp', title: 'Under the cover', due: () => s3Won('ds3'), steps: [
    s3Line('s3tarp', 'You', "That's three. The hillclimb is next. Bill, what happened in 1978?"),
    s3Line('s3tarp', 'Bill', "I had four seconds on him at the last hairpin. Vic went straight across the grass. Nobody was up there to see it but me."),
    s3Line('s3tarp', 'You', 'You never said anything?'), s3Line('s3tarp', 'Bill', "Who'd believe the mechanic? So I put her in the back and I put a cover on her. Pull it off."),
    s3Line('s3tarp2', 'Bill', 'Nineteen seventy Corvette. LT-1. She knows the way up. Take her and finish it.'),
    s3Card('s3ch4', "Bill's Corvette is yours to race. If your unit is full it waits at the garage until you make room.")], reward: () => { if (!CAREER.vette) CAREER.vette = 'due'; s3VetteDue(); }},
  {id: 'hill', title: 'Forty-eight years', due: () => s3Won('hl3'), steps: [
    s3Line('s3shelf', 'Bill', "I've looked at that second-place cup every morning since I was your age."),
    s3Line('s3shelf2', 'Bill', 'Put yours in front of it.'),
    s3Line('s3vic', 'Vic', "Four trophies. Fine. Here's your invitation. Four rounds. My boy has a brand-new Mustang and your uncle has a car older than disco."),
    s3Line('s3vic', 'Bill', "Hey, Vic. They built a grandstand at the last hairpin. Seats two hundred. Everybody can see the grass now."),
    s3Card('s3ch5', 'The Speedway, Kestrel Ridge, Red Mesa, the mountain. Most points takes the Cup.')]},
  {id: 'dexNight', title: 'Dex, at night', due: () => s3Run('cupm') && !CAREER.cupWon, steps: [
    s3Line('dex', 'Dex', 'Hey. Got a second?'), s3Line('dex', 'You', 'Come to tell me I\'m slow?'),
    s3Line('dexMad', 'Dex', "Dad wants me to put you in the wall tomorrow. He said it like he was ordering lunch."),
    s3Line('dexMad', 'You', 'And?'), s3Line('dex', 'Dex', "And I told him no. If I beat you I want to have beaten you. Don't lift."),]},
  {id: 'cup', title: 'The deed', due: () => CAREER.cupWon, steps: [
    s3Line('s3vic', 'Vic', "One season. A fluke. Let's say best of three, and..."), s3Line('dexMad', 'Dex', 'Dad. Give him the deed.'),
    s3Line('s3vic', 'Vic', '...'), s3Line('billThink', 'Bill', '...', {hold: 2400}),
    s3Line('s3shelf3', 'Bill', "Forty-eight years I thought I wanted to beat Vic. Turns out I just wanted somebody to go racing with."),
    s3Line('s3shelf3', 'Bill', "The bay's free from now on. And keep the Corvette. I only ever drove her to one race anyhow."),
    s3Card('s3end', "The garage is Bill's. Dex wants a rematch, without his father: the Mountain pass, the wrong way, for the Mustang.")]}
];
const s3StoryDue = () => CAREER && SM3.on ? S3_BEATS.find(b => !CAREER.story[b.id] && b.due()) || null : null;
function s3StoryThen(fn) {
  const b = s3StoryDue();
  if (!b) return fn();
  CAREER.story[b.id] = true; if (b.reward) b.reward();
  S3G.t = -1; careerSave();
  if (GW.on) gwExit('none');
  playIntro(fn, b.steps);
}
// Bill's Corvette: into your unit as soon as there is a space (returns the news, once)
function s3VetteDue() {
  if (CAREER.vette !== 'due' || s3Free() <= 0) return '';
  CAREER.vette = 'given';
  CAREER.cars.push({uid: CAREER.nextUid++, id: 'vette3', year: 1970, engine: 78, body: 84, rust: 8, oil: 70, miles: 38200, paint: '#1f3f7a', label: "(Bill's)", parts: {fi: 'none'}, owned: {}, partsSpent: 0, tread: 60, keep: true});
  careerSave();
  return "Bill's Corvette is in your unit.";
}
const s3TarpSay = () => CAREER.vette === 'due' ? '"She\'s yours to race. Make room in that unit and I\'ll bring her over."' : CAREER.story.vic ? '"Hands off. That\'s what we\'re playing for."' : s3Pick(['"Leave it be, kid."', '"That\'s nothing. That\'s a... lawn mower."', '"One day. Not today."']);
// Bill's word on where you are in the season (over his lessons)
function s3BillAdvice() {
  if (CAREER.elsinore === 'due') return '"That Elsinore\'s waiting. Clear a bike spot and I\'ll wheel it over."';
  const e = (s3Goal() || {}).race, rec = e && s3RaceRec(e.id);
  if (!CAREER.skills.length) return '';   // (his usual opening line)
  if (rec && rec.miss >= 2) return `"${e.name} giving you trouble? ${e.cls === 'dirt' ? 'Dirt tires, kid. And brake before the corner, not in it.' : e.cls === 'trike' ? 'Lift before you turn. She tips when you\'re greedy.' : 'Tires first, then suspension. Then your right foot.'}"`;
  return ['"Win on three wheels and people will let you try four."', '"One-fifty is the limit. So spend the money on tires, not power."', '"On gravel it is all tires and patience. You can buy one of those from CrankCase."', '"The hill is won on the brakes. Ask me how I know."', '"Three rounds. You don\'t need to win them all. You need to finish them all."', '"Garage is ours, kid. What are we building next?"'][s3ChapterNow()];
}

// ---- In Bill's garage: the covered car along the back wall, until it is yours, and the Cup on the bench
function s3BillsExtras(M, Sh, obst, spots) {
  if (CAREER.vette !== 'given') {
    // a cloth over a low car: its height along the car, falling away at the sides, folds down to the floor
    const x0 = 2.1, len = 4.5, yc = 8.45, hw = 0.92, col = gwRgb('#9a8f7a'), dark = gwRgb('#857b68');
    const top = t => t < 0.02 || t > 0.98 ? 0.42 : t < 0.36 ? 0.62 + 0.2 * Math.sin(t / 0.36 * Math.PI * 0.8) : t < 0.5 ? 0.76 + (t - 0.36) / 0.14 * 0.44 : t < 0.68 ? 1.2 : t < 0.84 ? 1.2 - (t - 0.68) / 0.16 * 0.4 : 0.8 - (t - 0.84) * 0.8;
    const N = 26, K = 12, P = (i, j) => { const t = i / N, a = j / K * 2 - 1, edge = Math.abs(a); return [x0 + t * len, yc + a * hw * (t < 0.05 || t > 0.95 ? 0.85 : 1), edge > 0.99 ? 0.02 : Math.max(0.05, top(t) * (1 - Math.pow(edge, 5) * 0.5) + 0.012 * Math.sin(i * 2.1 + j * 1.3))]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
      gwQuad(M, a, b, c, d, n.map(q => q / l), (i + j) % 5 ? col : dark, 0);
    }
    for (const [x, nx] of [[x0, -1], [x0 + len, 1]]) gwQuad(M, [x, yc - hw * 0.85, 0.02], [x, yc + hw * 0.85, 0.02], [x, yc + hw * 0.85, 0.4], [x, yc - hw * 0.85, 0.4], [nx, 0, 0], dark, 0);
    gwBlob(Sh, x0 - 0.1, x0 + len + 0.1, yc - hw, yc + hw, 0.3, 0.5);
    obst.push([x0, x0 + len, yc - hw, yc + hw]);
    spots.push({x: x0 + len / 2, y: yc - hw, z: 0.9, r: 3, ang: 0.6, kind: 'tarp'});
  }
  if (CAREER.cupWon) s3GwCup(M, 0.38, 6.9, 0.94, 0.42);
}
// A gold cup on a dark plinth, h tall
function s3GwCup(M, x, y, z, h, gold = '#e0b030') {
  gwBox(M, x - h * 0.24, x + h * 0.24, y - h * 0.24, y + h * 0.24, z, z + h * 0.16, '#3a2616', 8);
  gwCyl(M, 'z', x, y, 0, h * 0.05, z + h * 0.16, z + h * 0.42, gold, gold, 9, 10);
  for (let i = 0; i < 6; i++) gwCyl(M, 'z', x, y, 0, h * (0.1 + 0.17 * Math.sqrt(i / 5)), z + h * (0.42 + i * 0.095), z + h * (0.42 + (i + 1) * 0.095), gold, '#f4d97a', 9, 14);
  for (const s of [-1, 1]) gwBox(M, x - 0.008, x + 0.008, y + s * h * 0.33 - 0.01, y + s * h * 0.33 + 0.01, z + h * 0.55, z + h * 0.85, gold, 9);
}
// On the desk in your unit: a little cup for each trophy
function s3UnitTrophies(M) { s3TrailsTrophy(M); S3_CHAPTERS.slice(0, 4).forEach((c, i) => { if (s3Won(c.trophy)) s3GwCup(M, 0.17, 1.12 + i * 0.12, 1.2 - 0.44, 0.2); });
  if (s3Won('mx5')) { gwBox(M, 0.12, 0.3, 1.3, 1.42, 0.76, 0.79, '#3a2616', 8); gwBox(M, 0.13, 0.29, 1.32, 1.4, 0.79, 0.84, '#b98a2a', 9); gwBox(M, 0.13, 0.2, 1.32, 1.4, 0.84, 0.99, '#d8a83a', 9); }   // (a boot, in brass)
}
// The room readouts: what comes next, under the unit's title box
S3_UNIT_SPEC.hud = (dt, T) => {
  const G = s3Goal();
  if (G) {
    const s = `${G.head}  ·  ${G.place}`; ctx.font = '600 15px "Barlow Condensed", system-ui, sans-serif';
    const w = Math.max(ctx.measureText(s).width + 42, ctx.measureText(G.sub).width + 42);
    ctx.fillStyle = 'rgba(12,14,16,0.62)'; ctx.fillRect(14, 70, w, 44); ctx.fillStyle = '#e0b72a'; ctx.fillRect(14, 70, 3, 44); s3Star(30, 83, 6);
    ctx.fillStyle = '#ffe48a'; ctx.fillText(s, 42, 75); ctx.fillStyle = '#b8b4aa'; ctx.fillText(G.sub, 42, 94);
  }
  s3WorkHud(dt, T);
};

// ---- The scenes' pictures (drawn flat, like the career's: sceneKit in 410)
// A person from the waist up: x their middle, top the crown of the head, u a pixel at 720 lines
function s3Portrait(K, x, top, o) {
  const {u, R, rr, circle, ell, poly} = K, sk = o.skin, sd = o.skinD;
  rr(x - 118 * u, top + 178 * u, 236 * u, 520 * u, 56 * u, o.coat);
  poly([[x - 40 * u, top + 178 * u], [x + 40 * u, top + 178 * u], [x + 8 * u, top + 330 * u], [x - 8 * u, top + 330 * u]], o.shirt);
  if (o.tie) poly([[x - 9 * u, top + 184 * u], [x + 9 * u, top + 184 * u], [x + 13 * u, top + 300 * u], [x, top + 322 * u], [x - 13 * u, top + 300 * u]], o.tie);
  if (o.lapel) { poly([[x - 40 * u, top + 178 * u], [x - 8 * u, top + 330 * u], [x - 62 * u, top + 250 * u]], o.lapel); poly([[x + 40 * u, top + 178 * u], [x + 8 * u, top + 330 * u], [x + 62 * u, top + 250 * u]], o.lapel); }
  rr(x - 150 * u, top + 200 * u, 50 * u, 230 * u, 24 * u, o.coat); rr(x + 100 * u, top + 200 * u, 50 * u, 230 * u, 24 * u, o.coat);
  circle(x - 125 * u, top + 438 * u, 25 * u, sk); circle(x + 125 * u, top + 438 * u, 25 * u, sk);
  R(x - 25 * u, top + 130 * u, 50 * u, 56 * u, sd); ell(x, top + 82 * u, 62 * u, 74 * u, 0, sk);
  circle(x - 61 * u, top + 88 * u, 12 * u, sd); circle(x + 61 * u, top + 88 * u, 12 * u, sd);
  circle(x - 24 * u, top + 78 * u, 6.5 * u, '#2a2420'); circle(x + 24 * u, top + 78 * u, 6.5 * u, '#2a2420');
  rr(x - 42 * u, top + 58 * u + (o.brow || 0) * u, 34 * u, 7 * u, 3 * u, o.hair); rr(x + 8 * u, top + 58 * u + (o.brow || 0) * u, 34 * u, 7 * u, 3 * u, o.hair);
  rr(x - 6 * u, top + 78 * u, 12 * u, 28 * u, 6 * u, sd);
}
const s3Smile = (K, g, x, y, w, up) => { g.strokeStyle = '#7a3a2a'; g.lineWidth = 4 * K.u; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * K.u, y); g.quadraticCurveTo(x, y + up * K.u, x + w * K.u, y); g.stroke(); };
// A low coupe side on, nose to the right: x its middle, y the ground, k the scale, sil its outline and glass (in car units)
function s3SideCar(K, x, y, k, col, body, glass, wheels) {
  const {poly, circle} = K, at = p => p.map(([a, b]) => [x + a * k, y - b * k]);
  poly(at(body), col); poly(at(glass), '#1c2836');
  for (const w of wheels) { circle(x + w * k, y - 33 * k, 34 * k, '#121211'); circle(x + w * k, y - 33 * k, 22 * k, '#b4b8bd'); circle(x + w * k, y - 33 * k, 8 * k, '#5a5f66'); }
}
// (the third Corvette's shape: long hood with a fender hump, a short cabin, the kicked-up tail)
const S3_VETTE_BODY = [[-235, 32], [-240, 70], [-228, 98], [-175, 104], [-120, 96], [-95, 92], [70, 92], [120, 104], [175, 98], [232, 66], [240, 44], [232, 30]];
const S3_VETTE_GLASS = [[-112, 94], [-52, 140], [2, 142], [62, 93]];
function s3GarageWall(K, g, W, H, gy) {
  const {u, R} = K, wall = g.createLinearGradient(0, 0, 0, gy); wall.addColorStop(0, '#24272c'); wall.addColorStop(1, '#3c4047'); R(0, 0, W, gy, wall);
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2 * u;
  for (let y = 40 * u, r = 0; y < gy; y += 46 * u, r++) for (let x = -(r % 2) * 50 * u; x < W; x += 100 * u) g.strokeRect(x, y, 100 * u, 46 * u);
  R(0, gy, W, H - gy, '#4a4843');
}
function s3ChapterCard(n) {
  return (g, W, H, t) => {
    const K = sceneKit(g, W, H), {u, cx, R, poly, rr} = K, C = S3_CHAPTERS[n - 1];
    R(0, 0, W, H, '#100f0e');
    // a checkered band drifting past, and the four trophies: gold when won
    const s = 34 * u, off = (t * 12 * u) % (s * 2);
    for (let i = -2; i < W / s + 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) R(i * s + off, H * 0.09 + j * s, s, s, 'rgba(242,238,228,0.10)');
    K.text(`CHAPTER ${n}`, cx, H * 0.27, 26, '#e8c84a', '"IBM Plex Mono", monospace', 500); K.text(C.title.toUpperCase(), cx, H * 0.36, 78, '#f2eee4');
    for (let i = 0; i < 4; i++) {
      const x = cx + (i - 1.5) * 120 * u, y = H * 0.66, won = CAREER && CAREER.events && s3Won(S3_CHAPTERS[i].trophy), c = won ? '#e0b030' : '#2c2a27';
      rr(x - 26 * u, y - 14 * u, 52 * u, 14 * u, 3 * u, won ? '#4a2e1a' : '#1f1d1b'); R(x - 4 * u, y - 40 * u, 8 * u, 28 * u, c);
      poly([[x - 30 * u, y - 96 * u], [x + 30 * u, y - 96 * u], [x + 16 * u, y - 50 * u], [x, y - 38 * u], [x - 16 * u, y - 50 * u]], c);
      if (won) poly([[x - 20 * u, y - 92 * u], [x - 12 * u, y - 92 * u], [x - 6 * u, y - 52 * u], [x - 10 * u, y - 52 * u]], 'rgba(255,250,210,0.6)');
    }
  };
}
function s3VicScene(g, W, H, t, laugh) {
  const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, gy = H * 0.74;
  // outside Bill's garage in the late sun: the block front, the big door half up, the red sign, Vic's long white sedan
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#6f8fb8'); sky.addColorStop(1, '#f0c890'); R(0, 0, W, gy, sky);
  R(W * 0.34, H * 0.16, W * 0.7, gy - H * 0.16, '#b8b1a2'); g.strokeStyle = 'rgba(0,0,0,0.10)'; g.lineWidth = 2 * u;
  for (let y = H * 0.16, r = 0; y < gy; y += 40 * u, r++) for (let x = W * 0.34 - (r % 2) * 44 * u; x < W * 1.04; x += 88 * u) g.strokeRect(x, y, 88 * u, 40 * u);
  R(W * 0.34, H * 0.14, W * 0.7, 16 * u, '#6a6458');
  rr(W * 0.60, H * 0.2, 300 * u, 74 * u, 4 * u, '#b01e1a'); K.text("BILL'S", W * 0.60 + 150 * u, H * 0.2 + 39 * u, 56, '#f6f2e8');
  R(W * 0.56, H * 0.38, W * 0.34, gy - H * 0.38, '#1d1b1a'); for (let i = 0; i < 4; i++) R(W * 0.56, H * 0.38 + i * 22 * u, W * 0.34, 19 * u, '#d9d6cc');
  const lamp = g.createRadialGradient(W * 0.73, H * 0.6, 8 * u, W * 0.73, H * 0.6, 220 * u); lamp.addColorStop(0, 'rgba(255,210,130,0.45)'); lamp.addColorStop(1, 'rgba(255,210,130,0)'); R(W * 0.56, H * 0.5, W * 0.34, gy - H * 0.5, lamp);
  R(0, gy, W, H - gy, '#6e6a62'); R(0, gy, W, 6 * u, '#857f74');
  // Bill in the doorway, arms folded: just his shape, the red cap and the mustache
  const bx = W * 0.79, bt = H * 0.42; rr(bx - 52 * u, bt + 84 * u, 104 * u, 240 * u, 26 * u, '#3e5872'); rr(bx - 60 * u, bt + 116 * u, 120 * u, 34 * u, 17 * u, '#7d8288'); circle(bx, bt + 48 * u, 36 * u, '#e2b48e');
  g.fillStyle = '#b8231f'; g.beginPath(); g.ellipse(bx, bt + 30 * u, 38 * u, 28 * u, 0, Math.PI, 0); g.fill(); R(bx - 44 * u, bt + 28 * u, 88 * u, 7 * u, '#8e1a17'); rr(bx - 20 * u, bt + 62 * u, 40 * u, 9 * u, 4 * u, '#c8c4bd');
  circle(bx - 13 * u, bt + 47 * u, 4 * u, '#2a2420'); circle(bx + 13 * u, bt + 47 * u, 4 * u, '#2a2420');
  s3SideCar(K, W * 0.12, gy + 60 * u, 1.25 * u, '#ece9e0', [[-250, 30], [-252, 78], [-240, 96], [-130, 100], [120, 98], [236, 84], [248, 60], [244, 30]], [[-140, 98], [-104, 146], [44, 146], [92, 98]], [-160, 160]);
  // Vic: silver hair combed back, a tan, a cream suit, a red tie, a cigar he never lights
  const x = cx - 130 * u, top = H * 0.17 + (laugh ? Math.sin(t * 9) * 3 * u : 0);
  s3Portrait(K, x, top, {coat: '#d8ccb0', lapel: '#c4b693', shirt: '#f4f1ea', tie: '#a81e22', skin: '#d89a6c', skinD: '#b97c52', hair: '#cfd0d2', brow: laugh ? -5 : 2});
  poly([[x - 64 * u, top + 66 * u], [x - 62 * u, top + 18 * u], [x - 30 * u, top - 8 * u], [x + 24 * u, top - 10 * u], [x + 60 * u, top + 16 * u], [x + 64 * u, top + 66 * u], [x + 50 * u, top + 34 * u], [x - 10 * u, top + 24 * u], [x - 50 * u, top + 36 * u]], '#cfd0d2');
  if (laugh) { ell(x, top + 122 * u, 22 * u, 14 * u, 0, '#5a1e1a'); rr(x - 17 * u, top + 110 * u, 34 * u, 8 * u, 3 * u, '#fbfaf4'); }
  else { s3Smile(K, g, x + 4 * u, top + 120 * u, 22, 8); g.save(); g.translate(x + 26 * u, top + 122 * u); g.rotate(0.15); rr(0, -5 * u, 52 * u, 10 * u, 4 * u, '#6a4426'); g.restore(); }
  circle(x + 125 * u, top + 432 * u, 7 * u, '#e0b030');   // a gold ring
}
function s3TarpScene(g, W, H, t, off) {
  const K = sceneKit(g, W, H), {u, cx, R, poly, circle, rr} = K, gy = H * 0.72, k = 1.5 * u, x = cx + 20 * u;
  s3GarageWall(K, g, W, H, gy);
  const spot = g.createRadialGradient(x, H * 0.2, 10 * u, x, gy, 560 * u); spot.addColorStop(0, 'rgba(255,238,195,0.55)'); spot.addColorStop(1, 'rgba(255,238,195,0)'); R(0, 0, W, H, spot);
  R(x - 3 * u, 0, 6 * u, H * 0.1, '#1a1a1a'); poly([[x - 60 * u, H * 0.14], [x + 60 * u, H * 0.14], [x + 22 * u, H * 0.095], [x - 22 * u, H * 0.095]], '#2f5a3a');
  K.ell(x, gy + 34 * u, 400 * u, 24 * u, 0, 'rgba(0,0,0,0.45)');
  if (off) {
    s3SideCar(K, x, gy + 36 * u, k, '#1f3f7a', S3_VETTE_BODY, S3_VETTE_GLASS, [-150, 152]);
    poly([[-238, 78], [-60, 82], [120, 90], [236, 66], [236, 62], [120, 85], [-60, 77], [-238, 73]].map(([a, b]) => [x + a * k, gy + 36 * u - b * k]), 'rgba(170,200,255,0.4)');   // light along the shoulder
    for (let i = 0; i < 4; i++) R(x + (78 + i * 9) * k, gy + 36 * u - 74 * k, 4 * k, 22 * k, '#0f1f3e');   // the fender's gills
    R(x - 240 * k, gy + 36 * u - 44 * k, 14 * k, 7 * k, '#d8dadc'); R(x + 226 * k, gy + 36 * u - 48 * k, 14 * k, 7 * k, '#d8dadc'); circle(x - 234 * k, gy + 36 * u - 78 * k, 5 * k, '#c23a2a');
    poly([[W * 0.04, H * 0.93], [W * 0.1, H * 0.84], [W * 0.2, H * 0.86], [W * 0.27, H * 0.83], [W * 0.33, H * 0.94]], '#9a8f7a');   // the cover, in a heap
    K.text('1970 CORVETTE LT-1', cx, H * 0.2, 50, '#f2eee4'); K.text("Bill's", cx, H * 0.2 + 42 * u, 22, '#e8c84a', '"IBM Plex Mono", monospace', 500);
  } else {
    const at = ([a, b]) => [x + a * k, gy + 36 * u - b * k];
    poly([[-252, 0], [-250, 84], [-200, 112], [-120, 104], [-56, 146], [6, 148], [72, 104], [130, 112], [190, 104], [250, 66], [256, 0]].map(at), '#9a8f7a');
    for (const [a, b, c] of [[-230, 92, -238], [-150, 104, -160], [-60, 140, -90], [10, 144, 20], [80, 100, 96], [160, 104, 170], [225, 78, 236]]) poly([[a, b], [a + 7, b - 2], [c + 5, 2], [c - 5, 2]].map(at), 'rgba(40,34,24,0.28)');   // folds
  }
}
const S3_SCENES = {
  s3ch1: s3ChapterCard(1), s3ch2: s3ChapterCard(2), s3ch3: s3ChapterCard(3), s3ch4: s3ChapterCard(4), s3ch5: s3ChapterCard(5),
  s3vic: (g, W, H, t) => s3VicScene(g, W, H, t, false), s3vic2: (g, W, H, t) => s3VicScene(g, W, H, t, true),
  s3tarp: (g, W, H, t) => s3TarpScene(g, W, H, t, false), s3tarp2: (g, W, H, t) => s3TarpScene(g, W, H, t, true),
  s3shelf: (g, W, H, t) => STORY_SCENES.trophy(g, W, H, t), s3shelf2: (g, W, H, t) => STORY_SCENES.trophy(g, W, H, t, 'HILLCLIMB 1ST'), s3shelf3: (g, W, H, t) => STORY_SCENES.trophy(g, W, H, t, 'COUNTY CUP'),
  // Rosa by her muddy blue rally car at the edge of the woods, a yellow cap, a braid, a driving suit tied at the waist
  s3rosa(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, ell, poly} = K, gy = H * 0.7;
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#8fb2d8'); sky.addColorStop(1, '#f2dcb0'); R(0, 0, W, gy, sky);
    for (let i = 0; i < 34; i++) { const x = (i * 173.9) % (W * 1.1) - W * 0.05, h = (150 + (i * 67) % 190) * u, c = ['#b8561e', '#d8962a', '#8a3a1e', '#2f4a2c', '#c9742a'][i % 5]; R(x - 5 * u, gy - h * 0.5, 10 * u, h * 0.5, '#4a3524'); if (i % 5 === 3) poly([[x - 46 * u, gy - h * 0.2], [x + 46 * u, gy - h * 0.2], [x, gy - h * 1.15]], c); else ell(x, gy - h * 0.7, 58 * u, h * 0.38, 0, c); }
    R(0, gy, W, H - gy, '#8a7050'); for (let i = 0; i < 60; i++) ell((i * 211.3) % W, gy + ((i * 57.7) % (H - gy)), 9 * u, 3 * u, 0, i % 2 ? '#a08562' : '#6e583e');
    const x0 = cx + 210 * u, y0 = gy + 66 * u, k = 1.35 * u;
    s3SideCar(K, x0, y0, k, '#1f4fa3', [[-220, 28], [-224, 82], [-205, 104], [-110, 104], [96, 98], [206, 86], [226, 60], [224, 28]], [[-128, 102], [-84, 150], [26, 150], [86, 99]], [-138, 142]);
    R(x0 - 32 * k, y0 - 150 * k, 6 * k, 50 * k, '#1f4fa3'); R(x0 - 232 * k, y0 - 142 * k, 62 * k, 8 * k, '#1f4fa3'); R(x0 - 200 * k, y0 - 136 * k, 8 * k, 34 * k, '#1f4fa3');
    for (let i = 0; i < 46; i++) ell(x0 + ((i * 97.3) % 430 - 215) * k, y0 - (30 + (i * 31.7) % 40) * k, (5 + i % 7) * k, (3 + i % 4) * k, 0, 'rgba(122,92,58,0.75)');   // mud
    for (const w of [-138, 142]) { circle(x0 + w * k, y0 - 33 * k, 34 * k, '#121211'); circle(x0 + w * k, y0 - 33 * k, 23 * k, '#d8a62a'); circle(x0 + w * k, y0 - 33 * k, 8 * k, '#6a5010'); }
    const x = cx - 180 * u, top = H * 0.19;
    poly([[x + 40 * u, top + 60 * u], [x + 78 * u, top + 90 * u], [x + 84 * u, top + 250 * u], [x + 62 * u, top + 262 * u], [x + 50 * u, top + 120 * u]], '#241a16');   // the braid
    s3Portrait(K, x, top, {coat: '#e8e4da', shirt: '#e8e4da', skin: '#c08a62', skinD: '#a2704c', hair: '#241a16', brow: -2});
    rr(x - 122 * u, top + 380 * u, 244 * u, 320 * u, 30 * u, '#1f4fa3'); rr(x - 128 * u, top + 372 * u, 256 * u, 34 * u, 16 * u, '#173c7e'); R(x - 118 * u, top + 270 * u, 236 * u, 18 * u, '#1f4fa3');
    circle(x - 125 * u, top + 438 * u, 25 * u, '#c08a62'); circle(x + 125 * u, top + 438 * u, 25 * u, '#c08a62');
    poly([[x - 64 * u, top + 74 * u], [x - 66 * u, top + 26 * u], [x + 66 * u, top + 26 * u], [x + 64 * u, top + 74 * u], [x + 54 * u, top + 44 * u], [x - 54 * u, top + 44 * u]], '#241a16');
    g.fillStyle = '#d8b62a'; g.beginPath(); g.ellipse(x, top + 34 * u, 68 * u, 52 * u, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(x + 26 * u, top + 36 * u, 66 * u, 12 * u, 0, 0, Math.PI * 2); g.fill();
    s3Smile(K, g, x + 2 * u, top + 116 * u, 24, 20);
  },
  // The end: the garage at dusk, the sign lit, the Corvette and your three-wheeler outside
  s3end(g, W, H, t) {
    const K = sceneKit(g, W, H), {u, cx, R, rr, circle, poly} = K, gy = H * 0.68;
    const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#141a34'); sky.addColorStop(0.6, '#5a3f66'); sky.addColorStop(1, '#e88a4e'); R(0, 0, W, gy, sky);
    for (let i = 0; i < 50; i++) R((i * 211.7) % W, (i * 57.3) % (gy * 0.45), 2 * u, 2 * u, `rgba(255,250,230,${0.25 + 0.4 * Math.abs(Math.sin(t * 0.7 + i))})`);
    R(cx - 330 * u, gy - 250 * u, 660 * u, 250 * u, '#6a645a'); R(cx - 340 * u, gy - 262 * u, 680 * u, 16 * u, '#3a362f');
    R(cx - 130 * u, gy - 150 * u, 260 * u, 150 * u, '#ffdf9a'); R(cx - 130 * u, gy - 160 * u, 260 * u, 14 * u, '#c9c4b6');
    const glow = g.createRadialGradient(cx, gy - 40 * u, 10 * u, cx, gy - 40 * u, 380 * u); glow.addColorStop(0, 'rgba(255,215,140,0.45)'); glow.addColorStop(1, 'rgba(255,215,140,0)'); R(0, 0, W, H, glow);
    rr(cx - 170 * u, gy - 244 * u, 340 * u, 66 * u, 4 * u, '#b01e1a'); K.text("BILL'S & FAMILY", cx, gy - 209 * u, 48, '#fff6dc');
    R(0, gy, W, H - gy, '#2c2a2c'); poly([[cx - 130 * u, gy], [cx + 130 * u, gy], [cx + 260 * u, H], [cx - 260 * u, H]], 'rgba(255,215,140,0.16)');
    s3SideCar(K, cx + 60 * u, gy + 70 * u, 0.95 * u, '#1f3f7a', S3_VETTE_BODY, S3_VETTE_GLASS, [-150, 152]);
    const ax = cx - 280 * u, ay = gy + 70 * u; for (const [w, r] of [[-34, 26], [42, 26]]) { circle(ax + w * u, ay - r * u, r * u, '#121211'); circle(ax + w * u, ay - r * u, 10 * u, '#c8c4ba'); }
    rr(ax - 44 * u, ay - 74 * u, 62 * u, 14 * u, 6 * u, '#1a1a1a'); poly([[ax - 10 * u, ay - 62 * u], [ax + 30 * u, ay - 70 * u], [ax + 50 * u, ay - 40 * u], [ax, ay - 34 * u]], '#c4261e'); g.strokeStyle = '#8a8c90'; g.lineWidth = 6 * u; g.beginPath(); g.moveTo(ax + 42 * u, ay - 26 * u); g.lineTo(ax + 22 * u, ay - 98 * u); g.lineTo(ax + 4 * u, ay - 100 * u); g.stroke();
    K.text('THE END OF THE SEASON', cx, H * 0.1, 58, '#f2eee4'); K.text('and the start of the next one', cx, H * 0.1 + 48 * u, 22, '#e8c84a', '"IBM Plex Mono", monospace', 500);
  }
};
