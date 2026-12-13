// The first Honda Insight: aluminum, teardrop, rear wheel skirts, a 1.0 three and the IMA electric motor between
// the engine and the transmission. See HYBRID below for how the motor, battery and auto-stop work.
// Its real size (ZE1, 2000): 3.94 m long, 1.695 m wide, 1.355 m high, axles 2.40 m apart, a 1.44 m front and 1.33 m rear
// track (the box model takes one track for both), 165/65R14 low-rolling-resistance tires on light alloys, Cd 0.25. A
// short nose, a steeply raked windshield, the roof peaking over the seats and sloping away to a cut-off Kamm tail with a
// small vertical window between tall tail lamps, skirts over the narrower rear wheels.
CARS.insight00 = rosterCar('insight00', {
  short: 'Insight', year: 2000, drive: 'front', mass: 850, r: 0.29, fd: 3.21, gears: [3.461, 1.75, 1.096, 0.857, 0.71], rev: 3.0,
  hp: 67, hpRpm: 5700, peakTq: 89, tqPeak: 4800, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.4, front: 0.6, cyl: 3, inertia: 5,
  grip: [0.85, 0.85], eyeH: 1.05, eyeHor: 0.44, paint: '#b9bcc0', frontDriveShare: 0.5, lowFrac: 0.62, dragMul: 0.6,
  hybrid: {motorNm: 49, kW: 10, cap: 600000}, eff: 0.32,   // a lean-burn engine: about the most frugal gas engine of its day
  engine: 'ECA 1.0 three, 67 hp, plus a 10 kW IMA motor: 73 hp and up to 123 Nm together', note: 'A hybrid with a clutch. The motor helps you pull away and charges as you slow',
  blurb: 'A 2000 Honda Insight: the first hybrid sold in America. Aluminum, 850 kg, skirts over the back wheels, 70 mpg, and a five-speed manual.',
  dims: {len: 3.94, wid: 1.695, hgt: 1.355},
  shape: {track: 0.7, tw: 0.085, hub: '#c3c6c8', axles: [-1.2, 1.2], parts: parts(
    // The bumper (a middle and two rounded corners) with its wide lower intake and the black lip under it; above it the
    // body-color band with the narrow slot and the badge between the big swept headlamps, their amber turn lamps outboard
    nose(1.74, 1.86, 0.78, 0.17, 0.44, 0.45), sym('p', 1.6, 1.78, 0.78, 0.84, 0.2, 0.44),
    full('k', 1.66, 1.85, 0.7, 0.15, 0.18), full('k', 1.86, 1.866, 0.4, 0.215, 0.35), full('k', 1.858, 1.864, 0.44, 0.24, 0.27),
    nose(1.6, 1.82, 0.84, 0.44, 0.58, 0.4),
    full('k', 1.82, 1.826, 0.22, 0.47, 0.53), full('c', 1.826, 1.832, 0.05, 0.48, 0.52),
    sym('hlt', 1.48, 1.8, 0.4, 0.8, 0.58, 0.61), sym('hl', 1.8, 1.826, 0.42, 0.66, 0.5, 0.58), sym('am', 1.76, 1.81, 0.66, 0.8, 0.5, 0.57),
    // The short hood falling to the nose in steps, the black cowl; the open front arch with its corners and black well,
    // the fender in front of it and the side repeater
    full('p', 1.35, 1.6, 0.8475, 0.63, 0.66), full('p', 1.05, 1.35, 0.8475, 0.63, 0.73), full('p', 0.78, 1.05, 0.8475, 0.63, 0.8),
    full('k', 0.7, 0.8, 0.74, 0.8, 0.845),
    sym('p', 1.52, 1.6, 0.78, 0.84, 0.2, 0.63), sym('p', 1.44, 1.52, 0.79, 0.8475, 0.5, 0.63), sym('p', 0.88, 0.96, 0.79, 0.8475, 0.5, 0.63),
    full('k', 0.9, 1.5, 0.6, 0.22, 0.63), sym('am', 1.5, 1.57, 0.84, 0.846, 0.48, 0.51),
    // The long doors and the aero sills under them, the door handles; the rear quarters over the wheel, the skirt
    // standing outside the tire (only its bottom shows, as on the real car) and the black well behind it
    full('p', -0.85, 0.88, 0.835, 0.2, 0.88), sym('p', -0.85, 0.88, 0.8, 0.8475, 0.15, 0.24),
    sym('ks', -0.3, -0.18, 0.835, 0.842, 0.76, 0.79),
    full('p', -1.55, -0.85, 0.82, 0.63, 0.92), sym('p', -1.55, -0.85, 0.79, 0.825, 0.27, 0.63), full('k', -1.52, -0.88, 0.6, 0.22, 0.63),
    // The tail: the quarters behind the skirts, rounding in at the corners, the panel above the bumper
    full('p', -1.95, -1.55, 0.8, 0.22, 0.95), full('p', -2.04, -1.95, 0.74, 0.48, 0.95),
    // The rear bumper (a middle and two corners), its black valance, the plate and the small tailpipe under the left side
    [['p', -2.08, -1.95, -0.5, 0.5, 0.2, 0.48]], sym('p', -2.06, -1.9, 0.5, 0.74, 0.2, 0.48), sym('p', -1.98, -1.8, 0.74, 0.79, 0.22, 0.48),
    full('k', -2.07, -1.9, 0.68, 0.16, 0.2), full('w', -2.085, -2.08, 0.17, 0.27, 0.4),
    [['k', -2.04, -1.94, -0.5, -0.43, 0.165, 0.205]],
    // The Kamm tail: the small vertical window between the tall tail lamps (wrapping round the corners, with the
    // reversing lamps), the dark panel under the glass and the lip along the hatch's cut-off edge
    full('g', -2.05, -2.03, 0.5, 0.8, 1.0), full('tr', -2.045, -2.04, 0.5, 0.74, 0.8),
    sym('tl', -2.055, -2.03, 0.5, 0.74, 0.74, 1.02), sym('tl', -2.0, -1.86, 0.74, 0.8, 0.76, 1.0), sym('w', -2.06, -2.055, 0.62, 0.72, 0.78, 0.84),
    full('s', -2.08, -1.94, 0.72, 1.0, 1.04),
    // The mirrors on their stalks at the front of the door glass
    sym('k', 0.5, 0.62, 0.835, 0.96, 0.9, 0.98), sym('k', 0.53, 0.6, 0.76, 0.835, 0.88, 0.92),
    // The greenhouse, much narrower than the body: the steep windshield in steps (its steps run back as the door and
    // quarter glass, ending further forward as they rise), the short roof at the peak, the black B-pillar
    full('g', -1.05, 0.78, 0.77, 0.86, 0.98), full('g', -0.98, 0.52, 0.73, 0.98, 1.1), full('g', -0.88, 0.26, 0.68, 1.1, 1.22),
    full('g', -0.78, 0.02, 0.63, 1.22, 1.31),
    full('r', -0.82, -0.05, 0.6, 1.31, 1.355),
    sym('rk', -0.42, -0.36, 0.765, 0.775, 0.86, 0.98), sym('rk', -0.42, -0.36, 0.725, 0.735, 0.98, 1.1), sym('rk', -0.42, -0.36, 0.675, 0.685, 1.1, 1.22),
    sym('rk', -0.42, -0.36, 0.625, 0.635, 1.22, 1.31),
    // The long, shallow hatch glass sloping from the roof to the tail between body-color sail panels
    full('g', -1.15, -0.82, 0.6, 0.92, 1.28), full('g', -1.5, -1.15, 0.57, 0.92, 1.19), full('g', -1.8, -1.5, 0.54, 0.95, 1.11),
    full('g', -2.0, -1.8, 0.5, 0.95, 1.04),
    sym('r', -1.15, -0.82, 0.58, 0.72, 0.92, 1.26), sym('r', -1.5, -1.15, 0.55, 0.76, 0.92, 1.17), sym('r', -1.8, -1.5, 0.52, 0.78, 0.95, 1.09),
    sym('r', -2.0, -1.8, 0.48, 0.78, 0.95, 1.02))},
  ix: {dash: '#1b1c20', trim: '#2a2c32', hoodY: 0.645, wheel: 3, cluster: 'pod', wrap: true, digital: 'insight'},
  // The smooth body: a teardrop in plan (wv narrows it toward the tail), the short sloping hood, the very raked
  // windshield, the roof peaking over the seats and falling in one long line to the Kamm tail, the greenhouse pulled
  // well in from the body; door glass, a black B-pillar and a quarter window tapering back. The rear wheels hide behind
  // skirts (parts standing over the wheel openings). Lamps, slots, the small tail window and seams are patches.
  smooth: {
    W: 0.8475, nose: [1.3, 1.86, 2.4], tail: [-1.7, -2.08, 3.2], arch: [[0.35, 0.29], [0.34, 0.29]], track: 0.7,
    wv: [[-2.08, 0.93], [-1.6, 0.955], [-1.2, 0.97], [-0.6, 0.99], [0.0, 1], [1.86, 1]],
    zs: [[-2.08, 0.97], [-2.04, 1.0], [-1.95, 1.0], [-1.6, 0.97], [-1.0, 0.925], [-0.4, 0.895], [0.4, 0.875], [0.72, 0.84], [0.9, 0.8],
      [1.1, 0.75], [1.35, 0.7], [1.6, 0.64], [1.76, 0.6], [1.86, 0.55]],                                         // the shoulder: tail, belt, hood
    cr: [[-2.08, 0], [0.75, 0], [0.95, 0.02], [1.6, 0.02], [1.86, 0]],                                           // the hood's crown
    zb: [[-2.08, 0.3], [-2.02, 0.2], [-1.85, 0.165], [-1.0, 0.15], [1.5, 0.15], [1.76, 0.17], [1.86, 0.26]],
    rt: [[-2.08, 0.1], [-1.5, 0.08], [-1.0, 0.05], [0.6, 0.05], [1.0, 0.1], [1.86, 0.12]], bulge: 0.04,
    gh: {
      zr: [[-2.0, 1.0], [-1.92, 1.04], [-1.7, 1.09], [-1.4, 1.155], [-1.1, 1.22], [-0.8, 1.29], [-0.5, 1.34], [-0.3, 1.355], [-0.1, 1.345],
        [0.05, 1.31], [0.2, 1.24], [0.4, 1.13], [0.6, 1.0], [0.72, 0.92], [0.8, 0.86]],                         // the greenhouse's top line
      Wb: [[-2.0, 0.6], [-1.6, 0.68], [-1.0, 0.74], [0.5, 0.76], [0.8, 0.7]],                                    // its half width at the belt
      Wt: [[-2.0, 0.48], [-1.5, 0.55], [-0.8, 0.6], [0.0, 0.6], [0.4, 0.58], [0.8, 0.54]],                       // and at the top
      ws: [0.0, -0.03], rw: [-0.68, -0.71], side: [0.76, -1.22, 0.35, 0.93], pillars: [[-0.42, -0.36, 'trim']]},
    decals: [
      ['nose', 0.38, 0.78, 0.455, 0.585, 'lens', {lens: 1}], ['nose', 0.78, 1.0, 0.455, 0.505, 'amber'],              // the swept headlamps, turn lamps
      ['nose', -0.22, 0.22, 0.46, 0.52, 'trim'], ['nose', -0.04, 0.04, 0.47, 0.51, 'chrome', {off: 0.005}],        // the slot and the badge
      ['nose', -0.4, 0.4, 0.215, 0.35, 'trim'], ['nose', -0.8, 0.8, 0.44, 0.446, 'seam'],                          // the intake, the bumper line
      ['side', 1.5, 1.57, 0.48, 0.51, 'amber'],                                                                     // side repeaters
      ['side', 0.876, 0.884, 0.24, 0.86, 'seam'], ['side', -0.43, -0.422, 0.24, 0.9, 'seam'],                       // door shut lines
      ['side', -0.3, -0.18, 0.76, 0.79, 'trim', {off: 0.004}],                                                     // door handles
      ['side', -1.55, -0.86, 0.26, 0.27, 'seam'],                                                                   // the skirts' lower edge
      ['tail', -0.5, 0.5, 0.8, 0.99, 'glass'], ['tail', -0.5, 0.5, 0.74, 0.8, 'dred'],                              // the tail window, the panel under it
      ['tail', 0.5, 0.98, 0.74, 0.99, 'red'], ['tail', 0.6, 0.72, 0.78, 0.84, 'clear'],                             // tall tail lamps, reversing lamps
      ['tail', -0.17, 0.17, 0.27, 0.4, 'plate'], ['tail', -0.8, 0.8, 0.48, 0.486, 'seam'],                          // the plate, the bumper line
      ['top', 0.7, 0.8, -0.72, 0.72, 'trim'], ['top', 0.8, 1.55, 0.8, 0.806, 'seam']],                              // the cowl, the hood's shut line
    parts: [
      ['round', 1.66, 1.85, -0.7, 0.7, 0.15, 0.185, 'trim', {rr: 0.015}],                                          // the front lip
      ['round', -1.55, -0.85, 0.788, 0.815, 0.27, 0.64, 'paint', {rr: 0.02}],                                     // the rear wheel skirts
      ['round', 0.5, 0.62, 0.78, 0.96, 0.88, 0.98, 'trim', {rr: 0.03}],                                            // the mirrors
      ['box', -2.04, -1.94, -0.5, -0.43, 0.165, 0.205, 'trim'],                                                     // the tailpipe, tucked under
      ['round', -2.07, -1.9, -0.68, 0.68, 0.16, 0.2, 'trim', {rr: 0.015}]],                                        // the rear valance
    wheel: {style: 'cover', hub: '#c3c6c8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to the
// windshield's top so the cockpit is closed over
CARS.insight00.cab3d = {parts: CARS.insight00.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.05, 0.78, -0.77, 0.77, 0.86, 1.31], ['r', -0.82, 0.24, -0.6, 0.6, 1.31, 1.355]])};
