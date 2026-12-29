// The 1965-1972 Fiat 500 F (the "Cinquecento"): a 499.5 cc air-cooled twin hung behind the rear axle (18 hp at 4,600 rpm, 30 Nm at
// 3,000) and a four-speed without synchros (3.700 / 2.067 / 1.300 / 0.875, 5.125 final; ratios as published for the 500 D).
// Its real size: 2.97 m long, 1.32 wide, 1.325 high, 1.84 m between the axles, a 1.121 / 1.135 m track, 125-12 tires, 520 kg
// (590 here, with the driver: a person is a seventh of this car), 42% on the front. Top speed 95 km/h, just under 60 mph.
// The look: an egg with round lamps at the corners, a chrome whisker each side of the badge and no grille at all, slim chrome
// bumpers, a fold-back cloth roof, and a short louvered engine lid.
{
const louvers = [-1.3, -1.265, -1.23, -1.195].map(u => ['top', u, u + 0.014, 0.08, 0.34, 'trim']);
defineLoft('fiat500', {
  car: {
    fuel: 'carb', aircooled: true,
    short: 'Fiat 500', year: 1968, drive: 'rear', rearEngine: true, mass: 590, r: 0.254, fd: 5.125, gears: [3.7, 2.067, 1.3, 0.875], rev: 5.14, gate: 'p4',
    hp: 18, hpRpm: 4600, peakTq: 30, tqPeak: 3000, idle: 850, redline: 5200, gaugeMax: 6000, wb: 1.84, front: 0.42, cyl: 2, inertia: 1.6,
    curve: [[0, 0], [600, 18], [1500, 26], [2400, 29.5], [3000, 30], [3800, 29.2], [4600, 27.9], [5200, 24.5], [5900, 13]],
    grip: [0.76, 0.76], rearStiff: 1.2, eyeH: 1.08, eyeHor: 0.46, paint: '#9fc4cf', cgH: 0.5, tank: 22, dragMul: 1.75,
    engine: '499 cc air-cooled twin: 18 hp at 4,600 rpm, 30 Nm at 3,000 rpm', note: 'Flat out everywhere, and still legal nearly everywhere. Keep your momentum',
    blurb: 'A 1968 Fiat 500: two cylinders, eighteen horsepower and a cloth roof. It put Italy on wheels. Sixty miles an hour takes a hill, a tailwind and some faith.',
    dims: {len: 2.97, wid: 1.32, hgt: 1.325},
    shape: {track: 0.564, tw: 0.0625, hub: '#d6d4cc', axles: [-0.92, 0.92]},
    ix: {dash: '#9fc4cf', trim: '#3a3a38', hoodY: 0.64, wheel: 3, cluster: 'box', upright: true},
    smooth: {
      W: 0.66, nose: [1.0, 1.46, 2.7], tail: [-0.95, -1.44, 2.8], arch: [0.3, 0.262], bulge: 0.05, rb: 0.06,
      wv: [[-1.44, 0.99], [-0.6, 1], [0.5, 1], [1.46, 0.98]],
      zs: [[-1.44, 0.5], [-1.4, 0.64], [-1.3, 0.76], [-1.15, 0.835], [-0.9, 0.86], [0.0, 0.855], [0.55, 0.85], [0.8, 0.83], [1.05, 0.785], [1.25, 0.72], [1.37, 0.635], [1.43, 0.55], [1.46, 0.45]],
      cr: [[-1.4, 0], [-1.1, 0.02], [0.62, 0.0], [0.85, 0.035], [1.3, 0.03], [1.46, 0]], rt: [[-1.44, 0.12], [-0.8, 0.09], [0.5, 0.07], [0.9, 0.12], [1.46, 0.14]],
      zb: [[-1.44, 0.3], [-1.3, 0.24], [-0.6, 0.2], [0.6, 0.2], [1.3, 0.23], [1.46, 0.3]],
      gh: {zr: [[-1.2, 0.83], [-1.12, 0.93], [-1.0, 1.07], [-0.85, 1.2], [-0.65, 1.285], [-0.35, 1.32], [-0.1, 1.325], [0.1, 1.312], [0.22, 1.265], [0.34, 1.13], [0.48, 0.96], [0.6, 0.83]],
        Wb: [[-1.2, 0.5], [-0.8, 0.585], [0.3, 0.59], [0.6, 0.52]], Wt: [[-1.2, 0.42], [-0.8, 0.47], [-0.1, 0.49], [0.24, 0.475], [0.6, 0.44]],
        ws: [0.2, 0.175], rw: [-0.86, -0.885], side: [0.49, -0.76, 0.45, 0.88], lean: true, pillars: [[-0.26, -0.19, 'paint'], [0.26, 0.275, 'trim']], roofGlass: [-0.62, 0.12], rgMat: 'cloth', sealMat: 'trim'},
      decals: [
        ['nose', -0.4, 0.4, 0.3, 0.52, 'paint', {off: 0.001, box: 0}],
        ['side', 0.46, 0.466, 0.24, 0.84, 'seam'], ['side', -0.36, -0.354, 0.24, 0.85, 'seam'], ['side', -0.32, -0.21, 0.74, 0.76, 'chrome', {off: 0.004}], ['side', -0.55, 0.55, 0.255, 0.27, 'chrome', {off: 0.003}],
        ['side', 1.0, 1.06, 0.62, 0.65, 'amber'], ...louvers, ['top', 0.72, 1.3, 0.42, 0.426, 'seam', {box: 0}],
        ['tail', -0.4, 0.4, 0.32, 0.326, 'seam']],
      parts: [
        // Round lamps in chrome rings standing on the front corners, the little lamps under them, the badge and its whiskers
        ['cyl', 1.24, 1.345, 0.385, 0.565, 0.57, 0.75, 'chrome', {axis: 'u'}], ['cyl', 1.33, 1.36, 0.4, 0.55, 0.585, 0.735, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 1.32, 1.385, 0.42, 0.49, 0.47, 0.54, 'amber', {axis: 'u'}],
        ['box', 1.44, 1.472, -0.05, 0.05, 0.5, 0.56, 'chrome'], ['box', 1.42, 1.462, 0.06, 0.24, 0.52, 0.54, 'chrome'],
        // Bumpers: slim chrome blades
        ['round', 1.45, 1.5, -0.42, 0.42, 0.33, 0.39, 'chrome', {rr: 0.015}], ['round', 1.36, 1.46, 0.4, 0.55, 0.33, 0.39, 'chrome', {rr: 0.015}],
        ['round', -1.485, -1.435, -0.42, 0.42, 0.33, 0.39, 'chrome', {rr: 0.015}], ['round', -1.44, -1.34, 0.4, 0.55, 0.33, 0.39, 'chrome', {rr: 0.015}],
        ['box', -1.45, -1.41, -0.13, 0.13, 0.52, 0.6, 'plate'], ['box', -1.42, -1.36, -0.06, 0.06, 0.62, 0.65, 'chrome'],
        ['round', -1.37, -1.31, 0.45, 0.535, 0.53, 0.68, 'red', {rr: 0.02}], ['round', -1.375, -1.31, 0.455, 0.53, 0.62, 0.67, 'amber', {rr: 0.015}],
        ['cyl', -1.46, -1.25, -0.3, -0.25, 0.24, 0.29, 'chrome', {axis: 'u', one: 1}],
        ['round', 0.42, 0.48, -0.76, -0.64, 0.88, 0.95, 'chrome', {rr: 0.02, one: 1}]],
      wheel: {style: 'steel', hub: '#d6d4cc'}}
  },
  roster: {tier: 1, name: 'Fiat 500', price: 5200, years: [1965, 1972]},
  family: 'Fiat 500', gen: '500 F (1965-72)',
  engine: ['Fiat 499 cc air-cooled twin', 65], maker: 'fiat', engineCost: 500,
  swaps: ['metro90', 'civic88'],
  // The vertical twin's two pistons rise together, one firing every turn: a putter, not a purr
  starter: {hz: 60, chug: 3.7, depth: 0.34, whine: 1900, whineLv: 0.07, time: 0.95, flare: 1.4},   // a lever by the handbrake works a real electric starter (the default for a twin is a motorcycle's kick)
  sound: ['sohc', {pk1: [105, 7], pk2: [290, 6], lope: 0.2, tick: 0.08, tickHz: 2700, gain: 0.8, rasp: 0.4}], esl: 'bonnie',
  // A red shield with four slanted bars, our own drawing
  badge: ['Fiat', '<rect x="8" y="9" width="24" height="22" rx="4" fill="#b8323a" stroke="#d8d8d8" stroke-width="1.8"/><path d="M13 26l2-12h3l-2 12zM18.500 26l2-12h3l-2 12zM24 26l2-12h3l-2 12z" fill="#eee8da"/>'],
  traffic: true, parked: true,
  cabin: {dash: 'metal', cluster: 'single', wheel: 'horn', wheelCol: '#e8e2d0', seat: 'bucket', seatCol: '#8a2f2a', pat: 'pleat', rear: 'bench', floor: 'rubber', hb: 'lever', console: 'none', radio: 'none', hvac: 'pull', wing: true, knob: 'ball', liner: '#d8d2c2', headrest: false, atach: true}
});
}
