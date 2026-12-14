// The 2016 WRX (the VA generation, 2015-2021): its own sedan now, no longer an Impreza by name. The FA20DIT 2.0
// direct-injection turbo boxer with AVCS cam phasing, 268 hp and 350 Nm on a flat plateau from 2,000 rpm, a six-speed
// manual, viscous-center all-wheel drive, 1,490 kg. Equal-length headers, so less of the old burble. A CVT was optional.
// Its real size: 4.595 m long, 1.795 wide, 1.475 high, axles 2.65 m apart, a 1.53 / 1.54 m track, 235/45R17 tires on
// dark ten-spoke alloys. The VA's face: swept "hawk-eye" headlamps running back along the fenders, the hexagon grille
// with a chrome wing across it, a big hood scoop, a wide lower intake between fog lamps in black C-shaped bezels; the
// black gills behind the front wheels, framed door glass with a black B-pillar and a small fixed glass in each rear
// door, mirrors with turn repeaters, C-shaped tail lamps reaching into the trunk lid, the plate on the lid under a
// chrome strip, a lip spoiler, the black diffuser and four tailpipes
CARS.wrx16 = rosterCar('wrx16', {
  short: 'WRX', year: 2016, drive: 'awd', awdFront: 0.5, mass: 1490, r: 0.32, fd: 4.111, gears: [3.454, 1.947, 1.296, 0.972, 0.78, 0.666], rev: 3.636, gate: 'l6',
  hp: 268, hpRpm: 5600, peakTq: 350, tqPeak: 2400, idle: 750, redline: 6700, gaugeMax: 8000, wb: 2.65, front: 0.6, cyl: 4, inertia: 4,
  grip: [1.085, 1.085], eyeH: 1.05, paint: '#1d4e9e', lowFrac: 0.74, cam: {kind: 'vvt', name: 'AVCS'},
  stockTurbo: true, boostPsi: 16, spoolLo: 1800, spoolHi: 2600, offBoost: 0.68, bovStock: true,   // a quick-spooling twin-scroll turbo
  engine: 'FA20DIT 2.0 direct-injection turbo flat four: 268 hp at 5,600 rpm, 350 Nm from 2,000 rpm', note: 'Modern, quick and grippy. Torque everywhere, and a sedan you can live with',
  blurb: 'A 2016 Subaru WRX: a direct-injection turbo boxer, a six-speed, all-wheel drive and the hood scoop, in a sensible four-door.',
  dims: {len: 4.595, wid: 1.795, hgt: 1.475},
  shape: {track: 0.77, tw: 0.118, hub: '#55575c', axles: [-1.325, 1.325], parts: parts(
    // The bumper: a middle, rounded corners and the sides in body color, the black lip, the wide lower intake with the
    // plate on it, the fog lamps in their black bezels at the corners
    [['p', 2.22, 2.32, -0.45, 0.45, 0.2, 0.6]], sym('p', 2.16, 2.3, 0.45, 0.74, 0.2, 0.6), sym('p', 2.0, 2.22, 0.74, 0.86, 0.21, 0.6),
    sym('p', 1.715, 2.04, 0.86, 0.897, 0.22, 0.6),
    full('k', 2.1, 2.31, 0.72, 0.17, 0.21),
    full('k', 2.32, 2.328, 0.46, 0.24, 0.42), full('w', 2.328, 2.334, 0.1525, 0.26, 0.41),
    sym('k', 2.3, 2.31, 0.54, 0.73, 0.25, 0.44), sym('hlt', 2.3, 2.316, 0.58, 0.7, 0.29, 0.36),
    // Above it the nose: the swept headlamps, the hexagon grille with its chrome wing and the badge between them
    [['p', 1.9, 2.26, -0.42, 0.42, 0.6, 0.78]], sym('p', 1.9, 2.22, 0.42, 0.8, 0.6, 0.77), sym('p', 1.715, 2.05, 0.8, 0.897, 0.6, 0.74),
    sym('hl', 2.2, 2.235, 0.44, 0.8, 0.64, 0.75), sym('hlt', 2.02, 2.2, 0.78, 0.84, 0.72, 0.775),
    full('k', 2.26, 2.27, 0.4, 0.6, 0.76), full('c', 2.27, 2.276, 0.4, 0.675, 0.69), full('c', 2.276, 2.282, 0.08, 0.65, 0.71),
    // The hood over the front wheels, stepping up to the black cowl, with the big scoop; the arches left open, their
    // edges rounded off, the black wheel wells; the black gills on the fenders behind the front wheels
    full('p', 1.5, 1.9, 0.897, 0.69, 0.84), full('p', 1.1, 1.5, 0.897, 0.69, 0.895), full('p', 0.935, 1.1, 0.897, 0.69, 0.935),
    full('k', 0.98, 1.12, 0.8, 0.92, 0.965),
    full('p', 1.22, 1.68, 0.3, 0.84, 0.95), full('k', 1.68, 1.7, 0.26, 0.855, 0.93),
    sym('p', 1.635, 1.715, 0.85, 0.897, 0.52, 0.69), sym('p', 0.935, 1.015, 0.85, 0.897, 0.52, 0.69), full('k', 0.955, 1.695, 0.65, 0.22, 0.69),
    sym('k', 0.86, 0.98, 0.897, 0.902, 0.72, 0.78),
    // The doors under framed glass, the sills, the shut lines and the handles
    full('p', -0.935, 0.935, 0.89, 0.29, 0.98), sym('p', -0.935, 0.935, 0.85, 0.897, 0.2, 0.3),
    sym('k', 0.845, 0.853, 0.89, 0.893, 0.3, 0.97), sym('k', -0.17, -0.162, 0.89, 0.893, 0.3, 0.98), sym('k', -0.95, -0.942, 0.89, 0.893, 0.7, 0.99),
    sym('ks', 0.04, 0.19, 0.89, 0.898, 0.86, 0.89), sym('ks', -0.82, -0.67, 0.89, 0.898, 0.87, 0.9),
    // The rear quarters over the back wheels, their arches and wells
    full('p', -1.715, -0.935, 0.897, 0.69, 1.0),
    sym('p', -1.015, -0.935, 0.85, 0.897, 0.52, 0.69), sym('p', -1.715, -1.635, 0.85, 0.897, 0.52, 0.69), full('k', -1.695, -0.955, 0.65, 0.22, 0.69),
    // The tail under the high deck, rounding in at its corners, the trunk lid and its lip spoiler
    [['p', -2.24, -1.715, -0.45, 0.45, 0.6, 1.03]], sym('p', -2.22, -1.715, 0.45, 0.78, 0.6, 1.03), sym('p', -2.14, -1.715, 0.78, 0.897, 0.6, 1.0),
    full('p', -2.2, -1.68, 0.8, 1.03, 1.045), full('s', -2.23, -2.1, 0.74, 1.045, 1.07),
    // The C-shaped tail lamps from the lid round onto the quarters; the plate on the lid under the chrome strip
    sym('tl', -2.25, -2.22, 0.42, 0.78, 0.85, 0.97), sym('tl', -2.16, -2.135, 0.78, 0.89, 0.86, 0.97), sym('tl', -2.1, -1.94, 0.897, 0.9, 0.87, 0.96),
    sym('tl', -2.25, -2.22, 0.66, 0.78, 0.8, 0.85), full('tr', -2.246, -2.24, 0.42, 0.85, 0.97),
    full('c', -2.246, -2.24, 0.42, 0.83, 0.845), full('w', -2.248, -2.243, 0.1525, 0.66, 0.81),
    // The rear bumper (a middle and two corners), the black diffuser and the four tailpipes
    [['p', -2.275, -2.12, -0.45, 0.45, 0.22, 0.62]], sym('p', -2.26, -2.1, 0.45, 0.78, 0.22, 0.62), sym('p', -2.18, -1.715, 0.78, 0.897, 0.24, 0.62),
    full('k', -2.28, -2.12, 0.8, 0.17, 0.3),
    sym('c', -2.3, -2.2, 0.46, 0.55, 0.2, 0.27), sym('c', -2.3, -2.2, 0.58, 0.67, 0.2, 0.27),
    // Body-color mirrors with turn repeaters in them, on black stalks
    sym('p', 0.7, 0.84, 0.897, 1.03, 0.99, 1.08), sym('am', 0.84, 0.846, 0.95, 1.03, 0.995, 1.01), sym('k', 0.74, 0.82, 0.83, 0.897, 0.99, 1.03),
    // The greenhouse, narrower than the body: the windshield raked in steps, the side glass, the roof
    full('g', -1.0, 1.0, 0.84, 0.98, 1.1), full('g', -1.0, 0.74, 0.81, 1.1, 1.22), full('g', -0.98, 0.48, 0.775, 1.22, 1.33),
    full('g', -0.95, 0.22, 0.735, 1.33, 1.42),
    full('r', -0.92, 0.12, 0.7, 1.42, 1.475),
    // The black window trim along the belt, the black B-pillar, and the bar before each rear door's fixed glass
    sym('k', -1.0, 0.96, 0.84, 0.846, 0.975, 0.99),
    sym('rk', -0.2, -0.12, 0.835, 0.845, 0.98, 1.1), sym('rk', -0.2, -0.12, 0.805, 0.815, 1.1, 1.22), sym('rk', -0.2, -0.12, 0.77, 0.78, 1.22, 1.33),
    sym('rk', -0.2, -0.12, 0.73, 0.74, 1.33, 1.42),
    sym('rk', -0.85, -0.82, 0.835, 0.845, 0.98, 1.1), sym('rk', -0.85, -0.82, 0.805, 0.815, 1.1, 1.22),
    // The rear window sloping down to the deck between the body-color C-pillars
    full('g', -1.3, -0.92, 0.7, 1.0, 1.41), full('g', -1.5, -1.3, 0.68, 1.0, 1.27), full('g', -1.68, -1.5, 0.66, 1.0, 1.13),
    sym('r', -1.3, -0.95, 0.7, 0.85, 0.98, 1.4), sym('r', -1.5, -1.3, 0.68, 0.84, 1.0, 1.26), sym('r', -1.68, -1.5, 0.66, 0.83, 1.0, 1.12))},
  ix: {dash: '#1a1a1d', trim: '#232327', hoodY: 0.65, wheel: 3, cluster: 'pod', screen: true, scoop: true},
  // The smooth body: a taut modern sedan, the nose a rounded wedge with the headlamps swept back along the fenders, the
  // hood rising to a high cowl with the scoop on it; a long raked windshield, a roof arching back into a fast rear
  // window over a short, high deck, framed glass with a black B-pillar and a small fixed glass in each rear door. Lamps,
  // grille, intakes, gills, plate and seams are patches; the lip, mirrors, scoop, lip spoiler, diffuser and the four
  // tailpipes are parts; dark ten-spoke alloys.
  smooth: {
    W: 0.897, nose: [1.8, 2.32, 2.4], tail: [-1.95, -2.275, 3.0], arch: [0.39, 0.3], track: 0.77,
    wv: [[-2.275, 1], [-1.75, 1], [-1.0, 1], [-0.78, 0.982], [0.78, 0.982], [1.0, 1], [2.32, 1]],          // the doors a little in from the flared fenders
    zs: [[-2.275, 0.86], [-2.24, 0.98], [-2.15, 1.03], [-1.75, 1.042], [-1.3, 1.02], [-0.9, 1.0], [0.0, 0.985], [0.95, 0.972], [1.08, 0.94],
      [1.5, 0.89], [1.9, 0.84], [2.15, 0.79], [2.28, 0.72], [2.32, 0.63]],                                    // the shoulder: deck, belt line, fender tops
    cr: [[-2.275, 0], [-2.15, 0.012], [-1.75, 0.012], [-1.65, 0], [1.0, 0], [1.15, 0.025], [2.1, 0.025], [2.32, 0]],   // crown of the deck and hood
    zb: [[-2.275, 0.32], [-2.24, 0.22], [-2.1, 0.2], [-1.0, 0.19], [1.0, 0.19], [2.1, 0.2], [2.28, 0.22], [2.32, 0.3]],
    rt: [[-2.275, 0.08], [-1.7, 0.08], [-1.3, 0.04], [0.9, 0.04], [1.2, 0.08], [2.32, 0.08]],
    gh: {
      zr: [[-1.7, 1.045], [-1.6, 1.09], [-1.45, 1.18], [-1.28, 1.28], [-1.1, 1.37], [-0.92, 1.43], [-0.6, 1.468], [-0.25, 1.475], [0.0, 1.465],
        [0.18, 1.42], [0.4, 1.31], [0.62, 1.19], [0.85, 1.06], [1.0, 0.985], [1.06, 0.972]],                 // the greenhouse's top line
      Wb: [[-1.7, 0.74], [-1.2, 0.835], [0.6, 0.845], [1.06, 0.78]], Wt: [[-1.7, 0.6], [-1.0, 0.69], [-0.4, 0.71], [0.3, 0.69], [1.06, 0.6]],
      ws: [0.18, 0.15], rw: [-0.92, -0.95], side: [0.98, -1.12, 0.4, 0.99], pillars: [[-0.2, -0.12, 'trim'], [-0.85, -0.82, 'trim']]},
    decals: [
      ['side', 0.845, 0.853, 0.3, 0.96, 'seam'], ['side', -0.17, -0.162, 0.3, 0.98, 'seam'], ['side', -0.95, -0.942, 0.7, 0.99, 'seam'],   // door shut lines
      ['side', 0.04, 0.19, 0.86, 0.89, 'trim', {off: 0.004}], ['side', -0.82, -0.67, 0.87, 0.9, 'trim', {off: 0.004}],   // door handles
      ['side', 0.86, 0.98, 0.72, 0.78, 'trim'], ['side', 0.86, 0.98, 0.78, 0.786, 'chrome'],               // the gills behind the front wheels
      ['side', -1.0, 0.96, 0.96, 0.975, 'trim', {off: 0.004}],                                             // the black belt trim
      ['side', 1.98, 2.2, 0.68, 0.75, 'clear'],                                                             // the headlamps swept back along the fenders
      ['side', -2.1, -1.94, 0.87, 0.96, 'red'], ['side', -2.26, -2.1, 0.42, 0.46, 'dred'],                  // the tail lamps' wrap, the reflectors
      ['nose', 0.44, 0.86, 0.64, 0.75, 'lens', {lens: 1}],                                                  // the headlamps
      ['nose', -0.4, 0.4, 0.6, 0.76, 'trim'], ['nose', -0.4, 0.4, 0.675, 0.69, 'chrome', {off: 0.005}],     // the hexagon grille and its chrome wing
      ['nose', -0.08, 0.08, 0.65, 0.71, 'chrome', {off: 0.006}],                                            // the badge
      ['nose', -0.46, 0.46, 0.24, 0.42, 'trim'], ['nose', -0.1525, 0.1525, 0.26, 0.41, 'plate', {off: 0.005}],   // the lower intake and the plate
      ['nose', 0.54, 0.76, 0.25, 0.44, 'trim'], ['nose', 0.58, 0.72, 0.29, 0.36, 'clear', {off: 0.005}],    // fog lamps in their bezels
      ['top', 0.98, 1.12, -0.8, 0.8, 'trim'], ['top', 1.15, 2.2, 0.78, 0.788, 'seam'],                      // the cowl, hood shut lines
      ['tail', 0.42, 1.0, 0.85, 0.97, 'red'], ['tail', 0.66, 0.78, 0.8, 0.85, 'red'], ['tail', -0.42, 0.42, 0.85, 0.97, 'dred'],   // the C-shaped lamps, the lid between
      ['tail', -0.42, 0.42, 0.83, 0.845, 'chrome'], ['tail', -0.18, 0.18, 0.645, 0.825, 'trim'], ['tail', -0.1525, 0.1525, 0.66, 0.81, 'plate', {off: 0.005}],
      ['tail', 0.6, 0.76, 0.42, 0.46, 'dred'], ['tail', -1.0, 1.0, 0.617, 0.623, 'seam'],                   // reflectors, bumper line
      ['top', -2.2, -1.7, 0.8, 0.808, 'seam'], ['top', -1.705, -1.697, -0.8, 0.8, 'seam']],                 // the trunk lid
    parts: [
      ['round', 2.1, 2.31, -0.72, 0.72, 0.17, 0.21, 'trim', {rr: 0.015}],                                   // the lip under the bumper
      ['round', 1.22, 1.7, -0.3, 0.3, 0.84, 0.95, 'paint', {rr: 0.03, face: 'trim', zf: 0.94}],             // the hood scoop
      ['round', 0.7, 0.84, 0.85, 1.03, 0.99, 1.08, 'paint', {rr: 0.03}],                                    // the mirrors and their repeaters
      ['box', 0.835, 0.845, 0.95, 1.025, 0.995, 1.01, 'amber'],
      ['round', -2.23, -2.1, -0.74, 0.74, 1.03, 1.07, 'paint', {rr: 0.015}],                                // the lip spoiler
      ['box', -2.28, -2.12, -0.8, 0.8, 0.17, 0.3, 'trim'],                                                  // the diffuser
      ['cyl', -2.3, -2.2, 0.46, 0.55, 0.2, 0.27, 'chrome'], ['cyl', -2.3, -2.2, 0.58, 0.67, 0.2, 0.27, 'chrome']],   // the four tailpipes
    wheel: {style: 'alloy', spokes: 10, hub: '#55575c'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.wrx16.cab3d = {parts: CARS.wrx16.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 1.0, -0.84, 0.84, 0.98, 1.42], ['r', -0.92, 0.45, -0.735, 0.735, 1.42, 1.475]])};
