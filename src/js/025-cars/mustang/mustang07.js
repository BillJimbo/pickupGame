// The fifth Mustang (S197, 2005-2014), here a 2007 GT from the first, most retro years: the 4.6 three-valve V8
// (300 hp at 5,750 rpm, 434 Nm / 320 lb-ft at 4,500), the Tremec TR-3650 five-speed (3.38 / 2.00 / 1.32 / 1.00 /
// 0.68, R 3.15) into a 3.31 axle, 235/55ZR17 tires on five-spoke wheels, 1,585 kg, ABS and traction control.
// 4.765 m (187.6 in) long, 1.877 wide, 1.384 high, axles 2.720 m (107.1 in) apart, 1.582 m track.
// The look the 1960s cars lent it: a long hood leaning forward over a deep, wide grille mouth with the GT's round fog
// lamps inside and a plain chrome emblem of our own; headlamps in their own housings at the corners; a high belt line
// with the C-shaped scallop down the side ending in a dark scoop ahead of the rear wheel; a fastback-like roof with a
// small black-framed quarter window; tail lamps of three vertical bars a side round a mock gas cap; the plate in the
// bumper, the twin tailpipes and a small deck spoiler. Grabber orange.
{
const P = parts(
  // The bumper fascia with its lower intake and black lip
  full('p', 2.18, 2.3, 0.62, 0.24, 0.52), sym('p', 2.05, 2.26, 0.62, 0.94, 0.24, 0.52), full('k', 2.295, 2.302, 0.5, 0.28, 0.42),
  full('k', 2.08, 2.25, 0.82, 0.16, 0.24),
  // The grille mouth set back under the hood's leaning edge, the fog lamps inside it, the emblem, its body-color frame
  full('k', 2.22, 2.27, 0.5, 0.56, 0.78), full('p', 2.18, 2.29, 0.5, 0.52, 0.56), sym('p', 2.1, 2.28, 0.5, 0.62, 0.52, 0.8),
  sym('hlt', 2.27, 2.28, 0.28, 0.42, 0.6, 0.72), full('c', 2.27, 2.282, 0.07, 0.64, 0.72),
  // The headlamp housings at the corners wrapping onto the fenders, the amber side markers
  sym('p', 1.95, 2.24, 0.62, 0.94, 0.52, 0.6), sym('hl', 2.12, 2.24, 0.62, 0.8, 0.6, 0.79), sym('hl', 2.0, 2.12, 0.8, 0.93, 0.6, 0.78),
  sym('p', 1.95, 2.0, 0.8, 0.94, 0.6, 0.8), sym('am', 1.88, 1.98, 0.935, 0.942, 0.6, 0.66),
  // The long hood leaning forward over the grille, rising to the black cowl
  full('p', 1.75, 2.29, 0.9, 0.8, 0.84), full('p', 1.2, 1.75, 0.9, 0.84, 0.87), full('p', 0.7, 1.2, 0.9, 0.87, 0.9), full('k', 0.58, 0.7, 0.86, 0.9, 0.93),
  // The fender ahead of and over the front wheel, the arch lips and the black well
  full('p', 1.78, 2.05, 0.94, 0.24, 0.6), full('p', 1.78, 1.95, 0.94, 0.6, 0.84), full('p', 0.94, 1.78, 0.94, 0.76, 0.88),
  full('k', 0.98, 1.74, 0.64, 0.26, 0.76), sym('p', 0.94, 1.0, 0.91, 0.94, 0.4, 0.76), sym('p', 1.72, 1.78, 0.91, 0.94, 0.4, 0.76),
  // The door with its seams and handle, the black rocker, the scallop's crease and its dark scoop ahead of the wheel
  full('p', -0.55, 0.94, 0.94, 0.2, 0.92), sym('k', 0.66, 0.666, 0.94, 0.944, 0.28, 0.9), sym('k', -0.55, -0.544, 0.94, 0.944, 0.28, 0.92),
  sym('ks', -0.46, -0.33, 0.94, 0.947, 0.8, 0.825), sym('k', -0.9, 0.9, 0.92, 0.935, 0.17, 0.21),
  sym('k', -0.74, 0.1, 0.94, 0.943, 0.655, 0.662), sym('k', -0.88, -0.74, 0.94, 0.945, 0.5, 0.66),
  // The rear quarter, over the wheel with its lips and well, the tail behind it, the deck
  full('p', -0.94, -0.55, 0.94, 0.2, 0.94), full('p', -1.78, -0.94, 0.94, 0.76, 0.97), full('k', -1.74, -0.98, 0.64, 0.26, 0.76),
  sym('p', -1.0, -0.94, 0.91, 0.94, 0.4, 0.76), sym('p', -1.78, -1.72, 0.91, 0.94, 0.4, 0.76),
  full('p', -2.38, -1.78, 0.94, 0.26, 0.98), full('p', -2.4, -1.5, 0.9, 0.98, 1.01), full('p', -1.6, -0.94, 0.64, 0.94, 1.02),
  // The tail: the dark lamp panels with three vertical red bars a side, the mock gas cap between them
  full('p', -2.41, -2.38, 0.92, 0.55, 1.0), sym('k', -2.416, -2.41, 0.3, 0.88, 0.7, 0.92),
  sym('tl', -2.42, -2.416, 0.36, 0.48, 0.72, 0.9), sym('tl', -2.42, -2.416, 0.53, 0.65, 0.72, 0.9), sym('tl', -2.42, -2.416, 0.7, 0.82, 0.72, 0.9),
  full('c', -2.42, -2.41, 0.07, 0.76, 0.86),
  // The rear bumper with the plate in its recess, the black valance, the twin tailpipes, the pan
  full('p', -2.465, -2.35, 0.64, 0.26, 0.55), sym('p', -2.44, -2.25, 0.64, 0.94, 0.26, 0.55),
  full('k', -2.468, -2.465, 0.19, 0.33, 0.5), full('w', -2.47, -2.468, 0.155, 0.35, 0.48),
  full('k', -2.43, -2.25, 0.82, 0.18, 0.26), sym('c', -2.47, -2.33, 0.55, 0.64, 0.2, 0.28), full('k', -2.25, 2.1, 0.62, 0.15, 0.21),
  // The small deck spoiler; body-color mirrors
  full('s', -2.42, -2.3, 0.75, 1.01, 1.04), sym('p', 0.5, 0.66, 0.94, 1.05, 0.93, 1.03),
  // The greenhouse: the windshield in steps with body-color A-pillars, the frameless door glass, the roof
  full('g', -0.6, 0.64, 0.82, 0.92, 1.04), full('g', -0.6, 0.44, 0.79, 1.04, 1.16), full('g', -0.6, 0.22, 0.75, 1.16, 1.27),
  full('g', -0.6, 0.0, 0.71, 1.27, 1.34), full('r', -0.8, 0.1, 0.7, 1.34, 1.384),
  sym('r', 0.56, 0.64, 0.8, 0.82, 0.92, 1.04), sym('r', 0.36, 0.44, 0.77, 0.79, 1.04, 1.16), sym('r', 0.14, 0.22, 0.73, 0.75, 1.16, 1.27),
  sym('r', -0.08, 0.0, 0.69, 0.71, 1.27, 1.34),
  // The small quarter window behind its black frame, the sail panels, the rear glass sloping to the deck
  full('g', -0.98, -0.64, 0.82, 0.94, 1.04), full('g', -0.85, -0.64, 0.79, 1.04, 1.16),
  sym('rk', -0.64, -0.6, 0.815, 0.825, 0.94, 1.04), sym('rk', -0.64, -0.6, 0.785, 0.795, 1.04, 1.16), sym('rk', -0.64, -0.6, 0.745, 0.755, 1.16, 1.27),
  sym('r', -1.62, -0.98, 0.64, 0.82, 0.94, 1.04), sym('r', -1.35, -0.85, 0.66, 0.79, 1.04, 1.16), sym('r', -1.05, -0.6, 0.68, 0.75, 1.16, 1.27),
  sym('r', -0.85, -0.6, 0.7, 0.71, 1.27, 1.34),
  full('g', -1.58, -1.25, 0.64, 1.0, 1.08), full('g', -1.3, -1.0, 0.66, 1.08, 1.18), full('g', -1.05, -0.8, 0.68, 1.18, 1.27), full('g', -0.85, -0.75, 0.7, 1.27, 1.34));
defineCar('mustang07', {
  car: {
    short: 'Mustang GT', year: 2007, drive: 'rear', mass: 1585, r: 0.344, fd: 3.31, gears: [3.38, 2.0, 1.32, 1.0, 0.68], rev: 3.15,
    hp: 300, hpRpm: 5750, peakTq: 434, tqPeak: 4500, idle: 650, redline: 6250, gaugeMax: 8000, wb: 2.72, front: 0.53, cyl: 8, inertia: 3.1,
    grip: [1.01, 1.01], eyeH: 1.15, eyeHor: 0.45, paint: '#d4561c', lowFrac: 0.74, idleTq: 0.33, cgH: 0.52, dragMul: 1.05,
    engine: '4.6 three-valve V8: 300 hp at 5,750 rpm, 434 Nm at 4,500 rpm',
    note: 'Retro looks on a stiff new body. Still a live axle out back, so mind the bumps',
    blurb: 'A 2007 Mustang GT: the retro S197 with the long hood, the side scallop and three-bar tail lamps, the 4.6 three-valve V8 and a five-speed.',
    dims: {len: 4.765, wid: 1.877, hgt: 1.384},
    shape: {track: 0.791, tw: 0.1175, hub: '#c4c5c2', axles: [-1.36, 1.36], parts: P},
    // Its cab: one windshield pane in place of the stepped glass (the quarter and rear glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.61).concat([['g', -0.6, 0.64, -0.82, 0.82, 0.92, 1.34]])},
    ix: {dash: '#1b1b1d', trim: '#2c2c2f', hoodY: 0.64, long: true, wheel: 3, cluster: 'pod'},
    // The smooth body: a high belt line, the hood leaning forward over the grille mouth, a short high deck; the
    // greenhouse with a quarter window; lamps, grille, crease, scoops and seams are patches; the lip, spoiler, mirrors
    // and tailpipes are parts
    smooth: {
      W: 0.94, nose: [1.95, 2.3, 3.5], tail: [-2.28, -2.465, 4], arch: [0.415, 0.34], rt: 0.07, rb: 0.05, bulge: 0.03,
      zs: [[-2.465, 0.88], [-2.4, 0.98], [-2.3, 1.0], [-1.55, 1.005], [-1.0, 0.96], [-0.5, 0.93], [0.6, 0.92], [0.72, 0.9], [1.2, 0.87],
        [1.75, 0.84], [2.2, 0.82], [2.3, 0.78]],
      cr: [[-2.465, 0], [0.66, 0], [0.75, 0.012], [2.1, 0.01], [2.3, 0]],
      zb: [[-2.465, 0.27], [-2.3, 0.2], [2.15, 0.17], [2.3, 0.25]],
      gh: {
        zr: [[-1.6, 1.0], [-1.35, 1.06], [-1.05, 1.17], [-0.8, 1.28], [-0.6, 1.35], [-0.35, 1.38], [-0.05, 1.38], [0.05, 1.35], [0.2, 1.27],
          [0.4, 1.14], [0.6, 0.94], [0.64, 0.915]],
        Wb: [[-1.6, 0.68], [-1.15, 0.82], [-0.5, 0.84], [0.64, 0.82]], Wt: [[-1.6, 0.58], [-0.95, 0.69], [-0.2, 0.71], [0.64, 0.68]],
        ws: [0.06, 0.03], rw: [-0.73, -0.76], side: [0.6, -1.0, 1.0, 0.94], pillars: [[-0.64, -0.6, 'trim']]},
      decals: [
        ['nose', -0.5, 0.5, 0.56, 0.78, 'trim'], ['nose', 0.28, 0.42, 0.6, 0.72, 'clear', {off: 0.005}], ['nose', -0.5, 0.5, 0.28, 0.42, 'trim'],   // grille, fogs, intake
        ['nose', 0.62, 0.8, 0.6, 0.79, 'lens', {lens: 1}], ['nose', 0.8, 0.98, 0.6, 0.78, 'lens', {lens: 1}],                                 // headlamps
        ['side', 1.88, 1.98, 0.6, 0.66, 'amber'], ['side', -0.9, 0.9, 0.17, 0.21, 'trim'],
        ['side', 0.66, 0.666, 0.28, 0.9, 'seam'], ['side', -0.55, -0.544, 0.28, 0.92, 'seam'], ['side', -0.46, -0.33, 0.8, 0.825, 'trim'],
        ['side', -0.74, 0.1, 0.655, 0.662, 'seam'], ['side', -0.88, -0.74, 0.5, 0.66, 'trim'],                                               // the scallop
        ['tail', 0.3, 0.88, 0.7, 0.92, 'trim'], ['tail', 0.36, 0.48, 0.72, 0.9, 'red', {off: 0.005}], ['tail', 0.53, 0.65, 0.72, 0.9, 'red', {off: 0.005}],
        ['tail', 0.7, 0.82, 0.72, 0.9, 'red', {off: 0.005}], ['tail', -0.07, 0.07, 0.76, 0.86, 'chrome'],
        ['tail', -0.19, 0.19, 0.33, 0.5, 'trim'], ['tail', -0.155, 0.155, 0.35, 0.48, 'plate', {off: 0.005}],
        ['top', 0.58, 0.7, -0.86, 0.86, 'trim'], ['top', 0.74, 2.25, 0.74, 0.746, 'seam'], ['top', -2.38, -1.6, 0.8, 0.806, 'seam']],
      parts: [
        ['round', 2.08, 2.25, -0.82, 0.82, 0.16, 0.24, 'trim', {rr: 0.015}], ['box', 2.27, 2.282, -0.07, 0.07, 0.64, 0.72, 'chrome', {one: 1}],
        ['round', -2.42, -2.3, -0.75, 0.75, 1.0, 1.04, 'paint', {rr: 0.015}],
        ['round', 0.5, 0.66, 0.94, 1.05, 0.93, 1.03, 'paint', {rr: 0.03}],
        ['cyl', -2.47, -2.33, 0.55, 0.64, 0.2, 0.28, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c4c5c2'}}
  },
  roster: {tier: 2, name: 'Ford Mustang GT', price: 12000, years: [2005, 2009]},
  family: 'Ford Mustang', gen: '5th gen S197 (2005-14)',
  engine: ['Ford 4.6 3V V8', 230], maker: 'ford', engineCost: 3500,
  swaps: ['ls1'],
  sound: ['v8', {lope: 0.14, gain: 1.1, sub: 0.24}],
  autoBox: {gears: [3.22, 2.29, 1.55, 1.0, 0.71], rev: 3.07, name: 'five-speed automatic'},
  safety: 'abs tcs', traffic: true, parked: true
});
}
