// The 2005 Toyota Corolla XRS (E120 facelift, 2005-06): the Celica GT-S's 1.8 2ZZ-GE with VVTL-i, its high-lift cams
// coming in above 6,000 rpm (170 hp at 7,600, 172 Nm at 4,400, the limiter at 8,200), the C60 close-ratio six-speed on a
// 4.53 final drive and no automatic at all. The tall, cab-forward E120 sedan dressed up: 4.53 m long, 1.70 wide, 1.475
// high (sport springs, a little lower than the others), 2.60 m between the axles, 1.48 / 1.46 m track, 195/55R16 summer
// tires on alloys, 1,210 kg, Cd 0.296, four-wheel discs with ABS and EBD. The facelift's swept headlamps, a dark grille,
// fog lamps in the big lower intake, side skirts and a lip, a pedestal spoiler on the trunk, the plate on the trunk lid
defineCar('corolla05', {
  car: {
    short: 'Corolla XRS', year: 2005, drive: 'front', mass: 1210, r: 0.31, fd: 4.529, gears: [3.166, 2.05, 1.481, 1.166, 0.916, 0.725], rev: 3.25, gate: 'l6',
    hp: 170, hpRpm: 7600, peakTq: 172, tqPeak: 4400, idle: 750, redline: 8200, gaugeMax: 9000, wb: 2.6, front: 0.62, cyl: 4, inertia: 3.2,
    grip: [0.98, 0.98], eyeH: 1.16, eyeHor: 0.44, paint: '#a0151c', lowFrac: 0.6, cgH: 0.55, dragMul: 0.95, cam: {kind: 'vvt', name: 'VVTL-i'},
    engine: '2ZZ-GE 1.8 twin cam with VVTL-i: 170 hp at 7,600 rpm, 172 Nm at 4,400 rpm', note: 'Nothing happens below 6,000 rpm. Then the second cam comes in and it screams to 8,200',
    blurb: 'A 2005 Corolla XRS: the Celica GT-S engine, a six-speed, sport springs, skirts, a spoiler and 16-inch alloys on the sensible sedan. It feels like a rental car until the tach needle passes six.',
    dims: {len: 4.53, wid: 1.7, hgt: 1.475},
    shape: {track: 0.735, tw: 0.098, hub: '#b9bcc0', axles: [-1.3, 1.3], parts: parts(
      // The bumper: a middle and two corners, the big black lower intake, the fog lamps in their black pods at its
      // corners and the XRS lip under it
      nose(1.95, 2.18, 0.82, 0.2, 0.62, 0.42), sym('p', 1.67, 1.95, 0.82, 0.845, 0.22, 0.62),
      full('k', 2.18, 2.186, 0.42, 0.26, 0.43), sym('k', 2.165, 2.182, 0.52, 0.71, 0.26, 0.38), sym('hlt', 2.17, 2.187, 0.55, 0.68, 0.285, 0.355),
      full('k', 2.02, 2.17, 0.8, 0.155, 0.2),
      // The nose: the facelift's big swept headlamps (dark inside), their amber corners, the dark grille with a chrome
      // bar along its top and a plain badge
      nose(1.8, 2.16, 0.62, 0.62, 0.8, 0.36), sym('p', 1.67, 1.98, 0.62, 0.845, 0.62, 0.8), sym('p', 1.98, 2.08, 0.8, 0.84, 0.62, 0.78),
      sym('hl', 2.12, 2.166, 0.36, 0.62, 0.66, 0.79), sym('hl', 1.96, 2.11, 0.62, 0.8, 0.7, 0.8), sym('am', 1.94, 2.07, 0.62, 0.8, 0.665, 0.7),
      sym('k', 2.12, 2.17, 0.36, 0.45, 0.68, 0.77),
      full('k', 2.15, 2.175, 0.34, 0.66, 0.765), full('c', 2.15, 2.177, 0.34, 0.765, 0.776), full('c', 2.175, 2.181, 0.07, 0.68, 0.75),
      // The short hood rising steeply to the cowl, the arches open round the bigger wheels, the wells
      full('p', 1.67, 1.8, 0.845, 0.22, 0.825), full('p', 1.3, 1.67, 0.845, 0.68, 0.885), full('p', 0.93, 1.3, 0.845, 0.68, 0.945),
      full('p', 0.82, 0.93, 0.845, 0.22, 0.975), full('k', 0.76, 0.86, 0.78, 0.95, 0.995),
      sym('p', 1.58, 1.67, 0.805, 0.845, 0.53, 0.68), sym('p', 0.93, 1.02, 0.805, 0.845, 0.53, 0.68),
      full('k', 0.95, 1.65, 0.635, 0.32, 0.68),
      // The tall doors, the belt line rising toward the back, the XRS side skirts, the body-colored moldings, the handles'
      // dark recesses and the shut lines
      full('p', -0.12, 0.93, 0.845, 0.2, 1.0), full('p', -0.93, -0.12, 0.845, 0.2, 1.03),
      sym('p', -0.93, 0.93, 0.83, 0.851, 0.165, 0.3), sym('p', -0.9, 0.9, 0.845, 0.851, 0.52, 0.565),
      sym('ks', 0.12, 0.26, 0.845, 0.852, 0.86, 0.885), sym('ks', -0.8, -0.66, 0.845, 0.852, 0.88, 0.905),
      sym('k', 0.922, 0.93, 0.845, 0.848, 0.3, 0.97), sym('k', -0.125, -0.117, 0.845, 0.848, 0.3, 1.0), sym('k', -0.95, -0.942, 0.845, 0.848, 0.68, 1.03),
      // The rear arches and wells, the quarters, the tail panel and the high trunk lid
      full('p', -1.67, -0.93, 0.845, 0.68, 1.05), sym('p', -1.67, -1.58, 0.805, 0.845, 0.53, 0.68), sym('p', -1.02, -0.93, 0.805, 0.845, 0.53, 0.68),
      full('k', -1.65, -0.95, 0.635, 0.32, 0.68),
      full('p', -2.24, -1.67, 0.842, 0.22, 1.06), full('p', -2.3, -2.24, 0.82, 0.6, 1.06), full('p', -2.3, -1.66, 0.8, 1.06, 1.085),
      // The tail lamps on the corners running onto the lid, the reversing lamps, the wrap onto the quarters; the plate in
      // its recess on the lid under a chrome strip, the badge above
      sym('tl', -2.308, -2.3, 0.45, 0.8, 0.88, 1.03), sym('tl', -2.308, -2.3, 0.62, 0.8, 0.84, 0.88), sym('w', -2.309, -2.3, 0.45, 0.62, 0.84, 0.88),
      sym('tl', -2.308, -2.3, 0.33, 0.45, 0.93, 1.03), sym('tl', -2.305, -2.17, 0.82, 0.846, 0.86, 1.02),
      full('k', -2.302, -2.3, 0.2, 0.7, 0.875), full('w', -2.306, -2.302, 0.153, 0.71, 0.862), full('c', -2.305, -2.3, 0.3, 0.885, 0.9),
      full('c', -2.306, -2.3, 0.06, 0.94, 1.0),
      // The rear bumper with its red reflectors, the black valance and the chrome tailpipe tip on the left
      full('p', -2.34, -2.24, 0.82, 0.22, 0.66), sym('p', -2.3, -2.24, 0.82, 0.842, 0.23, 0.66),
      sym('tr', -2.342, -2.34, 0.58, 0.76, 0.42, 0.46), full('k', -2.335, -2.15, 0.78, 0.17, 0.24),
      [['c', -2.345, -2.2, -0.62, -0.53, 0.19, 0.27]],
      // The XRS spoiler on two stands at the trunk's tail
      sym('s', -2.2, -2.12, 0.5, 0.58, 1.085, 1.12), full('s', -2.29, -2.08, 0.7, 1.12, 1.15),
      // Body-colored mirrors on black bases at the door corners
      sym('p', 0.6, 0.74, 0.845, 0.98, 1.0, 1.1), sym('k', 0.66, 0.8, 0.8, 0.85, 0.99, 1.08),
      // The greenhouse: the long raked windshield in steps, the side glass, the roof, the rear window over the high deck
      full('g', -1.0, 0.82, 0.8, 1.0, 1.15), full('g', -0.98, 0.5, 0.765, 1.15, 1.29), full('g', -0.92, 0.15, 0.715, 1.29, 1.41),
      full('r', -0.95, 0.0, 0.67, 1.41, 1.475),
      full('g', -1.3, -0.95, 0.62, 1.05, 1.39), full('g', -1.64, -1.3, 0.6, 1.07, 1.22),
      // The black B-pillar and the rear door's quarter-light divider, the body-colored C-pillar and sail
      sym('rk', -0.2, -0.12, 0.795, 0.805, 1.0, 1.15), sym('rk', -0.2, -0.12, 0.76, 0.77, 1.15, 1.29), sym('rk', -0.19, -0.12, 0.71, 0.72, 1.29, 1.41),
      sym('rk', -0.77, -0.74, 0.795, 0.805, 1.0, 1.15), sym('rk', -0.75, -0.72, 0.76, 0.77, 1.15, 1.28),
      sym('r', -1.0, -0.88, 0.775, 0.805, 1.0, 1.15), sym('r', -0.98, -0.86, 0.74, 0.77, 1.15, 1.29), sym('r', -0.95, -0.84, 0.69, 0.72, 1.29, 1.41),
      sym('r', -1.3, -0.95, 0.62, 0.79, 1.04, 1.38), sym('r', -1.64, -1.3, 0.6, 0.78, 1.06, 1.22),
      // The black window frames along the belt
      sym('k', -0.98, 0.8, 0.8, 0.805, 0.995, 1.01))},
    ix: {dash: '#1c1c1f', trim: '#2c2d31', hoodY: 0.68, wheel: 3, cluster: 'pod'},
    // The smooth body: the tall cab-forward E120, a short high hood, a long, steeply raked windshield, a high domed roof
    // and a high, short deck; the greenhouse narrows toward the top. The swept headlamps, grille, intake, fog lamps,
    // the tail lamps and the plate on the trunk lid are patches; mirrors, the lip, the skirts, the spoiler and the
    // tailpipe are parts; five-spoke alloys
    smooth: {
      W: 0.845, nose: [1.8, 2.19, 2.4], tail: [-2.0, -2.34, 3.2], arch: [0.375, 0.31], track: 0.735,
      zs: [[-2.34, 0.95], [-2.3, 1.05], [-2.2, 1.075], [-1.66, 1.085], [-1.0, 1.04], [0.0, 1.005], [0.8, 0.985], [1.0, 0.94], [1.3, 0.885],
        [1.7, 0.83], [2.0, 0.8], [2.14, 0.765], [2.19, 0.68]],                                                 // the shoulder: deck, belt line, fender tops
      cr: [[-2.34, 0], [-2.2, 0.02], [-1.75, 0.02], [-1.62, 0], [0.86, 0], [1.0, 0.025], [2.0, 0.025], [2.19, 0]],   // crown of the deck and hood
      zb: [[-2.34, 0.3], [-2.3, 0.2], [-2.15, 0.17], [-1.0, 0.165], [1.0, 0.165], [1.9, 0.175], [2.12, 0.16], [2.19, 0.27]],
      rt: [[-2.34, 0.09], [-1.6, 0.09], [-1.25, 0.05], [0.85, 0.05], [1.15, 0.09], [2.19, 0.09]],
      gh: {
        zr: [[-1.68, 1.08], [-1.6, 1.13], [-1.45, 1.23], [-1.25, 1.34], [-1.05, 1.42], [-0.85, 1.46], [-0.45, 1.475], [-0.1, 1.47], [0.05, 1.45],
          [0.25, 1.37], [0.5, 1.24], [0.7, 1.11], [0.82, 1.03], [0.87, 0.99]],                                 // the greenhouse's top line
        Wb: [[-1.66, 0.73], [-1.2, 0.795], [0.5, 0.8], [0.86, 0.73]], Wt: [[-1.66, 0.6], [-1.0, 0.655], [-0.4, 0.675], [0.2, 0.655], [0.86, 0.57]],
        ws: [0.02, -0.01], rw: [-0.92, -0.95], side: [0.82, -1.04, 0.4, 1.02], pillars: [[-0.2, -0.12, 'trim'], [-0.77, -0.74, 'trim']]},
      decals: [
        ['side', 0.922, 0.93, 0.3, 0.97, 'seam'], ['side', -0.125, -0.117, 0.3, 1.0, 'seam'], ['side', -0.954, -0.946, 0.68, 1.03, 'seam'],   // door shut lines
        ['side', 0.12, 0.26, 0.86, 0.885, 'trim', {off: 0.004}], ['side', -0.8, -0.66, 0.88, 0.905, 'trim', {off: 0.004}],   // the handles' recesses
        ['side', 1.94, 2.06, 0.665, 0.7, 'amber'], ['side', 1.96, 2.09, 0.7, 0.8, 'lens'],                    // the lamps' ends round the corner
        ['side', -2.3, -2.17, 0.86, 1.02, 'red'],                                                              // tail lamps wrapping onto the quarters
        ['nose', 0.36, 0.66, 0.66, 0.79, 'lens', {lens: 1}], ['nose', 0.66, 0.95, 0.7, 0.8, 'lens'], ['nose', 0.66, 0.95, 0.665, 0.7, 'amber'],   // headlamps and corners
        ['nose', 0.36, 0.45, 0.68, 0.77, 'trim', {off: 0.004}],                                               // their dark inner ends
        ['nose', -0.34, 0.34, 0.66, 0.765, 'trim'], ['nose', -0.34, 0.34, 0.765, 0.776, 'chrome'], ['nose', -0.07, 0.07, 0.68, 0.75, 'chrome', {off: 0.005}],   // grille, bar, badge
        ['nose', -0.42, 0.42, 0.26, 0.43, 'trim'], ['nose', 0.52, 0.71, 0.26, 0.38, 'trim'], ['nose', 0.55, 0.68, 0.285, 0.355, 'lens', {lens: 1, off: 0.005}],   // intake, fog lamps
        ['nose', -1.0, 1.0, 0.62, 0.626, 'seam'],                                                              // the bumper's top edge
        ['tail', 0.45, 0.92, 0.88, 1.03, 'red'], ['tail', 0.62, 0.92, 0.84, 0.88, 'red'], ['tail', 0.45, 0.62, 0.84, 0.88, 'clear'], ['tail', 0.33, 0.45, 0.93, 1.03, 'red'],   // tail lamps
        ['tail', -0.2, 0.2, 0.7, 0.875, 'trim'], ['tail', -0.153, 0.153, 0.71, 0.862, 'plate', {off: 0.005}], ['tail', -0.3, 0.3, 0.885, 0.9, 'chrome'],   // plate recess, plate, strip
        ['tail', -0.06, 0.06, 0.94, 1.0, 'chrome'], ['tail', -1.0, 1.0, 0.66, 0.666, 'seam'], ['tail', -0.95, 0.95, 0.17, 0.24, 'trim'],   // badge, bumper line, valance
        ['tail', 0.58, 0.76, 0.42, 0.46, 'dred'],                                                              // the bumper's reflectors
        ['top', 1.0, 2.05, 0.71, 0.718, 'seam'], ['top', 0.8, 0.9, -0.76, 0.76, 'trim'],                       // hood shut lines, the cowl
        ['top', -2.22, -1.68, 0.73, 0.738, 'seam'], ['top', -1.685, -1.677, -0.73, 0.73, 'seam']],            // trunk lid
      parts: [
        ['round', 0.6, 0.74, 0.8, 0.98, 1.0, 1.1, 'paint', {rr: 0.03}],                                       // the mirrors
        ['round', 1.9, 2.1, -0.66, 0.66, 0.155, 0.2, 'trim', {rr: 0.01}],                                      // the lip
        ['round', -0.95, 0.95, 0.82, 0.852, 0.165, 0.3, 'paint', {rr: 0.02}],                                  // the side skirts
        ['round', -2.29, -2.08, -0.7, 0.7, 1.12, 1.15, 'paint', {rr: 0.014}],                                  // the spoiler on two stands
        ['round', -2.2, -2.12, 0.5, 0.58, 1.07, 1.125, 'paint', {rr: 0.015}],
        ['cyl', -2.345, -2.2, -0.62, -0.53, 0.19, 0.27, 'chrome', {axis: 'u'}]],                              // the tailpipe tip
      wheel: {style: 'alloy', spokes: 5, hub: '#b9bcc0'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla XRS', price: 4800, years: [2005, 2006]},
  family: 'Toyota Corolla', gen: 'E120 XRS (2005-06)',
  engine: ['Toyota 2ZZ-GE 1.8 VVTL-i', 112], maker: 'toyota', engineCost: 2800,
  swaps: ['corolla00', 'k20', 'mr291'],
  sound: ['twincam', {rasp: 1.4, gain: 0.95}], esl: 'k20',
  safety: 'abs',
  traffic: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof carried forward to
// the header so the cockpit has a lid
CARS.corolla05.cab3d = {parts: CARS.corolla05.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.0, 0.82, -0.8, 0.8, 1.0, 1.41], ['r', -0.95, 0.3, -0.7, 0.7, 1.41, 1.475]])};
