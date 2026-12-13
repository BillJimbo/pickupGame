// The GM EV1 (sold through Saturn dealers, here filed under Chevrolet): an electric car with one fixed reduction gear
// and no clutch. See ELECTRIC below: no idle, no stalls, torque from standstill, regen, and an 80 mph governor.
// Its real size: 4.31 m long, 1.765 m wide, 1.283 m high, axles 2.51 m apart, a 1.48 m front and a much narrower 1.23 m
// rear track (the box model takes one track for both), 175/65R14 low-rolling-resistance tires on flat aero wheels, Cd
// 0.19. A low rounded nose with slim lamps at its corners, a long, very raked windshield, a bubble canopy peaking over the
// seats and a long rear window falling to a tail that narrows in plan, a red lamp bar right across it, the rear wheels
// hidden behind full skirts. No grille to speak of, no tailpipe, no door handles (a flush release with a keypad, and a remote).
CARS.ev1 = rosterCar('ev1', {
  short: 'EV1', year: 1997, drive: 'front', mass: 1350, r: 0.29, fd: 1, gears: [10.946], rev: 10.946, gate: 'ev',
  hp: 137, hpRpm: 7000, peakTq: 150, tqPeak: 7000, idle: 0, redline: 12900, gaugeMax: 14000, wb: 2.51, front: 0.6, cyl: 0, inertia: 6,
  grip: [0.9, 0.9], eyeH: 1.0, eyeHor: 0.44, paint: '#9aa7ad', frontDriveShare: 0.5, dragMul: 0.5, electric: true, idleTq: 0,
  battery: {kWh: 16.5, regenNm: 40},
  engine: 'AC induction motor: 137 hp, 150 Nm from 0 to 7,000 rpm, 16.5 kWh lead-acid battery', note: 'Silent, instant torque, one gear, no clutch. Governed to 80 mph',
  blurb: 'A 1997 GM EV1: a teardrop with covered rear wheels and a drag coefficient of 0.19. Leased, never sold, and nearly all crushed. This one escaped.',
  dims: {len: 4.31, wid: 1.765, hgt: 1.283},
  shape: {track: 0.71, tw: 0.0875, hub: '#c4c7c8', axles: [-1.255, 1.255], parts: parts(
    // The low nose: the air dam (a middle and two corners) with the small cooling slot and the black lip under it; above
    // it the rounded nose with the badge, the slim headlamps lying on its corners and the amber turn lamps outboard
    nose(1.96, 2.075, 0.72, 0.14, 0.36, 0.42), sym('p', 1.8, 1.98, 0.72, 0.8, 0.17, 0.36),
    full('k', 1.84, 2.06, 0.68, 0.11, 0.14), full('k', 2.075, 2.081, 0.38, 0.21, 0.29),
    nose(1.86, 2.04, 0.8, 0.36, 0.5, 0.4), full('c', 2.04, 2.046, 0.05, 0.41, 0.46),
    sym('hlt', 1.74, 2.02, 0.36, 0.76, 0.5, 0.525), sym('hl', 2.02, 2.04, 0.4, 0.64, 0.43, 0.5), sym('am', 1.98, 2.02, 0.64, 0.77, 0.43, 0.49),
    // The fenders ahead of and over the front wheels, the hood rising in long low steps to the black cowl; the open front
    // arch with its corners, the black well and the side marker
    sym('p', 1.55, 1.86, 0.72, 0.84, 0.17, 0.5), full('p', 1.55, 1.86, 0.72, 0.5, 0.56),
    full('p', 1.2, 1.55, 0.8825, 0.62, 0.67), full('p', 0.9, 1.2, 0.8825, 0.62, 0.74), full('p', 0.74, 0.9, 0.8825, 0.2, 0.78),
    full('k', 0.68, 0.78, 0.76, 0.78, 0.81),
    sym('p', 1.47, 1.55, 0.8, 0.86, 0.42, 0.62), sym('p', 0.9, 0.98, 0.8, 0.8825, 0.42, 0.62),
    full('k', 0.96, 1.54, 0.6, 0.2, 0.62), sym('am', 1.58, 1.66, 0.84, 0.846, 0.42, 0.45),
    // The long doors (no handles: a flush release and keypad, and a remote, opened them) and the sills; the quarters over the rear wheels,
    // the full skirts standing outside the tires and the wells behind them
    full('p', -0.8, 0.74, 0.87, 0.17, 0.84), sym('p', -0.8, 0.74, 0.83, 0.8825, 0.12, 0.22),
    full('p', -1.62, -0.8, 0.84, 0.62, 0.88), sym('p', -1.62, -0.88, 0.8, 0.855, 0.22, 0.62), full('k', -1.56, -0.95, 0.58, 0.2, 0.62),
    sym('p', -0.88, -0.8, 0.8, 0.855, 0.17, 0.62), sym('ks', -0.66, -0.56, 0.87, 0.876, 0.73, 0.76),
    // The tail narrowing behind the skirts, the deck under the rear window
    full('p', -2.0, -1.62, 0.8, 0.2, 0.9), full('p', -2.15, -2.0, 0.72, 0.22, 0.92), full('p', -2.2, -1.85, 0.62, 0.9, 0.94),
    // The red lamp bar right across the tail and round its corners, the plate under it on the tail panel, the black
    // bumper strip and valance below; no tailpipe on an electric car
    sym('tl', -2.21, -2.15, 0.06, 0.64, 0.76, 0.84), sym('tl', -2.12, -1.96, 0.72, 0.81, 0.76, 0.84), full('tr', -2.205, -2.15, 0.06, 0.76, 0.84),
    full('p', -2.21, -2.15, 0.64, 0.3, 0.76), full('w', -2.216, -2.21, 0.16, 0.44, 0.56),
    [['p', -2.235, -2.13, -0.4, 0.4, 0.22, 0.42]], sym('p', -2.22, -2.1, 0.4, 0.62, 0.22, 0.42),
    full('k', -2.22, -2.0, 0.6, 0.15, 0.22), full('k', -2.236, -2.226, 0.36, 0.33, 0.36),
    // Small body-color aero mirrors on short stalks
    sym('p', 0.46, 0.6, 0.84, 0.97, 0.86, 0.94), sym('k', 0.5, 0.56, 0.76, 0.84, 0.85, 0.89),
    // The canopy, pulled well in from the body: the long raked windshield in steps (its steps run back as the frameless
    // door glass, ending further forward as they rise), the short roof over the seats, a thin black pillar where the door
    // glass meets the fixed glass behind
    full('g', -1.05, 0.74, 0.77, 0.82, 0.95), full('g', -0.95, 0.44, 0.73, 0.95, 1.07), full('g', -0.85, 0.15, 0.67, 1.07, 1.18),
    full('g', -0.72, -0.1, 0.61, 1.18, 1.25),
    full('r', -0.78, -0.14, 0.56, 1.25, 1.283),
    sym('rk', -0.6, -0.55, 0.765, 0.775, 0.84, 0.95), sym('rk', -0.6, -0.55, 0.725, 0.735, 0.95, 1.07), sym('rk', -0.6, -0.55, 0.665, 0.675, 1.07, 1.18),
    sym('rk', -0.6, -0.55, 0.605, 0.615, 1.18, 1.25),
    // The long rear window falling to the tail between body-color sails
    full('g', -1.12, -0.78, 0.56, 0.88, 1.235), full('g', -1.45, -1.12, 0.53, 0.88, 1.14), full('g', -1.75, -1.45, 0.49, 0.9, 1.05),
    full('g', -2.0, -1.75, 0.45, 0.92, 0.975),
    sym('r', -1.12, -0.83, 0.54, 0.72, 0.88, 1.2), sym('r', -1.45, -1.12, 0.51, 0.76, 0.88, 1.11), sym('r', -1.75, -1.45, 0.47, 0.78, 0.9, 1.03),
    sym('r', -2.0, -1.75, 0.43, 0.74, 0.92, 0.96))},
  ix: {dash: '#202226', trim: '#2c2f34', hoodY: 0.66, wheel: 3, cluster: 'pod', wrap: true, digital: 'ev1'},
  // The smooth body: a teardrop in plan, the tail narrowing hard behind the skirted rear wheels; the low round nose
  // rising in one line through the hood and the very raked windshield to the canopy over the seats, then the long rear
  // window down to a short, high tail. The canopy is narrow and well in from the body's shoulders. Lamps, the lamp bar,
  // the slot, seams and the plate are patches; the skirts, the lip and the mirrors are parts; flat aero wheels.
  smooth: {
    W: 0.8825, nose: [1.2, 2.075, 2.3], tail: [-1.4, -2.235, 2.4], arch: [[0.34, 0.29], [0.34, 0.29]], track: 0.71,
    wv: [[-2.235, 0.82], [-1.8, 0.9], [-1.25, 0.95], [-0.6, 0.99], [0.0, 1], [2.075, 1]],
    zs: [[-2.235, 0.88], [-2.18, 0.93], [-2.0, 0.95], [-1.6, 0.9], [-1.1, 0.875], [-0.5, 0.85], [0.3, 0.83], [0.7, 0.8], [0.9, 0.765],
      [1.2, 0.715], [1.5, 0.665], [1.8, 0.585], [1.98, 0.51], [2.075, 0.4]],                                         // the shoulder: tail, belt, hood
    cr: [[-2.235, 0], [0.7, 0], [0.9, 0.02], [1.8, 0.02], [2.075, 0]],                                           // the hood's crown
    zb: [[-2.235, 0.3], [-2.18, 0.2], [-2.0, 0.16], [-1.0, 0.13], [1.6, 0.13], [1.95, 0.14], [2.075, 0.22]],
    rt: [[-2.235, 0.1], [-1.5, 0.08], [-1.0, 0.05], [0.5, 0.05], [0.9, 0.1], [2.075, 0.12]], bulge: 0.04,
    gh: {
      zr: [[-2.05, 0.95], [-1.95, 0.985], [-1.7, 1.05], [-1.4, 1.12], [-1.1, 1.19], [-0.8, 1.245], [-0.5, 1.278], [-0.3, 1.283], [-0.1, 1.265],
        [0.1, 1.2], [0.3, 1.11], [0.5, 0.99], [0.66, 0.88], [0.75, 0.82]],                                      // the canopy's top line
      Wb: [[-2.05, 0.5], [-1.6, 0.66], [-1.0, 0.75], [0.4, 0.77], [0.75, 0.7]],                                  // its half width at the belt
      Wt: [[-2.05, 0.42], [-1.5, 0.52], [-0.8, 0.58], [0.0, 0.6], [0.4, 0.58], [0.75, 0.54]],                    // and at the top
      ws: [-0.06, -0.09], rw: [-0.72, -0.75], side: [0.72, -0.85, 0.3, 0.86], pillars: [[-0.6, -0.55, 'trim']]},
    decals: [
      ['nose', 0.38, 0.72, 0.43, 0.5, 'lens', {lens: 1}], ['nose', 0.72, 0.9, 0.435, 0.475, 'amber'],                // the slim corner lamps, turn lamps
      ['nose', -0.38, 0.38, 0.21, 0.29, 'trim'], ['nose', -0.03, 0.03, 0.41, 0.46, 'chrome', {off: 0.005}],        // the cooling slot, the badge
      ['nose', -0.9, 0.9, 0.36, 0.365, 'seam'],                                                                     // the air dam's line
      ['side', 1.58, 1.66, 0.42, 0.45, 'amber'],                                                                    // side markers
      ['side', 0.736, 0.744, 0.2, 0.8, 'seam'], ['side', -0.8, -0.792, 0.2, 0.86, 'seam'],                          // door shut lines
      ['side', -0.66, -0.56, 0.73, 0.76, 'trim', {off: 0.004}],                                                     // the door release and keypad
      ['side', -1.62, -0.89, 0.22, 0.23, 'seam'],                                                                   // the skirts' lower edge
      ['tail', -0.66, 0.66, 0.76, 0.84, 'red'], ['tail', 0.66, 0.92, 0.76, 0.84, 'red'],                            // the lamp bar across the tail
      ['tail', -0.16, 0.16, 0.44, 0.56, 'plate'], ['tail', -0.7, 0.7, 0.42, 0.426, 'seam'],                         // the plate, the bumper line
      ['top', 0.68, 0.78, -0.74, 0.74, 'trim']],                                                                    // the cowl
    parts: [
      ['round', 1.84, 2.06, -0.68, 0.68, 0.11, 0.145, 'trim', {rr: 0.015}],                                        // the front lip
      ['round', -1.62, -0.88, 0.8, 0.826, 0.22, 0.63, 'paint', {rr: 0.02}],                                       // the rear wheel skirts
      ['round', 0.46, 0.6, 0.78, 0.97, 0.85, 0.94, 'paint', {rr: 0.035}],                                          // the mirrors
      ['round', -2.22, -2.0, -0.6, 0.6, 0.15, 0.22, 'trim', {rr: 0.015}]],                                         // the rear valance
    wheel: {style: 'cover', hub: '#c4c7c8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to the
// windshield's top so the canopy closes over the cockpit
CARS.ev1.cab3d = {parts: CARS.ev1.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.05, 0.74, -0.77, 0.77, 0.82, 1.25], ['r', -0.78, 0.2, -0.56, 0.56, 1.25, 1.283]])};
