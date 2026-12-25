// The 1979 Jeep CJ-7 Renegade: the CJ-5's flat-fendered shape on a chassis ten inches longer (1976-86), the first CJ
// with proper doors and the option of an automatic. AMC's 304 V8 on a two-barrel carburetor (125 hp net at 3,200 rpm,
// 298 Nm / 220 lb-ft at 2,400), the T-18 truck four-speed with its 6.32 granny first, a Dana 20 part-time transfer case
// (2.03 low), 3.54 axles, leaf springs and solid axles at both ends, 9.00-15 tires on white spoked wheels. 1,340 kg.
// Its real size: 3.76 m long with the spare, 1.74 over the flares, 1.77 high under the soft top, 2.121 m between the
// axles, about 1.32 m track. The narrow hood runs down to an upright panel with seven slots between round headlamps;
// the front fenders are flat shelves beside it, the tub a plain box with a cut-down rear wheel opening, the spare on a
// swing-out carrier, a black vinyl top on bows, a roll bar inside.
{   // (a block, so the helpers stay out of the shared scope)
const F = 1.0605, AX = [-F, F], K = offKit();
// The wheel openings: flat across the top with cut corners
const PF = [[-0.47, 0.52], [-0.4, 0.75], [-0.28, 0.865], [0.36, 0.865], [0.44, 0.8]], PR = [[-0.46, 0.52], [-0.4, 0.72], [-0.27, 0.83], [0.27, 0.83], [0.4, 0.72], [0.46, 0.52]];
const FL = {m: 'trim', v: [0.74, 0.87], th: 0.045, zc: 0.4};
// ---- the tub, the narrow hood and the fender shelves (the box model; the smooth body has its own loft below)
const {box, add, dec} = K;
box('p', 0.36, 0.52, -0.76, 0.76, 0.5, 1.09); box('p', -0.6, 0.36, -0.755, 0.755, 0.5, 1.07);                 // cowl sides, the doors
K.arch(-F, PR, {v: [0.68, 0.76], zt: 1.07}); box('p', -1.8, -F - 0.46, -0.76, 0.76, 0.52, 1.07); box('p', -F + 0.455, -0.6, -0.76, 0.76, 0.5, 1.07);
box('p', -1.55, -0.55, -0.68, 0.68, 0.845, 1.07); for (const d of [-0.44, -0.15, 0.14]) box('k', -F + d, -F + d + 0.3, -0.54, 0.54, 0.5, 0.845);
box('p', 0.52, 1.48, -0.6, 0.6, 0.865, 1.075); box('p', 0.52, 1.46, -0.57, 0.57, 1.075, 1.095); box('p', 0.55, 1.42, -0.3, 0.3, 1.095, 1.107);   // the hood with its raised middle
add('under', 0.6, 1.4, -0.5, 0.5, 0.5, 0.87); box('k', 0.515, 0.525, -0.6, 0.6, 1.07, 1.1);
add('paint', 0.52, 1.5, 0.57, 0.8, 0.865, 0.925, {t: 'round', rr: 0.025});                                    // the flat fenders
K.tube('paint', [[1.44, 0.895], [1.53, 0.85], [1.555, 0.76]], 0.57, 0.8, 0.05, {flat: 1});                     // ... turned down at the front
box('p', 0.5, 0.6, 0.6, 0.8, 0.5, 0.75); box('p', 0.5, 0.67, 0.6, 0.8, 0.75, 0.9); K.sparts.push(['box', 0.5, 0.6, 0.58, 0.8, 0.5, 0.78, 'paint', {}], ['box', 0.5, 0.67, 0.58, 0.8, 0.76, 0.9, 'paint', {}]);
K.tube('trim', PF.map(([d, z]) => [F + d * 1.04, z + 0.02]), 0.77, 0.87, 0.045); K.arch(-F, PR, {v: [0.68, 0.76], zt: 0, flare: FL});
// ---- the face: an upright panel with seven slots between round lamps, amber signals under them, the bumper on the frame
add('paint', 1.46, 1.52, -0.6, 0.6, 0.56, 1.075, {t: 'round', rr: 0.03});
for (let i = -3; i <= 3; i++) add('black', 1.515, 1.524, i * 0.082 - 0.022, i * 0.082 + 0.022, 0.72, 1.0, {one: 1});
K.lamp(1.55, 0.425, 0.92, 0.09); add('amber', 1.51, 1.532, 0.385, 0.465, 0.725, 0.79, {t: 'cyl'});
add('trim', 1.59, 1.67, -0.7, 0.7, 0.47, 0.6, {t: 'round', rr: 0.015}); add('under', 1.45, 1.6, 0.34, 0.42, 0.48, 0.58);
add('plate', 1.67, 1.675, -0.15, 0.15, 0.48, 0.59); add('trim', 1.655, 1.685, 0.36, 0.4, 0.5, 0.56);               // the plate, tow hooks
add('trim', 1.38, 1.44, 0.57, 0.61, 1.02, 1.09); add('trim', 0.44, 0.5, 0.2, 0.6, 1.1, 1.115);                  // hood catches, wipers
add('trim', 0.9, 0.93, 0.6, 0.612, 0.95, 1.05);                                                                 // the hood side's bump stop
// ---- the windshield in its own flat frame, hinged at the cowl
K.glass({n: 6, u0: 0.5, uT: 0.345, z0: 1.13, z1: 1.64, hw0: 0.715, hw1: 0.7, uR: -1.74, pk: 'p', pw: 0.05});
box('p', 0.44, 0.52, -0.72, 0.72, 1.08, 1.135); box('k', -1.74, 0.46, -0.71, 0.71, 1.07, 1.14, {top: 1}); box('p', 0.32, 0.37, -0.705, 0.705, 1.635, 1.685);
K.sparts.push(['box', 0.44, 0.535, -0.72, 0.72, 1.08, 1.13, 'paint', {}], ['box', 0.315, 0.375, -0.71, 0.71, 1.63, 1.69, 'paint', {}]);
K.tube('paint', [[0.36, 1.64], [0.505, 1.11]], 0.685, 0.735, 0.045, {only: 's'});
add('black', 0.47, 0.51, 0.72, 0.745, 1.06, 1.15);                                                               // the frame's hinges
// ---- doors: hinges, handle, shut lines; mirrors on arms; body-side stripes of our own (gold over orange)
add('trim', 0.3, 0.38, 0.755, 0.775, 0.93, 0.97); add('trim', 0.3, 0.38, 0.755, 0.775, 0.62, 0.66); add('trim', -0.5, -0.38, 0.755, 0.775, 0.985, 1.015);
box('ks', 0.355, 0.362, 0.76, 0.766, 0.54, 1.07); box('ks', -0.565, -0.558, 0.76, 0.766, 0.54, 1.07); dec('side', 0.355, 0.362, 0.54, 1.06, 'seam'); dec('side', -0.565, -0.558, 0.54, 1.06, 'seam');
add('trim', 0.4, 0.44, 0.75, 0.88, 1.13, 1.155); add('trim', 0.38, 0.43, 0.84, 0.96, 1.14, 1.3, {t: 'round', rr: 0.015});
for (const [z, k, m] of [[1.0, 'dy', 'acc1'], [0.965, 'dr', 'acc2']]) { box(k, 0.62, 1.4, 0.6, 0.606, z - 0.012, z + 0.012); dec('side', 0.62, 1.4, z - 0.012, z + 0.012, m); }
for (const [z, k, m] of [[0.9, 'dy', 'acc1'], [0.865, 'dr', 'acc2']]) { box(k, -1.72, 0.3, 0.76, 0.766, z - 0.012, z + 0.012); dec('side', -1.72, 0.3, z - 0.012, z + 0.012, m); }
add('trim', -0.56, 0.5, 0.74, 0.785, 0.46, 0.52);                                                                  // the rocker's step bar
// ---- the tail: tailgate with its latches, small square lamps, bumperettes, the spare on its swing-out arm
box('ks', -1.806, -1.8, 0.5, 0.506, 0.58, 1.06); add('seam', -1.808, -1.795, 0.496, 0.504, 0.58, 1.06, {only: 's'}); add('trim', -1.815, -1.795, 0.44, 0.5, 0.95, 1.01);
add('red', -1.83, -1.795, 0.63, 0.74, 0.76, 0.86); add('clear', -1.83, -1.795, 0.63, 0.74, 0.715, 0.755); add('plate', -1.812, -1.8, -0.62, -0.32, 0.64, 0.79);
add('trim', -1.9, -1.78, 0.42, 0.7, 0.46, 0.57); add('under', -1.83, -1.76, -0.6, 0.6, 0.47, 0.54);
K.spare(-2.08, -1.86, 0.12, 0.98, 0.365, {hub: 'white'}); add('trim', -1.86, -1.81, 0.1, 0.72, 0.9, 0.95, {one: 1}); add('trim', -1.86, -1.81, 0.1, 0.72, 0.72, 0.77, {one: 1});
// ---- the black vinyl top: the roof over its bows, the quarters round big clear windows, the back sloping a little
K.top(() => {
  box('rk', -1.62, 0.36, -0.7, 0.7, 1.68, 1.745); box('rk', -1.5, 0.2, -0.62, 0.62, 1.745, 1.77);
  box('rk', -0.68, -0.5, 0.695, 0.735, 1.07, 1.7); box('rk', -1.78, -0.68, 0.7, 0.74, 1.07, 1.17); box('rk', -1.7, 0.34, 0.69, 0.722, 1.6, 1.7);
  for (let k = 0; k < 5; k++) { const u = -1.785 + 0.03 * k, z0 = 1.07 + 0.122 * k; box('rk', u, u + 0.2, 0.69, 0.738, z0, z0 + 0.122); box('rk', u, u + 0.05, 0.5, 0.7, z0, z0 + 0.122); }
  box('rk', -1.79, -1.74, -0.5, 0.5, 1.07, 1.17); box('rk', -1.7, -1.62, -0.7, 0.7, 1.6, 1.7);
});
// ---- inside the open tub: the roll bar and seats (seen with the top off)
add('trim', -0.62, -0.56, 0.6, 0.66, 0.8, 1.58, {t: 'cyl', axis: 'z'}); add('trim', -0.62, -0.56, -0.66, 0.66, 1.54, 1.6, {t: 'cyl', axis: 'v'}); K.tube('trim', [[-1.4, 0.95], [-0.6, 1.55]], 0.6, 0.655, 0.05);
// ---- underneath
K.frame(-1.78, 1.6, 0.34, 0.42, 0.44, 0.54, {tc: -0.15, ax: AX, dv: 0.2, z: 0.34, tank: [-1.72, -1.4, -0.4, 0.4, 0.42, 0.58]}); K.axle(F, 0.2, {w: 0.55}); K.axle(-F, 0, {w: 0.55});
add('chrome', -1.84, -1.5, -0.56, -0.5, 0.42, 0.48, {t: 'cyl', one: 1});
defineCar('jeepcj7', {
  car: {
    fuel: 'carb',
    short: 'Jeep CJ-7 Renegade', year: 1979, drive: 'rear', partTime: true, lowRange: 2.03, mass: 1340, r: 0.365, fd: 3.54,
    gears: [6.32, 3.09, 1.69, 1.0], rev: 7.44, gate: 'p4',
    hp: 125, hpRpm: 3200, peakTq: 298, tqPeak: 2400, idle: 650, redline: 4400, gaugeMax: 6000, wb: 2.121, front: 0.53, cyl: 8, inertia: 3,
    // The rated curve x 0.88: a boxy truck with two driven axles loses more on the way to the road than the 8% the game
    // takes, and on the full rating this one was well ahead of its road tests (hp and engine text keep the rated figures)
    curve: [[0, 0], [600, 210], [1500, 251], [2400, 262], [3200, 245], [4400, 151], [5200, 91]],
    grip: [0.715, 0.715], eyeH: 1.45, eyeHor: 0.47, paint: '#2f5140', lowFrac: 0.8, idleTq: 0.4, cgH: 0.76, dragMul: 1.7,
    travel: [0.16, 0.22], bodyRoll: 0.11, leafHop: true, offGrip: 0.84, offDrag: 0.4, snowBase: 0.48, wade: 0.65,
    cols: {dy: '#d9a531', dr: '#c4561e'},
    engine: 'AMC 304 V8, two-barrel carburetor: 125 hp at 3,200 rpm, 298 Nm (220 lb-ft) at 2,400 rpm',
    note: 'Press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). First is a 6.32 granny gear: pull away in second on the road',
    blurb: 'A 1979 Jeep CJ-7 Renegade: AMC 304 V8, a truck four-speed with a crawler first, solid axles on leaf springs, a vinyl top and a stripe kit. Loud, drafty and short, and it will climb a tree. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 3.76, wid: 1.74, hgt: 1.77},
    shape: {track: 0.665, tw: 0.11, axles: AX, hub: '#e4e2da', parts: K.parts},
    ix: {dash: '#23211f', trim: '#2c2a28', hoodY: 0.64, wheel: 3, cluster: 'box', upright: true},
    smooth: {
      W: 0.76, nose: [1.44, 1.48, 8], tail: [-1.77, -1.802, 10], bulge: 0, rb: 0.02, archProf: [PR, PF],
      wv: [[-1.802, 1], [0.515, 1], [0.53, 0.82], [1.48, 0.79]], zs: [[-1.802, 1.075], [0.36, 1.075], [0.4, 1.09], [1.48, 1.08]], zb: [[-1.802, 0.52], [0.5, 0.5], [0.56, 0.84], [1.48, 0.84]],
      cr: [[0.5, 0], [0.6, 0.02], [1.4, 0.015], [1.48, 0]], rt: [[-1.8, 0.02], [0.5, 0.02], [0.55, 0.05], [1.48, 0.05]],
      gh: {zr: [[-1.785, 1.09], [-1.65, 1.62], [-1.6, 1.72], [-1.45, 1.765], [0.1, 1.77], [0.28, 1.74], [0.345, 1.67], [0.51, 1.1]], Wb: 0.728, Wt: [[-1.78, 0.69], [0.5, 0.695]], ws: [0.335, 0.31], rw: [-1.6, -1.63],
        side: [0.47, -1.66, 0.27, 1.17], lean: true, pillars: [[-0.68, -0.52, 'cloth']], mat: 'cloth', belt: 0.7, seal: 0.03},
      mats: {acc1: '#d9a531', acc2: '#c4561e'},
      decals: K.decals, parts: K.sparts, wheel: {style: 'truck', hub: '#e4e2da'}}
  },
  roster: {tier: 1, name: 'Jeep CJ-7 Renegade', price: 9500, years: [1976, 1980]},
  family: 'Jeep CJ-7', gen: 'CJ-7 (1976-86)',
  engine: ['AMC 304 V8', 245], maker: 'jeep', engineCost: 1800,
  swaps: ['fox87', 'caprice85', 'ls1'],
  sound: ['v8', {lope: 0.34, pk1: [70, 11], rasp: 0.3, gain: 1.1}], esl: 'sbcY',
  suv: true,
  cabin: {dash: 'metal', seat: 'bucket', seatCol: '#4a3a2c', ins: '#8a6a44', pat: 'stripe', rear: 'bench', floor: 'rubber', bare: true, doors: 2, tcase: true, grab: true, win: 'crank', wing: false, hb: 'pedal', wheel: 'three', knob: 'ball', radio: 'none', console: 'none', cage: '#1c1c1e'},
  // Our own drawing: an upright grille's slots between two lamps, seen head on (not the brand's wordmark)
  badge: ['Jeep', '<rect x="5" y="10" width="30" height="20" rx="4" fill="#4a5a38" stroke="#d8d8d8" stroke-width="1.5"/><circle cx="10" cy="17" r="3" fill="#fff6d6"/><circle cx="30" cy="17" r="3" fill="#fff6d6"/><path d="M15.5 14v12M18.5 14v12M21.5 14v12M24.5 14v12" stroke="#15150f" stroke-width="1.8"/>']
});
K.finish('jeepcj7', [-1.74, 0.5, -0.715, 0.715, 1.13, 1.64]);
}
