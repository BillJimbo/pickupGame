// The 1994-1999 Ferrari F355 Berlinetta: the 3.5 flat-plane V8 with five valves a cylinder behind the seats (380 PS / 375 hp at
// 8,250 rpm, 363 Nm at 6,000, 8,500 redline) and an open-gate six-speed (3.07 / 2.16 / 1.61 / 1.27 / 1.03 / 0.84, 4.30 final).
// Its real size: 4.25 m long, 1.90 wide, 1.17 high, 2.45 m between the axles, a 1.514 / 1.615 m track, 225/40ZR18 and
// 265/40ZR18 tires, 1,350 kg dry and about 1,440 ready to drive, 42% on the front. ABS.
// The look: a soft one-piece nose with pop-up lamps, a deep scoop pressed into each door running to a tall intake, flying
// buttresses beside an upright rear window, a turned-up tail and four round lamps in body color. Yellow
{
const zr = [[-0.66, 1.1], [-0.55, 1.13], [-0.35, 1.16], [-0.1, 1.17], [0.1, 1.155], [0.28, 1.09], [0.5, 0.99], [0.78, 0.865], [0.98, 0.775]];
const slats = Array.from({length: 5}, (_, i) => ['box', -1.12 - i * 0.12, -1.07 - i * 0.12, -0.42, 0.42, 0.945, 0.96, 'trim']);
defineLoft('f355', {
  car: {
    short: 'F355', year: 1995, drive: 'rear', mid: true, mass: 1440, r: 0.332, fd: 4.3, gears: [3.07, 2.16, 1.61, 1.27, 1.03, 0.84], rev: 2.93, gate: 'l6',
    hp: 375, hpRpm: 8250, peakTq: 363, tqPeak: 6000, idle: 950, redline: 8500, gaugeMax: 10000, wb: 2.45, front: 0.42, cyl: 8, inertia: 3.8,
    grip: [1.09, 1.09], eyeH: 1.0, paint: '#e8bf1a', lowFrac: 0.68, cgH: 0.45, tank: 82, dragMul: 0.75,
    engine: '3.5 V8, five valves a cylinder: 375 hp at 8,250 rpm, 363 Nm at 6,000 rpm', note: 'The last third of the tach is the whole point. Take it there',
    blurb: 'A 1995 Ferrari F355 Berlinetta: a flat-plane V8 that sings to 8,500, a six-speed in a polished metal gate, and the balance to use both. Many call it the best-sounding road car ever built.',
    dims: {len: 4.25, wid: 1.9, hgt: 1.17},
    shape: {track: 0.782, tw: 0.122, hub: '#c9cbcd', axles: [-1.225, 1.225]},
    ix: {dash: '#1a1a1b', trim: '#28282a', hoodY: 0.67, popups: true, wheel: 3, cluster: 'pod', mid: true},
    smooth: {
      W: 0.95, nose: [1.65, 2.21, 2.5], tail: [-1.8, -2.04, 3.4], arch: [[0.385, 0.328], [0.368, 0.325]], bulge: 0.045, rb: 0.07,
      wv: [[-2.04, 0.96], [-1.6, 1], [-0.9, 1], [-0.55, 0.965], [0.1, 0.94], [0.65, 0.95], [0.95, 0.975], [1.5, 0.97], [2.21, 0.93]],
      zs: [[-2.04, 0.84], [-2.0, 0.915], [-1.92, 0.94], [-1.5, 0.93], [-1.0, 0.925], [-0.6, 0.895], [0.0, 0.86], [0.65, 0.835], [0.95, 0.79], [1.25, 0.735], [1.55, 0.665], [1.8, 0.595], [2.02, 0.515], [2.15, 0.45], [2.21, 0.38]],
      cr: [[-2.0, 0], [0.95, 0], [1.15, 0.012], [2.0, 0.012], [2.21, 0]], rt: [[-2.04, 0.06], [0.8, 0.06], [1.2, 0.1], [2.21, 0.1]],
      zb: [[-2.04, 0.38], [-1.98, 0.25], [-1.65, 0.16], [1.65, 0.14], [2.08, 0.15], [2.21, 0.22]],
      gh: {zr, Wb: [[-0.66, 0.74], [-0.2, 0.77], [0.4, 0.77], [0.98, 0.7]], Wt: [[-0.66, 0.57], [-0.2, 0.6], [0.2, 0.61], [0.98, 0.57]],
        ws: [0.16, 0.13], side: [0.9, -0.5, 0.35, 0.9], lean: true, pillars: [[-0.34, -0.3, 'trim']], back: {win: [0.95, 1.1], inset: 0.1}, seal: 0.03},
      popups: {u: [1.44, 1.76], vIn: 0.4, front: 1.74, rise: 0.145, vMid: 0.58, lenses: 2},
      decals: [
        ['nose', -0.45, 0.45, 0.24, 0.37, 'paint', {off: 0.001, box: 0}],
        ['nose', -0.38, 0.38, 0.17, 0.265, 'trim', {off: 0.003}], ['nose', 0.46, 0.78, 0.17, 0.265, 'trim'], ['nose', 0.46, 0.68, 0.325, 0.375, 'clear'], ['nose', 0.68, 0.84, 0.325, 0.375, 'amber'], ['nose', -0.025, 0.025, 0.31, 0.355, 'chrome', {off: 0.005}],
        ['side', 1.64, 1.72, 0.36, 0.395, 'amber'], ['side', -1.86, -1.77, 0.45, 0.485, 'red'],
        ['side', -0.78, -0.5, 0.42, 0.72, 'trim'], ['side', -0.5, 0.1, 0.52, 0.64, 'trim'], ['side', 0.1, 0.36, 0.56, 0.61, 'trim'],
        ['side', 0.7, 0.708, 0.2, 0.82, 'seam'], ['side', -0.46, -0.452, 0.2, 0.5, 'seam'], ['side', -0.46, -0.452, 0.66, 0.88, 'seam'], ['side', -0.34, -0.24, 0.76, 0.785, 'trim'],
        ['top', 0.94, 1.02, -0.64, 0.64, 'trim'], ['top', 1.1, 1.9, 0.36, 0.366, 'seam', {box: 0}], ['top', -1.72, -1.02, -0.44, 0.44, 'trim'],
        ['tail', -0.94, 0.94, 0.2, 0.42, 'trim'], ['tail', -0.92, 0.92, 0.56, 0.566, 'seam']],
      parts: [
        ...slats,
        // The flying buttresses beside the engine cover
        ['round', -1.7, -0.6, 0.5, 0.73, 0.9, 0.945, 'paint', {rr: 0.035, zf: 1.12}],
        ['round', 1.8, 2.13, -0.62, 0.62, 0.115, 0.16, 'trim', {rr: 0.015}],
        ['round', -2.06, -1.86, -0.78, 0.78, 0.935, 0.962, 'paint', {rr: 0.012}],
        ['round', 0.54, 0.7, 0.86, 1.02, 0.9, 0.99, 'paint', {rr: 0.035}], ['box', 0.57, 0.66, 0.69, 0.89, 0.815, 0.915, 'trim'],
        // Four round lamps, red outside and red with an amber ring inside, straight on the paint
        ['cyl', -2.055, -2.0, 0.36, 0.5, 0.66, 0.8, 'red', {axis: 'u'}], ['cyl', -2.035, -1.96, 0.56, 0.7, 0.66, 0.8, 'red', {axis: 'u'}],
        ['cyl', -2.066, -2.03, 0.4, 0.46, 0.7, 0.76, 'amber', {axis: 'u'}],
        ['box', -2.055, -2.02, -0.17, 0.17, 0.63, 0.73, 'plate'], ['box', -2.05, -2.02, -0.09, 0.09, 0.8, 0.825, 'chrome'],
        ['cyl', -2.07, -1.9, 0.5, 0.585, 0.24, 0.325, 'chrome', {axis: 'u'}], ['cyl', -2.07, -1.9, 0.61, 0.695, 0.24, 0.325, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c9cbcd'}}
  },
  roster: {tier: 3, name: 'Ferrari F355 Berlinetta', price: 82000, years: [1994, 1999]},
  family: 'Ferrari F355', gen: 'Berlinetta (1994-99)',
  engine: ['Ferrari 3.5 V8, 40 valves', 190], maker: 'ferrari', engineCost: 24000,
  swaps: ['f40', 'ls1'], swapInto: ['gtv1750'],
  sound: ['vtec', {pk1: [155, 6], pk2: [520, 9], lope: 0.04, rasp: 1.7, noise: [0.05, 0.28], gain: 1.1, drive: 2, wet: 0.2}], esl: 'flat8',
  safety: 'abs',
  cabin: {seat: 'sport', seatCol: '#1d1d1f', ins: '#2a2a2c', pat: 'pleat', rear: 'shelf', wheel: 'three', win: 'power', radio: 'cd', console: 'high', knob: 'alu', accent: '#8e9196'}
});
}
