// The 1997 Toyota T100 SR5 Xtracab 4x4: Toyota's first try at a full-size pickup (1993-98), here with the 3.4 5VZ-FE
// V6 it got for 1995 (190 hp at 4,800 rpm, 298 Nm / 220 lb-ft at 3,600), the R150F five-speed, a 4.10 axle and a
// part-time transfer case with a 2.566 low range (CFG.partTime, the special-ability key: 2H, 4H, 4L). Torsion-bar
// independent front suspension, leaf springs behind, about 1,760 kg. 5.31 m long, 1.91 wide, 1.78 high, 3.094 m
// (121.8 in) between the axles, the Xtracab's 6.5-foot bed, 265/75R15 tires on six-spoke alloys. The 1990s Toyota
// look: big flush rectangular headlamps with amber corner lamps wrapping round, a chrome-framed grille with two bars,
// a chrome bumper, a flat hood stepping down to the nose, upright glass and the small Xtracab quarter window
defineCar('t100', {
  car: {
    short: 'T100 Xtracab 4x4', year: 1997, drive: 'rear', partTime: true, mass: 1760, r: 0.385, fd: 4.1, gears: [3.83, 2.062, 1.436, 1.0, 0.838], rev: 3.783, lowRange: 2.566,
    hp: 190, hpRpm: 4800, peakTq: 298, tqPeak: 3600, idle: 700, redline: 5200, gaugeMax: 6000, wb: 3.094, front: 0.57, cyl: 6, inertia: 3, lowFrac: 0.72, idleTq: 0.36,
    grip: [0.81, 0.81], eyeH: 1.72, eyeHor: 0.47, paint: '#9a1f22', cgH: 0.78, dragMul: 1.4, travel: [0.17, 0.23], offGrip: 0.7, offDrag: 0.9,
    engine: '5VZ-FE 3.4 V6, 24 valves: 190 hp at 4,800 rpm, 298 Nm (220 lb-ft) at 3,600 rpm',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). A long, soft truck with a willing V6',
    blurb: 'A 1997 Toyota T100 SR5 Xtracab 4x4: the 3.4 V6 with 190 hp, a five-speed, a part-time transfer case and a six-and-a-half-foot bed. Too small for Detroit, too big for everybody else, and it simply never wears out. Press {k:h} for four-wheel drive.',
    dims: {len: 5.311, wid: 1.91, hgt: 1.78},
    // The box model: u 0 at mid-wheelbase, the axles 3.094 m apart, the nose 0.87 m ahead of the front axle and the
    // tail 1.35 m behind the rear one. Belt 1.20, hood 1.10-1.16, roof 1.78, bed rails 1.22, arches open to 0.91
    shape: (() => {
      const F = 1.547, R = -1.547, aw = 0.47, at = 0.91;
      // The rounded lower corners of a wheel opening (axle a): two steps each side, so the arch reads round
      const corners = (a, vIn, vOut) => parts(sym('p', a - aw, a - aw + 0.1, vIn, vOut, at - 0.19, at), sym('p', a - aw + 0.1, a - aw + 0.2, vIn, vOut, at - 0.06, at),
        sym('p', a + aw - 0.2, a + aw - 0.1, vIn, vOut, at - 0.06, at), sym('p', a + aw - 0.1, a + aw, vIn, vOut, at - 0.19, at));
      return {track: 0.8, tw: 0.133, axles: [R, F], hub: '#c4c6c4', parts: parts(
        // Underneath: the frame rails, the rear axle on its leaf springs with the diff (the lowest point, 20 cm up), the
        // front diff between the independent arms
        sym('k', -2.7, 2.1, 0.36, 0.47, 0.42, 0.56), full('k', -1.6, -1.49, 0.64, 0.3, 0.4), full('k', -1.66, -1.43, 0.15, 0.2, 0.44),
        sym('k', -2.3, -0.8, 0.5, 0.6, 0.4, 0.47), full('k', 1.45, 1.64, 0.18, 0.27, 0.44),
        // The face: the front clip ahead of the wheels; the grille, dark behind a chrome frame with two bright bars and a
        // plain oval badge; the wide flush headlamps and the amber corner lamps wrapping round, a marker on each fender
        nose(2.017, 2.3, 0.955, 0.62, 1.06, 0.5),
        full('k', 2.3, 2.312, 0.5, 0.75, 0.99),
        full('c', 2.312, 2.322, 0.5, 0.97, 1.0), full('c', 2.312, 2.322, 0.5, 0.74, 0.77), sym('c', 2.312, 2.322, 0.47, 0.5, 0.77, 0.97),
        full('c', 2.31, 2.316, 0.47, 0.83, 0.845), full('c', 2.31, 2.316, 0.47, 0.89, 0.905), full('c', 2.322, 2.332, 0.09, 0.85, 0.93),
        sym('hl', 2.29, 2.318, 0.51, 0.8, 0.79, 0.96), sym('am', 2.2, 2.31, 0.8, 0.95, 0.79, 0.95), sym('am', 2.12, 2.24, 0.955, 0.961, 0.81, 0.89),
        // The chrome bumper, wrapping back round the corners, with its rubber strip; the black valance under it with the
        // fog lamps, and the skid plate under the nose
        full('c', 2.3, 2.417, 0.86, 0.46, 0.66), sym('c', 2.2, 2.38, 0.86, 0.94, 0.46, 0.64), full('k', 2.417, 2.423, 0.78, 0.55, 0.58),
        full('k', 2.1, 2.33, 0.84, 0.31, 0.46), sym('hl', 2.33, 2.338, 0.52, 0.68, 0.38, 0.44), full('k', 1.3, 2.3, 0.46, 0.27, 0.31),
        // The fenders over the front wheels and the hood on them, stepping down toward the nose, the black cowl at the
        // foot of the windshield; the dark wheel wells
        full('p', 1.077, 2.017, 0.955, at, 1.1), full('p', 1.0, 1.077, 0.955, 0.5, 1.12), corners(F, 0.885, 0.955),
        full('p', 1.06, 1.6, 0.9, 1.1, 1.16), full('p', 1.6, 2.05, 0.9, 1.06, 1.135), full('p', 2.05, 2.3, 0.9, 1.04, 1.1),
        full('k', 0.98, 1.07, 0.88, 1.15, 1.19), full('k', 1.08, 2.0, 0.66, 0.45, at),
        // The cab to the belt line: one long door and the Xtracab's extension behind it, a black rocker strip, the door's
        // back shut line and its handle, and big mirrors on the doors
        full('p', -0.62, 1.0, 0.955, 0.5, 1.2), sym('k', -0.62, 1.0, 0.955, 0.962, 0.5, 0.56), sym('ks', -0.04, 0.1, 0.955, 0.961, 1.07, 1.1), sym('ks', -0.104, -0.096, 0.955, 0.958, 0.57, 1.19),
        sym('k', 0.87, 0.97, 0.955, 1.09, 1.25, 1.42),
        // The greenhouse, a little narrower each step up: the windshield leaning back in four steps, the roof, painted
        // A-pillars following the glass, the black B-pillar between the door glass and the small quarter window, and the
        // upright cab back with its wide rear window
        full('g', -0.5, 1.03, 0.9, 1.2, 1.34), full('g', -0.5, 0.87, 0.875, 1.34, 1.48), full('g', -0.5, 0.71, 0.85, 1.48, 1.6), full('g', -0.5, 0.57, 0.83, 1.6, 1.71),
        full('r', -0.62, 0.52, 0.83, 1.71, 1.78),
        sym('p', 0.97, 1.03, 0.89, 0.905, 1.2, 1.34), sym('p', 0.81, 0.87, 0.865, 0.88, 1.34, 1.48), sym('p', 0.65, 0.71, 0.84, 0.855, 1.48, 1.6), sym('p', 0.51, 0.57, 0.82, 0.835, 1.6, 1.71),
        sym('rk', -0.13, -0.06, 0.895, 0.905, 1.2, 1.34), sym('rk', -0.13, -0.06, 0.87, 0.88, 1.34, 1.48), sym('rk', -0.13, -0.06, 0.845, 0.855, 1.48, 1.6), sym('rk', -0.13, -0.06, 0.825, 0.835, 1.6, 1.71),
        full('p', -0.62, -0.5, 0.9, 1.2, 1.34), full('p', -0.62, -0.5, 0.875, 1.34, 1.48), full('p', -0.62, -0.5, 0.85, 1.48, 1.6), full('p', -0.62, -0.5, 0.83, 1.6, 1.71),
        full('g', -0.626, -0.62, 0.56, 1.3, 1.62),
        // The bed: the gap behind the cab, the floor (a black liner), the sides round the rear wheel openings, the front
        // wall and the tailgate, the wheel tubs inside, black rail caps and the tailgate handle
        full('k', -0.68, -0.62, 0.9, 0.55, 1.2),
        full('bf', -2.73, -0.74, 0.66, 0.74, 0.8), sym('bf', -2.73, -2.017, 0.66, 0.87, 0.74, 0.8), sym('bf', -1.077, -0.74, 0.66, 0.87, 0.74, 0.8),
        sym('p', -1.077, -0.68, 0.87, 0.955, 0.5, 1.22), sym('p', -2.8, -2.017, 0.87, 0.955, 0.55, 1.22), sym('p', -2.017, -1.077, 0.87, 0.955, at, 1.22), corners(R, 0.885, 0.955),
        full('p', -0.74, -0.68, 0.87, 0.6, 1.22), full('p', -2.8, -2.73, 0.87, 0.6, 1.22),
        sym('k', -2.017, -1.077, 0.5, 0.66, 0.45, 0.98), sym('k', -2.017, -1.077, 0.66, 0.87, at, 0.98),
        sym('k', -2.8, -0.68, 0.86, 0.962, 1.22, 1.245), full('k', -2.806, -2.8, 0.12, 1.06, 1.12),
        // The tail: tall tail lamps on the bed's corners with the reversing lamps in them, the chrome step bumper with its
        // pad, the plate in the bumper and the tailpipe ahead of it on the right
        sym('tl', -2.812, -2.795, 0.8, 0.955, 0.74, 1.14), sym('w', -2.816, -2.812, 0.83, 0.93, 0.88, 0.95),
        full('c', -2.897, -2.79, 0.92, 0.5, 0.66), full('k', -2.9, -2.8, 0.4, 0.66, 0.67), full('w', -2.902, -2.897, 0.15, 0.51, 0.64),
        [['c', -2.78, -2.6, 0.52, 0.59, 0.37, 0.44]])};
    })(),
    ix: {dash: '#2c2d30', trim: '#45464a', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true, long: true},
    // The "Realistic" body. The lower body is one loft from the tailgate to the nose: a square front and tail, flat
    // sides with a firm shoulder, the hood stepping down to the nose, the cab's belt at 1.20 and the bed's rails at
    // 1.22, with the bed open from the front wall to the tailgate. The cab's greenhouse stands on it: the windshield
    // leaning back from the cowl, a nearly flat roof, upright side glass with the black B-pillar ahead of the quarter
    // window, and the upright back with its wide window. Lamps, grille, seams, rocker strip and markers are patches;
    // bumpers, mirrors, the valance, skid plate, rail caps, wheel tubs and the running gear are parts
    smooth: {
      W: 0.955, nose: [2.1, 2.31, 5], tail: [-2.72, -2.8, 6], arch: [0.47, 0.44], bulge: 0.02,
      zs: [[-2.8, 1.22], [-0.68, 1.22], [-0.6, 1.2], [1.0, 1.2], [1.06, 1.16], [1.6, 1.15], [2.05, 1.125], [2.25, 1.09], [2.31, 1.06]],
      zb: [[-2.8, 0.6], [-2.7, 0.55], [-0.72, 0.55], [-0.64, 0.5], [1.02, 0.5], [1.1, 0.6], [2.31, 0.62]],
      cr: [[-0.62, 0], [1.05, 0], [1.15, 0.015], [2.2, 0.015], [2.31, 0]],
      rt: [[-2.8, 0.035], [-0.6, 0.035], [-0.5, 0.05], [2.31, 0.05]], rb: 0.04,
      open: [{u: [-2.73, -0.74], floor: 0.8, wall: 0.07}],
      gh: {
        zr: [[-0.62, 1.775], [0.2, 1.78], [0.46, 1.77], [0.56, 1.72], [0.8, 1.48], [0.98, 1.28], [1.05, 1.2], [1.08, 1.17]],
        Wb: [[-0.62, 0.9], [0.95, 0.9], [1.08, 0.87]], Wt: [[-0.62, 0.82], [0.4, 0.83], [1.08, 0.83]], belt: 0.72,
        ws: [0.55, 0.52], side: [0.97, -0.49, 0, 1.25], pillars: [[-0.13, -0.06, 'trim']], back: {win: [1.32, 1.64], inset: 0.22}},
      decals: [
        // the face: the grille's chrome frame, its dark mesh and two bars, the badge, the headlamps and the corner lamps
        // wrapping round onto the fenders
        ['nose', -0.5, 0.5, 0.74, 1.0, 'chrome'], ['nose', -0.47, 0.47, 0.77, 0.97, 'trim', {off: 0.005}],
        ['nose', -0.47, 0.47, 0.83, 0.845, 'chrome', {off: 0.007}], ['nose', -0.47, 0.47, 0.89, 0.905, 'chrome', {off: 0.007}],
        ['nose', -0.07, 0.07, 0.85, 0.93, 'chrome', {off: 0.009}],
        ['nose', 0.51, 0.8, 0.79, 0.96, 'lens', {lens: 1}], ['nose', 0.8, 1.02, 0.79, 0.95, 'amber'],
        ['side', 2.12, 2.24, 0.81, 0.89, 'amber'],
        // the tail: the tall lamps on the corners with their reversing lamps, the tailgate handle and its shut lines
        ['tail', 0.79, 0.99, 0.74, 1.14, 'red'], ['tail', 0.83, 0.93, 0.88, 0.95, 'clear', {off: 0.005}],
        ['tail', -0.12, 0.12, 1.06, 1.12, 'trim'], ['tail', -0.78, 0.78, 0.605, 0.615, 'seam'],
        ['side', -2.72, -2.62, 0.84, 0.89, 'red'],
        // the sides: the door's shut lines and handle, the gap between cab and bed, the black rocker strip, the fuel door
        ['side', 0.995, 1.003, 0.52, 1.2, 'seam'], ['side', -0.104, -0.096, 0.52, 1.2, 'seam'], ['side', -0.04, 0.1, 1.07, 1.1, 'trim', {off: 0.004}],
        ['side', -0.68, -0.62, 0.52, 1.21, 'trim'], ['side', -0.62, 1.0, 0.5, 0.56, 'trim', {off: 0.004}],
        ['side', -1.02, -0.88, 1.0, 1.1, 'seam', {s: -1}],
        // the top: the cowl, the hood's shut lines beside the fenders, the cab back's top edge
        ['top', 0.98, 1.07, -0.86, 0.86, 'trim'], ['top', 1.08, 2.27, 0.895, 0.903, 'seam'], ['top', -0.68, -0.62, -0.9, 0.9, 'trim']],
      parts: [
        // front: the chrome bumper and its rubber strip, the valance with the fog lamps, the skid plate
        ['round', 2.28, 2.417, -0.94, 0.94, 0.46, 0.66, 'chrome', {rr: 0.03}], ['box', 2.41, 2.423, -0.78, 0.78, 0.55, 0.58, 'trim'],
        ['box', 2.1, 2.33, -0.84, 0.84, 0.31, 0.46, 'trim'], ['box', 2.326, 2.338, 0.52, 0.68, 0.38, 0.44, 'clear'],
        ['box', 1.3, 2.3, -0.46, 0.46, 0.27, 0.31, 'trim'],
        // the mirrors on their arms
        ['round', 0.87, 0.97, 0.962, 1.09, 1.25, 1.42, 'trim', {rr: 0.025}], ['box', 0.9, 0.96, 0.9, 0.97, 1.22, 1.27, 'trim'],
        // the bed: rail caps and the wheel tubs inside
        ['box', -2.8, -0.68, 0.86, 0.962, 1.215, 1.245, 'trim'], ['round', -2.017, -1.077, 0.6, 0.89, 0.76, 0.98, 'trim', {rr: 0.06}],
        // the tail: the chrome step bumper, its pad, the plate and the tailpipe
        ['round', -2.897, -2.79, -0.92, 0.92, 0.5, 0.66, 'chrome', {rr: 0.025}], ['box', -2.9, -2.8, -0.4, 0.4, 0.66, 0.672, 'trim'],
        ['box', -2.903, -2.895, -0.15, 0.15, 0.51, 0.64, 'plate'], ['cyl', -2.78, -2.6, 0.52, 0.59, 0.37, 0.44, 'chrome', {one: true}],
        // underneath: the frame rails, rear axle and diff, the springs, the front diff and the spare
        ['box', -2.7, 2.1, 0.36, 0.47, 0.42, 0.56, 'trim'], ['cyl', -1.6, -1.49, -0.66, 0.66, 0.3, 0.41, 'trim', {axis: 'v'}],
        ['round', -1.66, -1.43, -0.15, 0.15, 0.2, 0.44, 'trim', {rr: 0.06}], ['box', -2.3, -0.8, 0.5, 0.6, 0.4, 0.47, 'trim'],
        ['round', 1.45, 1.64, -0.18, 0.18, 0.27, 0.44, 'trim', {rr: 0.05}], ['cyl', -2.66, -2.06, -0.33, 0.33, 0.34, 0.55, 'tire', {axis: 'z'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#c4c6c4'}
    }
  },
  roster: {tier: 1, name: 'Toyota T100 SR5 Xtracab 4x4', price: 4500, years: [1995, 1998]},
  family: 'Toyota Tundra', gen: 'T100 (1993-98)',
  engine: ['Toyota 5VZ-FE 3.4 V6', 175], maker: 'toyota',
  swaps: ['tundra03', 'ls1', 'supra4', 'ram'], swapInto: ['pickup'],
  sound: ['v6', {pk1: [96, 7], lope: 0.09, gain: 1.02}],
  truck: true, traffic: true, parked: true
});
// Its cab, the same way as the WRC99's: the model's parts with one windshield pane in place of the stepped glass
CARS.t100.cab3d = {parts: CARS.t100.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.5, 1.03, -0.9, 0.9, 1.2, 1.71]])};
