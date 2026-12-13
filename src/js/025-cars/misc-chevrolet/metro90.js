// The 1990 Geo Metro XFi-style hatch (sold by Chevrolet dealers, filed under Chevrolet): a 1.0 three from Suzuki,
// 740 kg, 55 hp, and about 50 mpg. The three-door on the second Suzuki Cultus (1989-94): 3.71 m long, 1.59 m wide,
// 1.33 m high, 2.265 m between the axles, a 1.37 m track in front and 1.35 at the back, 145/80R12 tires on steel
// wheels with plastic covers. A small, tidy wedge: flush rectangular headlamps either side of a slot grille, the bumper
// with its intake and the turn lamps, a short hood, a steeply raked windshield, a long door, the big rear quarter window
// before a broad C-pillar, the sloping hatch glass over a short upright tail with tall lamps at its corners, a black
// rubbing strip round the sides
CARS.metro90 = rosterCar('metro90', {
  short: 'Metro', year: 1990, drive: 'front', mass: 740, r: 0.26, fd: 4.39, gears: [3.416, 1.894, 1.28, 0.914, 0.757], rev: 3.272,
  hp: 55, hpRpm: 5700, peakTq: 79, tqPeak: 3300, idle: 850, redline: 6000, gaugeMax: 7000, wb: 2.25, front: 0.62, cyl: 3, inertia: 5,
  grip: [0.83, 0.83], eyeH: 1.06, eyeHor: 0.44, paint: '#2f6fb0', frontDriveShare: 0.5, lowFrac: 0.66, dragMul: 0.85,
  engine: 'G10 1.0 three: 55 hp at 5,700 rpm, 79 Nm at 3,300 rpm', note: 'Featherweight and frugal. Keep it flat out everywhere',
  blurb: 'A 1990 Geo Metro: three cylinders, 740 kg and not a single unnecessary thing. Momentum is everything.',
  dims: {len: 3.71, wid: 1.59, hgt: 1.33},
  // Its real size: 3.71 m long, 1.59 wide, 1.33 high, axles 2.265 m apart (2.25 here, as its physics), track 1.37 / 1.35 m,
  // 145 mm tires on 12s
  shape: {track: 0.68, tw: 0.075, hub: '#a8aaa6', axles: [-1.125, 1.125], parts: parts(
    // The bumper: its middle and corners, the black lip under it, the intake slot and the amber turn lamps
    [['p', 1.75, 1.905, -0.45, 0.45, 0.2, 0.45]], sym('p', 1.7, 1.875, 0.45, 0.78, 0.2, 0.45), full('k', 1.72, 1.89, 0.72, 0.17, 0.21),
    full('k', 1.905, 1.911, 0.36, 0.25, 0.33), sym('am', 1.875, 1.881, 0.5, 0.7, 0.33, 0.39), full('k', 1.905, 1.91, 0.45, 0.445, 0.455),
    // Above it the flush headlamps either side of the slot grille and its badge
    [['p', 1.75, 1.87, -0.42, 0.42, 0.45, 0.62]], sym('p', 1.72, 1.84, 0.42, 0.78, 0.45, 0.6),
    sym('hl', 1.84, 1.85, 0.43, 0.75, 0.48, 0.585), full('k', 1.87, 1.876, 0.34, 0.5, 0.565), full('c', 1.876, 1.88, 0.05, 0.515, 0.55),
    // The short hood falling to the nose over the front fenders, the black cowl at the windshield
    full('p', 1.445, 1.75, 0.795, 0.2, 0.6), full('p', 1.45, 1.8, 0.78, 0.6, 0.64), full('p', 1.15, 1.45, 0.795, 0.56, 0.69),
    full('p', 0.85, 1.15, 0.795, 0.56, 0.745), full('p', 0.78, 0.85, 0.795, 0.56, 0.77), full('k', 0.72, 0.84, 0.72, 0.77, 0.795),
    // The front arches, open round the small tires, and the black wheel wells
    full('k', 0.825, 1.425, 0.55, 0.2, 0.56),
    sym('p', 0.805, 1.445, 0.78, 0.8, 0.54, 0.6), sym('p', 1.415, 1.445, 0.77, 0.8, 0.24, 0.54), sym('p', 0.805, 0.835, 0.77, 0.8, 0.24, 0.54),
    // The long door over the sill, the rear quarter over its arch, the tail behind it
    full('p', -0.805, 0.805, 0.795, 0.2, 0.56), full('p', -0.805, 0.78, 0.795, 0.56, 0.815),
    sym('p', -0.805, 0.805, 0.78, 0.8, 0.18, 0.28),
    full('p', -1.445, -0.805, 0.795, 0.56, 0.83), full('k', -1.425, -0.825, 0.55, 0.2, 0.56),
    sym('p', -1.445, -0.805, 0.78, 0.8, 0.54, 0.6), sym('p', -0.835, -0.805, 0.77, 0.8, 0.24, 0.54), sym('p', -1.445, -1.415, 0.77, 0.8, 0.24, 0.54),
    full('p', -1.78, -1.445, 0.79, 0.2, 0.86),
    // The black rubbing strip along the sides, the door handle, the side markers, the small black mirrors
    sym('ks', -0.805, 0.805, 0.795, 0.802, 0.44, 0.48), sym('ks', 1.445, 1.72, 0.795, 0.802, 0.44, 0.48), sym('ks', -1.76, -1.445, 0.79, 0.797, 0.44, 0.48),
    sym('ks', -0.33, -0.21, 0.795, 0.801, 0.71, 0.73), sym('am', 1.58, 1.66, 0.795, 0.8, 0.36, 0.4), sym('tr', -1.7, -1.62, 0.79, 0.795, 0.36, 0.4),
    sym('k', 0.6, 0.7, 0.78, 0.9, 0.84, 0.92), sym('k', 0.66, 0.72, 0.72, 0.78, 0.82, 0.86),
    // The greenhouse: the windshield raked back in steps, the door glass, the black B-pillar, the roof
    full('g', -0.42, 0.84, 0.73, 0.815, 0.94), full('g', -0.42, 0.64, 0.7, 0.94, 1.06), full('g', -0.42, 0.45, 0.66, 1.06, 1.18),
    full('g', -0.42, 0.3, 0.62, 1.18, 1.3),
    full('r', -1.22, 0.25, 0.6, 1.3, 1.33),
    sym('rk', -0.46, -0.38, 0.725, 0.735, 0.815, 0.94), sym('rk', -0.46, -0.38, 0.695, 0.705, 0.94, 1.06), sym('rk', -0.46, -0.38, 0.655, 0.665, 1.06, 1.18),
    sym('rk', -0.46, -0.38, 0.615, 0.625, 1.18, 1.3),
    // The big rear quarter windows, the broad C-pillars leaning forward and the hatch glass sloping between them
    full('g', -1.64, -0.42, 0.73, 0.83, 0.95), full('g', -1.52, -0.42, 0.7, 0.95, 1.07), full('g', -1.38, -0.42, 0.66, 1.07, 1.19),
    full('g', -1.24, -0.42, 0.62, 1.19, 1.3),
    sym('r', -1.64, -1.2, 0.58, 0.745, 0.83, 0.95), sym('r', -1.52, -1.08, 0.56, 0.715, 0.95, 1.07), sym('r', -1.38, -0.98, 0.56, 0.675, 1.07, 1.19),
    sym('r', -1.24, -0.92, 0.55, 0.635, 1.19, 1.3),
    // The short upright tail: tall lamps at its corners with the reversing lamps under them, the plate between, the
    // bumper with its black strip, the valance and the tailpipe
    sym('tl', -1.788, -1.78, 0.5, 0.77, 0.62, 0.83), sym('w', -1.788, -1.78, 0.5, 0.77, 0.56, 0.62), full('k', -1.784, -1.78, 0.5, 0.74, 0.8),
    full('w', -1.786, -1.78, 0.155, 0.5, 0.65),
    full('p', -1.805, -1.6, 0.79, 0.2, 0.45), full('k', -1.812, -1.8, 0.78, 0.3, 0.36), full('k', -1.78, -1.6, 0.72, 0.16, 0.2),
    [['c', -1.84, -1.7, -0.52, -0.44, 0.18, 0.23]])},
  ix: {dash: '#1d1d20', trim: '#28282c', hoodY: 0.655, wheel: 4, cluster: 'box'},
  // The smooth body: a small box with rounded corners, the nose blunt in plan, the short hood falling to the bumper,
  // round open arches over the small wheels, the short upright tail. The greenhouse sits on it: the raked windshield, a
  // long roof, the black B-pillar and the big quarter windows before the broad C-pillars, the hatch glass sloping down to
  // the tail. Lamps, the grille, the rubbing strip, seams and the plate are patches; the lip, mirrors, the bumper strip
  // and the tailpipe are parts; steel wheels under plastic covers.
  smooth: {
    W: 0.795, nose: [1.55, 1.905, 3.2], tail: [-1.6, -1.805, 6], arch: [0.32, 0.255], bulge: 0.03, track: 0.68,
    zs: [[-1.805, 0.8], [-1.76, 0.85], [-1.66, 0.87], [-1.3, 0.86], [-0.5, 0.835], [0.5, 0.82], [0.78, 0.81], [0.9, 0.77], [1.15, 0.72],
      [1.45, 0.67], [1.7, 0.635], [1.82, 0.61], [1.88, 0.57], [1.905, 0.5]],
    cr: [[0.8, 0], [0.95, 0.015], [1.7, 0.015], [1.88, 0]],
    zb: [[-1.805, 0.3], [-1.77, 0.2], [-1.5, 0.185], [1.5, 0.185], [1.86, 0.2], [1.905, 0.235]],
    rt: [[-1.805, 0.05], [-1.4, 0.05], [0.8, 0.05], [1.2, 0.07], [1.905, 0.08]], rb: 0.06,
    gh: {
      zr: [[-1.68, 0.87], [-1.6, 0.96], [-1.48, 1.09], [-1.36, 1.19], [-1.22, 1.285], [-1.0, 1.322], [-0.5, 1.33], [0.0, 1.326], [0.14, 1.305],
        [0.3, 1.22], [0.5, 1.09], [0.7, 0.95], [0.84, 0.84], [0.86, 0.82]],
      Wb: [[-1.68, 0.71], [-1.3, 0.73], [0.5, 0.73], [0.86, 0.69]],
      Wt: [[-1.68, 0.56], [-1.2, 0.6], [0.2, 0.61], [0.86, 0.56]],
      ws: [0.12, 0.09], rw: [-1.15, -1.18], side: [0.8, -1.2, 0.6, 0.84], pillars: [[-0.46, -0.38, 'trim']], seal: 0.03},
    decals: [
      ['nose', 0.43, 0.75, 0.48, 0.585, 'lens', {lens: 1}],                                                    // headlamps
      ['nose', -0.34, 0.34, 0.5, 0.565, 'trim'], ['nose', -0.05, 0.05, 0.515, 0.55, 'chrome', {off: 0.005}],   // grille slot and badge
      ['nose', 0.5, 0.7, 0.33, 0.39, 'amber'],                                                                  // turn lamps
      ['nose', -0.95, 0.95, 0.445, 0.452, 'seam'],                                                            // the bumper's top edge
      ['top', 0.72, 0.84, -0.72, 0.72, 'trim'], ['top', 0.86, 1.8, 0.7, 0.707, 'seam'],                        // cowl, hood shut lines
      ['side', -1.76, 1.72, 0.44, 0.48, 'trim', {off: 0.004}],                                                 // the rubbing strip
      ['side', 0.8, 0.808, 0.2, 0.81, 'seam'], ['side', -0.38, -0.372, 0.2, 0.83, 'seam'],                     // door shut lines
      ['side', -0.33, -0.21, 0.71, 0.73, 'trim', {off: 0.004}],                                                // door handles
      ['side', 1.58, 1.66, 0.36, 0.4, 'amber'], ['side', -1.7, -1.62, 0.36, 0.4, 'red'],                       // side markers
      ['tail', 0.5, 0.77, 0.62, 0.83, 'red'], ['tail', 0.5, 0.77, 0.56, 0.62, 'clear'],                         // tail and reversing lamps
      ['tail', -0.5, 0.5, 0.74, 0.8, 'trim'],                                                                  // the hatch garnish
      ['tail', -0.85, 0.85, 0.452, 0.458, 'seam']],
    parts: [
      ['round', 1.72, 1.89, -0.72, 0.72, 0.17, 0.21, 'trim', {rr: 0.015}],                                     // the lip
      ['box', 1.892, 1.91, -0.36, 0.36, 0.255, 0.33, 'trim'], ['box', -1.812, -1.8, -0.155, 0.155, 0.5, 0.65, 'plate'],   // intake, plate
      ['round', 0.6, 0.7, 0.76, 0.9, 0.84, 0.92, 'trim', {rr: 0.025}], ['box', 0.66, 0.72, 0.7, 0.78, 0.82, 0.86, 'trim'],   // mirrors
      ['round', -1.812, -1.775, -0.6, 0.6, 0.3, 0.36, 'trim', {rr: 0.01}],                                    // the bumper strip
      ['cyl', -1.84, -1.7, -0.52, -0.44, 0.18, 0.23, 'chrome']],                                               // the tailpipe
    wheel: {style: 'cover', hub: '#a8aaa6'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.metro90.cab3d = {parts: CARS.metro90.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.42, 0.84, -0.73, 0.73, 0.815, 1.3]])};
