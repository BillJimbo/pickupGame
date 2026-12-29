// The 1972 Ford Bronco Sport wagon (first generation, 1966-77): Ford's answer to the CJ and the Scout, a small square
// box on its own frame, with a front axle on coil springs and radius arms when everyone else had leaves. The 302 V8 on
// a two-barrel (139 hp net at 4,000 rpm, 315 Nm / 232 lb-ft at 2,200), three on the tree (2.99 / 1.75 / 1.00), a Dana 20
// part-time transfer case (2.34 low), 3.50 axles. 1,590 kg. Its real size: 3.86 m long, 1.748 wide, 1.80 high, 2.337 m
// between the axles, 1.458 m track. Flat panels all round: a white grille panel between round lamps, chrome bumpers, the
// front wheel openings round, the rear ones cut low over the tires, a white bolt-on hardtop with long side windows.
{
const F = 1.1685, AX = [-F, F], K = offKit(), {box, add, dec} = K, W = 0.85;
const PF = K.round(0.45, 0.38, 0.5), PR = K.round(0.43, 0.32, 0.5);
// ---- the slab-sided body, the flat hood
K.arch(F, PF, {v: [0.72, W], zt: 0.88}); K.arch(-F, PR, {v: [0.72, W], zt: 0.88});
for (const a of AX) for (const d of [-0.4, -0.13, 0.14]) box('k', a + d, a + d + 0.27, -0.61, 0.61, 0.44, a > 0 ? 0.83 : 0.76);
box('p', 0.62, 1.82, -W, W, 0.88, 1.08); box('p', F + 0.43, 1.82, -W, W, 0.56, 0.88); box('p', -0.785, 0.735, -W, W, 0.5, 0.88); box('p', -0.76, 0.62, -W, W, 0.88, 1.1); box('p', -1.88, -0.76, -W, W, 0.88, 1.1); box('p', -1.88, -F - 0.385, -W, W, 0.5, 0.88);
box('p', 0.62, 1.8, -0.82, 0.82, 1.08, 1.1); box('p', 0.7, 1.74, -0.66, 0.66, 1.1, 1.112); box('k', 0.57, 0.64, -0.78, 0.78, 1.095, 1.125);
// the pressed line along the side and the bright strip of the Sport
box('ks', -1.86, 1.8, W, W + 0.004, 0.985, 0.991); dec('side', -1.86, 1.78, 0.985, 0.992, 'seam'); add('chrome', -0.72, 0.7, W - 0.01, W + 0.01, 0.53, 0.555);
add('chrome', 1.7, 1.76, W - 0.01, W + 0.006, 0.92, 0.955, {k: 'am', only: 'b'}); add('amber', 1.7, 1.77, W - 0.01, W + 0.006, 0.9, 0.95, {only: 's'}); add('red', -1.84, -1.78, W - 0.01, W + 0.006, 0.78, 0.84, {k: 'tr'});
// ---- the face: one white pressed panel the full width, the black mesh with its bars, round lamps at its ends
add('paint', 1.8, 1.84, -0.83, 0.83, 0.6, 1.075, {t: 'round', rr: 0.02}); add('white', 1.835, 1.852, -0.79, 0.79, 0.74, 1.03, {t: 'round', rr: 0.006}); add('black', 1.85, 1.857, -0.46, 0.46, 0.775, 0.995);
for (const z of [0.81, 0.852, 0.918, 0.96]) add('white', 1.855, 1.863, -0.46, 0.46, z - 0.007, z + 0.007); add('chrome', 1.855, 1.868, -0.13, 0.13, 0.868, 0.902);
K.lamp(1.885, 0.645, 0.885, 0.09); add('amber', 1.85, 1.866, 0.47, 0.53, 0.85, 0.92);
add('chrome', 1.87, 1.945, -0.84, 0.84, 0.5, 0.63, {t: 'round', rr: 0.02}); add('under', 1.7, 1.88, 0.4, 0.48, 0.5, 0.6); add('plate', 1.945, 1.951, -0.15, 0.15, 0.51, 0.61);
// ---- windshield: upright, in a painted frame, its hinges showing
K.glass({n: 6, u0: 0.56, uT: 0.385, z0: 1.16, z1: 1.62, hw0: 0.745, hw1: 0.71, uR: -1.85, pk: 'p', pw: 0.05});
box('p', 0.48, 0.58, -0.76, 0.76, 1.1, 1.165); box('p', 0.36, 0.42, -0.715, 0.715, 1.615, 1.67);
K.tube('paint', [[0.39, 1.62], [0.575, 1.11]], 0.7, 0.765, 0.055, {only: 's', flat: 1}); add('paint', 0.35, 0.41, -0.72, 0.72, 1.62, 1.68, {only: 's', t: 'round', rr: 0.015}); add('paint', 0.49, 0.585, -0.755, 0.755, 1.09, 1.15, {only: 's'});
add('trim', 0.6, 0.625, -0.5, -0.05, 1.125, 1.14); add('trim', 0.6, 0.625, 0.05, 0.5, 1.125, 1.14, {one: 1});
// ---- doors: the framed glass with vent windows, handles, chrome mirrors
for (const u of [0.55, -0.42]) { box('ks', u, u + 0.007, W, W + 0.005, 0.54, 1.1); dec('side', u, u + 0.007, 0.54, 1.09, 'seam'); }
add('chrome', -0.36, -0.22, W - 0.01, W + 0.022, 0.93, 0.96); box('p', 0.24, 0.265, 0.735, 0.752, 1.1, 1.62); box('k', -1.86, 0.5, -0.745, 0.745, 1.1, 1.17, {top: 1});
add('chrome', 0.4, 0.43, 0.8, 0.93, 1.13, 1.155); add('chrome', 0.38, 0.43, 0.88, 1.0, 1.14, 1.29, {t: 'round', rr: 0.02});
// ---- the tail: the drop tailgate, upright lamps at the corners, chrome bumper
add('paint', -1.9, -1.87, -0.6, 0.6, 0.62, 1.06, {t: 'round', rr: 0.01}); add('chrome', -1.912, -1.895, -0.12, 0.12, 0.98, 1.01); add('white', -1.908, -1.895, -0.5, 0.5, 0.72, 0.9, {k: 'w'});
add('chrome', -1.9, -1.875, 0.665, 0.795, 0.735, 0.985); add('red', -1.912, -1.89, 0.68, 0.78, 0.82, 0.97); add('clear', -1.912, -1.89, 0.68, 0.78, 0.75, 0.81);
add('chrome', -1.955, -1.89, -0.82, 0.82, 0.5, 0.62, {t: 'round', rr: 0.02}); add('under', -1.94, -1.7, 0.4, 0.48, 0.48, 0.58); add('plate', -1.961, -1.955, -0.62, -0.32, 0.51, 0.61);
// ---- the white hardtop: long side glass, a slim post behind the doors, the liftgate window
K.top(() => {
  box('rw', -1.86, 0.38, -0.73, 0.73, 1.665, 1.74); box('rw', -1.78, 0.28, -0.66, 0.66, 1.74, 1.785); box('r', -1.84, 0.34, -0.71, 0.71, 1.62, 1.665);
  box('rw', -0.52, -0.42, 0.735, 0.775, 1.1, 1.67); box('rw', -1.86, -0.52, 0.74, 0.785, 1.1, 1.17); box('rw', -1.86, 0.36, 0.715, 0.75, 1.59, 1.68);
  for (let k = 0; k < 4; k++) { const u = -1.88 + 0.01 * k, z0 = 1.1 + 0.14 * k; box('rw', u, u + 0.2, 0.73, 0.78 - 0.008 * k, z0, z0 + 0.14); box('rw', u, u + 0.05, 0.6, 0.74, z0, z0 + 0.14); }
  box('rw', -1.885, -1.84, -0.62, 0.62, 1.1, 1.17); box('rw', -1.86, -1.8, -0.7, 0.7, 1.58, 1.68);
});
// ---- underneath: coils and radius arms in front, leaves behind
K.frame(-1.85, 1.85, 0.36, 0.44, 0.44, 0.54, {tc: -0.15, ax: AX, dv: 0.2, z: 0.34, tank: [-1.8, -1.45, -0.4, 0.4, 0.4, 0.56]}); K.axle(F, 0.2, {coil: 1, w: 0.6, z: 0.36}); K.axle(-F, 0, {w: 0.6, z: 0.36, sv: 0.48});
add('chrome', -1.94, -1.6, -0.56, -0.5, 0.4, 0.46, {t: 'cyl', one: 1});
defineCar('bronco72', {
  car: {
    fuel: 'carb',
    short: 'Bronco Sport', year: 1972, drive: 'rear', partTime: true, lowRange: 2.34, mass: 1590, r: 0.36, fd: 3.5,
    gears: [2.99, 1.75, 1.0], rev: 3.17, gate: 'col3', manualName: 'three on the tree',
    hp: 139, hpRpm: 4000, peakTq: 315, tqPeak: 2200, idle: 650, redline: 4600, gaugeMax: 6000, wb: 2.337, front: 0.54, cyl: 8, inertia: 3, stallRpm: 1900,
    // The rated curve x 0.76: a boxy truck with two driven axles loses more on the way to the road than the 8% the game
    // takes, and on the full rating this one was well ahead of its road tests (hp and engine text keep the rated figures)
    curve: [[0, 0], [600, 192], [1400, 229], [2200, 239], [4000, 188], [4600, 154], [5400, 92]],
    grip: [0.72, 0.72], eyeH: 1.45, eyeHor: 0.47, paint: '#6d9fb5', lowFrac: 0.8, idleTq: 0.4, cgH: 0.76, dragMul: 1.6,
    travel: [0.17, 0.22], bodyRoll: 0.11, leafHop: true, offGrip: 0.82, offDrag: 0.5, snowBase: 0.46, wade: 0.65,
    engine: '302 V8, two-barrel carburetor: 139 hp at 4,000 rpm, 315 Nm (232 lb-ft) at 2,200 rpm',
    note: 'A column-shifted three-speed. Press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in)',
    blurb: 'A 1972 Ford Bronco Sport: a 302 V8, three on the tree, flat glass and a white bolt-on top. Coil springs up front made it ride better than a Jeep, and people have been cutting its rear fenders for bigger tires ever since. Not this one. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 3.86, wid: 1.748, hgt: 1.785},
    shape: {track: 0.729, tw: 0.105, axles: AX, hub: '#e2e0d6', parts: K.parts},
    ix: {dash: '#4a6f80', trim: '#3a3c3e', hoodY: 0.65, wheel: 4, cluster: 'box', upright: true},
    smooth: {
      W, nose: [1.77, 1.825, 8], tail: [-1.84, -1.882, 9], bulge: 0.006, rb: 0.03, archProf: [PR, PF],
      zs: [[-1.882, 1.1], [0.6, 1.1], [1.825, 1.09]], zb: [[-1.882, 0.5], [1.5, 0.5], [1.7, 0.58], [1.825, 0.6]], cr: [[0.6, 0], [0.75, 0.018], [1.7, 0.015], [1.825, 0]], rt: 0.03,
      gh: {zr: [[-1.87, 1.12], [-1.845, 1.6], [-1.83, 1.68], [-1.76, 1.755], [-1.6, 1.785], [0.1, 1.785], [0.29, 1.755], [0.385, 1.675], [0.565, 1.12]], Wb: 0.77, Wt: [[-1.87, 0.72], [0.56, 0.715]], ws: [0.37, 0.345], rw: [-1.81, -1.83],
        side: [0.52, -1.72, 0.03, 1.16], lean: true, pillars: [[0.24, 0.265, 'paint'], [-0.52, -0.42, 'white']], mat: 'white', sealMat: 'white', mats: [[0.3, 0.6, 'paint']], belt: 0.72, seal: 0.03, edge: 2},
      decals: K.decals.concat([['top', 0.66, 1.8, 0.775, 0.782, 'seam'], ['top', 0.58, 0.67, -0.76, 0.76, 'trim']]), parts: K.sparts, wheel: {style: 'steel', hub: '#e2e0d6'}}
  },
  roster: {tier: 2, name: 'Ford Bronco Sport V8', price: 26000, years: [1969, 1977]},
  family: 'Ford Bronco', gen: '1st gen (1966-77)',
  engine: ['Ford 302 two-barrel V8', 215], maker: 'ford', engineCost: 1500,
  swaps: ['fox87', 'mustang18', 'galaxie63', 'ls1'],
  sound: ['v8', {lope: 0.3, pk1: [72, 11], rasp: 0.26, gain: 1.05}], esl: 'sbcY',
  autoBox: {gears: [2.46, 1.46, 1.0], rev: 2.18, name: 'C4 three-speed automatic'},
  suv: true,
  cabin: {dash: 'metal', seat: 'bucket', seatCol: '#d8d4c6', ins: '#c8c2b2', pat: 'pleat', rear: 'bench', floor: 'rubber', doors: 2, cluster: 'single', wheel: 'horn', win: 'crank', wing: true, tcase: true, grab: true, hb: 'pull', radio: 'am', console: 'none', vents: 'none'}
});
K.finish('bronco72', [-1.85, 0.56, -0.745, 0.745, 1.16, 1.62]);
}
