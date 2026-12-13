// The 1988 Mazda RX-7 Turbo II (FC3S): the turbocharged 13B rotary with its intercooler fed by the offset hood scoop
// (182 hp at 6,500 rpm, 248 Nm at 3,500), a five-speed and a 4.10 final drive. Its real size: 4.29 m long, 1.69 wide,
// 1.265 high, 2.43 m between the axles, 1.45 / 1.44 m track, on 205/60R15 tires and alloys. The wedge nose with the
// pop-up headlamps in the hood corners, the body-colored bumper with its black rub strip, amber corner lamps wrapping
// round and the intake slot below, the black lip; the swelling fenders, the long door with a triangular quarter window
// behind it and the big glass hatch curving down to the short tail, the rubber spoiler across its foot; wide tail lamps
// with amber turn signals and a black garnish between them, the plate in the bumper, the tailpipe on the left
CARS.fc88 = rosterCar('fc88', {
  short: 'RX-7 Turbo II', year: 1988, drive: 'rear', mass: 1300, r: 0.3, fd: 4.1, gears: [3.483, 2.015, 1.391, 1.0, 0.762], rev: 3.288,
  hp: 182, hpRpm: 6500, peakTq: 248, tqPeak: 3500, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.43, front: 0.5, cyl: 4, inertia: 5,
  grip: [0.985, 0.985], eyeH: 1.04, paint: '#b51f24', lowFrac: 0.7,
  stockTurbo: true, boostPsi: 8, spoolLo: 2400, spoolHi: 3800, offBoost: 0.62, bovStock: true,
  engine: '13B turbo rotary: 182 hp at 6,500 rpm, 248 Nm at 3,500 rpm', note: 'A rotary: smooth, buzzy, and it wants to rev',
  blurb: 'A 1988 RX-7 Turbo II with the turbocharged 13B rotary and a hood scoop to feed its intercooler.',
  dims: {len: 4.29, wid: 1.69, hgt: 1.265},
  shape: {track: 0.725, tw: 0.1025, hub: '#b8bab6', axles: [-1.215, 1.215], parts: parts(
    // The body-colored front bumper: its face, the black rub strip across it, the intake slot below with a bar across,
    // the amber corner lamps wrapping round, the black lip under it all
    nose(2.0, 2.135, 0.8, 0.24, 0.5, 0.42), full('k', 2.135, 2.145, 0.74, 0.44, 0.48),
    full('k', 2.13, 2.14, 0.38, 0.27, 0.38), full('p', 2.138, 2.144, 0.38, 0.315, 0.33),
    sym('am', 2.125, 2.14, 0.5, 0.74, 0.32, 0.4), sym('am', 1.92, 2.04, 0.8, 0.81, 0.32, 0.4),
    full('k', 1.98, 2.13, 0.76, 0.18, 0.24),
    // The low nose between the bumper and the hood's leading edge, with a plain badge in the middle
    nose(1.9, 2.08, 0.8, 0.5, 0.61, 0.42), full('c', 2.08, 2.086, 0.04, 0.53, 0.57),
    // The pop-up headlamps, raised: their black housings with the painted lids on top, the lenses in their fronts
    sym('pp', 1.66, 1.92, 0.44, 0.78, 0.66, 0.81), sym('pl', 1.92, 1.93, 0.46, 0.76, 0.68, 0.79),
    // The front fenders ahead of and over the wheel, the hood stepping up to the black cowl, the black wheel well
    full('p', 1.6, 2.0, 0.83, 0.24, 0.5), full('p', 1.6, 1.9, 0.83, 0.5, 0.66), full('p', 1.6, 1.9, 0.8, 0.66, 0.68),
    full('p', 0.86, 1.6, 0.845, 0.66, 0.72), sym('p', 1.56, 1.6, 0.77, 0.845, 0.4, 0.66),
    full('k', 0.88, 1.58, 0.6, 0.22, 0.66), sym('p', 0.86, 0.96, 0.77, 0.845, 0.56, 0.66), sym('p', 1.47, 1.56, 0.77, 0.845, 0.56, 0.66),
    full('p', 1.3, 1.6, 0.835, 0.72, 0.745), full('p', 1.0, 1.3, 0.84, 0.72, 0.785), full('p', 0.78, 1.0, 0.845, 0.72, 0.82),
    full('k', 0.72, 0.82, 0.76, 0.82, 0.845),
    // The Turbo II's intercooler scoop, offset a little to the left, its black mouth facing forward
    [['p', 1.1, 1.48, -0.34, 0.06, 0.74, 0.825], ['k', 1.48, 1.49, -0.32, 0.04, 0.785, 0.82]],
    // The long door and the body under the windows, the black sill, the side molding, the shut lines and the handle
    full('p', -0.86, 0.86, 0.845, 0.22, 0.86), sym('k', -0.84, 0.84, 0.81, 0.85, 0.18, 0.26),
    sym('ks', -0.86, 0.86, 0.845, 0.849, 0.42, 0.46), sym('ks', 1.6, 2.0, 0.83, 0.835, 0.42, 0.46), sym('ks', -2.02, -1.6, 0.835, 0.84, 0.42, 0.46),
    sym('ks', 0.84, 0.85, 0.845, 0.85, 0.46, 0.84), sym('ks', -0.47, -0.46, 0.845, 0.85, 0.26, 0.86),
    sym('ks', -0.42, -0.3, 0.845, 0.849, 0.74, 0.77),
    // The rear quarter over its swelling arch, the well, the body behind the wheel up to the tail
    full('p', -1.6, -0.86, 0.845, 0.66, 0.875), sym('p', -1.6, -1.56, 0.77, 0.845, 0.4, 0.66),
    full('k', -1.58, -0.88, 0.6, 0.22, 0.66), sym('p', -0.96, -0.86, 0.77, 0.845, 0.56, 0.66), sym('p', -1.56, -1.47, 0.77, 0.845, 0.56, 0.66),
    full('p', -2.06, -1.6, 0.835, 0.24, 0.88),
    // The tail: wide tail lamps with the amber turn signals under them, wrapping round the corners, the black garnish
    // between them
    sym('tl', -2.07, -2.06, 0.34, 0.8, 0.68, 0.8), sym('am', -2.07, -2.06, 0.34, 0.8, 0.62, 0.68), sym('tl', -2.02, -1.9, 0.835, 0.842, 0.64, 0.8),
    full('k', -2.068, -2.06, 0.34, 0.62, 0.8),
    // The rear bumper the same as the front: its face, the rub strip, the plate, the tailpipe on the left under it
    full('p', -2.135, -2.06, 0.8, 0.24, 0.52), full('k', -2.145, -2.135, 0.74, 0.44, 0.48),
    full('w', -2.142, -2.135, 0.16, 0.28, 0.42),
    [['c', -2.145, -2.06, -0.62, -0.52, 0.18, 0.235]],
    // Black mirrors on the door corners
    sym('k', 0.52, 0.66, 0.845, 0.97, 0.88, 0.97), sym('k', 0.56, 0.66, 0.76, 0.845, 0.86, 0.9),
    // The greenhouse in steps: the steeply raked windshield, the short roof, the big glass hatch curving down to the
    // tail; the door glass and the triangular quarter window between them
    full('g', -1.85, 0.8, 0.78, 0.86, 0.96), full('g', -1.6, 0.6, 0.76, 0.96, 1.06), full('g', -1.33, 0.4, 0.74, 1.06, 1.15),
    full('g', -1.05, 0.22, 0.72, 1.15, 1.22), full('g', -0.85, 0.1, 0.7, 1.22, 1.25), full('r', -0.72, 0.04, 0.68, 1.25, 1.265),
    // The black B-pillar behind the door glass, following the steps; the painted C-pillars down the hatch's edges
    sym('rk', -0.52, -0.46, 0.775, 0.785, 0.86, 0.96), sym('rk', -0.52, -0.46, 0.755, 0.765, 0.96, 1.06), sym('rk', -0.52, -0.46, 0.735, 0.745, 1.06, 1.15),
    sym('rk', -0.52, -0.46, 0.715, 0.725, 1.15, 1.22),
    sym('r', -1.85, -1.5, 0.66, 0.785, 0.86, 0.96), sym('r', -1.6, -1.28, 0.65, 0.765, 0.96, 1.06), sym('r', -1.33, -1.04, 0.64, 0.745, 1.06, 1.15),
    sym('r', -1.05, -0.84, 0.63, 0.725, 1.15, 1.22), sym('r', -0.85, -0.74, 0.63, 0.705, 1.22, 1.25),
    // The foot of the hatch glass between the C-pillars, the rubber spoiler across it
    full('g', -1.95, -1.84, 0.66, 0.86, 0.885), full('sk', -1.98, -1.82, 0.72, 0.88, 0.92))},
  ix: {dash: '#1c1c1f', trim: '#26262a', hoodY: 0.645, popups: true, scoop: true, wheel: 3, cluster: 'pod'},
  // The smooth body: a low wedge nose rounding into the bumper, the hood rising to a steep windshield, swelling fenders
  // over both axles, a short roof and the big glass hatch sweeping down to a short, high tail. Bumpers are part of the
  // body, with the rub strips, lamps, intake, moldings, seams and the plate as decals; the lip, scoop, mirrors, hatch
  // spoiler and tailpipe are parts; the pop-ups rise out of the hood's corners; silver alloys
  smooth: {
    W: 0.845, nose: [1.8, 2.145, 3.2], tail: [-1.86, -2.145, 3.4], arch: [0.355, 0.31], track: 0.725, rt: 0.06, rb: 0.05, bulge: 0.03,
    zs: [[-2.145, 0.55], [-2.13, 0.8], [-2.08, 0.87], [-1.9, 0.885], [-1.5, 0.88], [-0.8, 0.865], [0.0, 0.86], [0.7, 0.848], [0.85, 0.82],
      [1.0, 0.79], [1.3, 0.748], [1.6, 0.7], [1.9, 0.655], [2.05, 0.615], [2.12, 0.56], [2.145, 0.48]],
    cr: [[-2.1, 0], [0.82, 0], [1.0, 0.012], [1.9, 0.012], [2.08, 0]],
    zb: [[-2.145, 0.3], [-2.1, 0.22], [-1.7, 0.2], [1.7, 0.2], [2.1, 0.22], [2.145, 0.3]],
    gh: {
      zr: [[-1.9, 0.885], [-1.8, 0.93], [-1.5, 1.045], [-1.2, 1.14], [-0.95, 1.205], [-0.7, 1.25], [-0.4, 1.265], [-0.1, 1.262], [0.1, 1.232],
        [0.3, 1.14], [0.5, 1.04], [0.7, 0.93], [0.8, 0.87]],
      Wb: [[-1.9, 0.66], [-1.5, 0.77], [0.5, 0.785], [0.8, 0.74]],
      Wt: [[-1.9, 0.58], [-1.2, 0.64], [-0.5, 0.68], [0.3, 0.65], [0.8, 0.6]],
      ws: [0.1, 0.07], rw: [-0.7, -0.73], side: [0.72, -1.5, 2.0, 0.89], pillars: [[-0.52, -0.46, 'trim']]},
    popups: {u: [1.66, 1.94], vIn: 0.44, front: 1.92, rise: 0.14, vMid: 0.6, lenses: 1},
    decals: [
      ['nose', -0.74, 0.74, 0.44, 0.48, 'trim'], ['nose', -0.38, 0.38, 0.27, 0.38, 'trim'],                       // the rub strip, the intake slot
      ['nose', 0.5, 0.86, 0.32, 0.4, 'amber'], ['nose', -0.04, 0.04, 0.53, 0.57, 'chrome', {off: 0.004}],          // the corner lamps, the badge
      ['tail', 0.34, 0.9, 0.68, 0.8, 'red'], ['tail', 0.34, 0.86, 0.62, 0.68, 'amber'],                           // tail lamps and turn signals
      ['tail', -0.34, 0.34, 0.62, 0.8, 'black'], ['tail', -0.74, 0.74, 0.44, 0.48, 'trim'],                       // the garnish, the rub strip
      ['tail', -0.16, 0.16, 0.28, 0.42, 'plate'],
      ['side', -0.86, 0.86, 0.42, 0.46, 'trim', {off: 0.004}], ['side', 1.58, 2.0, 0.42, 0.46, 'trim', {off: 0.004}],   // the side molding
      ['side', -2.02, -1.58, 0.42, 0.46, 'trim', {off: 0.004}],
      ['side', -0.86, 0.86, 0.2, 0.26, 'trim'],                                                                    // the black sill
      ['side', 0.84, 0.848, 0.46, 0.84, 'seam'], ['side', -0.47, -0.462, 0.26, 0.86, 'seam'],                     // door shut lines
      ['side', -0.42, -0.3, 0.74, 0.77, 'trim', {off: 0.004}],                                                     // the handle
      ['top', 0.72, 0.82, -0.74, 0.74, 'trim'], ['top', 0.82, 1.66, 0.6, 0.607, 'seam']],                        // the cowl, the hood's shut line
    parts: [
      ['round', 1.86, 2.09, -0.62, 0.62, 0.18, 0.24, 'trim', {rr: 0.02}],                                         // the lip
      ['round', 1.1, 1.48, -0.34, 0.06, 0.73, 0.8, 'paint', {rr: 0.03, face: 'trim', zf: 0.825, one: true}],      // the scoop
      ['round', 0.52, 0.66, 0.8, 0.97, 0.88, 0.97, 'trim', {rr: 0.03}],                                           // the mirrors
      ['round', -1.98, -1.82, -0.72, 0.72, 0.88, 0.92, 'black', {rr: 0.015}],                                     // the hatch spoiler
      ['box', -2.145, -2.06, -0.62, -0.52, 0.18, 0.235, 'chrome', {back: 'liner'}]],                              // the tailpipe
    wheel: {style: 'alloy', spokes: 7, hub: '#b8bab6'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane and
// a roof reaching forward to the header
CARS.fc88.cab3d = {parts: CARS.fc88.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.85, 0.8, -0.78, 0.78, 0.86, 1.25], ['r', -0.72, 0.24, -0.68, 0.68, 1.25, 1.265]])};
