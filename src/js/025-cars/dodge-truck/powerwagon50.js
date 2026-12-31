// The 1950 Dodge Power Wagon (WDX, B-2-PW, 1946-68 almost unchanged): the Army's three-quarter-ton weapons carrier with a
// civilian cab. The 230 flathead six (94 hp gross at 3,200 rpm, 251 Nm / 185 lb-ft at 1,200), a four-speed truck box
// (6.40 / 3.09 / 1.69 / 1.00), a two-speed transfer case (1.96 low), 5.83 axles, 9.00-16 tires, 2,310 kg. 126 in between the
// axles; length, width and the drag are our estimates from photographs and the frame drawing (5.04 m over the winch, 2.00
// wide, 1.96 high). About 50 mph is all it has. The look: flat military fenders, a tall narrow hood with an upright barred
// radiator guard, headlamps standing free on the fenders, a front winch, an express box with fenders of its own.
{
const T = truckKit({
  wb: 3.2, W: 1.0, track: 0.82, tw: 0.112, r: 0.43, nose: 2.12, tail: -2.42, nb: 0.86, tb: 0.72, sill: 0.62, belt: 1.45,
  PF: TK.flat(0.5, 1.0, 0.62, 0.86, 0.13), PR: TK.round(0.52, 0.47, 0.62),
  fz: [[0.8, 0.72], [0.98, 0.9], [1.15, 1.06], [1.3, 1.1], [1.95, 1.1], [2.06, 1.06], [2.12, 0.98]], hz: [[0.7, 1.46], [1.4, 1.45], [2.0, 1.43], [2.12, 1.4]], hw: 0.4, step: 0.6, stepN: 0.6, fn: 12, hn: 3, rt: 0.06, faceIn: 0.02,
  cab: {u0: -0.42, u1: 0.78, foot: 0.7, head: 0.56, top: 1.95, hb: 0.74, ht: 0.69, qr: -0.2, W: 0.8, doors: [0.7, -0.17], handles: [[-0.1, 0.05]], hm: 'chrome', hzz: 1.32, pillars: [], win: [1.55, 1.8, 0.4]},
  bed: {kind: 'step', u1: -0.5, rail: 1.34, floor: 0.92, hb: 0.76, gate: 0.7, fen: 0.66, ft: 1.12, fw: 1.0}, front: 'solid', dv: 0.25, tc: 0.1
});
const {box, add, dec} = T;
// ---- the face: the radiator shell behind upright bars, lamps on posts, the winch on a channel bumper
add('paint', 2.04, 2.14, -0.39, 0.39, 0.86, 1.42, {t: 'round', rr: 0.04}); add('black', 2.13, 2.146, -0.32, 0.32, 0.9, 1.34); for (let i = -4; i <= 4; i++) add('paint', 2.14, 2.17, i * 0.075 - 0.013, i * 0.075 + 0.013, 0.87, 1.37, {one: 1}); for (const z of [0.87, 1.35]) add('paint', 2.14, 2.172, -0.33, 0.33, z, z + 0.035);
add('paint', 1.92, 2.08, 0.5, 0.7, 1.13, 1.33, {t: 'cyl'}); add('chrome', 2.07, 2.1, 0.49, 0.71, 1.12, 1.34, {t: 'cyl'}); add('lens', 2.08, 2.11, 0.505, 0.695, 1.135, 1.325, {t: 'cyl', lens: 1}); add('trim', 1.98, 2.02, 0.58, 0.62, 1.08, 1.15); add('amber', 1.98, 2.05, 0.84, 0.92, 1.1, 1.17, {t: 'cyl'});
add('trim', 2.3, 2.4, -0.86, 0.86, 0.6, 0.78); add('under', 2.0, 2.3, 0.36, 0.44, 0.62, 0.76); add('trim', 2.16, 2.3, -0.24, 0.24, 0.68, 0.86, {t: 'cyl', axis: 'v', one: 1}); add('under', 2.14, 2.31, 0.24, 0.3, 0.64, 0.9); add('under', 2.12, 2.3, 0.3, 0.44, 0.68, 0.88, {one: 1}); for (const v of [0.6]) add('trim', 2.39, 2.44, v - 0.03, v + 0.03, 0.66, 0.76);
// louvers down the hood sides, the hood's hinge line, the running boards
for (let i = 0; i < 7; i++) { const u = 1.05 + i * 0.12; add('trim', u, u + 0.05, 0.398, 0.408, 1.16, 1.32); } add('trim', 0.86, 2.04, -0.008, 0.008, 1.44, 1.468, {k: 'ks'});
add('trim', -0.45, 0.98, 0.76, 0.99, 0.6, 0.65); T.mirror('trim', 0.62, 1.55, {w: 0.13, h: 0.17, out: 0.16, rr: 0.03}); add('trim', 0.66, 0.68, -0.4, -0.02, 1.5, 1.515); T.tube('trim', [[0.578, 1.88], [0.712, 1.47]], -0.016, 0.016, 0.03, {one: 1}); add('trim', 0.66, 0.68, 0.06, 0.4, 1.5, 1.515, {one: 1});
// ---- the tail: small round lamps, the gate with its chains, a pintle hook
add('red', -2.3, -2.24, 0.82, 0.92, 0.92, 1.02, {t: 'cyl'}); add('under', -2.26, -2.1, 0.8, 0.86, 0.94, 1.0); for (const v of [0.23, 0.0]) add('paint', -2.44, -2.415, v ? v + 0.18 : -0.03, v ? v + 0.24 : 0.03, 0.84, 1.3, v ? {} : {one: 1});
add('plate', -2.446, -2.44, -0.45, -0.15, 0.9, 1.05, {one: 1}); add('trim', -2.52, -2.42, -0.86, 0.86, 0.6, 0.72); add('trim', -2.6, -2.5, -0.05, 0.05, 0.6, 0.7, {one: 1}); add('under', -2.5, -2.0, 0.55, 0.6, 0.5, 0.55, {t: 'cyl', one: 1});
defineCar('powerwagon50', {
  car: {
    fuel: 'carb', short: 'Power Wagon', year: 1950, drive: 'rear', partTime: true, lowRange: 1.96, mass: 2310, r: 0.43, fd: 5.83, gears: [6.4, 3.09, 1.69, 1.0], rev: 7.82, gate: 'p4',
    hp: 94, hpRpm: 3200, peakTq: 251, tqPeak: 1200, idle: 500, redline: 3600, gaugeMax: 5000, wb: 3.2, front: 0.53, cyl: 6, inertia: 2.2, stallRpm: 1400,
    grip: [0.64, 0.64], eyeH: 1.72, eyeHor: 0.47, paint: '#3f5a3a', lowFrac: 0.92, idleTq: 0.45, cgH: 0.88, dragMul: 3.4, tank: 68, tow: 2700, bodyRoll: 0.08,
    travel: [0.15, 0.17], leafHop: true, offGrip: 0.86, offDrag: 0.3, snowBase: 0.5, wade: 0.85,
    engine: '230 flathead six, one-barrel carburetor: 94 hp at 3,200 rpm, 251 Nm (185 lb-ft) at 1,200 rpm', note: 'About 50 mph and no more. Press {k:h} for 2H, 4H and 4L, and it will climb anything',
    blurb: 'A 1950 Dodge Power Wagon: the Army truck that came home and went to work. A flathead six, 5.83 axles, a winch, and no interest at all in the speed limit. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 5.04, wid: 2.0, hgt: 1.95}, shape: T.shape({hub: '#3f5a3a'}), smooth: T.smooth({wheel: {style: 'steel', hub: '#3f5a3a'}}),
    ix: {dash: '#3f5a3a', trim: '#2c2c28', hoodY: 0.68, wheel: 3, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 1, name: 'Dodge Power Wagon', price: 32000, years: [1946, 1968]},
  family: 'Dodge Power Wagon', gen: 'WDX (1946-68)',
  engine: ['Dodge 230 flathead six', 270], maker: 'chrysler', engineCost: 1200,
  swaps: ['ram', 'ls1'],
  sound: ['i6', {pk1: [82, 9], pk2: [230, 6], lp: [190, 0.2, 380], tick: 0.05, lope: 0.14, rasp: 0.1, gain: 1.0, whistle: 0, sub: 0.15, tw: [90000, 90001]}], esl: 'i6na',
  truck: true,
  cabin: {dash: 'metal', seat: 'bench', seatCol: '#3a3228', ins: '#463c30', pat: 'plain', rear: 'none', floor: 'metal', doors: 2, cluster: 'flat', wheel: 'big', win: 'crank', hb: 'lever', radio: 'none', console: 'none', vents: 'none', knob: 'tall', tcase: true}
});
T.cab3d('powerwagon50');
}
