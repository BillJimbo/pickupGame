// The 2006 Pontiac G6 GTP sedan: the Grand Am's replacement, on the long-wheelbase Epsilon platform it shared with the
// Saab 9-3 and the Malibu Maxx. For 2006-07 the GTP got the 3.9 LZ9 pushrod V6 with variable cam timing (240 hp at
// 6,000 rpm, 327 Nm at 4,800) and, rarely, a six-speed manual (the F40 on a 3.55 final drive; most had the 4T65-E
// four-speed automatic). Front drive with about 63% of its 1,560 kg on the front wheels, 4.80 m long, 1.79 wide, 1.45
// high, 2.852 m between the axles (long for its size), 1.52 m track, 225/50R17 tires on alloys, four-wheel discs, ABS
// and traction control. Pontiac's split twin-port grille under narrow swept headlamps, a short hood and a long, steeply
// raked windshield, the high deck with a pedestal spoiler, long tail lamps across the corners, a tailpipe each side
defineCar('g6', {
  car: {
    short: 'G6 GTP', year: 2006, drive: 'front', mass: 1560, r: 0.329, fd: 3.55, gears: [3.38, 1.76, 1.18, 0.89, 0.7, 0.58], rev: 3.17, gate: 'l6',
    hp: 240, hpRpm: 6000, peakTq: 327, tqPeak: 4800, idle: 650, redline: 6500, gaugeMax: 7000, wb: 2.852, front: 0.63, cyl: 6, inertia: 3.4,
    grip: [0.96, 0.96], eyeH: 1.1, eyeHor: 0.44, paint: '#1f4a86', lowFrac: 0.68, cgH: 0.54, dragMul: 0.98, cam: {kind: 'vvt', name: 'VVT'},
    engine: 'LZ9 3.9 V6 with variable cam timing: 240 hp at 6,000 rpm, 327 Nm at 4,800 rpm', note: 'A pushrod V6, a six-speed and a lot of torque steer. The rare manual GTP',
    blurb: 'A 2006 Pontiac G6 GTP sedan: the Grand Am\'s successor with the 3.9 V6, a six-speed manual most buyers never saw, and the twin-port grille. Everybody got one free on television; nobody got this one.',
    dims: {len: 4.801, wid: 1.789, hgt: 1.45},
    shape: {track: 0.762, tw: 0.112, hub: '#b8bbbf', axles: [-1.426, 1.426], parts: parts(
      // The face: the bumper (a middle and two corners) with a black lip, the wide lower intake and round fog lamps in black
      // pods at its ends; above it the split grille, two black ports with a bright top edge either side of the pointed
      // body-colored beak and its plain badge, the narrow swept headlamps with amber corners
      nose(2.2, 2.35, 0.74, 0.18, 0.5, 0.42), sym('p', 2.04, 2.26, 0.74, 0.885, 0.18, 0.55), full('k', 2.18, 2.355, 0.64, 0.14, 0.18),
      full('k', 2.35, 2.356, 0.5, 0.22, 0.4), sym('k', 2.32, 2.353, 0.54, 0.72, 0.24, 0.36), sym('hlt', 2.34, 2.357, 0.57, 0.69, 0.27, 0.33),
      full('p', 2.16, 2.33, 0.1, 0.5, 0.7), full('p', 2.33, 2.362, 0.065, 0.5, 0.68), full('c', 2.362, 2.366, 0.04, 0.56, 0.63),
      sym('k', 2.16, 2.32, 0.1, 0.38, 0.51, 0.64), sym('c', 2.32, 2.33, 0.1, 0.38, 0.64, 0.652), sym('p', 2.16, 2.31, 0.38, 0.74, 0.5, 0.6),
      sym('hl', 2.2, 2.3, 0.38, 0.62, 0.6, 0.715), sym('hl', 2.02, 2.22, 0.62, 0.84, 0.61, 0.725), sym('am', 1.98, 2.12, 0.84, 0.875, 0.62, 0.66),
      // The front corners, the short hood rising steeply to the black cowl at the windshield's foot; the arches open round
      // the wheels with a slight lip, the wells black
      full('p', 1.84, 2.16, 0.885, 0.18, 0.72), full('p', 2.16, 2.29, 0.38, 0.715, 0.745),
      full('p', 1.45, 1.84, 0.885, 0.7, 0.8), full('p', 1.04, 1.45, 0.885, 0.7, 0.86), full('p', 0.92, 1.04, 0.885, 0.18, 0.885),
      full('k', 0.94, 1.06, 0.8, 0.86, 0.9),
      sym('p', 1.04, 1.84, 0.885, 0.894, 0.7, 0.73), sym('p', 1.79, 1.85, 0.885, 0.894, 0.38, 0.7), sym('p', 1.0, 1.06, 0.885, 0.894, 0.38, 0.7),
      full('k', 1.02, 1.83, 0.64, 0.3, 0.7),
      // The four doors under a belt line that rises toward the back, the GTP's body-colored rocker extensions, the shut
      // lines and the handles' dark recesses
      full('p', -1.0, 0.92, 0.885, 0.18, 0.96), full('p', -1.0, 0.0, 0.88, 0.96, 0.985),
      sym('p', -1.0, 0.92, 0.87, 0.895, 0.15, 0.28),
      sym('k', 0.912, 0.92, 0.885, 0.888, 0.28, 0.95), sym('k', -0.06, -0.052, 0.885, 0.888, 0.28, 0.97),
      sym('ks', 0.16, 0.3, 0.885, 0.892, 0.84, 0.865), sym('ks', -0.8, -0.66, 0.885, 0.892, 0.855, 0.88),
      // The rear quarters over the arches, the wells, the tail panel and the high, short deck with the GTP's spoiler on
      // two stands
      full('p', -1.84, -1.0, 0.885, 0.7, 1.0), full('k', -1.83, -1.02, 0.64, 0.3, 0.7),
      sym('p', -1.84, -1.04, 0.885, 0.894, 0.7, 0.73), sym('p', -1.85, -1.79, 0.885, 0.894, 0.38, 0.7), sym('p', -1.06, -1.0, 0.885, 0.894, 0.38, 0.7),
      full('p', -2.4, -1.84, 0.85, 0.58, 1.0), sym('p', -2.33, -1.84, 0.85, 0.885, 0.58, 1.0), full('p', -2.38, -1.6, 0.82, 1.0, 1.06),
      sym('s', -2.3, -2.22, 0.55, 0.62, 1.06, 1.1), full('s', -2.37, -2.15, 0.72, 1.1, 1.125),
      // The long tail lamps across the corners, wrapping onto the quarters, their reversing lamps, the badge on the lid
      sym('tl', -2.408, -2.4, 0.42, 0.82, 0.86, 0.98), sym('tl', -2.33, -2.18, 0.885, 0.89, 0.87, 0.98),
      sym('w', -2.409, -2.4, 0.42, 0.52, 0.86, 0.9), full('c', -2.406, -2.4, 0.04, 0.92, 0.97),
      // The rear bumper (a middle and recessed corners) with the plate in its recess, red reflectors, the black valance
      // and a tailpipe each side
      full('p', -2.435, -1.84, 0.55, 0.2, 0.58), sym('p', -2.42, -1.84, 0.55, 0.82, 0.2, 0.58), sym('p', -2.3, -1.84, 0.82, 0.885, 0.2, 0.58),
      full('k', -2.439, -2.435, 0.19, 0.39, 0.56), full('w', -2.443, -2.439, 0.155, 0.4, 0.55),
      sym('tr', -2.424, -2.42, 0.6, 0.78, 0.42, 0.45), full('k', -2.44, -2.2, 0.75, 0.15, 0.24), sym('c', -2.445, -2.3, 0.5, 0.59, 0.17, 0.25),
      // Body-colored mirrors on black bases at the front door corners
      sym('p', 0.68, 0.82, 0.84, 0.99, 0.98, 1.08), sym('k', 0.74, 0.88, 0.8, 0.85, 0.96, 1.04),
      // The greenhouse: the long windshield raked in steps from far forward, the roof, the steep rear window over the
      // deck between the sails
      full('g', -0.98, 1.0, 0.8, 0.96, 1.1), full('g', -0.96, 0.66, 0.76, 1.1, 1.25), full('g', -0.94, 0.34, 0.71, 1.25, 1.39),
      full('r', -0.96, 0.14, 0.67, 1.39, 1.45),
      full('g', -1.28, -0.96, 0.68, 1.0, 1.38), full('g', -1.6, -1.28, 0.64, 1.0, 1.18),
      sym('r', -1.28, -0.96, 0.68, 0.8, 0.98, 1.38), sym('r', -1.6, -1.28, 0.64, 0.79, 0.98, 1.18),
      // The black B-pillar, the rear door's quarter-light divider, the body-colored C-pillar following the glass's steps,
      // and the black frames along the belt
      sym('rk', -0.1, -0.02, 0.8, 0.808, 0.96, 1.1), sym('rk', -0.1, -0.02, 0.76, 0.768, 1.1, 1.25), sym('rk', -0.1, -0.02, 0.71, 0.718, 1.25, 1.39),
      sym('rk', -0.74, -0.7, 0.8, 0.808, 0.98, 1.1),
      sym('r', -1.0, -0.86, 0.79, 0.808, 0.97, 1.1), sym('r', -0.98, -0.82, 0.75, 0.768, 1.1, 1.25), sym('r', -0.96, -0.78, 0.7, 0.718, 1.25, 1.39),
      sym('k', -0.98, 0.98, 0.8, 0.806, 0.96, 0.975))},
    ix: {dash: '#1b1b1e', trim: '#2b2b30', hoodY: 0.66, wheel: 3, cluster: 'pod'},
    // The smooth body: a short, low nose coming to a point at the beak, the windshield's foot far forward and its long
    // rake, a roof that peaks over the front seats and runs into a quick rear window, the high, short deck and a belt
    // line rising toward it; the greenhouse narrows toward the roof. The split grille, lamps, intake, fog lamps, the long
    // tail lamps and the plate in the bumper are patches; mirrors, the lip, the rockers, the spoiler and the tailpipes
    // are parts; five-spoke alloys
    smooth: {
      W: 0.89, nose: [1.88, 2.362, 2.4], tail: [-2.05, -2.435, 3.0], arch: [0.39, 0.32], track: 0.762,
      zs: [[-2.435, 0.92], [-2.4, 1.02], [-2.3, 1.055], [-1.62, 1.06], [-1.0, 1.0], [0.0, 0.975], [0.92, 0.96], [1.04, 0.885], [1.4, 0.83],
        [1.8, 0.79], [2.1, 0.755], [2.28, 0.725], [2.362, 0.66]],                                              // the shoulder: deck, belt line, fender tops
      cr: [[-2.435, 0], [-2.3, 0.015], [-1.75, 0.015], [-1.6, 0], [0.95, 0], [1.06, 0.025], [2.1, 0.025], [2.362, 0]],   // crown of the deck and hood
      zb: [[-2.435, 0.28], [-2.4, 0.18], [-2.2, 0.15], [-1.0, 0.15], [1.0, 0.15], [2.1, 0.15], [2.3, 0.16], [2.362, 0.26]],
      rt: [[-2.435, 0.08], [-1.65, 0.08], [-1.25, 0.05], [0.9, 0.05], [1.15, 0.09], [2.362, 0.09]],
      gh: {
        zr: [[-1.62, 1.06], [-1.55, 1.1], [-1.4, 1.2], [-1.2, 1.32], [-1.0, 1.405], [-0.8, 1.44], [-0.4, 1.45], [0.0, 1.445], [0.15, 1.42],
          [0.35, 1.33], [0.6, 1.2], [0.85, 1.06], [0.98, 0.98], [1.02, 0.962]],                                 // the greenhouse's top line
        Wb: [[-1.6, 0.7], [-1.1, 0.8], [0.6, 0.8], [1.0, 0.7]], Wt: [[-1.6, 0.58], [-0.9, 0.65], [-0.3, 0.67], [0.3, 0.65], [1.0, 0.56]],
        ws: [0.14, 0.11], rw: [-0.96, -0.99], side: [0.96, -1.06, 0.55, 0.98], pillars: [[-0.1, -0.02, 'trim'], [-0.74, -0.7, 'trim']]},
      decals: [
        ['side', 0.912, 0.92, 0.28, 0.95, 'seam'], ['side', -0.06, -0.052, 0.28, 0.97, 'seam'], ['side', -0.99, -0.982, 0.7, 0.99, 'seam'],   // door shut lines
        ['side', 0.16, 0.3, 0.84, 0.865, 'trim', {off: 0.004}], ['side', -0.8, -0.66, 0.855, 0.88, 'trim', {off: 0.004}],   // the handles' recesses
        ['side', 1.98, 2.12, 0.62, 0.66, 'amber'], ['side', 2.02, 2.22, 0.66, 0.725, 'lens'],                  // the lamps' ends round the corner
        ['side', -2.33, -2.18, 0.87, 0.98, 'red'],                                                              // tail lamps wrapping onto the quarters
        ['nose', 0.38, 0.64, 0.6, 0.715, 'lens', {lens: 1}], ['nose', 0.64, 0.94, 0.61, 0.725, 'lens'],        // the swept headlamps
        ['nose', 0.1, 0.38, 0.51, 0.64, 'trim'], ['nose', 0.1, 0.38, 0.64, 0.652, 'chrome'],                    // the split grille's two ports
        ['nose', -0.04, 0.04, 0.56, 0.63, 'chrome', {off: 0.005}],                                             // the badge on the beak
        ['nose', -0.5, 0.5, 0.22, 0.4, 'trim'], ['nose', 0.54, 0.72, 0.24, 0.36, 'trim'], ['nose', 0.57, 0.69, 0.27, 0.33, 'lens', {lens: 1, off: 0.005}],   // intake, fog lamps
        ['nose', -1.1, 1.1, 0.5, 0.506, 'seam'],                                                                // the bumper's top edge
        ['tail', 0.42, 0.9, 0.86, 0.98, 'red'], ['tail', 0.42, 0.52, 0.86, 0.9, 'clear', {off: 0.004}],         // tail and reversing lamps
        ['tail', -0.05, 0.05, 0.92, 0.97, 'chrome'],                                                            // the badge on the lid
        ['tail', -0.19, 0.19, 0.39, 0.56, 'trim'], ['tail', -0.155, 0.155, 0.4, 0.55, 'plate', {off: 0.005}],  // plate recess and plate
        ['tail', -1.1, 1.1, 0.58, 0.586, 'seam'], ['tail', -0.75, 0.75, 0.15, 0.24, 'trim'], ['tail', 0.6, 0.78, 0.42, 0.45, 'dred'],   // bumper line, valance, reflectors
        ['top', 1.06, 2.25, 0.78, 0.788, 'seam'], ['top', 0.94, 1.06, -0.78, 0.78, 'trim'],                     // hood shut lines, the cowl
        ['top', -2.36, -1.64, 0.78, 0.788, 'seam'], ['top', -1.645, -1.637, -0.78, 0.78, 'seam']],             // trunk lid
      parts: [
        ['round', 0.68, 0.82, 0.8, 0.99, 0.98, 1.08, 'paint', {rr: 0.03}],                                     // the mirrors
        ['round', 2.22, 2.35, -0.52, 0.52, 0.14, 0.18, 'trim', {rr: 0.01}],                                      // the lip
        ['round', -1.0, 0.92, 0.87, 0.895, 0.15, 0.28, 'paint', {rr: 0.02}],                                    // the rocker extensions
        ['round', -2.37, -2.15, -0.72, 0.72, 1.1, 1.125, 'paint', {rr: 0.012}],                                 // the spoiler on two stands
        ['round', -2.3, -2.22, 0.55, 0.62, 1.05, 1.105, 'paint', {rr: 0.015}],
        ['cyl', -2.445, -2.3, 0.5, 0.59, 0.17, 0.25, 'chrome', {axis: 'u'}]],                                   // the tailpipes
      wheel: {style: 'alloy', spokes: 5, hub: '#b8bbbf'}
    }
  },
  roster: {tier: 2, name: 'Pontiac G6 GTP', price: 5500, years: [2006, 2007]},
  family: 'Pontiac Grand Am', gen: 'G6 GTP (2005-10)',
  engine: ['GM LZ9 3.9 V6', 175], maker: 'gm', engineCost: 2400,
  swaps: ['grandam01', 'grandam93'], swapInto: ['grandam01'],
  sound: ['v6', {lope: 0.08, gain: 1.05, rasp: 0.6}], esl: 'v6',
  autoBox: {gears: [2.92, 1.57, 1.0, 0.71], rev: 2.38, fd: 3.29, name: '4T65-E four-speed automatic'},
  safety: 'abs tcs',
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.g6.cab3d = {parts: CARS.g6.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.98, 1.0, -0.8, 0.8, 0.96, 1.39], ['r', -0.94, 0.46, -0.67, 0.67, 1.39, 1.45]])};
