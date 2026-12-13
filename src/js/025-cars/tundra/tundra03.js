// The 2003 Toyota Tundra SR5 Access Cab 4x4: the first-generation Tundra (2000-06) after its 2003 freshening, with the
// 4.7 2UZ-FE V8 (the Lexus LS400 V8's iron-block truck cousin: 240 hp at 4,800 rpm, 427 Nm / 315 lb-ft at 3,400),
// the A340F four-speed automatic (no manual was offered with the V8), a 4.10 axle and a part-time transfer case with a
// 2.566 low range (CFG.partTime, the special-ability key: 2H, 4H, 4L). Four doors, the small back pair hinged at the
// rear; independent front suspension, leaf springs behind, about 2,010 kg. 5.53 m long, 1.91 wide over the fender
// flares, 1.82 high, 3.259 m (128.3 in) between the axles, a 6.2-foot bed and 265/70R16 tires on alloys. The look:
// big swept clear headlamps with amber corners, a tall chrome grille with a thick bar across it, a domed hood, round
// flared arches, a chrome bumper over a black valance with fog lamps, and tall tail lamps on the bed's corners.
// The gears below are the V6 Tundra's R150F five-speed, which Bill can graft in
defineCar('tundra03', {
  car: {
    short: 'Tundra Access Cab 4x4', year: 2003, drive: 'rear', partTime: true, mass: 2010, r: 0.388, fd: 4.1, gears: [3.83, 2.062, 1.436, 1.0, 0.838], rev: 3.783, lowRange: 2.566,
    hp: 240, hpRpm: 4800, peakTq: 427, tqPeak: 3400, idle: 650, redline: 5400, gaugeMax: 6000, wb: 3.259, front: 0.58, cyl: 8, inertia: 3.2, lowFrac: 0.74, idleTq: 0.38, stallRpm: 2200,
    grip: [0.84, 0.84], eyeH: 1.76, eyeHor: 0.47, paint: '#b39b72', cgH: 0.8, dragMul: 1.45, travel: [0.18, 0.24], offGrip: 0.7, offDrag: 0.9,
    engine: '2UZ-FE 4.7 V8, 32 valves: 240 hp at 4,800 rpm, 427 Nm (315 lb-ft) at 3,400 rpm',
    note: 'No clutch: R, N, D and it shifts itself. Press {k:h} for 2H, 4H and 4L. Smooth, quiet V8 torque; Bill can graft in the V6\'s five-speed',
    blurb: 'A 2003 Toyota Tundra SR5 Access Cab 4x4: the silky 4.7 V8 with 240 hp, a four-speed automatic, a part-time transfer case, four doors and a six-foot bed. The first Toyota pickup that could look a Detroit full-size in the eye. Press {k:h} for four-wheel drive.',
    dims: {len: 5.525, wid: 1.91, hgt: 1.82},
    // The box model: u 0 at mid-wheelbase, the axles 3.259 m apart, the nose 0.93 m ahead of the front axle and the
    // tail 1.34 m behind the rear one. Doors 1.86 wide and the flares 1.91; belt 1.25, hood 1.12-1.21 with its dome,
    // roof 1.82, bed rails 1.29, arches open to 0.92
    shape: (() => {
      const F = 1.6295, R = -1.6295, aw = 0.48, at = 0.92;
      // A wheel opening at axle a: the flare's lip round its top standing out to the full width, and its rounded lower
      // corners in two steps, flared too
      const arch = a => parts(sym('p', a - aw - 0.06, a + aw + 0.06, 0.9, 0.955, at, at + 0.1),
        sym('p', a - aw, a - aw + 0.1, 0.86, 0.955, at - 0.2, at), sym('p', a - aw + 0.1, a - aw + 0.2, 0.86, 0.955, at - 0.06, at),
        sym('p', a + aw - 0.2, a + aw - 0.1, 0.86, 0.955, at - 0.06, at), sym('p', a + aw - 0.1, a + aw, 0.86, 0.955, at - 0.2, at));
      return {track: 0.82, tw: 0.1325, axles: [R, F], hub: '#c9cbcb', parts: parts(
        // Underneath: the frame rails, the rear axle's diff and the front diff between the independent arms
        sym('k', -2.75, 2.25, 0.38, 0.49, 0.44, 0.58), full('k', -1.75, -1.5, 0.16, 0.21, 0.46),
        full('k', 1.52, 1.72, 0.19, 0.28, 0.46),
        // The face: the front clip ahead of the wheels; the tall grille, dark behind its chrome frame with a thick chrome
        // bar across the middle and a plain oval badge on it; the big headlamps, amber turn lamps in their outer corners
        nose(2.11, 2.44, 0.93, 0.66, 1.11, 0.52),
        full('k', 2.44, 2.452, 0.5, 0.79, 1.07),
        full('c', 2.452, 2.464, 0.52, 1.05, 1.085), full('c', 2.452, 2.464, 0.46, 0.77, 0.8), sym('c', 2.452, 2.464, 0.48, 0.52, 0.8, 1.05),
        full('c', 2.452, 2.47, 0.48, 0.9, 0.96), full('c', 2.47, 2.48, 0.09, 0.89, 0.97),
        sym('hl', 2.42, 2.448, 0.53, 0.84, 0.84, 1.06), sym('am', 2.34, 2.43, 0.84, 0.93, 0.86, 1.04),
        // The chrome bumper standing out in front, wrapping back round the corners; the black valance under it with the
        // round fog lamps, the skid plate under the nose
        full('c', 2.44, 2.56, 0.84, 0.5, 0.72), sym('c', 2.3, 2.5, 0.84, 0.93, 0.5, 0.7),
        full('k', 2.24, 2.48, 0.86, 0.31, 0.5), sym('hl', 2.48, 2.488, 0.58, 0.72, 0.36, 0.45), full('k', 1.4, 2.4, 0.48, 0.28, 0.315),
        // The fenders over the front wheels with their flares, the hood on them with its raised dome down the middle,
        // the black cowl at the foot of the windshield, the dark wheel wells
        full('p', 1.15, 2.11, 0.93, at, 1.16), full('p', 1.1, 1.15, 0.93, 0.52, 1.18), arch(F),
        full('p', 1.12, 1.7, 0.88, 1.15, 1.21), full('p', 1.7, 2.2, 0.88, 1.12, 1.185), full('p', 2.2, 2.44, 0.88, 1.08, 1.14),
        full('p', 1.15, 1.7, 0.42, 1.21, 1.232), full('p', 1.7, 2.25, 0.42, 1.185, 1.205),
        full('k', 1.04, 1.13, 0.86, 1.2, 1.25), full('k', 1.16, 2.1, 0.68, 0.45, at),
        // The cab to the belt line: the front door, the short rear-hinged access door behind it, a black rocker strip,
        // the front door's handle and the access door's shut lines, the big mirrors on the doors
        full('p', -0.72, 1.1, 0.93, 0.52, 1.25), sym('k', -0.72, 1.1, 0.93, 0.937, 0.52, 0.6), sym('ks', 0.1, 0.23, 0.93, 0.936, 1.12, 1.15), sym('ks', 0.031, 0.039, 0.93, 0.933, 0.6, 1.24), sym('ks', -0.604, -0.596, 0.93, 0.933, 0.6, 1.24),
        sym('k', 0.94, 1.06, 0.93, 1.08, 1.31, 1.49),
        // The greenhouse, a little narrower each step up: the raked windshield in four steps, the roof, painted A-pillars following the glass, the black B-pillar between the door glass and the access door's
        // window, the cab back with its wide rear window
        full('g', -0.6, 1.1, 0.88, 1.25, 1.38), full('g', -0.6, 0.93, 0.86, 1.38, 1.52), full('g', -0.6, 0.75, 0.84, 1.52, 1.65), full('g', -0.6, 0.57, 0.82, 1.65, 1.76),
        full('r', -0.72, 0.53, 0.82, 1.76, 1.82),
        sym('p', 1.04, 1.1, 0.87, 0.885, 1.25, 1.38), sym('p', 0.87, 0.93, 0.85, 0.865, 1.38, 1.52), sym('p', 0.69, 0.75, 0.83, 0.845, 1.52, 1.65), sym('p', 0.51, 0.57, 0.81, 0.825, 1.65, 1.76),
        sym('rk', 0.0, 0.07, 0.875, 0.885, 1.25, 1.38), sym('rk', 0.0, 0.07, 0.855, 0.865, 1.38, 1.52), sym('rk', 0.0, 0.07, 0.835, 0.845, 1.52, 1.65), sym('rk', 0.0, 0.07, 0.815, 0.825, 1.65, 1.76),
        full('p', -0.72, -0.6, 0.88, 1.25, 1.38), full('p', -0.72, -0.6, 0.86, 1.38, 1.52), full('p', -0.72, -0.6, 0.84, 1.52, 1.65), full('p', -0.72, -0.6, 0.82, 1.65, 1.76),
        full('g', -0.726, -0.72, 0.6, 1.36, 1.68),
        // The bed: the gap behind the cab, the floor (a black liner), the sides round the flared rear wheel openings, the
        // front wall and the tailgate, the wheel tubs inside, black rail caps and the tailgate's chrome handle
        full('k', -0.78, -0.72, 0.88, 0.58, 1.25),
        full('bf', -2.78, -0.84, 0.68, 0.78, 0.84), sym('bf', -2.78, -2.11, 0.68, 0.86, 0.78, 0.84), sym('bf', -1.15, -0.84, 0.68, 0.86, 0.78, 0.84),
        sym('p', -1.15, -0.78, 0.86, 0.93, 0.55, 1.29), sym('p', -2.85, -2.11, 0.86, 0.93, 0.6, 1.29), sym('p', -2.11, -1.15, 0.86, 0.93, at, 1.29), arch(R),
        full('p', -0.84, -0.78, 0.86, 0.62, 1.29), full('p', -2.85, -2.78, 0.86, 0.66, 1.29),
        sym('k', -2.11, -1.15, 0.52, 0.68, 0.45, 1.0), sym('k', -2.11, -1.15, 0.68, 0.86, at, 1.0),
        sym('k', -2.85, -0.78, 0.85, 0.937, 1.29, 1.315), full('c', -2.856, -2.85, 0.12, 1.13, 1.19),
        // The tail: the tall tail lamps on the bed's corners with the reversing lamps in them, the chrome step bumper and
        // its pad, the plate in the bumper and the tailpipe ahead of it on the right
        sym('tl', -2.862, -2.845, 0.77, 0.93, 0.8, 1.24), sym('w', -2.866, -2.862, 0.8, 0.9, 0.96, 1.04),
        full('c', -2.966, -2.84, 0.92, 0.52, 0.7), full('k', -2.97, -2.85, 0.42, 0.7, 0.712), full('w', -2.971, -2.966, 0.15, 0.54, 0.68),
        [['c', -2.84, -2.66, 0.55, 0.62, 0.4, 0.47]])};
    })(),
    ix: {dash: '#3a3b3e', trim: '#55565a', hoodY: 0.63, wheel: 4, cluster: 'box', upright: true, long: true},
    // The "Realistic" body. The lower body is one loft from the tailgate to the nose: a squarish front and tail with
    // rounded corners, doors 1.86 wide and round flares out to 1.91 over the wheels (the plan widened there, the side
    // stepping in above the flares), the domed hood falling toward the grille, the belt at 1.25 and the bed rails at
    // 1.29, the bed open from its front wall to the tailgate. The cab's greenhouse stands on it: the raked windshield,
    // a lightly crowned roof, the side glass with the black B-pillar ahead of the access door's window, and the upright
    // back with its wide window. Lamps, grille, seams, the rocker strip and markers are patches; bumpers, the valance,
    // skid plate, mirrors, rail caps, wheel tubs and the running gear are parts
    smooth: {
      W: 0.955, nose: [2.18, 2.45, 4], tail: [-2.77, -2.85, 6], arch: [0.48, 0.44], bulge: 0.02,
      wv: [[-2.85, 0.974], [-2.24, 0.974], [-2.12, 1], [-1.14, 1], [-1.02, 0.974], [1.02, 0.974], [1.14, 1], [2.1, 1], [2.2, 0.974]],
      fender: {z: 1.03, in: [[-2.24, 0], [-2.12, 0.025], [-1.14, 0.025], [-1.02, 0], [1.02, 0], [1.14, 0.025], [2.1, 0.025], [2.2, 0]]},
      zs: [[-2.85, 1.29], [-0.78, 1.29], [-0.7, 1.25], [1.1, 1.25], [1.15, 1.215], [1.7, 1.2], [2.2, 1.165], [2.38, 1.13], [2.45, 1.1]],
      zb: [[-2.85, 0.64], [-2.75, 0.6], [-0.82, 0.56], [-0.74, 0.52], [1.12, 0.52], [1.2, 0.64], [2.45, 0.66]],
      cr: [[-0.72, 0], [1.1, 0], [1.2, 0.03], [2.25, 0.025], [2.45, 0]],
      rt: [[-2.85, 0.04], [-0.7, 0.04], [-0.6, 0.07], [2.45, 0.07]], rb: 0.05,
      open: [{u: [-2.78, -0.84], floor: 0.84, wall: 0.07}],
      gh: {
        zr: [[-0.72, 1.81], [0.1, 1.82], [0.42, 1.805], [0.56, 1.75], [0.8, 1.54], [1.0, 1.36], [1.1, 1.27], [1.13, 1.24]],
        Wb: [[-0.72, 0.88], [1.0, 0.88], [1.13, 0.86]], Wt: [[-0.72, 0.8], [0.3, 0.81], [1.13, 0.81]], belt: 0.7,
        ws: [0.54, 0.51], side: [1.04, -0.59, 0, 1.3], pillars: [[0.0, 0.07, 'trim']], back: {win: [1.36, 1.69], inset: 0.24}},
      decals: [
        // the face: the grille's chrome frame, its dark mesh, the thick bar and the badge on it; the headlamps and their
        // amber corners wrapping round, the clear tails of the lamps along the fenders
        ['nose', -0.52, 0.52, 0.77, 1.085, 'chrome'], ['nose', -0.48, 0.48, 0.8, 1.05, 'trim', {off: 0.005}],
        ['nose', -0.48, 0.48, 0.9, 0.96, 'chrome', {off: 0.008}], ['nose', -0.08, 0.08, 0.89, 0.97, 'chrome', {off: 0.011}],
        ['nose', 0.53, 0.86, 0.84, 1.06, 'lens', {lens: 1}], ['nose', 0.86, 1.06, 0.86, 1.04, 'amber'],
        ['side', 2.2, 2.34, 0.92, 1.02, 'clear'],
        // the tail: the tall lamps with their reversing lamps, the tailgate's chrome handle and the shut line under it
        ['tail', 0.76, 0.98, 0.8, 1.24, 'red'], ['tail', 0.8, 0.9, 0.96, 1.04, 'clear', {off: 0.005}],
        ['tail', -0.12, 0.12, 1.13, 1.19, 'chrome'], ['tail', -0.8, 0.8, 0.665, 0.675, 'seam'],
        ['side', -2.8, -2.7, 1.12, 1.17, 'red'],
        // the sides: the front door's and the access door's shut lines, the handle, the gap between cab and bed, the
        // black rocker strip and the fuel door
        ['side', 1.095, 1.103, 0.54, 1.25, 'seam'], ['side', 0.031, 0.039, 0.54, 1.25, 'seam'], ['side', -0.604, -0.596, 0.54, 1.25, 'seam'],
        ['side', 0.1, 0.23, 1.12, 1.15, 'trim', {off: 0.004}],
        ['side', -0.78, -0.72, 0.56, 1.26, 'trim'], ['side', -0.72, 1.1, 0.52, 0.6, 'trim', {off: 0.004}],
        ['side', -1.08, -0.94, 1.08, 1.18, 'seam', {s: -1}],
        // the top: the cowl, the hood's shut lines beside the fenders and the dome's edges, the cab back's top edge
        ['top', 1.04, 1.13, -0.84, 0.84, 'trim'], ['top', 1.15, 2.38, 0.875, 0.883, 'seam'], ['top', 1.2, 2.25, 0.42, 0.428, 'seam'],
        ['top', -0.78, -0.72, -0.88, 0.88, 'trim']],
      parts: [
        // front: the chrome bumper, the valance with the fog lamps, the skid plate
        ['round', 2.42, 2.56, -0.88, 0.88, 0.5, 0.72, 'chrome', {rr: 0.04}],
        ['round', 2.24, 2.48, -0.86, 0.86, 0.31, 0.5, 'trim', {rr: 0.03}], ['cyl', 2.47, 2.49, 0.58, 0.72, 0.36, 0.45, 'clear'],
        ['box', 1.4, 2.4, -0.48, 0.48, 0.28, 0.315, 'trim'],
        // the mirrors on their arms
        ['round', 0.94, 1.06, 0.937, 1.08, 1.31, 1.49, 'trim', {rr: 0.03}], ['box', 0.97, 1.03, 0.88, 0.94, 1.28, 1.33, 'trim'],
        // the bed: rail caps and the wheel tubs inside
        ['box', -2.85, -0.78, 0.85, 0.937, 1.285, 1.315, 'trim'], ['round', -2.11, -1.15, 0.62, 0.88, 0.8, 1.0, 'trim', {rr: 0.06}],
        // the tail: the chrome step bumper, its pad, the plate and the tailpipe
        ['round', -2.966, -2.84, -0.92, 0.92, 0.52, 0.7, 'chrome', {rr: 0.03}], ['box', -2.97, -2.85, -0.42, 0.42, 0.7, 0.712, 'trim'],
        ['box', -2.972, -2.964, -0.15, 0.15, 0.54, 0.68, 'plate'], ['cyl', -2.84, -2.66, 0.55, 0.62, 0.4, 0.47, 'chrome', {one: true}],
        // underneath: the frame rails, rear axle and diff, the springs, the front diff and the spare
        ['box', -2.75, 2.25, 0.38, 0.49, 0.44, 0.58, 'trim'], ['cyl', -1.69, -1.57, -0.68, 0.68, 0.32, 0.43, 'trim', {axis: 'v'}],
        ['round', -1.75, -1.5, -0.16, 0.16, 0.21, 0.46, 'trim', {rr: 0.06}], ['box', -2.4, -0.85, 0.52, 0.62, 0.42, 0.49, 'trim'],
        ['round', 1.52, 1.72, -0.19, 0.19, 0.28, 0.46, 'trim', {rr: 0.05}], ['cyl', -2.75, -2.13, -0.34, 0.34, 0.36, 0.57, 'tire', {axis: 'z'}]],
      wheel: {style: 'alloy', spokes: 6, hub: '#c9cbcb'}
    }
  },
  roster: {tier: 1, name: 'Toyota Tundra SR5 Access Cab 4x4', price: 6500, years: [2003, 2006]},
  family: 'Toyota Tundra', gen: '1st gen (2000-06)',
  engine: ['Toyota 2UZ-FE 4.7 V8', 225], maker: 'toyota',
  swaps: ['t100', 'ls1', 'ram'], swapInto: ['pickup'],
  sound: ['v8', {lope: 0.1, gain: 1.05, sub: 0.2, rasp: 0.15}],
  autoBox: {gears: [2.804, 1.531, 1.0, 0.705], rev: 2.393, name: 'A340F four-speed automatic'}, factoryBox: 'auto',
  safety: 'abs',
  truck: true, traffic: true, parked: true
});
// Its cab, the same way as the WRC99's: the model's parts with one windshield pane in place of the stepped glass
CARS.tundra03.cab3d = {parts: CARS.tundra03.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.6, 1.1, -0.88, 0.88, 1.25, 1.76]])};
