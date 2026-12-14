// Subaru: the BRAT, the little Justy and the GC8 Impreza WRX, all with power to all four wheels
// The 1985 BRAT GL: a car-based pickup with the EA81 flat four, a four-speed and part-time 4WD (taken as all-wheel
// drive), and its famous rear-facing jump seats bolted into the bed. The second generation (1982-87, the 1984 face):
// the Leone's front half with single rectangular headlamps, wraparound corner lamps and a bright bumper with a black
// rubber strip, a short two-seat cab with the GL's glass T-top panels, and the long bed behind it with a drop tailgate
// and the wide tail lamps in the panel under it. Its real size: 4.62 m long, 1.62 m wide, 1.42 m high, 2.46 m between
// the axles, about 1.34 m of track, on 13-inch steel wheels.
CARS.brat85 = rosterCar('brat85', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'BRAT', year: 1985, drive: 'awd', awdFront: 0.5, mass: 1000, r: 0.3, fd: 3.889, gears: [3.636, 1.95, 1.267, 0.875], rev: 3.67, gate: 'p4',
  hp: 61, hpRpm: 4800, peakTq: 114, tqPeak: 2800, idle: 750, redline: 5800, gaugeMax: 7000, wb: 2.46, front: 0.58, cyl: 4, inertia: 3.5,   // tuned down from 73 hp / 137 Nm: the game runs a little quick, and a real BRAT is slow
  grip: [0.805, 0.805], eyeH: 1.15, eyeHor: 0.45, paint: '#a8823e', lowFrac: 0.72, cgH: 0.55, dragMul: 1.15,
  engine: 'EA81 1.8 flat four: 73 hp at 4,800 rpm, 137 Nm at 2,800 rpm', note: 'Four-wheel drive and seats in the bed. Slow, unstoppable, happy in the dirt',
  blurb: 'A 1985 Subaru BRAT: half car, half pickup, with two plastic seats bolted in the bed facing backwards.',
  dims: {len: 4.62, wid: 1.62, hgt: 1.42},
  shape: {track: 0.67, tw: 0.09, hub: '#b9bab4', axles: [-1.23, 1.23], parts: parts(
    // The bright front bumper (a middle and two corners) with its black rubber strip, end caps wrapping back to the
    // fenders, the black valance under it
    [['c', 2.03, 2.13, -0.5, 0.5, 0.33, 0.5]], sym('c', 2.03, 2.12, 0.5, 0.78, 0.33, 0.5), sym('k', 1.9, 2.03, 0.76, 0.812, 0.34, 0.49),
    full('k', 2.13, 2.135, 0.72, 0.39, 0.43), full('k', 1.88, 2.04, 0.68, 0.25, 0.33),
    // The face: the grille between the single rectangular headlamps (black, with bright bars and a bright surround,
    // a plain oval badge in the middle), the corner lamps wrapping round onto the fenders
    nose(1.72, 2.02, 0.81, 0.33, 0.78, 0.42),
    full('k', 2.02, 2.025, 0.4, 0.54, 0.74), full('c', 2.025, 2.03, 0.41, 0.735, 0.745),
    full('c', 2.025, 2.028, 0.38, 0.6, 0.61), full('c', 2.025, 2.028, 0.38, 0.67, 0.68),
    full('c', 2.028, 2.036, 0.07, 0.615, 0.675),
    sym('hl', 2.02, 2.03, 0.42, 0.65, 0.57, 0.72),
    sym('am', 2.0, 2.028, 0.66, 0.79, 0.58, 0.71), sym('am', 1.88, 2.0, 0.79, 0.814, 0.6, 0.7),
    // The hood, falling a little to the nose, its shut line, the black cowl; the front fenders over open arches with
    // black lips, black wheel wells behind them
    full('p', 1.4, 1.72, 0.81, 0.63, 0.8), full('p', 0.88, 1.4, 0.81, 0.63, 0.85), full('k', 0.94, 1.05, 0.76, 0.85, 0.875),
    full('k', 1.715, 1.72, 0.74, 0.77, 0.79),
    full('p', 1.58, 1.72, 0.81, 0.33, 0.63), sym('p', 1.52, 1.58, 0.79, 0.81, 0.55, 0.63), sym('p', 0.88, 0.94, 0.79, 0.81, 0.55, 0.63),
    sym('k', 0.88, 1.58, 0.805, 0.82, 0.63, 0.66),
    full('k', 0.9, 1.56, 0.58, 0.22, 0.63),
    // The long cab door over the sills, its shut lines and the handle, the black molding along the body
    full('p', -0.38, 0.88, 0.81, 0.26, 0.92), sym('k', -0.88, 0.88, 0.79, 0.815, 0.23, 0.28),
    sym('ks', 0.9, 0.906, 0.81, 0.814, 0.3, 0.915), sym('ks', -0.336, -0.33, 0.81, 0.814, 0.3, 0.915),
    sym('ks', -0.28, -0.16, 0.81, 0.817, 0.79, 0.815),
    sym('ks', -0.88, 0.88, 0.81, 0.816, 0.5, 0.53), sym('ks', -2.42, -1.58, 0.81, 0.816, 0.5, 0.53),
    // Mirrors on the door corners
    sym('k', 0.8, 0.92, 0.81, 0.93, 0.93, 1.02), sym('k', 0.84, 0.9, 0.75, 0.81, 0.92, 0.95),
    // The cab: the windshield raked in steps, the door glass, the roof with its drip rails and the two glass T-top
    // panels either side of the bar; the cab's wide back corners and its upright back with the small window
    full('g', -0.28, 0.98, 0.77, 0.92, 1.07), full('g', -0.28, 0.78, 0.74, 1.07, 1.22), full('g', -0.28, 0.58, 0.71, 1.22, 1.37),
    full('r', -0.44, 0.56, 0.66, 1.37, 1.42), sym('rk', -0.42, 0.54, 0.66, 0.672, 1.355, 1.38),
    sym('rg', -0.26, 0.44, 0.07, 0.56, 1.42, 1.424),
    sym('r', -0.44, -0.28, 0.6, 0.77, 0.92, 1.07), sym('r', -0.44, -0.28, 0.6, 0.74, 1.07, 1.22), sym('r', -0.44, -0.28, 0.6, 0.71, 1.22, 1.37),
    full('p', -0.44, -0.38, 0.6, 0.92, 1.37), full('g', -0.445, -0.44, 0.46, 1.02, 1.3),
    // The bed: its sides at the rail height carried back from the door, the body ahead of and behind the rear arch,
    // the dark floor, the wheel tubs, the front wall; the rails' black lips
    sym('p', -2.44, -0.38, 0.74, 0.81, 0.66, 0.93), full('p', -0.88, -0.38, 0.81, 0.26, 0.66), full('p', -2.44, -1.58, 0.81, 0.3, 0.66),
    sym('p', -1.58, -1.52, 0.79, 0.81, 0.58, 0.66), sym('p', -0.94, -0.88, 0.79, 0.81, 0.58, 0.66),
    sym('k', -1.58, -0.88, 0.805, 0.82, 0.66, 0.69),
    full('k', -1.56, -0.9, 0.58, 0.22, 0.66),
    full('i', -2.36, -0.44, 0.74, 0.62, 0.645), sym('p', -1.58, -0.88, 0.56, 0.74, 0.645, 0.8), full('p', -0.44, -0.38, 0.74, 0.645, 0.93),
    sym('k', -2.36, -0.44, 0.736, 0.742, 0.905, 0.93),
    // The jump seats behind the cab, facing back, with the grab bars in front of them
    sym('k', -0.96, -0.52, 0.12, 0.52, 0.645, 0.76), sym('k', -0.58, -0.48, 0.12, 0.52, 0.76, 1.12),
    sym('c', -1.04, -1.0, 0.2, 0.44, 0.86, 0.885), sym('c', -1.04, -1.0, 0.2, 0.225, 0.645, 0.86), sym('c', -1.04, -1.0, 0.415, 0.44, 0.645, 0.86),
    // The tail: the corner posts and the drop tailgate (its handle), the panel under it with the wide tail lamps (red
    // over the reversing lamp on the inboard end) and the plate between them, red markers on the bed sides
    sym('p', -2.44, -2.36, 0.64, 0.74, 0.66, 0.93), full('p', -2.44, -2.36, 0.64, 0.68, 0.93), full('p', -2.45, -2.36, 0.81, 0.32, 0.68),
    sym('k', -2.445, -2.44, 0.635, 0.64, 0.68, 0.93), full('k', -2.445, -2.44, 0.64, 0.675, 0.68), full('k', -2.445, -2.44, 0.1, 0.86, 0.885),
    sym('tl', -2.46, -2.45, 0.42, 0.79, 0.52, 0.64), sym('w', -2.46, -2.45, 0.3, 0.42, 0.52, 0.64), sym('tl', -2.44, -2.34, 0.81, 0.814, 0.52, 0.64),
    full('k', -2.455, -2.45, 0.2, 0.48, 0.66), full('w', -2.46, -2.455, 0.153, 0.5, 0.65),
    sym('tr', -2.3, -2.2, 0.81, 0.816, 0.75, 0.79),
    // The rear bumper the same way as the front, and the tailpipe on the left
    [['c', -2.48, -2.4, -0.5, 0.5, 0.32, 0.47]], sym('c', -2.475, -2.4, 0.5, 0.78, 0.32, 0.47), sym('k', -2.4, -2.28, 0.76, 0.812, 0.33, 0.46),
    full('k', -2.485, -2.48, 0.72, 0.38, 0.41),
    [['c', -2.47, -2.3, -0.44, -0.36, 0.23, 0.29]])},
  ix: {dash: '#3a2c22', trim: '#4a3a2c', hoodY: 0.64, wheel: 4, cluster: 'box'},
  // The smooth body: the Leone's soft-edged nose and cab on a long body carried straight back at the bed's rail
  // height, the bed open between the cab and the tailgate, the jump seats in it. The cab's greenhouse: a raked
  // windshield, a flat roof with the two glass T-top panels either side of the bar, the door glass and the upright
  // back with its small window. Grille, lamps, moldings and seams are patches; the bright bumpers, valance, mirrors,
  // seats and grab bars and the tailpipe are parts; steel wheels.
  smooth: {
    W: 0.81, nose: [1.84, 2.03, 3.4], tail: [-2.34, -2.45, 6], arch: [0.36, 0.3], bulge: 0.03,
    zs: [[-2.45, 0.93], [-0.46, 0.93], [-0.4, 0.925], [0.9, 0.92], [0.98, 0.86], [1.2, 0.845], [1.5, 0.82], [1.75, 0.795], [1.95, 0.78], [2.03, 0.755]],
    cr: [[-0.4, 0], [0.92, 0], [1.02, 0.012], [1.85, 0.01], [2.03, 0]],
    zb: [[-2.45, 0.32], [-2.36, 0.3], [-1.7, 0.29], [-0.9, 0.26], [1.6, 0.26], [1.9, 0.3], [2.03, 0.33]],
    rt: [[-2.45, 0.025], [-0.46, 0.025], [-0.4, 0.04], [0.95, 0.04], [1.2, 0.05], [2.03, 0.05]], rb: 0.05,
    open: [{u: [-2.36, -0.46], floor: 0.645, wall: 0.07, mat: 'bed'}],
    gh: {
      zr: [[-0.44, 1.42], [0.3, 1.42], [0.44, 1.41], [0.54, 1.37], [0.66, 1.26], [0.8, 1.13], [0.92, 1.01], [0.99, 0.94], [1.02, 0.92]],
      Wb: [[-0.44, 0.77], [0.7, 0.77], [1.02, 0.74]],
      Wt: [[-0.44, 0.66], [0.3, 0.66], [1.02, 0.62]],
      ws: [0.52, 0.49], side: [0.95, -0.28, 0, 0.92], back: {win: [1.02, 1.3], inset: 0.3}, roofGlass: [-0.26, 0.44, 1], seal: 0.03},
    decals: [
      // the face: the grille with its bright bars and surround and the badge, the headlamps, the wraparound corner lamps
      ['nose', -0.4, 0.4, 0.54, 0.74, 'trim'], ['nose', -0.41, 0.41, 0.735, 0.745, 'chrome', {off: 0.004}],
      ['nose', -0.38, 0.38, 0.6, 0.61, 'chrome', {off: 0.004}], ['nose', -0.38, 0.38, 0.67, 0.68, 'chrome', {off: 0.004}],
      ['nose', -0.07, 0.07, 0.615, 0.675, 'chrome', {off: 0.006}],
      ['nose', 0.42, 0.65, 0.57, 0.72, 'lens', {lens: 1, off: 0.005}],
      ['nose', 0.67, 0.9, 0.58, 0.71, 'amber'], ['side', 1.88, 1.99, 0.6, 0.7, 'amber'],
      ['side', -0.86, 0.86, 0.5, 0.53, 'trim', {off: 0.004}],
      ['side', -2.43, -1.6, 0.5, 0.53, 'trim', {off: 0.004}],                                                       // the side molding
      ['side', 0.9, 0.906, 0.3, 0.915, 'seam'], ['side', -0.336, -0.33, 0.3, 0.915, 'seam'],                       // door shut lines
      ['side', -0.28, -0.16, 0.79, 0.815, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.26, 0.29, 'trim', {off: 0.003}],   // handles, sills
      ['side', -2.3, -2.2, 0.75, 0.79, 'dred'], ['side', -2.44, -2.34, 0.52, 0.64, 'red'],                         // the markers, the lamps' wrap
      ['top', 1.715, 1.72, -0.74, 0.74, 'seam'], ['top', 1.0, 1.715, 0.735, 0.741, 'seam'], ['top', 0.94, 1.05, -0.76, 0.76, 'trim'],   // hood shut lines, cowl
      ['top', -2.36, -0.46, 0.742, 0.8, 'trim'],                                                                   // the rail caps
      // the tail: the tailgate's seams and handle, the wide lamps and reversing lamps, the plate between them
      ['tail', 0.635, 0.642, 0.68, 0.93, 'seam'], ['tail', -0.64, 0.64, 0.675, 0.682, 'seam'], ['tail', -0.1, 0.1, 0.86, 0.885, 'trim'],
      ['tail', 0.42, 0.79, 0.52, 0.64, 'red'], ['tail', 0.3, 0.42, 0.52, 0.64, 'clear'],
      ['tail', -0.2, 0.2, 0.48, 0.66, 'trim'], ['tail', -0.153, 0.153, 0.5, 0.65, 'plate', {off: 0.005}]],
    parts: [
      ['round', 2.03, 2.13, -0.78, 0.78, 0.33, 0.5, 'chrome', {rr: 0.03}], ['round', 1.9, 2.05, 0.74, 0.812, 0.34, 0.49, 'trim', {rr: 0.03}],
      ['box', 2.125, 2.135, -0.72, 0.72, 0.39, 0.43, 'rubber'], ['round', 1.88, 2.04, -0.68, 0.68, 0.25, 0.34, 'trim', {rr: 0.02}],   // the front bumper, its strip, the valance
      ['round', -2.48, -2.39, -0.78, 0.78, 0.32, 0.47, 'chrome', {rr: 0.03}], ['round', -2.42, -2.28, 0.74, 0.812, 0.33, 0.46, 'trim', {rr: 0.03}],
      ['box', -2.485, -2.475, -0.72, 0.72, 0.38, 0.41, 'rubber'],                                                    // the rear bumper, its strip
      ['box', -1.58, -0.88, 0.56, 0.74, 0.645, 0.8, 'bed', {top: 'bed', side: 'bed'}],                              // the wheel tubs
      ['round', -0.96, -0.52, 0.12, 0.52, 0.645, 0.76, 'trim', {rr: 0.03}], ['round', -0.58, -0.48, 0.12, 0.52, 0.74, 1.12, 'trim', {rr: 0.03}],   // the jump seats
      ['box', -1.04, -1.0, 0.2, 0.44, 0.86, 0.885, 'chrome'], ['box', -1.04, -1.0, 0.2, 0.225, 0.645, 0.86, 'chrome'], ['box', -1.04, -1.0, 0.415, 0.44, 0.645, 0.86, 'chrome'],
      ['round', 0.8, 0.92, 0.8, 0.93, 0.93, 1.02, 'trim', {rr: 0.03}], ['box', 0.84, 0.9, 0.74, 0.81, 0.92, 0.95, 'trim'],   // the mirrors
      ['cyl', -2.47, -2.3, -0.44, -0.36, 0.23, 0.29, 'chrome', {one: 1}]],                                          // the tailpipe
    wheel: {style: 'steel', hub: '#b9bab4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the eye lands in the short cab,
// just ahead of its upright back)
CARS.brat85.cab3d = {parts: CARS.brat85.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.28, 0.98, -0.77, 0.77, 0.92, 1.37]])};
