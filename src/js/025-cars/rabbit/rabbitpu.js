// The 1983 Rabbit Pickup from Westmoreland, Pennsylvania (sold as the Caddy in Europe): the Rabbit's front half, its US
// face with rectangular headlamps and the big black bumpers, the two-door cab with an upright back, and a load bed
// pressed in one with the body, the rear axle on leaf springs; the non-turbo 1.6 diesel. Its real size: 4.445 m long
// over the bumpers, 1.61 m wide, 1.42 m high, 2.62 m between the axles, about 1.39 m of track, 185/70SR13 tires on
// steel wheels. The bed is about 1.7 m long inside, with a drop tailgate between corner posts carrying tall tail lamps.
CARS.rabbitpu = rosterCar('rabbitpu', {
  fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
  short: 'Rabbit Pickup', year: 1983, drive: 'front', mass: 950, r: 0.29, fd: 3.89, gears: [3.45, 2.12, 1.44, 1.04, 0.8], rev: 3.17,
  hp: 52, hpRpm: 4800, peakTq: 111, tqPeak: 2000, idle: 850, redline: 5000, gaugeMax: 6000, wb: 2.62, front: 0.6, cyl: 4, inertia: 2.5,
  grip: [0.865, 0.865], eyeH: 1.2, eyeHor: 0.46, paint: '#bfa47a', gate: 'l5', frontDriveShare: 0.5, diesel: true, idleTq: 0.4, lowFrac: 0.7,
  engine: '1.6 diesel: 52 hp at 4,800 rpm, 111 Nm at 2,000 rpm', note: 'Fifty miles to the gallon and zero to sixty some time this week',
  blurb: "A 1983 VW Rabbit Pickup: a Rabbit's nose on a little bed, with the non-turbo 1.6 diesel. It clatters, it smokes, it never dies.",
  dims: {len: 4.445, wid: 1.61, hgt: 1.42},
  shape: {track: 0.695, tw: 0.0925, hub: '#9a9b96', axles: [-1.31, 1.31], parts: parts(
    // The Rabbit's US front: the big black bumper (a middle and two corners) with its bright strip, the amber turn
    // lamps in its ends and end caps wrapping back to the fenders, the small air dam under it
    [['k', 2.045, 2.155, -0.5, 0.5, 0.3, 0.52]], sym('k', 2.045, 2.14, 0.5, 0.77, 0.3, 0.52), sym('k', 1.89, 2.045, 0.75, 0.805, 0.31, 0.5),
    full('c', 2.155, 2.16, 0.46, 0.405, 0.43), sym('am', 2.14, 2.15, 0.56, 0.72, 0.39, 0.46),
    full('k', 1.91, 2.06, 0.66, 0.21, 0.3),
    // The face: the black grille band right across, holding the rectangular headlamps, a bright strip along its top
    // and the round badge in the middle; the painted valance under it
    nose(1.63, 2.035, 0.8, 0.3, 0.77, 0.48),
    full('k', 2.035, 2.045, 0.765, 0.52, 0.745), full('c', 2.045, 2.05, 0.47, 0.733, 0.743),
    full('k', 2.045, 2.048, 0.46, 0.6, 0.61), full('k', 2.045, 2.048, 0.46, 0.655, 0.665),                 // grille bars
    sym('hl', 2.045, 2.055, 0.5, 0.7, 0.56, 0.705), full('c', 2.048, 2.058, 0.05, 0.6, 0.67),
    sym('am', 1.85, 1.95, 0.8, 0.807, 0.55, 0.6),                                                           // side markers
    // The flat hood rising gently to the black cowl, over the fenders; the arches open with rounded corners, black
    // wheel wells behind them
    full('p', 1.31, 1.63, 0.805, 0.6, 0.8), full('p', 1.01, 1.31, 0.805, 0.6, 0.835), full('k', 0.97, 1.08, 0.74, 0.835, 0.86),
    full('k', 1.31, 1.315, 0.6, 0.8, 0.803),                                                                // hood shut line
    sym('p', 1.03, 1.09, 0.79, 0.805, 0.52, 0.6), sym('p', 1.53, 1.59, 0.79, 0.805, 0.52, 0.6),
    full('k', 1.03, 1.61, 0.6, 0.22, 0.6),
    // The cab's long doors over the sills
    full('p', -0.34, 1.01, 0.805, 0.24, 0.88), sym('k', -0.34, 1.03, 0.79, 0.808, 0.22, 0.27),
    // The bed, one with the cab: its sides at the rail height, the lower body ahead of and behind the rear arches (with
    // rounded corners), the dark floor, the wheel tubs, the front wall; corner posts and the drop tailgate at the back
    sym('p', -2.2, -0.34, 0.74, 0.805, 0.62, 0.93), full('p', -0.99, -0.34, 0.805, 0.24, 0.62), full('p', -2.2, -1.63, 0.805, 0.3, 0.62),
    sym('p', -1.63, -1.57, 0.79, 0.805, 0.54, 0.62), sym('p', -1.05, -0.99, 0.79, 0.805, 0.54, 0.62),
    full('k', -1.61, -1.01, 0.6, 0.22, 0.6),
    full('i', -2.12, -0.4, 0.74, 0.6, 0.625), sym('p', -1.63, -0.99, 0.56, 0.74, 0.625, 0.76), full('p', -0.4, -0.34, 0.74, 0.62, 0.93),
    sym('k', -2.1, -0.42, 0.738, 0.742, 0.9, 0.93),                                                         // the rails' inner lips
    sym('p', -2.2, -2.12, 0.67, 0.74, 0.62, 0.93), full('p', -2.2, -2.12, 0.67, 0.5, 0.93),
    sym('k', -2.205, -2.2, 0.665, 0.67, 0.5, 0.93), full('k', -2.205, -2.2, 0.1, 0.86, 0.89),               // tailgate seams, handle
    // Door shut lines and handles, the black rubber side molding along fender, door and bed
    sym('ks', 0.97, 0.976, 0.805, 0.809, 0.28, 0.875), sym('ks', -0.226, -0.22, 0.805, 0.809, 0.28, 0.875),
    sym('ks', -0.19, -0.07, 0.805, 0.812, 0.79, 0.815),
    sym('ks', 1.63, 1.91, 0.805, 0.811, 0.53, 0.565), sym('ks', -0.99, 1.01, 0.805, 0.811, 0.53, 0.565), sym('ks', -2.2, -1.63, 0.805, 0.811, 0.53, 0.565),
    // Mirrors on the door corners
    sym('k', 0.79, 0.91, 0.805, 0.92, 0.89, 0.98), sym('k', 0.83, 0.89, 0.75, 0.805, 0.875, 0.905),
    // The cab: the Rabbit's windshield raked in steps, the door glass, the roof with black drip rails, and the upright
    // back with its small window between the corner pillars
    full('g', -0.22, 0.91, 0.75, 0.88, 1.03), full('g', -0.22, 0.71, 0.72, 1.03, 1.18), full('g', -0.22, 0.51, 0.69, 1.18, 1.34),
    full('r', -0.36, 0.51, 0.64, 1.34, 1.42), sym('rk', -0.34, 0.49, 0.64, 0.652, 1.325, 1.35),
    full('p', -0.36, -0.25, 0.6, 0.88, 1.34), full('g', -0.365, -0.36, 0.48, 1.0, 1.26),
    sym('r', -0.36, -0.22, 0.6, 0.75, 0.88, 1.03), sym('r', -0.36, -0.22, 0.6, 0.72, 1.03, 1.18), sym('r', -0.36, -0.22, 0.6, 0.69, 1.18, 1.34),
    // The tail: tall lamps on the corner posts (red over the white reversing lamp), red reflectors on the bed sides
    sym('tl', -2.21, -2.2, 0.68, 0.8, 0.6, 0.87), sym('w', -2.21, -2.2, 0.68, 0.8, 0.54, 0.6),
    sym('tr', -2.15, -2.07, 0.805, 0.811, 0.7, 0.74),
    // The rear bumper the same way as the front, the plate on it, the tailpipe on the right
    [['k', -2.28, -2.2, -0.5, 0.5, 0.3, 0.5]], sym('k', -2.27, -2.2, 0.5, 0.77, 0.3, 0.5), sym('k', -2.2, -2.06, 0.75, 0.805, 0.31, 0.49),
    full('w', -2.285, -2.28, 0.153, 0.33, 0.482),
    [['c', -2.27, -2.1, 0.3, 0.38, 0.22, 0.28]])},
  ix: {dash: '#1c1c1c', trim: '#2c2a28', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: the Rabbit's crisp, flat-sided nose and cab on a long body carried straight back at the bed's rail
  // height, the bed open between the cab and the tailgate. The cab's greenhouse: the Rabbit's windshield, a flat roof,
  // the door glass, an upright back with its small window. Grille, lamps, moldings and seams are patches; the big black
  // bumpers, air dam, mirrors and tailpipe are parts; steel wheels.
  smooth: {
    W: 0.805, nose: [1.83, 2.045, 4.2], tail: [-2.1, -2.205, 6], arch: [0.345, 0.28], bulge: 0.025,
    zs: [[-2.205, 0.93], [-0.42, 0.93], [-0.36, 0.89], [-0.3, 0.882], [0.97, 0.878], [1.03, 0.845], [1.31, 0.822], [1.61, 0.798],
      [1.96, 0.775], [2.045, 0.745]],
    cr: [[-0.36, 0], [0.97, 0.0], [1.06, 0.012], [1.9, 0.01], [2.045, 0]],
    zb: [[-2.205, 0.3], [-2.1, 0.29], [-1.7, 0.28], [-0.9, 0.245], [1.6, 0.235], [1.96, 0.25], [2.045, 0.3]],
    rt: [[-2.205, 0.025], [-0.42, 0.025], [-0.3, 0.03], [1.0, 0.03], [1.31, 0.04], [2.045, 0.045]], rb: 0.04,
    open: [{u: [-2.12, -0.42], floor: 0.625, wall: 0.06, mat: 'bed'}],
    gh: {
      zr: [[-0.36, 1.42], [0.2, 1.42], [0.39, 1.405], [0.49, 1.36], [0.63, 1.24], [0.77, 1.12], [0.91, 0.995], [1.01, 0.9], [1.04, 0.88]],
      Wb: [[-0.36, 0.755], [0.7, 0.755], [1.04, 0.72]],
      Wt: [[-0.36, 0.64], [0.3, 0.64], [1.04, 0.6]],
      ws: [0.47, 0.44], side: [0.97, -0.22, 0, 0.9], back: {win: [1.0, 1.26], inset: 0.27}, seal: 0.03},
    decals: [
      ['nose', -0.765, 0.765, 0.52, 0.745, 'trim'], ['nose', -0.47, 0.47, 0.733, 0.743, 'chrome', {off: 0.004}],     // the grille band, its strip
      ['nose', -0.46, 0.46, 0.6, 0.61, 'seam', {off: 0.004}], ['nose', -0.46, 0.46, 0.655, 0.665, 'seam', {off: 0.004}],
      ['nose', 0.5, 0.7, 0.56, 0.705, 'lens', {lens: 1, off: 0.005}], ['nose', -0.05, 0.05, 0.6, 0.67, 'chrome', {off: 0.006, one: 1}],
      ['side', 1.85, 1.95, 0.55, 0.6, 'amber'], ['side', -2.15, -2.07, 0.7, 0.74, 'dred'],                          // side markers
      ['side', 1.63, 2.0, 0.53, 0.565, 'trim', {off: 0.004}], ['side', -0.96, 0.98, 0.53, 0.565, 'trim', {off: 0.004}],
      ['side', -2.2, -1.66, 0.53, 0.565, 'trim', {off: 0.004}],                                                     // the side molding
      ['side', 0.97, 0.976, 0.27, 0.875, 'seam'], ['side', -0.226, -0.22, 0.27, 0.875, 'seam'],                    // door shut lines
      ['side', -0.19, -0.07, 0.79, 0.815, 'trim', {off: 0.004}],                                                    // door handles
      ['side', -0.34, 1.0, 0.24, 0.27, 'trim', {off: 0.003}],                                                       // the sills
      ['top', 1.31, 1.315, -0.6, 0.6, 'seam'], ['top', 1.04, 2.04, 0.6, 0.606, 'seam'], ['top', 0.97, 1.06, -0.74, 0.74, 'trim'],   // hood shut lines, cowl
      ['tail', 0.68, 0.8, 0.6, 0.87, 'red'], ['tail', 0.68, 0.8, 0.54, 0.6, 'clear'],                              // the tail lamps
      ['tail', 0.665, 0.672, 0.5, 0.93, 'seam'], ['tail', -0.67, 0.67, 0.5, 0.507, 'seam'], ['tail', -0.1, 0.1, 0.86, 0.89, 'trim']],   // tailgate
    parts: [
      ['round', 2.045, 2.155, -0.77, 0.77, 0.3, 0.52, 'trim', {rr: 0.035}], ['round', 1.89, 2.07, 0.74, 0.805, 0.31, 0.5, 'trim', {rr: 0.03}],
      ['box', 2.152, 2.16, -0.46, 0.46, 0.405, 0.43, 'chrome'], ['box', 2.135, 2.152, 0.56, 0.72, 0.39, 0.46, 'amber'],
      ['round', 1.91, 2.06, -0.66, 0.66, 0.21, 0.31, 'trim', {rr: 0.02}],                                           // the front bumper, the air dam
      ['round', -2.28, -2.18, -0.77, 0.77, 0.3, 0.5, 'trim', {rr: 0.035}], ['round', -2.22, -2.06, 0.74, 0.805, 0.31, 0.49, 'trim', {rr: 0.03}],
      ['box', -2.287, -2.279, -0.153, 0.153, 0.33, 0.482, 'plate'],                                                  // the rear bumper, the plate
      ['box', -1.63, -0.99, 0.6, 0.74, 0.625, 0.76, 'bed', {top: 'bed', side: 'bed'}],                              // the wheel tubs
      ['round', 0.79, 0.91, 0.8, 0.92, 0.89, 0.98, 'trim', {rr: 0.03}], ['box', 0.83, 0.89, 0.74, 0.81, 0.875, 0.905, 'trim'],   // the mirrors
      ['cyl', -2.27, -2.1, 0.3, 0.38, 0.22, 0.28, 'chrome', {one: 1}]],                                             // the tailpipe
    wheel: {style: 'steel', hub: '#9a9b96'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the eye lands just ahead of the
// cab's back wall, where the Rabbit Pickup's upright bench puts your head)
CARS.rabbitpu.cab3d = {parts: CARS.rabbitpu.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.22, 1.01, -0.75, 0.75, 0.88, 1.34]])};
