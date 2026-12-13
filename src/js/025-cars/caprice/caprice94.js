// The 1994 Caprice 9C1 police sedan, the 1991-96 B-body with the 1993 open rear wheels: 5.44 m long, 1.96 wide, 1.415
// high, 2.944 m (115.9 in) between the axles, 1.57 m track in front and 1.58 behind, P225/70R15 tires on black steel
// wheels with small chrome caps. The rounded "whale": a low nose with wide flush composite headlamps either side of a
// slim chrome grille and the badge, amber corner lamps wrapping round, a soft body-colored bumper with a black rub
// strip, a hood sloping well down to it, the steeply raked windshield, doors bulging below a tucked-in greenhouse, the
// six-window side with a small quarter window in the C-pillar, broad black bodyside moldings, a short rounded deck,
// wide wraparound tail lamps, the plate in the bumper and twin tailpipes. A retired car keeps its A-pillar spotlight
CARS.caprice94 = rosterCar('caprice94', {
  short: 'Caprice 9C1', year: 1994, drive: 'rear', mass: 1900, r: 0.34, fd: 3.08, gears: [2.97, 2.07, 1.43, 1.0, 0.8, 0.62], rev: 3.28, gate: 'l6',
  hp: 260, hpRpm: 5000, peakTq: 447, tqPeak: 3200, idle: 600, redline: 5500, gaugeMax: 6000, wb: 2.94, front: 0.56, cyl: 8, inertia: 3,
  grip: [0.925, 0.925], eyeH: 1.16, eyeHor: 0.45, paint: '#151517', lowFrac: 0.74, idleTq: 0.35, dragMul: 1.05,
  engine: 'LT1 5.7 V8: 260 hp at 5,000 rpm, 447 Nm at 3,200 rpm', note: 'A retired police car with the 4L60E automatic. GM never sold one with a stick; a T56 swap fixes that',
  blurb: 'A 1994 Caprice 9C1: the police package, the Corvette-derived LT1, a 150 mph speedo and the whale-shaped body.',
  dims: {len: 5.438, wid: 1.96, hgt: 1.415},
  // Its real size: 5.438 m long, 1.96 wide, 1.415 high, axles 2.944 m apart (1.09 m overhang in front, 1.41 behind),
  // 1.567 m track in front and 1.582 behind, P225/70R15 tires (the rolling radius is kept at 0.34)
  shape: {track: 0.787, tw: 0.113, hub: '#2e2f31', axles: [-1.47, 1.47], parts: parts(
    // The soft bumper in body color (a middle and corners curving back to the wheels), its black rub strip, the intake
    // slot low in it and the black lip under it
    full('p', 2.45, 2.557, 0.55, 0.22, 0.52), sym('p', 2.4, 2.53, 0.55, 0.84, 0.22, 0.52), sym('p', 2.2, 2.42, 0.84, 0.95, 0.24, 0.52),
    full('k', 2.557, 2.562, 0.55, 0.43, 0.49), sym('k', 2.53, 2.535, 0.55, 0.84, 0.43, 0.49),
    full('k', 2.557, 2.56, 0.42, 0.27, 0.34), full('k', 2.4, 2.54, 0.82, 0.2, 0.24),
    // The low nose: the slim chrome grille with its bar and the badge, the wide flush composite headlamps following the
    // rounded front, the amber corner lamps wrapping round the fenders
    full('p', 2.25, 2.5, 0.58, 0.52, 0.7), sym('p', 2.25, 2.465, 0.58, 0.84, 0.52, 0.7), sym('p', 2.15, 2.4, 0.84, 0.95, 0.52, 0.74),
    full('c', 2.5, 2.512, 0.36, 0.555, 0.67), full('k', 2.512, 2.516, 0.33, 0.57, 0.655), full('c', 2.516, 2.519, 0.33, 0.607, 0.617),
    full('c', 2.516, 2.522, 0.06, 0.59, 0.635),
    sym('hl', 2.49, 2.506, 0.38, 0.58, 0.565, 0.675), sym('hl', 2.455, 2.47, 0.58, 0.79, 0.565, 0.675),
    sym('am', 2.4, 2.468, 0.79, 0.85, 0.565, 0.675),
    // The hood sloping down to the nose, the fenders over the round front arches, the black cowl and
    // the wheel wells
    full('p', 2.2, 2.45, 0.92, 0.7, 0.74), full('p', 1.89, 2.2, 0.955, 0.24, 0.775), full('p', 1.05, 1.89, 0.96, 0.79, 0.815),
    full('p', 0.8, 1.05, 0.965, 0.24, 0.87), full('k', 0.74, 0.86, 0.86, 0.87, 0.885),
    sym('p', 1.79, 1.89, 0.92, 0.96, 0.64, 0.79), sym('p', 1.05, 1.15, 0.92, 0.965, 0.64, 0.79),
    full('k', 1.07, 1.87, 0.67, 0.28, 0.79),
    // The four doors bulging out to the body's full width, the seams, black handles, the black rocker lip and the broad
    // black bodyside molding running from bumper to bumper
    full('p', -1.05, 0.8, 0.975, 0.24, 0.92),
    sym('k', 0.77, 0.776, 0.975, 0.978, 0.3, 0.9), sym('k', -0.34, -0.334, 0.975, 0.978, 0.3, 0.92), sym('k', -0.4, -0.394, 0.975, 0.978, 0.3, 0.92),
    sym('ks', -0.24, -0.1, 0.975, 0.982, 0.8, 0.825), sym('ks', -1.08, -0.94, 0.975, 0.982, 0.81, 0.835),
    sym('k', -1.05, 1.05, 0.96, 0.972, 0.24, 0.3),
    sym('k', -1.05, 1.05, 0.975, 0.98, 0.42, 0.48), sym('k', 1.89, 2.3, 0.955, 0.962, 0.42, 0.48), sym('k', -2.6, -1.89, 0.97, 0.977, 0.42, 0.48),
    // The rear quarters over the open rear arches, the wells, the tail narrowing round its corners and the short deck
    full('p', -1.89, -1.05, 0.97, 0.77, 0.95), full('k', -1.87, -1.07, 0.67, 0.28, 0.77),
    sym('p', -1.15, -1.05, 0.93, 0.97, 0.64, 0.77), sym('p', -1.89, -1.79, 0.93, 0.97, 0.64, 0.77),
    full('p', -2.76, -1.89, 0.97, 0.24, 0.95), full('p', -2.82, -2.76, 0.86, 0.52, 0.94), sym('p', -2.8, -2.76, 0.86, 0.95, 0.52, 0.92),
    full('p', -2.75, -1.8, 0.9, 0.95, 0.985),
    // The wide wraparound tail lamps with the reversing lamps at their inner ends, the red panel between them
    sym('tl', -2.826, -2.82, 0.42, 0.86, 0.62, 0.78), sym('tl', -2.76, -2.6, 0.97, 0.976, 0.64, 0.78),
    sym('w', -2.828, -2.82, 0.3, 0.42, 0.63, 0.72), full('tr', -2.824, -2.82, 0.3, 0.64, 0.76),
    // The rear bumper in body color with its rub strip, the plate below it, the pan and the twin tailpipes
    full('p', -2.881, -2.78, 0.55, 0.22, 0.52), sym('p', -2.86, -2.74, 0.55, 0.86, 0.22, 0.52), sym('p', -2.74, -2.5, 0.86, 0.96, 0.24, 0.52),
    full('k', -2.886, -2.881, 0.55, 0.43, 0.49), sym('k', -2.865, -2.86, 0.55, 0.86, 0.43, 0.49),
    full('w', -2.888, -2.881, 0.155, 0.26, 0.41), full('k', -2.84, -2.7, 0.8, 0.2, 0.24),
    sym('c', -2.89, -2.72, 0.48, 0.55, 0.19, 0.245),
    // Black mirrors on the door corners and the police spotlight on the driver's A-pillar
    sym('k', 0.62, 0.76, 0.93, 1.08, 0.91, 1.0),
    [['c', 0.56, 0.7, -0.95, -0.87, 0.99, 1.07], ['k', 0.58, 0.66, -0.93, -0.8, 1.0, 1.04]],
    // The greenhouse, tucked well in from the doors: the windshield raked steeply back in steps with body-colored
    // A-pillars, the door glass, the roof reaching forward to the header, the black B-pillar
    full('g', -1.0, 0.82, 0.87, 0.92, 1.04), full('g', -1.0, 0.62, 0.83, 1.04, 1.16), full('g', -1.0, 0.43, 0.78, 1.16, 1.28),
    full('g', -1.0, 0.27, 0.72, 1.28, 1.36), full('r', -1.12, 0.25, 0.68, 1.36, 1.415),
    sym('r', 0.74, 0.82, 0.85, 0.875, 0.92, 1.04), sym('r', 0.54, 0.62, 0.81, 0.835, 1.04, 1.16), sym('r', 0.35, 0.43, 0.76, 0.785, 1.16, 1.28),
    sym('rk', -0.4, -0.33, 0.855, 0.875, 0.92, 1.04), sym('rk', -0.4, -0.33, 0.815, 0.835, 1.04, 1.16), sym('rk', -0.4, -0.33, 0.765, 0.785, 1.16, 1.28),
    sym('rk', -0.4, -0.33, 0.705, 0.725, 1.28, 1.36),
    // The small quarter windows in the C-pillars behind a black division bar, the broad pillars, the rear window
    // raked well back onto the short deck
    full('g', -1.34, -1.0, 0.86, 0.94, 1.07), full('g', -1.2, -1.0, 0.82, 1.07, 1.2),
    sym('rk', -1.04, -0.99, 0.855, 0.875, 0.92, 1.07),
    sym('r', -1.82, -1.34, 0.64, 0.875, 0.94, 1.07), sym('r', -1.66, -1.2, 0.62, 0.835, 1.07, 1.2), sym('r', -1.48, -1.0, 0.6, 0.79, 1.2, 1.36),
    full('g', -1.82, -1.6, 0.64, 0.96, 1.08), full('g', -1.66, -1.4, 0.62, 1.08, 1.22), full('g', -1.48, -1.12, 0.6, 1.22, 1.36))},
  // The 9C1's plain charcoal cabin: the long, low dash with the square-hooded cluster and its 150 mph speedometer
  ix: {dash: '#1c1c1e', trim: '#26262a', hoodY: 0.62, long: true, wheel: 4, cluster: 'box'},
  // The smooth body: the rounded "whale", its sides bulging out below a greenhouse tucked well in, a big radius on every
  // edge, the hood falling to a low rounded nose, the deck short and rounded, the soft bumpers part of the body, the
  // rear wheels open. Lamps, grille, rub strips, moldings and seams are patches; the lip, the mirrors, the spotlight and
  // the tailpipes are parts; black steel wheels with small chrome caps
  smooth: {
    W: 0.975, nose: [1.95, 2.557, 2.3], tail: [-2.35, -2.881, 2.5], arch: [[0.43, 0.36], [0.42, 0.35]], track: 0.787, bulge: 0.06,
    zs: [[-2.881, 0.74], [-2.83, 0.86], [-2.8, 0.9], [-2.7, 0.955], [-2.4, 0.98], [-1.9, 0.985], [-1.5, 0.965], [-1.0, 0.94], [0.0, 0.925], [0.8, 0.88],
      [1.1, 0.84], [1.5, 0.815], [1.9, 0.785], [2.2, 0.75], [2.4, 0.72], [2.5, 0.69], [2.557, 0.6]],                    // the shoulder: deck, belt, fender tops
    cr: [[-2.881, 0], [-2.6, 0.015], [-1.95, 0.015], [-1.85, 0], [0.8, 0], [0.95, 0.02], [2.3, 0.02], [2.557, 0]],   // crown of the deck and hood
    zb: [[-2.881, 0.3], [-2.8, 0.24], [-2.0, 0.24], [2.0, 0.24], [2.45, 0.22], [2.557, 0.3]],
    rt: [[-2.881, 0.1], [-1.9, 0.1], [-1.4, 0.07], [0.7, 0.07], [1.1, 0.1], [2.557, 0.1]], rb: 0.08,
    gh: {
      zr: [[-1.86, 0.985], [-1.8, 1.02], [-1.62, 1.12], [-1.42, 1.24], [-1.22, 1.33], [-1.0, 1.385], [-0.6, 1.41], [-0.2, 1.415], [0.1, 1.4],
        [0.3, 1.35], [0.48, 1.25], [0.66, 1.1], [0.8, 0.97], [0.86, 0.92]],                                    // the greenhouse's top line
      Wb: [[-1.86, 0.8], [-1.4, 0.86], [0.5, 0.87], [0.86, 0.83]], Wt: [[-1.86, 0.6], [-1.2, 0.66], [-0.4, 0.68], [0.2, 0.67], [0.86, 0.62]],
      ws: [0.24, 0.21], rw: [-1.1, -1.13], side: [0.8, -1.36, 0.9, 0.95], pillars: [[-0.4, -0.33, 'trim'], [-1.04, -0.99, 'trim']]},
    decals: [
      ['side', -2.6, 2.3, 0.42, 0.48, 'trim', {off: 0.005}],                                                // the bodyside molding
      ['side', 0.77, 0.776, 0.3, 0.9, 'seam'], ['side', -0.34, -0.334, 0.3, 0.92, 'seam'], ['side', -0.4, -0.394, 0.3, 0.92, 'seam'],
      ['side', -1.2, -1.194, 0.42, 0.93, 'seam'],                                                           // door shut lines
      ['side', -0.24, -0.1, 0.8, 0.825, 'trim', {off: 0.005}], ['side', -1.08, -0.94, 0.81, 0.835, 'trim', {off: 0.005}],   // handles
      ['side', 2.25, 2.42, 0.57, 0.67, 'amber'], ['side', -2.78, -2.6, 0.64, 0.78, 'red'],                  // corner lamps, tail lamps wrapping
      ['nose', -0.36, 0.36, 0.555, 0.67, 'chrome'], ['nose', -0.33, 0.33, 0.57, 0.655, 'trim', {off: 0.004}],   // the grille
      ['nose', -0.33, 0.33, 0.607, 0.617, 'chrome', {off: 0.005}], ['nose', -0.06, 0.06, 0.59, 0.635, 'chrome', {off: 0.006}],   // its bar, the badge
      ['nose', 0.38, 0.8, 0.565, 0.675, 'lens', {lens: 1}], ['nose', 0.8, 0.98, 0.565, 0.675, 'amber'],     // headlamps, corner lamps
      ['nose', -1.15, 1.15, 0.43, 0.49, 'trim', {off: 0.006}], ['nose', -0.42, 0.42, 0.27, 0.34, 'trim'],   // rub strip, intake slot
      ['nose', -1.2, 1.2, 0.52, 0.526, 'seam'], ['tail', -1.2, 1.2, 0.52, 0.526, 'seam'],                   // the bumpers' top edges
      ['tail', -1.15, 1.15, 0.43, 0.49, 'trim', {off: 0.006}], ['tail', -0.155, 0.155, 0.26, 0.41, 'plate', {off: 0.005}],   // rub strip, plate
      ['tail', 0.42, 1.02, 0.62, 0.78, 'red'], ['tail', 0.3, 0.42, 0.63, 0.72, 'clear'], ['tail', -0.3, 0.3, 0.64, 0.76, 'dred'],   // tail lamps
      ['top', 0.86, 2.3, 0.8, 0.806, 'seam'], ['top', 0.74, 0.86, -0.82, 0.82, 'trim'],                     // hood shut lines, the cowl
      ['top', -2.7, -1.9, 0.8, 0.806, 'seam'], ['top', -1.905, -1.897, -0.8, 0.8, 'seam']],                 // the deck lid
    parts: [
      ['round', 2.36, 2.5, -0.45, 0.45, 0.2, 0.24, 'trim', {rr: 0.01}],                                    // the lip under the bumper
      ['round', 0.62, 0.76, 0.92, 1.08, 0.88, 0.97, 'trim', {rr: 0.03}],                                     // the mirrors
      ['cyl', 0.56, 0.7, -0.95, -0.87, 0.99, 1.07, 'chrome', {axis: 'u', one: 1}], ['box', 0.58, 0.66, -0.93, -0.72, 1.0, 1.04, 'trim', {one: 1}],   // the spotlight and its bracket
      ['cyl', -2.89, -2.72, 0.48, 0.55, 0.19, 0.245, 'chrome', {axis: 'u'}]],                               // twin tailpipes
    wheel: {style: 'steel', hub: '#2e2f31'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.caprice94.cab3d = {parts: CARS.caprice94.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.82, -0.87, 0.87, 0.92, 1.36]])};
