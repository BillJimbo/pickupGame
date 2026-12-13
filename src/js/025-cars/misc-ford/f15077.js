// The 1977 Ford F-150 Stepside (Flareside): the 351M V8 on a two-barrel carb, the NP435 four-speed with its granny
// first gear, a short narrow bed with the rear fenders standing outside it and a step behind the cab.
// Its size (the sixth-generation F-series, 1973-79, regular cab on the 117 in wheelbase with the 6.5 ft Flareside box):
// 4.83 m long, 2.01 wide over the front fenders, 1.83 high, the axles 2.97 m apart (0.80 m of front overhang, 1.06 at
// the back), a 1.64 m track, 15 in tires about 76 cm tall. The look: a flat hood flush with the fender tops, a wide
// chrome-framed grille with round headlamps in square bezels at its ends, a plain chrome channel bumper, slab sides
// with a crease along the shoulder, the upright cab with vent windows and a wide back window, and behind it the narrow
// bed with pontoon fenders bolted to its sides, a step plate between cab and fender, the tail lamps on the fenders' backs
CARS.f15077 = rosterCar('f15077', {
  fuel: 'carb',   // carbureted: no rev limiter
  short: 'F-150 Stepside', year: 1977, drive: 'rear', mass: 1950, r: 0.38, fd: 3.5, gears: [6.69, 3.34, 1.66, 1.0], rev: 8.26, gate: 'p4',
  hp: 163, hpRpm: 3800, peakTq: 362, tqPeak: 2200, idle: 650, redline: 4200, gaugeMax: 5000, wb: 2.97, front: 0.56, cyl: 8, inertia: 2.5,
  grip: [0.78, 0.78], eyeH: 1.55, eyeHor: 0.47, paint: '#7a5a3a', cgH: 0.8, dragMul: 1.3, lowFrac: 0.78, idleTq: 0.35,
  engine: '351M V8: 163 hp at 3,800 rpm, 362 Nm at 2,200 rpm', note: 'A stump-pulling first gear and torque everywhere. It steers like a boat',
  blurb: 'A 1977 Ford F-150 Stepside: the 351 V8, a four-speed with a granny first, and fenders you could sit on. Built when trucks were trucks.',
  dims: {len: 4.83, wid: 2.01, hgt: 1.83},
  shape: {track: 0.82, tw: 0.115, hub: '#c9c9c4', axles: [-1.485, 1.485], parts: parts(
    // The face: the chrome channel bumper (a middle and two ends) on its brackets over the splash pan, the painted valance
    // under the grille split three ways, the fenders' square front corners
    full('c', 2.185, 2.285, 0.55, 0.5, 0.7), sym('c', 2.175, 2.275, 0.55, 0.97, 0.5, 0.7), full('k', 2.04, 2.2, 0.8, 0.4, 0.5),
    nose(1.94, 2.17, 1.005, 0.55, 0.76, 0.74), sym('p', 1.94, 2.17, 0.74, 1.005, 0.76, 1.15),
    // The grille: the black opening in its chrome frame, two rows of openings, the round headlamps in square chrome bezels
    // at its ends, the rectangular parking lamps in the outer lower openings, a plain chrome bar on the hood's lip
    full('p', 1.94, 2.15, 0.74, 0.76, 1.1), full('k', 2.15, 2.165, 0.74, 0.76, 1.08),
    full('c', 2.165, 2.172, 0.74, 1.06, 1.08), full('c', 2.165, 2.172, 0.74, 0.76, 0.78), sym('c', 2.165, 2.172, 0.72, 0.74, 0.78, 1.06),
    full('c', 2.165, 2.17, 0.47, 0.905, 0.925), full('c', 2.165, 2.17, 0.01, 0.78, 1.06), sym('c', 2.165, 2.17, 0.225, 0.245, 0.78, 1.06),
    sym('c', 2.165, 2.172, 0.47, 0.72, 0.8, 1.04), sym('hl', 2.172, 2.18, 0.505, 0.685, 0.83, 1.01), sym('hl', 2.172, 2.178, 0.535, 0.655, 0.815, 1.025),
    sym('am', 2.165, 2.174, 0.27, 0.44, 0.8, 0.88),
    full('c', 2.17, 2.178, 0.12, 1.12, 1.15),
    sym('am', 1.98, 2.1, 1.005, 1.01, 0.96, 1.01),                                                         // the front side markers
    // The flat hood a little proud of the fender tops, the black cowl vent behind it
    full('p', 1.0, 2.17, 0.74, 1.1, 1.17), full('k', 0.95, 1.0, 0.9, 1.17, 1.205),
    // The front fenders over the flat-topped arches (their corners stepped), the black wheel wells
    sym('p', 0.95, 1.94, 0.74, 1.005, 0.88, 1.15), sym('p', 1.86, 1.94, 0.74, 1.005, 0.8, 0.88), sym('p', 1.03, 1.11, 0.74, 1.005, 0.8, 0.88),
    sym('p', 0.95, 1.03, 0.74, 1.005, 0.52, 0.88), full('k', 1.03, 1.94, 0.7, 0.42, 0.88),
    // The crease along the shoulder, from the fender's front to the back of the cab
    sym('p', 0.95, 2.17, 1.005, 1.011, 1.04, 1.075), sym('p', -0.45, 0.95, 1.0, 1.006, 1.04, 1.075),
    // The cab up to the window line, the rocker under it, the door shut lines and the chrome push-button handles
    full('p', -0.45, 0.95, 1.0, 0.56, 1.22), sym('p', -0.45, 0.95, 0.9, 0.98, 0.5, 0.56),
    sym('k', 0.86, 0.866, 1.0, 1.004, 0.58, 1.215), sym('k', -0.3, -0.294, 1.0, 1.004, 0.58, 1.215),
    sym('c', -0.22, -0.08, 1.0, 1.008, 1.12, 1.15),
    // The greenhouse, a little narrower toward the top: the windshield raked back in three steps, the roof with its drip
    // rails, the A-pillars, the cab's back corners behind the door glass, the vent window posts, the back wall and its
    // wide window
    full('g', -0.42, 0.94, 0.955, 1.22, 1.4), full('g', -0.42, 0.83, 0.935, 1.4, 1.58), full('g', -0.42, 0.72, 0.915, 1.58, 1.75),
    full('r', -0.45, 0.7, 0.92, 1.75, 1.8), full('r', -0.4, 0.62, 0.86, 1.8, 1.83), sym('rk', -0.45, 0.72, 0.92, 0.932, 1.74, 1.77),
    sym('r', 0.88, 0.95, 0.9, 0.96, 1.22, 1.4), sym('r', 0.77, 0.84, 0.88, 0.94, 1.4, 1.58), sym('r', 0.66, 0.73, 0.86, 0.92, 1.58, 1.75),
    sym('r', -0.45, -0.17, 0.9, 0.96, 1.22, 1.4), sym('r', -0.45, -0.17, 0.88, 0.94, 1.4, 1.58), sym('r', -0.45, -0.17, 0.86, 0.92, 1.58, 1.75),
    sym('c', 0.6, 0.615, 0.95, 0.96, 1.22, 1.4), sym('c', 0.6, 0.615, 0.93, 0.94, 1.4, 1.56),
    full('r', -0.45, -0.42, 0.9, 1.22, 1.75), full('g', -0.456, -0.45, 0.62, 1.3, 1.62),
    // The chrome mirrors on their arms
    sym('c', 0.78, 0.8, 0.96, 1.06, 1.3, 1.33), sym('c', 0.76, 0.82, 1.06, 1.16, 1.26, 1.44),
    // The narrow Flareside box: its floor, sides, front wall, rolled rail tops, corner posts and the tailgate between them
    full('bf', -2.42, -0.52, 0.64, 0.78, 0.86), sym('p', -2.45, -0.5, 0.64, 0.69, 0.78, 1.18), full('p', -0.55, -0.5, 0.64, 0.78, 1.18),
    sym('p', -2.45, -0.5, 0.62, 0.7, 1.18, 1.2), sym('p', -2.46, -2.4, 0.62, 0.7, 0.78, 1.2), full('p', -2.45, -2.42, 0.62, 0.8, 1.16),
    sym('k', -0.66, -0.6, 0.64, 0.68, 1.2, 1.205), sym('k', -2.36, -2.3, 0.64, 0.68, 1.2, 1.205),               // stake pockets
    // The pontoon rear fenders bolted to the box's sides, rising over the tires (stepped crown, shoulders and skirts), the
    // black wheel wells inside them, the step plates between cab and fender
    sym('p', -1.86, -1.11, 0.69, 1.0, 0.94, 1.0), sym('p', -2.04, -0.93, 0.69, 1.0, 0.86, 0.94),
    sym('p', -2.13, -1.89, 0.69, 1.0, 0.6, 0.86), sym('p', -1.08, -0.86, 0.69, 1.0, 0.6, 0.86),
    full('k', -1.92, -1.05, 0.68, 0.44, 0.78), sym('k', -0.88, -0.45, 0.69, 0.97, 0.56, 0.6),
    // The tail: the lamps on the fenders' backs, red reflectors on their sides, the plate under the tailgate, the chrome
    // channel bumper, the tailpipe out under the right side
    sym('tl', -2.142, -2.13, 0.76, 0.94, 0.64, 0.84), sym('tr', -2.1, -2.0, 1.0, 1.004, 0.74, 0.78),
    full('w', -2.456, -2.45, 0.152, 0.72, 0.87), full('c', -2.545, -2.47, 0.9, 0.52, 0.7),
    [['c', -2.4, -2.1, 0.55, 0.61, 0.34, 0.4]],
    // Underneath: the frame rails, the rear axle's differential, the spare slung under the back of the box
    sym('k', -2.42, 2.04, 0.42, 0.5, 0.46, 0.6), full('k', -1.6, -1.37, 0.16, 0.2, 0.46), full('k', -2.38, -1.94, 0.24, 0.5, 0.64))},
  ix: {dash: '#2b2a28', trim: '#3a3632', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true, long: true},
  // The smooth body: one slab-sided loft with a blunt square nose, the hood a step under the cab's window line, the
  // upright cab with its back window, then the narrow open box (narrowed behind the fenders) with the pontoon fenders
  // standing out from its sides as a lower shoulder (out to full width up to the fender line, stepping in above it)
  // and dipping to a step plate in front; a flat-topped arch in front. The grille, lamps and plate are thin plates on
  // the flat face and tail; bumpers, mirrors and the tailpipe are parts; steel wheels with chrome caps.
  smooth: {
    W: 1.005, nose: [2.08, 2.17, 6], tail: [-2.4, -2.46, 8], arch: [[0.43, 0.43], [0.47, 0.41]], track: 0.82, bulge: 0.01, rb: 0.04,
    wv: [[-2.46, 0.69], [-2.18, 0.69], [-2.14, 1]],
    fender: {z: [[-2.14, 0.86], [-2.02, 0.93], [-1.8, 0.99], [-1.485, 1.01], [-1.17, 0.99], [-0.97, 0.93], [-0.9, 0.7], [-0.86, 0.6]],
      in: [[-2.18, 0], [-2.14, 0.31], [-0.51, 0.31], [-0.46, 0]]},
    zs: [[-2.46, 1.2], [-0.52, 1.2], [-0.46, 1.22], [0.95, 1.22], [1.0, 1.168], [2.12, 1.168], [2.17, 1.14]],
    zb: [[-2.46, 0.8], [-2.18, 0.8], [-2.13, 0.6], [-0.9, 0.6], [-0.86, 0.56], [-0.5, 0.56], [-0.45, 0.5], [0.95, 0.5], [1.03, 0.52], [2.0, 0.55], [2.17, 0.56]],
    cr: [[1.0, 0], [1.15, 0.006], [2.0, 0.006], [2.17, 0]],
    rt: [[-2.46, 0.02], [-0.52, 0.02], [-0.46, 0.04], [0.95, 0.04], [1.0, 0.03], [2.17, 0.03]],
    open: [{u: [-2.42, -0.54], floor: 0.86, wall: 0.05}],
    gh: {zr: [[-0.45, 1.775], [-0.4, 1.815], [-0.3, 1.83], [0.56, 1.83], [0.66, 1.8], [0.72, 1.74], [0.93, 1.25], [0.95, 1.222]],
      Wb: 0.955, Wt: 0.88, ws: [0.72, 0.69], side: [0.92, -0.17, 0, 1.25], pillars: [[0.6, 0.615, 'chrome']],
      back: {win: [1.3, 1.62], inset: 0.27}},
    decals: [
      ['side', 0.95, 2.15, 1.07, 1.077, 'seam'], ['side', -0.45, 0.95, 1.07, 1.077, 'seam'],                   // the shoulder crease
      ['side', 0.86, 0.866, 0.56, 1.215, 'seam'], ['side', -0.3, -0.294, 0.56, 1.215, 'seam'],                 // door shut lines
      ['side', -0.22, -0.08, 1.12, 1.15, 'chrome', {off: 0.004}],                                             // door handles
      ['side', 1.98, 2.1, 0.96, 1.01, 'amber'], ['side', -2.1, -2.0, 0.74, 0.78, 'red'],                       // marker and reflector
      ['side', -0.5, -0.46, 0.56, 1.2, 'seam'],                                                               // the gap between cab and box
      ['top', 0.96, 1.01, -0.88, 0.88, 'trim'], ['top', 1.02, 2.15, 0.738, 0.745, 'seam']],                   // the cowl, hood shut lines
    parts: [
      ['round', 2.185, 2.285, -0.97, 0.97, 0.5, 0.7, 'chrome', {rr: 0.02}], ['box', 2.04, 2.2, -0.8, 0.8, 0.4, 0.5, 'under'],
      // The grille, its chrome frame and bars, the headlamps in their square bezels, the parking lamps, the bar on the lip
      ['box', 2.164, 2.174, -0.74, 0.74, 0.76, 1.08, 'trim'],
      ['box', 2.172, 2.179, -0.74, 0.74, 1.06, 1.08, 'chrome'], ['box', 2.172, 2.179, -0.74, 0.74, 0.76, 0.78, 'chrome'],
      ['box', 2.172, 2.179, 0.72, 0.74, 0.78, 1.06, 'chrome'], ['box', 2.172, 2.177, -0.47, 0.47, 0.905, 0.925, 'chrome'],
      ['box', 2.172, 2.177, -0.01, 0.01, 0.78, 1.06, 'chrome'], ['box', 2.172, 2.177, 0.225, 0.245, 0.78, 1.06, 'chrome'],
      ['box', 2.172, 2.179, 0.47, 0.72, 0.8, 1.04, 'chrome'], ['cyl', 2.176, 2.186, 0.505, 0.685, 0.83, 1.01, 'lens', {axis: 'u', lens: 1}],
      ['box', 2.172, 2.18, 0.27, 0.44, 0.8, 0.88, 'amber'], ['box', 2.166, 2.176, -0.12, 0.12, 1.095, 1.125, 'chrome'],
      ['box', 0.78, 0.8, 0.95, 1.06, 1.3, 1.33, 'chrome'], ['round', 0.76, 0.82, 1.06, 1.16, 1.26, 1.44, 'chrome', {rr: 0.02}],   // mirrors
      ['box', 0.94, 0.96, 0.1, 0.55, 1.225, 1.235, 'trim'],                                                   // the wipers
      // The tail: the lamps on the fenders' backs, the plate, the bumper, the tailpipe
      ['box', -2.155, -2.135, 0.76, 0.94, 0.64, 0.84, 'red'], ['box', -2.47, -2.456, -0.152, 0.152, 0.72, 0.87, 'plate'],
      ['round', -2.545, -2.47, -0.9, 0.9, 0.52, 0.7, 'chrome', {rr: 0.02}],
      ['cyl', -2.4, -2.1, 0.55, 0.61, 0.34, 0.4, 'chrome', {axis: 'u', one: true}],
      // Underneath: the frame rails, the differential, the spare under the box
      ['box', -2.42, 2.04, 0.42, 0.5, 0.46, 0.6, 'under'], ['round', -1.6, -1.37, -0.16, 0.16, 0.2, 0.46, 'under', {rr: 0.05}],
      ['cyl', -2.38, -1.94, -0.24, 0.24, 0.5, 0.64, 'tire', {axis: 'z'}]],
    wheel: {style: 'steel', hub: '#c9c9c4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (and the back window)
CARS.f15077.cab3d = {parts: CARS.f15077.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.42, 0.94, -0.955, 0.955, 1.22, 1.75], ['g', -0.456, -0.45, -0.62, 0.62, 1.3, 1.62]])};
