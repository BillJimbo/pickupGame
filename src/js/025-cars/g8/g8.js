// The 2008 Pontiac G8 GT: the Holden VE Commodore built in Elizabeth, South Australia, sold as a Pontiac for two model
// years. The L76 6.0 V8 with Active Fuel Management (361 hp at 5,300 rpm, 522 Nm at 4,400), the 6L80 six-speed
// automatic on a 3.27 final drive and no manual at all (the stick-shift box here is the GXP's TR6060, as a swap), 1,810
// kg with about 52% on the front wheels, Cd 0.33. Four doors, 4.98 m long, 1.90 wide, 1.47 high, 2.915 m between the
// axles, 1.60 / 1.62 m track, 245/45R18 all-season tires on 18-inch alloys, four-wheel discs, ABS, traction control and
// StabiliTrak. Pontiac's split twin-port grille either side of a pointed beak, swept-back headlamps, the two nostrils on
// the front of the hood, a vent behind each front wheel, the high shoulder and short deck with a lip spoiler, the plate on
// the trunk lid between the wide tail lamps, one tailpipe at each corner
defineCar('g8', {
  car: {
    short: 'G8 GT', year: 2008, drive: 'rear', mass: 1810, r: 0.339, fd: 3.27, gears: [2.97, 2.07, 1.43, 1.0, 0.84, 0.57], rev: 3.28, gate: 'l6',
    hp: 361, hpRpm: 5300, peakTq: 522, tqPeak: 4400, idle: 600, redline: 6000, gaugeMax: 7000, wb: 2.915, front: 0.52, cyl: 8, inertia: 3.2,
    grip: [0.98, 0.98], eyeH: 1.13, eyeHor: 0.45, paint: '#7c1119', lowFrac: 0.72, idleTq: 0.33, cgH: 0.53, dragMul: 0.9,
    engine: 'L76 6.0 V8 with Active Fuel Management: 361 hp at 5,300 rpm, 522 Nm at 4,400 rpm', note: 'A four-door Australian muscle car with a Pontiac badge. The 6L80 automatic was the only gearbox; a stick is a swap',
    blurb: 'A 2008 Pontiac G8 GT: the Holden Commodore from South Australia with the 6.0 V8, rear drive, room for five and a split grille. Pontiac\'s last good idea, sold for two years.',
    dims: {len: 4.98, wid: 1.9, hgt: 1.466},
    shape: {track: 0.805, tw: 0.12, hub: '#b4b7bb', axles: [-1.4575, 1.4575], parts: parts(
      // The face: the bumper (a middle and two corners) with its black chin, the wide lower intake and the round fog lamps
      // in black pods at its ends; above it the split grille, two black ports either side of the pointed body-colored beak
      // with a plain badge, the swept-back headlamps with their amber corners
      nose(2.24, 2.39, 0.78, 0.2, 0.56, 0.42), sym('p', 2.1, 2.3, 0.78, 0.935, 0.2, 0.6), full('k', 2.22, 2.4, 0.7, 0.15, 0.2),
      full('k', 2.39, 2.396, 0.52, 0.24, 0.44), sym('k', 2.36, 2.394, 0.56, 0.75, 0.27, 0.39), sym('hlt', 2.38, 2.4, 0.59, 0.72, 0.295, 0.365),
      full('p', 2.2, 2.36, 0.11, 0.56, 0.75), full('p', 2.36, 2.41, 0.075, 0.55, 0.73), full('c', 2.41, 2.415, 0.045, 0.6, 0.67),
      sym('k', 2.2, 2.35, 0.11, 0.42, 0.575, 0.725), sym('p', 2.2, 2.345, 0.42, 0.78, 0.56, 0.635),
      sym('hl', 2.22, 2.33, 0.42, 0.66, 0.635, 0.765), sym('hl', 2.08, 2.25, 0.66, 0.86, 0.65, 0.775), sym('am', 2.06, 2.21, 0.86, 0.915, 0.66, 0.7),
      // The front corners and fenders, the hood with its two nostrils at the front, rising to the black cowl; the arches
      // open round the 18-inch wheels with a lip standing out a little, the wells black
      full('p', 1.9, 2.2, 0.935, 0.2, 0.78), full('p', 2.2, 2.33, 0.42, 0.765, 0.795),
      full('p', 1.5, 1.9, 0.935, 0.72, 0.84), full('p', 1.02, 1.5, 0.935, 0.72, 0.885), full('p', 0.92, 1.02, 0.935, 0.2, 0.905),
      full('k', 0.86, 0.98, 0.84, 0.9, 0.935),
      sym('p', 1.72, 2.22, 0.14, 0.38, 0.8, 0.83), sym('k', 2.22, 2.235, 0.16, 0.36, 0.8, 0.825),
      sym('p', 1.02, 1.9, 0.935, 0.952, 0.72, 0.765), sym('p', 1.855, 1.915, 0.935, 0.952, 0.4, 0.72), sym('p', 1.0, 1.06, 0.935, 0.952, 0.4, 0.72),
      full('k', 1.04, 1.88, 0.68, 0.3, 0.72),
      // The vent behind each front wheel, black with a bright strip
      sym('k', 0.93, 1.0, 0.935, 0.94, 0.6, 0.7), sym('c', 0.93, 1.0, 0.935, 0.943, 0.645, 0.656),
      // The four doors under a high belt line, the rocker panels, the shut lines and the handles' dark recesses
      full('p', -1.04, 0.92, 0.935, 0.2, 0.98), full('p', -1.04, 0.1, 0.93, 0.98, 0.995),
      sym('p', -1.04, 0.92, 0.92, 0.946, 0.18, 0.3),
      sym('k', 0.912, 0.92, 0.935, 0.938, 0.3, 0.97), sym('k', -0.08, -0.072, 0.935, 0.938, 0.3, 0.98),
      sym('ks', 0.14, 0.3, 0.935, 0.942, 0.855, 0.885), sym('ks', -0.86, -0.7, 0.935, 0.942, 0.865, 0.895),
      // The rear quarters over the arches, the wells, the tail panel and the short high deck with its lip spoiler
      full('p', -1.9, -1.04, 0.935, 0.72, 1.01), full('k', -1.88, -1.04, 0.68, 0.3, 0.72),
      sym('p', -1.9, -1.04, 0.935, 0.952, 0.72, 0.765), sym('p', -1.915, -1.855, 0.935, 0.952, 0.4, 0.72), sym('p', -1.06, -1.0, 0.935, 0.952, 0.4, 0.72),
      full('p', -2.52, -1.9, 0.9, 0.62, 1.01), sym('p', -2.44, -1.9, 0.9, 0.935, 0.62, 1.01), full('p', -2.5, -1.66, 0.86, 1.01, 1.045),
      full('s', -2.51, -2.36, 0.8, 1.045, 1.07),
      // The wide tail lamps on the corners wrapping onto the quarters, their reversing lamps; the plate in its recess on the
      // trunk lid under a bright strip, the badge above it
      sym('tl', -2.528, -2.52, 0.5, 0.86, 0.8, 0.99), sym('tl', -2.44, -2.3, 0.935, 0.94, 0.82, 0.97),
      sym('w', -2.53, -2.52, 0.5, 0.6, 0.8, 0.85),
      full('k', -2.524, -2.52, 0.2, 0.71, 0.875), full('w', -2.528, -2.524, 0.155, 0.72, 0.865), full('c', -2.526, -2.52, 0.3, 0.88, 0.895),
      full('c', -2.526, -2.52, 0.05, 0.92, 0.975),
      // The rear bumper (a middle and recessed corners), its red reflectors, the black diffuser and a tailpipe at each corner
      full('p', -2.56, -1.9, 0.6, 0.22, 0.62), sym('p', -2.55, -1.9, 0.6, 0.88, 0.22, 0.62), sym('p', -2.42, -1.9, 0.88, 0.935, 0.22, 0.62),
      sym('tr', -2.552, -2.548, 0.66, 0.84, 0.44, 0.47), full('k', -2.565, -2.3, 0.8, 0.17, 0.29), sym('c', -2.575, -2.4, 0.5, 0.6, 0.2, 0.27),
      // Mirrors on black bases at the front door corners
      sym('p', 0.7, 0.84, 0.88, 1.04, 1.0, 1.1), sym('k', 0.76, 0.9, 0.84, 0.89, 0.99, 1.07),
      // The greenhouse: the raked windshield in steps, the roof, the rear window sloping down to the deck between the sails
      full('g', -1.02, 0.92, 0.85, 0.98, 1.12), full('g', -1.0, 0.6, 0.81, 1.12, 1.27), full('g', -0.98, 0.28, 0.765, 1.27, 1.41),
      full('r', -1.02, 0.08, 0.72, 1.41, 1.466),
      full('g', -1.32, -1.02, 0.72, 1.0, 1.42), full('g', -1.64, -1.32, 0.69, 1.0, 1.21),
      sym('r', -1.32, -1.02, 0.72, 0.84, 1.0, 1.42), sym('r', -1.64, -1.32, 0.69, 0.83, 1.0, 1.21),
      // The black B-pillar, the rear door's quarter-light divider, the body-colored C-pillar following the glass's steps,
      // and the black frames along the belt
      sym('rk', -0.09, 0.0, 0.85, 0.858, 0.98, 1.12), sym('rk', -0.09, 0.0, 0.81, 0.818, 1.12, 1.27), sym('rk', -0.09, 0.0, 0.765, 0.773, 1.27, 1.41),
      sym('rk', -0.8, -0.76, 0.85, 0.858, 0.98, 1.12),
      sym('r', -1.04, -0.9, 0.84, 0.858, 0.98, 1.12), sym('r', -1.02, -0.86, 0.8, 0.818, 1.12, 1.27), sym('r', -1.0, -0.82, 0.755, 0.773, 1.27, 1.41),
      sym('k', -1.0, 0.9, 0.85, 0.856, 0.98, 0.995))},
    ix: {dash: '#1a1a1d', trim: '#2a2a2f', hoodY: 0.66, wheel: 3, cluster: 'pod'},
    // The smooth body: a long hood falling to a nose that comes to a point at the beak, the high shoulder running straight
    // back to a short, tall deck, the windshield and rear window both well raked, the greenhouse narrowing toward the
    // roof. The split grille, lamps, intake, fog lamps, fender vents, the tail lamps and the plate on the lid are patches;
    // the hood's nostrils, mirrors, chin, rockers, the lip spoiler and the tailpipes are parts; five-spoke alloys
    smooth: {
      W: 0.945, nose: [1.95, 2.41, 2.3], tail: [-2.2, -2.565, 3.2], arch: [0.405, 0.33], track: 0.805,
      zs: [[-2.565, 0.9], [-2.53, 1.0], [-2.44, 1.04], [-1.66, 1.045], [-1.0, 1.0], [0.0, 0.988], [0.85, 0.975], [0.98, 0.915], [1.3, 0.88],
        [1.7, 0.845], [2.0, 0.815], [2.25, 0.785], [2.35, 0.755], [2.41, 0.7]],                                // the shoulder: deck, belt line, fender tops
      cr: [[-2.565, 0], [-2.45, 0.015], [-1.8, 0.015], [-1.66, 0], [0.9, 0], [1.0, 0.03], [2.15, 0.03], [2.41, 0]],   // crown of the deck and hood
      zb: [[-2.565, 0.3], [-2.52, 0.2], [-2.3, 0.17], [-1.0, 0.18], [1.0, 0.18], [2.2, 0.16], [2.36, 0.17], [2.41, 0.28]],
      rt: [[-2.565, 0.08], [-1.7, 0.08], [-1.3, 0.05], [0.85, 0.05], [1.1, 0.09], [2.41, 0.09]],
      gh: {
        zr: [[-1.68, 1.05], [-1.6, 1.1], [-1.45, 1.2], [-1.25, 1.33], [-1.07, 1.41], [-0.88, 1.452], [-0.45, 1.466], [-0.05, 1.46], [0.1, 1.44],
          [0.3, 1.36], [0.55, 1.24], [0.76, 1.115], [0.88, 1.03], [0.93, 0.995]],                               // the greenhouse's top line
        Wb: [[-1.66, 0.76], [-1.2, 0.845], [0.5, 0.85], [0.92, 0.76]], Wt: [[-1.66, 0.62], [-1.0, 0.7], [-0.4, 0.72], [0.2, 0.7], [0.92, 0.6]],
        ws: [0.1, 0.07], rw: [-1.02, -1.05], side: [0.88, -1.1, 0.5, 1.0], pillars: [[-0.09, 0.0, 'trim'], [-0.8, -0.76, 'trim']]},
      decals: [
        ['side', 0.912, 0.92, 0.3, 0.97, 'seam'], ['side', -0.08, -0.072, 0.3, 0.98, 'seam'], ['side', -1.0, -0.992, 0.72, 0.99, 'seam'],   // door shut lines
        ['side', 0.14, 0.3, 0.855, 0.885, 'trim', {off: 0.004}], ['side', -0.86, -0.7, 0.865, 0.895, 'trim', {off: 0.004}],   // the handles' recesses
        ['side', 0.93, 1.0, 0.6, 0.7, 'trim'], ['side', 0.93, 1.0, 0.645, 0.656, 'chrome', {off: 0.005}],      // the fender vents
        ['side', 2.06, 2.21, 0.66, 0.7, 'amber'], ['side', 2.08, 2.25, 0.7, 0.775, 'lens'],                     // the lamps' ends round the corner
        ['side', -2.44, -2.3, 0.82, 0.97, 'red'],                                                               // tail lamps wrapping onto the quarters
        ['nose', 0.42, 0.68, 0.635, 0.765, 'lens', {lens: 1}], ['nose', 0.68, 0.98, 0.65, 0.775, 'lens'],      // the swept headlamps
        ['nose', 0.11, 0.42, 0.575, 0.725, 'trim'], ['nose', 0.11, 0.42, 0.725, 0.738, 'chrome'],               // the split grille's two ports
        ['nose', -0.045, 0.045, 0.6, 0.67, 'chrome', {off: 0.005}],                                            // the badge on the beak
        ['nose', -0.52, 0.52, 0.24, 0.44, 'trim'], ['nose', 0.56, 0.75, 0.27, 0.39, 'trim'], ['nose', 0.59, 0.72, 0.295, 0.365, 'lens', {lens: 1, off: 0.005}],   // intake, fog lamps
        ['nose', -1.1, 1.1, 0.56, 0.566, 'seam'],                                                               // the bumper's top edge
        ['tail', 0.5, 0.96, 0.8, 0.99, 'red'], ['tail', 0.5, 0.6, 0.8, 0.85, 'clear', {off: 0.004}],             // tail and reversing lamps
        ['tail', -0.2, 0.2, 0.71, 0.875, 'trim'], ['tail', -0.155, 0.155, 0.72, 0.865, 'plate', {off: 0.005}], ['tail', -0.3, 0.3, 0.88, 0.895, 'chrome'],   // plate recess, plate, strip
        ['tail', -0.05, 0.05, 0.92, 0.975, 'chrome'], ['tail', -1.1, 1.1, 0.62, 0.626, 'seam'], ['tail', -0.8, 0.8, 0.17, 0.29, 'trim'],   // badge, bumper line, diffuser
        ['tail', 0.66, 0.84, 0.44, 0.47, 'dred'],                                                               // the bumper's reflectors
        ['top', 1.0, 2.3, 0.83, 0.838, 'seam'], ['top', 0.86, 0.98, -0.82, 0.82, 'trim'],                       // hood shut lines, the cowl
        ['top', -2.48, -1.68, 0.84, 0.848, 'seam'], ['top', -1.685, -1.677, -0.84, 0.84, 'seam']],             // trunk lid
      parts: [
        ['round', 1.72, 2.22, 0.14, 0.38, 0.79, 0.83, 'paint', {rr: 0.02, face: 'trim'}],                     // the hood's nostrils
        ['round', 0.7, 0.84, 0.84, 1.04, 1.0, 1.1, 'paint', {rr: 0.03}],                                    // the mirrors
        ['round', 2.24, 2.39, -0.62, 0.62, 0.15, 0.2, 'trim', {rr: 0.01}],                                        // the chin
        ['round', -1.04, 0.92, 0.92, 0.946, 0.18, 0.3, 'paint', {rr: 0.02}],                                   // the rockers
        ['round', -2.51, -2.36, -0.8, 0.8, 1.035, 1.07, 'paint', {rr: 0.012}],                                 // the lip spoiler
        ['cyl', -2.575, -2.4, 0.5, 0.6, 0.2, 0.27, 'chrome', {axis: 'u'}]],                                    // the tailpipes
      wheel: {style: 'alloy', spokes: 5, hub: '#b4b7bb'}
    }
  },
  roster: {tier: 2, name: 'Pontiac G8 GT', price: 14500, years: [2008, 2009]},
  family: 'Pontiac G8', gen: 'GT (2008-09)',
  engine: ['GM L76 6.0 V8', 190], maker: 'gm', engineCost: 3600,
  swaps: ['g8gxp', 'vette6', 'vette5'], swapInto: ['vette5', 'caprice94'],
  sound: ['v8', {lope: 0.18, gain: 1.15, sub: 0.28}], esl: 'sbc',
  autoBox: {gears: [4.027, 2.364, 1.532, 1.152, 0.852, 0.667], rev: 3.064, name: '6L80 six-speed automatic'}, factoryBox: 'auto',
  safety: 'abs tcs',
  traffic: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.g8.cab3d = {parts: CARS.g8.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.02, 0.92, -0.85, 0.85, 0.98, 1.41], ['r', -0.98, 0.34, -0.72, 0.72, 1.41, 1.466]])};
