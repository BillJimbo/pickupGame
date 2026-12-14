// The 1986 Toyota Pickup SR5 Turbo Xtracab 4x4 (the N60 Hilux, 1984-88): the first year of the independent front
// suspension under the 4x4 (torsion bars and double wishbones up front, a solid axle on leaf springs behind) and of the
// 22R-TE, the fuel-injected 2.4 with a small turbo (135 hp at 4,800 rpm, 234 Nm / 173 lb-ft at 2,800, about 7 psi).
// The W56 five-speed, a 4.10 axle ratio and a transfer case with a 2.28 low range: rear drive in 2H, the front axle
// locked in for 4H and 4L (CFG.partTime, the special-ability key); the A340H four-speed automatic was the option. The
// Xtracab's longer cab with its small rear quarter windows ahead of the six-foot bed: 2.85 m between the axles, 4.675 m
// long, 1.69 m wide over the black fender flares, 1.755 m tall, 1.42 m track, 31x10.50R15 tires; about 1,600 kg.
defineCar('hilux86', {
  car: {
    short: 'Pickup SR5 Turbo 4x4', year: 1986, drive: 'rear', partTime: true, mass: 1600, r: 0.387, fd: 4.1, gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.091, lowRange: 2.28,
    hp: 135, hpRpm: 4800, peakTq: 234, tqPeak: 2800, idle: 750, redline: 5200, gaugeMax: 7000, wb: 2.85, front: 0.58, cyl: 4, inertia: 3, lowFrac: 0.66, idleTq: 0.3,
    stockTurbo: true, boostPsi: 7, spoolLo: 2000, spoolHi: 3000, offBoost: 0.65,
    grip: [0.81, 0.81], eyeH: 1.62, eyeHor: 0.47, paint: '#25406b', cgH: 0.8, dragMul: 1.5, travel: [0.17, 0.22], bodyRoll: 0.07, leafHop: true,
    offGrip: 0.76, offDrag: 0.7,
    engine: '22R-TE 2.4 turbo, fuel-injected: 135 hp at 4,800 rpm, 234 Nm (173 lb-ft) at 2,800 rpm', note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). A little turbo that wakes up past 2,000 rpm',
    blurb: 'A 1986 Toyota SR5 Turbo Xtracab 4x4: the turbocharged 22R-TE, the new independent front end, 31-inch tires under black flares and a cab with room behind the seats. Press {k:h} to lock in the front axle, again for low range.',
    dims: {len: 4.675, wid: 1.69, hgt: 1.755},
    // u = 0 at mid-wheelbase: the front axle at 1.425, the rear at -1.425. The nose is at 2.15 (the bumper to 2.23), the
    // cab runs from the cowl at 0.975 back to -0.38, the bed from -0.43 to the tailgate at -2.33 (the bumper to -2.455).
    // The belt line is at 1.2, the hood at 1.17-1.19, the bed rails at 1.19, the roof at 1.755; the wheel openings rise to 0.9.
    shape: {track: 0.71, tw: 0.13, hub: '#b8bab6', axles: [-1.425, 1.425], parts: parts(
      // Underneath: the frame rails, the independent front end (the diff on the frame, half-shafts and lower arms out to
      // the wheels, torsion bars running back), the rear axle on its leaf packs, the transfer case and both
      // driveshafts, the front skid plate and the spare slung under the bed
      sym('k', -2.3, 2.05, 0.38, 0.46, 0.56, 0.66),
      full('k', 1.32, 1.52, 0.18, 0.3, 0.52), sym('k', 1.4, 1.45, 0.18, 0.58, 0.37, 0.41), sym('k', 1.3, 1.55, 0.25, 0.58, 0.32, 0.36), sym('k', 0.1, 1.3, 0.42, 0.46, 0.46, 0.5),
      full('k', -1.475, -1.375, 0.58, 0.34, 0.44), full('k', -1.54, -1.3, 0.17, 0.22, 0.52), sym('k', -2.15, -0.75, 0.46, 0.54, 0.44, 0.52),
      full('k', -0.05, 0.3, 0.2, 0.4, 0.6), full('k', 0.3, 1.32, 0.035, 0.42, 0.48), full('k', -1.33, -0.05, 0.04, 0.42, 0.48),
      full('k', 1.62, 2.1, 0.42, 0.285, 0.315), sym('k', 1.68, 1.74, 0.3, 0.36, 0.315, 0.56), full('k', -2.25, -1.89, 0.3, 0.44, 0.58),
      // The front bumper: chrome with a black rubber strip, a middle and two corners wrapping back, the plate in the middle
      // and the amber park and turn lamps over the strip; a black valance behind
      full('c', 2.13, 2.225, 0.42, 0.56, 0.72), sym('c', 2.11, 2.215, 0.42, 0.82, 0.56, 0.72), sym('c', 2.0, 2.11, 0.78, 0.83, 0.56, 0.72),
      sym('k', 2.21, 2.232, 0.16, 0.8, 0.625, 0.655), full('w', 2.225, 2.23, 0.15, 0.585, 0.69), sym('am', 2.215, 2.222, 0.55, 0.74, 0.67, 0.705),
      full('k', 2.06, 2.11, 0.74, 0.5, 0.74),
      // The face: a middle and two corners; the full-width black grille panel with a chrome top, two bright bars and a plain
      // badge, the big single rectangular headlamps at its ends, amber corner lamps wrapping round onto the fenders
      nose(2.0, 2.15, 0.8, 0.72, 1.17, 0.45),
      full('k', 2.15, 2.162, 0.47, 0.8, 1.08), full('c', 2.15, 2.166, 0.48, 1.08, 1.1), full('c', 2.15, 2.166, 0.48, 0.79, 0.8),
      full('c', 2.162, 2.166, 0.46, 0.9, 0.915), full('c', 2.162, 2.166, 0.46, 0.97, 0.985), full('c', 2.166, 2.172, 0.09, 0.915, 0.995),
      sym('k', 2.15, 2.164, 0.47, 0.79, 0.8, 1.1), sym('hl', 2.155, 2.17, 0.5, 0.76, 0.86, 1.05),
      sym('am', 2.13, 2.155, 0.76, 0.8, 0.8, 0.86), sym('am', 2.02, 2.13, 0.8, 0.806, 0.8, 0.86),
      // The front fenders round an open arch, the hood between them with the 4x4's raised middle, the black cowl vent
      full('p', 0.975, 1.875, 0.8, 0.9, 1.17), full('p', 1.875, 2.0, 0.8, 0.72, 1.17),
      full('p', 0.98, 2.0, 0.76, 1.17, 1.19), full('p', 1.05, 1.96, 0.4, 1.19, 1.212), full('k', 0.95, 1.04, 0.76, 1.19, 1.222),
      full('k', 1.0, 1.85, 0.56, 0.48, 0.9),                                                               // the front wheel wells
      full('k', -1.85, -1.0, 0.56, 0.48, 0.9),                                                             // and the rear
      // The black plastic flares over the 31s: across the top of each opening and down both its edges
      sym('k', 0.955, 1.895, 0.8, 0.845, 0.9, 0.95), sym('k', 1.855, 1.895, 0.8, 0.845, 0.72, 0.93), sym('k', 0.955, 0.995, 0.8, 0.845, 0.64, 0.93),
      sym('k', -1.895, -0.955, 0.8, 0.845, 0.9, 0.95), sym('k', -1.895, -1.855, 0.8, 0.845, 0.64, 0.93), sym('k', -0.995, -0.955, 0.8, 0.845, 0.64, 0.93),
      // The Xtracab to the belt line: the long door with its handle and shut line, the black rocker molding below
      full('p', -0.38, 0.975, 0.8, 0.62, 1.2), sym('k', -0.36, 0.95, 0.78, 0.81, 0.58, 0.64),
      sym('ks', 0.02, 0.14, 0.8, 0.807, 1.1, 1.125), sym('ks', -0.06, -0.05, 0.8, 0.806, 0.66, 1.19),
      // Black door mirrors on short arms
      sym('k', 0.84, 0.9, 0.8, 0.86, 1.22, 1.25), sym('k', 0.82, 0.9, 0.86, 0.97, 1.2, 1.34),
      // The greenhouse: the windshield raked back in four steps between stepped A-pillars, the door glass, the B-pillar
      // and the Xtracab's small rear quarter window, the flat roof with its drip rails, the C-pillars and the back wall
      // round the sliding rear window
      full('g', -0.33, 0.94, 0.775, 1.2, 1.33), full('g', -0.33, 0.82, 0.77, 1.33, 1.45), full('g', -0.33, 0.7, 0.765, 1.45, 1.58), full('g', -0.33, 0.58, 0.76, 1.58, 1.7),
      sym('p', 0.87, 0.94, 0.775, 0.785, 1.2, 1.33), sym('p', 0.75, 0.82, 0.77, 0.78, 1.33, 1.45), sym('p', 0.63, 0.7, 0.765, 0.775, 1.45, 1.58), sym('p', 0.51, 0.58, 0.76, 0.77, 1.58, 1.7),
      full('r', -0.38, 0.6, 0.76, 1.7, 1.755), sym('c', -0.38, 0.6, 0.76, 0.772, 1.68, 1.7),
      sym('r', -0.1, -0.04, 0.755, 0.78, 1.2, 1.7), sym('r', -0.38, -0.3, 0.755, 0.78, 1.2, 1.7), sym('r', -0.3, -0.1, 0.755, 0.78, 1.6, 1.7),
      sym('r', -0.38, -0.33, 0.5, 0.755, 1.2, 1.7), full('r', -0.38, -0.33, 0.5, 1.63, 1.7), full('p', -0.38, -0.33, 0.5, 1.2, 1.29),
      full('g', -0.38, -0.33, 0.5, 1.29, 1.63), full('k', -0.386, -0.38, 0.015, 1.29, 1.63),
      full('k', -0.43, -0.38, 0.7, 0.66, 1.18),                                              // the dark gap between cab and bed
      // The bed: a dark floor between the walls, the sides above the rear arch and either side of it, the front wall, the
      // wheel housings inside, black rail caps, the corner posts and the tailgate with its pressed panel and latch
      // handle; a black crossmember under it
      full('bf', -2.27, -0.5, 0.73, 0.86, 0.94),
      sym('p', -2.33, -0.43, 0.73, 0.8, 0.9, 1.19), sym('p', -2.33, -1.875, 0.73, 0.8, 0.62, 0.9), sym('p', -0.975, -0.43, 0.73, 0.8, 0.62, 0.9),
      full('p', -0.5, -0.43, 0.73, 0.94, 1.19), sym('p', -1.85, -1.0, 0.58, 0.73, 0.94, 1.06), sym('k', -2.26, -0.43, 0.72, 0.805, 1.19, 1.2),
      sym('p', -2.33, -2.26, 0.66, 0.73, 0.64, 1.19), full('p', -2.33, -2.27, 0.66, 0.64, 1.17),
      full('p', -2.338, -2.33, 0.52, 0.8, 1.1), full('c', -2.345, -2.338, 0.08, 1.115, 1.145), full('k', -2.32, -2.2, 0.72, 0.58, 0.64),
      [['k', -0.9, -0.76, -0.806, -0.8, 1.0, 1.1]],                                                         // the fuel filler door, left side only
      // Tall tail lamps on the back corners (red over amber over the white reversing lamp), wrapping round onto the
      // bed sides as the rear markers
      sym('tl', -2.346, -2.33, 0.67, 0.8, 0.86, 1.1), sym('am', -2.346, -2.33, 0.67, 0.8, 0.8, 0.86), sym('w', -2.346, -2.33, 0.67, 0.8, 0.75, 0.8),
      sym('tl', -2.33, -2.22, 0.8, 0.806, 0.95, 1.06),
      // The chrome step bumper (a middle and two corners), the plate on it, the tailpipe out under the left corner
      full('c', -2.45, -2.35, 0.4, 0.56, 0.7), sym('c', -2.44, -2.35, 0.4, 0.82, 0.56, 0.7),
      full('w', -2.455, -2.45, 0.15, 0.575, 0.685), [['c', -2.38, -2.22, -0.62, -0.55, 0.43, 0.49]],
      // The SR5's tape stripes along the fender, the cab and the bed side
      sym('dw', -0.38, 2.0, 0.801, 0.807, 1.03, 1.06), sym('dw', -2.33, -0.43, 0.801, 0.807, 1.03, 1.06),
      sym('dr', -0.38, 2.0, 0.801, 0.807, 1.0, 1.015), sym('dr', -2.33, -0.43, 0.801, 0.807, 1.0, 1.015))},
    ix: {dash: '#2a2b2e', trim: '#383a3e', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true, bulge: true},
    // The smooth body: the square nose and flat-topped fenders with the hood's raised middle, the belt line stepping up
    // at the cab, the open bed; the Xtracab greenhouse with a raked windshield, door glass, a B-pillar and the rear
    // quarter window, the flat roof and the upright back with the sliding window. Lamps, grille, stripes and trim as
    // patches; bumpers, flares, mirrors and the running gear as parts; silver styled steel wheels
    smooth: {
      W: 0.825, nose: [2.05, 2.155, 5], tail: [-2.28, -2.335, 6], arch: [0.47, 0.43], track: 0.71,
      wv: [[-2.335, 0.97], [-1.98, 0.97], [-1.88, 1], [-0.97, 1], [-0.87, 0.97], [0.97, 0.97], [1.07, 1], [1.78, 1], [1.88, 0.97], [2.155, 0.97]],   // the body bulges out round the arches, under the flares
      rt: [[-2.335, 0.03], [-0.5, 0.03], [-0.38, 0.05], [0.975, 0.05], [1.05, 0.05], [2.155, 0.06]],
      zs: [[-2.335, 1.19], [-0.45, 1.19], [-0.38, 1.2], [0.94, 1.2], [1.02, 1.19], [2.08, 1.17], [2.155, 1.15]],
      cr: [[0.98, 0], [1.06, 0.018], [1.95, 0.018], [2.05, 0]],
      zb: [[-2.335, 0.66], [-2.26, 0.62], [1.9, 0.62], [2.0, 0.72], [2.155, 0.72]], bulge: 0.02,
      open: [{u: [-2.27, -0.5], floor: 0.94, wall: 0.07, mat: 'bed'}],
      gh: {zr: [[-0.38, 1.745], [-0.33, 1.755], [0.52, 1.755], [0.6, 1.71], [0.94, 1.22], [0.98, 1.205]], Wb: 0.78, Wt: 0.755, ws: [0.57, 0.54],
        side: [0.88, -0.33, 0, 1.2], pillars: [[-0.1, -0.04, 'paint']], back: {win: [1.29, 1.63], inset: 0.26}, belt: 0.84},
      decals: [
        ['nose', 0.5, 0.76, 0.86, 1.05, 'lens', {lens: 1}], ['nose', 0.47, 0.79, 0.8, 1.1, 'trim', {off: 0.002}],     // headlamps in the black panel
        ['nose', -0.47, 0.47, 0.8, 1.08, 'trim'], ['nose', -0.48, 0.48, 1.08, 1.1, 'chrome'], ['nose', -0.48, 0.48, 0.79, 0.8, 'chrome'],
        ['nose', -0.46, 0.46, 0.9, 0.915, 'chrome', {off: 0.004}], ['nose', -0.46, 0.46, 0.97, 0.985, 'chrome', {off: 0.004}],
        ['nose', -0.09, 0.09, 0.915, 0.995, 'chrome', {off: 0.006}],                                      // the badge
        ['nose', 0.76, 0.86, 0.8, 0.86, 'amber'], ['side', 2.02, 2.13, 0.8, 0.86, 'amber'], ['side', -2.325, -2.22, 0.95, 1.06, 'red'],
        ['tail', 0.67, 0.8, 0.86, 1.1, 'red'], ['tail', 0.67, 0.8, 0.8, 0.86, 'amber'], ['tail', 0.67, 0.8, 0.75, 0.8, 'clear'],
        ['tail', -0.66, 0.66, 1.165, 1.175, 'seam'], ['tail', 0.655, 0.665, 0.64, 1.17, 'seam'], ['tail', -0.52, 0.52, 0.8, 1.1, 'paint2', {off: 0.004}],
        ['tail', -0.08, 0.08, 1.115, 1.145, 'chrome'],                                                   // the tailgate, its panel and handle
        ['side', 0.975, 2.0, 1.03, 1.06, 'white'], ['side', -0.38, 0.975, 1.03, 1.06, 'white'], ['side', -2.33, -0.43, 1.03, 1.06, 'white'],
        ['side', 0.975, 2.0, 1.0, 1.015, 'flag'], ['side', -0.38, 0.975, 1.0, 1.015, 'flag'], ['side', -2.33, -0.43, 1.0, 1.015, 'flag'],
        ['side', -0.41, -0.4, 0.64, 1.19, 'trim'],                                                       // the gap between cab and bed
        ['side', -0.06, -0.05, 0.66, 1.19, 'seam'], ['side', 0.96, 0.97, 0.66, 1.19, 'seam'], ['side', 0.02, 0.14, 1.1, 1.125, 'trim', {off: 0.004}],
        ['side', -0.9, -0.76, 1.0, 1.1, 'trim', {s: -1}], ['side', -0.36, 0.95, 0.58, 0.64, 'trim'],
        ['top', 0.95, 1.04, -0.74, 0.74, 'trim'], ['top', 1.05, 2.0, 0.755, 0.762, 'seam'], ['top', -2.26, -0.43, 0.72, 0.8, 'trim']],
      parts: [
        ['round', 2.11, 2.225, -0.82, 0.82, 0.56, 0.72, 'chrome', {rr: 0.025}], ['round', 2.0, 2.13, 0.78, 0.83, 0.56, 0.72, 'chrome', {rr: 0.02}],
        ['box', 2.222, 2.234, 0.16, 0.8, 0.625, 0.655, 'rubber'], ['box', 2.225, 2.231, -0.15, 0.15, 0.585, 0.69, 'plate'], ['box', 2.222, 2.228, 0.55, 0.74, 0.67, 0.705, 'amber'],
        ['round', -2.45, -2.35, -0.82, 0.82, 0.56, 0.7, 'chrome', {rr: 0.02}], ['box', -2.456, -2.45, -0.15, 0.15, 0.575, 0.685, 'plate'],
        ['box', 2.06, 2.11, -0.74, 0.74, 0.5, 0.74, 'trim'],
        ['round', 0.82, 0.9, 0.86, 0.97, 1.2, 1.34, 'trim', {rr: 0.015}], ['box', 0.84, 0.9, 0.79, 0.86, 1.22, 1.25, 'trim'],
        ['round', 0.955, 1.895, 0.79, 0.845, 0.9, 0.955, 'trim', {rr: 0.012}],
        ['round', -1.895, -0.955, 0.79, 0.845, 0.9, 0.955, 'trim', {rr: 0.012}],
        ['box', -2.3, 2.05, 0.38, 0.46, 0.56, 0.66, 'under'],
        ['round', 1.32, 1.52, -0.18, 0.18, 0.3, 0.52, 'under', {rr: 0.06}], ['cyl', 1.4, 1.45, 0.18, 0.58, 0.37, 0.41, 'under', {axis: 'v'}], ['box', 1.3, 1.55, 0.25, 0.58, 0.32, 0.36, 'under'],
        ['cyl', 0.1, 1.3, 0.42, 0.46, 0.46, 0.5, 'under'],
        ['cyl', -1.475, -1.375, -0.58, 0.58, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.54, -1.3, -0.17, 0.17, 0.22, 0.52, 'under', {rr: 0.07}],
        ['box', -2.15, -0.75, 0.46, 0.54, 0.44, 0.52, 'under'],
        ['box', -0.05, 0.3, -0.2, 0.2, 0.4, 0.6, 'under'], ['cyl', 0.3, 1.32, -0.035, 0.035, 0.42, 0.48, 'under'], ['cyl', -1.33, -0.05, -0.04, 0.04, 0.42, 0.48, 'under'],
        ['box', 1.62, 2.1, -0.42, 0.42, 0.285, 0.315, 'under'], ['box', 1.68, 1.74, 0.3, 0.36, 0.315, 0.56, 'under'], ['cyl', -2.25, -1.89, -0.3, 0.3, 0.44, 0.58, 'tire', {axis: 'z'}],
        ['cyl', -2.38, -2.22, -0.62, -0.55, 0.43, 0.49, 'chrome']],
      wheel: {style: 'steel', hub: '#b8bab6'}
    }
  },
  roster: {tier: 1, name: 'Toyota Pickup SR5 Turbo Xtracab 4x4', price: 4200, years: [1986, 1988], drive: 'AWD'},
  family: 'Toyota Pickup', gen: 'N60 SR5 Turbo Xtracab 4x4 (1984-88)',
  engine: ['Toyota 22R-TE 2.4 turbo', 165], maker: 'toyota', engineCost: 1900,
  swaps: ['hilux81', 'pickup', 'pickup4x4', 'supra3', 'ls1'], swapInto: ['pickup'],
  sound: ['pickup', {lope: 0.2, tick: 0.035, gain: 1.1, tw: [2000, 4200], whistle: 1.2}], esl: '22r',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'A340H four-speed automatic'},
  truck: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
CARS.hilux86.cab3d = {parts: CARS.hilux86.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.35).concat([['g', -0.33, 0.94, -0.775, 0.775, 1.2, 1.7]])};
