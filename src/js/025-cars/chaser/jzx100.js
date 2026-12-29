// The 1997 Toyota Chaser Tourer V (JZX100), sold new only in Japan: the 1JZ-GTE 2.5 straight six with variable intake timing
// and one ceramic turbo (280 PS / 276 hp at 6,200 rpm, 378 Nm at 2,400), the R154 five-speed (3.251 / 1.955 / 1.310 / 1.000 /
// 0.753, R 3.180) into a 3.727 axle, 205/55R16 front and 225/50R16 rear tires, ABS, 1,460 kg.
// Its real size: 4.715 m long, 1.755 wide, 1.40 high, 2.73 m between the axles, 1.485 / 1.485 m track.
// The look: a long, low, square-shouldered four-door hardtop; wide flat headlamps with a second round lens inboard, a slim
// grille with a bar across it, big rectangular bumper intakes with fog lamps, thin pillars and frameless glass, a long flat
// trunk with a small lip and wide tail lamps joined by a dark panel. Pearl white, five-spoke alloys
{
const P = parts(
  // The bumper: a middle and two corners, the wide mouth with its bar, the square fog lamps, the lip
  full('p', 2.08, 2.225, 0.62, 0.2, 0.54), sym('p', 1.98, 2.18, 0.62, 0.78, 0.2, 0.54), sym('p', 1.72, 2.08, 0.78, 0.87, 0.2, 0.55),
  full('k', 2.222, 2.23, 0.46, 0.23, 0.42), full('p', 2.227, 2.235, 0.46, 0.315, 0.335), sym('k', 2.178, 2.186, 0.52, 0.74, 0.25, 0.4), sym('w', 2.184, 2.191, 0.58, 0.72, 0.28, 0.37), full('k', 1.98, 2.21, 0.76, 0.15, 0.2),
  // The slim grille with its bar and a plain badge, the wide lamps with their round inner lens, amber corners
  full('p', 1.95, 2.17, 0.36, 0.54, 0.7), full('k', 2.17, 2.178, 0.34, 0.575, 0.675), full('c', 2.176, 2.184, 0.34, 0.62, 0.632), full('c', 2.182, 2.19, 0.045, 0.595, 0.66),
  sym('p', 1.9, 2.1, 0.36, 0.84, 0.535, 0.565), sym('hl', 2.0, 2.155, 0.36, 0.52, 0.565, 0.69), sym('hl', 1.98, 2.13, 0.53, 0.74, 0.565, 0.69), sym('am', 1.86, 2.05, 0.74, 0.845, 0.57, 0.685),
  sym('k', 2.128, 2.15, 0.52, 0.53, 0.565, 0.69), sym('p', 1.84, 2.15, 0.36, 0.85, 0.69, 0.703),
  // The long flat hood in steps with its center ridge, the cowl
  full('p', 1.72, 2.1, 0.8, 0.68, 0.735), full('p', 1.35, 1.74, 0.83, 0.68, 0.785), full('p', 1.0, 1.35, 0.84, 0.68, 0.825), full('p', 0.78, 1.0, 0.845, 0.68, 0.855),
  full('p', 0.95, 2.08, 0.16, 0.73, 0.745), full('p', 0.95, 1.7, 0.18, 0.78, 0.797), full('k', 0.66, 0.82, 0.78, 0.845, 0.875),
  // The front fender over its arch, lips, the well
  sym('p', 1.0, 1.78, 0.74, 0.8775, 0.665, 0.77), sym('p', 1.65, 1.76, 0.82, 0.874, 0.42, 0.67), sym('p', 0.98, 1.06, 0.82, 0.874, 0.42, 0.67), full('k', 1.0, 1.73, 0.63, 0.22, 0.665), sym('p', 1.74, 1.88, 0.76, 0.872, 0.52, 0.7),
  // Four doors, their shut lines and handles, the body-color molding, the skirt
  full('p', -1.0, 1.0, 0.87, 0.2, 0.89), full('p', -1.0, 0.2, 0.862, 0.89, 0.91), sym('k', 0.76, 0.768, 0.87, 0.874, 0.27, 0.87), sym('k', -0.12, -0.112, 0.87, 0.874, 0.27, 0.9), sym('k', -0.98, -0.972, 0.87, 0.874, 0.67, 0.9),
  sym('ks', -0.02, 0.13, 0.87, 0.877, 0.77, 0.8), sym('ks', -0.86, -0.71, 0.87, 0.877, 0.78, 0.81), sym('p', -0.97, 0.97, 0.87, 0.8775, 0.49, 0.535), sym('ks', -0.97, 0.97, 0.87, 0.876, 0.478, 0.488), sym('p', -1.0, 1.0, 0.84, 0.8775, 0.15, 0.26),
  // The rear quarter over its arch, lips and well, the long flat tail
  full('p', -1.76, -1.0, 0.8725, 0.665, 0.93), sym('p', -1.06, -0.98, 0.82, 0.874, 0.42, 0.67), sym('p', -1.76, -1.67, 0.82, 0.874, 0.42, 0.67), full('k', -1.73, -1.0, 0.63, 0.22, 0.665),
  full('p', -2.36, -1.76, 0.87, 0.22, 0.94), full('p', -2.4, -1.62, 0.8, 0.93, 0.965), full('p', -2.42, -2.32, 0.76, 0.965, 0.99),
  // The tail: wide lamps with amber and clear steps, joined by a dark panel, a plain badge
  full('p', -2.42, -2.34, 0.82, 0.52, 0.95), sym('tl', -2.428, -2.42, 0.44, 0.82, 0.68, 0.87), sym('tl', -2.4, -2.24, 0.82, 0.873, 0.69, 0.86), sym('am', -2.432, -2.426, 0.6, 0.8, 0.7, 0.755), sym('w', -2.432, -2.426, 0.46, 0.58, 0.7, 0.755),
  full('k', -2.425, -2.42, 0.44, 0.7, 0.85), full('c', -2.43, -2.424, 0.045, 0.75, 0.81),
  // The bumper, the plate, the valance, the tailpipe on the right
  full('p', -2.485, -2.34, 0.7, 0.23, 0.56), sym('p', -2.445, -1.76, 0.7, 0.87, 0.22, 0.57), full('k', -2.488, -2.483, 0.2, 0.36, 0.53), full('w', -2.492, -2.487, 0.165, 0.375, 0.515), full('k', -2.45, -2.28, 0.76, 0.16, 0.23), [['c', -2.492, -2.32, 0.44, 0.55, 0.16, 0.26]],
  // Mirrors
  sym('p', 0.52, 0.66, 0.87, 1.015, 0.92, 1.02), sym('k', 0.56, 0.68, 0.8, 0.87, 0.89, 0.95),
  // The low hardtop cabin: the windshield in steps with its thin pillars, the door glass, the roof
  full('g', -1.02, 0.74, 0.79, 0.88, 1.0), full('g', -1.0, 0.5, 0.755, 1.0, 1.13), full('g', -0.96, 0.27, 0.71, 1.13, 1.26), full('g', -0.9, 0.05, 0.67, 1.26, 1.355), full('r', -1.0, 0.15, 0.655, 1.355, 1.4),
  sym('r', 0.67, 0.74, 0.77, 0.79, 0.88, 1.0), sym('r', 0.43, 0.5, 0.735, 0.755, 1.0, 1.13), sym('r', 0.2, 0.27, 0.69, 0.71, 1.13, 1.26), sym('r', -0.02, 0.05, 0.65, 0.67, 1.26, 1.355),
  sym('rk', -0.16, -0.1, 0.785, 0.795, 0.9, 1.0), sym('rk', -0.16, -0.1, 0.75, 0.76, 1.0, 1.13), sym('rk', -0.16, -0.1, 0.705, 0.715, 1.13, 1.26), sym('rk', -0.16, -0.1, 0.665, 0.675, 1.26, 1.355),
  // The C-pillars and the raked rear glass
  sym('r', -1.62, -1.02, 0.63, 0.79, 0.91, 1.0), sym('r', -1.46, -1.0, 0.63, 0.755, 1.0, 1.13), sym('r', -1.28, -0.96, 0.62, 0.71, 1.13, 1.26), sym('r', -1.1, -0.9, 0.62, 0.67, 1.26, 1.355),
  full('g', -1.7, -1.4, 0.63, 0.94, 1.05), full('g', -1.54, -1.22, 0.63, 1.05, 1.17), full('g', -1.36, -1.08, 0.62, 1.17, 1.28), full('g', -1.18, -0.98, 0.62, 1.28, 1.352));
defineCar('jzx100', {
  car: {
    short: 'Chaser Tourer V', year: 1997, drive: 'rear', mass: 1460, r: 0.318, fd: 3.727, gears: [3.251, 1.955, 1.31, 1.0, 0.753], rev: 3.18,
    hp: 276, hpRpm: 6200, peakTq: 378, tqPeak: 2400, idle: 700, redline: 7000, gaugeMax: 8000, wb: 2.73, front: 0.55, cyl: 6, inertia: 5,
    curve: [[0, 0], [600, 205], [1500, 290], [2000, 350], [2400, 378], [3500, 374], [4500, 362], [5500, 338], [6200, 317], [7000, 250], [7600, 140]],
    grip: [0.97, 0.97], eyeH: 1.08, paint: '#e4e4e0', cgH: 0.5, dragMul: 0.9,
    cam: {kind: 'vvt', name: 'VVT-i'},
    stockTurbo: true, boostPsi: 11, spoolLo: 1500, spoolHi: 2400, offBoost: 0.62, bovStock: true,
    engine: '1JZ-GTE 2.5 turbo straight six: 276 hp at 6,200 rpm, 378 Nm at 2,400 rpm', note: 'Dad\'s sedan with a drift car hiding in it. Long, calm and very sideways',
    blurb: 'A 1997 Chaser Tourer V, the JZX100: a respectable four-door on the outside, a 1JZ turbo six and rear drive underneath. Japan built it for salarymen; drifters had other plans.',
    dims: {len: 4.715, wid: 1.755, hgt: 1.4},
    shape: {track: 0.7425, tw: 0.1075, hub: '#aeb1b4', axles: [-1.365, 1.365], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.95).concat([['g', -1.0, 0.74, -0.79, 0.79, 0.88, 1.355]])},
    ix: {dash: '#1e1e20', trim: '#333337', hoodY: 0.65, wheel: 3, cluster: 'pod'},
    // The smooth body: long, level and square-shouldered, a low thin-pillared cabin, a long flat trunk
    smooth: {
      W: 0.8775, nose: [1.86, 2.23, 3.0], tail: [-2.18, -2.488, 3.6], arch: [0.365, 0.318], rt: [[-2.488, 0.06], [-1.0, 0.05], [0.8, 0.05], [1.3, 0.07], [2.23, 0.06]], rb: 0.05, bulge: 0.025,
      zs: [[-2.488, 0.54], [-2.47, 0.62], [-2.43, 0.92], [-2.36, 0.965], [-1.7, 0.96], [-1.1, 0.93], [0.0, 0.905], [0.72, 0.885], [0.85, 0.87], [1.1, 0.835], [1.5, 0.79], [1.85, 0.735], [2.08, 0.69], [2.18, 0.63], [2.23, 0.5]],
      cr: [[-2.4, 0], [-1.75, 0.01], [-1.65, 0], [0.8, 0], [1.0, 0.015], [1.95, 0.015], [2.15, 0]],
      zb: [[-2.488, 0.34], [-2.44, 0.21], [-2.1, 0.16], [1.9, 0.15], [2.15, 0.16], [2.23, 0.24]],
      gh: {
        zr: [[-1.74, 0.955], [-1.6, 1.02], [-1.42, 1.13], [-1.24, 1.25], [-1.08, 1.34], [-0.85, 1.385], [-0.45, 1.4], [-0.05, 1.388], [0.13, 1.345], [0.33, 1.23], [0.54, 1.08], [0.73, 0.945], [0.82, 0.87]],
        Wb: [[-1.74, 0.69], [-1.2, 0.78], [0.55, 0.795], [0.82, 0.74]], Wt: [[-1.74, 0.58], [-1.05, 0.635], [-0.3, 0.655], [0.13, 0.64], [0.82, 0.57]],
        ws: [0.06, 0.03], rw: [-1.02, -1.05], side: [0.73, -1.14, 0.55, 0.92], lean: true, pillars: [[-0.155, -0.11, 'trim']]},
      decals: [
        ['nose', -0.47, 0.47, 0.23, 0.42, 'trim'], ['nose', -0.47, 0.47, 0.315, 0.335, 'paint', {off: 0.006}], ['nose', 0.53, 0.76, 0.25, 0.4, 'trim'], ['nose', 0.59, 0.73, 0.28, 0.37, 'clear', {off: 0.006}],
        ['nose', -0.34, 0.34, 0.565, 0.655, 'trim'], ['nose', -0.34, 0.34, 0.605, 0.617, 'chrome', {off: 0.006}],
        ['nose', 0.345, 0.795, 0.547, 0.673, 'trim', {off: 0.002}],   // (a dark surround, or the lamps vanish into the white)
        ['nose', 0.36, 0.52, 0.56, 0.66, 'lens', {lens: 1}], ['nose', 0.53, 0.78, 0.56, 0.66, 'lens', {lens: 1}], ['nose', 0.78, 1.0, 0.565, 0.655, 'amber'], ['nose', -1.02, 1.02, 0.535, 0.541, 'seam'],
        ['side', 0.76, 0.768, 0.26, 0.87, 'seam'], ['side', -0.12, -0.112, 0.26, 0.9, 'seam'], ['side', -0.98, -0.972, 0.7, 0.92, 'seam'], ['side', -0.02, 0.13, 0.77, 0.8, 'trim', {off: 0.004}], ['side', -0.86, -0.71, 0.78, 0.81, 'trim', {off: 0.004}],
        ['side', -0.97, 0.97, 0.478, 0.488, 'seam'], ['side', -0.97, 0.97, 0.53, 0.536, 'seam'], ['side', -0.97, 0.97, 0.255, 0.261, 'seam'],
        ['tail', -0.44, 0.44, 0.7, 0.85, 'trim'], ['tail', 0.44, 0.9, 0.68, 0.87, 'red'], ['tail', 0.9, 1.05, 0.69, 0.86, 'red'], ['tail', 0.6, 0.82, 0.7, 0.755, 'amber', {off: 0.006}], ['tail', 0.46, 0.58, 0.7, 0.755, 'clear', {off: 0.006}],
        ['tail', -0.2, 0.2, 0.36, 0.53, 'trim'], ['tail', -1.05, 1.05, 0.57, 0.576, 'seam'],
        ['top', 0.68, 0.83, -0.76, 0.76, 'trim'], ['top', 0.85, 2.06, 0.76, 0.767, 'seam'], ['top', 0.95, 2.0, 0.17, 0.176, 'seam'], ['top', -2.38, -1.75, 0.74, 0.747, 'seam'], ['top', -1.757, -1.749, -0.74, 0.74, 'seam']],
      parts: [
        ['box', 2.215, 2.227, -0.045, 0.045, 0.585, 0.64, 'chrome', {one: 1}], ['round', 1.98, 2.215, -0.55, 0.55, 0.14, 0.185, 'trim', {rr: 0.015}],
        ['box', -2.497, -2.485, -0.165, 0.165, 0.375, 0.515, 'plate', {one: 1}], ['box', -2.456, -2.44, -0.045, 0.045, 0.75, 0.81, 'chrome', {one: 1}],
        ['round', -2.46, -2.28, -0.7, 0.7, 0.15, 0.225, 'trim', {rr: 0.015}], ['cyl', -2.505, -2.32, 0.44, 0.55, 0.16, 0.26, 'chrome', {axis: 'u', one: 1}],
        ['round', -2.44, -2.32, -0.74, 0.74, 0.94, 0.992, 'paint', {rr: 0.014, zf: 0.96}],
        ['round', 0.52, 0.66, 0.82, 1.015, 0.92, 1.02, 'paint', {rr: 0.03}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#aeb1b4'}}
  },
  roster: {tier: 2, name: 'Toyota Chaser Tourer V', price: 23000, years: [1996, 2001]},
  family: 'Toyota Chaser', gen: 'JZX100 Tourer V (1996-2001)',
  engine: ['Toyota 1JZ-GTE 2.5 turbo six', 217], maker: 'toyota', engineCost: 5200,
  swaps: ['supra4', 'ls1', 'r34'], swapInto: ['s13', 'silvia15', 'supra3', 'z33'],
  sound: ['i6', {tw: [1800, 4600], whistle: 1.4, rasp: 0.8}], esl: '2jz',
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393},
  safety: 'abs', traffic: true, parked: true,
  cabin: {seatCol: '#2f3035', ins: '#45464c', pat: 'plain', rear: 'bench', doors: 4, wheel: 'three', win: 'power', console: 'high'}
});
}
