// The 2003-2005 Lincoln Aviator (here a 2004 with all-wheel drive): the Explorer's luxury cousin, with the Mustang
// Mach 1's 32-valve DOHC 4.6 V8 (302 hp), a satin waterfall grille, wood and leather, full-time AWD sending about 35%
// forward, and a five-speed automatic (no manual was offered). 4.91 m long (0.93 m ahead of the front axle, 1.09
// behind the rear), 1.90 wide, 1.84 high with the rails, axles 2.89 m apart, 1.57 m track, independent suspension all
// round, 245/65R17 tires on seven-spoke wheels. The face: the tall grille of chrome uprights, quad lamps in one clear
// housing either side, round fog lamps low in the body-color bumper; at the back tall tail lamps up the D-pillars and a
// satin bar across the liftgate. The gears below are the Mach 1's TR-3650 five-speed, which Bill can graft in.
CARS.aviator04 = rosterCar('aviator04', {
  short: 'Aviator', year: 2004, drive: 'awd', awdFront: 0.35, mass: 2250, r: 0.375, fd: 3.73, gears: [3.38, 2.0, 1.32, 1.0, 0.67], rev: 3.53,
  hp: 302, hpRpm: 5750, peakTq: 407, tqPeak: 3250, idle: 650, redline: 6000, gaugeMax: 7000, wb: 2.89, front: 0.52, cyl: 8, inertia: 3.2,
  grip: [0.863, 0.863], eyeH: 1.4, eyeHor: 0.47, paint: '#2e4a3c', cgH: 0.78, dragMul: 1.3, lowFrac: 0.72, idleTq: 0.38, stallRpm: 2200,
  dims: {len: 4.91, wid: 1.9, hgt: 1.84},
  engine: '4.6 DOHC 32-valve V8: 302 hp at 5,750 rpm, 407 Nm at 3,250 rpm', note: 'No clutch: R, N, D and it shifts itself. Heavy and plush, with a proper V8 under the hood. Bill can graft in a Mach 1 five-speed',
  blurb: 'A 2004 Lincoln Aviator: the Explorer in a tuxedo, with the Mach 1\'s 32-valve V8, a satin waterfall grille, wood and leather, all-wheel drive and a five-speed automatic.',
  shape: {track: 0.785, tw: 0.1225, axles: [-1.445, 1.445], hub: '#d0d2ce', parts: parts(
    // Underneath: the front differential and its control arms, the frame, gearbox and transfer case, driveshaft and
    // tank, the independent rear's differential and arms, the spare under the back
    full('k', 1.33, 1.57, 0.2, 0.26, 0.46), full('k', 1.0, 2.0, 0.5, 0.44, 0.5),
    sym('k', -2.4, 2.15, 0.4, 0.48, 0.46, 0.56), full('k', -0.4, 0.62, 0.24, 0.34, 0.54), full('k', -1.35, 1.3, 0.06, 0.36, 0.44),
    full('k', -1.15, -0.45, 0.38, 0.4, 0.54), full('k', -1.57, -1.33, 0.2, 0.26, 0.48),
    full('k', -2.4, -1.72, 0.37, 0.34, 0.52),
    // The face: the header round the lamps; the waterfall grille standing proud, chrome uprights on black in a heavy
    // chrome surround, a plain badge on top; quad lamps in a black housing either side and the corner lamps wrapping round
    nose(2.2, 2.29, 0.935, 0.8, 1.1, 0.4),
    full('k', 2.29, 2.33, 0.37, 0.8, 1.06), full('c', 2.29, 2.345, 0.4, 1.06, 1.1), full('c', 2.29, 2.345, 0.4, 0.77, 0.8),
    sym('c', 2.29, 2.345, 0.37, 0.4, 0.77, 1.1),
    sym('c', 2.33, 2.336, 0.04, 0.065, 0.8, 1.06), sym('c', 2.33, 2.336, 0.145, 0.17, 0.8, 1.06), sym('c', 2.33, 2.336, 0.25, 0.275, 0.8, 1.06),
    full('c', 2.336, 2.36, 0.06, 0.96, 1.04),
    sym('k', 2.28, 2.305, 0.41, 0.9, 0.84, 1.08), sym('hl', 2.29, 2.315, 0.45, 0.6, 0.88, 1.04), sym('hl', 2.285, 2.31, 0.62, 0.77, 0.88, 1.04),
    sym('am', 2.12, 2.285, 0.88, 0.942, 0.88, 1.0),
    // The body-color bumper with its bright strip, the black intake and the round fog lamps in it, the lip below
    full('p', 2.18, 2.37, 0.92, 0.6, 0.8), full('c', 2.37, 2.378, 0.6, 0.7, 0.72), full('p', 2.2, 2.36, 0.88, 0.32, 0.6),
    full('k', 2.36, 2.365, 0.45, 0.45, 0.56), sym('hlt', 2.358, 2.368, 0.58, 0.72, 0.5, 0.58), full('k', 2.16, 2.32, 0.76, 0.29, 0.319),
    // The hood between the fender tops with its raised middle, the cowl and its vent at the windshield
    sym('p', 0.74, 2.2, 0.45, 0.935, 0.86, 1.11), full('p', 0.74, 2.2, 0.45, 0.86, 1.1), full('p', 0.76, 1.6, 0.86, 1.11, 1.16),
    full('p', 1.6, 2.29, 0.86, 1.1, 1.13), full('p', 0.8, 2.2, 0.39, 1.13, 1.175), full('p', 0.62, 0.78, 0.88, 1.14, 1.2),
    full('k', 0.66, 0.76, 0.8, 1.2, 1.212),
    // The fenders ahead of the front opening and behind it
    full('p', 1.925, 2.2, 0.935, 0.44, 0.9), full('p', 0.74, 0.965, 0.935, 0.45, 0.9),
    // A body-color lip round each opening (to 1.90 m) and the black wheel wells
    sym('p', 0.955, 1.935, 0.935, 0.95, 0.84, 0.9), sym('p', 1.905, 1.935, 0.935, 0.95, 0.5, 0.84), sym('p', 0.955, 0.985, 0.935, 0.95, 0.46, 0.84),
    full('k', 0.985, 1.905, 0.64, 0.46, 0.86),
    sym('p', -1.935, -0.955, 0.935, 0.95, 0.84, 0.9), sym('p', -1.935, -1.905, 0.935, 0.95, 0.5, 0.84), sym('p', -0.985, -0.955, 0.935, 0.95, 0.46, 0.84),
    full('k', -1.905, -0.985, 0.64, 0.46, 0.86),
    // The four-door body to the window line: under the doors, over the rear opening and behind it; the bright strip low
    // on the doors and the chrome along the window line, the running boards with their bright tops, chrome door
    // handles, body-color mirrors on the door corners
    full('p', -0.965, 0.74, 0.935, 0.45, 1.2), full('p', -1.925, -0.965, 0.935, 0.86, 1.2), full('p', -2.49, -1.925, 0.935, 0.52, 1.2),
    sym('c', -0.95, 0.95, 0.935, 0.942, 0.58, 0.61), sym('c', 1.935, 2.18, 0.935, 0.942, 0.58, 0.61), sym('c', -2.46, -1.935, 0.935, 0.942, 0.58, 0.61),
    sym('c', -2.18, 0.72, 0.9, 0.937, 1.19, 1.205),
    sym('k', -0.94, 0.94, 0.7, 0.92, 0.335, 0.375), sym('c', -0.9, 0.9, 0.74, 0.9, 0.375, 0.38),
    sym('c', -0.1, 0.04, 0.935, 0.945, 1.1, 1.13), sym('c', -1.0, -0.86, 0.935, 0.945, 1.1, 1.13),
    sym('p', 0.55, 0.7, 0.9, 1.07, 1.22, 1.4),
    // The liftgate's lower panel with the plate in its recess, the satin bar across it, tall tail lamps up the
    // D-pillars with the reversing lamps in them, the body-color bumper with its black step pad and valance, reflectors
    // and the tailpipe
    full('p', -2.5, -2.49, 0.68, 0.62, 1.2), full('k', -2.503, -2.5, 0.19, 0.8, 0.98), full('w', -2.508, -2.503, 0.15, 0.82, 0.96),
    full('c', -2.508, -2.5, 0.64, 1.12, 1.2),
    sym('tl', -2.51, -2.47, 0.68, 0.935, 1.08, 1.5), sym('w', -2.51, -2.47, 0.68, 0.935, 0.98, 1.08), sym('tl', -2.51, -2.47, 0.68, 0.935, 0.8, 0.98),
    full('p', -2.535, -2.42, 0.93, 0.45, 0.72), full('k', -2.54, -2.42, 0.4, 0.72, 0.73), full('k', -2.53, -2.4, 0.85, 0.4, 0.45),
    [['c', -2.54, -2.3, -0.62, -0.54, 0.34, 0.42]],
    // The greenhouse: the windshield raked back in steps between body-color A-pillars, the glass of both doors and the
    // rear quarter windows behind black B- and C-pillars, the wide painted D-pillars, the roof and its satin rails
    full('g', -2.42, 0.74, 0.9, 1.2, 1.34), full('g', -2.42, 0.54, 0.885, 1.34, 1.48), full('g', -2.42, 0.34, 0.87, 1.48, 1.62),
    full('g', -2.42, 0.14, 0.855, 1.62, 1.74),
    sym('r', 0.66, 0.74, 0.885, 0.91, 1.2, 1.34), sym('r', 0.46, 0.54, 0.87, 0.895, 1.34, 1.48), sym('r', 0.26, 0.34, 0.855, 0.88, 1.48, 1.62),
    sym('r', 0.06, 0.14, 0.84, 0.865, 1.62, 1.74),
    sym('rk', -0.2, -0.1, 0.85, 0.91, 1.2, 1.74), sym('rk', -1.14, -1.04, 0.85, 0.91, 1.2, 1.74), sym('r', -2.49, -2.18, 0.84, 0.92, 1.2, 1.74),
    full('r', -2.49, 0.16, 0.86, 1.74, 1.785),
    sym('c', -2.2, -0.15, 0.62, 0.68, 1.785, 1.84),
    // The liftgate's flip-up glass in its frame
    sym('r', -2.5, -2.42, 0.62, 0.84, 1.2, 1.74), full('r', -2.5, -2.42, 0.62, 1.69, 1.74), full('r', -2.5, -2.42, 0.62, 1.2, 1.3),
    full('g', -2.505, -2.5, 0.62, 1.3, 1.69))},
  ix: {dash: '#2b2622', trim: '#5a3d28', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true, long: true},
  // The smooth body: a tall, smooth-sided wagon, a firm shoulder, body-color lips round the openings, a blunt nose under
  // a flat hood, the raked windshield, a long flat roof and the upright liftgate; lamps, seams, the bright strips and
  // chrome handles as patches; the grille standing proud with its uprights, bumpers, the tail lamps up the D-pillars,
  // the satin bar, mirrors, running boards, rails and the underbody as parts; seven-spoke wheels
  smooth: {
    W: 0.95, nose: [2.12, 2.29, 4], tail: [-2.44, -2.5, 5], arch: [0.48, 0.38], track: 0.785,
    wv: [[-2.5, 0.984], [-1.99, 0.984], [-1.94, 1], [-0.95, 1], [-0.9, 0.984], [0.9, 0.984], [0.95, 1], [1.94, 1], [1.99, 0.984], [2.29, 0.984]],
    fender: {z: 0.9, in: [[-1.99, 0], [-1.94, 0.015], [-0.95, 0.015], [-0.9, 0], [0.9, 0], [0.95, 0.015], [1.94, 0.015], [1.99, 0]]},
    zs: [[-2.5, 1.18], [-2.44, 1.2], [0.66, 1.2], [0.74, 1.18], [0.84, 1.13], [1.6, 1.115], [2.15, 1.1], [2.26, 1.08], [2.29, 1.05]],
    cr: [[-2.5, 0], [-2.4, 0.008], [0.66, 0.008], [0.84, 0.03], [2.0, 0.03], [2.29, 0]],
    zb: [[-2.5, 0.72], [-2.42, 0.52], [-0.98, 0.52], [-0.92, 0.45], [0.92, 0.45], [0.98, 0.47], [1.95, 0.45], [2.2, 0.46], [2.29, 0.62]],
    rt: [[-2.5, 0.06], [0.66, 0.06], [0.84, 0.08], [2.29, 0.08]], rb: 0.05, bulge: 0.015,
    gh: {
      zr: [[-2.47, 1.77], [-2.42, 1.785], [-0.1, 1.785], [0.0, 1.775], [0.1, 1.74], [0.4, 1.5], [0.74, 1.21]],
      Wb: 0.9, Wt: [[-2.47, 0.84], [-0.1, 0.85], [0.4, 0.83], [0.74, 0.83]],
      ws: [0.12, 0.09], side: [0.7, -2.18, 0, 1.25], pillars: [[-0.2, -0.1, 'trim'], [-1.14, -1.04, 'trim']],
      back: {win: [1.3, 1.69], inset: 0.22}, belt: 0.8, edge: 1},
    decals: [
      // The face: quad lamps in a black housing either side of the grille, a clear outer lens and the amber corner lamps
      // wrapping round
      ['nose', 0.41, 0.9, 0.84, 1.08, 'trim'], ['nose', 0.45, 0.6, 0.88, 1.04, 'lens', {lens: 1, off: 0.006}], ['nose', 0.62, 0.77, 0.88, 1.04, 'lens', {lens: 1, off: 0.006}],
      ['nose', 0.78, 0.89, 0.88, 1.04, 'clear', {off: 0.005}], ['nose', 0.9, 1.08, 0.88, 1.0, 'amber'],
      // The bright strip low along the sides, the chrome along the window line, door shut lines (the rear door's steps
      // round the opening), chrome handles, the cowl, the hood's back edge and the creases beside its raised middle
      ['side', -1.0, 1.0, 0.58, 0.61, 'chrome', {off: 0.004}], ['side', 1.89, 2.18, 0.58, 0.61, 'chrome', {off: 0.004}], ['side', -2.46, -1.89, 0.58, 0.61, 'chrome', {off: 0.004}],
      ['side', -2.18, 0.72, 1.18, 1.195, 'chrome', {off: 0.004}],
      ['side', 0.72, 0.726, 0.47, 1.17, 'seam'], ['side', -0.14, -0.134, 0.47, 1.17, 'seam'], ['side', -0.17, -0.164, 0.47, 1.17, 'seam'],
      ['side', -1.08, -1.074, 0.88, 1.17, 'seam'], ['side', -1.0, -0.994, 0.47, 0.88, 'seam'],
      ['side', -0.1, 0.04, 1.1, 1.13, 'chrome', {off: 0.005}], ['side', -1.0, -0.86, 1.1, 1.13, 'chrome', {off: 0.005}],
      ['top', 0.78, 0.8, -0.84, 0.84, 'seam'], ['top', 0.66, 0.78, -0.8, 0.8, 'trim'], ['top', 0.84, 2.2, 0.39, 0.4, 'seam'],
      // The back: the tail lamps' lower halves with the reversing lamps in them, the liftgate's edges
      ['tail', 0.68, 1.0, 1.08, 1.19, 'red'], ['tail', 0.68, 1.0, 0.98, 1.08, 'clear'], ['tail', 0.68, 1.0, 0.8, 0.98, 'red'],
      ['tail', 0.64, 0.66, 0.68, 1.19, 'seam']],
    parts: [
      // The waterfall grille standing proud: black behind chrome uprights in a heavy chrome surround, the badge on top
      ['box', 2.28, 2.33, -0.37, 0.37, 0.8, 1.06, 'trim', {one: true}], ['box', 2.28, 2.345, -0.4, 0.4, 1.06, 1.1, 'chrome', {one: true}],
      ['box', 2.28, 2.345, -0.4, 0.4, 0.77, 0.8, 'chrome', {one: true}], ['box', 2.28, 2.345, 0.37, 0.4, 0.77, 1.1, 'chrome'],
      ['box', 2.33, 2.336, 0.04, 0.065, 0.8, 1.06, 'chrome'], ['box', 2.33, 2.336, 0.145, 0.17, 0.8, 1.06, 'chrome'], ['box', 2.33, 2.336, 0.25, 0.275, 0.8, 1.06, 'chrome'],
      ['box', 2.336, 2.36, -0.06, 0.06, 0.96, 1.04, 'chrome', {one: true}],
      // The front bumper: one body-color fascia with the bright strip across it, the black intake and round fog lamps
      // low in it, the lip under it
      ['round', 2.18, 2.37, -0.92, 0.92, 0.32, 0.8, 'paint', {rr: 0.05}], ['box', 2.364, 2.38, -0.6, 0.6, 0.7, 0.72, 'chrome', {one: true}],
      ['box', 2.364, 2.377, -0.45, 0.45, 0.45, 0.56, 'trim', {one: true}], ['cyl', 2.36, 2.38, 0.58, 0.72, 0.5, 0.58, 'clear', {axis: 'u'}],
      ['round', 2.16, 2.32, -0.76, 0.76, 0.29, 0.33, 'trim', {rr: 0.015}],
      // The rear bumper with its black step pad and valance, reflectors; the plate, the satin bar across the liftgate
      // and the tail lamps' upper halves climbing the D-pillars
      ['round', -2.535, -2.42, -0.93, 0.93, 0.45, 0.72, 'paint', {rr: 0.04}], ['box', -2.54, -2.42, -0.4, 0.4, 0.72, 0.73, 'rubber', {one: true}],
      ['box', -2.53, -2.4, -0.85, 0.85, 0.4, 0.45, 'trim', {one: true}], ['box', -2.54, -2.53, 0.66, 0.84, 0.58, 0.62, 'dred'],
      ['box', -2.508, -2.49, -0.15, 0.15, 0.82, 0.96, 'plate', {one: true}], ['box', -2.508, -2.49, -0.64, 0.64, 1.12, 1.2, 'chrome', {one: true}],
      ['round', -2.51, -2.46, 0.7, 0.88, 1.19, 1.5, 'red', {rr: 0.01}],
      // Body-color mirrors, the running boards with bright tops, the satin roof rails
      ['round', 0.55, 0.7, 0.9, 1.07, 1.22, 1.4, 'paint', {rr: 0.035}],
      ['round', -0.94, 0.94, 0.7, 0.92, 0.335, 0.375, 'trim', {rr: 0.015}], ['box', -0.9, 0.9, 0.74, 0.9, 0.375, 0.38, 'chrome'],
      ['round', -2.2, -0.15, 0.62, 0.68, 1.775, 1.84, 'chrome', {rr: 0.015}],
      // Underneath: the frame, the front differential, gearbox and transfer case, tank, the independent rear's
      // differential, the spare and the tailpipe
      ['box', -2.4, 2.15, 0.4, 0.48, 0.46, 0.56, 'under'], ['round', 1.33, 1.57, -0.2, 0.26, 0.26, 0.46, 'under', {rr: 0.06, one: true}],
      ['box', -0.4, 0.62, -0.24, 0.24, 0.34, 0.54, 'under', {one: true}], ['box', -1.15, -0.45, -0.38, 0.38, 0.4, 0.54, 'under', {one: true}],
      ['round', -1.57, -1.33, -0.2, 0.26, 0.28, 0.48, 'under', {rr: 0.06, one: true}], ['cyl', -1.5, -1.4, -0.64, 0.64, 0.33, 0.41, 'under', {axis: 'v', one: true}],
      ['cyl', -2.4, -1.72, -0.37, 0.37, 0.34, 0.52, 'tire', {axis: 'z', one: true}],
      ['cyl', -2.54, -2.3, -0.62, -0.54, 0.34, 0.42, 'chrome', {axis: 'u'}]],
    wheel: {style: 'alloy', spokes: 7, hub: '#d0d2ce'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.aviator04.cab3d = {parts: CARS.aviator04.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.42, 0.74, -0.9, 0.9, 1.2, 1.74]])};
