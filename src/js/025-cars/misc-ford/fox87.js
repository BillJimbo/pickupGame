// The 1987 Ford Mustang GT hatchback, the first of the 1987-93 "aero" Fox bodies: the 5.0 HO V8 (225 hp, 407 Nm) and a
// Borg-Warner T-5 five-speed into a 2.73 live axle. 4.56 m long, 1.76 wide, 1.32 high, axles 2.55 m (100.5 in) apart,
// 225/60VR15 tires on the GT's turbine-style alloys. The aero face: flush composite headlamps either side of a closed,
// body-colored nose with no grille, amber corner lamps wrapping round the fenders, a deep air dam with the intake and the
// fog lamps in it; the GT's ground effects along the sills with the louvered scoops ahead of the rear wheels, black
// window frames and B-pillars, the fixed quarter window, the long hatch glass sloping nearly flat to a spoiler, and the
// louvered "cheese grater" tail lamps either side of the recessed plate
CARS.fox87 = rosterCar('fox87', {
  short: 'Mustang GT', year: 1987, drive: 'rear', mass: 1400, r: 0.31, fd: 2.73, gears: [3.35, 1.93, 1.29, 1.0, 0.68], rev: 3.15,
  hp: 225, hpRpm: 4200, peakTq: 407, tqPeak: 3200, idle: 650, redline: 6000, gaugeMax: 7000, wb: 2.55, front: 0.57, cyl: 8, inertia: 3,
  grip: [0.945, 0.945], eyeH: 1.1, eyeHor: 0.45, paint: '#1a1a1c', lowFrac: 0.72, idleTq: 0.35,
  engine: '5.0 V8: 225 hp at 4,200 rpm, 407 Nm at 3,200 rpm', note: 'All torque, not much grip. Easy on the throttle out of corners',
  blurb: 'A 1987 Fox-body Mustang GT with the 5.0 HO. Lots of low-down shove and a live axle that loves to step out.',
  dims: {len: 4.562, wid: 1.755, hgt: 1.323},
  // Its real size: 4.562 m (179.6 in) long, 1.755 (69.1 in) wide, 1.323 (52.1 in) high, axles 2.553 m apart (0.92 m
  // overhang in front, 1.09 behind), 1.438 m track in front and 1.448 behind, 225/60VR15 tires (the rolling radius is
  // kept at 0.31)
  shape: {track: 0.72, tw: 0.11, hub: '#a9aaa6', axles: [-1.275, 1.275], parts: parts(
    // The body-colored bumper cover (a middle and two corners), its dark rub strip, the air dam under it with the
    // intake, the fog lamps at its ends and the black lip
    full('p', 2.1, 2.195, 0.55, 0.22, 0.5), sym('p', 2.02, 2.17, 0.55, 0.86, 0.22, 0.5), full('k', 2.195, 2.2, 0.55, 0.37, 0.41), sym('k', 2.17, 2.175, 0.55, 0.84, 0.37, 0.41),
    full('k', 2.195, 2.2, 0.36, 0.25, 0.33), sym('hlt', 2.15, 2.18, 0.44, 0.62, 0.26, 0.32), full('k', 2.0, 2.16, 0.8, 0.18, 0.22),
    // The closed aero nose: the wide flush headlamps sweeping back round the corners, the amber corner lamps wrapping
    // onto the fenders, the small badge between the lamps
    nose(1.95, 2.1, 0.86, 0.5, 0.64, 0.36), full('p', 2.1, 2.14, 0.36, 0.5, 0.62),
    sym('hl', 2.1, 2.135, 0.36, 0.62, 0.54, 0.635), sym('hl', 2.04, 2.1, 0.62, 0.78, 0.54, 0.635), sym('am', 1.92, 2.04, 0.78, 0.882, 0.54, 0.635),
    full('c', 2.14, 2.145, 0.07, 0.57, 0.6),
    // The hood rising in steps from the nose to the black cowl, the fenders over the open arches, the black wheel wells
    full('p', 1.95, 2.1, 0.84, 0.64, 0.68), full('p', 1.655, 2.03, 0.87, 0.22, 0.54), full('p', 1.655, 1.95, 0.87, 0.54, 0.72), full('p', 0.895, 1.655, 0.87, 0.66, 0.78),
    full('p', 0.55, 0.895, 0.87, 0.22, 0.84), full('p', 1.3, 1.95, 0.8, 0.72, 0.75), full('p', 0.62, 1.3, 0.8, 0.78, 0.82),
    full('k', 0.56, 0.66, 0.76, 0.82, 0.86),
    sym('p', 1.575, 1.655, 0.83, 0.87, 0.54, 0.66), sym('p', 0.895, 0.975, 0.83, 0.87, 0.54, 0.66),
    full('k', 0.91, 1.64, 0.6, 0.26, 0.66),
    // The long door, its seams and black handle, the GT's ground-effect skirts along the sills, the dark rub strip
    full('p', -0.895, 0.55, 0.87, 0.24, 0.86),
    sym('k', 0.53, 0.536, 0.87, 0.874, 0.3, 0.84), sym('k', -0.73, -0.724, 0.87, 0.874, 0.3, 0.86),
    sym('ks', -0.62, -0.5, 0.87, 0.876, 0.76, 0.785),
    sym('p', -0.895, 0.895, 0.86, 0.8775, 0.2, 0.34), sym('k', -0.895, 0.895, 0.87, 0.882, 0.4, 0.44),
    // The louvered scoops in the skirts ahead of the rear wheels
    sym('k', -0.89, -0.66, 0.87, 0.875, 0.38, 0.52), sym('p', -0.88, -0.67, 0.875, 0.879, 0.42, 0.435), sym('p', -0.88, -0.67, 0.875, 0.879, 0.465, 0.48),
    // The rear quarters over the open arches, the wells, the tail and the short sill behind the hatch
    full('p', -1.655, -0.895, 0.87, 0.66, 0.9), full('k', -1.64, -0.91, 0.6, 0.26, 0.66),
    sym('p', -0.975, -0.895, 0.83, 0.87, 0.54, 0.66), sym('p', -1.655, -1.575, 0.83, 0.87, 0.54, 0.66),
    full('p', -2.3, -1.655, 0.87, 0.22, 0.9), full('p', -2.3, -2.1, 0.84, 0.9, 0.95),
    // The tail panel: the wide louvered tail lamps in their dark surrounds, the recessed plate between them
    sym('tr', -2.305, -2.3, 0.19, 0.83, 0.58, 0.8), sym('tl', -2.31, -2.3, 0.22, 0.8, 0.6, 0.78),
    sym('k', -2.314, -2.311, 0.22, 0.8, 0.645, 0.655), sym('k', -2.314, -2.311, 0.22, 0.8, 0.725, 0.735),
    full('w', -2.303, -2.298, 0.155, 0.6, 0.75),
    // The rear bumper cover with its rub strip, the pan and the GT's twin tailpipes, one each side
    full('p', -2.365, -2.26, 0.6, 0.22, 0.52), sym('p', -2.34, -2.2, 0.6, 0.86, 0.22, 0.52),
    full('k', -2.37, -2.365, 0.6, 0.37, 0.41), sym('k', -2.345, -2.34, 0.6, 0.84, 0.37, 0.41),
    full('k', -2.32, -2.18, 0.76, 0.18, 0.22), sym('c', -2.38, -2.24, 0.5, 0.58, 0.2, 0.26),
    // Black mirrors on the door corners
    sym('k', 0.4, 0.54, 0.9, 0.98, 0.86, 0.97), sym('k', 0.44, 0.52, 0.76, 0.9, 0.86, 0.92),
    // The greenhouse: the windshield raked well back in steps with black frames, the door glass, the roof, the black
    // B-pillar and the fixed quarter window
    full('g', -0.85, 0.6, 0.76, 0.86, 0.98), full('g', -0.85, 0.38, 0.72, 0.98, 1.1), full('g', -0.85, 0.16, 0.68, 1.1, 1.2),
    full('g', -0.85, -0.02, 0.64, 1.2, 1.28), full('r', -0.95, 0.02, 0.62, 1.28, 1.323),
    sym('rk', 0.52, 0.6, 0.745, 0.765, 0.86, 0.98), sym('rk', 0.3, 0.38, 0.705, 0.725, 0.98, 1.1), sym('rk', 0.08, 0.16, 0.665, 0.685, 1.1, 1.2),
    sym('rk', -0.1, -0.02, 0.625, 0.645, 1.2, 1.28),
    sym('rk', -0.6, -0.54, 0.755, 0.765, 0.86, 0.98), sym('rk', -0.6, -0.54, 0.715, 0.725, 0.98, 1.1), sym('rk', -0.6, -0.54, 0.675, 0.685, 1.1, 1.2),
    full('g', -1.3, -0.85, 0.76, 0.88, 1.0), full('g', -1.1, -0.85, 0.72, 1.0, 1.12),
    // The broad sail panels and the long hatch glass between them, sloping nearly flat to the spoiler
    sym('r', -2.14, -1.3, 0.6, 0.78, 0.9, 1.03), sym('r', -1.72, -1.1, 0.6, 0.74, 1.03, 1.15), sym('r', -1.34, -0.95, 0.6, 0.7, 1.15, 1.28),
    full('g', -2.12, -1.68, 0.6, 0.92, 1.03), full('g', -1.72, -1.3, 0.6, 1.03, 1.15), full('g', -1.34, -0.92, 0.6, 1.15, 1.28),
    // The GT's spoiler across the hatch's tail on two stands
    sym('s', -2.24, -2.16, 0.55, 0.62, 0.95, 1.0), full('s', -2.3, -2.1, 0.74, 1.0, 1.035))},
  // The 1987 dash: a squared-off binnacle with the 140 mph speedometer and tach, the four-spoke GT wheel, a short hood
  ix: {dash: '#1a1a1c', trim: '#262628', hoodY: 0.64, wheel: 4, cluster: 'box', bulge: false},
  // The smooth body: a crisp, square-shouldered wedge, the hood falling to a low closed nose, the body-colored bumpers
  // and skirts part of the body, the greenhouse narrowing to a nearly flat hatch with broad sail panels and a short tail.
  // Lamps, the louvered tail lamps, rub strips, the skirt scoops, seams and the black window frames are patches; the
  // air dam's lip, the mirrors, the spoiler and the tailpipes are parts; the turbine-style alloys
  smooth: {
    W: 0.8775, nose: [1.75, 2.195, 2.7], tail: [-2.12, -2.365, 3.2], arch: [0.37, 0.3], track: 0.72, bulge: 0.02,
    zs: [[-2.365, 0.72], [-2.34, 0.88], [-2.3, 0.94], [-2.15, 0.95], [-1.7, 0.925], [-1.0, 0.895], [0.0, 0.875], [0.55, 0.86], [0.75, 0.83],
      [1.0, 0.79], [1.4, 0.75], [1.8, 0.71], [2.05, 0.67], [2.14, 0.64], [2.195, 0.56]],                  // the shoulder: tail, belt, hood
    cr: [[-2.365, 0], [-2.25, 0.008], [-2.12, 0], [0.6, 0], [0.75, 0.018], [1.9, 0.015], [2.195, 0]],     // crown of the hood
    zb: [[-2.365, 0.3], [-2.3, 0.22], [-1.9, 0.21], [1.9, 0.21], [2.1, 0.215], [2.195, 0.23]],
    rt: [[-2.365, 0.06], [-1.9, 0.05], [0.6, 0.045], [2.195, 0.06]], rb: 0.05,
    gh: {
      zr: [[-2.16, 0.93], [-2.1, 0.955], [-1.7, 1.04], [-1.3, 1.15], [-1.0, 1.25], [-0.8, 1.3], [-0.45, 1.323], [-0.05, 1.315], [0.08, 1.28],
        [0.26, 1.18], [0.45, 1.02], [0.62, 0.86]],                                                         // the greenhouse's top line
      Wb: [[-2.16, 0.7], [-1.6, 0.76], [-0.6, 0.77], [0.3, 0.76], [0.62, 0.74]], Wt: [[-2.16, 0.55], [-1.3, 0.6], [-0.5, 0.63], [0.0, 0.63], [0.62, 0.6]],
      ws: [0.03, 0.0], rw: [-0.93, -0.96], side: [0.56, -1.32, 0.9, 0.88], pillars: [[-0.6, -0.54, 'trim']], edge: 3},
    decals: [
      ['side', -0.895, 0.895, 0.4, 0.44, 'trim', {off: 0.005}], ['side', 1.66, 2.1, 0.37, 0.41, 'trim', {off: 0.005}],
      ['side', -2.3, -1.66, 0.37, 0.41, 'trim', {off: 0.005}],                                            // the rub strips
      ['side', 0.53, 0.536, 0.3, 0.84, 'seam'], ['side', -0.73, -0.724, 0.3, 0.86, 'seam'],               // door shut lines
      ['side', -0.62, -0.5, 0.76, 0.785, 'trim', {off: 0.004}],                                           // the door handle
      ['side', -0.89, -0.66, 0.38, 0.52, 'trim', {off: 0.004}], ['side', -0.88, -0.67, 0.42, 0.435, 'paint', {off: 0.006}],
      ['side', -0.88, -0.67, 0.465, 0.48, 'paint', {off: 0.006}],                                         // the skirt scoops
      ['side', 1.92, 2.04, 0.54, 0.635, 'amber'],                                                         // corner lamps wrapping round
      ['nose', 0.36, 0.62, 0.54, 0.635, 'lens', {lens: 1}], ['nose', 0.62, 0.84, 0.54, 0.635, 'lens', {lens: 1}],   // the flush headlamps
      ['nose', 0.84, 0.98, 0.54, 0.635, 'amber'], ['nose', -0.05, 0.05, 0.57, 0.6, 'chrome', {off: 0.004}],   // corner lamps, the badge
      ['nose', -0.36, 0.36, 0.25, 0.33, 'trim'], ['nose', 0.44, 0.62, 0.26, 0.32, 'clear', {off: 0.004}],   // the intake, fog lamps
      ['nose', -0.9, 0.9, 0.37, 0.41, 'trim', {off: 0.005}], ['nose', -0.9, 0.9, 0.5, 0.505, 'seam'],      // rub strip, the bumper's top edge
      ['tail', 0.19, 0.83, 0.58, 0.8, 'dred'], ['tail', 0.22, 0.8, 0.6, 0.78, 'red', {off: 0.004}],
      ['tail', 0.22, 0.8, 0.645, 0.655, 'trim', {off: 0.006}], ['tail', 0.22, 0.8, 0.725, 0.735, 'trim', {off: 0.006}],   // the louvered tail lamps
      ['tail', -0.155, 0.155, 0.6, 0.75, 'plate'], ['tail', -0.9, 0.9, 0.37, 0.41, 'trim', {off: 0.005}],   // plate, rub strip
      ['tail', -0.9, 0.9, 0.52, 0.525, 'seam'],
      ['top', 0.66, 2.05, 0.76, 0.766, 'seam'], ['top', 0.56, 0.66, -0.74, 0.74, 'trim']],                // hood shut lines, the cowl
    parts: [
      ['round', 2.06, 2.17, -0.62, 0.62, 0.18, 0.22, 'trim', {rr: 0.01}],                                    // the air dam's lip
      ['round', 0.4, 0.54, 0.9, 0.98, 0.85, 0.96, 'trim', {rr: 0.03}], ['box', 0.44, 0.52, 0.74, 0.9, 0.84, 0.92, 'trim'],   // the mirrors and their stalks
      ['round', -2.3, -2.1, -0.74, 0.74, 1.0, 1.035, 'paint', {rr: 0.015}],                                // the spoiler, on two stands
      ['round', -2.24, -2.16, 0.55, 0.62, 0.93, 1.005, 'paint', {rr: 0.01}],
      ['cyl', -2.38, -2.24, 0.5, 0.58, 0.2, 0.26, 'chrome', {axis: 'u'}]],                                 // the tailpipes
    wheel: {style: 'alloy', spokes: 10, hub: '#a9aaa6'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.fox87.cab3d = {parts: CARS.fox87.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.85, 0.6, -0.76, 0.76, 0.86, 1.28]])};
