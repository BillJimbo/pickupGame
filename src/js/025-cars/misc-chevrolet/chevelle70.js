// The 1970 Chevrolet Chevelle SS 454 with the LS6: the biggest engine of the muscle car years in Chevrolet's mid-size two-door, one
// Holley four-barrel, 450 hp gross at 5,600 rpm and 678 Nm at 3,600, the close-ratio Muncie M22 "rock crusher" four-speed and a
// 3.31 axle, about 1,800 kg.
// Its real size: 5.009 m long, 1.915 wide, 1.335 high, 2.845 m between the axles, a 1.52 m track, F70-14 tires.
// The look: four round lamps outside a black grille cut in two by a slim bar, a domed hood with two broad black stripes that carry on
// over the deck, squared flanks bulging round both wheels, a fastish rear window and the tail lamps set in the rear bumper.
{
defineLoft('chevelle70', {
  car: {
    fuel: 'carb',
    short: 'Chevelle SS 454', year: 1970, drive: 'rear', mass: 1800, r: 0.335, fd: 3.31, gears: [2.2, 1.64, 1.28, 1.0], rev: 2.27, gate: 'p4',
    hp: 450, hpRpm: 5600, peakTq: 678, tqPeak: 3600, idle: 800, redline: 6000, gaugeMax: 8000, wb: 2.845, front: 0.57, cyl: 8, inertia: 3,
    grip: [0.775, 0.775], launchGrip: 1.17, eyeH: 1.08, eyeHor: 0.45, paint: '#9c1420', lowFrac: 0.68, idleTq: 0.33, cgH: 0.54, dragMul: 1.08,
    engine: '454 LS6 V8, an 800 cfm Holley: 450 hp at 5,600 rpm, 678 Nm at 3,600 rpm (gross)', note: 'Most of the pull arrives before you have finished asking. Feed it in',
    blurb: 'A 1970 Chevelle SS with the LS6 454: 450 gross horsepower, more than anything else Detroit would sell you that year. It came with a back seat, for witnesses.',
    dims: {len: 5.009, wid: 1.915, hgt: 1.335},
    shape: {track: 0.761, tw: 0.105, hub: '#a9abaa', axles: [-1.4225, 1.4225]},
    ix: {dash: '#191818', trim: '#262424', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.9575, nose: [2.05, 2.32, 6], tail: [-2.38, -2.585, 6], arch: [[0.375, 0.345], [0.385, 0.35]], rt: 0.06, rb: 0.07, bulge: 0.045,
      wv: [[-2.585, 0.96], [-2.1, 0.985], [-1.42, 1], [-0.75, 0.975], [0.6, 0.975], [1.42, 1], [2.05, 0.985], [2.32, 0.965]],
      zs: [[-2.585, 0.77], [-2.55, 0.85], [-2.3, 0.88], [-1.5, 0.905], [-1.1, 0.895], [-0.7, 0.86], [0.2, 0.845], [0.75, 0.84], [1.5, 0.835], [2.2, 0.8], [2.32, 0.75]],
      cr: [[-2.585, 0], [-2.5, -0.005], [-1.85, -0.01], [0.72, 0], [0.95, 0.04], [1.9, 0.045], [2.2, 0.015], [2.32, 0]],
      zb: [[-2.585, 0.33], [-2.4, 0.27], [-2.0, 0.22], [2.0, 0.21], [2.2, 0.23], [2.32, 0.26]],
      gh: {
        zr: [[-1.86, 0.88], [-1.68, 0.945], [-1.45, 1.055], [-1.2, 1.175], [-1.0, 1.262], [-0.8, 1.315], [-0.45, 1.333], [-0.08, 1.33], [0.06, 1.295], [0.26, 1.165], [0.48, 1.0], [0.66, 0.87], [0.74, 0.825]],
        Wb: [[-1.86, 0.72], [-1.3, 0.8], [0.35, 0.8], [0.74, 0.74]], Wt: [[-1.86, 0.6], [-1.0, 0.66], [0.0, 0.67], [0.74, 0.61]],
        ws: [0.03, 0.0], rw: [-0.98, -1.01], side: [0.64, -1.12, 0.6, 0.87], lean: true, pillars: [[-0.64, -0.628, 'chrome']]},
      decals: [
        ['nose', -0.44, 0.44, 0.48, 0.71, 'trim'], ['nose', 0.44, 0.92, 0.48, 0.71, 'cover'], ['nose', -0.44, 0.44, 0.583, 0.607, 'chrome', {off: 0.006}], ['nose', -0.92, 0.92, 0.71, 0.72, 'chrome'],
        ['nose', -0.42, 0.42, 0.53, 0.534, 'black', {off: 0.004, box: 0}], ['nose', -0.42, 0.42, 0.655, 0.659, 'black', {off: 0.004, box: 0}],
        ['nose', 0.5, 0.74, 0.3, 0.35, 'amber'],
        ['side', 2.02, 2.12, 0.42, 0.46, 'amber'], ['side', -2.4, -2.3, 0.6, 0.64, 'red'],
        ['side', 0.7, 0.707, 0.26, 0.83, 'seam'], ['side', -0.7, -0.693, 0.26, 0.86, 'seam'], ['side', -0.64, -0.5, 0.745, 0.767, 'chrome', {off: 0.005}],
        ['side', -1.02, 1.02, 0.24, 0.275, 'chrome'], ['side', 1.86, 2.0, 0.7, 0.735, 'chrome', {off: 0.005}],
        ['top', 0.86, 2.24, 0.12, 0.44, 'black', {off: 0.006}], ['top', 0.86, 2.24, 0.455, 0.467, 'black', {off: 0.006}], ['top', -2.54, -1.9, 0.12, 0.44, 'black', {off: 0.006}], ['top', -2.54, -1.9, 0.455, 0.467, 'black', {off: 0.006}],
        ['top', 0.7, 0.84, -0.72, 0.72, 'trim'], ['top', 0.86, 2.22, 0.74, 0.746, 'seam'], ['top', -2.54, -1.9, 0.76, 0.766, 'seam'],
        ['tail', -0.86, 0.86, 0.6, 0.72, 'trim'], ['tail', -0.88, 0.88, 0.722, 0.73, 'chrome']],
      parts: [
        ['cyl', 2.27, 2.33, 0.69, 0.87, 0.505, 0.685, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.28, 2.337, 0.7, 0.86, 0.515, 0.675, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 2.27, 2.334, 0.49, 0.67, 0.505, 0.685, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.28, 2.341, 0.5, 0.66, 0.515, 0.675, 'lens', {axis: 'u', lens: 1}],
        ['box', 2.32, 2.338, -0.08, 0.08, 0.56, 0.63, 'black', {one: 1}],                                          // a plain block where the badge would be
        ['round', 2.24, 2.36, -0.93, 0.93, 0.37, 0.46, 'chrome', {rr: 0.03}], ['round', 2.04, 2.3, 0.9, 0.956, 0.37, 0.46, 'chrome', {rr: 0.02}],
        ['box', 2.355, 2.363, -0.15, 0.15, 0.25, 0.37, 'plate', {one: 1}],
        ['round', 0.8, 0.92, -0.42, 0.42, 0.84, 0.885, 'trim', {rr: 0.015, one: 1}],                                // the cowl flap at the back of the dome
        ['round', -2.65, -2.54, -0.93, 0.93, 0.4, 0.58, 'chrome', {rr: 0.035}], ['round', -2.58, -2.36, 0.9, 0.956, 0.4, 0.58, 'chrome', {rr: 0.025}],
        ['box', -2.656, -2.64, 0.46, 0.82, 0.445, 0.54, 'red'], ['box', -2.656, -2.64, 0.36, 0.45, 0.455, 0.53, 'clear'], ['box', -2.656, -2.64, -0.15, 0.15, 0.43, 0.55, 'plate', {one: 1}],
        ['box', -2.6, -2.58, -0.1, 0.1, 0.645, 0.68, 'chrome', {one: 1}],
        ['cyl', -2.64, -2.4, 0.5, 0.57, 0.26, 0.33, 'chrome', {axis: 'u'}],
        ['round', 0.44, 0.56, -1.01, -0.88, 0.85, 0.955, 'paint', {rr: 0.03, one: 1}], ['round', 0.44, 0.56, 0.88, 1.01, 0.85, 0.955, 'paint', {rr: 0.03, one: 1}],
        ['cyl', 2.04, 2.08, 0.6, 0.64, 0.8, 0.84, 'chrome', {axis: 'z'}], ['box', 0.72, 0.76, 0.05, 0.42, 0.848, 0.862, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#a9abaa'}}
  },
  roster: {tier: 3, name: 'Chevrolet Chevelle SS 454', price: 95000, years: [1970, 1970]},
  family: 'Chevrolet Chevelle', gen: '2nd generation SS 454 LS6',
  engine: ['Chevrolet 454 LS6 V8', 310], maker: 'gm', engineCost: 11000,
  swaps: ['caprice66', 'ls1', 'vette6'], swapInto: ['caprice66', 'vette3'], esl: 'lumpy',
  sound: ['v8', {lope: 0.42, gain: 1.3, pk1: [60, 13], rasp: 0.17}],
  autoBox: {gears: [2.48, 1.48, 1.0], name: 'Turbo-Hydramatic 400 three-speed automatic'},
  cabin: {dash: 'seventies', cluster: 'five', seat: 'bucket', seatCol: '#1c1b1b', pat: 'pleat', rear: 'bench', hardtop: true, wheel: 'three', knob: 'ball', hb: 'pedal', console: 'short', accent: '#1f1f20', headrest: true, wing: false}
}, {extra: [['k', -1.12, 0.58, -0.8, 0.8, 0.83, 0.888]]});   // (the seal under the side glass in the box model)
}
