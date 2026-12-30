// The 1970 Plymouth 'Cuda with the 426 Hemi: the shorter E-body beside the Challenger, two four-barrels on the hemispherical-head V8
// (425 hp gross at 5,000 rpm, 664 Nm at 4,000), the A833 four-speed, a 3.54 axle, about 1,765 kg with the iron engine well forward.
// Its real size: 4.742 m long, 1.902 wide, 1.293 high, 2.743 m between the axles, F60-15 tires.
// The look: one big round lamp each side of a split black grille with a body-color bridge, the shaker scoop poking up through the
// hood, plain flanks swelling over the rear wheels, a black stripe down each quarter, and two lamps a side in a black tail panel.
{
defineLoft('cuda70', {
  car: {
    fuel: 'carb',
    short: "Hemi 'Cuda", year: 1970, drive: 'rear', mass: 1765, r: 0.335, fd: 3.54, gears: [2.65, 1.93, 1.39, 1.0], rev: 2.58, gate: 'p4',
    hp: 425, hpRpm: 5000, peakTq: 664, tqPeak: 4000, idle: 850, redline: 6000, gaugeMax: 8000, wb: 2.743, front: 0.585, cyl: 8, inertia: 3,
    grip: [0.79, 0.79], launchGrip: 1.17, eyeH: 1.05, eyeHor: 0.45, paint: '#7fb52a', lowFrac: 0.66, idleTq: 0.3, cgH: 0.52, dragMul: 1.05,
    engine: '426 Hemi V8, two four-barrels under the shaker scoop: 425 hp at 5,000 rpm, 664 Nm at 4,000 rpm (gross)', note: 'The scoop is bolted to the engine, so it rocks when you blip it. Mind the nose, it is heavy',
    blurb: "A 1970 Plymouth 'Cuda with the 426 Hemi: a race engine with a license plate. The scoop on the hood shakes because it is sitting on the engine, and the engine never sits still.",
    dims: {len: 4.742, wid: 1.902, hgt: 1.293},
    shape: {track: 0.76, tw: 0.11, hub: '#b4b6b4', axles: [-1.3715, 1.3715]},
    ix: {dash: '#191819', trim: '#252424', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.951, nose: [1.88, 2.25, 4], tail: [-2.15, -2.405, 5], arch: [0.385, 0.35], rt: 0.07, rb: 0.08, bulge: 0.05,
      wv: [[-2.405, 0.94], [-1.9, 0.985], [-1.35, 1], [-0.7, 0.98], [0.4, 0.97], [1.35, 1], [2.25, 0.95]],
      zs: [[-2.405, 0.78], [-2.37, 0.85], [-2.1, 0.88], [-1.45, 0.91], [-1.1, 0.9], [-0.65, 0.85], [0.1, 0.835], [0.7, 0.83], [1.4, 0.815], [2.05, 0.77], [2.2, 0.73], [2.25, 0.7]],
      cr: [[-2.405, 0], [-2.3, -0.005], [-1.72, -0.01], [0.68, 0], [0.9, 0.025], [2.0, 0.02], [2.25, 0]],
      zb: [[-2.405, 0.33], [-2.25, 0.27], [-1.9, 0.21], [1.85, 0.2], [2.1, 0.22], [2.25, 0.25]],
      gh: {
        zr: [[-1.76, 0.885], [-1.56, 0.96], [-1.32, 1.075], [-1.08, 1.185], [-0.88, 1.252], [-0.63, 1.286], [-0.3, 1.293], [-0.03, 1.283], [0.1, 1.24], [0.3, 1.11], [0.52, 0.95], [0.68, 0.84], [0.74, 0.81]],
        Wb: [[-1.76, 0.68], [-1.2, 0.77], [0.35, 0.775], [0.74, 0.72]], Wt: [[-1.76, 0.57], [-0.95, 0.63], [0.0, 0.64], [0.74, 0.59]],
        ws: [0.04, 0.01], rw: [-0.88, -0.91], side: [0.62, -1.0, 0.7, 0.86], lean: true, pillars: [[-0.6, -0.588, 'chrome']]},
      decals: [
        ['nose', 0.05, 0.56, 0.44, 0.67, 'trim'], ['nose', 0.05, 0.56, 0.67, 0.677, 'chrome'], ['nose', 0.05, 0.56, 0.433, 0.44, 'chrome'],
        ['nose', 0.1, 0.52, 0.55, 0.562, 'chrome', {off: 0.005}], ['nose', 0.58, 0.86, 0.43, 0.68, 'trim'], ['nose', 0.5, 0.74, 0.27, 0.31, 'amber'],
        ['side', 1.9, 2.0, 0.6, 0.64, 'amber'], ['side', -2.2, -2.1, 0.6, 0.64, 'red'],
        ['side', 0.66, 0.667, 0.26, 0.82, 'seam'], ['side', -0.64, -0.633, 0.26, 0.85, 'seam'], ['side', -0.58, -0.44, 0.725, 0.747, 'chrome', {off: 0.005}],
        ['side', -2.3, -0.75, 0.79, 0.832, 'black', {box: 'dk', off: 0.014}], ['side', -2.3, -1.85, 0.7, 0.792, 'black', {box: 'dk', off: 0.01}], ['side', -0.98, 0.98, 0.235, 0.29, 'black'],
        ['top', 0.68, 0.82, -0.7, 0.7, 'trim'], ['top', 0.84, 2.1, 0.7, 0.706, 'seam'], ['top', -2.35, -1.78, 0.72, 0.726, 'seam'], ['top', -2.355, -2.347, -0.72, 0.72, 'seam'],
        ['tail', -0.88, 0.88, 0.5, 0.72, 'trim'], ['tail', 0.56, 0.85, 0.54, 0.68, 'red', {off: 0.005}], ['tail', 0.26, 0.52, 0.54, 0.68, 'red', {off: 0.005}], ['tail', 0.36, 0.42, 0.58, 0.64, 'clear', {off: 0.008}]],
      parts: [
        ['cyl', 2.18, 2.245, 0.6, 0.81, 0.455, 0.665, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.19, 2.252, 0.615, 0.795, 0.47, 0.65, 'lens', {axis: 'u', lens: 1}],
        ['round', 2.18, 2.27, -0.055, 0.055, 0.43, 0.7, 'paint', {rr: 0.02, one: 1}], ['box', 2.268, 2.276, -0.03, 0.03, 0.54, 0.6, 'flag', {one: 1}],   // the bridge down the middle and our plain badge
        ['round', 2.2, 2.285, -0.9, 0.9, 0.34, 0.41, 'chrome', {rr: 0.025}], ['round', 1.95, 2.24, 0.875, 0.945, 0.34, 0.41, 'chrome', {rr: 0.02}],
        ['box', 2.28, 2.289, -0.15, 0.15, 0.24, 0.36, 'plate', {one: 1}],
        ['round', 0.98, 1.6, -0.3, 0.3, 0.8, 0.85, 'black', {rr: 0.02, one: 1}], ['round', 1.03, 1.56, -0.25, 0.25, 0.84, 0.95, 'black', {rr: 0.035, one: 1, zf: 0.93}],   // the shaker, in its hole in the hood
        ['box', 1.558, 1.564, 0.03, 0.21, 0.865, 0.915, 'trim'],
        ['round', -2.457, -2.37, -0.9, 0.9, 0.38, 0.48, 'chrome', {rr: 0.03}], ['round', -2.4, -2.14, 0.875, 0.948, 0.38, 0.48, 'chrome', {rr: 0.02}],
        ['box', -2.463, -2.45, -0.15, 0.15, 0.27, 0.39, 'plate', {one: 1}], ['box', -2.42, -2.395, -0.1, 0.1, 0.63, 0.66, 'chrome', {one: 1}],
        ['round', -2.41, -2.25, -0.86, 0.86, 0.855, 0.88, 'paint', {rr: 0.012}],
        ['box', -2.45, -2.24, 0.42, 0.6, 0.255, 0.32, 'chrome'],
        ['round', 0.42, 0.54, 0.85, 0.99, 0.84, 0.94, 'paint', {rr: 0.03, one: 1}], ['round', 0.42, 0.54, -0.99, -0.85, 0.84, 0.94, 'paint', {rr: 0.03, one: 1}],
        ['cyl', 1.98, 2.02, 0.6, 0.64, 0.77, 0.81, 'chrome', {axis: 'z'}], ['box', 0.7, 0.74, 0.05, 0.42, 0.838, 0.852, 'trim']],   // hood pins, wipers
      wheel: {style: 'alloy', spokes: 5, hub: '#b4b6b4'}}
  },
  roster: {tier: 3, name: "Plymouth 'Cuda Hemi", price: 180000, years: [1970, 1971]},
  family: "Plymouth 'Cuda", gen: '3rd generation 426 Hemi',
  engine: ['Plymouth 426 Hemi V8', 360], maker: 'chrysler', engineCost: 16000,
  swaps: ['viper96'], swapInto: [], esl: 'lumpy',
  sound: ['v8', {lope: 0.45, gain: 1.3, pk1: [66, 13], rasp: 0.2}],
  autoBox: {gears: [2.45, 1.45, 1.0], name: 'TorqueFlite three-speed automatic'},
  cabin: {dash: 'seventies', cluster: 'five', seat: 'bucket', seatCol: '#1b1b1b', pat: 'pleat', rear: 'plus2', hardtop: true, wheel: 'three', knob: 'tball', hb: 'pedal', console: 'long', accent: '#4c3222', headrest: true, wing: false},
  // A blue shield with a white wave and a star of light over it: our own drawing, not the maker's mark
  badge: ['Plymouth', '<path d="M7 8h26v13c0 7-6 11-13 13C13 32 7 28 7 21z" fill="#23406e" stroke="#d4d6d8" stroke-width="2"/><path d="M10 23q5-5 10 0t10 0" fill="none" stroke="#eef0f2" stroke-width="2.6" stroke-linecap="round"/><path d="M20 10.500v8M16 14.500h8" stroke="#e8c14a" stroke-width="2.200" stroke-linecap="round"/>']
}, {extra: [['k', -1.0, 0.56, -0.772, 0.772, 0.82, 0.878]]});   // (the seal under the side glass in the box model)
}
