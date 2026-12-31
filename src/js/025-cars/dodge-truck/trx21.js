// The 2021 Ram 1500 TRX: the Hellcat's supercharged 6.2 Hemi (702 hp at 6,100 rpm, 881 Nm / 650 lb-ft at 4,800), an eight-speed
// automatic, full-time four-wheel drive, 3.55 axles, 35-inch tires, about 34 cm of suspension travel, 2,900 kg. 145.1 in between
// the axles, 5.916 m long, 2.235 wide, 2.055 high. Published: 3.7 to 4.1 s to 60 (Ram says 4.5), a 12.3 to 12.7 s quarter at
// 107 to 110. The look: a high black face with the name across the grille, a scoop in the hood with three amber lamps in
// it, black flares 20 cm wider than a standard Ram's, tall tires, two big pipes.
{
const T = truckKit({
  wb: 3.686, W: 1.02, track: 0.925, tw: 0.16, r: 0.445, nose: 2.7, tail: -2.97, nb: 0.84, tb: 0.76, sill: 0.68, belt: 1.38,
  PF: TK.flat(0.56, 1.07, 0.68, 0.84, 0.2), PR: TK.flat(0.56, 1.07, 0.68, 0.76, 0.2), flare: {m: 'trim', v: [1.0, 1.112], th: 0.08, zc: 0.56, out: 0.03, flat: 1},
  fz: [[1.38, 1.35], [2.0, 1.34], [2.5, 1.29], [2.7, 1.22]], hz: [[1.42, 1.385], [1.9, 1.39], [2.4, 1.355], [2.62, 1.29], [2.7, 1.25]], hw: 0.8, hn: 7, fn: 7,
  cab: {u0: -1.1, u1: 1.38, foot: 1.45, head: 0.84, top: 2.045, hb: 0.89, ht: 0.765, qr: -0.9, doors: [1.32, 0.16, -0.9], handles: [[0.24, 0.42], [-0.8, -0.62]], hm: 'paint', hzz: 1.23, pillars: [[0.08, 0.21, 'trim']], win: [1.49, 1.84, 0.66]},
  bed: {u1: -1.15, rail: 1.42, floor: 1.02, wall: 0.1, gate: 0.78, cap: 1}, front: 'ifs', dv: 0.2, tc: 0.2, rcoil: 1
});
const {box, add, dec} = T;
// ---- the face: the black grille with its letters, slim lamps, a steel bumper with red hooks
add('trim', 2.67, 2.75, -0.62, 0.62, 0.88, 1.24, {t: 'round', rr: 0.04}); add('black', 2.747, 2.757, -0.57, 0.57, 0.91, 1.2, {t: 'round', rr: 0.03}); T.grid('trim', 2.766, 0.56, 0.915, 1.195, 5, 9, 0.01); add('acc2', 2.764, 2.78, -0.3, 0.3, 1.02, 1.1, {k: 'c'});
add('trim', 2.58, 2.72, 0.63, 1.0, 0.98, 1.19, {t: 'round', rr: 0.03}); add('lens', 2.6, 2.733, 0.655, 0.93, 1.04, 1.13, {t: 'round', rr: 0.02, lens: 1}); add('clear', 2.6, 2.731, 0.655, 0.95, 1.145, 1.17, {t: 'round', rr: 0.008}); add('amber', 2.52, 2.69, 0.935, 1.022, 1.0, 1.17, {t: 'round', rr: 0.02});
T.bumper('trim', 1, 2.84, 1.02, 0.66, 0.89, {d: 0.16, sw: 0.09, up: 0.06, rr: 0.035}); add('black', 2.832, 2.846, -0.42, 0.42, 0.7, 0.79); T.plate(2.847, 0.84, 1); add('lens', 2.74, 2.758, 0.7, 0.86, 0.76, 0.84, {t: 'round', rr: 0.015}); add('acc1', 2.78, 2.9, 0.48, 0.54, 0.66, 0.74, {t: 'cyl', k: 'tl'}); add('under', 2.4, 2.78, -0.6, 0.6, 0.52, 0.66, {t: 'round', rr: 0.03});
// the scoop with the three amber lamps
add('trim', 1.75, 2.4, -0.36, 0.36, 1.36, 1.455, {t: 'round', rr: 0.03, zf: 1.42}); add('black', 2.39, 2.408, -0.31, 0.31, 1.365, 1.41); add('amber', 2.4, 2.414, 0.18, 0.25, 1.378, 1.4); add('amber', 2.4, 2.414, -0.035, 0.035, 1.378, 1.4, {one: 1});
// ---- the sides
add('acc1', -1.75, -1.35, 1.018, 1.028, 1.24, 1.33, {k: 'tl'}); add('trim', 1.5, 1.85, 1.018, 1.028, 1.2, 1.25, {k: 'k'}); add('trim', -1.05, 1.28, 0.96, 1.09, 0.56, 0.64, {t: 'round', rr: 0.02});
T.mirror('trim', 1.12, 1.42, {w: 0.18, h: 0.21, out: 0.07, d: 0.1, rr: 0.03}); T.wipers();
// ---- the tail
add('red', -2.992, -2.96, 0.82, 1.0, 1.02, 1.37, {t: 'round', rr: 0.02}); add('clear', -2.996, -2.97, 0.85, 0.97, 1.12, 1.19, {t: 'round', rr: 0.012}); add('trim', -2.99, -2.968, -0.46, 0.46, 1.14, 1.24); add('acc2', -2.994, -2.984, -0.3, 0.3, 1.16, 1.22, {k: 'c'});
T.bumper('trim', -1, -3.085, 1.0, 0.64, 0.86, {d: 0.12, rr: 0.03}); T.plate(-3.085, 0.75); add('chrome', -3.07, -2.6, 0.62, 0.76, 0.52, 0.66, {t: 'cyl'}); add('acc1', -3.12, -3.04, 0.42, 0.48, 0.62, 0.7, {t: 'cyl', k: 'tl'});
defineCar('trx21', {
  car: {
    short: 'Ram 1500 TRX', year: 2021, drive: 'awd', awdFront: 0.4, mass: 2900, r: 0.445, fd: 3.55, gears: [5.79, 3.31, 2.1, 1.31, 1.0, 0.72], rev: 5.38,
    hp: 702, hpRpm: 6100, peakTq: 881, tqPeak: 4800, idle: 700, redline: 6200, gaugeMax: 7000, wb: 3.686, front: 0.58, cyl: 8, inertia: 3.2, stockSC: true, boostPsi: 11, stallRpm: 2800,
    curve: [[0, 0], [600, 380], [1500, 610], [2000, 700], [2500, 760], [3000, 810], [4000, 870], [4800, 881], [5500, 860], [6100, 820], [6300, 760], [6700, 480]],
    grip: [0.82, 0.82], launchGrip: 1.2, eyeH: 1.78, eyeHor: 0.47, paint: '#1c5aa6', lowFrac: 0.8, idleTq: 0.3, cgH: 0.84, dragMul: 2.1, tank: 125, tow: 3670, travel: [0.32, 0.34], bodyRoll: 0.08, offGrip: 0.9, offDrag: 0.22, wade: 0.81, snowBase: 0.5,
    engine: 'Supercharged 6.2 Hemi V8: 702 hp at 6,100 rpm, 881 Nm (650 lb-ft) at 4,800 rpm', note: 'All four wheels, all the time, and 13 inches of travel to land on. Every one is an eight-speed automatic: the six-speed is a conversion',
    blurb: 'A 2021 Ram 1500 TRX: three tons, 702 horsepower, and a T. rex eating a raptor printed under the hood lid. It will outrun a sports car across a plowed field, and drink a lake doing it.',
    dims: {len: 5.916, wid: 2.235, hgt: 2.055}, shape: T.shape({hub: '#3a3c40'}), smooth: T.smooth({mats: {acc1: '#c8232b', acc2: '#c9ccd0'}, wheel: {style: 'alloy', spokes: 6, hub: '#4a4c50'}}),
    ix: {dash: '#1d1e21', trim: '#2b2c30', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Ram 1500 TRX', price: 78000, years: [2021, 2024]},
  family: 'Dodge D-Series and Ram', gen: '5th gen Ram 1500 TRX (2021-24)',
  engine: ['Ram supercharged 6.2 Hemi V8 (TRX)', 335], maker: 'chrysler', engineCost: 19000,
  swaps: ['hellcat15', 'ramsrt10'], swapInto: ['ramsrt10', 'jkrubicon'],
  sound: ['v8', {lope: 0.18, gain: 1.3, pk1: [58, 13], rasp: 0.18, noise: [0.07, 0.42], sub: 0.35}], esl: 'sbc',
  autoBox: {gears: [4.71, 3.14, 2.1, 1.67, 1.29, 1.0, 0.84, 0.67], rev: 3.3, name: 'TorqueFlite eight-speed automatic'}, factoryBox: 'auto', safety: 'abs tcs', truck: true, traffic: true,
  cabin: {dash: 'truck', seat: 'sport', seatCol: '#1b1c1f', ins: '#2a2b2f', pat: 'perf', stitch: '#c8232b', rear: 'crew', floor: 'carpet', doors: 4, cluster: 'pod', wheel: 'modern', win: 'power', hb: 'button', radio: 'nav', console: 'high', overhead: true, toggles: true, autoShift: 'console'}
});
T.cab3d('trx21');
}
