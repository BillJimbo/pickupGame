// The 2000 Toyota Land Cruiser (the UZJ100, the 100 Series), as sold in the US: the 2UZ-FE 4.7 four-cam V8 (230 hp at
// 4,800 rpm, 434 Nm / 320 lb-ft at 3,400), the A343F four-speed automatic, full-time four-wheel drive with a lockable
// center differential and a 2.488 low range, 4.10 axles; independent front suspension on torsion bars now, a coil-sprung
// solid axle at the back; ABS, and for 2000 stability and active traction control. 275/70R16s, 2,320 kg. 4.89 m long,
// 1.94 wide, 1.86 high on the roof rack, 2.85 m between the axles, a 1.61 m track. The look: bigger and rounder than the
// 80, body-color bumpers over a dark lower valance with the fog lamps in it, a chrome barred grille between large
// rectangular headlamps with the amber lamps wrapping round, broad flares blended into the fenders, body-color mirrors,
// a raked windshield and big side glass with black B- and C-pillars, and at the back a lift-up glass hatch over a drop-down
// tailgate between tall corner tail lamps, a red garnish across it. The manual gears are the H151F five-speed of the
// diesel 100s elsewhere, which Bill can graft in.
defineCar('lc100', {
  car: {
    short: 'Land Cruiser V8', year: 2000, drive: 'awd', awdFront: 0.5, lowRange: 2.488, mass: 2320, r: 0.395, fd: 4.1,
    gears: [4.081, 2.294, 1.49, 1.0, 0.881], rev: 4.313,
    hp: 230, hpRpm: 4800, peakTq: 434, tqPeak: 3400, idle: 650, redline: 5400, gaugeMax: 7000, wb: 2.85, front: 0.53, cyl: 8, inertia: 3.4,
    lowFrac: 0.74, idleTq: 0.38, stallRpm: 2100, grip: [0.82, 0.82], eyeH: 1.5, eyeHor: 0.47, paint: '#6e7275', cgH: 0.82, dragMul: 1.45,
    offGrip: 0.74, offDrag: 0.65, travel: [0.16, 0.22], bodyRoll: 0.08, wade: 0.7, snowBase: 0.5,
    dims: {len: 4.89, wid: 1.94, hgt: 1.86},
    engine: '2UZ-FE 4.7 four-cam V8: 230 hp at 4,800 rpm, 434 Nm (320 lb-ft) at 3,400 rpm',
    note: 'No clutch: R, N, D and it shifts itself. Full-time four-wheel drive, a quiet V8 and leather; press {k:h} for low range, stopped',
    blurb: 'A 2000 Toyota Land Cruiser, the 100 Series: the smooth 4.7 V8, a four-speed automatic, full-time four-wheel drive with low range, stability control, leather and wood, and still the frame and the rear axle to go anywhere. Press {k:h} for low range.',
    // Its real size: 4.89 m long (0.88 m ahead of the front axle, 1.16 behind the rear), 1.94 wide over the flares (1.86
    // at the doors), 1.86 high on the rack, axles 2.85 m apart, a 1.61 m track, 275/70R16s 79 cm tall on six-spoke alloys
    shape: {track: 0.805, tw: 0.135, hub: '#c3c5c1', axles: [-1.425, 1.425], parts: parts(
      // The face: the body-color bumper (a middle and two corners wrapping back to the arches) over the dark lower valance
      // with the fog lamps, the plate and the skid plate under it; the nose with the chrome grille, its bars and a plain
      // badge, the large headlamps and the amber lamps wrapping round the corners
      full('p', 2.18, 2.29, 0.5, 0.56, 0.74), sym('p', 1.96, 2.282, 0.5, 0.945, 0.56, 0.74),
      full('k', 2.16, 2.305, 0.84, 0.32, 0.56), sym('hl', 2.3, 2.31, 0.58, 0.76, 0.44, 0.52), full('w', 2.305, 2.311, 0.152, 0.41, 0.555),
      full('k', 2.0, 2.2, 0.62, 0.28, 0.318),
      nose(1.98, 2.2, 0.93, 0.74, 1.06, 0.5),
      full('k', 2.2, 2.208, 0.46, 0.79, 1.02),
      full('c', 2.2, 2.214, 0.48, 1.005, 1.025), full('c', 2.2, 2.214, 0.46, 0.78, 0.795), sym('c', 2.2, 2.214, 0.46, 0.48, 0.78, 1.025),
      full('c', 2.208, 2.212, 0.46, 0.86, 0.875), full('c', 2.208, 2.212, 0.46, 0.935, 0.95),
      full('c', 2.212, 2.22, 0.07, 0.86, 0.93),
      sym('hl', 2.19, 2.214, 0.49, 0.79, 0.8, 1.0), sym('am', 2.15, 2.208, 0.79, 0.934, 0.8, 1.0), sym('am', 2.02, 2.15, 0.934, 0.94, 0.82, 0.98),
      // The hood with its broad bulge, the black cowl
      full('p', 1.12, 2.2, 0.91, 1.06, 1.1), full('p', 1.2, 2.06, 0.52, 1.1, 1.118), full('k', 1.0, 1.12, 0.87, 1.1, 1.16),
      // The front fenders over the open arches, the flares blended round them (a top band, sloping shoulders and legs) and
      // the black wheel wells
      full('p', 0.925, 1.98, 0.93, 0.92, 1.06), full('p', 0.925, 1.02, 0.93, 1.06, 1.16), sym('p', 1.9, 2.0, 0.66, 0.93, 0.5, 0.92),
      sym('p', 1.04, 1.81, 0.93, 0.97, 0.89, 0.98), sym('p', 1.81, 1.94, 0.93, 0.97, 0.72, 0.95), sym('p', 0.91, 1.04, 0.93, 0.97, 0.72, 0.95),
      sym('p', 1.89, 1.96, 0.93, 0.97, 0.5, 0.72), sym('p', 0.89, 0.96, 0.93, 0.97, 0.47, 0.72),
      full('k', 0.96, 1.89, 0.65, 0.46, 0.92),
      // The four doors to the window line, the running boards, the shut lines, the side molding and the handles
      full('p', -0.925, 0.925, 0.93, 0.44, 1.16), sym('k', -0.9, 0.9, 0.78, 0.97, 0.34, 0.39),
      sym('k', -0.03, -0.024, 0.93, 0.935, 0.48, 1.15), sym('k', -0.93, -0.924, 0.93, 0.935, 0.98, 1.15),
      sym('ks', -0.92, 0.92, 0.93, 0.94, 0.68, 0.75),
      sym('ks', 0.02, 0.15, 0.93, 0.94, 1.02, 1.05), sym('ks', -0.9, -0.77, 0.93, 0.94, 1.02, 1.05),
      // The rear quarters over the rear arches with their flares, the wheel wells, the quarters behind them
      full('p', -1.925, -0.925, 0.93, 0.92, 1.16),
      sym('p', -1.81, -1.04, 0.93, 0.97, 0.89, 0.98), sym('p', -1.96, -1.81, 0.93, 0.97, 0.5, 0.95), sym('p', -1.04, -0.89, 0.93, 0.97, 0.47, 0.95),
      full('k', -1.89, -0.96, 0.65, 0.46, 0.92),
      full('p', -2.47, -1.925, 0.93, 0.5, 1.16),
      // The back: the tall corner tail lamps wrapping round, the reversing lamps under them, the red garnish across the
      // tailgate, its handle and the plate; the body-color bumper with its dark step
      // and valance, the tailpipe
      sym('tl', -2.485, -2.47, 0.68, 0.9, 0.86, 1.22), sym('tl', -2.47, -2.37, 0.93, 0.936, 0.88, 1.2), sym('w', -2.486, -2.47, 0.7, 0.88, 0.77, 0.85),
      full('tr', -2.48, -2.47, 0.68, 1.06, 1.16), full('c', -2.484, -2.48, 0.12, 1.0, 1.04), full('w', -2.48, -2.47, 0.152, 0.7, 0.852),
      full('p', -2.57, -2.46, 0.6, 0.48, 0.66), sym('p', -2.56, -2.26, 0.6, 0.945, 0.48, 0.66), full('k', -2.585, -2.47, 0.5, 0.64, 0.665),
      full('k', -2.55, -2.4, 0.84, 0.4, 0.48),
      [['c', -2.56, -2.3, -0.66, -0.6, 0.31, 0.37]],
      // The greenhouse, narrowing toward the top: the windshield raked back in three steps with the long side glass behind
      // it, the roof with its moldings, the black B- and C-pillars, the painted D-pillars and the glass hatch
      full('g', -2.3, 1.0, 0.895, 1.16, 1.37), full('g', -2.3, 0.78, 0.875, 1.37, 1.58), full('g', -2.3, 0.56, 0.855, 1.58, 1.78),
      full('r', -2.46, 0.58, 0.85, 1.78, 1.81), sym('rk', -2.42, 0.52, 0.845, 0.86, 1.775, 1.8),
      sym('r', 0.92, 1.004, 0.87, 0.905, 1.16, 1.374), sym('r', 0.7, 0.784, 0.85, 0.885, 1.37, 1.584), sym('r', 0.48, 0.564, 0.83, 0.865, 1.58, 1.78),   // A-pillars
      sym('rk', -0.06, 0.04, 0.874, 0.903, 1.16, 1.47), sym('rk', -0.06, 0.04, 0.854, 0.883, 1.47, 1.78),   // B
      sym('rk', -1.03, -0.95, 0.874, 0.903, 1.16, 1.47), sym('rk', -1.03, -0.95, 0.854, 0.883, 1.47, 1.78),   // C
      sym('r', -2.47, -2.3, 0.72, 0.895, 1.16, 1.47), sym('r', -2.47, -2.3, 0.72, 0.865, 1.47, 1.78),   // D
      full('p', -2.47, -2.3, 0.72, 1.16, 1.24), full('r', -2.47, -2.3, 0.72, 1.72, 1.78), full('g', -2.485, -2.47, 0.72, 1.24, 1.72),
      // The roof rack: two rails and two cross bars
      sym('k', -2.25, 0.3, 0.6, 0.66, 1.81, 1.86), full('k', 0.17, 0.23, 0.6, 1.82, 1.85), full('k', -1.5, -1.44, 0.6, 1.82, 1.85),
      // The body-color mirrors on black arms
      sym('k', 0.86, 0.92, 0.9, 0.98, 1.2, 1.26), sym('p', 0.81, 0.95, 0.98, 1.11, 1.17, 1.35),
      // Underneath: the independent front's differential and half shafts, the rear axle and its differential, the spare
      // tire hung under the back
      full('k', 1.3, 1.55, 0.2, 0.22, 0.48), sym('k', 1.39, 1.46, 0.2, 0.66, 0.36, 0.42),
      full('k', -1.48, -1.37, 0.66, 0.34, 0.45), full('k', -1.56, -1.3, 0.16, 0.2, 0.48),
      full('k', -2.42, -2.0, 0.36, 0.3, 0.46))},
    ix: {dash: '#2c2a28', trim: '#a89c88', hoodY: 0.66, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: rounder than the 80's, a soft shoulder and more tumblehome, the flares blended into the fenders, the
    // hood with its bulge a step below the window line, the raked windshield, a long roof and the upright back with the
    // glass hatch; black B- and C-pillars, painted D-pillars; lamps, grille, garnish, seams and moldings as patches; the
    // bumpers, valances, mirrors, roof rack, running boards and the running gear as parts; six-spoke alloys
    smooth: {
      W: 0.97, nose: [1.92, 2.21, 3.4], tail: [-2.38, -2.485, 9], arch: [0.5, 0.4], track: 0.805,
      wv: [[-2.485, 0.959], [-2.0, 0.959], [-1.94, 1], [-0.91, 1], [-0.85, 0.959], [0.85, 0.959], [0.91, 1], [1.94, 1], [2.0, 0.959], [2.21, 0.959]],
      fender: {z: 0.97, in: [[-2.0, 0], [-1.94, 0.04], [-0.91, 0.04], [-0.85, 0], [0.85, 0], [0.91, 0.04], [1.94, 0.04], [2.0, 0]]},
      zs: [[-2.485, 1.14], [-2.42, 1.16], [0.96, 1.16], [1.04, 1.135], [1.2, 1.112], [1.9, 1.09], [2.1, 1.07], [2.21, 1.03]],
      zb: [[-2.485, 0.66], [-2.4, 0.52], [-1.95, 0.48], [1.95, 0.48], [2.1, 0.56], [2.21, 0.74]],
      cr: [[-2.485, 0], [1.0, 0], [1.2, 0.012], [2.0, 0.012], [2.21, 0]],
      rt: [[-2.485, 0.09], [0.95, 0.09], [1.1, 0.1], [2.21, 0.1]], rb: 0.07, bulge: 0.03,
      gh: {
        zr: [[-2.465, 1.77], [-2.42, 1.8], [-2.2, 1.81], [0.36, 1.81], [0.5, 1.795], [0.56, 1.775], [0.78, 1.475], [0.99, 1.2], [1.02, 1.165]],
        Wb: [[-2.465, 0.885], [0.9, 0.895], [1.02, 0.89]], Wt: [[-2.465, 0.82], [0.4, 0.83], [0.56, 0.825]],
        ws: [0.53, 0.5], side: [0.95, -2.31, 0, 1.19], pillars: [[-0.06, 0.04, 'trim'], [-1.03, -0.95, 'trim']],
        back: {win: [1.24, 1.72], inset: 0.15}, belt: 0.7, edge: 1},
      decals: [
        ['nose', -0.46, 0.46, 0.78, 1.025, 'trim'], ['nose', -0.48, 0.48, 1.005, 1.025, 'chrome', {off: 0.005}], ['nose', -0.46, 0.46, 0.78, 0.795, 'chrome', {off: 0.005}],
        ['nose', -0.48, -0.46, 0.78, 1.025, 'chrome', {off: 0.005}], ['nose', 0.46, 0.48, 0.78, 1.025, 'chrome', {off: 0.005}],
        ['nose', -0.46, 0.46, 0.86, 0.875, 'chrome', {off: 0.004}], ['nose', -0.46, 0.46, 0.935, 0.95, 'chrome', {off: 0.004}],
        ['nose', 0.49, 0.79, 0.8, 1.0, 'lens', {lens: 1, off: 0.006}], ['nose', 0.795, 1.02, 0.8, 1.0, 'amber', {off: 0.005}],   // headlamps, corner lamps
        ['side', 2.02, 2.14, 0.82, 0.98, 'amber'],
        ['side', -0.92, 0.92, 0.68, 0.75, 'trim', {off: 0.004}],                                             // the side molding
        ['side', -0.03, -0.024, 0.48, 1.15, 'seam'], ['side', -0.93, -0.924, 0.98, 1.15, 'seam'], ['side', 0.925, 0.931, 0.5, 1.15, 'seam'],
        ['side', 0.02, 0.15, 1.02, 1.05, 'trim', {off: 0.004}], ['side', -0.9, -0.77, 1.02, 1.05, 'trim', {off: 0.004}],   // handles
        ['top', 1.0, 1.12, -0.87, 0.87, 'trim'],                                                             // the cowl
        ['tail', 0.68, 1.0, 0.86, 1.22, 'red'], ['tail', 0.7, 0.88, 0.77, 0.85, 'clear'],
        ['tail', -0.68, 0.68, 1.06, 1.16, 'dred'], ['tail', -0.72, 0.72, 1.2, 1.212, 'seam']],
      parts: [
        ['round', 2.16, 2.29, -0.94, 0.94, 0.55, 0.74, 'paint', {rr: 0.04}], ['round', 1.96, 2.2, 0.88, 0.945, 0.5, 0.74, 'paint', {rr: 0.03}],
        ['round', 2.15, 2.305, -0.86, 0.86, 0.32, 0.57, 'trim', {rr: 0.03}],
        ['box', 2.296, 2.31, 0.58, 0.76, 0.44, 0.52, 'clear'],
        ['box', 2.3, 2.311, -0.152, 0.152, 0.41, 0.555, 'plate'],
        ['box', 2.0, 2.2, -0.62, 0.62, 0.28, 0.325, 'under'],
        ['box', 2.2, 2.222, -0.07, 0.07, 0.86, 0.93, 'chrome'],                                              // the badge
        ['box', 1.02, 1.05, 0.06, 0.52, 1.16, 1.172, 'trim'],                                               // the wipers
        ['box', -0.9, 0.9, 0.78, 0.97, 0.34, 0.39, 'trim'],                                                  // the running boards
        ['round', 0.81, 0.95, 0.98, 1.11, 1.17, 1.35, 'paint', {rr: 0.035, face: 'trim'}], ['box', 0.86, 0.92, 0.9, 0.98, 1.2, 1.26, 'trim'],
        ['box', -2.25, 0.3, 0.6, 0.66, 1.805, 1.86, 'trim'], ['box', 0.17, 0.23, -0.6, 0.6, 1.82, 1.85, 'trim'], ['box', -1.5, -1.44, -0.6, 0.6, 1.82, 1.85, 'trim'],
        ['box', -2.42, 0.52, 0.84, 0.86, 1.775, 1.8, 'trim'],                                                 // the roof moldings
        // On the flat back, as thin plates: the tailgate's handle and the plate
        ['box', -2.486, -2.47, -0.12, 0.12, 1.0, 1.04, 'chrome'], ['box', -2.482, -2.47, -0.152, 0.152, 0.7, 0.852, 'plate'],
        ['round', -2.57, -2.44, -0.945, 0.945, 0.48, 0.66, 'paint', {rr: 0.035}], ['box', -2.585, -2.46, -0.5, 0.5, 0.64, 0.665, 'rubber'],
        ['box', -2.55, -2.4, -0.84, 0.84, 0.4, 0.48, 'trim'],
        ['cyl', -2.56, -2.3, -0.66, -0.6, 0.31, 0.37, 'chrome', {axis: 'u', one: true}],
        // Underneath: the front differential and half shafts, the rear axle and its differential, the spare
        ['round', 1.3, 1.55, -0.22, 0.22, 0.2, 0.48, 'under', {rr: 0.06}], ['cyl', 1.39, 1.46, -0.66, 0.66, 0.36, 0.42, 'under', {axis: 'v'}],
        ['cyl', -1.48, -1.37, -0.66, 0.66, 0.34, 0.45, 'under', {axis: 'v'}], ['round', -1.56, -1.3, -0.16, 0.16, 0.2, 0.48, 'under', {rr: 0.06}],
        ['cyl', -2.42, -2.0, -0.36, 0.36, 0.3, 0.46, 'tire', {axis: 'z'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#c3c5c1'}}
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser (100 Series)', price: 12500, years: [1998, 2002]},
  family: 'Toyota Land Cruiser', gen: 'UZJ100 (1998-2007)',
  engine: ['Toyota 2UZ-FE 4.7 V8', 230], maker: 'toyota', engineCost: 3000,
  swaps: ['lc80', 'ram', 'ls1'],
  sound: ['v8', {lope: 0.1, gain: 1.05, sub: 0.22, rasp: 0.1}], esl: 'sbc',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'A343F four-speed automatic'}, factoryBox: 'auto',
  safety: 'abs tcs',
  suv: true
});
// The cab's outline: the model's parts with one windshield pane in place of the stepped glass
CARS.lc100.cab3d = {parts: CARS.lc100.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.3, 1.0, -0.895, 0.895, 1.16, 1.78], ['g', -2.485, -2.47, -0.72, 0.72, 1.24, 1.72]])};
