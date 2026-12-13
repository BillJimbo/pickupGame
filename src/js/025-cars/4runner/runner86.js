// The 1985 Toyota 4Runner SR5 (first generation, N60): the Hilux 4x4 short-bed with the cab's back wall cut out and a
// removable fiberglass top bolted over the bed, so the back seat and the load space share one cabin. 1985 was the
// first year of the fuel-injected 22R-E (116 hp at 4,800 rpm, 190 Nm / 140 lb-ft at 2,800) and the last of the solid
// front axle on leaf springs (independent front suspension came for 1986). The W56 five-speed, a part-time transfer case
// with a 2.28 low range, 4.10 axles on 225/75R15s. 4.44 m long, 1.69 wide over the fender flares, 1.745 high, 2.615 m
// between the axles, about 1.43 m track, 1,590 kg. Two doors; a tailgate with a wind-down window under the top.
{   // (a block, so the helper stays out of the shared scope)
// The black flare round a wheel opening, for the smooth body: short patches stepping round the arch (radius 0.47 about
// a center 0.39 up) from where it leaves the sill, 7 cm wide
const flareRing = a => Array.from({length: 14}, (_, k) => {
  const t0 = 0.42 + (Math.PI - 0.84) * k / 14, t1 = 0.42 + (Math.PI - 0.84) * (k + 1) / 14, us = [], zs = [];
  for (const t of [t0, t1]) for (const R of [0.47, 0.54]) { us.push(a + R * Math.cos(t)); zs.push(0.39 + R * Math.sin(t)); }
  return ['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +(Math.min(...zs) - 0.01).toFixed(3), +Math.max(...zs).toFixed(3), 'trim', {off: 0.004}];
});
defineCar('runner86', {
  car: {
    short: '4Runner SR5', year: 1985, drive: 'rear', partTime: true, lowRange: 2.28, mass: 1590, r: 0.36, fd: 4.1,
    gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.091,
    hp: 116, hpRpm: 4800, peakTq: 190, tqPeak: 2800, idle: 800, redline: 5200, gaugeMax: 6000, wb: 2.615, front: 0.54, cyl: 4, inertia: 3,
    lowFrac: 0.74, idleTq: 0.32, grip: [0.78, 0.78], eyeH: 1.45, eyeHor: 0.47, paint: '#a8261f', cgH: 0.8, dragMul: 1.5,
    offGrip: 0.72, offDrag: 0.8, travel: [0.17, 0.22], bodyRoll: 0.09, leafHop: true,
    dims: {len: 4.44, wid: 1.69, hgt: 1.745},
    engine: '22R-E 2.4 fuel-injected four: 116 hp at 4,800 rpm, 190 Nm (140 lb-ft) at 2,800 rpm',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). A solid front axle on leaf springs, and the top comes off',
    blurb: 'A 1985 Toyota 4Runner SR5: a short-bed Hilux 4x4 wearing a fiberglass top, with the new fuel-injected 22R-E, a five-speed and the last solid front axle. Press {k:h} for four-wheel drive and again for low range. Slow, square and nearly unbreakable.',
    // Its real size: 4.44 m long (0.82 m ahead of the front axle, 1.0 behind the rear), 1.69 wide over the flares,
    // 1.745 high to the top, axles 2.615 m apart, 1.43 m track, 225/75R15s on white spoke wheels
    shape: {track: 0.715, tw: 0.115, axles: [-1.3075, 1.3075], hub: '#d9d7d0', parts: parts(
      // Underneath, in plain view on a 4x4: the solid axles with their diff housings, leaf packs, the frame, the skid plate
      // under the engine and the spare hung under the back of the bed
      full('k', 1.24, 1.38, 0.59, 0.3, 0.4), full('k', 1.2, 1.42, 0.17, 0.21, 0.46), sym('k', 0.72, 1.9, 0.44, 0.52, 0.42, 0.48),
      full('k', -1.38, -1.24, 0.59, 0.3, 0.4), full('k', -1.42, -1.19, 0.17, 0.21, 0.46), sym('k', -1.92, -0.7, 0.44, 0.52, 0.42, 0.48),
      sym('k', -2.16, 1.94, 0.36, 0.44, 0.48, 0.62), full('k', -1.19, 1.2, 0.06, 0.34, 0.42),
      full('k', 1.55, 1.99, 0.42, 0.28, 0.31), full('k', -2.17, -1.49, 0.36, 0.34, 0.54),
      full('k', -0.1, 0.3, 0.2, 0.32, 0.5), full('k', -0.98, -0.3, 0.34, 0.36, 0.5),                   // transfer case, fuel tank
      // The face: a chrome bumper on its brackets, the black grille with a chrome frame and a plain badge, single
      // rectangular headlamps in chrome bezels, amber parking lamps under them
      nose(1.69, 1.99, 0.8, 0.62, 0.86, 0.47), nose(1.75, 1.99, 0.8, 0.86, 1.13, 0.47),
      full('c', 2.0, 2.13, 0.83, 0.62, 0.79), full('k', 2.13, 2.135, 0.7, 0.69, 0.72), sym('k', 1.99, 2.01, 0.3, 0.4, 0.56, 0.62),
      full('k', 1.99, 2.02, 0.47, 0.85, 1.09), full('c', 1.99, 2.03, 0.48, 1.09, 1.12), full('c', 1.99, 2.03, 0.48, 0.83, 0.86),
      full('c', 2.02, 2.025, 0.46, 0.96, 0.975), full('c', 2.02, 2.025, 0.46, 0.92, 0.935), full('c', 2.02, 2.04, 0.1, 1.0, 1.06),
      sym('c', 1.98, 2.015, 0.48, 0.78, 0.93, 1.12), sym('hl', 1.99, 2.03, 0.51, 0.75, 0.96, 1.09), sym('am', 1.99, 2.025, 0.52, 0.74, 0.86, 0.92),
      sym('am', 1.79, 1.89, 0.8, 0.806, 0.96, 1.0),
      // The long flat hood between the fenders, its front edge a step lower, the cowl rising to the windshield with the
      // wipers lying in it
      sym('p', 0.6, 1.75, 0.47, 0.8, 0.86, 1.13), full('p', 0.6, 1.75, 0.47, 0.86, 1.1), full('p', 0.62, 1.91, 0.775, 1.13, 1.155),
      full('p', 1.91, 1.99, 0.775, 1.13, 1.145), full('p', 0.46, 0.62, 0.79, 1.1, 1.2), full('k', 0.5, 0.6, 0.7, 1.2, 1.215),
      // The fender flares, black, round each opening; the wheel wells behind them
      sym('k', 0.89, 1.73, 0.8, 0.845, 0.86, 0.92), sym('k', 1.69, 1.73, 0.8, 0.845, 0.62, 0.86), sym('k', 0.89, 0.93, 0.8, 0.845, 0.6, 0.86),
      full('k', 0.93, 1.69, 0.6, 0.5, 0.86), sym('p', 0.57, 0.89, 0.6, 0.8, 0.6, 0.86),
      sym('k', -1.73, -0.89, 0.8, 0.845, 0.86, 0.92), sym('k', -1.73, -1.69, 0.8, 0.845, 0.62, 0.86), sym('k', -0.93, -0.89, 0.8, 0.845, 0.6, 0.86),
      full('k', -1.69, -0.93, 0.6, 0.5, 0.86),
      // The two-door cab to the window line, its door handles and mirrors; a narrow gap, then the bed sides the top sits on
      full('p', -0.58, 0.6, 0.81, 0.58, 1.24), sym('c', -0.58, 0.57, 0.81, 0.816, 0.6, 0.63),
      sym('ks', -0.46, -0.34, 0.81, 0.818, 1.14, 1.17), sym('k', 0.44, 0.56, 0.81, 0.98, 1.29, 1.42), sym('k', 0.47, 0.53, 0.79, 0.83, 1.25, 1.3),
      full('k', -0.62, -0.58, 0.78, 0.62, 1.22),
      full('p', -0.93, -0.62, 0.81, 0.6, 1.24), full('p', -1.69, -0.93, 0.81, 0.86, 1.24), full('p', -2.2, -1.69, 0.81, 0.62, 1.24),
      sym('c', -0.93, -0.62, 0.81, 0.816, 0.62, 0.65), sym('tr', -2.13, -2.05, 0.81, 0.815, 0.95, 0.99),
      // The tailgate between the bed's corners, its handle; tall tail lamps with the reversing lamps in them; the step
      // bumper in chrome with the plate in its middle, and the tailpipe under it
      full('p', -2.215, -2.2, 0.62, 0.66, 1.22), full('k', -2.225, -2.215, 0.13, 1.12, 1.16),
      sym('tl', -2.23, -2.19, 0.63, 0.8, 0.84, 1.02), sym('w', -2.23, -2.19, 0.63, 0.8, 0.78, 0.84), sym('tl', -2.23, -2.19, 0.63, 0.8, 0.7, 0.78),
      sym('c', -2.31, -2.2, 0.17, 0.82, 0.6, 0.74), full('c', -2.26, -2.2, 0.17, 0.6, 0.74), full('k', -2.31, -2.24, 0.17, 0.74, 0.75),
      full('w', -2.266, -2.26, 0.15, 0.6, 0.73), [['c', -2.27, -2.05, -0.5, -0.44, 0.36, 0.42]],
      // The greenhouse: the windshield raked in steps, the door glass, then the top's long side windows between the
      // B-pillar and its wide rear corners; the cab's steel roof, and the fiberglass top a touch taller behind it
      full('g', -2.15, 0.57, 0.79, 1.24, 1.38), full('g', -2.15, 0.46, 0.785, 1.38, 1.53), full('g', -2.15, 0.34, 0.775, 1.53, 1.69),
      sym('r', 0.5, 0.57, 0.77, 0.8, 1.24, 1.38), sym('r', 0.39, 0.46, 0.765, 0.795, 1.38, 1.53), sym('r', 0.27, 0.34, 0.755, 0.785, 1.53, 1.69),
      sym('r', -0.64, -0.5, 0.775, 0.805, 1.24, 1.69), sym('r', -2.205, -1.95, 0.76, 0.805, 1.24, 1.69),
      full('r', -0.52, 0.3, 0.765, 1.69, 1.725), full('r', -2.205, -0.5, 0.8, 1.69, 1.745), full('rk', -0.52, -0.5, 0.79, 1.7, 1.745),
      // The top's back: a frame round the wind-down tailgate window
      sym('r', -2.21, -2.15, 0.6, 0.8, 1.24, 1.69), full('r', -2.21, -2.15, 0.6, 1.62, 1.69), full('r', -2.21, -2.15, 0.6, 1.24, 1.28),
      full('g', -2.215, -2.21, 0.6, 1.28, 1.62),
      // Mud flaps behind the rear wheels
      sym('k', -1.76, -1.74, 0.62, 0.8, 0.3, 0.6))},
    ix: {dash: '#2b2724', trim: '#3d3630', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a boxy lower body (tight shoulder, nearly flat sides) with black flares stepping out round both
    // openings, the cab's steep windshield and steel roof, the fiberglass top 2 cm taller behind the B-pillar, upright at
    // the back with the tailgate window in it; lamps, grille, seams and trim as patches; bumpers, mirrors, the underbody
    // and the spare as parts; white spoke wheels
    smooth: {
      W: 0.845, nose: [1.9, 1.99, 6], tail: [-2.13, -2.2, 6], arch: [0.47, 0.39], track: 0.715,
      wv: [[-2.2, 0.959], [-1.82, 0.959], [-1.77, 1], [-0.85, 1], [-0.8, 0.959], [0.8, 0.959], [0.85, 1], [1.77, 1], [1.82, 0.959], [1.99, 0.959]],
      fender: {z: 0.93, in: [[-1.82, 0], [-1.77, 0.035], [-0.85, 0.035], [-0.8, 0], [0.8, 0], [0.85, 0.035], [1.77, 0.035], [1.82, 0]]},
      zs: [[-2.2, 1.235], [-2.15, 1.24], [0.5, 1.24], [0.57, 1.232], [0.64, 1.16], [0.75, 1.145], [1.88, 1.14], [1.93, 1.13], [1.99, 1.11]],
      cr: [[-2.2, 0], [-2.1, 0.006], [0.55, 0.006], [0.7, 0.012], [1.85, 0.012], [1.99, 0]],
      zb: [[-2.2, 0.64], [-2.05, 0.62], [-0.62, 0.62], [-0.56, 0.58], [0.6, 0.58], [1.7, 0.62], [1.99, 0.64]],
      rt: 0.035, rb: 0.04, bulge: 0.012,
      gh: {
        zr: [[-2.17, 1.745], [-0.53, 1.745], [-0.5, 1.725], [0.28, 1.722], [0.33, 1.68], [0.46, 1.47], [0.6, 1.208]],
        Wb: 0.785, Wt: [[-2.17, 0.765], [-0.5, 0.765], [-0.45, 0.745], [0.6, 0.74]],
        ws: [0.31, 0.28], side: [0.52, -1.96, 0, 1.3], pillars: [[-0.64, -0.5, 'paint']],
        back: {win: [1.29, 1.62], inset: 0.2}, belt: 0.8, edge: 1},
      decals: [
        // The face: the black grille in its chrome frame, a plain badge, the headlamps in their bezels, parking lamps
        ['nose', -0.47, 0.47, 0.85, 1.09, 'trim'], ['nose', -0.48, 0.48, 1.09, 1.12, 'chrome'], ['nose', -0.48, 0.48, 0.83, 0.85, 'chrome'],
        ['nose', -0.46, 0.46, 0.96, 0.975, 'chrome', {off: 0.005}], ['nose', -0.46, 0.46, 0.92, 0.935, 'chrome', {off: 0.005}],
        ['nose', 0.48, 0.78, 0.93, 1.12, 'chrome'], ['nose', 0.51, 0.75, 0.96, 1.09, 'lens', {lens: 1, off: 0.006}], ['nose', 0.52, 0.74, 0.86, 0.92, 'amber'],
        ['side', 1.79, 1.89, 0.96, 1.0, 'amber'], ['side', -2.13, -2.05, 0.95, 0.99, 'red'],
        // The flares, black, over each opening
        ...flareRing(1.3075), ...flareRing(-1.3075),
        // Door and tailgate shut lines, the gap between cab and bed, door handles, the chrome rocker strips
        ['side', 0.56, 0.566, 0.6, 1.23, 'seam'], ['side', -0.585, -0.579, 0.6, 1.23, 'seam'], ['side', -0.625, -0.585, 0.64, 1.22, 'trim', {off: 0.002}],
        ['side', -0.46, -0.34, 1.14, 1.17, 'trim', {off: 0.004}], ['side', -0.58, 0.57, 0.6, 0.63, 'chrome'], ['side', -0.83, -0.625, 0.63, 0.66, 'chrome'],
        ['top', 0.62, 0.64, -0.74, 0.74, 'seam'], ['top', 0.5, 0.6, -0.7, 0.7, 'trim'],
        // The back: tall tail lamps with the reversing lamps between, the tailgate's edges and its handle
        ['tail', 0.63, 0.8, 0.84, 1.02, 'red'], ['tail', 0.63, 0.8, 0.78, 0.84, 'clear'], ['tail', 0.63, 0.8, 0.7, 0.78, 'red'],
        ['tail', 0.6, 0.62, 0.66, 1.22, 'seam']],
      parts: [
        // Bumpers: chrome, the front's rubber strip, the rear's step pad and the plate in its middle
        ['round', 2.0, 2.13, -0.83, 0.83, 0.62, 0.79, 'chrome', {rr: 0.025}], ['box', 2.128, 2.136, -0.7, 0.7, 0.69, 0.72, 'rubber', {one: true}],
        ['round', -2.31, -2.19, -0.82, 0.82, 0.6, 0.74, 'chrome', {rr: 0.02}], ['box', -2.31, -2.24, -0.17, 0.17, 0.74, 0.752, 'rubber', {one: true}],
        ['box', -2.322, -2.312, -0.15, 0.15, 0.6, 0.73, 'plate', {one: true}],
        // The badge and the tailgate handle (parts: the blunt ends stretch patches near the middle)
        ['box', 1.986, 2.0, -0.05, 0.05, 1.0, 1.06, 'chrome', {one: true}], ['box', -2.21, -2.196, -0.13, 0.13, 1.12, 1.16, 'trim', {one: true}],
        // Mirrors on short arms
        ['round', 0.44, 0.56, 0.84, 0.98, 1.29, 1.42, 'trim', {rr: 0.025}], ['box', 0.47, 0.53, 0.78, 0.85, 1.25, 1.3, 'trim'],
        // Underneath: the frame, the axles and their diffs, the leaf springs, the skid plate, the spare and the tailpipe
        ['box', -2.16, 1.94, 0.36, 0.44, 0.48, 0.6, 'under'], ['cyl', 1.24, 1.38, -0.59, 0.59, 0.3, 0.4, 'under', {axis: 'v', one: true}],
        ['round', 1.2, 1.42, -0.17, 0.21, 0.21, 0.46, 'under', {rr: 0.08, one: true}], ['cyl', -1.38, -1.24, -0.59, 0.59, 0.3, 0.4, 'under', {axis: 'v', one: true}],
        ['round', -1.42, -1.19, -0.17, 0.21, 0.21, 0.46, 'under', {rr: 0.08, one: true}], ['box', 0.72, 1.9, 0.44, 0.52, 0.42, 0.48, 'under'],
        ['box', -1.92, -0.7, 0.44, 0.52, 0.42, 0.48, 'under'], ['box', 1.55, 1.99, -0.42, 0.42, 0.28, 0.31, 'under', {one: true}],
        ['cyl', -2.17, -1.49, -0.36, 0.36, 0.34, 0.54, 'tire', {axis: 'z', one: true}],
        ['cyl', -2.27, -2.05, -0.5, -0.44, 0.36, 0.42, 'chrome', {axis: 'u'}],
        // Mud flaps behind the rear wheels
        ['box', -1.76, -1.745, 0.62, 0.8, 0.3, 0.6, 'rubber']],
      wheel: {style: 'truck', hub: '#e6e4dc'}
    }
  },
  roster: {tier: 1, name: 'Toyota 4Runner SR5', price: 4200, years: [1984, 1985]},
  family: 'Toyota 4Runner', gen: '1st gen N60 (1984-89)',
  engine: ['Toyota 22R-E 2.4 injected', 150], maker: 'toyota', engineCost: 1300,
  swaps: ['runner92', 'runner99', 'pickup4x4', 'ls1'], swapInto: ['pickup'],
  sound: ['pickup', {gain: 1.05}], esl: '22r',
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner86.cab3d = {parts: CARS.runner86.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.15, 0.57, -0.79, 0.79, 1.24, 1.69]])};
}
