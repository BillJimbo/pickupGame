// The 1997 Ford F-350 Crew Cab dually: the 7.3 Power Stroke (215 hp at 3,000 rpm, 576 Nm / 425 lb-ft at 1,600), a ZF five-speed,
// a 4.10 axle under four rear tires, rear-wheel drive, 2,950 kg. 168.4 in between the axles, 6.32 m long. The weight, axle, 2.42 m
// width over the rear fenders and 1.88 height are from memory. The look: four doors and a full eight-foot bed, the
// rear fenders swelling out over the second pair of tires, amber lamps along the roof, big towing mirrors.
{
const T = truckKit({
  wb: 4.277, W: 1.0, track: 0.87, tw: 0.108, r: 0.395, nose: 2.93, tail: -3.22, nb: 0.66, tb: 0.58, sill: 0.54, belt: 1.21,
  PF: TK.flat(0.49, 0.9, 0.54, 0.66, 0.15), PR: TK.flat(0.49, 0.9, 0.54, 0.6, 0.15), flare: {f: {m: 'paint', v: [0.975, 1.012], th: 0.03, zc: 0.47, out: 0.01, flat: 1}},
  fz: [[1.62, 1.19], [2.27, 1.18], [2.93, 1.09]], hz: [[1.55, 1.225], [2.0, 1.225], [2.67, 1.165], [2.93, 1.105]], hw: 0.8,
  cab: {u0: -0.72, u1: 1.63, foot: 1.59, head: 1.09, top: 1.87, hb: 0.885, ht: 0.795, qr: -0.54, doors: [1.57, 0.44, -0.52], handles: [[0.52, 0.68], [-0.44, -0.28]], hm: 'trim', hzz: 1.07, pillars: [[0.36, 0.48, 'paint']], win: [1.31, 1.69, 0.7]},
  bed: {kind: 'dually', u1: -0.77, rail: 1.21, floor: 0.84, wall: 0.1, gate: 0.74, Wd: 1.2, cap: 1, tubs: 0}, front: '2wd'
});
const {box, add, dec} = T;
TK.obs(T, 2.93, 0.07);
// ---- the sides: the gray lower body, moldings, badges, running boards, roof lamps
T.side('acc2', 0.56, 0.8, {flat: 1, k: 'dw', u1: 2.83, u0: -1.45}); T.side('trim', 0.8, 0.83, {t: 0.014, u1: 2.85, u0: -1.45}); T.side('seam', 1.04, 1.047, {flat: 1, k: 'ks'}); add('chrome', 1.74, 2.1, 0.995, 1.006, 0.96, 0.99); add('acc1', 1.74, 1.88, 0.996, 1.007, 0.905, 0.94, {k: 'tl'});
add('chrome', -0.68, 1.6, 0.92, 1.05, 0.46, 0.52, {t: 'round', rr: 0.02}); for (const v of [0.24, 0.62]) add('amber', 1.0, 1.08, v - 0.05, v + 0.05, 1.865, 1.895); add('amber', 1.0, 1.08, -0.05, 0.05, 1.865, 1.895, {one: 1}); add('amber', -1.62, -1.54, 1.19, 1.21, 0.95, 0.99); add('red', -2.7, -2.62, 1.18, 1.21, 0.95, 0.99, {k: 'tr'});
T.mirror('trim', 1.33, 1.24, {w: 0.17, h: 0.3, out: 0.075}); T.wipers();
// ---- the tail
add('red', -3.242, -3.21, 0.8, 0.97, 0.84, 1.14); add('clear', -3.243, -3.212, 0.8, 0.97, 0.74, 0.835); add('chrome', -3.236, -3.22, -0.72, 0.72, 0.92, 0.932); add('trim', -3.238, -3.218, -0.12, 0.12, 1.09, 1.13);
T.bumper('chrome', -1, -3.35, 0.97, 0.51, 0.67, {d: 0.13}); T.plate(-3.35, 0.59); add('trim', -3.34, -3.24, -0.4, 0.4, 0.665, 0.676); add('trim', -3.42, -3.3, -0.06, 0.06, 0.42, 0.5, {one: 1}); add('under', -3.2, -2.8, 0.55, 0.63, 0.38, 0.46, {t: 'cyl', one: 1});
defineCar('f35097', {
  car: {
    short: 'F-350 Dually', year: 1997, drive: 'rear', mass: 2950, r: 0.395, fd: 4.1, gears: [4.14, 2.37, 1.42, 1.0, 0.77], rev: 3.79, tractionMul: 1.2,
    hp: 215, hpRpm: 3000, peakTq: 576, tqPeak: 1600, idle: 680, redline: 3300, gaugeMax: 4500, wb: 4.277, front: 0.57, cyl: 8, inertia: 3.0, diesel: true, stockTurbo: true, boostPsi: 15, spoolLo: 1150, spoolHi: 2000, offBoost: 0.62, stallRpm: 1800,
    curve: [[0, 0], [600, 300], [900, 385], [1200, 480], [1600, 576], [2200, 570], [2600, 545], [3000, 510], [3300, 360], [3700, 130]],
    grip: [0.73, 0.73], eyeH: 1.62, eyeHor: 0.47, paint: '#e2e1db', lowFrac: 0.7, idleTq: 0.5, cgH: 0.78, dragMul: 2.0, tank: 140, tow: 6000, bodyRoll: 0.07,
    engine: '7.3 Power Stroke turbodiesel V8: 215 hp at 3,000 rpm, 576 Nm (425 lb-ft) at 1,600 rpm', note: 'Six tires, four doors and 21 feet of truck. Mind the rear fenders at the drive-through',
    blurb: 'A 1997 Ford F-350 Crew Cab dually: room for the whole crew, the fifth-wheel and an opinion about everyone else on the road. It takes two parking spaces and has earned them.',
    dims: {len: 6.32, wid: 2.42, hgt: 1.89}, shape: T.shape({hub: '#d6d8d9'}), smooth: T.smooth({mats: {acc1: '#a83226', acc2: '#84878b'}, wheel: {style: 'truck', hub: '#d6d8d9'}}), cols: {dw: '#84878b'},
    ix: {dash: '#3c3e42', trim: '#4c4e53', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 2, name: 'Ford F-350 Dually', price: 21000, years: [1994, 1997]},
  family: 'Ford Super Duty and Heavy F-Series', gen: 'F-350 Crew Cab dually (1992-97)',
  engine: ['International 7.3 Power Stroke V8 (F-350)', 420], maker: 'ford', engineCost: 6800,
  swaps: ['raptor11', 'fe427'],
  sound: ['ram', {tick: 0.22, tickHz: 2600, lope: 0.24, pk1: [70, 11], pk2: [165, 7], gain: 1.15, whistle: 1.6}], esl: 'psd73', starter: {hz: 42, chug: 9, depth: 0.42, whine: 1550, whineLv: 0.07, time: 1.3, flare: 1.15},
  autoBox: {gears: [2.71, 1.54, 1.0, 0.71], rev: 2.18, name: 'E4OD four-speed automatic'}, safety: 'abs', truck: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#6b6e74', ins: '#7d8086', pat: 'stripe', rear: 'bench', floor: 'rubber', doors: 4, cluster: 'five', wheel: 'four', win: 'power', hb: 'pedal', knob: 'tall', radio: 'cass', console: 'none', vents: 'rect', autoShift: 'column'}
});
T.cab3d('f35097');
}
