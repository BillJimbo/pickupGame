// Bill's project truck: a boxy regular-cab pickup Bill has been building in the shop for years. 4.30 m long, 1.70 wide and
// tall, 2.60 m between the axles, 23 cm under the diffs, 1,315 kg. A 4.2 naturally aspirated inline-six diesel (130 hp,
// 285 Nm / 210 lb-ft, strongest low down and fading past 3,500 rpm, governed at 4,500), a six-speed and a 4.10 axle.
// Rear drive with a part-time transfer case (CFG.partTime, the special-ability key: 2H, 4H, 4L), solid axles on leaf
// springs (soft and long, a body that rolls in corners, CFG.bodyRoll, and a rear end that hops over bumps, CFG.leafHop),
// manual steering (heavy at a crawl, CFG.heavySteer), discs all round with no ABS or traction control, steel wheels.
CARS.billtruck = rosterCar('billtruck', {
  fuel: 'mech',   // a mechanical injection pump: no ECU, so injection tuning
  short: "Bill's Project Truck", year: 1990, drive: 'rear', partTime: true, mass: 1315, r: 0.3345, fd: 4.1, gears: [3.8, 2.2, 1.45, 1.1, 0.9, 0.75], rev: 3.8, gate: 'l6', lowRange: 2.49,
  hp: 130, hpRpm: 3500, peakTq: 285, tqPeak: 2000, idle: 700, redline: 4500, gaugeMax: 5000, wb: 2.6, front: 0.56, cyl: 6, inertia: 2.5, diesel: true, idleTq: 0.45,
  // Strongest from 1,600 to 2,400 rpm, still 264 Nm (130 hp) at 3,500, then falling away to the governor
  curve: [[0, 0], [600, 170], [1000, 230], [1400, 272], [1800, 285], [2400, 285], [3000, 275], [3500, 264], [4000, 228], [4500, 170], [4800, 60]],
  grip: [0.83, 0.83], eyeH: 1.5, eyeHor: 0.47, paint: '#b9a77e', cgH: 0.78, dragMul: 1.45, travel: [0.17, 0.25], bodyRoll: 0.1, leafHop: true, heavySteer: true,
  engine: '4.2 inline-six diesel, naturally aspirated: 130 hp at 3,500 rpm, 285 Nm (210 lb-ft) at 1,800-2,400 rpm, governed at 4,500',
  note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). Manual steering, leaf springs, no ABS',
  blurb: "Bill's project truck: a boxy old regular cab with a 4.2 diesel six, a six-speed, steel wheels and leaf springs at both ends. Press {k:h} to lock in four-wheel drive, again for low range. Heavy to park, happy anywhere.",
  dims: {len: 4.3, wid: 1.7, hgt: 1.7},
  // The box model: u 0 at mid-wheelbase, the axles 2.60 m apart, the bumper 0.88 m ahead of the front axle and 0.82
  // behind the rear one. Body 1.70 wide; belt 1.12, the flat hood 1.08-1.10, roof 1.70 with its drip rails, bed rails
  // 1.15, square arches open to 0.79 over the 0.67 m tires
  shape: (() => {
    const F = 1.3, R = -1.3, aw = 0.42, at = 0.79;
    // A wheel opening at axle a: squared off, its top corners cut in two small steps
    const arch = (a, vIn) => parts(sym('p', a - aw, a - aw + 0.07, vIn, 0.85, at - 0.12, at), sym('p', a - aw + 0.07, a - aw + 0.13, vIn, 0.85, at - 0.04, at),
      sym('p', a + aw - 0.13, a + aw - 0.07, vIn, 0.85, at - 0.04, at), sym('p', a + aw - 0.07, a + aw, vIn, 0.85, at - 0.12, at));
    return {track: 0.71, tw: 0.1, axles: [R, F], hub: '#d6d3c8', parts: parts(
      // Underneath: two solid axles with their diff housings (the lowest points, 23 cm up), leaf packs, the frame rails,
      // the transfer case and the skid plate under the nose
      full('k', 1.24, 1.36, 0.6, 0.28, 0.38), full('k', 1.17, 1.43, 0.15, 0.23, 0.46), sym('k', 0.8, 1.8, 0.4, 0.5, 0.38, 0.45),
      full('k', -1.36, -1.24, 0.6, 0.28, 0.38), full('k', -1.44, -1.16, 0.16, 0.23, 0.47), sym('k', -1.9, -0.7, 0.4, 0.5, 0.38, 0.46),
      sym('k', -2.0, 2.0, 0.32, 0.42, 0.44, 0.58), full('k', -0.1, 0.25, 0.15, 0.3, 0.45), full('k', 1.5, 2.02, 0.45, 0.28, 0.31),
      // The front: a plain black steel bumper with the plate and a pair of round driving lamps Bill bolted on top; the
      // square nose with the black grille between square headlamps (two bright slats and a plain badge across it),
      // amber turn signals under the lamps and markers on the fender corners
      full('k', 2.04, 2.18, 0.85, 0.42, 0.6), full('w', 2.18, 2.185, 0.15, 0.44, 0.56),
      sym('k', 2.06, 2.12, 0.5, 0.64, 0.6, 0.74), sym('hl', 2.12, 2.15, 0.52, 0.62, 0.62, 0.72),
      nose(1.98, 2.12, 0.85, 0.6, 1.06, 0.44),
      full('k', 2.12, 2.13, 0.44, 0.68, 0.98), full('c', 2.122, 2.14, 0.46, 0.98, 1.01), full('c', 2.122, 2.14, 0.46, 0.65, 0.68),
      full('c', 2.13, 2.14, 0.44, 0.79, 0.81), full('c', 2.13, 2.14, 0.44, 0.87, 0.89), full('c', 2.14, 2.15, 0.07, 0.78, 0.9),
      sym('k', 2.12, 2.13, 0.46, 0.8, 0.77, 1.03), sym('hl', 2.12, 2.145, 0.5, 0.76, 0.8, 1.0), sym('am', 2.12, 2.14, 0.5, 0.76, 0.66, 0.76),
      sym('am', 1.9, 2.0, 0.85, 0.855, 0.84, 0.9),
      // The front fenders over squared-off open arches (dark wells inside), the flat hood laid on them with a raised
      // panel down the middle, the black cowl
      full('p', 0.92, 1.98, 0.85, at, 1.08), full('p', 1.72, 2.04, 0.85, 0.55, at), full('p', 0.92, 0.95, 0.85, 0.55, at), arch(F, 0.75),
      full('k', 0.95, 1.7, 0.6, 0.42, at),
      full('p', 0.98, 1.98, 0.8, 1.08, 1.09), full('p', 1.02, 1.96, 0.5, 1.09, 1.1), full('k', 0.92, 0.98, 0.8, 1.1, 1.13),
      // The cab to the belt: the long door (its shut lines and handle), black rock sliders under it, mirrors on short arms
      full('p', -0.15, 0.95, 0.85, 0.52, 1.12),
      sym('ks', 0.892, 0.9, 0.85, 0.854, 0.56, 1.11), sym('ks', -0.084, -0.076, 0.85, 0.854, 0.56, 1.11), sym('ks', -0.04, 0.08, 0.85, 0.856, 0.98, 1.02),
      sym('k', -0.1, 0.86, 0.78, 0.85, 0.45, 0.52), sym('k', 0.78, 0.86, 0.85, 0.95, 1.14, 1.2), sym('k', 0.76, 0.88, 0.95, 1.08, 1.16, 1.34),
      // The greenhouse: an almost upright windshield in three steps with the painted A-pillars following it, the vent
      // window's post, the flat roof with its drip rails, the B-pillar and the cab back with its small rear window
      full('g', -0.08, 0.95, 0.8, 1.12, 1.3), full('g', -0.08, 0.87, 0.78, 1.3, 1.48), full('g', -0.08, 0.79, 0.76, 1.48, 1.64),
      sym('p', 0.9, 0.95, 0.79, 0.805, 1.12, 1.3), sym('p', 0.82, 0.87, 0.77, 0.785, 1.3, 1.48), sym('p', 0.74, 0.79, 0.75, 0.765, 1.48, 1.64),
      sym('k', 0.62, 0.65, 0.792, 0.802, 1.12, 1.3), sym('k', 0.62, 0.65, 0.772, 0.782, 1.3, 1.44),
      full('r', -0.15, 0.77, 0.76, 1.64, 1.7), sym('k', -0.15, 0.77, 0.76, 0.785, 1.62, 1.66),
      full('p', -0.15, -0.08, 0.8, 1.12, 1.3), full('p', -0.15, -0.08, 0.78, 1.3, 1.48), full('p', -0.15, -0.08, 0.76, 1.48, 1.64),
      full('g', -0.156, -0.15, 0.55, 1.22, 1.54),
      // The bed: the gap behind the cab, the floor, flat walls round the rear arches with black rail caps, the front wall,
      // the tailgate with its handle, the wheel tubs inside
      full('k', -0.2, -0.15, 0.8, 0.58, 1.12),
      full('bf', -1.96, -0.26, 0.77, 0.8, 0.84),
      sym('p', -0.88, -0.2, 0.77, 0.85, 0.55, 1.15), sym('p', -2.02, -1.72, 0.77, 0.85, 0.58, 1.15), sym('p', -1.72, -0.88, 0.77, 0.85, at, 1.15), arch(R, 0.77),
      full('k', -1.7, -0.9, 0.6, 0.45, at),
      full('p', -0.26, -0.2, 0.77, 0.84, 1.15), full('p', -2.02, -1.96, 0.77, 0.6, 1.13), full('c', -2.026, -2.02, 0.12, 1.04, 1.08),
      sym('k', -2.02, -0.2, 0.76, 0.86, 1.15, 1.17), sym('k', -1.7, -0.9, 0.55, 0.77, 0.84, 1.0),
      // The tail: tall lamps on the bed's corners with their reversing lamps, the black steel bumper with the plate on it,
      // the tailpipe on the right
      sym('tl', -2.045, -2.02, 0.6, 0.84, 0.74, 1.0), sym('w', -2.05, -2.045, 0.64, 0.8, 0.76, 0.82),
      full('k', -2.12, -2.0, 0.85, 0.42, 0.58), full('w', -2.125, -2.12, 0.15, 0.44, 0.56),
      [['c', -2.08, -1.8, 0.5, 0.56, 0.3, 0.36]])};
  })(),
  ix: {dash: '#262420', trim: '#3a352e', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true},
  // The "Realistic" body: one loft from the tailgate to the grille, square at both ends and slab-sided, the flat hood
  // a little under the belt, the bed open from its front wall to the tailgate, squared arches. The cab's greenhouse
  // stands on it: an almost upright windshield, the flat roof, the door glass with its vent window's post and the
  // upright cab back with its small window. Lamps, grille, seams and markers are patches; bumpers, the driving lamps,
  // mirrors, drip rails, rail caps, sliders and the running gear are parts; white-painted steel wheels.
  smooth: {
    W: 0.85, nose: [2.02, 2.14, 6], tail: [-1.96, -2.03, 8], arch: [0.43, 0.36], bulge: 0.01,
    zs: [[-2.03, 1.15], [-0.2, 1.15], [-0.15, 1.12], [0.92, 1.12], [0.97, 1.09], [1.98, 1.08], [2.14, 1.06]],
    zb: [[-2.03, 0.6], [-1.9, 0.58], [-0.2, 0.56], [-0.15, 0.52], [0.92, 0.52], [1.0, 0.55], [2.0, 0.58], [2.14, 0.62]],
    cr: [[-0.15, 0], [0.92, 0], [1.0, 0.015], [1.96, 0.015], [2.1, 0]],
    rt: [[-2.03, 0.025], [-0.2, 0.025], [-0.15, 0.04], [2.14, 0.04]], rb: 0.04,
    open: [{u: [-1.96, -0.26], floor: 0.84, wall: 0.08}],
    gh: {
      zr: [[-0.15, 1.69], [0.6, 1.7], [0.74, 1.67], [0.8, 1.6], [0.95, 1.13], [0.97, 1.12]],
      Wb: [[-0.15, 0.8], [0.97, 0.8]], Wt: [[-0.15, 0.755], [0.97, 0.76]], belt: 0.78,
      ws: [0.78, 0.75], side: [0.9, -0.08, 0, 1.12], pillars: [[0.62, 0.65, 'trim']], back: {win: [1.22, 1.54], inset: 0.25}},
    decals: [
      // the face: the grille's bright frame and its dark mesh, the two slats and the plain badge; the square headlamps in
      // their black bezels, the amber turn signals under them and the markers on the corners
      ['nose', -0.46, 0.46, 0.65, 1.01, 'chrome'], ['nose', -0.44, 0.44, 0.68, 0.98, 'trim', {off: 0.005}],
      ['nose', -0.44, 0.44, 0.79, 0.81, 'chrome', {off: 0.008}], ['nose', -0.44, 0.44, 0.87, 0.89, 'chrome', {off: 0.008}],
      ['nose', -0.07, 0.07, 0.78, 0.9, 'chrome', {off: 0.011}],
      ['nose', 0.46, 0.8, 0.77, 1.03, 'trim'], ['nose', 0.5, 0.76, 0.8, 1.0, 'lens', {lens: 1, off: 0.006}], ['nose', 0.5, 0.76, 0.66, 0.76, 'amber'],
      ['side', 1.9, 2.0, 0.84, 0.9, 'amber'],
      // the tail: the tall lamps and their reversing lamps, the tailgate's handle and its shut line
      ['tail', 0.6, 0.86, 0.74, 1.0, 'red'], ['tail', 0.64, 0.8, 0.76, 0.82, 'clear', {off: 0.005}],
      ['tail', -0.12, 0.12, 1.04, 1.08, 'chrome'], ['tail', -0.77, 0.77, 0.595, 0.605, 'seam'],
      // the sides: the door's shut lines and handle, the gap between cab and bed
      ['side', 0.892, 0.9, 0.56, 1.11, 'seam'], ['side', -0.084, -0.076, 0.56, 1.11, 'seam'], ['side', -0.04, 0.08, 0.98, 1.02, 'trim', {off: 0.004}],
      ['side', -0.2, -0.15, 0.58, 1.13, 'trim'],
      // the top: the cowl, the hood's raised middle panel, the cab back's top edge
      ['top', 0.92, 0.98, -0.8, 0.8, 'trim'], ['top', 1.02, 1.96, 0.5, 0.508, 'seam'], ['top', -0.2, -0.15, -0.8, 0.8, 'trim']],
    parts: [
      // front: the black steel bumper, the plate, the driving lamps on it, the skid plate
      ['box', 2.04, 2.18, -0.85, 0.85, 0.42, 0.6, 'trim'], ['box', 2.18, 2.186, -0.15, 0.15, 0.44, 0.56, 'plate', {one: true}],
      ['cyl', 2.06, 2.15, 0.5, 0.64, 0.6, 0.74, 'trim', {axis: 'u'}], ['cyl', 2.145, 2.152, 0.52, 0.62, 0.62, 0.72, 'clear', {axis: 'u'}],
      ['box', 1.5, 2.02, -0.45, 0.45, 0.28, 0.31, 'trim'],
      // the mirrors on short arms, the drip rails, the rock sliders
      ['box', 0.78, 0.86, 0.84, 0.95, 1.14, 1.2, 'trim'], ['round', 0.76, 0.88, 0.95, 1.08, 1.16, 1.34, 'trim', {rr: 0.025}],
      ['box', -0.15, 0.74, 0.755, 0.785, 1.62, 1.66, 'trim'], ['box', -0.1, 0.86, 0.78, 0.85, 0.45, 0.52, 'trim'],
      // the bed: rail caps and the wheel tubs inside
      ['box', -2.02, -0.2, 0.76, 0.86, 1.15, 1.17, 'trim'], ['round', -1.7, -0.9, 0.55, 0.78, 0.82, 1.0, 'trim', {rr: 0.05}],
      // the tail: the black steel bumper, the plate, the tailpipe
      ['box', -2.12, -2.0, -0.85, 0.85, 0.42, 0.58, 'trim'], ['box', -2.126, -2.12, -0.15, 0.15, 0.44, 0.56, 'plate', {one: true}],
      ['cyl', -2.08, -1.8, 0.5, 0.56, 0.3, 0.36, 'chrome', {one: true}],
      // underneath: the frame rails, both solid axles and their diffs, the leaf packs, the transfer case
      ['box', -2.0, 2.0, 0.32, 0.42, 0.44, 0.58, 'trim'],
      ['cyl', 1.24, 1.36, -0.6, 0.6, 0.28, 0.38, 'trim', {axis: 'v'}], ['round', 1.17, 1.43, -0.15, 0.15, 0.23, 0.46, 'trim', {rr: 0.06}],
      ['cyl', -1.36, -1.24, -0.6, 0.6, 0.28, 0.38, 'trim', {axis: 'v'}], ['round', -1.44, -1.16, -0.16, 0.16, 0.23, 0.47, 'trim', {rr: 0.06}],
      ['box', 0.8, 1.8, 0.4, 0.5, 0.38, 0.45, 'trim'], ['box', -1.9, -0.7, 0.4, 0.5, 0.38, 0.46, 'trim'],
      ['box', -0.1, 0.25, -0.15, 0.15, 0.3, 0.45, 'trim']],
    wheel: {style: 'steel', hub: '#d6d3c8'}
  }
});
// Its cab, the same way as the WRC99's: the model's parts with one windshield pane in place of the stepped glass
CARS.billtruck.cab3d = {parts: CARS.billtruck.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.08, 0.95, -0.8, 0.8, 1.12, 1.64]])};
