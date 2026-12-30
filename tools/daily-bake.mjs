// Lays out the daily challenge's days and times each one (src/js/371-daily-list.js). Build first: node tools/build.mjs
//   node tools/daily-bake.mjs [--days 400]     add days until the list is this long; what is there already stays as it is
//   node tools/daily-bake.mjs --retime [--from 2027-01-05]     time the days from that one on again, after the physics changed
//   node tools/daily-bake.mjs --list 60        print the first days
// Old days never change, so a challenge is the same before and after an update. New cars and tracks come into the days
// added after them. Every day is driven by the scripted driver (daily-bot.mjs) and kept only if it gets round cleanly.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadBot } from './daily-bot.mjs';
import { ROOT } from './lib/game-data.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const G = loadBot(), ask = code => JSON.parse(G.run(`JSON.stringify(${code})`));
const FROM = ask('DAILY_FROM'), old = ask('DAILY_LIST').filter(Boolean), days = Number(arg('--days', 400));
const time = q => ask(`botBest(${JSON.stringify(q)})`);
const text = q => [q.car, q.map, q.laps, q.tod, q.wx, q.kit, q.sec.toFixed(1)].join(' ').replace('  ', ' - ');
const parse = s => { const [car, map, laps, tod, wx, kit, sec] = s.split(' '); return { car, map, laps: +laps, tod, wx, kit: kit === '-' ? '' : kit, sec: +sec }; };
const dayOf = i => new Date(Date.parse(FROM) + i * 864e5).toISOString().slice(0, 10);

if (process.argv.includes('--list')) { old.slice(0, Number(arg('--list', 60))).forEach((s, i) => console.log(dayOf(i), s)); process.exit(); }
let list = old.map(parse);
const save = () => writeFileSync(join(ROOT, 'src/js/371-daily-list.js'), `/* ---------- the daily challenge: its days ---------- */
// Written by tools/daily-bake.mjs, never by hand: one line a day from DAILY_FROM on, "car track laps time-of-day weather
// parts seconds". The seconds are the scripted driver's; the medals are worked out from them (372-daily.js). Only ever
// added to at the end, so no day's challenge changes once it is out. After the last day it starts again from the first.
const DAILY_FROM = '${FROM}';
const DAILY_LIST = \`
${list.map(text).join('\n')}
\`.trim().split('\\n');
`);
if (process.argv.includes('--retime')) {
  const from = arg('--from', FROM);
  list.forEach((q, i) => { if (dayOf(i) < from) return; const r = time(q); if (r.t) q.sec = r.t; else console.log('could not time', dayOf(i), text(q), r.fail); });
} else {
  // Its own random numbers, moved on by the days there are
  let s = 20261230 + list.length * 7919; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const pick = (L, w) => { let k = rnd() * L.reduce((a, q) => a + w(q), 0); for (const q of L) if ((k -= w(q)) <= 0) return q; return L[L.length - 1]; };
  const cars = ask(`ROSTER.filter(r => CARS[r.body] && !r.special && !r.noAI).map(r => ({id: r.body, hp: r.hp, tier: r.tier, truck: isTrucky(r), bike: isBike(r.body), dirtBike: !!CARS[r.body].dirtBike, atc: r.body === 'atc110', trike: !!CARS[r.body].trikeTips && !isBike(r.body), awd: CARS[r.body].drive === 'awd'}))`)
    .filter(c => !c.trike || c.atc);
  // Which cars suit which track. Small machines (under 30 hp) keep to the short ones
  const road = c => !c.dirtBike && !c.atc && c.hp >= 40, small = c => !c.dirtBike && !c.atc, loose = c => c.dirtBike && c.hp > 20 || !c.bike && !c.atc && (c.truck || c.awd || c.tier === 1);
  const fast = c => road(c) && c.hp >= 60, dirt = c => c.dirtBike && c.hp > 20 || c.atc;
  const TRACKS = [['circuit', road, 3], ['short', small, 3], ['plot', small, 2], ['dirt', c => loose(c) || c.atc, 2.5], ['mx', dirt, 3], ['coyote', dirt, 2], ['rally', loose, 3], ['forest', loose, 2.5], ['oval', fast, 1.5],
    ['airfield', road, 2], ['pass', c => road(c) && !c.bike, 2.5], ['lakeside', road, 3], ['kestrel', road, 3], ['mesa', fast, 3]];
  const LOOSE = ['dirt', 'mx', 'coyote', 'rally', 'forest'];
  let left = cars.filter(c => !list.slice(-Math.min(cars.length - 1, list.length)).some(q => q.car === c.id)), tries = 0, wide = 0;
  const lastUse = id => { for (let i = list.length - 1; i >= 0; i--) if (list[i].car === id) return list.length - i; return 1e9; };
  while (list.length < days && ++tries < days * 20) {
    // Every car once before any comes round again (a car nobody could time is passed over)
    if (!left.length) left = cars.slice();
    let near = list.slice(-3).map(q => q.map); const yday = list.length ? cars.find(c => c.id === list[list.length - 1].car) : null;
    const c = pick(left, q => lastUse(q.id) < 60 ? 0.01 : yday && q.bike && yday.bike ? 0.15 : yday && !q.bike && q.tier === yday.tier ? 0.6 : 1);
    const T = TRACKS.filter(t => t[1](c) && !near.includes(t[0]));
    if (!T.length) { if (++wide > 40) { left.splice(left.indexOf(c), 1); wide = 0; } continue; }
    const map = pick(T, t => t[2])[0], off = LOOSE.includes(map), k = rnd();
    const wx = c.bike || c.atc || map === 'oval' ? 'dry' : k < 0.72 ? 'dry' : k < 0.88 || off ? 'rain' : 'snow';
    const tod = pick([['day', 5], ['morning', 2], ['evening', 2], ['night', c.bike || c.atc ? 0 : 1.3]], t => t[1])[0];
    // The parts: tires for the ground, now and then a mildly tuned car, otherwise stock
    const kit = c.bike || c.atc ? '' : wx === 'snow' ? 'w' : off ? (c.awd && c.tier === 3 || rnd() < 0.4 ? 'g' : 'd') : wx === 'dry' && rnd() < 0.2 ? 's' : '';
    const q = { car: c.id, map, laps: 1, tod, wx, kit }; let r = time(q);
    if (r.t && r.t < 70) { q.laps = r.t < 45 ? 3 : 2; r = time(q); }
    if (!r.t || r.off > 1.5 || r.pen || r.tips > 0 || r.t > 210 || r.t > r.ideal * 1.2 || r.t < r.ideal * 0.88) { if (++wide > 14) { console.log('passed over', c.id); left.splice(left.indexOf(c), 1); wide = 0; } continue; }
    wide = 0; q.sec = r.t; list.push(q); left.splice(left.indexOf(c), 1);
    if (list.length % 50 === 0) { save(); console.log(list.length); }   // (stopped part way, it goes on from here next time; build in between)
  }
}
save();
console.log(`${list.length} days, ${dayOf(0)} to ${dayOf(list.length - 1)}`);
process.exit();
