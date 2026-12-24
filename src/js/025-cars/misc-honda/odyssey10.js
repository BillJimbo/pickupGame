// The 2008-2010 Honda Odyssey (the third generation, here a 2010 EX-L): the J35 3.5 V6 with i-VTEC and cylinder
// deactivation, front drive, a five-speed automatic (Honda never offered a manual), a long, tall body with sliding
// doors and a lot of glass. The gears below are the six-speed manual from the V6 Accord, which Bill can graft in.
// Its real size (RL3 facelift): 5.105 m long, 1.961 m wide, 1.75 m high over the roof rails, axles 3.00 m apart, a 1.72 m
// track, 235/65R16 tires on alloys. Remodeled 2026-12-24: a minivan's shape, with the short hood dropping away from a very
// long, raked windshield that starts almost over the front wheels, small fixed glass ahead of the front doors, black B- and
// C-pillars, the sliding doors' track as a groove along the rear quarters, slim leaning D-pillars, tall tail lamps up the
// rear corners beside the tailgate glass, and the 2008 face: big headlamps, a chrome bar and badge across a dark grille.
CARS.odyssey10 = rosterCar('odyssey10', {
  short: 'Odyssey', year: 2010, drive: 'front', mass: 2010, r: 0.34, fd: 4.53, gears: [3.267, 1.88, 1.212, 0.921, 0.738, 0.606], rev: 3.0, gate: 'l6',
  hp: 244, hpRpm: 5750, peakTq: 332, tqPeak: 4500, idle: 650, redline: 6300, gaugeMax: 8000, wb: 3.0, front: 0.58, cyl: 6, inertia: 3,
  grip: [0.955, 0.955], eyeH: 1.33, eyeHor: 0.46, paint: '#6f8796', cgH: 0.72, dragMul: 1.25, lowFrac: 0.7, idleTq: 0.35, cam: {kind: 'vvt', name: 'i-VTEC'},
  frontDriveShare: 0.5, stallRpm: 2200,
  engine: 'J35A7 3.5 V6 i-VTEC: 244 hp at 5,750 rpm, 332 Nm at 4,500 rpm', note: 'No clutch: R, N, D and it shifts itself. Big, smooth and quicker than it looks. Bill can graft in an Accord V6 six-speed',
  blurb: 'A 2010 Honda Odyssey EX-L: the soccer-parent minivan with a 244 hp V6, sliding doors, room for eight and the five-speed automatic they all had.',
  dims: {len: 5.105, wid: 1.961, hgt: 1.75},
  shape: {track: 0.86, tw: 0.1175, hub: '#b8bab8', axles: [-1.5, 1.5], parts: parts(
    // The bumper (a middle and two corners wrapping round, the outer ones set back), the black lip under its middle, the
    // wide lower intake with a bar across it, and the fog lamps in black surrounds
    nose(2.36, 2.485, 0.78, 0.3, 0.62, 0.45), sym('p', 2.2, 2.42, 0.78, 0.9, 0.31, 0.63), sym('p', 1.88, 2.3, 0.9, 0.965, 0.32, 0.64),
    full('k', 2.3, 2.45, 0.6, 0.27, 0.3), full('k', 2.484, 2.489, 0.46, 0.34, 0.5), full('p', 2.486, 2.491, 0.46, 0.41, 0.43),
    sym('k', 2.47, 2.488, 0.54, 0.74, 0.36, 0.48), sym('hlt', 2.474, 2.489, 0.58, 0.7, 0.385, 0.455),
    // The face: the dark grille under a thick chrome bar with a plain badge, a slat below it; the big headlamps set into
    // the fenders' front corners, taller at the outside, with the amber turn lamps round the corners
    [['p', 2.3, 2.44, -0.42, 0.42, 0.62, 0.93]], sym('p', 2.24, 2.43, 0.42, 0.88, 0.62, 0.74),
    full('k', 2.44, 2.45, 0.4, 0.64, 0.87), full('c', 2.45, 2.464, 0.41, 0.79, 0.845), full('c', 2.464, 2.47, 0.075, 0.765, 0.87), full('c', 2.45, 2.455, 0.36, 0.7, 0.715),
    sym('hl', 2.38, 2.446, 0.42, 0.66, 0.74, 0.9), sym('hl', 2.3, 2.4, 0.66, 0.88, 0.75, 0.93),
    full('p', 2.22, 2.31, 0.43, 0.9, 0.955), sym('p', 2.3, 2.395, 0.88, 0.925, 0.74, 0.935), sym('p', 2.2, 2.36, 0.42, 0.88, 0.9, 0.945), sym('p', 2.06, 2.32, 0.88, 0.95, 0.62, 0.945), sym('am', 2.16, 2.325, 0.94, 0.953, 0.79, 0.87),
    // The short hood in steps up to the cowl over the front wheels; the fenders, the arch and its black well, side markers
    full('p', 1.9, 2.24, 0.93, 0.62, 0.965), full('p', 1.7, 1.9, 0.95, 0.62, 0.99), full('p', 1.5, 1.7, 0.96, 0.76, 1.015), full('p', 1.32, 1.5, 0.965, 0.76, 1.04),
    full('p', 1.0, 1.32, 0.97, 0.76, 1.07), full('k', 1.18, 1.3, 0.86, 1.07, 1.095),
    sym('p', 1.12, 1.9, 0.95, 0.98, 0.76, 0.92), sym('p', 1.8, 1.9, 0.9, 0.98, 0.6, 0.76), sym('p', 1.1, 1.2, 0.9, 0.98, 0.6, 0.76),
    full('k', 1.15, 1.85, 0.72, 0.3, 0.76), sym('am', 2.02, 2.1, 0.964, 0.969, 0.68, 0.72),
    // The front doors and the long sliding doors, the sill, the body-color rubbing strip, handles and shut lines
    full('p', -1.12, 1.12, 0.97, 0.3, 1.09), sym('p', -1.12, 1.12, 0.93, 0.975, 0.24, 0.34), sym('p', -1.08, 0.94, 0.97, 0.98, 0.43, 0.5),
    sym('ks', 0.12, 0.28, 0.97, 0.978, 0.95, 0.985), sym('ks', -0.24, -0.08, 0.97, 0.978, 0.95, 0.985),
    sym('ks', 0.99, 1.0, 0.97, 0.974, 0.36, 1.07), sym('ks', -0.01, 0.0, 0.97, 0.974, 0.36, 1.09), sym('ks', -1.13, -1.12, 0.97, 0.974, 0.36, 1.1),
    // The rear quarters: over the wheel with its arch and well, the sliding door's track, the fuel door's outline (left)
    full('p', -1.88, -1.12, 0.97, 0.76, 1.11), sym('p', -1.2, -1.1, 0.9, 0.98, 0.6, 0.76), sym('p', -1.9, -1.8, 0.9, 0.98, 0.6, 0.76), sym('p', -1.9, -1.1, 0.95, 0.98, 0.76, 0.9),
    full('k', -1.85, -1.15, 0.72, 0.3, 0.76),
    full('p', -2.46, -1.88, 0.965, 0.32, 1.11), sym('ks', -2.34, -1.13, 0.97, 0.975, 1.03, 1.05),
    [['ks', -1.76, -1.6, -0.984, -0.98, 0.885, 0.89], ['ks', -1.765, -1.76, -0.984, -0.98, 0.79, 0.89], ['ks', -1.6, -1.595, -0.984, -0.98, 0.79, 0.89]],
    // The tail: its corners and the tailgate's lower panel, the tall tail lamps up the corners and onto the sides, narrower
    // beside the glass, the reversing lamps, the plate in its recess under a chrome bar, the badge
    full('p', -2.56, -2.46, 0.93, 0.68, 1.12), full('p', -2.6, -2.56, 0.68, 0.68, 1.15),
    sym('tl', -2.59, -2.5, 0.69, 0.955, 0.76, 1.13), sym('tl', -2.5, -2.36, 0.955, 0.968, 0.8, 1.1), sym('tl', -2.575, -2.44, 0.75, 0.905, 1.13, 1.3),
    sym('w', -2.594, -2.59, 0.74, 0.88, 0.9, 0.97),
    full('k', -2.603, -2.6, 0.29, 0.74, 0.94), full('w', -2.608, -2.603, 0.17, 0.77, 0.92), full('c', -2.61, -2.6, 0.46, 0.95, 0.985), full('c', -2.608, -2.6, 0.05, 1.03, 1.09),
    // The rear bumper (a middle and two corners), its step pad, the black lip and the tailpipe on the left
    [['p', -2.62, -2.46, -0.62, 0.62, 0.32, 0.68]], sym('p', -2.59, -2.4, 0.62, 0.9, 0.32, 0.68), sym('p', -2.46, -1.88, 0.9, 0.97, 0.32, 0.7),
    full('k', -2.622, -2.56, 0.55, 0.675, 0.688), full('k', -2.58, -2.4, 0.7, 0.28, 0.32),
    [['c', -2.6, -2.45, -0.66, -0.58, 0.26, 0.32]],
    // The tailgate glass and its wiper between the slim body-color D-pillars, the spoiler over it with the brake lamp
    full('g', -2.56, -2.48, 0.72, 1.15, 1.64), [['k', -2.568, -2.56, -0.05, 0.42, 1.19, 1.205]],
    sym('p', -2.5, -2.3, 0.72, 0.93, 1.11, 1.3), sym('p', -2.49, -2.26, 0.72, 0.89, 1.3, 1.49), sym('p', -2.48, -2.22, 0.72, 0.85, 1.49, 1.67),
    full('p', -2.5, -2.4, 0.8, 1.64, 1.7), full('s', -2.6, -2.48, 0.7, 1.655, 1.695), full('tl', -2.606, -2.6, 0.2, 1.665, 1.685),
    // Body-color mirrors on black bases at the front corners of the doors' glass
    sym('p', 0.86, 1.0, 0.99, 1.17, 1.13, 1.29), sym('k', 0.88, 1.0, 0.92, 0.99, 1.1, 1.17),
    // The greenhouse: the windshield in seven steps, narrowing to the roof (the steps run back as the side glass)
    ...[0, 1, 2, 3, 4, 5, 6].map(i => full('g', -2.3 + i * 0.012, 1.2 - i * 0.135, 0.94 - i * 0.017, 1.08 + i * 0.084, 1.166 + i * 0.084)),
    full('r', -2.48, 0.36, 0.8, 1.665, 1.72), sym('k', -2.2, -0.15, 0.62, 0.66, 1.72, 1.75),
    // Black pillars across the side glass: the bar of the small fixed glass, the B-pillar, and the C-pillar
    sym('rk', 0.84, 0.88, 0.9, 0.944, 1.08, 1.25),
    ...[-0.06, -1.22].flatMap(u => [0, 1, 2, 3].map(j => sym('rk', u, u + 0.1, 0.8, 0.944 - j * 0.034, 1.08 + j * 0.168, Math.min(1.665, 1.248 + j * 0.168))))
    )},
  ix: {dash: '#2a2a2c', trim: '#3a3a3e', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true, long: true},
  // The smooth body: a long, slab-sided box with a rounded nose, a short hood running straight up into a very raked
  // windshield, a roof that arcs gently from it to the tail, and an upright tailgate with a big window. Pillars, lamps,
  // grille, lips, seams and the plate are patches; the tail lamps' tops, rubbing strips, handles, mirrors, rails, spoiler and
  // tailpipe are parts; five-spoke alloys.
  smooth: {
    W: 0.98, nose: [1.72, 2.485, 3.1], tail: [-2.36, -2.62, 5], arch: [0.4, 0.36],
    wv: [[-2.62, 0.955], [-2.3, 0.985], [-1.5, 1], [1.6, 1], [2.3, 0.97], [2.485, 0.95]],
    zs: [[-2.62, 1.12], [-2.4, 1.14], [-1.2, 1.12], [0.0, 1.1], [1.0, 1.09], [1.3, 1.075], [1.6, 1.035], [2.0, 0.99], [2.28, 0.95], [2.42, 0.89], [2.485, 0.74]],
    cr: [[-2.62, 0], [1.2, 0], [1.4, 0.025], [2.15, 0.03], [2.45, 0]],                                                   // the hood's crown
    zb: [[-2.62, 0.42], [-2.57, 0.31], [-2.4, 0.27], [-1.0, 0.25], [1.0, 0.25], [2.2, 0.27], [2.42, 0.3], [2.485, 0.4]],
    rt: [[-2.62, 0.06], [-2.0, 0.05], [-1.0, 0.04], [1.0, 0.04], [1.4, 0.08], [2.485, 0.1]], rb: 0.06, bulge: 0.035,
    gh: {
      zr: [[-2.55, 1.655], [-2.45, 1.69], [-2.2, 1.712], [-1.2, 1.725], [-0.2, 1.722], [0.15, 1.7], [0.4, 1.625], [0.7, 1.455], [1.0, 1.27],
        [1.2, 1.135], [1.3, 1.07]],                                                                                    // the greenhouse's top line
      Wb: [[-2.55, 0.89], [-2.3, 0.935], [0.9, 0.93], [1.3, 0.86]], Wt: [[-2.55, 0.76], [-2.3, 0.8], [0.2, 0.8], [0.8, 0.77], [1.3, 0.72]],
      ws: [0.36, 0.33], side: [1.14, -2.32, 0.22, 1.12], lean: true, pillars: [[0.84, 0.88, 'trim'], [-0.06, 0.04, 'trim'], [-1.22, -1.12, 'trim']],
      back: {win: [1.17, 1.6], inset: 0.13}},
    decals: [
      ['nose', 0.44, 0.74, 0.745, 0.89, 'lens', {lens: 1}], ['nose', 0.74, 1.04, 0.76, 0.925, 'lens', {lens: 1}],        // headlamps, taller outside
      ['nose', 1.04, 1.18, 0.79, 0.88, 'amber'],                                                                         // turn lamps
      ['nose', -0.41, 0.41, 0.64, 0.87, 'trim'], ['nose', -0.42, 0.42, 0.79, 0.845, 'chrome', {off: 0.005}],             // the grille and its chrome bar
      ['nose', -0.36, 0.36, 0.7, 0.714, 'chrome', {off: 0.005}],                                                         // a slat
      ['nose', -0.46, 0.46, 0.35, 0.5, 'trim'], ['nose', -0.46, 0.46, 0.415, 0.432, 'paint', {off: 0.005}],              // the lower intake and its bar
      ['nose', 0.56, 0.76, 0.36, 0.48, 'trim'], ['nose', 0.6, 0.72, 0.385, 0.455, 'lens', {lens: 1, off: 0.005}],        // fog lamps
      ['nose', -1.1, 1.1, 0.62, 0.626, 'seam'],                                                                          // the bumper line
      ['side', 1.98, 2.06, 0.68, 0.715, 'amber'],                                                                        // side markers
      ['side', 0.99, 1.0, 0.3, 1.07, 'seam'], ['side', -0.01, 0.0, 0.3, 1.08, 'seam'], ['side', -1.13, -1.12, 0.3, 1.1, 'seam'],   // shut lines
      ['side', 0.11, 0.29, 0.94, 0.99, 'seam'], ['side', -0.25, -0.07, 0.94, 0.99, 'seam'],                              // the hollows behind the handles
      ['side', -2.34, -1.13, 1.03, 1.05, 'trim'],                                                                        // the sliding doors' track
      ['side', -1.76, -1.6, 0.98, 0.985, 'seam', {s: -1, fine: 1}], ['side', -1.76, -1.6, 0.85, 0.855, 'seam', {s: -1, fine: 1}],   // the fuel door's outline
      ['side', -1.765, -1.76, 0.85, 0.985, 'seam', {s: -1, fine: 1}], ['side', -1.6, -1.595, 0.85, 0.985, 'seam', {s: -1, fine: 1}],
      ['tail', -0.29, 0.29, 0.74, 0.94, 'seam'], ['tail', -0.17, 0.17, 0.77, 0.92, 'plate', {off: 0.005}],               // the plate in its recess
      ['tail', -0.46, 0.46, 0.95, 0.985, 'chrome', {off: 0.005}],                                                       // the bar over it
      ['tail', 0.69, 1.12, 0.76, 1.1, 'red'], ['tail', 0.75, 0.87, 0.89, 0.96, 'clear', {off: 0.005}],                   // the tail lamps, reversing lamps
      ['tail', 0.67, 0.676, 0.68, 1.1, 'seam'], ['tail', -1.1, 1.1, 0.68, 0.686, 'seam'],                                // the tailgate's edges, the bumper line
      ['tail', -0.55, 0.55, 0.32, 0.4, 'trim'],                                                                          // the bumper's black lower lip
      ['top', 1.2, 1.31, -0.84, 0.84, 'trim']],                                                                          // the cowl
    parts: [
      ['round', -2.592, -2.4, 0.765, 0.915, 1.06, 1.33, 'red', {rr: 0.035, zf: 1.13}],                                   // the tail lamps running up beside the glass
      ['round', -1.08, 0.94, 0.95, 0.985, 0.43, 0.5, 'paint', {rr: 0.012}],                                              // the rubbing strips
      ['round', 0.12, 0.28, 0.96, 0.99, 0.955, 0.98, 'paint', {rr: 0.01}], ['round', -0.24, -0.08, 0.96, 0.99, 0.955, 0.98, 'paint', {rr: 0.01}],   // door handles
      ['round', 2.44, 2.489, -0.07, 0.07, 0.765, 0.865, 'chrome', {rr: 0.012}], ['round', -2.623, -2.59, -0.05, 0.05, 1.02, 1.075, 'chrome', {rr: 0.01}],   // the badges
      ['box', -2.622, -2.58, -0.55, 0.55, 0.678, 0.69, 'rubber'],                                                        // the step pad
      ['cyl', -2.6, -2.45, -0.66, -0.58, 0.25, 0.31, 'chrome', {axis: 'u', one: 1}],                                     // the tailpipe
      ['round', 0.86, 1.0, 0.98, 1.17, 1.13, 1.29, 'paint', {rr: 0.045}], ['round', 0.88, 1.0, 0.88, 1.0, 1.1, 1.17, 'trim', {rr: 0.02}],   // the mirrors, their bases
      ['round', -2.2, -0.15, 0.62, 0.655, 1.7, 1.75, 'trim', {rr: 0.014}],                                               // the roof rails
      ['round', -2.6, -2.42, -0.64, 0.64, 1.648, 1.692, 'paint', {rr: 0.021}],                                            // the spoiler, level with the roof
      ['box', -2.604, -2.59, -0.2, 0.2, 1.661, 1.679, 'red'],                                                             // its high brake lamp
      ['box', -2.575, -2.553, -0.05, 0.42, 1.2, 1.214, 'rubber', {one: 1}]],                                             // the rear wiper
    wheel: {style: 'alloy', spokes: 5, hub: '#b8bab8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the tallest step is the side
// glass, which cabGeom would otherwise take for the windshield), and the roof carried forward to the windshield's top
CARS.odyssey10.cab3d = {parts: CARS.odyssey10.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.12, 1.2, -0.94, 0.94, 1.08, 1.665], ['r', -2.48, 0.62, -0.8, 0.8, 1.665, 1.72]])};
