// The 1990 Justy GL 4WD: a 1.2 three-cylinder in a tiny tall hatch, with push-button four-wheel drive. The three-door
// KA with the 1989 face: flush rectangular headlamps with the amber corner lamps wrapping round, a slim slatted grille
// between them, big black plastic bumpers, a short sloping hood, a tall upright glasshouse with a long door, a big fixed
// quarter window and the raked hatch between the vertical tail lamps. Its real size: 3.695 m long, 1.535 m wide,
// 1.42 m high, 2.285 m between the axles, about 1.31 m of track, 145SR12 tires on steel wheels with plastic covers.
CARS.justy90 = rosterCar('justy90', {
  short: 'Justy', year: 1990, drive: 'awd', awdFront: 0.6, mass: 820, r: 0.27, fd: 4.437, gears: [3.071, 1.947, 1.379, 1.03, 0.825], rev: 3.416,
  hp: 58, hpRpm: 5600, peakTq: 77, tqPeak: 2800, idle: 850, redline: 6200, gaugeMax: 7000, wb: 2.29, front: 0.62, cyl: 3, inertia: 5,   // tuned down from 73 hp / 96 Nm, as the BRAT
  grip: [0.81, 0.81], eyeH: 1.14, eyeHor: 0.44, paint: '#7c8a99', lowFrac: 0.68, dragMul: 1.05,
  engine: 'EF12 1.2 three: 73 hp at 5,600 rpm, 96 Nm at 2,800 rpm', note: 'A tiny three-cylinder with four-wheel drive. Slow, but nothing gets it stuck',
  blurb: 'A 1990 Subaru Justy 4WD: a three-cylinder shoebox with four driven wheels. It goes anywhere, eventually.',
  dims: {len: 3.695, wid: 1.535, hgt: 1.42},
  shape: {track: 0.655, tw: 0.075, hub: '#b4b5b0', axles: [-1.145, 1.145], parts: parts(
    // The black plastic front bumper (a middle and two corners) wrapping back to the arches, the slot across its face
    [['k', 1.7, 1.805, -0.45, 0.45, 0.26, 0.47]], sym('k', 1.7, 1.795, 0.45, 0.74, 0.26, 0.47), sym('k', 1.52, 1.7, 0.72, 0.772, 0.27, 0.46),
    full('k', 1.805, 1.808, 0.42, 0.33, 0.36),
    // The face: the flush rectangular headlamps with the amber corner lamps wrapping round onto the fenders, the slim
    // black grille between them with its bright slats and a plain badge
    nose(1.48, 1.7, 0.768, 0.3, 0.68, 0.32),
    sym('hl', 1.7, 1.71, 0.33, 0.61, 0.53, 0.65), sym('am', 1.68, 1.708, 0.61, 0.73, 0.53, 0.65), sym('am', 1.6, 1.68, 0.766, 0.772, 0.55, 0.64),
    full('k', 1.7, 1.705, 0.31, 0.53, 0.65), full('c', 1.705, 1.708, 0.29, 0.57, 0.58), full('c', 1.705, 1.708, 0.29, 0.605, 0.615),
    full('c', 1.708, 1.714, 0.05, 0.575, 0.625),
    // The short hood sloping down to the nose, its shut line and the black cowl; the front fenders over open arches,
    // black wheel wells behind them
    full('p', 1.3, 1.48, 0.768, 0.59, 0.74), full('p', 1.06, 1.3, 0.768, 0.59, 0.8), full('p', 0.82, 1.06, 0.768, 0.59, 0.86),
    full('k', 0.88, 0.97, 0.7, 0.86, 0.88), full('k', 1.475, 1.48, 0.7, 0.68, 0.74),
    sym('p', 1.42, 1.48, 0.75, 0.768, 0.52, 0.59), sym('p', 0.82, 0.88, 0.75, 0.768, 0.52, 0.59),
    full('k', 0.84, 1.45, 0.58, 0.21, 0.59),
    // The long door over the sills, the rear quarter over its arch, its well, the tail panel (a middle and two sides)
    full('p', -0.4, 0.82, 0.768, 0.25, 0.9), sym('k', -0.82, 0.82, 0.75, 0.772, 0.22, 0.27),
    full('p', -1.78, -0.4, 0.768, 0.59, 0.93), full('p', -0.82, -0.4, 0.768, 0.25, 0.59), full('p', -1.78, -1.47, 0.768, 0.27, 0.59),
    sym('p', -1.53, -1.47, 0.75, 0.768, 0.52, 0.59), sym('p', -0.88, -0.82, 0.75, 0.768, 0.52, 0.59),
    full('k', -1.45, -0.84, 0.58, 0.21, 0.59),
    [['p', -1.81, -1.78, -0.5, 0.5, 0.27, 0.93]], sym('p', -1.81, -1.78, 0.5, 0.75, 0.27, 0.93),
    // Shut lines, the flush door handle, the wide black molding along the sides
    sym('ks', 0.79, 0.796, 0.768, 0.772, 0.28, 0.895), sym('ks', -0.37, -0.364, 0.768, 0.772, 0.28, 0.895),
    sym('ks', -0.33, -0.2, 0.768, 0.776, 0.78, 0.805),
    sym('ks', -0.82, 0.82, 0.768, 0.776, 0.47, 0.53), sym('ks', -1.78, -1.47, 0.768, 0.776, 0.47, 0.53), sym('ks', 1.48, 1.52, 0.768, 0.776, 0.47, 0.53),
    // Mirrors on the door corners
    sym('k', 0.7, 0.82, 0.768, 0.87, 0.9, 0.98), sym('k', 0.74, 0.8, 0.71, 0.768, 0.89, 0.92),
    // The tall greenhouse, a little narrower than the body: the windshield raked in steps, the door glass and the big
    // quarter window either side of the black B-pillar, the roof with its drip rails
    full('g', -1.45, 0.92, 0.74, 0.92, 1.07), full('g', -1.38, 0.72, 0.72, 1.07, 1.22), full('g', -1.31, 0.52, 0.7, 1.22, 1.37),
    full('r', -1.6, 0.5, 0.67, 1.37, 1.42), sym('rk', -1.56, 0.48, 0.67, 0.682, 1.355, 1.38),
    sym('rk', -0.42, -0.36, 0.735, 0.745, 0.92, 1.07), sym('rk', -0.42, -0.36, 0.715, 0.725, 1.07, 1.22), sym('rk', -0.42, -0.36, 0.695, 0.705, 1.22, 1.37),
    // The C-pillars stepping in with the raked hatch glass between them, the hatch's wiper
    full('g', -1.78, -1.45, 0.6, 0.92, 1.07), full('g', -1.71, -1.38, 0.58, 1.07, 1.22), full('g', -1.63, -1.31, 0.56, 1.22, 1.37),
    sym('r', -1.78, -1.45, 0.6, 0.745, 0.92, 1.07), sym('r', -1.71, -1.38, 0.58, 0.725, 1.07, 1.22), sym('r', -1.63, -1.31, 0.56, 0.705, 1.22, 1.37),
    full('k', -1.795, -1.775, 0.03, 0.94, 0.97),
    // The tail: tall lamps on the corners wrapping round (red over the reversing lamp), the plate in its black recess on
    // the hatch between them, the hatch's lower edge
    sym('tl', -1.82, -1.81, 0.5, 0.75, 0.6, 0.9), sym('w', -1.82, -1.81, 0.5, 0.75, 0.53, 0.6), sym('tl', -1.78, -1.7, 0.768, 0.773, 0.62, 0.88),
    full('k', -1.815, -1.81, 0.2, 0.56, 0.74), full('w', -1.82, -1.815, 0.165, 0.575, 0.725), full('k', -1.815, -1.81, 0.5, 0.505, 0.512),
    // The rear bumper the same way as the front, and the tailpipe on the right
    [['k', -1.89, -1.8, -0.45, 0.45, 0.28, 0.48]], sym('k', -1.885, -1.8, 0.45, 0.74, 0.28, 0.48), sym('k', -1.8, -1.6, 0.72, 0.772, 0.29, 0.47),
    [['c', -1.88, -1.7, 0.3, 0.37, 0.2, 0.26]])},
  ix: {dash: '#1f1f22', trim: '#2e2e33', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
  // The smooth body: a small, soft-edged box on a short wheelbase, a short hood falling to a rounded nose, the tall
  // glasshouse with a nearly flat roof, a long door, the big quarter window and the hatch raked down to the tail. Lamps,
  // grille, the molding and seams are patches; the big black bumpers, mirrors, the hatch wiper and the tailpipe are
  // parts; steel wheels with plastic covers.
  smooth: {
    W: 0.768, nose: [1.54, 1.71, 3.0], tail: [-1.7, -1.82, 4.5], arch: [0.33, 0.265], bulge: 0.03,
    zs: [[-1.82, 0.88], [-1.79, 0.925], [-1.65, 0.935], [-1.0, 0.92], [-0.4, 0.905], [0.84, 0.9], [0.95, 0.865], [1.1, 0.83], [1.3, 0.78],
      [1.48, 0.73], [1.64, 0.68], [1.71, 0.64]],
    cr: [[-1.82, 0], [-1.7, 0.006], [0.84, 0], [0.95, 0.01], [1.6, 0.01], [1.71, 0]],
    zb: [[-1.82, 0.3], [-1.72, 0.27], [-1.4, 0.25], [1.4, 0.25], [1.62, 0.28], [1.71, 0.31]],
    rt: [[-1.82, 0.06], [-1.6, 0.05], [-1.2, 0.04], [0.9, 0.04], [1.2, 0.05], [1.71, 0.06]], rb: 0.05,
    gh: {
      zr: [[-1.79, 0.935], [-1.76, 0.99], [-1.71, 1.09], [-1.66, 1.2], [-1.61, 1.3], [-1.56, 1.37], [-1.48, 1.405], [-1.2, 1.42], [0.2, 1.42],
        [0.36, 1.405], [0.47, 1.36], [0.6, 1.25], [0.72, 1.14], [0.84, 1.03], [0.93, 0.93], [0.96, 0.9]],
      Wb: [[-1.79, 0.66], [-1.6, 0.725], [-1.2, 0.74], [0.6, 0.74], [0.96, 0.71]],
      Wt: [[-1.79, 0.56], [-1.5, 0.63], [-1.0, 0.66], [0.2, 0.66], [0.96, 0.6]],
      ws: [0.44, 0.41], rw: [-1.47, -1.5], side: [0.9, -1.47, 0, 0.92], pillars: [[-0.42, -0.36, 'trim']], seal: 0.03},
    decals: [
      // the face: the headlamps, the corner lamps wrapping round, the grille with its slats and badge
      ['nose', 0.33, 0.61, 0.53, 0.65, 'lens', {lens: 1, off: 0.004}], ['nose', 0.61, 0.8, 0.53, 0.65, 'amber'], ['side', 1.6, 1.68, 0.55, 0.64, 'amber'],
      ['nose', -0.31, 0.31, 0.53, 0.65, 'trim'], ['nose', -0.29, 0.29, 0.57, 0.58, 'chrome', {off: 0.004}], ['nose', -0.29, 0.29, 0.605, 0.615, 'chrome', {off: 0.004}],
      ['nose', -0.05, 0.05, 0.575, 0.625, 'chrome', {off: 0.006}],
      // the side: the wide molding, the door's shut lines and handle, the sills
      ['side', -1.78, 1.52, 0.47, 0.53, 'trim', {off: 0.004}],
      ['side', 0.79, 0.796, 0.28, 0.895, 'seam'], ['side', -0.37, -0.364, 0.28, 0.895, 'seam'], ['side', -0.33, -0.2, 0.78, 0.805, 'trim', {off: 0.004}],
      ['side', -0.82, 0.82, 0.25, 0.28, 'trim', {off: 0.003}],
      ['top', 1.475, 1.48, -0.7, 0.7, 'seam'], ['top', 0.88, 0.97, -0.7, 0.7, 'trim'],                              // the hood's shut line, the cowl
      // the tail: the lamps wrapping round, the reversing lamps under them, the plate in its recess, the hatch's edge
      ['tail', 0.5, 0.75, 0.6, 0.9, 'red'], ['tail', 0.5, 0.75, 0.53, 0.6, 'clear'], ['side', -1.78, -1.7, 0.62, 0.88, 'red'],
      ['tail', -0.2, 0.2, 0.56, 0.74, 'trim'], ['tail', -0.165, 0.165, 0.575, 0.725, 'plate', {off: 0.005}], ['tail', -0.5, 0.5, 0.505, 0.512, 'seam']],
    parts: [
      ['round', 1.7, 1.805, -0.74, 0.74, 0.26, 0.47, 'trim', {rr: 0.04}], ['round', 1.52, 1.72, 0.72, 0.772, 0.27, 0.46, 'trim', {rr: 0.03}],
      ['box', 1.803, 1.808, -0.42, 0.42, 0.33, 0.36, 'under'],                                                       // the front bumper, its slot
      ['round', -1.89, -1.79, -0.74, 0.74, 0.28, 0.48, 'trim', {rr: 0.04}], ['round', -1.82, -1.6, 0.72, 0.772, 0.29, 0.47, 'trim', {rr: 0.03}],
      ['round', 0.7, 0.82, 0.76, 0.87, 0.9, 0.98, 'trim', {rr: 0.03}], ['box', 0.74, 0.8, 0.7, 0.77, 0.89, 0.92, 'trim'],   // the mirrors
      ['round', -1.8, -1.77, -0.03, 0.03, 0.935, 0.97, 'trim', {rr: 0.01, one: 1}],                                   // the wiper's boss
      ['cyl', -1.88, -1.7, 0.3, 0.37, 0.2, 0.26, 'chrome', {one: 1}]],                                               // the tailpipe
    wheel: {style: 'cover', hub: '#b4b5b0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.justy90.cab3d = {parts: CARS.justy90.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.5, 0.92, -0.74, 0.74, 0.92, 1.37]])};
