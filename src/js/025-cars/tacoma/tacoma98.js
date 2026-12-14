// The 1998 Toyota Tacoma Xtracab 4x4 V6 (first generation, 1995-2004; the 1998-2000 face): the 5VZ-FE 3.4 V6 (24-valve
// twin cam, 190 hp at 4,800 rpm, 298 Nm at 3,600), the R150F five-speed (3.83, 2.062, 1.436, 1.0, 0.838, reverse 4.22)
// and 4.10 axles. A part-time transfer case (2H, 4H and 4L, low range 2.566) on the special-ability key (CFG.partTime),
// independent front suspension, leaf springs at the back. The extended cab with its small quarter window behind the
// door, the six-foot-two bed. 5.16 m long, 1.69 wide, 1.72 high, 3.10 m between the axles, about 1.45 m track, on
// P265/75R15 tires (30.6 inches). Around 1,630 kg. The 4.10 gears and low range make it a fine crawler in stock form,
// and the 3.4 is the engine everybody swaps into the older Pickup.
defineCar('tacoma98', {
  car: {
    short: 'Tacoma V6 4x4', year: 1998, drive: 'rear', partTime: true, lowRange: 2.566, mass: 1630, r: 0.39, fd: 4.1,
    gears: [3.83, 2.062, 1.436, 1.0, 0.838], rev: 4.22, tank: 60,
    hp: 190, hpRpm: 4800, peakTq: 298, tqPeak: 3600, idle: 700, redline: 5200, gaugeMax: 7000, wb: 3.096, front: 0.57, cyl: 6, inertia: 3, lowFrac: 0.72, idleTq: 0.35,
    grip: [0.81, 0.81], eyeH: 1.55, eyeHor: 0.47, paint: '#2e5a4a', cgH: 0.78, dragMul: 1.4, offGrip: 0.72, offDrag: 0.85, travel: [0.2, 0.24], leafHop: true,
    engine: '5VZ-FE 3.4 V6: 190 hp at 4,800 rpm, 298 Nm at 3,600 rpm',
    note: 'Part-time four-wheel drive: press {k:h} for 2H, 4H and 4L. Strong, simple and it never quits',
    blurb: 'A 1998 Toyota Tacoma Xtracab 4x4: the 3.4 V6, a five-speed, 4.10 gears and a transfer case with a real low range. Press {k:h} to lock in the front axle. The little truck that made the Tacoma legend.',
    dims: {len: 5.159, wid: 1.689, hgt: 1.72},
    // The Realistic body: a slab-sided truck, square in plan with small round corners, flat sides with a little bulge.
    // The shoulder runs level along the bed rails (1.21), steps up to the cab's belt (1.24), drops at the cowl and slopes
    // down the long hood to the grille. The open bed between its front wall and the tailgate (the floor rises over the
    // wheel tubs by itself), the arches cut high over the 30.6-inch tires. The cab's greenhouse: the raked windshield,
    // a flat roof, the upright back with the sliding rear window, door glass and the quarter window behind a black
    // B-pillar. Lamps, grille, seams and trim are patches; bumpers, mirrors and the running gear are solid parts
    smooth: {W: 0.845, nose: [2.1, 2.31, 4.5], tail: [-2.6, -2.7, 7], arch: [0.46, 0.465], bulge: 0.02, rb: 0.04,
      zs: [[-2.7, 1.21], [-0.76, 1.21], [-0.7, 1.24], [0.96, 1.24], [1.04, 1.15], [1.62, 1.11], [2.2, 1.075], [2.31, 1.04]],
      cr: [[0.96, 0], [1.06, 0.015], [2.2, 0.015], [2.31, 0]],
      zb: [[-2.7, 0.56], [-2.0, 0.55], [-0.72, 0.53], [1.0, 0.5], [2.1, 0.52], [2.31, 0.6]],
      rt: [[-2.7, 0.03], [-0.76, 0.03], [-0.7, 0.05], [0.96, 0.05], [1.05, 0.06], [2.31, 0.06]],
      open: [{u: [-2.62, -0.8], floor: 0.88, wall: 0.08, mat: 'bed'}],
      gh: {zr: [[-0.675, 1.69], [-0.6, 1.715], [-0.3, 1.72], [0.3, 1.715], [0.5, 1.69], [0.62, 1.6], [0.8, 1.42], [0.99, 1.21]],
        Wb: [[-0.675, 0.8], [0.6, 0.8], [0.99, 0.79]], Wt: [[-0.675, 0.75], [0.4, 0.755], [0.99, 0.77]],
        ws: [0.52, 0.48], side: [0.93, -0.55, 0, 1.24], pillars: [[-0.17, -0.11, 'trim']], back: {win: [1.31, 1.6], inset: 0.25}},
      decals: [
        ['nose', 0.4, 0.64, 0.8, 0.98, 'lens', {lens: 1}], ['nose', 0.64, 0.98, 0.8, 0.98, 'amber'],                // headlamps, corner lamps wrapping round
        ['nose', -0.38, 0.38, 0.74, 1.0, 'chrome'], ['nose', -0.35, 0.35, 0.77, 0.97, 'trim', {off: 0.005}],        // the grille in its chrome surround
        ['nose', -0.36, 0.36, 0.855, 0.885, 'chrome', {off: 0.007}], ['nose', -0.06, 0.06, 0.83, 0.91, 'chrome', {off: 0.009}],   // its bar and badge
        ['side', 0.965, 0.975, 0.56, 1.24, 'seam'], ['side', -0.135, -0.125, 0.56, 1.24, 'seam'],                   // the door's shut lines
        ['side', -0.75, -0.71, 0.58, 1.215, 'trim'], ['side', -0.62, 0.98, 0.51, 0.56, 'trim'],                     // the gap between cab and bed, the rocker molding
        ['side', -0.08, 0.06, 1.1, 1.14, 'trim'], ['side', -2.62, -2.54, 1.0, 1.05, 'red'],                         // door handles, rear side markers
        ['tail', 0.62, 0.86, 0.86, 1.17, 'red'], ['tail', 0.62, 0.86, 0.76, 0.86, 'clear'],              // tail and reversing lamps
        ['tail', -0.12, 0.12, 1.1, 1.15, 'trim'],                                                                   // the tailgate handle
        ['top', 0.96, 1.04, -0.78, 0.78, 'trim'], ['top', 1.04, 2.28, 0.79, 0.797, 'seam'],                         // the cowl, the hood's shut lines
        ['top', -0.95, -0.88, 0.77, 0.83, 'trim'], ['top', -2.55, -2.48, 0.77, 0.83, 'trim']],                     // stake pockets
      parts: [
        ['round', 2.14, 2.368, -0.835, 0.835, 0.5, 0.68, 'chrome', {rr: 0.03}], ['box', 2.36, 2.374, -0.5, 0.5, 0.57, 0.61, 'rubber'],   // the front bumper
        ['round', 2.17, 2.3, -0.7, 0.7, 0.4, 0.52, 'trim', {rr: 0.02}], ['box', 1.95, 2.2, -0.42, 0.42, 0.28, 0.315, 'under'],            // air dam, skid plate
        ['round', 0.78, 0.9, 0.86, 1.04, 1.27, 1.46, 'trim', {rr: 0.03}], ['box', 0.86, 0.96, 0.78, 0.87, 1.24, 1.34, 'trim'],            // mirrors on their sails
        ['round', -2.79, -2.66, 0.2, 0.83, 0.5, 0.66, 'chrome', {rr: 0.02}], ['box', -2.74, -2.66, -0.2, 0.2, 0.5, 0.66, 'chrome'],      // the step bumper
        ['box', -2.79, -2.68, 0.25, 0.6, 0.66, 0.67, 'rubber'], ['box', -2.746, -2.74, -0.16, 0.16, 0.52, 0.645, 'plate'],
        ['box', -0.69, -0.668, -0.12, 0.12, 1.625, 1.665, 'red'],                                                                         // the high stop lamp
        ['cyl', -2.78, -2.5, 0.5, 0.57, 0.4, 0.46, 'chrome', {axis: 'u', one: true}],                                                     // the tailpipe
        ['cyl', -2.55, -1.98, -0.36, 0.36, 0.44, 0.62, 'tire', {axis: 'z'}], ['box', -2.62, 2.05, 0.36, 0.46, 0.45, 0.56, 'under'],      // the spare, the frame
        ['cyl', -1.61, -1.49, -0.57, 0.57, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.68, -1.42, -0.16, 0.16, 0.24, 0.5, 'under', {rr: 0.08}],
        ['round', 1.42, 1.66, -0.16, 0.16, 0.26, 0.46, 'under', {rr: 0.07}], ['cyl', 1.51, 1.59, -0.57, 0.57, 0.36, 0.42, 'under', {axis: 'v'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#b9bab4'}},
    // Its real size: 5.16 m long, 1.69 wide, 1.72 high, axles 3.10 m apart, front overhang 0.82, rear 1.24; 265/75R15s on
    // silver six-spoke alloys. u = 0 at mid-wheelbase: the nose at +2.37 and the rear bumper at -2.79
    shape: {track: 0.72, tw: 0.13, hub: '#b9bab4', axles: [-1.548, 1.548], parts: parts(
      // The face: a steel skid plate low under the nose, the black air dam, the chrome bumper (a middle and two corners
      // wrapping back toward the wheels) with its rubber strip; above it the nose with the wide grille (black, a chrome
      // surround and a chrome bar across with the badge), the square headlamps and the amber corner lamps wrapping round
      full('k', 1.95, 2.2, 0.42, 0.28, 0.315), full('k', 2.17, 2.3, 0.7, 0.4, 0.5),
      full('c', 2.28, 2.368, 0.6, 0.5, 0.68), sym('c', 2.14, 2.34, 0.6, 0.835, 0.5, 0.68), full('k', 2.368, 2.374, 0.5, 0.57, 0.61),
      nose(2.03, 2.3, 0.845, 0.68, 1.04, 0.36),
      full('k', 2.3, 2.322, 0.36, 0.75, 0.99), full('c', 2.322, 2.33, 0.38, 0.97, 1.0), full('c', 2.322, 2.33, 0.38, 0.74, 0.77),
      sym('c', 2.322, 2.33, 0.35, 0.38, 0.74, 1.0), full('c', 2.322, 2.336, 0.35, 0.855, 0.885), full('c', 2.336, 2.346, 0.06, 0.83, 0.91),
      sym('hl', 2.296, 2.33, 0.4, 0.64, 0.8, 0.98), sym('am', 2.296, 2.325, 0.64, 0.8, 0.8, 0.98), sym('am', 2.16, 2.3, 0.845, 0.851, 0.83, 0.97),
      // The hood: its front edge over the grille, the raised middle, stepping up to the black cowl; the fenders over the
      // front wheels with the arch's upper corners rounded, the black well behind the tire
      full('p', 1.62, 2.31, 0.8, 1.04, 1.1), full('p', 1.07, 2.03, 0.845, 0.925, 1.09), full('p', 1.02, 1.62, 0.8, 1.09, 1.15),
      full('p', 1.25, 2.2, 0.42, 1.1, 1.125), full('k', 0.96, 1.04, 0.8, 1.15, 1.2),
      sym('p', 1.928, 2.03, 0.8, 0.845, 0.76, 0.925), sym('p', 1.068, 1.168, 0.8, 0.845, 0.76, 0.925),
      sym('p', 1.828, 1.928, 0.8, 0.845, 0.87, 0.925), sym('p', 1.168, 1.268, 0.8, 0.845, 0.87, 0.925), full('k', 1.1, 2.0, 0.58, 0.48, 0.95),
      // The cab: the cowl corner behind the front wheel, then the cab up to the belt, a black rocker molding, the door's
      // shut lines, its handle well back, the black mirrors on their sails
      full('p', 0.98, 1.07, 0.845, 0.5, 1.15), full('p', -0.67, 0.98, 0.845, 0.5, 1.24), sym('k', -0.62, 0.98, 0.835, 0.851, 0.5, 0.56),
      sym('k', 0.965, 0.975, 0.845, 0.849, 0.56, 1.24), sym('k', -0.135, -0.125, 0.845, 0.849, 0.56, 1.24), sym('ks', -0.08, 0.06, 0.845, 0.853, 1.1, 1.14),
      sym('k', 0.78, 0.9, 0.86, 1.04, 1.27, 1.46), sym('k', 0.86, 0.96, 0.8, 0.86, 1.24, 1.34),
      // The greenhouse: the windshield raked in three steps, the door glass and the Xtracab's quarter window behind the
      // black B-pillar, the painted rear corner of the cab, the roof with its drip rails, the upright back with the rear
      // window and the high-mounted stop lamp
      full('g', -0.55, 0.98, 0.8, 1.2, 1.38), full('g', -0.55, 0.76, 0.785, 1.38, 1.54), full('g', -0.55, 0.54, 0.77, 1.54, 1.68),
      sym('rk', -0.17, -0.11, 0.795, 0.805, 1.24, 1.38), sym('rk', -0.17, -0.11, 0.78, 0.79, 1.38, 1.54), sym('rk', -0.17, -0.11, 0.765, 0.775, 1.54, 1.68),
      full('p', -0.67, -0.55, 0.8, 1.24, 1.68), full('r', -0.67, 0.56, 0.765, 1.68, 1.72), sym('rk', -0.62, 0.5, 0.765, 0.775, 1.66, 1.69),
      full('g', -0.676, -0.668, 0.52, 1.3, 1.6), full('tr', -0.682, -0.67, 0.12, 1.625, 1.665),
      // The bed: its lower sides with the floor (bf: painted sides, a dark top), the floor between the wheel tubs, the
      // sides, the front wall and the tailgate, the rear arch cut out with its corners rounded, the black wells and the
      // wheel tubs inside the bed, the stake pockets on the rails, the tailgate's handle
      full('bf', -2.69, -2.028, 0.845, 0.55, 0.88), full('bf', -1.068, -0.72, 0.845, 0.55, 0.88), full('bf', -2.028, -1.068, 0.58, 0.62, 0.88),
      sym('p', -2.69, -0.72, 0.76, 0.845, 0.925, 1.21), sym('p', -2.69, -2.028, 0.76, 0.845, 0.88, 0.925), sym('p', -1.068, -0.72, 0.76, 0.845, 0.88, 0.925),
      sym('p', -2.028, -1.928, 0.8, 0.845, 0.76, 0.925), sym('p', -1.168, -1.068, 0.8, 0.845, 0.76, 0.925),
      sym('p', -1.928, -1.828, 0.8, 0.845, 0.87, 0.925), sym('p', -1.268, -1.168, 0.8, 0.845, 0.87, 0.925), full('k', -2.0, -1.1, 0.58, 0.48, 0.95),
      sym('k', -1.95, -1.15, 0.58, 0.76, 0.925, 1.0),
      full('p', -0.8, -0.72, 0.76, 0.88, 1.21), full('p', -2.69, -2.62, 0.76, 0.88, 1.21), full('k', -2.696, -2.69, 0.12, 1.1, 1.15),
      sym('k', -0.95, -0.88, 0.77, 0.83, 1.21, 1.216), sym('k', -2.55, -2.48, 0.77, 0.83, 1.21, 1.216),
      // Tall tail lamps on the bed's corners with the reversing lamps below, red side markers
      sym('tl', -2.7, -2.69, 0.67, 0.845, 0.86, 1.17), sym('w', -2.7, -2.69, 0.67, 0.845, 0.76, 0.86), sym('tl', -2.62, -2.54, 0.845, 0.851, 1.0, 1.05),
      // The chrome step bumper, the plate in its middle, black step pads on top; the tailpipe out under the right corner
      sym('c', -2.79, -2.66, 0.2, 0.83, 0.5, 0.66), full('c', -2.74, -2.66, 0.2, 0.5, 0.66), sym('k', -2.79, -2.68, 0.25, 0.6, 0.66, 0.67),
      full('w', -2.745, -2.74, 0.16, 0.52, 0.645), [['c', -2.78, -2.5, 0.5, 0.57, 0.4, 0.46]],
      // Underneath, in plain view on a 4x4: the frame rails, the spare hung under the bed, the rear axle and its
      // differential, the front differential and its half shafts
      sym('k', -2.62, 2.05, 0.36, 0.46, 0.45, 0.56), full('k', -2.55, -1.98, 0.36, 0.44, 0.62),
      full('k', -1.61, -1.49, 0.57, 0.34, 0.44), full('k', -1.68, -1.42, 0.16, 0.24, 0.5), full('k', 1.42, 1.66, 0.16, 0.26, 0.46), full('k', 1.51, 1.59, 0.57, 0.36, 0.42),
      // The fuel door on the left side of the bed, ahead of the rear wheel
      [['ks', -0.98, -0.86, -0.851, -0.845, 1.0, 1.1]])},
    ix: {dash: '#2a2b2d', trim: '#3b3c3f', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true}
  },
  roster: {tier: 1, name: 'Toyota Tacoma V6 4x4 Xtracab', price: 5400, years: [1998, 2000], drive: 'AWD'},
  family: 'Toyota Tacoma', gen: '1st gen (1995-2004)',
  engine: ['Toyota 5VZ-FE 3.4 V6', 195], maker: 'toyota', engineCost: 1600,
  swaps: ['tacoma09', 'pickup4x4', 'ls1'], swapInto: ['pickup'],
  sound: ['v6', {gain: 1.0, rasp: 0.45}], esl: 'v6',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'Four-speed automatic (A340F)'},
  truck: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
CARS.tacoma98.cab3d = {parts: CARS.tacoma98.shape.parts.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -0.55, 0.98, -0.8, 0.8, 1.2, 1.68]])};
