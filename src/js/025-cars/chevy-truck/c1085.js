// The 1985 Chevrolet C10 Silverado Fleetside short bed (the "square body", 1973-87): the LE9 305 is the common one, this has
// the 350 four-barrel (LS9: 165 hp at 3,800 rpm, 373 Nm / 275 lb-ft at 1,600), a 700R4 overdrive automatic, 3.42 axle; the
// manual here is the SM465. 1,790 kg. 117.5 in between the axles, 4.86 m long, 2.02 wide, 1.77 high. The look: flat slab
// sides with a rounded shoulder, stacked rectangular headlamps either side of a chrome crosshatch grille with the
// painted bar through it, squared arches, two-tone paint parted by bright moldings.
{
const T = truckKit({
  wb: 2.985, W: 1.0, track: 0.83, tw: 0.118, r: 0.365, nose: 2.21, tail: -2.4, nb: 0.58, tb: 0.5, sill: 0.46, belt: 1.14,
  PF: TK.flat(0.46, 0.85, 0.46, 0.52, 0.16), PR: TK.flat(0.46, 0.85, 0.46, 0.5, 0.16), flare: {m: 'paint', v: [0.975, 1.008], th: 0.03, zc: 0.4, out: 0.01, flat: 1},
  fz: [[0.86, 1.13], [1.4, 1.125], [2.21, 1.09]], hz: [[0.8, 1.155], [1.2, 1.155], [1.9, 1.13], [2.21, 1.1]], hw: 0.8,
  cab: {u0: -0.52, u1: 0.93, foot: 0.86, head: 0.44, top: 1.775, hb: 0.89, ht: 0.8, qr: -0.34, doors: [0.86, -0.33], handles: [[-0.26, -0.09]], hm: 'chrome', hzz: 0.99, pillars: [[0.52, 0.55, 'trim']], win: [1.23, 1.6, 0.7]},
  bed: {u1: -0.57, rail: 1.14, floor: 0.78, wall: 0.1, gate: 0.74}
});
const {box, add, dec} = T;
// ---- the face: stacked rectangular lamps in chrome bezels, the crosshatch between, signals under
add('chrome', 2.2, 2.232, -0.955, 0.955, 0.68, 1.055, {t: 'round', rr: 0.012}); add('black', 2.231, 2.238, -0.6, 0.6, 0.71, 1.03); T.grid('chrome', 2.248, 0.6, 0.71, 1.03, 5, 11, 0.009);
add('trim', 2.244, 2.252, -0.6, 0.6, 0.855, 0.885); add('acc1', 2.25, 2.258, -0.075, 0.075, 0.845, 0.895, {k: 'am'});
add('black', 2.231, 2.238, 0.64, 0.93, 0.71, 1.03); for (const z of [0.9, 0.755]) add('lens', 2.236, 2.25, 0.68, 0.89, z, z + 0.115, {t: 'round', rr: 0.01, lens: 1}); add('amber', 2.236, 2.246, 0.66, 0.91, 0.716, 0.742);
T.bumper('chrome', 1, 2.35, 0.99, 0.46, 0.63, {d: 0.1}); add('trim', 2.345, 2.356, -0.93, 0.93, 0.55, 0.58); T.plate(2.352, 0.52, 1); add('under', 2.0, 2.26, 0.42, 0.5, 0.44, 0.58);
// ---- the sides: silver below and between the moldings, the markers
T.side('acc2', 0.62, 0.87, {flat: 1, k: 'dw', u1: 2.14}); T.side('chrome', 0.605, 0.622, {u1: 2.15}); T.side('chrome', 0.87, 0.884, {u1: 2.15});
add('amber', 2.02, 2.12, 0.99, 1.007, 0.94, 0.98); add('red', -2.33, -2.23, 0.99, 1.007, 0.94, 0.98, {k: 'tr'}); add('chrome', 1.0, 1.24, 0.995, 1.006, 0.98, 1.0);
T.mirror('chrome', 0.7, 1.16, {w: 0.17, h: 0.16, out: 0.1}); T.wipers();
// ---- the tail
add('chrome', -2.412, -2.39, 0.8, 0.975, 0.68, 1.06); add('red', -2.426, -2.4, 0.812, 0.965, 0.84, 1.05); add('clear', -2.426, -2.4, 0.812, 0.965, 0.77, 0.832); add('red', -2.426, -2.4, 0.812, 0.965, 0.69, 0.762);
add('acc2', -2.41, -2.395, -0.72, 0.72, 0.68, 0.87, {k: 'w'}); add('chrome', -2.414, -2.4, -0.72, 0.72, 0.87, 0.884); add('trim', -2.418, -2.398, -0.12, 0.12, 1.04, 1.075);
T.bumper('chrome', -1, -2.51, 0.985, 0.46, 0.62, {d: 0.1}); T.plate(-2.51, 0.54); add('chrome', -2.38, -1.95, 0.6, 0.655, 0.32, 0.375, {t: 'cyl'});
defineCar('c1085', {
  car: {
    fuel: 'carb', short: 'C10 Silverado', year: 1985, drive: 'rear', mass: 1790, r: 0.365, fd: 3.42, gears: [6.55, 3.58, 1.7, 1.0], rev: 6.09, gate: 'p4',
    hp: 165, hpRpm: 3800, peakTq: 373, tqPeak: 1600, idle: 650, redline: 4500, gaugeMax: 6000, wb: 2.985, front: 0.57, cyl: 8, inertia: 3.2, stallRpm: 1900,
    grip: [0.765, 0.765], eyeH: 1.48, eyeHor: 0.47, paint: '#8e1f22', lowFrac: 0.86, idleTq: 0.4, cgH: 0.68, dragMul: 1.45, tank: 61, tow: 2700, bodyRoll: 0.075,
    engine: '350 V8 (LS9), four-barrel carburetor: 165 hp at 3,800 rpm, 373 Nm (275 lb-ft) at 1,600 rpm', note: 'All of its torque is down low. With the four-speed, first is a granny gear: start in second',
    blurb: 'A 1985 Chevrolet C10 Silverado, the square body: two-tone paint, stacked headlights, a 350 and a bench seat wide enough for three and a dog. They built it for 15 years because nobody asked them to stop.',
    dims: {len: 4.86, wid: 2.016, hgt: 1.775}, shape: T.shape({hub: '#cfd1d2'}), smooth: T.smooth({mats: {acc1: '#c8a02c', acc2: '#c9cac8'}, wheel: {style: 'alloy', spokes: 5, hub: '#cfd1d2'}}),
    ix: {dash: '#4a2326', trim: '#5c2d30', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true}
  },
  roster: {tier: 1, name: 'Chevrolet C10 Silverado', price: 11000, years: [1981, 1987]},
  family: 'Chevrolet C/K and Silverado', gen: 'C10 square body (1973-87)',
  engine: ['Chevrolet 350 four-barrel V8 (LS9)', 250], maker: 'gm', engineCost: 1500,
  swaps: ['vette4', 'ls1', 'vette6'], swapInto: ['c1072', 'k5blazer72'],
  sound: ['v8', {lope: 0.24, pk1: [66, 11], gain: 1.05}], esl: 'sbcY',
  autoBox: {gears: [3.06, 1.63, 1.0, 0.7], rev: 2.29, name: '700R4 four-speed automatic'}, truck: true, traffic: true, parked: true,
  cabin: {dash: 'truck', seat: 'bench', seatCol: '#6a2a2e', ins: '#7c383c', pat: 'stripe', rear: 'none', floor: 'carpet', doors: 2, cluster: 'five', wheel: 'four', win: 'crank', wing: true, hb: 'pedal', knob: 'tall', radio: 'cass', console: 'none', vents: 'rect', autoShift: 'column', accent: '#6b4a2c'}
});
T.cab3d('c1085');
}
