// The 2024 Ford F-150 SuperCrew 4x4 (14th generation): the 3.5 EcoBoost twin-turbo V6 (400 hp at 6,000 rpm, 678 Nm / 500 lb-ft at
// 3,100), a ten-speed automatic, 3.55 axles, an aluminum body, 2,350 kg. 145.4 in between the axles, 5.885 m long, 2.03 wide,
// 1.96 high. Published 0-60: 5.3 s. The ratios, weight and tires are from memory. The look: a square upright face with a light
// bar across the grille and bracket-shaped lamps wrapping its corners, four doors, a short bed.
{
const T = truckKit({
  wb: 3.694, W: 1.0, track: 0.845, tw: 0.137, r: 0.415, nose: 2.68, tail: -2.94, nb: 0.72, tb: 0.62, sill: 0.54, belt: 1.29,
  PF: TK.flat(0.52, 0.97, 0.54, 0.7, 0.15), PR: TK.flat(0.52, 0.97, 0.54, 0.62, 0.15), flare: {m: 'paint', v: [0.975, 1.018], th: 0.04, zc: 0.5, out: 0.012, flat: 1},
  fz: [[1.36, 1.265], [2.0, 1.25], [2.5, 1.2], [2.68, 1.15]], hz: [[1.42, 1.3], [1.9, 1.3], [2.4, 1.26], [2.62, 1.2], [2.68, 1.165]], hw: 0.8, hn: 7, fn: 7,
  cab: {u0: -1.12, u1: 1.36, foot: 1.45, head: 0.84, top: 1.955, hb: 0.875, ht: 0.75, qr: -0.92, doors: [1.3, 0.14, -0.92], handles: [[0.22, 0.4], [-0.82, -0.64]], hm: 'paint', hzz: 1.14, pillars: [[0.06, 0.19, 'trim']], win: [1.4, 1.75, 0.66]},
  bed: {u1: -1.17, rail: 1.32, floor: 0.93, wall: 0.1, gate: 0.76, cap: 1}, front: 'ifs', dv: 0.2, tc: 0.2
});
const {box, add, dec} = T;
// ---- the face: the tall dark grille with its light bar, bracket lamps, the square bumper
add('trim', 2.65, 2.715, -0.64, 0.64, 0.78, 1.15, {t: 'round', rr: 0.03}); add('black', 2.712, 2.722, -0.6, 0.6, 0.81, 1.12, {t: 'round', rr: 0.02}); for (const z of [0.88, 1.0]) add('trim', 2.72, 2.738, -0.6, 0.6, z, z + 0.03); add('lens', 2.72, 2.734, 0.16, 0.6, 1.075, 1.095); add('acc1', 2.72, 2.746, -0.13, 0.13, 0.955, 1.075, {t: 'round', rr: 0.05, k: 'c'});
add('trim', 2.58, 2.7, 0.65, 0.985, 0.8, 1.13, {t: 'round', rr: 0.03}); add('lens', 2.6, 2.712, 0.7, 0.93, 0.93, 1.02, {t: 'round', rr: 0.02, lens: 1}); add('clear', 2.6, 2.716, 0.66, 0.96, 1.07, 1.1, {t: 'round', rr: 0.01}); add('clear', 2.6, 2.716, 0.66, 0.96, 0.825, 0.855, {t: 'round', rr: 0.01}); add('amber', 2.52, 2.64, 0.965, 1.002, 0.83, 1.1, {t: 'round', rr: 0.015});
T.bumper('paint', 1, 2.8, 0.995, 0.52, 0.76, {d: 0.14, sw: 0.06, rr: 0.035}); add('black', 2.792, 2.806, -0.5, 0.5, 0.56, 0.66); T.plate(2.808, 0.7, 1); add('trim', 2.45, 2.78, -0.88, 0.88, 0.38, 0.54, {t: 'round', rr: 0.03}); add('lens', 2.725, 2.75, 0.66, 0.82, 0.57, 0.65, {t: 'round', rr: 0.015}); add('trim', 2.7, 2.82, 0.3, 0.36, 0.44, 0.52, {t: 'cyl'});
// ---- the sides
T.side('trim', 0.56, 0.63, {t: 0.02, u1: 2.55}); add('acc2', 1.45, 1.8, 0.998, 1.01, 1.08, 1.13, {k: 'dw'}); add('trim', -1.08, 1.32, 0.94, 1.06, 0.45, 0.51, {t: 'round', rr: 0.02}); dec('side', -2.0, 1.3, 1.02, 1.026, 'seam');
T.mirror('trim', 1.1, 1.33, {w: 0.19, h: 0.21, out: 0.07, d: 0.1, rr: 0.03}); T.wipers();
// ---- the tail: tall C-shaped lamps, the wide trim panel across the gate
add('red', -2.962, -2.93, 0.79, 0.98, 0.9, 1.27, {t: 'round', rr: 0.02}); add('clear', -2.966, -2.94, 0.82, 0.95, 1.02, 1.1, {t: 'round', rr: 0.012}); add('trim', -2.955, -2.938, -0.72, 0.72, 1.08, 1.2); add('acc1', -2.962, -2.95, -0.1, 0.1, 1.11, 1.17, {k: 'c', t: 'round', rr: 0.02});
T.bumper('paint', -1, -3.065, 0.98, 0.54, 0.74, {d: 0.13, rr: 0.03}); T.plate(-3.065, 0.64); add('trim', -3.05, -2.95, -0.4, 0.4, 0.735, 0.747); add('chrome', -3.0, -2.6, 0.62, 0.72, 0.42, 0.5, {t: 'cyl', one: 1});
defineCar('f15024', {
  car: {
    short: 'F-150 EcoBoost', year: 2024, drive: 'rear', partTime: true, lowRange: 2.64, mass: 2350, r: 0.415, fd: 3.55, gears: [4.24, 2.54, 1.65, 1.24, 1.0, 0.7], rev: 3.9,
    hp: 400, hpRpm: 6000, peakTq: 678, tqPeak: 3100, idle: 650, redline: 6200, gaugeMax: 7000, wb: 3.694, front: 0.58, cyl: 6, inertia: 2.9, stockTurbo: true, twinTurbo: true, boostPsi: 18, spoolLo: 1300, spoolHi: 2200, offBoost: 0.68, stallRpm: 2300,
    curve: [[0, 0], [600, 300], [1500, 520], [2200, 645], [3100, 678], [4000, 640], [5000, 555], [6000, 475], [6300, 390], [6800, 200]],
    grip: [0.81, 0.81], launchGrip: 1.4, eyeH: 1.67, eyeHor: 0.47, paint: '#54585d', lowFrac: 0.78, idleTq: 0.34, cgH: 0.76, dragMul: 1.6, tank: 136, tow: 5400, bodyRoll: 0.06, offGrip: 0.84, offDrag: 0.3, wade: 0.7,
    engine: '3.5 EcoBoost twin-turbo V6: 400 hp at 6,000 rpm, 678 Nm (500 lb-ft) at 3,100 rpm', note: 'Every one is a ten-speed automatic: the six-speed is a conversion. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 2024 Ford F-150 SuperCrew: the best-selling vehicle in America, on its fourteenth try. Two turbos, ten gears, an aluminum body, and a back seat bigger than most apartments.',
    dims: {len: 5.885, wid: 2.03, hgt: 1.96}, shape: T.shape({hub: '#b9bcc0'}), smooth: T.smooth({mats: {acc1: '#23457e', acc2: '#c9ccd0'}, wheel: {style: 'alloy', spokes: 6, hub: '#b9bcc0'}}),
    ix: {dash: '#25272b', trim: '#34373c', hoodY: 0.63, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Ford F-150 SuperCrew', price: 46000, years: [2021, 2024]},
  family: 'Ford F-150', gen: '14th gen (2021-)',
  engine: ['Ford 3.5 EcoBoost twin-turbo V6', 205], maker: 'ford', engineCost: 8500,
  swaps: ['raptor11', 'mustang18', 'lightning01'], swapInto: ['raptor11', 'bronco21', 'f15077'],
  sound: ['v6', {gain: 1.0, whistle: 1.6, pk1: [84, 8]}], esl: 'v6',
  autoBox: {gears: [4.7, 2.99, 2.15, 1.77, 1.52, 1.28, 1.0, 0.85, 0.69, 0.64], rev: 4.87, name: 'ten-speed automatic'}, factoryBox: 'auto', safety: 'abs tcs', truck: true, traffic: true, parked: true,
  cabin: {dash: 'truck', seat: 'bucket', seatCol: '#3a3c41', ins: '#4c4f55', pat: 'plain', rear: 'crew', floor: 'carpet', doors: 4, cluster: 'pod', wheel: 'modern', win: 'power', hb: 'button', radio: 'nav', console: 'high', overhead: true, autoShift: 'console'}
});
T.cab3d('f15024');
}
