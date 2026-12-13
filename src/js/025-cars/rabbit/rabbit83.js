// The US-built Mk1 Rabbits: the hatchback, and the little front-drive pickup with its famous 1.6 diesel.
// The 1983 Rabbit from Westmoreland, Pennsylvania: the two-door hatch with the US face of 1981-84 (rectangular sealed-beam
// headlamps in a black grille band, big black five-mile-an-hour bumpers with a bright strip and the amber turn lamps
// in their ends), the 1.7 on Bosch CIS injection and a five-speed. Its real size: 3.945 m long over the bumpers (the
// European Golf is 3.71), 1.61 m wide, 1.41 m high, 2.40 m between the axles, a 1.39 m front track, 175/70SR13 tires on
// steel wheels with full covers. The Giugiaro shape: a flat hood, a crisp shoulder, an upright glasshouse with a long
// door, a small quarter window and the very wide C-pillar running down to the hatch, wide tail lamps under the hatch.
CARS.rabbit83 = rosterCar('rabbit83', {
  fuel: 'mech',   // mechanical injection (Bosch CIS, or the diesel's injection pump): no ECU either
  short: 'Rabbit', year: 1983, drive: 'front', mass: 840, r: 0.28, fd: 3.89, gears: [3.45, 1.94, 1.29, 0.91, 0.75], rev: 3.17,
  hp: 74, hpRpm: 5000, peakTq: 122, tqPeak: 3000, idle: 850, redline: 6000, gaugeMax: 7000, wb: 2.4, front: 0.62, cyl: 4, inertia: 4,
  grip: [0.895, 0.895], eyeH: 1.15, eyeHor: 0.45, paint: '#2d4a6e', gate: 'l5', frontDriveShare: 0.5,
  engine: '1.7 eight valve: 74 hp at 5,000 rpm, 122 Nm at 3,000 rpm', note: 'Built in Pennsylvania, light, simple and slow. Wring it out',
  blurb: 'A 1983 VW Rabbit: the American-built Golf, with square headlights, big five-mile-an-hour bumpers and a 1.7 that needs every rev.',
  dims: {len: 3.945, wid: 1.61, hgt: 1.41},
  shape: {track: 0.695, tw: 0.0875, hub: '#b4b5b0', axles: [-1.2, 1.2], parts: parts(
    // The big US bumper: a black beam (a middle and two corners) with a bright strip along its face, the amber turn
    // lamps in its ends and end caps wrapping back to the fenders; the small black air dam under it
    [['k', 1.935, 2.045, -0.5, 0.5, 0.3, 0.52]], sym('k', 1.935, 2.03, 0.5, 0.77, 0.3, 0.52), sym('k', 1.78, 1.935, 0.75, 0.805, 0.31, 0.5),
    full('c', 2.045, 2.05, 0.46, 0.405, 0.43), sym('am', 2.03, 2.04, 0.56, 0.72, 0.39, 0.46),
    full('k', 1.8, 1.95, 0.66, 0.21, 0.3),
    // The face: the black grille band right across, holding the rectangular headlamps, a bright strip along its top
    // and the round badge in the middle; the painted valance between it and the bumper
    nose(1.52, 1.925, 0.8, 0.3, 0.77, 0.48),
    full('k', 1.925, 1.935, 0.765, 0.52, 0.745), full('c', 1.935, 1.94, 0.47, 0.733, 0.743),
    full('k', 1.935, 1.938, 0.46, 0.6, 0.61), full('k', 1.935, 1.938, 0.46, 0.655, 0.665),                 // grille bars
    sym('hl', 1.935, 1.945, 0.5, 0.7, 0.56, 0.705), full('c', 1.938, 1.948, 0.05, 0.6, 0.67),
    sym('am', 1.74, 1.84, 0.8, 0.807, 0.55, 0.6),                                                           // side markers
    // The flat hood rising gently to the black cowl, over the fenders; the arches open with rounded corners, black
    // wheel wells behind them
    full('p', 1.2, 1.52, 0.805, 0.6, 0.8), full('p', 0.9, 1.2, 0.805, 0.6, 0.835), full('k', 0.86, 0.97, 0.74, 0.835, 0.86),
    full('k', 1.2, 1.205, 0.6, 0.8, 0.803),                                                                 // hood shut line
    sym('p', 0.92, 0.98, 0.79, 0.805, 0.52, 0.6), sym('p', 1.42, 1.48, 0.79, 0.805, 0.52, 0.6),
    full('k', 0.92, 1.5, 0.6, 0.22, 0.6),
    // The long door and the sills, the rear quarter over its wheel, and the tail (a middle and two sides)
    full('p', -0.92, 0.9, 0.805, 0.24, 0.88), sym('k', -0.92, 0.92, 0.79, 0.808, 0.22, 0.27),
    full('p', -1.52, -0.92, 0.805, 0.6, 0.9), full('k', -1.5, -0.92, 0.6, 0.22, 0.6),
    sym('p', -1.48, -1.42, 0.79, 0.805, 0.52, 0.6), sym('p', -0.98, -0.92, 0.79, 0.805, 0.52, 0.6),
    [['p', -1.79, -1.52, -0.4, 0.4, 0.27, 0.92]], sym('p', -1.79, -1.52, 0.4, 0.8, 0.27, 0.92),
    // Door shut lines, the flush handles at the back of the door, the black rubber side molding
    sym('ks', 0.86, 0.866, 0.805, 0.809, 0.28, 0.875), sym('ks', -0.336, -0.33, 0.805, 0.809, 0.28, 0.875),
    sym('ks', -0.3, -0.18, 0.805, 0.812, 0.79, 0.815),
    sym('ks', 1.52, 1.8, 0.805, 0.811, 0.53, 0.565), sym('ks', -0.92, 0.92, 0.805, 0.811, 0.53, 0.565), sym('ks', -1.78, -1.52, 0.805, 0.811, 0.53, 0.565),
    // Mirrors on the door corners
    sym('k', 0.68, 0.8, 0.805, 0.92, 0.89, 0.98), sym('k', 0.72, 0.78, 0.75, 0.805, 0.875, 0.905),
    // The greenhouse, narrower than the body: the windshield raked in steps, the side glass and the roof with black
    // drip rails; the black B-pillar between the door glass and the small quarter window
    full('g', -1.3, 0.8, 0.75, 0.88, 1.03), full('g', -1.22, 0.6, 0.72, 1.03, 1.18), full('g', -1.12, 0.4, 0.69, 1.18, 1.33),
    full('r', -1.45, 0.4, 0.64, 1.33, 1.405), sym('rk', -1.4, 0.38, 0.64, 0.652, 1.315, 1.34),
    sym('rk', -0.36, -0.3, 0.745, 0.755, 0.88, 1.03), sym('rk', -0.36, -0.3, 0.715, 0.725, 1.03, 1.18), sym('rk', -0.36, -0.3, 0.685, 0.695, 1.18, 1.33),
    // The hatch glass between the wide C-pillars, sloping down to the tail in steps, its wiper
    full('g', -1.71, -1.3, 0.55, 0.92, 1.03), full('g', -1.61, -1.22, 0.55, 1.03, 1.18), full('g', -1.5, -1.12, 0.53, 1.18, 1.33),
    sym('r', -1.71, -1.3, 0.55, 0.75, 0.92, 1.03), sym('r', -1.61, -1.22, 0.55, 0.72, 1.03, 1.18), sym('r', -1.5, -1.12, 0.53, 0.69, 1.18, 1.33),
    full('k', -1.73, -1.7, 0.03, 0.95, 0.975),
    // The tail: the wide lamps in the panel under the hatch (red, the reversing lamp low on the inboard end), the plate
    // in a black recess between them, red reflectors on the quarters
    sym('tl', -1.8, -1.79, 0.52, 0.77, 0.56, 0.8), sym('tl', -1.8, -1.79, 0.44, 0.52, 0.68, 0.8), sym('w', -1.8, -1.79, 0.44, 0.52, 0.56, 0.68),
    full('k', -1.795, -1.79, 0.2, 0.575, 0.78), full('w', -1.8, -1.795, 0.153, 0.6, 0.752),
    sym('tr', -1.72, -1.64, 0.8, 0.806, 0.6, 0.64),
    // The rear bumper the same way, and the tailpipe on the right
    [['k', -1.905, -1.79, -0.5, 0.5, 0.33, 0.53]], sym('k', -1.895, -1.79, 0.5, 0.77, 0.33, 0.53), sym('k', -1.79, -1.64, 0.75, 0.805, 0.34, 0.51),
    full('c', -1.91, -1.905, 0.46, 0.415, 0.44),
    [['c', -1.915, -1.78, 0.3, 0.38, 0.22, 0.28]])},
  ix: {dash: '#1c1c1c', trim: '#2c2a28', hoodY: 0.655, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: a crisp, flat-sided Giugiaro box, a flat hood and a blunt nose and tail, rounded only a little in
  // plan. The greenhouse: an upright windshield, a flat roof, a long door glass and a small quarter window, the wide
  // C-pillar sloping down to the hatch glass. Grille, lamps, moldings and seams are patches; the big black bumpers with
  // their bright strips and amber lamps, the air dam, mirrors and tailpipe are parts.
  smooth: {
    W: 0.805, nose: [1.72, 1.935, 4.2], tail: [-1.66, -1.8, 4.5], arch: [0.335, 0.27], bulge: 0.025,
    zs: [[-1.8, 0.86], [-1.76, 0.915], [-1.66, 0.925], [-1.3, 0.905], [-0.92, 0.89], [0.0, 0.88], [0.86, 0.878], [0.92, 0.845],
      [1.2, 0.822], [1.5, 0.798], [1.85, 0.775], [1.935, 0.745]],
    cr: [[-1.8, 0], [-1.7, 0.006], [0.86, 0.0], [0.95, 0.012], [1.8, 0.01], [1.935, 0]],
    zb: [[-1.8, 0.29], [-1.74, 0.26], [-1.5, 0.24], [1.5, 0.235], [1.85, 0.25], [1.935, 0.3]],
    rt: [[-1.8, 0.05], [-1.6, 0.04], [-1.3, 0.03], [0.9, 0.03], [1.2, 0.04], [1.935, 0.045]], rb: 0.04,
    gh: {
      zr: [[-1.76, 0.925], [-1.72, 0.95], [-1.64, 1.05], [-1.55, 1.18], [-1.47, 1.29], [-1.4, 1.36], [-1.25, 1.395], [-0.6, 1.405], [0.1, 1.405],
        [0.28, 1.395], [0.38, 1.35], [0.52, 1.24], [0.66, 1.12], [0.8, 0.995], [0.9, 0.9], [0.93, 0.88]],
      Wb: [[-1.76, 0.64], [-1.6, 0.72], [-1.2, 0.755], [0.6, 0.755], [0.93, 0.72]],
      Wt: [[-1.76, 0.52], [-1.5, 0.6], [-1.1, 0.635], [0.2, 0.64], [0.93, 0.6]],
      ws: [0.36, 0.33], rw: [-1.37, -1.4], side: [0.86, -1.3, 0.42, 0.9], pillars: [[-0.36, -0.3, 'trim']], seal: 0.03},
    decals: [
      ['nose', -0.765, 0.765, 0.52, 0.745, 'trim'], ['nose', -0.47, 0.47, 0.733, 0.743, 'chrome', {off: 0.004}],     // the grille band, its strip
      ['nose', -0.46, 0.46, 0.6, 0.61, 'seam', {off: 0.004}], ['nose', -0.46, 0.46, 0.655, 0.665, 'seam', {off: 0.004}],
      ['nose', 0.5, 0.7, 0.56, 0.705, 'lens', {lens: 1, off: 0.005}], ['nose', -0.05, 0.05, 0.6, 0.67, 'chrome', {off: 0.006, one: 1}],
      ['side', 1.74, 1.84, 0.55, 0.6, 'amber'], ['side', -1.72, -1.64, 0.6, 0.64, 'dred'],                        // side markers
      ['side', 1.52, 1.9, 0.53, 0.565, 'trim', {off: 0.004}], ['side', -0.92, 0.92, 0.53, 0.565, 'trim', {off: 0.004}],
      ['side', -1.8, -1.52, 0.53, 0.565, 'trim', {off: 0.004}],                                                     // the side molding
      ['side', 0.86, 0.866, 0.27, 0.875, 'seam'], ['side', -0.336, -0.33, 0.27, 0.875, 'seam'],                    // door shut lines
      ['side', -0.3, -0.18, 0.79, 0.815, 'trim', {off: 0.004}],                                                     // door handles
      ['side', -0.92, 0.92, 0.24, 0.27, 'trim', {off: 0.003}],                                                      // the sills
      ['top', 1.2, 1.205, -0.6, 0.6, 'seam'], ['top', 0.93, 1.93, 0.6, 0.606, 'seam'], ['top', 0.86, 0.95, -0.74, 0.74, 'trim'],   // hood shut lines, cowl
      ['tail', 0.52, 0.77, 0.56, 0.8, 'red'], ['tail', 0.44, 0.52, 0.68, 0.8, 'red'], ['tail', 0.44, 0.52, 0.56, 0.68, 'clear'],
      ['tail', -0.2, 0.2, 0.575, 0.78, 'trim'], ['tail', -0.153, 0.153, 0.6, 0.752, 'plate', {off: 0.005}],
      ['tail', -0.8, 0.8, 0.915, 0.921, 'seam']],                                                                   // the hatch's bottom edge
    parts: [
      ['round', 1.935, 2.045, -0.77, 0.77, 0.3, 0.52, 'trim', {rr: 0.035}], ['round', 1.78, 1.96, 0.74, 0.805, 0.31, 0.5, 'trim', {rr: 0.03}],
      ['box', 2.042, 2.05, -0.46, 0.46, 0.405, 0.43, 'chrome'], ['box', 2.025, 2.042, 0.56, 0.72, 0.39, 0.46, 'amber'],
      ['round', 1.8, 1.95, -0.66, 0.66, 0.21, 0.31, 'trim', {rr: 0.02}],                                           // the front bumper, the air dam
      ['round', -1.905, -1.79, -0.77, 0.77, 0.33, 0.53, 'trim', {rr: 0.035}], ['round', -1.81, -1.64, 0.74, 0.805, 0.34, 0.51, 'trim', {rr: 0.03}],
      ['box', -1.91, -1.902, -0.46, 0.46, 0.415, 0.44, 'chrome'],                                                   // the rear bumper
      ['round', 0.68, 0.8, 0.8, 0.92, 0.89, 0.98, 'trim', {rr: 0.03}], ['box', 0.72, 0.78, 0.74, 0.81, 0.875, 0.905, 'trim'],   // the mirrors
      ['round', -1.745, -1.715, -0.03, 0.03, 0.93, 0.975, 'trim', {rr: 0.01, one: 1}],                                // the wiper's boss
      ['cyl', -1.915, -1.78, 0.3, 0.38, 0.22, 0.28, 'chrome', {one: 1}]],                                            // the tailpipe
    wheel: {style: 'cover', hub: '#b4b5b0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.rabbit83.cab3d = {parts: CARS.rabbit83.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.12, 0.9, -0.75, 0.75, 0.88, 1.33]])};
