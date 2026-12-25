// The 2003 Nissan 350Z Touring (Z33): the VQ35DE 3.5 V6 (287 hp at 6,200 rpm, 371 Nm / 274 lb-ft at 4,800), a six-speed
// (3.794 / 2.324 / 1.624 / 1.271 / 1.000 / 0.794, R 3.446) into a 3.538 axle, 225/45R18 and 245/45R18 tires, ABS and
// traction control, 1,475 kg with a little more than half on the nose.
// Its real size: 4.31 m long, 1.815 wide, 1.315 high, 2.65 m between the axles, 1.535 / 1.54 m track.
// The look: a wheel at each corner and one arc from nose to tail; a big plain rectangular mouth, tall kite-shaped
// headlamps standing up the fenders, swollen arches, upright brushed door handles at the back of the glass, a hatch
// falling to a short tail, tall kite tail lamps and a tailpipe at each side. Le Mans orange
{
const P = parts(
  // The bumper: the wide rectangular mouth with its bar and plate beam, the corners rounding away, the lip
  full('p', 1.96, 2.135, 0.62, 0.17, 0.54), sym('p', 1.86, 2.08, 0.62, 0.78, 0.17, 0.54), sym('p', 1.68, 1.98, 0.78, 0.885, 0.18, 0.54),
  full('k', 2.13, 2.138, 0.5, 0.2, 0.46), full('p', 2.134, 2.143, 0.5, 0.325, 0.36), sym('k', 2.13, 2.137, 0.53, 0.6, 0.2, 0.3), full('k', 1.9, 2.11, 0.76, 0.14, 0.175),
  // The nose above the mouth and a plain round badge
  full('p', 1.84, 2.1, 0.44, 0.54, 0.64), full('c', 2.1, 2.108, 0.045, 0.555, 0.61),
  // The tall kite lamps: narrow and low at the front, wide and high up the fender
  sym('hl', 1.9, 2.05, 0.5, 0.68, 0.545, 0.64), sym('hl', 1.76, 1.94, 0.6, 0.8, 0.6, 0.69), sym('hl', 1.6, 1.8, 0.7, 0.86, 0.66, 0.735), sym('p', 1.84, 2.0, 0.44, 0.52, 0.54, 0.66),
  sym('p', 1.92, 2.045, 0.5, 0.68, 0.64, 0.652), sym('p', 1.805, 1.935, 0.6, 0.7, 0.69, 0.702), sym('p', 1.6, 1.795, 0.7, 0.862, 0.735, 0.75),   // (body-color caps)
  sym('am', 1.76, 1.86, 0.8, 0.875, 0.555, 0.61), sym('am', 1.66, 1.76, 0.8875, 0.891, 0.44, 0.475),
  // The hood in steps, its shoulders and the cowl
  full('p', 1.56, 1.9, 0.62, 0.62, 0.7), full('p', 1.2, 1.6, 0.76, 0.66, 0.765), full('p', 0.85, 1.2, 0.8, 0.66, 0.825), full('p', 0.62, 0.85, 0.82, 0.66, 0.87),
  full('p', 0.8, 1.72, 0.26, 0.7, 0.785), full('k', 0.5, 0.66, 0.78, 0.855, 0.89),
  // The swollen front arch, its lips, the black well
  sym('p', 0.94, 1.72, 0.7, 0.9075, 0.685, 0.79), sym('p', 1.65, 1.73, 0.84, 0.905, 0.42, 0.7), sym('p', 0.92, 1.0, 0.84, 0.905, 0.42, 0.7), full('k', 0.96, 1.69, 0.64, 0.2, 0.685),
  sym('p', 1.0, 1.6, 0.68, 0.85, 0.77, 0.82), sym('p', 1.72, 1.86, 0.78, 0.895, 0.52, 0.62),
  // The door with its shut lines, the sill, and the upright brushed handle behind the glass
  full('p', -0.92, 0.94, 0.88, 0.18, 0.9), full('p', -0.92, 0.0, 0.87, 0.9, 0.93), sym('k', 0.6, 0.608, 0.88, 0.8835, 0.25, 0.88), sym('k', -0.62, -0.612, 0.88, 0.8835, 0.25, 0.93),
  sym('p', -0.95, 0.95, 0.86, 0.893, 0.15, 0.25), sym('c', -0.605, -0.56, 0.87, 0.89, 0.8, 0.99),
  // The rear haunch over the wide tire, its lips and well, the quarter behind
  full('p', -1.72, -0.92, 0.9, 0.7, 0.96), sym('p', -1.72, -0.94, 0.86, 0.9075, 0.69, 0.8), sym('p', -1.0, -0.92, 0.84, 0.905, 0.42, 0.7), sym('p', -1.73, -1.65, 0.84, 0.905, 0.42, 0.7),
  full('k', -1.7, -0.95, 0.64, 0.2, 0.69), full('p', -2.02, -1.72, 0.885, 0.2, 0.96),
  // The tail: the hatch's end, the tall kite lamps, the badge
  full('p', -2.1, -2.0, 0.8, 0.52, 0.95), sym('tl', -2.108, -2.1, 0.56, 0.76, 0.62, 0.9), sym('tl', -2.07, -1.86, 0.84, 0.889, 0.7, 0.92), sym('w', -2.108, -2.1, 0.5, 0.56, 0.62, 0.72),
  full('p', -2.12, -1.86, 0.74, 0.95, 0.975), full('c', -2.108, -2.1, 0.05, 0.8, 0.86), sym('p', -2.08, -2.0, 0.76, 0.84, 0.54, 0.94),
  // The rear bumper, the plate, the black diffuser between the two tailpipes
  full('p', -2.165, -2.0, 0.7, 0.24, 0.56), sym('p', -2.13, -1.72, 0.7, 0.88, 0.22, 0.56), full('k', -2.168, -2.163, 0.2, 0.34, 0.51), full('w', -2.172, -2.167, 0.16, 0.36, 0.49),
  full('k', -2.13, -1.95, 0.76, 0.15, 0.24), sym('c', -2.17, -2.02, 0.5, 0.6, 0.16, 0.25),
  // Mirrors
  sym('p', 0.42, 0.56, 0.87, 1.03, 0.93, 1.03), sym('k', 0.46, 0.58, 0.8, 0.87, 0.9, 0.96),
  // The greenhouse: one arc. The windshield in steps with its pillars, the door glass, the short roof
  full('g', -0.62, 0.62, 0.79, 0.88, 1.0), full('g', -0.62, 0.36, 0.75, 1.0, 1.11), full('g', -0.62, 0.12, 0.705, 1.11, 1.21), full('g', -0.62, -0.1, 0.665, 1.21, 1.275), full('r', -0.82, 0.04, 0.65, 1.275, 1.315),
  sym('r', 0.54, 0.62, 0.77, 0.79, 0.88, 1.0), sym('r', 0.28, 0.36, 0.73, 0.75, 1.0, 1.11), sym('r', 0.04, 0.12, 0.685, 0.705, 1.11, 1.21), sym('r', -0.18, -0.1, 0.645, 0.665, 1.21, 1.275),
  // The quarter window running to a point, the sail panels, the long hatch glass
  sym('rk', -0.64, -0.6, 0.785, 0.794, 0.92, 1.0), sym('rk', -0.64, -0.6, 0.745, 0.754, 1.0, 1.11), sym('rk', -0.64, -0.6, 0.7, 0.709, 1.11, 1.21),
  full('g', -1.18, -0.64, 0.78, 0.92, 1.0), full('g', -1.02, -0.64, 0.745, 1.0, 1.11), full('g', -0.84, -0.62, 0.7, 1.11, 1.21),
  sym('r', -1.9, -1.18, 0.62, 0.78, 0.94, 1.0), sym('r', -1.6, -1.02, 0.61, 0.745, 1.0, 1.11), sym('r', -1.28, -0.84, 0.6, 0.7, 1.11, 1.21), sym('r', -1.02, -0.62, 0.6, 0.665, 1.21, 1.275),
  full('g', -1.94, -1.5, 0.62, 0.97, 1.03), full('g', -1.68, -1.2, 0.61, 1.03, 1.13), full('g', -1.34, -0.95, 0.6, 1.13, 1.22), full('g', -1.05, -0.82, 0.6, 1.22, 1.273));
defineCar('z33', {
  car: {
    short: '350Z', year: 2003, drive: 'rear', mass: 1475, r: 0.33, fd: 3.538, gears: [3.794, 2.324, 1.624, 1.271, 1.0, 0.794], rev: 3.446, gate: 'l6',
    hp: 287, hpRpm: 6200, peakTq: 371, tqPeak: 4800, idle: 650, redline: 6600, gaugeMax: 9000, wb: 2.65, front: 0.53, cyl: 6, inertia: 4,
    curve: [[0, 0], [600, 240], [1500, 295], [2500, 325], [3500, 348], [4800, 371], [5500, 354], [6200, 329.6], [6600, 300], [7400, 170]],
    grip: [1.02, 1.02], eyeH: 1.04, paint: '#c8602a', cgH: 0.48, dragMul: 0.92,
    engine: 'VQ35DE 3.5 V6: 287 hp at 6,200 rpm, 371 Nm at 4,800 rpm', note: 'A big V6, torque everywhere and a heavy, honest shifter',
    blurb: 'A 2003 350Z Touring, the car that brought the Z back: a 287 hp V6, two seats, a six-speed and rear drive, for the price of a nice sedan.',
    dims: {len: 4.31, wid: 1.815, hgt: 1.315},
    shape: {track: 0.7675, tw: 0.1175, hub: '#a9adb1', axles: [-1.325, 1.325], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.63).concat([['g', -0.62, 0.62, -0.79, 0.79, 0.88, 1.275]])},
    ix: {dash: '#1c1c1f', trim: '#2c2d31', hoodY: 0.64, wheel: 3, cluster: 'pod'},
    // The smooth body: short overhangs, swollen fenders standing out from the doors, one arc of a roof into the hatch
    smooth: {
      W: 0.9075, nose: [1.62, 2.142, 2.6], tail: [-1.86, -2.168, 3.0], arch: [0.375, 0.33], rt: [[-2.168, 0.09], [-1.2, 0.08], [-0.5, 0.055], [0.6, 0.055], [1.2, 0.1], [2.142, 0.09]], rb: 0.05, bulge: 0.035,
      wv: [[-2.168, 0.97], [-1.6, 1.0], [-1.1, 1.0], [-0.7, 0.975], [0.7, 0.97], [1.05, 0.998], [1.6, 1.0], [2.142, 0.97]],
      zs: [[-2.168, 0.54], [-2.15, 0.62], [-2.11, 0.92], [-2.05, 0.97], [-1.7, 0.975], [-1.3, 0.965], [-0.6, 0.93], [0.5, 0.89], [0.68, 0.875], [1.0, 0.835], [1.35, 0.795], [1.65, 0.735], [1.9, 0.67], [2.07, 0.605], [2.142, 0.5]],
      cr: [[-2.0, 0], [0.62, 0], [0.8, 0.02], [1.8, 0.02], [2.05, 0]],
      zb: [[-2.168, 0.34], [-2.12, 0.22], [-1.8, 0.16], [1.7, 0.15], [2.05, 0.16], [2.142, 0.24]],
      gh: {
        zr: [[-2.0, 0.965], [-1.8, 1.01], [-1.45, 1.1], [-1.1, 1.195], [-0.85, 1.255], [-0.6, 1.295], [-0.35, 1.314], [-0.12, 1.3], [0.05, 1.255], [0.25, 1.16], [0.45, 1.04], [0.62, 0.925], [0.7, 0.87]],
        Wb: [[-2.0, 0.6], [-1.5, 0.74], [-0.6, 0.8], [0.4, 0.8], [0.7, 0.74]], Wt: [[-2.0, 0.5], [-1.2, 0.6], [-0.4, 0.655], [0.05, 0.64], [0.7, 0.57]],
        ws: [-0.06, -0.09], rw: [-0.82, -0.85], side: [0.62, -1.28, 1.35, 0.95], lean: true, pillars: [[-0.64, -0.6, 'trim']]},
      decals: [
        ['nose', -0.5, 0.5, 0.2, 0.46, 'trim'], ['nose', -0.5, 0.5, 0.325, 0.36, 'paint', {off: 0.006}], ['nose', 0.54, 0.62, 0.2, 0.3, 'trim'],         // the mouth and its bar
        ['nose', 0.48, 0.7, 0.545, 0.625, 'lens', {lens: 1}], ['nose', 0.6, 0.86, 0.6, 0.67, 'lens', {lens: 1}], ['top', 1.58, 1.84, 0.68, 0.81, 'lens', {lens: 1, off: 0.012}],   // the kite lamps
        ['nose', 0.8, 0.94, 0.545, 0.595, 'amber'], ['side', 1.66, 1.74, 0.42, 0.455, 'amber'], ['nose', -1.0, 1.0, 0.535, 0.541, 'seam'],
        ['side', 0.6, 0.608, 0.22, 0.88, 'seam'], ['side', -0.62, -0.612, 0.22, 0.93, 'seam'], ['side', -0.95, 0.95, 0.24, 0.246, 'seam'],
        ['tail', 0.56, 0.86, 0.62, 0.78, 'red'], ['tail', 0.64, 1.0, 0.78, 0.91, 'red'], ['tail', 0.5, 0.56, 0.62, 0.72, 'clear'],                      // the kite tail lamps
        ['tail', -0.2, 0.2, 0.34, 0.51, 'trim'], ['tail', -1.0, 1.0, 0.56, 0.566, 'seam'],
        ['top', 0.58, 0.7, -0.77, 0.77, 'trim'], ['top', 0.7, 1.9, 0.66, 0.667, 'seam']],
      parts: [
        ['round', 0.85, 1.78, -0.27, 0.27, 0.68, 0.845, 'paint', {rr: 0.05, zf: 0.73}],                                                                  // the hood's raised middle
        ['box', 2.1, 2.112, -0.045, 0.045, 0.555, 0.605, 'chrome', {one: 1}], ['round', 1.86, 2.12, -0.5, 0.5, 0.13, 0.175, 'trim', {rr: 0.015}],
        ['box', -2.176, -2.164, -0.16, 0.16, 0.36, 0.49, 'plate', {one: 1}], ['box', -2.128, -2.112, -0.05, 0.05, 0.8, 0.86, 'chrome', {one: 1}],
        ['round', -2.15, -1.95, -0.72, 0.72, 0.14, 0.23, 'trim', {rr: 0.015}], ['cyl', -2.185, -2.02, 0.5, 0.6, 0.16, 0.25, 'chrome', {axis: 'u'}],
        ['round', -0.605, -0.555, 0.855, 0.9, 0.79, 0.985, 'chrome', {rr: 0.012}],                                                                      // the upright door handles
        ['round', 0.42, 0.56, 0.82, 1.03, 0.92, 1.03, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#a9adb1'}}
  },
  roster: {tier: 2, name: 'Nissan 350Z', price: 12500, years: [2003, 2006]},
  family: 'Nissan 350Z', gen: 'Z33 Touring (2003-06)',
  engine: ['Nissan VQ35DE 3.5 V6', 160], maker: 'nissan', engineCost: 2600,
  swaps: ['r34', 'supra4', 'silvia15', 'ls1', 'vette6'],
  sound: ['v6', {rasp: 0.9, gain: 1.05}],
  autoBox: {gears: [3.841, 2.352, 1.529, 1.0, 0.839], rev: 2.764, fd: 3.357},
  safety: 'abs tcs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#232326', ins: '#2f3034', pat: 'perf', rear: 'shelf', pod3: true, wheel: 'bag3', accent: '#9aa0a6', knob: 'alu'}
});
}
