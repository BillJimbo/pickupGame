// The 1970 Dodge Challenger R/T with the 440 Six Pack: Dodge's own pony car on the wide E-body, three two-barrel carburetors on the
// 440 (390 hp gross at 4,700 rpm, 664 Nm at 3,200), the A833 four-speed and a 3.54 axle, about 1,725 kg.
// Its real size: 4.859 m long, 1.933 wide, 1.293 high, 2.794 m between the axles, a 1.516 / 1.542 m track, F60-15 tires.
// The look: four round lamps in one deep black grille, a thin chrome bumper under it, a hood with a raised middle and two scoops, a
// crease along the flank that kicks up over the rear wheel, a short deck, and tail lamps across the whole width with the reversing
// lamp in the middle.
{
defineLoft('challenger70', {
  car: {
    fuel: 'carb',
    short: 'Challenger R/T', year: 1970, drive: 'rear', mass: 1725, r: 0.335, fd: 3.54, gears: [2.65, 1.93, 1.39, 1.0], rev: 2.58, gate: 'p4',
    hp: 390, hpRpm: 4700, peakTq: 664, tqPeak: 3200, idle: 750, redline: 5400, gaugeMax: 8000, wb: 2.794, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.77, 0.77], launchGrip: 1.12, eyeH: 1.05, eyeHor: 0.45, paint: '#5a2a82', lowFrac: 0.72, idleTq: 0.35, cgH: 0.52, dragMul: 1.05,
    engine: '440 V8, three two-barrel carburetors: 390 hp at 4,700 rpm, 664 Nm at 3,200 rpm (gross)', note: 'Three carburetors, and past half throttle all of them are hungry',
    blurb: 'A 1970 Dodge Challenger R/T in plum purple with the 440 Six Pack. Dodge came late to the pony car party and brought the biggest engine in the room.',
    dims: {len: 4.859, wid: 1.933, hgt: 1.293},
    shape: {track: 0.765, tw: 0.11, hub: '#b4b6b4', axles: [-1.397, 1.397]},
    ix: {dash: '#1a1919', trim: '#262424', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.9665, nose: [1.95, 2.29, 5], tail: [-2.25, -2.48, 6], arch: [0.385, 0.35], rt: 0.055, rb: 0.07, bulge: 0.035,
      wv: [[-2.48, 0.955], [-2.0, 0.985], [-1.4, 1], [-0.7, 0.985], [0.4, 0.975], [1.4, 1], [2.29, 0.95]],
      zs: [[-2.48, 0.79], [-2.44, 0.855], [-2.2, 0.875], [-1.5, 0.905], [-1.15, 0.9], [-0.7, 0.85], [0.1, 0.835], [0.7, 0.83], [1.5, 0.805], [2.15, 0.765], [2.29, 0.72]],
      cr: [[-2.48, 0], [-2.35, -0.005], [-1.75, -0.01], [0.68, 0], [0.9, 0.025], [2.05, 0.02], [2.29, 0]],
      zb: [[-2.48, 0.33], [-2.3, 0.27], [-1.95, 0.21], [1.9, 0.2], [2.15, 0.22], [2.29, 0.25]],
      gh: {
        zr: [[-1.8, 0.88], [-1.6, 0.955], [-1.35, 1.07], [-1.1, 1.18], [-0.9, 1.25], [-0.65, 1.285], [-0.3, 1.293], [-0.03, 1.283], [0.1, 1.24], [0.3, 1.11], [0.52, 0.95], [0.68, 0.84], [0.74, 0.81]],
        Wb: [[-1.8, 0.7], [-1.2, 0.79], [0.35, 0.79], [0.74, 0.73]], Wt: [[-1.8, 0.58], [-0.95, 0.64], [0.0, 0.65], [0.74, 0.6]],
        ws: [0.04, 0.01], rw: [-0.9, -0.93], side: [0.62, -1.02, 0.7, 0.86], lean: true, pillars: [[-0.6, -0.588, 'chrome']]},
      decals: [
        ['nose', -0.9, 0.9, 0.43, 0.69, 'trim'], ['nose', -0.9, 0.9, 0.69, 0.698, 'chrome'], ['nose', -0.9, 0.9, 0.422, 0.43, 'chrome'],
        ['nose', -0.42, 0.42, 0.485, 0.62, 'black', {off: 0.005}], ['nose', -0.42, 0.42, 0.62, 0.627, 'chrome', {off: 0.007}], ['nose', -0.42, 0.42, 0.478, 0.485, 'chrome', {off: 0.007}],
        ['nose', 0.55, 0.78, 0.275, 0.315, 'amber'],
        ['side', 1.95, 2.06, 0.6, 0.64, 'amber'], ['side', -2.28, -2.17, 0.6, 0.64, 'red'],
        ['side', 0.66, 0.667, 0.26, 0.82, 'seam'], ['side', -0.66, -0.653, 0.26, 0.85, 'seam'], ['side', -0.6, -0.46, 0.725, 0.747, 'chrome', {off: 0.005}],
        ['side', -0.75, 1.9, 0.685, 0.692, 'seam'], ['side', -1.05, -0.75, 0.705, 0.712, 'seam'], ['side', -2.4, -1.75, 0.74, 0.747, 'seam'],
        ['side', -1.0, 1.0, 0.24, 0.275, 'chrome'],
        ['top', 0.68, 0.82, -0.7, 0.7, 'trim'], ['top', 0.84, 2.18, 0.7, 0.706, 'seam'], ['top', -2.42, -1.82, 0.74, 0.746, 'seam'], ['top', -2.425, -2.417, -0.74, 0.74, 'seam'],
        ['tail', -0.9, 0.9, 0.5, 0.735, 'trim'], ['tail', 0.14, 0.86, 0.545, 0.695, 'red', {off: 0.005}]],
      parts: [
        ['cyl', 2.25, 2.305, 0.67, 0.84, 0.475, 0.645, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.26, 2.312, 0.68, 0.83, 0.485, 0.635, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 2.26, 2.31, 0.47, 0.64, 0.475, 0.645, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.27, 2.317, 0.48, 0.63, 0.485, 0.635, 'lens', {axis: 'u', lens: 1}],
        ['box', 2.3, 2.312, 0.2, 0.36, 0.54, 0.57, 'flag', {one: 1}],
        ['round', 2.24, 2.324, -0.92, 0.92, 0.34, 0.405, 'chrome', {rr: 0.025}], ['round', 2.0, 2.28, 0.89, 0.962, 0.34, 0.405, 'chrome', {rr: 0.02}],
        ['box', 2.32, 2.329, -0.15, 0.15, 0.24, 0.36, 'plate', {one: 1}],
        ['round', 0.86, 2.02, -0.36, 0.36, 0.8, 0.862, 'paint', {rr: 0.03, one: 1, zf: 0.825}],                    // the raised middle of the hood and its scoops
        ['round', 1.3, 1.72, 0.1, 0.3, 0.83, 0.892, 'paint', {rr: 0.02, face: 'trim'}], ['box', 1.718, 1.724, 0.12, 0.28, 0.85, 0.882, 'black'],
        ['round', -2.535, -2.45, -0.92, 0.92, 0.38, 0.48, 'chrome', {rr: 0.03}], ['round', -2.48, -2.22, 0.89, 0.964, 0.38, 0.48, 'chrome', {rr: 0.02}],
        ['box', -2.505, -2.47, -0.13, 0.13, 0.55, 0.69, 'clear', {one: 1}],                                        // the reversing lamp in the middle
        ['box', -2.541, -2.53, -0.15, 0.15, 0.27, 0.39, 'plate', {one: 1}],
        ['round', -2.49, -2.3, -0.88, 0.88, 0.85, 0.878, 'paint', {rr: 0.012}],
        ['box', -2.53, -2.3, 0.42, 0.62, 0.255, 0.32, 'chrome'],                                                     // wide twin tailpipe tips
        ['round', 0.42, 0.54, 0.86, 1.0, 0.84, 0.94, 'paint', {rr: 0.03, one: 1}], ['round', 0.42, 0.54, -1.0, -0.86, 0.84, 0.94, 'paint', {rr: 0.03, one: 1}],
        ['box', 0.7, 0.74, 0.05, 0.42, 0.838, 0.852, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b4'}}
  },
  roster: {tier: 3, name: 'Dodge Challenger R/T Six Pack', price: 92000, years: [1970, 1971]},
  family: 'Dodge Challenger', gen: '1st generation R/T 440 Six Pack',
  engine: ['Dodge 440 Six Pack V8', 310], maker: 'chrysler', engineCost: 9500,
  swaps: ['viper96'], swapInto: [],
  sound: ['v8', {lope: 0.36, gain: 1.28, pk1: [60, 13], rasp: 0.17}],
  autoBox: {gears: [2.45, 1.45, 1.0], fd: 3.23, name: 'TorqueFlite three-speed automatic'},
  cabin: {dash: 'seventies', cluster: 'five', seat: 'bucket', seatCol: '#1c1b1c', pat: 'pleat', rear: 'plus2', hardtop: true, wheel: 'three', knob: 'tball', hb: 'pedal', console: 'long', accent: '#5a3a24', headrest: true, wing: false}
}, {extra: [['k', -1.02, 0.56, -0.79, 0.79, 0.82, 0.878]]});   // (the seal under the side glass in the box model)
}
