// The 2021 Toyota 4Runner TRD Off-Road (the fifth generation, N280, 2010-2024, here with the 2014 facelift's face): still
// body-on-frame on the Prado's ladder chassis, with the 1GR-FE 4.0 V6 (dual VVT-i, 270 hp at 5,600 rpm, 377 Nm at 4,400
// rpm), the A750F five-speed automatic (the only gearbox it came with in America) and part-time four-wheel drive: rear
// drive in 2H, the front axle locked in for 4H and 4L (a 2.566 low range), 3.73 axles, a locking rear differential,
// Crawl Control and Bilstein shocks. The gears below are the FJ Cruiser's RA61F six-speed manual, which Bill can graft
// in. 4.86 m long (191.3 in), 1.925 wide over the flares, 1.816 high on its roof rails, axles 2.79 m apart, 1.605 m
// track, 265/70R17 all-terrain tires, about 2,155 kg. The look: angular headlamps sweeping back over the fenders, a big
// dark grille, the hood scoop, a bumper with black vertical fangs at the corners round the fog lamps, squared-off
// blistered flares, the upswept rear quarter windows, a roof rack, and the roll-down rear window under a spoiler.
defineCar('runner14', {
  car: {
    short: '4Runner TRD', year: 2021, drive: 'rear', partTime: true, mass: 2155, r: 0.4015, fd: 3.73, gears: [4.171, 2.19, 1.488, 1.193, 1.0, 0.799], gate: 'l6', lowRange: 2.566,
    hp: 270, hpRpm: 5600, peakTq: 377, tqPeak: 4400, idle: 650, redline: 6000, gaugeMax: 7000, wb: 2.79, front: 0.53, cyl: 6, inertia: 3,
    grip: [0.83, 0.83], eyeH: 1.5, eyeHor: 0.47, paint: '#8c1b20', cgH: 0.84, dragMul: 1.42, lowFrac: 0.76, idleTq: 0.36, stallRpm: 2100,
    travel: [0.19, 0.24], offGrip: 0.8, offDrag: 0.7, cam: {kind: 'vvt', name: 'Dual VVT-i'},
    engine: '1GR-FE 4.0 V6 with dual VVT-i: 270 hp at 5,600 rpm, 377 Nm at 4,400 rpm', note: 'No clutch: R, N, D and it shifts itself. Part-time four-wheel drive: {k:h} goes 2H, 4H, 4L (low range only stopped in neutral). Bill can graft in an FJ Cruiser six-speed',
    blurb: 'A 2021 Toyota 4Runner TRD Off-Road: the old-school body-on-frame holdout, with the 4.0 V6, a five-speed automatic, part-time four-wheel drive with a low range and a locking rear differential, all-terrain tires and the rear window that still rolls down.',
    dims: {len: 4.86, wid: 1.925, hgt: 1.816},
    shape: {track: 0.8025, tw: 0.133, hub: '#4a4c4e', axles: [-1.395, 1.395], parts: parts(
      // The front bumper: the body-color upper part in a middle and two corners, the black lower valance with its wide
      // intake, the black vertical fangs at the corners round the fog lamps, the sides wrapping back to the wheels and
      // the black skid plate under it all
      full('p', 2.18, 2.33, 0.46, 0.56, 0.82), sym('p', 2.1, 2.3, 0.46, 0.93, 0.56, 0.82),
      full('k', 2.12, 2.31, 0.84, 0.44, 0.56), full('i', 2.31, 2.315, 0.42, 0.47, 0.54),
      sym('k', 2.22, 2.305, 0.62, 0.8, 0.5, 0.79), sym('hl', 2.305, 2.311, 0.66, 0.76, 0.56, 0.62),
      sym('k', 1.9, 2.12, 0.8, 0.93, 0.48, 0.56), full('p', 1.86, 2.1, 0.93, 0.56, 0.9),
      full('k', 1.75, 2.15, 0.55, 0.38, 0.45),
      // The face: the nose in paint, the big dark grille with a bar across it and a plain badge, the angular headlamps
      // reaching back over the fender tops, their amber turn signals and the amber side markers
      nose(2.06, 2.24, 0.93, 0.82, 1.12, 0.48),
      full('k', 2.24, 2.26, 0.48, 0.82, 1.1), full('i', 2.26, 2.264, 0.44, 0.95, 0.985), full('c', 2.26, 2.27, 0.07, 0.99, 1.06),
      sym('hl', 2.2, 2.25, 0.48, 0.9, 0.94, 1.1), sym('hlt', 1.98, 2.2, 0.72, 0.93, 1.06, 1.115), sym('am', 2.25, 2.254, 0.8, 0.9, 0.95, 1.02),
      sym('am', 2.1, 2.18, 0.93, 0.935, 0.92, 0.98),
      // The fenders and the hood, stepping up to the cowl, with the scoop near its front
      full('p', 0.96, 2.06, 0.93, 0.9, 1.12), full('p', 1.55, 2.2, 0.88, 1.12, 1.15), full('p', 0.8, 1.55, 0.88, 1.12, 1.19),
      full('p', 1.5, 1.85, 0.32, 1.15, 1.215), full('k', 1.85, 1.86, 0.26, 1.16, 1.205),
      full('p', 0.78, 0.96, 0.93, 0.5, 1.19), full('k', 0.74, 0.84, 0.86, 1.19, 1.22),                       // behind the wheel, the cowl
      // The squared-off flares round the front wheel in paint with a black lip, standing out to 1.925 m; the well
      sym('p', 0.96, 1.86, 0.93, 0.9625, 0.86, 0.94), sym('p', 1.78, 1.86, 0.93, 0.9625, 0.56, 0.86), sym('p', 0.96, 1.04, 0.93, 0.9625, 0.56, 0.86),
      sym('p', 1.66, 1.86, 0.93, 0.9625, 0.76, 0.86), sym('p', 0.96, 1.14, 0.93, 0.9625, 0.76, 0.86), sym('k', 1.14, 1.66, 0.93, 0.958, 0.84, 0.86),
      full('k', 0.98, 1.84, 0.66, 0.48, 0.88),
      // The four doors over black sills, the belt molding, door handles and black mirrors
      full('p', -0.96, 0.78, 0.93, 0.5, 1.24), sym('k', -0.96, 0.96, 0.93, 0.95, 0.47, 0.58),
      sym('ks', -2.32, 0.78, 0.93, 0.935, 1.232, 1.245),
      sym('ks', 0.24, 0.38, 0.93, 0.937, 1.1, 1.135), sym('ks', -0.7, -0.56, 0.93, 0.937, 1.1, 1.135),
      sym('k', 0.56, 0.74, 0.88, 1.06, 1.22, 1.38),
      // The rear quarters over the rear wheels with their flares and well, the black lower edge behind, the fuel door on the left
      full('p', -1.86, -0.96, 0.93, 0.9, 1.24), full('p', -2.49, -1.86, 0.93, 0.52, 1.24),
      sym('p', -1.86, -0.96, 0.93, 0.9625, 0.86, 0.94), sym('p', -1.86, -1.78, 0.93, 0.9625, 0.56, 0.86), sym('p', -1.04, -0.96, 0.93, 0.9625, 0.56, 0.86),
      sym('p', -1.86, -1.66, 0.93, 0.9625, 0.76, 0.86), sym('p', -1.14, -0.96, 0.93, 0.9625, 0.76, 0.86), sym('k', -1.66, -1.14, 0.93, 0.958, 0.84, 0.86),
      full('k', -1.84, -0.98, 0.66, 0.48, 0.88), sym('k', -2.4, -1.86, 0.93, 0.95, 0.5, 0.58),
      [['p', -1.72, -1.54, -0.936, -0.93, 1.02, 1.16]],
      // The tail: the tail lamps in the upper corners wrapping onto the sides, with their clear reversing lenses; the
      // hatch's edges, the plate under a chrome bar and badge, the bumper (body color over black) with its step pad and
      // reflectors, the hitch receiver and the tailpipe on the left
      sym('tl', -2.5, -2.48, 0.62, 0.93, 1.02, 1.22), sym('tl', -2.48, -2.3, 0.93, 0.937, 1.04, 1.22), sym('c', -2.503, -2.5, 0.64, 0.74, 1.04, 1.1),
      sym('k', -2.495, -2.49, 0.6, 0.62, 0.78, 1.24),
      full('k', -2.494, -2.49, 0.22, 0.86, 1.05), full('w', -2.498, -2.494, 0.16, 0.88, 1.03),
      full('c', -2.496, -2.49, 0.42, 1.07, 1.1), full('c', -2.5, -2.496, 0.06, 1.11, 1.16),
      full('p', -2.529, -2.42, 0.9, 0.56, 0.78), full('k', -2.52, -2.4, 0.88, 0.48, 0.56), full('i', -2.525, -2.44, 0.6, 0.78, 0.786),
      sym('tr', -2.531, -2.529, 0.68, 0.86, 0.64, 0.68),
      full('k', -2.52, -2.4, 0.05, 0.41, 0.48), [['c', -2.52, -2.38, -0.66, -0.58, 0.42, 0.48]],
      // Underneath: the frame and floor, and the rear axle's differential hanging lowest
      full('k', -2.36, 1.75, 0.64, 0.36, 0.5), full('k', -1.49, -1.3, 0.15, 0.245, 0.42),
      // The greenhouse, narrowing as it rises: the windshield raked back in steps, the side glass, the roof, the hatch's
      // glass between body-color D-pillars, and the quarter windows' lower edge sweeping steeply up toward the back
      full('g', -2.32, 0.8, 0.88, 1.24, 1.41), full('g', -2.32, 0.54, 0.85, 1.41, 1.58), full('g', -2.32, 0.3, 0.82, 1.58, 1.75),
      full('r', -2.48, 0.24, 0.81, 1.75, 1.78),
      full('g', -2.48, -2.32, 0.7, 1.27, 1.72), sym('r', -2.48, -2.32, 0.7, 0.89, 1.24, 1.75),
      sym('r', -2.32, -2.1, 0.865, 0.885, 1.24, 1.52), sym('r', -2.1, -1.88, 0.865, 0.885, 1.24, 1.42), sym('r', -1.88, -1.66, 0.865, 0.885, 1.24, 1.33),
      // The black B- and C-pillars, following the glass's steps
      sym('rk', -0.3, -0.22, 0.875, 0.886, 1.24, 1.41), sym('rk', -0.3, -0.22, 0.845, 0.856, 1.41, 1.58), sym('rk', -0.3, -0.22, 0.815, 0.826, 1.58, 1.75),
      sym('rk', -1.25, -1.15, 0.875, 0.886, 1.24, 1.41), sym('rk', -1.25, -1.15, 0.845, 0.856, 1.41, 1.58), sym('rk', -1.25, -1.15, 0.815, 0.826, 1.58, 1.75),
      // The spoiler over the hatch with its high brake lamp, the roof rails and two crossbars
      full('s', -2.52, -2.4, 0.74, 1.72, 1.77), full('tr', -2.523, -2.52, 0.15, 1.73, 1.75),
      sym('rk', -2.2, -0.05, 0.62, 0.69, 1.78, 1.816), full('rk', -0.95, -0.9, 0.62, 1.79, 1.81), full('rk', -1.95, -1.9, 0.62, 1.79, 1.81))},
    ix: {dash: '#1f2022', trim: '#2c2d30', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true, screen: true},
    // The realistic body: slab sides on squared, blistered flares (the fender step round each wheel), a flat hood with
    // its scoop and a blunt face; the greenhouse with a raked windshield, a flat roof, an upright hatch under a spoiler,
    // black B- and C-pillars and the quarter windows' upswept lower edge
    smooth: {
      W: 0.9625, nose: [2.06, 2.26, 5], tail: [-2.44, -2.49, 8], arch: [0.46, 0.41],
      wv: [[-2.49, 0.98], [-2.3, 1], [1.95, 1], [2.26, 0.96]],
      zs: [[-2.49, 1.2], [-2.46, 1.24], [0.78, 1.24], [0.86, 1.19], [1.55, 1.17], [2.1, 1.15], [2.2, 1.13], [2.26, 1.08]],
      cr: [[-2.49, 0], [0.86, 0], [1.0, 0.015], [2.1, 0.015], [2.26, 0]],
      zb: [[-2.49, 0.78], [-2.44, 0.54], [-2.2, 0.49], [1.9, 0.49], [2.1, 0.8], [2.26, 0.82]],
      rt: [[-2.49, 0.04], [0.78, 0.04], [0.9, 0.06], [2.26, 0.06]], rb: 0.05, bulge: 0.015,
      fender: {z: [[-2.49, 0.58], [-1.98, 0.58], [-1.86, 0.94], [-0.96, 0.94], [-0.86, 0.58], [0.86, 0.58], [0.96, 0.94], [1.86, 0.94], [1.98, 0.58], [2.26, 0.58]],
        in: [[-2.49, 0.02], [-1.98, 0.02], [-1.86, 0.033], [-0.96, 0.033], [-0.86, 0.02], [0.86, 0.02], [0.96, 0.033], [1.86, 0.033], [1.98, 0.02], [2.26, 0.02]]},
      gh: {
        zr: [[-2.48, 1.74], [-2.42, 1.755], [-0.5, 1.765], [0.0, 1.762], [0.15, 1.71], [0.35, 1.58], [0.55, 1.44], [0.72, 1.31], [0.84, 1.2]],
        Wb: [[-2.48, 0.86], [-2.3, 0.885], [0.65, 0.885], [0.84, 0.86]], Wt: [[-2.48, 0.77], [-2.3, 0.81], [0.0, 0.82], [0.35, 0.79], [0.84, 0.76]],
        ws: [0.1, 0.07], side: [0.76, -2.3, 0.05, 1.28], pillars: [[-0.3, -0.22, 'trim'], [-1.25, -1.15, 'trim']],
        back: {win: [1.28, 1.7], inset: 0.16}},
      decals: [
        ['nose', 0.48, 0.92, 0.94, 1.1, 'lens', {lens: 1}], ['nose', 0.8, 0.9, 0.95, 1.02, 'amber'],           // the angular headlamps
        ['top', 1.98, 2.2, 0.72, 0.93, 'lens'],                                                                // reaching back over the fenders
        ['nose', -0.48, 0.48, 0.82, 1.1, 'trim'], ['nose', -0.44, 0.44, 0.95, 0.985, 'black'],   // grille, bar
        ['side', 2.1, 2.18, 0.92, 0.98, 'amber'], ['side', 1.9, 2.12, 0.48, 0.56, 'trim'],                    // side markers, the bumper's black lower edge
        ['side', -0.96, 0.96, 0.49, 0.58, 'trim'], ['side', -2.4, -1.86, 0.5, 0.58, 'trim'],                 // the black sills
        ['side', 0.78, 0.79, 0.58, 1.23, 'seam'], ['side', -0.27, -0.26, 0.58, 1.23, 'seam'], ['side', -1.2, -1.19, 0.94, 1.23, 'seam'],   // door shut lines
        ['side', 0.24, 0.38, 1.1, 1.135, 'trim'], ['side', -0.7, -0.56, 1.1, 1.135, 'trim'],                 // door handles
        ['side', -2.32, 0.78, 1.232, 1.245, 'trim'],                                                           // the belt molding
        ['side', -2.32, -2.1, 1.24, 1.52, 'paint', {off: 0.03}], ['side', -2.1, -1.88, 1.24, 1.42, 'paint', {off: 0.03}],
        ['side', -1.88, -1.66, 1.24, 1.33, 'paint', {off: 0.03}],                                             // the quarter windows' sweep
        ['side', -1.72, -1.54, 1.02, 1.16, 'seam', {s: -1}],                                                   // the fuel door, left
        ['tail', 0.62, 1.12, 1.02, 1.22, 'red'], ['tail', 0.64, 0.74, 1.04, 1.1, 'clear'],                    // tail lamps
        ['tail', -0.62, -0.6, 0.78, 1.24, 'seam'], ['tail', 0.6, 0.62, 0.78, 1.24, 'seam'],
        ['top', 0.74, 0.84, -0.86, 0.86, 'trim'], ['top', 2.12, 2.13, -0.88, 0.88, 'seam']],                // the cowl, the hood's front edge
      parts: [
        ['round', 1.5, 1.85, -0.32, 0.32, 1.13, 1.215, 'paint', {rr: 0.03, face: 'black'}],                   // the hood scoop
        ['round', 2.1, 2.33, -0.93, 0.93, 0.56, 0.84, 'paint', {rr: 0.05}], ['round', 2.12, 2.31, -0.84, 0.84, 0.44, 0.58, 'trim', {rr: 0.03}],   // the front bumper
        ['box', 2.22, 2.336, 0.62, 0.8, 0.5, 0.79, 'trim'], ['round', 2.33, 2.342, 0.66, 0.76, 0.56, 0.62, 'lens', {rr: 0.01}],   // the fangs and fog lamps
        ['box', 2.3, 2.318, -0.42, 0.42, 0.47, 0.54, 'liner'],                                                // the intake
        ['box', 1.75, 2.15, -0.55, 0.55, 0.38, 0.45, 'under'],                                                // skid plate
        ['round', -2.529, -2.4, -0.9, 0.9, 0.5, 0.78, 'paint', {rr: 0.04}], ['box', -2.52, -2.4, -0.88, 0.88, 0.48, 0.56, 'trim'],   // rear bumper
        ['box', -2.525, -2.44, -0.6, 0.6, 0.78, 0.786, 'rubber'],                                             // its step pad
        ['box', -2.52, -2.4, -0.05, 0.05, 0.41, 0.48, 'trim'], ['cyl', -2.52, -2.38, -0.66, -0.58, 0.42, 0.48, 'chrome', {one: 1}],   // hitch, tailpipe
        ['box', -2.36, 1.75, -0.64, 0.64, 0.36, 0.5, 'under'], ['box', -1.49, -1.3, -0.15, 0.15, 0.245, 0.42, 'under'],              // frame, rear differential
        ['round', 0.56, 0.74, 0.88, 1.06, 1.22, 1.38, 'trim', {rr: 0.03}],                                    // mirrors
        ['round', -2.52, -2.36, -0.74, 0.74, 1.72, 1.775, 'paint', {rr: 0.02}], ['box', -2.522, -2.51, -0.15, 0.15, 1.73, 1.75, 'red'],   // spoiler, high brake lamp
        ['round', -2.2, -0.05, 0.62, 0.69, 1.75, 1.816, 'trim', {rr: 0.015}],                                 // roof rails and crossbars
        ['box', 2.258, 2.264, -0.07, 0.07, 0.99, 1.06, 'chrome'], ['box', -2.494, -2.486, -0.16, 0.16, 0.88, 1.03, 'plate'], ['box', -2.494, -2.486, -0.42, 0.42, 1.07, 1.1, 'chrome'],   // badge, plate and garnish (parts: a decal across the center line stretches)
        ['box', -0.95, -0.9, -0.62, 0.62, 1.79, 1.81, 'trim'], ['box', -1.95, -1.9, -0.62, 0.62, 1.79, 1.81, 'trim']],
      wheel: {style: 'alloy', spokes: 6, hub: '#4a4c4e'}}
  },
  roster: {tier: 2, name: 'Toyota 4Runner TRD Off-Road (5th generation)', price: 36000, drive: 'AWD', years: [2010, 2024]},
  family: 'Toyota 4Runner', gen: '5th gen N280 (2010-24)',
  engine: ['Toyota 1GR-FE 4.0 V6', 166], maker: 'toyota', engineCost: 3500,
  swaps: ['runner06', 'runner25', 'supra4', 'ls1'], swapInto: ['pickup', 'pickup4x4'],
  sound: ['v6', {lope: 0.08, gain: 1.02, rasp: 0.55}],
  starter: {hz: 70, chug: 10, depth: 0.2, whine: 2800, whineLv: 0.1, time: 0.55, flare: 1.5},
  autoBox: {gears: [3.52, 2.042, 1.4, 1.0, 0.716], rev: 3.224, name: 'five-speed automatic'},
  factoryBox: 'auto', safety: 'abs tcs', suv: true, traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner14.cab3d = {parts: CARS.runner14.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.32, 0.8, -0.88, 0.88, 1.24, 1.75]])};
