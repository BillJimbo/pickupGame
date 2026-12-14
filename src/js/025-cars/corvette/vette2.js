// The 1965 Corvette Sting Ray coupe (C2), with the L79 327 (350 hp gross at 5,800 rpm, 488 Nm at 3,600) and the Muncie
// four-speed; the first year of four-wheel disc brakes. 4.45 m long, 1.77 wide, 1.27 high, 2.49 m between the axles,
// 1.44 m front and 1.46 m rear track, 7.75-15 tires on steel wheels under full covers. The sharp crease running all
// round the body, the hidden headlamps (quad lamps in pods that turn up out of the fender tops), the low beak over a
// wide black grille between split bumper blades, the flat 1965 hood, three vertical louvers behind each front wheel, the
// doors cut into the roof, the fastback with its one-piece rear window (the split window was 1963 only), the boat-tail
// deck and the four round tail lamps.
CARS.vette2 = rosterCar('vette2', {
  fuel: 'carb',   // carbureted: no ECU, so its tuning is carb tuning
  short: 'Sting Ray (C2)', year: 1965, drive: 'rear', mass: 1420, r: 0.33, fd: 3.7, gears: [2.56, 1.91, 1.48, 1.0], rev: 2.64, gate: 'p4',
  hp: 350, hpRpm: 5800, peakTq: 488, tqPeak: 3600, idle: 750, redline: 6200, gaugeMax: 7000, wb: 2.49, front: 0.49, cyl: 8, inertia: 3.5,
  grip: [0.845, 0.845], eyeH: 1.02, eyeHor: 0.44, paint: '#2b5ea8', lowFrac: 0.7, idleTq: 0.35,
  engine: 'L79 327 V8: 350 hp at 5,800 rpm, 488 Nm at 3,600 rpm (gross)', note: 'Independent rear suspension at last. The one everyone wants',
  blurb: 'A 1965 Corvette Sting Ray coupe in Nassau Blue: hidden headlights, a boat-tail fastback and the L79.',
  dims: {len: 4.455, wid: 1.77, hgt: 1.265},
  // Its real size: 4.45 m long over the bumpers, 1.77 wide, 1.27 high; front overhang 0.93 m, rear 1.04 m
  shape: {track: 0.73, tw: 0.095, hub: '#c9c9c4', axles: [-1.245, 1.245], parts: parts(
    // The face: the beak in its steps, the flags emblem on its tip; under it the lower front with the wide black grille
    // in its chrome surround, the round parking lamps at the grille's ends, the split bumper blades wrapping round
    full('p', 2.0, 2.175, 0.44, 0.47, 0.6), sym('p', 1.95, 2.12, 0.44, 0.7, 0.47, 0.62), sym('p', 1.86, 2.03, 0.7, 0.84, 0.44, 0.64),
    full('c', 2.175, 2.185, 0.06, 0.52, 0.58),
    nose(1.86, 2.04, 0.84, 0.27, 0.47, 0.57),
    full('k', 2.04, 2.07, 0.55, 0.3, 0.465), full('c', 2.04, 2.09, 0.57, 0.28, 0.3), sym('c', 2.04, 2.08, 0.55, 0.57, 0.28, 0.47),
    full('k', 2.07, 2.074, 0.53, 0.37, 0.376), full('k', 2.07, 2.074, 0.53, 0.415, 0.421),
    sym('am', 2.065, 2.08, 0.43, 0.54, 0.33, 0.43),
    sym('c', 2.0, 2.13, 0.3, 0.84, 0.4, 0.47), sym('c', 1.78, 2.0, 0.83, 0.86, 0.4, 0.47),
    // The hidden headlamps: a pod in each fender top, its painted lid standing a little proud with the two lamps in its
    // front face (shown as they are with the lamps turned up)
    sym('pp', 1.74, 1.95, 0.42, 0.78, 0.6, 0.69), sym('pl', 1.95, 1.958, 0.44, 0.59, 0.63, 0.685), sym('pl', 1.95, 1.958, 0.61, 0.76, 0.63, 0.685),
    // The hood rising from the beak to the cowl and its vent, the fenders over the open arches standing above it, the
    // fronts of the fenders, the rounded arch corners and the black wheel wells
    full('p', 1.45, 2.0, 0.44, 0.47, 0.64), full('p', 1.0, 1.45, 0.44, 0.5, 0.7), full('p', 0.62, 1.0, 0.44, 0.5, 0.75),
    full('p', 0.56, 0.68, 0.44, 0.6, 0.775), full('k', 0.6, 0.67, 0.5, 0.775, 0.78), sym('k', 0.57, 0.6, 0.08, 0.42, 0.775, 0.785),
    sym('p', 1.4, 1.64, 0.44, 0.87, 0.69, 0.72), sym('p', 0.56, 1.4, 0.44, 0.885, 0.69, 0.75),
    full('p', 1.64, 1.95, 0.84, 0.27, 0.66), sym('p', 1.56, 1.64, 0.8, 0.87, 0.58, 0.69), sym('p', 0.855, 0.93, 0.8, 0.885, 0.58, 0.69),
    full('k', 0.88, 1.61, 0.62, 0.25, 0.69),
    // Behind the front wheels: the crease standing out, the three louvers
    full('p', 0.6, 0.855, 0.85, 0.22, 0.69), sym('p', 0.6, 0.855, 0.85, 0.885, 0.5, 0.69),
    sym('k', 0.66, 0.68, 0.884, 0.888, 0.46, 0.64), sym('k', 0.71, 0.73, 0.884, 0.888, 0.46, 0.64), sym('k', 0.76, 0.78, 0.884, 0.888, 0.46, 0.64),
    // The doors: the lower body tucking under, the crease, the side tumbling in above it to the window line; the ribbed
    // black rocker molding with its chrome edge, the shut lines and the push-button handles
    full('p', -0.9, 0.6, 0.85, 0.22, 0.62), sym('p', -0.9, 0.6, 0.85, 0.875, 0.5, 0.66), full('p', -0.9, 0.6, 0.83, 0.62, 0.8),
    sym('k', -0.85, 0.58, 0.85, 0.86, 0.23, 0.31), sym('c', -0.85, 0.58, 0.85, 0.862, 0.31, 0.318),
    sym('ks', 0.55, 0.555, 0.83, 0.877, 0.3, 0.8), sym('ks', -0.7, -0.695, 0.83, 0.877, 0.3, 0.8), sym('c', -0.62, -0.52, 0.83, 0.838, 0.73, 0.75),
    [['c', 0.48, 0.56, -0.94, -0.86, 0.84, 0.9], ['c', 0.5, 0.52, -0.86, -0.83, 0.8, 0.84]],               // the driver's mirror
    // The greenhouse: the windshield raked in steps between its pillars, the roof, the side glass with the vent-wing
    // divider and the B-pillar the doors cut into, the quarter windows; the fastback's rear window in steps between the
    // sail panels running down to the deck
    full('g', 0.42, 0.62, 0.74, 0.79, 0.93), full('g', 0.24, 0.44, 0.71, 0.93, 1.08), full('g', 0.06, 0.26, 0.68, 1.08, 1.22),
    sym('r', 0.52, 0.62, 0.74, 0.755, 0.79, 0.93), sym('r', 0.34, 0.44, 0.71, 0.725, 0.93, 1.08), sym('r', 0.16, 0.26, 0.68, 0.695, 1.08, 1.22),
    full('r', -0.6, 0.12, 0.66, 1.22, 1.265),
    full('g', -0.62, 0.08, 0.72, 0.8, 1.21), full('g', 0.06, 0.44, 0.71, 0.8, 1.08), sym('rk', 0.28, 0.3, 0.71, 0.73, 0.8, 1.04), sym('r', -0.66, -0.6, 0.62, 0.735, 0.8, 1.22),
    full('g', -1.0, -0.6, 0.5, 0.8, 1.2), full('g', -1.3, -1.0, 0.48, 0.8, 1.07), full('g', -1.55, -1.3, 0.46, 0.8, 0.95),
    sym('r', -1.0, -0.62, 0.5, 0.73, 0.8, 1.2), sym('r', -1.3, -1.0, 0.48, 0.72, 0.8, 1.07), sym('r', -1.62, -1.3, 0.46, 0.7, 0.8, 0.95),
    sym('g', -0.95, -0.66, 0.73, 0.736, 0.84, 1.06), full('p', -2.1, -1.55, 0.06, 0.83, 0.85), full('c', -1.8, -1.7, 0.06, 0.85, 0.856),   // quarter glass, deck spine, fuel door
    // The rear fenders rising into hips over the open arches, the deck between them, the black wells and rounded arch
    // corners; behind the arches the crease wrapping round to the flat tail panel
    sym('p', -1.7, -0.8, 0.44, 0.885, 0.7, 0.83), full('p', -1.7, -0.9, 0.44, 0.4, 0.8),
    sym('p', -0.93, -0.855, 0.8, 0.885, 0.6, 0.7), sym('p', -1.635, -1.56, 0.8, 0.88, 0.6, 0.7), full('k', -1.61, -0.88, 0.62, 0.25, 0.7),
    full('p', -2.24, -1.635, 0.85, 0.3, 0.7), sym('p', -2.2, -1.635, 0.85, 0.88, 0.55, 0.7),
    full('p', -2.1, -1.6, 0.86, 0.7, 0.83), full('p', -2.24, -2.1, 0.84, 0.7, 0.79),
    // The tail: four round lamps in chrome bezels, the plate and its lamp, the split bumper blades wrapping round, the
    // exhaust tips through the valance
    sym('c', -2.248, -2.24, 0.26, 0.42, 0.55, 0.7), sym('tl', -2.255, -2.248, 0.28, 0.4, 0.57, 0.68),
    sym('c', -2.248, -2.24, 0.5, 0.66, 0.55, 0.7), sym('tl', -2.255, -2.248, 0.52, 0.64, 0.57, 0.68),
    full('w', -2.245, -2.24, 0.16, 0.38, 0.52), full('w', -2.246, -2.24, 0.05, 0.525, 0.535),
    sym('c', -2.28, -2.2, 0.26, 0.82, 0.42, 0.5), sym('c', -2.2, -1.9, 0.84, 0.87, 0.42, 0.5),
    sym('c', -2.27, -2.18, 0.38, 0.5, 0.24, 0.31))},
  ix: {dash: '#1c2a44', trim: '#24324c', hoodY: 0.63, long: true, humps: true, wrap: true, wheel: 3, cluster: 'pod'},
  // The smooth body: the crease all round as a step in the side (the body tucking under below it and tumbling in above
  // it), the fenders standing above the hood, the beak; the greenhouse with the doors cut into the roof, the B-pillar,
  // the quarter windows with their raked back edges and the fastback's rear window; the hidden headlamps as pop-ups that
  // turn up out of the fender tops; bumper blades, lamps, mirror and tailpipes as parts
  smooth: {
    W: 0.885, nose: [1.78, 2.175, 2.2], tail: [-1.95, -2.24, 3.2], arch: [0.4, 0.29], rt: 0.05, rb: 0.07, bulge: 0.04,
    wv: [[-2.24, 0.96], [-1.6, 1], [-1.0, 0.985], [0.6, 0.985], [1.25, 1], [1.9, 0.97], [2.175, 0.95]],
    fender: {z: [[-2.24, 0.66], [-1.25, 0.72], [-0.8, 0.665], [0.6, 0.65], [1.25, 0.7], [1.9, 0.62], [2.175, 0.58]],
      in: [[-2.24, 0.015], [-1.6, 0.025], [-0.9, 0.045], [0.6, 0.045], [0.9, 0.03], [1.6, 0], [2.175, 0]]},
    zs: [[-2.24, 0.78], [-2.1, 0.82], [-1.7, 0.84], [-1.25, 0.845], [-0.9, 0.81], [0.6, 0.795], [0.9, 0.755], [1.25, 0.745], [1.6, 0.71],
      [1.95, 0.66], [2.175, 0.6]],
    cr: [[-2.24, 0.005], [-1.7, 0.01], [-1.5, 0], [0.6, 0], [0.75, -0.02], [1.2, -0.04], [1.9, -0.04], [2.175, -0.01]],
    zb: [[-2.24, 0.31], [-2.12, 0.27], [-1.9, 0.24], [1.75, 0.24], [2.0, 0.26], [2.175, 0.29]],
    gh: {
      zr: [[-1.62, 0.835], [-1.5, 0.88], [-1.3, 0.97], [-1.0, 1.1], [-0.75, 1.19], [-0.5, 1.24], [-0.25, 1.265], [0.0, 1.255], [0.12, 1.22],
        [0.3, 1.1], [0.5, 0.94], [0.62, 0.81], [0.65, 0.797]],
      Wb: [[-1.62, 0.5], [-1.2, 0.66], [-0.8, 0.78], [0.5, 0.78], [0.65, 0.7]],
      Wt: [[-1.62, 0.44], [-1.0, 0.56], [-0.5, 0.62], [0.0, 0.62], [0.4, 0.6], [0.65, 0.58]],
      ws: [0.08, 0.05], rw: [-0.55, -0.58], side: [0.6, -0.95, 0.9, 0.82], pillars: [[-0.66, -0.6, 'paint'], [0.29, 0.305, 'chrome']]},
    popups: {u: [1.72, 1.97], vIn: 0.42, front: 1.95, rise: 0.09, vMid: 0.6, lenses: 2},
    decals: [
      ['nose', -0.55, 0.55, 0.3, 0.465, 'trim'], ['nose', -0.57, 0.57, 0.28, 0.3, 'chrome'], ['nose', -0.04, 0.04, 0.52, 0.58, 'chrome', {off: 0.005}],   // grille, its lip, flags
      ['nose', -0.53, 0.53, 0.37, 0.376, 'black', {off: 0.004, fine: 1}], ['nose', -0.53, 0.53, 0.415, 0.421, 'black', {off: 0.004, fine: 1}],
      ['side', 0.66, 0.68, 0.46, 0.64, 'trim'], ['side', 0.71, 0.73, 0.46, 0.64, 'trim'], ['side', 0.76, 0.78, 0.46, 0.64, 'trim'],   // the louvers
      ['side', -0.85, 0.58, 0.23, 0.31, 'trim'], ['side', -0.85, 0.58, 0.31, 0.318, 'chrome'],                 // the rocker molding
      ['side', 0.55, 0.556, 0.3, 0.79, 'seam'], ['side', -0.7, -0.694, 0.3, 0.79, 'seam'], ['side', -0.62, -0.52, 0.73, 0.75, 'chrome', {off: 0.005}],
      ['top', 0.6, 0.67, -0.5, 0.5, 'trim'], ['top', 0.57, 0.6, 0.08, 0.42, 'trim'],                           // the cowl vent, wipers
      ['top', 0.7, 1.7, 0.43, 0.437, 'seam'], ['top', -1.8, -1.7, -0.05, 0.05, 'chrome', {off: 0.004}],       // hood shut line, fuel door
      ['tail', -0.16, 0.16, 0.38, 0.52, 'plate'], ['tail', -0.05, 0.05, 0.525, 0.535, 'clear']],
    parts: [
      ['round', 2.0, 2.13, 0.3, 0.84, 0.4, 0.47, 'chrome', {rr: 0.03}], ['round', 1.78, 2.02, 0.81, 0.86, 0.4, 0.47, 'chrome', {rr: 0.025}],
      ['cyl', 2.03, 2.08, 0.43, 0.54, 0.33, 0.43, 'amber', {axis: 'u'}],                                    // the parking lamps
      ['round', -2.28, -2.2, 0.26, 0.82, 0.42, 0.5, 'chrome', {rr: 0.03}], ['round', -2.22, -1.9, 0.81, 0.87, 0.42, 0.5, 'chrome', {rr: 0.025}],
      ['cyl', -2.26, -2.22, 0.26, 0.42, 0.55, 0.71, 'chrome', {axis: 'u'}], ['cyl', -2.27, -2.23, 0.28, 0.4, 0.57, 0.69, 'red', {axis: 'u'}],
      ['cyl', -2.23, -2.19, 0.5, 0.66, 0.55, 0.71, 'chrome', {axis: 'u'}], ['cyl', -2.24, -2.2, 0.52, 0.64, 0.57, 0.69, 'red', {axis: 'u'}],
      ['cyl', -2.27, -2.14, 0.38, 0.5, 0.24, 0.31, 'chrome', {axis: 'u'}],                                  // the exhaust tips
      ['round', 0.48, 0.56, -0.94, -0.86, 0.84, 0.9, 'chrome', {rr: 0.025, one: 1}], ['box', 0.5, 0.52, -0.87, -0.82, 0.8, 0.84, 'chrome', {one: 1}]],
    wheel: {style: 'cover', hub: '#c9c9c4'}}
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the side and rear glass kept)
CARS.vette2.cab3d = {parts: CARS.vette2.shape.parts.filter(p => p[0] !== 'g' || p[2] < 0.1).concat([['g', 0.06, 0.62, -0.74, 0.74, 0.79, 1.22]])};
