// The 2001 Chevrolet Corvette coupe (C5, 1997-2004): the LS1 5.7 small block (350 hp at 5,600 rpm, 508 Nm at
// 4,400 rpm from 2001) driving a rear transaxle, the T56 six-speed (2.66, 1.78, 1.30, 1.00, 0.74, 0.50) on a 3.42 final
// drive, about 1,465 kg split close to 51/49. Its size: 4.56 m long, 1.87 m wide, 1.21 m high, 2.65 m between the
// axles, a 1.58 m track, run-flat 245/45ZR17 tires in front and 275/40ZR18 behind. Rounder and wider than the C4: the
// last pop-up headlamps in the fender tops, a wide mouth low in the nose, fender peaks over the front wheels, a vent
// behind them and a scoop ahead of the rear wheels, the targa roof over a body-color hoop, a big glass hatch, and a
// tall Kamm tail with four round lamps and four tailpipes at its corners
CARS.vette5 = rosterCar('vette5', {
  short: 'Corvette (C5)', year: 2001, drive: 'rear', mass: 1465, r: 0.33, fd: 3.42, gears: [2.66, 1.78, 1.3, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
  hp: 350, hpRpm: 5600, peakTq: 508, tqPeak: 4400, idle: 600, redline: 6000, gaugeMax: 7000, wb: 2.65, front: 0.51, cyl: 8, inertia: 3.2,
  grip: [1.07, 1.07], eyeH: 1.0, eyeHor: 0.43, paint: '#c4161c', lowFrac: 0.74, idleTq: 0.35,
  engine: 'LS1 5.7 V8: 350 hp at 5,600 rpm, 508 Nm at 4,400 rpm', note: 'The engine every swap in this game wants. Here it is at home',
  blurb: 'A 2001 Corvette in Torch Red: the LS1, a rear transaxle for perfect balance, and pop-up headlights one last time.',
  dims: {len: 4.565, wid: 1.869, hgt: 1.212},
  // Its real size: 4.56 m long, 1.87 wide, 1.21 high, axles 2.65 m apart, a 1.58 m track, 245 and 275 mm tires on 17s and 18s
  shape: {track: 0.788, tw: 0.13, hub: '#c2c4c4', axles: [-1.325, 1.325], parts: parts(
    // The round nose: the fascia's middle and its corners rounding back, the wide mouth low across it with the fog lamps
    // in its outer ends, the black lip under it, the parking and turn lamps on the corners, the badge (a plain disc here)
    [['p', 2.18, 2.32, -0.45, 0.45, 0.3, 0.45], ['p', 2.12, 2.29, -0.45, 0.45, 0.14, 0.3]], sym('p', 2.06, 2.27, 0.45, 0.72, 0.14, 0.45),
    sym('p', 1.7, 2.14, 0.72, 0.92, 0.18, 0.45),
    full('k', 2.29, 2.297, 0.45, 0.205, 0.32), sym('k', 2.27, 2.277, 0.45, 0.68, 0.205, 0.32), sym('hl', 2.277, 2.282, 0.56, 0.66, 0.23, 0.29),
    full('k', 2.04, 2.27, 0.72, 0.11, 0.14),                                                                // the lip
    [['p', 2.04, 2.29, -0.45, 0.45, 0.45, 0.55]], sym('p', 1.98, 2.24, 0.45, 0.72, 0.45, 0.58), sym('p', 1.7, 2.08, 0.72, 0.92, 0.45, 0.62),
    full('c', 2.29, 2.297, 0.045, 0.47, 0.52),
    sym('hl', 2.27, 2.276, 0.5, 0.68, 0.36, 0.42), sym('am', 2.14, 2.146, 0.72, 0.88, 0.36, 0.42), sym('am', 1.82, 1.95, 0.92, 0.926, 0.38, 0.43),
    // The hood rising to the cowl between fender peaks over the front wheels, the closed pop-ups in the fender tops (their
    // lenses face forward), the black cowl at the foot of the windshield
    full('p', 1.98, 2.24, 0.72, 0.58, 0.62), full('p', 1.7, 1.98, 0.92, 0.62, 0.67),
    sym('pu', 1.72, 2.0, 0.48, 0.86, 0.66, 0.685), sym('pl', 2.0, 2.005, 0.52, 0.84, 0.662, 0.682),
    full('p', 1.3, 1.7, 0.6, 0.62, 0.71), full('p', 0.74, 1.3, 0.6, 0.62, 0.77),
    sym('p', 1.3, 1.7, 0.6, 0.92, 0.62, 0.735), sym('p', 0.74, 1.3, 0.6, 0.92, 0.62, 0.795),
    full('k', 0.62, 0.74, 0.8, 0.8, 0.845),
    full('k', 0.98, 1.67, 0.64, 0.2, 0.62),                                                                 // the wheel wells
    sym('p', 0.95, 1.7, 0.88, 0.935, 0.62, 0.68),                                                           // the fender lips
    sym('p', 1.67, 1.71, 0.84, 0.92, 0.18, 0.62), sym('p', 0.91, 0.95, 0.84, 0.935, 0.2, 0.62),             // arch edges
    // The doors over the sills, tucking in above the waist; the vent behind each front wheel and the scoop ahead of each
    // rear wheel; the rear quarters over their arches
    full('p', -0.95, 0.95, 0.9, 0.14, 0.3), full('p', -0.91, 0.91, 0.935, 0.3, 0.62), full('p', -0.95, 0.62, 0.9, 0.62, 0.85),
    full('p', 0.62, 0.74, 0.9, 0.62, 0.8),
    sym('k', 0.66, 0.88, 0.935, 0.939, 0.5, 0.58), sym('p', 0.68, 0.86, 0.939, 0.942, 0.535, 0.545),
    sym('k', -0.93, -0.77, 0.935, 0.939, 0.42, 0.6), sym('p', -0.91, -0.79, 0.939, 0.942, 0.5, 0.51),
    full('p', -1.7, -0.95, 0.9, 0.62, 0.905), sym('p', -1.7, -0.95, 0.88, 0.935, 0.62, 0.68),
    full('k', -1.67, -0.98, 0.64, 0.2, 0.62), sym('p', -0.95, -0.91, 0.84, 0.935, 0.2, 0.62), sym('p', -1.74, -1.7, 0.84, 0.935, 0.2, 0.62),
    // The door's touch-pad release at its top rear corner, and mirrors in body color on short black stalks
    sym('ks', -0.74, -0.66, 0.9, 0.906, 0.8, 0.82),
    sym('p', 0.46, 0.6, 0.92, 1.04, 0.9, 0.98), sym('k', 0.5, 0.56, 0.84, 0.92, 0.89, 0.92),
    // The greenhouse: the raked windshield in steps and the frameless door glass, the lift-off roof with its black edge,
    // the body-color hoop behind the doors, then the glass hatch wrapping round the sides down to the short deck
    full('g', -0.66, 0.72, 0.84, 0.85, 0.94), full('g', -0.66, 0.5, 0.81, 0.94, 1.03), full('g', -0.66, 0.27, 0.77, 1.03, 1.12),
    full('g', -0.66, 0.05, 0.72, 1.12, 1.19),
    full('r', -0.8, 0.05, 0.69, 1.19, 1.212), sym('rk', -0.8, 0.05, 0.69, 0.702, 1.175, 1.195),
    sym('r', -0.8, -0.66, 0.835, 0.845, 0.85, 0.94), sym('r', -0.8, -0.66, 0.805, 0.815, 0.94, 1.03), sym('r', -0.8, -0.66, 0.765, 0.775, 1.03, 1.12),
    sym('r', -0.8, -0.66, 0.715, 0.725, 1.12, 1.19),
    full('g', -1.08, -0.8, 0.74, 0.88, 1.17), full('g', -1.38, -1.08, 0.76, 0.89, 1.09), full('g', -1.65, -1.38, 0.78, 0.9, 1.01),
    full('g', -1.88, -1.65, 0.78, 0.9, 0.955),
    // The tall tail: its block, the deck with its ducktail lip and the high stop lamp, the fascia's middle and corners with
    // four round lamps (reversing lamps in the middle of the inner pair), the plate low between, the black diffuser and
    // the four tailpipes at the corners; red side markers
    full('p', -2.2, -1.7, 0.92, 0.2, 0.905), full('p', -2.235, -1.88, 0.85, 0.9, 0.95), full('tr', -2.24, -2.235, 0.2, 0.925, 0.942),
    [['p', -2.245, -2.2, -0.56, 0.56, 0.3, 0.92]], sym('p', -2.23, -2.2, 0.56, 0.88, 0.3, 0.9),
    sym('tl', -2.253, -2.245, 0.36, 0.53, 0.72, 0.82), sym('tl', -2.253, -2.245, 0.39, 0.5, 0.7, 0.84),
    sym('tl', -2.238, -2.23, 0.62, 0.79, 0.72, 0.82), sym('tl', -2.238, -2.23, 0.65, 0.76, 0.7, 0.84),
    sym('w', -2.256, -2.253, 0.415, 0.475, 0.75, 0.79),
    full('w', -2.25, -2.245, 0.1525, 0.42, 0.572), sym('tr', -2.1, -1.98, 0.92, 0.926, 0.62, 0.68),
    full('k', -2.24, -2.1, 0.8, 0.16, 0.3),
    sym('c', -2.28, -2.18, 0.5, 0.58, 0.19, 0.26), sym('c', -2.28, -2.18, 0.62, 0.7, 0.19, 0.26))},
  ix: {dash: '#18181b', trim: '#24242a', hoodY: 0.645, popups: true, long: true, wheel: 4, cluster: 'pod'},
  // The smooth body: round and wide, the nose low and blunt in plan, the hood falling between fender peaks, a crisp
  // waist from the front vent to the rear scoop, and a tall flat Kamm tail with a small ducktail. The greenhouse: a raked
  // windshield, the roof panel, a body-color hoop and the glass hatch wrapping down the sides to the deck. Pop-ups in
  // the fender tops; lamps, the mouth, vents, seams and the plate are patches; the lip, mirrors, diffuser and tailpipes
  // are parts; five-spoke alloys.
  smooth: {
    W: 0.9345, nose: [1.8, 2.32, 2.2], tail: [-2.0, -2.245, 4], arch: [0.375, 0.33], bulge: 0.04, track: 0.788,
    zs: [[-2.245, 0.86], [-2.22, 0.93], [-2.1, 0.95], [-1.9, 0.945], [-1.6, 0.925], [-1.3, 0.91], [-0.95, 0.885], [0.0, 0.855], [0.62, 0.85],
      [0.75, 0.81], [1.0, 0.795], [1.3, 0.775], [1.7, 0.705], [2.0, 0.645], [2.18, 0.585], [2.28, 0.5], [2.32, 0.42]],
    cr: [[-2.24, 0], [-2.1, 0.01], [-1.95, 0.01], [-1.88, 0], [0.74, 0], [0.9, -0.025], [1.6, -0.025], [1.9, 0]],
    zb: [[-2.245, 0.34], [-2.2, 0.2], [-1.9, 0.16], [1.8, 0.14], [2.2, 0.12], [2.29, 0.17], [2.32, 0.27]],
    rt: [[-2.245, 0.08], [-1.8, 0.08], [-1.3, 0.06], [0.6, 0.06], [1.0, 0.09], [2.32, 0.11]], rb: 0.06,
    gh: {
      zr: [[-1.9, 0.952], [-1.7, 0.99], [-1.4, 1.07], [-1.1, 1.14], [-0.8, 1.19], [-0.5, 1.21], [-0.2, 1.208], [0.02, 1.19], [0.2, 1.13],
        [0.4, 1.05], [0.58, 0.95], [0.68, 0.89], [0.74, 0.852]],
      Wb: [[-1.9, 0.76], [-1.4, 0.84], [-0.8, 0.86], [0.4, 0.84], [0.74, 0.76]],
      Wt: [[-1.9, 0.62], [-1.2, 0.68], [-0.5, 0.7], [0.1, 0.69], [0.74, 0.6]],
      ws: [0.04, 0.01], rw: [-0.8, -0.83], side: [0.7, -2.0, 0, 0.9], pillars: [[-0.8, -0.66, 'paint']], seal: 0.03},
    decals: [
      ['nose', -0.68, 0.68, 0.2, 0.32, 'trim'], ['nose', 0.56, 0.66, 0.23, 0.29, 'lens', {lens: 1, off: 0.005}],   // the mouth, fog lamps
      ['nose', -0.045, 0.045, 0.47, 0.52, 'chrome', {off: 0.004}],                                                 // the badge
      ['nose', 0.5, 0.68, 0.36, 0.42, 'clear'], ['nose', 0.68, 0.95, 0.36, 0.42, 'amber'],                          // corner lamps
      ['side', 1.82, 1.95, 0.38, 0.43, 'amber'], ['side', -2.1, -1.98, 0.62, 0.68, 'red'],                          // side markers
      ['side', 0.66, 0.88, 0.5, 0.58, 'trim'], ['side', 0.68, 0.86, 0.535, 0.545, 'paint', {off: 0.005}],           // the front vent
      ['side', -0.93, -0.77, 0.42, 0.6, 'trim'], ['side', -0.91, -0.79, 0.5, 0.51, 'paint', {off: 0.005}],          // the rear scoop
      ['side', -0.77, 0.66, 0.6, 0.606, 'seam'],                                                                   // the waist line
      ['side', 0.62, 0.628, 0.18, 0.84, 'seam'], ['side', -0.67, -0.662, 0.18, 0.86, 'seam'],                     // door shut lines
      ['side', -0.74, -0.66, 0.8, 0.82, 'trim', {off: 0.004}],                                                     // door releases
      ['top', 0.62, 0.74, -0.8, 0.8, 'trim'], ['top', 0.75, 1.72, 0.6, 0.606, 'seam'],                            // cowl, hood shut lines
      ['tail', 0.36, 0.53, 0.72, 0.82, 'red'], ['tail', 0.39, 0.5, 0.7, 0.84, 'red', {off: 0.0035}],
      ['tail', 0.62, 0.79, 0.72, 0.82, 'red'], ['tail', 0.65, 0.76, 0.7, 0.84, 'red', {off: 0.0035}],
      ['tail', 0.415, 0.475, 0.75, 0.79, 'clear', {off: 0.0045}],                                                  // reversing lamps
      ['tail', -0.1525, 0.1525, 0.42, 0.572, 'plate'], ['tail', -0.2, 0.2, 0.925, 0.942, 'dred']],
    popups: {u: [1.72, 2.02], vIn: 0.48, front: 2.0, rise: 0.12, vMid: 0.66, lenses: 2},
    parts: [
      ['round', 2.04, 2.2, -0.6, 0.6, 0.11, 0.15, 'trim', {rr: 0.02}],                                          // the lip
      ['round', 0.46, 0.6, 0.9, 1.04, 0.9, 0.98, 'paint', {rr: 0.035}], ['box', 0.5, 0.56, 0.82, 0.92, 0.89, 0.92, 'trim'],   // mirrors
      ['round', -2.2, -2.1, -0.75, 0.75, 0.16, 0.3, 'trim', {rr: 0.02}],                                             // the diffuser
      ['cyl', -2.28, -2.18, 0.5, 0.58, 0.19, 0.26, 'chrome'], ['cyl', -2.28, -2.18, 0.62, 0.7, 0.19, 0.26, 'chrome']],   // tailpipes
    wheel: {style: 'alloy', spokes: 5, hub: '#c2c4c4'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.vette5.cab3d = {parts: CARS.vette5.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.66, 0.56, -0.84, 0.84, 0.85, 1.19]])};
