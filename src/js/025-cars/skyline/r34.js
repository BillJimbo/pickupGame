// The 1999 Nissan Skyline GT-R V-Spec (BNR34): the RB26DETT 2.6 twin-turbo straight six with ball-bearing turbos (280
// PS, 276 hp on paper at 6,800 rpm, 40 kgm at 4,400; well over 300 in truth), the Getrag six-speed and ATTESA E-TS Pro
// all-wheel drive with an active rear diff, 1,560 kg. Its real size: 4.60 m long, 1.785 wide, 1.36 high, 2.665 m between
// the axles, 1.48 m track front and rear, on 245/40R18 tires and 18-inch alloys. The angular headlamps over the deep bumper
// with its big intercooler mouth and the V-Spec's front splitter, the flared arches with an outlet behind the front wheel,
// a black B-pillar and small quarter window, the tall adjustable wing, the four round tail lamps and the V-Spec's diffuser
CARS.r34 = rosterCar('r34', {
  short: 'Skyline GT-R V-Spec (R34)', year: 1999, drive: 'awd', awdFront: 0.3, mass: 1560, r: 0.32, fd: 3.545, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], rev: 3.28,
  hp: 276, hpRpm: 6800, peakTq: 392, tqPeak: 4400, idle: 900, redline: 8000, gaugeMax: 9000, wb: 2.665, front: 0.56, cyl: 6, inertia: 4.5,
  grip: [1.135, 1.135], eyeH: 1.05, paint: '#2a4f8c', gate: 'l6', lowFrac: 0.68,
  stockTurbo: true, twinTurbo: true, boostPsi: 14, spoolLo: 2800, spoolHi: 4000, offBoost: 0.6, bovStock: true,
  engine: 'RB26DETT 2.6 twin turbo straight six: 276 hp on paper (more in reality), 392 Nm at 4,400 rpm', note: 'All-wheel drive and six speeds. Brutally fast point to point',
  blurb: 'A 1999 Skyline GT-R V-Spec in Bayside Blue. The 276 hp on the papers is a polite fiction.',
  dims: {len: 4.6, wid: 1.785, hgt: 1.36},
  shape: {track: 0.74, tw: 0.1225, hub: '#6e7074', axles: [-1.3325, 1.3325], parts: parts(
    // The deep front bumper: the V-Spec's black splitter under it, the big intercooler mouth, the brake ducts low in its
    // corners and the turn lamps above them
    full('k', 1.98, 2.25, 0.8, 0.12, 0.17),
    nose(2.0, 2.25, 0.82, 0.17, 0.5, 0.44), sym('p', 1.75, 2.2, 0.82, 0.875, 0.17, 0.5),
    full('k', 2.25, 2.255, 0.42, 0.2, 0.43), full('k', 2.25, 2.256, 0.3, 0.43, 0.46),
    sym('k', 2.235, 2.25, 0.55, 0.78, 0.2, 0.34),
    sym('am', 2.225, 2.252, 0.56, 0.8, 0.4, 0.45), sym('am', 2.02, 2.14, 0.875, 0.881, 0.4, 0.45),
    // The nose: the angular headlamps rising toward their outer corners, the small black grille between them and its badge
    nose(1.85, 2.21, 0.86, 0.5, 0.7, 0.4),
    sym('hl', 2.2, 2.216, 0.4, 0.82, 0.52, 0.645), sym('hl', 2.2, 2.216, 0.55, 0.82, 0.645, 0.685),
    full('k', 2.205, 2.218, 0.38, 0.55, 0.65), full('c', 2.218, 2.223, 0.07, 0.585, 0.625),
    // The front fenders, the hood in steps up to the black cowl
    full('p', 1.7, 1.85, 0.875, 0.17, 0.72), full('p', 1.7, 2.19, 0.86, 0.7, 0.725),
    full('p', 1.33, 1.7, 0.865, 0.69, 0.765), full('p', 0.96, 1.33, 0.865, 0.69, 0.81), full('p', 0.7, 0.96, 0.865, 0.18, 0.86),
    full('k', 0.68, 0.82, 0.8, 0.86, 0.89),
    // The flared front arch (out to 1.785 m) and its black well, the GT-R's air outlet behind the wheel
    sym('p', 0.96, 1.7, 0.865, 0.8925, 0.69, 0.75), sym('p', 1.66, 1.7, 0.865, 0.8925, 0.18, 0.69), sym('p', 0.96, 1.0, 0.865, 0.8925, 0.18, 0.69),
    full('k', 0.98, 1.68, 0.62, 0.18, 0.69),
    sym('ks', 0.78, 0.9, 0.865, 0.872, 0.57, 0.66), sym('p', 0.78, 0.9, 0.865, 0.874, 0.61, 0.62),
    // The door, its shut lines and black handle, the side skirts
    full('p', -0.96, 0.7, 0.865, 0.18, 0.94),
    sym('k', 0.695, 0.702, 0.865, 0.869, 0.3, 0.93), sym('k', -0.43, -0.423, 0.865, 0.869, 0.3, 0.93), sym('ks', -0.38, -0.25, 0.865, 0.873, 0.81, 0.835),
    sym('p', -0.98, 0.98, 0.865, 0.878, 0.14, 0.26),
    // The rear quarter over its flared arch and well, the body behind it, the high trunk lid
    full('p', -1.7, -0.96, 0.865, 0.69, 0.96),
    sym('p', -1.7, -0.96, 0.865, 0.8925, 0.69, 0.75), sym('p', -1.0, -0.96, 0.865, 0.8925, 0.18, 0.69), sym('p', -1.7, -1.66, 0.865, 0.8925, 0.18, 0.69),
    full('k', -1.68, -0.98, 0.62, 0.18, 0.69),
    full('p', -2.29, -1.7, 0.865, 0.18, 0.98), full('p', -2.29, -1.38, 0.835, 0.98, 1.0),
    // The four big round tail lamps (each a cross of two boxes) and the red reflectors in the bumper
    sym('tl', -2.305, -2.29, 0.6, 0.78, 0.77, 0.89), sym('tl', -2.305, -2.29, 0.63, 0.75, 0.74, 0.92),
    sym('tl', -2.305, -2.29, 0.36, 0.54, 0.77, 0.89), sym('tl', -2.305, -2.29, 0.39, 0.51, 0.74, 0.92),
    sym('tr', -2.352, -2.345, 0.58, 0.8, 0.46, 0.49),
    // The rear bumper with the plate in a recess, the one oval tailpipe on the left, the V-Spec's diffuser and its fins
    nose(-2.35, -2.02, 0.86, 0.18, 0.58, 0.45), sym('p', -2.29, -1.72, 0.86, 0.876, 0.18, 0.58),
    full('k', -2.352, -2.345, 0.2, 0.32, 0.52), full('w', -2.357, -2.352, 0.165, 0.335, 0.5),
    full('k', -2.33, -1.98, 0.66, 0.12, 0.18), sym('k', -2.34, -2.1, 0.2, 0.215, 0.12, 0.2), sym('k', -2.34, -2.1, 0.42, 0.435, 0.12, 0.2),
    [['c', -2.365, -2.24, -0.66, -0.52, 0.15, 0.24]],
    // The tall adjustable wing on two stands, its end plates and the flap along its trailing edge
    sym('s', -2.25, -2.12, 0.5, 0.57, 1.0, 1.1), full('s', -2.32, -2.08, 0.72, 1.1, 1.125), sym('s', -2.32, -2.08, 0.7, 0.735, 1.04, 1.135),
    full('sk', -2.33, -2.29, 0.7, 1.125, 1.15),
    // Body-color mirrors on black bases at the front of the door glass
    sym('p', 0.47, 0.61, 0.865, 1.0, 0.93, 1.02), sym('k', 0.52, 0.64, 0.8, 0.865, 0.92, 0.97),
    // The greenhouse in steps: the raked windshield, the door glass, the black B-pillar, the small quarter window, the thick
    // C-pillar and the short rear window down to the high deck; the roof on top
    full('g', -0.95, 0.63, 0.81, 0.9, 1.01), full('g', -0.88, 0.46, 0.78, 1.01, 1.12), full('g', -1.05, 0.3, 0.745, 1.12, 1.22),
    full('g', -0.86, 0.15, 0.71, 1.22, 1.32), full('r', -0.78, 0.15, 0.68, 1.32, 1.36),
    full('g', -1.38, -0.95, 0.7, 0.9, 1.01), full('g', -1.24, -0.88, 0.68, 1.01, 1.12),
    sym('rk', -0.46, -0.4, 0.805, 0.818, 0.9, 1.01), sym('rk', -0.46, -0.4, 0.775, 0.788, 1.01, 1.12),
    sym('rk', -0.46, -0.4, 0.74, 0.753, 1.12, 1.22), sym('rk', -0.46, -0.4, 0.705, 0.718, 1.22, 1.32),
    sym('r', -1.38, -0.95, 0.71, 0.822, 0.9, 1.01), sym('r', -1.24, -0.88, 0.68, 0.792, 1.01, 1.12),
    sym('r', -1.05, -0.8, 0.645, 0.757, 1.12, 1.22), sym('r', -0.86, -0.74, 0.61, 0.722, 1.22, 1.32))},
  ix: {dash: '#18181b', trim: '#24242a', hoodY: 0.645, wheel: 3, cluster: 'box', screen: true},
  // The smooth body: taller and more upright than the R32, crisp edges, the fenders flaring out from the doors round both
  // axles, a high belt and a high trunk under a tall wing, a short steep rear window; the bumpers are part of the body.
  // Splitter, diffuser, wing, mirrors, round tail lamps and the tailpipe are parts; headlamps, grille, the intercooler
  // mouth and ducts, turn lamps, the fender outlets, plate and seams are decals
  smooth: {
    W: 0.8925, nose: [1.88, 2.25, 3.0], tail: [-2.03, -2.35, 4], arch: [0.37, 0.315], track: 0.74, rt: [[-2.35, 0.07], [-1.5, 0.06], [-1.2, 0.04], [0.8, 0.04], [1.1, 0.06], [2.25, 0.06]],
    rb: 0.05, bulge: 0.025,
    wv: [[-2.35, 0.965], [-1.9, 0.98], [-1.33, 1], [-1.0, 0.985], [-0.75, 0.97], [0.75, 0.97], [1.0, 0.985], [1.33, 1], [1.85, 0.985], [2.25, 0.975]],
    zs: [[-2.35, 0.58], [-2.335, 0.85], [-2.31, 0.97], [-2.27, 0.995], [-2.1, 1.0], [-1.5, 0.998], [-1.35, 0.985], [-1.0, 0.96], [-0.4, 0.942], [0.45, 0.93],
      [0.7, 0.89], [0.85, 0.85], [1.1, 0.81], [1.5, 0.77], [1.95, 0.735], [2.14, 0.715], [2.21, 0.67], [2.245, 0.58], [2.25, 0.5]],
    cr: [[-2.27, 0], [-2.1, 0.012], [-1.5, 0.012], [-1.4, 0], [0.72, 0], [0.9, 0.02], [2.0, 0.02], [2.2, 0]],
    zb: [[-2.35, 0.26], [-2.28, 0.16], [-2.0, 0.15], [1.9, 0.14], [2.15, 0.16], [2.25, 0.25]],
    gh: {
      zr: [[-1.43, 0.998], [-1.36, 1.03], [-1.2, 1.12], [-1.0, 1.225], [-0.85, 1.29], [-0.7, 1.335], [-0.4, 1.358], [-0.1, 1.36], [0.05, 1.35],
        [0.15, 1.32], [0.3, 1.24], [0.48, 1.13], [0.62, 1.03], [0.7, 0.96], [0.74, 0.9]],
      Wb: [[-1.43, 0.75], [-1.1, 0.8], [0.5, 0.81], [0.74, 0.75]],
      Wt: [[-1.43, 0.62], [-0.9, 0.675], [-0.4, 0.69], [0.2, 0.68], [0.74, 0.62]],
      ws: [0.09, 0.06], rw: [-0.74, -0.77], side: [0.64, -0.96, 0.7, 0.95],
      pillars: [[-0.46, -0.4, 'trim']]},
    decals: [
      ['nose', 0.41, 0.88, 0.52, 0.645, 'lens', {lens: 1}], ['nose', 0.56, 0.88, 0.645, 0.685, 'lens', {lens: 1}],   // the angular headlamps
      ['nose', -0.38, 0.38, 0.55, 0.65, 'trim'], ['nose', -0.07, 0.07, 0.585, 0.625, 'chrome', {off: 0.005}],        // the grille, its badge
      ['nose', -0.97, 0.97, 0.495, 0.501, 'seam'],                                                                   // the bumper's top line
      ['nose', -0.42, 0.42, 0.2, 0.43, 'trim'], ['nose', -0.3, 0.3, 0.43, 0.46, 'trim'],                             // the intercooler mouth
      ['nose', 0.56, 0.8, 0.2, 0.34, 'trim'], ['nose', 0.57, 0.86, 0.4, 0.45, 'amber', {off: 0.004}],               // the brake ducts, the turn lamps
      ['side', 0.78, 0.9, 0.57, 0.66, 'trim', {off: 0.004}], ['side', 0.78, 0.9, 0.612, 0.618, 'paint', {off: 0.006}],   // the fender outlet, a bar across
      ['side', 0.695, 0.702, 0.25, 0.88, 'seam'], ['side', -0.43, -0.423, 0.25, 0.93, 'seam'],                       // the door's shut lines
      ['side', -0.38, -0.25, 0.81, 0.835, 'trim', {off: 0.004}],                                                     // the handle
      ['side', -0.96, 0.96, 0.26, 0.267, 'seam'],                                                                    // the side skirt's top edge
      ['top', 0.7, 0.82, -0.74, 0.74, 'trim'], ['top', 0.82, 2.14, 0.76, 0.768, 'seam'],                            // the cowl, the hood's shut lines
      ['top', -2.24, -1.4, 0.75, 0.758, 'seam'], ['top', -1.41, -1.4, -0.75, 0.75, 'seam'],                          // the trunk lid's
      ['tail', -0.97, 0.97, 0.575, 0.581, 'seam'], ['tail', -0.165, 0.165, 0.335, 0.5, 'plate'],                     // the rear bumper's top line, the plate
      ['tail', 0.58, 0.8, 0.46, 0.49, 'dred'], ['tail', -0.08, 0.08, 0.66, 0.7, 'chrome', {off: 0.004}]],            // the reflectors, the trunk badge
    parts: [
      ['round', 1.98, 2.25, -0.8, 0.8, 0.12, 0.17, 'trim', {rr: 0.012}],                                             // the splitter
      ['round', -2.33, -1.98, -0.66, 0.66, 0.12, 0.18, 'trim', {rr: 0.01}],                                          // the diffuser and its fins
      ['box', -2.34, -2.1, 0.2, 0.215, 0.12, 0.2, 'trim'], ['box', -2.34, -2.1, 0.42, 0.435, 0.12, 0.2, 'trim'],
      ['cyl', -2.365, -2.24, -0.66, -0.52, 0.15, 0.24, 'chrome', {axis: 'u'}],                                       // the tailpipe
      ['cyl', -2.32, -2.265, 0.59, 0.79, 0.73, 0.93, 'chrome', {axis: 'u'}], ['cyl', -2.33, -2.275, 0.605, 0.775, 0.745, 0.915, 'red', {axis: 'u'}],   // the round tail lamps
      ['cyl', -2.355, -2.3, 0.35, 0.55, 0.73, 0.93, 'chrome', {axis: 'u'}], ['cyl', -2.365, -2.31, 0.365, 0.535, 0.745, 0.915, 'red', {axis: 'u'}],
      ['round', -2.25, -2.12, 0.5, 0.57, 0.97, 1.1, 'paint', {rr: 0.015}],                                           // the wing's stands
      ['round', -2.32, -2.08, -0.72, 0.72, 1.1, 1.125, 'paint', {rr: 0.01}], ['round', -2.32, -2.08, 0.7, 0.735, 1.04, 1.135, 'paint', {rr: 0.01}],
      ['round', -2.33, -2.29, -0.7, 0.7, 1.12, 1.15, 'black', {rr: 0.008}],                                          // its flap
      ['round', 0.47, 0.61, 0.855, 1.0, 0.93, 1.02, 'paint', {rr: 0.03}], ['round', 0.52, 0.64, 0.79, 0.865, 0.92, 0.97, 'trim', {rr: 0.015}]],   // the mirrors
    wheel: {style: 'alloy', spokes: 10, hub: '#6e7074'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane
CARS.r34.cab3d = {parts: CARS.r34.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.38, 0.72, -0.81, 0.81, 0.9, 1.32]])};
