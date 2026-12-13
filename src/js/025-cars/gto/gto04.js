// The 2005 Pontiac GTO: the Holden Monaro coupe built in Elizabeth, South Australia and sold in America 2004-06, here
// the 2005 with the 6.0 LS2 (400 hp at 6,000 rpm, 542 Nm at 4,400; the 2004 had the 5.7 LS1, 350 hp) and the Tremec
// T56 six-speed (2.97, 2.07, 1.43, 1.00, 0.84, 0.56) to a 3.46 axle, independent suspension all round, 1,690 kg.
// 4.821 m long, 1.842 wide, 1.394 high, 2.789 m between the axles, 1.55 m track, 245/45ZR17 tires on five-spoke
// alloys. A plain, rounded two-door: swept-back headlamps in the fender corners, two small grilles either side of the
// badge in the bumper, the 2005's twin hood scoops, long doors with a black B-pillar and a small quarter window, the
// wide tail lamps wrapping round, a decklid spoiler and an exhaust out of each side of the rear bumper.
(() => {
  // Its real size: 4.821 m long, 1.842 wide over the arch bulges (about 1.81 at the doors), 1.394 high; front
  // overhang 0.975 m, rear 1.057
  const P = parts(
    // The face: the lower bumper (a middle and two corners) with its black air dam, the wide lower intake with the fog
    // lamps at its ends; the upper bumper with the two small grilles and the badge between them; the swept-back
    // headlamps running from the bumper back along the fender tops, the nose between them
    nose(2.1, 2.37, 0.8, 0.17, 0.44, 0.4), full('k', 2.22, 2.35, 0.78, 0.13, 0.17),
    full('k', 2.37, 2.376, 0.46, 0.22, 0.38), full('k', 2.376, 2.38, 0.46, 0.295, 0.305),
    sym('hlt', 2.33, 2.374, 0.56, 0.7, 0.26, 0.34), sym('am', 2.3, 2.345, 0.72, 0.79, 0.27, 0.33),
    nose(2.1, 2.33, 0.86, 0.44, 0.62, 0.4),
    sym('k', 2.33, 2.338, 0.07, 0.33, 0.47, 0.58), sym('k', 2.338, 2.342, 0.07, 0.33, 0.52, 0.53), full('c', 2.33, 2.344, 0.05, 0.49, 0.57),
    sym('hl', 2.2, 2.33, 0.38, 0.78, 0.62, 0.7), sym('hlt', 1.96, 2.2, 0.6, 0.86, 0.645, 0.72), sym('am', 2.25, 2.31, 0.78, 0.84, 0.62, 0.69),
    full('p', 2.1, 2.31, 0.38, 0.62, 0.705),
    // The front fenders ahead of the wheels, the hood stepping up over them to the black cowl, the 2005's two scoops
    // with their mouths facing forward; the bulged arches left open over the black wheel wells
    full('p', 1.79, 2.1, 0.88, 0.17, 0.645), full('p', 1.79, 1.96, 0.88, 0.645, 0.735), full('p', 1.96, 2.1, 0.6, 0.645, 0.74),
    full('p', 1.0, 1.79, 0.905, 0.7, 0.79), full('p', 0.82, 1.0, 0.905, 0.17, 0.86), full('p', 0.82, 1.3, 0.86, 0.79, 0.86),
    full('k', 0.8, 0.9, 0.78, 0.86, 0.9),
    sym('p', 1.34, 1.74, 0.16, 0.42, 0.79, 0.83), sym('k', 1.74, 1.75, 0.18, 0.4, 0.795, 0.825),
    sym('p', 1.0, 1.79, 0.905, 0.921, 0.68, 0.74), sym('p', 1.75, 1.79, 0.88, 0.921, 0.3, 0.68), sym('p', 1.0, 1.04, 0.905, 0.921, 0.3, 0.68),
    full('k', 1.02, 1.77, 0.64, 0.2, 0.7),
    sym('am', 1.86, 1.98, 0.88, 0.884, 0.5, 0.54),                                                           // the front side markers
    // The long doors with their shut lines and handles, the body-colored rocker moldings, the rear quarters rising over
    // the rear arches (bulged like the front), the black wells
    full('p', -0.5, 0.82, 0.905, 0.17, 0.91), full('p', -1.0, -0.5, 0.905, 0.17, 0.95),
    sym('ks', 0.8, 0.806, 0.905, 0.908, 0.26, 0.89), sym('ks', -0.47, -0.464, 0.905, 0.908, 0.26, 0.9),
    sym('k', -0.36, -0.22, 0.905, 0.914, 0.8, 0.83),
    sym('p', -1.0, 1.0, 0.905, 0.916, 0.17, 0.3),
    full('p', -1.79, -1.0, 0.905, 0.7, 0.97),
    sym('p', -1.79, -1.0, 0.905, 0.921, 0.68, 0.74), sym('p', -1.04, -1.0, 0.905, 0.921, 0.3, 0.68), sym('p', -1.79, -1.75, 0.89, 0.921, 0.3, 0.68),
    full('k', -1.77, -1.02, 0.64, 0.2, 0.7),
    [['c', -1.62, -1.5, 0.905, 0.909, 0.8, 0.88]],                                                            // the fuel door
    // The tail: the rear quarters and the bumper behind the wheels, the trunk lid, the wide tail lamps wrapping round
    // the corners with the reversing lamps at their inner ends, the bumper (a middle and two corners) with the plate
    // and the black valance under it, an exhaust out of each side
    full('p', -2.3, -1.79, 0.89, 0.24, 0.62), full('p', -2.41, -1.79, 0.89, 0.62, 0.97),
    full('p', -2.39, -1.7, 0.8, 0.97, 0.995),
    nose(-2.451, -2.3, 0.86, 0.24, 0.62, 0.4), full('k', -2.46, -2.36, 0.74, 0.2, 0.25),
    sym('tl', -2.425, -2.41, 0.48, 0.86, 0.77, 0.9), sym('w', -2.425, -2.41, 0.36, 0.48, 0.79, 0.88),
    sym('tl', -2.4, -2.2, 0.89, 0.896, 0.78, 0.9), full('tr', -2.415, -2.41, 0.36, 0.8, 0.87),
    full('w', -2.456, -2.451, 0.16, 0.42, 0.57), full('c', -2.458, -2.451, 0.1, 0.575, 0.585),
    sym('c', -2.46, -2.34, 0.5, 0.62, 0.2, 0.27),
    // The decklid spoiler on its two stands
    sym('s', -2.32, -2.22, 0.55, 0.62, 0.995, 1.04), full('s', -2.4, -2.2, 0.74, 1.035, 1.065),
    // Body-colored mirrors on black stalks at the front of the doors
    sym('p', 0.62, 0.76, 0.93, 1.04, 0.95, 1.05), sym('k', 0.66, 0.74, 0.86, 0.93, 0.93, 0.98),
    // The greenhouse, narrower than the body: the raked windshield in steps carried back as the door glass, the A-pillars,
    // the roof, the black B-pillar, the small quarter windows, then the sloping rear window between the wide sails
    full('g', -1.0, 0.82, 0.77, 0.91, 1.06), full('g', -1.0, 0.54, 0.73, 1.06, 1.2), full('g', -0.98, 0.24, 0.685, 1.2, 1.32),
    full('r', -0.95, 0.04, 0.64, 1.32, 1.394),
    sym('r', 0.7, 0.82, 0.755, 0.775, 0.91, 1.06), sym('r', 0.42, 0.54, 0.715, 0.735, 1.06, 1.2), sym('r', 0.12, 0.24, 0.67, 0.69, 1.2, 1.32),
    sym('rk', -0.5, -0.43, 0.765, 0.775, 0.91, 1.06), sym('rk', -0.5, -0.43, 0.725, 0.735, 1.06, 1.2), sym('rk', -0.5, -0.43, 0.68, 0.69, 1.2, 1.32),
    sym('r', -1.18, -0.96, 0.72, 0.79, 0.97, 1.08), sym('r', -1.1, -0.92, 0.68, 0.74, 1.08, 1.22), sym('r', -0.98, -0.88, 0.64, 0.69, 1.22, 1.32),
    full('g', -1.3, -0.95, 0.68, 0.97, 1.3), full('g', -1.52, -1.3, 0.66, 0.97, 1.16), full('g', -1.72, -1.52, 0.64, 0.97, 1.04),
    sym('r', -1.52, -1.18, 0.66, 0.76, 0.97, 1.16), sym('r', -1.72, -1.52, 0.64, 0.78, 0.97, 1.04),
    // The wipers parked at the cowl
    sym('k', 0.84, 0.88, 0.06, 0.44, 0.9, 0.91));
  defineCar('gto04', {
    car: {
      short: 'GTO', year: 2005, drive: 'rear', mass: 1690, r: 0.326, fd: 3.46, gears: [2.97, 2.07, 1.43, 1.0, 0.84, 0.56], rev: 3.28, gate: 'l6',
      hp: 400, hpRpm: 6000, peakTq: 542, tqPeak: 4400, idle: 600, redline: 6500, gaugeMax: 7000, wb: 2.789, front: 0.55, cyl: 8, inertia: 3.2,
      grip: [1.0, 1.0], eyeH: 1.05, eyeHor: 0.43, paint: '#2a55a6', lowFrac: 0.74, idleTq: 0.35, cgH: 0.52, dragMul: 0.75,
      engine: 'LS2 6.0 V8: 400 hp at 6,000 rpm, 542 Nm at 4,400 rpm', note: 'A Corvette engine in a quiet Australian coupe. Big, soft and very fast in a straight line',
      blurb: 'A 2005 Pontiac GTO: the Holden Monaro with a 6.0 LS2, 400 hp, a six-speed and two hood scoops. It looked like a Grand Am to everyone who didn\'t hear it.',
      dims: {len: 4.821, wid: 1.842, hgt: 1.394},
      shape: {track: 0.775, tw: 0.122, hub: '#c4c6c8', axles: [-1.3945, 1.3945], parts: P},
      // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept), the
      // headliner carried forward to the top of the pane
      cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < 0).concat([['g', -1.0, 0.82, -0.77, 0.77, 0.91, 1.32], ['r', -0.2, 0.26, -0.64, 0.64, 1.32, 1.37]])},
      ix: {dash: '#19191b', trim: '#2b2b2e', hoodY: 0.63, long: true, wheel: 3, cluster: 'pod'},
      // The smooth body: a rounded wedge, the hood falling to a low nose, the belt rising gently to a high deck, bulges
      // round the wheel arches; the greenhouse with a fast windshield, a short roof and a long sloping rear window, a
      // black B-pillar and the quarter glass's rear edge following the C-pillar down. Swept-back headlamps wrapping
      // round the corners, the twin grilles and badge, the wide tail lamps, the scoops, mirrors, spoiler and tailpipes
      smooth: {
        W: 0.921, nose: [1.9, 2.37, 2.4], tail: [-2.05, -2.451, 2.8], arch: [0.39, 0.335], rt: 0.08, rb: 0.06, bulge: 0.035,
        wv: [[-2.451, 0.97], [-1.85, 0.995], [-1.4, 1.0], [-0.95, 0.983], [0.95, 0.983], [1.4, 1.0], [1.85, 0.99], [2.37, 0.97]],
        zs: [[-2.451, 0.9], [-2.41, 0.96], [-2.2, 0.985], [-1.75, 0.99], [-1.2, 0.965], [-0.5, 0.93], [0.82, 0.895], [1.0, 0.86], [1.4, 0.8],
          [1.8, 0.745], [2.1, 0.7], [2.3, 0.655], [2.37, 0.6]],
        zb: [[-2.451, 0.36], [-2.42, 0.24], [-2.2, 0.21], [-1.8, 0.2], [-1.0, 0.17], [1.0, 0.17], [1.9, 0.16], [2.22, 0.14], [2.33, 0.165], [2.37, 0.23]],
        cr: [[-2.451, 0], [-2.3, 0.012], [-1.8, 0.012], [-1.72, 0], [0.84, 0], [0.95, 0.025], [2.1, 0.025], [2.37, 0]],
        gh: {
          zr: [[-1.75, 0.995], [-1.6, 1.06], [-1.4, 1.17], [-1.2, 1.27], [-1.0, 1.35], [-0.8, 1.385], [-0.45, 1.394], [-0.15, 1.388], [0.02, 1.36],
            [0.2, 1.29], [0.45, 1.16], [0.7, 1.0], [0.86, 0.9]],
          Wb: [[-1.75, 0.72], [-1.3, 0.78], [0.5, 0.78], [0.86, 0.72]], Wt: [[-1.6, 0.6], [-0.9, 0.645], [-0.1, 0.65], [0.6, 0.6]],
          ws: [0.0, -0.03], rw: [-0.9, -0.93], side: [0.78, -1.2, 1.0, 0.97], pillars: [[-0.5, -0.43, 'trim']]},
        decals: [
          ['nose', 0.38, 1.04, 0.615, 0.715, 'lens', {lens: 1}], ['nose', 0.78, 0.9, 0.615, 0.69, 'amber', {off: 0.004}],     // headlamps, turn lamps
          ['nose', 0.07, 0.33, 0.47, 0.58, 'trim'], ['nose', -0.04, 0.04, 0.49, 0.57, 'chrome', {off: 0.005}],              // grilles and badge
          ['nose', -0.46, 0.46, 0.22, 0.38, 'trim'], ['nose', 0.56, 0.7, 0.26, 0.34, 'clear', {off: 0.004}],               // intake and fog lamps
          ['nose', 0.72, 0.79, 0.27, 0.33, 'amber'], ['nose', -0.8, 0.8, 0.437, 0.443, 'seam'], ['nose', -0.78, 0.78, 0.15, 0.19, 'trim'],
          ['side', 1.86, 1.98, 0.5, 0.54, 'amber'], ['side', 0.8, 0.807, 0.26, 0.89, 'seam'], ['side', -0.47, -0.463, 0.26, 0.9, 'seam'],
          ['side', -0.36, -0.22, 0.8, 0.83, 'trim', {off: 0.005}], ['side', -1.62, -1.5, 0.8, 0.88, 'seam', {s: 1}],
          ['side', -1.0, 1.0, 0.3, 0.306, 'seam'],
          ['tail', 0.48, 1.08, 0.77, 0.9, 'red'], ['tail', 0.36, 0.48, 0.79, 0.88, 'clear'], ['tail', -0.36, 0.36, 0.8, 0.87, 'dred'],
          ['tail', -0.16, 0.16, 0.42, 0.57, 'plate'], ['tail', -0.74, 0.74, 0.2, 0.25, 'trim'], ['tail', -0.8, 0.8, 0.617, 0.623, 'seam'],
          ['top', 0.95, 2.05, 0.6, 0.607, 'seam'], ['top', 0.8, 0.9, -0.78, 0.78, 'trim'], ['top', -2.38, -1.72, 0.79, 0.797, 'seam'], ['top', -1.73, -1.722, -0.8, 0.8, 'seam']],
        parts: [
          ['round', 1.34, 1.74, 0.16, 0.42, 0.8, 0.85, 'paint', {rr: 0.02, face: 'trim'}],                                  // the hood scoops
          ['round', 0.62, 0.76, 0.93, 1.04, 0.95, 1.05, 'paint', {rr: 0.03}], ['box', 0.66, 0.74, 0.86, 0.93, 0.93, 0.98, 'trim'],   // mirrors
          ['round', -2.4, -2.2, -0.74, 0.74, 1.035, 1.065, 'paint', {rr: 0.014}], ['round', -2.32, -2.22, 0.55, 0.62, 0.97, 1.045, 'paint', {rr: 0.015}],   // spoiler
          ['box', 0.84, 0.88, 0.06, 0.44, 0.89, 0.905, 'trim'],                                                              // wipers
          ['cyl', -2.46, -2.34, 0.5, 0.62, 0.2, 0.27, 'chrome', {axis: 'u'}]],                                              // a tailpipe each side
        wheel: {style: 'alloy', spokes: 5, hub: '#c4c6c8'}}
    },
    roster: {tier: 2, name: 'Pontiac GTO', price: 15500, years: [2004, 2006]},
    family: 'Pontiac GTO', gen: '2004-06',
    engine: ['GM LS2 6.0 V8', 190], maker: 'gm', engineCost: 7500,
    swaps: ['ls1', 'vette5', 'vette6', 'gto73', 'gto74', 'camaro86'],
    sound: ['v8', {lope: 0.18, gain: 1.2, sub: 0.3}],
    autoBox: {gears: [3.06, 1.63, 1.0, 0.7], name: '4L65-E four-speed automatic'},
    safety: 'abs tcs',
    traffic: true
  });
})();
