// The 1990 Nissan Skyline GT-R (BNR32): the RB26DETT 2.6 twin-turbo straight six (280 PS, 276 hp at 6,800 rpm, 36 kgm,
// 353 Nm at 4,400), the five-speed and ATTESA E-TS all-wheel drive sending up to half the torque forward when the rears
// slip, 1,430 kg. Its real size: 4.545 m long, 1.755 wide over the flared fenders (the GTS coupe is 1.695), 1.34 high,
// 2.615 m between the axles, 1.48 m track front and rear, on 225/50R16 tires and 16-inch alloys. The boxy two-door: slim
// rectangular headlamps either side of a narrow grille, the deep bumper with its wide intake and the chin lip, amber turn
// lamps in the bumper's corners, the flared arches, a black B-pillar, a thick C-pillar and short quarter window, the
// adjustable rear wing on two stands, and the four round tail lamps
CARS.r32 = rosterCar('r32', {
  short: 'Skyline GT-R (R32)', year: 1990, drive: 'awd', awdFront: 0.3, mass: 1430, r: 0.31, fd: 4.111, gears: [3.214, 1.925, 1.302, 1.0, 0.752], rev: 3.369,
  hp: 276, hpRpm: 6800, peakTq: 353, tqPeak: 4400, idle: 900, redline: 8000, gaugeMax: 9000, wb: 2.62, front: 0.6, cyl: 6, inertia: 4.5,
  grip: [1.055, 1.055], eyeH: 1.06, paint: '#3a3f45', lowFrac: 0.68,
  stockTurbo: true, twinTurbo: true, boostPsi: 10, spoolLo: 3000, spoolHi: 4400, offBoost: 0.6, bovStock: true,
  engine: 'RB26DETT 2.6 twin turbo straight six: 276 hp at 6,800 rpm, 353 Nm at 4,400 rpm', note: 'All-wheel drive. It puts the power down anywhere',
  blurb: 'A 1990 Skyline GT-R: twin turbo straight six and all-wheel drive. Godzilla, a bit rusty round the arches.',
  dims: {len: 4.545, wid: 1.755, hgt: 1.34},
  shape: {track: 0.74, tw: 0.1125, hub: '#9c9ea0', axles: [-1.31, 1.31], parts: parts(
    // The deep front bumper in body color: a middle and two corners wrapping back to the arches, the black chin lip under
    // it, the wide intake with a bar across, the brake ducts beside it and the amber turn lamps in its top corners
    full('k', 1.98, 2.17, 0.78, 0.15, 0.2),
    nose(1.96, 2.18, 0.8, 0.2, 0.5, 0.46), sym('p', 1.82, 2.12, 0.8, 0.86, 0.2, 0.5),
    full('k', 2.18, 2.188, 0.46, 0.25, 0.4), full('p', 2.18, 2.186, 0.46, 0.315, 0.335),
    sym('k', 2.172, 2.182, 0.52, 0.7, 0.26, 0.37),
    sym('am', 2.16, 2.183, 0.6, 0.8, 0.41, 0.46), sym('am', 1.98, 2.1, 0.86, 0.866, 0.41, 0.46),
    // The nose above it: the slim headlamps reaching almost to the corners, the narrow black grille and its plain badge
    nose(1.82, 2.15, 0.84, 0.5, 0.665, 0.42),
    sym('hl', 2.14, 2.156, 0.42, 0.8, 0.53, 0.645), full('k', 2.145, 2.157, 0.4, 0.54, 0.64), full('c', 2.157, 2.162, 0.06, 0.565, 0.61),
    // The front fenders and the hood falling gently to the nose, in steps up to the black cowl
    full('p', 1.67, 1.82, 0.86, 0.2, 0.69), full('p', 1.67, 2.13, 0.84, 0.665, 0.7),
    full('p', 1.3, 1.67, 0.85, 0.665, 0.74), full('p', 0.95, 1.3, 0.85, 0.665, 0.785), full('p', 0.72, 0.95, 0.85, 0.2, 0.83),
    full('k', 0.7, 0.84, 0.78, 0.83, 0.86),
    // The flared front arch round the wheel (out to 1.755 m), the black well behind it
    sym('p', 0.95, 1.67, 0.85, 0.8775, 0.665, 0.72), sym('p', 1.63, 1.67, 0.85, 0.8775, 0.2, 0.665), sym('p', 0.95, 0.99, 0.85, 0.8775, 0.2, 0.665),
    full('k', 0.97, 1.65, 0.62, 0.2, 0.665),
    // The long coupe door, its shut lines and the black handle near its back edge; the side skirts
    full('p', -0.95, 0.72, 0.85, 0.2, 0.91),
    sym('k', 0.715, 0.722, 0.85, 0.854, 0.3, 0.9), sym('k', -0.43, -0.423, 0.85, 0.854, 0.3, 0.9), sym('ks', -0.38, -0.25, 0.85, 0.858, 0.79, 0.815),
    sym('p', -0.97, 0.97, 0.85, 0.862, 0.16, 0.27),
    // The rear quarter over its flared arch and well, the body behind it, the trunk lid
    full('p', -1.67, -0.95, 0.85, 0.665, 0.93),
    sym('p', -1.67, -0.95, 0.85, 0.8775, 0.665, 0.72), sym('p', -0.99, -0.95, 0.85, 0.8775, 0.2, 0.665), sym('p', -1.67, -1.63, 0.85, 0.8775, 0.2, 0.665),
    full('k', -1.65, -0.97, 0.62, 0.2, 0.665),
    full('p', -2.3, -1.67, 0.85, 0.2, 0.95), full('p', -2.3, -1.5, 0.82, 0.95, 0.975),
    // The four round tail lamps (each a cross of two boxes), the red reflectors in the bumper
    sym('tl', -2.315, -2.3, 0.6, 0.76, 0.745, 0.855), sym('tl', -2.315, -2.3, 0.625, 0.735, 0.72, 0.88),
    sym('tl', -2.315, -2.3, 0.36, 0.52, 0.745, 0.855), sym('tl', -2.315, -2.3, 0.385, 0.495, 0.72, 0.88),
    sym('tr', -2.367, -2.36, 0.56, 0.78, 0.47, 0.5),
    // The rear bumper in body color with the plate in a recess, the black valance under it, the one big tailpipe on the left
    nose(-2.365, -2.05, 0.84, 0.18, 0.56, 0.45), sym('p', -2.3, -1.7, 0.84, 0.862, 0.2, 0.56),
    full('k', -2.367, -2.36, 0.2, 0.31, 0.51), full('w', -2.372, -2.367, 0.165, 0.33, 0.495),
    full('k', -2.35, -2.08, 0.76, 0.15, 0.2), [['c', -2.39, -2.25, -0.64, -0.52, 0.17, 0.27]],
    // The GT-R's wing across the trunk lid on two stands, its ends turned down
    sym('s', -2.24, -2.14, 0.5, 0.58, 0.975, 1.04), full('s', -2.33, -2.13, 0.7, 1.04, 1.07), sym('s', -2.33, -2.13, 0.68, 0.72, 1.0, 1.07),
    // Body-color mirrors on black bases at the front of the door glass
    sym('p', 0.5, 0.64, 0.85, 0.99, 0.9, 0.99), sym('k', 0.55, 0.66, 0.79, 0.85, 0.89, 0.94),
    // The greenhouse in steps: the raked windshield, the frameless door glass, the black B-pillar, the quarter window ending
    // at the thick C-pillar, the rear window sloping down to the short deck; the roof on top
    full('g', -1.1, 0.67, 0.8, 0.86, 0.98), full('g', -1.0, 0.49, 0.77, 0.98, 1.1), full('g', -1.12, 0.325, 0.735, 1.1, 1.2),
    full('g', -0.91, 0.175, 0.7, 1.2, 1.3), full('r', -0.85, 0.17, 0.67, 1.3, 1.34),
    sym('rk', -0.48, -0.42, 0.795, 0.808, 0.86, 0.98), sym('rk', -0.48, -0.42, 0.765, 0.778, 0.98, 1.1),
    sym('rk', -0.48, -0.42, 0.73, 0.743, 1.1, 1.2), sym('rk', -0.48, -0.42, 0.695, 0.708, 1.2, 1.3),
    sym('r', -1.52, -1.1, 0.7, 0.812, 0.86, 0.98), sym('r', -1.36, -1.0, 0.67, 0.782, 0.98, 1.1),
    full('g', -1.52, -1.1, 0.7, 0.86, 0.98), full('g', -1.36, -1.0, 0.67, 0.98, 1.1),                 // the rear window's foot
    sym('r', -1.12, -0.9, 0.635, 0.747, 1.1, 1.2), sym('r', -0.91, -0.82, 0.6, 0.712, 1.2, 1.3))},
  ix: {dash: '#1b1b1e', trim: '#27272b', hoodY: 0.645, wheel: 4, cluster: 'box'},
  // The smooth body: a crisp, boxy wedge with tight shoulders, the fenders flaring out round both axles from the narrower
  // doors, a long flat hood, a fairly upright greenhouse with a thick C-pillar and a short trunk; the bumpers are part of
  // the body. The lip, valance, wing, mirrors, round tail lamps and tailpipe are parts; headlamps, grille, the intake and
  // ducts, turn lamps, plate, seams and the cowl are decals
  smooth: {
    W: 0.8775, nose: [1.85, 2.18, 3.2], tail: [-2.05, -2.365, 4], arch: [0.36, 0.305], track: 0.74, rt: [[-2.365, 0.07], [-1.6, 0.06], [-1.3, 0.04], [0.8, 0.04], [1.1, 0.06], [2.18, 0.06]],
    rb: 0.05, bulge: 0.025,
    wv: [[-2.365, 0.965], [-1.9, 0.98], [-1.31, 1], [-0.98, 0.985], [-0.75, 0.97], [0.75, 0.97], [0.98, 0.985], [1.31, 1], [1.8, 0.985], [2.18, 0.98]],
    zs: [[-2.365, 0.56], [-2.35, 0.8], [-2.32, 0.94], [-2.28, 0.965], [-2.1, 0.975], [-1.6, 0.975], [-1.45, 0.958], [-1.0, 0.93], [-0.4, 0.912], [0.5, 0.9],
      [0.72, 0.85], [0.85, 0.81], [1.1, 0.775], [1.5, 0.735], [1.9, 0.705], [2.08, 0.685], [2.15, 0.64], [2.175, 0.56], [2.18, 0.48]],
    cr: [[-2.3, 0], [-2.1, 0.012], [-1.6, 0.012], [-1.5, 0], [0.75, 0], [0.9, 0.018], [2.0, 0.018], [2.15, 0]],
    zb: [[-2.365, 0.25], [-2.3, 0.17], [-2.0, 0.17], [1.9, 0.16], [2.1, 0.17], [2.18, 0.25]],
    gh: {
      zr: [[-1.56, 0.968], [-1.48, 1.0], [-1.3, 1.08], [-1.1, 1.17], [-0.92, 1.25], [-0.8, 1.29], [-0.6, 1.33], [-0.3, 1.34], [0.0, 1.335],
        [0.12, 1.31], [0.3, 1.225], [0.5, 1.12], [0.65, 1.02], [0.74, 0.93], [0.78, 0.86]],
      Wb: [[-1.56, 0.74], [-1.2, 0.79], [0.5, 0.8], [0.78, 0.74]],
      Wt: [[-1.56, 0.6], [-1.0, 0.665], [-0.4, 0.68], [0.2, 0.67], [0.78, 0.6]],
      ws: [0.1, 0.07], rw: [-0.8, -0.83], side: [0.68, -1.1, 0.8, 0.92],
      pillars: [[-0.48, -0.42, 'trim']]},
    decals: [
      ['nose', 0.43, 0.88, 0.53, 0.645, 'lens', {lens: 1}],                                                        // the slim headlamps
      ['nose', -0.4, 0.4, 0.54, 0.64, 'trim'], ['nose', -0.06, 0.06, 0.565, 0.61, 'chrome', {off: 0.005}],          // the grille, its badge
      ['nose', -0.95, 0.95, 0.495, 0.501, 'seam'],                                                                  // the bumper's top line
      ['nose', -0.46, 0.46, 0.25, 0.4, 'trim'], ['nose', -0.46, 0.46, 0.315, 0.335, 'paint', {off: 0.005}],         // the intake and its bar
      ['nose', 0.52, 0.7, 0.26, 0.37, 'trim'], ['nose', 0.6, 0.95, 0.41, 0.46, 'amber', {off: 0.004}],              // the brake ducts, the turn lamps
      ['side', 0.715, 0.722, 0.25, 0.85, 'seam'], ['side', -0.43, -0.423, 0.25, 0.9, 'seam'],                       // the door's shut lines
      ['side', -0.38, -0.25, 0.79, 0.815, 'trim', {off: 0.004}],                                                    // the handle
      ['side', -0.95, 0.95, 0.27, 0.277, 'seam'],                                                                   // the side skirt's top edge
      ['top', 0.74, 0.84, -0.72, 0.72, 'trim'], ['top', 0.84, 2.08, 0.75, 0.758, 'seam'],                          // the cowl, the hood's shut lines
      ['top', -2.25, -1.52, 0.74, 0.748, 'seam'], ['top', -1.53, -1.52, -0.74, 0.74, 'seam'],                       // the trunk lid's
      ['tail', -0.95, 0.95, 0.555, 0.561, 'seam'], ['tail', -0.165, 0.165, 0.33, 0.495, 'plate'],                    // the rear bumper's top line, the plate
      ['tail', 0.56, 0.78, 0.47, 0.5, 'dred'], ['tail', -0.06, 0.06, 0.64, 0.67, 'chrome', {off: 0.004}]],           // the reflectors, the trunk badge
    parts: [
      ['round', 1.98, 2.17, -0.78, 0.78, 0.15, 0.19, 'trim', {rr: 0.015}],                                         // the chin lip
      ['round', -2.35, -2.08, -0.76, 0.76, 0.15, 0.2, 'trim', {rr: 0.015}],                                        // the valance
      ['cyl', -2.4, -2.25, -0.64, -0.52, 0.16, 0.28, 'chrome', {axis: 'u'}],                                        // the tailpipe
      ['cyl', -2.335, -2.28, 0.585, 0.775, 0.705, 0.895, 'chrome', {axis: 'u'}], ['cyl', -2.345, -2.29, 0.6, 0.76, 0.72, 0.88, 'red', {axis: 'u'}],   // the round tail lamps
      ['cyl', -2.37, -2.31, 0.345, 0.535, 0.705, 0.895, 'chrome', {axis: 'u'}], ['cyl', -2.38, -2.32, 0.36, 0.52, 0.72, 0.88, 'red', {axis: 'u'}],
      ['round', -2.24, -2.14, 0.5, 0.57, 0.95, 1.045, 'paint', {rr: 0.015}],                                       // the wing's stands
      ['round', -2.33, -2.13, -0.71, 0.71, 1.04, 1.07, 'paint', {rr: 0.012}], ['round', -2.33, -2.13, 0.68, 0.72, 1.0, 1.07, 'paint', {rr: 0.01}],
      ['round', 0.5, 0.64, 0.84, 0.99, 0.9, 0.99, 'paint', {rr: 0.03}], ['round', 0.55, 0.66, 0.78, 0.85, 0.89, 0.94, 'trim', {rr: 0.015}]],   // the mirrors
    wheel: {style: 'alloy', spokes: 10, hub: '#9c9ea0'}
  }
});
// The cockpit takes its windshield from the tallest glass box, so it gets the model's parts with one full-height pane
CARS.r32.cab3d = {parts: CARS.r32.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.52, 0.76, -0.8, 0.8, 0.86, 1.3]])};
