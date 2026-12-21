// The first Mustang (1964½-1973), here a 1967 GT fastback with the 390 S-code big block: the FE 390 on a Holley
// four-barrel, 320 hp at 4,800 rpm and 579 Nm (427 lb-ft) at 3,200 (gross), the close-ratio Toploader four-speed (2.32 /
// 1.69 / 1.29 / 1.00, R 2.32) into a 3.25 nine-inch axle, F70-14 tires on styled steel wheels, about 1,500 kg with 58%
// on the nose. 4.663 m (183.6 in) long, 1.801 wide, 1.31 high, axles 2.743 m (108 in) apart, 1.476 m track.
// The 1967 restyle: a wider, deeper grille mouth with fog lamps at its ends and a plain chrome emblem (our own, not
// the pony), single round headlamps under hooded brows at the fender tips, a thin chrome blade bumper; a long hood with
// two recessed louvers; the fastback roof running all the way down to a short deck, with louvered vents in the sail
// panels; the simulated scoops ahead of the rear wheels; the GT's stripe along the rockers; the concave tail panel with
// three vertical tail lamps a side and the gas cap between them, and the GT's twin exhaust through the valance.
{
const P = parts(
  // The front: the chrome blade bumper wrapping round the corners, the body-color valance under it with the parking
  // lamps, the deep grille mouth in its chrome surround with the fog lamps at its ends and the emblem in the middle
  full('c', 2.27, 2.335, 0.74, 0.3, 0.4), sym('c', 2.12, 2.31, 0.74, 0.9, 0.3, 0.4),
  full('p', 2.16, 2.3, 0.84, 0.2, 0.3), sym('am', 2.28, 2.292, 0.4, 0.6, 0.22, 0.28), full('k', 2.12, 2.24, 0.7, 0.17, 0.2),
  full('k', 2.24, 2.3, 0.62, 0.42, 0.7), full('c', 2.3, 2.306, 0.63, 0.69, 0.705), full('c', 2.3, 2.306, 0.63, 0.405, 0.42),
  sym('c', 2.3, 2.306, 0.615, 0.63, 0.405, 0.705), sym('hlt', 2.3, 2.312, 0.44, 0.58, 0.5, 0.61), full('c', 2.3, 2.31, 0.08, 0.51, 0.61),
  // The fender tips standing forward round the grille, the round headlamps in chrome bezels under their brows, the
  // header panel over the grille with the hood's lip
  sym('p', 2.16, 2.31, 0.63, 0.9, 0.4, 0.75), sym('c', 2.31, 2.318, 0.66, 0.84, 0.52, 0.71), sym('hl', 2.318, 2.328, 0.68, 0.82, 0.54, 0.69),
  sym('p', 2.24, 2.33, 0.64, 0.86, 0.71, 0.76), full('p', 2.16, 2.31, 0.63, 0.7, 0.78),
  // The long hood (a little above the fenders), its two recessed louvers, the black cowl and wipers
  full('p', 1.77, 2.18, 0.9, 0.4, 0.8), full('p', 0.74, 2.2, 0.84, 0.8, 0.83), sym('k', 1.7, 2.0, 0.28, 0.4, 0.83, 0.836),
  full('k', 0.62, 0.74, 0.8, 0.82, 0.86), sym('k', 0.66, 0.7, 0.05, 0.42, 0.86, 0.87),
  // The fender over the front wheel, the arch lips and the black well; the GT badge on the fender
  full('p', 0.97, 1.77, 0.9, 0.72, 0.8), sym('p', 1.71, 1.77, 0.86, 0.9, 0.4, 0.72), sym('p', 0.97, 1.03, 0.86, 0.9, 0.4, 0.72),
  full('k', 1.0, 1.74, 0.64, 0.24, 0.72), full('p', 1.77, 2.16, 0.9, 0.2, 0.4), sym('c', 1.86, 2.0, 0.9, 0.906, 0.5, 0.56),
  // The long door with its seams and push-button handle
  full('p', -0.3, 0.97, 0.9, 0.2, 0.83), sym('k', 0.92, 0.926, 0.9, 0.904, 0.28, 0.82), sym('k', -0.28, -0.274, 0.9, 0.904, 0.28, 0.83),
  sym('ks', -0.2, -0.07, 0.9, 0.908, 0.74, 0.762),
  // The GT's stripe along the rockers (white on the blue), under it the black rocker
  sym('dw', -0.95, 0.95, 0.9, 0.915, 0.28, 0.34), sym('k', -0.95, 0.95, 0.88, 0.895, 0.18, 0.22),
  // The rear quarter: its scoop with the chrome bar ahead of the wheel, the arch, the well, the tail behind it
  full('p', -0.97, -0.3, 0.9, 0.2, 0.86), sym('k', -0.86, -0.54, 0.9, 0.905, 0.52, 0.64), sym('c', -0.86, -0.54, 0.905, 0.911, 0.574, 0.586),
  full('p', -1.77, -0.97, 0.9, 0.72, 0.87), sym('p', -1.03, -0.97, 0.86, 0.9, 0.4, 0.72), sym('p', -1.77, -1.71, 0.86, 0.9, 0.4, 0.72),
  full('k', -1.74, -1.0, 0.64, 0.24, 0.72), full('p', -2.26, -1.77, 0.9, 0.22, 0.87),
  // The short deck with its lip, the concave tail panel in a chrome surround, the three tall tail lamps a side, the
  // gas cap in the middle
  full('p', -2.26, -1.8, 0.86, 0.87, 0.895), full('p', -2.28, -2.26, 0.88, 0.82, 0.9),
  full('p', -2.28, -2.26, 0.88, 0.52, 0.82), sym('c', -2.284, -2.28, 0.27, 0.66, 0.575, 0.805),
  sym('tl', -2.29, -2.284, 0.3, 0.38, 0.6, 0.78), sym('tl', -2.29, -2.284, 0.42, 0.5, 0.6, 0.78), sym('tl', -2.29, -2.284, 0.54, 0.62, 0.6, 0.78),
  full('c', -2.292, -2.28, 0.07, 0.65, 0.73),
  // The rear blade bumper, the valance with the plate and the GT's trumpet tailpipes, the black pan
  full('c', -2.33, -2.26, 0.8, 0.36, 0.46), sym('c', -2.3, -2.1, 0.8, 0.91, 0.36, 0.46),
  full('p', -2.28, -2.16, 0.86, 0.22, 0.36), full('w', -2.29, -2.28, 0.15, 0.24, 0.35), sym('c', -2.32, -2.22, 0.36, 0.44, 0.23, 0.29),
  full('k', -2.2, 2.1, 0.6, 0.16, 0.22),
  // The driver's chrome mirror on the door
  [['c', 0.5, 0.62, -0.97, -0.9, 0.86, 0.94], ['c', 0.54, 0.58, -0.92, -0.86, 0.83, 0.87]],
  // The greenhouse: the windshield in steps with body-color A-pillars, the frameless door glass (no B-pillar), the roof
  // with its chrome drip rails
  full('g', -0.62, 0.7, 0.78, 0.84, 0.98), full('g', -0.55, 0.5, 0.75, 0.98, 1.1), full('g', -0.48, 0.3, 0.72, 1.1, 1.2),
  full('g', -0.4, 0.12, 0.69, 1.2, 1.27), full('r', -0.66, 0.16, 0.68, 1.27, 1.31),
  sym('r', 0.62, 0.7, 0.76, 0.78, 0.84, 0.98), sym('r', 0.42, 0.5, 0.73, 0.75, 0.98, 1.1), sym('r', 0.22, 0.3, 0.7, 0.72, 1.1, 1.2),
  sym('r', 0.06, 0.14, 0.67, 0.69, 1.2, 1.27), sym('c', -0.62, 0.12, 0.68, 0.686, 1.265, 1.275),
  // The fastback: the long sail panels from the door glass to the deck with their louvered vents, the rear glass
  // between them sloping down in steps
  sym('r', -1.95, -0.62, 0.55, 0.82, 0.86, 0.98), sym('r', -1.6, -0.55, 0.56, 0.79, 0.98, 1.1), sym('r', -1.27, -0.48, 0.57, 0.76, 1.1, 1.2),
  sym('r', -0.95, -0.4, 0.58, 0.72, 1.2, 1.27),
  sym('k', -1.02, -0.7, 0.82, 0.826, 0.885, 0.965), sym('r', -1.02, -0.7, 0.826, 0.832, 0.905, 0.915), sym('r', -1.02, -0.7, 0.826, 0.832, 0.935, 0.945),
  full('g', -1.95, -1.6, 0.55, 0.86, 0.98), full('g', -1.6, -1.27, 0.56, 0.98, 1.1), full('g', -1.27, -0.95, 0.57, 1.1, 1.2), full('g', -0.95, -0.66, 0.58, 1.2, 1.27));
defineCar('mustang67', {
  car: {
    fuel: 'carb',   // a Holley four-barrel, no ECU
    short: 'Mustang GT', year: 1967, drive: 'rear', mass: 1500, r: 0.333, fd: 3.25, gears: [2.32, 1.69, 1.29, 1.0], rev: 2.32, gate: 'p4',
    hp: 320, hpRpm: 4800, peakTq: 579, tqPeak: 3200, idle: 700, redline: 5200, gaugeMax: 8000, wb: 2.743, front: 0.58, cyl: 8, inertia: 3,
    grip: [0.84, 0.84], eyeH: 1.08, eyeHor: 0.45, paint: '#6f9bb5', lowFrac: 0.72, idleTq: 0.35, cgH: 0.53, dragMul: 1.1,
    engine: '390 V8 on a four-barrel: 320 hp at 4,800 rpm, 579 Nm at 3,200 rpm (gross)',
    note: 'A big block in a pony car: shove everywhere, a heavy nose and bias-ply grip. Brake early',
    blurb: 'A 1967 Mustang GT fastback with the 390 big block and a Toploader four-speed: louvered sails, a GT stripe and styled steel wheels.',
    dims: {len: 4.663, wid: 1.801, hgt: 1.31},
    shape: {track: 0.738, tw: 0.1, hub: '#b4b5b1', axles: [-1.3715, 1.3715], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the fastback glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.6).concat([['g', -0.62, 0.7, -0.78, 0.78, 0.84, 1.27]])},
    ix: {dash: '#1c1b1a', trim: '#2a2826', hoodY: 0.6, long: true, wheel: 3, cluster: 'box'},
    // The smooth body: a long hood and short deck, crisp shoulders, the fender tips standing forward round the grille
    // mouth; the fastback greenhouse running to the deck with its sail panels; the lamps, grille, tail panel, stripe,
    // scoops and seams are patches; bumpers, headlamps, the emblem, mirror and tailpipes are parts
    smooth: {
      W: 0.9, nose: [2.02, 2.33, 6], tail: [-2.13, -2.29, 5], arch: [0.395, 0.33], rt: 0.05, rb: 0.05, bulge: 0.02,
      wv: [[-2.29, 0.97], [-1.9, 1], [1.9, 1], [2.33, 0.97]],
      zs: [[-2.29, 0.86], [-2.24, 0.9], [-1.8, 0.88], [-0.95, 0.87], [-0.3, 0.84], [0.62, 0.83], [0.75, 0.84], [1.2, 0.835], [2.0, 0.81], [2.2, 0.79], [2.33, 0.75]],
      cr: [[-2.29, 0], [-2.2, 0.008], [-1.85, 0], [0.62, 0], [0.75, 0.012], [2.1, 0.012], [2.33, 0]],
      zb: [[-2.29, 0.24], [-2.2, 0.2], [2.15, 0.2], [2.33, 0.24]],
      gh: {
        zr: [[-1.85, 0.875], [-1.6, 0.98], [-1.25, 1.1], [-0.9, 1.2], [-0.6, 1.27], [-0.35, 1.302], [0.0, 1.31], [0.12, 1.28], [0.3, 1.18],
          [0.5, 1.03], [0.68, 0.86], [0.72, 0.835]],
        Wb: [[-1.85, 0.6], [-1.2, 0.78], [-0.6, 0.8], [0.4, 0.79], [0.72, 0.77]], Wt: [[-1.85, 0.5], [-1.0, 0.62], [-0.3, 0.68], [0.3, 0.67], [0.72, 0.64]],
        ws: [0.1, 0.07], rw: [-0.56, -0.59], side: [0.66, -0.72, 0.6, 0.86], edge: 1},
      decals: [
        ['nose', -0.62, 0.62, 0.42, 0.7, 'trim'], ['nose', -0.63, 0.63, 0.69, 0.705, 'chrome'], ['nose', -0.63, 0.63, 0.405, 0.42, 'chrome'],   // the grille mouth
        ['nose', 0.44, 0.58, 0.5, 0.61, 'clear', {off: 0.004}], ['nose', 0.4, 0.6, 0.22, 0.28, 'amber'],                                       // fog and parking lamps
        ['side', -0.95, 0.95, 0.28, 0.34, 'white'], ['side', 1.86, 2.0, 0.5, 0.56, 'chrome'],                                                  // GT stripe, badge
        ['side', 0.92, 0.926, 0.28, 0.82, 'seam'], ['side', -0.28, -0.274, 0.28, 0.83, 'seam'], ['side', -0.2, -0.07, 0.74, 0.762, 'chrome'],   // door
        ['side', -0.86, -0.54, 0.52, 0.64, 'trim'], ['side', -0.86, -0.54, 0.574, 0.586, 'chrome', {off: 0.005}],                              // the quarter scoops
        ['tail', 0.27, 0.66, 0.575, 0.805, 'chrome'], ['tail', 0.3, 0.38, 0.6, 0.78, 'red', {off: 0.005}], ['tail', 0.42, 0.5, 0.6, 0.78, 'red', {off: 0.005}],
        ['tail', 0.54, 0.62, 0.6, 0.78, 'red', {off: 0.005}], ['tail', -0.07, 0.07, 0.65, 0.73, 'chrome'], ['tail', -0.15, 0.15, 0.24, 0.35, 'plate'],
        ['top', 1.7, 2.0, 0.28, 0.4, 'trim'], ['top', 0.62, 0.74, -0.78, 0.78, 'trim'], ['top', 0.78, 2.2, 0.72, 0.726, 'seam'],             // louvers, cowl, hood seams
        ['top', -2.25, -1.86, 0.74, 0.746, 'seam']],
      parts: [
        ['round', 2.27, 2.335, -0.74, 0.74, 0.3, 0.4, 'chrome', {rr: 0.025}], ['round', 2.12, 2.31, 0.72, 0.9, 0.3, 0.4, 'chrome', {rr: 0.025}],   // front bumper
        ['cyl', 2.2, 2.318, 0.66, 0.84, 0.52, 0.71, 'chrome', {axis: 'u'}], ['cyl', 2.22, 2.328, 0.68, 0.82, 0.54, 0.69, 'lens', {axis: 'u', lens: 1}],   // headlamps
        ['round', 2.22, 2.33, 0.64, 0.86, 0.7, 0.76, 'paint', {rr: 0.02}],                                                                  // their brows
        ['box', 2.3, 2.31, -0.04, 0.04, 0.51, 0.61, 'chrome', {one: 1}],                                                                     // the emblem
        ['round', -2.33, -2.26, -0.8, 0.8, 0.36, 0.46, 'chrome', {rr: 0.025}], ['round', -2.3, -2.1, 0.78, 0.91, 0.36, 0.46, 'chrome', {rr: 0.025}],   // rear bumper
        ['round', 0.5, 0.62, -0.97, -0.9, 0.86, 0.94, 'chrome', {rr: 0.025}], ['box', 0.54, 0.58, -0.92, -0.86, 0.83, 0.87, 'chrome'],      // the mirror
        ['cyl', -2.32, -2.22, 0.36, 0.44, 0.23, 0.29, 'chrome', {axis: 'u'}]],                                                              // tailpipes
      wheel: {style: 'alloy', spokes: 5, hub: '#b4b5b1'}}
  },
  roster: {tier: 3, name: 'Ford Mustang GT 390', price: 48000, years: [1967, 1967]},
  family: 'Ford Mustang', gen: '1st gen (1964-73)',
  engine: ['Ford 390 FE V8 (S-code)', 290], maker: 'ford', engineCost: 5500,
  swaps: ['fe427', 'galaxie63', 'ls1'],
  sound: ['v8', {lope: 0.3, gain: 1.15, pk1: [64, 11]}],
  autoBox: {gears: [2.46, 1.46, 1.0], rev: 2.18, name: 'Cruise-O-Matic three-speed automatic'}
});
}
