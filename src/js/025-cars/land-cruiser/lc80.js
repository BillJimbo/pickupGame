// The 1995 Toyota Land Cruiser (the FZJ80, the 80 Series), as sold in the US: the 1FZ-FE 4.5 twin-cam inline six (212 hp
// at 4,600 rpm, 373 Nm / 275 lb-ft at 3,200), the A442F four-speed automatic, full-time four-wheel drive through a
// lockable center differential and the HF2AV transfer case's 2.488 low range, 4.10 axles, coil springs on solid axles
// front and back, and the optional electric lockers in both axles. 275/70R16s, 2,160 kg. 4.82 m long, 1.93 wide over the
// flares, 1.86 high on the roof rack, 2.85 m between the axles, a 1.60 m track. The look: a tall, square, softly rounded
// body, wide rectangular headlamps beside a chrome-framed grille with the amber lamps wrapping round the corners, a deep
// dark bumper, body-color flares round the arches, big flat side glass with black B- and C-pillars, drip rails and a roof
// rack, and two barn doors at the back between tall corner tail lamps. The manual gears are the H151F five-speed that the
// six-cylinder and diesel 80s had elsewhere, which Bill can graft in.
defineCar('lc80', {
  car: {
    short: 'Land Cruiser', year: 1995, drive: 'awd', awdFront: 0.5, lowRange: 2.488, mass: 2160, r: 0.395, fd: 4.1,
    gears: [4.081, 2.294, 1.49, 1.0, 0.881], rev: 4.313,
    hp: 212, hpRpm: 4600, peakTq: 373, tqPeak: 3200, idle: 650, redline: 5000, gaugeMax: 6000, wb: 2.85, front: 0.53, cyl: 6, inertia: 3.6,
    lowFrac: 0.74, idleTq: 0.36, stallRpm: 2100, grip: [0.8, 0.8], eyeH: 1.5, eyeHor: 0.47, paint: '#5d6b57', cgH: 0.84, dragMul: 1.55,
    offGrip: 0.76, offDrag: 0.6, travel: [0.2, 0.26], bodyRoll: 0.09, wade: 0.7, snowBase: 0.5,
    dims: {len: 4.82, wid: 1.93, hgt: 1.86},
    engine: '1FZ-FE 4.5 twin-cam inline six: 212 hp at 4,600 rpm, 373 Nm (275 lb-ft) at 3,200 rpm',
    note: 'No clutch: R, N, D and it shifts itself. Full-time four-wheel drive with lockers; press {k:h} for low range, stopped. Heavy, slow and unstoppable',
    blurb: 'A 1995 Toyota Land Cruiser, the 80 Series: the big 4.5 twin-cam six, a four-speed automatic, full-time four-wheel drive with a low range and lockers front and rear, coil springs on solid axles and 2,160 kg of truck built to cross a continent. Press {k:h} for low range.',
    // Its real size: 4.82 m long (0.85 m ahead of the front axle, 1.12 behind the rear), 1.93 wide over the flares (1.84
    // at the doors), 1.86 high on the rack, axles 2.85 m apart, a 1.60 m track, 275/70R16s 79 cm tall on six-spoke alloys
    shape: {track: 0.8, tw: 0.135, hub: '#b9bbb6', axles: [-1.425, 1.425], parts: parts(
      // The face: the deep dark bumper wrapping back to the arches, with the fog lamps and turn lamps set in it, the plate,
      // the air dam and the skid plate under it; the nose (a middle and two corners) with the grille in its chrome frame,
      // two bright bars and a plain badge, the wide rectangular headlamps and the amber lamps wrapping round the corners
      full('k', 2.17, 2.275, 0.5, 0.42, 0.7), sym('k', 2.13, 2.268, 0.5, 0.94, 0.42, 0.7), sym('k', 1.96, 2.13, 0.86, 0.94, 0.45, 0.68),
      sym('hl', 2.262, 2.274, 0.56, 0.74, 0.5, 0.58), sym('am', 2.255, 2.272, 0.77, 0.9, 0.52, 0.6),
      full('w', 2.275, 2.281, 0.152, 0.46, 0.61),
      full('k', 2.05, 2.17, 0.78, 0.31, 0.42), full('k', 1.94, 2.12, 0.6, 0.26, 0.31),
      nose(1.95, 2.17, 0.92, 0.7, 1.0, 0.5),
      full('k', 2.17, 2.178, 0.5, 0.76, 0.97),
      full('c', 2.17, 2.183, 0.5, 0.955, 0.97), full('c', 2.17, 2.183, 0.5, 0.76, 0.775), sym('c', 2.17, 2.183, 0.485, 0.5, 0.76, 0.97),
      full('c', 2.178, 2.181, 0.485, 0.825, 0.835), full('c', 2.178, 2.181, 0.485, 0.89, 0.9), full('c', 2.181, 2.189, 0.07, 0.835, 0.905),
      sym('hl', 2.165, 2.186, 0.51, 0.76, 0.78, 0.95), sym('am', 2.15, 2.18, 0.765, 0.915, 0.78, 0.95), sym('am', 2.0, 2.14, 0.915, 0.925, 0.79, 0.94),
      // The hood, its rear half a little higher, between the fender tops; the black cowl
      full('p', 1.12, 2.17, 0.9, 1.0, 1.04), full('p', 1.12, 1.75, 0.84, 1.04, 1.065), full('k', 1.03, 1.12, 0.86, 1.065, 1.13),
      // The front fenders over the open arches, the body-color flares round their squared openings (a top band and two
      // legs) and the black wheel wells
      full('p', 0.925, 1.95, 0.92, 0.9, 1.0), full('p', 0.925, 1.05, 0.92, 1.0, 1.14), sym('p', 1.89, 1.97, 0.66, 0.92, 0.5, 0.9),
      sym('p', 0.9, 1.95, 0.92, 0.965, 0.88, 0.96), sym('p', 1.88, 1.95, 0.92, 0.965, 0.48, 0.88), sym('p', 0.9, 0.97, 0.92, 0.965, 0.46, 0.88),
      full('k', 0.97, 1.88, 0.65, 0.46, 0.9),
      // The four doors to the window line, the black running boards, the shut lines, the side molding and the handles
      full('p', -0.925, 0.925, 0.92, 0.44, 1.14), sym('k', -0.9, 0.9, 0.78, 0.96, 0.34, 0.39),
      sym('k', -0.03, -0.024, 0.92, 0.925, 0.48, 1.13), sym('k', -0.93, -0.924, 0.92, 0.925, 0.97, 1.13),
      sym('ks', -0.92, 0.92, 0.92, 0.928, 0.66, 0.72),
      sym('ks', 0.02, 0.14, 0.92, 0.93, 1.0, 1.03), sym('ks', -0.9, -0.78, 0.92, 0.93, 1.0, 1.03),
      // The rear quarters over the rear arches with their flares, the wheel wells, the quarters behind them
      full('p', -1.925, -0.925, 0.92, 0.9, 1.14),
      sym('p', -1.95, -0.9, 0.92, 0.965, 0.88, 0.96), sym('p', -1.95, -1.88, 0.92, 0.965, 0.48, 0.88), sym('p', -0.97, -0.9, 0.92, 0.965, 0.46, 0.88),
      full('k', -1.88, -0.97, 0.65, 0.46, 0.9),
      full('p', -2.43, -1.925, 0.92, 0.5, 1.14),
      // The back: the barn doors (their split a little off center, the handle, the plate), the tall corner tail lamps
      // wrapping round, the reversing lamps under them, the dark bumper with its step, the tailpipe
      sym('tl', -2.445, -2.43, 0.7, 0.9, 0.8, 1.12), sym('tl', -2.43, -2.34, 0.92, 0.926, 0.82, 1.1), sym('w', -2.446, -2.43, 0.72, 0.88, 0.7, 0.79),
      [['k', -2.448, -2.43, -0.185, -0.17, 0.66, 1.76], ['c', -2.452, -2.43, -0.13, 0.01, 1.03, 1.06], ['w', -2.448, -2.43, 0.0, 0.305, 0.8, 0.952]],
      full('k', -2.545, -2.43, 0.62, 0.42, 0.64), sym('k', -2.535, -2.25, 0.62, 0.94, 0.44, 0.64), full('k', -2.55, -2.44, 0.4, 0.63, 0.645),
      [['c', -2.5, -2.24, -0.66, -0.6, 0.3, 0.36]],
      // The greenhouse, a little narrower than the body: the windshield raked back in three steps with the long flat side
      // glass behind it, the roof with its drip rails, the painted D-pillars and the barn doors' windows
      full('g', -2.26, 1.04, 0.885, 1.14, 1.36), full('g', -2.26, 0.84, 0.865, 1.36, 1.58), full('g', -2.26, 0.63, 0.845, 1.58, 1.78),
      full('r', -2.42, 0.64, 0.84, 1.78, 1.82), sym('rk', -2.4, 0.6, 0.84, 0.852, 1.765, 1.8),
      sym('r', 0.96, 1.044, 0.86, 0.895, 1.14, 1.364), sym('r', 0.76, 0.844, 0.84, 0.875, 1.36, 1.584), sym('r', 0.55, 0.634, 0.82, 0.855, 1.58, 1.78),   // A-pillars
      sym('rk', -0.06, 0.04, 0.864, 0.893, 1.14, 1.47), sym('rk', -0.06, 0.04, 0.844, 0.873, 1.47, 1.78),   // B
      sym('rk', -1.02, -0.94, 0.864, 0.893, 1.14, 1.47), sym('rk', -1.02, -0.94, 0.844, 0.873, 1.47, 1.78),   // C
      sym('r', -2.43, -2.26, 0.7, 0.885, 1.14, 1.47), sym('r', -2.43, -2.26, 0.7, 0.855, 1.47, 1.78),   // D
      full('p', -2.43, -2.26, 0.7, 1.14, 1.2), full('r', -2.43, -2.26, 0.7, 1.7, 1.78), full('g', -2.445, -2.43, 0.7, 1.2, 1.7),
      // The roof rack: two rails and two cross bars
      sym('k', -2.2, 0.35, 0.6, 0.66, 1.82, 1.86), full('k', 0.22, 0.28, 0.6, 1.83, 1.855), full('k', -1.45, -1.39, 0.6, 1.83, 1.855),
      // The black mirrors on their arms
      sym('k', 0.88, 0.94, 0.9, 0.98, 1.18, 1.24), sym('k', 0.84, 0.96, 0.98, 1.1, 1.15, 1.33),
      // Underneath: the solid axles and their differentials (the front one offset to the right), the muffler
      // (the 80's spare rides inside, on the left of the cargo floor)
      full('k', 1.37, 1.48, 0.66, 0.34, 0.45), [['k', 1.3, 1.55, -0.1, 0.22, 0.2, 0.48]],
      full('k', -1.48, -1.37, 0.66, 0.34, 0.45), full('k', -1.56, -1.3, 0.16, 0.2, 0.48),
      [['k', -2.35, -1.75, -0.72, -0.5, 0.3, 0.42]])},
    ix: {dash: '#3a3835', trim: '#8a7f6e', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: square sides with a soft shoulder and a slight tumblehome, the flares standing out round both
    // arches, the hood a step below the window line, the raked windshield, a long flat roof and the upright back with the
    // barn doors' glass; the black B- and C-pillars and painted D-pillars; lamps, grille, seams and moldings as patches;
    // the bumpers, mirrors, roof rack, running boards and the running gear as parts; six-spoke alloys
    smooth: {
      W: 0.965, nose: [2.0, 2.18, 5], tail: [-2.35, -2.445, 10], arch: [0.49, 0.4], track: 0.8,
      wv: [[-2.44, 0.953], [-1.99, 0.953], [-1.93, 1], [-0.92, 1], [-0.86, 0.953], [0.86, 0.953], [0.92, 1], [1.93, 1], [1.99, 0.953], [2.18, 0.953]],
      fender: {z: 0.95, in: [[-1.99, 0], [-1.93, 0.045], [-0.92, 0.045], [-0.86, 0], [0.86, 0], [0.92, 0.045], [1.93, 0.045], [1.99, 0]]},
      zs: [[-2.44, 1.12], [-2.38, 1.14], [1.0, 1.14], [1.08, 1.1], [1.2, 1.068], [1.75, 1.058], [2.0, 1.04], [2.12, 1.025], [2.18, 1.0]],
      zb: [[-2.44, 0.52], [-2.3, 0.5], [-1.95, 0.48], [1.95, 0.48], [2.1, 0.52], [2.18, 0.6]],
      cr: [[-2.44, 0], [1.05, 0], [1.2, 0.008], [2.0, 0.008], [2.18, 0]],
      rt: [[-2.44, 0.05], [1.0, 0.05], [1.12, 0.06], [2.18, 0.06]], rb: 0.05, bulge: 0.012,
      gh: {
        zr: [[-2.425, 1.775], [-2.39, 1.81], [-2.2, 1.82], [0.42, 1.82], [0.56, 1.805], [0.63, 1.775], [0.84, 1.47], [1.03, 1.18], [1.06, 1.145]],
        Wb: [[-2.425, 0.875], [0.9, 0.885], [1.06, 0.88]], Wt: [[-2.425, 0.835], [0.5, 0.84], [0.63, 0.835]],
        ws: [0.6, 0.57], side: [0.99, -2.27, 0, 1.17], pillars: [[-0.06, 0.04, 'trim'], [-1.02, -0.94, 'trim']],
        back: {win: [1.2, 1.7], inset: 0.16}, belt: 0.8, edge: 1},
      decals: [
        ['nose', -0.5, 0.5, 0.76, 0.97, 'trim'], ['nose', -0.5, 0.5, 0.955, 0.97, 'chrome', {off: 0.005}], ['nose', -0.5, 0.5, 0.76, 0.775, 'chrome', {off: 0.005}],
        ['nose', -0.5, -0.485, 0.76, 0.97, 'chrome', {off: 0.005}], ['nose', 0.485, 0.5, 0.76, 0.97, 'chrome', {off: 0.005}],
        ['nose', -0.485, 0.485, 0.825, 0.835, 'chrome', {off: 0.004}], ['nose', -0.485, 0.485, 0.89, 0.9, 'chrome', {off: 0.004}],
        ['nose', 0.51, 0.76, 0.78, 0.95, 'lens', {lens: 1, off: 0.006}], ['nose', 0.765, 1.0, 0.78, 0.95, 'amber', {off: 0.005}],   // headlamps, corner lamps
        ['side', 2.0, 2.12, 0.79, 0.94, 'amber'],
        ['side', -0.92, 0.92, 0.66, 0.72, 'trim', {off: 0.004}],                                             // the side molding
        ['side', 0.9, 0.906, 0.48, 1.13, 'seam'], ['side', -0.03, -0.024, 0.48, 1.13, 'seam'], ['side', -0.93, -0.924, 0.97, 1.13, 'seam'],
        ['side', 0.02, 0.14, 1.0, 1.03, 'trim', {off: 0.004}], ['side', -0.9, -0.78, 1.0, 1.03, 'trim', {off: 0.004}],   // handles
        ['top', 1.03, 1.12, -0.86, 0.86, 'trim'], ['top', 1.75, 1.758, -0.84, 0.84, 'seam'],                 // the cowl, the hood's step
        ['tail', 0.7, 0.98, 0.8, 1.12, 'red'], ['tail', 0.72, 0.88, 0.7, 0.79, 'clear']],
      parts: [
        ['round', 2.15, 2.275, -0.94, 0.94, 0.42, 0.7, 'trim', {rr: 0.04}], ['round', 1.96, 2.2, 0.85, 0.94, 0.45, 0.68, 'trim', {rr: 0.03}],
        ['box', 2.268, 2.276, 0.56, 0.74, 0.5, 0.58, 'clear'], ['box', 2.266, 2.276, 0.77, 0.9, 0.52, 0.6, 'amber'],
        ['box', 2.272, 2.281, -0.152, 0.152, 0.46, 0.61, 'plate'],
        ['box', 2.05, 2.17, -0.78, 0.78, 0.31, 0.42, 'under'], ['box', 1.94, 2.12, -0.6, 0.6, 0.26, 0.31, 'under'],
        ['box', 2.17, 2.19, -0.07, 0.07, 0.835, 0.905, 'chrome'],                                           // the badge
        ['box', 1.05, 1.08, 0.06, 0.52, 1.13, 1.142, 'trim'],                                               // the wipers
        ['box', -0.9, 0.9, 0.86, 0.925, 0.42, 0.48, 'trim'], ['box', -0.9, 0.9, 0.78, 0.96, 0.34, 0.39, 'trim'],   // rockers and running boards
        ['round', 0.84, 0.96, 0.98, 1.1, 1.15, 1.33, 'trim', {rr: 0.03}], ['box', 0.88, 0.94, 0.9, 0.98, 1.18, 1.24, 'trim'],
        ['box', -2.2, 0.35, 0.6, 0.66, 1.815, 1.86, 'trim'], ['box', 0.22, 0.28, -0.6, 0.6, 1.83, 1.855, 'trim'], ['box', -1.45, -1.39, -0.6, 0.6, 1.83, 1.855, 'trim'],
        ['box', -2.4, 0.6, 0.835, 0.852, 1.765, 1.8, 'trim'],                                                // the drip rails
        // On the flat back, as thin plates: the barn doors' split, the handle, the plate
        ['box', -2.448, -2.43, -0.185, -0.17, 0.66, 1.2, 'seam', {one: true}], ['box', -2.452, -2.43, -0.13, 0.01, 1.03, 1.06, 'chrome', {one: true}],
        ['box', -2.448, -2.43, 0.0, 0.305, 0.8, 0.952, 'plate', {one: true}],
        ['round', -2.545, -2.42, -0.94, 0.94, 0.42, 0.64, 'trim', {rr: 0.035}], ['box', -2.55, -2.44, -0.4, 0.4, 0.63, 0.645, 'rubber'],
        ['cyl', -2.5, -2.24, -0.66, -0.6, 0.3, 0.36, 'chrome', {axis: 'u', one: true}],
        // Underneath: the solid axles, their differentials, the frame rails, the muffler
        ['cyl', 1.37, 1.48, -0.66, 0.66, 0.34, 0.45, 'under', {axis: 'v'}], ['round', 1.3, 1.55, -0.1, 0.22, 0.2, 0.48, 'under', {rr: 0.06, one: true}],
        ['cyl', -1.48, -1.37, -0.66, 0.66, 0.34, 0.45, 'under', {axis: 'v'}], ['round', -1.56, -1.3, -0.16, 0.16, 0.2, 0.48, 'under', {rr: 0.06}],
        ['box', -2.3, 2.0, 0.4, 0.48, 0.44, 0.56, 'under'], ['round', -2.35, -1.75, -0.72, -0.5, 0.3, 0.42, 'under', {rr: 0.04, one: true}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#b9bbb6'}}
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser (80 Series)', price: 15000, years: [1993, 1997]},
  family: 'Toyota Land Cruiser', gen: 'FZJ80 (1990-97)',
  engine: ['Toyota 1FZ-FE 4.5 inline six', 300], maker: 'toyota', engineCost: 2600,
  swaps: ['lc100', 'ram', 'ls1'],
  sound: ['i6', {pk1: [100, 7], pk2: [300, 6], lope: 0.07, gain: 1.05, rasp: 0.35}], esl: 'i6na',
  autoBox: {gears: [2.95, 1.53, 1.0, 0.717], rev: 2.678, name: 'A442F four-speed automatic'}, factoryBox: 'auto',
  safety: 'abs',
  suv: true
});
// The cab's outline: the model's parts with one windshield pane in place of the stepped glass
CARS.lc80.cab3d = {parts: CARS.lc80.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.26, 1.04, -0.885, 0.885, 1.14, 1.78], ['g', -2.445, -2.43, -0.7, 0.7, 1.2, 1.7]])};
