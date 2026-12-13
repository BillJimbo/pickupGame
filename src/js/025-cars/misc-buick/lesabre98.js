// The 1998 Buick LeSabre Custom (the 1992-99 H-body): the 3800 Series II V6, front drive, a four-speed 4T65-E
// automatic (no manual was ever offered), a soft, floaty ride and a long trunk. The gears below are GM's Getrag
// five-speed from the front-drive N-bodies, which Bill can graft in.
// The 1997-99 look: a low, rounded nose with the chrome "waterfall" grille of vertical bars and the badge between wide
// flush composite headlamps, corner lamps wrapping round the fenders, a body-colored bumper with a gray rub strip and a
// slot under it; a long hood, a steeply raked windshield, four doors with black window frames, a broad bodyside
// molding with a bright insert running bumper to bumper, the six-window side with a small quarter window in the
// C-pillar, the long trunk, red tail lamps across the back with a red panel between them and the plate in the bumper
CARS.lesabre98 = rosterCar('lesabre98', {
  short: 'LeSabre', year: 1998, drive: 'front', mass: 1560, r: 0.34, fd: 3.94, gears: [3.5, 2.05, 1.32, 0.97, 0.72], rev: 3.29,
  hp: 205, hpRpm: 5200, peakTq: 312, tqPeak: 4000, idle: 650, redline: 5800, gaugeMax: 7000, wb: 2.81, front: 0.63, cyl: 6, inertia: 3,
  grip: [0.875, 0.875], eyeH: 1.14, eyeHor: 0.45, paint: '#8e1b22', cgH: 0.6, dragMul: 1.05, lowFrac: 0.7, idleTq: 0.38, bodyRoll: 0.14,
  stallRpm: 2100,
  engine: '3800 Series II V6: 205 hp at 5,200 rpm, 312 Nm at 4,000 rpm', note: 'No clutch: R, N, D and it shifts itself. Soft and floaty, with plenty of low-down shove. Bill can graft in a Getrag five-speed',
  blurb: 'A 1998 Buick LeSabre Custom: dark cherry red, a velour bench, the bulletproof 3800 V6 and a ride like a waterbed.',
  dims: {len: 5.1, wid: 1.89, hgt: 1.412},
  // Its real size: 5.100 m (200.8 in) long, 1.890 (74.4 in) wide, 1.412 (55.6 in) high, axles 2.814 m (110.8 in) apart
  // (1.02 m overhang in front, 1.27 behind), 1.534 m track front and rear, P205/70R15 tires on the Custom's wheel covers
  shape: {track: 0.767, tw: 0.105, hub: '#b8b9b4', axles: [-1.405, 1.405], parts: parts(
    // The body-colored bumper (a middle and corners curving back to the wheels), its gray rub strip, the slot under it
    // and the black pan
    full('p', 2.34, 2.425, 0.55, 0.22, 0.52), sym('p', 2.27, 2.4, 0.55, 0.86, 0.22, 0.52), sym('p', 2.05, 2.29, 0.86, 0.94, 0.24, 0.52),
    full('k', 2.425, 2.43, 0.55, 0.42, 0.47), sym('k', 2.4, 2.405, 0.55, 0.84, 0.42, 0.47),
    full('k', 2.425, 2.428, 0.42, 0.27, 0.36), full('k', 2.25, 2.4, 0.8, 0.19, 0.23),
    // The low nose: the chrome waterfall grille of vertical bars with the badge in its middle, the wide flush headlamps
    // sweeping back round the corners and the corner lamps wrapping onto the fenders
    full('p', 2.2, 2.39, 0.55, 0.52, 0.7), sym('p', 2.2, 2.36, 0.55, 0.86, 0.52, 0.7), sym('p', 2.05, 2.3, 0.86, 0.94, 0.52, 0.72),
    full('c', 2.39, 2.4, 0.27, 0.54, 0.685), full('k', 2.4, 2.404, 0.24, 0.555, 0.67),
    sym('c', 2.404, 2.407, 0.06, 0.075, 0.555, 0.67), sym('c', 2.404, 2.407, 0.125, 0.14, 0.555, 0.67),
    full('c', 2.404, 2.412, 0.04, 0.585, 0.64),
    sym('hl', 2.37, 2.395, 0.29, 0.55, 0.56, 0.68), sym('hl', 2.3, 2.37, 0.55, 0.74, 0.56, 0.68), sym('am', 2.12, 2.3, 0.74, 0.946, 0.56, 0.68),
    // The long hood falling to the nose, the fenders over the open arches, the black cowl and wheel wells
    full('p', 2.0, 2.39, 0.86, 0.7, 0.74), full('p', 1.815, 2.05, 0.94, 0.24, 0.76), full('p', 0.995, 1.815, 0.94, 0.74, 0.8),
    full('p', 0.8, 0.995, 0.945, 0.24, 0.86), full('p', 1.4, 2.0, 0.86, 0.76, 0.8), full('p', 0.85, 1.4, 0.86, 0.8, 0.855),
    full('k', 0.76, 0.88, 0.84, 0.86, 0.88),
    sym('p', 1.735, 1.815, 0.9, 0.94, 0.6, 0.74), sym('p', 0.995, 1.075, 0.9, 0.94, 0.6, 0.74),
    full('k', 1.01, 1.8, 0.64, 0.27, 0.74),
    // The four doors, their seams and handles, the black rocker lip and the broad bodyside molding with its bright insert
    // running from bumper to bumper
    full('p', -0.995, 0.8, 0.945, 0.24, 0.9),
    sym('k', 0.77, 0.776, 0.945, 0.948, 0.3, 0.88), sym('k', -0.3, -0.294, 0.945, 0.948, 0.3, 0.9), sym('k', -1.0, -0.994, 0.945, 0.948, 0.74, 0.9),
    sym('ks', -0.2, -0.06, 0.945, 0.952, 0.8, 0.825), sym('ks', -0.95, -0.82, 0.945, 0.952, 0.8, 0.825),
    sym('k', -0.995, 0.995, 0.93, 0.942, 0.24, 0.3),
    sym('k', -0.995, 0.995, 0.945, 0.952, 0.45, 0.51), sym('c', -0.995, 0.995, 0.952, 0.954, 0.475, 0.485),
    sym('k', 1.815, 2.3, 0.94, 0.947, 0.45, 0.51), sym('k', -2.55, -1.815, 0.94, 0.947, 0.45, 0.51),
    // The rear quarters over the open arches, the wells, the tail and the long trunk lid
    full('p', -1.815, -0.995, 0.94, 0.74, 0.92), full('k', -1.8, -1.01, 0.64, 0.27, 0.74),
    sym('p', -1.075, -0.995, 0.9, 0.94, 0.6, 0.74), sym('p', -1.815, -1.735, 0.9, 0.94, 0.6, 0.74),
    full('p', -2.62, -1.815, 0.94, 0.24, 0.92), full('p', -2.6, -1.85, 0.88, 0.92, 0.965),
    // The tail lamps across the back, wrapping round onto the quarters, the reversing lamps and the red panel between
    sym('tl', -2.635, -2.62, 0.4, 0.9, 0.66, 0.84), sym('tl', -2.58, -2.4, 0.94, 0.946, 0.68, 0.84),
    sym('w', -2.638, -2.62, 0.44, 0.54, 0.6, 0.66), full('tr', -2.632, -2.62, 0.4, 0.68, 0.82),
    // The rear bumper in body color with its rub strip, the plate in it, the pan and the single tailpipe
    full('p', -2.67, -2.58, 0.55, 0.22, 0.52), sym('p', -2.65, -2.52, 0.55, 0.86, 0.22, 0.52), sym('p', -2.55, -2.3, 0.86, 0.94, 0.24, 0.52),
    full('k', -2.675, -2.67, 0.55, 0.42, 0.47), sym('k', -2.655, -2.65, 0.55, 0.84, 0.42, 0.47),
    full('w', -2.677, -2.67, 0.155, 0.26, 0.41), full('k', -2.63, -2.48, 0.8, 0.19, 0.23),
    [['c', -2.69, -2.52, 0.5, 0.57, 0.2, 0.26]],
    // Black mirrors on the door corners
    sym('k', 0.66, 0.8, 0.98, 1.06, 0.93, 1.02), sym('k', 0.7, 0.78, 0.82, 0.98, 0.9, 0.95),
    // The greenhouse, tucked in from the doors: the windshield raked steeply back in steps between body-colored A-pillars,
    // the door glass in black frames, the roof, the black B-pillar
    full('g', -0.98, 0.82, 0.86, 0.9, 1.03), full('g', -0.98, 0.62, 0.82, 1.03, 1.15), full('g', -0.98, 0.42, 0.77, 1.15, 1.27),
    full('g', -0.98, 0.22, 0.72, 1.27, 1.36), full('r', -1.08, 0.26, 0.68, 1.36, 1.412),
    sym('r', 0.74, 0.82, 0.84, 0.865, 0.9, 1.03), sym('r', 0.54, 0.62, 0.8, 0.825, 1.03, 1.15), sym('r', 0.34, 0.42, 0.75, 0.775, 1.15, 1.27),
    sym('rk', -0.3, -0.24, 0.855, 0.865, 0.9, 1.03), sym('rk', -0.3, -0.24, 0.815, 0.825, 1.03, 1.15), sym('rk', -0.3, -0.24, 0.765, 0.775, 1.15, 1.27),
    // The small quarter windows in the C-pillars behind a black division bar, the broad pillars and the rear window
    // raked well back onto the long trunk
    full('g', -1.3, -0.98, 0.86, 0.92, 1.06), full('g', -1.16, -0.98, 0.82, 1.06, 1.18),
    sym('rk', -1.02, -0.97, 0.855, 0.865, 0.92, 1.06),
    sym('r', -1.85, -1.3, 0.64, 0.87, 0.92, 1.06), sym('r', -1.66, -1.16, 0.62, 0.83, 1.06, 1.18), sym('r', -1.46, -0.98, 0.6, 0.78, 1.18, 1.36),
    full('g', -1.85, -1.6, 0.64, 0.95, 1.08), full('g', -1.66, -1.38, 0.62, 1.08, 1.22), full('g', -1.48, -1.1, 0.6, 1.22, 1.36))},
  // The plush cabin: the wide, soft dash with a square-hooded cluster, the column shifter and a four-spoke wheel, a long
  // hood ahead
  ix: {dash: '#3b342e', trim: '#5a4e42', hoodY: 0.6, long: true, wheel: 4, cluster: 'box'},
  // The smooth body: soft and rounded, a big radius on every edge, the sides bulging a little below a greenhouse tucked
  // well in, the hood falling to a low rounded nose, the long, high trunk, the soft bumpers part of the body. Lamps,
  // the waterfall grille, rub strips, the bodyside molding, the black window frames and seams are patches; the lip, the
  // mirrors and the tailpipe are parts; the Custom's wheel covers
  smooth: {
    W: 0.945, nose: [1.95, 2.425, 2.5], tail: [-2.3, -2.67, 2.8], arch: [0.41, 0.33], track: 0.767, bulge: 0.05,
    zs: [[-2.67, 0.74], [-2.64, 0.84], [-2.6, 0.92], [-2.45, 0.955], [-2.0, 0.965], [-1.6, 0.95], [-1.0, 0.925], [0.0, 0.905], [0.8, 0.875],
      [1.1, 0.84], [1.5, 0.8], [1.9, 0.77], [2.2, 0.74], [2.36, 0.71], [2.425, 0.62]],                      // the shoulder: trunk, belt, fender tops
    cr: [[-2.67, 0], [-2.5, 0.015], [-1.95, 0.015], [-1.85, 0], [0.8, 0], [0.95, 0.02], [2.2, 0.02], [2.425, 0]],   // crown of the trunk and hood
    zb: [[-2.67, 0.3], [-2.6, 0.22], [-2.0, 0.24], [2.0, 0.24], [2.35, 0.22], [2.425, 0.24]],
    rt: [[-2.67, 0.1], [-1.9, 0.1], [-1.4, 0.07], [0.7, 0.07], [1.1, 0.1], [2.425, 0.1]], rb: 0.08,
    gh: {
      zr: [[-1.88, 0.965], [-1.8, 1.0], [-1.62, 1.1], [-1.42, 1.22], [-1.22, 1.32], [-1.0, 1.38], [-0.6, 1.405], [-0.1, 1.412], [0.2, 1.39],
        [0.4, 1.31], [0.56, 1.2], [0.72, 1.06], [0.84, 0.93], [0.88, 0.89]],                                   // the greenhouse's top line
      Wb: [[-1.88, 0.8], [-1.4, 0.86], [0.5, 0.87], [0.88, 0.83]], Wt: [[-1.88, 0.6], [-1.2, 0.66], [-0.4, 0.68], [0.2, 0.67], [0.88, 0.62]],
      ws: [0.27, 0.24], rw: [-1.08, -1.11], side: [0.82, -1.32, 0.75, 0.92], pillars: [[-0.3, -0.24, 'trim'], [-1.02, -0.97, 'trim']]},
    decals: [
      ['side', 1.815, 2.3, 0.45, 0.51, 'trim', {off: 0.005}], ['side', -0.995, 0.995, 0.45, 0.51, 'trim', {off: 0.005}],
      ['side', -2.55, -1.815, 0.45, 0.51, 'trim', {off: 0.005}], ['side', -0.995, 0.995, 0.475, 0.485, 'chrome', {off: 0.007}],   // the bodyside molding
      ['side', -0.995, 0.995, 0.24, 0.3, 'trim', {off: 0.004}],                                             // the rocker lip
      ['side', 0.77, 0.776, 0.3, 0.88, 'seam'], ['side', -0.3, -0.294, 0.3, 0.9, 'seam'], ['side', -1.0, -0.994, 0.74, 0.9, 'seam'],   // door shut lines
      ['side', -0.2, -0.06, 0.8, 0.825, 'trim', {off: 0.005}], ['side', -0.95, -0.82, 0.8, 0.825, 'trim', {off: 0.005}],   // handles
      ['side', 2.12, 2.3, 0.56, 0.68, 'amber'], ['side', -2.58, -2.4, 0.68, 0.84, 'red'],                  // corner lamps, tail lamps wrapping
      ['nose', -0.27, 0.27, 0.54, 0.685, 'chrome'], ['nose', -0.24, 0.24, 0.555, 0.67, 'trim', {off: 0.004}],   // the waterfall grille
      ['nose', 0.06, 0.075, 0.555, 0.67, 'chrome', {off: 0.005}], ['nose', 0.125, 0.14, 0.555, 0.67, 'chrome', {off: 0.005}],
      ['nose', -0.04, 0.04, 0.585, 0.64, 'chrome', {off: 0.006}],                                          // its bars, the badge
      ['nose', 0.29, 0.76, 0.56, 0.68, 'lens', {lens: 1}], ['nose', 0.76, 0.98, 0.56, 0.68, 'amber'],      // headlamps, corner lamps
      ['nose', -1.1, 1.1, 0.42, 0.47, 'trim', {off: 0.006}], ['nose', -0.42, 0.42, 0.27, 0.36, 'trim'],    // rub strip, the slot
      ['nose', -1.2, 1.2, 0.52, 0.526, 'seam'], ['tail', -1.2, 1.2, 0.52, 0.526, 'seam'],                  // the bumpers' top edges
      ['tail', -1.1, 1.1, 0.42, 0.47, 'trim', {off: 0.006}], ['tail', -0.155, 0.155, 0.26, 0.41, 'plate', {off: 0.005}],   // rub strip, plate
      ['tail', 0.4, 1.0, 0.66, 0.84, 'red'], ['tail', 0.44, 0.54, 0.6, 0.66, 'clear'], ['tail', -0.4, 0.4, 0.68, 0.82, 'dred'],   // tail lamps
      ['top', 0.88, 2.3, 0.82, 0.826, 'seam'], ['top', 0.76, 0.88, -0.82, 0.82, 'trim'],                   // hood shut lines, the cowl
      ['top', -2.55, -1.9, 0.82, 0.826, 'seam'], ['top', -1.905, -1.897, -0.82, 0.82, 'seam']],            // the trunk lid
    parts: [
      ['round', 2.25, 2.4, -0.6, 0.6, 0.19, 0.23, 'trim', {rr: 0.01}],                                    // the lip under the bumper
      ['round', 0.66, 0.8, 0.98, 1.06, 0.93, 1.02, 'trim', {rr: 0.03}], ['box', 0.7, 0.78, 0.8, 0.98, 0.86, 0.95, 'trim'],   // the mirrors and their stalks
      ['cyl', -2.69, -2.52, 0.5, 0.57, 0.2, 0.26, 'chrome', {axis: 'u', one: 1}]],                         // the tailpipe
    wheel: {style: 'cover', hub: '#b8b9b4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.lesabre98.cab3d = {parts: CARS.lesabre98.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.98, 0.82, -0.86, 0.86, 0.9, 1.36]])};
