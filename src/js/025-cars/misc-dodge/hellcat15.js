// The 2015 Dodge Challenger SRT Hellcat: the third Challenger with a 2.4 liter twin-screw supercharger on a 6.2 Hemi. 707 hp at 6,000
// rpm and 881 Nm at 4,800 (already with its 11.6 psi: stockSC), a Tremec TR-6060 six-speed with a 3.70 axle or an eight-speed
// automatic with a 2.62, 2,018 kg, ABS and traction control that has a great deal to do.
// Its real size: 5.022 m long, 1.923 wide, 1.416 high, 2.95 m between the axles, a 1.61 m track, 275/40ZR20 tires.
// The look: the 1970 car drawn over again: four ringed lamps in a slim black grille, an aluminum hood with a scoop between two
// vents, high shoulders and small windows, a black spoiler, dark wheels and two long ring-lit tail lamps in a black panel.
{
defineLoft('hellcat15', {
  car: {
    short: 'Hellcat', year: 2015, drive: 'rear', mass: 2018, r: 0.364, fd: 3.7, gears: [2.97, 2.1, 1.46, 1.0, 0.74, 0.5], rev: 2.9, gate: 'l6',
    hp: 707, hpRpm: 6000, peakTq: 881, tqPeak: 4800, idle: 750, redline: 6200, gaugeMax: 8000, wb: 2.95, front: 0.57, cyl: 8, inertia: 3.2,
    curve: [[0, 0], [600, 380], [1500, 610], [2000, 700], [2500, 760], [3000, 810], [4000, 870], [4800, 881], [5500, 865], [6000, 839], [6200, 825], [6600, 600]],
    stockSC: true, boostPsi: 11.6,
    grip: [1.01, 1.01], launchGrip: 1.22, eyeH: 1.16, eyeHor: 0.45, paint: '#b3121a', idleTq: 0.3, cgH: 0.53, dragMul: 1.12, tank: 70,
    engine: 'Supercharged 6.2 Hemi V8: 707 hp at 6,000 rpm, 881 Nm at 4,800 rpm', note: 'It will spin the tires in fourth. Traction control is not a suggestion',
    blurb: 'A 2015 Dodge Challenger SRT Hellcat: 707 horsepower, a warranty and a back seat. The supercharger whines the whole time, and after a while so do the neighbors.',
    dims: {len: 5.022, wid: 1.923, hgt: 1.416},
    shape: {track: 0.807, tw: 0.138, hub: '#3a3b3e', axles: [-1.475, 1.475]},
    ix: {dash: '#17171a', trim: '#232327', hoodY: 0.64, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.9615, nose: [1.95, 2.4, 4], tail: [-2.25, -2.585, 4.5], arch: [[0.41, 0.375], [0.41, 0.375]], rt: 0.075, rb: 0.07, bulge: 0.04,
      wv: [[-2.585, 0.945], [-2.1, 0.985], [-1.47, 1], [-0.7, 0.975], [0.6, 0.97], [1.47, 1], [2.4, 0.955]],
      zs: [[-2.585, 0.86], [-2.55, 0.955], [-2.3, 0.985], [-1.5, 1.01], [-1.15, 1.005], [-0.7, 0.96], [0.2, 0.945], [0.75, 0.94], [1.5, 0.92], [2.1, 0.865], [2.33, 0.81], [2.4, 0.76]],
      cr: [[-2.585, 0], [-2.45, -0.005], [-1.85, -0.01], [0.75, 0], [0.98, 0.035], [2.0, 0.035], [2.25, 0.015], [2.4, 0]],
      zb: [[-2.585, 0.36], [-2.4, 0.28], [-2.0, 0.2], [2.0, 0.18], [2.25, 0.18], [2.4, 0.2]],
      gh: {
        zr: [[-1.95, 0.98], [-1.75, 1.05], [-1.5, 1.15], [-1.25, 1.25], [-1.02, 1.335], [-0.78, 1.39], [-0.42, 1.416], [-0.08, 1.408], [0.08, 1.375], [0.32, 1.235], [0.56, 1.075], [0.74, 0.96], [0.82, 0.92]],
        Wb: [[-1.95, 0.72], [-1.3, 0.8], [0.35, 0.81], [0.82, 0.75]], Wt: [[-1.95, 0.6], [-1.0, 0.64], [0.0, 0.65], [0.82, 0.6]],
        ws: [0.04, 0.01], rw: [-0.98, -1.01], side: [0.7, -1.1, 0.75, 0.97], lean: true, pillars: [[-0.74, -0.65, 'trim']]},
      decals: [
        ['nose', -0.93, 0.93, 0.585, 0.755, 'black'], ['nose', -0.4, 0.4, 0.61, 0.73, 'trim', {off: 0.005}], ['nose', -0.4, 0.4, 0.665, 0.673, 'cover', {off: 0.007}],
        ['nose', -0.66, 0.66, 0.25, 0.45, 'trim'], ['nose', -0.64, 0.64, 0.345, 0.352, 'black', {off: 0.005, box: 0}], ['nose', 0.72, 0.9, 0.3, 0.42, 'trim'], ['nose', 0.76, 0.86, 0.33, 0.39, 'clear', {off: 0.006}], ['nose', -1.0, 1.0, 0.5, 0.506, 'seam'],
        ['side', 2.0, 2.12, 0.52, 0.56, 'amber'], ['side', -2.4, -2.28, 0.56, 0.6, 'red'],
        ['side', 0.72, 0.727, 0.26, 0.93, 'seam'], ['side', -0.72, -0.713, 0.26, 0.96, 'seam'], ['side', -0.66, -0.48, 0.81, 0.84, 'paint', {off: 0.012}],
        ['side', -0.9, 1.0, 0.7, 0.707, 'seam'], ['side', -1.05, 1.05, 0.2, 0.25, 'trim'], ['side', 1.0, 1.05, 0.62, 0.7, 'trim', {box: 0}],
        ['side', 0.78, 0.98, 0.78, 0.81, 'cover', {off: 0.004}],
        ['top', 0.74, 0.9, -0.74, 0.74, 'trim'], ['top', 0.92, 2.22, 0.74, 0.746, 'seam'], ['top', 1.3, 1.62, 0.4, 0.58, 'trim'], ['top', -2.52, -1.98, 0.76, 0.766, 'seam'],
        ['tail', -0.93, 0.93, 0.62, 0.83, 'black'], ['tail', 0.2, 0.89, 0.65, 0.8, 'red', {off: 0.005}], ['tail', 0.26, 0.83, 0.69, 0.76, 'dred', {off: 0.008}], ['tail', -0.6, 0.6, 0.29, 0.42, 'trim']],
      parts: [
        ['cyl', 2.33, 2.395, 0.7, 0.86, 0.59, 0.75, 'cover', {axis: 'u', box: 0}], ['cyl', 2.34, 2.402, 0.715, 0.845, 0.605, 0.735, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 2.35, 2.406, 0.49, 0.65, 0.59, 0.75, 'cover', {axis: 'u', box: 0}], ['cyl', 2.36, 2.412, 0.505, 0.635, 0.605, 0.735, 'lens', {axis: 'u', lens: 1}],
        ['round', 2.05, 2.42, -0.86, 0.86, 0.13, 0.19, 'trim', {rr: 0.015}],                                           // the splitter
        ['box', 2.4, 2.408, -0.15, 0.15, 0.465, 0.575, 'plate', {one: 1}],
        ['round', 1.25, 1.85, -0.3, 0.3, 0.92, 0.975, 'paint', {rr: 0.03, one: 1, zf: 0.955}], ['box', 1.848, 1.856, -0.26, 0.26, 0.915, 0.945, 'black', {one: 1}],   // the scoop
        ['round', -2.602, -2.5, -0.9, 0.9, 0.44, 0.58, 'paint', {rr: 0.03}], ['box', -2.609, -2.595, -0.15, 0.15, 0.45, 0.565, 'plate', {one: 1}],
        ['round', -2.57, -2.34, -0.83, 0.83, 0.99, 1.035, 'black', {rr: 0.014}], ['box', -2.5, -2.4, 0.6, 0.66, 0.96, 1.0, 'black'],
        ['box', -2.59, -2.575, -0.1, 0.1, 0.71, 0.74, 'chrome', {one: 1}],
        ['cyl', -2.6, -2.35, 0.58, 0.7, 0.28, 0.38, 'chrome', {axis: 'u'}],
        ['round', 0.5, 0.64, 0.89, 1.06, 0.95, 1.07, 'paint', {rr: 0.035, one: 1}], ['round', 0.5, 0.64, -1.06, -0.89, 0.95, 1.07, 'paint', {rr: 0.035, one: 1}],
        ['box', 0.78, 0.82, 0.05, 0.42, 0.948, 0.962, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#3a3b3e'}}
  },
  roster: {tier: 3, name: 'Dodge Challenger SRT Hellcat', price: 52000, years: [2015, 2018]},
  family: 'Dodge Challenger', gen: '3rd generation SRT Hellcat',
  engine: ['Dodge supercharged 6.2 Hemi V8', 330], maker: 'chrysler', engineCost: 19000,
  swaps: ['viper96'], swapInto: ['viper96', 'ram'],
  sound: ['v8', {lope: 0.16, gain: 1.3, pk1: [62, 13], rasp: 0.2, noise: [0.06, 0.4]}],
  autoBox: {gears: [4.71, 3.14, 2.1, 1.67, 1.29, 1.0, 0.84, 0.67], rev: 3.3, fd: 2.62, name: 'TorqueFlite eight-speed automatic'},
  safety: 'abs tcs', traffic: true, parked: true,
  cabin: {seat: 'sport', seatCol: '#1a1a1c', ins: '#2a2a2e', stitch: '#a8242a', rear: 'bench', radio: 'screen', wheel: 'modern', accent: '#8a8d92', win: 'power', console: 'high'}
}, {extra: [['k', -1.1, 0.64, -0.808, 0.808, 0.93, 0.99]]});   // (the seal under the side glass in the box model)
// The Mopars all take each other's engines
afterCars(() => {
  const ALL = ['charger69', 'challenger70', 'cuda70', 'hellcat15'];
  for (const a of ALL) for (const b of ALL) if (a !== b && !CAR_DEFS[a].swaps.includes(b)) CAR_DEFS[a].swaps.push(b);
});
}
