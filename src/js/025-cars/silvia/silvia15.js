// The 1999 Nissan Silvia Spec-R (S15), the last Silvia, sold new only in Japan and Australia: the SR20DET 2.0 turbo
// four on a ball-bearing T28 (250 PS / 247 hp at 6,400 rpm, 275 Nm at 4,800), a six-speed (3.626 / 2.200 / 1.541 /
// 1.213 / 1.000 / 0.767, R 3.437) into a 3.692 helical limited-slip axle, 205/55R16 tires, ABS, 1,240 kg.
// Its real size: 4.445 m long, 1.695 wide, 1.285 high, 2.525 m between the axles, 1.47 / 1.46 m track.
// The look: a short, taut coupe; big headlamps cut to a point and swept back up the fenders, a wide mouth between two
// fog lamp pockets, a crisp crease from the front wheel through the door handle, frameless glass under a short rounded
// roof, wedge tail lamps wrapping round the corners and the Aero's wing on the trunk. Lightning yellow
{
const P = parts(
  // The bumper: a middle and two corners, the wide mouth with a bar across it, the fog lamp pockets, the black lip
  full('p', 1.98, 2.145, 0.6, 0.2, 0.5), sym('p', 1.88, 2.09, 0.6, 0.76, 0.2, 0.5), sym('p', 1.64, 1.98, 0.76, 0.8475, 0.2, 0.52),
  full('k', 2.143, 2.15, 0.44, 0.23, 0.39), full('p', 2.146, 2.153, 0.44, 0.31, 0.325),
  sym('k', 2.088, 2.096, 0.62, 0.75, 0.25, 0.37), sym('w', 2.094, 2.1, 0.65, 0.72, 0.28, 0.34), full('k', 1.9, 2.12, 0.74, 0.16, 0.2),
  // The nose over it with the thin slot and a plain round badge
  full('p', 1.9, 2.11, 0.4, 0.5, 0.62), full('k', 2.108, 2.114, 0.3, 0.51, 0.545), full('c', 2.112, 2.12, 0.04, 0.56, 0.61),
  // The headlamps, cut to a point: three steps climbing back along the fender, amber at the outer corner
  sym('p', 1.88, 2.06, 0.4, 0.76, 0.5, 0.535), sym('hl', 1.98, 2.07, 0.4, 0.62, 0.535, 0.62), sym('hl', 1.86, 2.02, 0.62, 0.75, 0.545, 0.645),
  sym('hl', 1.64, 1.88, 0.75, 0.83, 0.58, 0.67), sym('p', 1.98, 2.06, 0.4, 0.62, 0.62, 0.63), sym('p', 1.86, 2.01, 0.62, 0.755, 0.645, 0.656), sym('p', 1.64, 1.88, 0.75, 0.835, 0.67, 0.682),   // (body-color caps)
  sym('am', 1.88, 1.96, 0.75, 0.82, 0.54, 0.6),
  sym('am', 1.58, 1.66, 0.8475, 0.852, 0.5, 0.54),
  // The hood in steps up to the black cowl, its two creases running back from the badge
  full('p', 1.6, 1.98, 0.62, 0.6, 0.665), full('p', 1.25, 1.62, 0.8, 0.64, 0.735), full('p', 0.9, 1.25, 0.82, 0.64, 0.79), full('p', 0.62, 0.9, 0.84, 0.64, 0.835),
  sym('p', 0.95, 1.9, 0.34, 0.38, 0.66, 0.672), sym('p', 0.7, 1.4, 0.36, 0.4, 0.735, 0.8), full('k', 0.52, 0.66, 0.76, 0.82, 0.855),
  // The front fender: ahead of the wheel, the arch over it with its lips, the black well
  sym('p', 1.6, 1.86, 0.7, 0.8475, 0.52, 0.66), sym('p', 0.92, 1.6, 0.72, 0.8475, 0.645, 0.735),
  sym('p', 1.54, 1.62, 0.8, 0.845, 0.4, 0.645), sym('p', 0.9, 0.98, 0.8, 0.845, 0.4, 0.645), full('k', 0.93, 1.6, 0.62, 0.22, 0.645),
  // The long door with its shut lines, the handle on the crease, the sill skirt
  full('p', -0.9, 0.92, 0.8425, 0.2, 0.86), full('p', -0.9, 0.1, 0.836, 0.86, 0.885),
  sym('k', 0.62, 0.628, 0.8425, 0.846, 0.27, 0.84), sym('k', -0.56, -0.552, 0.8425, 0.846, 0.27, 0.88),
  sym('ks', -0.47, -0.34, 0.8425, 0.849, 0.75, 0.78), sym('ks', -0.9, 0.9, 0.8425, 0.8465, 0.685, 0.692), sym('p', -0.9, 0.9, 0.82, 0.8475, 0.16, 0.26),
  // The rear quarter over its arch, the lips and well, the haunch, the tail
  full('p', -1.62, -0.9, 0.8475, 0.645, 0.91), sym('p', -0.98, -0.9, 0.8, 0.8475, 0.4, 0.645), sym('p', -1.62, -1.54, 0.8, 0.8475, 0.4, 0.645),
  full('k', -1.6, -0.92, 0.62, 0.22, 0.645), full('p', -2.12, -1.62, 0.84, 0.22, 0.925), full('p', -2.2, -1.72, 0.76, 0.92, 0.95),
  // The tail panel with the wedge lamps wrapping round the corners, a clear step inboard, a plain badge
  full('p', -2.22, -2.12, 0.78, 0.5, 0.92), sym('tl', -2.228, -2.22, 0.46, 0.78, 0.68, 0.85), sym('tl', -2.2, -1.98, 0.8, 0.846, 0.71, 0.84),
  sym('w', -2.228, -2.22, 0.4, 0.46, 0.7, 0.78), full('k', -2.224, -2.22, 0.4, 0.655, 0.675), full('c', -2.228, -2.22, 0.04, 0.76, 0.81),
  // The rear bumper, the plate in its recess, the black valance, the tailpipe on the right
  full('p', -2.292, -2.12, 0.66, 0.24, 0.52), sym('p', -2.25, -1.62, 0.66, 0.845, 0.24, 0.54),
  full('k', -2.295, -2.29, 0.2, 0.32, 0.49), full('w', -2.298, -2.294, 0.165, 0.335, 0.47), full('k', -2.24, -2.05, 0.7, 0.17, 0.24),
  [['c', -2.3, -2.12, 0.46, 0.56, 0.17, 0.26]],
  // The Aero's wing on its two stands
  sym('s', -2.17, -2.05, 0.58, 0.64, 0.94, 1.03), full('s', -2.25, -2.03, 0.72, 1.03, 1.06),
  // Body-color mirrors on the door corners
  sym('p', 0.4, 0.54, 0.84, 0.985, 0.88, 0.98), sym('k', 0.44, 0.56, 0.78, 0.84, 0.86, 0.92),
  // The greenhouse: the raked windshield in steps with its pillars, the door glass, the short roof
  full('g', -0.56, 0.6, 0.76, 0.85, 0.96), full('g', -0.56, 0.38, 0.725, 0.96, 1.07), full('g', -0.56, 0.16, 0.685, 1.07, 1.17),
  full('g', -0.56, -0.05, 0.645, 1.17, 1.245), full('r', -0.8, 0.04, 0.63, 1.245, 1.285),
  sym('r', 0.52, 0.6, 0.74, 0.76, 0.85, 0.96), sym('r', 0.3, 0.38, 0.705, 0.725, 0.96, 1.07), sym('r', 0.08, 0.16, 0.665, 0.685, 1.07, 1.17), sym('r', -0.13, -0.05, 0.625, 0.645, 1.17, 1.245),
  // The black B-pillar, the pointed quarter window, the body-color sail and the raked rear glass
  sym('rk', -0.6, -0.55, 0.755, 0.765, 0.88, 0.96), sym('rk', -0.6, -0.55, 0.72, 0.73, 0.96, 1.07), sym('rk', -0.6, -0.55, 0.68, 0.69, 1.07, 1.17),
  full('g', -1.05, -0.6, 0.76, 0.89, 0.96), full('g', -0.92, -0.6, 0.725, 0.96, 1.07),
  sym('r', -1.6, -1.05, 0.62, 0.76, 0.9, 0.97), sym('r', -1.36, -0.92, 0.62, 0.725, 0.97, 1.07), sym('r', -1.14, -0.6, 0.6, 0.685, 1.07, 1.17), sym('r', -0.94, -0.56, 0.6, 0.645, 1.17, 1.245),
  full('g', -1.68, -1.3, 0.62, 0.93, 1.0), full('g', -1.42, -1.1, 0.62, 1.0, 1.1), full('g', -1.18, -0.9, 0.6, 1.1, 1.19), full('g', -0.98, -0.8, 0.6, 1.19, 1.243));
defineCar('silvia15', {
  car: {
    short: 'Silvia Spec-R', year: 1999, drive: 'rear', mass: 1240, r: 0.31, fd: 3.692, gears: [3.626, 2.2, 1.541, 1.213, 1.0, 0.767], rev: 3.437, gate: 'l6',
    hp: 247, hpRpm: 6400, peakTq: 275, tqPeak: 4800, idle: 850, redline: 7200, gaugeMax: 9000, wb: 2.525, front: 0.56, cyl: 4, inertia: 4.5,
    curve: [[0, 0], [600, 150], [2000, 215], [3000, 258], [4000, 272], [4800, 275], [5600, 274], [6400, 274.8], [7200, 230], [7800, 130]],
    grip: [1.02, 1.02], eyeH: 1.03, paint: '#dcb91c', cgH: 0.48, dragMul: 0.95,
    cam: {kind: 'vvt', name: 'NVCS'},
    stockTurbo: true, boostPsi: 12, spoolLo: 2200, spoolHi: 3600, offBoost: 0.6, bovStock: true,
    engine: 'SR20DET 2.0 turbo twin cam: 247 hp at 6,400 rpm, 275 Nm at 4,800 rpm', note: 'Light tail, quick turbo, six close gears. It would rather be sideways',
    blurb: 'A 1999 Silvia Spec-R, the S15: the last and sharpest Silvia, with the 247 hp SR20 turbo, a six-speed and a limited-slip axle. America never got it, which only made people want it more.',
    dims: {len: 4.445, wid: 1.695, hgt: 1.285},
    shape: {track: 0.7325, tw: 0.1025, hub: '#8e9296', axles: [-1.2625, 1.2625], parts: P},
    // Its cab: one windshield pane in place of the stepped glass (the quarter and rear glass kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.57).concat([['g', -0.56, 0.6, -0.76, 0.76, 0.85, 1.245]])},
    ix: {dash: '#1a1b1e', trim: '#2a2b30', hoodY: 0.645, wheel: 3, cluster: 'pod'},
    // The smooth body: a taut wedge, the hood falling between the pointed lamps, a rising belt, a short round roof onto a
    // high short trunk; lamps, mouth, creases and seams are patches, the wing, mirrors, lip and tailpipe are parts
    smooth: {
      W: 0.8475, nose: [1.66, 2.15, 2.5], tail: [-2.0, -2.295, 3.0], arch: [0.355, 0.31], rt: [[-2.295, 0.07], [-0.9, 0.055], [0.6, 0.05], [1.2, 0.08], [2.15, 0.08]], rb: 0.05, bulge: 0.03,
      zs: [[-2.295, 0.5], [-2.28, 0.58], [-2.24, 0.88], [-2.18, 0.945], [-1.7, 0.94], [-1.1, 0.91], [-0.5, 0.885], [0.5, 0.86], [0.66, 0.84], [0.95, 0.79], [1.3, 0.735],
        [1.65, 0.68], [1.95, 0.63], [2.1, 0.575], [2.15, 0.48]],
      cr: [[-2.2, 0], [-1.75, 0.012], [-1.65, 0], [0.62, 0], [0.8, 0.018], [1.9, 0.018], [2.1, 0]],
      zb: [[-2.295, 0.34], [-2.24, 0.22], [-1.9, 0.17], [1.8, 0.17], [2.08, 0.19], [2.15, 0.28]],
      gh: {
        zr: [[-1.72, 0.94], [-1.6, 0.98], [-1.35, 1.07], [-1.08, 1.17], [-0.85, 1.24], [-0.6, 1.275], [-0.35, 1.285], [-0.12, 1.27], [0.04, 1.23], [0.22, 1.14], [0.42, 1.02], [0.6, 0.9], [0.67, 0.84]],
        Wb: [[-1.72, 0.64], [-1.2, 0.74], [0.4, 0.77], [0.67, 0.72]], Wt: [[-1.72, 0.54], [-1.0, 0.61], [-0.3, 0.635], [0.1, 0.62], [0.67, 0.56]],
        ws: [-0.02, -0.05], rw: [-0.8, -0.83], side: [0.58, -1.12, 1.0, 0.9], lean: true, pillars: [[-0.6, -0.55, 'trim']]},
      decals: [
        ['nose', -0.44, 0.44, 0.23, 0.39, 'trim'], ['nose', -0.44, 0.44, 0.305, 0.325, 'paint', {off: 0.006}], ['nose', -0.3, 0.3, 0.51, 0.54, 'trim'],   // mouth and its bar, the slot
        ['nose', 0.58, 0.74, 0.25, 0.37, 'trim'], ['nose', 0.62, 0.7, 0.275, 0.345, 'clear', {off: 0.005}],                                              // the fog lamps
        ['nose', 0.4, 0.66, 0.535, 0.605, 'lens', {lens: 1}], ['nose', 0.66, 0.86, 0.545, 0.635, 'lens', {lens: 1}], ['side', 1.62, 1.84, 0.575, 0.66, 'lens', {lens: 1}],   // the pointed lamps
        ['side', 1.5, 1.58, 0.67, 0.7, 'amber'], ['nose', -0.95, 0.95, 0.5, 0.506, 'seam'],
        ['side', 0.62, 0.628, 0.24, 0.84, 'seam'], ['side', -0.56, -0.552, 0.24, 0.88, 'seam'], ['side', -0.47, -0.34, 0.75, 0.78, 'trim', {off: 0.004}],
        ['side', -1.55, 1.5, 0.7, 0.706, 'seam'], ['side', -0.9, 0.9, 0.255, 0.261, 'seam'],                                                            // the crease, the skirt's edge
        ['tail', 0.46, 0.88, 0.68, 0.85, 'red'], ['tail', 0.4, 0.46, 0.7, 0.78, 'clear'], ['side', -2.14, -1.96, 0.71, 0.84, 'red'],                    // the wedge tail lamps
        ['tail', -0.4, 0.4, 0.655, 0.675, 'trim'], ['tail', -0.2, 0.2, 0.32, 0.49, 'trim'], ['tail', -0.95, 0.95, 0.535, 0.541, 'seam'],
        ['top', 0.56, 0.67, -0.74, 0.74, 'trim'], ['top', 0.68, 1.95, 0.7, 0.707, 'seam'], ['top', 0.75, 1.95, 0.36, 0.368, 'seam'],                     // cowl, hood seams, creases
        ['top', -2.16, -1.74, 0.7, 0.707, 'seam'], ['top', -1.745, -1.737, -0.7, 0.7, 'seam']],
      parts: [
        ['box', 2.11, 2.122, -0.04, 0.04, 0.555, 0.605, 'chrome', {one: 1}], ['round', 1.88, 2.125, -0.5, 0.5, 0.15, 0.2, 'trim', {rr: 0.015}],
        ['box', -2.302, -2.29, -0.165, 0.165, 0.335, 0.47, 'plate', {one: 1}], ['round', -2.26, -2.06, -0.66, 0.66, 0.16, 0.23, 'trim', {rr: 0.015}],
        ['cyl', -2.31, -2.12, 0.46, 0.56, 0.17, 0.26, 'chrome', {axis: 'u', one: 1}],
        ['round', -2.17, -2.05, 0.58, 0.63, 0.92, 1.04, 'paint', {rr: 0.012}], ['round', -2.26, -2.03, -0.72, 0.72, 1.03, 1.062, 'paint', {rr: 0.014}],
        ['round', 0.4, 0.54, 0.8, 0.985, 0.88, 0.98, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#8e9296'}}
  },
  roster: {tier: 2, name: 'Nissan Silvia Spec-R', price: 21000, years: [1999, 2002]},
  family: 'Nissan Silvia', gen: 'S15 Spec-R (1999-2002)',
  engine: ['Nissan SR20DET 2.0 turbo', 150], maker: 'nissan', engineCost: 3800,
  swaps: ['r34', 'supra4', 'fd93', 'ls1'], swapInto: ['s13'],
  sound: ['twincam', {tw: [2400, 5200], whistle: 1.2, rasp: 0.9, gain: 1.0}],
  autoBox: {gears: [2.785, 1.545, 1.0, 0.694], rev: 2.272, fd: 3.916},
  safety: 'abs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#26272b', ins: '#3a3c42', pat: 'plain', rear: 'plus2', wheel: 'three', win: 'power', accent: '#4a4d52'}
});
}
