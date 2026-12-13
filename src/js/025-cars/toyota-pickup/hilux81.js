// The 1981 Toyota Pickup SR5 4x4 (the N40 Hilux, 1979-83): the first factory four-wheel-drive Toyota pickup, here in
// its 1981 form with the new 22R 2.4 (96 hp at 4,800 rpm, 175 Nm / 129 lb-ft at 2,800, on a two-barrel carburetor,
// so no rev limiter) and the facelift's rectangular headlamps. A five-speed, a 4.375 axle ratio and a gear-driven
// transfer case: rear drive in 2H, the front axle locked in for 4H and 4L (2.28 low range), shifted with the
// special-ability key (CFG.partTime). Solid axles on leaf springs at both ends (a body that rolls and a rear that hops),
// manual steering, drum brakes behind. The short bed: 2.585 m between the axles, 4.33 m long, 1.69 m wide over
// the black arch moldings, 1.77 m tall, 1.37 m track, 7.00-15 tires on white spoke wheels; about 1,360 kg.
defineCar('hilux81', {
  car: {
    fuel: 'carb',   // the 22R on its carburetor: carb tuning, and it floats past the red line instead of cutting out
    short: 'Pickup SR5 4x4', year: 1981, drive: 'rear', partTime: true, mass: 1360, r: 0.368, fd: 4.375, gears: [3.785, 2.188, 1.4, 1.0, 0.851], rev: 4.0, lowRange: 2.28,
    hp: 96, hpRpm: 4800, peakTq: 175, tqPeak: 2800, idle: 750, redline: 5500, gaugeMax: 6000, wb: 2.585, front: 0.57, cyl: 4, inertia: 3, lowFrac: 0.76, idleTq: 0.3,
    limiter: false, float: 5800,
    grip: [0.76, 0.76], eyeH: 1.55, eyeHor: 0.47, paint: '#5e86ad', cgH: 0.76, dragMul: 1.45, travel: [0.15, 0.21], bodyRoll: 0.08, leafHop: true, heavySteer: true,
    offGrip: 0.72, offDrag: 0.8,
    engine: '22R 2.4 carbureted: 96 hp at 4,800 rpm, 175 Nm (129 lb-ft) at 2,800 rpm', note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). Leaf springs, manual steering, no limiter',
    blurb: 'A 1981 Toyota SR5 4x4: the new 22R, a five-speed, a transfer case with low range and solid axles on leaf springs at both ends. Press {k:h} to lock in the front axle, again for low range. Slow, simple and nearly impossible to kill.',
    dims: {len: 4.33, wid: 1.69, hgt: 1.77},
    // u = 0 at mid-wheelbase: the front axle at 1.2925, the rear at -1.2925. The nose is at 2.0 (the bumper to 2.09),
    // the cab runs from the cowl at 0.87 back to -0.17, the bed from -0.22 to the tailgate at -2.13 (the bumper to -2.23).
    // The belt line is at 1.23, the hood at 1.18, the bed rails at 1.21, the roof at 1.76; the wheel openings rise to 0.88.
    shape: {track: 0.685, tw: 0.1, hub: '#e6e2d6', axles: [-1.2925, 1.2925], parts: parts(
      // Underneath, in plain view under a 4x4: the frame rails, both solid axles with their diff housings, the leaf
      // packs, the transfer case and its two driveshafts, the front skid plate and the spare slung under the bed
      sym('k', -2.04, 1.95, 0.36, 0.44, 0.56, 0.66),
      full('k', 1.24, 1.345, 0.57, 0.33, 0.42), full('k', 1.2, 1.38, 0.15, 0.22, 0.47),
      full('k', -1.345, -1.24, 0.57, 0.33, 0.42), full('k', -1.4, -1.18, 0.16, 0.21, 0.48),
      sym('k', 0.74, 1.86, 0.44, 0.52, 0.42, 0.5), sym('k', -2.0, -0.62, 0.44, 0.52, 0.42, 0.5),
      full('k', -0.12, 0.24, 0.2, 0.36, 0.56), full('k', 0.24, 1.2, 0.035, 0.38, 0.44), full('k', -1.2, -0.12, 0.04, 0.4, 0.46),
      full('k', 1.5, 1.96, 0.42, 0.285, 0.315), sym('k', 1.56, 1.62, 0.3, 0.36, 0.315, 0.56), full('k', -2.06, -1.74, 0.3, 0.42, 0.56),
      // The front bumper: plain chrome, a middle and two corners wrapping back round the fenders, the plate in the
      // middle and the amber park and turn lamps set into it; a black valance behind it
      full('c', 2, 2.09, 0.42, 0.56, 0.71), sym('c', 1.98, 2.08, 0.42, 0.8, 0.56, 0.71), sym('c', 1.9, 1.98, 0.76, 0.81, 0.56, 0.71),
      full('w', 2.09, 2.095, 0.15, 0.58, 0.69), sym('am', 2.08, 2.086, 0.55, 0.72, 0.62, 0.67), full('k', 1.94, 1.98, 0.74, 0.5, 0.68),
      // The flat face: a middle and two corners, the black grille in a chrome surround with three bright bars and a
      // plain round badge, and the single rectangular headlamps in chrome bezels either side
      nose(1.86, 2, 0.79, 0.68, 1.16, 0.46),
      full('k', 2, 2.014, 0.46, 0.78, 1.08), full('c', 2, 2.02, 0.47, 1.08, 1.1), full('c', 2, 2.02, 0.47, 0.76, 0.78),
      full('c', 2.014, 2.02, 0.45, 0.85, 0.865), full('c', 2.014, 2.02, 0.45, 0.925, 0.94), full('c', 2.014, 2.02, 0.45, 1, 1.015),
      full('c', 2.02, 2.027, 0.06, 0.89, 1.03),
      sym('c', 2, 2.016, 0.47, 0.78, 0.82, 1.06), sym('hl', 2.01, 2.024, 0.5, 0.75, 0.85, 1.03),
      sym('am', 1.88, 1.96, 0.805, 0.811, 0.86, 0.92),                                                     // front side markers
      // The front fenders round an open arch, the flat hood standing a little proud between them, the black cowl vent
      full('p', 0.87, 1.715, 0.805, 0.88, 1.16), full('p', 1.715, 1.86, 0.805, 0.68, 1.16),
      full('p', 0.9, 1.86, 0.76, 1.16, 1.185), full('k', 0.86, 0.94, 0.76, 1.18, 1.21),
      full('k', 0.89, 1.7, 0.58, 0.45, 0.88), full('k', -1.7, -0.89, 0.58, 0.45, 0.88),                   // the wheel wells
      // The 4x4's black arch moldings, front and rear: over the top and down both edges of each opening
      sym('k', 0.85, 1.735, 0.805, 0.845, 0.88, 0.92), sym('k', 1.715, 1.745, 0.805, 0.845, 0.68, 0.92), sym('k', 0.84, 0.87, 0.805, 0.845, 0.62, 0.92),
      sym('k', -1.735, -0.85, 0.805, 0.845, 0.88, 0.92), sym('k', -1.745, -1.715, 0.805, 0.845, 0.62, 0.92), sym('k', -0.87, -0.84, 0.805, 0.845, 0.62, 0.92),
      // The cab to the belt line: the door with its handle and shut line, the black rocker molding below
      full('p', -0.17, 0.87, 0.805, 0.62, 1.23), sym('k', -0.15, 0.85, 0.78, 0.812, 0.58, 0.64),
      sym('ks', -0.07, 0.05, 0.805, 0.812, 1.11, 1.135), sym('ks', -0.1, -0.09, 0.805, 0.809, 0.66, 1.22),
      // Square mirrors on stalks at the front corners of the doors
      sym('c', 0.74, 0.78, 0.805, 0.87, 1.25, 1.27), sym('k', 0.72, 0.79, 0.87, 0.98, 1.23, 1.36),
      // The greenhouse: the windshield raked back in four steps between stepped A-pillars, the side glass behind it, the
      // flat roof with chrome drip rails, the wide B-pillars and the back wall round the rear window
      full('g', -0.12, 0.86, 0.775, 1.23, 1.35), full('g', -0.12, 0.74, 0.77, 1.35, 1.47), full('g', -0.12, 0.62, 0.765, 1.47, 1.59), full('g', -0.12, 0.51, 0.76, 1.59, 1.7),
      sym('p', 0.79, 0.86, 0.775, 0.785, 1.23, 1.35), sym('p', 0.67, 0.74, 0.77, 0.78, 1.35, 1.47), sym('p', 0.55, 0.62, 0.765, 0.775, 1.47, 1.59), sym('p', 0.44, 0.51, 0.76, 0.77, 1.59, 1.7),
      full('r', -0.17, 0.52, 0.76, 1.7, 1.76), sym('c', -0.17, 0.52, 0.76, 0.772, 1.685, 1.705),
      sym('r', -0.17, -0.06, 0.755, 0.78, 1.23, 1.7), sym('r', -0.17, -0.12, 0.5, 0.755, 1.23, 1.7),
      full('r', -0.17, -0.12, 0.5, 1.63, 1.7), full('p', -0.17, -0.12, 0.5, 1.23, 1.32), full('g', -0.17, -0.12, 0.5, 1.32, 1.63),
      full('k', -0.22, -0.17, 0.7, 0.62, 1.2),                                              // the dark gap between cab and bed
      // The bed: a dark floor between the walls, the sides above the rear arch and either side of it, the front wall, the
      // wheel housings standing up inside, the posts at the back corners and the tailgate between them with its pressed
      // center panel and latch handle; a black crossmember under it
      full('bf', -2.06, -0.3, 0.73, 0.86, 0.94),
      sym('p', -2.13, -0.22, 0.73, 0.805, 0.88, 1.21), sym('p', -2.13, -1.715, 0.73, 0.805, 0.62, 0.88), sym('p', -0.87, -0.22, 0.73, 0.805, 0.62, 0.88),
      full('p', -0.3, -0.22, 0.73, 0.94, 1.21), sym('p', -1.7, -0.88, 0.6, 0.73, 0.94, 1.06),
      sym('p', -2.13, -2.06, 0.66, 0.73, 0.66, 1.21), full('p', -2.13, -2.07, 0.66, 0.66, 1.19),
      full('p', -2.138, -2.13, 0.52, 0.82, 1.11), full('c', -2.145, -2.138, 0.07, 1.125, 1.15), full('k', -2.12, -2.04, 0.72, 0.58, 0.66),
      [['k', -0.72, -0.6, -0.812, -0.805, 1.01, 1.11]],                                                    // the fuel filler door, left side only
      // Tall tail lamps on the back corners (red over amber over the white reversing lamp), wrapping round onto the
      // bed sides as the rear markers
      sym('tl', -2.146, -2.13, 0.67, 0.8, 0.8, 1.04), sym('am', -2.146, -2.13, 0.67, 0.8, 0.74, 0.8), sym('w', -2.146, -2.13, 0.67, 0.8, 0.69, 0.74),
      sym('tl', -2.13, -2.06, 0.805, 0.811, 0.92, 1.02),
      // The chrome step bumper (a middle and two corners), the plate on it, and the tailpipe out under the left corner
      full('c', -2.23, -2.15, 0.4, 0.56, 0.7), sym('c', -2.22, -2.15, 0.4, 0.82, 0.56, 0.7),
      full('w', -2.235, -2.23, 0.15, 0.575, 0.685), [['c', -2.17, -2.04, -0.6, -0.53, 0.43, 0.48]],
      // The SR5's two-color tape stripes along the fender, the door and the bed side
      sym('dy', -0.17, 1.86, 0.806, 0.812, 1.03, 1.06), sym('dy', -2.13, -0.22, 0.806, 0.812, 1.03, 1.06),
      sym('dr', -0.17, 1.86, 0.806, 0.812, 1.07, 1.09), sym('dr', -2.13, -0.22, 0.806, 0.812, 1.07, 1.09))},
    ix: {dash: '#2b2a28', trim: '#3a3733', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a square-nosed lower body with a flat hood and fender tops, the cab's belt line a little higher, an
    // open six-foot bed with its tailgate; the upright cab with a raked windshield, the flat roof and the upright back
    // with its rear window. Lamps, grille, stripes and trim as patches; bumpers, mirrors, arch moldings and the running
    // gear under it as parts; white spoke wheels
    smooth: {
      W: 0.805, nose: [1.93, 2.005, 5], tail: [-2.07, -2.135, 6], arch: [0.43, 0.45], track: 0.685,
      rt: [[-2.135, 0.03], [-0.3, 0.03], [-0.17, 0.05], [0.87, 0.05], [0.95, 0.05], [2.005, 0.06]],
      zs: [[-2.135, 1.21], [-0.25, 1.21], [-0.17, 1.23], [0.86, 1.23], [0.93, 1.185], [1.95, 1.18], [2.005, 1.16]],
      cr: [[-0.17, 0], [0.9, 0], [1.0, 0.008], [1.9, 0.008], [1.98, 0]],
      zb: [[-2.135, 0.66], [-2.06, 0.62], [1.86, 0.68], [2.005, 0.68]], bulge: 0.02,
      open: [{u: [-2.07, -0.3], floor: 0.88, wall: 0.07, mat: 'bed'}],
      gh: {zr: [[-0.17, 1.75], [-0.12, 1.76], [0.45, 1.76], [0.53, 1.72], [0.86, 1.25], [0.9, 1.235]], Wb: 0.78, Wt: 0.755, ws: [0.5, 0.47],
        side: [0.8, -0.1, 0, 1.23], back: {win: [1.32, 1.63], inset: 0.26}, belt: 0.84},
      decals: [
        ['nose', 0.5, 0.75, 0.85, 1.03, 'lens', {lens: 1}], ['nose', 0.47, 0.78, 0.82, 1.06, 'chrome', {off: 0.002}],     // headlamps in their bezels
        ['nose', -0.46, 0.46, 0.78, 1.08, 'trim'], ['nose', -0.47, 0.47, 1.08, 1.1, 'chrome'], ['nose', -0.47, 0.47, 0.76, 0.78, 'chrome'],
        ['nose', -0.45, 0.45, 0.85, 0.865, 'chrome', {off: 0.004}], ['nose', -0.45, 0.45, 0.925, 0.94, 'chrome', {off: 0.004}], ['nose', -0.45, 0.45, 1, 1.015, 'chrome', {off: 0.004}],
        ['nose', -0.06, 0.06, 0.89, 1.03, 'chrome', {off: 0.006}],                                       // the badge
        ['side', 1.88, 1.96, 0.86, 0.92, 'amber'], ['side', -2.125, -2.06, 0.92, 1.02, 'red'],             // side markers
        ['tail', 0.67, 0.8, 0.8, 1.04, 'red'], ['tail', 0.67, 0.8, 0.74, 0.8, 'amber'], ['tail', 0.67, 0.8, 0.69, 0.74, 'clear'],
        ['tail', -0.66, 0.66, 1.185, 1.195, 'seam'], ['tail', 0.655, 0.665, 0.66, 1.19, 'seam'], ['tail', -0.52, 0.52, 0.82, 1.11, 'paint2', {off: 0.004}],
        ['tail', -0.07, 0.07, 1.125, 1.15, 'chrome'],                                                    // the tailgate, its panel and handle
        ['side', 0.87, 1.86, 1.03, 1.06, 'yellow'], ['side', -0.17, 0.87, 1.03, 1.06, 'yellow'], ['side', -2.13, -0.22, 1.03, 1.06, 'yellow'],
        ['side', 0.87, 1.86, 1.07, 1.09, 'flag'], ['side', -0.17, 0.87, 1.07, 1.09, 'flag'], ['side', -2.13, -0.22, 1.07, 1.09, 'flag'],
        ['side', -0.2, -0.19, 0.64, 1.21, 'trim'],                                                       // the gap between cab and bed
        ['side', -0.1, -0.09, 0.66, 1.22, 'seam'], ['side', 0.86, 0.87, 0.66, 1.22, 'seam'], ['side', -0.07, 0.05, 1.11, 1.135, 'trim', {off: 0.004}],
        ['side', -0.72, -0.6, 1.01, 1.11, 'trim', {s: -1}], ['side', -0.15, 0.85, 0.58, 0.64, 'trim'],
        ['top', 0.86, 0.94, -0.74, 0.74, 'trim'], ['top', 0.95, 1.9, 0.755, 0.762, 'seam']],
      parts: [
        ['round', 1.98, 2.09, -0.8, 0.8, 0.56, 0.71, 'chrome', {rr: 0.025}], ['round', 1.9, 2, 0.76, 0.81, 0.56, 0.71, 'chrome', {rr: 0.02}],
        ['box', 2.09, 2.096, -0.15, 0.15, 0.58, 0.69, 'plate'], ['box', 2.088, 2.094, 0.55, 0.72, 0.62, 0.67, 'amber'],
        ['round', -2.23, -2.15, -0.82, 0.82, 0.56, 0.7, 'chrome', {rr: 0.02}], ['box', -2.236, -2.23, -0.15, 0.15, 0.575, 0.685, 'plate'],
        ['box', 1.94, 1.98, -0.74, 0.74, 0.5, 0.68, 'trim'],
        ['round', 0.72, 0.79, 0.87, 0.98, 1.23, 1.36, 'trim', {rr: 0.015}], ['box', 0.74, 0.78, 0.8, 0.87, 1.25, 1.27, 'chrome'],
        ['round', 0.85, 1.735, 0.8, 0.845, 0.88, 0.925, 'trim', {rr: 0.01}],
        ['round', -1.735, -0.85, 0.8, 0.845, 0.88, 0.925, 'trim', {rr: 0.01}],
        ['box', -2.04, 1.95, 0.36, 0.44, 0.56, 0.66, 'under'],
        ['cyl', 1.24, 1.345, -0.57, 0.57, 0.33, 0.42, 'under', {axis: 'v'}], ['round', 1.2, 1.38, -0.15, 0.15, 0.22, 0.47, 'under', {rr: 0.06}],
        ['cyl', -1.345, -1.24, -0.57, 0.57, 0.33, 0.42, 'under', {axis: 'v'}], ['round', -1.4, -1.18, -0.16, 0.16, 0.21, 0.48, 'under', {rr: 0.07}],
        ['box', 0.74, 1.86, 0.44, 0.52, 0.42, 0.5, 'under'], ['box', -2.0, -0.62, 0.44, 0.52, 0.42, 0.5, 'under'],
        ['box', -0.12, 0.24, -0.2, 0.2, 0.36, 0.56, 'under'], ['cyl', 0.24, 1.2, -0.035, 0.035, 0.38, 0.44, 'under'], ['cyl', -1.2, -0.12, -0.04, 0.04, 0.4, 0.46, 'under'],
        ['box', 1.5, 1.96, -0.42, 0.42, 0.285, 0.315, 'under'], ['box', 1.56, 1.62, 0.3, 0.36, 0.315, 0.56, 'under'], ['cyl', -2.06, -1.74, -0.3, 0.3, 0.42, 0.56, 'tire', {axis: 'z'}],
        ['cyl', -2.17, -2.04, -0.6, -0.53, 0.43, 0.48, 'chrome']],
      wheel: {style: 'alloy', spokes: 6, hub: '#e6e2d6'}
    }
  },
  roster: {tier: 1, name: 'Toyota Pickup SR5 4x4', price: 2800, years: [1981, 1983], drive: 'AWD'},
  family: 'Toyota Pickup', gen: 'N40 SR5 4x4 (1979-83)',
  engine: ['Toyota 22R 2.4 carb', 150], maker: 'toyota', engineCost: 900,
  swaps: ['hilux75', 'pickup', 'hilux86', 'pickup4x4', 'supra3', 'ls1'],
  sound: 'pickup', esl: '22r',
  truck: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
CARS.hilux81.cab3d = {parts: CARS.hilux81.shape.parts.filter(p => p[0] !== 'g' || p[1] < -0.15).concat([['g', -0.12, 0.86, -0.775, 0.775, 1.23, 1.7]])};
