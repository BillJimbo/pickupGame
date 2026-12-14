// The 1990 Mazda MX-5 Miata (NA): the B6ZE 1.6 twin cam (116 hp at 6,500 rpm, 136 Nm at 5,500), a five-speed and a
// 4.30 final drive, about 950 kg. Its real size: 3.95 m long, 1.675 wide, 1.225 high with the top up (about 1.15 to the
// top of the windshield frame with it down, as drawn here), 2.265 m between the axles, 1.41 / 1.43 m track, on
// 185/60R14 tires and alloys. The round nose with the oval "smile" of an intake low in it, the pop-up headlamps in the
// hood's front corners, small amber turn signals at the bumper's corners and markers on the fenders; a low, flat body
// with a soft shoulder, the black windshield frame and mirrors, the open cockpit with the top folded behind the seats;
// a short round tail with wide tail lamps (red, amber and clear sections), the plate in the bumper, the tailpipe on the right
CARS.miata90 = rosterCar('miata90', {
  short: 'Miata', year: 1990, drive: 'rear', mass: 950, r: 0.28, fd: 4.3, gears: [3.136, 1.888, 1.33, 1.0, 0.814], rev: 3.758,
  hp: 116, hpRpm: 6500, peakTq: 136, tqPeak: 5500, idle: 850, redline: 7000, gaugeMax: 8000, wb: 2.27, front: 0.52, cyl: 4, inertia: 5,
  grip: [0.975, 0.975], balance: 0.74, eyeH: 0.98, paint: '#1f4e8c',
  engine: 'B6ZE 1.6 twin cam: 116 hp at 6,500 rpm, 136 Nm at 5,500 rpm', note: 'Roof down, balanced, and the sweetest shift on the lot',
  blurb: 'A 1990 MX-5 Miata: pop-up lamps, a roof you fold down with one hand and one of the sweetest gearshifts ever made. Not much power, perfectly balanced.',
  dims: {len: 3.95, wid: 1.675, hgt: 1.15},
  shape: {track: 0.71, tw: 0.0925, hub: '#b8bab6', axles: [-1.135, 1.135], parts: parts(
    // The round nose in layers narrowing to the tip: the oval intake low in it with its corners rounded off, the plain
    // badge over it, the amber turn signals at the corners and the markers on the fenders, the black lip under it
    full('p', 1.88, 1.945, 0.55, 0.22, 0.5), full('k', 1.945, 1.95, 0.3, 0.25, 0.37),
    sym('p', 1.945, 1.952, 0.24, 0.3, 0.25, 0.28), sym('p', 1.945, 1.952, 0.24, 0.3, 0.34, 0.37),
    full('c', 1.945, 1.951, 0.03, 0.43, 0.47),
    nose(1.78, 1.88, 0.72, 0.22, 0.56, 0.4), sym('am', 1.88, 1.886, 0.56, 0.7, 0.38, 0.44),
    nose(1.62, 1.78, 0.8, 0.22, 0.6, 0.4), sym('am', 1.66, 1.74, 0.8, 0.806, 0.4, 0.44),
    full('k', 1.78, 1.93, 0.6, 0.18, 0.22),
    // The pop-up headlamps, raised: their black housings with the painted lids on top, the lenses in their fronts
    sym('pp', 1.52, 1.74, 0.44, 0.72, 0.6, 0.73), sym('pl', 1.74, 1.75, 0.46, 0.7, 0.62, 0.71),
    // The front fenders ahead of and over the wheel, the round-cornered arch, the black well; the hood rising in steps
    // to the black cowl
    full('p', 1.48, 1.62, 0.8375, 0.22, 0.6), full('p', 1.48, 1.78, 0.8, 0.6, 0.62),
    full('p', 0.78, 1.5, 0.8375, 0.64, 0.68), sym('p', 0.78, 0.87, 0.77, 0.8375, 0.54, 0.64), sym('p', 1.4, 1.49, 0.77, 0.8375, 0.54, 0.64),
    full('k', 0.8, 1.47, 0.58, 0.22, 0.64),
    full('p', 1.2, 1.48, 0.83, 0.62, 0.7), full('p', 0.9, 1.2, 0.835, 0.68, 0.735), full('p', 0.42, 0.9, 0.8375, 0.68, 0.775),
    full('p', 0.42, 0.8, 0.8375, 0.22, 0.68), full('k', 0.34, 0.44, 0.72, 0.76, 0.79),
    // The doors: the body low under the open cockpit, the side walls up to the belt, the sill, the shut lines and the
    // handle at the door's back
    full('p', -0.78, 0.42, 0.8375, 0.22, 0.5), sym('p', -0.78, 0.42, 0.68, 0.8375, 0.5, 0.8), sym('p', -0.76, 0.76, 0.8, 0.83, 0.18, 0.22),
    sym('ks', 0.4, 0.41, 0.8375, 0.842, 0.24, 0.79), sym('ks', -0.78, -0.77, 0.8375, 0.842, 0.24, 0.79),
    sym('ks', -0.62, -0.52, 0.8375, 0.843, 0.7, 0.73),
    // The cockpit: the floor, the dash under the windshield with the wheel in front of the driver on the left, the
    // tunnel, the two seats, and the top folded down in its well behind them
    full('i', -1.05, 0.38, 0.68, 0.48, 0.52), full('i', 0.1, 0.36, 0.68, 0.52, 0.82), [['i', -0.04, -0.01, -0.53, -0.21, 0.66, 0.98]],
    full('i', -0.7, 0.1, 0.1, 0.52, 0.66),
    sym('i', -0.86, -0.46, 0.14, 0.56, 0.52, 0.62), sym('i', -0.94, -0.82, 0.14, 0.56, 0.62, 1.02),
    full('k', -1.1, -0.95, 0.66, 0.72, 0.88),
    // The rear fenders over the wheels with the deck between them, the arches and wells, the tail behind with the
    // trunk lid
    full('p', -1.5, -1.05, 0.8375, 0.64, 0.81), sym('p', -1.05, -0.78, 0.68, 0.8375, 0.64, 0.8), full('p', -1.05, -0.78, 0.68, 0.5, 0.64),
    sym('p', -0.87, -0.78, 0.77, 0.8375, 0.54, 0.64), sym('p', -1.49, -1.4, 0.77, 0.8375, 0.54, 0.64),
    full('k', -1.47, -0.8, 0.58, 0.22, 0.64),
    full('p', -1.94, -1.48, 0.83, 0.24, 0.8), full('p', -1.88, -1.32, 0.78, 0.8, 0.815),
    // The tail: wide lamps in red, amber and clear sections, wrapping round the corners, the red side markers
    sym('tl', -1.95, -1.94, 0.44, 0.78, 0.62, 0.74), sym('am', -1.95, -1.94, 0.36, 0.44, 0.62, 0.74), sym('w', -1.95, -1.94, 0.3, 0.36, 0.62, 0.74),
    sym('tl', -1.92, -1.84, 0.83, 0.836, 0.62, 0.74), sym('tl', -1.82, -1.72, 0.83, 0.836, 0.42, 0.46),
    // The rounded rear bumper, the plate in it, the black valance under it, the tailpipe on the right
    full('p', -2.005, -1.94, 0.78, 0.22, 0.56), full('w', -2.012, -2.005, 0.16, 0.3, 0.44),
    full('k', -2.0, -1.88, 0.62, 0.18, 0.22),
    [['c', -2.005, -1.9, 0.42, 0.5, 0.17, 0.23]],
    // Black mirrors on the door corners
    sym('k', 0.2, 0.32, 0.8375, 0.96, 0.84, 0.92), sym('k', 0.24, 0.32, 0.74, 0.8375, 0.8, 0.86),
    // The windshield, raked back in three steps in its black frame: the A-pillars and the header
    full('g', 0.24, 0.38, 0.7, 0.79, 0.9), full('g', 0.12, 0.26, 0.69, 0.9, 1.02), full('g', 0.0, 0.14, 0.68, 1.02, 1.13),
    sym('rk', 0.24, 0.38, 0.7, 0.73, 0.79, 0.9), sym('rk', 0.12, 0.26, 0.69, 0.72, 0.9, 1.02), sym('rk', 0.0, 0.14, 0.68, 0.71, 1.02, 1.13),
    full('rk', -0.02, 0.12, 0.71, 1.13, 1.15))},
  ix: {dash: '#1b1b1d', trim: '#232326', hoodY: 0.655, popups: true, open: true, wheel: 3, cluster: 'pod'},
  // The smooth body: a soft, rounded tub, the round nose with the intake's oval, a gently rising hood, a flat belt with an
  // open cockpit in it, the windshield in its black frame, a short round tail. The seats, dash, wheel, tunnel and the
  // folded top are parts in the tub; the lip, valance, mirrors and tailpipe are parts; lamps, the intake, seams and the
  // plate are decals; the pop-ups rise out of the hood's corners; the alloys
  smooth: {
    W: 0.8375, nose: [1.45, 1.945, 2.4], tail: [-1.72, -2.005, 3.0], arch: [0.34, 0.3], track: 0.71, rt: 0.07, rb: 0.06, bulge: 0.03,
    zs: [[-2.005, 0.5], [-1.99, 0.72], [-1.95, 0.79], [-1.8, 0.805], [-1.4, 0.812], [-1.05, 0.81], [-0.7, 0.8], [0.0, 0.795], [0.38, 0.785],
      [0.6, 0.76], [0.9, 0.725], [1.2, 0.69], [1.5, 0.645], [1.75, 0.6], [1.88, 0.54], [1.945, 0.45]],
    cr: [[-1.9, 0], [-1.7, 0.015], [-1.2, 0.015], [-1.05, 0], [0.4, 0], [0.6, 0.012], [1.7, 0.012], [1.9, 0]],
    zb: [[-2.005, 0.3], [-1.96, 0.2], [-1.6, 0.18], [1.6, 0.18], [1.9, 0.2], [1.945, 0.3]],
    open: [{u: [-1.06, 0.36], floor: 0.5, wall: 0.06, mat: 'cabin'}],
    wsFrame: {u: [0.38, 0.02], z: [0.79, 1.13], w: [0.7, 0.67], bow: 0.06, t: 0.022, mat: 'trim'},
    popups: {u: [1.5, 1.76], vIn: 0.44, front: 1.74, rise: 0.13, vMid: 0.58, lenses: 1},
    decals: [
      ['nose', -0.3, 0.3, 0.25, 0.37, 'trim'], ['nose', -0.03, 0.03, 0.43, 0.47, 'chrome', {off: 0.004}],         // the intake, the badge
      ['nose', 0.56, 0.74, 0.38, 0.44, 'amber'], ['side', 1.62, 1.72, 0.4, 0.44, 'amber'],                         // turn signals, markers
      ['tail', 0.44, 0.88, 0.62, 0.74, 'red'], ['tail', 0.36, 0.44, 0.62, 0.74, 'amber'], ['tail', 0.3, 0.36, 0.62, 0.74, 'clear'],   // tail lamps
      ['side', -1.82, -1.72, 0.42, 0.46, 'red'], ['tail', -0.16, 0.16, 0.3, 0.44, 'plate'],
      ['side', 0.4, 0.408, 0.24, 0.78, 'seam'], ['side', -0.78, -0.772, 0.24, 0.79, 'seam'],                       // door shut lines
      ['side', -0.62, -0.52, 0.7, 0.73, 'trim', {off: 0.004}],                                                     // the handle
      ['top', 0.37, 0.44, -0.7, 0.7, 'trim'], ['top', 0.44, 1.5, 0.6, 0.607, 'seam'],                             // the cowl, the hood's shut line
      ['top', -1.88, -1.32, 0.7, 0.707, 'seam'], ['top', -1.32, -1.312, -0.7, 0.7, 'seam']],                      // the trunk lid
    parts: [
      ['round', 0.1, 0.37, -0.68, 0.68, 0.6, 0.83, 'cabin', {rr: 0.04}],                                          // the dash
      ['cyl', -0.04, -0.01, -0.53, -0.21, 0.66, 0.98, 'black', {axis: 'u', one: true}],                           // the wheel
      ['round', -0.7, 0.1, -0.1, 0.1, 0.5, 0.66, 'cabin', {rr: 0.03}],                                            // the tunnel
      ['round', -0.86, -0.46, 0.14, 0.56, 0.5, 0.62, 'cabin', {rr: 0.04}],                                        // the seats
      ['round', -0.95, -0.82, 0.14, 0.56, 0.58, 1.02, 'cabin', {rr: 0.05}],
      ['round', -1.1, -0.95, -0.66, 0.66, 0.62, 0.88, 'cloth', {rr: 0.05}],                                       // the folded top
      ['round', 0.2, 0.32, 0.76, 0.96, 0.82, 0.92, 'trim', {rr: 0.03}],                                           // the mirrors
      ['round', 1.7, 1.9, -0.45, 0.45, 0.18, 0.22, 'trim', {rr: 0.015}],                                          // the lip
      ['round', -1.98, -1.86, -0.55, 0.55, 0.18, 0.23, 'trim', {rr: 0.015}],                                       // the valance
      ['cyl', -2.02, -1.9, 0.42, 0.5, 0.17, 0.23, 'chrome', {axis: 'u', one: true}]],                             // the tailpipe
    wheel: {style: 'alloy', spokes: 8, hub: '#b8bab6'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane
CARS.miata90.cab3d = {parts: CARS.miata90.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.0, 0.38, -0.7, 0.7, 0.79, 1.13]])};
