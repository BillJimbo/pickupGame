// The 2008-2010 Honda Odyssey (the third generation, here a 2010 EX-L): the J35 3.5 V6 with i-VTEC and cylinder
// deactivation, front drive, a five-speed automatic (Honda never offered a manual), a long, tall body with sliding
// doors and a lot of glass. The gears below are the six-speed manual from the V6 Accord, which Bill can graft in.
// Its real size (RL3 facelift): 5.105 m long, 1.961 m wide, 1.75 m high over the roof rails, axles 3.00 m apart, a 1.72 m
// track, 235/65R16 tires on alloys. The 2008 face: a chrome bar across the grille, big headlamps sweeping back along
// the fenders, fog lamps in the bumper; a long, steeply raked windshield with small fixed glass ahead of the front doors,
// black B- and C-pillars, the sliding doors' track hidden along the bottom of the rear quarter glass, tall tail lamps up
// the rear corners and an upright tailgate under a small roof spoiler.
CARS.odyssey10 = rosterCar('odyssey10', {
  short: 'Odyssey', year: 2010, drive: 'front', mass: 2010, r: 0.34, fd: 4.53, gears: [3.267, 1.88, 1.212, 0.921, 0.738, 0.606], rev: 3.0, gate: 'l6',
  hp: 244, hpRpm: 5750, peakTq: 332, tqPeak: 4500, idle: 650, redline: 6300, gaugeMax: 8000, wb: 3.0, front: 0.58, cyl: 6, inertia: 3,
  grip: [0.955, 0.955], eyeH: 1.33, eyeHor: 0.46, paint: '#6f8796', cgH: 0.72, dragMul: 1.25, lowFrac: 0.7, idleTq: 0.35, cam: {kind: 'vvt', name: 'i-VTEC'},
  frontDriveShare: 0.5, stallRpm: 2200,
  engine: 'J35A7 3.5 V6 i-VTEC: 244 hp at 5,750 rpm, 332 Nm at 4,500 rpm', note: 'No clutch: R, N, D and it shifts itself. Big, smooth and quicker than it looks. Bill can graft in an Accord V6 six-speed',
  blurb: 'A 2010 Honda Odyssey EX-L: the soccer-parent minivan with a 244 hp V6, sliding doors, room for eight and the five-speed automatic they all had.',
  dims: {len: 5.105, wid: 1.961, hgt: 1.75},
  shape: {track: 0.86, tw: 0.1175, hub: '#b8bab8', axles: [-1.5, 1.5], parts: parts(
    // The bumper (a middle and two corners wrapping round), the black valance under it, the wide lower intake and the
    // round fog lamps in black surrounds at its corners
    nose(2.36, 2.485, 0.82, 0.3, 0.62, 0.45), sym('p', 2.15, 2.4, 0.82, 0.97, 0.32, 0.62),
    full('k', 2.28, 2.47, 0.82, 0.27, 0.31), full('k', 2.484, 2.489, 0.46, 0.34, 0.5),
    sym('k', 2.47, 2.488, 0.56, 0.76, 0.36, 0.48), sym('hlt', 2.474, 2.489, 0.6, 0.72, 0.385, 0.455),
    // The face: the dark grille with the thick chrome bar and a plain badge across it, the big headlamps either side,
    // sweeping back round the corners to the amber turn lamps on the fenders
    [['p', 2.3, 2.44, -0.42, 0.42, 0.62, 0.92]], sym('p', 2.3, 2.43, 0.42, 0.95, 0.62, 0.74),
    full('k', 2.44, 2.452, 0.4, 0.64, 0.88), full('c', 2.452, 2.462, 0.41, 0.78, 0.84), full('c', 2.462, 2.468, 0.075, 0.76, 0.86),
    full('c', 2.44, 2.456, 0.42, 0.88, 0.9),
    sym('hl', 2.4, 2.455, 0.42, 0.72, 0.74, 0.91), sym('hl', 2.2, 2.42, 0.72, 0.94, 0.76, 0.93), sym('am', 2.12, 2.24, 0.94, 0.948, 0.78, 0.86),
    // The hood rising in steps to the black cowl over the front wheels; the arch open round the tire, its corners and the
    // black well, the side marker
    full('p', 1.88, 2.3, 0.97, 0.32, 0.97), full('p', 1.5, 1.88, 0.98, 0.76, 1.01), full('p', 1.12, 1.5, 0.98, 0.76, 1.05),
    full('p', 0.95, 1.12, 0.975, 0.3, 1.08), full('k', 0.88, 0.98, 0.88, 1.08, 1.12),
    sym('p', 1.8, 1.88, 0.92, 0.98, 0.6, 0.76), sym('p', 1.12, 1.2, 0.92, 0.98, 0.6, 0.76),
    full('k', 1.15, 1.85, 0.72, 0.3, 0.76), sym('am', 2.02, 2.1, 0.97, 0.976, 0.6, 0.64),
    // The front doors and the long sliding doors behind them, the rocker panels under them, the door handles (the
    // sliding door's at its front edge) and the shut lines
    full('p', -1.12, 0.95, 0.97, 0.3, 1.08), sym('p', -1.12, 1.12, 0.93, 0.98, 0.24, 0.36),
    sym('ks', 0.3, 0.46, 0.97, 0.976, 0.93, 0.97), sym('ks', -0.24, -0.08, 0.97, 0.976, 0.93, 0.97),
    sym('ks', -0.01, 0.0, 0.97, 0.974, 0.36, 1.08), sym('ks', -1.13, -1.12, 0.97, 0.974, 0.36, 1.1),
    // The rear quarters: over the rear wheel with its arch and well, the track strip along the bottom of the quarter
    // glass, the quarter behind the wheel and the fuel door on the left
    full('p', -1.88, -1.12, 0.97, 0.76, 1.12), sym('p', -1.2, -1.12, 0.92, 0.98, 0.6, 0.76), sym('p', -1.88, -1.8, 0.92, 0.98, 0.6, 0.76),
    full('k', -1.85, -1.15, 0.72, 0.3, 0.76),
    full('p', -2.5, -1.88, 0.965, 0.32, 1.12), sym('k', -2.32, -1.12, 0.965, 0.975, 1.08, 1.12),
    [['ks', -1.76, -1.6, -0.976, -0.965, 0.92, 1.04]],
    // The tail: the corners and the tailgate's lower panel, the tall tail lamps up the corners and round onto the sides,
    // the reversing lamps, the plate under a chrome bar with the badge above it
    full('p', -2.58, -2.5, 0.95, 0.68, 1.12), full('p', -2.6, -2.58, 0.7, 0.68, 1.16),
    sym('tl', -2.588, -2.56, 0.7, 0.95, 0.72, 1.24), sym('tl', -2.54, -2.36, 0.955, 0.968, 0.76, 1.2), sym('w', -2.592, -2.588, 0.76, 0.88, 0.94, 1.02),
    full('w', -2.606, -2.6, 0.17, 0.78, 0.94), full('c', -2.607, -2.6, 0.5, 0.96, 1.0), full('c', -2.608, -2.6, 0.06, 1.03, 1.09),
    // The rear bumper (a middle and two corners), its step pad, the black valance and the tailpipe on the left
    [['p', -2.62, -2.5, -0.5, 0.5, 0.32, 0.68]], sym('p', -2.6, -2.45, 0.5, 0.86, 0.32, 0.68), sym('p', -2.52, -2.3, 0.86, 0.955, 0.34, 0.66),
    full('k', -2.62, -2.55, 0.55, 0.675, 0.688), full('k', -2.61, -2.4, 0.82, 0.27, 0.32),
    [['c', -2.6, -2.45, -0.66, -0.56, 0.27, 0.33]],
    // The upright tailgate glass between the body-color D-pillars, the small spoiler over it with the high brake lamp
    full('g', -2.595, -2.52, 0.72, 1.16, 1.64),
    sym('p', -2.58, -2.32, 0.72, 0.945, 1.12, 1.4), sym('p', -2.56, -2.32, 0.72, 0.87, 1.4, 1.67),
    full('s', -2.61, -2.42, 0.74, 1.67, 1.72), full('tl', -2.618, -2.61, 0.2, 1.68, 1.7),
    // Big body-color mirrors on black bases
    sym('p', 0.78, 0.94, 0.97, 1.16, 1.14, 1.3), sym('k', 0.82, 0.94, 0.9, 0.97, 1.12, 1.2),
    // The greenhouse: the long windshield raked in steps (the steps run back as the side glass), the long flat roof and
    // its rails; black pillars across the side glass: the bar of the small fixed glass ahead of the front door, the B-
    // pillar and the C-pillar where the sliding door ends
    full('g', -2.32, 0.95, 0.945, 1.06, 1.24), full('g', -2.32, 0.62, 0.91, 1.24, 1.4), full('g', -2.32, 0.34, 0.87, 1.4, 1.55),
    full('g', -2.32, 0.08, 0.83, 1.55, 1.67),
    full('r', -2.5, 0.02, 0.8, 1.67, 1.72), sym('k', -2.25, -0.25, 0.6, 0.66, 1.72, 1.75),
    sym('rk', 0.7, 0.74, 0.94, 0.95, 1.06, 1.24), sym('rk', 0.6, 0.64, 0.905, 0.915, 1.24, 1.36),
    sym('rk', -0.06, 0.04, 0.94, 0.95, 1.06, 1.24), sym('rk', -0.06, 0.04, 0.905, 0.915, 1.24, 1.4), sym('rk', -0.06, 0.04, 0.865, 0.875, 1.4, 1.55),
    sym('rk', -0.06, 0.04, 0.825, 0.835, 1.55, 1.67),
    sym('rk', -1.22, -1.12, 0.94, 0.95, 1.06, 1.24), sym('rk', -1.22, -1.12, 0.905, 0.915, 1.24, 1.4), sym('rk', -1.22, -1.12, 0.865, 0.875, 1.4, 1.55),
    sym('rk', -1.22, -1.12, 0.825, 0.835, 1.55, 1.67))},
  ix: {dash: '#2a2a2c', trim: '#3a3a3e', hoodY: 0.66, wheel: 4, cluster: 'pod', upright: true, long: true},
  // The smooth body: a long, slab-sided box with a rounded nose, the hood rising to a very raked windshield, the long
  // flat roof and an upright tail closed by the tailgate's wall with its big window. Black pillars and the track strip
  // under the quarter glass, lamps, the grille and its chrome bar, seams and the plate are patches; the valances, step
  // pad, mirrors, roof rails, spoiler and tailpipe are parts; five-spoke alloys.
  smooth: {
    W: 0.98, nose: [1.75, 2.485, 3.0], tail: [-2.45, -2.62, 6], arch: [0.4, 0.36],
    wv: [[-2.62, 0.96], [-2.3, 0.99], [-1.5, 1], [1.6, 1], [2.3, 0.97], [2.485, 0.95]],
    zs: [[-2.62, 1.14], [-2.4, 1.15], [-1.2, 1.13], [0.0, 1.1], [0.9, 1.1], [1.0, 1.08], [1.5, 1.03], [2.0, 0.98], [2.3, 0.93], [2.42, 0.85], [2.485, 0.7]],
    cr: [[-2.62, 0], [0.95, 0], [1.1, 0.025], [2.2, 0.025], [2.45, 0]],                                                   // the hood's crown
    zb: [[-2.62, 0.45], [-2.58, 0.31], [-2.4, 0.27], [-1.0, 0.25], [1.0, 0.25], [2.3, 0.28], [2.45, 0.3], [2.485, 0.4]],
    rt: [[-2.62, 0.06], [-2.0, 0.06], [-1.0, 0.04], [0.9, 0.04], [1.2, 0.08], [2.485, 0.1]], rb: 0.06, bulge: 0.03,
    gh: {
      zr: [[-2.57, 1.64], [-2.5, 1.695], [-2.3, 1.715], [-1.0, 1.72], [-0.2, 1.715], [0.05, 1.68], [0.3, 1.57], [0.55, 1.43], [0.75, 1.3],
        [0.9, 1.2], [1.0, 1.12]],                                                                                      // the greenhouse's top line
      Wb: [[-2.57, 0.86], [-2.3, 0.93], [0.6, 0.93], [1.0, 0.88]], Wt: [[-2.57, 0.75], [-2.3, 0.8], [0.0, 0.8], [0.5, 0.78], [1.0, 0.74]],
      ws: [0.08, 0.05], side: [0.92, -2.32, 0, 1.13], pillars: [[0.7, 0.74, 'trim'], [-0.06, 0.04, 'trim'], [-1.22, -1.12, 'trim']],
      back: {win: [1.2, 1.62], inset: 0.16}},
    decals: [
      ['nose', 0.42, 1.0, 0.74, 0.91, 'lens', {lens: 1}], ['nose', 1.0, 1.12, 0.78, 0.86, 'amber'],                      // headlamps, turn lamps
      ['nose', -0.4, 0.4, 0.64, 0.88, 'trim'], ['nose', -0.41, 0.41, 0.78, 0.84, 'chrome', {off: 0.004}],                // the grille and its chrome bar
      ['nose', -0.075, 0.075, 0.76, 0.86, 'chrome', {off: 0.006}], ['nose', -0.42, 0.42, 0.88, 0.9, 'chrome'],           // the badge, the grille's top edge
      ['nose', -0.46, 0.46, 0.34, 0.5, 'trim'], ['nose', 0.56, 0.76, 0.36, 0.48, 'trim'],                                // the lower intake, fog lamp surrounds
      ['nose', 0.6, 0.72, 0.385, 0.455, 'lens', {lens: 1, off: 0.005}], ['nose', -0.9, 0.9, 0.62, 0.626, 'seam'],        // fog lamps, the bumper line
      ['side', 2.02, 2.1, 0.6, 0.64, 'amber'],                                                                           // side markers
      ['side', 0.946, 0.954, 0.3, 1.08, 'seam'], ['side', -0.01, 0.0, 0.3, 1.08, 'seam'], ['side', -1.13, -1.12, 0.3, 1.1, 'seam'],   // shut lines
      ['side', 0.3, 0.46, 0.93, 0.97, 'trim', {off: 0.004}], ['side', -0.24, -0.08, 0.93, 0.97, 'trim', {off: 0.004}],     // door handles
      ['side', -2.32, -1.12, 1.08, 1.12, 'trim'],                                                                        // the sliding doors' track
      ['side', -1.76, -1.6, 0.92, 1.04, 'seam', {s: -1}],                                                                // the fuel door, left
      ['tail', 0.66, 1.02, 0.72, 1.13, 'red'], ['tail', 0.74, 0.86, 0.94, 1.02, 'clear'],                                // the tall tail lamps, reversing lamps
      ['tail', -0.17, 0.17, 0.78, 0.94, 'plate'], ['tail', -0.5, 0.5, 0.96, 1.0, 'chrome'], ['tail', -0.06, 0.06, 1.03, 1.09, 'chrome'],   // plate, bar, badge
      ['tail', 0.64, 0.646, 0.68, 1.14, 'seam'], ['tail', -0.9, 0.9, 0.68, 0.686, 'seam'],                               // the tailgate's edges, bumper line
      ['top', 0.88, 0.98, -0.86, 0.86, 'trim']],                                                                         // the cowl
    parts: [
      ['round', 2.28, 2.47, -0.82, 0.82, 0.27, 0.31, 'trim', {rr: 0.015}],                                               // the front valance
      ['round', -2.61, -2.4, -0.82, 0.82, 0.27, 0.32, 'trim', {rr: 0.015}],                                              // the rear valance
      ['box', -2.62, -2.55, -0.55, 0.55, 0.675, 0.69, 'rubber'],                                                         // the step pad
      ['cyl', -2.6, -2.45, -0.66, -0.56, 0.27, 0.33, 'chrome', {axis: 'u', one: 1}],                                     // the tailpipe
      ['box', -2.6, -2.575, 0.7, 0.86, 1.13, 1.24, 'red'],                                                               // the tail lamps' tops
      ['round', 0.78, 0.94, 0.9, 1.16, 1.14, 1.3, 'paint', {rr: 0.04}],                                                  // the mirrors
      ['round', -2.25, -0.25, 0.6, 0.66, 1.71, 1.75, 'trim', {rr: 0.012}],                                               // the roof rails
      ['round', -2.61, -2.42, -0.74, 0.74, 1.67, 1.72, 'paint', {rr: 0.02}],                                             // the roof spoiler
      ['box', -2.618, -2.6, -0.2, 0.2, 1.68, 1.7, 'red']],                                                               // its high brake lamp
    wheel: {style: 'alloy', spokes: 5, hub: '#b8bab8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the tallest step is the side
// glass, which cabGeom would otherwise take for the windshield), and the roof carried forward to the windshield's top
CARS.odyssey10.cab3d = {parts: CARS.odyssey10.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.12, 0.95, -0.945, 0.945, 1.06, 1.67], ['r', -2.5, 0.4, -0.8, 0.8, 1.67, 1.72]])};
