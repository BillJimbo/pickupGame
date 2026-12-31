// The 1972 Chevrolet C10 Cheyenne Fleetside short bed (the "Action Line" trucks, 1967-72; the last year of them): the 350
// four-barrel (175 hp net at 4,000 rpm, 393 Nm / 290 lb-ft at 2,400), the SM465 truck four-speed with its 6.55 granny
// first, 3.73 axle, coil springs at all four corners, front discs, 1,700 kg. 115 in between the axles, 4.79 m long, 2.0
// wide, 1.77 high. The look: a clamshell-flat hood, a crease the length of the body, the egg-crate grille with single
// round lamps at its ends, two bright moldings, a white roof, a chrome bumper with the signals in it.
{
const T = truckKit({
  wb: 2.921, W: 0.995, track: 0.81, tw: 0.112, r: 0.365, nose: 2.2, tail: -2.36, nb: 0.6, tb: 0.5, sill: 0.45, belt: 1.12,
  PF: TK.round(0.47, 0.39, 0.45), PR: TK.flat(0.47, 0.83, 0.45, 0.45, 0.2), flare: {m: 'paint', v: [0.965, 1.007], th: 0.028, zc: 0.39, out: 0.012},
  fz: [[0.86, 1.09], [1.4, 1.085], [2.2, 1.05]], hz: [[0.8, 1.13], [1.2, 1.125], [1.9, 1.105], [2.2, 1.06]], hw: 0.86,
  cab: {u0: -0.5, u1: 0.93, foot: 0.8, head: 0.49, top: 1.77, hb: 0.875, ht: 0.8, qr: -0.32, doors: [0.86, -0.3], handles: [[-0.23, -0.07]], hm: 'chrome', hzz: 0.97, pillars: [[0.46, 0.475, 'chrome']], win: [1.21, 1.6, 0.68], roof: 'rw', pk: 'p', gh: {mat: 'white', mats: [[0.42, 0.9, 'paint']]}},
  bed: {u1: -0.55, rail: 1.12, floor: 0.78, wall: 0.1, gate: 0.72}, rcoil: 1
});
const {box, add, dec} = T;
// ---- the face: the wide bright frame, the egg-crate, single lamps in square bezels, signals in the bumper
add('chrome', 2.19, 2.222, -0.94, 0.94, 0.7, 0.985, {t: 'round', rr: 0.01}); add('black', 2.221, 2.228, -0.62, 0.62, 0.735, 0.955); T.grid('chrome', 2.238, 0.62, 0.735, 0.955, 4, 15, 0.008);
add('paint', 2.226, 2.24, -0.6, 0.6, 0.835, 0.865, {k: 'k'}); add('chrome', 2.234, 2.244, -0.09, 0.09, 0.825, 0.875); T.lamp(2.25, 0.785, 0.845, 0.09, {ring: 'black'});
T.bumper('chrome', 1, 2.31, 0.985, 0.47, 0.62, {d: 0.09}); add('amber', 2.305, 2.314, 0.5, 0.66, 0.52, 0.575); T.plate(2.31, 0.53, 1); add('under', 2.0, 2.24, 0.42, 0.5, 0.45, 0.58);
// ---- the sides: the crease, two bright moldings with the lower body in white between, markers
T.side('seam', 0.985, 0.992, {flat: 1, k: 'ks'}); T.side('white', 0.6, 0.735, {flat: 1, k: 'dw', u1: 2.12}); T.side('chrome', 0.59, 0.605, {u1: 2.13}); T.side('chrome', 0.735, 0.75, {u1: 2.13});
add('amber', 2.02, 2.1, 0.985, 1.002, 0.9, 0.94); add('red', -2.28, -2.2, 0.985, 1.002, 0.9, 0.94, {k: 'tr'}); add('chrome', 0.98, 1.2, 0.99, 1.003, 0.93, 0.955);
T.mirror('chrome', 0.62, 1.16, {w: 0.14, h: 0.18, out: 0.1}); T.wipers();
// ---- the tail: tall lamps, the bright tailgate band, a chrome bumper
add('chrome', -2.372, -2.35, 0.8, 0.955, 0.7, 1.06); add('red', -2.386, -2.36, 0.815, 0.94, 0.8, 1.045); add('clear', -2.386, -2.36, 0.815, 0.94, 0.715, 0.79);
add('white', -2.37, -2.355, -0.69, 0.69, 0.68, 0.85, {k: 'w'}); add('chrome', -2.374, -2.36, -0.69, 0.69, 0.85, 0.862); add('chrome', -2.374, -2.36, -0.69, 0.69, 0.668, 0.68); add('chrome', -2.38, -2.358, -0.1, 0.1, 1.01, 1.04);
T.bumper('chrome', -1, -2.48, 0.97, 0.45, 0.6, {d: 0.09}); T.plate(-2.48, 0.53); add('chrome', -2.34, -1.95, 0.6, 0.655, 0.32, 0.375, {t: 'cyl'});
defineCar('c1072', {
  car: {
    fuel: 'carb', short: 'C10 Cheyenne', year: 1972, drive: 'rear', mass: 1700, r: 0.365, fd: 3.73, gears: [6.55, 3.58, 1.7, 1.0], rev: 6.09, gate: 'p4',
    hp: 175, hpRpm: 4000, peakTq: 393, tqPeak: 2400, idle: 650, redline: 4700, gaugeMax: 6000, wb: 2.921, front: 0.57, cyl: 8, inertia: 3.2, stallRpm: 1900,
    grip: [0.755, 0.755], eyeH: 1.47, eyeHor: 0.47, paint: '#c2701f', lowFrac: 0.8, idleTq: 0.4, cgH: 0.68, dragMul: 1.5, tank: 76, tow: 2300, bodyRoll: 0.08,
    engine: '350 V8, four-barrel carburetor: 175 hp at 4,000 rpm, 393 Nm (290 lb-ft) at 2,400 rpm', note: 'First is a 6.55 granny gear: pull away in second unless you are hauling',
    blurb: 'A 1972 Chevrolet C10 Cheyenne short bed: a 350 V8, coil springs at all four corners and the best-looking square inch of steel Chevrolet ever stamped. The truck every other truck gets compared to.',
    dims: {len: 4.79, wid: 2.014, hgt: 1.77}, shape: T.shape({hub: '#dcdad0'}), smooth: T.smooth({wheel: {style: 'steel', hub: '#dcdad0'}}),
    ix: {dash: '#3a2f26', trim: '#4a3c30', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 1, name: 'Chevrolet C10 Cheyenne', price: 15500, years: [1967, 1972]},
  family: 'Chevrolet C/K and Silverado', gen: 'C10 2nd gen (1967-72)',
  engine: ['Chevrolet 350 four-barrel V8', 250], maker: 'gm', engineCost: 1700,
  swaps: ['vette3', 'vette4', 'ls1', 'vette6'],
  sound: ['v8', {lope: 0.34, pk1: [68, 11], rasp: 0.25, gain: 1.12}], esl: 'sbc',
  autoBox: {gears: [2.52, 1.52, 1.0], rev: 1.94, name: 'Turbo Hydra-Matic 350 three-speed'}, truck: true, parked: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#7a5a3a', ins: '#8f6c48', pat: 'plaid', rear: 'none', floor: 'carpet', doors: 2, cluster: 'five', wheel: 'horn', win: 'crank', wing: true, hb: 'pedal', knob: 'tall', radio: 'am', console: 'none', vents: 'none', autoShift: 'column'}
});
T.cab3d('c1072');
}
