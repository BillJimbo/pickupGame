// The 1969 Chevrolet Camaro Z/28: built so Chevrolet could race it, with a 302 made from the 327's block and the 283's short crank to
// slip under a 5.0 liter limit. 290 hp gross at 5,800 rpm on paper (more in life), 393 Nm at 4,200, happy past 7,000; the close-ratio
// Muncie M21 four-speed, a 3.73 axle, front discs, quick steering, about 1,570 kg.
// Its real size: 4.724 m long, 1.880 wide, 1.311 high, 2.746 m between the axles, a 1.51 m track, E70-15 tires.
// The look: a deep V of a grille with one round lamp each side, a raised cowl-intake hood, two wide white stripes over hood and
// deck, creases trailing back from both wheel openings, slots ahead of the rear wheels, and small spoilers at both ends.
{
defineLoft('camaro69', {
  car: {
    fuel: 'carb',
    short: 'Camaro Z/28', year: 1969, drive: 'rear', mass: 1570, r: 0.33, fd: 3.73, gears: [2.2, 1.64, 1.27, 1.0], rev: 2.26, gate: 'p4',
    hp: 290, hpRpm: 5800, peakTq: 393, tqPeak: 4200, idle: 900, redline: 7000, gaugeMax: 8000, wb: 2.746, front: 0.56, cyl: 8, inertia: 2.6,
    grip: [0.85, 0.85], eyeH: 1.06, eyeHor: 0.45, paint: '#1f4f9a', lowFrac: 0.62, idleTq: 0.28, cgH: 0.52, dragMul: 1.03,
    engine: '302 V8, solid lifters and a big Holley: 290 hp at 5,800 rpm, 393 Nm at 4,200 rpm (gross)', note: 'Nothing happens under 4,000. Then everything does',
    blurb: 'A 1969 Camaro Z/28: a small V8 with a race cam, a close-ratio four-speed and stripes. Chevrolet said 290 horsepower. Chevrolet was being modest.',
    dims: {len: 4.724, wid: 1.88, hgt: 1.311},
    shape: {track: 0.756, tw: 0.1, hub: '#9a9c9c', axles: [-1.373, 1.373]},
    ix: {dash: '#181818', trim: '#242424', hoodY: 0.62, long: true, wheel: 3, cluster: 'pod'},
    smooth: {
      W: 0.94, nose: [1.88, 2.235, 4.5], tail: [-2.18, -2.39, 5], arch: [[0.38, 0.345], [0.38, 0.345]], rt: 0.055, rb: 0.07, bulge: 0.045,
      wv: [[-2.39, 0.94], [-1.95, 0.985], [-1.37, 1], [-0.75, 0.97], [0.6, 0.97], [1.37, 1], [1.9, 0.985], [2.235, 0.95]],
      zs: [[-2.39, 0.77], [-2.35, 0.845], [-2.1, 0.875], [-1.45, 0.905], [-1.1, 0.89], [-0.7, 0.85], [0.2, 0.835], [0.7, 0.83], [1.4, 0.82], [2.05, 0.785], [2.235, 0.735]],
      cr: [[-2.39, 0], [-2.3, -0.005], [-1.75, -0.01], [0.7, 0], [0.84, 0.05], [1.7, 0.04], [2.05, 0.015], [2.235, 0]],
      zb: [[-2.39, 0.33], [-2.2, 0.27], [-1.85, 0.21], [1.85, 0.2], [2.1, 0.22], [2.235, 0.25]],
      gh: {
        zr: [[-1.8, 0.875], [-1.62, 0.945], [-1.38, 1.06], [-1.15, 1.175], [-0.96, 1.25], [-0.75, 1.297], [-0.4, 1.311], [-0.08, 1.306], [0.06, 1.268], [0.26, 1.14], [0.48, 0.975], [0.65, 0.85], [0.72, 0.81]],
        Wb: [[-1.8, 0.68], [-1.25, 0.77], [0.35, 0.775], [0.72, 0.72]], Wt: [[-1.8, 0.57], [-0.95, 0.63], [0.0, 0.64], [0.72, 0.59]],
        ws: [0.03, 0.0], rw: [-0.93, -0.96], side: [0.62, -1.02, 0.6, 0.86], lean: true, pillars: [[-0.62, -0.608, 'chrome']]},
      decals: [
        ['nose', -0.86, 0.86, 0.44, 0.69, 'trim'], ['nose', -0.56, 0.56, 0.69, 0.698, 'chrome'], ['nose', -0.56, 0.56, 0.62, 0.625, 'chrome', {off: 0.005}], ['nose', -0.56, 0.56, 0.55, 0.555, 'chrome', {off: 0.005}], ['nose', -0.56, 0.56, 0.48, 0.485, 'chrome', {off: 0.005}],
        ['nose', 0.17, 0.174, 0.45, 0.685, 'chrome', {off: 0.005}], ['nose', 0.34, 0.344, 0.45, 0.685, 'chrome', {off: 0.005}], ['nose', 0.51, 0.514, 0.45, 0.685, 'chrome', {off: 0.005}],
        ['nose', 0.52, 0.74, 0.28, 0.33, 'amber'],
        ['side', 1.92, 2.02, 0.42, 0.46, 'amber'], ['side', -2.24, -2.14, 0.53, 0.57, 'red'],
        ['side', 0.66, 0.667, 0.26, 0.82, 'seam'], ['side', -0.66, -0.653, 0.26, 0.85, 'seam'], ['side', -0.6, -0.46, 0.725, 0.747, 'chrome', {off: 0.005}],
        ['side', -0.35, 0.99, 0.625, 0.634, 'seam'], ['side', -2.15, -1.76, 0.625, 0.634, 'seam'],                 // the creases off the wheel openings
        ['side', -0.78, -0.76, 0.5, 0.62, 'trim'], ['side', -0.83, -0.81, 0.5, 0.62, 'trim'], ['side', -0.88, -0.86, 0.5, 0.62, 'trim'], ['side', -0.93, -0.91, 0.5, 0.62, 'trim'],
        ['side', -0.97, 0.97, 0.235, 0.265, 'chrome'],
        ['top', 0.84, 2.12, 0.13, 0.42, 'white', {off: 0.006}], ['top', 0.84, 2.12, 0.435, 0.45, 'white', {off: 0.006}], ['top', -2.34, -1.84, 0.13, 0.42, 'white', {off: 0.006}], ['top', -2.34, -1.84, 0.435, 0.45, 'white', {off: 0.006}],
        ['top', 0.68, 0.82, -0.7, 0.7, 'trim'], ['top', 0.84, 2.1, 0.72, 0.726, 'seam'], ['top', -2.34, -1.84, 0.74, 0.746, 'seam'],
        ['tail', -0.86, 0.86, 0.52, 0.72, 'trim'], ['tail', 0.42, 0.84, 0.555, 0.69, 'red', {off: 0.005}], ['tail', 0.555, 0.565, 0.55, 0.695, 'trim', {off: 0.008}], ['tail', 0.695, 0.705, 0.55, 0.695, 'trim', {off: 0.008}]],
      parts: [
        ['cyl', 2.17, 2.235, 0.61, 0.81, 0.465, 0.665, 'chrome', {axis: 'u', box: 0}], ['cyl', 2.18, 2.243, 0.625, 0.795, 0.48, 0.65, 'lens', {axis: 'u', lens: 1}],
        ['round', 2.17, 2.28, -0.89, 0.89, 0.365, 0.43, 'chrome', {rr: 0.025}], ['round', 1.93, 2.22, 0.865, 0.935, 0.365, 0.43, 'chrome', {rr: 0.02}],
        ['box', 2.275, 2.283, -0.15, 0.15, 0.24, 0.36, 'plate', {one: 1}], ['box', 2.232, 2.246, -0.07, 0.07, 0.555, 0.61, 'chrome', {one: 1}],
        ['round', 2.05, 2.24, -0.72, 0.72, 0.17, 0.25, 'trim', {rr: 0.02}],                                         // the chin spoiler
        ['round', 0.77, 0.86, -0.36, 0.36, 0.83, 0.882, 'trim', {rr: 0.012, one: 1}],                               // the hood's scoop, open at the windshield
        ['round', -2.444, -2.35, -0.89, 0.89, 0.385, 0.475, 'chrome', {rr: 0.03}], ['round', -2.39, -2.15, 0.865, 0.936, 0.385, 0.475, 'chrome', {rr: 0.02}],
        ['box', -2.45, -2.437, -0.15, 0.15, 0.265, 0.385, 'plate', {one: 1}], ['box', -2.405, -2.38, -0.08, 0.08, 0.61, 0.65, 'chrome', {one: 1}],
        ['round', -2.42, -2.26, -0.84, 0.84, 0.865, 0.935, 'paint', {rr: 0.015, zf: 0.895}],                        // the ducktail
        ['cyl', -2.43, -2.2, 0.5, 0.57, 0.26, 0.33, 'chrome', {axis: 'u'}],
        ['round', 0.42, 0.54, -0.98, -0.84, 0.84, 0.935, 'chrome', {rr: 0.03, one: 1}], ['box', 0.7, 0.74, 0.05, 0.42, 0.838, 0.852, 'trim']],
      wheel: {style: 'alloy', spokes: 5, hub: '#9a9c9c'}}
  },
  roster: {tier: 3, name: 'Chevrolet Camaro Z/28', price: 78000, years: [1967, 1969]},
  family: 'Chevrolet Camaro', gen: '1st generation Z/28',
  engine: ['Chevrolet DZ 302 V8', 245], maker: 'gm', engineCost: 8000,
  swaps: ['ls1', 'vette2', 'vette3', 'vette6'], swapInto: ['camaro86', 'vette1'], esl: 'lumpy',
  sound: ['v8', {lope: 0.5, gain: 1.2, pk1: [78, 12], rasp: 0.24}],
  cabin: {dash: 'padded', cluster: 'pod', seat: 'bucket', seatCol: '#1a1a1b', pat: 'pleat', rear: 'plus2', hardtop: true, wheel: 'wood', knob: 'ball', hb: 'pedal', console: 'long', accent: '#5a3d26', headrest: true, stackG: true, wing: false}
}, {extra: [['k', -1.02, 0.56, -0.772, 0.772, 0.82, 0.878]]});   // (the seal under the side glass in the box model)
}
