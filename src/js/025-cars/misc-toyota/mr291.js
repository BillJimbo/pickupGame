// The 1991 MR2 Turbo (the second-generation SW20, 1989-1999; US cars from 1991): the 3S-GTE 2.0 turbo four mounted
// behind the seats (200 hp at 6,000 rpm, 271 Nm at 3,200 rpm), the E153 five-speed and a 4.285 final drive, 1,250 kg
// with 44 % on the front wheels. Its size: 4.17 m long, 1.695 m wide, 1.24 m high, 2.40 m between the axles, a 1.47 m
// front and 1.45 m rear track, 205/55ZR15 tires in front and 225/50ZR15 behind (about 0.30 m rolling radius). A low wedge: pop-up headlamps in the
// front corners of the short hood, parking and turn lamps wrapping round the bumper, a raked windshield under T-tops,
// big door glass, the engine's air intakes in the rear quarters behind the doors, an upright rear window between
// sail panels that run back over the engine lid, the Turbo's vented lid, the tall rear wing and a band of tail lamps.
CARS.mr291 = rosterCar('mr291', {
  short: 'MR2 Turbo', year: 1991, drive: 'rear', mid: true, mass: 1250, r: 0.31, fd: 4.285, gears: [3.23, 1.913, 1.258, 0.918, 0.731], rev: 3.545,
  hp: 200, hpRpm: 6000, peakTq: 271, tqPeak: 3200, idle: 800, redline: 7000, gaugeMax: 8000, wb: 2.4, front: 0.42, cyl: 4, inertia: 5,
  grip: [0.99, 0.99], eyeH: 1.0, paint: '#e8e4da', lowFrac: 0.7,
  stockTurbo: true, boostPsi: 11, spoolLo: 2600, spoolHi: 3800, offBoost: 0.6, bovStock: true,
  engine: '3S-GTE 2.0 turbo: 200 hp at 6,000 rpm, 271 Nm at 3,200 rpm', note: 'Mid-engined. Lift mid-corner and the tail comes round',
  blurb: 'A 1991 MR2 Turbo: the engine sits behind you, and it will bite if you lift off in a corner.',
  dims: {len: 4.17, wid: 1.695, hgt: 1.24},
  shape: {track: 0.73, tw: 0.1, hub: '#c4c6c4', axles: [-1.2, 1.2], parts: parts(
    // The bumper (a middle, two corners and the ends wrapping back to the wheels) with the slot intake across it and the
    // black lip under it, the clear parking and amber turn lamps wrapping round its corners, the fog lamps, the markers
    [['p', 2.0, 2.11, -0.42, 0.42, 0.2, 0.44]], sym('p', 1.94, 2.08, 0.42, 0.68, 0.2, 0.44), sym('p', 1.72, 1.99, 0.68, 0.8475, 0.22, 0.44),
    full('k', 2.105, 2.116, 0.4, 0.3, 0.355), full('k', 1.9, 2.08, 0.72, 0.15, 0.2),
    sym('hl', 2.07, 2.086, 0.44, 0.58, 0.38, 0.43), sym('am', 1.99, 2.078, 0.58, 0.78, 0.38, 0.43), sym('am', 1.8, 1.92, 0.8475, 0.854, 0.38, 0.43),
    sym('hlt', 2.07, 2.09, 0.46, 0.58, 0.24, 0.3),
    // The low nose over the bumper with the badge, the fender fronts and the short hood rising to the black cowl between
    // the fenders; the pop-up headlamps lying closed in its front corners
    nose(1.82, 2.06, 0.82, 0.44, 0.52, 0.4), full('c', 2.055, 2.066, 0.04, 0.465, 0.5),
    full('p', 1.57, 1.82, 0.8475, 0.22, 0.58),
    full('p', 1.2, 1.57, 0.6, 0.4, 0.63), sym('p', 1.2, 1.42, 0.6, 0.8475, 0.65, 0.67), sym('p', 1.42, 1.57, 0.76, 0.8475, 0.65, 0.67),
    sym('pu', 1.42, 1.8, 0.4, 0.76, 0.6, 0.65),
    full('p', 0.83, 1.2, 0.8475, 0.65, 0.72), full('p', 0.62, 0.83, 0.8475, 0.22, 0.78), full('k', 0.55, 0.66, 0.74, 0.78, 0.81),
    full('k', 0.86, 1.54, 0.6, 0.2, 0.62),                                                                // the wheel wells
    sym('p', 0.83, 1.57, 0.82, 0.8475, 0.62, 0.65),                                                       // the arch lips
    // The doors and the sills below them, the engine's air intakes in the rear quarters, the quarters over the back
    // wheels and the tail; the markers, door handles and body-color mirrors
    full('p', -0.83, 0.62, 0.8475, 0.24, 0.82), sym('p', -0.83, 0.83, 0.79, 0.845, 0.18, 0.24),
    sym('k', -0.82, -0.6, 0.8475, 0.853, 0.5, 0.76), sym('p', -0.62, -0.58, 0.8475, 0.856, 0.48, 0.78), sym('k', -0.82, -0.62, 0.853, 0.857, 0.58, 0.6),
    full('p', -1.57, -0.83, 0.8475, 0.65, 0.88), full('k', -1.54, -0.86, 0.6, 0.2, 0.62), sym('p', -1.57, -0.83, 0.82, 0.8475, 0.62, 0.65),
    full('p', -2.05, -1.57, 0.8475, 0.24, 0.9), full('p', -2.03, -1.6, 0.8, 0.9, 0.93),
    sym('ks', -0.5, -0.38, 0.8475, 0.854, 0.7, 0.73),
    sym('p', 0.4, 0.55, 0.8475, 0.97, 0.84, 0.93), sym('k', 0.45, 0.5, 0.74, 0.8475, 0.83, 0.87),
    // The greenhouse, narrower than the body: the raked windshield in steps, the big door glass, the roof with its two
    // T-top glass panels either side of the bar, the black drip trim; the upright rear window behind the cabin
    full('g', -0.8, 0.56, 0.74, 0.8, 0.92), full('g', -0.8, 0.32, 0.71, 0.92, 1.04), full('g', -0.8, 0.08, 0.68, 1.04, 1.17),
    full('r', -0.85, -0.02, 0.64, 1.17, 1.24), sym('rg', -0.7, -0.1, 0.12, 0.56, 1.24, 1.245), sym('rk', -0.85, -0.02, 0.64, 0.652, 1.155, 1.175),
    sym('rk', -0.8, -0.74, 0.745, 0.755, 0.8, 0.92), sym('rk', -0.8, -0.74, 0.715, 0.725, 0.92, 1.04), sym('rk', -0.8, -0.74, 0.685, 0.695, 1.04, 1.17),
    full('g', -0.9, -0.85, 0.54, 0.9, 1.16),
    // The sail panels running back from the roof over the engine lid, stepping down; the lid between them with the
    // Turbo's raised vent and its louvers, and the trunk lid behind
    sym('r', -1.1, -0.8, 0.56, 0.74, 0.88, 1.14), sym('r', -1.35, -1.1, 0.6, 0.77, 0.88, 1.03), sym('r', -1.6, -1.35, 0.64, 0.8, 0.88, 0.95),
    full('p', -1.6, -0.9, 0.62, 0.86, 0.9), full('p', -1.5, -1.05, 0.32, 0.9, 0.925), sym('k', -1.45, -1.1, 0.08, 0.28, 0.925, 0.93),
    // The tall wing on two stands
    full('s', -2.06, -1.86, 0.72, 1.02, 1.05), sym('s', -1.98, -1.9, 0.45, 0.53, 0.93, 1.02),
    // The tail: the band of lamps (red outboard and wrapping round the corners, white reversing lamps inboard and a dark
    // red garnish between), the bumper with the plate in its middle, the black valance below, twin tailpipes on the left
    sym('tl', -2.062, -2.05, 0.48, 0.82, 0.62, 0.8), sym('tl', -2.0, -1.88, 0.8475, 0.854, 0.64, 0.78),
    sym('w', -2.064, -2.05, 0.36, 0.48, 0.64, 0.74), full('tr', -2.058, -2.05, 0.36, 0.62, 0.8),
    [['p', -2.06, -1.96, -0.45, 0.45, 0.22, 0.52]], sym('p', -2.055, -1.94, 0.45, 0.7, 0.22, 0.52), sym('p', -2.0, -1.75, 0.7, 0.8475, 0.24, 0.52),
    full('w', -2.066, -2.06, 0.16, 0.3, 0.45), full('k', -2.04, -1.92, 0.7, 0.17, 0.22),
    [['c', -2.07, -1.95, -0.62, -0.54, 0.19, 0.25], ['c', -2.07, -1.95, -0.52, -0.44, 0.19, 0.25]],
    sym('tl', -1.95, -1.85, 0.8475, 0.854, 0.44, 0.48))},                                                   // rear side markers
  ix: {dash: '#1e1e21', trim: '#28282c', hoodY: 0.675, popups: true, wheel: 3, cluster: 'pod', mid: true, wrap: true},
  // The smooth body: a low wedge, the nose dropping to the bumper, the short hood dipping between the front fenders and
  // rising to the cowl, a belt that climbs gently to a high, short tail. The greenhouse: a raked windshield, the roof
  // with its T-top glass, big side glass, and an upright back with the rear window between the sail panels (parts) that
  // run back over the engine lid. Pop-up headlamps; the intakes, lamps, louvers and shut lines are patches; mirrors, the
  // lip, the lid's vent, the wing and the tailpipes are parts; alloy wheels.
  smooth: {
    W: 0.8475, nose: [1.7, 2.11, 2.6], tail: [-1.85, -2.066, 3.5], arch: [0.36, 0.3], bulge: 0.04, liner: {z: [0.24, 0.585]},   // (the liners kept under the low hood)
    zs: [[-2.066, 0.84], [-2.02, 0.91], [-1.9, 0.93], [-1.6, 0.92], [-1.2, 0.895], [-0.85, 0.875], [-0.3, 0.83], [0.4, 0.815], [0.62, 0.79],
      [0.85, 0.735], [1.2, 0.675], [1.5, 0.625], [1.8, 0.565], [1.98, 0.525], [2.06, 0.48], [2.11, 0.42]],
    cr: [[-2.066, 0], [-1.95, 0.01], [-1.65, 0.01], [-1.55, 0], [0.62, 0], [0.8, -0.015], [1.7, -0.015], [2.05, 0]],
    zb: [[-2.066, 0.3], [-2.02, 0.22], [-1.8, 0.2], [-1.5, 0.18], [1.5, 0.18], [1.95, 0.19], [2.08, 0.2], [2.11, 0.27]],
    rt: [[-2.066, 0.07], [-1.6, 0.06], [-1.0, 0.045], [0.6, 0.045], [1.0, 0.07], [2.11, 0.08]], rb: 0.05,
    gh: {
      zr: [[-0.92, 1.18], [-0.8, 1.22], [-0.5, 1.24], [-0.2, 1.235], [-0.05, 1.2], [0.15, 1.1], [0.35, 0.98], [0.52, 0.87], [0.64, 0.775]],
      Wb: [[-0.92, 0.7], [-0.4, 0.76], [0.3, 0.76], [0.64, 0.7]],
      Wt: [[-0.92, 0.56], [-0.4, 0.62], [0.2, 0.62], [0.64, 0.56]],
      ws: [-0.1, -0.13], side: [0.58, -0.84, 0.5, 0.84], roofGlass: [-0.7, -0.14, 1], back: {win: [0.96, 1.14], inset: 0.08}, seal: 0.03},
    decals: [
      ['nose', -0.4, 0.4, 0.3, 0.355, 'trim'], ['nose', -0.04, 0.04, 0.465, 0.5, 'chrome', {off: 0.005}],             // the slot intake, the badge
      ['nose', 0.44, 0.58, 0.38, 0.43, 'clear', {off: 0.005}], ['nose', 0.58, 0.95, 0.38, 0.43, 'amber', {off: 0.005}],   // parking and turn lamps
      ['nose', 0.46, 0.58, 0.24, 0.3, 'lens', {lens: 1, off: 0.005}],                                                 // fog lamps
      ['side', 1.8, 1.92, 0.38, 0.43, 'amber'], ['side', -1.95, -1.85, 0.44, 0.48, 'red'],                            // side markers
      ['side', -0.82, -0.6, 0.5, 0.76, 'trim'], ['side', -0.82, -0.62, 0.58, 0.6, 'seam', {off: 0.004}],               // the side intakes
      ['side', 0.6, 0.608, 0.24, 0.78, 'seam'], ['side', -0.58, -0.572, 0.24, 0.82, 'seam'], ['side', -0.58, 0.6, 0.24, 0.246, 'seam'],   // the door
      ['side', -0.5, -0.38, 0.7, 0.73, 'trim', {off: 0.004}],                                                         // door handles
      ['top', 0.68, 1.4, 0.4, 0.407, 'seam'], ['top', 0.56, 0.68, -0.74, 0.74, 'trim'],                                // hood shut lines, the cowl
      ['top', -1.6, -0.95, 0.58, 0.587, 'seam'], ['top', -1.45, -1.1, 0.08, 0.28, 'trim', {off: 0.02}],                // engine lid and its louvers
      ['top', -2.0, -1.62, -0.76, -0.75, 'seam'], ['top', -1.625, -1.618, -0.76, 0.76, 'seam'],                        // the trunk lid
      ['tail', 0.48, 0.92, 0.62, 0.8, 'red'], ['tail', 0.36, 0.48, 0.64, 0.74, 'clear'], ['tail', -0.36, 0.36, 0.62, 0.8, 'dred'],
      ['tail', -0.16, 0.16, 0.3, 0.45, 'plate', {off: 0.005}], ['tail', -1.0, 1.0, 0.52, 0.527, 'seam']],
    popups: {u: [1.42, 1.82], vIn: 0.4, front: 1.8, rise: 0.14, vMid: 0.58, lenses: 2},
    parts: [
      ['round', 1.9, 2.08, -0.72, 0.72, 0.15, 0.2, 'trim', {rr: 0.02}],                                              // the front lip
      ['round', 0.4, 0.55, 0.82, 0.97, 0.84, 0.93, 'paint', {rr: 0.03}], ['box', 0.45, 0.5, 0.74, 0.84, 0.83, 0.87, 'trim'],   // the mirrors
      ['round', -1.62, -0.86, 0.56, 0.78, 0.86, 0.94, 'paint', {rr: 0.03, zf: 1.17}],                                // the sail panels
      ['round', -1.5, -1.05, -0.32, 0.32, 0.88, 0.925, 'paint', {rr: 0.02}],                                         // the engine lid's raised vent
      ['round', -2.06, -1.86, -0.72, 0.72, 1.02, 1.05, 'paint', {rr: 0.012}], ['round', -1.98, -1.9, 0.45, 0.53, 0.92, 1.025, 'paint', {rr: 0.015}],   // the wing
      ['round', -2.04, -1.92, -0.7, 0.7, 0.17, 0.22, 'trim', {rr: 0.015}],                                          // the rear valance
      ['cyl', -2.07, -1.95, -0.62, -0.54, 0.19, 0.25, 'chrome', {axis: 'u'}], ['cyl', -2.07, -1.95, -0.52, -0.44, 0.19, 0.25, 'chrome', {axis: 'u'}]],   // twin tailpipes
    wheel: {style: 'alloy', spokes: 5, hub: '#c4c6c4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.mr291.cab3d = {parts: CARS.mr291.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.8, 0.56, -0.74, 0.74, 0.8, 1.17]])};
