// The 1998 Dodge Dakota R/T: the 5.9 Magnum V8 (250 hp at 4,400 rpm, 468 Nm / 345 lb-ft at 3,200) in the mid-size Dodge, a 46RE
// four-speed automatic only, 1,780 kg. 111.9 in between the axles, 4.97 m long, 1.82 wide, 1.63 high. Published: 6.9 to 7.1 s to 60, a
// 15.5 s quarter at 89. The 3.92 axle and 255/55R17 tires are from memory. The look: the big Ram's nose in a smaller size, a
// crosshair grille ahead of dropped fenders, one color all over, fog lamps, wide 17-inch wheels.
{
const T = truckKit({
  wb: 2.842, W: 0.9, track: 0.75, tw: 0.127, r: 0.356, nose: 2.2, tail: -2.56, nb: 0.48, tb: 0.44, sill: 0.38, belt: 1.04,
  PF: TK.round(0.45, 0.375, 0.38), PR: TK.round(0.45, 0.375, 0.4), flare: {m: 'paint', v: [0.875, 0.912], th: 0.03, zc: 0.375, out: 0.012},
  fz: [[0.92, 1.01], [1.5, 1.0], [1.95, 0.94], [2.2, 0.84]], hz: [[0.84, 1.065], [1.3, 1.07], [1.95, 1.03], [2.13, 0.98], [2.2, 0.95]], hw: 0.7, step: 0.04, stepN: 0.05, hn: 8, fn: 8,
  cab: {u0: -0.54, u1: 0.92, foot: 0.96, head: 0.36, top: 1.635, hb: 0.785, ht: 0.68, qr: -0.37, doors: [0.86, -0.37], handles: [[-0.29, -0.12]], hm: 'paint', hzz: 0.92, pillars: [], win: [1.13, 1.47, 0.6]},
  bed: {u1: -0.59, rail: 1.05, floor: 0.7, wall: 0.09, gate: 0.65}, front: '2wd'
});
const {box, add, dec} = T;
// ---- the face
add('paint', 2.14, 2.25, -0.42, 0.42, 0.64, 0.955, {t: 'round', rr: 0.04}); add('black', 2.243, 2.257, -0.35, 0.35, 0.685, 0.91, {t: 'round', rr: 0.015}); T.grid('trim', 2.263, 0.34, 0.69, 0.905, 4, 0, 0.008); add('paint', 2.253, 2.273, -0.36, 0.36, 0.782, 0.815); add('paint', 2.253, 2.273, -0.02, 0.02, 0.68, 0.915, {one: 1}); add('acc1', 2.271, 2.28, -0.04, 0.04, 0.775, 0.822, {k: 'tl'});
add('trim', 2.08, 2.205, 0.44, 0.83, 0.64, 0.81, {t: 'round', rr: 0.025}); add('lens', 2.1, 2.217, 0.46, 0.72, 0.66, 0.795, {t: 'round', rr: 0.03, lens: 1}); add('amber', 2.05, 2.2, 0.725, 0.85, 0.66, 0.785, {t: 'round', rr: 0.02});
T.bumper('paint', 1, 2.33, 0.895, 0.34, 0.62, {d: 0.17, sw: 0.07, rr: 0.05}); add('black', 2.323, 2.336, -0.42, 0.42, 0.4, 0.52); T.plate(2.337, 0.565, 1); add('trim', 2.24, 2.275, 0.58, 0.72, 0.4, 0.54, {t: 'cyl'}); add('lens', 2.255, 2.283, 0.593, 0.707, 0.413, 0.527, {t: 'cyl'});
// ---- the sides, the tail
add('acc1', -1.02, -0.72, 0.896, 0.905, 0.87, 0.93, {k: 'tl'}); add('paint', -0.9, 0.9, 0.8, 0.9, 0.3, 0.4, {t: 'round', rr: 0.03}); T.mirror('paint', 0.66, 1.06, {w: 0.17, h: 0.15, out: 0.05, d: 0.08, rr: 0.03}); T.wipers();
add('red', -2.58, -2.55, 0.69, 0.88, 0.76, 1.0, {t: 'round', rr: 0.02}); add('clear', -2.581, -2.552, 0.69, 0.88, 0.68, 0.755, {t: 'round', rr: 0.015}); add('trim', -2.574, -2.558, -0.1, 0.1, 0.95, 0.99); add('acc1', -2.572, -2.558, 0.34, 0.56, 0.74, 0.8, {k: 'tl', one: 1});
T.bumper('paint', -1, -2.65, 0.885, 0.38, 0.57, {d: 0.12, sw: 0.045, rr: 0.04}); T.plate(-2.65, 0.48); add('chrome', -2.6, -2.2, 0.48, 0.55, 0.27, 0.34, {t: 'cyl', one: 1});
defineCar('dakotart98', {
  car: {
    short: 'Dakota R/T', year: 1998, drive: 'rear', mass: 1780, r: 0.356, fd: 3.92, gears: [3.49, 2.16, 1.4, 1.0, 0.78], rev: 3.55,
    hp: 250, hpRpm: 4400, peakTq: 468, tqPeak: 3200, idle: 700, redline: 5000, gaugeMax: 7000, wb: 2.842, front: 0.59, cyl: 8, inertia: 3.1, stallRpm: 2100,
    grip: [0.85, 0.85], eyeH: 1.31, eyeHor: 0.47, paint: '#46245e', lowFrac: 0.84, idleTq: 0.38, cgH: 0.6, dragMul: 1.3, tank: 83, tow: 900, bodyRoll: 0.055,
    engine: '5.9 Magnum V8: 250 hp at 4,400 rpm, 468 Nm (345 lb-ft) at 3,200 rpm', note: 'A big V8 in a small truck, and the tail knows it. Every one was an automatic: the five-speed is a conversion',
    blurb: 'A 1998 Dodge Dakota R/T: the last of the compact muscle trucks. Purple, loud, and rated to tow about as much as a sedan, because the suspension was for going around corners.',
    dims: {len: 4.973, wid: 1.816, hgt: 1.635}, shape: T.shape({hub: '#cfd2d5'}), smooth: T.smooth({mats: {acc1: '#c8232b'}, wheel: {style: 'alloy', spokes: 5, hub: '#cfd2d5'}}),
    ix: {dash: '#2c2d31', trim: '#3a3b40', hoodY: 0.63, wheel: 4, cluster: 'pod', long: true}
  },
  roster: {tier: 2, name: 'Dodge Dakota R/T', price: 11500, years: [1998, 2003]},
  family: 'Dodge Dakota', gen: '2nd gen R/T (1998-2003)',
  engine: ['Dodge 5.9 Magnum V8', 265], maker: 'chrysler', engineCost: 2600,
  swaps: ['hellcat15', 'viper96', 'lilred78'], swapInto: ['cherokee93', 'ram91', 'lilred78'],
  sound: ['v8', {lope: 0.22, pk1: [72, 12], gain: 1.2, rasp: 0.14}], esl: 'sbc',
  autoBox: {gears: [2.45, 1.45, 1.0, 0.69], rev: 2.21, name: '46RE four-speed automatic'}, factoryBox: 'auto', safety: 'abs', truck: true, parked: true,
  cabin: {dash: 'nineties', seat: 'bucket', seatCol: '#2b2c30', ins: '#3b3d43', pat: 'plain', rear: 'none', floor: 'carpet', doors: 2, cluster: 'pod', wheel: 'bag', win: 'power', hb: 'pedal', radio: 'cd', console: 'long', vents: 'round', autoShift: 'column'}
});
T.cab3d('dakotart98');
}
