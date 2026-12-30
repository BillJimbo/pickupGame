// The 1969 Dodge Charger R/T: the second Charger (1968-70), a mid-size B-body with the 440 Magnum (one four-barrel, 375 hp gross at
// 4,600 rpm, 651 Nm at 3,200), Chrysler's A833 four-speed, a 3.54 axle and four drum brakes under 1,810 kg.
// Its real size: 5.283 m long, 1.946 wide, 1.351 high, 2.972 m between the axles, a 1.51 m track, F70-14 bias-ply tires.
// The look: a full-width blacked-out grille split by a slim divider with the headlamps hidden behind doors at its ends (they are
// dark until the lights come on: car.cols and mats.lens), a thin chrome bumper, two long dents in the hood and two scallops in each
// door, the waist pinched in at the doors, a rear window sunk between long sail panels, a chrome gas cap on the left rear fender,
// long tail lamps in a black panel and a white band round the tail.
{
defineLoft('charger69', {
  car: {
    fuel: 'carb',
    short: 'Charger R/T', year: 1969, drive: 'rear', mass: 1810, r: 0.335, fd: 3.54, gears: [2.65, 1.93, 1.39, 1.0], rev: 2.58, gate: 'p4',
    hp: 375, hpRpm: 4600, peakTq: 651, tqPeak: 3200, idle: 700, redline: 5300, gaugeMax: 8000, wb: 2.972, front: 0.56, cyl: 8, inertia: 3,
    grip: [0.75, 0.75], launchGrip: 1.13, eyeH: 1.1, eyeHor: 0.45, paint: '#2f4a33', lowFrac: 0.74, idleTq: 0.35, cgH: 0.54, dragMul: 1.1,
    engine: '440 Magnum V8, one big four-barrel: 375 hp at 4,600 rpm, 651 Nm at 3,200 rpm (gross)', note: 'Two tons of torque and a very long hood. The headlamps hide until you need them',
    blurb: 'A 1969 Dodge Charger R/T: a 440 Magnum, a four-speed, hidden headlamps and a tail band you can read from a block away. The bad guys always drove one, and they always looked great.',
    dims: {len: 5.283, wid: 1.946, hgt: 1.351}, cols: {hl: '#1b1917'},
    shape: {track: 0.755, tw: 0.1, hub: '#b9bab4', axles: [-1.486, 1.486]},
    ix: {dash: '#1a1918', trim: '#262422', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.973, nose: [2.05, 2.385, 6], tail: [-2.55, -2.8, 6], arch: [0.385, 0.35], rt: 0.05, rb: 0.07, bulge: 0.045,
      wv: [[-2.8, 0.95], [-2.2, 0.99], [-1.45, 1], [-0.7, 0.975], [0.2, 0.965], [0.9, 0.985], [1.6, 1], [2.385, 0.965]],
      zs: [[-2.8, 0.82], [-2.76, 0.9], [-2.5, 0.915], [-1.6, 0.93], [-1.2, 0.92], [-0.7, 0.875], [0.2, 0.855], [0.8, 0.85], [1.6, 0.83], [2.25, 0.8], [2.385, 0.76]],
      cr: [[-2.8, 0], [-2.7, -0.005], [-1.95, -0.01], [0.75, 0], [0.95, 0.02], [2.2, 0.015], [2.385, 0]],
      zb: [[-2.8, 0.34], [-2.6, 0.28], [-2.1, 0.22], [2.0, 0.21], [2.25, 0.23], [2.385, 0.27]],
      gh: {
        zr: [[-1.64, 0.915], [-1.5, 0.975], [-1.3, 1.08], [-1.1, 1.19], [-0.95, 1.262], [-0.78, 1.32], [-0.45, 1.349], [-0.1, 1.351], [0.08, 1.325], [0.28, 1.2], [0.5, 1.04], [0.7, 0.9], [0.8, 0.84]],
        Wb: [[-1.64, 0.8], [-1.2, 0.83], [0.4, 0.8], [0.8, 0.74]], Wt: [[-1.64, 0.68], [-1.2, 0.68], [-0.7, 0.67], [0.0, 0.67], [0.8, 0.62]],
        ws: [0.07, 0.04], rw: [-0.82, -0.85], side: [0.72, -1.02, 0.5, 0.88], lean: true, pillars: [[-0.56, -0.548, 'chrome']]},
      decals: [
        ['nose', -0.94, 0.94, 0.47, 0.75, 'trim'], ['nose', -0.94, 0.94, 0.75, 0.762, 'chrome'], ['nose', -0.94, 0.94, 0.458, 0.47, 'chrome'],
        ['nose', -0.88, 0.88, 0.535, 0.54, 'black', {box: 0}], ['nose', -0.88, 0.88, 0.605, 0.61, 'black', {box: 0}], ['nose', -0.88, 0.88, 0.675, 0.68, 'black', {box: 0}],
        ['nose', 0.52, 0.525, 0.48, 0.745, 'seam', {off: 0.005}], ['nose', 0.5, 0.8, 0.3, 0.335, 'amber'],
        ['side', 2.02, 2.1, 0.6, 0.68, 'amber'], ['side', -2.56, -2.48, 0.6, 0.68, 'red'],                      // the round side markers, squared off
        ['side', 0.78, 0.787, 0.27, 0.84, 'seam'], ['side', -0.6, -0.593, 0.27, 0.87, 'seam'], ['side', -0.54, -0.4, 0.765, 0.787, 'chrome', {off: 0.005}],
        ['side', 0.12, 0.66, 0.6, 0.625, 'seam'], ['side', 0.3, 0.66, 0.51, 0.535, 'seam'],                       // the door scallops
        ['side', -1.05, 1.05, 0.25, 0.285, 'chrome'],
        ['side', -2.38, -2.12, 0.3, 0.915, 'white', {box: 'dw'}], ['side', -2.43, -2.4, 0.3, 0.91, 'white', {box: 'dw'}], ['side', -2.1, -2.07, 0.3, 0.92, 'white', {box: 'dw'}],   // the band round the tail
        ['top', -2.38, -2.15, -0.93, 0.93, 'white'], ['top', -2.43, -2.4, -0.93, 0.93, 'white'],
        ['top', 0.78, 0.9, -0.7, 0.7, 'trim'], ['top', 0.92, 2.28, 0.72, 0.726, 'seam'], ['top', 1.15, 1.75, 0.22, 0.4, 'seam', {off: 0.001}], ['top', 1.18, 1.72, 0.24, 0.38, 'paint', {off: 0.004}],
        ['top', -2.72, -2.12, 0.78, 0.786, 'seam'], ['top', -2.725, -2.717, -0.78, 0.78, 'seam'],
        ['tail', -0.92, 0.92, 0.55, 0.77, 'trim'], ['tail', 0.2, 0.88, 0.6, 0.72, 'red', {off: 0.005}], ['tail', 0.2, 0.88, 0.655, 0.665, 'trim', {off: 0.008}]],
      parts: [
        ['round', -2.14, -1.02, 0.63, 0.735, 0.85, 0.925, 'paint', {rr: 0.03, zf: 1.225}], ['round', -2.14, -1.02, 0.71, 0.815, 0.85, 0.922, 'paint', {rr: 0.035, zf: 1.09}],   // the sail panels running back past the sunken window
        ['box', 2.375, 2.4, -0.04, 0.04, 0.47, 0.75, 'chrome', {one: 1}], ['box', 2.4, 2.408, 0.56, 0.86, 0.5, 0.72, 'lens', {lens: 1}],   // the divider; the lamps behind their doors
        ['box', 2.4, 2.408, -0.44, -0.3, 0.58, 0.61, 'flag', {one: 1}],                                           // a plain red bar of a badge
        ['round', 2.33, 2.43, -0.95, 0.95, 0.375, 0.45, 'chrome', {rr: 0.025}], ['round', 2.1, 2.38, 0.92, 0.975, 0.375, 0.45, 'chrome', {rr: 0.02}],
        ['box', 2.425, 2.433, -0.15, 0.15, 0.28, 0.4, 'plate', {one: 1}],
        ['round', -2.853, -2.76, -0.93, 0.93, 0.42, 0.53, 'chrome', {rr: 0.03}], ['round', -2.78, -2.52, 0.9, 0.972, 0.42, 0.53, 'chrome', {rr: 0.02}],
        ['box', -2.858, -2.845, -0.15, 0.15, 0.3, 0.43, 'plate', {one: 1}], ['box', -2.812, -2.79, -0.1, 0.1, 0.645, 0.675, 'chrome', {one: 1}],
        ['round', -2.79, -2.66, -0.9, 0.9, 0.89, 0.925, 'paint', {rr: 0.012}],                                    // the kicked-up lip
        ['cyl', -1.92, -1.79, -0.93, -0.81, 0.92, 0.94, 'chrome', {axis: 'z', one: 1}],                           // the gas cap
        ['cyl', -2.84, -2.6, 0.5, 0.57, 0.27, 0.33, 'chrome', {axis: 'u'}], ['cyl', -2.84, -2.6, 0.61, 0.68, 0.27, 0.33, 'chrome', {axis: 'u'}],
        ['round', 0.5, 0.62, -1.05, -0.93, 0.9, 0.985, 'chrome', {rr: 0.03, one: 1}], ['box', 0.54, 0.58, -0.99, -0.9, 0.84, 0.91, 'chrome', {one: 1}], ['box', 0.8, 0.84, 0.05, 0.42, 0.86, 0.875, 'trim']],
      mats: {lens: '#1b1917'},
      wheel: {style: 'alloy', spokes: 5, hub: '#b9bab4'}}
  },
  roster: {tier: 3, name: 'Dodge Charger R/T', price: 88000, years: [1968, 1970]},
  family: 'Dodge Charger', gen: '2nd generation R/T 440',
  engine: ['Dodge 440 Magnum V8', 305], maker: 'chrysler', engineCost: 8500,
  swaps: ['viper96'], swapInto: [],
  sound: ['v8', {lope: 0.3, gain: 1.25, pk1: [58, 13], rasp: 0.14}],
  autoBox: {gears: [2.45, 1.45, 1.0], fd: 3.23, name: 'TorqueFlite three-speed automatic'},
  cabin: {dash: 'twin', cluster: 'five', seat: 'bucket', seatCol: '#1d1c1b', pat: 'pleat', rear: 'bench', hardtop: true, wheel: 'wood', knob: 'tball', hb: 'pedal', console: 'long', accent: '#6b4a2e', clock: true, wing: false}
}, {extra: [['k', -1.02, 0.66, -0.812, 0.812, 0.84, 0.89]]});   // (the seal under the side glass in the box model)
}
