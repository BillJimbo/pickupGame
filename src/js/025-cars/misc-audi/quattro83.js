// The 1983 Audi Quattro (the "Ur-Quattro"), here the European car: the WR 2.1 ten-valve turbo five (200 PS / 197 hp at 5,500 rpm,
// 285 Nm / 210 lb-ft at 3,500), a five-speed (3.600 / 2.125 / 1.360 / 0.967 / 0.778, R 3.500) into 3.889 axles, full-time
// four-wheel drive split 50/50, 205/60R15 tires, 1,290 kg, about 60% of it in front. (The US car made 160 hp.)
// Its real size: 4.404 m long, 1.723 wide, 1.344 high, 2.524 m between the axles, a 1.421 / 1.458 m track.
// The look: a boxy upright coupe with flat-topped blisters over all four wheels, a long nose with four square lamps in a
// black grille, heavy black-topped bumpers, slats in the thick rear pillar, a black lip on the trunk, wide lamps joined by a
// black panel. Alpine white
{
const P = parts(
  // The bumper: body color below, a thick black cap above, wrapping the corners, with lamps in it, the lip
  full('p', 1.98, 2.14, 0.6, 0.24, 0.41), sym('p', 1.9, 2.1, 0.6, 0.76, 0.24, 0.41), sym('p', 1.7, 1.98, 0.76, 0.84, 0.24, 0.41), full('k', 1.98, 2.18, 0.6, 0.41, 0.51), sym('k', 1.9, 2.13, 0.6, 0.77, 0.41, 0.51), sym('k', 1.7, 1.99, 0.76, 0.85, 0.41, 0.51),
  full('k', 2.138, 2.146, 0.44, 0.26, 0.37), sym('am', 2.098, 2.106, 0.56, 0.74, 0.33, 0.395), sym('w', 2.098, 2.106, 0.56, 0.7, 0.265, 0.32), full('k', 1.92, 2.12, 0.74, 0.17, 0.24),
  // The face: a black grille from side to side, a plain badge, four square lamps, amber corners
  full('p', 1.88, 2.06, 0.8, 0.5, 0.73), full('k', 2.06, 2.075, 0.79, 0.52, 0.705), full('rk', 2.074, 2.08, 0.3, 0.555, 0.565), full('rk', 2.074, 2.08, 0.3, 0.6, 0.61), full('rk', 2.074, 2.08, 0.3, 0.645, 0.655), full('c', 2.08, 2.086, 0.05, 0.585, 0.635),
  sym('hl', 2.075, 2.088, 0.34, 0.5, 0.54, 0.69), sym('hl', 2.075, 2.088, 0.54, 0.74, 0.54, 0.69), sym('c', 2.074, 2.08, 0.51, 0.53, 0.54, 0.69), sym('am', 1.94, 2.06, 0.8, 0.806, 0.54, 0.68),
  // The long flat hood in steps, its raised middle, the cowl
  full('p', 1.7, 2.05, 0.78, 0.68, 0.745), full('p', 1.3, 1.72, 0.79, 0.68, 0.785), full('p', 0.92, 1.3, 0.8, 0.7, 0.82), full('p', 0.76, 0.92, 0.805, 0.72, 0.845), full('p', 0.95, 2.02, 0.42, 0.74, 0.757), full('p', 0.95, 1.7, 0.43, 0.78, 0.799),
  full('k', 0.68, 0.78, 0.75, 0.835, 0.865), sym('k', 0.94, 2.0, 0.72, 0.726, 0.745, 0.749),
  // The front blister: flat-topped, standing proud over the wheel; the well behind
  sym('p', 1.6, 1.94, 0.7, 0.805, 0.5, 0.73), sym('p', 0.8, 1.62, 0.7, 0.805, 0.66, 0.79), sym('p', 0.87, 1.655, 0.74, 0.858, 0.66, 0.745), sym('p', 1.565, 1.65, 0.76, 0.858, 0.3, 0.67), sym('p', 0.875, 0.96, 0.76, 0.858, 0.3, 0.67), sym('p', 1.5, 1.57, 0.76, 0.858, 0.58, 0.67), sym('p', 0.955, 1.02, 0.76, 0.858, 0.58, 0.67),
  full('k', 0.91, 1.615, 0.6, 0.22, 0.66),
  // The long door, shut lines, the black handle and strip, the sill
  full('p', -0.9, 0.9, 0.805, 0.2, 0.87), sym('k', 0.66, 0.668, 0.805, 0.809, 0.26, 0.86), sym('k', -0.48, -0.472, 0.805, 0.809, 0.26, 0.88), sym('ks', -0.44, -0.29, 0.805, 0.814, 0.745, 0.78), sym('ks', -0.86, 0.86, 0.805, 0.816, 0.46, 0.505), sym('p', -0.88, 0.88, 0.78, 0.83, 0.16, 0.26),
  // The rear quarter and its blister, the well
  full('p', -1.72, -0.86, 0.805, 0.66, 0.91), sym('p', -1.655, -0.87, 0.74, 0.8615, 0.66, 0.76), sym('p', -0.96, -0.875, 0.76, 0.8615, 0.3, 0.67), sym('p', -1.65, -1.565, 0.76, 0.8615, 0.3, 0.67), sym('p', -1.02, -0.955, 0.76, 0.8615, 0.58, 0.67), sym('p', -1.57, -1.5, 0.76, 0.8615, 0.58, 0.67), full('k', -1.615, -0.91, 0.6, 0.22, 0.66),
  // The tail, the short high trunk with its black lip
  full('p', -2.12, -1.65, 0.805, 0.26, 0.92), full('p', -2.13, -1.62, 0.72, 0.915, 0.945), full('k', -2.16, -1.98, 0.7, 0.945, 0.975), sym('k', -2.14, -2.0, 0.66, 0.74, 0.92, 0.965),
  full('k', -2.128, -2.12, 0.79, 0.56, 0.78), sym('tl', -2.136, -2.128, 0.4, 0.78, 0.58, 0.68), sym('tl', -2.136, -2.128, 0.4, 0.56, 0.68, 0.765), sym('am', -2.136, -2.128, 0.565, 0.78, 0.685, 0.765), sym('w', -2.136, -2.128, 0.3, 0.395, 0.58, 0.765), full('w', -2.136, -2.128, 0.165, 0.6, 0.725), full('c', -2.128, -2.122, 0.05, 0.83, 0.88),
  // The rear bumper with its black cap, the valance, the twin pipes on the left
  full('p', -2.2, -2.06, 0.62, 0.27, 0.42), sym('p', -2.17, -1.65, 0.62, 0.84, 0.27, 0.42), full('k', -2.222, -2.06, 0.62, 0.42, 0.52), sym('k', -2.19, -1.65, 0.62, 0.85, 0.42, 0.52), full('k', -2.17, -1.98, 0.7, 0.19, 0.27), [['c', -2.222, -2.05, -0.56, -0.5, 0.2, 0.26]], [['c', -2.222, -2.05, -0.48, -0.42, 0.2, 0.26]], full('k', -1.6, 1.94, 0.6, 0.16, 0.23),
  // Black mirrors
  sym('k', 0.42, 0.55, 0.81, 0.96, 0.89, 1.0), sym('k', 0.46, 0.54, 0.74, 0.81, 0.87, 0.91),
  // The greenhouse: the windshield in steps, the flat roof
  full('g', -0.9, 0.7, 0.745, 0.865, 0.98), full('g', -0.9, 0.5, 0.715, 0.98, 1.1), full('g', -0.88, 0.3, 0.68, 1.1, 1.215), full('g', -0.84, 0.12, 0.65, 1.215, 1.3), full('r', -0.92, 0.18, 0.635, 1.3, 1.344),
  sym('r', 0.62, 0.7, 0.725, 0.75, 0.865, 0.98), sym('r', 0.42, 0.5, 0.695, 0.72, 0.98, 1.1), sym('r', 0.22, 0.3, 0.66, 0.685, 1.1, 1.215), sym('r', 0.04, 0.12, 0.63, 0.655, 1.215, 1.3),
  sym('rk', -0.5, -0.42, 0.74, 0.75, 0.875, 0.98), sym('rk', -0.5, -0.42, 0.71, 0.72, 0.98, 1.1), sym('rk', -0.5, -0.42, 0.675, 0.685, 1.1, 1.215), sym('rk', -0.5, -0.42, 0.645, 0.655, 1.215, 1.3),
  // The thick rear pillar with its black slats, the raked rear glass
  sym('r', -1.62, -0.88, 0.6, 0.748, 0.9, 0.98), sym('r', -1.46, -0.88, 0.6, 0.718, 0.98, 1.1), sym('r', -1.26, -0.86, 0.6, 0.683, 1.1, 1.215), sym('r', -1.08, -0.82, 0.6, 0.653, 1.215, 1.3), sym('rk', -1.2, -1.02, 0.718, 0.722, 1.0, 1.02), sym('rk', -1.2, -1.02, 0.718, 0.722, 1.04, 1.06), sym('rk', -1.2, -1.02, 0.718, 0.722, 1.08, 1.095),
  full('g', -1.68, -1.4, 0.6, 0.93, 1.03), full('g', -1.52, -1.22, 0.602, 1.03, 1.14), full('g', -1.34, -1.04, 0.602, 1.14, 1.24), full('g', -1.14, -0.88, 0.602, 1.24, 1.298));
defineCar('quattro83', {
  car: {
    short: 'Quattro', year: 1983, drive: 'awd', awdFront: 0.5, mass: 1290, r: 0.304, fd: 3.889, gears: [3.6, 2.125, 1.36, 0.967, 0.778], rev: 3.5,
    hp: 197, hpRpm: 5500, peakTq: 285, tqPeak: 3500, idle: 850, redline: 6500, gaugeMax: 8000, wb: 2.524, front: 0.6, cyl: 5, inertia: 4.8,
    curve: [[0, 0], [600, 125], [1500, 165], [2500, 230], [3000, 268], [3500, 285], [4500, 276], [5500, 255], [6000, 228], [6500, 195], [7200, 90]],
    grip: [0.94, 0.94], eyeH: 1.08, paint: '#e6e6e1', lowFrac: 0.66, cgH: 0.5, tank: 90, dragMul: 1.02,
    stockTurbo: true, boostPsi: 12, spoolLo: 2200, spoolHi: 3400, offBoost: 0.55, bovStock: true,
    engine: 'WR 2.1 turbo five: 197 hp at 5,500 rpm, 285 Nm at 3,500 rpm', note: 'Five cylinders, four driven wheels. It changed rallying in one season',
    blurb: 'A 1983 Audi Quattro: the square-shouldered coupe that put a turbo five and four-wheel drive together and made everyone else\'s rally car old. It goes in snow like others go in July.',
    dims: {len: 4.404, wid: 1.723, hgt: 1.344},
    shape: {track: 0.72, tw: 0.1025, hub: '#c6c9ca', axles: [-1.262, 1.262], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.85).concat([['g', -0.9, 0.7, -0.745, 0.745, 0.865, 1.3]])},
    ix: {dash: '#1f1d1b', trim: '#322e2a', hoodY: 0.65, wheel: 4, cluster: 'box'},
    // The smooth body: crisp and boxy, the blisters as widenings of the plan over each wheel
    smooth: {
      W: 0.8615, nose: [1.92, 2.09, 4.5], tail: [-1.98, -2.14, 5], arch: [0.355, 0.304], bulge: 0.012, rb: 0.04,
      wv: [[-2.14, 0.935], [-1.76, 0.937], [-1.66, 0.995], [-1.26, 1], [-0.87, 0.995], [-0.77, 0.937], [0.77, 0.937], [0.87, 0.99], [1.26, 0.996], [1.66, 0.99], [1.76, 0.937], [2.09, 0.93]],
      rt: [[-2.14, 0.035], [-0.9, 0.035], [0.7, 0.035], [2.09, 0.035]],
      zs: [[-2.14, 0.86], [-2.11, 0.925], [-2.0, 0.94], [-1.6, 0.93], [-1.0, 0.895], [0.0, 0.875], [0.68, 0.865], [0.78, 0.845], [1.0, 0.815], [1.5, 0.78], [1.9, 0.745], [2.04, 0.73], [2.09, 0.71]],
      cr: [[-2.1, 0], [0.72, 0], [0.9, 0.016], [1.95, 0.014], [2.07, 0]],
      zb: [[-2.14, 0.32], [-2.0, 0.24], [-1.7, 0.19], [1.7, 0.18], [1.95, 0.22], [2.09, 0.3]],
      gh: {
        zr: [[-1.72, 0.925], [-1.62, 0.96], [-1.42, 1.06], [-1.2, 1.18], [-1.04, 1.265], [-0.88, 1.32], [-0.5, 1.344], [0.0, 1.334], [0.13, 1.3], [0.32, 1.19], [0.5, 1.06], [0.66, 0.93], [0.76, 0.84]],
        Wb: [[-1.72, 0.68], [-1.15, 0.74], [0.45, 0.75], [0.76, 0.71]], Wt: [[-1.72, 0.58], [-0.95, 0.62], [-0.3, 0.635], [0.13, 0.63], [0.76, 0.57]],
        ws: [0.1, 0.07], rw: [-0.98, -1.01], side: [0.64, -1.0, 0.3, 0.89], lean: true, pillars: [[-0.5, -0.43, 'trim']]},
      decals: [
        ['nose', -0.79, 0.79, 0.515, 0.705, 'trim'], ['nose', -0.3, 0.3, 0.557, 0.563, 'chrome', {off: 0.005}], ['nose', -0.3, 0.3, 0.602, 0.608, 'chrome', {off: 0.005}], ['nose', -0.3, 0.3, 0.647, 0.653, 'chrome', {off: 0.005}],
        ['side', 1.94, 2.0, 0.54, 0.68, 'amber'], ['side', 0.66, 0.668, 0.26, 0.855, 'seam'], ['side', -0.48, -0.472, 0.26, 0.875, 'seam'], ['side', -0.44, -0.29, 0.745, 0.78, 'trim', {off: 0.005}], ['side', -0.84, 0.84, 0.46, 0.505, 'trim', {off: 0.006}], ['side', -0.86, 0.86, 0.255, 0.261, 'seam'],
        ['tail', -0.8, 0.8, 0.56, 0.78, 'trim'], ['tail', 0.4, 0.82, 0.58, 0.68, 'red', {off: 0.006}], ['tail', 0.4, 0.56, 0.685, 0.765, 'red', {off: 0.006}], ['tail', 0.565, 0.82, 0.685, 0.765, 'amber', {off: 0.006}], ['tail', 0.3, 0.395, 0.58, 0.765, 'clear', {off: 0.006}],
        ['top', 0.68, 0.79, -0.71, 0.71, 'trim'], ['top', 0.82, 2.04, 0.71, 0.716, 'seam'], ['top', 0.95, 2.02, 0.42, 0.426, 'seam'], ['top', -2.1, -1.72, 0.7, 0.706, 'seam']],
      parts: [
        ['box', -2.152, -2.13, -0.165, 0.165, 0.6, 0.725, 'plate'], ['box', -2.147, -2.12, -0.05, 0.05, 0.83, 0.88, 'chrome'],
        ['round', 1.9, 2.145, -0.76, 0.76, 0.24, 0.42, 'paint', {rr: 0.04}], ['round', 1.68, 2.02, 0.68, 0.84, 0.24, 0.42, 'paint', {rr: 0.03}], ['round', 1.9, 2.18, -0.775, 0.775, 0.41, 0.51, 'trim', {rr: 0.035}], ['round', 1.68, 2.03, 0.68, 0.85, 0.41, 0.51, 'trim', {rr: 0.03}],   // front bumper
        ['box', 2.13, 2.15, -0.44, 0.44, 0.26, 0.37, 'trim'], ['box', 2.13, 2.151, 0.52, 0.71, 0.33, 0.39, 'amber'], ['box', 2.13, 2.151, 0.52, 0.68, 0.265, 0.32, 'clear'], ['round', 1.9, 2.12, -0.72, 0.72, 0.165, 0.245, 'trim', {rr: 0.02}],
        ['box', 2.08, 2.104, 0.34, 0.5, 0.54, 0.69, 'lens', {lens: 1}], ['box', 2.08, 2.104, 0.54, 0.74, 0.54, 0.69, 'lens', {lens: 1}], ['box', 2.09, 2.102, -0.05, 0.05, 0.585, 0.635, 'chrome'],
        ['round', -2.2, -2.04, -0.76, 0.76, 0.27, 0.43, 'paint', {rr: 0.04}], ['round', -2.12, -1.68, 0.66, 0.84, 0.27, 0.43, 'paint', {rr: 0.03}], ['round', -2.222, -2.04, -0.775, 0.775, 0.42, 0.52, 'trim', {rr: 0.035}], ['round', -2.13, -1.68, 0.66, 0.85, 0.42, 0.52, 'trim', {rr: 0.03}],   // rear bumper
        ['round', -2.17, -1.98, -0.68, 0.68, 0.185, 0.275, 'trim', {rr: 0.02}], ['cyl', -2.225, -2.05, -0.56, -0.5, 0.2, 0.26, 'chrome', {axis: 'u'}], ['cyl', -2.225, -2.05, -0.48, -0.42, 0.2, 0.26, 'chrome', {axis: 'u'}],
        ['round', -2.16, -1.97, -0.73, 0.73, 0.925, 0.975, 'trim', {rr: 0.016}],
        ['box', -1.22, -1.04, 0.69, 0.728, 1.0, 1.015, 'trim'], ['box', -1.2, -1.02, 0.685, 0.722, 1.035, 1.05, 'trim'], ['box', -1.18, -1.0, 0.68, 0.714, 1.07, 1.085, 'trim'],   // the pillar's slats
        ['round', 0.42, 0.55, 0.79, 0.96, 0.885, 1.0, 'trim', {rr: 0.03}]],
      wheel: {style: 'alloy', spokes: 8, hub: '#c6c9ca'}}
  },
  roster: {tier: 2, name: 'Audi Quattro', price: 34000, years: [1980, 1987]},
  family: 'Audi Quattro', gen: 'Ur-Quattro (1980-87)',
  engine: ['Audi 2.1 turbo five', 170], maker: 'audi', engineCost: 4000,
  swaps: ['wrx99', 'ls1'],
  sound: ['twincam', {pk1: [105, 8], pk2: [310, 7], saw: 0.6, sq: 0.35, lope: 0.12, tw: [2000, 4600], whistle: 1.3, rasp: 0.9, gain: 1.05, drive: 3}], esl: 'audi5',
  traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#4a3c30', ins: '#5e4d3c', pat: 'stripe', rear: 'bench', wheel: 'four', win: 'power', cluster: 'box', liner: '#8e8a80'},
  // Four wheels on one driveline, our own drawing: not the maker's rings
  badge: ['Audi', '<rect x="6" y="6" width="28" height="28" rx="6" fill="#1a1c20" stroke="#c9c9c4" stroke-width="1.5"/><path d="M20 11v18M13 12h14M13 28h14" stroke="#d8d8d8" stroke-width="2"/><g fill="#c4161c"><rect x="10" y="8.5" width="4" height="7" rx="1.2"/><rect x="26" y="8.5" width="4" height="7" rx="1.2"/><rect x="10" y="24.5" width="4" height="7" rx="1.2"/><rect x="26" y="24.5" width="4" height="7" rx="1.2"/></g><circle cx="20" cy="20" r="2.6" fill="#c4161c"/>']
});
}
