// The 1977 Pontiac Firebird Trans Am with the T/A 6.6 (the W72 400): net horsepower and tight emissions by now, 200 hp at 3,600 rpm and
// 441 Nm at 2,400 through one four-barrel, a Borg-Warner Super T-10 four-speed and a 3.23 axle, about 1,740 kg, but on the best
// handling package in Detroit (Car and Driver measured 0.80 g on the skidpad in 1977).
// Its real size: 4.999 m long, 1.854 wide, 1.252 high, 2.746 m between the axles, a 1.555 / 1.532 m track, GR70-15 radials.
// The look: a pointed body-color nose with two shallow grilles and four rectangular lamps, the shaker scoop, black paint with gold
// pinstripes and gold cast wheels, lift-out roof panels, vents behind the front wheels, spats ahead of all four, the wraparound rear
// window and a spoiler running round the tail. The gold on the hood is a stack of chevrons of our own, not the real car's bird.
{
const GOLD = '#c09a3e';
defineLoft('transam77', {
  car: {
    fuel: 'carb',
    short: 'Trans Am', year: 1977, drive: 'rear', mass: 1740, r: 0.343, fd: 3.23, gears: [2.43, 1.61, 1.23, 1.0], rev: 2.35, gate: 'p4',
    hp: 200, hpRpm: 3600, peakTq: 441, tqPeak: 2400, idle: 700, redline: 5000, gaugeMax: 8000, wb: 2.746, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.928, 0.928], eyeH: 1.02, eyeHor: 0.45, paint: '#17171a', lowFrac: 0.78, idleTq: 0.35, cgH: 0.5, dragMul: 1.0,
    engine: '400 V8 (T/A 6.6), one four-barrel: 200 hp at 3,600 rpm, 441 Nm at 2,400 rpm (net)', note: 'Not as fast as it looks. Turns far better than you expect. East bound and down',
    blurb: 'A 1977 Pontiac Trans Am in black and gold with the T/A 6.6 and lift-out roof panels. It won\'t outrun much, but nobody has ever looked at one and asked about the horsepower.',
    dims: {len: 4.999, wid: 1.854, hgt: 1.252}, cols: {dy: GOLD, wd: GOLD},
    shape: {track: 0.77, tw: 0.11, hub: GOLD, axles: [-1.373, 1.373]},
    ix: {dash: '#171615', trim: '#24211e', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.927, nose: [1.75, 2.42, 2.9], tail: [-2.2, -2.5, 3.6], arch: [[0.395, 0.355], [0.395, 0.355]], rt: 0.08, rb: 0.08, bulge: 0.05,
      wv: [[-2.5, 0.95], [-1.95, 0.99], [-1.37, 1], [-0.75, 0.97], [0.6, 0.97], [1.37, 1], [2.42, 0.97]],
      zs: [[-2.5, 0.77], [-2.46, 0.84], [-2.2, 0.865], [-1.45, 0.89], [-1.05, 0.875], [-0.6, 0.835], [0.3, 0.82], [0.75, 0.815], [1.4, 0.8], [1.9, 0.75], [2.25, 0.68], [2.42, 0.59]],
      cr: [[-2.5, 0], [-2.35, -0.005], [-1.8, -0.01], [0.72, 0], [0.95, 0.025], [2.0, 0.02], [2.42, 0]],
      zb: [[-2.5, 0.35], [-2.3, 0.28], [-1.9, 0.2], [1.85, 0.19], [2.2, 0.2], [2.42, 0.24]],
      gh: {
        zr: [[-1.9, 0.86], [-1.72, 0.92], [-1.45, 1.03], [-1.2, 1.125], [-0.98, 1.195], [-0.72, 1.238], [-0.4, 1.252], [-0.12, 1.247], [0.02, 1.215], [0.22, 1.095], [0.46, 0.945], [0.66, 0.83], [0.74, 0.79]],
        Wb: [[-1.9, 0.66], [-1.4, 0.76], [0.35, 0.775], [0.74, 0.7]], Wt: [[-1.9, 0.56], [-1.0, 0.62], [0.0, 0.62], [0.74, 0.57]],
        ws: [-0.02, -0.05], rw: [-0.86, -0.89], side: [0.64, -0.92, 0.55, 0.86], lean: true, pillars: [], roofGlass: [-0.6, -0.14, 0.06]},
      decals: [
        ['nose', 0.09, 0.44, 0.38, 0.5, 'trim'], ['nose', 0.1, 0.43, 0.434, 0.44, 'black', {off: 0.005, box: 0}],
        ['nose', 0.46, 0.9, 0.375, 0.505, 'trim'], ['nose', 0.475, 0.665, 0.39, 0.49, 'lens', {lens: 1, off: 0.006, box: 0}], ['nose', 0.685, 0.875, 0.39, 0.49, 'lens', {lens: 1, off: 0.006, box: 0}],
        ['nose', 0.3, 0.55, 0.27, 0.32, 'amber'], ['nose', -0.24, 0.24, 0.23, 0.33, 'trim'],
        ['side', 1.98, 2.1, 0.42, 0.47, 'amber'], ['side', -2.3, -2.16, 0.5, 0.55, 'red'],
        ['side', 0.7, 0.707, 0.25, 0.81, 'seam'], ['side', -0.72, -0.713, 0.25, 0.83, 'seam'], ['side', -0.66, -0.52, 0.7, 0.722, 'trim', {off: 0.005}],
        ['side', 0.8, 0.95, 0.44, 0.56, 'trim'], ['side', 0.8, 0.95, 0.56, 0.566, GOLD, {box: 'dy', off: 0.005}], ['side', 0.8, 0.95, 0.434, 0.44, GOLD, {box: 'dy', off: 0.005}],   // the fender vent
        ['side', -0.94, 0.96, 0.752, 0.759, GOLD, {box: 'dy', off: 0.004}], ['side', -2.12, -1.8, 0.752, 0.759, GOLD, {box: 'dy', off: 0.004}], ['side', -0.96, 0.96, 0.235, 0.242, GOLD, {box: 'dy', off: 0.004}],
        ['side', -0.05, 0.42, 0.64, 0.67, GOLD, {box: 'dy', off: 0.004}],                                            // a plain gold bar on the door
        // The hood: chevrons pointing at the nose, each a pair of short steps either side of the middle
        ...[1.98, 1.84, 1.7].flatMap((u, i) => [0, 1, 2, 3].map(k => ['top', u - k * 0.055 - 0.05, u - k * 0.055, 0.02 + k * (0.09 + i * 0.012), 0.02 + (k + 1) * (0.09 + i * 0.012), GOLD, {box: 'wd', off: 0.005}])),
        ['top', 0.72, 0.84, -0.7, 0.7, 'trim'], ['top', 0.86, 2.1, 0.68, 0.686, 'seam'], ['top', 0.88, 2.05, 0.65, 0.656, GOLD, {box: 'wd', off: 0.004}], ['top', -2.42, -1.92, 0.68, 0.686, 'seam'],
        ['tail', -0.9, 0.9, 0.5, 0.68, 'trim'], ['tail', 0.14, 0.88, 0.525, 0.655, 'red', {off: 0.005}], ['tail', 0.14, 0.88, 0.565, 0.571, 'trim', {off: 0.008}], ['tail', 0.14, 0.88, 0.609, 0.615, 'trim', {off: 0.008}], ['tail', 0.3, 0.42, 0.525, 0.655, 'clear', {off: 0.009}]],
      parts: [
        ['round', 2.2, 2.463, -0.055, 0.055, 0.27, 0.59, 'paint', {rr: 0.025, one: 1}], ['box', 2.458, 2.466, -0.025, 0.025, 0.5, 0.55, 'flag', {one: 1}],   // the point of the nose
        ['round', 1.95, 2.3, -0.72, 0.72, 0.16, 0.24, 'trim', {rr: 0.03}],                                           // the chin spoiler
        ['round', 0.98, 1.55, -0.29, 0.29, 0.8, 0.85, 'black', {rr: 0.02, one: 1}], ['round', 1.02, 1.5, -0.24, 0.24, 0.84, 0.925, 'paint', {rr: 0.03, one: 1, zf: 0.905}], ['box', 1.01, 1.02, -0.2, 0.2, 0.86, 0.915, 'black', {one: 1}],   // the shaker, open to the rear
        ['box', 1.1, 1.3, 0.236, 0.244, 0.87, 0.885, GOLD, {box: 0}],
        ['round', 1.76, 1.9, 0.83, 0.925, 0.17, 0.32, 'paint', {rr: 0.02}], ['round', -0.98, -0.82, 0.85, 0.925, 0.17, 0.32, 'paint', {rr: 0.02}],   // spats
        ['round', -2.536, -2.44, -0.86, 0.86, 0.34, 0.47, 'paint', {rr: 0.03}],
        ['box', -2.515, -2.49, -0.13, 0.13, 0.52, 0.65, 'plate', {one: 1}],
        ['round', -2.5, -2.28, -0.84, 0.84, 0.86, 0.95, 'paint', {rr: 0.018, zf: 0.9}], ['round', -2.4, -2.05, 0.8, 0.905, 0.85, 0.945, 'paint', {rr: 0.018, zf: 0.875}],   // the spoiler and its ends wrapping the quarters
        ['box', -2.52, -2.3, 0.44, 0.6, 0.23, 0.3, 'chrome'],
        ['round', 0.42, 0.56, 0.83, 0.98, 0.82, 0.92, 'paint', {rr: 0.03, one: 1}], ['round', 0.42, 0.56, -0.98, -0.83, 0.82, 0.92, 'paint', {rr: 0.03, one: 1}],
        ['box', 0.74, 0.78, 0.05, 0.42, 0.826, 0.84, 'trim']],
      wheel: {style: 'alloy', spokes: 12, hub: GOLD}}
  },
  roster: {tier: 2, name: 'Pontiac Firebird Trans Am', price: 38000, years: [1977, 1978]},
  family: 'Pontiac Firebird', gen: '2nd generation Trans Am 6.6',
  engine: ['Pontiac 400 T/A 6.6 V8', 290], maker: 'gm', engineCost: 4000,
  swaps: ['gto69', 'gn87', 'ls1', 'vette6'], swapInto: ['grandam79'],
  sound: ['v8', {lope: 0.2, gain: 1.15, pk1: [60, 12], rasp: 0.12}],
  autoBox: {gears: [2.52, 1.52, 1.0], fd: 2.41, name: 'Turbo-Hydramatic 350 three-speed automatic'},
  traffic: true, parked: true,
  cabin: {dash: 'seventies', cluster: 'five', seat: 'bucket', seatCol: '#1a1918', pat: 'pleat', rear: 'plus2', roof: 'ttop', wheel: 'three', knob: 'ball', hb: 'pedal', console: 'long', accent: '#b89a55', radio: '8trk', cb: true, headrest: true}
}, {extra: [['k', -0.92, 0.58, -0.772, 0.772, 0.8, 0.868],   // the seal under the side glass, and the lamps, whole, in the box model
  ...[1, -1].flatMap(g => [[2.2, 2.392, 0.45, 0.625], [2.1, 2.345, 0.645, 0.81]].map(([a, b, c, d]) => ['hl', a, b, Math.min(c * g, d * g), Math.max(c * g, d * g), 0.39, 0.49]))]});
}
