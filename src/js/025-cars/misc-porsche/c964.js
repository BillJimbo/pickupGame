// The 1990 Porsche 911 Carrera 4 (964): the M64 3.6 air-cooled flat six hanging out behind the rear axle, the first
// four-wheel-drive production 911 (a 31/69 split front to rear) and a five-speed.
// Its size: 4.25 m long, 1.65 wide, 1.31 high, the axles 2.27 m apart (0.94 m of front overhang, 1.04 at the back
// over the engine), a 1.38 m track, 205/55ZR16 tires in front and 225/50ZR16 behind. The look: the low front lid between
// upright front fenders carrying the round headlamps, the smooth body-colored bumpers of the 964 with the turn and fog
// lamps in the front corners, plastic side skirts, the long doors and the narrow greenhouse falling in one curve from
// the windshield header over the rear window to the engine lid, whose rear part is the spoiler that rises at speed
// (drawn down here, its black grille on top), and across the tail a red band between the tail lamps
CARS.c964 = rosterCar('c964', {
  short: '911 Carrera 4', year: 1990, drive: 'awd', awdFront: 0.31, rearEngine: true, mass: 1450, r: 0.31, fd: 3.444, gears: [3.5, 2.118, 1.444, 1.086, 0.868], rev: 2.857,
  hp: 247, hpRpm: 6100, peakTq: 310, tqPeak: 4800, idle: 850, redline: 6700, gaugeMax: 8000, wb: 2.27, front: 0.39, cyl: 6, inertia: 4.5,
  grip: [1.02, 1.02], eyeH: 1.02, eyeHor: 0.44, paint: '#e8e4da', gate: 'l5', lowFrac: 0.66, aircooled: true,
  engine: '3.6 air-cooled flat six: 247 hp at 6,100 rpm, 310 Nm at 4,800 rpm', note: 'Engine out back, all four wheels driven. Frog-eye fenders over the hood',
  blurb: 'A 1990 911 Carrera 4 (964) with the air-cooled 3.6 hanging out the back and all-wheel drive to keep it pointed straight.',
  dims: {len: 4.25, wid: 1.652, hgt: 1.31},
  shape: {track: 0.69, tw: 0.105, hub: '#b4b6b2', axles: [-1.135, 1.135], parts: parts(
    // The face: the body-colored bumper (a middle and corners wrapping back to the arches) over its black lip, the plate
    // and the black intake slot low in it, the turn and fog lamps in its corners
    full('k', 1.9, 2.05, 0.74, 0.14, 0.2), full('p', 1.84, 2.075, 0.5, 0.2, 0.5), sym('p', 1.84, 2.055, 0.5, 0.68, 0.2, 0.5),
    sym('p', 1.76, 1.99, 0.68, 0.8, 0.22, 0.5), sym('p', 1.505, 1.76, 0.62, 0.8, 0.22, 0.67),
    full('w', 2.075, 2.081, 0.2, 0.3, 0.42), full('k', 2.071, 2.079, 0.5, 0.22, 0.27),
    sym('am', 2.05, 2.06, 0.57, 0.68, 0.36, 0.44), sym('hl', 2.053, 2.06, 0.44, 0.57, 0.36, 0.44),
    // The front lid between the fenders, stepping up to the black cowl, and the small plain badge on its front edge
    full('p', 0.62, 1.84, 0.5, 0.2, 0.5), full('p', 1.75, 2.0, 0.5, 0.5, 0.6), full('p', 1.4, 1.75, 0.5, 0.5, 0.66), full('p', 1.05, 1.4, 0.5, 0.5, 0.73),
    full('p', 0.72, 1.05, 0.5, 0.5, 0.8), full('k', 0.64, 0.74, 0.6, 0.8, 0.84), full('c', 1.9, 1.96, 0.035, 0.6, 0.63),
    // The front fenders standing above the lid, rising toward the windshield, the round headlamps in their fronts (a
    // body-colored ring, the lens built up round), the arch corners rounded off, the black wheel wells
    sym('p', 1.505, 1.97, 0.5, 0.795, 0.5, 0.75), sym('p', 1.15, 1.505, 0.5, 0.8, 0.67, 0.795),
    sym('p', 0.79, 1.15, 0.5, 0.805, 0.67, 0.835), sym('p', 0.62, 0.79, 0.5, 0.81, 0.6, 0.865), sym('p', 0.62, 0.765, 0.6, 0.81, 0.22, 0.67),
    sym('p', 1.4, 1.505, 0.62, 0.8, 0.58, 0.67), sym('p', 1.45, 1.505, 0.62, 0.8, 0.5, 0.58), sym('p', 0.765, 0.87, 0.62, 0.81, 0.58, 0.67), sym('p', 0.765, 0.82, 0.62, 0.81, 0.5, 0.58),
    sym('p', 1.97, 1.976, 0.52, 0.7, 0.54, 0.73), sym('hl', 1.976, 1.984, 0.535, 0.685, 0.575, 0.695), sym('hl', 1.976, 1.982, 0.56, 0.66, 0.55, 0.72),
    full('k', 0.79, 1.48, 0.58, 0.32, 0.67),
    // The long doors over the plastic side skirts, the door shut lines and black handles, the black window trim
    full('p', -0.48, 0.62, 0.815, 0.27, 0.88), sym('p', -0.765, 0.765, 0.75, 0.824, 0.19, 0.29),
    sym('k', 0.6, 0.607, 0.815, 0.819, 0.3, 0.87), sym('k', -0.48, -0.473, 0.815, 0.819, 0.3, 0.87), sym('k', -0.38, -0.24, 0.815, 0.823, 0.79, 0.81),
    sym('k', -1.04, 0.66, 0.77, 0.79, 0.875, 0.89),
    // The mirrors on their black bases at the front of the doors
    sym('p', 0.44, 0.54, 0.82, 0.96, 0.9, 0.99), sym('k', 0.47, 0.53, 0.77, 0.82, 0.88, 0.93),
    // The rear quarters, wider over the hips, the shoulder falling toward the tail; the rear wells
    sym('p', -0.765, -0.48, 0.7, 0.826, 0.22, 0.67), sym('p', -1.15, -0.48, 0.6, 0.826, 0.67, 0.88), sym('p', -1.505, -1.15, 0.6, 0.826, 0.67, 0.865),
    sym('p', -1.85, -1.505, 0.6, 0.826, 0.24, 0.84), sym('p', -2.06, -1.85, 0.6, 0.81, 0.24, 0.8),
    sym('p', -1.505, -1.4, 0.62, 0.826, 0.58, 0.67), sym('p', -1.505, -1.45, 0.62, 0.826, 0.5, 0.58), sym('p', -0.87, -0.765, 0.62, 0.826, 0.58, 0.67), sym('p', -0.82, -0.765, 0.62, 0.826, 0.5, 0.58),
    full('p', -2.1, -0.48, 0.58, 0.24, 0.8), full('k', -1.48, -0.79, 0.58, 0.32, 0.67),
    // The greenhouse, narrow on the body: the windshield raked back in three steps over the side glass, the roof, the
    // body-colored A-pillars, the black B-pillar
    full('g', -1.04, 0.7, 0.765, 0.88, 1.0), full('g', -0.9, 0.515, 0.725, 1.0, 1.12), full('g', -0.64, 0.33, 0.685, 1.12, 1.24),
    full('r', -0.64, 0.146, 0.65, 1.24, 1.29), full('r', -0.45, 0.0, 0.6, 1.29, 1.31),
    sym('r', 0.6, 0.7, 0.74, 0.775, 0.88, 1.0), sym('r', 0.42, 0.515, 0.7, 0.735, 1.0, 1.12), sym('r', 0.24, 0.33, 0.66, 0.695, 1.12, 1.24),
    sym('rk', -0.5, -0.44, 0.755, 0.771, 0.88, 1.0), sym('rk', -0.5, -0.44, 0.715, 0.731, 1.0, 1.12), sym('rk', -0.5, -0.44, 0.675, 0.691, 1.12, 1.24),
    // The fastback: the rear window between the sails, falling to the engine lid
    full('g', -1.32, -1.04, 0.56, 0.88, 0.99), sym('r', -1.32, -1.04, 0.56, 0.74, 0.88, 0.985), full('g', -1.04, -0.9, 0.56, 1.0, 1.06),
    full('p', -1.6, -1.32, 0.6, 0.8, 0.95),
    // The engine lid's rear part, the spoiler that rises at speed, lying down here, its black cooling grille on top
    full('s', -1.8, -1.6, 0.6, 0.8, 0.91), full('s', -2.0, -1.8, 0.6, 0.8, 0.87), full('p', -2.1, -2.0, 0.6, 0.6, 0.82),
    full('k', -1.78, -1.62, 0.42, 0.91, 0.915), full('k', -1.97, -1.82, 0.42, 0.87, 0.875),
    // The tail: the panel across it, the tail lamps at its ends wrapping round the corners, the red band between them,
    // the bumper with the plate in its middle, the black valance under it, the single tailpipe under the left side
    full('p', -2.12, -2.06, 0.79, 0.5, 0.79), sym('tl', -2.128, -2.12, 0.5, 0.79, 0.6, 0.74), sym('tl', -2.1, -2.0, 0.79, 0.812, 0.62, 0.72),
    full('tr', -2.126, -2.12, 0.5, 0.6, 0.74),
    full('p', -2.175, -2.0, 0.6, 0.2, 0.52), sym('p', -2.15, -1.9, 0.6, 0.79, 0.22, 0.52), full('k', -2.16, -1.98, 0.66, 0.14, 0.2),
    full('w', -2.181, -2.175, 0.152, 0.3, 0.45),
    [['c', -2.195, -2.12, -0.66, -0.56, 0.2, 0.27]])},
  ix: {dash: '#1a1a1a', trim: '#262626', hoodY: 0.655, humps: true, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: the plan narrower over the front fenders than over the hips, a broad rounded nose and tail. The
  // shoulder is the fender line: low over the headlamps, rising to the windshield, level along the doors and falling
  // over the hips to the tail; the front lid dips between the fenders (a negative crown) and the engine lid stands
  // above the hips (a positive one). The narrow greenhouse falls in one curve from the header over the rear window onto
  // the lid, the quarter windows' back edges leaning with it. The round headlamps are lenses in body-colored rings;
  // the corner lamps, intake, plate, tail lamps and the red band, the seams and the grille are patches; the lip, the
  // rear bumper and valance, mirrors and tailpipe are parts; five-spoke alloys.
  smooth: {
    W: 0.826, nose: [1.7, 2.075, 3], tail: [-1.85, -2.15, 3.5], arch: [0.36, 0.31], track: 0.69, bulge: 0.03, rb: 0.05,
    wv: [[-2.15, 0.97], [-1.7, 1], [-1.0, 1], [-0.6, 0.987], [0.6, 0.987], [1.0, 0.97], [2.075, 0.965]],
    zs: [[-2.15, 0.62], [-2.1, 0.74], [-2.0, 0.8], [-1.8, 0.84], [-1.5, 0.865], [-1.0, 0.88], [-0.5, 0.885], [0.6, 0.875], [0.74, 0.855],
      [0.9, 0.83], [1.2, 0.8], [1.5, 0.77], [1.88, 0.735], [1.93, 0.715], [1.97, 0.64], [2.0, 0.57], [2.04, 0.52], [2.075, 0.47]],
    zb: [[-2.15, 0.3], [-2.08, 0.22], [-1.8, 0.21], [-1.0, 0.19], [1.0, 0.19], [1.8, 0.2], [2.0, 0.2], [2.075, 0.26]],
    cr: [[-2.15, 0], [-2.05, 0.03], [-1.85, 0.06], [-1.6, 0.085], [-1.45, 0.09], [-1.3, 0], [0.7, 0], [0.8, -0.03], [1.1, -0.07], [1.5, -0.1],
      [1.9, -0.12], [2.0, -0.07], [2.075, 0]],
    rt: [[-2.15, 0.12], [-1.6, 0.11], [-1.0, 0.07], [0.6, 0.05], [0.85, 0.08], [1.2, 0.14], [1.95, 0.15], [2.075, 0.1]],
    gh: {
      zr: [[-1.55, 0.866], [-1.48, 0.92], [-1.4, 0.965], [-1.2, 1.035], [-1.0, 1.1], [-0.8, 1.17], [-0.6, 1.235], [-0.4, 1.28], [-0.2, 1.305],
        [0.0, 1.31], [0.12, 1.29], [0.3, 1.2], [0.5, 1.08], [0.64, 0.97], [0.74, 0.856]],
      Wb: [[-1.55, 0.6], [-1.3, 0.68], [-0.9, 0.74], [0.4, 0.76], [0.74, 0.72]],
      Wt: [[-1.55, 0.5], [-1.0, 0.56], [-0.4, 0.6], [0.2, 0.6], [0.74, 0.58]],
      ws: [0.1, 0.07], rw: [-0.6, -0.63], side: [0.68, -1.06, 1.3, 0.9], edge: 1, pillars: [[-0.47, -0.41, 'trim']]},
    decals: [
      ['side', 0.6, 0.607, 0.28, 0.86, 'seam'], ['side', -0.48, -0.473, 0.28, 0.87, 'seam'],                 // door shut lines
      ['side', -0.38, -0.24, 0.79, 0.81, 'trim', {off: 0.004}], ['side', -0.76, 0.76, 0.29, 0.296, 'seam'],  // handles, the skirts' edge
      // The front: the turn and fog lamps in the bumper's corners, the intake slot, the plate, the lid's shut lines,
      // the plain badge, the cowl
      ['nose', 0.44, 0.56, 0.36, 0.44, 'clear', {off: 0.005}], ['nose', 0.57, 0.7, 0.36, 0.44, 'amber', {off: 0.005}],
      ['nose', -0.5, 0.5, 0.22, 0.27, 'trim'], ['nose', -0.2, 0.2, 0.3, 0.42, 'plate'],
      ['top', 1.0, 1.99, 0.5, 0.506, 'seam'], ['top', 1.9, 1.95, -0.03, 0.03, 'chrome'], ['top', 0.76, 0.84, -0.62, 0.62, 'trim'],
      // The tail: the lamps at its ends wrapping round the corners, the red band between them; the engine lid's grille
      // and the spoiler's outline
      ['tail', 0.5, 0.84, 0.6, 0.74, 'red'], ['tail', -0.5, 0.5, 0.6, 0.74, 'dred'],
      ['top', -1.97, -1.62, -0.42, 0.42, 'trim'], ['top', -2.0, -1.6, 0.6, 0.606, 'seam'], ['top', -1.6, -1.594, -0.6, 0.6, 'seam']],
    parts: [
      ['round', 1.9, 2.05, -0.74, 0.74, 0.13, 0.2, 'trim', {rr: 0.02}],                                     // the lip
      ['cyl', 1.9, 2.0, 0.51, 0.69, 0.55, 0.73, 'paint', {axis: 'u'}],                               // headlamp rings
      ['cyl', 1.99, 2.01, 0.525, 0.675, 0.565, 0.715, 'lens', {axis: 'u', lens: 1}],                         // and lenses
      ['round', 0.44, 0.54, 0.82, 0.96, 0.9, 0.99, 'paint', {rr: 0.03}], ['box', 0.47, 0.53, 0.76, 0.82, 0.88, 0.93, 'trim'],   // mirrors
      ['box', 0.78, 0.8, 0.06, 0.52, 0.85, 0.86, 'trim'],                                                   // the wipers
      // The rear bumper standing out under the lamps, its plate and black valance, the tailpipe under the left side
      ['round', -2.175, -1.98, -0.66, 0.66, 0.2, 0.52, 'paint', {rr: 0.05}], ['box', -2.182, -2.172, -0.152, 0.152, 0.3, 0.45, 'plate'],
      ['round', -2.16, -1.98, -0.66, 0.66, 0.14, 0.21, 'trim', {rr: 0.02}],
      ['cyl', -2.195, -2.05, -0.66, -0.57, 0.2, 0.27, 'chrome', {axis: 'u', one: true}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.c964.cab3d = {parts: CARS.c964.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.04, 0.7, -0.765, 0.765, 0.88, 1.24]])};
