// The 1967-1972 Alfa Romeo 1750 GT Veloce (the 105-series "step nose" coupe's smooth successor, drawn at Bertone): the 1,779 cc
// twin-cam four with two twin carburetors (120 hp at 5,500 rpm, 186 Nm at 2,900), a five-speed when most cars had four (3.30 /
// 1.99 / 1.35 / 1.00 / 0.79, 4.30 final), and four disc brakes.
// Its real size: 4.08 m long, 1.58 wide, 1.315 high, 2.35 m between the axles, a 1.324 / 1.274 m track, 165HR14 tires, 1,040 kg
// with 55% on the front.
// The look: quad round lamps on a black grille with a slim chrome bar, a shield in the middle over split chrome bumpers, a
// thin-pillared glasshouse, a crease down the flank and a cut-off tail with small upright lamps.
{
defineLoft('gtv1750', {
  car: {
    fuel: 'carb',
    short: '1750 GTV', year: 1969, drive: 'rear', mass: 1040, r: 0.303, fd: 4.3, gears: [3.3, 1.99, 1.35, 1.0, 0.79], rev: 3.01,
    hp: 120, hpRpm: 5500, peakTq: 186, tqPeak: 2900, idle: 850, redline: 6200, gaugeMax: 8000, wb: 2.35, front: 0.55, cyl: 4, inertia: 3.6,
    curve: [[0, 0], [600, 95], [1500, 150], [2200, 178], [2900, 186], [4000, 178], [5000, 164], [5500, 155], [6200, 132], [7000, 70]],
    grip: [0.89, 0.89], eyeH: 1.1, eyeHor: 0.45, paint: '#c98a1e', cgH: 0.5, tank: 46, dragMul: 1.11,
    engine: '1.8 twin-cam four, two twin carburetors: 120 hp at 5,500 rpm, 186 Nm at 2,900 rpm', note: 'Light, balanced and always talking to you. The one to learn heel-and-toe in',
    blurb: 'A 1969 Alfa Romeo 1750 GTV: a twin-cam four, five speeds and four disc brakes, back when that was race car stuff. It leans, it sings, and it makes every road feel shorter.',
    dims: {len: 4.08, wid: 1.58, hgt: 1.315},
    shape: {track: 0.65, tw: 0.0825, hub: '#c6c4bc', axles: [-1.175, 1.175]},
    ix: {dash: '#1c1a18', trim: '#2a2724', hoodY: 0.64, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.79, nose: [1.55, 1.985, 3.2], tail: [-1.7, -1.99, 3.4], arch: [0.345, 0.303], bulge: 0.05, rb: 0.06,
      wv: [[-1.99, 0.95], [-1.4, 0.985], [-0.5, 1], [0.6, 1], [1.5, 0.99], [1.985, 0.95]],
      zs: [[-1.99, 0.72], [-1.95, 0.79], [-1.85, 0.83], [-1.4, 0.865], [-0.8, 0.875], [0.0, 0.865], [0.7, 0.86], [0.95, 0.85], [1.3, 0.825], [1.65, 0.79], [1.88, 0.755], [1.985, 0.68]],
      cr: [[-1.95, 0], [-1.6, 0.015], [0.75, 0.0], [0.95, 0.03], [1.7, 0.03], [1.985, 0]], rt: [[-1.99, 0.07], [0.7, 0.06], [1.2, 0.09], [1.985, 0.1]],
      zb: [[-1.99, 0.36], [-1.9, 0.27], [-1.5, 0.21], [1.5, 0.2], [1.88, 0.25], [1.985, 0.34]],
      gh: {zr: [[-1.52, 0.86], [-1.35, 0.94], [-1.1, 1.07], [-0.85, 1.19], [-0.6, 1.275], [-0.3, 1.313], [-0.05, 1.315], [0.12, 1.29], [0.3, 1.19], [0.55, 1.03], [0.78, 0.88], [0.86, 0.84]],
        Wb: [[-1.52, 0.55], [-1.1, 0.66], [-0.5, 0.71], [0.4, 0.71], [0.86, 0.64]], Wt: [[-1.52, 0.48], [-1.0, 0.54], [-0.3, 0.57], [0.1, 0.56], [0.86, 0.54]],
        ws: [0.1, 0.075], rw: [-0.72, -0.745], side: [0.76, -1.0, 0.75, 0.89], lean: true, pillars: [[-0.42, -0.385, 'trim'], [0.42, 0.435, 'trim']]},
      decals: [
        ['nose', -0.5, 0.5, 0.36, 0.68, 'paint', {off: 0.001, box: 0}],
        ['nose', -0.74, 0.74, 0.52, 0.675, 'trim', {off: 0.003}], ['nose', -0.72, 0.72, 0.592, 0.606, 'chrome', {off: 0.006}], ['nose', -0.45, 0.45, 0.27, 0.35, 'trim'], ['nose', 0.52, 0.72, 0.385, 0.43, 'amber', {off: 0.005}],
        ['side', 1.6, 1.68, 0.56, 0.59, 'amber'], ['side', 0.68, 0.687, 0.25, 0.85, 'seam'], ['side', -0.44, -0.433, 0.25, 0.86, 'seam'], ['side', -0.38, -0.24, 0.74, 0.76, 'chrome', {off: 0.004}],
        ['side', -1.7, 1.6, 0.655, 0.661, 'seam', {box: 0}], ['side', -0.8, 0.8, 0.255, 0.275, 'chrome', {off: 0.003}],
        ['top', 0.8, 0.88, -0.6, 0.6, 'trim'], ['top', 0.9, 1.82, 0.6, 0.606, 'seam'], ['top', -1.86, -1.5, 0.55, 0.556, 'seam'],
        ['tail', 0.48, 0.72, 0.56, 0.7, 'red'], ['tail', 0.6, 0.72, 0.56, 0.7, 'amber', {off: 0.006}], ['tail', 0.48, 0.6, 0.56, 0.6, 'clear', {off: 0.006}]],
      parts: [
        ['cyl', 1.93, 1.975, 0.5, 0.66, 0.515, 0.675, 'chrome', {axis: 'u', box: 0}], ['cyl', 1.94, 1.982, 0.51, 0.65, 0.525, 0.665, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 1.97, 2.0, 0.31, 0.45, 0.525, 0.665, 'chrome', {axis: 'u', box: 0}], ['cyl', 1.975, 2.007, 0.32, 0.44, 0.535, 0.655, 'clear', {axis: 'u'}],
        // The shield: a tapering chrome grille of our own in the middle
        ['box', 1.97, 2.008, -0.09, 0.09, 0.54, 0.69, 'chrome'], ['box', 1.97, 2.012, -0.06, 0.06, 0.47, 0.67, 'trim'],
        // Split chrome bumpers
        ['round', 1.97, 2.03, 0.1, 0.62, 0.4, 0.47, 'chrome', {rr: 0.02}], ['round', 1.76, 1.99, 0.58, 0.78, 0.4, 0.47, 'chrome', {rr: 0.02}],
        ['round', -2.045, -1.985, -0.6, 0.6, 0.42, 0.49, 'chrome', {rr: 0.02}], ['round', -2.0, -1.78, 0.58, 0.78, 0.42, 0.49, 'chrome', {rr: 0.02}],
        ['box', -2.02, -1.975, -0.23, 0.23, 0.53, 0.64, 'plate'], ['box', -2.01, -1.97, -0.05, 0.05, 0.67, 0.7, 'chrome'],
        ['cyl', -2.06, -1.85, 0.3, 0.35, 0.24, 0.29, 'chrome', {axis: 'u', one: 1}], ['round', 0.56, 0.64, -0.88, -0.77, 0.9, 0.98, 'chrome', {rr: 0.025, one: 1}]],
      wheel: {style: 'steel', hub: '#c6c4bc'}}
  },
  roster: {tier: 2, name: 'Alfa Romeo 1750 GTV', price: 34000, years: [1967, 1972]},
  family: 'Alfa Romeo GTV', gen: '1750 GT Veloce',
  engine: ['Alfa Romeo 1.8 twin-cam four', 135], maker: 'fiat', engineCost: 3800,
  swaps: ['integrale92', 's2000', 'miata90'], swapInto: ['fiat500'],
  sound: ['twincam', {pk1: [140, 6], pk2: [420, 6], rasp: 1.0, lope: 0.1, noise: [0.05, 0.27], tick: 0.035, gain: 0.95}], esl: '22r',
  // A round badge halved: a green field with a white cross, a red one with a clover leaf. Our own drawing
  badge: ['Alfa Romeo', '<circle cx="20" cy="20" r="13.500" fill="#eee8da" stroke="#2a3f74" stroke-width="3"/><path d="M20 8.500v23a11.500 11.500 0 0 1 0-23z" fill="#b8323a"/><g fill="#3f7d4c"><circle cx="25" cy="17" r="2.500"/><circle cx="28" cy="20" r="2.500"/><circle cx="25" cy="23" r="2.500"/><circle cx="22.800" cy="20" r="2.500"/></g><path d="M13.500 13v14" stroke="#eee8da" stroke-width="2.400"/>'],
  traffic: true, parked: true,
  cabin: {dash: 'padded', cluster: 'pod', wheel: 'wood', seat: 'bucket', seatCol: '#1f1d1c', pat: 'pleat', rear: 'plus2', console: 'short', knob: 'ball', accent: '#6b4a2a', wing: true}
});
}
