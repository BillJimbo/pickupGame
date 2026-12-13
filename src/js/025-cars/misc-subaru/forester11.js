// The 2011 Forester 2.5X (SH): the EJ253 flat four, symmetrical all-wheel drive, a five-speed manual (a four-speed
// automatic was the option), tall and boxy with black cladding and roof rails.
// Its real size: 4.56 m long, 1.78 wide, 1.70 high over the roof rails, 2.615 m between the axles (0.93 m overhang in
// front, 1.015 behind), a 1.535 / 1.53 m track, 215/65R16 tires, 22 cm of ground clearance. The SH's look: swept
// headlamps either side of a wide chrome-framed grille with a bar across it, a deep painted bumper over a charcoal lower
// part with a wide intake and round fog lamps in black pockets; a tall hood, gently blistered arches, black cladding
// along the doors, a big greenhouse with a black B- and C-pillar and a quarter window, the roof rails, an upright
// tailgate under a roof spoiler, tall tail lamps on its corners wrapping round, and the plate under a chrome strip
CARS.forester11 = rosterCar('forester11', {
  short: 'Forester', year: 2011, drive: 'awd', awdFront: 0.5, mass: 1480, r: 0.34, fd: 4.111, gears: [3.454, 1.947, 1.296, 0.972, 0.738], rev: 3.333,
  hp: 170, hpRpm: 6000, peakTq: 230, tqPeak: 4400, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.615, front: 0.58, cyl: 4, inertia: 4,
  grip: [0.95, 0.95], eyeH: 1.32, eyeHor: 0.46, paint: '#3e5c4a', cgH: 0.68, dragMul: 1.25, lowFrac: 0.7,
  engine: 'EJ253 2.5 flat four: 170 hp at 6,000 rpm, 230 Nm at 4,400 rpm', note: 'Tall, sure-footed and comfortable. The dirt is its home',
  blurb: 'A 2011 Subaru Forester 2.5X: boxer four, all-wheel drive, a manual transmission and room for the dog.',
  dims: {len: 4.56, wid: 1.78, hgt: 1.7},
  shape: {track: 0.766, tw: 0.108, hub: '#b4b6b3', axles: [-1.3075, 1.3075], parts: parts(
    // The face: the charcoal lower bumper on its skid lip, the deep painted bumper (a middle and two corners) with the
    // wide intake and its bar, round fog lamps in black pockets at its corners
    full('k', 2.04, 2.2, 0.72, 0.27, 0.31), full('k', 2.1, 2.228, 0.8, 0.31, 0.45),
    nose(2.02, 2.232, 0.87, 0.45, 0.72, 0.4),
    full('k', 2.232, 2.236, 0.42, 0.5, 0.63), full('c', 2.234, 2.239, 0.42, 0.56, 0.572),
    sym('k', 2.2, 2.233, 0.5, 0.74, 0.47, 0.61), sym('hlt', 2.232, 2.238, 0.55, 0.69, 0.5, 0.58),
    // Above it the nose: the swept headlamps with their amber turn lamps at the outer ends, the wide grille in its
    // chrome frame with a bar across and a plain badge
    full('p', 1.85, 2.2, 0.4, 0.72, 0.92), sym('p', 1.85, 2.2, 0.4, 0.87, 0.72, 0.76), sym('p', 1.85, 2.0, 0.4, 0.87, 0.76, 0.92),
    sym('hl', 2.0, 2.215, 0.42, 0.78, 0.76, 0.92), sym('hl', 1.96, 2.12, 0.78, 0.87, 0.79, 0.9), sym('am', 2.1, 2.222, 0.68, 0.78, 0.78, 0.84),
    full('k', 2.2, 2.225, 0.4, 0.73, 0.9), full('c', 2.215, 2.232, 0.42, 0.9, 0.92), full('c', 2.225, 2.232, 0.4, 0.8, 0.814),
    full('c', 2.232, 2.237, 0.08, 0.79, 0.85),
    // The tall hood rising to the black cowl
    full('p', 1.85, 2.16, 0.85, 0.9, 0.95), full('p', 1.45, 1.85, 0.86, 0.77, 0.99), full('p', 1.0, 1.45, 0.86, 0.77, 1.02),
    full('k', 0.92, 1.02, 0.8, 1.0, 1.06),
    // The front fenders: ahead of the arch, over the tire with the arch left open, the gently blistered arch lips, the
    // black wheel wells
    full('p', 1.74, 2.02, 0.87, 0.36, 0.9), sym('p', 0.88, 1.74, 0.82, 0.875, 0.77, 0.98),
    sym('p', 0.88, 1.74, 0.875, 0.89, 0.77, 0.83), sym('p', 1.7, 1.74, 0.875, 0.89, 0.42, 0.77), sym('p', 0.88, 0.92, 0.875, 0.89, 0.42, 0.77),
    full('k', 0.9, 1.72, 0.64, 0.3, 0.77),
    // The four doors, the black cladding along their foot, the door handles
    full('p', -0.88, 0.88, 0.885, 0.3, 1.06), sym('k', -0.88, 0.88, 0.885, 0.89, 0.3, 0.45),
    sym('ks', 0.18, 0.31, 0.885, 0.892, 0.93, 0.96), sym('ks', -0.72, -0.59, 0.885, 0.892, 0.95, 0.98),
    // The rear quarters over the open rear arches, the arch lips and black wells
    full('p', -1.74, -0.88, 0.885, 0.77, 1.1),
    sym('p', -1.74, -0.88, 0.875, 0.89, 0.77, 0.83), sym('p', -1.74, -1.7, 0.875, 0.89, 0.42, 0.77), sym('p', -0.92, -0.88, 0.875, 0.89, 0.42, 0.77),
    full('k', -1.72, -0.9, 0.64, 0.3, 0.77),
    full('p', -2.25, -1.74, 0.885, 0.45, 1.12),
    // The back: the painted bumper over its charcoal lower part, the tailgate between the tall tail lamps, its chrome
    // strip over the plate, the reversing lamps, the reflectors and the single tailpipe on the left
    full('p', -2.31, -2.0, 0.87, 0.45, 0.72), full('k', -2.32, -2.05, 0.85, 0.3, 0.45),
    full('p', -2.3, -2.25, 0.62, 0.72, 1.12), full('c', -2.305, -2.3, 0.34, 1.0, 1.03), full('w', -2.305, -2.3, 0.17, 0.83, 0.98),
    sym('tl', -2.31, -2.29, 0.62, 0.86, 0.86, 1.16), sym('w', -2.313, -2.31, 0.66, 0.8, 0.92, 0.98), sym('tl', -2.27, -2.12, 0.885, 0.89, 0.9, 1.14),
    sym('tr', -2.315, -2.31, 0.66, 0.84, 0.5, 0.54),
    [['c', -2.33, -2.2, -0.62, -0.52, 0.28, 0.34]],
    // Painted mirrors on black bases
    sym('p', 0.74, 0.88, 0.885, 1.04, 1.08, 1.2), sym('k', 0.8, 0.9, 0.84, 0.885, 1.06, 1.1),
    // The greenhouse: the raked windshield in steps between painted A-pillars, the big side glass, black B- and
    // C-pillars with the quarter window behind, thick painted D-pillars, the upright rear glass under the roof spoiler
    full('g', -2.22, 0.98, 0.85, 1.06, 1.2), full('g', -2.18, 0.78, 0.83, 1.2, 1.34), full('g', -2.12, 0.58, 0.81, 1.34, 1.48),
    full('g', -2.06, 0.38, 0.79, 1.48, 1.6),
    sym('r', 0.9, 0.98, 0.825, 0.855, 1.06, 1.2), sym('r', 0.7, 0.78, 0.805, 0.835, 1.2, 1.34), sym('r', 0.5, 0.58, 0.785, 0.815, 1.34, 1.48),
    sym('r', 0.3, 0.38, 0.765, 0.795, 1.48, 1.6),
    sym('rk', -0.42, -0.34, 0.83, 0.86, 1.06, 1.6), sym('rk', -1.32, -1.24, 0.83, 0.86, 1.1, 1.6),
    sym('r', -2.26, -1.98, 0.64, 0.86, 1.12, 1.36), sym('r', -2.17, -1.9, 0.62, 0.83, 1.36, 1.6),
    full('g', -2.26, -2.25, 0.64, 1.17, 1.32), full('g', -2.2, -2.19, 0.62, 1.32, 1.46), full('g', -2.13, -2.12, 0.6, 1.46, 1.58),
    full('r', -2.08, 0.32, 0.79, 1.6, 1.645), full('s', -2.2, -2.04, 0.64, 1.585, 1.64),
    // The roof rails on their feet
    sym('rk', -1.95, 0.1, 0.6, 0.65, 1.67, 1.7), sym('rk', 0.0, 0.1, 0.6, 0.65, 1.645, 1.67), sym('rk', -1.95, -1.85, 0.6, 0.65, 1.645, 1.67))},
  ix: {dash: '#1e1e21', trim: '#2b2b2f', hoodY: 0.64, wheel: 3, cluster: 'pod', upright: true},
  // The smooth body: the tall, squared-off nose over a deep bumper, the hood rising to the cowl, gently blistered arches,
  // a high flat belt line, a big upright greenhouse (the windshield raked, the tailgate's glass leaning a little, the roof running
  // almost flat to the back), the black B- and C-pillars, painted D-pillars round the rear glass. Lamps, grilles, the
  // cladding, seams and handles are patches; the bumpers' charcoal lower parts, fog lamps, mirrors, the roof rails, the
  // roof spoiler and the tailpipe are parts; five-spoke alloys
  smooth: {
    W: 0.89, nose: [1.9, 2.238, 3.4], tail: [-2.2, -2.315, 5], arch: [0.43, 0.34], track: 0.766, rb: 0.06, bulge: 0.02,
    wv: [[-2.315, 0.975], [-1.82, 0.985], [-1.74, 1], [-0.88, 1], [-0.8, 0.985], [0.8, 0.985], [0.88, 1], [1.74, 1], [1.82, 0.985], [2.238, 0.97]],
    fender: {z: 0.86, in: [[-1.8, 0], [-1.74, 0.012], [-0.88, 0.012], [-0.82, 0], [0.82, 0], [0.88, 0.012], [1.74, 0.012], [1.8, 0]]},
    zs: [[-2.315, 1.08], [-2.28, 1.12], [-2.2, 1.13], [-1.6, 1.11], [0.0, 1.07], [0.9, 1.06], [1.0, 1.03], [1.4, 1.0], [1.85, 0.96],
      [2.1, 0.93], [2.2, 0.88], [2.238, 0.8]],                                                               // the shoulder: belt line, hood
    cr: [[-2.315, 0], [-2.2, 0.005], [0.9, 0.005], [1.05, 0.02], [1.9, 0.02], [2.238, 0]],
    zb: [[-2.315, 0.36], [-2.15, 0.3], [-1.8, 0.38], [-0.9, 0.29], [0.9, 0.29], [1.8, 0.38], [2.1, 0.29], [2.238, 0.36]],
    rt: [[-2.315, 0.05], [-2.2, 0.06], [0.9, 0.06], [1.05, 0.1], [2.238, 0.1]],
    gh: {
      zr: [[-2.3, 1.13], [-2.27, 1.19], [-2.2, 1.38], [-2.12, 1.555], [-2.05, 1.615], [-1.9, 1.635], [-1.0, 1.645], [0.0, 1.645], [0.2, 1.625], [0.38, 1.56], [0.58, 1.43], [0.78, 1.28],
        [0.98, 1.08]],                                                                                       // the greenhouse's top line
      Wb: [[-2.3, 0.7], [-2.2, 0.8], [-2.1, 0.83], [-1.6, 0.85], [0.98, 0.84]], Wt: [[-2.3, 0.62], [-2.0, 0.75], [-1.0, 0.77], [0.3, 0.76], [0.98, 0.72]],
      ws: [0.25, 0.22], rw: [-2.06, -2.09], side: [0.94, -2.0, 0.3, 1.14], pillars: [[-0.42, -0.34, 'trim'], [-1.32, -1.24, 'trim']],
      belt: 0.72, edge: 1},
    decals: [
      // The face: the swept headlamps in their black housings with the amber turn lamps at their outer ends, the grille
      // in its chrome frame with the bar across, the intake and its bar, the bumper's shut line
      ['nose', 0.4, 0.92, 0.76, 0.93, 'trim'], ['nose', 0.42, 0.8, 0.77, 0.92, 'lens', {lens: 1, off: 0.006}], ['nose', 0.8, 0.92, 0.79, 0.86, 'amber', {off: 0.006}],
      ['nose', -0.42, 0.42, 0.72, 0.92, 'chrome'], ['nose', -0.39, 0.39, 0.74, 0.9, 'trim', {off: 0.005}], ['nose', -0.4, 0.4, 0.8, 0.814, 'chrome', {off: 0.007}],
      ['nose', -0.08, 0.08, 0.79, 0.85, 'chrome', {off: 0.008}],
      ['nose', -0.42, 0.42, 0.5, 0.63, 'trim'], ['nose', -0.42, 0.42, 0.56, 0.572, 'chrome', {off: 0.005}], ['nose', -0.88, 0.88, 0.715, 0.722, 'seam'],
      // The cladding along the doors, the door shut lines and handles, the hood's shut line and the black cowl
      ['side', -0.88, 0.88, 0.3, 0.45, 'trim', {off: 0.004}],
      ['side', 0.9, 0.906, 0.45, 1.05, 'seam'], ['side', -0.36, -0.354, 0.45, 1.07, 'seam'], ['side', -0.4, -0.394, 0.45, 1.07, 'seam'],
      ['side', -1.3, -1.294, 0.85, 1.1, 'seam'], ['side', -0.88, -0.874, 0.45, 0.85, 'seam'],
      ['side', 0.18, 0.31, 0.93, 0.96, 'trim', {off: 0.004}], ['side', -0.72, -0.59, 0.95, 0.98, 'trim', {off: 0.004}],
      ['top', 1.02, 1.03, -0.8, 0.8, 'seam'], ['top', 0.92, 1.02, -0.78, 0.78, 'trim'],
      // The back: the tall tail lamps on the corners wrapping round, the reversing lamps, the tailgate's edges, the plate
      // under its chrome strip, the reflectors, the bumper's shut line
      ['tail', 0.62, 1.0, 0.86, 1.16, 'red'], ['tail', 0.66, 0.8, 0.92, 0.98, 'clear', {off: 0.005}], ['side', -2.27, -2.12, 0.9, 1.14, 'red'],
      ['tail', 0.6, 0.612, 0.72, 1.1, 'seam'], ['tail', -0.34, 0.34, 1.0, 1.03, 'chrome'], ['tail', -0.17, 0.17, 0.83, 0.98, 'plate'],
      ['tail', 0.66, 0.84, 0.5, 0.54, 'dred'], ['tail', -0.9, 0.9, 0.715, 0.722, 'seam']],
    parts: [
      // The charcoal lower bumpers, the skid lip, the fog lamps in their pockets
      ['round', 2.06, 2.235, -0.8, 0.8, 0.29, 0.46, '#4a4c4e', {rr: 0.04}], ['round', 2.0, 2.2, -0.7, 0.7, 0.26, 0.31, 'trim', {rr: 0.015}],
      ['round', 2.17, 2.236, 0.5, 0.74, 0.47, 0.61, 'trim', {rr: 0.03}], ['cyl', 2.2, 2.244, 0.55, 0.69, 0.5, 0.58, 'lens', {lens: 1}],
      ['round', -2.322, -2.06, -0.8, 0.8, 0.3, 0.46, '#4a4c4e', {rr: 0.04}],
      // The mirrors on their black bases
      ['round', 0.74, 0.88, 0.88, 1.04, 1.08, 1.2, 'paint', {rr: 0.035}], ['box', 0.8, 0.9, 0.82, 0.885, 1.06, 1.1, 'trim'],
      // The roof rails on their feet, the roof spoiler over the rear glass
      ['round', -1.95, 0.1, 0.6, 0.65, 1.67, 1.7, 'trim', {rr: 0.012}],
      ['box', -0.02, 0.1, 0.6, 0.65, 1.59, 1.675, 'trim'], ['box', -1.95, -1.83, 0.6, 0.65, 1.59, 1.675, 'trim'],
      ['round', -2.2, -2.03, -0.64, 0.64, 1.585, 1.64, 'paint', {rr: 0.02}],
      ['cyl', -2.33, -2.2, -0.62, -0.52, 0.28, 0.34, 'chrome', {axis: 'u'}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b3'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the top step so the cockpit finds its roof
CARS.forester11.cab3d = {parts: CARS.forester11.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.22, 0.98, -0.85, 0.85, 1.06, 1.6], ['r', -2.08, 0.5, -0.79, 0.79, 1.6, 1.645]])};
