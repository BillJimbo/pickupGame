// The 1994 Supra Turbo (the fourth-generation A80, JZA80, 1993-2002): the 2JZ-GTE 3.0 straight six with sequential twin
// turbos (320 hp at 5,600 rpm, 427 Nm at 4,000 rpm in US trim), the Getrag V160 six-speed, 1,570 kg. Its size: 4.515 m
// long, 1.81 m wide, 1.275 m high, 2.55 m between the axles, a 1.52 m track, 235/45ZR17 tires in front and 255/40ZR17
// behind on five-spoke alloys. A long, rounded nose with the big mouth in the bumper and the clusters of round lamps
// swept back on its corners, fenders swelling over the wheels, a raked windshield under a low bubble of a roof, a big
// liftback glass falling to a short, high tail, four round tail lamps in a black band, and the hoop wing on tall stands.
CARS.supra4 = rosterCar('supra4', {
  short: 'Supra Turbo (A80)', year: 1994, drive: 'rear', mass: 1570, r: 0.33, fd: 3.27, gears: [3.827, 2.36, 1.685, 1.312, 1.0, 0.793], rev: 3.28,
  hp: 320, hpRpm: 5600, peakTq: 427, tqPeak: 4000, idle: 700, redline: 6800, gaugeMax: 8000, wb: 2.55, front: 0.53, cyl: 6, inertia: 4,
  grip: [1.11, 1.11], eyeH: 1.02, paint: '#d8d3c6', gate: 'l6', lowFrac: 0.7,
  stockTurbo: true, twinTurbo: true, boostPsi: 12, spoolLo: 2200, spoolHi: 3500, offBoost: 0.58, bovStock: true,
  engine: '2JZ-GTE 3.0 twin turbo straight six: 320 hp at 5,600 rpm, 427 Nm at 4,000 rpm', note: 'The legend. Six speeds and a block that takes any boost you give it',
  blurb: 'A 1994 Supra Turbo with the 2JZ and the Getrag six-speed. The big wing comes standard.',
  dims: {len: 4.515, wid: 1.81, hgt: 1.275},
  shape: {track: 0.761, tw: 0.12, hub: '#c4c6c4', axles: [-1.275, 1.275], parts: parts(
    // The headlamps first (the light spots come from them): the clusters of round lamps lying on the nose's corners
    sym('hlt', 1.9, 2.235, 0.46, 0.84, 0.565, 0.625),
    // The rounded bumper (a middle, two corners and the ends wrapping back to the wheels), the big black mouth in its
    // middle, the lip under it, the amber turn lamps and round fog lamps in its corners and the side markers
    [['p', 2.2, 2.302, -0.5, 0.5, 0.2, 0.5]], sym('p', 2.12, 2.27, 0.5, 0.76, 0.2, 0.52), sym('p', 1.88, 2.18, 0.76, 0.905, 0.22, 0.54),
    full('k', 2.298, 2.312, 0.48, 0.225, 0.42), full('k', 2.304, 2.315, 0.42, 0.305, 0.325),
    full('k', 2.08, 2.28, 0.78, 0.15, 0.2),
    sym('am', 2.255, 2.276, 0.56, 0.74, 0.42, 0.48), sym('hl', 2.25, 2.272, 0.58, 0.68, 0.28, 0.37), sym('am', 1.95, 2.08, 0.905, 0.911, 0.42, 0.47),
    // The nose over the mouth with the badge, its corners lower under the lamps; the fender fronts and the hood rising in
    // steps to the black cowl between the swelling fenders
    [['p', 1.9, 2.29, -0.46, 0.46, 0.5, 0.6]], sym('p', 1.9, 2.24, 0.46, 0.86, 0.5, 0.565),
    full('c', 2.28, 2.296, 0.045, 0.52, 0.565),
    full('p', 1.645, 1.9, 0.905, 0.22, 0.65),
    full('p', 1.25, 1.645, 0.62, 0.65, 0.7), full('p', 0.92, 1.25, 0.905, 0.7, 0.76), full('p', 0.72, 0.92, 0.905, 0.22, 0.8),
    sym('p', 1.2, 1.7, 0.62, 0.905, 0.7, 0.725), sym('p', 0.92, 1.25, 0.72, 0.905, 0.7, 0.78),
    full('k', 0.62, 0.78, 0.8, 0.8, 0.835),
    full('k', 0.93, 1.62, 0.62, 0.2, 0.69),                                                                // the wheel wells
    sym('p', 0.905, 1.645, 0.87, 0.905, 0.66, 0.7),                                                       // the arch lips
    // The long doors with the skirts below, the broad rear quarters over the back wheels and the high tail behind them
    full('p', -0.905, 0.72, 0.905, 0.25, 0.82), sym('p', -0.905, 0.905, 0.84, 0.9, 0.18, 0.25),
    full('p', -0.905, -0.3, 0.905, 0.82, 0.86),
    full('p', -1.645, -0.905, 0.905, 0.7, 0.9), full('k', -1.62, -0.93, 0.62, 0.2, 0.69), sym('p', -1.645, -0.905, 0.87, 0.905, 0.66, 0.7),
    full('p', -2.15, -1.645, 0.905, 0.55, 0.95), full('p', -2.1, -1.645, 0.905, 0.22, 0.55),
    // Door handles, and the body-color mirrors on short stalks
    sym('ks', -0.45, -0.33, 0.905, 0.911, 0.7, 0.73),
    sym('p', 0.5, 0.66, 0.905, 1.03, 0.86, 0.96), sym('k', 0.56, 0.62, 0.8, 0.905, 0.85, 0.89),
    // The greenhouse, narrower than the body: the raked windshield in steps, the frameless door glass and a small quarter
    // window behind the black B-pillar, the low roof with its crown; then the big liftback glass between the sail panels
    full('g', -0.9, 0.66, 0.78, 0.83, 0.96), full('g', -0.9, 0.4, 0.74, 0.96, 1.09), full('g', -0.9, 0.12, 0.7, 1.09, 1.22),
    full('r', -0.85, 0.06, 0.64, 1.22, 1.265), full('r', -0.72, -0.08, 0.46, 1.265, 1.275), sym('rk', -0.85, 0.06, 0.64, 0.652, 1.205, 1.225),
    sym('rk', -0.5, -0.44, 0.775, 0.785, 0.83, 0.96), sym('rk', -0.5, -0.44, 0.735, 0.745, 0.96, 1.09), sym('rk', -0.5, -0.44, 0.695, 0.705, 1.09, 1.22),
    full('g', -1.15, -0.9, 0.66, 0.86, 1.19), full('g', -1.45, -1.15, 0.62, 0.88, 1.1), full('g', -1.78, -1.45, 0.58, 0.9, 1.01),
    sym('r', -1.15, -0.9, 0.66, 0.76, 0.86, 1.08), sym('r', -1.45, -1.15, 0.62, 0.8, 0.88, 1.04), sym('r', -1.78, -1.45, 0.58, 0.84, 0.9, 0.99),
    // The tail: the four round lamps in a black band (white reversing lamps in the inner pair), the big rounded bumper
    // with the plate in its middle, the black diffuser under it and the single big tailpipe on the right
    sym('k', -2.156, -2.15, 0.3, 0.86, 0.68, 0.88),
    sym('tl', -2.164, -2.15, 0.63, 0.81, 0.7, 0.86), sym('tl', -2.164, -2.15, 0.38, 0.56, 0.7, 0.86), sym('w', -2.168, -2.164, 0.43, 0.51, 0.74, 0.82),
    [['p', -2.2, -2.08, -0.55, 0.55, 0.22, 0.62]], sym('p', -2.185, -2.06, 0.55, 0.8, 0.22, 0.62), sym('p', -2.12, -1.88, 0.8, 0.905, 0.24, 0.6),
    full('w', -2.206, -2.2, 0.16, 0.38, 0.53), full('k', -2.17, -2.04, 0.72, 0.16, 0.22),
    [['c', -2.21, -2.06, 0.44, 0.56, 0.17, 0.27]],
    sym('tl', -2.05, -1.95, 0.905, 0.911, 0.44, 0.49),                                                     // rear side markers
    // The hoop wing on its tall stands, the high-mounted brake lamp in its trailing edge
    full('s', -2.2, -1.96, 0.84, 1.08, 1.12), sym('s', -2.12, -1.98, 0.76, 0.86, 0.95, 1.08), full('tl', -2.204, -2.2, 0.18, 1.09, 1.11))},
  ix: {dash: '#18181b', trim: '#25252a', hoodY: 0.655, wheel: 4, cluster: 'pod', wrap: true},
  // The smooth body: a long, rounded nose, the hood rising between swelling fenders to the cowl, a belt that climbs to
  // broad rear haunches and a high, rounded tail. The greenhouse: a raked windshield, the low bubble roof, the big liftback
  // glass between the sail panels, frameless door glass and a small quarter window behind the black B-pillar. The lamps,
  // the mouth and the shut lines are patches; the round tail lamps, the mirrors, the lip, the hoop wing and the tailpipe
  // are parts; five-spoke alloys.
  smooth: {
    W: 0.905, nose: [1.85, 2.315, 3.0], tail: [-1.9, -2.205, 3.0], arch: [0.38, 0.32], bulge: 0.05, liner: {z: [0.26, 0.62]},   // (the liners kept under the low hood)
    zs: [[-2.205, 0.9], [-2.16, 0.94], [-2.0, 0.955], [-1.7, 0.945], [-1.3, 0.92], [-0.9, 0.885], [-0.3, 0.84], [0.5, 0.82], [0.72, 0.8],
      [0.95, 0.765], [1.25, 0.715], [1.6, 0.67], [1.9, 0.625], [2.1, 0.595], [2.25, 0.53], [2.315, 0.42]],
    cr: [[-2.205, 0], [-2.1, 0.01], [-1.85, 0.01], [-1.75, 0], [0.72, 0], [0.85, -0.012], [1.8, -0.012], [2.2, 0]],
    zb: [[-2.205, 0.3], [-2.16, 0.215], [-1.9, 0.18], [-1.5, 0.175], [1.5, 0.175], [2.1, 0.16], [2.25, 0.175], [2.315, 0.28]],
    rt: [[-2.205, 0.08], [-1.8, 0.08], [-1.2, 0.06], [0.7, 0.05], [1.2, 0.08], [2.315, 0.1]], rb: 0.06,
    gh: {
      zr: [[-1.86, 0.945], [-1.75, 0.99], [-1.45, 1.08], [-1.15, 1.17], [-0.9, 1.235], [-0.7, 1.262], [-0.4, 1.275], [-0.1, 1.265], [0.05, 1.235],
        [0.25, 1.14], [0.45, 1.03], [0.62, 0.92], [0.78, 0.78]],
      Wb: [[-1.86, 0.62], [-1.4, 0.72], [-0.9, 0.79], [0.4, 0.8], [0.78, 0.74]],
      Wt: [[-1.86, 0.52], [-1.2, 0.6], [-0.6, 0.64], [0.0, 0.64], [0.78, 0.58]],
      ws: [-0.02, -0.05], rw: [-0.82, -0.85], side: [0.68, -1.15, 0.9, 0.9], pillars: [[-0.5, -0.44, 'trim']], seal: 0.03},
    decals: [
      ['nose', 0.4, 1.05, 0.45, 0.56, 'glass', {off: 0.006}],                                                       // the headlamp clusters' dark covers
      ['nose', 0.5, 0.64, 0.47, 0.54, 'lens', {lens: 1, off: 0.01}], ['nose', 0.72, 0.86, 0.47, 0.54, 'lens', {lens: 1, off: 0.01}],   // and their round lamps
      ['nose', -0.48, 0.48, 0.225, 0.42, 'trim'], ['nose', -0.42, 0.42, 0.305, 0.325, 'trim', {off: 0.005}],          // the mouth
      ['nose', -0.04, 0.04, 0.52, 0.565, 'chrome', {off: 0.005}],                                                     // the badge
      ['nose', 0.6, 0.8, 0.42, 0.48, 'amber'], ['nose', 0.62, 0.72, 0.28, 0.37, 'lens', {lens: 1, off: 0.005}],         // turn and fog lamps
      ['side', 1.95, 2.08, 0.42, 0.47, 'amber'], ['side', -2.05, -1.95, 0.44, 0.49, 'red'],                          // side markers
      ['side', 0.75, 0.758, 0.25, 0.79, 'seam'], ['side', -0.54, -0.532, 0.25, 0.85, 'seam'], ['side', -0.54, 0.75, 0.25, 0.256, 'seam'],   // the door
      ['side', -0.45, -0.33, 0.7, 0.73, 'trim', {off: 0.004}],                                                       // door handles
      ['top', 0.84, 1.72, 0.7, 0.707, 'seam'], ['top', 0.66, 0.8, -0.78, 0.78, 'trim'],                              // hood shut lines, the cowl
      ['tail', -0.86, 0.86, 0.68, 0.88, 'trim'], ['tail', -0.16, 0.16, 0.38, 0.53, 'plate', {off: 0.005}],           // the lamp band, the plate
      ['tail', -1.0, 1.0, 0.62, 0.628, 'seam']],
    parts: [
      ['round', 2.06, 2.28, -0.78, 0.78, 0.15, 0.2, 'trim', {rr: 0.02}],                                              // the front lip
      ['round', 0.5, 0.66, 0.88, 1.03, 0.86, 0.96, 'paint', {rr: 0.035}], ['box', 0.56, 0.62, 0.8, 0.9, 0.85, 0.89, 'trim'],   // the mirrors
      ['cyl', -2.152, -2.13, 0.63, 0.79, 0.7, 0.86, 'red', {axis: 'u'}], ['cyl', -2.192, -2.17, 0.4, 0.56, 0.7, 0.86, 'red', {axis: 'u'}],   // round tail lamps
      ['cyl', -2.196, -2.19, 0.44, 0.52, 0.74, 0.82, 'clear', {axis: 'u'}],                                           // reversing lamps
      ['round', -2.21, -1.96, -0.84, 0.84, 1.08, 1.12, 'paint', {rr: 0.015}],                                         // the wing
      ['round', -2.12, -1.98, 0.76, 0.84, 0.93, 1.09, 'paint', {rr: 0.02}],                                           // its stands
      ['box', -2.214, -2.205, -0.18, 0.18, 1.09, 1.11, 'red'],                                                       // the high brake lamp
      ['round', -2.17, -2.04, -0.72, 0.72, 0.16, 0.22, 'trim', {rr: 0.015}],                                         // the diffuser
      ['cyl', -2.21, -2.06, 0.44, 0.56, 0.17, 0.27, 'chrome', {axis: 'u', one: 1}]],                                 // the tailpipe
    wheel: {style: 'alloy', spokes: 5, hub: '#c4c6c4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.supra4.cab3d = {parts: CARS.supra4.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.9, 0.64, -0.78, 0.78, 0.83, 1.22]])};
