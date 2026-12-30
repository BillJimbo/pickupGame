// The 1990-1998 Lamborghini Diablo (the rear-drive original): the V12 grown to 5.7 liters with fuel injection (492 PS / 485 hp at
// 7,000 rpm, 580 Nm at 5,200), a five-speed (2.31 / 1.52 / 1.12 / 0.88 / 0.68). The published 2.41 final drive leaves out the
// step gear in front of it; the 4.0 here is the two together, worked back from its published speeds in the gears (97, 148, 200,
// 255 and 325 km/h). The real gate is a dogleg (first down and left); the game has none, so it uses the ordinary H.
// Its real size: 4.46 m long, 2.04 wide, 1.105 high, 2.65 m between the axles, a 1.54 / 1.64 m track, 245/40ZR17 and
// 335/35ZR17 tires, 1,576 kg dry and about 1,680 ready to drive, 41% on the front. No ABS, no power steering at first.
// The look: the Countach's wedge with the corners rubbed smooth, side windows that dip toward the front, a long intake low
// behind each door and another on the shoulder, a slatted engine cover, two round lamps a side and four big tailpipes.
// (gearLoss: the share of its pull left after the long way to the wheels. That and the weight, now with a driver and fuel as
// road testers ran it, are set to published tests: 0-60 in 4.4 s, the quarter in 12.6 at 119 mph)
{
const zr = [[-1.45, 0.94], [-1.1, 0.985], [-0.75, 1.045], [-0.4, 1.09], [-0.1, 1.105], [0.12, 1.095], [0.32, 1.035], [0.6, 0.935], [0.9, 0.825], [1.12, 0.745]];
const louvers = Array.from({length: 7}, (_, i) => { const u = -0.6 - i * 0.12; return ['box', u - 0.06, u, -0.4, 0.4, loftAt(zr, u) - 0.004, loftAt(zr, u) + 0.014, 'trim']; });
defineLoft('diablo91', {
  car: {
    short: 'Diablo', year: 1991, drive: 'rear', mid: true, mass: 1800, gearLoss: 0.9, r: 0.333, fd: 4.0, gears: [2.31, 1.52, 1.12, 0.88, 0.68], rev: 2.12,
    hp: 485, hpRpm: 7000, peakTq: 580, tqPeak: 5200, idle: 950, redline: 7500, gaugeMax: 9000, wb: 2.65, front: 0.41, cyl: 12, inertia: 5.5,
    grip: [1.04, 1.04], eyeH: 0.96, paint: '#5b2a86', lowFrac: 0.7, cgH: 0.44, tank: 100, dragMul: 0.59,
    engine: '5.7 V12, 48 valves: 485 hp at 7,000 rpm, 580 Nm at 5,200 rpm', note: 'Two hundred and two miles an hour, and nothing on board to save you from it',
    blurb: 'A 1991 Lamborghini Diablo: the first Lamborghini past 200 mph. The doors still go up, the V12 still sits behind your ears, and the clutch is still a leg workout.',
    dims: {len: 4.46, wid: 2.04, hgt: 1.105},
    shape: {track: 0.795, tw: 0.145, hub: '#c4c6c9', axles: [-1.325, 1.325]},
    ix: {dash: '#1a1a1b', trim: '#28282a', hoodY: 0.68, popups: true, wheel: 4, cluster: 'box', mid: true, wrap: true},
    smooth: {
      W: 1.02, nose: [1.85, 2.3, 2.7], tail: [-1.95, -2.16, 4], arch: [[0.385, 0.328], [0.362, 0.325]], bulge: 0.05, rb: 0.08,
      wv: [[-2.16, 0.94], [-1.75, 1], [-0.98, 1], [-0.6, 0.95], [0.1, 0.92], [0.7, 0.93], [1.0, 0.955], [1.65, 0.95], [2.3, 0.88]],
      zs: [[-2.16, 0.86], [-2.11, 0.915], [-1.6, 0.93], [-1.1, 0.92], [-0.6, 0.885], [0.0, 0.83], [0.6, 0.785], [1.0, 0.745], [1.35, 0.69], [1.7, 0.61], [1.95, 0.54], [2.18, 0.465], [2.3, 0.39]],
      cr: [[-2.1, 0], [1.0, 0], [1.25, 0.01], [2.1, 0.01], [2.3, 0]], rt: [[-2.16, 0.07], [0.8, 0.06], [1.3, 0.09], [2.3, 0.09]],
      zb: [[-2.16, 0.46], [-2.1, 0.3], [-1.75, 0.17], [1.75, 0.14], [2.15, 0.15], [2.3, 0.22]],
      gh: {zr, Wb: [[-1.45, 0.56], [-0.8, 0.7], [-0.3, 0.79], [0.4, 0.8], [1.12, 0.72]], Wt: [[-1.45, 0.48], [-0.7, 0.53], [0.0, 0.57], [0.4, 0.58], [1.12, 0.6]],
        ws: [0.16, 0.13], rw: [-0.5, -0.53], side: [1.0, -0.6, 0.45, 0.87], lean: true, pillars: [[-0.3, -0.255, 'trim']]},
      popups: {u: [1.5, 1.84], vIn: 0.4, front: 1.82, rise: 0.15, vMid: 0.62, lenses: 2},
      decals: [
        ['nose', -0.45, 0.45, 0.24, 0.385, 'paint', {off: 0.001, box: 0}],
        ['nose', -0.34, 0.34, 0.17, 0.25, 'trim', {off: 0.003}], ['nose', 0.44, 0.86, 0.17, 0.29, 'trim'], ['nose', 0.5, 0.72, 0.33, 0.385, 'clear'], ['nose', 0.72, 0.88, 0.33, 0.385, 'amber'], ['nose', -0.025, 0.025, 0.31, 0.36, 'yellow', {off: 0.005, box: 'am'}],
        ['side', 1.76, 1.84, 0.4, 0.435, 'amber'], ['side', -2.0, -1.9, 0.5, 0.535, 'red'],
        // The long intake low behind the door, its groove running forward, the one on the shoulder
        ['side', -0.9, -0.5, 0.24, 0.48, 'trim'], ['side', -0.5, 0.5, 0.3, 0.36, 'trim'], ['side', -0.92, -0.62, 0.72, 0.84, 'trim'],
        ['side', 0.86, 0.868, 0.24, 0.75, 'seam'], ['side', -0.5, -0.492, 0.36, 0.86, 'seam'], ['side', -0.38, -0.28, 0.72, 0.745, 'trim'],
        ['top', 1.06, 1.13, -0.66, 0.66, 'trim'], ['top', 1.28, 1.48, 0.1, 0.34, 'trim'],
        ['tail', -0.92, 0.92, 0.6, 0.83, 'trim'], ['tail', -0.8, 0.8, 0.47, 0.5, 'trim']],
      parts: [
        ...louvers,
        ['round', 1.88, 2.22, -0.7, 0.7, 0.11, 0.16, 'trim', {rr: 0.015}], ['round', -0.86, 0.86, 0.84, 0.95, 0.13, 0.22, 'paint', {rr: 0.03}],
        ['round', 0.74, 0.9, 0.88, 1.07, 0.84, 0.94, 'paint', {rr: 0.035}], ['box', 0.79, 0.86, 0.78, 0.9, 0.81, 0.86, 'trim'],
        ['cyl', -2.175, -2.12, 0.42, 0.58, 0.635, 0.795, 'red', {axis: 'u'}], ['cyl', -2.17, -2.11, 0.64, 0.8, 0.635, 0.795, 'red', {axis: 'u'}], ['cyl', -2.18, -2.14, 0.47, 0.53, 0.685, 0.745, 'amber', {axis: 'u'}],
        ['box', -2.175, -2.14, -0.17, 0.17, 0.66, 0.76, 'plate'],
        ['round', -2.15, -1.9, -0.8, 0.8, 0.2, 0.46, 'trim', {rr: 0.03}],
        ['cyl', -2.21, -2.0, 0.08, 0.18, 0.31, 0.41, 'chrome', {axis: 'u'}], ['cyl', -2.21, -2.0, 0.2, 0.3, 0.31, 0.41, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c4c6c9'}}
  },
  roster: {tier: 3, name: 'Lamborghini Diablo', price: 160000, years: [1990, 1998]},
  family: 'Lamborghini Diablo', gen: '1990-98',
  engine: ['Lamborghini 5.7 V12, 48 valves', 305], maker: 'lamborghini', engineCost: 45000,
  swaps: ['countach85', 'viper96', 'ls1'], swapInto: ['countach85'],
  sound: ['vtec', {pk1: [140, 7], pk2: [440, 8], lope: 0.03, rasp: 1.3, noise: [0.06, 0.28], gain: 1.2, drive: 3, wet: 0.25, sub: 0.2}], esl: 'v12',
  cabin: {seat: 'sport', seatCol: '#1e1e20', ins: '#2a2a2c', pat: 'plain', rear: 'wall', wheel: 'four', win: 'power', radio: 'cass', console: 'high', knob: 'ball'}
});
}
