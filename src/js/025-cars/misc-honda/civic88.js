// The 1988 Civic Si hatchback (the fourth-generation EF, 1987-1991): the D16A6 1.6 single cam with fuel injection
// (108 hp at 6,000 rpm, 136 Nm at 5,300 rpm), a five-speed and a 4.25 final drive, about 950 kg. Its size: 3.965 m long,
// 1.68 m wide, 1.33 m high, 2.50 m between the axles (the wheelbase was 2.45 here before: corrected), a 1.45 m front and
// 1.465 m rear track, 185/60R14 tires. A low, flat hood with wide flush headlamps and a slot grille between them, amber
// lamps round the corners, big glass with thin pillars, a long flat roof with the Si's sunroof and a little spoiler at its
// trailing edge, a steep hatch glass down to the tail lamps, color-keyed bumpers with a black lip.
CARS.civic88 = rosterCar('civic88', {
  short: 'Civic Si', year: 1988, drive: 'front', mass: 950, r: 0.28, fd: 4.25, gears: [3.25, 1.894, 1.259, 0.937, 0.771], rev: 3.153,
  hp: 108, hpRpm: 6000, peakTq: 136, tqPeak: 5300, idle: 750, redline: 6800, gaugeMax: 8000, wb: 2.5, front: 0.62, cyl: 4, inertia: 5,
  grip: [0.955, 0.955], eyeH: 1.05, paint: '#a3221d', frontDriveShare: 0.5,
  engine: 'D16A6 1.6 single cam: 108 hp at 6,000 rpm, 136 Nm at 5,300 rpm', note: 'Featherweight. It needs revs to get going',
  blurb: 'A 1988 Civic Si hatch: a low hood, a power sunroof and a 1.6 single cam that wants to live at the redline. Light enough to make every horsepower count.',
  dims: {len: 3.965, wid: 1.68, hgt: 1.33},
  shape: {track: 0.73, tw: 0.095, hub: '#b4b6b2', axles: [-1.25, 1.25], parts: parts(
    // The bumper (a middle, two corners and the ends wrapping back to the wheels) with its black rub strip, the intake
    // slot low in it and the Si's black lip under it
    [['p', 1.98, 2.075, -0.45, 0.45, 0.2, 0.48]], sym('p', 1.94, 2.06, 0.45, 0.72, 0.2, 0.48), sym('p', 1.59, 1.99, 0.72, 0.84, 0.2, 0.48),
    full('k', 2.075, 2.08, 0.62, 0.38, 0.41), sym('k', 2.0, 2.06, 0.72, 0.736, 0.38, 0.41), full('k', 2.075, 2.08, 0.42, 0.24, 0.32),
    full('k', 1.9, 2.05, 0.74, 0.15, 0.2),
    // The nose over the bumper: the wide flush headlamps, the slot grille with the badge between them, the amber
    // lamps wrapping round the corners onto the fenders
    [['p', 1.85, 2.03, -0.3, 0.3, 0.48, 0.66]], full('p', 1.59, 2.0, 0.84, 0.48, 0.66),
    sym('hl', 2.0, 2.04, 0.3, 0.72, 0.5, 0.63), full('k', 2.03, 2.04, 0.3, 0.55, 0.62), full('c', 2.04, 2.046, 0.05, 0.565, 0.605),
    sym('am', 1.94, 2.02, 0.72, 0.8, 0.5, 0.63), sym('am', 1.76, 1.94, 0.8, 0.845, 0.5, 0.6),
    // The low, flat hood stepping up to the black cowl, the fenders over the open arches, the black wheel wells
    full('p', 1.59, 1.85, 0.8, 0.66, 0.7), full('p', 1.25, 1.59, 0.84, 0.59, 0.75), full('p', 0.88, 1.25, 0.84, 0.59, 0.8),
    full('k', 0.82, 0.92, 0.76, 0.8, 0.84), full('k', 0.93, 1.57, 0.6, 0.18, 0.59),
    sym('p', 0.91, 1.59, 0.835, 0.845, 0.58, 0.6),
    // The long door and the sills, the black side molding and door handles, the black mirrors on the door corners
    full('p', 0.0, 0.91, 0.84, 0.22, 0.865), full('p', -0.91, 0.0, 0.84, 0.22, 0.875), sym('p', -0.91, 0.91, 0.8, 0.835, 0.16, 0.22),
    sym('ks', -0.9, 0.9, 0.84, 0.846, 0.45, 0.49), sym('ks', -0.3, -0.18, 0.84, 0.846, 0.76, 0.79),
    sym('k', 0.6, 0.74, 0.8, 0.95, 0.89, 0.97), sym('k', 0.66, 0.86, 0.78, 0.8, 0.865, 0.96),
    // The rear quarters over the back wheels and their wells
    full('p', -1.59, -0.91, 0.84, 0.59, 0.89), full('k', -1.57, -0.93, 0.6, 0.18, 0.59), sym('p', -1.59, -0.91, 0.835, 0.845, 0.58, 0.6),
    // The short tail: the panel under the hatch glass with the wide tail lamps either side of the plate and a dark red
    // garnish over it, the lamps wrapping round the corners; the bumper with its strip, the black valance, the tailpipe
    full('p', -1.86, -1.59, 0.84, 0.22, 0.88),
    sym('tl', -1.872, -1.86, 0.46, 0.82, 0.6, 0.86), sym('w', -1.872, -1.86, 0.36, 0.46, 0.6, 0.7), full('tr', -1.868, -1.86, 0.36, 0.78, 0.86), sym('tl', -1.84, -1.74, 0.84, 0.846, 0.62, 0.84),
    full('w', -1.874, -1.86, 0.16, 0.6, 0.76),
    [['p', -1.89, -1.8, -0.45, 0.45, 0.2, 0.52]], sym('p', -1.885, -1.78, 0.45, 0.74, 0.2, 0.52), sym('p', -1.8, -1.59, 0.74, 0.845, 0.2, 0.52),
    full('k', -1.895, -1.89, 0.6, 0.38, 0.41), full('k', -1.88, -1.76, 0.72, 0.15, 0.2), [['c', -1.9, -1.78, -0.58, -0.48, 0.17, 0.23]],
    // The greenhouse, narrower than the body: the raked windshield in steps, the big side glass with the black B-pillar
    // between door and quarter glass, the long flat roof with the Si's sunroof
    full('g', -1.25, 0.85, 0.78, 0.87, 0.98), full('g', -1.2, 0.65, 0.75, 0.98, 1.09), full('g', -1.2, 0.45, 0.72, 1.09, 1.2), full('g', -1.2, 0.25, 0.69, 1.2, 1.29),
    full('r', -1.3, 0.12, 0.67, 1.29, 1.33), full('rg', -0.55, 0.0, 0.34, 1.33, 1.332),
    sym('rk', -0.38, -0.32, 0.775, 0.785, 0.87, 0.98), sym('rk', -0.38, -0.32, 0.745, 0.755, 0.98, 1.09), sym('rk', -0.38, -0.32, 0.715, 0.725, 1.09, 1.2),
    sym('rk', -0.38, -0.32, 0.685, 0.695, 1.2, 1.29),
    // The body-color C-pillars sloping down beside the steep hatch glass, and the little spoiler over it
    full('g', -1.45, -1.25, 0.64, 0.89, 1.27), full('g', -1.62, -1.45, 0.66, 0.89, 1.08), full('g', -1.8, -1.62, 0.68, 0.88, 0.97),
    sym('r', -1.45, -1.2, 0.64, 0.785, 0.89, 0.98), sym('r', -1.45, -1.2, 0.64, 0.755, 0.98, 1.09), sym('r', -1.42, -1.2, 0.64, 0.725, 1.09, 1.2),
    sym('r', -1.38, -1.2, 0.64, 0.695, 1.2, 1.29), sym('r', -1.62, -1.45, 0.66, 0.8, 0.89, 1.06), sym('r', -1.8, -1.62, 0.68, 0.82, 0.88, 0.95),
    full('sk', -1.36, -1.2, 0.62, 1.29, 1.335))},
  ix: {dash: '#1c1c1e', trim: '#26262a', hoodY: 0.655, wheel: 4, cluster: 'box', low: true},
  // The smooth body: a short, blunt nose and a low hood rising gently to the cowl, a nearly level belt, and an upright
  // tail. The greenhouse: the raked windshield, the long flat roof with its sunroof, thin B-pillars, big quarter glass
  // and the steep hatch glass. Lamps, grille slot, rub strips, shut lines and the plate are patches; the lip, mirrors,
  // roof spoiler, valance and tailpipe are parts; the Si's alloys.
  smooth: {
    W: 0.84, nose: [1.8, 2.075, 3.0], tail: [-1.65, -1.89, 3.5], arch: [0.33, 0.27], bulge: 0.03,
    zs: [[-1.89, 0.84], [-1.86, 0.88], [-1.7, 0.89], [-1.2, 0.885], [-0.5, 0.875], [0.3, 0.865], [0.85, 0.84], [1.25, 0.78], [1.6, 0.72],
      [1.85, 0.69], [2.0, 0.665], [2.06, 0.62], [2.075, 0.56]],
    cr: [[-1.89, 0], [0.85, 0], [1.0, 0.012], [1.9, 0.01], [2.07, 0]],
    zb: [[-1.89, 0.26], [-1.85, 0.2], [-1.7, 0.16], [1.8, 0.16], [2.0, 0.17], [2.075, 0.25]],
    rt: [[-1.89, 0.05], [-1.6, 0.06], [-1.2, 0.04], [0.8, 0.04], [1.1, 0.06], [2.075, 0.06]], rb: 0.05,
    gh: {
      zr: [[-1.84, 0.87], [-1.8, 0.9], [-1.62, 1.0], [-1.45, 1.15], [-1.32, 1.27], [-1.22, 1.315], [-0.8, 1.33], [-0.2, 1.33], [0.1, 1.31],
        [0.25, 1.27], [0.45, 1.19], [0.65, 1.07], [0.8, 0.95], [0.86, 0.88], [0.9, 0.83]],
      Wb: [[-1.84, 0.74], [-1.4, 0.79], [0.4, 0.79], [0.9, 0.75]],
      Wt: [[-1.84, 0.62], [-1.2, 0.67], [0.0, 0.67], [0.9, 0.62]],
      ws: [0.2, 0.17], rw: [-1.28, -1.31], side: [0.84, -1.3, 0.3, 0.88], pillars: [[-0.38, -0.32, 'trim']], roofGlass: [-0.55, 0.0, 0]},
    decals: [
      ['nose', 0.3, 0.72, 0.5, 0.63, 'lens', {lens: 1}], ['nose', 0.72, 1.0, 0.5, 0.63, 'amber'],             // headlamps, corner lamps
      ['nose', -0.3, 0.3, 0.55, 0.62, 'trim'], ['nose', -0.05, 0.05, 0.565, 0.605, 'chrome', {off: 0.005}],     // the slot grille, badge
      ['nose', -1.0, 1.0, 0.38, 0.41, 'trim', {off: 0.006}], ['nose', -0.42, 0.42, 0.24, 0.32, 'trim'],         // rub strip, intake
      ['nose', -1.1, 1.1, 0.48, 0.486, 'seam'],
      ['side', -0.9, 0.9, 0.45, 0.49, 'trim', {off: 0.004}], ['side', 1.62, 2.0, 0.38, 0.41, 'trim', {off: 0.006}],
      ['side', -1.85, -1.62, 0.38, 0.41, 'trim', {off: 0.006}],                                                 // the side molding and rub strips
      ['side', 0.89, 0.898, 0.22, 0.86, 'seam'], ['side', -0.41, -0.402, 0.22, 0.875, 'seam'],                  // the door
      ['side', -0.3, -0.18, 0.76, 0.79, 'trim', {off: 0.004}],                                                  // door handles
      ['top', 0.82, 0.92, -0.74, 0.74, 'trim'], ['top', 0.92, 1.95, 0.76, 0.767, 'seam'],                        // the cowl, hood shut lines
      // The tail lamps (reversing lamps inboard, a dark bar across), their outline and the dark red garnish over the plate
      ['tail', 0.46, 0.86, 0.6, 0.86, 'red'], ['tail', 0.36, 0.46, 0.6, 0.7, 'clear'], ['tail', 0.46, 0.86, 0.725, 0.735, 'trim', {off: 0.004}],
      ['tail', -1.0, 1.0, 0.594, 0.6, 'seam'], ['tail', -1.0, 1.0, 0.86, 0.866, 'seam'], ['tail', -0.36, 0.36, 0.78, 0.86, 'dred'],
      ['tail', -0.16, 0.16, 0.6, 0.76, 'plate', {off: 0.005}], ['tail', -1.0, 1.0, 0.38, 0.41, 'trim', {off: 0.006}],
      ['tail', -1.0, 1.0, 0.52, 0.526, 'seam']],
    parts: [
      ['round', 1.9, 2.05, -0.74, 0.74, 0.15, 0.2, 'trim', {rr: 0.02}],                                        // the lip
      ['round', 0.6, 0.74, 0.8, 0.95, 0.89, 0.97, 'trim', {rr: 0.03}], ['box', 0.66, 0.86, 0.78, 0.8, 0.865, 0.96, 'trim'],   // the mirrors
      ['round', -1.36, -1.2, -0.62, 0.62, 1.285, 1.33, 'trim', {rr: 0.015}],                                    // the roof spoiler
      ['round', -1.88, -1.76, -0.72, 0.72, 0.15, 0.2, 'trim', {rr: 0.015}],                                    // the rear valance
      ['cyl', -1.9, -1.78, -0.58, -0.48, 0.17, 0.23, 'chrome', {axis: 'u'}]],                                  // the tailpipe
    wheel: {style: 'alloy', spokes: 6, hub: '#b4b6b2'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to the
// glass's top edge
CARS.civic88.cab3d = {parts: CARS.civic88.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.2, 0.85, -0.78, 0.78, 0.87, 1.29], ['r', -1.3, 0.35, -0.67, 0.67, 1.29, 1.33]])};
