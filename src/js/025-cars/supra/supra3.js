// The 1989 Supra Turbo (the third-generation A70, MA70 in the US, 1986.5-1992): the 7M-GTE 3.0 turbo straight six
// (232 hp at 5,600 rpm, 344 Nm at 3,200 rpm), the R154 five-speed and a 3.727 final drive, 1,600 kg. Its size: 4.62 m
// long over the US bumpers, 1.745 m wide (the Turbo's wide body), 1.30 m high, 2.595 m between the axles, a 1.49 m front
// and 1.51 m rear track, 225/50R16 tires on the Turbo's star-spoke alloys. A long, low wedge of a nose with pop-up
// headlamps and wide parking and turn lamps wrapping round the corners of the bumper, a long hood, a raked windshield,
// frameless door glass, a black B-pillar, a liftback hatch with a long, nearly flat glass, a lip spoiler on the tail,
// a full-width band of tail lamps, and a body-side molding at bumper height running all the way round.
CARS.supra3 = rosterCar('supra3', {
  short: 'Supra Turbo (A70)', year: 1989, drive: 'rear', mass: 1600, r: 0.31, fd: 3.727, gears: [3.251, 1.955, 1.31, 1.0, 0.753], rev: 3.24,
  hp: 232, hpRpm: 5600, peakTq: 344, tqPeak: 3200, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.6, front: 0.54, cyl: 6, inertia: 4,
  grip: [0.98, 0.98], eyeH: 1.06, paint: '#9a9fa6', lowFrac: 0.7,
  stockTurbo: true, boostPsi: 10, spoolLo: 2500, spoolHi: 3800, offBoost: 0.6, bovStock: true,
  engine: '7M-GTE 3.0 turbo straight six: 232 hp at 5,600 rpm, 344 Nm at 3,200 rpm', note: 'A long, heavy grand tourer with a big turbo six',
  blurb: 'A 1989 Supra Turbo with the 7M-GTE straight six. Heavy, fast in a straight line, and the head gasket is probably fine.',
  dims: {len: 4.62, wid: 1.745, hgt: 1.3},
  shape: {track: 0.75, tw: 0.112, hub: '#b9bbb8', axles: [-1.3, 1.3], parts: parts(
    // The front bumper (a middle, two corners and the ends wrapping back to the wheels), the black molding across it,
    // the low intake with a bar, the black lip under it and the square fog lamps; the wide clear parking lamps and amber
    // turn lamps wrapping round its upper corners, and the side markers
    [['p', 2.16, 2.3, -0.45, 0.45, 0.24, 0.5]], sym('p', 2.1, 2.26, 0.45, 0.72, 0.24, 0.5), sym('p', 1.9, 2.15, 0.72, 0.8725, 0.26, 0.5),
    full('k', 2.3, 2.312, 0.45, 0.37, 0.405), sym('k', 2.26, 2.272, 0.45, 0.72, 0.37, 0.405),
    full('k', 2.3, 2.31, 0.34, 0.26, 0.34), full('p', 2.305, 2.313, 0.34, 0.29, 0.31),
    full('k', 2.08, 2.26, 0.74, 0.2, 0.25),
    sym('hlt', 2.255, 2.275, 0.5, 0.64, 0.27, 0.34),
    sym('hl', 2.255, 2.27, 0.47, 0.64, 0.425, 0.48), sym('am', 2.18, 2.262, 0.64, 0.8, 0.425, 0.48), sym('am', 1.98, 2.1, 0.8725, 0.879, 0.425, 0.48),
    // The pointed nose over the bumper with the slim black slot and the badge; the fender fronts and the long hood rising
    // in steps to the black cowl, the pop-up headlamps lying closed in its front corners
    nose(1.92, 2.24, 0.84, 0.5, 0.6, 0.4),
    full('k', 2.22, 2.246, 0.36, 0.51, 0.56), full('c', 2.24, 2.25, 0.05, 0.565, 0.59),
    full('p', 1.68, 1.92, 0.8725, 0.26, 0.64),
    full('p', 1.3, 1.68, 0.8725, 0.67, 0.68), full('p', 1.0, 1.3, 0.8725, 0.67, 0.74), full('p', 0.78, 1.0, 0.8725, 0.67, 0.8),
    full('p', 1.68, 1.92, 0.8, 0.64, 0.645), sym('pu', 1.72, 2.08, 0.42, 0.78, 0.605, 0.65),
    full('k', 0.7, 0.86, 0.79, 0.8, 0.85),
    full('k', 0.95, 1.65, 0.62, 0.2, 0.67),                                                               // the wheel wells
    sym('p', 0.92, 1.68, 0.84, 0.8725, 0.62, 0.67),                                                       // the arch lips
    // The long doors and the sills below them, the rear quarters over the back wheels and the tail behind them
    full('p', -0.92, 0.78, 0.8725, 0.26, 0.86), full('p', 0.78, 0.92, 0.8725, 0.26, 0.8),
    sym('p', -0.92, 0.92, 0.8, 0.866, 0.2, 0.26),
    full('p', -1.68, -0.92, 0.8725, 0.67, 0.9), full('k', -1.65, -0.95, 0.62, 0.2, 0.67), sym('p', -1.68, -0.92, 0.84, 0.8725, 0.62, 0.67),
    full('p', -2.25, -1.68, 0.8725, 0.26, 0.93),
    // The body-side molding at bumper height along the fender, the door and the quarter, and the door handles
    sym('ks', 1.68, 2.0, 0.8725, 0.879, 0.37, 0.405), sym('ks', -0.92, 0.92, 0.8725, 0.879, 0.37, 0.405), sym('ks', -2.1, -1.68, 0.8725, 0.879, 0.37, 0.405),
    sym('ks', -0.5, -0.38, 0.8725, 0.879, 0.74, 0.77),
    // Black mirrors on the door's front corner
    sym('k', 0.54, 0.7, 0.8725, 1.0, 0.9, 1.0), sym('k', 0.6, 0.66, 0.78, 0.8725, 0.87, 0.92),
    // The greenhouse, narrower than the body: the raked windshield in steps, the frameless door glass and the quarter
    // window behind the black B-pillar, the roof with its black drip trim; then the long liftback glass falling to the tail
    // between body-color sail panels
    full('g', -0.95, 0.74, 0.76, 0.86, 0.98), full('g', -0.95, 0.5, 0.73, 0.98, 1.1), full('g', -0.95, 0.27, 0.69, 1.1, 1.24),
    full('r', -0.98, 0.16, 0.66, 1.24, 1.3), sym('rk', -0.98, 0.16, 0.66, 0.672, 1.225, 1.245),
    sym('rk', -0.55, -0.49, 0.755, 0.765, 0.86, 0.98), sym('rk', -0.55, -0.49, 0.725, 0.735, 0.98, 1.1), sym('rk', -0.55, -0.49, 0.685, 0.695, 1.1, 1.24),
    full('g', -1.3, -0.98, 0.66, 0.9, 1.21), full('g', -1.65, -1.3, 0.62, 0.9, 1.11), full('g', -2.0, -1.65, 0.6, 0.93, 1.01),
    sym('r', -1.3, -0.98, 0.66, 0.74, 0.9, 1.08), sym('r', -1.65, -1.3, 0.62, 0.79, 0.9, 1.06), sym('r', -2.0, -1.65, 0.6, 0.82, 0.93, 0.99),
    // The tail: the lip spoiler across the top of the hatch, the band of lamps (red outboard, wrapping round the
    // corners; white reversing lamps inboard and a dark red garnish between), the bumper with its molding, the plate
    // in its middle and the black valance below, the tailpipe on the left
    full('s', -2.3, -2.04, 0.76, 0.99, 1.025), sym('s', -2.2, -2.12, 0.5, 0.58, 0.93, 0.99),
    sym('tl', -2.265, -2.25, 0.5, 0.86, 0.62, 0.8), sym('tl', -2.22, -2.06, 0.8725, 0.879, 0.64, 0.78),
    sym('w', -2.267, -2.25, 0.38, 0.5, 0.64, 0.74), full('tr', -2.26, -2.25, 0.38, 0.62, 0.8), sym('tl', -2.1, -1.98, 0.8725, 0.879, 0.44, 0.48),
    [['p', -2.3, -2.2, -0.45, 0.45, 0.24, 0.55]], sym('p', -2.285, -2.18, 0.45, 0.72, 0.24, 0.55), sym('p', -2.25, -1.95, 0.72, 0.8725, 0.26, 0.55),
    full('k', -2.312, -2.3, 0.45, 0.47, 0.505), sym('k', -2.297, -2.285, 0.45, 0.72, 0.47, 0.505),
    full('w', -2.306, -2.3, 0.16, 0.29, 0.44), full('k', -2.28, -2.16, 0.74, 0.2, 0.25),
    [['c', -2.31, -2.18, -0.6, -0.51, 0.21, 0.27]])},
  ix: {dash: '#1d1d20', trim: '#2a2a2d', hoodY: 0.645, popups: true, wheel: 4, cluster: 'pod', long: true, wrap: true},
  // The smooth body: a long, low wedge, the nose dropping to a point over the bumper, the hood rising gently to the cowl,
  // a straight belt, rounded flanks and a high, square-cut tail. The greenhouse: a raked windshield, a long roof and the
  // big, shallow liftback glass running almost to the tail between the sail panels; frameless door glass and a quarter
  // window behind the black B-pillar. Pop-up headlamps in the hood's corners; the lamps, the intake, the body-side molding
  // and the shut lines are patches; mirrors, the lip, the spoiler and the tailpipe are parts; five-spoke star alloys.
  smooth: {
    W: 0.8725, nose: [1.75, 2.31, 2.6], tail: [-2.02, -2.31, 3.6], arch: [0.37, 0.3], bulge: 0.04,
    zs: [[-2.31, 0.86], [-2.25, 0.93], [-2.1, 0.94], [-1.75, 0.925], [-1.0, 0.9], [-0.2, 0.875], [0.6, 0.855], [0.78, 0.82],
      [1.0, 0.79], [1.3, 0.74], [1.7, 0.68], [2.0, 0.64], [2.2, 0.6], [2.28, 0.54], [2.31, 0.5]],
    cr: [[-2.31, 0], [-2.2, 0.01], [-2.05, 0.01], [-1.95, 0], [0.78, 0], [0.95, 0.02], [2.0, 0.02], [2.3, 0]],
    zb: [[-2.31, 0.3], [-2.26, 0.245], [-2.1, 0.225], [-1.6, 0.205], [1.6, 0.205], [2.1, 0.215], [2.25, 0.235], [2.31, 0.29]],
    rt: [[-2.31, 0.07], [-1.9, 0.06], [-1.2, 0.045], [0.8, 0.045], [1.2, 0.07], [2.31, 0.08]], rb: 0.05,
    gh: {
      zr: [[-2.02, 0.94], [-1.95, 0.99], [-1.6, 1.07], [-1.3, 1.14], [-1.05, 1.21], [-0.9, 1.26], [-0.6, 1.295], [-0.2, 1.3], [0.05, 1.285],
        [0.2, 1.24], [0.4, 1.12], [0.6, 0.98], [0.76, 0.87], [0.8, 0.84]],
      Wb: [[-2.02, 0.64], [-1.6, 0.7], [-1.2, 0.76], [0.5, 0.77], [0.8, 0.73]],
      Wt: [[-2.02, 0.56], [-1.4, 0.6], [-0.8, 0.65], [0.0, 0.665], [0.8, 0.6]],
      ws: [0.12, 0.09], rw: [-0.98, -1.01], side: [0.74, -1.45, 0.9, 0.9], pillars: [[-0.55, -0.49, 'trim']], seal: 0.03},
    decals: [
      ['nose', -0.34, 0.34, 0.26, 0.34, 'trim'], ['nose', -0.34, 0.34, 0.29, 0.31, 'paint', {off: 0.005}],             // the intake and its bar
      ['nose', -1.2, 1.2, 0.37, 0.405, 'trim', {off: 0.005}],                                                           // the bumper molding
      ['nose', 0.5, 0.64, 0.27, 0.34, 'lens', {lens: 1, off: 0.005}],                                                   // fog lamps
      ['nose', 0.47, 0.64, 0.425, 0.48, 'clear', {off: 0.005}], ['nose', 0.64, 1.02, 0.425, 0.48, 'amber', {off: 0.005}],   // parking and turn lamps
      ['nose', -0.36, 0.36, 0.51, 0.56, 'trim'], ['nose', -0.04, 0.04, 0.565, 0.59, 'chrome', {off: 0.005}],             // the slot, the badge
      ['side', 1.98, 2.1, 0.425, 0.48, 'amber'], ['side', -2.1, -1.98, 0.44, 0.48, 'red'],                            // side markers
      ['side', 1.6, 2.1, 0.37, 0.405, 'trim', {off: 0.004}], ['side', -0.92, 0.92, 0.37, 0.405, 'trim', {off: 0.004}],
      ['side', -2.15, -1.68, 0.37, 0.405, 'trim', {off: 0.004}],                                                        // the body-side molding
      ['side', 0.78, 0.788, 0.26, 0.84, 'seam'], ['side', -0.52, -0.512, 0.26, 0.87, 'seam'],                            // door shut lines
      ['side', -0.5, -0.38, 0.74, 0.77, 'trim', {off: 0.004}],                                                          // door handles
      ['top', 0.86, 1.72, 0.79, 0.797, 'seam'], ['top', 0.7, 0.86, -0.78, 0.78, 'trim'],                                // hood shut lines, the cowl
      ['tail', 0.5, 1.02, 0.62, 0.8, 'red'], ['tail', 0.38, 0.5, 0.64, 0.74, 'clear'], ['tail', -0.38, 0.38, 0.62, 0.8, 'dred'],
      ['tail', -1.2, 1.2, 0.47, 0.505, 'trim', {off: 0.005}], ['tail', -0.16, 0.16, 0.29, 0.44, 'plate', {off: 0.005}]],
    popups: {u: [1.7, 2.1], vIn: 0.42, front: 2.07, rise: 0.15, vMid: 0.6, lenses: 2},
    parts: [
      ['round', 2.06, 2.26, -0.74, 0.74, 0.2, 0.25, 'trim', {rr: 0.02}],                                             // the front lip
      ['round', 0.54, 0.7, 0.84, 1.0, 0.9, 1.0, 'trim', {rr: 0.03}],                                                  // the mirrors
      ['round', -2.3, -2.04, -0.76, 0.76, 0.99, 1.025, 'paint', {rr: 0.012}], ['round', -2.2, -2.12, 0.5, 0.58, 0.92, 0.995, 'paint', {rr: 0.015}],   // the spoiler
      ['round', -2.28, -2.16, -0.74, 0.74, 0.2, 0.245, 'trim', {rr: 0.015}],                                         // the rear valance
      ['box', -2.31, -2.18, -0.6, -0.51, 0.21, 0.27, 'chrome', {back: 'liner'}]],                                    // the tailpipe
    wheel: {style: 'alloy', spokes: 5, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.supra3.cab3d = {parts: CARS.supra3.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.95, 0.74, -0.76, 0.76, 0.86, 1.24]])};
