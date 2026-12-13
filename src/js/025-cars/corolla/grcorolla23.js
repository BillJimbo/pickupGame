// The 2023 Toyota GR Corolla Circuit Edition: the Corolla hatchback rebuilt by Gazoo Racing round the GR Yaris's
// G16E-GTS, a 1.6 turbo three (one ball-bearing turbo, direct and port injection, three tailpipes): 300 hp at 6,500 rpm
// and 370 Nm from 3,000 to 5,500, a six-speed manual that blips its own downshifts, and GR-Four all-wheel drive with a
// clutch pack at the back sharing the drive 60/40, 50/50 or 30/70 at a dial, Torsen limited-slip differentials front and
// rear. About 1,485 kg on 235/40R18 Michelin Pilot Sport 4S tires. Its real size: 4.41 m long, 1.85 wide over the
// flared fenders (6 cm wider than the hatchback), 1.48 high, 2.64 m between the axles, about 1.59 / 1.62 m track. The
// Circuit Edition adds the bulged hood with two vents, a forged-carbon roof and a bigger roof spoiler. The face: the
// hatchback's slim lamps over a huge black mesh grille, tall black intakes at the corners and a splitter; vented front
// fenders, black skirts, blistered rear fenders, vents in the rear bumper corners and the three pipes in the middle
defineCar('grcorolla23', {
  car: {
    short: 'GR Corolla', year: 2023, drive: 'awd', awdFront: 0.6, mass: 1485, r: 0.322, fd: 3.941, gears: [3.538, 2.238, 1.535, 1.162, 0.917, 0.794], rev: 3.831, gate: 'l6',
    hp: 300, hpRpm: 6500, peakTq: 370, tqPeak: 3000, idle: 850, redline: 7000, gaugeMax: 8000, wb: 2.64, front: 0.61, cyl: 3, inertia: 3.6,
    grip: [1.12, 1.12], eyeH: 1.08, eyeHor: 0.44, paint: '#b5161f', cgH: 0.5, dragMul: 1.0, lowFrac: 0.72,
    cam: {kind: 'vvt', name: 'Dual VVT-i'},
    stockTurbo: true, boostPsi: 25, spoolLo: 2400, spoolHi: 3000, offBoost: 0.62,
    engine: 'G16E-GTS 1.6 turbo three, direct and port injection: 300 hp at 6,500 rpm, 370 Nm from 3,000 to 5,500 rpm', note: 'A rally car for the road. Three cylinders, a big turbo, all four wheels driven and a six-speed. Pick a torque split and go',
    blurb: 'The 2023 Toyota GR Corolla Circuit Edition: a 300 hp turbo three from the GR Yaris, GR-Four all-wheel drive with two Torsen differentials, a six-speed manual, wide fenders, a vented hood, a carbon roof and three tailpipes.',
    dims: {len: 4.41, wid: 1.85, hgt: 1.48},
    shape: {track: 0.795, tw: 0.1175, hub: '#3a3c40', axles: [-1.32, 1.32], parts: parts(
      // The bumper face: a middle and two corners, rounded back at the ends; the splitter, the huge black mesh grille
      // (narrower at the top), the tall black intakes at the corners running round to the wheel arches
      nose(2.17, 2.29, 0.82, 0.2, 0.64, 0.5), sym('p', 2.02, 2.17, 0.82, 0.9, 0.2, 0.68),
      full('k', 2.12, 2.3, 0.84, 0.12, 0.2), full('k', 2.285, 2.3, 0.6, 0.2, 0.52), full('k', 2.28, 2.295, 0.5, 0.52, 0.6),
      sym('k', 2.26, 2.296, 0.66, 0.82, 0.2, 0.54), sym('k', 2.1, 2.26, 0.82, 0.9, 0.24, 0.5),
      // The upper nose: the thin slot with a plain badge, the hatchback's slim headlamps sweeping back along the
      // fenders, amber turn signals at their outer ends
      nose(2.06, 2.27, 0.84, 0.64, 0.76, 0.42),
      full('k', 2.27, 2.28, 0.42, 0.62, 0.68), full('c', 2.275, 2.286, 0.06, 0.62, 0.68),
      sym('hl', 2.19, 2.275, 0.42, 0.76, 0.66, 0.745), sym('am', 2.12, 2.24, 0.76, 0.82, 0.67, 0.75), sym('hl', 1.96, 2.12, 0.82, 0.87, 0.69, 0.765),
      // The flared front fenders: ahead of the wheel, the arch with rounded corners, the wide lip over the tire, the black
      // well, and the vent behind the wheel
      full('p', 1.72, 2.02, 0.9, 0.2, 0.76), sym('p', 1.64, 1.72, 0.82, 0.92, 0.42, 0.76), sym('p', 0.92, 1.0, 0.82, 0.92, 0.42, 0.76),
      sym('p', 1.0, 1.64, 0.88, 0.925, 0.71, 0.79), full('k', 0.94, 1.7, 0.66, 0.24, 0.74),
      sym('k', 0.84, 0.92, 0.9, 0.925, 0.46, 0.68),
      // The hood rising in steps to the black cowl, the Circuit Edition's bulge down the middle with its two vents
      full('p', 1.72, 2.06, 0.86, 0.76, 0.8), full('p', 1.3, 1.72, 0.89, 0.76, 0.86), full('p', 0.92, 1.3, 0.9, 0.76, 0.92),
      full('p', 1.12, 1.78, 0.5, 0.86, 0.885), full('p', 0.92, 1.12, 0.5, 0.92, 0.935), sym('k', 1.3, 1.62, 0.14, 0.42, 0.885, 0.89),
      full('p', 0.8, 0.92, 0.9, 0.24, 0.95), full('k', 0.78, 0.9, 0.8, 0.94, 0.97),
      // The doors, the belt rising toward the back, the deep black side skirts, the shut lines, the handles
      full('p', -0.92, 0.8, 0.895, 0.24, 0.98), full('p', -0.92, 0.1, 0.89, 0.98, 1.0),
      sym('k', -0.95, 0.95, 0.84, 0.915, 0.14, 0.26),
      sym('k', 0.79, 0.8, 0.895, 0.9, 0.3, 0.96), sym('k', -0.08, -0.07, 0.895, 0.9, 0.26, 0.99),
      sym('ks', 0.18, 0.31, 0.895, 0.903, 0.86, 0.89), sym('ks', -0.72, -0.6, 0.895, 0.903, 0.88, 0.91),
      // The blistered rear fenders over the wide rear track: the arch, its lip and well, the haunch, the quarter behind
      sym('p', -1.0, -0.92, 0.82, 0.92, 0.42, 0.76), sym('p', -1.72, -1.64, 0.82, 0.92, 0.42, 0.76),
      sym('p', -1.64, -1.0, 0.88, 0.925, 0.71, 0.8), full('k', -1.7, -0.94, 0.66, 0.24, 0.74),
      full('p', -1.72, -0.92, 0.91, 0.76, 1.03), full('p', -1.98, -1.72, 0.905, 0.22, 1.02),
      // The hatch below the glass, the slim tail lamps on it wrapping round onto the quarters, the badge between them
      full('p', -2.07, -1.98, 0.8, 0.6, 1.0), sym('p', -2.05, -1.98, 0.8, 0.88, 0.6, 0.94),
      sym('tl', -2.085, -2.065, 0.36, 0.86, 0.87, 0.98), sym('tl', -2.03, -1.83, 0.88, 0.9, 0.88, 0.99), full('c', -2.074, -2.066, 0.07, 0.9, 0.96),
      // The rear bumper (a middle and corners) with the black vents in its corners and its reflectors, the plate, the
      // black diffuser and the three tailpipes in the middle
      nose(-2.1, -1.98, 0.86, 0.2, 0.62, 0.5), full('k', -2.11, -1.95, 0.8, 0.13, 0.3),
      sym('k', -2.106, -2.094, 0.66, 0.84, 0.3, 0.52),
      sym('tr', -2.106, -2.1, 0.6, 0.66, 0.36, 0.4), full('w', -2.106, -2.1, 0.26, 0.4, 0.54),
      [['c', -2.11, -2.0, -0.38, -0.29, 0.155, 0.235], ['c', -2.11, -2.0, -0.045, 0.045, 0.155, 0.235], ['c', -2.11, -2.0, 0.29, 0.38, 0.155, 0.235]],
      // Body-colored mirrors on black bases
      sym('p', 0.56, 0.72, 0.86, 1.04, 1.0, 1.1), sym('k', 0.6, 0.74, 0.8, 0.86, 0.98, 1.04),
      // The greenhouse: the long raked windshield in steps, the side glass, the black forged-carbon roof and the shark
      // fin; the black B-pillar and the rear door's frame, the thick body-colored C-pillar with its small quarter window
      full('g', -1.5, 0.82, 0.84, 1.0, 1.12), full('g', -1.36, 0.52, 0.8, 1.12, 1.24), full('g', -1.2, 0.22, 0.76, 1.24, 1.35),
      full('g', -1.05, -0.02, 0.72, 1.35, 1.405), full('rk', -1.2, -0.1, 0.7, 1.405, 1.455), full('rk', -1.74, -1.2, 0.68, 1.39, 1.44),
      full('k', -1.52, -1.36, 0.03, 1.44, 1.48),
      sym('rk', -0.12, -0.04, 0.83, 0.845, 1.0, 1.12), sym('rk', -0.12, -0.04, 0.79, 0.805, 1.12, 1.24), sym('rk', -0.12, -0.04, 0.75, 0.765, 1.24, 1.35),
      sym('rk', -0.98, -0.94, 0.83, 0.845, 1.0, 1.2),
      sym('r', -1.72, -1.5, 0.74, 0.86, 1.0, 1.4), sym('r', -1.5, -1.36, 0.74, 0.82, 1.12, 1.4), sym('r', -1.36, -1.2, 0.72, 0.78, 1.24, 1.4),
      // The rear window, raked hard, between the D-pillars, under the Circuit Edition's bigger spoiler with its side fins
      full('g', -2.0, -1.72, 0.7, 1.0, 1.12), full('g', -1.92, -1.72, 0.68, 1.12, 1.24), full('g', -1.84, -1.72, 0.66, 1.24, 1.36),
      sym('r', -2.02, -1.72, 0.7, 0.8, 1.0, 1.12), sym('r', -1.94, -1.72, 0.68, 0.78, 1.12, 1.24), sym('r', -1.86, -1.72, 0.66, 0.74, 1.24, 1.38),
      full('s', -1.98, -1.68, 0.64, 1.37, 1.42), sym('s', -1.98, -1.8, 0.6, 0.66, 1.3, 1.42))},
    ix: {dash: '#161618', trim: '#232327', hoodY: 0.655, wheel: 3, cluster: 'pod', screen: true},
    // The smooth body: the hatchback's, widened over the wheels. The fenders stand out 3 cm a side beyond the doors, the
    // hood carries the bulge with its two vents, the roof is black carbon. Lamps, the big grille and intakes, the fender
    // and bumper vents, skirts, diffuser, seams and the plate are decals; mirrors, the spoiler, the fin and the three
    // tailpipes are parts; dark 15-spoke 18-inch alloys
    smooth: {
      W: 0.925, nose: [1.86, 2.3, 2.4], tail: [-1.86, -2.11, 3.2], arch: [0.4, 0.335], track: 0.795,
      wv: [[-2.11, 0.96], [-1.8, 1.0], [-0.98, 1.0], [-0.8, 0.968], [0.8, 0.968], [0.98, 1.0], [1.75, 1.0], [2.3, 0.96]],
      zs: [[-2.11, 0.6], [-2.106, 0.9], [-2.085, 0.965], [-2.045, 0.995], [-1.8, 1.015], [-1.3, 1.025], [-0.6, 1.0], [0.2, 0.985], [0.7, 0.975],
        [0.86, 0.96], [1.05, 0.93], [1.35, 0.88], [1.65, 0.835], [1.9, 0.8], [2.1, 0.775], [2.22, 0.73], [2.28, 0.67], [2.3, 0.6]],
      cr: [[-2.0, 0], [0.86, 0], [1.05, 0.03], [1.9, 0.03], [2.2, 0]],
      zb: [[-2.11, 0.3], [-2.09, 0.2], [-1.95, 0.15], [-1.0, 0.145], [1.0, 0.145], [1.95, 0.14], [2.25, 0.13], [2.3, 0.3]],
      rt: [[-2.11, 0.08], [-1.8, 0.08], [-1.4, 0.05], [0.75, 0.05], [1.1, 0.08], [2.3, 0.08]], rb: 0.06, bulge: 0.035,
      gh: {
        zr: [[-2.04, 0.995], [-1.99, 1.09], [-1.92, 1.19], [-1.85, 1.28], [-1.78, 1.345], [-1.68, 1.385], [-1.4, 1.415], [-0.9, 1.442], [-0.4, 1.455],
          [-0.1, 1.45], [0.06, 1.43], [0.25, 1.335], [0.45, 1.215], [0.65, 1.095], [0.8, 1.0], [0.86, 0.962]],
        Wb: [[-2.0, 0.72], [-1.6, 0.8], [-1.0, 0.83], [0.5, 0.83], [0.8, 0.79], [0.86, 0.74]],
        Wt: [[-2.0, 0.6], [-1.6, 0.66], [-0.9, 0.7], [0.0, 0.7], [0.86, 0.6]],
        ws: [0.0, -0.03], rw: [-1.74, -1.77], side: [0.82, -1.55, 0.8, 1.02],
        pillars: [[-0.12, -0.04, 'trim'], [-0.98, -0.94, 'trim']],
        roofGlass: [-1.66, -0.06, 0]},                                                                            // (the forged-carbon roof, in the glass's dark gloss)
      decals: [
        ['nose', 0.42, 0.97, 0.66, 0.75, 'lens', {lens: 1}], ['nose', 0.9, 1.02, 0.67, 0.71, 'amber', {off: 0.004}],   // the slim headlamps, amber outboard
        ['nose', -0.42, 0.42, 0.62, 0.68, 'trim'], ['nose', -0.06, 0.06, 0.62, 0.68, 'chrome', {off: 0.005}],          // the slot and a plain badge
        ['nose', -0.6, 0.6, 0.2, 0.52, 'trim'], ['nose', -0.5, 0.5, 0.52, 0.6, 'trim'],                                // the huge mesh grille
        ['nose', -0.6, 0.6, 0.36, 0.38, 'rubber', {off: 0.004}],
        ['nose', 0.66, 0.92, 0.2, 0.54, 'trim'], ['nose', -0.86, 0.86, 0.12, 0.2, 'trim'], ['nose', -0.9, 0.9, 0.636, 0.642, 'seam'],
        ['tail', 0.36, 1.08, 0.87, 0.98, 'red'], ['tail', 0.3, 0.36, 0.88, 0.96, 'clear', {off: 0.004}],               // the slim tail lamps, wrapping round
        ['tail', -0.29, 0.29, 0.38, 0.56, 'trim'], ['tail', -0.26, 0.26, 0.4, 0.54, 'plate', {off: 0.004}],            // the plate in its recess
        ['tail', 0.66, 0.9, 0.3, 0.52, 'trim'], ['tail', 0.6, 0.66, 0.36, 0.4, 'dred', {off: 0.004}],                  // the corner vents, reflectors
        ['tail', -0.82, 0.82, 0.13, 0.3, 'trim'], ['tail', -0.88, 0.88, 0.618, 0.624, 'seam'], ['tail', -0.07, 0.07, 0.9, 0.96, 'chrome', {off: 0.004}],
        ['side', -0.95, 0.95, 0.14, 0.26, 'trim'], ['side', -1.55, 0.82, 0.995, 1.008, 'trim'],                         // the skirts, the window belt
        ['side', 0.84, 0.92, 0.46, 0.68, 'trim'],                                                                        // the fender vents
        ['side', -1.6, 0.9, 0.872, 0.878, 'seam'],
        ['side', 0.79, 0.8, 0.3, 0.96, 'seam'], ['side', -0.08, -0.07, 0.26, 0.99, 'seam'], ['side', -0.99, -0.98, 0.5, 1.0, 'seam'],   // door shut lines
        ['side', 0.18, 0.31, 0.86, 0.89, 'trim', {off: 0.004}], ['side', -0.72, -0.6, 0.88, 0.91, 'trim', {off: 0.004}],   // door handles
        ['top', 0.86, 0.95, -0.78, 0.78, 'trim'], ['top', 0.95, 2.08, 0.72, 0.728, 'seam']],                            // the cowl, the hood shut line
      parts: [
        ['round', 1.0, 1.8, -0.5, 0.5, 0.85, 0.915, 'paint', {rr: 0.04, zf: 0.85}],                                     // the hood bulge
        ['box', 1.3, 1.62, 0.14, 0.42, 0.88, 0.9, 'trim'],                                                               // its two vents
        ['round', -1.52, -1.36, -0.03, 0.03, 1.4, 1.48, 'black', {rr: 0.02, zf: 1.44}],                                // the shark fin
        ['round', -1.98, -1.66, -0.64, 0.64, 1.36, 1.405, 'paint', {rr: 0.015}],                                         // the bigger roof spoiler
        ['round', -1.98, -1.8, 0.6, 0.66, 1.28, 1.405, 'paint', {rr: 0.015}],                                             // its side fins
        ['box', -1.985, -1.975, -0.15, 0.15, 1.365, 1.382, 'red'],                                                       // the high brake lamp
        ['box', -2.11, -2.0, 0.29, 0.38, 0.155, 0.235, 'chrome', {back: 'liner'}], ['box', -2.11, -2.0, -0.045, 0.045, 0.155, 0.235, 'chrome', {back: 'liner'}],   // the three tailpipes
        ['round', 0.56, 0.72, 0.86, 1.04, 0.99, 1.1, 'paint', {rr: 0.035}]],                                            // the mirrors
      wheel: {style: 'alloy', spokes: 15, hub: '#3a3c40'}
    }
  },
  roster: {tier: 3, name: 'Toyota GR Corolla Circuit Edition', price: 38000, years: [2023, 2025]},
  family: 'Toyota Corolla', gen: 'GR Corolla (2023-)',
  engine: ['Toyota G16E-GTS 1.6 turbo three', 112], maker: 'toyota', engineCost: 9500,
  swaps: ['corolla20', 'alltrac91', 'supra4', 'k20'],
  sound: ['three', {tw: [2400, 5200], whistle: 1.3, rasp: 0.9, gain: 1.0, drive: 2}],
  safety: 'abs tcs'
});
// The cockpit takes its windshield from the tallest glass box, so it gets the same parts with one full-height pane
CARS.grcorolla23.cab3d = {parts: CARS.grcorolla23.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.5, 0.82, -0.84, 0.84, 1.0, 1.405], ['rk', -1.0, 0.3, -0.7, 0.7, 1.405, 1.455]])};
