// The 1996 Ford F-250 XLT 4x4 with the Power Stroke (the last of the old body style, 1992-97): the International 7.3
// turbodiesel V8 (215 hp at 3,000 rpm, 576 Nm / 425 lb-ft at 1,600), a ZF five-speed, 3.55 axles, part-time 4x4, 2,650 kg.
// 133 in between the axles. The ratios, weight, 5.42 m length, 2.01 width and 1.92 height are from memory. The look: flat sides
// with a full-length crease, flush lamps with amber corners, a chrome grille and bumper, two-tone green and tan, a long bed.
{
const T = truckKit({
  wb: 3.378, W: 1.0, track: 0.83, tw: 0.12, r: 0.403, nose: 2.46, tail: -2.72, nb: 0.72, tb: 0.64, sill: 0.6, belt: 1.27,
  PF: TK.flat(0.5, 0.94, 0.6, 0.72, 0.15), PR: TK.flat(0.5, 0.94, 0.6, 0.64, 0.15), flare: {m: 'paint', v: [0.975, 1.012], th: 0.03, zc: 0.5, out: 0.01, flat: 1},
  fz: [[1.15, 1.25], [1.8, 1.24], [2.46, 1.15]], hz: [[1.08, 1.285], [1.5, 1.285], [2.2, 1.225], [2.46, 1.165]], hw: 0.8,
  cab: {u0: -0.27, u1: 1.16, foot: 1.12, head: 0.62, top: 1.92, hb: 0.885, ht: 0.795, qr: -0.09, doors: [1.1, -0.09], handles: [[-0.02, 0.14]], hm: 'trim', hzz: 1.13, pillars: [], win: [1.37, 1.74, 0.7]},
  bed: {u1: -0.32, rail: 1.27, floor: 0.9, wall: 0.1, gate: 0.74, cap: 1}, front: 'solid', dv: 0.25, tc: 0.15
});
const {box, add, dec} = T;
TK.obs(T, 2.46, 0.13);
// ---- the sides: tan below the molding, the crease, the diesel badges
T.side('acc2', 0.62, 0.86, {flat: 1, k: 'dw', u1: 2.36}); T.side('trim', 0.86, 0.89, {t: 0.014, u1: 2.38}); T.side('chrome', 0.872, 0.878, {t: 0.018, u1: 2.38}); T.side('seam', 1.1, 1.107, {flat: 1, k: 'ks'}); add('chrome', 1.26, 1.62, 0.995, 1.006, 1.02, 1.05); add('acc1', 1.26, 1.4, 0.996, 1.007, 0.965, 1.0, {k: 'tl'}); add('red', -2.64, -2.56, 0.99, 1.006, 0.98, 1.02, {k: 'tr'});
T.mirror('trim', 0.86, 1.3, {w: 0.19, h: 0.25, out: 0.1}); T.wipers();
// ---- the tail
add('red', -2.742, -2.71, 0.8, 0.97, 0.9, 1.2); add('clear', -2.743, -2.712, 0.8, 0.97, 0.8, 0.895); add('acc2', -2.732, -2.715, -0.72, 0.72, 0.8, 0.98, {k: 'w'}); add('chrome', -2.736, -2.72, -0.72, 0.72, 0.98, 0.992); add('trim', -2.738, -2.718, -0.12, 0.12, 1.15, 1.19);
T.bumper('chrome', -1, -2.85, 0.97, 0.57, 0.73, {d: 0.13}); T.plate(-2.85, 0.65); add('trim', -2.84, -2.74, -0.4, 0.4, 0.725, 0.736); add('under', -2.75, -2.3, 0.62, 0.7, 0.44, 0.52, {t: 'cyl', one: 1});
defineCar('f25096', {
  car: {
    short: 'F-250 Power Stroke', year: 1996, drive: 'rear', partTime: true, lowRange: 2.69, mass: 2650, r: 0.403, fd: 3.55, gears: [4.14, 2.37, 1.42, 1.0, 0.77], rev: 3.79,
    hp: 215, hpRpm: 3000, peakTq: 576, tqPeak: 1600, idle: 680, redline: 3300, gaugeMax: 4500, wb: 3.378, front: 0.6, cyl: 8, inertia: 3.0, diesel: true, stockTurbo: true, boostPsi: 15, spoolLo: 1150, spoolHi: 2000, offBoost: 0.62, stallRpm: 1800,
    curve: [[0, 0], [600, 300], [900, 385], [1200, 480], [1600, 576], [2200, 570], [2600, 545], [3000, 510], [3300, 360], [3700, 130]],
    grip: [0.73, 0.73], eyeH: 1.67, eyeHor: 0.47, paint: '#1d4634', lowFrac: 0.7, idleTq: 0.5, cgH: 0.8, dragMul: 1.85, tank: 141, tow: 4500, bodyRoll: 0.08, offGrip: 0.8, offDrag: 0.3, wade: 0.7, leafHop: 1,
    engine: '7.3 Power Stroke turbodiesel V8: 215 hp at 3,000 rpm, 576 Nm (425 lb-ft) at 1,600 rpm', note: 'You will hear it before you see it. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 1996 Ford F-250 with the 7.3 Power Stroke: the farm truck every other farm truck is measured by. Half a million miles is broken in. The paint gave up years ago; the engine has not noticed.',
    dims: {len: 5.42, wid: 2.02, hgt: 1.92}, shape: T.shape({hub: '#d6d8d9'}), smooth: T.smooth({mats: {acc1: '#a83226', acc2: '#b3a27c'}, wheel: {style: 'steel', hub: '#d6d8d9'}}), cols: {dw: '#b3a27c'},
    ix: {dash: '#4b4438', trim: '#5d5546', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 2, name: 'Ford F-250 Power Stroke', price: 16500, years: [1994, 1997]},
  family: 'Ford Super Duty and Heavy F-Series', gen: 'F-250 (1992-97)',
  engine: ['International 7.3 Power Stroke turbodiesel V8', 420], maker: 'ford', engineCost: 6800,
  swaps: ['f15077', 'raptor11', 'fe427'], swapInto: ['f15077', 'raptor11'],
  sound: ['ram', {tick: 0.22, tickHz: 2600, lope: 0.24, pk1: [70, 11], pk2: [165, 7], gain: 1.15, whistle: 1.6}], esl: 'psd73', starter: {hz: 42, chug: 9, depth: 0.42, whine: 1550, whineLv: 0.07, time: 1.3, flare: 1.15},
  autoBox: {gears: [2.71, 1.54, 1.0, 0.71], rev: 2.18, name: 'E4OD four-speed automatic'}, safety: 'abs', truck: true, traffic: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#8d8066', ins: '#a09274', pat: 'stripe', rear: 'none', floor: 'rubber', doors: 2, cluster: 'five', wheel: 'four', win: 'power', hb: 'pedal', knob: 'tall', radio: 'cass', console: 'none', vents: 'rect', autoShift: 'column'}
});
T.cab3d('f25096');
}
