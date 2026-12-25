// The 1984 Volvo 242 Turbo with the factory intercooler, a US car: the B21FT 2.1 eight-valve turbo four (162 hp at 5,100 rpm,
// 237 Nm / 175 lb-ft at 3,900), the M46 four-speed with an electric overdrive, played as a five-speed (4.03 / 2.16 / 1.37 /
// 1.00 / 0.79, R 3.68), a live axle at 3.73, 195/60R15 tires, 1,360 kg.
// Its real size: 4.785 m long, 1.71 wide, 1.43 high, 2.65 m between the axles, a 1.42 / 1.36 m track.
// The look: a brick. A flat hood, four square lamps beside a plain black egg-crate grille, bumpers like park benches, a tall
// glassy cabin with thin upright pillars, two long doors, tall lamps wrapped round the tail, five-spoke alloys. Burgundy
{
const P = parts(
  // The big bumper on its shock absorbers: black, with a bright strip, the body-color apron and black air dam below
  full('k', 2.1, 2.27, 0.8, 0.41, 0.55), sym('k', 1.72, 2.2, 0.78, 0.855, 0.41, 0.55), full('c', 2.268, 2.274, 0.78, 0.5, 0.515), sym('c', 1.74, 2.18, 0.853, 0.858, 0.5, 0.515),
  full('p', 1.9, 2.1, 0.78, 0.28, 0.42), full('k', 1.88, 2.13, 0.76, 0.16, 0.28), full('k', 2.098, 2.104, 0.4, 0.31, 0.4), sym('w', 2.13, 2.138, 0.5, 0.64, 0.2, 0.27),
  // The upright face: the egg-crate grille in a bright frame, a plain badge, four square lamps, amber wrapped round the corners
  full('p', 1.9, 2.09, 0.83, 0.42, 0.78), full('c', 2.09, 2.1, 0.33, 0.55, 0.755), full('k', 2.1, 2.106, 0.315, 0.565, 0.74), full('rk', 2.106, 2.11, 0.315, 0.62, 0.626), full('rk', 2.106, 2.11, 0.315, 0.68, 0.686), full('c', 2.108, 2.114, 0.035, 0.63, 0.675),
  sym('k', 2.088, 2.096, 0.335, 0.72, 0.56, 0.745), sym('hl', 2.095, 2.106, 0.35, 0.52, 0.575, 0.73), sym('hl', 2.095, 2.106, 0.54, 0.71, 0.575, 0.73), sym('am', 1.96, 2.1, 0.725, 0.838, 0.56, 0.745),
  // The flat hood with its raised center, the cowl
  full('p', 1.6, 2.09, 0.81, 0.76, 0.835), full('p', 1.2, 1.62, 0.82, 0.76, 0.86), full('p', 0.86, 1.2, 0.825, 0.76, 0.88), full('p', 1.0, 2.06, 0.4, 0.83, 0.85), full('p', 0.95, 1.6, 0.41, 0.86, 0.875), full('k', 0.74, 0.88, 0.76, 0.87, 0.9), sym('k', 0.95, 2.06, 0.74, 0.746, 0.835, 0.838), full('p', 1.96, 2.06, 0.03, 0.85, 0.853),
  // The front fender, the squared arch with its lips, the well
  sym('p', 0.9, 1.94, 0.74, 0.85, 0.66, 0.84), sym('p', 1.64, 1.94, 0.76, 0.85, 0.42, 0.67), sym('p', 0.9, 0.98, 0.78, 0.853, 0.4, 0.67), sym('p', 1.63, 1.7, 0.78, 0.853, 0.4, 0.67), sym('p', 1.56, 1.64, 0.78, 0.853, 0.58, 0.67), sym('p', 0.97, 1.05, 0.78, 0.853, 0.58, 0.67), full('k', 0.97, 1.69, 0.6, 0.22, 0.66), sym('am', 1.8, 1.88, 0.85, 0.854, 0.64, 0.68),
  // The long door: shut lines, handle, a black strip low on the side, the sill
  full('p', -0.98, 0.96, 0.845, 0.22, 0.91), sym('k', 0.72, 0.728, 0.845, 0.849, 0.28, 0.9), sym('k', -0.46, -0.452, 0.845, 0.849, 0.28, 0.91), sym('ks', -0.42, -0.27, 0.845, 0.857, 0.79, 0.825), sym('ks', -0.95, 0.93, 0.845, 0.855, 0.5, 0.54), sym('k', -0.96, 0.94, 0.82, 0.848, 0.17, 0.25),
  // The rear quarter, its arch, the long square trunk
  full('p', -1.78, -0.95, 0.85, 0.66, 0.92), sym('p', -1.05, -0.97, 0.78, 0.853, 0.4, 0.67), sym('p', -1.76, -1.68, 0.78, 0.853, 0.4, 0.67), sym('p', -1.68, -1.6, 0.78, 0.853, 0.58, 0.67), sym('p', -1.04, -1.0, 0.78, 0.853, 0.58, 0.67), full('k', -1.69, -0.97, 0.6, 0.22, 0.66),
  full('p', -2.34, -1.72, 0.845, 0.28, 0.92), full('p', -2.34, -1.62, 0.78, 0.915, 0.95), [['ks', -1.98, -1.84, 0.845, 0.849, 0.74, 0.87]],
  // The tail: tall lamps round the corners, in red, amber and clear, the black panel and the plate
  full('p', -2.36, -2.3, 0.82, 0.5, 0.93), sym('tl', -2.368, -2.36, 0.5, 0.82, 0.62, 0.72), sym('am', -2.368, -2.36, 0.68, 0.82, 0.72, 0.86), sym('tl', -2.368, -2.36, 0.5, 0.675, 0.79, 0.86), sym('w', -2.368, -2.36, 0.5, 0.675, 0.725, 0.785), sym('tl', -2.35, -2.22, 0.82, 0.852, 0.62, 0.86),
  full('k', -2.366, -2.36, 0.26, 0.64, 0.8), full('w', -2.372, -2.366, 0.165, 0.655, 0.785), full('c', -2.366, -2.36, 0.03, 0.85, 0.89),
  // The rear bumper with its strip, the apron, the tailpipe on the left
  full('k', -2.515, -2.32, 0.8, 0.41, 0.55), sym('k', -2.45, -1.8, 0.78, 0.855, 0.41, 0.55), full('c', -2.519, -2.513, 0.78, 0.5, 0.515), sym('c', -2.43, -1.82, 0.853, 0.858, 0.5, 0.515), full('k', -2.36, -2.2, 0.76, 0.25, 0.42), [['c', -2.45, -2.2, -0.56, -0.49, 0.22, 0.29]], full('k', -1.7, 1.9, 0.6, 0.17, 0.24),
  // Black mirrors
  sym('k', 0.56, 0.68, 0.85, 1.0, 0.94, 1.05), sym('k', 0.6, 0.67, 0.78, 0.85, 0.91, 0.95),
  // The tall greenhouse: the windshield in steps, thin black posts, the flat roof with its gutters
  full('g', -1.0, 0.78, 0.775, 0.9, 1.02), full('g', -1.0, 0.62, 0.75, 1.02, 1.15), full('g', -1.0, 0.46, 0.72, 1.15, 1.28), full('g', -0.98, 0.32, 0.695, 1.28, 1.385), full('r', -1.06, 0.36, 0.675, 1.385, 1.43), sym('rk', -1.04, 0.36, 0.675, 0.7, 1.378, 1.394),
  sym('r', 0.71, 0.78, 0.755, 0.78, 0.9, 1.02), sym('r', 0.55, 0.62, 0.73, 0.755, 1.02, 1.15), sym('r', 0.39, 0.46, 0.7, 0.725, 1.15, 1.28), sym('r', 0.25, 0.32, 0.675, 0.7, 1.28, 1.385),
  sym('rk', -0.47, -0.41, 0.77, 0.78, 0.91, 1.02), sym('rk', -0.47, -0.41, 0.745, 0.755, 1.02, 1.15), sym('rk', -0.47, -0.41, 0.715, 0.725, 1.15, 1.28), sym('rk', -0.47, -0.41, 0.69, 0.7, 1.28, 1.385),
  // The rear pillar with its black vent, the upright rear glass
  sym('r', -1.54, -0.98, 0.64, 0.778, 0.91, 1.02), sym('r', -1.42, -0.98, 0.64, 0.753, 1.02, 1.15), sym('r', -1.29, -0.98, 0.64, 0.723, 1.15, 1.28), sym('r', -1.17, -0.96, 0.64, 0.698, 1.28, 1.385), sym('rk', -1.2, -1.08, 0.752, 0.757, 1.04, 1.13),
  full('g', -1.6, -1.42, 0.64, 0.94, 1.05), full('g', -1.48, -1.28, 0.642, 1.05, 1.17), full('g', -1.36, -1.16, 0.642, 1.17, 1.28), full('g', -1.24, -1.04, 0.642, 1.28, 1.383));
defineCar('volvo242t', {
  car: {
    short: '242 Turbo', year: 1984, drive: 'rear', mass: 1360, r: 0.301, fd: 3.73, gears: [4.03, 2.16, 1.37, 1.0, 0.79], rev: 3.68,
    hp: 162, hpRpm: 5100, peakTq: 237, tqPeak: 3900, idle: 900, redline: 6000, gaugeMax: 7000, wb: 2.65, front: 0.54, cyl: 4, inertia: 5,
    curve: [[0, 0], [600, 120], [1500, 160], [2500, 212], [3200, 232], [3900, 237], [4500, 234], [5100, 226], [5500, 208], [6000, 172], [6700, 80]],
    grip: [0.89, 0.89], eyeH: 1.17, paint: '#6e2029', lowFrac: 0.62, cgH: 0.55, tank: 60, dragMul: 1.12,
    stockTurbo: true, boostPsi: 10, spoolLo: 1700, spoolHi: 2800, offBoost: 0.68, bovStock: false,
    engine: 'B21FT 2.1 turbo four: 162 hp at 5,100 rpm, 237 Nm at 3,900 rpm', note: 'The brick with a boost gauge. Nobody sees it coming',
    blurb: 'A 1984 Volvo 242 Turbo with the factory intercooler: two doors, no curves and a turbo four that will run forever. It even won touring car championships, to everyone\'s embarrassment.',
    dims: {len: 4.785, wid: 1.71, hgt: 1.43},
    shape: {track: 0.695, tw: 0.0975, hub: '#b9bcbe', axles: [-1.325, 1.325], parts: P},
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -1.03).concat([['g', -1.0, 0.78, -0.775, 0.775, 0.9, 1.385]])},
    ix: {dash: '#1f1e1d', trim: '#31302e', hoodY: 0.65, wheel: 4, cluster: 'box'},
    // The smooth body: as square as the real one, with tight corners; the bumpers are parts standing off it
    smooth: {
      W: 0.852, nose: [1.98, 2.1, 6], tail: [-2.26, -2.366, 6.5], arch: [0.36, 0.301], bulge: 0.02, rb: 0.035, rt: 0.035,
      zs: [[-2.366, 0.9], [-2.34, 0.93], [-2.25, 0.945], [-1.6, 0.94], [-1.0, 0.925], [0.0, 0.915], [0.74, 0.905], [0.88, 0.885], [1.2, 0.862], [1.6, 0.845], [1.98, 0.83], [2.07, 0.815], [2.1, 0.79]],
      cr: [[-2.3, 0], [0.8, 0], [0.95, 0.014], [2.0, 0.014], [2.09, 0]],
      zb: [[-2.366, 0.36], [-2.2, 0.28], [-1.8, 0.21], [1.7, 0.2], [2.0, 0.25], [2.1, 0.32]],
      gh: {
        zr: [[-1.64, 0.935], [-1.57, 0.97], [-1.44, 1.08], [-1.32, 1.19], [-1.2, 1.3], [-1.1, 1.375], [-0.92, 1.42], [-0.4, 1.43], [0.15, 1.42], [0.32, 1.385], [0.45, 1.28], [0.6, 1.13], [0.75, 0.97], [0.83, 0.88]],
        Wb: [[-1.64, 0.73], [-1.2, 0.77], [0.55, 0.78], [0.83, 0.75]], Wt: [[-1.64, 0.63], [-1.05, 0.665], [-0.3, 0.68], [0.3, 0.675], [0.83, 0.63]],
        ws: [0.29, 0.26], rw: [-1.13, -1.16], side: [0.74, -1.05, 0.12, 0.93], lean: true, pillars: [[-0.47, -0.41, 'trim']]},
      decals: [
        ['nose', -0.33, 0.33, 0.55, 0.755, 'chrome'], ['nose', -0.315, 0.315, 0.565, 0.74, 'trim', {off: 0.006}], ['nose', 0.335, 0.74, 0.56, 0.745, 'trim'], ['nose', 0.74, 0.98, 0.56, 0.745, 'amber'],
        ['side', 0.72, 0.728, 0.27, 0.9, 'seam'], ['side', -0.46, -0.452, 0.27, 0.91, 'seam'], ['side', -0.42, -0.27, 0.79, 0.825, 'trim', {off: 0.005}], ['side', -0.93, 0.93, 0.5, 0.54, 'trim', {off: 0.006}], ['side', -0.93, 0.93, 0.21, 0.25, 'trim', {off: 0.004}], ['side', 1.8, 1.88, 0.64, 0.68, 'amber'], ['side', -1.98, -1.84, 0.74, 0.746, 'seam', {s: 1}], ['side', -1.98, -1.974, 0.74, 0.87, 'seam', {s: 1}], ['side', -1.846, -1.84, 0.74, 0.87, 'seam', {s: 1}],
        ['tail', 0.5, 0.97, 0.62, 0.72, 'red'], ['tail', 0.69, 0.97, 0.72, 0.86, 'amber'], ['tail', 0.5, 0.68, 0.79, 0.86, 'red'], ['tail', 0.5, 0.68, 0.725, 0.785, 'clear'], 
        ['top', 0.74, 0.89, -0.75, 0.75, 'trim'], ['top', 0.95, 2.04, 0.74, 0.746, 'seam'], ['top', 1.0, 2.04, 0.4, 0.406, 'seam'], ['top', -2.32, -1.64, 0.77, 0.776, 'seam']],
      parts: [
        ['box', -2.374, -2.35, -0.26, 0.26, 0.64, 0.8, 'trim'], ['box', -2.38, -2.36, -0.165, 0.165, 0.655, 0.785, 'plate'], ['box', -2.374, -2.35, -0.03, 0.03, 0.85, 0.89, 'chrome'],
        ['round', 2.09, 2.27, -0.83, 0.83, 0.41, 0.55, 'trim', {rr: 0.03}], ['round', 1.72, 2.2, 0.7, 0.855, 0.41, 0.55, 'trim', {rr: 0.025}], ['box', 2.265, 2.274, -0.79, 0.79, 0.5, 0.514, 'chrome'], ['box', 1.76, 2.17, 0.852, 0.858, 0.5, 0.514, 'chrome'],
        ['round', 1.88, 2.13, -0.76, 0.76, 0.15, 0.28, 'trim', {rr: 0.03}], ['box', 2.125, 2.138, 0.5, 0.64, 0.195, 0.255, 'clear'],
        ['box', 2.09, 2.116, 0.35, 0.52, 0.575, 0.73, 'lens', {lens: 1}], ['box', 2.09, 2.116, 0.54, 0.71, 0.575, 0.73, 'lens', {lens: 1}], ['box', 2.1, 2.113, -0.3, 0.3, 0.62, 0.626, 'chrome'], ['box', 2.1, 2.113, -0.3, 0.3, 0.68, 0.686, 'chrome'], ['box', 2.105, 2.118, -0.035, 0.035, 0.63, 0.675, 'chrome'],
        ['round', -2.515, -2.35, -0.83, 0.83, 0.41, 0.55, 'trim', {rr: 0.03}], ['round', -2.45, -1.8, 0.7, 0.855, 0.41, 0.55, 'trim', {rr: 0.025}], ['box', -2.519, -2.51, -0.79, 0.79, 0.5, 0.514, 'chrome'], ['box', -2.42, -1.84, 0.852, 0.858, 0.5, 0.514, 'chrome'],
        ['round', -2.38, -2.15, -0.72, 0.72, 0.24, 0.42, 'trim', {rr: 0.03}], ['cyl', -2.45, -2.2, -0.56, -0.49, 0.22, 0.29, 'chrome', {axis: 'u'}],
        ['round', 0.56, 0.68, 0.82, 1.0, 0.935, 1.05, 'trim', {rr: 0.025}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#b9bcbe'}}
  },
  roster: {tier: 1, name: 'Volvo 242 Turbo', price: 7500, years: [1981, 1984]},
  family: 'Volvo 200 Series', gen: '242 Turbo (1981-84)',
  engine: ['Volvo B21FT 2.1 turbo', 160], maker: 'volvo', engineCost: 1800,
  swaps: ['ls1', 'supra4'],
  sound: ['sohc', {pk1: [110, 8], tw: [1800, 4000], whistle: 1.1, rasp: 0.3, drive: 2}], esl: '4afe',
  autoBox: {gears: [2.45, 1.45, 1.0, 0.69], rev: 2.21},
  traffic: true, parked: true,
  cabin: {seat: 'bucket', seatCol: '#2e2a28', ins: '#3b3632', pat: 'stripe', rear: 'bench', wheel: 'four', win: 'power', roof: 'sunroof', atach: false, liner: '#9a958a'},
  // A brick on the move, our own drawing: not the maker's mark
  badge: ['Volvo', '<path d="M4 13h7M2 20h9M4 27h7" stroke="#d8d8d8" stroke-width="2" stroke-linecap="round"/><rect x="13" y="10" width="23" height="20" rx="2" fill="#a8472f" stroke="#d8d8d8" stroke-width="1.5"/><path d="M13 16.7h23M13 23.3h23M24.5 10v6.7M18.7 16.7v6.6M30.3 16.7v6.6M24.5 23.3V30" stroke="#e8dccb" stroke-width="1.4"/>']
});
}
