// The 2004 Mazda RX-8 (SE3P): the 13B-MSP Renesis, a two-rotor engine with no turbo (238 hp at 8,500 rpm, 216 Nm / 159 lb-ft
// at 5,500, redline 9,000), a six-speed (3.760 / 2.269 / 1.645 / 1.187 / 1.000 / 0.843, R 3.564) into a 4.444 limited-slip
// axle, 225/45R18 tires, ABS and stability control, 1,374 kg split in half.
// Its real size: 4.425 m long, 1.77 wide, 1.34 high, 2.70 m between the axles, 1.50 / 1.505 m track.
// The look: a coupe with four doors, the small rear pair hinged at the back with no pillar between; big front fenders standing
// proud of the hood with a vent behind the wheel, a rotor-shaped bulge in the hood, a wide low mouth, triangular lamps,
// a rounded roof and tall tail lamps with round lights in clear glass. Velocity red
{
const P = parts(
  // The bumper: the wide mouth with its bar, the corner pockets with round fog lamps, the lip
  full('p', 2.02, 2.175, 0.58, 0.2, 0.55), sym('p', 1.92, 2.11, 0.58, 0.76, 0.2, 0.55), sym('p', 1.72, 2.0, 0.76, 0.87, 0.2, 0.56),
  full('k', 2.17, 2.178, 0.5, 0.22, 0.42), full('p', 2.174, 2.182, 0.5, 0.345, 0.365), sym('k', 2.108, 2.115, 0.61, 0.74, 0.25, 0.38), sym('w', 2.113, 2.12, 0.64, 0.71, 0.28, 0.35), full('k', 1.93, 2.155, 0.72, 0.15, 0.2),
  // The nose and a plain badge; the triangular lamps, low inboard, high out on the fender, with body-color caps
  full('p', 1.9, 2.13, 0.4, 0.55, 0.63), full('c', 2.128, 2.136, 0.045, 0.56, 0.61),
  sym('p', 1.9, 2.05, 0.4, 0.78, 0.54, 0.565), sym('hl', 1.95, 2.08, 0.42, 0.62, 0.565, 0.635), sym('hl', 1.8, 1.97, 0.6, 0.76, 0.565, 0.68), sym('hl', 1.66, 1.83, 0.72, 0.84, 0.6, 0.72),
  sym('p', 1.85, 2.06, 0.4, 0.62, 0.635, 0.647), sym('p', 1.72, 1.95, 0.62, 0.72, 0.68, 0.692), sym('p', 1.62, 1.81, 0.72, 0.85, 0.72, 0.733), sym('am', 1.84, 1.93, 0.76, 0.83, 0.57, 0.62),
  // The hood lying low between the fenders, the rotor bulge on it, the cowl
  full('p', 1.62, 1.92, 0.66, 0.62, 0.7), full('p', 1.25, 1.64, 0.72, 0.64, 0.765), full('p', 0.92, 1.25, 0.74, 0.64, 0.82), full('p', 0.68, 0.92, 0.76, 0.64, 0.86),
  full('p', 1.3, 1.58, 0.16, 0.76, 0.785), full('p', 1.0, 1.3, 0.26, 0.8, 0.838), full('k', 0.56, 0.72, 0.76, 0.85, 0.885),
  // The proud front fenders over the arches, lips and wells, the vent behind the wheel
  sym('p', 0.95, 1.72, 0.7, 0.885, 0.69, 0.82), sym('p', 1.05, 1.62, 0.72, 0.86, 0.82, 0.85), sym('p', 1.68, 1.76, 0.82, 0.882, 0.42, 0.7), sym('p', 0.94, 1.02, 0.82, 0.882, 0.42, 0.7), full('k', 0.98, 1.72, 0.63, 0.2, 0.69),
  sym('p', 0.66, 0.95, 0.76, 0.878, 0.64, 0.87), sym('k', 0.84, 0.92, 0.872, 0.88, 0.62, 0.74), sym('am', 0.8, 0.835, 0.878, 0.883, 0.66, 0.7),
  // The doors: the long front one, the short back one, their shut lines, one handle a side, the sill
  full('p', -0.96, 0.96, 0.865, 0.2, 0.89), full('p', -0.96, 0.1, 0.855, 0.89, 0.92), sym('k', 0.7, 0.708, 0.865, 0.869, 0.25, 0.88), sym('k', -0.36, -0.352, 0.865, 0.869, 0.25, 0.9), sym('k', -0.88, -0.872, 0.865, 0.869, 0.6, 0.91),
  sym('ks', -0.3, -0.16, 0.865, 0.872, 0.75, 0.785), sym('p', -0.96, 0.96, 0.84, 0.878, 0.15, 0.25),
  // The rear haunch, lips and well, the quarter behind
  full('p', -1.74, -0.96, 0.875, 0.69, 0.95), sym('p', -1.72, -0.98, 0.84, 0.885, 0.68, 0.79), sym('p', -1.03, -0.95, 0.82, 0.882, 0.42, 0.7), sym('p', -1.76, -1.68, 0.82, 0.882, 0.42, 0.7), full('k', -1.72, -0.98, 0.63, 0.2, 0.69),
  full('p', -2.1, -1.74, 0.865, 0.2, 0.96), full('p', -2.15, -1.6, 0.76, 0.95, 0.985),
  // The tail: tall lamps with their round lights, the panel and badge
  full('p', -2.17, -2.08, 0.8, 0.54, 0.96), sym('tl', -2.178, -2.17, 0.5, 0.78, 0.7, 0.9), sym('tl', -2.14, -1.96, 0.8, 0.868, 0.71, 0.89), sym('w', -2.183, -2.177, 0.53, 0.62, 0.76, 0.85), sym('w', -2.183, -2.177, 0.66, 0.75, 0.76, 0.85),
  full('c', -2.178, -2.17, 0.045, 0.79, 0.84), full('k', -2.174, -2.17, 0.42, 0.66, 0.675),
  // The bumper, the plate, the valance, a tailpipe at each side
  full('p', -2.24, -2.08, 0.7, 0.24, 0.57), sym('p', -2.2, -1.74, 0.7, 0.87, 0.22, 0.57), full('k', -2.243, -2.238, 0.2, 0.36, 0.53), full('w', -2.247, -2.242, 0.165, 0.375, 0.515), full('k', -2.21, -2.04, 0.72, 0.16, 0.24), sym('c', -2.247, -2.08, 0.5, 0.61, 0.16, 0.26),
  // Mirrors
  sym('p', 0.46, 0.6, 0.865, 1.01, 0.92, 1.02), sym('k', 0.5, 0.62, 0.79, 0.865, 0.9, 0.96),
  // The glasshouse: the windshield in steps with its pillars, the door glass, the roof
  full('g', -0.36, 0.66, 0.78, 0.88, 1.0), full('g', -0.36, 0.42, 0.745, 1.0, 1.11), full('g', -0.36, 0.2, 0.7, 1.11, 1.22), full('g', -0.36, 0.0, 0.66, 1.22, 1.3), full('r', -0.92, 0.08, 0.645, 1.3, 1.34),
  sym('r', 0.58, 0.66, 0.76, 0.78, 0.88, 1.0), sym('r', 0.34, 0.42, 0.725, 0.745, 1.0, 1.11), sym('r', 0.12, 0.2, 0.68, 0.7, 1.11, 1.22), sym('r', -0.08, 0.0, 0.64, 0.66, 1.22, 1.3),
  // The black seam where the two doors meet, the back doors' glass, the sail panels, the rear window
  sym('rk', -0.4, -0.35, 0.775, 0.785, 0.9, 1.0), sym('rk', -0.4, -0.35, 0.74, 0.75, 1.0, 1.11), sym('rk', -0.4, -0.35, 0.695, 0.705, 1.11, 1.22), sym('rk', -0.4, -0.35, 0.655, 0.665, 1.22, 1.3),
  full('g', -0.95, -0.4, 0.775, 0.91, 1.0), full('g', -0.9, -0.4, 0.74, 1.0, 1.11), full('g', -0.82, -0.4, 0.695, 1.11, 1.22), full('g', -0.7, -0.4, 0.655, 1.22, 1.298),
  sym('r', -1.6, -0.95, 0.63, 0.775, 0.93, 1.0), sym('r', -1.42, -0.9, 0.63, 0.74, 1.0, 1.11), sym('r', -1.22, -0.82, 0.62, 0.695, 1.11, 1.22), sym('r', -1.02, -0.7, 0.62, 0.655, 1.22, 1.3),
  full('g', -1.66, -1.34, 0.63, 0.965, 1.04), full('g', -1.48, -1.14, 0.63, 1.04, 1.14), full('g', -1.28, -0.98, 0.62, 1.14, 1.24), full('g', -1.08, -0.9, 0.62, 1.24, 1.298));
defineCar('rx8', {
  car: {
    short: 'RX-8', year: 2004, drive: 'rear', mass: 1374, r: 0.33, fd: 4.444, gears: [3.76, 2.269, 1.645, 1.187, 1.0, 0.843], rev: 3.564, gate: 'l6',
    hp: 238, hpRpm: 8500, peakTq: 216, tqPeak: 5500, idle: 800, redline: 9000, gaugeMax: 10000, wb: 2.7, front: 0.5, cyl: 4, inertia: 3.5,
    curve: [[0, 0], [700, 115], [1500, 160], [2500, 182], [3500, 197], [4500, 208], [5500, 216], [6500, 212], [7500, 208], [8500, 199.4], [9000, 180], [9600, 105]],
    grip: [1.055, 1.055], eyeH: 1.06, paint: '#a31d22', cgH: 0.47, dragMul: 0.9,
    engine: '13B-MSP Renesis two-rotor: 238 hp at 8,500 rpm, 216 Nm at 5,500 rpm', note: 'No pistons and no torque. It beeps at you when it is time to shift',
    blurb: 'A 2004 RX-8: a rotary with no turbo that spins to 9,000, four doors that open like a cupboard and one of the sweetest chassis of its day. Keep it revving and keep oil in it.',
    dims: {len: 4.425, wid: 1.77, hgt: 1.34},
    shape: {track: 0.75125, tw: 0.1125, hub: '#b3b6b9', axles: [-1.35, 1.35], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.37).concat([['g', -0.36, 0.66, -0.78, 0.78, 0.88, 1.3]])},
    ix: {dash: '#18181a', trim: '#2a2a2d', hoodY: 0.64, wheel: 3, cluster: 'pod'},
    // The smooth body: the fenders standing out over the wheels, a waist between them, a rounded cabin onto a short trunk
    smooth: {
      W: 0.885, nose: [1.68, 2.178, 2.5], tail: [-1.94, -2.243, 3.0], arch: [0.375, 0.33], rt: [[-2.243, 0.08], [-0.9, 0.06], [0.7, 0.06], [1.2, 0.1], [2.178, 0.09]], rb: 0.05, bulge: 0.03,
      wv: [[-2.243, 0.975], [-1.7, 1.0], [-1.1, 1.0], [-0.7, 0.98], [0.6, 0.978], [1.0, 1.0], [1.7, 1.0], [2.178, 0.975]],
      zs: [[-2.243, 0.55], [-2.225, 0.62], [-2.18, 0.93], [-2.12, 0.98], [-1.7, 0.975], [-1.1, 0.95], [-0.5, 0.92], [0.55, 0.89], [0.72, 0.88], [1.0, 0.86], [1.35, 0.82], [1.65, 0.755], [1.92, 0.675], [2.11, 0.6], [2.178, 0.5]],
      cr: [[-2.14, 0], [-1.75, 0.01], [-1.65, 0], [2.178, 0]],
      zb: [[-2.243, 0.35], [-2.19, 0.22], [-1.9, 0.16], [1.8, 0.15], [2.09, 0.16], [2.178, 0.25]],
      gh: {
        zr: [[-1.72, 0.975], [-1.6, 1.015], [-1.4, 1.1], [-1.2, 1.2], [-1.0, 1.28], [-0.75, 1.328], [-0.4, 1.34], [-0.1, 1.33], [0.08, 1.285], [0.28, 1.185], [0.48, 1.055], [0.65, 0.94], [0.74, 0.878]],
        Wb: [[-1.72, 0.66], [-1.2, 0.76], [0.45, 0.785], [0.74, 0.73]], Wt: [[-1.72, 0.56], [-1.0, 0.625], [-0.3, 0.65], [0.1, 0.635], [0.74, 0.57]],
        ws: [0.01, -0.02], rw: [-0.93, -0.96], side: [0.65, -1.02, 0.7, 0.93], lean: true, pillars: [[-0.395, -0.35, 'trim']]},
      decals: [
        ['nose', -0.52, 0.52, 0.22, 0.42, 'trim'], ['nose', -0.52, 0.52, 0.345, 0.365, 'paint', {off: 0.006}], ['nose', 0.62, 0.78, 0.25, 0.38, 'trim'], ['nose', 0.66, 0.74, 0.28, 0.35, 'clear', {off: 0.006}],
        ['nose', 0.44, 0.64, 0.55, 0.61, 'lens', {lens: 1}], ['nose', 0.62, 0.84, 0.56, 0.655, 'lens', {lens: 1}], ['nose', 0.82, 0.98, 0.6, 0.675, 'lens', {lens: 1}], ['nose', 0.86, 0.98, 0.555, 0.592, 'amber'], ['nose', -1.02, 1.02, 0.525, 0.531, 'seam'],
        ['side', 0.7, 0.708, 0.22, 0.88, 'seam'], ['side', -0.36, -0.352, 0.22, 0.91, 'seam'], ['side', -0.88, -0.872, 0.7, 0.93, 'seam'], ['side', -0.3, -0.16, 0.75, 0.785, 'trim', {off: 0.004}], ['side', 0.83, 0.92, 0.62, 0.74, 'trim'], ['side', 0.78, 0.82, 0.66, 0.7, 'amber'], ['side', -0.92, 0.92, 0.245, 0.251, 'seam'],
        ['tail', 0.5, 0.9, 0.7, 0.9, 'red'], ['tail', 0.53, 0.62, 0.76, 0.85, 'clear', {off: 0.006}], ['tail', 0.67, 0.76, 0.76, 0.85, 'clear', {off: 0.006}], ['tail', 0.9, 1.06, 0.72, 0.89, 'red'], ['tail', -0.2, 0.2, 0.36, 0.53, 'trim'], ['tail', -0.42, 0.42, 0.66, 0.672, 'trim'], ['tail', -1.0, 1.0, 0.57, 0.576, 'seam'],
        ['top', 0.56, 0.74, -0.75, 0.75, 'trim'], ['top', 0.76, 1.92, 0.68, 0.687, 'seam'], ['top', -2.13, -1.73, 0.7, 0.707, 'seam'], ['top', -1.735, -1.727, -0.7, 0.7, 'seam']],
      parts: [
        ['round', 1.0, 1.6, -0.2, 0.2, 0.7, 0.868, 'paint', {rr: 0.04, zf: 0.785}],                                                                       // the rotor bulge
        ['box', 2.138, 2.15, -0.045, 0.045, 0.555, 0.605, 'chrome', {one: 1}], ['round', 1.92, 2.158, -0.5, 0.5, 0.14, 0.185, 'trim', {rr: 0.015}],
        ['box', -2.252, -2.24, -0.165, 0.165, 0.375, 0.515, 'plate', {one: 1}], ['box', -2.2, -2.184, -0.045, 0.045, 0.79, 0.84, 'chrome', {one: 1}],
        ['round', -2.22, -2.04, -0.68, 0.68, 0.15, 0.235, 'trim', {rr: 0.015}], ['cyl', -2.26, -2.08, 0.5, 0.61, 0.16, 0.26, 'chrome', {axis: 'u'}],
        ['round', 0.46, 0.6, 0.82, 1.01, 0.92, 1.02, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#b3b6b9'}}
  },
  roster: {tier: 2, name: 'Mazda RX-8', price: 7500, years: [2004, 2008]},
  family: 'Mazda RX-8', gen: 'SE3P (2004-08)',
  engine: ['Mazda 13B-MSP Renesis rotary', 122], maker: 'mazda', engineCost: 3200,
  swaps: ['fd93', 'ls1', 'supra4'], swapInto: ['miata90', 'fc88'],
  sound: ['rotary', {lope: 0.1, noise: [0.04, 0.24], rasp: 1.4, tw: undefined}], esl: 'k20',
  autoBox: {gears: [2.785, 1.545, 1.0, 0.694], fd: 4.3},
  safety: 'abs tcs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#1d1d1f', ins: '#7a1c20', pat: 'plain', rear: 'plus2', doors: 4, pod3: true, wheel: 'bag3', console: 'high', accent: '#8d9196', knob: 'alu', win: 'power'}
});
}
