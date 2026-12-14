// The 1991 Celica All-Trac Turbo (GT-Four, ST185): the 3S-GTE turbo and full-time all-wheel drive with a 50/50
// viscous center diff, in the wide-bodied liftback: flared front and rear fenders, pop-up headlamps, fog lamps in the
// bumper, hood vents and a rear spoiler on the hatch.
// Its real size: 4.42 m long, 1.745 m wide over the flares (1.69 at the doors), 1.305 m high, axles 2.525 m apart, a
// 1.48 m track, 215/50R15 tires on alloys
CARS.alltrac91 = rosterCar('alltrac91', {
  short: 'Celica All-Trac', year: 1991, drive: 'awd', awdFront: 0.5, mass: 1490, r: 0.31, fd: 4.285, gears: [3.285, 1.894, 1.275, 0.951, 0.756], rev: 3.545,
  hp: 200, hpRpm: 6000, peakTq: 271, tqPeak: 3200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.525, front: 0.6, cyl: 4, inertia: 5,
  grip: [0.975, 0.975], eyeH: 1.03, paint: '#a3171c', lowFrac: 0.7,
  stockTurbo: true, boostPsi: 11, spoolLo: 2600, spoolHi: 3800, offBoost: 0.6, bovStock: true,
  engine: '3S-GTE 2.0 turbo: 200 hp at 6,000 rpm, 271 Nm at 3,200 rpm', note: 'All-wheel drive and a turbo. Grip everywhere, lag in first',
  blurb: 'A 1991 Celica All-Trac Turbo: the rally homologation Celica, wide arches, a turbo four and all four wheels driven.',
  dims: {len: 4.42, wid: 1.745, hgt: 1.305},
  shape: {track: 0.74, tw: 0.11, hub: '#bfc1bf', axles: [-1.2625, 1.2625], parts: parts(
    // The wide body-color bumper (a middle and rounded corners) with its big black intake, the fog lamps in black
    // surrounds either side of it and the lip under it; the parking and turn lamps along its top corners, wrapping round
    [['p', 2.12, 2.22, -0.45, 0.45, 0.22, 0.47]], sym('p', 2.1, 2.2, 0.45, 0.74, 0.22, 0.47), sym('p', 1.98, 2.15, 0.74, 0.865, 0.22, 0.47),
    full('k', 2.215, 2.225, 0.4, 0.26, 0.4), sym('k', 2.2, 2.206, 0.47, 0.71, 0.26, 0.38), sym('hl', 2.2, 2.212, 0.5, 0.68, 0.285, 0.355),
    full('k', 2.0, 2.2, 0.74, 0.18, 0.23),
    sym('am', 2.195, 2.205, 0.56, 0.74, 0.41, 0.46), sym('am', 2.145, 2.155, 0.74, 0.83, 0.41, 0.46), sym('am', 2.0, 2.1, 0.865, 0.871, 0.41, 0.46),
    // The low nose over it, the slim slot and the badge in its face, rising to the fenders; the pop-up covers lying in
    // the hood's corners with the black lamp faces showing at their front edges
    nose(2.0, 2.13, 0.84, 0.45, 0.62, 0.42), full('k', 2.13, 2.14, 0.32, 0.5, 0.54), full('c', 2.14, 2.145, 0.035, 0.555, 0.585),
    nose(1.64, 2.0, 0.865, 0.22, 0.67, 0.42),
    sym('p', 1.76, 2.07, 0.42, 0.78, 0.67, 0.68), sym('k', 2.07, 2.09, 0.42, 0.78, 0.615, 0.675),
    sym('am', 1.72, 1.84, 0.865, 0.871, 0.42, 0.46),                                                        // side markers
    // The hood over the front wheels, rising in steps to the black cowl, with its two vents; the flared fender over
    // each wheel, its legs before and behind the tire, the arch's corners rounding it and the black wheel well
    full('p', 1.36, 1.64, 0.8725, 0.63, 0.73), full('p', 1.12, 1.36, 0.8725, 0.63, 0.78), full('p', 0.885, 1.12, 0.8725, 0.63, 0.82),
    sym('k', 1.15, 1.34, 0.1, 0.34, 0.78, 0.786), full('k', 0.86, 0.98, 0.76, 0.82, 0.86),
    sym('p', 1.58, 1.64, 0.845, 0.8725, 0.3, 0.63), sym('p', 0.885, 0.945, 0.845, 0.8725, 0.3, 0.63),
    sym('p', 1.56, 1.64, 0.79, 0.845, 0.5, 0.63), sym('p', 0.885, 0.965, 0.79, 0.845, 0.5, 0.63), full('k', 0.92, 1.6, 0.6, 0.22, 0.63),
    // The doors between the flares, the side skirts under them; the rear quarters flared over the back wheels in the
    // same way, their arches and wells
    full('p', -0.885, 0.885, 0.845, 0.25, 0.86), sym('p', -0.885, 0.885, 0.8, 0.855, 0.19, 0.27),
    full('p', -1.25, -0.885, 0.8725, 0.63, 0.88), full('p', -1.64, -1.25, 0.8725, 0.63, 0.9),
    sym('p', -0.945, -0.885, 0.845, 0.8725, 0.3, 0.63), sym('p', -1.64, -1.58, 0.845, 0.8725, 0.3, 0.63),
    sym('p', -0.965, -0.885, 0.79, 0.845, 0.5, 0.63), sym('p', -1.64, -1.56, 0.79, 0.845, 0.5, 0.63), full('k', -1.6, -0.92, 0.6, 0.22, 0.63),
    // The tail under the hatch, rounding in at its corners, and the hatch's lower panel
    [['p', -2.12, -1.64, -0.45, 0.45, 0.27, 0.92]], sym('p', -2.1, -1.64, 0.45, 0.76, 0.27, 0.92), sym('p', -2.04, -1.64, 0.76, 0.8725, 0.27, 0.9),
    full('p', -2.08, -1.88, 0.74, 0.92, 0.95),
    // The tail lamps across the back and round the corners, the reversing lamps and the dark red garnish between them
    sym('tl', -2.125, -2.105, 0.42, 0.76, 0.64, 0.84), sym('tl', -2.06, -2.035, 0.76, 0.85, 0.64, 0.84), sym('tl', -2.0, -1.88, 0.8725, 0.878, 0.66, 0.83),
    sym('w', -2.127, -2.12, 0.3, 0.42, 0.66, 0.82), full('tr', -2.126, -2.12, 0.3, 0.66, 0.82),
    // The rear bumper (a middle and two corners), its black valance, the plate and the tailpipe on the left
    [['p', -2.2, -2.1, -0.45, 0.45, 0.24, 0.52]], sym('p', -2.17, -2.08, 0.45, 0.76, 0.24, 0.52), sym('p', -2.12, -2.0, 0.76, 0.86, 0.24, 0.52),
    full('k', -2.16, -1.98, 0.72, 0.2, 0.25), full('w', -2.206, -2.2, 0.16, 0.3, 0.43),
    [['c', -2.22, -2.1, -0.62, -0.53, 0.225, 0.285]],
    // The spoiler across the hatch on its two stands, with the high brake lamp in its back edge
    full('s', -2.1, -1.88, 0.74, 1.0, 1.04), sym('s', -2.02, -1.94, 0.5, 0.58, 0.94, 1.0), full('tl', -2.105, -2.098, 0.2, 1.008, 1.03),
    // The door handles (drawn after the body, on the side facing you) and the mirrors
    sym('ks', -0.38, -0.27, 0.845, 0.852, 0.77, 0.795),
    sym('k', 0.62, 0.74, 0.845, 0.97, 0.9, 0.97), sym('k', 0.64, 0.72, 0.76, 0.845, 0.88, 0.92),
    // The greenhouse, narrower than the body: the windshield raked in steps, the frameless door glass and the long
    // quarter window tapering back behind the black B-pillar, the roof with its black drip moldings
    full('g', -1.3, 0.88, 0.77, 0.86, 0.98), full('g', -1.15, 0.66, 0.745, 0.98, 1.08), full('g', -1.0, 0.47, 0.72, 1.08, 1.17),
    full('g', -0.85, 0.3, 0.7, 1.17, 1.25),
    full('r', -0.8, 0.24, 0.68, 1.25, 1.305), sym('rk', -0.8, 0.32, 0.68, 0.692, 1.235, 1.262),
    sym('rk', -0.46, -0.4, 0.765, 0.775, 0.86, 0.98), sym('rk', -0.46, -0.4, 0.74, 0.75, 0.98, 1.08), sym('rk', -0.46, -0.4, 0.715, 0.725, 1.08, 1.17),
    sym('rk', -0.46, -0.4, 0.695, 0.705, 1.17, 1.25),
    // The long, gently sloping hatch glass down to the tail, between the broad C-pillars
    full('g', -1.1, -0.8, 0.66, 0.86, 1.23), full('g', -1.4, -1.1, 0.64, 0.86, 1.14), full('g', -1.65, -1.4, 0.62, 0.86, 1.06),
    full('g', -1.88, -1.65, 0.6, 0.9, 0.99),
    sym('r', -1.1, -0.8, 0.66, 0.75, 0.86, 1.23), sym('r', -1.4, -1.1, 0.64, 0.77, 0.86, 1.14), sym('r', -1.65, -1.4, 0.62, 0.79, 0.86, 1.06),
    sym('r', -1.88, -1.65, 0.6, 0.8, 0.88, 0.99))},
  ix: {dash: '#1e1e21', trim: '#28282c', hoodY: 0.655, wheel: 3, cluster: 'box', style: 't180', popups: true},
  // The smooth body: the Celica's rounded wedge widened over flared arches (wv pulls the doors in between them), the
  // pop-up headlamps in the hood's corners, the bumper with its intake and fog lamps; a raked windshield, the roof
  // ending early in the long, gently sloping hatch glass, frameless door glass, a black B-pillar and a long quarter
  // window tapering back to the hatch. Lamps, slots, vents and seams are patches; the lip, mirrors, the spoiler with
  // its high brake lamp and the tailpipe are parts; alloy wheels.
  smooth: {
    W: 0.8725, nose: [1.8, 2.22, 2.6], tail: [-1.93, -2.2, 2.7], arch: [0.375, 0.3],
    wv: [[-2.2, 0.99], [-1.75, 1], [-1.05, 1], [-0.8, 0.9685], [0.8, 0.9685], [1.05, 1], [1.75, 1], [2.22, 0.99]],
    zs: [[-2.2, 0.84], [-2.13, 0.91], [-1.98, 0.935], [-1.7, 0.925], [-1.3, 0.895], [-1.0, 0.878], [-0.5, 0.862], [0.5, 0.858], [0.88, 0.84],
      [1.05, 0.8], [1.3, 0.75], [1.6, 0.7], [1.9, 0.652], [2.08, 0.612], [2.18, 0.57], [2.22, 0.53]],                  // the shoulder: tail, belt line, fender tops
    cr: [[-2.2, 0], [0.9, 0], [1.05, 0.03], [2.0, 0.03], [2.22, 0]],                                                   // the hood's crown
    zb: [[-2.2, 0.36], [-2.16, 0.27], [-2.05, 0.245], [-1.8, 0.23], [-1.0, 0.2], [1.0, 0.2], [1.85, 0.22], [2.1, 0.235], [2.19, 0.25], [2.22, 0.3]],
    rt: [[-2.2, 0.09], [-1.4, 0.09], [-1.1, 0.045], [0.8, 0.045], [1.1, 0.09], [2.22, 0.09]],                             // shoulder radius
    gh: {
      zr: [[-2.0, 0.93], [-1.95, 0.965], [-1.8, 1.0], [-1.5, 1.07], [-1.2, 1.15], [-0.95, 1.22], [-0.75, 1.265], [-0.5, 1.295], [-0.2, 1.305],
        [0.0, 1.296], [0.12, 1.275], [0.3, 1.205], [0.5, 1.12], [0.7, 1.02], [0.85, 0.935], [0.95, 0.87], [1.0, 0.8]],     // the greenhouse's top line
      Wb: [[-2.0, 0.7], [-1.6, 0.755], [-1.2, 0.77], [0.6, 0.77], [0.85, 0.73], [1.0, 0.63]],                          // its half width at the belt
      Wt: [[-2.0, 0.56], [-1.5, 0.62], [-0.9, 0.665], [-0.3, 0.68], [0.3, 0.665], [1.0, 0.6]],                          // and at the top
      ws: [0.1, 0.07], rw: [-0.78, -0.81], side: [0.8, -1.25, 1.0, 0.9], pillars: [[-0.45, -0.4, 'trim']]},
    decals: [
      ['side', 0.858, 0.866, 0.26, 0.85, 'seam'], ['side', -0.426, -0.418, 0.26, 0.85, 'seam'],                         // door shut lines
      ['side', -0.38, -0.27, 0.77, 0.795, 'trim', {off: 0.004}],                                                       // door handles
      ['side', 1.72, 1.84, 0.42, 0.46, 'amber'],                                                                       // side markers
      ['nose', 0.5, 0.9, 0.41, 0.46, 'amber'],                                                                         // parking and turn lamps round the corners
      ['nose', -0.4, 0.4, 0.26, 0.4, 'trim'], ['nose', 0.47, 0.71, 0.26, 0.38, 'trim'],                                // the intake, the fog lamp surrounds
      ['nose', 0.5, 0.68, 0.285, 0.355, 'lens', {lens: 1, off: 0.006}],                                                 // the fog lamps
      ['nose', -0.3, 0.3, 0.5, 0.54, 'trim'], ['nose', -0.03, 0.03, 0.555, 0.585, 'chrome', {off: 0.005}],             // the slot and the badge
      ['nose', -0.8, 0.8, 0.557, 0.563, 'seam'],                                                                       // the bumper line
      ['top', 1.05, 1.74, 0.762, 0.77, 'seam'], ['top', 0.955, 1.05, -0.74, 0.74, 'trim'],                              // hood shut lines, the cowl
      ['top', 1.15, 1.34, 0.1, 0.34, 'trim'],                                                                          // the hood vents
      ['tail', 0.42, 0.98, 0.64, 0.84, 'red'], ['tail', 0.3, 0.42, 0.66, 0.82, 'clear'],                                // tail and reversing lamps, wrapping round
      ['tail', -0.3, 0.3, 0.66, 0.82, 'dred'], ['tail', -0.16, 0.16, 0.3, 0.43, 'plate'], ['tail', -0.8, 0.8, 0.505, 0.512, 'seam'],   // garnish, plate, bumper line
      ['tail', -0.75, 0.75, 0.88, 0.886, 'seam']],                                                                     // the hatch's shut line
    popups: {u: [1.74, 2.11], vIn: 0.42, front: 2.085, rise: 0.15, vMid: 0.6, lenses: 2},
    parts: [
      ['round', 2.0, 2.2, -0.74, 0.74, 0.18, 0.235, 'trim', {rr: 0.02}],                                               // the front lip
      ['round', 0.62, 0.74, 0.79, 0.97, 0.9, 0.97, 'trim', {rr: 0.03}],                                                 // the mirrors
      ['box', -2.22, -2.1, -0.62, -0.53, 0.225, 0.285, 'chrome', {back: 'liner'}],                                      // the tailpipe
      ['round', -2.1, -1.88, -0.74, 0.74, 1.0, 1.04, 'paint', {rr: 0.016}],                                             // the spoiler, on two stands
      ['round', -2.02, -1.94, 0.5, 0.58, 0.92, 1.005, 'paint', {rr: 0.02}],
      ['box', -2.105, -2.096, -0.2, 0.2, 1.008, 1.03, 'red']],                                                          // its high-mounted brake lamp
    wheel: {style: 'alloy', hub: '#bfc1bf'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.alltrac91.cab3d = {parts: CARS.alltrac91.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.88, -0.77, 0.77, 0.86, 1.25]])};
