// The 1970 Oldsmobile 4-4-2 with the W-30 package: the 455 with a hotter cam, aluminum intake and cold air through the fiberglass hood
// (370 hp gross at 5,200 rpm, 678 Nm at 3,600), the Muncie M20 four-speed, a 3.42 axle, front discs, about 1,770 kg.
// Its real size: 5.161 m long, 1.94 wide, 1.341 high, 2.845 m between the axles, a 1.50 m track, G70-14 tires.
// The look: four round lamps outside two separate mouths, two scoops at the very front of the hood with broad stripes behind them,
// softly swollen flanks, tall narrow tail lamps standing in the rear bumper, and trumpet tailpipes in notches under it.
{
defineLoft('olds442', {
  car: {
    fuel: 'carb',
    short: '4-4-2 W-30', year: 1970, drive: 'rear', mass: 1770, r: 0.335, fd: 3.42, gears: [2.52, 1.88, 1.46, 1.0], rev: 2.59, gate: 'p4',
    hp: 370, hpRpm: 5200, peakTq: 678, tqPeak: 3600, idle: 800, redline: 5600, gaugeMax: 8000, wb: 2.845, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.835, 0.835], eyeH: 1.08, eyeHor: 0.45, paint: '#e0b428', lowFrac: 0.72, idleTq: 0.35, cgH: 0.54, dragMul: 1.08,
    engine: '455 W-30 V8, a Quadrajet fed by the hood scoops: 370 hp at 5,200 rpm, 678 Nm at 3,600 rpm (gross)', note: 'All that torque in good manners. It will pull any gear from anywhere',
    blurb: 'A 1970 Oldsmobile 4-4-2 W-30: a 455, red plastic inner fenders to save weight, and a sway bar at both ends so it could turn as well. The gentleman of the muscle cars, until the light goes green.',
    dims: {len: 5.161, wid: 1.94, hgt: 1.341},
    shape: {track: 0.752, tw: 0.105, hub: '#a6a8a8', axles: [-1.4225, 1.4225]},
    ix: {dash: '#1b1a18', trim: '#282624', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.97, nose: [2.0, 2.335, 5], tail: [-2.45, -2.73, 4.5], arch: [[0.38, 0.345], [0.38, 0.345]], rt: 0.075, rb: 0.08, bulge: 0.055,
      wv: [[-2.73, 0.94], [-2.2, 0.98], [-1.42, 1], [-0.75, 0.97], [0.6, 0.965], [1.42, 1], [2.05, 0.985], [2.335, 0.96]],
      zs: [[-2.73, 0.76], [-2.69, 0.845], [-2.4, 0.87], [-1.5, 0.91], [-1.1, 0.9], [-0.7, 0.86], [0.2, 0.845], [0.75, 0.84], [1.5, 0.83], [2.2, 0.785], [2.335, 0.735]],
      cr: [[-2.73, 0], [-2.6, -0.005], [-1.9, -0.01], [0.72, 0], [0.95, 0.025], [2.15, 0.02], [2.335, 0]],
      zb: [[-2.73, 0.35], [-2.5, 0.28], [-2.05, 0.22], [2.0, 0.21], [2.2, 0.22], [2.335, 0.25]],
      gh: {
        zr: [[-1.92, 0.88], [-1.72, 0.95], [-1.48, 1.06], [-1.22, 1.18], [-1.02, 1.265], [-0.8, 1.32], [-0.45, 1.341], [-0.08, 1.336], [0.06, 1.3], [0.26, 1.17], [0.48, 1.0], [0.66, 0.87], [0.74, 0.825]],
        Wb: [[-1.92, 0.7], [-1.3, 0.8], [0.35, 0.805], [0.74, 0.74]], Wt: [[-1.92, 0.6], [-1.0, 0.66], [0.0, 0.67], [0.74, 0.61]],
        ws: [0.03, 0.0], rw: [-1.0, -1.03], side: [0.64, -1.14, 0.6, 0.87], lean: true, pillars: [[-0.64, -0.628, 'chrome']]},
      decals: [
        ['nose', 0.07, 0.45, 0.46, 0.68, 'trim'], ['nose', 0.07, 0.45, 0.68, 0.69, 'chrome'], ['nose', 0.07, 0.45, 0.45, 0.46, 'chrome'], ...[0.14, 0.21, 0.28, 0.35].map(v => ['nose', v, v + 0.008, 0.47, 0.67, 'chrome', {off: 0.005}]),
        ['nose', 0.46, 0.93, 0.46, 0.685, 'cover'], ['nose', 0.5, 0.75, 0.29, 0.335, 'amber'],
        ['side', 2.0, 2.12, 0.5, 0.54, 'amber'], ['side', -2.5, -2.38, 0.62, 0.66, 'red'],
        ['side', 0.7, 0.707, 0.26, 0.83, 'seam'], ['side', -0.7, -0.693, 0.26, 0.86, 'seam'], ['side', -0.64, -0.5, 0.745, 0.767, 'chrome', {off: 0.005}],
        ['side', -1.02, 1.02, 0.24, 0.275, 'chrome'], ['side', 1.85, 1.98, 0.63, 0.68, 'black', {box: 'dk'}],
        ['side', -2.6, -1.86, 0.79, 0.81, 'black', {box: 'dk'}], ['side', -0.95, 1.9, 0.795, 0.815, 'black', {box: 'dk'}],
        ['top', 0.86, 1.96, 0.12, 0.4, 'black', {off: 0.006}], ['top', -2.68, -1.96, 0.12, 0.4, 'black', {off: 0.006}],
        ['top', 0.7, 0.84, -0.72, 0.72, 'trim'], ['top', 0.86, 2.18, 0.74, 0.746, 'seam'], ['top', -2.68, -1.96, 0.76, 0.766, 'seam'],
        ['tail', -0.86, 0.86, 0.68, 0.692, 'chrome']],
      parts: [
        ['cyl', 2.27, 2.335, 0.7, 0.87, 0.485, 0.655, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.28, 2.343, 0.71, 0.86, 0.495, 0.645, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 2.28, 2.342, 0.51, 0.68, 0.485, 0.655, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.29, 2.35, 0.52, 0.67, 0.495, 0.645, 'lens', {axis: 'u', lens: 1}],
        ['round', 2.25, 2.362, -0.06, 0.06, 0.42, 0.71, 'paint', {rr: 0.02, one: 1}], ['box', 2.36, 2.368, -0.035, 0.035, 0.56, 0.61, 'flag', {one: 1}],   // the post between the mouths, a plain red block
        ['round', 2.24, 2.3725, -0.93, 0.93, 0.355, 0.44, 'chrome', {rr: 0.03}], ['round', 2.02, 2.3, 0.9, 0.965, 0.355, 0.44, 'chrome', {rr: 0.02}],
        ['box', 2.368, 2.376, -0.15, 0.15, 0.24, 0.36, 'plate', {one: 1}],
        ['round', 1.5, 2.1, 0.09, 0.42, 0.8, 0.895, 'paint', {rr: 0.03, face: 'trim', zf: 0.885}], ['box', 2.098, 2.104, 0.12, 0.39, 0.825, 0.872, 'black'], ['box', 1.52, 2.04, 0.13, 0.38, 0.893, 0.9, 'black'],   // the two hood scoops
        ['round', -2.79, -2.68, -0.92, 0.92, 0.4, 0.6, 'chrome', {rr: 0.035}], ['round', -2.72, -2.44, 0.88, 0.955, 0.4, 0.6, 'chrome', {rr: 0.025}],
        ['box', -2.798, -2.78, 0.72, 0.79, 0.415, 0.585, 'red'], ['box', -2.798, -2.78, 0.6, 0.67, 0.415, 0.585, 'red'], ['box', -2.798, -2.78, 0.3, 0.42, 0.47, 0.54, 'clear'],
        ['box', -2.798, -2.78, -0.15, 0.15, 0.435, 0.555, 'plate', {one: 1}],
        ['box', -2.74, -2.72, -0.12, 0.12, 0.71, 0.74, 'chrome', {one: 1}],
        ['round', -2.72, -2.44, -0.8, 0.8, 0.9, 0.925, 'paint', {rr: 0.01}], ['box', -2.66, -2.5, 0.5, 0.54, 0.85, 0.91, 'paint'],   // the W-30's slim deck wing
        ['cyl', -2.79, -2.55, 0.52, 0.62, 0.27, 0.35, 'chrome', {axis: 'u'}],
        ['round', 0.44, 0.56, -1.02, -0.88, 0.85, 0.95, 'paint', {rr: 0.03, one: 1}], ['round', 0.44, 0.56, 0.88, 1.02, 0.85, 0.95, 'paint', {rr: 0.03, one: 1}],
        ['box', 0.72, 0.76, 0.05, 0.42, 0.848, 0.862, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#a6a8a8'}}
  },
  roster: {tier: 3, name: 'Oldsmobile 4-4-2 W-30', price: 72000, years: [1970, 1971]},
  family: 'Oldsmobile 4-4-2', gen: '3rd generation W-30 455',
  engine: ['Oldsmobile 455 W-30 V8', 290], maker: 'gm', engineCost: 9000,
  swaps: ['gto69', 'ls1', 'vette6'], swapInto: ['gto69'],
  sound: ['v8', {lope: 0.36, gain: 1.25, pk1: [58, 13], rasp: 0.13}],
  autoBox: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic 400 three-speed automatic'},
  cabin: {dash: 'padded', cluster: 'five', seat: 'bucket', seatCol: '#1f1d1b', pat: 'pleat', rear: 'bench', hardtop: true, wheel: 'three', knob: 'tball', hb: 'pedal', console: 'long', accent: '#6b4a2c', headrest: true, wing: false},
  // A rounded block with an engine's fan and three speed lines: our own drawing, not the maker's mark
  badge: ['Oldsmobile', '<rect x="6" y="8" width="28" height="24" rx="7" fill="#7c1f26" stroke="#d8d4c8" stroke-width="2"/><path d="M11 15h10M11 20h7M11 25h10" stroke="#e0b75a" stroke-width="2.400" stroke-linecap="round"/><path d="M26 20l-1-7q5 1 1 7l7-1q-1 5-7 1l1 7q-5-1-1-7z" fill="#eee8da"/>']
}, {extra: [['k', -1.14, 0.58, -0.803, 0.803, 0.83, 0.888]]});   // (the seal under the side glass in the box model)
}
