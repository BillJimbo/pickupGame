// The 1975-78 Toyota Pickup (the N20 Hilux), as sold in the US: the long-bed SR-5 on the 2.8 m wheelbase. The 20R 2.2
// single-cam four on a two-barrel carburetor (96 hp at 4,800 rpm, 163 Nm at 2,800, SAE net), the SR-5's W50 five-speed
// with its 0.86 overdrive top gear, a 4.11 axle, 185SR14 radials. 4.69 m long, 1.59 wide, 1.565 high, a 1.31 m track.
// The look: round headlamps in square chrome bezels at the ends of a black barred grille under the hood's lip, amber
// lamps beneath, a wider chrome bumper, flat slab sides with the SR-5's chrome molding along the crease and round the
// arches, an upright cab with vent windows and a wider back window, a long smooth-sided bed with stake pockets in its
// rails, the tail lamps low in the corners and a chrome step bumper.
defineCar('hilux75', {
  car: {
    fuel: 'carb',   // carbureted: no rev limiter
    short: 'Pickup SR-5', year: 1977, drive: 'rear', mass: 1250, r: 0.322, fd: 4.111, gears: [3.587, 2.022, 1.384, 1.0, 0.861], rev: 3.768, gate: 'r5',
    hp: 96, hpRpm: 4800, peakTq: 163, tqPeak: 2800, idle: 800, redline: 5400, gaugeMax: 7000, wb: 2.8, front: 0.55, cyl: 4, inertia: 3,
    grip: [0.8, 0.8], eyeH: 1.42, eyeHor: 0.47, paint: '#c78a2b', lowFrac: 0.74, idleTq: 0.32, cgH: 0.62, dragMul: 1.5,
    engine: '20R 2.2 single-cam four, two-barrel carb: 96 hp at 4,800 rpm, 163 Nm at 2,800 rpm',
    note: 'The SR-5: five speeds, a tach and bucket seats. Fifth is an overdrive for the interstate, not for passing',
    blurb: 'A 1977 Toyota Pickup SR-5 long bed: the 20R 2.2, a five-speed with an overdrive top, radials and a seven-foot bed. The truck that made the little Toyota a fixture of every farm and job site.',
    dims: {len: 4.69, wid: 1.59, hgt: 1.565},
    // Its real size: 4.69 m long, 1.59 wide, 1.565 high, the axles 2.8 m apart (0.83 m of front overhang, 1.06 at the
    // back), a 1.31 m track, 185SR14 radials 64 cm tall
    shape: {track: 0.655, tw: 0.093, hub: '#c9c9c4', axles: [-1.4, 1.4], parts: parts(
      // The face: the chrome bumper (a middle and two wrapped ends) over the splash pan and the crossmember's lip, the
      // nose split three ways, the black grille under the hood's lip with its chrome frame, bars and center bar, round
      // headlamps in square chrome bezels, the amber lamps under them, a plain badge on the lip
      full('c', 2.155, 2.23, 0.52, 0.42, 0.56), sym('c', 2.11, 2.22, 0.52, 0.795, 0.42, 0.56), full('k', 2.04, 2.155, 0.7, 0.31, 0.42),
      full('k', 1.96, 2.12, 0.46, 0.24, 0.31),
      nose(1.78, 2.155, 0.795, 0.5, 0.93, 0.5),
      full('k', 2.155, 2.163, 0.5, 0.6, 0.92),
      full('c', 2.163, 2.171, 0.5, 0.9, 0.92), full('c', 2.163, 2.171, 0.5, 0.6, 0.62),
      full('c', 2.163, 2.168, 0.5, 0.675, 0.685), full('c', 2.163, 2.17, 0.5, 0.75, 0.77), full('c', 2.163, 2.168, 0.5, 0.835, 0.845),
      full('c', 2.163, 2.172, 0.1, 0.735, 0.785),
      sym('c', 2.155, 2.17, 0.52, 0.77, 0.66, 0.92), sym('hl', 2.155, 2.178, 0.555, 0.735, 0.7, 0.88),
      sym('hl', 2.155, 2.175, 0.585, 0.705, 0.88, 0.895),
      sym('am', 2.155, 2.175, 0.56, 0.74, 0.585, 0.645),
      sym('am', 2.0, 2.09, 0.795, 0.8, 0.83, 0.87),                                                       // the front side markers
      // The hood: flush with the fender tops, its lip standing proud over the grille; the black cowl
      full('p', 0.98, 2.155, 0.795, 0.93, 0.98), full('p', 2.155, 2.178, 0.79, 0.93, 0.975), full('c', 2.178, 2.184, 0.12, 0.94, 0.962),
      full('k', 0.92, 0.98, 0.75, 0.985, 1.01),
      // The front fenders over open round arches (stepped at the corners) with the SR-5's chrome lip, the black wheel wells
      full('p', 0.98, 1.78, 0.795, 0.73, 0.93), sym('p', 1.7, 1.78, 0.71, 0.795, 0.61, 0.73), sym('p', 0.98, 1.06, 0.71, 0.795, 0.61, 0.73),
      sym('c', 1.06, 1.7, 0.795, 0.8, 0.728, 0.738), full('k', 1.04, 1.76, 0.56, 0.3, 0.73),
      // The cab: the doors up to the window line, the sills, the door shut lines, the chrome handles
      full('p', -0.1, 0.98, 0.795, 0.46, 1.04), sym('p', -0.1, 0.98, 0.71, 0.775, 0.34, 0.46),
      sym('k', 0.88, 0.886, 0.795, 0.799, 0.47, 1.03), sym('k', 0.0, 0.006, 0.795, 0.799, 0.47, 1.03),
      sym('c', 0.05, 0.14, 0.795, 0.801, 0.91, 0.935),
      // The SR-5's chrome molding along the crease: the front fender, the cab, the bed
      sym('c', 0.98, 2.13, 0.795, 0.8, 0.79, 0.805), sym('c', -0.1, 0.98, 0.795, 0.8, 0.79, 0.805), sym('c', -2.38, -0.15, 0.795, 0.8, 0.79, 0.805),
      // The greenhouse, narrower toward the top: the windshield raked back in three steps, the door glass with its
      // vent window, the roof with its drip rails, the back corners and the back window
      full('g', 0.1, 0.97, 0.755, 1.04, 1.2), full('g', 0.1, 0.89, 0.735, 1.2, 1.36), full('g', 0.1, 0.81, 0.715, 1.36, 1.5),
      full('r', -0.1, -0.07, 0.715, 1.04, 1.5),
      sym('r', -0.1, 0.1, 0.715, 0.755, 1.04, 1.2), sym('r', -0.1, 0.1, 0.7, 0.735, 1.2, 1.36), sym('r', -0.1, 0.1, 0.68, 0.715, 1.36, 1.5),
      full('r', -0.1, 0.83, 0.71, 1.5, 1.545), full('r', -0.06, 0.77, 0.63, 1.545, 1.565), sym('rk', -0.1, 0.83, 0.71, 0.722, 1.49, 1.53),
      sym('r', 0.91, 0.97, 0.715, 0.76, 1.04, 1.2), sym('r', 0.83, 0.89, 0.695, 0.74, 1.2, 1.36), sym('r', 0.75, 0.81, 0.675, 0.72, 1.36, 1.5),   // A-pillars
      sym('c', 0.62, 0.635, 0.745, 0.76, 1.04, 1.2), sym('c', 0.62, 0.635, 0.725, 0.74, 1.2, 1.36), sym('c', 0.62, 0.635, 0.705, 0.72, 1.36, 1.5),   // the vent window frames
      full('g', -0.106, -0.1, 0.56, 1.12, 1.42),
      // The chrome door mirrors on stalks
      sym('c', 0.8, 0.82, 0.755, 0.82, 1.05, 1.1), sym('c', 0.76, 0.85, 0.82, 0.93, 1.06, 1.18),
      // The long bed: the floor, the front wall, the sides round the rear arches (stepped at the corners, the chrome lip
      // over the arch), the rail tops, the tailgate with its shut line above the lower panel, the rear wheel wells
      full('bf', -2.33, -0.23, 0.725, 0.68, 0.74), full('p', -0.23, -0.15, 0.725, 0.68, 1.02),
      sym('p', -1.02, -0.15, 0.725, 0.795, 0.46, 1.02), sym('p', -2.39, -1.78, 0.725, 0.795, 0.46, 1.02), sym('p', -1.78, -1.02, 0.725, 0.795, 0.73, 1.02),
      sym('p', -1.78, -1.7, 0.725, 0.795, 0.61, 0.73), sym('p', -1.1, -1.02, 0.725, 0.795, 0.61, 0.73),
      sym('c', -1.7, -1.1, 0.795, 0.8, 0.728, 0.738),
      sym('p', -2.39, -0.15, 0.7, 0.795, 1.02, 1.035),
      full('k', -1.76, -1.04, 0.56, 0.3, 0.68),
      full('p', -2.39, -2.33, 0.725, 0.44, 1.02), full('k', -2.394, -2.39, 0.715, 0.555, 0.561),
      full('c', -2.396, -2.39, 0.1, 0.91, 0.94), [['c', -2.395, -2.39, -0.62, -0.42, 0.95, 0.97]],               // the latch handle and the SR-5 badge
      sym('tr', -2.33, -2.25, 0.795, 0.8, 0.83, 0.87),                                                         // the rear side markers
      // The tail: the lamps low in the corners with the reversing lamps inboard of them, the plate on the tailgate, the
      // chrome step bumper with its rubber step, the tailpipe out under the right corner
      sym('tl', -2.405, -2.39, 0.53, 0.775, 0.46, 0.58), sym('w', -2.403, -2.39, 0.44, 0.53, 0.47, 0.53),
      full('w', -2.397, -2.39, 0.152, 0.6, 0.752),
      full('c', -2.46, -2.39, 0.5, 0.37, 0.5), sym('c', -2.45, -2.38, 0.5, 0.78, 0.37, 0.5), full('k', -2.462, -2.41, 0.3, 0.5, 0.506),
      [['c', -2.455, -2.15, 0.42, 0.48, 0.24, 0.3]],
      // Underneath: the frame rails, the spare under the bed, the rear differential
      sym('k', -2.3, 2.0, 0.37, 0.45, 0.31, 0.4), full('k', -2.28, -1.72, 0.29, 0.26, 0.4), full('k', -1.49, -1.31, 0.14, 0.2, 0.42))},
    ix: {dash: '#232220', trim: '#3b3631', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: a slab-sided cab and long bed on one loft (square nose and tail, a crisp shoulder), the flat hood a
    // step below the window line with its lip over the grille, an upright cab with the back window, an open bed; round
    // arches over the wheels
    smooth: {
      W: 0.795, nose: [2.06, 2.158, 5], tail: [-2.33, -2.39, 8], arch: [0.38, 0.35], track: 0.655,
      zs: [[-2.39, 1.035], [-0.17, 1.035], [-0.12, 1.04], [0.97, 1.04], [1.02, 0.985], [2.08, 0.978], [2.158, 0.95]],
      zb: [[-2.39, 0.45], [-2.3, 0.44], [2.05, 0.44], [2.158, 0.5]],
      cr: [[1.0, 0], [1.2, 0.006], [2.0, 0.006], [2.158, 0]],
      rt: [[-2.39, 0.025], [-0.17, 0.025], [-0.1, 0.05], [0.98, 0.05], [1.08, 0.035], [2.158, 0.03]], rb: 0.04, bulge: 0.02,
      open: [{u: [-2.33, -0.23], floor: 0.74, wall: 0.07, mat: 'bed'}],
      gh: {zr: [[-0.1, 1.545], [-0.04, 1.565], [0.7, 1.565], [0.82, 1.52], [0.89, 1.33], [0.95, 1.08], [0.97, 1.045]],
        Wb: 0.755, Wt: 0.695, ws: [0.8, 0.78], side: [0.94, 0.08, 0, 1.07], pillars: [[0.62, 0.635, 'chrome']],
        back: {win: [1.12, 1.42], inset: 0.17}},
      decals: [
        ['nose', -0.5, 0.5, 0.6, 0.92, 'trim'], ['nose', -0.5, 0.5, 0.9, 0.92, 'chrome', {off: 0.004}], ['nose', -0.5, 0.5, 0.6, 0.62, 'chrome', {off: 0.004}],
        ['nose', -0.5, 0.5, 0.675, 0.685, 'chrome', {off: 0.004}], ['nose', -0.5, 0.5, 0.75, 0.77, 'chrome', {off: 0.004}], ['nose', -0.5, 0.5, 0.835, 0.845, 'chrome', {off: 0.004}],
        ['nose', 0.52, 0.77, 0.66, 0.92, 'chrome'], ['nose', 0.555, 0.735, 0.7, 0.88, 'lens', {lens: 1, off: 0.006}],   // bezels and headlamps
        ['nose', 0.56, 0.74, 0.585, 0.645, 'amber'],
        ['side', 2.0, 2.09, 0.83, 0.87, 'amber'], ['side', -2.33, -2.25, 0.83, 0.87, 'red'],                   // side markers
        ['side', 0.98, 2.13, 0.79, 0.805, 'chrome', {off: 0.004}], ['side', -0.1, 0.98, 0.79, 0.805, 'chrome', {off: 0.004}],
        ['side', -2.38, -0.15, 0.79, 0.805, 'chrome', {off: 0.004}],                                          // the SR-5 molding
        ['side', 0.88, 0.886, 0.47, 1.03, 'seam'], ['side', 0.0, 0.006, 0.47, 1.03, 'seam'],
        ['side', -0.15, -0.11, 0.45, 1.03, 'seam'],                                                           // the gap between cab and bed
        ['side', 0.05, 0.14, 0.91, 0.935, 'chrome', {off: 0.004}],
        ['top', 0.92, 0.98, -0.75, 0.75, 'trim'],                                                             // the cowl
        ['tail', 0.53, 0.775, 0.46, 0.58, 'red'], ['tail', 0.705, 0.712, 0.56, 1.03, 'seam']],
      parts: [
        ['round', 2.15, 2.23, -0.795, 0.795, 0.42, 0.56, 'chrome', {rr: 0.025}], ['box', 2.04, 2.15, -0.7, 0.7, 0.31, 0.42, 'under'],
        ['box', 1.96, 2.12, -0.46, 0.46, 0.24, 0.31, 'under'],
        ['round', 2.1, 2.178, -0.79, 0.79, 0.93, 0.975, 'paint', {rr: 0.015}],                                // the hood's lip
        ['round', -2.46, -2.38, -0.78, 0.78, 0.37, 0.5, 'chrome', {rr: 0.02}], ['box', -2.462, -2.41, -0.3, 0.3, 0.5, 0.506, 'rubber'],
        // On the flat face and tailgate, as thin plates (a decal there would stretch where the plan's blunt ends turn):
        // the center bar and badge, the plate, the reversing lamps, the latch handle, the SR-5 badge and the
        // tailgate's shut line
        ['box', 2.155, 2.172, -0.1, 0.1, 0.735, 0.785, 'chrome'], ['box', 2.176, 2.184, -0.12, 0.12, 0.94, 0.962, 'chrome'],
        ['box', -2.397, -2.387, -0.152, 0.152, 0.6, 0.752, 'plate'],
        ['box', -2.403, -2.387, 0.44, 0.53, 0.47, 0.53, 'clear'], ['box', -2.396, -2.387, -0.1, 0.1, 0.91, 0.94, 'chrome'],
        ['box', -2.395, -2.387, -0.62, -0.42, 0.95, 0.97, 'chrome', {one: true}], ['box', -2.393, -2.387, -0.715, 0.715, 0.555, 0.561, 'seam'],
        ['round', 0.76, 0.85, 0.82, 0.93, 1.06, 1.18, 'chrome', {rr: 0.025}], ['box', 0.8, 0.82, 0.755, 0.82, 1.05, 1.1, 'chrome'],
        ['box', 0.935, 0.955, 0.08, 0.5, 1.045, 1.055, 'trim'],                                               // the wipers
        ['cyl', -2.455, -2.15, 0.42, 0.48, 0.24, 0.3, 'chrome', {axis: 'u', one: true}],                       // the tailpipe
        ['box', -2.3, 2.0, 0.37, 0.45, 0.31, 0.4, 'under'],                                                    // the frame rails
        ['cyl', -2.28, -1.72, -0.29, 0.29, 0.26, 0.4, 'tire', {axis: 'z'}],                                    // the spare under the bed
        ['round', -1.49, -1.31, -0.14, 0.14, 0.2, 0.42, 'under', {rr: 0.05}]],
      wheel: {style: 'steel', hub: '#c9c9c4'}}
  },
  roster: {tier: 1, name: 'Toyota Pickup SR-5 Long Bed', price: 3200, years: [1975, 1978]},
  family: 'Toyota Pickup', gen: 'N20 (1972-78)',
  engine: ['Toyota 20R 2.2', 155], maker: 'toyota', engineCost: 900,
  swaps: ['pickup', 'pickup4x4', 'ls1'],
  sound: ['pickup', {lope: 0.32, gain: 1.02}], esl: '22r',
  truck: true
});
// The cab's outline: the model's parts with one windshield pane in place of the stepped glass
CARS.hilux75.cab3d = {parts: CARS.hilux75.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.1, 0.97, -0.755, 0.755, 1.04, 1.5], ['g', -0.106, -0.1, -0.56, 0.56, 1.12, 1.42]])};
