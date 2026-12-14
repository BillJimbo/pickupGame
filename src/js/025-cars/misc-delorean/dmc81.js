// The 1981 DeLorean DMC-12: the 2.85 PRV V6 (on Bosch mechanical injection) hanging out the back, brushed stainless
// panels, gull-wing doors, a louvered rear window and a five-speed.
// Its size: 4.27 m long, 1.86 wide, 1.14 high, the axles 2.41 m apart (0.96 m of front overhang, 0.90 at the back),
// a 1.59 m track, 195/60HR14 tires in front and 235/60HR15 behind. A flat wedge: the low nose with four rectangular
// headlamps in a black band over the black urethane bumper, the hood rising straight to a raked windshield, a black
// rubbing strip running round the car at bumper height, flat-topped arches, the gull-wing doors cut up into the roof,
// the fastback of black louvers over the rear window between stainless sails, and a square tail with ribbed lamps in a
// black panel over the black bumper
CARS.dmc81 = rosterCar('dmc81', {
  fuel: 'mech',   // K-Jetronic mechanical injection: no ECU, injection tuning
  short: 'DMC-12', year: 1981, drive: 'rear', rearEngine: true, mass: 1233, r: 0.31, fd: 3.44, gears: [3.36, 2.06, 1.38, 1.03, 0.82], rev: 3.18,
  hp: 100, hpRpm: 5500, peakTq: 165, tqPeak: 2750, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.413, front: 0.35, cyl: 6, inertia: 4,   // tuned down from 130 hp / 208 Nm: the real car took about 10.5 s to 60
  grip: [0.85, 0.85], eyeH: 0.95, paint: '#b9bdc1', lowFrac: 0.7,
  engine: 'PRV 2.85 V6: 130 hp at 5,500 rpm, 208 Nm at 2,750 rpm', note: 'Looks like a spaceship, goes like a sedan. Mind the tail',
  blurb: 'A 1981 DeLorean DMC-12: brushed stainless steel, gull-wing doors and a V6 in the back. It needs 88 mph for something, apparently.',
  dims: {len: 4.267, wid: 1.857, hgt: 1.14},
  shape: {track: 0.795, tw: 0.11, hub: '#a3a6a4', axles: [-1.2065, 1.2065], parts: parts(
    // The face: the black urethane bumper (a middle and corners wrapping back to the arches) with its lip and the amber
    // lamps low in its corners; above it the black band holding four rectangular headlamps either side of the grille and
    // a plain badge; the stainless nose and hood over them, stepping up toward the windshield
    full('k', 2.09, 2.1665, 0.6, 0.22, 0.47), sym('k', 1.9, 2.15, 0.6, 0.92, 0.22, 0.47), full('k', 2.0, 2.14, 0.7, 0.18, 0.22),
    sym('am', 2.15, 2.156, 0.62, 0.84, 0.3, 0.36),
    full('k', 2.07, 2.13, 0.87, 0.47, 0.62), full('k', 2.13, 2.135, 0.38, 0.49, 0.6), full('c', 2.135, 2.14, 0.07, 0.535, 0.56),
    sym('hl', 2.13, 2.138, 0.42, 0.62, 0.49, 0.6), sym('hl', 2.125, 2.133, 0.64, 0.84, 0.49, 0.6),
    nose(1.85, 2.08, 0.9, 0.47, 0.645, 0.42),
    full('p', 1.56, 1.85, 0.92, 0.47, 0.69), full('p', 1.2, 1.56, 0.92, 0.68, 0.73), full('p', 0.85, 1.2, 0.92, 0.68, 0.76),
    sym('p', 1.56, 1.9, 0.6, 0.92, 0.22, 0.47),
    full('k', 0.74, 0.85, 0.84, 0.74, 0.795),                                                               // the cowl
    sym('am', 1.75, 1.85, 0.92, 0.925, 0.54, 0.6),                                                         // the side markers
    // The front arches, flat-topped with cut corners, the black wheel wells
    sym('p', 1.48, 1.56, 0.84, 0.92, 0.62, 0.68), sym('p', 0.85, 0.93, 0.84, 0.92, 0.62, 0.68), full('k', 0.88, 1.53, 0.68, 0.25, 0.68),
    // The doors over the sills, the door shut lines, the black latches near the doors' tops, the rubbing strip round
    // the car between the arches
    full('p', -0.55, 0.85, 0.92, 0.21, 0.5), sym('p', -0.55, 0.85, 0.86, 0.92, 0.17, 0.21),
    full('p', 0.15, 0.85, 0.92, 0.5, 0.79), full('p', -0.55, 0.15, 0.92, 0.5, 0.81),
    sym('k', 0.84, 0.846, 0.92, 0.924, 0.52, 0.78), sym('k', -0.536, -0.53, 0.92, 0.924, 0.52, 0.8),
    sym('k', -0.45, -0.33, 0.92, 0.925, 0.74, 0.76),
    sym('k', 1.56, 1.9, 0.92, 0.9285, 0.47, 0.52), sym('k', -0.84, 0.85, 0.92, 0.9285, 0.47, 0.52), sym('k', -1.9, -1.57, 0.92, 0.9285, 0.47, 0.52),
    // The rear quarters over the bigger rear arches, the rear wells, the red side markers
    full('p', -0.84, -0.55, 0.92, 0.2, 0.83), full('p', -1.57, -0.84, 0.92, 0.72, 0.85),
    sym('p', -1.57, -1.49, 0.84, 0.92, 0.64, 0.72), sym('p', -0.92, -0.84, 0.84, 0.92, 0.64, 0.72), full('k', -1.54, -0.87, 0.68, 0.25, 0.72),
    full('p', -2.03, -1.57, 0.92, 0.47, 0.86), sym('p', -1.9, -1.57, 0.6, 0.92, 0.2, 0.47),
    sym('tr', -1.9, -1.8, 0.92, 0.925, 0.56, 0.62),
    // The greenhouse, narrow on the wide body: the raked windshield in steps, the door glass ending in a forward-leaning
    // edge, the roof with the gull-wing doors' cut lines along it, the stainless A-pillars
    full('g', -0.55, 0.74, 0.84, 0.8, 0.9), full('g', -0.5, 0.51, 0.8, 0.9, 1.0), full('g', -0.45, 0.28, 0.74, 1.0, 1.08),
    full('r', -0.5, 0.17, 0.68, 1.08, 1.12), full('r', -0.45, 0.08, 0.62, 1.12, 1.137), sym('rk', -0.45, 0.08, 0.24, 0.252, 1.137, 1.14),
    sym('r', 0.68, 0.75, 0.8, 0.85, 0.8, 0.9), sym('r', 0.45, 0.52, 0.76, 0.81, 0.9, 1.0), sym('r', 0.22, 0.29, 0.7, 0.75, 1.0, 1.08),
    // The black mirrors on the doors
    sym('k', 0.55, 0.68, 0.86, 0.98, 0.82, 0.9), sym('k', 0.6, 0.66, 0.8, 0.86, 0.82, 0.86),
    // The fastback: the stainless sails stepping down beside the black louvers, glass glinting between the louvers, the
    // short deck behind with the engine's black vent grille
    full('r', -0.8, -0.5, 0.82, 0.8, 1.04), full('r', -1.1, -0.8, 0.8, 0.8, 0.98), full('r', -1.35, -1.1, 0.78, 0.8, 0.925), full('r', -1.6, -1.35, 0.76, 0.8, 0.88),
    full('rk', -0.8, -0.52, 0.56, 1.04, 1.052), full('rk', -1.1, -0.82, 0.55, 0.98, 0.992), full('rk', -1.35, -1.12, 0.54, 0.925, 0.937), full('rk', -1.6, -1.37, 0.53, 0.88, 0.892),
    full('g', -0.506, -0.5, 0.56, 1.04, 1.1), full('g', -0.806, -0.8, 0.55, 0.98, 1.04), full('g', -1.106, -1.1, 0.54, 0.925, 0.98), full('g', -1.356, -1.35, 0.53, 0.88, 0.925),
    full('p', -2.03, -1.6, 0.88, 0.86, 0.87), full('k', -1.98, -1.66, 0.55, 0.87, 0.875),
    // The tail: the black panel across it, the ribbed lamps (reversing, tail and turn lamps) at its ends, the black
    // bumper wrapping round to the rear arches, the plate in its middle, the tailpipe under its left side
    full('k', -2.07, -2.03, 0.92, 0.47, 0.82),
    sym('tl', -2.08, -2.07, 0.52, 0.78, 0.56, 0.78), sym('am', -2.08, -2.07, 0.78, 0.89, 0.56, 0.78), sym('w', -2.08, -2.07, 0.42, 0.52, 0.56, 0.78),
    sym('k', -2.085, -2.08, 0.42, 0.89, 0.63, 0.645), sym('k', -2.085, -2.08, 0.42, 0.89, 0.7, 0.715),
    full('k', -2.1015, -2.03, 0.6, 0.2, 0.47), sym('k', -2.09, -1.9, 0.6, 0.92, 0.2, 0.47),
    full('w', -2.107, -2.1015, 0.152, 0.27, 0.42), [['c', -2.1, -1.95, -0.62, -0.54, 0.16, 0.22]])},
  ix: {dash: '#1a1a1c', trim: '#2a2a2e', hoodY: 0.66, wheel: 3, cluster: 'box', wrap: true},
  // The smooth body: a crisp-edged wedge, the plan square with rounded corners, the shoulder rising straight from the
  // low nose over the hood and doors to the rear fenders, flat sides with a tight shoulder, the arches round over the
  // wheels. The narrow greenhouse: the raked windshield, a short flat roof, the fastback falling straight to the deck
  // with black louvers laid over its glass. The black bumpers, nose band, tail panel and rubbing strip, the lamps, seams
  // and plate are patches; the lip, mirrors, louvers and tailpipe are parts; grey alloys.
  smooth: {
    W: 0.92, nose: [1.92, 2.1665, 4], tail: [-1.9, -2.1015, 5], arch: [[0.35, 0.33], [0.37, 0.35]], track: 0.795, bulge: 0.02, rb: 0.05,
    zs: [[-2.1015, 0.85], [-2.07, 0.865], [-1.6, 0.87], [-1.2, 0.86], [-0.84, 0.835], [-0.55, 0.81], [0.15, 0.795], [0.74, 0.785], [0.85, 0.765],
      [1.2, 0.745], [1.56, 0.715], [1.85, 0.68], [2.08, 0.645], [2.1665, 0.63]],
    zb: [[-2.1015, 0.22], [-2.07, 0.205], [-1.9, 0.2], [-1.5, 0.18], [1.5, 0.18], [1.9, 0.2], [2.14, 0.215], [2.1665, 0.23]],
    cr: [[-2.1, 0], [-1.95, 0.008], [-1.7, 0.008], [-1.6, 0], [0.85, 0], [1.0, 0.012], [1.95, 0.012], [2.15, 0]],
    rt: [[-2.1015, 0.04], [-1.6, 0.04], [-1.2, 0.03], [0.8, 0.03], [1.2, 0.035], [2.1665, 0.04]],
    gh: {
      zr: [[-1.62, 0.872], [-1.35, 0.925], [-1.1, 0.98], [-0.8, 1.04], [-0.5, 1.1], [-0.3, 1.132], [-0.05, 1.14], [0.12, 1.125], [0.3, 1.065],
        [0.5, 0.975], [0.66, 0.875], [0.74, 0.8]],
      Wb: [[-1.62, 0.7], [-1.2, 0.76], [-0.6, 0.84], [0.5, 0.84], [0.74, 0.8]],
      Wt: [[-1.62, 0.52], [-1.0, 0.58], [-0.5, 0.62], [0.0, 0.63], [0.4, 0.6], [0.74, 0.56]],
      ws: [0.13, 0.1], rw: [-0.47, -0.5], side: [0.71, -0.55, -0.3, 0.82], edge: 1, seal: 0.03},
    decals: [
      // The front: the black bumper wrapping round to the arches, the black band with the four headlamps and the grille,
      // the amber lamps low in the bumper corners, the badge, the side markers
      ['nose', -1.25, 1.25, 0.2, 0.47, 'trim'], ['nose', -0.88, 0.88, 0.47, 0.62, 'trim'],
      ['nose', 0.42, 0.62, 0.49, 0.6, 'lens', {lens: 1, off: 0.006}], ['nose', 0.64, 0.84, 0.49, 0.6, 'lens', {lens: 1, off: 0.006}],
      ['nose', 0.62, 0.84, 0.3, 0.36, 'amber', {off: 0.006}], ['nose', -0.07, 0.07, 0.535, 0.56, 'chrome', {off: 0.006}],
      ['side', 1.75, 1.85, 0.54, 0.6, 'amber'], ['side', -1.9, -1.8, 0.56, 0.62, 'red'],
      // The rubbing strip between the arches, the door shut lines and latches, the cowl, the hood's shut lines
      ['side', 1.56, 1.95, 0.47, 0.52, 'trim', {off: 0.006}], ['side', -0.84, 0.86, 0.47, 0.52, 'trim', {off: 0.006}], ['side', -1.95, -1.57, 0.47, 0.52, 'trim', {off: 0.006}],
      ['side', 0.84, 0.846, 0.52, 0.78, 'seam'], ['side', -0.536, -0.53, 0.52, 0.8, 'seam'], ['side', -0.45, -0.33, 0.74, 0.76, 'trim', {off: 0.004}],
      ['top', 0.75, 0.85, -0.8, 0.8, 'trim'], ['top', 0.86, 2.06, 0.7, 0.706, 'seam'],
      ['top', -1.98, -1.66, -0.55, 0.55, 'trim'],                                                            // the engine's vent grille
      // The tail: the black bumper and panel, the ribbed lamps (reversing, tail, turn), the plate
      ['tail', -1.25, 1.25, 0.2, 0.47, 'trim'], ['tail', -0.92, 0.92, 0.47, 0.82, 'trim'],
      ['tail', 0.52, 0.78, 0.56, 0.78, 'red', {off: 0.006}], ['tail', 0.78, 0.89, 0.56, 0.78, 'amber', {off: 0.006}], ['tail', 0.42, 0.52, 0.56, 0.78, 'clear', {off: 0.006}],
      ['tail', 0.42, 0.89, 0.63, 0.645, 'trim', {off: 0.009}], ['tail', 0.42, 0.89, 0.7, 0.715, 'trim', {off: 0.009}],
      ['tail', -0.152, 0.152, 0.27, 0.42, 'plate', {off: 0.006}]],
    parts: [
      ['round', 2.0, 2.14, -0.7, 0.7, 0.17, 0.21, 'trim', {rr: 0.01}],                                      // the lip
      ['round', 0.55, 0.68, 0.86, 0.98, 0.82, 0.9, 'trim', {rr: 0.025}], ['box', 0.6, 0.66, 0.78, 0.86, 0.82, 0.86, 'trim'],   // mirrors
      ['box', 0.72, 0.74, 0.1, 0.5, 0.79, 0.8, 'trim'],                                                     // the wipers
      // The louvers over the rear window
      ['box', -0.645, -0.595, -0.42, 0.42, 1.046, 1.088, 'trim'], ['box', -0.765, -0.715, -0.42, 0.42, 1.022, 1.064, 'trim'],
      ['box', -0.885, -0.835, -0.42, 0.42, 0.998, 1.04, 'trim'], ['box', -1.005, -0.955, -0.42, 0.42, 0.974, 1.016, 'trim'],
      ['box', -1.125, -1.075, -0.42, 0.42, 0.95, 0.992, 'trim'], ['box', -1.245, -1.195, -0.42, 0.42, 0.926, 0.968, 'trim'],
      ['box', -1.365, -1.315, -0.42, 0.42, 0.897, 0.939, 'trim'], ['box', -1.485, -1.435, -0.42, 0.42, 0.873, 0.915, 'trim'],
      ['cyl', -2.1, -1.95, -0.62, -0.54, 0.16, 0.22, 'chrome', {axis: 'u', one: true}]],                    // the tailpipe
    wheel: {style: 'alloy', spokes: 10, hub: '#a3a6a4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.dmc81.cab3d = {parts: CARS.dmc81.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.55, 0.74, -0.84, 0.84, 0.8, 1.08]])};
