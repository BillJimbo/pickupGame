// The 1992 Toyota 4Runner SR5 V6 (second generation, N120 / N130): now a steel body of its own on the Hilux frame,
// four doors and a one-piece roof, independent front suspension on torsion bars and leaf springs at the back. The
// 3VZ-E 3.0 V6 (150 hp at 4,800 rpm, 244 Nm / 180 lb-ft at 3,400), the R150F five-speed, a part-time transfer case with
// a 2.566 low range and 4.10 axles on 225/75R15s. 4.48 m long, 1.69 wide over the black fender flares, 1.71 high, 2.625 m
// between the axles, 1.43 m track, 1,730 kg. The 1992 face: a black grille in a chrome frame between rectangular
// headlamps, amber lamps wrapping round the corners; a tailgate with a wind-down window between tall tail lamps.
{   // (a block, so the helper stays out of the shared scope)
// The black flare round a wheel opening, for the smooth body: short patches stepping round the arch (radius 0.47 about
// a center 0.38 up) from where it leaves the sill, 7 cm wide
const flareRing = a => Array.from({length: 14}, (_, k) => {
  const t0 = 0.3 + (Math.PI - 0.6) * k / 14, t1 = 0.3 + (Math.PI - 0.6) * (k + 1) / 14, us = [], zs = [];
  for (const t of [t0, t1]) for (const R of [0.47, 0.54]) { us.push(a + R * Math.cos(t)); zs.push(0.38 + R * Math.sin(t)); }
  return ['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +(Math.min(...zs) - 0.01).toFixed(3), +Math.max(...zs).toFixed(3), 'trim', {off: 0.004}];
});
defineCar('runner92', {
  car: {
    short: '4Runner SR5 V6', year: 1992, drive: 'rear', partTime: true, lowRange: 2.566, mass: 1730, r: 0.36, fd: 4.1,
    gears: [3.83, 2.062, 1.436, 1.0, 0.838], rev: 4.22,
    hp: 150, hpRpm: 4800, peakTq: 244, tqPeak: 3400, idle: 750, redline: 5500, gaugeMax: 6000, wb: 2.625, front: 0.54, cyl: 6, inertia: 3,
    lowFrac: 0.72, idleTq: 0.3, grip: [0.8, 0.8], eyeH: 1.42, eyeHor: 0.47, paint: '#284766', cgH: 0.8, dragMul: 1.42,
    offGrip: 0.7, offDrag: 0.8, travel: [0.16, 0.21], bodyRoll: 0.08, leafHop: true,
    dims: {len: 4.48, wid: 1.69, hgt: 1.71},
    engine: '3VZ-E 3.0 V6: 150 hp at 4,800 rpm, 244 Nm (180 lb-ft) at 3,400 rpm',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). Heavy, and the V6 has to work to move it',
    blurb: 'A 1992 Toyota 4Runner SR5 V6: four doors, a steel roof, the 3.0 V6 and a five-speed, part-time four-wheel drive with low range on {k:h}. The one that took the 4Runner from trail truck to family car without losing the trail.',
    // Its real size: 4.48 m long (0.80 m ahead of the front axle, 1.055 behind the rear), 1.69 wide over the flares,
    // 1.71 high, axles 2.625 m apart, 1.43 m track, 225/75R15s on six-slot alloys
    shape: {track: 0.715, tw: 0.115, axles: [-1.3125, 1.3125], hub: '#b9bbb5', parts: parts(
      // Underneath: the front differential and its half shafts (independent front), the rear axle and its leaf packs, the
      // frame, transfer case and fuel tank, the skid plate and the spare under the back
      full('k', 1.2, 1.44, 0.2, 0.24, 0.44), full('k', 1.26, 1.36, 0.59, 0.32, 0.4), full('k', 1.0, 1.7, 0.5, 0.44, 0.5),
      full('k', -1.39, -1.24, 0.59, 0.3, 0.4), full('k', -1.43, -1.19, 0.17, 0.21, 0.46), sym('k', -1.95, -0.7, 0.44, 0.52, 0.42, 0.48),
      sym('k', -2.2, 1.96, 0.36, 0.44, 0.46, 0.56), full('k', -1.19, 1.2, 0.06, 0.34, 0.42),
      full('k', -0.15, 0.28, 0.2, 0.32, 0.5), full('k', -0.98, -0.3, 0.34, 0.36, 0.5),
      full('k', 1.5, 1.98, 0.44, 0.28, 0.31), full('k', -2.22, -1.52, 0.36, 0.33, 0.53),
      // The face: the chrome bumper with its rubber strip and the black apron under it, the black grille with a chrome
      // frame and a plain badge, rectangular headlamps, amber lamps wrapping round the corners
      nose(1.69, 2.0, 0.8, 0.6, 0.85, 0.47), nose(1.75, 2.0, 0.8, 0.85, 1.1, 0.47),
      full('c', 2.0, 2.11, 0.83, 0.6, 0.78), full('k', 2.11, 2.115, 0.72, 0.67, 0.71), full('k', 1.92, 2.04, 0.7, 0.5, 0.6),
      full('k', 2.0, 2.03, 0.45, 0.87, 1.04), full('c', 2.0, 2.04, 0.46, 1.04, 1.07), full('c', 2.0, 2.04, 0.46, 0.85, 0.87),
      full('c', 2.03, 2.035, 0.44, 0.93, 0.94), full('c', 2.03, 2.035, 0.44, 0.97, 0.98), full('c', 2.03, 2.05, 0.08, 0.94, 1.0),
      sym('k', 1.99, 2.02, 0.46, 0.73, 0.86, 1.06), sym('hl', 2.0, 2.04, 0.48, 0.72, 0.88, 1.04), sym('am', 2.0, 2.035, 0.72, 0.8, 0.88, 1.04),
      sym('am', 1.86, 1.98, 0.8, 0.806, 0.88, 1.04),
      // The hood between the fenders and its lower front edge, the cowl rising to the windshield with the wipers in it
      sym('p', 0.66, 1.75, 0.47, 0.8, 0.85, 1.1), full('p', 0.66, 1.75, 0.47, 0.85, 1.08), full('p', 0.68, 1.92, 0.78, 1.1, 1.12),
      full('p', 1.92, 2.0, 0.78, 1.1, 1.11), full('p', 0.5, 0.68, 0.79, 1.08, 1.15), full('k', 0.55, 0.64, 0.7, 1.15, 1.165),
      // The black flares round each opening, and the wheel wells
      sym('k', 0.88, 1.75, 0.8, 0.845, 0.85, 0.91), sym('k', 1.7, 1.75, 0.8, 0.845, 0.6, 0.85), sym('k', 0.88, 0.93, 0.8, 0.845, 0.54, 0.85),
      full('k', 0.93, 1.7, 0.6, 0.5, 0.85), sym('p', 0.62, 0.88, 0.6, 0.8, 0.54, 0.85),
      sym('k', -1.75, -0.88, 0.8, 0.845, 0.85, 0.91), sym('k', -1.75, -1.7, 0.8, 0.845, 0.6, 0.85), sym('k', -0.93, -0.88, 0.8, 0.845, 0.54, 0.85),
      full('k', -1.7, -0.93, 0.6, 0.5, 0.85),
      // The four-door body to the window line: under the doors, over the rear opening and behind it; the black side
      // molding, door handles, mirrors, and the rocker's black edge
      full('p', -0.93, 0.66, 0.81, 0.52, 1.17), full('p', -1.7, -0.93, 0.81, 0.85, 1.17), full('p', -2.27, -1.7, 0.81, 0.6, 1.17),
      sym('ks', -2.2, 1.85, 0.81, 0.818, 0.8, 0.84), sym('k', -0.88, 0.62, 0.81, 0.818, 0.52, 0.56),
      sym('ks', 0.02, 0.14, 0.81, 0.818, 1.07, 1.1), sym('ks', -1.02, -0.9, 0.81, 0.818, 1.07, 1.1),
      sym('k', 0.48, 0.6, 0.81, 0.97, 1.22, 1.35), sym('k', 0.52, 0.58, 0.79, 0.83, 1.17, 1.23),
      // The tailgate, its handle, tall tail lamps with the reversing lamps in them, the step bumper in chrome with the
      // plate in its middle, and the tailpipe
      full('p', -2.285, -2.27, 0.62, 0.62, 1.16), full('k', -2.295, -2.285, 0.13, 1.06, 1.1), full('w', -2.296, -2.285, 0.15, 0.8, 0.95),
      sym('tl', -2.3, -2.26, 0.64, 0.8, 0.92, 1.14), sym('w', -2.3, -2.26, 0.64, 0.8, 0.85, 0.92), sym('tl', -2.3, -2.26, 0.64, 0.8, 0.68, 0.85),
      sym('c', -2.37, -2.26, 0.17, 0.82, 0.58, 0.72), full('c', -2.32, -2.26, 0.17, 0.58, 0.72), full('k', -2.37, -2.3, 0.17, 0.72, 0.73),
      sym('tr', -2.2, -2.12, 0.81, 0.815, 0.9, 0.95), [['c', -2.33, -2.1, -0.5, -0.44, 0.35, 0.41]],
      // The greenhouse: the windshield raked in steps, then the glass of both doors and the big rear quarter windows; the
      // blacked-out B- and C-pillars, the painted A- and D-pillars, the roof with its drip rails
      full('g', -2.22, 0.62, 0.79, 1.17, 1.31), full('g', -2.22, 0.47, 0.78, 1.31, 1.47), full('g', -2.22, 0.3, 0.765, 1.47, 1.63),
      sym('r', 0.54, 0.62, 0.77, 0.8, 1.17, 1.31), sym('r', 0.39, 0.47, 0.76, 0.79, 1.31, 1.47), sym('r', 0.2, 0.3, 0.745, 0.775, 1.47, 1.63),
      sym('rk', -0.53, -0.45, 0.775, 0.8, 1.17, 1.63), sym('rk', -1.22, -1.13, 0.775, 0.8, 1.17, 1.63), sym('r', -2.28, -2.08, 0.76, 0.805, 1.17, 1.63),
      full('r', -2.28, 0.2, 0.77, 1.63, 1.705), sym('k', -2.2, 0.2, 0.77, 0.785, 1.63, 1.66),
      // The tailgate window in its frame
      sym('r', -2.29, -2.22, 0.62, 0.8, 1.17, 1.63), full('r', -2.29, -2.22, 0.62, 1.58, 1.63), full('r', -2.29, -2.22, 0.62, 1.17, 1.22),
      full('g', -2.295, -2.29, 0.62, 1.22, 1.58),
      // Mud flaps behind the rear wheels
      sym('k', -1.78, -1.76, 0.62, 0.8, 0.28, 0.58))},
    ix: {dash: '#3a3b40', trim: '#4a4b52', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: square sides and a tight shoulder, black flares stepping out round both openings, the raked
    // windshield, a long flat roof and the upright tailgate with its window; four doors with black B- and C-pillars and
    // the big rear quarter windows; lamps, grille, seams and moldings as patches; bumpers, mirrors and the underbody as
    // parts; six-slot alloys
    smooth: {
      W: 0.845, nose: [1.9, 2.0, 6], tail: [-2.2, -2.27, 6], arch: [0.47, 0.38], track: 0.715,
      wv: [[-2.27, 0.959], [-1.84, 0.959], [-1.79, 1], [-0.84, 1], [-0.79, 0.959], [0.79, 0.959], [0.84, 1], [1.79, 1], [1.84, 0.959], [2.0, 0.959]],
      fender: {z: 0.92, in: [[-1.84, 0], [-1.79, 0.035], [-0.84, 0.035], [-0.79, 0], [0.79, 0], [0.84, 0.035], [1.79, 0.035], [1.84, 0]]},
      zs: [[-2.27, 1.16], [-2.22, 1.17], [0.56, 1.17], [0.62, 1.162], [0.7, 1.1], [0.8, 1.09], [1.88, 1.085], [1.94, 1.075], [2.0, 1.055]],
      cr: [[-2.27, 0], [-2.18, 0.006], [0.6, 0.006], [0.75, 0.014], [1.85, 0.014], [2.0, 0]],
      zb: [[-2.27, 0.62], [-2.1, 0.6], [-0.95, 0.6], [-0.88, 0.52], [0.62, 0.52], [0.7, 0.56], [1.7, 0.6], [2.0, 0.62]],
      rt: [[-2.27, 0.04], [0.6, 0.04], [0.7, 0.05], [2.0, 0.05]], rb: 0.04, bulge: 0.012,
      gh: {
        zr: [[-2.24, 1.7], [-2.2, 1.705], [0.0, 1.708], [0.12, 1.695], [0.2, 1.64], [0.4, 1.43], [0.64, 1.15]],
        Wb: 0.79, Wt: [[-2.24, 0.735], [0.0, 0.735], [0.4, 0.72], [0.64, 0.72]],
        ws: [0.17, 0.14], side: [0.58, -2.1, 0, 1.2], pillars: [[-0.53, -0.45, 'trim'], [-1.22, -1.13, 'trim']],
        back: {win: [1.22, 1.58], inset: 0.17}, belt: 0.8, edge: 1},
      decals: [
        // The face: the grille in its chrome frame with two chrome bars and a plain badge, the headlamps in black
        // surrounds, the amber lamps round the corners
        ['nose', -0.45, 0.45, 0.87, 1.04, 'trim'], ['nose', -0.46, 0.46, 1.04, 1.07, 'chrome'], ['nose', -0.46, 0.46, 0.85, 0.87, 'chrome'],
        ['nose', -0.44, 0.44, 0.93, 0.94, 'chrome', {off: 0.005}], ['nose', -0.44, 0.44, 0.97, 0.98, 'chrome', {off: 0.005}],
        ['nose', 0.46, 0.73, 0.86, 1.06, 'trim'], ['nose', 0.48, 0.72, 0.88, 1.04, 'lens', {lens: 1, off: 0.006}], ['nose', 0.73, 0.9, 0.88, 1.04, 'amber'],
        ['side', -2.2, -2.12, 0.9, 0.95, 'red'],
        ...flareRing(1.3125), ...flareRing(-1.3125),
        // Door shut lines (the rear door's runs down to the opening), the black molding along the side, door handles, the
        // rocker's black edge
        ['side', 0.615, 0.621, 0.54, 1.16, 'seam'], ['side', -0.47, -0.464, 0.53, 1.16, 'seam'], ['side', -0.51, -0.504, 0.53, 1.16, 'seam'],
        ['side', -1.16, -1.154, 0.88, 1.16, 'seam'], ['side', -0.9, -0.894, 0.53, 0.88, 'seam'],
        ['side', -1.78, 1.82, 0.8, 0.84, 'trim', {off: 0.004}], ['side', 0.02, 0.14, 1.07, 1.1, 'trim', {off: 0.004}], ['side', -1.02, -0.9, 1.07, 1.1, 'trim', {off: 0.004}],
        ['side', -0.86, 0.6, 0.52, 0.56, 'trim'],
        ['top', 0.68, 0.7, -0.74, 0.74, 'seam'], ['top', 0.55, 0.64, -0.7, 0.7, 'trim'],
        // The back: tall tail lamps with the reversing lamps in them, the tailgate's edges, its handle and a plain badge
        ['tail', 0.64, 0.8, 0.92, 1.14, 'red'], ['tail', 0.64, 0.8, 0.85, 0.92, 'clear'], ['tail', 0.64, 0.8, 0.68, 0.85, 'red'],
        ['tail', 0.6, 0.62, 0.62, 1.16, 'seam']],
      parts: [
        // Bumpers: chrome, the front's rubber strip and black apron, the rear's step pad, the plate box in its middle
        ['round', 2.0, 2.11, -0.83, 0.83, 0.6, 0.78, 'chrome', {rr: 0.025}], ['box', 2.108, 2.116, -0.72, 0.72, 0.67, 0.71, 'rubber', {one: true}],
        ['box', 1.92, 2.04, -0.7, 0.7, 0.5, 0.6, 'trim', {one: true}],
        ['round', -2.37, -2.25, -0.82, 0.82, 0.58, 0.72, 'chrome', {rr: 0.02}], ['box', -2.37, -2.3, -0.17, 0.17, 0.72, 0.732, 'rubber', {one: true}],
        // The badge, the tailgate handle and the plate (parts: the blunt ends stretch patches near the middle)
        ['box', 1.996, 2.01, -0.06, 0.06, 0.94, 1.0, 'chrome', {one: true}], ['box', -2.28, -2.266, -0.13, 0.13, 1.06, 1.1, 'trim', {one: true}],
        ['box', -2.28, -2.266, -0.15, 0.15, 0.8, 0.95, 'plate', {one: true}],
        // Mirrors on short arms
        ['round', 0.48, 0.6, 0.83, 0.97, 1.22, 1.35, 'trim', {rr: 0.025}], ['box', 0.52, 0.58, 0.78, 0.84, 1.17, 1.23, 'trim'],
        // Underneath: the frame, the front differential, the rear axle, leaf springs, skid plate, spare and tailpipe
        ['box', -2.2, 1.96, 0.36, 0.44, 0.46, 0.56, 'under'], ['round', 1.2, 1.44, -0.2, 0.24, 0.24, 0.44, 'under', {rr: 0.06, one: true}],
        ['cyl', 1.26, 1.36, -0.59, 0.59, 0.32, 0.4, 'under', {axis: 'v', one: true}], ['cyl', -1.39, -1.24, -0.59, 0.59, 0.3, 0.4, 'under', {axis: 'v', one: true}],
        ['round', -1.43, -1.19, -0.17, 0.21, 0.21, 0.46, 'under', {rr: 0.08, one: true}], ['box', -1.95, -0.7, 0.44, 0.52, 0.42, 0.48, 'under'],
        ['box', 1.5, 1.98, -0.44, 0.44, 0.28, 0.31, 'under', {one: true}], ['cyl', -2.22, -1.52, -0.36, 0.36, 0.33, 0.53, 'tire', {axis: 'z', one: true}],
        ['cyl', -2.33, -2.1, -0.5, -0.44, 0.35, 0.41, 'chrome', {axis: 'u'}],
        ['box', -1.78, -1.765, 0.62, 0.8, 0.28, 0.58, 'rubber']],
      wheel: {style: 'alloy', spokes: 6, hub: '#b9bbb5'}
    }
  },
  roster: {tier: 1, name: 'Toyota 4Runner SR5 V6', price: 2600, years: [1990, 1995]},
  family: 'Toyota 4Runner', gen: '2nd gen N120 (1990-95)',
  engine: ['Toyota 3VZ-E 3.0 V6', 180], maker: 'toyota', engineCost: 1600,
  swaps: ['runner99', 'runner86', 'ls1'],
  sound: ['v6', {lope: 0.12, gain: 1.0}], esl: 'v6',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'A340F four-speed automatic'},
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner92.cab3d = {parts: CARS.runner92.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.22, 0.62, -0.79, 0.79, 1.17, 1.63]])};
}
