// The 1999 Subaru Impreza WRC99: the works World Rally Car, on the GC8's two-door coupe. The EJ20 turbo boxer breathing
// through the rules' 34 mm restrictor (300 hp at 5,500 rpm, 470 Nm at 4,000) with anti-lag, the first paddle-shifted
// six-speed in the championship (electro-hydraulic: no clutch pedal once moving, one gear at a time; autoClutch and
// sequential, the clutch opening for 0.07 s a shift), active differentials sharing the drive about 45/55, 1,230 kg (the
// rules' minimum), 4.34 m long, 1.77 wide over the arches, 1.39 high, 2.52 m between the axles, 1.51 m track, on
// tarmac tires and long-travel suspension. In a rally livery of our own (made-up shapes, no real team's colors or names).
// The ratios are a tarmac set of our own (top about 128 mph)
CARS.wrc99 = rosterCar('wrc99', {
  short: 'Impreza WRC99', year: 1999, drive: 'awd', awdFront: 0.45, mass: 1230, r: 0.32, fd: 4.3, gears: [2.92, 2.11, 1.67, 1.36, 1.14, 0.98], rev: 3.0, gate: 'seq6',
  hp: 300, hpRpm: 5500, peakTq: 470, tqPeak: 4000, idle: 1100, redline: 7200, gaugeMax: 9000, wb: 2.52, front: 0.58, cyl: 4, inertia: 3.5,
  grip: [1.12, 1.22], eyeH: 1.0, paint: '#1f3f91', lowFrac: 0.6, cgH: 0.44, dragMul: 1.15, travel: [0.2, 0.26], offGrip: 0.86, offDrag: 0.35,
  autoClutch: true, shiftTime: 0.07, sequential: true,
  stockTurbo: true, boostPsi: 22, spoolLo: 2600, spoolHi: 3600, offBoost: 0.55, antiLag: 0.8,
  engine: 'EJ20 2.0 turbo flat four through a 34 mm restrictor, with anti-lag: 300 hp at 5,500 rpm, 470 Nm at 4,000 rpm', note: 'A works rally car. Paddle-shifted six-speed, one gear at a time, no clutch pedal once moving; anti-lag keeps the turbo spinning',
  blurb: 'The 1999 Subaru Impreza WRC99, a works World Rally Car on the two-door coupe: the restricted EJ20 turbo boxer with anti-lag, 300 hp and 470 Nm, a paddle-shifted sequential six-speed, active all-wheel drive, 1,230 kg, wide arches, the big wing, gold wheels and a livery of our own.',
  // Its real size: 4.34 m long, 1.77 wide over the arches (1.69 at the doors), 1.39 high, axles 2.52 m apart, 1.51 m track,
  // wide tarmac tires on gold wheels
  shape: {track: 0.755, tw: 0.13, hub: '#c9a227', axles: [-1.26, 1.26], parts: parts(
    // The face: the bumper (a middle and two corners), its black lip, the big intake with a bar across it, the fog
    // lamps and amber corner lamps; above it the nose with the large headlamps, the narrow grille and the badge
    nose(2.1, 2.19, 0.8, 0.2, 0.52, 0.42), full('k', 2.1, 2.2, 0.84, 0.15, 0.2),                         // the splitter
    full('k', 2.19, 2.2, 0.42, 0.26, 0.44), full('p', 2.195, 2.205, 0.42, 0.34, 0.36),
    sym('hlt', 2.18, 2.2, 0.5, 0.7, 0.29, 0.39), sym('am', 2.17, 2.196, 0.6, 0.78, 0.44, 0.5),
    nose(1.64, 2.1, 0.845, 0.22, 0.66, 0.4),
    sym('hl', 2.05, 2.112, 0.4, 0.8, 0.53, 0.65), full('k', 2.08, 2.115, 0.38, 0.54, 0.64), full('c', 2.115, 2.12, 0.08, 0.57, 0.61),
    // The hood over the front wheels, stepping up to the black cowl, the arches left open; the STI scoop on top
    full('p', 1.3, 1.64, 0.845, 0.56, 0.73), full('p', 0.88, 1.3, 0.845, 0.56, 0.79), full('k', 0.88, 0.98, 0.78, 0.79, 0.85),
    // The wide arches: a flare round each wheel standing out to 1.77 m
    sym('p', 0.88, 1.64, 0.845, 0.885, 0.55, 0.62), sym('p', 1.6, 1.64, 0.845, 0.885, 0.24, 0.55), sym('p', 0.88, 0.92, 0.845, 0.885, 0.24, 0.55),
    full('k', 0.9, 1.62, 0.6, 0.2, 0.56),                                                                 // the wheel wells
    full('p', 1.12, 1.55, 0.34, 0.73, 0.86), full('k', 1.55, 1.56, 0.3, 0.79, 0.85),                      // the hood scoop
    sym('k', 1.36, 1.56, 0.44, 0.68, 0.73, 0.736),                                                         // hood louvers
    // The long coupe doors and the sills, the rear quarters over their flares, the trunk and the tail
    full('p', -0.9, 0.88, 0.845, 0.22, 0.9), sym('p', -0.9, 0.88, 0.845, 0.87, 0.2, 0.28),
    full('p', -1.64, -0.9, 0.845, 0.56, 0.9), full('k', -1.62, -0.9, 0.6, 0.2, 0.56),
    sym('p', -1.64, -0.88, 0.845, 0.885, 0.55, 0.62), sym('p', -0.92, -0.88, 0.845, 0.885, 0.24, 0.55), sym('p', -1.64, -1.6, 0.845, 0.885, 0.24, 0.55),
    full('p', -2.06, -1.64, 0.83, 0.24, 0.9), full('p', -2.06, -1.5, 0.78, 0.9, 0.925),                  // the tail narrows a little
    full('p', -2.13, -2.06, 0.8, 0.22, 0.5), full('k', -2.15, -2.04, 0.76, 0.19, 0.23),
    sym('tl', -2.08, -2.06, 0.42, 0.83, 0.68, 0.84), sym('tl', -2.04, -1.94, 0.83, 0.836, 0.7, 0.82), full('tr', -2.07, -2.06, 0.42, 0.7, 0.82),
    full('w', -2.135, -2.13, 0.17, 0.3, 0.42), [['c', -2.16, -2.11, -0.62, -0.48, 0.24, 0.32]],
    // The big WRC wing on its stands, as wide as the body, with tall end plates
    sym('s', -1.98, -1.9, 0.5, 0.58, 0.925, 1.1), full('s', -2.1, -1.8, 0.8, 1.1, 1.14), sym('s', -2.1, -1.82, 0.78, 0.82, 1.0, 1.18),
    // Mirrors and the door handle, well back on the long door
    sym('k', 0.66, 0.8, 0.845, 0.98, 0.9, 1.0), sym('ks', -0.52, -0.4, 0.845, 0.853, 0.84, 0.87),
    // The greenhouse, narrower than the body: the windshield raked in steps, the frameless side glass, the roof, then the
    // sloping rear window between the sail panels
    full('g', -1.0, 0.95, 0.79, 0.9, 1.05), full('g', -1.0, 0.62, 0.76, 1.05, 1.2), full('g', -1.0, 0.28, 0.72, 1.2, 1.33),
    full('r', -1.05, 0.0, 0.68, 1.33, 1.39),
    // The coupe's thin black B-pillar between the door glass and the quarter window, following the glass's steps
    sym('rk', -0.6, -0.54, 0.785, 0.795, 0.9, 1.05), sym('rk', -0.6, -0.54, 0.755, 0.765, 1.05, 1.2), sym('rk', -0.6, -0.54, 0.715, 0.725, 1.2, 1.33),
    // The roof vent feeding the cabin, its mouth facing forward
    full('r', -0.12, 0.15, 0.16, 1.39, 1.41), full('rk', 0.15, 0.16, 0.13, 1.395, 1.405),
    full('g', -1.25, -1.0, 0.66, 0.9, 1.26), full('g', -1.5, -1.25, 0.63, 0.9, 1.07),
    sym('r', -1.25, -1.0, 0.66, 0.76, 0.9, 1.26), sym('r', -1.5, -1.25, 0.63, 0.78, 0.9, 1.07),
    // The livery: a yellow stripe sweeping up from the front bumper along the doors and over the rear quarter, white
    // number panels on the front doors with a black 7 (each side drawn to read the right way round), red and black
    // sponsor-style blocks behind them, white blocks on the front fenders
    sym('dy', 1.64, 2.1, 0.846, 0.854, 0.32, 0.4), sym('dy', 0.2, 0.88, 0.846, 0.854, 0.3, 0.38), sym('dy', -0.3, 0.2, 0.846, 0.854, 0.36, 0.44),
    sym('dy', -0.9, -0.3, 0.846, 0.854, 0.44, 0.52), sym('dy', -1.64, -0.9, 0.846, 0.854, 0.64, 0.72), sym('dy', -2.06, -1.64, 0.831, 0.839, 0.62, 0.7),
    sym('dw', 0.18, 0.72, 0.846, 0.855, 0.54, 0.82),
    [['dn', 0.33, 0.57, 0.855, 0.862, 0.74, 0.77], ['dn', 0.47, 0.57, 0.855, 0.862, 0.69, 0.74], ['dn', 0.42, 0.52, 0.855, 0.862, 0.64, 0.69], ['dn', 0.37, 0.47, 0.855, 0.862, 0.58, 0.64]],
    [['dn', 0.33, 0.57, -0.862, -0.855, 0.74, 0.77], ['dn', 0.33, 0.43, -0.862, -0.855, 0.69, 0.74], ['dn', 0.38, 0.48, -0.862, -0.855, 0.64, 0.69], ['dn', 0.43, 0.53, -0.862, -0.855, 0.58, 0.64]],
    sym('dr', -0.8, -0.32, 0.846, 0.854, 0.74, 0.82), sym('dk', -0.8, -0.32, 0.846, 0.854, 0.64, 0.72), sym('dw', 1.3, 1.75, 0.846, 0.854, 0.63, 0.69),
    // The roof number (read from behind) and a yellow banner across the top of the rear window
    [['rd', -0.8, -0.2, -0.3, 0.3, 1.39, 1.395]],
    [['rn', -0.36, -0.29, -0.17, 0.17, 1.395, 1.4], ['rn', -0.43, -0.36, 0.05, 0.17, 1.395, 1.4], ['rn', -0.5, -0.43, -0.01, 0.11, 1.395, 1.4],
     ['rn', -0.57, -0.5, -0.07, 0.05, 1.395, 1.4], ['rn', -0.64, -0.57, -0.12, 0.0, 1.395, 1.4], ['rn', -0.71, -0.64, -0.16, -0.04, 1.395, 1.4]],
    full('db', -1.256, -1.25, 0.6, 1.17, 1.24),
    // Mud flaps behind all four wheels
    sym('mf', 0.86, 0.88, 0.6, 0.84, 0.08, 0.36), sym('mf', -1.66, -1.64, 0.6, 0.83, 0.07, 0.36))},
  ix: {dash: '#1b1b1e', trim: '#26262a', hoodY: 0.655, wheel: 3, cluster: 'pod', scoop: true},
  dims: {len: 4.34, wid: 1.77, hgt: 1.39},
  // The smooth body: the coupe's compact, rounded shell with the flares standing out round all four wheels (wv pulls the
  // doors and the ends in between them), the low nose with its big intake, the hood with its scoop and louvers rising
  // to the cowl; a raked windshield, a short rounded roof with the cabin's air vent on it, frameless glass with a thin
  // black B-pillar and the quarter window behind it, the rear window falling to a short deck. Lamps, grille, intake and
  // the livery (the yellow sweep, the number panels and the 7, the sponsor-style blocks) are patches; the splitter,
  // scoop, mirrors, the big wing with its end plates, the roof vent and its number panel, the mud flaps and the
  // tailpipe are parts; gold ten-spoke wheels.
  smooth: {
    W: 0.885, nose: [1.75, 2.2, 2.6], tail: [-1.85, -2.14, 3.0], arch: [0.36, 0.295], track: 0.755,
    wv: [[-2.14, 0.94], [-1.72, 0.955], [-1.62, 1], [-0.9, 1], [-0.8, 0.955], [0.8, 0.955], [0.9, 1], [1.62, 1], [1.72, 0.955], [2.2, 0.94]],
    zs: [[-2.14, 0.82], [-2.1, 0.88], [-2.04, 0.915], [-1.9, 0.925], [-1.55, 0.925], [-1.2, 0.91], [-0.6, 0.9], [0.6, 0.9], [0.9, 0.87],
      [1.0, 0.8], [1.3, 0.78], [1.64, 0.735], [1.9, 0.7], [2.08, 0.66], [2.16, 0.6], [2.2, 0.52]],          // the shoulder: deck, belt line, fender tops
    cr: [[-2.14, 0], [-2.0, 0.01], [-1.6, 0.01], [-1.5, 0], [0.9, 0], [1.02, 0.015], [1.9, 0.015], [2.2, 0]],   // crown of the deck and hood
    zb: [[-2.14, 0.3], [-2.12, 0.22], [-2.0, 0.21], [-1.0, 0.2], [1.0, 0.2], [2.1, 0.21], [2.18, 0.24], [2.2, 0.3]],
    rt: [[-2.14, 0.08], [-1.5, 0.08], [-1.2, 0.045], [0.8, 0.045], [1.1, 0.08], [2.2, 0.08]],
    gh: {
      zr: [[-1.56, 0.925], [-1.5, 0.96], [-1.38, 1.04], [-1.25, 1.12], [-1.1, 1.22], [-0.95, 1.3], [-0.75, 1.36], [-0.4, 1.39], [-0.1, 1.39],
        [0.05, 1.372], [0.2, 1.32], [0.4, 1.22], [0.6, 1.11], [0.8, 0.99], [0.92, 0.91], [0.96, 0.9]],      // the greenhouse's top line
      Wb: [[-1.56, 0.68], [-1.2, 0.77], [0.6, 0.79], [0.96, 0.74]], Wt: [[-1.56, 0.56], [-1.0, 0.64], [-0.4, 0.68], [0.1, 0.67], [0.96, 0.58]],
      ws: [0.12, 0.09], rw: [-0.98, -1.01], side: [0.9, -1.05, 0.3, 0.9], pillars: [[-0.6, -0.54, 'trim']]},
    decals: [
      // the face: headlamps, the grille and badge, the intake with the bar across it, the fog and corner lamps
      ['nose', 0.4, 0.84, 0.53, 0.65, 'lens', {lens: 1}], ['nose', -0.38, 0.38, 0.54, 0.64, 'trim'], ['nose', -0.04, 0.04, 0.57, 0.61, 'chrome', {off: 0.005}],
      ['nose', -0.42, 0.42, 0.26, 0.44, 'trim'], ['nose', -0.42, 0.42, 0.34, 0.36, 'paint', {off: 0.005}],
      ['nose', 0.5, 0.7, 0.29, 0.39, 'clear'], ['nose', 0.6, 0.86, 0.44, 0.5, 'amber'], ['nose', -1.0, 1.0, 0.517, 0.523, 'seam'],
      ['top', 0.88, 0.98, -0.78, 0.78, 'trim'], ['top', 1.36, 1.56, 0.44, 0.68, 'trim'],                     // the cowl, the hood louvers
      ['side', 0.875, 0.883, 0.3, 0.86, 'seam'], ['side', -0.625, -0.617, 0.3, 0.88, 'seam'], ['side', -0.52, -0.4, 0.84, 0.87, 'trim', {off: 0.004}],   // the door, its handle
      // the livery: the yellow sweep, white number panels with the 7 (drawn to read the right way on each side), the
      // red and black blocks behind them and the white blocks on the front fenders (over the arches a little higher than
      // the boxes', clear of the rounded wheel openings)
      ['side', 1.64, 2.12, 0.32, 0.4, 'yellow'], ['side', 0.2, 0.88, 0.3, 0.38, 'yellow'], ['side', -0.3, 0.2, 0.36, 0.44, 'yellow'],
      ['side', -0.9, -0.3, 0.44, 0.52, 'yellow'], ['side', -1.64, -0.9, 0.67, 0.75, 'yellow', {off: 0.007}], ['side', -2.06, -1.64, 0.66, 0.74, 'yellow'],
      ['side', 0.18, 0.72, 0.54, 0.82, 'white'],
      ['side', 0.33, 0.57, 0.74, 0.77, 'black', {s: 1, off: 0.005}], ['side', 0.47, 0.57, 0.69, 0.74, 'black', {s: 1, off: 0.005}],
      ['side', 0.42, 0.52, 0.64, 0.69, 'black', {s: 1, off: 0.005}], ['side', 0.37, 0.47, 0.58, 0.64, 'black', {s: 1, off: 0.005}],
      ['side', 0.33, 0.57, 0.74, 0.77, 'black', {s: -1, off: 0.005}], ['side', 0.33, 0.43, 0.69, 0.74, 'black', {s: -1, off: 0.005}],
      ['side', 0.38, 0.48, 0.64, 0.69, 'black', {s: -1, off: 0.005}], ['side', 0.43, 0.53, 0.58, 0.64, 'black', {s: -1, off: 0.005}],
      ['side', -0.8, -0.32, 0.74, 0.82, 'flag'], ['side', -0.8, -0.32, 0.64, 0.72, 'black'], ['side', 1.3, 1.62, 0.67, 0.73, 'white', {off: 0.007}],
      // the tail: lamps wrapping round, the dark panel between them, the plate, the bumper line and the trunk lid
      ['tail', 0.42, 0.98, 0.68, 0.84, 'red'], ['tail', -0.42, 0.42, 0.7, 0.82, 'dred'], ['side', -2.04, -1.94, 0.7, 0.82, 'red'],
      ['tail', -0.17, 0.17, 0.3, 0.42, 'plate'], ['tail', -1.0, 1.0, 0.497, 0.503, 'seam'],
      ['top', -2.04, -1.52, 0.74, 0.748, 'seam'], ['top', -1.525, -1.517, -0.74, 0.74, 'seam']],
    parts: [
      ['round', 2.04, 2.2, -0.6, 0.6, 0.15, 0.2, 'trim', {rr: 0.01}], ['round', 1.94, 2.16, 0.6, 0.82, 0.15, 0.2, 'trim', {rr: 0.01}],   // the splitter
      ['round', 1.12, 1.56, -0.34, 0.34, 0.72, 0.86, 'paint', {rr: 0.03, face: 'trim', zf: 0.85}],          // the hood scoop
      ['round', 0.66, 0.8, 0.8, 0.98, 0.9, 1.0, 'trim', {rr: 0.03}],                                        // the mirrors
      ['round', -2.1, -1.8, -0.8, 0.8, 1.1, 1.14, 'paint', {rr: 0.014}],                                    // the wing, its stands and end plates
      ['round', -1.98, -1.9, 0.5, 0.58, 0.9, 1.105, 'paint', {rr: 0.02}], ['box', -2.1, -1.82, 0.78, 0.82, 1.0, 1.18, 'paint'],
      ['round', -0.12, 0.15, -0.16, 0.16, 1.37, 1.41, 'paint', {rr: 0.02, face: 'trim'}],                   // the roof vent, its mouth forward
      ['box', -0.8, -0.2, -0.3, 0.3, 1.384, 1.394, 'white'],                                                // the roof's number panel and the 7, read from behind
      ['box', -0.36, -0.29, -0.17, 0.17, 1.394, 1.4, 'black', {one: true}], ['box', -0.43, -0.36, 0.05, 0.17, 1.394, 1.4, 'black', {one: true}],
      ['box', -0.5, -0.43, -0.01, 0.11, 1.394, 1.4, 'black', {one: true}], ['box', -0.57, -0.5, -0.07, 0.05, 1.394, 1.4, 'black', {one: true}],
      ['box', -0.64, -0.57, -0.12, 0.0, 1.394, 1.4, 'black', {one: true}], ['box', -0.71, -0.64, -0.16, -0.04, 1.394, 1.4, 'black', {one: true}],
      ['box', 0.86, 0.88, 0.6, 0.84, 0.08, 0.36, 'flag'], ['box', -1.66, -1.64, 0.6, 0.83, 0.07, 0.36, 'flag'],   // mud flaps behind all four wheels
      ['cyl', -2.16, -2.11, -0.62, -0.48, 0.24, 0.32, 'chrome']],                                           // the tailpipe
    wheel: {style: 'alloy', spokes: 10, hub: '#c9a227'}
  }
});
// Its cab, the same way: the model's parts with one windshield pane in place of the stepped glass (the STI's stepped
// windshield as one pane), and the roof carried forward to the header so the cockpit has a lid
CARS.wrc99.cab3d = {parts: CARS.wrc99.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.95, -0.79, 0.79, 0.9, 1.33], ['r', -1.05, 0.4, -0.68, 0.68, 1.33, 1.39]])};
