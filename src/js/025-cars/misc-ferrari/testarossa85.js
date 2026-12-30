// The 1984-1991 Ferrari Testarossa: the 4.9 48-valve flat twelve behind the seats (390 PS / 385 hp at 6,300 rpm, 490 Nm at 4,500)
// with its five-speed underneath it (3.139 / 2.014 / 1.526 / 1.167 / 0.875, 3.214 final). The real gate is a dogleg (first down
// and left); the game has none, so it uses the ordinary H.
// Its real size: 4.485 m long, 1.976 wide, 1.130 high, 2.55 m between the axles, a 1.518 / 1.660 m track, 225/50VR16 and
// 255/50VR16 tires, 1,506 kg dry and about 1,660 ready to drive, 40% on the front.
// The look: a slim nose that widens all the way to the tail, five strakes over the scoop in each door, flying buttresses
// beside a flat slatted deck, black slats right across the tail hiding the lamps, and one mirror high on the pillar.
// (gearLoss: the share of its pull left after the long way to the wheels. That and the weight, now with a driver and fuel as
// road testers ran it, are set to published tests: 0-60 in 4.8-5.3 s, the quarter in 13.3 at 104-107 mph)
{
const zr = [[-1.0, 0.93], [-0.8, 0.99], [-0.6, 1.055], [-0.4, 1.105], [-0.15, 1.13], [0.05, 1.125], [0.25, 1.09], [0.5, 0.985], [0.8, 0.855], [1.05, 0.76]];
const slats = Array.from({length: 6}, (_, i) => ['box', -1.12 - i * 0.12, -1.06 - i * 0.12, -0.5, 0.5, 0.925, 0.94, 'trim']);
const strakes = [0.34, 0.415, 0.49, 0.565, 0.64].map(z => ['round', -0.82, 0.62, 0.9, 0.972, z, z + 0.018, 'paint', {rr: 0.008}]);
const grille = [0.545, 0.6, 0.655, 0.71, 0.765].map(z => ['box', -2.186, -2.165, -0.86, 0.86, z, z + 0.018, 'trim']);
defineLoft('testarossa85', {
  car: {
    short: 'Testarossa', year: 1985, drive: 'rear', mid: true, mass: 1760, gearLoss: 0.9, r: 0.331, fd: 3.214, gears: [3.139, 2.014, 1.526, 1.167, 0.875], rev: 2.532,
    hp: 385, hpRpm: 6300, peakTq: 490, tqPeak: 4500, idle: 950, redline: 6800, gaugeMax: 10000, wb: 2.55, front: 0.4, cyl: 12, inertia: 5.5,
    grip: [1.015, 1.015], eyeH: 0.98, paint: '#bf1a1e', lowFrac: 0.72, cgH: 0.46, tank: 115, dragMul: 0.64,
    engine: '4.9 flat twelve, 48 valves: 385 hp at 6,300 rpm, 490 Nm at 4,500 rpm', note: 'Long, low and as wide as a truck at the back. The grand tourer of the supercars',
    blurb: 'A 1985 Ferrari Testarossa: twelve cylinders lying flat behind you, cheese-grater doors, one mirror halfway up the windshield pillar. Pastel jacket not included.',
    dims: {len: 4.485, wid: 1.976, hgt: 1.13},
    shape: {track: 0.795, tw: 0.12, hub: '#c9cbcc', axles: [-1.275, 1.275]},
    ix: {dash: '#1d1c1b', trim: '#2c2a28', hoodY: 0.675, popups: true, wheel: 3, cluster: 'pod', mid: true},
    smooth: {
      W: 0.988, nose: [2.0, 2.3, 3.2], tail: [-2.02, -2.17, 5], arch: [[0.39, 0.327], [0.36, 0.325]], bulge: 0.03, rb: 0.06,
      wv: [[-2.17, 0.97], [-1.7, 1], [-0.95, 1], [-0.6, 0.965], [0.0, 0.93], [0.6, 0.91], [0.95, 0.925], [1.6, 0.92], [2.3, 0.88]],
      zs: [[-2.17, 0.88], [-2.12, 0.905], [-1.6, 0.92], [-1.1, 0.915], [-0.6, 0.88], [0.0, 0.845], [0.7, 0.815], [1.0, 0.775], [1.3, 0.72], [1.65, 0.645], [1.95, 0.57], [2.15, 0.505], [2.3, 0.44]],
      cr: [[-2.1, 0], [1.0, 0], [1.2, 0.01], [2.1, 0.01], [2.3, 0]], rt: [[-2.17, 0.05], [0.9, 0.05], [1.3, 0.07], [2.3, 0.06]],
      zb: [[-2.17, 0.36], [-2.1, 0.25], [-1.7, 0.16], [1.75, 0.14], [2.2, 0.17], [2.3, 0.24]],
      gh: {zr, Wb: [[-1.0, 0.66], [-0.4, 0.76], [0.4, 0.77], [1.05, 0.7]], Wt: [[-1.0, 0.56], [-0.4, 0.6], [0.2, 0.61], [1.05, 0.58]],
        ws: [0.2, 0.17], rw: [-0.58, -0.61], side: [0.96, -0.5, 0.3, 0.88], lean: true, pillars: [[-0.3, -0.255, 'trim']]},
      popups: {u: [1.52, 1.84], vIn: 0.42, front: 1.82, rise: 0.145, vMid: 0.6, lenses: 2},
      decals: [
        ['nose', -0.5, 0.5, 0.25, 0.43, 'paint', {off: 0.001, box: 0}],
        ['nose', -0.5, 0.5, 0.32, 0.41, 'trim', {off: 0.003}], ['nose', 0.5, 0.78, 0.33, 0.4, 'clear'], ['nose', 0.78, 0.94, 0.33, 0.4, 'amber'], ['nose', -0.5, 0.5, 0.2, 0.27, 'trim', {off: 0.003}], ['nose', -0.025, 0.025, 0.34, 0.39, 'chrome', {off: 0.006}],
        ['side', 1.86, 1.96, 0.36, 0.4, 'amber'], ['side', -1.92, -1.82, 0.44, 0.48, 'red'],
        ['side', -0.82, 0.62, 0.335, 0.66, 'trim'], ['side', 0.68, 0.688, 0.2, 0.8, 'seam'], ['side', -0.6, -0.592, 0.66, 0.86, 'seam'], ['side', -0.52, -0.4, 0.72, 0.745, 'trim'],
        ['top', 1.0, 1.08, -0.64, 0.64, 'trim'], ['top', 1.2, 1.5, -0.3, 0.3, 'seam', {box: 0, off: 0.002}], ['top', 1.206, 1.494, -0.294, 0.294, 'paint', {box: 0, off: 0.004}],
        ['top', -1.78, -1.04, -0.52, 0.52, 'trim'],
        ['tail', -0.93, 0.93, 0.53, 0.8, 'trim'], ['tail', 0.45, 0.86, 0.555, 0.775, 'red', {off: 0.005}], ['tail', 0.7, 0.86, 0.555, 0.775, 'amber', {off: 0.007}], ['tail', -0.9, 0.9, 0.36, 0.366, 'seam']],
      parts: [
        ...strakes, ...slats, ...grille,
        // The flying buttresses running down beside the deck
        ['round', -1.75, -0.62, 0.56, 0.7, 0.88, 0.925, 'paint', {rr: 0.03, zf: 1.05}],
        ['round', 1.95, 2.24, -0.7, 0.7, 0.115, 0.17, 'trim', {rr: 0.015}],
        // The one high mirror, on the driver's pillar
        ['round', 0.42, 0.56, -1.0, -0.8, 1.0, 1.09, 'paint', {rr: 0.03, one: 1}], ['box', 0.46, 0.52, -0.84, -0.6, 0.97, 1.05, 'paint', {one: 1}],
        ['box', -2.2, -2.17, -0.17, 0.17, 0.4, 0.5, 'plate'], ['round', -2.14, -1.9, -0.8, 0.8, 0.17, 0.31, 'trim', {rr: 0.02}],
        ['cyl', -2.2, -2.0, 0.46, 0.54, 0.22, 0.3, 'chrome', {axis: 'u'}], ['cyl', -2.2, -2.0, 0.57, 0.65, 0.22, 0.3, 'chrome', {axis: 'u'}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c9cbcc'}}
  },
  roster: {tier: 3, name: 'Ferrari Testarossa', price: 98000, years: [1984, 1991]},
  family: 'Ferrari Testarossa', gen: '1984-91',
  engine: ['Ferrari 4.9 flat twelve', 310], maker: 'ferrari', engineCost: 32000,
  swaps: ['f40', 'ls1'],
  sound: ['vtec', {pk1: [135, 7], pk2: [400, 7], lope: 0.03, rasp: 0.9, noise: [0.05, 0.25], gain: 1.1, drive: 2, wet: 0.2, sub: 0.18}], esl: 'v12',
  cabin: {seat: 'bucket', seatCol: '#b08a5a', ins: '#a07c4e', pat: 'pleat', rear: 'shelf', wheel: 'three', win: 'power', radio: 'cass', console: 'high', knob: 'ball', liner: '#cbb794'}
});
}
