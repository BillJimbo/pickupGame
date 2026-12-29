// The 1999 Mitsubishi Lancer Evolution VI GSR (CP9A): the 4G63 2.0 twin-scroll turbo four (280 PS / 276 hp at 6,500 rpm,
// 373 Nm at 3,000), a close five-speed (2.785 / 1.950 / 1.407 / 1.031 / 0.761, R 3.416) into a 4.529 final drive, full-time
// four-wheel drive split 50/50 with an active-yaw rear axle, 225/45R17 tires, ABS, 1,360 kg.
// Its real size: 4.35 m long, 1.77 wide, 1.405 high, 2.51 m between the axles, 1.51 / 1.505 m track.
// The look: a small upright sedan wearing a rally car's front: a huge open mouth full of intercooler, the plate moved
// off to one side, small round fog lamps pushed outboard, a hood with a big vent and two scoops, squared blistered
// fenders, and the tall two-deck wing across the trunk. Icecell blue on white-ish wheels
{
const P = parts(
  // The bumper: a frame round the huge mouth, the intercooler in it, the offset plate, the round fogs in the corners
  full('p', 1.98, 2.15, 0.66, 0.44, 0.54), full('p', 1.98, 2.145, 0.66, 0.16, 0.21), sym('p', 1.92, 2.13, 0.52, 0.78, 0.16, 0.54), sym('p', 1.6, 2.02, 0.78, 0.875, 0.17, 0.54),
  full('k', 1.96, 2.08, 0.52, 0.21, 0.44), full('c', 2.078, 2.09, 0.46, 0.25, 0.4), full('k', 2.088, 2.094, 0.46, 0.32, 0.333),
  sym('k', 2.128, 2.136, 0.57, 0.74, 0.26, 0.42), sym('w', 2.134, 2.142, 0.6, 0.71, 0.285, 0.395), full('k', 1.92, 2.155, 0.8, 0.13, 0.165),
  [['w', 2.15, 2.156, 0.12, 0.46, 0.425, 0.535]], sym('k', 2.146, 2.153, 0.5, 0.62, 0.47, 0.52),
  // The nose: the slim grille with a plain badge between large squared headlamps, amber at their outer ends
  full('p', 1.9, 2.1, 0.34, 0.54, 0.7), full('k', 2.1, 2.108, 0.32, 0.565, 0.66), full('c', 2.107, 2.114, 0.05, 0.58, 0.645),
  sym('p', 1.86, 2.03, 0.34, 0.84, 0.54, 0.56), sym('hl', 1.96, 2.085, 0.34, 0.68, 0.56, 0.7), sym('hl', 1.84, 2.0, 0.68, 0.8, 0.57, 0.7), sym('am', 1.7, 1.9, 0.8, 0.86, 0.58, 0.69),
  // The hood up to the cowl: the big vent, the scoop beside it and the row of louvers
  full('p', 1.62, 1.98, 0.8, 0.68, 0.755), full('p', 1.25, 1.64, 0.82, 0.68, 0.82), full('p', 0.92, 1.25, 0.83, 0.68, 0.87), full('p', 0.74, 0.92, 0.84, 0.68, 0.905), full('k', 0.66, 0.8, 0.76, 0.89, 0.925),
  full('k', 1.3, 1.58, 0.28, 0.82, 0.828), full('p', 1.42, 1.45, 0.28, 0.826, 0.836), full('p', 1.34, 1.37, 0.28, 0.826, 0.836), sym('p', 1.02, 1.24, 0.42, 0.62, 0.87, 0.895), sym('k', 1.235, 1.245, 0.44, 0.6, 0.872, 0.892),
  // The squared front blister over the wheel, its lips, the black well
  full('p', 1.62, 1.84, 0.86, 0.5, 0.71), sym('p', 0.88, 1.64, 0.74, 0.885, 0.655, 0.8), sym('p', 1.56, 1.65, 0.82, 0.883, 0.42, 0.66), sym('p', 0.86, 0.94, 0.82, 0.883, 0.42, 0.66), full('k', 0.9, 1.61, 0.63, 0.22, 0.655),
  sym('k', 0.78, 0.86, 0.862, 0.868, 0.5, 0.62),
  // Two doors a side, shut lines, handles, the deep skirt
  full('p', -0.86, 0.88, 0.8625, 0.2, 0.93), sym('p', -0.86, 0.86, 0.85, 0.88, 0.15, 0.27), sym('k', 0.7, 0.708, 0.8625, 0.866, 0.28, 0.92), sym('k', -0.14, -0.132, 0.8625, 0.866, 0.28, 0.93), sym('k', -0.88, -0.872, 0.8625, 0.866, 0.66, 0.93),
  sym('ks', 0.0, 0.13, 0.8625, 0.87, 0.8, 0.83), sym('ks', -0.76, -0.63, 0.8625, 0.87, 0.81, 0.84), sym('ks', -0.85, 0.85, 0.8625, 0.868, 0.5, 0.53),
  // The rear blister over its wheel, lips and well, the quarter, the trunk
  full('p', -1.64, -0.86, 0.87, 0.655, 0.95), sym('p', -1.64, -0.88, 0.84, 0.885, 0.65, 0.8), sym('p', -0.94, -0.86, 0.82, 0.883, 0.42, 0.66), sym('p', -1.65, -1.56, 0.82, 0.883, 0.42, 0.66),
  full('k', -1.61, -0.9, 0.63, 0.22, 0.655), full('p', -2.04, -1.64, 0.86, 0.22, 0.965), full('p', -2.1, -1.56, 0.8, 0.96, 0.99),
  // The tail: big lamps round the corners with an amber band, the panel between them
  full('p', -2.12, -2.04, 0.8, 0.52, 0.98), sym('tl', -2.128, -2.12, 0.48, 0.8, 0.68, 0.9), sym('am', -2.13, -2.126, 0.5, 0.78, 0.76, 0.81), sym('tl', -2.1, -1.92, 0.82, 0.864, 0.7, 0.89),
  sym('w', -2.128, -2.12, 0.42, 0.48, 0.69, 0.78), full('c', -2.128, -2.12, 0.05, 0.8, 0.86), sym('p', -2.09, -2.04, 0.8, 0.845, 0.54, 0.95),
  // The rear bumper with its two pockets, the plate, the valance, the big tailpipe on the right
  full('p', -2.192, -2.04, 0.7, 0.24, 0.56), sym('p', -2.15, -1.64, 0.7, 0.87, 0.23, 0.56), full('k', -2.195, -2.19, 0.2, 0.36, 0.53), full('w', -2.198, -2.194, 0.165, 0.375, 0.51), sym('k', -2.195, -2.19, 0.46, 0.66, 0.27, 0.36),
  full('k', -2.15, -1.98, 0.76, 0.16, 0.24), [['c', -2.2, -2.03, 0.42, 0.54, 0.16, 0.27]],
  // The two-deck wing: end stands, the low deck and the tall blade
  sym('s', -2.14, -1.94, 0.66, 0.7, 0.98, 1.21), full('s', -2.1, -1.94, 0.66, 1.05, 1.075), full('s', -2.17, -1.95, 0.78, 1.21, 1.24), full('k', -2.0, -1.96, 0.05, 0.99, 1.21),
  // Mirrors
  sym('p', 0.46, 0.6, 0.86, 1.01, 0.94, 1.04), sym('k', 0.5, 0.62, 0.8, 0.86, 0.92, 0.98),
  // The upright greenhouse: the windshield in steps, pillars, the roof with a short lip over the rear glass
  full('g', -0.98, 0.68, 0.78, 0.92, 1.04), full('g', -0.96, 0.46, 0.745, 1.04, 1.17), full('g', -0.92, 0.24, 0.7, 1.17, 1.29), full('g', -0.88, 0.06, 0.665, 1.29, 1.36), full('r', -0.94, 0.12, 0.655, 1.36, 1.405),
  sym('r', 0.6, 0.68, 0.76, 0.78, 0.92, 1.04), sym('r', 0.38, 0.46, 0.725, 0.745, 1.04, 1.17), sym('r', 0.16, 0.24, 0.68, 0.7, 1.17, 1.29), sym('r', -0.02, 0.06, 0.645, 0.665, 1.29, 1.36),
  sym('rk', -0.19, -0.11, 0.775, 0.785, 0.93, 1.04), sym('rk', -0.19, -0.11, 0.74, 0.75, 1.04, 1.17), sym('rk', -0.19, -0.11, 0.695, 0.705, 1.17, 1.29), sym('rk', -0.19, -0.11, 0.66, 0.67, 1.29, 1.36),
  sym('rk', -0.76, -0.73, 0.775, 0.785, 0.93, 1.04), sym('rk', -0.75, -0.72, 0.74, 0.75, 1.04, 1.17),
  sym('r', -1.42, -0.96, 0.62, 0.78, 0.94, 1.04), sym('r', -1.3, -0.92, 0.62, 0.745, 1.04, 1.17), sym('r', -1.14, -0.88, 0.61, 0.7, 1.17, 1.29), sym('r', -1.0, -0.86, 0.61, 0.665, 1.29, 1.36),
  full('g', -1.5, -1.26, 0.62, 0.97, 1.08), full('g', -1.36, -1.1, 0.62, 1.08, 1.2), full('g', -1.2, -0.94, 0.61, 1.2, 1.31), full('g', -1.04, -0.92, 0.61, 1.31, 1.358));
defineCar('evo6', {
  car: {
    short: 'Lancer Evolution VI', year: 1999, drive: 'awd', awdFront: 0.5, mass: 1360, r: 0.312, fd: 4.529, gears: [2.785, 1.95, 1.407, 1.031, 0.761], rev: 3.416,
    hp: 276, hpRpm: 6500, peakTq: 373, tqPeak: 3000, idle: 850, redline: 7000, gaugeMax: 9000, wb: 2.51, front: 0.6, cyl: 4, inertia: 4.8,
    curve: [[0, 0], [600, 190], [2000, 310], [2600, 362], [3000, 373], [4000, 366], [5000, 345], [6000, 318], [6500, 302.4], [7000, 268], [7800, 150]],
    grip: [1.08, 1.08], eyeH: 1.1, paint: '#4f79a8', cgH: 0.5, dragMul: 1.0,
    stockTurbo: true, boostPsi: 17, spoolLo: 2200, spoolHi: 3000, offBoost: 0.5, bovStock: true,
    engine: '4G63 2.0 twin-scroll turbo: 276 hp at 6,500 rpm, 373 Nm at 3,000 rpm', note: 'All four wheels, short gears and a turbo that never sleeps. Point it and go',
    blurb: 'A 1999 Lancer Evolution VI GSR: a family sedan homologated for rallying, with the 4G63 turbo, four-wheel drive, a clever rear axle and a wing you can hang washing on. The 276 hp is what the papers say.',
    dims: {len: 4.35, wid: 1.77, hgt: 1.405},
    shape: {track: 0.754, tw: 0.1125, hub: '#d6d8d8', axles: [-1.255, 1.255], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.9).concat([['g', -0.96, 0.68, -0.78, 0.78, 0.92, 1.36]])},
    ix: {dash: '#1d1e21', trim: '#2b2c31', hoodY: 0.66, wheel: 3, cluster: 'pod'},
    // The smooth body: an upright small sedan with squared blisters standing out over the wheels; the mouth, lamps, hood
    // vents, moldings and seams are patches; the intercooler, plate, fogs, wing, mirrors and tailpipe are parts
    smooth: {
      W: 0.885, nose: [1.72, 2.155, 3.0], tail: [-1.94, -2.195, 3.6], arch: [0.36, 0.312], rt: [[-2.195, 0.06], [-0.9, 0.05], [0.7, 0.05], [1.2, 0.07], [2.155, 0.06]], rb: 0.05, bulge: 0.02,
      wv: [[-2.195, 0.975], [-1.66, 1.0], [-0.92, 1.0], [-0.8, 0.972], [0.8, 0.972], [0.92, 1.0], [1.64, 1.0], [2.155, 0.98]],
      zs: [[-2.195, 0.54], [-2.18, 0.62], [-2.14, 0.94], [-2.08, 0.985], [-1.6, 0.985], [-1.0, 0.95], [0.0, 0.935], [0.68, 0.92], [0.84, 0.9], [1.1, 0.855], [1.45, 0.81], [1.8, 0.755], [2.02, 0.715], [2.1, 0.65], [2.155, 0.52]],
      cr: [[-2.1, 0], [-1.6, 0.01], [-1.5, 0], [0.78, 0], [0.95, 0.015], [1.9, 0.015], [2.08, 0]],
      zb: [[-2.195, 0.34], [-2.15, 0.22], [-1.9, 0.16], [1.8, 0.15], [2.1, 0.14], [2.155, 0.2]],
      gh: {
        zr: [[-1.54, 0.985], [-1.42, 1.06], [-1.25, 1.19], [-1.08, 1.31], [-0.95, 1.375], [-0.7, 1.4], [-0.3, 1.405], [0.0, 1.395], [0.14, 1.36], [0.32, 1.26], [0.5, 1.12], [0.68, 0.98], [0.76, 0.915]],
        Wb: [[-1.54, 0.7], [-1.1, 0.77], [0.5, 0.785], [0.76, 0.73]], Wt: [[-1.54, 0.58], [-0.95, 0.64], [-0.3, 0.66], [0.15, 0.645], [0.76, 0.57]],
        ws: [0.1, 0.07], rw: [-0.93, -0.96], side: [0.68, -1.04, 0.45, 0.95], lean: true, pillars: [[-0.19, -0.11, 'trim'], [-0.76, -0.73, 'trim']]},
      decals: [
        ['nose', -0.52, 0.52, 0.2, 0.44, 'liner'], ['nose', -0.44, 0.44, 0.24, 0.4, 'chrome', {off: 0.006}], ['nose', -0.44, 0.44, 0.316, 0.324, 'trim', {off: 0.01}],   // the mouth, the intercooler
        ['nose', 0.57, 0.75, 0.25, 0.42, 'trim'], ['nose', 0.6, 0.71, 0.28, 0.39, 'clear', {off: 0.006}], ['nose', 0.5, 0.62, 0.47, 0.52, 'trim'],
        ['nose', -0.32, 0.32, 0.565, 0.66, 'trim'], ['nose', 0.34, 0.8, 0.565, 0.695, 'lens', {lens: 1}], ['nose', 0.8, 0.98, 0.575, 0.69, 'amber'], ['nose', -1.0, 1.0, 0.54, 0.546, 'seam'],
        ['side', 0.7, 0.708, 0.27, 0.92, 'seam'], ['side', -0.14, -0.132, 0.27, 0.93, 'seam'], ['side', -0.88, -0.872, 0.68, 0.94, 'seam'], ['side', 0.0, 0.13, 0.8, 0.83, 'trim', {off: 0.004}], ['side', -0.76, -0.63, 0.81, 0.84, 'trim', {off: 0.004}],
        ['side', -0.85, 0.85, 0.5, 0.53, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.265, 0.271, 'seam'], ['side', 0.78, 0.86, 0.5, 0.62, 'trim'],
        ['tail', 0.48, 0.95, 0.68, 0.9, 'red'], ['tail', 0.5, 0.86, 0.76, 0.81, 'amber', {off: 0.005}], ['tail', 0.42, 0.48, 0.69, 0.78, 'clear'], ['tail', -0.2, 0.2, 0.36, 0.53, 'trim'], ['tail', 0.46, 0.66, 0.27, 0.36, 'trim'], ['tail', -1.0, 1.0, 0.56, 0.566, 'seam'],
        ['top', 1.3, 1.58, -0.28, 0.28, 'trim'], ['top', 1.42, 1.45, -0.28, 0.28, 'paint', {off: 0.008}], ['top', 1.34, 1.37, -0.28, 0.28, 'paint', {off: 0.008}],
        ['top', 0.66, 0.8, -0.74, 0.74, 'trim'], ['top', 0.82, 2.0, 0.74, 0.747, 'seam'], ['top', -2.08, -1.58, 0.74, 0.747, 'seam'], ['top', -1.585, -1.577, -0.74, 0.74, 'seam']],
      parts: [
        ['round', 1.02, 1.26, 0.42, 0.62, 0.82, 0.9, 'paint', {rr: 0.02, face: 'trim'}], ['box', 2.108, 2.12, -0.05, 0.05, 0.58, 0.645, 'chrome', {one: 1}],
        ['box', 2.155, 2.163, 0.12, 0.46, 0.425, 0.535, 'plate', {one: 1}], ['round', 1.9, 2.16, -0.55, 0.55, 0.12, 0.155, 'trim', {rr: 0.012}],
        ['box', -2.203, -2.19, -0.165, 0.165, 0.375, 0.51, 'plate', {one: 1}], ['box', -2.17, -2.15, -0.05, 0.05, 0.8, 0.86, 'chrome', {one: 1}],
        ['round', -2.17, -1.98, -0.72, 0.72, 0.15, 0.23, 'trim', {rr: 0.015}], ['cyl', -2.21, -2.03, 0.42, 0.54, 0.16, 0.27, 'chrome', {axis: 'u', one: 1}],
        ['round', -2.14, -1.94, 0.66, 0.695, 0.95, 1.22, 'paint', {rr: 0.012}], ['round', -2.1, -1.94, -0.67, 0.67, 1.05, 1.075, 'paint', {rr: 0.01}], ['round', -2.18, -1.95, -0.78, 0.78, 1.21, 1.242, 'paint', {rr: 0.014}],
        ['round', 0.46, 0.6, 0.82, 1.01, 0.93, 1.04, 'paint', {rr: 0.03}]],
      wheel: {style: 'alloy', spokes: 10, hub: '#d6d8d8'}}
  },
  roster: {tier: 2, name: 'Mitsubishi Lancer Evolution VI', price: 26000, years: [1999, 2001]},
  family: 'Mitsubishi Lancer Evolution', gen: 'Evo VI GSR (1999-2001)',
  engine: ['Mitsubishi 4G63 2.0 turbo', 155], maker: 'mitsubishi', engineCost: 5500,
  swaps: ['wrx99', 'grcorolla23', 'supra4'], swapInto: ['wrx99'],
  sound: ['twincam', {pk1: [135, 6], tw: [2200, 5000], whistle: 1.4, rasp: 0.7, gain: 1.05, drive: 2}],
  safety: 'abs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#1f2126', ins: '#2b4478', rear: 'bench', doors: 4, wheel: 'three', win: 'power'},
  // A mountain ridge in a ring: our own drawing for a new make in the garage, not the maker's mark
  badge: ['Mitsubishi', '<circle cx="20" cy="20" r="14" fill="#c4161c" stroke="#d8d8d8" stroke-width="1.5"/><path d="M8 26l7-11 4 6 4-9 9 14" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>']
});
}
