// The 1986 Porsche 944 Turbo (951): the M44/51 2.5 eight-valve turbo four with balance shafts (217 hp at 5,800 rpm, 330 Nm /
// 243 lb-ft at 3,500, 11 psi), the five-speed at the back axle (3.500 / 2.059 / 1.400 / 1.034 / 0.829, R 3.500, 3.375 final),
// 205/55VR16 front and 225/50VR16 rear tires, 1,350 kg split 50/50.
// Its real size: 4.23 m long, 1.735 wide, 1.275 high, 2.40 m between the axles, a 1.477 / 1.451 m track.
// The look: a smooth one-piece nose with a slim row of slots over a wide low intake, pop-up lamps, square-shouldered blisters
// over all four wheels, the glass bubble of the hatch running to a black rubber lip, a black tray under the tail. Silver
{
const P = parts(
  // The one-piece nose: the middle and corners, the slim slots, the wide low intake, lamps in the corners, the lip
  full('p', 1.86, 2.03, 0.54, 0.24, 0.55), sym('p', 1.78, 1.985, 0.54, 0.72, 0.24, 0.55), sym('p', 1.62, 1.9, 0.72, 0.84, 0.24, 0.55),
  full('k', 2.028, 2.036, 0.4, 0.43, 0.475), sym('p', 2.034, 2.04, 0.1, 0.11, 0.43, 0.475), full('k', 2.026, 2.034, 0.48, 0.25, 0.36),
  sym('w', 1.983, 1.991, 0.54, 0.64, 0.4, 0.475), sym('am', 1.983, 1.991, 0.645, 0.72, 0.4, 0.475), sym('am', 1.7, 1.79, 0.84, 0.845, 0.43, 0.47), full('k', 1.82, 2.02, 0.74, 0.17, 0.24),
  full('p', 1.8, 2.0, 0.76, 0.54, 0.6), full('p', 1.76, 1.93, 0.77, 0.59, 0.645), full('c', 1.88, 1.92, 0.028, 0.645, 0.651),
  // The pop-up lamps, raised: painted covers with the lenses in front
  sym('pp', 1.5, 1.74, 0.44, 0.72, 0.68, 0.81), sym('pl', 1.74, 1.75, 0.46, 0.7, 0.695, 0.795),
  // The hood in steps, the cowl
  full('p', 1.5, 1.8, 0.8, 0.6, 0.69), full('p', 1.2, 1.5, 0.81, 0.64, 0.745), full('p', 0.9, 1.2, 0.82, 0.66, 0.79), full('p', 0.76, 0.9, 0.83, 0.68, 0.825), full('k', 0.66, 0.78, 0.76, 0.815, 0.845), sym('k', 0.9, 1.74, 0.735, 0.741, 0.69, 0.694),
  // The front blister over its wheel, its lips, the well
  sym('p', 0.8, 1.6, 0.72, 0.865, 0.67, 0.775), sym('p', 1.52, 1.61, 0.78, 0.865, 0.4, 0.68), sym('p', 0.8, 0.885, 0.78, 0.865, 0.4, 0.68), full('k', 0.835, 1.565, 0.6, 0.22, 0.68), sym('p', 1.58, 1.84, 0.74, 0.845, 0.5, 0.62),
  sym('p', 0.72, 0.9, 0.78, 0.845, 0.66, 0.84),
  // The long door, its shut lines and handle, the rubbing strip, the black-edged sill
  full('p', -0.86, 0.82, 0.835, 0.21, 0.86), sym('k', 0.7, 0.708, 0.835, 0.839, 0.26, 0.84), sym('k', -0.52, -0.512, 0.835, 0.839, 0.26, 0.87), sym('ks', -0.48, -0.34, 0.835, 0.843, 0.75, 0.782), sym('ks', -0.82, 0.8, 0.835, 0.846, 0.475, 0.51), sym('p', -0.85, 0.83, 0.8, 0.85, 0.16, 0.27),
  // The rear blister over its wheel, lips, well, the tail
  full('p', -1.6, -0.82, 0.845, 0.68, 0.895), sym('p', -1.6, -0.8, 0.8, 0.8675, 0.67, 0.8), sym('p', -0.885, -0.8, 0.78, 0.8675, 0.4, 0.68), sym('p', -1.61, -1.52, 0.78, 0.8675, 0.4, 0.68), full('k', -1.565, -0.835, 0.6, 0.22, 0.68),
  full('p', -2.08, -1.6, 0.83, 0.28, 0.87), full('p', -2.1, -1.8, 0.76, 0.85, 0.89),
  // The tail: wide lamps with amber ends and clear squares, the dark panel, the plate, a fuel door on the right
  full('p', -2.1, -2.02, 0.78, 0.5, 0.86), sym('tl', -2.108, -2.1, 0.34, 0.78, 0.62, 0.75), sym('am', -2.112, -2.106, 0.62, 0.78, 0.62, 0.75), sym('w', -2.112, -2.106, 0.34, 0.43, 0.62, 0.75), sym('am', -2.08, -1.98, 0.78, 0.834, 0.63, 0.74),
  full('k', -2.106, -2.1, 0.3, 0.6, 0.77), full('w', -2.112, -2.106, 0.165, 0.625, 0.745), [['ks', -1.44, -1.3, 0.845, 0.849, 0.76, 0.87]],
  // The bumper with its two black pads, the tray under it, the tailpipe
  full('p', -2.2, -2.06, 0.64, 0.32, 0.56), sym('p', -2.16, -1.62, 0.64, 0.835, 0.3, 0.56), full('k', -2.204, -2.198, 0.62, 0.47, 0.505), sym('ks', -2.13, -1.64, 0.835, 0.843, 0.475, 0.51), full('k', -2.17, -1.96, 0.62, 0.19, 0.31), [['c', -2.2, -2.02, 0.4, 0.5, 0.2, 0.28]], full('k', -1.58, 1.84, 0.6, 0.16, 0.24),
  // Mirrors
  sym('p', 0.42, 0.56, 0.84, 0.99, 0.88, 0.98), sym('k', 0.46, 0.55, 0.76, 0.84, 0.86, 0.9),
  // The greenhouse: the fast windshield, the short roof, the glass hatch stepping down to the tail
  full('g', -1.86, 0.72, 0.76, 0.85, 0.96), full('g', -1.66, 0.52, 0.735, 0.96, 1.06), full('g', -1.42, 0.32, 0.7, 1.06, 1.16), full('g', -1.12, 0.12, 0.665, 1.16, 1.235), full('r', -0.68, 0.16, 0.645, 1.235, 1.275),
  sym('r', 0.64, 0.72, 0.74, 0.765, 0.85, 0.96), sym('r', 0.44, 0.52, 0.715, 0.74, 0.96, 1.06), sym('r', 0.24, 0.32, 0.68, 0.705, 1.06, 1.16), sym('r', 0.04, 0.12, 0.645, 0.67, 1.16, 1.235),
  sym('rk', -0.55, -0.47, 0.755, 0.765, 0.86, 0.96), sym('rk', -0.55, -0.47, 0.73, 0.74, 0.96, 1.06), sym('rk', -0.55, -0.47, 0.695, 0.705, 1.06, 1.16), sym('rk', -0.55, -0.47, 0.66, 0.67, 1.16, 1.235),
  sym('r', -1.8, -1.24, 0.7, 0.765, 0.87, 0.96), sym('r', -1.5, -1.14, 0.68, 0.74, 0.96, 1.06), sym('r', -1.26, -1.02, 0.66, 0.705, 1.06, 1.16), sym('r', -1.0, -0.86, 0.64, 0.67, 1.16, 1.235),
  // The black rubber lip round the foot of the hatch
  full('k', -2.0, -1.82, 0.7, 0.93, 0.955), sym('k', -1.98, -1.84, 0.62, 0.7, 0.87, 0.95));
defineCar('p944t', {
  car: {
    short: '944 Turbo', year: 1986, drive: 'rear', mass: 1350, r: 0.312, fd: 3.375, gears: [3.5, 2.059, 1.4, 1.034, 0.829], rev: 3.5,
    hp: 217, hpRpm: 5800, peakTq: 330, tqPeak: 3500, idle: 850, redline: 6500, gaugeMax: 8000, wb: 2.4, front: 0.5, cyl: 4, inertia: 4.5,
    curve: [[0, 0], [600, 150], [1500, 195], [2500, 268], [3000, 315], [3500, 330], [4500, 316], [5000, 298], [5800, 266.5], [6500, 215], [7200, 100]],
    grip: [1.02, 1.02], eyeH: 1.0, paint: '#b4b9be', lowFrac: 0.66, cgH: 0.46, tank: 80, dragMul: 0.82,
    stockTurbo: true, boostPsi: 11, spoolLo: 2000, spoolHi: 3400, offBoost: 0.6, bovStock: true,
    engine: '2.5 turbo four: 217 hp at 5,800 rpm, 330 Nm at 3,500 rpm', note: 'Engine in front, gearbox in back, perfectly even. Wait for the boost',
    blurb: 'A 1986 Porsche 944 Turbo: a big turbo four up front, the gearbox at the back axle, and the weight split down the middle. Nothing happens, then everything does, and it stays tidy the whole time.',
    dims: {len: 4.23, wid: 1.735, hgt: 1.275},
    shape: {track: 0.732, tw: 0.1075, hub: '#c3c6c8', axles: [-1.2, 1.2], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g').concat([['g', -1.2, 0.72, -0.76, 0.76, 0.85, 1.235]])},
    ix: {dash: '#1b1b1c', trim: '#2a2a2b', hoodY: 0.645, popups: true, wheel: 3, cluster: 'pod'},
    // The smooth body: a low nose, blisters as widenings of the plan, the hatch one long curve of glass
    smooth: {
      W: 0.8675, nose: [1.7, 2.035, 2.9], tail: [-1.9, -2.204, 3.3], arch: [0.355, 0.312], bulge: 0.03, rb: 0.05,
      wv: [[-2.204, 0.95], [-1.72, 0.975], [-1.52, 1], [-0.88, 1], [-0.7, 0.963], [0.68, 0.963], [0.88, 0.998], [1.52, 0.998], [1.72, 0.975], [2.035, 0.95]],
      rt: [[-2.204, 0.06], [-0.6, 0.05], [0.7, 0.05], [1.2, 0.08], [2.035, 0.07]],
      zs: [[-2.204, 0.52], [-2.19, 0.58], [-2.14, 0.85], [-2.06, 0.885], [-1.6, 0.89], [-1.1, 0.88], [0.0, 0.865], [0.66, 0.85], [0.8, 0.825], [1.05, 0.785], [1.35, 0.735], [1.65, 0.68], [1.85, 0.635], [1.97, 0.59], [2.035, 0.5]],
      cr: [[-2.1, 0], [0.75, 0], [0.95, 0.012], [1.75, 0.012], [1.95, 0]],
      zb: [[-2.204, 0.36], [-2.15, 0.27], [-1.8, 0.19], [1.6, 0.17], [1.95, 0.18], [2.035, 0.27]],
      gh: {
        zr: [[-1.96, 0.89], [-1.85, 0.935], [-1.6, 1.03], [-1.3, 1.125], [-1.0, 1.205], [-0.7, 1.258], [-0.4, 1.275], [-0.05, 1.262], [0.1, 1.23], [0.3, 1.13], [0.5, 1.01], [0.68, 0.895], [0.76, 0.84]],
        Wb: [[-1.96, 0.68], [-1.5, 0.745], [0.45, 0.765], [0.76, 0.71]], Wt: [[-1.96, 0.6], [-1.2, 0.64], [-0.4, 0.65], [0.12, 0.63], [0.76, 0.57]],
        ws: [0.08, 0.05], rw: [-0.72, -0.75], side: [0.66, -1.28, 0.9, 0.89], lean: true, pillars: [[-0.55, -0.48, 'trim']]},
      popups: {u: [1.48, 1.74], vIn: 0.44, front: 1.72, rise: 0.14, vMid: 0.58, lenses: 1},
      decals: [
        ['nose', -0.3, 0.3, 0.24, 0.53, 'paint', {off: 0.001}],   // (the blunt tip draws as underbody without it)
        ['nose', -0.41, 0.41, 0.43, 0.475, 'trim'], ['nose', 0.1, 0.108, 0.43, 0.475, 'paint', {off: 0.006}], ['nose', -0.5, 0.5, 0.25, 0.36, 'trim'], ['nose', 0.56, 0.68, 0.4, 0.475, 'clear'], ['nose', 0.68, 0.79, 0.4, 0.475, 'amber'], ['nose', -0.95, 0.95, 0.55, 0.556, 'seam'], ['side', 1.62, 1.7, 0.43, 0.47, 'amber'],
        ['side', 0.7, 0.708, 0.26, 0.84, 'seam'], ['side', -0.52, -0.512, 0.26, 0.87, 'seam'], ['side', -0.48, -0.34, 0.75, 0.782, 'trim', {off: 0.004}], ['side', -0.8, 0.8, 0.475, 0.51, 'trim', {off: 0.004}], ['side', -0.8, 0.8, 0.255, 0.261, 'seam'], ['side', -1.44, -1.3, 0.76, 0.766, 'seam', {s: 1}], ['side', -1.44, -1.434, 0.76, 0.86, 'seam', {s: 1}], ['side', -1.306, -1.3, 0.76, 0.86, 'seam', {s: 1}],
        ['tail', 0.34, 0.92, 0.62, 0.75, 'red'], ['tail', 0.62, 0.92, 0.62, 0.75, 'amber', {off: 0.007}], ['tail', 0.34, 0.43, 0.62, 0.75, 'clear', {off: 0.007}], ['tail', -0.3, 0.3, 0.6, 0.77, 'trim'], ['tail', -0.165, 0.165, 0.625, 0.745, 'plate', {off: 0.007}], ['tail', -0.98, 0.98, 0.475, 0.508, 'trim'], ['tail', -0.98, 0.98, 0.56, 0.566, 'seam'],
        ['top', 0.67, 0.78, -0.72, 0.72, 'trim'], ['top', 0.8, 1.86, 0.74, 0.746, 'seam'], ['top', 1.87, 1.91, -0.025, 0.025, 'chrome']],
      parts: [
        ['round', 1.82, 2.03, -0.6, 0.6, 0.15, 0.23, 'trim', {rr: 0.02}], ['round', -2.19, -1.96, -0.64, 0.64, 0.18, 0.31, 'trim', {rr: 0.03}], ['cyl', -2.21, -2.02, 0.4, 0.5, 0.19, 0.28, 'chrome', {axis: 'u', one: 1}],
        ['round', -2.03, -1.8, -0.71, 0.71, 0.905, 0.95, 'trim', {rr: 0.018}], ['round', 0.42, 0.56, 0.82, 0.99, 0.875, 0.98, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c3c6c8'}}
  },
  roster: {tier: 2, name: 'Porsche 944 Turbo', price: 21000, years: [1986, 1989]},
  family: 'Porsche 944', gen: 'Turbo (1986-89)',
  engine: ['Porsche 2.5 turbo four', 190], maker: 'porsche', engineCost: 4200,
  swaps: ['ls1', 'c964'],
  sound: ['twincam', {pk1: [115, 7], tw: [2000, 4600], whistle: 1.2, rasp: 0.4, drive: 2}], esl: '4afe',
  traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#232326', ins: '#33343a', pat: 'stripe', rear: 'plus2', wheel: 'three', win: 'power', roof: 'sunroof', knob: 'sport', console: 'high'}
});
}
