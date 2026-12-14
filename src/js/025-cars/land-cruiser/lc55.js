// The 1978 Toyota Land Cruiser FJ55 station wagon (1967-80), the "Iron Pig": the 40 series' chassis stretched to a
// 2.70 m wheelbase under a four-door wagon body with a broad snout. The 2F 4.2 overhead-valve inline six (135 hp at
// 3,600 rpm, 285 Nm at 1,800, gross), the H41 four-speed, a part-time transfer case with a 1.99 low range on the
// special-ability key (2H, 4H, 4L), 3.70 axles on leaf springs front and rear, 7.00-15 tires, 1,870 kg. Its real size:
// 4.675 m long, 1.735 wide, 1.82 high, 2.70 m between the axles, about 1.40 m track, a long 1.12 m rear overhang. The
// face: round headlamps in the corners of a broad flat nose, a wide grille of chrome bars between them, amber signals
// under the lamps, a long hood with the fenders flush to it; a crease down the flanks, a high belt, four doors with vent
// windows, a long quarter window, a flat roof with chrome drip rails, an upright tailgate whose window winds down into
// it, tall tail lamps on the corners, chrome bumpers, the spare hung under the back
defineCar('lc55', {
  car: {
    fuel: 'carb',
    short: 'Land Cruiser FJ55', year: 1978, drive: 'rear', partTime: true, lowRange: 1.992, mass: 1870, r: 0.36, fd: 3.7,
    gears: [4.925, 2.643, 1.519, 1.0], rev: 4.925, gate: 'p4',
    hp: 135, hpRpm: 3600, peakTq: 285, tqPeak: 1800, idle: 650, redline: 4000, gaugeMax: 5000, wb: 2.7, front: 0.53, cyl: 6, inertia: 3.4,
    grip: [0.76, 0.76], eyeH: 1.5, eyeHor: 0.47, paint: '#5d6b4c', lowFrac: 0.8, idleTq: 0.4, cgH: 0.82, dragMul: 1.6,
    travel: [0.15, 0.2], bodyRoll: 0.14, leafHop: true, offGrip: 0.85, offDrag: 0.3, snowBase: 0.5, wetGrip: 0.72, wade: 0.7,
    engine: '2F 4.2 OHV inline six, two-barrel carburetor: 135 hp at 3,600 rpm, 285 Nm at 1,800 rpm', note: 'A part-time 4x4 with a 1.99 low range: press {k:h} for 2H, 4H and 4L. Long, heavy and patient',
    blurb: 'A 1978 Toyota Land Cruiser FJ55, the "Iron Pig": the FJ40\'s running gear under a long four-door wagon with a snout, the 2F six, a four-speed and low range. Room for the family and the mud.',
    dims: {len: 4.675, wid: 1.735, hgt: 1.82},
    // Its real size: 4.675 m long, 1.735 wide, 1.82 high, axles 2.70 m apart (0.85 m front and 1.125 m rear
    // overhang), 7.00-15 tires
    shape: {track: 0.7, tw: 0.095, hub: '#c9c9c4', axles: [-1.35, 1.35], parts: parts(
      // The chrome bumper with its rubber strip and the plate, the apron behind it
      full('c', 2.1, 2.2, 0.45, 0.45, 0.62), sym('c', 2.1, 2.19, 0.45, 0.86, 0.45, 0.62), full('k', 2.2, 2.205, 0.8, 0.52, 0.56),
      full('w', 2.205, 2.21, 0.15, 0.47, 0.6), sym('k', 1.95, 2.1, 0.4, 0.48, 0.42, 0.5),
      // The broad snout: the face with the round headlamps in chrome rings in its corners, the wide grille of chrome
      // bars in its chrome surround, a plain badge, the amber signals under the lamps
      nose(1.8, 2.08, 0.8675, 0.55, 1.0, 0.45), full('p', 2.06, 2.08, 0.78, 1.0, 1.035),
      full('c', 2.08, 2.088, 0.5, 0.74, 1.0), full('k', 2.088, 2.092, 0.47, 0.76, 0.98),
      full('c', 2.092, 2.098, 0.47, 0.785, 0.8), full('c', 2.092, 2.098, 0.47, 0.835, 0.85), full('c', 2.092, 2.098, 0.47, 0.885, 0.9), full('c', 2.092, 2.098, 0.47, 0.935, 0.95),
      full('c', 2.098, 2.104, 0.06, 0.84, 0.9),
      sym('c', 2.072, 2.086, 0.52, 0.74, 0.77, 0.99), sym('hl', 2.086, 2.094, 0.535, 0.725, 0.785, 0.975),
      sym('am', 2.064, 2.084, 0.55, 0.72, 0.64, 0.71),
      // The long hood with the fenders flush to it, rising a little to the cowl, its shut line; the front arch with
      // its rounded corners, the black well behind it, the amber side markers
      full('p', 1.3, 2.06, 0.82, 1.0, 1.065), full('p', 0.62, 1.3, 0.835, 1.0, 1.1), full('p', 0.62, 1.8, 0.8675, 0.86, 1.0),
      sym('p', 1.735, 1.8, 0.8, 0.8675, 0.79, 0.86), sym('p', 0.9, 0.965, 0.8, 0.8675, 0.79, 0.86), full('p', 0.55, 0.9, 0.8675, 0.5, 0.86),
      full('k', 0.91, 1.79, 0.59, 0.5, 0.86), sym('am', 1.9, 1.98, 0.8675, 0.873, 0.86, 0.9),
      full('k', 0.615, 0.62, 0.835, 1.0, 1.105), full('k', 0.55, 0.62, 0.78, 1.1, 1.15), full('p', 0.55, 0.62, 0.8675, 0.86, 1.15),
      // The flanks: four doors over the black rocker, the long rear quarter over the rear arch and its well; the crease
      // down the side, the shut lines, the handles, the fuel filler, the red rear markers
      full('p', -0.9, 0.55, 0.8675, 0.5, 1.15), full('p', -1.8, -0.9, 0.8675, 0.86, 1.15), full('p', -2.42, -1.8, 0.8675, 0.55, 1.15),
      sym('p', -0.965, -0.9, 0.8, 0.8675, 0.79, 0.86), sym('p', -1.8, -1.735, 0.8, 0.8675, 0.79, 0.86),
      full('k', -1.79, -0.91, 0.59, 0.5, 0.86), full('k', -0.88, 0.88, 0.84, 0.46, 0.5),
      sym('p', -2.42, 2.06, 0.8675, 0.873, 0.955, 0.975),
      sym('k', 0.545, 0.55, 0.8675, 0.872, 0.52, 1.14), sym('k', -0.455, -0.45, 0.8675, 0.872, 0.52, 1.14), sym('k', -1.255, -1.25, 0.8675, 0.872, 0.87, 1.14),
      sym('ks', -0.38, -0.27, 0.8675, 0.875, 1.03, 1.055), sym('ks', -1.18, -1.07, 0.8675, 0.875, 1.03, 1.055),
      [['k', -2.06, -1.96, 0.8675, 0.873, 1.0, 1.09]], sym('tl', -2.36, -2.28, 0.8675, 0.873, 0.86, 0.9),
      // The tail: tall lamps on the corners (amber turn signals on top), the tailgate's shut lines and handle, the
      // plate and its lamp, the chrome bumper with its rubber strip, the spare hung underneath, the tailpipe on the left
      sym('tl', -2.43, -2.42, 0.69, 0.845, 0.7, 0.97), sym('am', -2.43, -2.42, 0.69, 0.845, 0.97, 1.05),
      sym('k', -2.425, -2.42, 0.655, 0.665, 0.6, 1.15), full('k', -2.425, -2.42, 0.655, 0.6, 0.61), full('c', -2.432, -2.42, 0.13, 1.0, 1.03),
      full('w', -2.428, -2.42, 0.16, 0.66, 0.8), full('c', -2.436, -2.428, 0.08, 0.8, 0.82),
      full('c', -2.475, -2.42, 0.86, 0.45, 0.6), full('k', -2.48, -2.475, 0.8, 0.5, 0.54),
      full('k', -2.32, -1.86, 0.24, 0.3, 0.46), full('c', -2.12, -2.06, 0.08, 0.33, 0.47), [['c', -2.47, -2.2, -0.62, -0.56, 0.34, 0.4]],
      // The greenhouse: the windshield raked back in steps with the painted A-pillars beside it, the front door glass
      // with its vent window, the B and C pillars, the rear door and the long quarter glass, the thick D-pillars and the
      // tailgate's window between them, the flat roof with its chrome drip rails
      full('g', -0.45, 0.55, 0.8, 1.15, 1.34), full('g', -0.45, 0.45, 0.78, 1.34, 1.53), full('g', -0.45, 0.34, 0.76, 1.53, 1.7),
      sym('p', 0.5, 0.56, 0.8, 0.81, 1.15, 1.34), sym('p', 0.4, 0.46, 0.78, 0.79, 1.34, 1.53), sym('p', 0.29, 0.35, 0.76, 0.77, 1.53, 1.7),
      sym('p', 0.27, 0.3, 0.76, 0.81, 1.15, 1.6),
      sym('p', -0.53, -0.45, 0.785, 0.805, 1.15, 1.7), full('g', -1.2, -0.53, 0.79, 1.17, 1.68), sym('p', -1.3, -1.2, 0.785, 0.805, 1.15, 1.7),
      full('g', -2.25, -1.3, 0.79, 1.17, 1.68), sym('r', -2.42, -2.25, 0.66, 0.805, 1.15, 1.7),
      full('g', -2.428, -2.42, 0.66, 1.2, 1.64), full('r', -2.42, -2.38, 0.66, 1.15, 1.2), full('r', -2.42, -2.36, 0.66, 1.64, 1.7),
      full('r', -2.42, 0.31, 0.805, 1.7, 1.79), full('r', -2.3, 0.22, 0.7, 1.79, 1.82), sym('c', -2.38, 0.29, 0.805, 0.815, 1.69, 1.71),
      // Mirrors on the doors' front corners, the wipers
      sym('k', 0.44, 0.5, 0.8675, 0.95, 1.15, 1.19), sym('c', 0.42, 0.47, 0.93, 1.03, 1.15, 1.29), sym('k', 0.57, 0.6, 0.12, 0.5, 1.15, 1.17),
      // Underneath: the differentials and the leaf springs
      full('k', 1.27, 1.43, 0.16, 0.24, 0.44), full('k', -1.43, -1.27, 0.16, 0.24, 0.46), sym('k', 0.8, 1.9, 0.4, 0.48, 0.44, 0.5), sym('k', -1.9, -0.8, 0.4, 0.48, 0.44, 0.5))},
    ix: {dash: '#34322f', trim: '#4a4540', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true, long: true},
    // The smooth body: a long box with rounded edges. The broad snout rounds off only at its corners, the hood and
    // fenders are one wide surface sloping gently to the nose, the flanks are flat with a crease, the tail is flat and
    // upright. The greenhouse stands on the high belt: a raked windshield, flat sides with four pillars, a flat roof
    // and an upright back with the tailgate window. Face, tail lamps, plate and bumpers are thin parts on the flat ends;
    // seams, handles and markers are decals; mirrors, drip rails and the spare are parts; plain steel wheels
    smooth: {
      W: 0.8675, nose: [1.97, 2.085, 5], tail: [-2.33, -2.42, 6], arch: [0.46, 0.4], track: 0.7,
      zs: [[-2.42, 1.15], [0.55, 1.15], [0.64, 1.1], [1.3, 1.075], [1.9, 1.05], [2.02, 1.02], [2.085, 0.99]],
      zb: [[-2.42, 0.58], [-2.0, 0.52], [1.9, 0.52], [2.085, 0.56]],
      cr: [[-2.42, 0], [0.5, 0], [0.7, 0.012], [2.0, 0.012], [2.085, 0]],
      rt: [[-2.42, 0.04], [0.5, 0.04], [0.8, 0.07], [2.085, 0.07]], rb: 0.04, bulge: 0.012,
      gh: {
        zr: [[-2.405, 1.7], [-2.37, 1.78], [-2.28, 1.81], [0.1, 1.81], [0.2, 1.795], [0.28, 1.73], [0.37, 1.56], [0.47, 1.36], [0.57, 1.15]],
        Wb: [[-2.405, 0.8], [-2.3, 0.81], [0.57, 0.81]], Wt: [[-2.405, 0.75], [-2.3, 0.77], [0.57, 0.77]],
        ws: [0.24, 0.21], side: [0.5, -2.27, 0, 1.2], belt: 0.62,
        pillars: [[0.27, 0.3, 'paint'], [-0.53, -0.45, 'paint'], [-1.3, -1.2, 'paint']],
        back: {win: [1.22, 1.65], inset: 0.15}},
      decals: [
        ['side', -2.42, 2.06, 0.955, 0.975, 'paint2', {off: 0.004}],                                                      // the crease down the flanks
        ['side', 0.545, 0.553, 0.52, 1.14, 'seam'], ['side', -0.454, -0.446, 0.52, 1.14, 'seam'], ['side', -1.254, -1.246, 0.87, 1.14, 'seam'],   // shut lines
        ['side', -0.38, -0.27, 1.03, 1.055, 'chrome', {off: 0.005}], ['side', -1.18, -1.07, 1.03, 1.055, 'chrome', {off: 0.005}],   // the handles
        ['side', 1.9, 1.98, 0.86, 0.9, 'amber'], ['side', -2.36, -2.28, 0.86, 0.9, 'red'],                                   // side markers
        ['side', -2.06, -1.96, 1.0, 1.09, 'trim', {s: 1}],                                                                   // the fuel filler
        ['side', -0.88, 0.88, 0.5, 0.53, 'trim'],                                                                            // the rocker's edge
        ['top', 0.62, 0.628, -0.82, 0.82, 'seam'], ['top', 0.55, 0.62, -0.78, 0.78, 'trim']],                                // hood shut line, cowl
      // (the flat nose and tail take their grille, lamps and plate as thin parts: a decal there would be smeared)
      parts: [
        ['box', 2.072, 2.088, -0.5, 0.5, 0.74, 1.0, 'chrome'], ['box', 2.088, 2.092, -0.47, 0.47, 0.76, 0.98, 'trim'],      // the grille in its surround
        ['box', 2.092, 2.098, -0.47, 0.47, 0.785, 0.8, 'chrome'], ['box', 2.092, 2.098, -0.47, 0.47, 0.835, 0.85, 'chrome'],
        ['box', 2.092, 2.098, -0.47, 0.47, 0.885, 0.9, 'chrome'], ['box', 2.092, 2.098, -0.47, 0.47, 0.935, 0.95, 'chrome'],
        ['box', 2.098, 2.104, -0.06, 0.06, 0.84, 0.9, 'chrome'],                                                             // the badge
        ['cyl', 2.06, 2.086, 0.52, 0.74, 0.77, 0.99, 'chrome'], ['cyl', 2.07, 2.094, 0.535, 0.725, 0.785, 0.975, 'lens', {lens: 1}],   // headlamps
        ['box', 2.06, 2.084, 0.55, 0.72, 0.64, 0.71, 'amber'],                                                               // signals
        ['round', 2.1, 2.2, -0.86, 0.86, 0.45, 0.62, 'chrome', {rr: 0.02}], ['box', 2.199, 2.206, -0.8, 0.8, 0.52, 0.56, 'rubber'],   // the bumper
        ['box', 2.2, 2.21, -0.15, 0.15, 0.47, 0.6, 'plate'], ['box', 1.95, 2.1, 0.4, 0.48, 0.42, 0.5, 'under'],
        ['round', 0.42, 0.47, 0.93, 1.03, 1.15, 1.29, 'chrome', {rr: 0.02}], ['box', 0.44, 0.5, 0.86, 0.95, 1.15, 1.19, 'trim'],   // mirrors
        ['box', -2.38, 0.29, 0.8, 0.815, 1.69, 1.71, 'chrome'],                                                              // drip rails
        ['box', -2.432, -2.41, 0.69, 0.845, 0.7, 0.97, 'red'], ['box', -2.432, -2.41, 0.69, 0.845, 0.97, 1.05, 'amber'],     // tail lamps
        ['box', -2.427, -2.415, 0.655, 0.665, 0.6, 1.15, 'seam'], ['box', -2.432, -2.415, -0.13, 0.13, 1.0, 1.03, 'chrome'],  // tailgate
        ['box', -2.428, -2.415, -0.16, 0.16, 0.66, 0.8, 'plate'], ['box', -2.436, -2.415, -0.08, 0.08, 0.8, 0.82, 'chrome'],
        ['round', -2.475, -2.41, -0.86, 0.86, 0.45, 0.6, 'chrome', {rr: 0.02}], ['box', -2.48, -2.474, -0.8, 0.8, 0.5, 0.54, 'rubber'],
        ['cyl', -2.32, -1.86, -0.24, 0.24, 0.3, 0.46, 'tire', {axis: 'z'}], ['cyl', -2.2, -1.98, -0.12, 0.12, 0.33, 0.465, 'rimdk', {axis: 'z'}],   // the spare
        ['cyl', -2.47, -2.2, -0.62, -0.56, 0.34, 0.4, 'chrome'],                                                              // the tailpipe
        ['box', 1.27, 1.43, -0.16, 0.16, 0.24, 0.44, 'under'], ['box', -1.43, -1.27, -0.16, 0.16, 0.24, 0.46, 'under']],      // differentials
      wheel: {style: 'steel', hub: '#c9c9c4'}
    }
  },
  roster: {tier: 1, name: 'Toyota Land Cruiser FJ55', price: 8500, years: [1975, 1980]},
  family: 'Toyota Land Cruiser', gen: 'FJ55 (1967-80)',
  engine: ['Toyota 2F 4.2 six', 290], maker: 'toyota', engineCost: 1600,
  swaps: ['lc25', 'lc40', 'billtruck', 'caprice85', 'ls1'],
  sound: ['i6', {pk1: [105, 8], lope: 0.1, tick: 0.035, rasp: 0.25, gain: 1.05, whistle: 0}],
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.lc55.cab3d = {parts: CARS.lc55.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.5).concat([['g', -0.45, 0.55, -0.8, 0.8, 1.15, 1.7]])};
