// The 1972 Chevrolet K5 Blazer CST (1969-72, the first generation): Chevrolet took its short-bed pickup, cut the cab
// open behind the seats and bolted a white top over the lot, so it was cheaper to build than a Bronco and a good deal
// bigger. The 350 four-barrel (175 hp net at 4,000 rpm, 393 Nm / 290 lb-ft at 2,400), the SM465 truck four-speed with a
// 6.55 granny first, the all-gear NP205 transfer case (1.96 low), 3.73 axles, leaves all round. 1,870 kg. Its real size:
// 4.51 m long, 2.01 wide, 1.81 high, 2.642 m between the axles, about 1.63 m track. The pickup's wide flat hood and
// fender crease, the egg-crate grille with single round lamps at its ends, two bright moldings with a white band between
// them, tall tail lamps, chrome bumpers, a long white removable top.
{
const F = 1.321, AX = [-F, F], K = offKit(), {box, add, dec} = K, W = 0.99;
const PF = K.round(0.48, 0.4, 0.5), PR = [[-0.47, 0.5], [-0.45, 0.66], [-0.37, 0.79], [-0.22, 0.85], [0.22, 0.85], [0.37, 0.79], [0.45, 0.66], [0.47, 0.5]];
// ---- the pickup's body: sides, the flat wide hood
K.arch(F, PF, {v: [0.86, W], zt: 0.92, flare: {m: 'paint', v: [W - 0.03, W + 0.013], th: 0.03, zc: 0.4, out: 0.012}}); K.arch(-F, PR, {v: [0.86, W], zt: 0.92, flare: {m: 'paint', v: [W - 0.03, W + 0.013], th: 0.03, zc: 0.4, out: 0.012}});
for (const a of AX) for (const d of [-0.44, -0.15, 0.14]) box('k', a + d, a + d + 0.3, -0.69, 0.69, 0.46, 0.85);
box('p', 0.8, 2.04, -W, W, 0.92, 1.1); box('p', F + 0.46, 2.04, -W, W, 0.54, 0.92); box('p', -0.86, 0.855, -W, W, 0.48, 0.92); box('p', -0.86, 0.8, -W, W, 0.92, 1.15); box('p', -2.2, -0.86, -W, W, 0.92, 1.15); box('p', -2.2, -F - 0.46, -W, W, 0.5, 0.92);
box('p', 0.8, 2.02, -0.95, 0.95, 1.1, 1.13); box('p', 0.86, 1.96, -0.76, 0.76, 1.13, 1.152); box('k', 0.72, 0.84, -0.86, 0.86, 1.13, 1.17); box('k', 1.0, 1.9, 0.752, 0.758, 1.13, 1.154);
// the crease high along the side, two bright moldings with a white band between, wheel-lip chrome
box('ks', -2.18, 2.0, W, W + 0.004, 1.02, 1.027); dec('side', -2.18, 1.99, 1.02, 1.028, 'seam');
for (const [a, b] of [[-2.18, -F - 0.5], [-F + 0.5, F - 0.5], [F + 0.5, 2.0]]) {
  box('dw', a, b, W, W + 0.006, 0.64, 0.79); dec('side', a, b, 0.64, 0.79, 'white');
  for (const z of [0.63, 0.79]) add('chrome', a, b, W - 0.01, W + 0.011, z, z + 0.018);
}
add('amber', 1.86, 1.94, W - 0.01, W + 0.008, 0.95, 0.99); add('red', -2.12, -2.04, W - 0.01, W + 0.008, 0.95, 0.99, {k: 'tr'});
// ---- the face: a bright frame the full width, the egg-crate, round lamps in square bezels; signals in the bumper
add('paint', 2.02, 2.06, -0.965, 0.965, 0.68, 1.1, {t: 'round', rr: 0.025}); add('chrome', 2.055, 2.075, -0.93, 0.93, 0.74, 1.02, {t: 'round', rr: 0.008}); add('black', 2.074, 2.08, -0.62, 0.62, 0.77, 0.99);
for (let i = 0; i < 4; i++) add('chrome', 2.079, 2.088, -0.62, 0.62, 0.803 + i * 0.044, 0.812 + i * 0.044); for (let i = -7; i <= 7; i++) add('chrome', 2.079, 2.087, i * 0.082 - 0.004, i * 0.082 + 0.004, 0.77, 0.99, {one: 1});
add('chrome', 2.086, 2.096, -0.14, 0.14, 0.86, 0.9); K.lamp(2.1, 0.775, 0.88, 0.09, {ring: 'black'});
add('chrome', 2.1, 2.19, -0.97, 0.97, 0.51, 0.65, {t: 'round', rr: 0.025}); add('amber', 2.188, 2.196, 0.6, 0.76, 0.55, 0.61); add('plate', 2.19, 2.196, -0.15, 0.15, 0.52, 0.63); add('under', 1.9, 2.12, 0.42, 0.5, 0.48, 0.6);
// ---- the windshield in the cab's painted frame, vent windows, chrome mirrors
K.glass({n: 6, u0: 0.74, uT: 0.46, z0: 1.19, z1: 1.64, hw0: 0.87, hw1: 0.81, uR: -2.16, pk: 'p', pw: 0.06});
box('p', 0.64, 0.76, -0.89, 0.89, 1.15, 1.195); box('p', 0.43, 0.5, -0.82, 0.82, 1.635, 1.69);
K.tube('paint', [[0.465, 1.64], [0.755, 1.16]], 0.8, 0.88, 0.065, {only: 's', flat: 1}); add('paint', 0.42, 0.5, -0.82, 0.82, 1.64, 1.7, {only: 's', t: 'round', rr: 0.02});
add('trim', 0.78, 0.805, -0.6, -0.05, 1.17, 1.185); add('trim', 0.78, 0.805, 0.05, 0.6, 1.17, 1.185, {one: 1}); box('c', 0.3, 0.32, 0.84, 0.862, 1.15, 1.62);
for (const u of [0.66, -0.5]) { box('ks', u, u + 0.007, W, W + 0.0045, 0.52, 1.15); dec('side', u, u + 0.007, 0.52, 1.14, 'seam'); }
add('chrome', -0.42, -0.26, W - 0.01, W + 0.024, 0.95, 0.98); box('k', -2.17, 0.66, -0.865, 0.865, 1.15, 1.2, {top: 1});
add('chrome', 0.5, 0.53, 0.94, 1.08, 1.18, 1.2); add('chrome', 0.47, 0.53, 1.02, 1.16, 1.19, 1.36, {t: 'round', rr: 0.02});
// ---- the tail: tailgate with its bright panel, tall lamps, chrome bumper
add('paint', -2.225, -2.19, -0.7, 0.7, 0.58, 1.11, {t: 'round', rr: 0.01}); add('white', -2.232, -2.22, -0.66, 0.66, 0.66, 0.8, {k: 'w'}); add('chrome', -2.236, -2.222, -0.1, 0.1, 1.02, 1.05);
add('chrome', -2.215, -2.19, 0.79, 0.945, 0.78, 1.08); add('red', -2.23, -2.205, 0.805, 0.93, 0.87, 1.065); add('clear', -2.23, -2.205, 0.805, 0.93, 0.795, 0.86);
add('chrome', -2.32, -2.24, -0.95, 0.95, 0.5, 0.64, {t: 'round', rr: 0.025}); add('plate', -2.326, -2.32, -0.15, 0.15, 0.51, 0.63); add('under', -2.26, -2.0, 0.42, 0.5, 0.46, 0.58);
// ---- the white top from the windshield header back
K.top(() => {
  box('r', -2.16, 0.42, -0.82, 0.82, 1.64, 1.69); box('rw', -2.16, 0.45, -0.835, 0.835, 1.69, 1.76); box('rw', -2.06, 0.34, -0.76, 0.76, 1.76, 1.8);
  box('rw', -0.62, -0.48, 0.855, 0.9, 1.15, 1.7); box('rw', -2.18, -0.62, 0.86, 0.905, 1.15, 1.23); box('rw', -2.16, 0.42, 0.82, 0.86, 1.6, 1.7);
  for (let k = 0; k < 4; k++) { const u = -2.19 + 0.012 * k, z0 = 1.15 + 0.135 * k; box('rw', u, u + 0.24, 0.84, 0.9 - 0.014 * k, z0, z0 + 0.135); box('rw', u, u + 0.05, 0.7, 0.85, z0, z0 + 0.135); }
  box('rw', -2.195, -2.15, -0.72, 0.72, 1.15, 1.22); box('rw', -2.17, -2.1, -0.82, 0.82, 1.6, 1.7);
});
// ---- underneath
K.frame(-2.18, 2.1, 0.42, 0.5, 0.46, 0.57, {tc: -0.1, ax: AX, dv: 0.22, z: 0.36, tank: [-1.0, -0.4, -0.75, -0.45, 0.4, 0.62]}); K.axle(F, 0.22, {w: 0.7, z: 0.375, sv: 0.46}); K.axle(-F, 0, {w: 0.7, z: 0.375, sv: 0.52});
add('chrome', -2.28, -1.8, 0.6, 0.66, 0.4, 0.46, {t: 'cyl'});
defineCar('k5blazer72', {
  car: {
    fuel: 'carb',
    short: 'K5 Blazer CST', year: 1972, drive: 'rear', partTime: true, lowRange: 1.96, mass: 1870, r: 0.375, fd: 3.73,
    gears: [6.55, 3.58, 1.7, 1.0], rev: 6.09, gate: 'p4',
    hp: 175, hpRpm: 4000, peakTq: 393, tqPeak: 2400, idle: 650, redline: 4700, gaugeMax: 6000, wb: 2.642, front: 0.55, cyl: 8, inertia: 3.2, stallRpm: 1900,
    grip: [0.732, 0.732], eyeH: 1.5, eyeHor: 0.47, paint: '#a8541f', lowFrac: 0.8, idleTq: 0.4, cgH: 0.78, dragMul: 1.75,
    travel: [0.16, 0.21], bodyRoll: 0.11, leafHop: true, offGrip: 0.8, offDrag: 0.55, snowBase: 0.45, wade: 0.7,
    engine: '350 V8, four-barrel carburetor: 175 hp at 4,000 rpm, 393 Nm (290 lb-ft) at 2,400 rpm',
    note: 'First is a 6.55 granny gear: pull away in second. Press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in)',
    blurb: 'A 1972 Chevrolet K5 Blazer CST: a short-bed pickup with the back of the cab cut out and a white top bolted over everything. A 350 V8, a truck four-speed, a gear-driven transfer case and room for the whole softball team. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 4.51, wid: 2.007, hgt: 1.8},
    shape: {track: 0.815, tw: 0.115, axles: AX, hub: '#dcdad0', parts: K.parts},
    ix: {dash: '#3a2f26', trim: '#4a3c30', hoodY: 0.65, wheel: 4, cluster: 'box', upright: true},
    smooth: {
      W, nose: [1.94, 2.045, 7], tail: [-2.15, -2.202, 9], bulge: 0.012, rb: 0.05, archProf: [PR, PF],
      zs: [[-2.202, 1.15], [0.7, 1.15], [0.9, 1.135], [2.045, 1.105]], zb: [[-2.202, 0.52], [-1.9, 0.48], [1.7, 0.48], [1.9, 0.56], [2.045, 0.68]], cr: [[0.8, 0], [0.95, 0.03], [1.9, 0.025], [2.045, 0]], rt: [[-2.2, 0.04], [0.8, 0.04], [1.0, 0.055], [2.045, 0.055]],
      gh: {zr: [[-2.19, 1.17], [-2.155, 1.62], [-2.14, 1.7], [-2.05, 1.775], [-1.85, 1.8], [0.15, 1.8], [0.35, 1.775], [0.465, 1.69], [0.745, 1.17]], Wb: 0.89, Wt: [[-2.19, 0.82], [0.74, 0.81]], ws: [0.445, 0.42], rw: [-2.12, -2.14],
        side: [0.7, -1.98, 0.05, 1.21], lean: true, pillars: [[0.3, 0.32, 'chrome'], [-0.62, -0.49, 'white']], mat: 'white', sealMat: 'white', mats: [[0.38, 0.8, 'paint']], belt: 0.72, seal: 0.03, edge: 2},
      decals: K.decals.concat([['top', 0.86, 2.0, 0.755, 0.762, 'seam'], ['top', 0.74, 0.87, -0.85, 0.85, 'trim']]), parts: K.sparts, wheel: {style: 'steel', hub: '#dcdad0'}}
  },
  roster: {tier: 2, name: 'Chevrolet K5 Blazer', price: 27000, years: [1969, 1972]},
  family: 'Chevrolet Blazer', gen: 'K5 1st gen (1969-72)',
  engine: ['Chevrolet 350 four-barrel V8', 250], maker: 'gm', engineCost: 1700,
  swaps: ['vette3', 'caprice66', 'vette4', 'ls1', 'vette6'], swapInto: ['f15077'],
  sound: ['v8', {lope: 0.32, pk1: [68, 11], rasp: 0.25, gain: 1.1}], esl: 'sbc',
  autoBox: {gears: [2.52, 1.52, 1.0], rev: 1.94, name: 'Turbo Hydra-Matic 350 three-speed'},
  suv: true,
  cabin: {dash: 'truck', seat: 'bucket', seatCol: '#8a5a34', ins: '#a07048', pat: 'plaid', rear: 'bench', floor: 'rubber', doors: 2, cluster: 'five', wheel: 'horn', win: 'crank', wing: true, tcase: true, hb: 'pedal', knob: 'tall', radio: 'am', console: 'none', vents: 'none'}
});
K.finish('k5blazer72', [-2.16, 0.74, -0.87, 0.87, 1.19, 1.64]);
}
