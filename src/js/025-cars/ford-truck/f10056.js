// The 1956 Ford F-100 Custom Cab (the second generation's last year, and the only one with the wraparound windshield): the
// 272 Y-block V8 (173 hp gross at 4,400 rpm, 353 Nm / 260 lb-ft at 2,400), three on the tree, a 3.73 axle, solid axle and
// drums at both ends (gross figures: the game drives it on our estimate of the net ones, 138 hp and 312 Nm), 1,520 kg. 110 in between the axles, 4.80 m long, 1.93 wide, 1.91 high. The look: a round-shouldered
// hood standing between fat fenders, a wide two-bar grille with its lamps in the fender fronts, upright windshield
// pillars, a narrow box with pontoon fenders and running boards. This one wears the big back window.
{
const T = truckKit({
  wb: 2.794, W: 0.955, track: 0.77, tw: 0.092, r: 0.36, nose: 2.07, tail: -2.4, nb: 0.62, tb: 0.62, sill: 0.44, belt: 1.3,
  PF: TK.round(0.46, 0.42, 0.44), PR: TK.round(0.45, 0.4, 0.44), flare: {m: 'paint', v: [0.93, 0.967], th: 0.03, zc: 0.4, out: 0.012},
  fz: [[0.7, 1.05], [0.95, 1.09], [1.35, 1.12], [1.75, 1.11], [1.98, 1.06], [2.07, 0.98]], hz: [[0.66, 1.32], [1.1, 1.32], [1.6, 1.29], [1.9, 1.24], [2.07, 1.14]], hw: 0.68, step: 0.275, fn: 9, hn: 7, rt: 0.09,
  cab: {u0: -0.62, u1: 0.72, foot: 0.62, head: 0.3, top: 1.9, hb: 0.82, ht: 0.74, qr: -0.4, W: 0.9, doors: [0.62, -0.38], handles: [[-0.31, -0.16]], hm: 'chrome', hzz: 1.17, pillars: [[0.36, 0.375, 'chrome']], win: [1.4, 1.74, 0.7]},
  bed: {kind: 'step', u1: -0.68, rail: 1.18, floor: 0.76, hb: 0.68, gate: 0.62, fen: 0.62, ft: 1.02, fw: 0.955}, front: 'solid', dv: 0
});
const {box, add, dec} = T;
// ---- the face: a dark mouth right across, two chrome bars, the lamps in the fender fronts, the crest on the hood
add('black', 2.05, 2.082, -0.66, 0.66, 0.68, 0.94, {t: 'round', rr: 0.03}); T.rim('chrome', 2.09, 0.68, 0.665, 0.955, 0.025); add('chrome', 2.07, 2.105, -0.66, 0.66, 0.79, 0.835, {t: 'round', rr: 0.012}); for (const v of [0.22, 0.44]) add('chrome', 2.075, 2.092, v - 0.012, v + 0.012, 0.69, 0.94);
T.lamp(2.11, 0.79, 0.86, 0.088); add('amber', 2.08, 2.1, 0.74, 0.84, 0.68, 0.73, {t: 'round', rr: 0.01}); add('paint', 2.02, 2.085, -0.62, 0.62, 0.95, 1.1, {t: 'round', rr: 0.03});
add('chrome', 2.085, 2.095, -0.11, 0.11, 1.02, 1.09, {t: 'round', rr: 0.02}); add('acc1', 2.094, 2.1, -0.07, 0.07, 1.035, 1.075, {k: 'tl'}); add('chrome', 1.6, 1.9, -0.012, 0.012, 1.22, 1.29, {only: 's'});
T.bumper('chrome', 1, 2.23, 0.94, 0.47, 0.6, {d: 0.07, sw: 0.06}); T.plate(2.23, 0.54, 1); add('under', 1.9, 2.17, 0.4, 0.48, 0.46, 0.58);
// ---- running boards, chrome trim, mirrors
add('trim', -0.72, 0.86, 0.8, 0.95, 0.4, 0.45, {t: 'round', rr: 0.015}); add('chrome', 0.8, 1.02, 0.945, 0.962, 0.95, 0.98);
T.mirror('chrome', 0.5, 1.34, {w: 0.13, h: 0.13, out: 0.12, rr: 0.05}); T.wipers(1.335);
// ---- the tail: round lamps on stalks beside the box, the bumper, the chains across the gate
for (const r of [1]) { add('chrome', -2.12, -2.02, 0.72, 0.85, 0.84, 0.97, {t: 'cyl'}); add('red', -2.135, -2.1, 0.735, 0.835, 0.855, 0.955, {t: 'cyl'}); }
add('chrome', -2.412, -2.398, -0.09, 0.09, 1.1, 1.13); add('trim', -2.41, -2.396, -0.5, 0.5, 0.86, 1.02, {k: 'ks', only: 's'}); add('paint', -2.414, -2.398, -0.49, 0.49, 0.87, 1.01, {});
T.bumper('chrome', -1, -2.57, 0.9, 0.46, 0.58, {d: 0.07, sw: 0.04}); add('under', -2.52, -2.36, 0.38, 0.46, 0.48, 0.56); add('plate', -2.42, -2.414, 0.18, 0.48, 0.66, 0.79, {one: 1}); add('chrome', -2.5, -2.0, 0.55, 0.6, 0.34, 0.39, {t: 'cyl', one: 1});
defineCar('f10056', {
  car: {
    fuel: 'carb', short: 'F-100 Custom Cab', year: 1956, drive: 'rear', mass: 1520, r: 0.36, fd: 3.73, gears: [2.78, 1.61, 1.0], rev: 3.38, gate: 'col3',
    hp: 138, hpRpm: 4000, peakTq: 312, tqPeak: 2400, idle: 600, redline: 4800, gaugeMax: 6000, wb: 2.794, front: 0.56, cyl: 8, inertia: 2.8, stallRpm: 1700,
    grip: [0.69, 0.69], eyeH: 1.58, eyeHor: 0.47, paint: '#4f8f8a', lowFrac: 0.76, idleTq: 0.35, cgH: 0.72, dragMul: 1.75, tank: 64, tow: 1600, bodyRoll: 0.09,
    engine: '272 Y-block V8, two-barrel carburetor: 138 hp at 4,000 rpm, 312 Nm (230 lb-ft) at 2,400 rpm, net (sold as 173 hp gross)', note: 'Three on the tree, drum brakes and a solid front axle. Look well ahead',
    blurb: 'A 1956 Ford F-100: one year only for this wraparound windshield, and the truck half the hot rodders in America wanted. A Y-block V8, three on the tree, and fenders you could sleep on.',
    dims: {len: 4.8, wid: 1.93, hgt: 1.9}, shape: T.shape({hub: '#e8e4d8'}), smooth: T.smooth({mats: {acc1: '#a83226'}, wheel: {style: 'dish', hub: '#e8e4d8'}}),
    ix: {dash: '#4f8f8a', trim: '#d8d2c0', hoodY: 0.66, wheel: 3, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 1, name: 'Ford F-100', price: 24000, years: [1953, 1956]},
  family: 'Ford F-150', gen: 'F-100 2nd gen (1953-56)',
  engine: ['Ford 272 Y-block V8', 285], maker: 'ford', engineCost: 1500,
  swaps: ['fox87', 'fe427', 'mustang03', 'ls1'],
  sound: ['v8', {lope: 0.3, pk1: [70, 11], gain: 1.02, tick: 0.04}], esl: 'sbcY',
  autoBox: {gears: [2.4, 1.47, 1.0], rev: 2.0, name: 'Fordomatic three-speed'}, truck: true,
  cabin: {dash: 'metal', seat: 'bench', seatCol: '#3f6f6b', ins: '#d8d2c0', pat: 'pleat', rear: 'none', floor: 'rubber', doors: 2, cluster: 'flat', wheel: 'horn', win: 'crank', wing: true, hb: 'pull', radio: 'am', console: 'none', vents: 'none', autoShift: 'column'}
});
T.cab3d('f10056');
}
