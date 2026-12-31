// The 2006 Chevrolet Silverado 2500HD Crew Cab with the Duramax (LBZ, 2006-07): the 6.6 common-rail turbodiesel V8 (360 hp at
// 3,200 rpm, 881 Nm / 650 lb-ft at 1,600), a ZF six-speed or the Allison automatic, 3.73 axles, part-time 4x4. 153 in between the
// axles. The gear ratios, 2,870 kg weight, 6.02 m length, 2.03 width and 1.96 height are from memory. The look: a high hood with
// a raised center, the painted bar with the gold badge across a dark grille, lamps stacked over their signals, four doors.
{
const T = truckKit({
  wb: 3.886, W: 1.0, track: 0.83, tw: 0.124, r: 0.403, nose: 2.8, tail: -3.0, nb: 0.72, tb: 0.62, sill: 0.56, belt: 1.27,
  PF: TK.flat(0.5, 0.95, 0.56, 0.7, 0.16), PR: TK.flat(0.5, 0.95, 0.56, 0.62, 0.16), flare: {m: 'paint', v: [0.975, 1.014], th: 0.034, zc: 0.49, out: 0.012, flat: 1},
  fz: [[1.42, 1.25], [2.1, 1.235], [2.6, 1.18], [2.8, 1.12]], hz: [[1.36, 1.29], [1.8, 1.295], [2.45, 1.245], [2.72, 1.17], [2.8, 1.13]], hw: 0.8, hn: 7, fn: 7,
  cab: {u0: -0.98, u1: 1.42, foot: 1.44, head: 0.84, top: 1.95, hb: 0.885, ht: 0.775, qr: -0.8, doors: [1.36, 0.26, -0.76], handles: [[0.34, 0.51], [-0.68, -0.51]], hm: 'paint', hzz: 1.12, pillars: [[0.18, 0.3, 'trim']], win: [1.37, 1.75, 0.7]},
  bed: {u1: -1.03, rail: 1.29, floor: 0.92, wall: 0.1, gate: 0.74, cap: 1}, front: 'ifs', dv: 0.2, tc: 0.2
});
const {box, add, dec} = T;
// ---- the face
add('trim', 2.78, 2.822, -0.96, 0.96, 0.8, 1.1, {t: 'round', rr: 0.025}); add('black', 2.82, 2.828, -0.58, 0.58, 0.82, 1.08); T.grid('trim', 2.836, 0.57, 0.825, 1.075, 6, 7, 0.01); add('paint', 2.826, 2.85, -0.6, 0.6, 0.925, 0.985, {t: 'round', rr: 0.01}); add('acc1', 2.848, 2.86, -0.11, 0.11, 0.93, 0.98, {k: 'am'}); add('acc1', 2.848, 2.861, -0.045, 0.045, 0.912, 0.998, {k: 'am'});
add('lens', 2.8, 2.836, 0.625, 0.9, 0.975, 1.085, {t: 'round', rr: 0.02, lens: 1}); add('lens', 2.8, 2.834, 0.625, 0.9, 0.9, 0.965, {t: 'round', rr: 0.012}); add('amber', 2.8, 2.832, 0.625, 0.9, 0.815, 0.888, {t: 'round', rr: 0.012}); add('amber', 2.7, 2.81, 0.905, 0.99, 0.82, 1.08, {t: 'round', rr: 0.02});
T.bumper('chrome', 1, 2.93, 1.0, 0.56, 0.76, {d: 0.13, sw: 0.05, rr: 0.03}); add('trim', 2.915, 2.936, -0.62, 0.62, 0.72, 0.765); T.plate(2.932, 0.64, 1); add('trim', 2.55, 2.88, -0.88, 0.88, 0.4, 0.57, {t: 'round', rr: 0.03}); add('lens', 2.87, 2.89, 0.6, 0.76, 0.46, 0.54, {t: 'round', rr: 0.015}); add('trim', 2.86, 2.94, 0.365, 0.435, 0.42, 0.52, {t: 'cyl'});
add('paint', 1.6, 2.62, -0.42, 0.42, 1.235, 1.33, {t: 'round', rr: 0.03, zf: 1.24});
// ---- the sides
T.side('paint', 0.72, 0.77, {t: 0.02, u1: 2.7}); add('chrome', 1.5, 1.86, 0.997, 1.007, 1.06, 1.09); add('acc1', 1.5, 1.72, 0.998, 1.008, 1.0, 1.035, {k: 'tl'}); add('trim', -0.95, 1.38, 0.92, 1.05, 0.44, 0.5, {t: 'cyl'});
T.mirror('trim', 1.12, 1.3, {w: 0.2, h: 0.27, out: 0.09, d: 0.09, rr: 0.03}); T.wipers(); for (const v of [0.6]) add('amber', 0.74, 0.82, v - 0.05, v + 0.05, 1.945, 1.972); add('amber', 0.74, 0.82, -0.05, 0.05, 1.945, 1.972, {one: 1});
// ---- the tail
add('red', -3.022, -2.99, 0.79, 0.97, 0.98, 1.24, {t: 'round', rr: 0.015}); add('clear', -3.023, -2.992, 0.79, 0.97, 0.89, 0.975, {t: 'round', rr: 0.012}); add('red', -3.022, -2.99, 0.79, 0.97, 0.78, 0.885, {t: 'round', rr: 0.012}); add('trim', -3.018, -2.998, -0.12, 0.12, 1.16, 1.21); add('chrome', -3.014, -2.998, 0.36, 0.68, 0.86, 0.9);
T.bumper('chrome', -1, -3.13, 0.98, 0.56, 0.74, {d: 0.14}); T.plate(-3.13, 0.65); add('trim', -3.12, -3.02, -0.4, 0.4, 0.735, 0.746); add('chrome', -3.05, -2.65, 0.6, 0.7, 0.42, 0.52, {t: 'cyl', one: 1});
defineCar('duramax06', {
  car: {
    short: 'Silverado 2500HD', year: 2006, drive: 'rear', partTime: true, lowRange: 2.72, mass: 2870, r: 0.403, fd: 3.73, gears: [5.79, 3.31, 2.1, 1.31, 1.0, 0.72], rev: 5.38,
    hp: 360, hpRpm: 3200, peakTq: 881, tqPeak: 1600, idle: 680, redline: 3450, gaugeMax: 5000, wb: 3.886, front: 0.6, cyl: 8, inertia: 2.9, diesel: true, stockTurbo: true, boostPsi: 26, spoolLo: 1200, spoolHi: 2000, offBoost: 0.6, stallRpm: 2000,
    curve: [[0, 0], [600, 360], [900, 480], [1200, 690], [1600, 881], [2400, 881], [2800, 850], [3200, 801], [3450, 560], [3800, 200]],
    grip: [0.75, 0.75], eyeH: 1.7, eyeHor: 0.47, paint: '#2c4a72', lowFrac: 0.7, idleTq: 0.5, cgH: 0.8, dragMul: 1.8, tank: 98, tow: 5900, bodyRoll: 0.07, offGrip: 0.82, offDrag: 0.3, wade: 0.7,
    engine: '6.6 Duramax turbodiesel V8 (LBZ): 360 hp at 3,200 rpm, 881 Nm (650 lb-ft) at 1,600 rpm', note: 'The torque arrives all at once at 1,600 rpm: feed it in. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 2006 Chevrolet Silverado 2500HD with the LBZ Duramax: the one diesel people want. It idles like a refrigerator, pulls like a locomotive, and has never once been sold by someone who was not sorry later.',
    dims: {len: 6.02, wid: 2.03, hgt: 1.97}, shape: T.shape({hub: '#c9ccd0'}), smooth: T.smooth({mats: {acc1: '#c79a2e'}, wheel: {style: 'alloy', spokes: 6, hub: '#c9ccd0'}}),
    ix: {dash: '#3f3d3a', trim: '#8a8070', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true}
  },
  roster: {tier: 3, name: 'Chevrolet Silverado 2500HD Duramax', price: 27000, years: [2006, 2007]},
  family: 'Chevrolet C/K and Silverado', gen: '1st gen Silverado 2500HD (2001-07)',
  engine: ['Duramax 6.6 turbodiesel V8 (LBZ)', 385], maker: 'gm', engineCost: 12000,
  swaps: ['ss454', 'ls1', 'vette6'], swapInto: ['c1072', 'c1085', 'k5blazer72', 'ss454'],
  sound: ['ram', {tick: 0.1, tickHz: 2400, lope: 0.12, pk1: [76, 10], pk2: [180, 7], gain: 1.05, whistle: 2.2}], esl: 'dmax66', starter: {hz: 48, chug: 10, depth: 0.36, whine: 1700, whineLv: 0.07, time: 0.9, flare: 1.15},
  autoBox: {gears: [3.1, 1.81, 1.41, 1.0, 0.71, 0.61], rev: 4.49, name: 'Allison six-speed automatic'}, safety: 'abs', truck: true, traffic: true, parked: true,
  cabin: {dash: 'truck', seat: 'bucket', seatCol: '#8a8070', ins: '#9b9180', pat: 'plain', rear: 'crew', floor: 'carpet', doors: 4, cluster: 'pod', wheel: 'bag', win: 'power', hb: 'pedal', knob: 'tall', radio: 'cd', console: 'high', overhead: true, autoShift: 'column'}
});
T.cab3d('duramax06');
}
