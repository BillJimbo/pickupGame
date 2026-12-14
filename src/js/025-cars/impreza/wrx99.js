// The 1999 Impreza WRX (GC8, Japan's Version V): the EJ20 turbo flat four, 280 PS, all-wheel drive, the hood scoop
// and the big wing, in WR blue.
// Its real size (the four-door sedan): 4.34 m long, 1.69 wide, 1.405 high, axles 2.52 m apart, a 1.465 / 1.455 m track,
// 205/55R15 tires on silver five-spoke alloys. The facelifted GC8's face: big clear headlamps over a body-color bumper
// with a wide intake, round fog lamps and amber turn lamps in its corners, a slim grille with a plain oval badge, the
// scoop on the hood; frameless door glass with a black B-pillar, a short high deck, wraparound tail lamps with a red
// garnish between them on the trunk lid, the plate in the bumper and one big tailpipe
CARS.wrx99 = rosterCar('wrx99', {
  short: 'Impreza WRX', year: 1999, drive: 'awd', awdFront: 0.5, mass: 1260, r: 0.31, fd: 3.9, gears: [3.454, 2.062, 1.448, 1.088, 0.825], rev: 3.333,
  hp: 276, hpRpm: 6500, peakTq: 338, tqPeak: 4000, idle: 850, redline: 7500, gaugeMax: 9000, wb: 2.52, front: 0.6, cyl: 4, inertia: 5,
  grip: [1, 1], eyeH: 1.05, paint: '#1f3f91', lowFrac: 0.66,
  stockTurbo: true, boostPsi: 15, spoolLo: 2800, spoolHi: 4000, offBoost: 0.55, bovStock: true,
  engine: 'EJ20 2.0 turbo flat four: 276 hp at 6,500 rpm, 338 Nm at 4,000 rpm', note: 'The rally car for the road. Boxer burble, turbo rush, grip for days',
  blurb: 'A 1999 Subaru Impreza WRX: the EJ20 turbo boxer, all-wheel drive and that unmistakable burble.',
  dims: {len: 4.34, wid: 1.69, hgt: 1.405},
  shape: {track: 0.73, tw: 0.103, hub: '#c0c2c0', axles: [-1.26, 1.26], parts: parts(
    // The bumper: a middle and two rounded corners in body color, the black lip under it, the wide intake with the plate
    // over it, round fog lamps in black surrounds at its ends and the amber turn lamps along its top corners, wrapping round
    [['p', 2.08, 2.18, -0.45, 0.45, 0.2, 0.53]], sym('p', 2.04, 2.16, 0.45, 0.72, 0.2, 0.53), sym('p', 1.63, 2.1, 0.72, 0.845, 0.21, 0.53),
    full('k', 1.98, 2.17, 0.68, 0.17, 0.21),
    full('k', 2.18, 2.188, 0.42, 0.23, 0.37), full('k', 2.17, 2.19, 0.42, 0.29, 0.31),
    full('w', 2.18, 2.186, 0.165, 0.385, 0.5),
    sym('k', 2.16, 2.168, 0.5, 0.72, 0.25, 0.38), sym('hlt', 2.16, 2.175, 0.54, 0.68, 0.28, 0.35),
    sym('am', 2.12, 2.166, 0.56, 0.74, 0.45, 0.51), sym('am', 1.96, 2.09, 0.845, 0.848, 0.45, 0.51),
    // Above it the nose: the big headlamps, the slim grille between them and the badge in it
    [['p', 1.7, 2.12, -0.4, 0.4, 0.53, 0.71]], sym('p', 1.7, 2.1, 0.4, 0.8, 0.53, 0.7), sym('p', 1.63, 2.0, 0.8, 0.845, 0.53, 0.68),
    sym('hl', 2.09, 2.125, 0.41, 0.79, 0.555, 0.685),
    full('k', 2.12, 2.13, 0.36, 0.58, 0.67), full('c', 2.13, 2.136, 0.07, 0.6, 0.65),
    // The hood over the front wheels, stepping up to the black cowl, with the WRX's scoop on top; the arches left open,
    // their front and back edges rounded off, the black wheel wells; the side repeaters behind the arches
    full('p', 1.3, 1.7, 0.845, 0.645, 0.765), full('p', 0.89, 1.3, 0.845, 0.645, 0.815), full('k', 0.8, 0.93, 0.76, 0.81, 0.85),
    full('p', 1.1, 1.5, 0.25, 0.79, 0.87), full('k', 1.5, 1.51, 0.21, 0.8, 0.85), full('k', 1.1, 1.5, 0.255, 0.75, 0.79),
    sym('k', 1.71, 1.73, 0.1, 0.78, 0.707, 0.712),
    sym('p', 1.55, 1.63, 0.8, 0.845, 0.5, 0.645), sym('p', 0.89, 0.97, 0.8, 0.845, 0.5, 0.645), full('k', 0.91, 1.61, 0.62, 0.22, 0.645),
    sym('am', 0.82, 0.87, 0.845, 0.848, 0.66, 0.69),
    // The doors under the frameless glass, the sills, the shut lines and the handles, the black belt molding
    full('p', -0.89, 0.89, 0.84, 0.28, 0.88), sym('p', -0.89, 0.89, 0.8, 0.845, 0.19, 0.29),
    sym('k', 0.775, 0.783, 0.84, 0.843, 0.3, 0.88), sym('k', -0.125, -0.117, 0.84, 0.843, 0.29, 0.88), sym('k', -0.9, -0.892, 0.84, 0.843, 0.65, 0.88),
    sym('ks', 0.1, 0.24, 0.84, 0.848, 0.76, 0.79), sym('ks', -0.74, -0.6, 0.84, 0.848, 0.77, 0.8),
    sym('k', -1.0, 0.84, 0.79, 0.797, 0.875, 0.895),
    // The rear quarters over the back wheels, their arches and wells
    full('p', -1.63, -0.89, 0.845, 0.645, 0.905),
    sym('p', -0.97, -0.89, 0.8, 0.845, 0.5, 0.645), sym('p', -1.63, -1.55, 0.8, 0.845, 0.5, 0.645), full('k', -1.61, -0.91, 0.62, 0.22, 0.645),
    // The tail under the short, high deck, rounding in at its corners, and the trunk lid
    [['p', -2.12, -1.63, -0.45, 0.45, 0.5, 0.95]], sym('p', -2.1, -1.63, 0.45, 0.76, 0.5, 0.95), sym('p', -2.05, -1.63, 0.76, 0.845, 0.5, 0.93),
    full('p', -2.09, -1.62, 0.78, 0.95, 0.965), full('k', -1.63, -1.62, 0.76, 0.951, 0.966),
    // The tail lamps across the corners and round onto the quarters, the red garnish on the lid between them
    sym('tl', -2.13, -2.1, 0.45, 0.76, 0.69, 0.88), sym('tl', -2.07, -2.05, 0.76, 0.84, 0.7, 0.87), sym('tl', -2.02, -1.9, 0.845, 0.848, 0.71, 0.86),
    full('tr', -2.126, -2.12, 0.45, 0.71, 0.86), sym('w', -2.13, -2.122, 0.45, 0.55, 0.71, 0.76),
    // The rear bumper (a middle and two corners), its black valance and reflectors, the plate in its recess, the big
    // tailpipe on the left
    [['p', -2.15, -2.0, -0.45, 0.45, 0.21, 0.51]], sym('p', -2.13, -1.98, 0.45, 0.76, 0.21, 0.51), sym('p', -2.08, -1.63, 0.76, 0.845, 0.22, 0.51),
    full('k', -2.12, -1.95, 0.72, 0.18, 0.22), sym('tr', -2.136, -2.13, 0.56, 0.72, 0.41, 0.44),
    full('k', -2.152, -2.15, 0.2, 0.28, 0.48), full('w', -2.156, -2.152, 0.165, 0.3, 0.465),
    [['c', -2.17, -2.05, -0.63, -0.5, 0.19, 0.27]],
    // The tall wing on its two stands
    sym('s', -2.02, -1.94, 0.5, 0.58, 0.965, 1.1), full('s', -2.13, -1.87, 0.76, 1.1, 1.135), sym('s', -2.13, -1.89, 0.74, 0.77, 1.07, 1.14),
    // Body-color mirrors on black stalks at the door corners
    sym('p', 0.6, 0.73, 0.845, 0.97, 0.9, 0.99), sym('k', 0.63, 0.72, 0.78, 0.845, 0.9, 0.94),
    // The greenhouse, narrower than the body: the windshield raked in steps, the frameless side glass, the roof
    full('g', -1.02, 0.86, 0.79, 0.88, 1.02), full('g', -1.0, 0.6, 0.76, 1.02, 1.15), full('g', -0.99, 0.34, 0.725, 1.15, 1.27),
    full('g', -0.98, 0.1, 0.69, 1.27, 1.35),
    full('r', -0.96, 0.02, 0.665, 1.35, 1.405),
    // The black B-pillar between the door glasses, following the glass's steps
    sym('rk', -0.17, -0.1, 0.785, 0.795, 0.88, 1.02), sym('rk', -0.17, -0.1, 0.755, 0.765, 1.02, 1.15), sym('rk', -0.17, -0.1, 0.72, 0.73, 1.15, 1.27),
    sym('rk', -0.17, -0.1, 0.685, 0.695, 1.27, 1.35),
    // The rear window sloping down to the deck between the body-color C-pillars
    full('g', -1.25, -0.96, 0.64, 0.9, 1.34), full('g', -1.45, -1.25, 0.62, 0.9, 1.2), full('g', -1.62, -1.45, 0.6, 0.9, 1.06),
    sym('r', -1.25, -0.96, 0.64, 0.8, 0.88, 1.33), sym('r', -1.45, -1.25, 0.62, 0.79, 0.9, 1.19), sym('r', -1.62, -1.45, 0.6, 0.78, 0.9, 1.05))},
  ix: {dash: '#1b1b1e', trim: '#26262a', hoodY: 0.655, wheel: 3, cluster: 'pod', scoop: true},
  // The smooth body: a compact, rounded sedan, the nose rounding off in plan, the hood falling to a low front with the
  // scoop standing on it; a raked windshield, a rounded roof, the rear window over a short high deck, the greenhouse
  // narrowing well toward the top. Lamps, grille, intake, plate and seams are patches; the lip, mirrors, the scoop, the
  // wing and the tailpipe are parts; silver five-spoke alloys.
  smooth: {
    W: 0.845, nose: [1.72, 2.18, 2.4], tail: [-1.85, -2.15, 2.8], arch: [0.37, 0.29], track: 0.73,
    zs: [[-2.15, 0.82], [-2.11, 0.92], [-2.0, 0.952], [-1.65, 0.962], [-1.2, 0.93], [-0.9, 0.9], [0.0, 0.885], [0.8, 0.872], [0.92, 0.84],
      [1.3, 0.8], [1.7, 0.75], [2.0, 0.71], [2.12, 0.66], [2.18, 0.58]],                                     // the shoulder: deck, belt line, fender tops
    cr: [[-2.15, 0], [-2.0, 0.012], [-1.7, 0.012], [-1.6, 0], [0.84, 0], [1.0, 0.02], [1.9, 0.02], [2.18, 0]],   // crown of the deck and hood
    zb: [[-2.15, 0.3], [-2.11, 0.215], [-2.0, 0.2], [-1.0, 0.19], [1.0, 0.19], [1.95, 0.2], [2.12, 0.22], [2.18, 0.3]],
    rt: [[-2.15, 0.08], [-1.6, 0.08], [-1.2, 0.045], [0.8, 0.045], [1.1, 0.08], [2.18, 0.08]],
    gh: {
      zr: [[-1.64, 0.962], [-1.56, 1.0], [-1.42, 1.1], [-1.25, 1.22], [-1.08, 1.31], [-0.9, 1.372], [-0.6, 1.4], [-0.25, 1.405], [0.0, 1.39],
        [0.15, 1.345], [0.35, 1.25], [0.55, 1.13], [0.72, 1.01], [0.84, 0.92], [0.9, 0.872]],                // the greenhouse's top line
      Wb: [[-1.64, 0.7], [-1.2, 0.785], [0.5, 0.79], [0.9, 0.72]], Wt: [[-1.64, 0.56], [-1.0, 0.64], [-0.4, 0.665], [0.2, 0.645], [0.9, 0.56]],
      ws: [0.1, 0.07], rw: [-0.95, -0.98], side: [0.82, -1.06, 0.33, 0.9], pillars: [[-0.17, -0.1, 'trim']]},
    decals: [
      ['side', 0.775, 0.783, 0.3, 0.87, 'seam'], ['side', -0.125, -0.117, 0.29, 0.88, 'seam'], ['side', -0.9, -0.892, 0.66, 0.9, 'seam'],   // door shut lines
      ['side', 0.1, 0.24, 0.76, 0.79, 'trim', {off: 0.004}], ['side', -0.74, -0.6, 0.77, 0.8, 'trim', {off: 0.004}],   // door handles
      ['side', 0.82, 0.87, 0.66, 0.69, 'amber'], ['side', 1.96, 2.08, 0.45, 0.51, 'amber'],                  // side repeaters, the turn lamps' wrap
      ['side', -1.0, 0.84, 0.86, 0.875, 'trim', {off: 0.004}],                                             // the belt molding
      ['side', -2.02, -1.9, 0.71, 0.86, 'red'],                                                             // the tail lamps' wrap
      ['nose', 0.41, 0.84, 0.555, 0.685, 'lens', {lens: 1}],                                                // the big headlamps
      ['nose', -0.36, 0.36, 0.58, 0.67, 'trim'], ['nose', -0.06, 0.06, 0.6, 0.65, 'chrome', {off: 0.005}],  // the grille and its badge
      ['nose', 0.56, 0.98, 0.45, 0.51, 'amber'],                                                            // turn lamps round the corners
      ['nose', -0.42, 0.42, 0.23, 0.37, 'trim'], ['nose', -0.165, 0.165, 0.385, 0.5, 'plate'],              // the intake and the plate
      ['nose', 0.5, 0.74, 0.25, 0.38, 'trim'], ['nose', 0.54, 0.7, 0.28, 0.35, 'clear', {off: 0.005}],      // fog lamps in their surrounds
      ['nose', -1.0, 1.0, 0.527, 0.533, 'seam'],                                                            // the bumper's top edge
      ['top', 0.8, 0.92, -0.74, 0.74, 'trim'], ['top', 1.0, 2.05, 0.74, 0.748, 'seam'],                     // the cowl, hood shut lines
      ['tail', 0.45, 0.98, 0.69, 0.88, 'red'], ['tail', 0.45, 0.55, 0.71, 0.76, 'clear'], ['tail', -0.45, 0.45, 0.71, 0.86, 'dred'],   // lamps, reversing lamps, garnish
      ['tail', -0.165, 0.165, 0.3, 0.465, 'plate'], ['tail', 0.56, 0.72, 0.41, 0.44, 'dred'], ['tail', -1.0, 1.0, 0.507, 0.513, 'seam'],   // plate, reflectors, bumper line
      ['top', -2.08, -1.64, 0.76, 0.768, 'seam'], ['top', -1.645, -1.637, -0.76, 0.76, 'seam']],            // the trunk lid
    parts: [
      ['round', 1.98, 2.17, -0.68, 0.68, 0.17, 0.21, 'trim', {rr: 0.015}],                                  // the lip under the bumper
      ['round', 1.1, 1.51, -0.25, 0.25, 0.75, 0.87, 'paint', {rr: 0.03, face: 'trim', zf: 0.86}],           // the hood scoop
      ['round', 0.6, 0.73, 0.8, 0.97, 0.9, 0.99, 'paint', {rr: 0.03}],                                      // the mirrors
      ['round', -2.13, -1.87, -0.76, 0.76, 1.1, 1.135, 'paint', {rr: 0.014}],                               // the wing, on two stands
      ['round', -2.02, -1.94, 0.5, 0.58, 0.95, 1.105, 'paint', {rr: 0.02}],
      ['cyl', -2.17, -2.05, -0.63, -0.5, 0.19, 0.27, 'chrome']],                                             // the tailpipe
    wheel: {style: 'alloy', spokes: 5, hub: '#c0c2c0'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.wrx99.cab3d = {parts: CARS.wrx99.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.86, -0.79, 0.79, 0.88, 1.35], ['r', -0.96, 0.3, -0.69, 0.69, 1.35, 1.405]])};
