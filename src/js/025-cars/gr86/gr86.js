// The 2022 Toyota GR86 (ZN8): the FA24 2.4 flat four (228 hp at 7,000 rpm, 249 Nm / 184 lb-ft at 3,700, redline 7,500), a
// six-speed (3.626 / 2.188 / 1.541 / 1.213 / 1.000 / 0.767, R 3.437) into a 4.100 limited-slip axle, 215/40R18 tires, ABS and
// stability control, 1,285 kg with the engine set low and far back.
// Its real size: 4.265 m long, 1.775 wide, 1.31 high, 2.575 m between the axles, 1.52 / 1.55 m track.
// The look: a compact coupe with a wide, plain mesh mouth and tall side vents at its corners, low angled headlamps, a vent
// behind each front wheel running into a flared sill, wide rear haunches, a double-bump roof, a ducktail rising out of the trunk
// lid, C-shaped lamps and a tailpipe at each side. Steel gray, black ten-spoke wheels
{
const P = parts(
  // The bumper: the wide mesh mouth, the tall corner vents, the lip
  full('p', 1.98, 2.13, 0.6, 0.18, 0.55), sym('p', 1.88, 2.08, 0.6, 0.77, 0.18, 0.56), sym('p', 1.68, 1.97, 0.77, 0.87, 0.18, 0.57),
  full('k', 2.126, 2.134, 0.54, 0.21, 0.43), full('k', 2.13, 2.137, 0.5, 0.3, 0.31), full('k', 2.13, 2.137, 0.52, 0.37, 0.38), full('p', 2.13, 2.138, 0.55, 0.43, 0.455), sym('k', 2.077, 2.085, 0.63, 0.76, 0.24, 0.45), sym('p', 2.08, 2.088, 0.66, 0.68, 0.24, 0.45), full('k', 1.88, 2.12, 0.76, 0.135, 0.18),
  // The nose and a plain badge, the angled lamps with their caps, the amber corners
  full('p', 1.84, 2.09, 0.42, 0.55, 0.625), full('c', 2.088, 2.096, 0.045, 0.56, 0.605),
  sym('p', 1.84, 2.0, 0.42, 0.78, 0.54, 0.565), sym('hl', 1.9, 2.05, 0.42, 0.6, 0.565, 0.63), sym('hl', 1.77, 1.93, 0.58, 0.75, 0.565, 0.665), sym('hl', 1.62, 1.79, 0.72, 0.83, 0.59, 0.69),
  sym('p', 1.8, 2.03, 0.42, 0.6, 0.63, 0.642), sym('p', 1.68, 1.91, 0.6, 0.72, 0.665, 0.677), sym('p', 1.56, 1.77, 0.72, 0.84, 0.69, 0.703), sym('am', 1.78, 1.87, 0.75, 0.82, 0.57, 0.61),
  // The hood between raised fenders, its two creases, the cowl
  full('p', 1.55, 1.86, 0.66, 0.62, 0.69), full('p', 1.2, 1.57, 0.74, 0.64, 0.75), full('p', 0.86, 1.2, 0.76, 0.64, 0.805), full('p', 0.62, 0.86, 0.79, 0.64, 0.845), sym('p', 0.75, 1.8, 0.3, 0.34, 0.68, 0.7), sym('p', 0.7, 1.45, 0.32, 0.36, 0.75, 0.768), full('k', 0.52, 0.67, 0.77, 0.835, 0.868),
  // The front fender over its arch, lips, well; the vent behind the wheel
  sym('p', 0.9, 1.68, 0.72, 0.88, 0.665, 0.785), sym('p', 1.0, 1.56, 0.72, 0.85, 0.785, 0.81), sym('p', 1.6, 1.7, 0.82, 0.878, 0.42, 0.67), sym('p', 0.89, 0.97, 0.82, 0.878, 0.42, 0.67), full('k', 0.93, 1.65, 0.63, 0.2, 0.665),
  sym('p', 0.62, 0.92, 0.78, 0.872, 0.6, 0.86), sym('k', 0.76, 0.88, 0.868, 0.878, 0.4, 0.62),
  // The door, its shut lines and handle, the crease and the flared sill
  full('p', -0.9, 0.92, 0.862, 0.18, 0.87), full('p', -0.9, 0.05, 0.852, 0.87, 0.9), sym('k', 0.62, 0.628, 0.862, 0.866, 0.25, 0.86), sym('k', -0.58, -0.572, 0.862, 0.866, 0.25, 0.89), sym('ks', -0.49, -0.35, 0.862, 0.869, 0.74, 0.775), sym('k', -0.9, 0.9, 0.85, 0.882, 0.14, 0.19), sym('p', -0.9, 0.76, 0.85, 0.878, 0.19, 0.3),
  // The wide haunch over the rear wheel, lips and well, the quarter behind
  full('p', -1.68, -0.9, 0.875, 0.665, 0.925), sym('p', -1.68, -0.92, 0.84, 0.8875, 0.66, 0.78), sym('p', -0.98, -0.9, 0.82, 0.884, 0.42, 0.67), sym('p', -1.69, -1.6, 0.82, 0.884, 0.42, 0.67), full('k', -1.65, -0.93, 0.64, 0.2, 0.665), full('p', -1.99, -1.67, 0.868, 0.2, 0.93),
  // The tail: the ducktail, the C lamps round the corners, the black strip and badge
  full('p', -2.06, -1.98, 0.8, 0.54, 0.93), full('p', -2.05, -1.62, 0.76, 0.925, 0.955), full('p', -2.1, -1.92, 0.78, 0.955, 0.985), full('p', -2.115, -2.02, 0.76, 0.985, 1.005),
  sym('tl', -2.068, -2.06, 0.5, 0.79, 0.69, 0.87), sym('tl', -2.03, -1.86, 0.8, 0.872, 0.7, 0.86), sym('w', -2.073, -2.067, 0.56, 0.74, 0.75, 0.81), full('k', -2.065, -2.06, 0.5, 0.835, 0.865), full('c', -2.068, -2.06, 0.045, 0.75, 0.8),
  // The bumper, the plate, the black diffuser with its lamp, a tailpipe at each side, the corner vents
  full('p', -2.125, -1.98, 0.68, 0.28, 0.58), sym('p', -2.09, -1.68, 0.68, 0.87, 0.24, 0.58), full('k', -2.128, -2.123, 0.2, 0.37, 0.54), full('w', -2.132, -2.127, 0.16, 0.385, 0.525), full('k', -2.115, -1.94, 0.74, 0.15, 0.3), sym('k', -2.094, -2.088, 0.74, 0.85, 0.3, 0.46), sym('c', -2.135, -1.97, 0.5, 0.61, 0.17, 0.27), full('tl', -2.12, -2.114, 0.06, 0.2, 0.25),
  // Mirrors on the doors
  sym('p', 0.4, 0.54, 0.87, 1.02, 0.91, 1.01), sym('k', 0.44, 0.56, 0.79, 0.87, 0.87, 0.93),
  // The cabin: the windshield in steps with its pillars, the door glass, the roof with its two gentle bumps
  full('g', -0.58, 0.62, 0.78, 0.86, 0.98), full('g', -0.58, 0.38, 0.745, 0.98, 1.09), full('g', -0.58, 0.16, 0.7, 1.09, 1.19), full('g', -0.58, -0.04, 0.66, 1.19, 1.265), full('r', -0.82, 0.05, 0.645, 1.265, 1.3), sym('r', -0.78, 0.0, 0.12, 0.56, 1.3, 1.31),
  sym('r', 0.54, 0.62, 0.76, 0.78, 0.86, 0.98), sym('r', 0.3, 0.38, 0.725, 0.745, 0.98, 1.09), sym('r', 0.08, 0.16, 0.68, 0.7, 1.09, 1.19), sym('r', -0.12, -0.04, 0.64, 0.66, 1.19, 1.265),
  // The black B-pillar, the quarter window, the sail panels and the rear glass
  sym('rk', -0.62, -0.57, 0.775, 0.785, 0.88, 0.98), sym('rk', -0.62, -0.57, 0.74, 0.75, 0.98, 1.09), sym('rk', -0.62, -0.57, 0.695, 0.705, 1.09, 1.19),
  full('g', -1.12, -0.62, 0.775, 0.89, 0.98), full('g', -0.98, -0.62, 0.74, 0.98, 1.09), full('g', -0.8, -0.6, 0.695, 1.09, 1.19),
  sym('r', -1.62, -1.12, 0.62, 0.775, 0.91, 0.98), sym('r', -1.42, -0.98, 0.62, 0.74, 0.98, 1.09), sym('r', -1.2, -0.8, 0.61, 0.695, 1.09, 1.19), sym('r', -0.98, -0.58, 0.61, 0.66, 1.19, 1.265),
  full('g', -1.7, -1.32, 0.62, 0.935, 1.01), full('g', -1.46, -1.12, 0.62, 1.01, 1.1), full('g', -1.24, -0.94, 0.61, 1.1, 1.19), full('g', -1.02, -0.8, 0.61, 1.19, 1.262));
defineCar('gr86', {
  car: {
    short: 'GR86', year: 2022, drive: 'rear', mass: 1285, r: 0.315, fd: 4.1, gears: [3.626, 2.188, 1.541, 1.213, 1.0, 0.767], rev: 3.437, gate: 'l6',
    hp: 228, hpRpm: 7000, peakTq: 249, tqPeak: 3700, idle: 750, redline: 7500, gaugeMax: 9000, wb: 2.575, front: 0.53, cyl: 4, inertia: 4,
    curve: [[0, 0], [700, 145], [1500, 195], [2500, 228], [3700, 249], [4500, 244], [5500, 243], [6300, 240], [7000, 232], [7500, 210], [8100, 120]],
    grip: [1.13, 1.13], eyeH: 1.03, paint: '#6d7278', cgH: 0.45, dragMul: 0.88,
    engine: 'FA24 2.4 flat four: 228 hp at 7,000 rpm, 249 Nm at 3,700 rpm', note: 'Light, low and honest. The old Corolla coupe\'s idea, grown up',
    blurb: 'A 2022 GR86: a flat four set low, rear drive, six real gears and under 1,300 kg. The great-grandchild of the AE86, and still about corners rather than numbers.',
    dims: {len: 4.265, wid: 1.775, hgt: 1.31},
    shape: {track: 0.7675, tw: 0.1075, hub: '#2b2c2e', axles: [-1.2875, 1.2875], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.59).concat([['g', -0.58, 0.62, -0.78, 0.78, 0.86, 1.265]])},
    ix: {dash: '#161618', trim: '#26262a', hoodY: 0.64, wheel: 3, cluster: 'pod'},
    // The smooth body: fenders standing out over all four wheels, a tucked waist, a short tail kicked up into the ducktail
    smooth: {
      W: 0.8875, nose: [1.64, 2.13, 2.6], tail: [-1.8, -2.125, 3.0], arch: [0.36, 0.315], rt: [[-2.125, 0.07], [-1.2, 0.08], [-0.5, 0.055], [0.6, 0.055], [1.2, 0.09], [2.13, 0.08]], rb: 0.05, bulge: 0.035,
      wv: [[-2.125, 0.97], [-1.6, 1.0], [-1.1, 1.0], [-0.7, 0.972], [0.6, 0.97], [1.0, 0.99], [1.6, 0.992], [2.13, 0.965]],
      zs: [[-2.125, 0.55], [-2.115, 0.66], [-2.09, 0.93], [-2.03, 0.985], [-1.88, 0.965], [-1.65, 0.95], [-1.2, 0.935], [-0.6, 0.9], [0.5, 0.865], [0.66, 0.855], [0.95, 0.83], [1.3, 0.78], [1.6, 0.72], [1.87, 0.65], [2.06, 0.59], [2.13, 0.48]],
      cr: [[-1.7, 0], [0.62, 0], [0.8, 0.012], [1.8, 0.012], [2.04, 0]],
      zb: [[-2.125, 0.34], [-2.08, 0.24], [-1.8, 0.16], [1.7, 0.15], [2.04, 0.15], [2.13, 0.22]],
      gh: {
        zr: [[-1.74, 0.945], [-1.6, 0.985], [-1.35, 1.075], [-1.1, 1.165], [-0.88, 1.24], [-0.65, 1.29], [-0.35, 1.31], [-0.1, 1.295], [0.06, 1.25], [0.24, 1.155], [0.44, 1.03], [0.62, 0.91], [0.69, 0.852]],
        Wb: [[-1.74, 0.62], [-1.2, 0.75], [0.4, 0.785], [0.69, 0.73]], Wt: [[-1.74, 0.53], [-1.0, 0.61], [-0.3, 0.65], [0.06, 0.635], [0.69, 0.56]],
        ws: [0.0, -0.03], rw: [-0.82, -0.85], side: [0.61, -1.2, 1.2, 0.915], lean: true, pillars: [[-0.62, -0.57, 'trim']]},
      decals: [
        ['nose', -0.56, 0.56, 0.21, 0.43, 'trim'], ['nose', 0.64, 0.79, 0.24, 0.45, 'trim'], ['nose', 0.69, 0.705, 0.24, 0.45, 'paint', {off: 0.006}],
        ['nose', 0.43, 0.63, 0.545, 0.6, 'lens', {lens: 1}], ['nose', 0.61, 0.82, 0.555, 0.63, 'lens', {lens: 1}], ['nose', 0.8, 0.95, 0.58, 0.645, 'lens', {lens: 1}], ['nose', 0.84, 0.95, 0.545, 0.574, 'amber'], ['nose', -1.0, 1.0, 0.52, 0.526, 'seam'],
        ['side', 0.62, 0.628, 0.22, 0.85, 'seam'], ['side', -0.58, -0.572, 0.22, 0.89, 'seam'], ['side', -0.49, -0.35, 0.74, 0.775, 'trim', {off: 0.004}], ['side', 0.76, 0.87, 0.4, 0.62, 'trim'], ['side', -0.88, 0.76, 0.3, 0.306, 'seam'],
        ['tail', 0.5, 0.88, 0.69, 0.87, 'red'], ['tail', 0.88, 1.05, 0.7, 0.86, 'red'], ['tail', 0.57, 0.78, 0.75, 0.81, 'clear', {off: 0.006}], ['tail', -0.5, 0.5, 0.835, 0.865, 'trim'], ['tail', -0.2, 0.2, 0.37, 0.54, 'trim'], ['tail', 0.74, 0.88, 0.3, 0.46, 'trim'], ['tail', -1.0, 1.0, 0.58, 0.586, 'seam'],
        ['top', 0.52, 0.69, -0.75, 0.75, 'trim'], ['top', 0.7, 1.87, 0.68, 0.687, 'seam'], ['top', 0.75, 1.85, 0.33, 0.337, 'seam'], ['top', -2.0, -1.72, 0.7, 0.707, 'seam']],
      parts: [
        ['box', 2.09, 2.102, -0.045, 0.045, 0.545, 0.59, 'chrome', {one: 1}], ['round', 1.88, 2.112, -0.5, 0.5, 0.125, 0.17, 'trim', {rr: 0.015}], ['round', -0.9, 0.88, 0.8, 0.885, 0.14, 0.185, 'trim', {rr: 0.015}],
        ['box', -2.135, -2.122, -0.16, 0.16, 0.385, 0.525, 'plate', {one: 1}], ['box', -2.12, -2.1, -0.045, 0.045, 0.75, 0.8, 'chrome', {one: 1}], ['round', -2.118, -1.92, -0.7, 0.7, 0.15, 0.29, 'trim', {rr: 0.02}], ['box', -2.124, -2.114, -0.06, 0.06, 0.2, 0.25, 'red', {one: 1}],
        ['cyl', -2.15, -1.97, 0.5, 0.61, 0.17, 0.27, 'chrome', {axis: 'u'}], ['round', -2.115, -1.94, -0.74, 0.74, 0.95, 1.004, 'paint', {rr: 0.016, zf: 0.965}],
        ['round', 0.4, 0.54, 0.82, 1.02, 0.91, 1.01, 'paint', {rr: 0.035}]],
      wheel: {style: 'alloy', spokes: 10, hub: '#2b2c2e'}}
  },
  roster: {tier: 2, name: 'Toyota GR86', price: 28500, years: [2022, 2026]},
  family: 'Toyota 86', gen: 'ZN8 GR86 (2022 on)',
  engine: ['Subaru/Toyota FA24 2.4 flat four', 135], maker: 'subaru', engineCost: 5200,
  swaps: ['grcorolla23', 'wrx16', 'supra4', 'ls1'], swapInto: ['ae86'],
  sound: ['boxer', {rasp: 0.9, gain: 1.0}], esl: 'boxer',
  autoBox: {gears: [3.538, 2.06, 1.404, 1.0, 0.713, 0.582], rev: 3.168, fd: 3.909},
  safety: 'abs tcs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#1b1b1d', ins: '#2a2a2e', stitch: '#b8322a', pat: 'perf', rear: 'plus2', cluster: 'tft', radio: 'screen', console: 'high'}
});
}
