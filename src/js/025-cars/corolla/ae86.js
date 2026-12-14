// The 1985 Corolla GT-S (AE86): the last rear-drive Corolla, the three-door liftback on the E80 platform with the
// Sprinter Trueno's pop-up headlamps, the 4A-GE 1.6 twin cam (112 hp at 6,600 rpm, 131 Nm at 4,800), the T50
// five-speed and a 4.30 live axle. Its real size: 4.21 m long, 1.625 wide, 1.335 high, 2.40 m between the axles,
// 1.355 / 1.345 m track, on 185/60R14 tires and alloys. The US car's big black five-mph bumpers with rubber strips and
// amber lamps, the slim nose under the pop-ups with corner lamps and a slot grille, square wheel arches, a long door and
// a long quarter window tapering along the sloping hatch, the small spoiler across the hatch's foot, wide tail lamps with
// a red garnish between them; in the two-tone "panda" paint, black below the waist
CARS.ae86 = rosterCar('ae86', {
  short: 'AE86', year: 1985, drive: 'rear', mass: 970, r: 0.29, fd: 4.3, gears: [3.587, 2.022, 1.384, 1.0, 0.861], rev: 3.484,
  hp: 112, hpRpm: 6600, peakTq: 131, tqPeak: 4800, idle: 850, redline: 7600, gaugeMax: 9000, wb: 2.4, front: 0.53, cyl: 4, inertia: 5,
  grip: [0.905, 0.905], balance: 0.72, rearStiff: 1.5, eyeH: 1.05, paint: '#d9d4c6',
  engine: '4A-GE 1.6 twin cam: 112 hp at 6,600 rpm, 131 Nm at 4,800 rpm', note: 'Light, eager and happy to slide. Keep it on the boil',
  blurb: 'A 1985 Corolla GT-S hatch with the 4A-GE twin cam, light enough to throw around and revvy enough to love it.',
  dims: {len: 4.205, wid: 1.625, hgt: 1.335},
  shape: {track: 0.675, tw: 0.0925, hub: '#b8bab6', axles: [-1.2, 1.2], parts: parts(
    // The US five-mph bumper: black, a rubber strip across it, amber parking lamps and the plate; the black air dam
    full('k', 1.96, 2.05, 0.79, 0.24, 0.44), sym('k', 1.78, 1.96, 0.79, 0.815, 0.24, 0.44), full('k', 2.05, 2.06, 0.72, 0.32, 0.37),
    sym('am', 2.045, 2.056, 0.5, 0.7, 0.385, 0.425), full('w', 2.05, 2.062, 0.15, 0.25, 0.31),
    full('k', 1.88, 2.0, 0.74, 0.18, 0.24),
    // The slim nose under the pop-ups: the slot grille with a plain badge, the corner lamps wrapping round the corners
    nose(1.86, 1.99, 0.79, 0.44, 0.64, 0.4),
    full('k', 1.99, 2.0, 0.38, 0.5, 0.58), full('c', 1.995, 2.004, 0.05, 0.52, 0.57),
    sym('am', 1.92, 1.996, 0.6, 0.79, 0.5, 0.58), sym('am', 1.8, 1.92, 0.79, 0.808, 0.5, 0.58),
    // The pop-up headlamps, raised: their black housings with the painted lids on top, the lenses in their fronts
    sym('pp', 1.68, 1.9, 0.42, 0.76, 0.64, 0.8), sym('pl', 1.9, 1.91, 0.44, 0.74, 0.66, 0.78),
    // The front fenders and hood in steps up to the black cowl; the square arch with its lip, the black well
    full('p', 1.56, 1.86, 0.8, 0.44, 0.66), full('p', 1.56, 1.86, 0.81, 0.22, 0.44),
    sym('p', 1.52, 1.56, 0.74, 0.81, 0.44, 0.66), sym('p', 0.84, 0.88, 0.74, 0.81, 0.44, 0.66), sym('p', 0.88, 1.52, 0.78, 0.816, 0.66, 0.7),
    full('k', 0.86, 1.54, 0.56, 0.22, 0.66),
    full('p', 1.25, 1.56, 0.81, 0.66, 0.71), full('p', 0.9, 1.25, 0.8125, 0.66, 0.76), full('p', 0.62, 0.9, 0.8125, 0.66, 0.8),
    full('p', 0.62, 0.84, 0.8125, 0.22, 0.66), full('k', 0.56, 0.7, 0.74, 0.8, 0.83),
    // The long door and the body under the windows, the black sill, the shut lines and the flush handle; the panda's
    // black lower paint and the waist molding on its edge
    full('p', -0.84, 0.62, 0.8125, 0.22, 0.86), full('p', -0.84, -0.4, 0.81, 0.86, 0.875),
    sym('k', -0.84, 0.84, 0.78, 0.82, 0.18, 0.26),
    sym('k', -0.84, 0.84, 0.8125, 0.819, 0.26, 0.44), sym('k', 1.56, 1.8, 0.81, 0.817, 0.22, 0.44), sym('k', -2.02, -1.56, 0.8, 0.807, 0.22, 0.44),
    sym('ks', -2.02, 1.86, 0.81, 0.821, 0.44, 0.46),
    sym('k', 0.6, 0.61, 0.8125, 0.817, 0.46, 0.84), sym('k', -0.56, -0.55, 0.8125, 0.817, 0.3, 0.86),
    sym('ks', -0.5, -0.38, 0.8125, 0.82, 0.76, 0.79),
    // The rear arch, its lip and well, the quarter over it, the body behind it up to the tail
    sym('p', -0.88, -0.84, 0.74, 0.81, 0.44, 0.66), sym('p', -1.56, -1.52, 0.74, 0.81, 0.44, 0.66), sym('p', -1.52, -0.88, 0.78, 0.816, 0.66, 0.7),
    full('k', -1.54, -0.86, 0.56, 0.22, 0.66),
    full('p', -1.56, -0.84, 0.8125, 0.66, 0.88), full('p', -2.07, -1.56, 0.8, 0.22, 0.88),
    // The tail: wide tail lamps wrapping round the corners, the red garnish between them, the plate below
    sym('tl', -2.078, -2.068, 0.4, 0.8, 0.62, 0.8), sym('tl', -2.04, -1.96, 0.8, 0.81, 0.62, 0.78), full('tr', -2.075, -2.068, 0.4, 0.66, 0.8),
    full('w', -2.08, -2.07, 0.16, 0.48, 0.6),
    // The rear bumper the same as the front, the tailpipe on the left
    full('k', -2.135, -2.05, 0.79, 0.24, 0.47), sym('k', -2.05, -1.9, 0.79, 0.815, 0.24, 0.47), full('k', -2.145, -2.135, 0.72, 0.34, 0.39),
    [['c', -2.145, -2.05, -0.55, -0.47, 0.2, 0.26]],
    // Black mirrors on the door corners
    sym('k', 0.46, 0.6, 0.8125, 0.95, 0.86, 0.95), sym('k', 0.5, 0.62, 0.74, 0.8125, 0.84, 0.9),
    // The greenhouse in steps: the raked windshield ahead, the long hatch glass sloping down behind, the long door glass
    // and the quarter window tapering along the hatch between them; the roof on top
    full('g', -1.95, 0.62, 0.77, 0.86, 0.98), full('g', -1.72, 0.42, 0.75, 0.98, 1.08), full('g', -1.5, 0.22, 0.73, 1.08, 1.17),
    full('g', -1.28, 0.02, 0.71, 1.17, 1.25), full('g', -1.08, -0.12, 0.69, 1.25, 1.29), full('r', -1.0, -0.2, 0.67, 1.29, 1.335),
    // The black B-pillar behind the door, following the glass's steps; the body-colored C-pillars down the hatch's edges
    sym('rk', -0.6, -0.54, 0.765, 0.775, 0.86, 0.98), sym('rk', -0.6, -0.54, 0.745, 0.755, 0.98, 1.08), sym('rk', -0.6, -0.54, 0.725, 0.735, 1.08, 1.17),
    sym('rk', -0.6, -0.54, 0.705, 0.715, 1.17, 1.25),
    sym('r', -1.95, -1.66, 0.66, 0.775, 0.86, 0.98), sym('r', -1.72, -1.44, 0.66, 0.755, 0.98, 1.08), sym('r', -1.5, -1.22, 0.64, 0.735, 1.08, 1.17),
    sym('r', -1.28, -1.02, 0.62, 0.715, 1.17, 1.25), sym('r', -1.08, -0.95, 0.62, 0.695, 1.25, 1.29),
    // The foot of the hatch glass between the C-pillars, the black spoiler across it
    full('g', -2.0, -1.7, 0.64, 0.86, 0.9),
    full('sk', -2.08, -1.9, 0.7, 0.88, 0.915))},
  ix: {dash: '#1d1d20', trim: '#242428', hoodY: 0.64, popups: true, wheel: 3, cluster: 'box'},
  // The smooth body: boxy and upright, flat-sided with tight corners, a low nose under the pop-ups, a high flat belt, the
  // windshield and the long hatch glass raked about alike, so the roof is short. The bumpers, mirrors, spoiler and
  // tailpipe are parts; lamps, grille, the panda's black lower paint, moldings, seams and the plate are decals; the
  // pop-ups rise out of the hood's corners; the GT-S's alloys
  smooth: {
    W: 0.8125, nose: [1.72, 2.0, 3.4], tail: [-1.92, -2.08, 3.6], arch: [0.36, 0.31], track: 0.675, rt: 0.045, rb: 0.05, bulge: 0.02,
    zs: [[-2.08, 0.6], [-2.075, 0.8], [-2.05, 0.875], [-1.9, 0.892], [-1.2, 0.888], [-0.5, 0.872], [0.4, 0.862], [0.62, 0.845], [0.75, 0.81],
      [1.0, 0.765], [1.4, 0.71], [1.75, 0.665], [1.92, 0.645], [1.98, 0.62], [2.0, 0.58]],
    cr: [[-2.0, 0], [0.62, 0], [0.8, 0.015], [1.85, 0.015], [1.98, 0]],
    zb: [[-2.08, 0.3], [-2.05, 0.22], [-1.6, 0.2], [1.6, 0.2], [1.95, 0.22], [2.0, 0.3]],
    gh: {
      zr: [[-1.98, 0.895], [-1.8, 0.97], [-1.5, 1.085], [-1.2, 1.19], [-1.0, 1.258], [-0.85, 1.3], [-0.6, 1.326], [-0.35, 1.335], [-0.15, 1.322],
        [0.0, 1.285], [0.2, 1.19], [0.4, 1.08], [0.55, 0.975], [0.62, 0.92], [0.67, 0.84]],
      Wb: [[-1.98, 0.66], [-1.6, 0.76], [0.4, 0.78], [0.67, 0.72]],
      Wt: [[-1.98, 0.58], [-1.2, 0.64], [-0.5, 0.67], [0.3, 0.64], [0.67, 0.58]],
      ws: [-0.12, -0.15], rw: [-0.88, -0.91], side: [0.6, -1.72, 1.8, 0.9],
      pillars: [[-0.6, -0.54, 'trim']]},
    popups: {u: [1.66, 1.92], vIn: 0.42, front: 1.9, rise: 0.15, vMid: 0.6, lenses: 1},
    decals: [
      ['nose', -0.38, 0.38, 0.5, 0.58, 'trim'], ['nose', -0.05, 0.05, 0.52, 0.57, 'chrome', {off: 0.004}],          // the slot grille and its badge
      ['nose', 0.6, 0.98, 0.5, 0.58, 'amber'],                                                                     // the corner lamps
      ['tail', 0.4, 0.96, 0.62, 0.8, 'red'], ['tail', 0.34, 0.4, 0.64, 0.78, 'clear', {off: 0.004}],              // the wide tail lamps, reversing lamps
      ['tail', -0.34, 0.34, 0.66, 0.8, 'dred'], ['tail', -0.16, 0.16, 0.48, 0.6, 'plate'],                       // the garnish, the plate
      ['side', -2.04, -1.54, 0.22, 0.44, 'black'], ['side', -0.86, 0.86, 0.22, 0.44, 'black'], ['side', 1.54, 1.98, 0.22, 0.44, 'black'],   // the panda's black lower paint
      ['side', -2.04, 1.98, 0.44, 0.46, 'trim', {off: 0.004}],                                                     // the waist molding
      ['side', 0.6, 0.61, 0.46, 0.84, 'seam'], ['side', -0.56, -0.55, 0.46, 0.86, 'seam'],                         // the door's shut lines
      ['side', -0.5, -0.38, 0.76, 0.79, 'trim', {off: 0.004}],                                                     // the flush handle
      ['top', 0.6, 0.7, -0.72, 0.72, 'trim'], ['top', 0.7, 1.66, 0.62, 0.628, 'seam']],                           // the cowl, the hood's shut line
    parts: [
      ['round', 1.96, 2.06, -0.79, 0.79, 0.24, 0.44, 'trim', {rr: 0.03}], ['round', 1.78, 1.97, 0.765, 0.815, 0.24, 0.44, 'trim', {rr: 0.02}],   // the front bumper
      ['box', 2.056, 2.064, -0.72, 0.72, 0.32, 0.37, 'rubber'], ['box', 2.05, 2.06, 0.5, 0.7, 0.385, 0.425, 'amber'],
      ['box', 2.059, 2.066, -0.15, 0.15, 0.25, 0.31, 'plate'],
      ['round', 1.88, 2.0, -0.74, 0.74, 0.18, 0.245, 'trim', {rr: 0.02}],                                         // the air dam
      ['round', -2.145, -2.05, -0.79, 0.79, 0.24, 0.47, 'trim', {rr: 0.03}], ['round', -2.06, -1.9, 0.765, 0.815, 0.24, 0.47, 'trim', {rr: 0.02}],   // the rear bumper
      ['box', -2.15, -2.14, -0.72, 0.72, 0.34, 0.39, 'rubber'],
      ['round', -2.08, -1.9, -0.7, 0.7, 0.875, 0.915, 'black', {rr: 0.015}],                                       // the hatch spoiler
      ['round', 0.46, 0.6, 0.78, 0.95, 0.86, 0.95, 'trim', {rr: 0.03}],                                           // the mirrors
      ['box', -2.15, -2.05, -0.55, -0.47, 0.2, 0.26, 'chrome', {back: 'liner'}]],                                 // the tailpipe
    wheel: {style: 'alloy', spokes: 8, hub: '#b8bab6'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane and
// a roof reaching forward to the header
CARS.ae86.cab3d = {parts: CARS.ae86.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.95, 0.62, -0.77, 0.77, 0.86, 1.29], ['r', -1.0, 0.1, -0.67, 0.67, 1.29, 1.335]])};
