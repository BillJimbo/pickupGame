// The Toyota Land Cruiser 250 series (from 2024; the Prado elsewhere, the Land Cruiser again in America), here a 2024
// "1958" with the round headlamps: the i-Force MAX hybrid, a T24A-FTS 2.4 turbo four (275 hp at 6,000 rpm, 430 Nm from
// 1,700) with a motor-generator in the eight-speed automatic's bell housing (36 kW, 250 Nm) fed by a 1.87 kWh nickel
// battery: 326 hp and 630 Nm together. Full-time four-wheel drive through a locking center differential (40/60), a
// two-speed transfer case (low range 2.566), on the TNGA-F frame. About 2,130 kg on 245/70R18s. Its real size: 4.925 m
// long, 1.98 wide over the flares, 1.87 high, the axles 2.85 m apart, a 1.665 m track, 0.88 m of overhang in front
// and 1.195 behind. The look: a deliberate throwback to the old 40s and 60s: a flat, upright face with a round
// headlamp at each end of a dark grille band under the hood's square lip, slab sides with a level belt and square black
// flares, a nearly flat hood, a short upright windshield, a flat roof, the belt stepping up under the last side window,
// an upright tailgate with slim lamps high in its corners and chunky black bumpers. No manual was offered: the gears
// below are the H151F five-speed from the older Land Cruisers, which Bill can graft in
defineCar('lc250', {
  car: {
    short: 'Land Cruiser 1958', year: 2024, drive: 'awd', awdFront: 0.4, mass: 2130, r: 0.4, fd: 3.909, gears: [4.081, 2.294, 1.49, 1.0, 0.881], rev: 4.313,
    lowRange: 2.566, tank: 68, wade: 0.7,
    hp: 326, hpRpm: 6000, peakTq: 630, tqPeak: 1700, idle: 700, redline: 6000, gaugeMax: 8000, wb: 2.85, front: 0.54, cyl: 4, inertia: 2.8,
    grip: [0.87, 0.87], eyeH: 1.62, eyeHor: 0.47, paint: '#b5a78a', cgH: 0.78, dragMul: 1.55, lowFrac: 0.6, idleTq: 0.36, stallRpm: 2000,
    offGrip: 0.72, offDrag: 0.78, travel: [0.22, 0.26], cam: {kind: 'vvt', name: 'Dual VVT-i'},
    stockTurbo: true, boostPsi: 18, spoolLo: 1300, spoolHi: 1800,
    // The motor works through the automatic's torque converter, where the game's hybrid assist (the Insight's, through a
    // clutch or CVT) does not reach, so the engine's figures here are the system's: 326 hp and 630 Nm together
    eff: 0.31,
    engine: 'T24A-FTS 2.4 turbo four, 275 hp at 6,000 rpm and 430 Nm from 1,700, plus a 36 kW motor: 326 hp and 630 Nm together',
    note: 'A hybrid: the motor in the gearbox fills in under the turbo four, 630 Nm together. No clutch: eight speeds shift themselves; press {k:h} for low range, stopped. Bill can graft in an H151F five-speed',
    blurb: 'A 2024 Toyota Land Cruiser 1958: the 250 series back in America, round headlamps and a square body that remember the old ones, a turbo-four hybrid with 630 Nm, full-time four-wheel drive and low range.',
    dims: {len: 4.925, wid: 1.98, hgt: 1.87},
    // u = 0 at mid-wheelbase: the bumper at +2.305 and -2.62. 245/70R18s, 80 cm tall
    shape: {track: 0.8325, tw: 0.1225, hub: '#7b7e80', axles: [-1.425, 1.425], parts: parts(
      // The chunky black bumper wrapping back to the flares, its silver skid plate, the black intake slot and small amber
      // lamps in its corners
      full('k', 2.2, 2.305, 0.8, 0.44, 0.74), sym('k', 2.2, 2.29, 0.8, 0.96, 0.45, 0.74), full('k', 1.95, 2.2, 0.955, 0.46, 0.74),
      full('c', 2.15, 2.31, 0.5, 0.4, 0.5), full('i', 2.305, 2.31, 0.5, 0.56, 0.66),
      sym('am', 2.29, 2.296, 0.82, 0.92, 0.62, 0.68),
      // The flat upright face: body-colored, the dark grille band right across it holding a round headlamp at each end
      // (a cross of two boxes each, inside a black ring), the plain badge in the middle, the hood's square lip over it all
      nose(2.08, 2.28, 0.955, 0.74, 1.2, 0.56),
      full('k', 2.28, 2.292, 0.88, 0.84, 1.1), sym('p', 2.28, 2.295, 0.88, 0.955, 0.74, 1.12), full('p', 2.28, 2.295, 0.88, 0.74, 0.84),
      sym('k', 2.292, 2.298, 0.61, 0.83, 0.86, 1.08), sym('hl', 2.294, 2.302, 0.65, 0.79, 0.88, 1.06), sym('hl', 2.294, 2.302, 0.63, 0.81, 0.9, 1.04),
      full('k', 2.292, 2.297, 0.5, 0.92, 0.94), full('k', 2.292, 2.297, 0.5, 1.0, 1.02), full('c', 2.292, 2.302, 0.1, 0.95, 0.99),
      full('p', 2.1, 2.305, 0.955, 1.1, 1.2),
      // The nearly flat hood, its raised middle, the black cowl
      full('p', 1.18, 2.1, 0.955, 1.15, 1.23), full('p', 1.35, 2.2, 0.55, 1.2, 1.245), full('k', 1.08, 1.18, 0.9, 1.23, 1.28),
      // The front fenders and the square black flares round the arches, the black well
      full('p', 0.955, 2.08, 0.955, 0.92, 1.18), full('p', 0.955, 1.18, 0.955, 1.18, 1.31), full('p', 1.95, 2.08, 0.955, 0.74, 0.92),
      sym('k', 0.95, 1.9, 0.955, 0.99, 0.88, 0.97), sym('k', 1.82, 1.95, 0.9, 0.99, 0.62, 0.92), sym('k', 0.9, 1.03, 0.9, 0.99, 0.62, 0.92),
      full('k', 0.97, 1.88, 0.66, 0.42, 0.92),
      // The slab-sided doors, their shut lines and black handles, the black cladding along the bottom and the rock rails
      full('p', -0.955, 0.955, 0.955, 0.6, 1.31), sym('k', -0.955, 0.955, 0.9, 0.965, 0.46, 0.6),
      sym('k', 0.94, 0.95, 0.955, 0.959, 0.6, 1.3), sym('k', -0.03, -0.02, 0.955, 0.959, 0.6, 1.3), sym('k', -0.96, -0.95, 0.955, 0.959, 0.94, 1.3),
      sym('ks', 0.3, 0.44, 0.955, 0.963, 1.12, 1.16), sym('ks', -0.68, -0.54, 0.955, 0.963, 1.12, 1.16),
      sym('k', -0.93, 0.93, 0.86, 0.985, 0.42, 0.46),
      // The rear arch the same way, the quarter panels and the belt stepping up under the last side window
      full('p', -1.895, -0.955, 0.955, 0.92, 1.31), full('p', -2.58, -1.895, 0.955, 0.74, 1.31), full('k', -2.5, -1.895, 0.955, 0.47, 0.74),
      sym('k', -1.9, -0.95, 0.955, 0.99, 0.88, 0.97), sym('k', -1.95, -1.82, 0.9, 0.99, 0.62, 0.92), sym('k', -1.03, -0.9, 0.9, 0.99, 0.62, 0.92),
      full('k', -1.88, -0.97, 0.66, 0.42, 0.92),
      full('p', -2.58, -1.98, 0.925, 1.31, 1.42),
      // The upright tailgate: slim tail lamps high on the corners wrapping round onto the quarters, the reversing lamps in
      // them, the plate in its recess low in the gate
      full('p', -2.59, -2.58, 0.86, 0.76, 1.31),
      sym('tl', -2.596, -2.58, 0.66, 0.955, 1.12, 1.3), sym('tl', -2.58, -2.46, 0.955, 0.962, 1.14, 1.29), sym('w', -2.598, -2.594, 0.7, 0.8, 1.14, 1.18),
      full('k', -2.594, -2.59, 0.2, 0.88, 1.06), full('w', -2.598, -2.594, 0.165, 0.9, 1.03),
      // The black rear bumper with its step, reflectors in its corners, the tailpipe out on the right
      full('k', -2.62, -2.5, 0.85, 0.47, 0.76), sym('k', -2.6, -2.5, 0.85, 0.955, 0.48, 0.76), full('c', -2.622, -2.52, 0.6, 0.76, 0.77),
      sym('tr', -2.606, -2.6, 0.86, 0.94, 0.52, 0.62), [['c', -2.63, -2.42, 0.55, 0.62, 0.41, 0.47]],
      // Black mirrors on their bases
      sym('k', 0.84, 1.0, 0.94, 1.12, 1.34, 1.49), sym('k', 0.9, 1.04, 0.88, 0.96, 1.31, 1.38),
      // The greenhouse: the short, upright windshield in steps, the side glass behind black B- and C-pillars (the last
      // window over the kick), the body-colored D-pillars, the flat roof and the upright tailgate glass under a little
      // spoiler with the high stop lamp
      full('g', -1.98, 1.16, 0.89, 1.31, 1.42), full('g', -2.3, 1.07, 0.875, 1.42, 1.57), full('g', -2.33, 0.97, 0.855, 1.57, 1.71), full('g', -2.36, 0.88, 0.835, 1.71, 1.82),
      full('r', -2.57, 0.93, 0.82, 1.82, 1.87),
      sym('rk', -0.07, 0.04, 0.885, 0.9, 1.31, 1.57), sym('rk', -0.07, 0.04, 0.85, 0.865, 1.57, 1.82),
      sym('rk', -1.03, -0.94, 0.885, 0.9, 1.31, 1.57), sym('rk', -1.03, -0.94, 0.85, 0.865, 1.57, 1.82),
      sym('r', -2.58, -2.26, 0.72, 0.905, 1.42, 1.57), sym('r', -2.575, -2.29, 0.72, 0.88, 1.57, 1.71), sym('r', -2.57, -2.32, 0.72, 0.86, 1.71, 1.82),
      full('g', -2.595, -2.57, 0.72, 1.4, 1.78),
      full('s', -2.61, -2.46, 0.76, 1.82, 1.86), full('tr', -2.614, -2.61, 0.16, 1.825, 1.845),
      // Underneath: the spare hung under the back, the rear axle and its differential, the front skid plate
      full('k', -2.46, -2.02, 0.38, 0.32, 0.46), full('k', -1.48, -1.37, 0.66, 0.34, 0.44), full('k', -1.56, -1.3, 0.16, 0.23, 0.5),
      full('k', 1.6, 2.15, 0.45, 0.33, 0.4),
      // The fuel door on the left rear quarter
      [['ks', -1.64, -1.48, -0.961, -0.955, 1.1, 1.22]])},
    ix: {dash: '#232322', trim: '#3c3b38', hoodY: 0.6, wheel: 4, cluster: 'box', upright: true, screen: true},
    // The Realistic body: a slab-sided box with its square black flares standing out to 1.98 m round the arches up to
    // the flare line (the plan's width multiplier and a fender step, the flares black decals and parts), a flat blunt
    // nose and a square tail. The shoulder runs level along the belt, kicking up behind the last door; the hood is nearly
    // flat. The greenhouse: the short upright windshield, a flat roof, the side glass behind black B- and C-pillars, the
    // body-colored D-pillar and the upright tailgate with its glass. The grille band, seams and lamps are patches; the
    // round headlamps are discs; bumpers, flares, mirrors, rails and the spoiler are parts; gray alloys
    smooth: {
      W: 0.99, nose: [2.12, 2.295, 6], tail: [-2.48, -2.59, 7], arch: [0.47, 0.43], bulge: 0.008, rb: 0.035,
      wv: [[-2.59, 0.965], [-1.97, 0.965], [-1.93, 1], [-0.92, 1], [-0.88, 0.965], [0.88, 0.965], [0.92, 1], [1.93, 1], [1.97, 0.965], [2.295, 0.965]],
      fender: {z: 0.97, in: [[-1.97, 0], [-1.93, 0.035], [-0.92, 0.035], [-0.88, 0], [0.88, 0], [0.92, 0.035], [1.93, 0.035], [1.97, 0]]},
      zs: [[-2.59, 1.4], [-2.54, 1.42], [-2.02, 1.42], [-1.94, 1.32], [-1.8, 1.31], [0.95, 1.31], [1.06, 1.28], [1.18, 1.235], [1.6, 1.225], [2.1, 1.205], [2.25, 1.2], [2.295, 1.17]],
      cr: [[1.1, 0], [1.25, 0.02], [2.15, 0.02], [2.295, 0]],
      zb: [[-2.59, 0.5], [-2.45, 0.47], [2.15, 0.47], [2.295, 0.5]],
      rt: [[-2.59, 0.035], [1.0, 0.035], [1.15, 0.05], [2.295, 0.05]],
      gh: {
        zr: [[-2.55, 1.82], [-2.5, 1.855], [-2.35, 1.868], [0.5, 1.87], [0.75, 1.86], [0.9, 1.8], [1.05, 1.58], [1.17, 1.32]],
        Wb: [[-2.55, 0.89], [1.0, 0.895], [1.17, 0.88]], Wt: [[-2.55, 0.82], [0.6, 0.83], [1.17, 0.82]],
        ws: [0.86, 0.82], side: [1.12, -2.28, 0.08, 1.42], pillars: [[-0.07, 0.04, 'trim'], [-1.03, -0.94, 'trim']],
        back: {win: [1.46, 1.78], inset: 0.14}},
      decals: [
        ['nose', -0.88, 0.88, 0.84, 1.1, 'trim'],                                                                                // the dark grille band
        ['nose', -0.5, 0.5, 0.92, 0.94, 'black', {off: 0.005}], ['nose', -0.5, 0.5, 1.0, 1.02, 'black', {off: 0.005}],           // its slots
        ['side', 0.94, 0.95, 0.6, 1.3, 'seam'], ['side', -0.03, -0.02, 0.6, 1.3, 'seam'], ['side', -0.96, -0.95, 0.94, 1.3, 'seam'],   // door shut lines
        ['side', 0.3, 0.44, 1.12, 1.16, 'trim', {off: 0.004}], ['side', -0.68, -0.54, 1.12, 1.16, 'trim', {off: 0.004}],         // door handles
        ['side', -0.955, 0.955, 0.46, 0.6, 'trim'], ['side', -2.5, -1.9, 0.47, 0.74, 'trim'], ['side', 1.9, 2.2, 0.46, 0.74, 'trim'],   // the black cladding
        ['side', -1.64, -1.48, 1.1, 1.22, 'seam', {s: -1}],                                                                       // the fuel door
        ['tail', 0.66, 1.08, 1.12, 1.3, 'red'], ['tail', 0.7, 0.8, 1.14, 1.18, 'clear', {off: 0.004}],                            // the slim tail lamps
        ['tail', -0.86, 0.86, 1.31, 1.317, 'seam'], ['tail', -0.86, 0.86, 0.78, 0.787, 'seam'],                                   // the tailgate's edges
        ['top', 1.18, 2.25, 0.93, 0.937, 'seam'], ['top', 1.35, 2.2, 0.55, 0.556, 'seam'], ['top', 1.08, 1.18, -0.9, 0.9, 'trim']],   // hood, its raised middle, cowl
      // (The headlamps, the badge and the plate are parts: a patch near the middle of so square a nose or tail would be
      // stretched across it)
      parts: [
        ['cyl', 2.288, 2.302, 0.61, 0.83, 0.86, 1.08, 'trim', {axis: 'u'}], ['cyl', 2.296, 2.306, 0.63, 0.81, 0.88, 1.06, 'lens', {axis: 'u', lens: 1}],   // round headlamps
        ['box', 2.292, 2.304, -0.1, 0.1, 0.95, 0.99, 'chrome'],                                                                   // the badge
        ['box', -2.594, -2.586, -0.2, 0.2, 0.88, 1.06, 'trim'], ['box', -2.598, -2.592, -0.165, 0.165, 0.9, 1.03, 'plate'],         // the plate in its recess
        ['round', 2.18, 2.305, -0.96, 0.96, 0.44, 0.74, 'trim', {rr: 0.04}], ['box', 2.15, 2.31, -0.5, 0.5, 0.4, 0.5, 'chrome'],   // the bumper, its skid plate
        ['box', 2.3, 2.308, -0.5, 0.5, 0.56, 0.66, 'black'], ['box', 2.288, 2.296, 0.82, 0.92, 0.62, 0.68, 'amber'],              // its slot, corner lamps
        ['round', 0.92, 1.93, 0.93, 0.99, 0.88, 0.97, 'trim', {rr: 0.02}], ['round', -1.93, -0.92, 0.93, 0.99, 0.88, 0.97, 'trim', {rr: 0.02}],   // the flares:
        ['round', 1.82, 1.95, 0.93, 0.99, 0.62, 0.92, 'trim', {rr: 0.02}], ['round', 0.9, 1.03, 0.93, 0.99, 0.62, 0.92, 'trim', {rr: 0.02}],     // a top and
        ['round', -1.03, -0.9, 0.93, 0.99, 0.62, 0.92, 'trim', {rr: 0.02}], ['round', -1.95, -1.82, 0.93, 0.99, 0.62, 0.92, 'trim', {rr: 0.02}], // two legs each
        ['round', 0.84, 1.0, 0.94, 1.12, 1.34, 1.49, 'trim', {rr: 0.035}], ['box', 0.9, 1.04, 0.88, 0.96, 1.31, 1.38, 'trim'],    // black mirrors
        ['box', -0.93, 0.93, 0.86, 0.985, 0.42, 0.46, 'trim'],                                                                    // the rock rails
        ['round', -2.61, -2.46, -0.76, 0.76, 1.82, 1.86, 'paint', {rr: 0.015}], ['box', -2.614, -2.608, -0.16, 0.16, 1.825, 1.845, 'red'],   // spoiler, stop lamp
        ['round', -2.62, -2.48, -0.955, 0.955, 0.47, 0.76, 'trim', {rr: 0.04}], ['box', -2.622, -2.52, -0.6, 0.6, 0.76, 0.77, 'chrome'],   // rear bumper, step
        ['box', -2.606, -2.598, 0.86, 0.94, 0.52, 0.62, 'dred'], ['cyl', -2.63, -2.42, 0.55, 0.62, 0.41, 0.47, 'chrome', {axis: 'u', one: true}],   // reflectors, tailpipe
        ['cyl', -2.46, -2.02, -0.38, 0.38, 0.32, 0.46, 'tire', {axis: 'z'}], ['box', 1.6, 2.15, -0.45, 0.45, 0.33, 0.4, 'under'],   // the spare, the skid plate
        ['cyl', -1.48, -1.37, -0.66, 0.66, 0.34, 0.44, 'under', {axis: 'v'}], ['round', -1.56, -1.3, -0.16, 0.16, 0.23, 0.5, 'under', {rr: 0.08}]],   // rear axle
      wheel: {style: 'alloy', spokes: 6, hub: '#7b7e80'}
    }
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser 1958 (250 series)', price: 52000, years: [2024, 2025], drive: 'AWD'},
  family: 'Toyota Land Cruiser', gen: '250 series (2024-)',
  engine: ['Toyota T24A-FTS 2.4 turbo hybrid', 190], maker: 'toyota', engineCost: 7500,
  swaps: ['lc300', 'lc200', 'ls1'],
  sound: ['twincam', {tw: [1400, 3400], whistle: 1.0, rasp: 0.45, gain: 0.92}],
  autoBox: {gears: [4.923, 3.153, 2.104, 1.678, 1.285, 1.0, 0.839, 0.667], rev: 3.295, name: 'Eight-speed automatic (Direct Shift-8AT)'},
  factoryBox: 'auto',
  safety: 'abs tcs',
  suv: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the tailgate glass kept)
CARS.lc250.cab3d = {parts: CARS.lc250.shape.parts.filter(p => p[0] !== 'g' || p[2] < -2.5).concat([['g', -2.3, 1.16, -0.89, 0.89, 1.31, 1.82]])};
