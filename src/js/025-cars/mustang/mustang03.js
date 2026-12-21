// The fourth Mustang (SN95, 1994-2004), here a 2003 Mach 1 on the 1999-2004 "New Edge" body: the 4.6 DOHC 32-valve
// V8 (305 hp at 5,800 rpm, 434 Nm / 320 lb-ft at 4,200), the Tremec TR-3650 five-speed (3.38 / 2.00 / 1.32 / 1.00 /
// 0.68, R 3.15) into a 3.55 axle, 245/45ZR17 tires on five-spoke polished wheels, 1,575 kg, ABS and traction control.
// 4.661 m (183.5 in) long, 1.857 wide, 1.32 high, axles 2.573 m (101.3 in) apart, 1.532 m track.
// The New Edge look: creased flanks, big swept headlamps reaching back into the fenders, a small honeycomb grille with
// a plain chrome emblem of our own, a body-color bumper with the lower intake, round fog lamps and a black chin
// spoiler; the Mach 1's shaker scoop standing up through the hood in a wide satin-black hood stripe and its black rocker
// stripes; the fake side scoops ahead of the rear wheels; the frameless door glass and a small quarter window; the short
// deck with a little spoiler; tail lamps of three vertical bars a side, the plate in the bumper, the twin tailpipes.
// Zinc yellow with black.
{
const P = parts(
  // The bumper cover with the lower intake, the round fog lamps and the black chin spoiler
  full('p', 2.15, 2.265, 0.6, 0.24, 0.52), sym('p', 2.02, 2.22, 0.6, 0.93, 0.24, 0.52), full('k', 2.262, 2.268, 0.45, 0.28, 0.4),
  sym('k', 2.218, 2.224, 0.58, 0.74, 0.28, 0.4), sym('hlt', 2.224, 2.23, 0.6, 0.72, 0.3, 0.38), full('k', 2.05, 2.24, 0.82, 0.15, 0.24),
  // The upper nose with the small honeycomb grille and its emblem, the big swept headlamps wrapping into the fenders,
  // amber side markers
  full('p', 1.95, 2.2, 0.4, 0.52, 0.68), sym('p', 1.95, 2.14, 0.4, 0.62, 0.52, 0.68),
  sym('p', 1.95, 1.98, 0.62, 0.93, 0.52, 0.7), sym('p', 1.98, 2.14, 0.62, 0.93, 0.52, 0.57), sym('p', 1.98, 2.04, 0.88, 0.93, 0.57, 0.7), full('k', 2.2, 2.212, 0.32, 0.53, 0.64), full('c', 2.212, 2.218, 0.035, 0.56, 0.61),
  sym('hl', 2.14, 2.205, 0.36, 0.62, 0.55, 0.67), sym('hl', 1.98, 2.14, 0.62, 0.88, 0.57, 0.7), sym('am', 1.86, 1.98, 0.92, 0.936, 0.58, 0.66),
  // The hood rising in steps to the cowl, the shaker scoop standing up through it, the satin-black hood stripe
  full('p', 1.85, 2.12, 0.86, 0.68, 0.73), full('p', 1.3, 1.85, 0.88, 0.73, 0.78), full('p', 0.62, 1.3, 0.88, 0.78, 0.83),
  full('dk', 1.85, 2.1, 0.34, 0.73, 0.736), full('dk', 1.3, 1.85, 0.34, 0.78, 0.786), full('dk', 0.66, 1.3, 0.34, 0.83, 0.836),
  full('k', 1.2, 1.62, 0.2, 0.76, 0.9), full('k', 1.62, 1.66, 0.17, 0.8, 0.88), full('k', 0.5, 0.62, 0.84, 0.83, 0.87),
  // The fender ahead of and over the front wheel, the arch lips and the black well
  full('p', 1.69, 2.02, 0.93, 0.24, 0.7), full('p', 0.88, 1.69, 0.93, 0.72, 0.8), full('k', 0.92, 1.65, 0.62, 0.26, 0.72),
  sym('p', 0.88, 0.95, 0.9, 0.93, 0.36, 0.72), sym('p', 1.62, 1.69, 0.9, 0.93, 0.36, 0.72),
  // The door with its seams and handle, the black rocker and the Mach 1's rocker stripe
  full('p', -0.5, 0.88, 0.93, 0.2, 0.86), sym('k', 0.6, 0.606, 0.93, 0.934, 0.28, 0.84), sym('k', -0.5, -0.494, 0.93, 0.934, 0.28, 0.86),
  sym('ks', -0.42, -0.3, 0.93, 0.937, 0.76, 0.785), sym('k', -0.85, 0.85, 0.91, 0.925, 0.17, 0.21), sym('dk', -0.85, 0.85, 0.93, 0.942, 0.26, 0.33),
  // The rear quarter: the fake side scoop with its lip, over the wheel, the well, the tail behind it, the deck
  full('p', -0.88, -0.5, 0.93, 0.2, 0.88), sym('k', -0.86, -0.62, 0.93, 0.935, 0.5, 0.7), sym('p', -0.88, -0.6, 0.93, 0.946, 0.7, 0.73),
  full('p', -1.69, -0.88, 0.93, 0.72, 0.9), full('k', -1.65, -0.92, 0.62, 0.26, 0.72),
  sym('p', -0.95, -0.88, 0.9, 0.93, 0.36, 0.72), sym('p', -1.69, -1.62, 0.9, 0.93, 0.36, 0.72),
  full('p', -2.3, -1.69, 0.93, 0.24, 0.92), full('p', -2.32, -1.45, 0.88, 0.92, 0.975), full('p', -1.55, -0.9, 0.62, 0.9, 0.95),
  // The tail: the dark lamp housings with three vertical red bars a side, the emblem between them
  full('p', -2.33, -2.3, 0.9, 0.52, 0.92), sym('k', -2.335, -2.33, 0.25, 0.86, 0.6, 0.84),
  sym('tl', -2.34, -2.335, 0.32, 0.45, 0.63, 0.81), sym('tl', -2.34, -2.335, 0.5, 0.63, 0.63, 0.81), sym('tl', -2.34, -2.335, 0.68, 0.81, 0.63, 0.81),
  full('c', -2.338, -2.33, 0.08, 0.7, 0.76),
  // The rear bumper cover with the plate in its recess, the black valance, the twin tailpipes
  full('p', -2.39, -2.28, 0.62, 0.24, 0.52), sym('p', -2.36, -2.2, 0.62, 0.92, 0.24, 0.52),
  full('k', -2.393, -2.39, 0.2, 0.28, 0.46), full('w', -2.396, -2.393, 0.155, 0.3, 0.44),
  full('k', -2.36, -2.2, 0.8, 0.18, 0.24), sym('c', -2.4, -2.28, 0.52, 0.6, 0.2, 0.27), full('k', -2.2, 2.05, 0.6, 0.15, 0.21),
  // The small spoiler on the deck, on two stands; body-color mirrors
  sym('s', -2.25, -2.18, 0.6, 0.66, 0.975, 1.0), full('s', -2.3, -2.12, 0.7, 0.99, 1.03), sym('p', 0.42, 0.56, 0.93, 1.03, 0.86, 0.96),
  // The greenhouse: the windshield in steps with body-color A-pillars, the frameless door glass, the roof
  full('g', -0.55, 0.58, 0.8, 0.86, 0.98), full('g', -0.55, 0.38, 0.77, 0.98, 1.1), full('g', -0.55, 0.16, 0.73, 1.1, 1.21),
  full('g', -0.55, -0.06, 0.69, 1.21, 1.28), full('r', -0.78, -0.02, 0.68, 1.28, 1.32),
  sym('r', 0.5, 0.58, 0.78, 0.8, 0.86, 0.98), sym('r', 0.3, 0.38, 0.75, 0.77, 0.98, 1.1), sym('r', 0.08, 0.16, 0.71, 0.73, 1.1, 1.21),
  sym('r', -0.14, -0.06, 0.67, 0.69, 1.21, 1.28),
  // The small quarter window behind its black frame, the sail panels and the rear glass sloping to the deck
  full('g', -0.95, -0.6, 0.8, 0.88, 0.98), full('g', -0.8, -0.6, 0.77, 0.98, 1.1),
  sym('rk', -0.6, -0.55, 0.795, 0.805, 0.88, 0.98), sym('rk', -0.6, -0.55, 0.765, 0.775, 0.98, 1.1), sym('rk', -0.6, -0.55, 0.725, 0.735, 1.1, 1.21),
  sym('r', -1.55, -0.95, 0.6, 0.8, 0.9, 0.98), sym('r', -1.3, -0.8, 0.62, 0.77, 0.98, 1.1), sym('r', -1.0, -0.55, 0.64, 0.73, 1.1, 1.21),
  sym('r', -0.8, -0.55, 0.66, 0.69, 1.21, 1.28),
  full('g', -1.5, -1.2, 0.6, 0.94, 1.04), full('g', -1.25, -0.95, 0.62, 1.04, 1.14), full('g', -1.0, -0.72, 0.64, 1.14, 1.23), full('g', -0.8, -0.7, 0.66, 1.23, 1.28));
defineCar('mustang03', {
  car: {
    short: 'Mach 1', year: 2003, drive: 'rear', mass: 1575, r: 0.326, fd: 3.55, gears: [3.38, 2.0, 1.32, 1.0, 0.68], rev: 3.15,
    hp: 305, hpRpm: 5800, peakTq: 434, tqPeak: 4200, idle: 650, redline: 6250, gaugeMax: 8000, wb: 2.573, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.99, 0.99], eyeH: 1.1, eyeHor: 0.45, paint: '#d6b72b', lowFrac: 0.72, idleTq: 0.33, cgH: 0.5, dragMul: 1.02,
    engine: '4.6 DOHC 32-valve V8: 305 hp at 5,800 rpm, 434 Nm at 4,200 rpm',
    note: 'A twin-cam V8 that wants revs, a live axle that wants care. The shaker shakes',
    blurb: 'A 2003 Mustang Mach 1: the New Edge body with a shaker scoop through the hood, the 4.6 twin-cam V8 and a five-speed, in yellow with black stripes.',
    dims: {len: 4.661, wid: 1.857, hgt: 1.32},
    shape: {track: 0.766, tw: 0.1225, hub: '#c9c9c4', axles: [-1.2865, 1.2865], parts: P},
    // Its cab: one windshield pane in place of the stepped glass (the quarter and rear glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.56).concat([['g', -0.55, 0.58, -0.8, 0.8, 0.86, 1.28]])},
    ix: {dash: '#1b1b1d', trim: '#2a2a2d', hoodY: 0.62, wheel: 4, cluster: 'pod'},
    // The smooth body: crisp creased flanks, the nose wedging down to the bumper, a high short deck; the greenhouse
    // with its sloping rear glass and small quarter windows; lamps, grille, stripes, scoops and seams are patches; the
    // shaker, chin spoiler, deck spoiler, mirrors and tailpipes are parts
    smooth: {
      W: 0.93, nose: [1.9, 2.265, 3], tail: [-2.2, -2.39, 4], arch: [0.39, 0.33], rt: 0.07, rb: 0.05, bulge: 0.03,
      zs: [[-2.39, 0.86], [-2.33, 0.93], [-2.2, 0.97], [-1.5, 0.975], [-0.9, 0.9], [-0.5, 0.87], [0.55, 0.86], [0.65, 0.84], [1.3, 0.79],
        [1.9, 0.73], [2.15, 0.68], [2.265, 0.56]],
      cr: [[-2.39, 0], [0.6, 0], [0.7, 0.012], [2.0, 0.01], [2.265, 0]],
      zb: [[-2.39, 0.26], [-2.25, 0.2], [2.1, 0.17], [2.265, 0.24]],
      gh: {
        zr: [[-1.52, 0.97], [-1.3, 1.03], [-1.0, 1.14], [-0.75, 1.24], [-0.55, 1.3], [-0.3, 1.32], [-0.05, 1.31], [0.05, 1.28], [0.2, 1.18],
          [0.38, 1.04], [0.55, 0.87], [0.58, 0.855]],
        Wb: [[-1.52, 0.66], [-1.1, 0.8], [-0.5, 0.82], [0.58, 0.8]], Wt: [[-1.52, 0.56], [-0.9, 0.66], [-0.2, 0.69], [0.58, 0.65]],
        ws: [0.08, 0.05], rw: [-0.68, -0.71], side: [0.55, -0.98, 1.0, 0.88], pillars: [[-0.6, -0.55, 'trim']]},
      decals: [
        ['nose', 0.36, 0.62, 0.55, 0.67, 'lens', {lens: 1}], ['nose', 0.62, 0.92, 0.57, 0.7, 'lens', {lens: 1}],                            // headlamps
        ['nose', -0.32, 0.32, 0.53, 0.64, 'trim'], ['nose', -0.45, 0.45, 0.28, 0.4, 'trim'], ['nose', 0.58, 0.74, 0.28, 0.4, 'trim'],
        ['nose', 0.6, 0.72, 0.3, 0.38, 'clear', {off: 0.005}],                                                                              // grille, intake, fog lamps
        ['side', 1.86, 1.98, 0.58, 0.66, 'amber'], ['side', -0.85, 0.85, 0.26, 0.33, 'black'], ['side', -0.85, 0.85, 0.17, 0.21, 'trim'],
        ['side', 0.6, 0.606, 0.28, 0.84, 'seam'], ['side', -0.5, -0.494, 0.28, 0.86, 'seam'], ['side', -0.42, -0.3, 0.76, 0.785, 'trim'],
        ['side', -0.86, -0.62, 0.5, 0.7, 'trim'],                                                                                         // side scoops
        ['tail', 0.25, 0.86, 0.6, 0.84, 'trim'], ['tail', 0.32, 0.45, 0.63, 0.81, 'red', {off: 0.005}], ['tail', 0.5, 0.63, 0.63, 0.81, 'red', {off: 0.005}],
        ['tail', 0.68, 0.81, 0.63, 0.81, 'red', {off: 0.005}], ['tail', -0.08, 0.08, 0.7, 0.76, 'chrome'], ['tail', -0.2, 0.2, 0.28, 0.46, 'trim'],
        ['tail', -0.155, 0.155, 0.3, 0.44, 'plate', {off: 0.005}],
        ['top', 0.66, 2.1, -0.34, 0.34, 'black'], ['top', 0.5, 0.62, -0.82, 0.82, 'trim'], ['top', -2.3, -1.52, 0.78, 0.786, 'seam']],    // hood stripe, cowl, deck seam
      parts: [
        ['round', 1.2, 1.62, -0.2, 0.2, 0.76, 0.9, 'black', {rr: 0.04, face: 'trim', one: 1}],                                             // the shaker
        ['round', 2.05, 2.24, -0.82, 0.82, 0.15, 0.22, 'trim', {rr: 0.015}],                                                                // chin spoiler
        ['box', 2.2, 2.214, -0.035, 0.035, 0.56, 0.61, 'chrome', {one: 1}],
        ['round', -2.3, -2.12, -0.7, 0.7, 0.99, 1.03, 'paint', {rr: 0.015}], ['round', -2.25, -2.18, 0.6, 0.66, 0.96, 1.0, 'paint', {rr: 0.01}],   // spoiler
        ['round', 0.42, 0.56, 0.93, 1.03, 0.86, 0.96, 'paint', {rr: 0.03}],                                                                 // mirrors
        ['cyl', -2.4, -2.28, 0.52, 0.6, 0.2, 0.27, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c9c9c4'}}
  },
  roster: {tier: 2, name: 'Ford Mustang Mach 1', price: 14000, years: [2003, 2004]},
  family: 'Ford Mustang', gen: '4th gen SN95 (1994-2004)',
  engine: ['Ford 4.6 DOHC V8', 240], maker: 'ford', engineCost: 4500,
  swaps: ['ls1'],
  sound: ['v8', {lope: 0.12, gain: 1.1, sub: 0.22}],
  autoBox: {gears: [2.84, 1.55, 1.0, 0.7], rev: 2.33, name: 'four-speed automatic'},
  safety: 'abs tcs', traffic: true, parked: true
});
}

// Every Mustang's engine fits every other Mustang, and the Fox body (fox87) takes each of them too: the Mustangs
// here, gathered by family once every car has loaded
afterCars(() => {
  const ids = Object.keys(CAR_DEFS).filter(id => CAR_DEFS[id].family === 'Ford Mustang');
  for (const id of ids) {
    const d = CAR_DEFS[id];
    for (const o of ids.concat('fox87')) if (o !== id && !d.swaps.includes(o)) d.swaps.push(o);
    if (!d.swapInto.includes('fox87')) d.swapInto.push('fox87');
  }
});
