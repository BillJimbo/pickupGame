// The first Corolla, the E10 (1966-70), here a 1968 KE10 two-door sedan as sold in America: the K 1.1 pushrod four on
// one two-barrel carburetor (60 hp gross at 6,000 rpm, 83 Nm at 3,800), a four-speed on the floor, a live axle on leaf
// springs, 715 kg. 3.845 m long, 1.485 wide, 1.38 high, 2.285 m between the axles, 1.23 m front and 1.22 m rear track,
// 6.00-12 bias-ply tires on painted steel wheels with small chrome caps. A slab-sided little notchback: the round
// headlamps at the ends of a full-width grille, thin chrome bumpers with overriders, a chrome side spear, a chrome
// mirror on each door, the upright greenhouse with a thin B-pillar and a short trunk.
(() => {
  // Its real size: 3.845 m long over the bumpers, 1.485 wide over them (1.47 at the doors), 1.38 high; front overhang
  // 0.70 m, rear 0.86 m
  const P = parts(
    // The face: the chrome bumper with its overriders, the dark apron under it with the amber turn lamps, then the
    // front panel with the round headlamps in chrome rings at the ends of the full-width grille, its bars and the badge
    full('c', 1.79, 1.835, 0.7, 0.32, 0.42), sym('c', 1.64, 1.79, 0.7, 0.7425, 0.32, 0.42), sym('c', 1.8, 1.8425, 0.3, 0.36, 0.3, 0.48),
    full('k', 1.74, 1.79, 0.62, 0.22, 0.3), sym('am', 1.79, 1.797, 0.46, 0.62, 0.245, 0.295),
    nose(1.62, 1.79, 0.735, 0.24, 0.78, 0.44),
    sym('c', 1.79, 1.797, 0.455, 0.675, 0.58, 0.77), sym('hl', 1.797, 1.805, 0.475, 0.655, 0.6, 0.75),
    full('k', 1.79, 1.797, 0.44, 0.58, 0.75), full('c', 1.797, 1.802, 0.44, 0.635, 0.645), full('c', 1.797, 1.802, 0.44, 0.685, 0.695),
    full('c', 1.79, 1.8, 0.7, 0.75, 0.765), full('c', 1.79, 1.8, 0.7, 0.565, 0.58), full('c', 1.802, 1.808, 0.05, 0.64, 0.7),
    full('w', 1.835, 1.84, 0.15, 0.4, 0.55),                                                               // the front plate on the bumper
    // The fronts of the fenders down to the bumper, the fenders and hood over the open arches (a step up to the cowl,
    // the fender crowns standing a little proud of the hood), the black wheel wells and rounded arch corners
    full('p', 1.5, 1.62, 0.735, 0.24, 0.79), full('p', 1.25, 1.5, 0.735, 0.6, 0.8), full('p', 0.78, 1.25, 0.735, 0.6, 0.825),
    sym('p', 0.78, 1.7, 0.66, 0.735, 0.8, 0.84), full('p', 0.62, 0.78, 0.735, 0.24, 0.845), full('k', 0.55, 0.62, 0.68, 0.845, 0.865),
    full('k', 0.8, 1.48, 0.53, 0.24, 0.6), sym('p', 0.78, 0.84, 0.68, 0.735, 0.5, 0.6), sym('p', 1.44, 1.5, 0.68, 0.735, 0.5, 0.6),
    sym('am', 1.6, 1.68, 0.735, 0.739, 0.6, 0.64),                                                         // the front side markers
    // The long doors and the chrome rocker strip, the side spear and the belt molding, the door shut lines and handles
    full('p', -0.78, 0.62, 0.735, 0.24, 0.87), sym('c', -0.78, 0.78, 0.735, 0.741, 0.26, 0.285),
    sym('c', -1.94, 1.78, 0.735, 0.739, 0.655, 0.665), sym('c', -1.4, 0.58, 0.735, 0.738, 0.855, 0.865),
    sym('ks', 0.595, 0.6, 0.735, 0.737, 0.3, 0.85), sym('ks', -0.525, -0.52, 0.735, 0.737, 0.3, 0.85),
    sym('c', -0.44, -0.32, 0.735, 0.744, 0.755, 0.775),
    // The rear quarters over the arches, the black wells and arch corners, the tail behind them and the trunk lid
    full('p', -1.5, -0.78, 0.735, 0.6, 0.87), full('k', -1.48, -0.8, 0.53, 0.24, 0.6),
    sym('p', -0.84, -0.78, 0.68, 0.735, 0.5, 0.6), sym('p', -1.5, -1.44, 0.68, 0.735, 0.5, 0.6),
    full('p', -1.97, -1.5, 0.735, 0.26, 0.85), full('p', -1.95, -1.42, 0.7, 0.85, 0.868),
    sym('tl', -1.9, -1.82, 0.735, 0.739, 0.62, 0.66), [['c', -1.74, -1.67, 0.735, 0.739, 0.74, 0.8]],      // rear side markers, the fuel filler
    // The tail: the lamps in chrome bezels at the corners, the white reversing lamps inboard, a chrome strip under the
    // trunk lip, the plate under its lamp hood, the bumper with overriders and the tailpipe
    sym('c', -1.975, -1.97, 0.4, 0.7, 0.625, 0.765), sym('tl', -1.98, -1.975, 0.42, 0.68, 0.64, 0.75),
    sym('w', -1.978, -1.97, 0.3, 0.38, 0.66, 0.73), full('c', -1.975, -1.97, 0.3, 0.8, 0.815),
    full('w', -1.977, -1.97, 0.15, 0.46, 0.6), full('c', -1.99, -1.97, 0.1, 0.6, 0.62),
    full('c', -1.995, -1.97, 0.7, 0.31, 0.41), sym('c', -1.97, -1.84, 0.7, 0.7425, 0.31, 0.41), sym('c', -2.0025, -1.98, 0.3, 0.36, 0.29, 0.46),
    [['c', -2.0, -1.9, -0.52, -0.46, 0.2, 0.25]],
    // Round chrome mirrors at the front of the doors, the wipers parked at the cowl
    sym('c', 0.44, 0.5, 0.735, 0.79, 0.87, 0.9), sym('c', 0.42, 0.52, 0.77, 0.84, 0.9, 0.97),
    sym('k', 0.56, 0.6, 0.06, 0.42, 0.865, 0.875),
    // The greenhouse, narrower than the body: the windshield raked in steps, the roof with its chrome drip rails, the
    // thin B-pillar between the door glass and the quarter window, then the rear window between the wide sail panels
    full('g', -1.08, 0.6, 0.69, 0.87, 1.02), full('g', -1.02, 0.44, 0.67, 1.02, 1.17), full('g', -0.96, 0.28, 0.645, 1.17, 1.32),
    full('r', -0.93, 0.22, 0.63, 1.32, 1.38), sym('c', -0.95, 0.26, 0.645, 0.652, 1.3, 1.32),
    sym('r', 0.5, 0.6, 0.68, 0.695, 0.87, 1.02), sym('r', 0.34, 0.44, 0.66, 0.675, 1.02, 1.17), sym('r', 0.18, 0.28, 0.635, 0.65, 1.17, 1.32),   // A-pillars
    sym('r', -0.5, -0.45, 0.685, 0.695, 0.87, 1.02), sym('r', -0.5, -0.45, 0.665, 0.675, 1.02, 1.17), sym('r', -0.5, -0.45, 0.64, 0.65, 1.17, 1.32),
    full('g', -1.4, -1.08, 0.66, 0.87, 1.01), full('g', -1.23, -1.02, 0.645, 1.01, 1.16), full('g', -1.06, -0.96, 0.63, 1.16, 1.3),
    sym('r', -1.4, -1.08, 0.6, 0.7, 0.87, 1.01), sym('r', -1.23, -1.02, 0.59, 0.68, 1.01, 1.16), sym('r', -1.06, -0.93, 0.58, 0.66, 1.16, 1.32));
  defineCar('corolla68', {
    car: {
      fuel: 'carb',   // one two-barrel carburetor, no ECU
      short: 'Corolla 1100', year: 1968, drive: 'rear', mass: 715, r: 0.285, fd: 4.222, gears: [3.789, 2.22, 1.435, 1.0], rev: 4.316, gate: 'p4',
      hp: 55, hpRpm: 6000, peakTq: 80, tqPeak: 3800, idle: 750, redline: 6500, gaugeMax: 8000, wb: 2.285, front: 0.54, cyl: 4, inertia: 3,
      grip: [0.78, 0.78], balance: 0.8, eyeH: 1.1, paint: '#a9c2cc', lowFrac: 0.7, cgH: 0.52, dragMul: 1.9,
      engine: 'K 1.1 pushrod four on a two-barrel: 60 hp gross (about 55 net) at 6,000 rpm, 83 Nm at 3,800 rpm', note: 'Tiny, light and buzzy. Keep it wound up and carry your speed: there is nothing in reserve',
      blurb: 'A 1968 Corolla 1100 two-door, the first Corolla: a pushrod 1.1 that loves to rev, a slick four-speed on the floor, 715 kg on skinny 12-inch bias-plies and thin chrome bumpers.',
      dims: {len: 3.845, wid: 1.485, hgt: 1.38},
      shape: {track: 0.6125, tw: 0.076, hub: '#c9c9c4', axles: [-1.1425, 1.1425], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -1.08, 0.6, -0.69, 0.69, 0.87, 1.32]])},
      ix: {dash: '#3b4146', trim: '#2a2a2c', hoodY: 0.66, wheel: 3, cluster: 'box', upright: true},
      // The smooth body: a slab-sided box with crisp shoulders, nearly square in plan at the nose and tail, round arches;
      // the upright greenhouse on it with a near-flat roof, a thin painted B-pillar and the rear window between wide
      // sails. Chrome everywhere: bumpers with overriders, the grille surround and bars, the round lamp rings, the side
      // spear, the belt and rocker moldings; round headlamps and the mirrors as solid parts
      smooth: {
        W: 0.735, nose: [1.5, 1.79, 3.2], tail: [-1.8, -1.97, 4], arch: [0.33, 0.27], rt: 0.05, rb: 0.04, bulge: 0.025,
        zs: [[-1.97, 0.83], [-1.9, 0.85], [-1.45, 0.865], [0.62, 0.865], [0.8, 0.842], [1.3, 0.815], [1.7, 0.795], [1.79, 0.77]],   // trunk, belt, fender tops
        zb: [[-1.97, 0.31], [-1.9, 0.26], [-1.6, 0.24], [1.6, 0.24], [1.79, 0.25]],
        cr: [[-1.97, 0], [-1.85, 0.01], [-1.47, 0.01], [-1.44, 0], [0.6, 0], [0.7, 0.012], [1.7, 0.012], [1.79, 0]],
        gh: {
          zr: [[-1.45, 0.87], [-1.4, 0.93], [-1.25, 1.07], [-1.1, 1.2], [-0.98, 1.31], [-0.85, 1.365], [-0.5, 1.38], [0.0, 1.38], [0.15, 1.36],
            [0.25, 1.3], [0.4, 1.15], [0.55, 0.98], [0.62, 0.875]],
          Wb: 0.7, Wt: 0.62, ws: [0.17, 0.14], rw: [-0.9, -0.93], side: [0.56, -1.1, 0.35, 0.88], pillars: [[-0.5, -0.45, 'paint']]},
        decals: [
          ['nose', -0.44, 0.44, 0.58, 0.75, 'trim'], ['nose', -0.44, 0.44, 0.635, 0.645, 'chrome', {off: 0.004}], ['nose', -0.44, 0.44, 0.685, 0.695, 'chrome', {off: 0.004}],
          ['nose', -0.7, 0.7, 0.75, 0.765, 'chrome'], ['nose', -0.7, 0.7, 0.565, 0.58, 'chrome'], ['nose', -0.05, 0.05, 0.64, 0.7, 'chrome', {off: 0.006}],   // grille, bars, surround, badge
          ['nose', 0.46, 0.62, 0.255, 0.3, 'amber'],                                                          // turn lamps under the bumper
          ['side', 1.6, 1.68, 0.6, 0.64, 'amber'], ['side', -1.9, -1.82, 0.62, 0.66, 'red'],                  // side markers
          ['side', -1.94, 1.76, 0.655, 0.665, 'chrome', {off: 0.004}], ['side', -1.4, 0.58, 0.852, 0.86, 'chrome'], ['side', -0.78, 0.78, 0.26, 0.285, 'chrome'],
          ['side', 0.595, 0.602, 0.3, 0.85, 'seam'], ['side', -0.525, -0.518, 0.3, 0.85, 'seam'], ['side', -0.44, -0.32, 0.755, 0.775, 'chrome', {off: 0.006}],
          ['side', -1.74, -1.67, 0.74, 0.8, 'chrome', {s: 1}],                                                // the fuel filler
          ['tail', 0.4, 0.7, 0.625, 0.765, 'chrome'], ['tail', 0.42, 0.68, 0.64, 0.75, 'red', {off: 0.005}], ['tail', 0.3, 0.38, 0.66, 0.73, 'clear'],
          ['tail', -0.15, 0.15, 0.46, 0.6, 'plate'], ['tail', -0.3, 0.3, 0.8, 0.815, 'chrome'],
          ['top', 0.62, 1.7, 0.655, 0.662, 'seam'], ['top', -1.93, -1.44, 0.69, 0.697, 'seam'], ['top', 0.55, 0.62, -0.68, 0.68, 'trim'],
          ['top', -1.95, -1.44, -0.69, -0.683, 'seam']],
        parts: [
          ['round', 1.77, 1.835, -0.7, 0.7, 0.32, 0.42, 'chrome', {rr: 0.04}], ['round', 1.62, 1.8, 0.66, 0.7425, 0.32, 0.42, 'chrome', {rr: 0.025}],
          ['round', 1.79, 1.8425, 0.3, 0.36, 0.3, 0.48, 'chrome', {rr: 0.02}], ['box', 1.833, 1.84, -0.15, 0.15, 0.4, 0.55, 'plate'],   // front bumper, overriders, plate
          ['round', -1.995, -1.93, -0.7, 0.7, 0.31, 0.41, 'chrome', {rr: 0.04}], ['round', -1.98, -1.82, 0.66, 0.7425, 0.31, 0.41, 'chrome', {rr: 0.025}],
          ['round', -2.0025, -1.97, 0.3, 0.36, 0.29, 0.46, 'chrome', {rr: 0.02}],                              // rear bumper, overriders
          ['cyl', 1.74, 1.798, 0.455, 0.675, 0.565, 0.785, 'chrome', {axis: 'u'}], ['cyl', 1.75, 1.805, 0.475, 0.655, 0.585, 0.765, 'lens', {axis: 'u', lens: 1}],   // round headlamps
          ['round', 0.42, 0.52, 0.77, 0.84, 0.9, 0.97, 'chrome', {rr: 0.03}], ['box', 0.45, 0.49, 0.72, 0.79, 0.865, 0.9, 'chrome'],   // mirrors
          ['box', 0.56, 0.6, 0.06, 0.42, 0.862, 0.872, 'trim'],                                                // wipers
          ['cyl', -2.0, -1.88, -0.52, -0.46, 0.2, 0.25, 'chrome', {axis: 'u'}]],                              // the tailpipe
        wheel: {style: 'steel', hub: '#a8aaa6'}}
    },
    roster: {tier: 1, name: 'Toyota Corolla 1100', price: 3500, years: [1966, 1970]},
    family: 'Toyota Corolla', gen: 'E10 (1966-70)',
    engine: ['Toyota K 1.1 pushrod four', 95], maker: 'toyota', engineCost: 600,
    swaps: ['ae86'],
    sound: ['sohc', {pk1: [125, 7], lope: 0.14, rasp: 0.3, gain: 0.9}],
    autoBox: {gears: [1.82, 1.0], name: 'Toyoglide two-speed automatic'}
  });
})();
