// The 1985-1988 Lamborghini Countach LP5000 Quattrovalvole: the 5.2 four-cam, 48-valve V12 on six downdraft carburetors (455 hp
// at 7,000 rpm, 500 Nm at 5,200), mounted lengthways with the gearbox ahead of it between the seats: a five-speed (2.232 /
// 1.625 / 1.088 / 0.858 / 0.707, 4.09 final). The real gate is a dogleg (first down and left); the game has none, so it uses the H.
// Its real size: 4.14 m long, 2.00 wide, 1.07 high, 2.50 m between the axles, a 1.536 / 1.606 m track, 225/50VR15 and the
// huge 345/35VR15 tires, 1,490 kg dry and about
// 1,590 ready to drive, 42% of it on the front.
// The look: one straight line from the nose to the roof, flares over the wheels, the NACA duct cut into each door, the
// air boxes standing on the shoulders, three-color tail lamps in slanted frames, and the V-shaped wing.
// (gearLoss: the share of its pull left after the long way to the wheels. That and the weight, now with a driver and fuel as
// road testers ran it, are set to published tests: 0-60 in about 4.7 s, the quarter in 12.9 at 110 mph)
{
const zr = [[-1.3, 0.93], [-0.95, 0.985], [-0.6, 1.035], [-0.3, 1.062], [-0.05, 1.07], [0.12, 1.06], [0.3, 1.0], [0.6, 0.895], [0.85, 0.81], [1.0, 0.76]];
defineLoft('countach85', {
  car: {
    fuel: 'carb',
    short: 'Countach', year: 1985, drive: 'rear', mid: true, mass: 1700, gearLoss: 0.88, r: 0.311, fd: 4.09, gears: [2.232, 1.625, 1.088, 0.858, 0.707], rev: 1.96,
    hp: 455, hpRpm: 7000, peakTq: 500, tqPeak: 5200, idle: 950, redline: 7500, gaugeMax: 9000, wb: 2.5, front: 0.42, cyl: 12, inertia: 5,
    grip: [1.03, 1.03], eyeH: 0.92, paint: '#ece9e2', lowFrac: 0.68, cgH: 0.44, tank: 120, dragMul: 0.84,
    engine: '5.2 V12, 48 valves, six carburetors: 455 hp at 7,000 rpm, 500 Nm at 5,200 rpm', note: 'Heavy clutch, heavy steering, no rear view at all. Worth it',
    blurb: 'A 1985 Lamborghini Countach LP5000 QV: the poster on every bedroom wall. A twelve-cylinder engine behind your head, doors that open upward, and tires as wide as a sofa cushion.',
    dims: {len: 4.14, wid: 2.0, hgt: 1.07},
    shape: {track: 0.786, tw: 0.14, hub: '#c9c6ba', axles: [-1.25, 1.25]},
    ix: {dash: '#1b1a19', trim: '#2a2826', hoodY: 0.68, popups: true, wheel: 3, cluster: 'box', mid: true},
    smooth: {
      W: 1.0, nose: [1.95, 2.15, 3.2], tail: [-1.86, -1.99, 5], arch: [[0.375, 0.315], [0.345, 0.305]], bulge: 0.045, rb: 0.07,
      wv: [[-1.99, 0.9], [-1.78, 0.93], [-1.68, 1], [-0.86, 1], [-0.74, 0.92], [0.76, 0.9], [0.86, 0.955], [1.64, 0.955], [1.76, 0.88], [2.15, 0.8]],
      zs: [[-1.99, 0.84], [-1.94, 0.865], [-1.4, 0.885], [-0.7, 0.88], [-0.2, 0.85], [0.6, 0.8], [0.95, 0.76], [1.25, 0.695], [1.6, 0.605], [1.9, 0.515], [2.15, 0.43]],
      cr: [[-1.9, 0], [0.9, 0], [1.1, 0.006], [2.0, 0.006], [2.15, 0]], rt: [[-1.99, 0.03], [2.15, 0.035]],
      zb: [[-1.99, 0.44], [-1.9, 0.28], [-1.65, 0.17], [1.7, 0.14], [2.05, 0.17], [2.15, 0.24]],
      gh: {zr, Wb: [[-1.3, 0.5], [-0.7, 0.68], [-0.2, 0.78], [0.4, 0.78], [1.0, 0.72]], Wt: [[-1.3, 0.42], [-0.6, 0.47], [0.0, 0.52], [0.4, 0.55], [1.0, 0.6]],
        ws: [0.12, 0.09], rw: [-0.42, -0.45], side: [0.92, -0.56, 0.45, 0.86], lean: true, pillars: [[0.44, 0.465, 'trim'], [-0.3, -0.26, 'paint']]},
      popups: {u: [1.36, 1.68], vIn: 0.36, front: 1.66, rise: 0.14, vMid: 0.56, lenses: 2},
      decals: [
        ['nose', -0.5, 0.5, 0.25, 0.42, 'paint', {off: 0.001, box: 0}],
        ['nose', -0.75, 0.75, 0.33, 0.4, 'trim', {off: 0.003}], ['nose', 0.44, 0.74, 0.335, 0.395, 'clear', {off: 0.005}], ['nose', 0.6, 0.74, 0.335, 0.395, 'amber', {off: 0.007}], ['nose', -0.03, 0.03, 0.34, 0.39, 'yellow', {off: 0.006, box: 'am'}],
        ['side', 1.78, 1.88, 0.4, 0.44, 'amber'], ['side', -1.86, -1.78, 0.56, 0.6, 'red'],
        ['side', -0.52, 0.3, 0.5, 0.62, 'trim'], ['side', 0.3, 0.46, 0.53, 0.59, 'trim'],
        ['side', 0.72, 0.728, 0.24, 0.78, 'seam'], ['side', -0.56, -0.552, 0.24, 0.86, 'seam'], ['side', -0.7, 0.72, 0.235, 0.243, 'seam'], ['side', 0.7, 0.76, 0.42, 0.6, 'trim'],
        ['top', 0.96, 1.03, -0.62, 0.62, 'trim'], ['top', 1.08, 1.3, 0.12, 0.42, 'trim'], ['top', 1.36, 1.364, -0.3, 0.3, 'seam', {box: 0}],
        ['top', -1.8, -1.32, -0.42, 0.42, 'trim'],
        ['tail', -0.82, 0.82, 0.55, 0.77, 'trim'], ['tail', 0.42, 0.54, 0.585, 0.735, 'clear', {off: 0.006}], ['tail', 0.54, 0.66, 0.585, 0.735, 'red', {off: 0.006}], ['tail', 0.66, 0.8, 0.585, 0.735, 'amber', {off: 0.006}], ['tail', 0.3, 0.8, 0.46, 0.5, 'trim']],
      parts: [
        ['round', 1.78, 2.1, -0.7, 0.7, 0.11, 0.17, 'trim', {rr: 0.02}],
        // The air boxes on the shoulders, black mouths to the front
        ['round', -1.12, -0.6, 0.62, 0.86, 0.84, 0.99, 'paint', {rr: 0.03, zf: 1.0}], ['box', -0.605, -0.59, 0.65, 0.83, 0.88, 0.98, 'trim'], ['box', -1.02, -0.68, 0.858, 0.866, 0.89, 0.965, 'trim'],
        // The flares' lips over the wheels
        ['round', -1.62, -0.88, 0.94, 1.0, 0.665, 0.7, 'paint', {rr: 0.014}], ['round', 0.9, 1.6, 0.9, 0.96, 0.675, 0.705, 'paint', {rr: 0.014}],
        ['round', 0.62, 0.74, 0.86, 1.02, 0.84, 0.93, 'paint', {rr: 0.03}], ['box', 0.66, 0.71, 0.74, 0.88, 0.82, 0.86, 'trim'],
        // The wing: a plank each side swept back from the middle, on two struts
        ['round', -1.78, -1.68, 0.3, 0.35, 0.86, 1.02, 'paint', {rr: 0.012}], ['round', -1.9, -1.64, -0.4, 0.4, 1.015, 1.045, 'paint', {rr: 0.012}], ['round', -1.96, -1.7, 0.4, 0.68, 1.015, 1.045, 'paint', {rr: 0.012}], ['round', -2.02, -1.77, 0.68, 0.9, 1.015, 1.045, 'paint', {rr: 0.012}],
        ['box', -2.0, -1.97, -0.17, 0.17, 0.6, 0.71, 'plate'], ['cyl', -2.02, -1.85, 0.16, 0.24, 0.26, 0.34, 'chrome', {axis: 'u'}], ['cyl', -2.02, -1.85, 0.27, 0.35, 0.26, 0.34, 'chrome', {axis: 'u'}], ['round', -1.96, -1.7, -0.6, 0.6, 0.2, 0.44, 'trim', {rr: 0.03}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c9c6ba'}}
  },
  roster: {tier: 3, name: 'Lamborghini Countach LP5000 QV', price: 240000, years: [1985, 1988]},
  family: 'Lamborghini Countach', gen: 'LP5000 QV (1985-88)',
  engine: ['Lamborghini 5.2 V12, 48 valves', 300], maker: 'lamborghini', engineCost: 60000,
  swaps: ['ls1', 'viper96'],
  sound: ['vtec', {pk1: [150, 6], pk2: [460, 8], lope: 0.05, rasp: 1.3, noise: [0.06, 0.28], gain: 1.15, drive: 3, wet: 0.25, sub: 0.15}], esl: 'v12',
  // A gold shield with a pair of horns: our own bull, seen from the front
  badge: ['Lamborghini', '<path d="M8 7h24v13c0 7-7 11-12 14C15 31 8 27 8 20z" fill="#161616" stroke="#d9a420" stroke-width="1.8"/><path d="M12 12c0 5 3 7 5 7h6c2 0 5-2 5-7-1 3-3 4-5 4h-6c-2 0-4-1-5-4z" fill="#d9a420"/><path d="M16.5 19h7l-1.5 8h-4z" fill="#d9a420"/>'],
  cabin: {seat: 'sport', seatCol: '#b9a98a', ins: '#a89877', pat: 'pleat', rear: 'wall', wheel: 'three', win: 'crank', radio: 'cass', console: 'high', knob: 'ball', liner: '#2a2826'}
});
}
