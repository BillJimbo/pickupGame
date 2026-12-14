// The second Corolla, the E20 (1970-74), here a 1972 Corolla 1600 two-door hardtop coupe as sold in America: the 2T-C
// 1.6 pushrod four with its hemispherical chambers on one two-barrel (102 hp gross, about 88 net, at 6,000 rpm; 137 Nm
// gross at 3,800), a four-speed on the floor, a live axle on leaf springs, 890 kg. 3.945 m long (before the 1973
// impact bumpers), 1.505 wide, 1.335 high, 2.335 m between the axles, 1.245 m front and 1.235 m rear track, 155SR13
// radials on chrome-capped steel wheels. A pillarless semi-fastback: the round headlamps at the ends of the wide
// grille, a blade bumper, a long hood, the frameless door glass and small quarter windows under a long sloping
// roof, the hips kicking up over the rear wheels and wide tail lamps across the short tail.
(() => {
  // Its real size: 3.945 m long over the bumpers, 1.505 wide over them (1.49 at the doors), 1.335 high; front
  // overhang 0.72 m, rear 0.89 m
  const P = parts(
    // The face: the chrome blade bumper wrapping round the corners, the amber turn lamps and the dark apron under it,
    // the front panel with the round headlamps in square chrome bezels at the ends of the wide grille, its bars, the
    // surround and the badge, the front plate on the bumper
    full('c', 1.84, 1.885, 0.71, 0.3, 0.39), sym('c', 1.66, 1.84, 0.705, 0.7525, 0.3, 0.39), sym('am', 1.84, 1.8875, 0.5, 0.66, 0.31, 0.38),
    full('k', 1.78, 1.84, 0.64, 0.2, 0.3), nose(1.66, 1.84, 0.745, 0.22, 0.75, 0.42),
    sym('c', 1.84, 1.846, 0.47, 0.69, 0.495, 0.705), sym('hl', 1.846, 1.852, 0.49, 0.67, 0.51, 0.69),
    full('k', 1.84, 1.846, 0.47, 0.5, 0.7), full('c', 1.846, 1.85, 0.47, 0.565, 0.575), full('c', 1.846, 1.85, 0.47, 0.625, 0.635),
    full('c', 1.84, 1.848, 0.71, 0.7, 0.715), full('c', 1.84, 1.848, 0.71, 0.485, 0.5), full('c', 1.85, 1.856, 0.06, 0.57, 0.63),
    full('w', 1.885, 1.8875, 0.15, 0.32, 0.47),
    // The fronts of the fenders, the long hood over the open arches stepping up to the cowl between the fender peaks
    // (running forward as brows over the lamps),
    // the black wheel wells and rounded arch corners
    full('p', 1.54, 1.66, 0.745, 0.22, 0.76), full('p', 1.25, 1.54, 0.745, 0.62, 0.775), full('p', 0.8, 1.25, 0.745, 0.62, 0.8),
    sym('p', 0.8, 1.82, 0.66, 0.745, 0.775, 0.815), full('p', 0.62, 0.8, 0.745, 0.22, 0.82), full('k', 0.54, 0.62, 0.69, 0.82, 0.845),
    full('k', 0.82, 1.52, 0.53, 0.22, 0.62), sym('p', 0.8, 0.86, 0.69, 0.745, 0.52, 0.62), sym('p', 1.48, 1.54, 0.69, 0.745, 0.52, 0.62),
    sym('am', 1.64, 1.72, 0.745, 0.749, 0.58, 0.62),                                                       // the front side markers
    // The long doors with the chrome rocker strip, the belt molding, the door shut lines and handles
    full('p', -0.8, 0.62, 0.745, 0.22, 0.855), sym('c', -0.8, 0.8, 0.745, 0.751, 0.24, 0.265),
    sym('c', -0.8, 0.58, 0.745, 0.748, 0.845, 0.855), sym('ks', 0.595, 0.6, 0.745, 0.747, 0.28, 0.84), sym('ks', -0.6, -0.595, 0.745, 0.747, 0.28, 0.84),
    sym('c', -0.52, -0.4, 0.745, 0.754, 0.74, 0.76), sym('ks', -0.8, 1.6, 0.745, 0.747, 0.6, 0.61),       // handles, the crease along the side
    // The rear quarters kicking up over the arches (the coke-bottle hips), the black wells and arch corners, the tail
    // and the short trunk lid
    full('p', -1.54, -0.8, 0.745, 0.62, 0.87), sym('p', -1.54, -0.8, 0.745, 0.75, 0.66, 0.85), full('k', -1.52, -0.82, 0.53, 0.22, 0.62),
    sym('p', -0.86, -0.8, 0.69, 0.745, 0.52, 0.62), sym('p', -1.54, -1.48, 0.69, 0.745, 0.52, 0.62),
    full('p', -2.03, -1.54, 0.745, 0.24, 0.86), full('p', -2.0, -1.56, 0.71, 0.86, 0.875),
    sym('tl', -1.96, -1.88, 0.745, 0.749, 0.62, 0.66), [['c', -1.78, -1.7, 0.745, 0.749, 0.72, 0.79]],     // rear side markers, the fuel filler
    // The tail: wide lamps at the corners in chrome frames wrapping a little round the sides, the black garnish
    // between them with the reversing lamps, the plate under its lamp, the bumper and the tailpipe
    sym('c', -2.035, -2.03, 0.36, 0.73, 0.6, 0.74), sym('tl', -2.04, -2.035, 0.38, 0.72, 0.615, 0.725), sym('tl', -2.02, -1.96, 0.745, 0.749, 0.615, 0.725),
    full('tr', -2.035, -2.03, 0.36, 0.615, 0.725), sym('w', -2.04, -2.035, 0.26, 0.34, 0.63, 0.71),
    full('w', -2.037, -2.03, 0.15, 0.43, 0.58), full('c', -2.045, -2.03, 0.1, 0.58, 0.6),
    full('c', -2.055, -2.03, 0.71, 0.3, 0.39), sym('c', -2.03, -1.86, 0.705, 0.7525, 0.3, 0.39),
    [['c', -2.0575, -1.95, -0.52, -0.46, 0.2, 0.25]],
    // Round chrome mirrors at the front of the doors, the wipers parked at the cowl
    sym('c', 0.44, 0.5, 0.745, 0.8, 0.85, 0.88), sym('c', 0.42, 0.52, 0.78, 0.85, 0.88, 0.95),
    sym('k', 0.55, 0.59, 0.06, 0.42, 0.845, 0.855),
    // The greenhouse, narrower than the body: the windshield raked in steps, the roof, the A-pillars, frameless door
    // glass meeting the quarter window at a thin black seal (no B-pillar), then the long sloping rear window between
    // the wide sails of the semi-fastback
    full('g', -1.12, 0.58, 0.7, 0.855, 0.99), full('g', -0.98, 0.42, 0.68, 0.99, 1.14), full('g', -0.82, 0.25, 0.655, 1.14, 1.29),
    full('r', -0.8, 0.17, 0.64, 1.29, 1.335),
    sym('r', 0.48, 0.58, 0.69, 0.705, 0.855, 0.99), sym('r', 0.32, 0.42, 0.67, 0.685, 0.99, 1.14), sym('r', 0.15, 0.25, 0.645, 0.66, 1.14, 1.29),
    sym('rk', -0.47, -0.45, 0.695, 0.705, 0.855, 0.99), sym('rk', -0.47, -0.45, 0.675, 0.685, 0.99, 1.14), sym('rk', -0.47, -0.45, 0.65, 0.66, 1.14, 1.29),
    full('g', -1.56, -1.12, 0.66, 0.855, 0.99), full('g', -1.33, -0.98, 0.645, 0.99, 1.14), full('g', -1.06, -0.82, 0.63, 1.14, 1.29),
    sym('r', -1.56, -1.12, 0.6, 0.71, 0.855, 0.99), sym('r', -1.33, -0.98, 0.59, 0.69, 0.99, 1.14), sym('r', -1.06, -0.8, 0.58, 0.665, 1.14, 1.29));
  defineCar('corolla72', {
    car: {
      fuel: 'carb',   // one two-barrel carburetor, no ECU
      short: 'Corolla 1600', year: 1972, drive: 'rear', mass: 890, r: 0.29, fd: 3.909, gears: [3.587, 2.022, 1.384, 1.0], rev: 3.484, gate: 'p4',
      hp: 88, hpRpm: 6000, peakTq: 122, tqPeak: 3800, idle: 750, redline: 6400, gaugeMax: 8000, wb: 2.335, front: 0.54, cyl: 4, inertia: 3.5,
      grip: [0.82, 0.82], balance: 0.78, eyeH: 1.04, paint: '#d0692b', lowFrac: 0.68, cgH: 0.5, dragMul: 1.6,
      engine: '2T-C 1.6 pushrod four, hemispherical chambers, one two-barrel: 102 hp gross (about 88 net) at 6,000 rpm, 137 Nm gross at 3,800 rpm',
      note: 'Light, tail-happy and sweet to rev. The 1.6 makes it quick for its day',
      blurb: 'A 1972 Corolla 1600 coupe: the pillarless semi-fastback with the 2T-C hemi-head four, a four-speed on the floor, 890 kg on 13-inch radials and a live axle that will step out if you ask.',
      dims: {len: 3.945, wid: 1.505, hgt: 1.335},
      shape: {track: 0.62, tw: 0.078, hub: '#c9c9c4', axles: [-1.1675, 1.1675], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -1.12, 0.58, -0.7, 0.7, 0.855, 1.29]])},
      ix: {dash: '#1d1d1f', trim: '#28282a', hoodY: 0.645, long: true, wheel: 3, cluster: 'pod'},
      // The smooth body: a long hood and short deck, the plan nearly square at the ends, the hips a little wider than
      // the doors; the greenhouse with a raked windshield, a short flat roof and the long sloping rear window, the
      // quarter glass's rear edge following it down, no B-pillar (a black seal where the glass meets). Chrome blade
      // bumpers, the grille with its surround, square lamp bezels and round headlamps, the wide tail lamps in chrome
      smooth: {
        W: 0.75, nose: [1.64, 1.84, 4], tail: [-1.85, -2.03, 3.5], arch: [0.34, 0.28], rt: 0.05, rb: 0.04, bulge: 0.03,
        wv: [[-2.03, 0.99], [-1.6, 1.0], [-1.2, 1.0], [-0.7, 0.993], [1.84, 0.993]],                           // the hips
        zs: [[-2.03, 0.84], [-1.95, 0.86], [-1.56, 0.875], [-1.2, 0.875], [-0.8, 0.858], [0.62, 0.85], [0.8, 0.815], [1.25, 0.795], [1.7, 0.775], [1.84, 0.745]],
        zb: [[-2.03, 0.3], [-1.95, 0.24], [1.7, 0.22], [1.84, 0.24]],
        cr: [[-2.03, 0], [-1.9, 0.01], [-1.58, 0.01], [-1.55, 0], [0.6, 0], [0.7, 0.015], [1.75, 0.015], [1.84, 0]],
        gh: {
          zr: [[-1.56, 0.878], [-1.5, 0.92], [-1.33, 1.0], [-1.1, 1.12], [-0.9, 1.24], [-0.75, 1.31], [-0.5, 1.335], [0.0, 1.335], [0.12, 1.31],
            [0.25, 1.25], [0.4, 1.12], [0.52, 0.98], [0.6, 0.86]],
          Wb: 0.71, Wt: 0.63, ws: [0.14, 0.11], rw: [-0.72, -0.75], side: [0.56, -1.15, 0.9, 0.87], pillars: [[-0.47, -0.45, 'trim']]},
        decals: [
          ['nose', -0.47, 0.47, 0.5, 0.7, 'trim'], ['nose', -0.47, 0.47, 0.565, 0.575, 'chrome', {off: 0.004}], ['nose', -0.47, 0.47, 0.625, 0.635, 'chrome', {off: 0.004}],
          ['nose', -0.71, 0.71, 0.7, 0.715, 'chrome'], ['nose', -0.71, 0.71, 0.485, 0.5, 'chrome'], ['nose', 0.47, 0.69, 0.495, 0.705, 'chrome'],
          ['nose', -0.03, 0.03, 0.57, 0.63, 'chrome', {off: 0.006}],                                          // grille, bars, surround, lamp bezels, badge
          ['side', 1.64, 1.72, 0.58, 0.62, 'amber'], ['side', -1.96, -1.88, 0.62, 0.66, 'red'],               // side markers
          ['side', -0.8, 0.8, 0.24, 0.265, 'chrome'], ['side', -0.8, 0.58, 0.845, 0.853, 'chrome'], ['side', -0.8, 1.6, 0.6, 0.607, 'seam'],
          ['side', 0.595, 0.602, 0.28, 0.84, 'seam'], ['side', -0.6, -0.593, 0.28, 0.84, 'seam'], ['side', -0.52, -0.4, 0.74, 0.76, 'chrome', {off: 0.006}],
          ['side', -1.78, -1.7, 0.72, 0.79, 'chrome', {s: 1}],                                                // the fuel filler
          ['tail', 0.36, 0.82, 0.6, 0.74, 'chrome'], ['tail', 0.38, 0.8, 0.615, 0.725, 'red', {off: 0.005}], ['tail', -0.36, 0.36, 0.615, 0.725, 'dred'],
          ['tail', 0.26, 0.34, 0.63, 0.71, 'clear', {off: 0.005}], ['tail', -0.14, 0.14, 0.43, 0.58, 'plate'],
          ['top', 0.62, 1.8, 0.655, 0.662, 'seam'], ['top', 0.54, 0.62, -0.69, 0.69, 'trim'], ['top', -2.0, -1.58, 0.705, 0.712, 'seam'], ['top', -1.585, -1.578, -0.7, 0.7, 'seam']],
        parts: [
          ['round', 1.82, 1.885, -0.71, 0.71, 0.3, 0.39, 'chrome', {rr: 0.04}], ['round', 1.66, 1.85, 0.68, 0.7525, 0.3, 0.39, 'chrome', {rr: 0.03}],
          ['box', 1.88, 1.8875, 0.5, 0.66, 0.31, 0.38, 'amber'], ['box', 1.883, 1.8875, -0.15, 0.15, 0.32, 0.47, 'plate'],   // bumper, turn lamps, plate
          ['round', -2.055, -1.99, -0.71, 0.71, 0.3, 0.39, 'chrome', {rr: 0.04}], ['round', -2.04, -1.86, 0.68, 0.7525, 0.3, 0.39, 'chrome', {rr: 0.03}],
          ['cyl', 1.78, 1.846, 0.49, 0.67, 0.51, 0.69, 'lens', {axis: 'u', lens: 1}],                         // round headlamps
          ['round', 0.42, 0.52, 0.78, 0.85, 0.88, 0.95, 'chrome', {rr: 0.03}], ['box', 0.45, 0.49, 0.72, 0.8, 0.845, 0.88, 'chrome'],   // mirrors
          ['box', 0.55, 0.59, 0.06, 0.42, 0.843, 0.853, 'trim'],                                               // wipers
          ['cyl', -2.0575, -1.95, -0.52, -0.46, 0.2, 0.25, 'chrome', {axis: 'u'}]],                           // the tailpipe
        wheel: {style: 'steel', hub: '#b9bab5'}}
    },
    roster: {tier: 1, name: 'Toyota Corolla 1600 Coupe', price: 4500, years: [1970, 1974]},
    family: 'Toyota Corolla', gen: 'E20 (1970-74)',
    engine: ['Toyota 2T-C 1.6 pushrod four', 115], maker: 'toyota', engineCost: 800,
    swaps: ['corolla68', 'ae86', 'celica'], swapInto: ['corolla68'],
    sound: ['sohc', {pk1: [120, 7], lope: 0.13, rasp: 0.45}],
    autoBox: {gears: [1.82, 1.0], name: 'Toyoglide two-speed automatic'}
  });
})();
