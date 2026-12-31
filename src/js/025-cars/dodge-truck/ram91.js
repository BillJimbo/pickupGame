// The 1991 Dodge Ram W250 with the Cummins (first generation, 1989-93): the 5.9 twelve-valve turbodiesel six (160 hp at 2,500
// rpm, 542 Nm / 400 lb-ft at 1,700), a Getrag five-speed, 3.54 axles, part-time four-wheel drive on leaf springs all round,
// 2,320 kg. The gear and axle ratios, 131 in between the axles, 5.40 m long, 2.02 wide and 1.93 high are from memory. The
// look: a 1972 body with square shoulders, the crosshair grille between two rectangular lamps, two-tone paint, a long bed.
{
const T = truckKit({
  wb: 3.327, W: 1.0, track: 0.83, tw: 0.118, r: 0.403, nose: 2.47, tail: -2.74, nb: 0.72, tb: 0.66, sill: 0.62, belt: 1.29,
  PF: TK.round(0.49, 0.45, 0.62), PR: TK.round(0.49, 0.45, 0.62), flare: {m: 'paint', v: [0.97, 1.01], th: 0.03, zc: 0.45, out: 0.012},
  fz: [[1.12, 1.27], [1.8, 1.26], [2.47, 1.205]], hz: [[1.04, 1.3], [1.5, 1.3], [2.2, 1.26], [2.47, 1.215]], hw: 0.8,
  cab: {u0: -0.26, u1: 1.13, foot: 1.1, head: 0.63, top: 1.93, hb: 0.88, ht: 0.79, qr: -0.08, doors: [1.07, -0.08], handles: [[-0.01, 0.15]], hm: 'chrome', hzz: 1.15, pillars: [[0.67, 0.69, 'chrome']], win: [1.38, 1.75, 0.68]},
  bed: {u1: -0.31, rail: 1.29, floor: 0.92, wall: 0.1, gate: 0.74}, front: 'solid', dv: -0.25, tc: 0.15
});
const {box, add, dec} = T;
// ---- the face: a chrome frame, the painted cross through four dark openings, rectangular lamps, signals beneath
add('chrome', 2.46, 2.492, -0.96, 0.96, 0.84, 1.15, {t: 'round', rr: 0.012}); add('black', 2.491, 2.498, -0.61, 0.61, 0.865, 1.125); T.grid('trim', 2.506, 0.6, 0.87, 1.12, 7, 0, 0.009); add('chrome', 2.5, 2.516, -0.61, 0.61, 0.975, 1.012); add('chrome', 2.5, 2.516, -0.03, 0.03, 0.865, 1.125, {one: 1}); add('acc1', 2.514, 2.522, -0.05, 0.05, 0.965, 1.02, {k: 'tl'});
add('black', 2.491, 2.497, 0.645, 0.93, 0.865, 1.125); add('lens', 2.496, 2.512, 0.665, 0.91, 0.95, 1.11, {t: 'round', rr: 0.012, lens: 1}); add('amber', 2.496, 2.506, 0.665, 0.91, 0.875, 0.935);
T.bumper('chrome', 1, 2.61, 0.985, 0.6, 0.77, {d: 0.1}); T.plate(2.61, 0.68, 1); add('under', 2.25, 2.52, 0.42, 0.5, 0.58, 0.74); add('trim', 2.6, 2.66, 0.44, 0.48, 0.56, 0.66);
// ---- the sides: silver below the moldings, the Turbo Diesel badges
T.side('acc2', 0.72, 0.98, {flat: 1, k: 'dw', u1: 2.4}); T.side('chrome', 0.7, 0.72, {u1: 2.41}); T.side('chrome', 0.98, 0.995, {u1: 2.41}); add('chrome', 1.3, 1.66, 0.995, 1.006, 1.09, 1.12); add('acc1', 1.3, 1.5, 0.996, 1.007, 1.045, 1.075, {k: 'tl'}); add('amber', 2.28, 2.37, 0.99, 1.006, 1.06, 1.1); add('red', -2.66, -2.57, 0.99, 1.006, 1.06, 1.1, {k: 'tr'});
T.mirror('chrome', 0.86, 1.34, {w: 0.18, h: 0.24, out: 0.12}); T.wipers();
// ---- the tail
add('chrome', -2.752, -2.73, 0.79, 0.965, 0.84, 1.23); add('red', -2.766, -2.74, 0.805, 0.95, 0.97, 1.21); add('clear', -2.766, -2.74, 0.805, 0.95, 0.86, 0.955); add('acc2', -2.75, -2.735, -0.72, 0.72, 0.84, 1.02, {k: 'w'}); add('chrome', -2.754, -2.74, -0.72, 0.72, 1.02, 1.034); add('trim', -2.758, -2.738, -0.1, 0.1, 1.18, 1.215);
T.bumper('chrome', -1, -2.87, 0.96, 0.6, 0.76, {d: 0.13}); T.plate(-2.87, 0.68); add('trim', -2.85, -2.76, -0.4, 0.4, 0.755, 0.765); add('under', -2.8, -2.3, 0.62, 0.7, 0.46, 0.54, {t: 'cyl', one: 1});
defineCar('ram91', {
  car: {
    short: 'Ram W250 Cummins', year: 1991, drive: 'rear', partTime: true, lowRange: 2.72, mass: 2320, r: 0.403, fd: 3.54, gears: [5.63, 3.38, 1.85, 1.0, 0.77], rev: 5.63,
    hp: 160, hpRpm: 2500, peakTq: 542, tqPeak: 1700, idle: 780, redline: 2700, gaugeMax: 4000, wb: 3.327, front: 0.6, cyl: 6, inertia: 3.0, diesel: true, stockTurbo: true, boostPsi: 17, spoolLo: 1100, spoolHi: 1900, offBoost: 0.62, stallRpm: 1700,
    curve: [[0, 0], [600, 260], [800, 330], [1100, 430], [1400, 510], [1700, 542], [2100, 510], [2500, 456], [2700, 330], [3000, 120]],
    grip: [0.72, 0.72], eyeH: 1.68, eyeHor: 0.47, paint: '#7c1c24', lowFrac: 0.7, idleTq: 0.5, cgH: 0.8, dragMul: 1.9, tank: 114, tow: 4500, bodyRoll: 0.08, offGrip: 0.8, offDrag: 0.3, wade: 0.7, leafHop: 1,
    engine: '5.9 Cummins twelve-valve turbodiesel six: 160 hp at 2,500 rpm, 542 Nm (400 lb-ft) at 1,700 rpm', note: 'All done by 2,700 rpm: short shift and let it pull. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 1991 Dodge Ram W250: a tractor engine dropped into a truck body from 1972. It shook the mirrors, deafened the driver and changed what a pickup could tow. The engine will outlive the truck, and probably you.',
    dims: {len: 5.4, wid: 2.02, hgt: 1.93}, shape: T.shape({hub: '#d2d4d5'}), smooth: T.smooth({mats: {acc1: '#c8232b', acc2: '#c4c6c6'}, wheel: {style: 'steel', hub: '#d2d4d5'}}),
    ix: {dash: '#3b1d20', trim: '#4a2629', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 2, name: 'Dodge Ram W250 Cummins', price: 17500, years: [1989, 1993]},
  family: 'Dodge D-Series and Ram', gen: '1st gen Ram (1981-93)',
  engine: ['Cummins 5.9 twelve-valve turbodiesel', 480], maker: 'chrysler', engineCost: 6500,
  swaps: ['ram', 'lilred78'], swapInto: ['powerwagon50', 'lilred78', 'ram'],
  sound: ['ram', {tick: 0.26, lope: 0.18, gain: 1.2, pk1: [58, 12], whistle: 1.3}], esl: 'cummins12', starter: {hz: 38, chug: 6, depth: 0.45, whine: 1450, whineLv: 0.07, time: 1.3, flare: 1.12},
  autoBox: {gears: [2.45, 1.45, 1.0], rev: 2.22, name: 'LoadFlite three-speed automatic'}, truck: true, traffic: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#5a2529', ins: '#6d3236', pat: 'stripe', wing: true, rear: 'none', floor: 'rubber', doors: 2, cluster: 'five', wheel: 'four', win: 'crank', hb: 'pedal', knob: 'tall', radio: 'cass', console: 'none', vents: 'rect', autoShift: 'column'}
});
T.cab3d('ram91');
}
