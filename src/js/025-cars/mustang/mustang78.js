// The second Mustang (1974-78), the small Mustang II on the Pinto's platform; here a 1978 hatchback in the dress of
// the King Cobra, the last and loudest of them: the 302 V8 on a two-barrel (139 hp at 3,600 rpm, 339 Nm / 250 lb-ft at
// 1,600, net and smog-choked), the Borg-Warner RAD four-speed (2.64 / 1.89 / 1.34 / 1.00, R 2.56) into a 3.00 axle,
// 195/70R13 radials on aluminum wheels, about 1,340 kg. 4.445 m (175 in) long, 1.783 wide, 1.27 high, axles 2.443 m
// (96.2 in) apart, 1.412 m track.
// The look: a rectangular egg-crate grille between round headlamps in square chrome bezels, a deep body-color air dam,
// chrome five-mile-an-hour bumpers with black rub strips; the King Cobra's backward-facing hood scoop, flares round the
// wheel openings, a rear spoiler on the hatch; in black with gold stripes of our own design (a gold "U" down the hood,
// pinstripes along the belt and stripes along the rockers: no snake, no lettering). The hatchback roof sloping to a
// short tail, the swept quarter windows behind a black B-pillar, the wide ribbed tail lamps with the plate between them.
{
const P = parts(
  // The front: the chrome bumper standing out on its shocks with a black rub strip, the body-color air dam and lip
  full('c', 2.04, 2.15, 0.72, 0.3, 0.44), sym('c', 1.96, 2.12, 0.72, 0.88, 0.3, 0.44),
  full('k', 2.15, 2.154, 0.72, 0.35, 0.39), sym('k', 2.12, 2.124, 0.72, 0.86, 0.35, 0.39),
  full('p', 1.9, 2.06, 0.82, 0.15, 0.3), full('k', 1.93, 2.05, 0.78, 0.13, 0.15),
  // The face: the nose, the egg-crate grille with a chrome bar and a plain chrome emblem, clear parking lamps at its
  // ends, the round headlamps in square chrome bezels
  nose(1.85, 2.03, 0.89, 0.44, 0.7, 0.5), full('k', 2.03, 2.036, 0.5, 0.47, 0.66), full('c', 2.036, 2.04, 0.5, 0.555, 0.565),
  full('c', 2.036, 2.046, 0.05, 0.53, 0.6), sym('am', 2.036, 2.042, 0.38, 0.48, 0.49, 0.55),
  sym('c', 2.03, 2.036, 0.54, 0.8, 0.46, 0.69), sym('hl', 2.036, 2.046, 0.58, 0.76, 0.49, 0.66),
  // The hood falling to the nose, the backward-facing scoop with its open mouth at the cowl, the black cowl; the gold
  // "U" on the hood
  full('p', 1.6, 2.03, 0.89, 0.3, 0.7), full('p', 1.6, 1.92, 0.89, 0.2, 0.3),
  full('p', 1.4, 2.0, 0.86, 0.7, 0.75), full('p', 0.5, 1.4, 0.86, 0.75, 0.79),
  full('p', 0.64, 1.0, 0.24, 0.79, 0.845), full('k', 0.634, 0.644, 0.2, 0.795, 0.84),
  full('k', 0.38, 0.5, 0.78, 0.78, 0.82),
  sym('dy', 1.02, 1.95, 0.26, 0.32, 0.79, 0.798), full('dy', 1.89, 1.95, 0.26, 0.75, 0.758),
  // The fender over the front wheel, the black well, the flares round the opening
  full('p', 0.85, 1.6, 0.89, 0.67, 0.77), full('k', 0.9, 1.55, 0.6, 0.24, 0.67),
  sym('p', 0.85, 0.91, 0.87, 0.905, 0.36, 0.67), sym('p', 1.53, 1.6, 0.87, 0.905, 0.36, 0.67), sym('p', 0.85, 1.6, 0.87, 0.905, 0.67, 0.72),
  // The door with its seams and handle, the black rocker, the gold stripes along the rocker and the belt
  full('p', -0.55, 0.85, 0.89, 0.2, 0.8), sym('k', 0.6, 0.606, 0.89, 0.894, 0.28, 0.78), sym('k', -0.55, -0.544, 0.89, 0.894, 0.28, 0.8),
  sym('ks', -0.46, -0.34, 0.89, 0.897, 0.69, 0.71), sym('k', -0.85, 0.85, 0.87, 0.885, 0.17, 0.21),
  sym('dy', -0.85, 0.85, 0.89, 0.902, 0.3, 0.34), sym('dy', -2.1, 1.85, 0.89, 0.9, 0.735, 0.745),
  // The rear quarter: over the wheel with its flares and well, the tail behind it
  full('p', -0.85, -0.55, 0.89, 0.2, 0.82), full('p', -1.6, -0.85, 0.89, 0.67, 0.84), full('k', -1.55, -0.9, 0.6, 0.24, 0.67),
  sym('p', -0.91, -0.85, 0.87, 0.905, 0.36, 0.67), sym('p', -1.6, -1.53, 0.87, 0.905, 0.36, 0.67), sym('p', -1.6, -0.85, 0.87, 0.905, 0.67, 0.72),
  full('p', -2.2, -1.6, 0.89, 0.22, 0.86), full('p', -2.2, -1.85, 0.86, 0.86, 0.9),
  // The tail panel: the wide ribbed tail lamps with their dividers and the clear reversing lamps inboard, the plate
  // between them
  sym('tl', -2.206, -2.2, 0.3, 0.8, 0.6, 0.75), sym('k', -2.208, -2.206, 0.46, 0.47, 0.6, 0.75), sym('k', -2.208, -2.206, 0.63, 0.64, 0.6, 0.75),
  sym('w', -2.206, -2.2, 0.2, 0.3, 0.6, 0.75), full('w', -2.206, -2.2, 0.15, 0.6, 0.75),
  // The rear bumper and its rub strip, the valance, the tailpipe on the left
  full('c', -2.29, -2.19, 0.76, 0.3, 0.44), sym('c', -2.26, -2.1, 0.76, 0.88, 0.3, 0.44),
  full('k', -2.294, -2.29, 0.76, 0.35, 0.39), sym('k', -2.264, -2.26, 0.76, 0.86, 0.35, 0.39),
  full('p', -2.2, -2.05, 0.82, 0.18, 0.3), [['c', -2.28, -2.12, -0.55, -0.48, 0.18, 0.24]],
  full('k', -2.0, 1.85, 0.6, 0.14, 0.2),
  // Body-color sport mirrors
  sym('p', 0.32, 0.44, 0.89, 0.97, 0.8, 0.88),
  // The rear spoiler across the end of the hatch
  full('s', -2.22, -2.0, 0.76, 0.9, 0.95),
  // The greenhouse: the windshield in steps with body-color A-pillars, the door glass, the roof, the black B-pillar
  full('g', -0.62, 0.45, 0.76, 0.8, 0.92), full('g', -0.62, 0.28, 0.73, 0.92, 1.04), full('g', -0.62, 0.1, 0.7, 1.04, 1.15),
  full('g', -0.66, -0.08, 0.67, 1.15, 1.23), full('r', -0.8, -0.04, 0.66, 1.23, 1.27),
  sym('r', 0.37, 0.45, 0.74, 0.76, 0.8, 0.92), sym('r', 0.2, 0.28, 0.71, 0.73, 0.92, 1.04), sym('r', 0.02, 0.1, 0.68, 0.7, 1.04, 1.15),
  sym('r', -0.16, -0.08, 0.65, 0.67, 1.15, 1.23),
  sym('rk', -0.62, -0.55, 0.755, 0.765, 0.8, 0.92), sym('rk', -0.62, -0.55, 0.725, 0.735, 0.92, 1.04), sym('rk', -0.62, -0.55, 0.695, 0.705, 1.04, 1.15),
  sym('rk', -0.66, -0.59, 0.665, 0.675, 1.15, 1.23),
  // The swept quarter windows, the sail panels round them, the hatch glass sloping to the tail
  full('g', -1.35, -0.62, 0.76, 0.82, 0.92), full('g', -1.15, -0.62, 0.73, 0.92, 1.04), full('g', -0.95, -0.62, 0.7, 1.04, 1.15),
  sym('r', -1.95, -1.35, 0.58, 0.8, 0.82, 0.92), sym('r', -1.7, -1.15, 0.6, 0.77, 0.92, 1.04), sym('r', -1.35, -0.95, 0.62, 0.74, 1.04, 1.15),
  sym('r', -1.0, -0.66, 0.64, 0.71, 1.15, 1.23),
  full('g', -1.95, -1.6, 0.58, 0.86, 0.92), full('g', -1.7, -1.3, 0.6, 0.92, 1.04), full('g', -1.35, -0.95, 0.62, 1.04, 1.15), full('g', -1.0, -0.8, 0.64, 1.15, 1.23));
defineCar('mustang78', {
  car: {
    fuel: 'carb',   // a Motorcraft two-barrel
    short: 'Mustang II', year: 1978, drive: 'rear', mass: 1340, r: 0.3, fd: 3.0, gears: [2.64, 1.89, 1.34, 1.0], rev: 2.56, gate: 'p4',
    hp: 139, hpRpm: 3600, peakTq: 339, tqPeak: 1600, idle: 700, redline: 4600, gaugeMax: 6000, wb: 2.443, front: 0.57, cyl: 8, inertia: 2.6,
    grip: [0.815, 0.815], eyeH: 1.06, eyeHor: 0.45, paint: '#141414', lowFrac: 0.78, idleTq: 0.38, cgH: 0.52, dragMul: 1.1,
    engine: '302 V8 on a two-barrel: 139 hp at 3,600 rpm, 339 Nm at 1,600 rpm',
    note: 'A V8 that runs out of breath early: short-shift it and ride the torque',
    blurb: 'A 1978 Mustang II King Cobra: the small Mustang with the 302, a backward hood scoop, flares, a spoiler and gold stripes on black.',
    dims: {len: 4.445, wid: 1.783, hgt: 1.27},
    shape: {track: 0.706, tw: 0.095, hub: '#b8b8b2', axles: [-1.2215, 1.2215], parts: P},
    // Its cab: one windshield pane in place of the stepped glass (the quarter and hatch glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.63).concat([['g', -0.62, 0.45, -0.76, 0.76, 0.8, 1.23]])},
    ix: {dash: '#1c1b1a', trim: '#2b2a28', hoodY: 0.62, wheel: 4, cluster: 'box'},
    // The smooth body: a long hood falling to a low nose, the short hatchback tail; bumpers, headlamp bezels, the
    // scoop, spoiler and mirrors are parts; the grille, lamps, stripes and seams are patches
    smooth: {
      W: 0.89, nose: [1.85, 2.04, 4], tail: [-2.05, -2.2, 4], arch: [0.37, 0.3], rt: 0.05, rb: 0.05, bulge: 0.02,
      zs: [[-2.2, 0.84], [-2.12, 0.88], [-1.9, 0.87], [-0.9, 0.82], [0.4, 0.8], [0.52, 0.79], [1.4, 0.76], [1.9, 0.72], [2.04, 0.68]],
      cr: [[-2.2, 0], [0.45, 0], [0.55, 0.01], [1.9, 0.01], [2.04, 0]],
      zb: [[-2.2, 0.3], [-2.05, 0.2], [1.9, 0.17], [2.04, 0.2]],
      gh: {
        zr: [[-1.92, 0.865], [-1.7, 0.94], [-1.35, 1.06], [-1.0, 1.16], [-0.75, 1.23], [-0.45, 1.265], [-0.1, 1.27], [0.0, 1.24], [0.15, 1.15],
          [0.3, 1.02], [0.44, 0.82], [0.47, 0.79]],
        Wb: [[-1.92, 0.6], [-1.3, 0.78], [-0.6, 0.79], [0.47, 0.77]], Wt: [[-1.92, 0.5], [-1.0, 0.62], [-0.3, 0.66], [0.47, 0.62]],
        ws: [0.0, -0.03], rw: [-0.66, -0.69], side: [0.42, -1.35, 0.9, 0.82], pillars: [[-0.62, -0.55, 'trim']]},
      decals: [
        ['nose', -0.5, 0.5, 0.47, 0.66, 'trim'], ['nose', -0.5, 0.5, 0.555, 0.565, 'chrome', {off: 0.004}], ['nose', 0.38, 0.48, 0.49, 0.55, 'clear', {off: 0.005}],
        ['nose', 0.54, 0.8, 0.46, 0.69, 'chrome'], ['nose', 0.58, 0.76, 0.49, 0.66, 'lens', {lens: 1, off: 0.005}],                       // grille, headlamps
        ['side', -0.85, 0.85, 0.3, 0.34, 'yellow'], ['side', -2.1, 1.85, 0.735, 0.745, 'yellow'], ['side', -0.85, 0.85, 0.17, 0.21, 'trim'],   // stripes, rocker
        ['side', 0.6, 0.606, 0.28, 0.78, 'seam'], ['side', -0.55, -0.544, 0.28, 0.8, 'seam'], ['side', -0.46, -0.34, 0.69, 0.71, 'trim'],
        ['side', 0.85, 1.6, 0.67, 0.72, 'paint', {off: 0.012}], ['side', -1.6, -0.85, 0.67, 0.72, 'paint', {off: 0.012}],                    // the flares
        ['tail', 0.3, 0.8, 0.6, 0.75, 'red'], ['tail', 0.46, 0.47, 0.6, 0.75, 'trim', {off: 0.005}], ['tail', 0.63, 0.64, 0.6, 0.75, 'trim', {off: 0.005}],
        ['tail', 0.3, 0.8, 0.672, 0.678, 'trim', {off: 0.005}], ['tail', 0.2, 0.3, 0.6, 0.75, 'clear'], ['tail', -0.15, 0.15, 0.6, 0.75, 'plate'],
        ['top', 1.02, 1.95, 0.26, 0.32, 'yellow'], ['top', 1.89, 1.95, -0.26, 0.26, 'yellow'], ['top', 0.38, 0.5, -0.78, 0.78, 'trim'],      // hood stripes, cowl
        ['top', 0.55, 1.98, 0.7, 0.706, 'seam']],
      parts: [
        ['round', 2.04, 2.15, -0.72, 0.72, 0.3, 0.44, 'chrome', {rr: 0.03}], ['round', 1.96, 2.12, 0.7, 0.88, 0.3, 0.44, 'chrome', {rr: 0.03}],   // front bumper
        ['box', 2.145, 2.155, -0.72, 0.72, 0.35, 0.39, 'rubber'],
        ['round', 1.92, 2.06, -0.82, 0.82, 0.13, 0.22, 'paint', {rr: 0.02}],                                                             // air dam
        ['box', 2.03, 2.046, -0.05, 0.05, 0.53, 0.6, 'chrome', {one: 1}],
        ['box', 0.64, 1.0, -0.24, 0.24, 0.78, 0.845, 'paint', {back: 'trim', one: 1}],                                                     // the backward scoop
        ['round', -2.29, -2.19, -0.76, 0.76, 0.3, 0.44, 'chrome', {rr: 0.03}], ['round', -2.26, -2.1, 0.74, 0.88, 0.3, 0.44, 'chrome', {rr: 0.03}],   // rear bumper
        ['box', -2.295, -2.285, -0.76, 0.76, 0.35, 0.39, 'rubber'],
        ['round', -2.22, -2.0, -0.76, 0.76, 0.88, 0.95, 'paint', {rr: 0.015}],                                                          // spoiler
        ['round', 0.32, 0.44, 0.89, 0.97, 0.8, 0.88, 'paint', {rr: 0.025}],                                                              // mirrors
        ['cyl', -2.28, -2.12, -0.55, -0.48, 0.18, 0.24, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 10, hub: '#b8b8b2'}}
  },
  roster: {tier: 1, name: 'Ford Mustang II King Cobra', price: 7500, years: [1978, 1978]},
  family: 'Ford Mustang', gen: '2nd gen Mustang II (1974-78)',
  engine: ['Ford 302 V8 (2V)', 210], maker: 'ford', engineCost: 1500,
  swaps: ['ls1'],
  sound: ['v8', {lope: 0.2, gain: 1.0}],
  autoBox: {gears: [2.46, 1.46, 1.0], rev: 2.2, name: 'Cruise-O-Matic three-speed automatic'}
});
}
