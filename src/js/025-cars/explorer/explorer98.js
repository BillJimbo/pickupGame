// The 1998 Explorer XLT four-door (second generation, 1995-2001): the same frame and wheelbase under a rounder body,
// independent front suspension, and from 1997 the SOHC 4.0 V6. 4.84 m long with the 1998 rear end (0.89 m ahead of
// the front axle, 1.11 behind the rear), 1.78 wide over the flares, 1.72 high over the roof rack, axles 2.84 m apart
// (111.5 in), 1.49 m track, P235/75R15s on alloys. The XLT's gray lower cladding, flares and bumpers; the face: big
// swept-back headlamps and corner lamps wrapping round either side of a chrome grille, fog lamps in the bumper; at the
// back tall tail lamps climbing the D-pillars beside the liftgate.
{   // (a block, so the helper stays out of the shared scope)
// The gray flare round a wheel opening, for the smooth body: short patches stepping round the arch (radius 0.46 about
// a center 0.37 up) from where it leaves the sill, 6 cm wide
const flareRing = a => Array.from({length: 36}, (_, k) => {
  const t0 = 0.12 + (Math.PI - 0.24) * k / 36, t1 = 0.12 + (Math.PI - 0.24) * (k + 1) / 36, us = [], zs = [];
  for (const t of [t0, t1]) for (const R of [0.46, 0.52]) { us.push(a + R * Math.cos(t)); zs.push(0.37 + R * Math.sin(t)); }
  return ['side', +Math.min(...us).toFixed(3), +Math.max(...us).toFixed(3), +(Math.min(...zs) - 0.01).toFixed(3), +Math.max(...zs).toFixed(3), '#5d6064', {off: 0.004}];
});
CARS.explorer98 = rosterCar('explorer98', {
  short: 'Explorer', year: 1998, drive: 'rear', mass: 1950, r: 0.37, fd: 3.73, gears: [3.97, 2.14, 1.36, 1.0, 0.82], rev: 3.58,
  hp: 205, hpRpm: 5250, peakTq: 325, tqPeak: 3000, idle: 700, redline: 5750, gaugeMax: 7000, wb: 2.84, front: 0.55, cyl: 6, inertia: 3.2,
  grip: [0.845, 0.845], eyeH: 1.38, eyeHor: 0.47, paint: '#7a1f24', cgH: 0.8, dragMul: 1.3, lowFrac: 0.72, idleTq: 0.35,
  dims: {len: 4.84, wid: 1.78, hgt: 1.72},
  engine: '4.0 SOHC V6: 205 hp at 5,250 rpm, 325 Nm at 3,000 rpm', note: 'The overhead-cam 4.0 revs out far better than the old pushrod. Still tall',
  blurb: 'A 1998 Explorer XLT: the rounder second generation, gray lower cladding, the 205 hp SOHC V6 and a rare five-speed.',
  shape: {track: 0.745, tw: 0.12, axles: [-1.42, 1.42], hub: '#c8cac6', parts: parts(
    // Underneath: the front crossmember and control arms, the frame, gearbox, driveshaft and fuel tank, the rear axle
    // on its leaf springs and the spare under the back
    full('k', 1.3, 1.54, 0.3, 0.3, 0.44), sym('k', 1.34, 1.5, 0.3, 0.6, 0.34, 0.4), full('k', 1.0, 1.95, 0.5, 0.42, 0.48),
    sym('k', -2.38, 2.1, 0.38, 0.46, 0.44, 0.54), full('k', -0.2, 0.6, 0.22, 0.34, 0.52), full('k', -1.3, 1.25, 0.06, 0.34, 0.42),
    full('k', -1.1, -0.35, 0.36, 0.38, 0.52), full('k', -1.49, -1.35, 0.62, 0.3, 0.4), full('k', -1.54, -1.3, 0.16, 0.22, 0.46),
    sym('k', -2.05, -0.8, 0.46, 0.53, 0.4, 0.46), full('k', -2.38, -1.7, 0.36, 0.32, 0.5),
    // The face: the rounded nose falling to a low grille in its chrome surround with a bar across and a plain oval
    // badge, the big swept-back headlamps and the corner lamps wrapping round onto the fenders
    nose(2.12, 2.2, 0.855, 0.7, 0.79, 0.45), nose(2.04, 2.17, 0.845, 0.79, 0.98, 0.45),
    full('k', 2.2, 2.226, 0.36, 0.76, 0.94), full('c', 2.2, 2.234, 0.38, 0.93, 0.955), full('c', 2.2, 2.234, 0.38, 0.745, 0.765),
    sym('c', 2.2, 2.234, 0.36, 0.38, 0.745, 0.955), full('c', 2.224, 2.23, 0.36, 0.84, 0.856), full('c', 2.226, 2.244, 0.08, 0.825, 0.87),
    sym('hl', 2.17, 2.206, 0.39, 0.66, 0.79, 0.96), sym('k', 2.16, 2.2, 0.385, 0.665, 0.78, 0.965), sym('am', 2.06, 2.176, 0.66, 0.86, 0.8, 0.94),
    // The bumper: the painted top, the gray face with the fog lamps, the valance and its lip; its ends wrapping back to
    // the openings
    full('p', 2.14, 2.29, 0.86, 0.58, 0.7), full('k', 2.12, 2.31, 0.84, 0.42, 0.58), sym('hlt', 2.305, 2.315, 0.5, 0.66, 0.47, 0.54),
    full('k', 2.08, 2.24, 0.72, 0.31, 0.42), full('k', 2.06, 2.2, 0.66, 0.285, 0.315), sym('k', 1.9, 2.14, 0.8, 0.875, 0.42, 0.62),
    // The hood between the fender tops with its raised middle, falling to the nose; the cowl and its vent
    sym('p', 0.72, 2.06, 0.45, 0.87, 0.86, 0.99), full('p', 0.72, 2.06, 0.45, 0.86, 0.98), full('p', 0.74, 1.7, 0.8, 0.99, 1.035),
    full('p', 1.7, 2.12, 0.8, 0.97, 1.0), full('p', 0.8, 1.9, 0.38, 1.03, 1.055), full('p', 1.9, 2.14, 0.38, 0.99, 1.025),
    full('p', 0.6, 0.76, 0.82, 1.03, 1.12), full('k', 0.64, 0.74, 0.74, 1.12, 1.132),
    // The fenders ahead of the front opening and behind it
    full('p', 1.88, 2.1, 0.87, 0.62, 0.88), full('p', 0.72, 0.97, 0.87, 0.62, 0.86),
    // The gray flares round each opening (out to 1.78 m) and the wheel wells
    sym('k', 0.95, 1.89, 0.87, 0.89, 0.82, 0.88), sym('k', 1.86, 1.89, 0.87, 0.89, 0.5, 0.82), sym('k', 0.95, 0.98, 0.87, 0.89, 0.44, 0.82),
    full('k', 0.98, 1.86, 0.6, 0.45, 0.84),
    sym('k', -1.89, -0.95, 0.87, 0.89, 0.82, 0.88), sym('k', -1.89, -1.86, 0.87, 0.89, 0.5, 0.82), sym('k', -0.98, -0.95, 0.87, 0.89, 0.44, 0.82),
    full('k', -1.86, -0.98, 0.6, 0.45, 0.84),
    // The four-door body to the window line over the gray cladding: under the doors, over the rear opening and behind
    // it; the running boards, door handles and the mirrors on their sails
    full('k', -0.97, 0.97, 0.875, 0.42, 0.62), full('p', -0.97, 0.72, 0.87, 0.62, 1.12), full('k', 0.72, 0.97, 0.875, 0.44, 0.62),
    full('p', -1.88, -0.97, 0.87, 0.84, 1.12), full('p', -2.46, -1.88, 0.87, 0.62, 1.12), full('k', -2.46, -1.88, 0.875, 0.5, 0.62),
    sym('k', -0.92, 0.92, 0.66, 0.86, 0.33, 0.37), sym('k', -0.5, 0.5, 0.6, 0.66, 0.35, 0.44),
    sym('ks', -0.13, -0.01, 0.87, 0.878, 1.0, 1.03), sym('ks', -1.0, -0.88, 0.87, 0.878, 1.0, 1.03),
    sym('k', 0.5, 0.64, 0.87, 1.03, 1.16, 1.33), sym('k', 0.56, 0.66, 0.83, 0.88, 1.12, 1.19),
    // The liftgate's lower panel with the plate in its recess and the handle, tall tail lamps running up the D-pillars
    // with the reversing lamps low in them, the gray step bumper with its reflectors, the tailpipe
    full('p', -2.47, -2.46, 0.66, 0.62, 1.12), full('k', -2.473, -2.47, 0.19, 0.74, 0.93), full('w', -2.478, -2.473, 0.15, 0.76, 0.91),
    full('k', -2.476, -2.47, 0.3, 0.97, 1.02),
    sym('tl', -2.48, -2.44, 0.68, 0.87, 0.92, 1.32), sym('w', -2.48, -2.44, 0.68, 0.87, 0.84, 0.92), sym('tl', -2.48, -2.44, 0.68, 0.87, 0.72, 0.84),
    full('k', -2.53, -2.4, 0.86, 0.42, 0.62), sym('tr', -2.535, -2.53, 0.62, 0.8, 0.5, 0.54),
    [['c', -2.53, -2.3, -0.56, -0.5, 0.34, 0.4]],
    // The greenhouse: the windshield raked back in steps between painted A-pillars, the glass of both doors and the
    // rear quarter windows behind black B- and C-pillars, the wide painted D-pillars, the roof and its rack
    full('g', -2.4, 0.72, 0.84, 1.12, 1.26), full('g', -2.4, 0.52, 0.825, 1.26, 1.4), full('g', -2.4, 0.33, 0.81, 1.4, 1.54),
    full('g', -2.4, 0.13, 0.795, 1.54, 1.65),
    sym('r', 0.64, 0.72, 0.825, 0.85, 1.12, 1.26), sym('r', 0.44, 0.52, 0.81, 0.835, 1.26, 1.4), sym('r', 0.25, 0.33, 0.795, 0.82, 1.4, 1.54),
    sym('r', 0.05, 0.13, 0.78, 0.805, 1.54, 1.65),
    sym('rk', -0.24, -0.14, 0.79, 0.85, 1.12, 1.65), sym('rk', -1.12, -1.02, 0.79, 0.85, 1.12, 1.65), sym('r', -2.46, -2.16, 0.785, 0.86, 1.12, 1.65),
    full('r', -2.46, 0.15, 0.8, 1.65, 1.685),
    sym('k', -2.15, -0.15, 0.6, 0.66, 1.685, 1.72), full('k', -0.55, -0.49, 0.6, 1.7, 1.72), full('k', -1.85, -1.79, 0.6, 1.7, 1.72),
    // The liftgate's glass in its frame
    sym('r', -2.47, -2.4, 0.6, 0.8, 1.12, 1.65), full('r', -2.47, -2.4, 0.6, 1.6, 1.65), full('r', -2.47, -2.4, 0.6, 1.12, 1.17),
    full('g', -2.475, -2.47, 0.6, 1.17, 1.6))},
  ix: {dash: '#26272a', trim: '#34353a', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, long: true},
  // The smooth body: rounder than the first (a soft shoulder, a nose that rounds into the fenders and falls to the
  // grille), gray flares stepping out round both openings over the gray cladding, the raked windshield, a long flat
  // roof with its rack, the upright liftgate; lamps, grille, seams and handles as patches; the two-tone bumpers, the
  // tail lamps up the D-pillars, mirrors, running boards, rack and the underbody as parts; five-spoke alloys
  smooth: {
    W: 0.89, nose: [1.98, 2.22, 3.0], tail: [-2.4, -2.47, 5], arch: [0.46, 0.37], track: 0.745,
    wv: [[-2.47, 0.978], [-1.94, 0.978], [-1.89, 1], [-0.95, 1], [-0.9, 0.978], [0.9, 0.978], [0.95, 1], [1.89, 1], [1.94, 0.978], [2.22, 0.978]],
    fender: {z: 0.88, in: [[-1.94, 0], [-1.89, 0.02], [-0.95, 0.02], [-0.9, 0], [0.9, 0], [0.95, 0.02], [1.89, 0.02], [1.94, 0]]},
    zs: [[-2.47, 1.1], [-2.42, 1.12], [0.62, 1.12], [0.7, 1.1], [0.8, 1.03], [1.6, 0.995], [2.0, 0.965], [2.14, 0.93], [2.22, 0.86]],
    cr: [[-2.47, 0], [-2.38, 0.008], [0.62, 0.008], [0.8, 0.035], [1.9, 0.03], [2.22, 0]],
    zb: [[-2.47, 0.62], [-2.3, 0.5], [-0.98, 0.5], [-0.92, 0.42], [0.92, 0.42], [0.98, 0.46], [1.9, 0.5], [2.08, 0.6], [2.22, 0.7]],
    rt: [[-2.47, 0.07], [0.6, 0.07], [0.8, 0.09], [2.22, 0.09]], rb: 0.06, bulge: 0.02,
    gh: {
      zr: [[-2.44, 1.665], [-2.38, 1.685], [-0.1, 1.685], [0.0, 1.675], [0.1, 1.64], [0.4, 1.41], [0.72, 1.13]],
      Wb: 0.835, Wt: [[-2.44, 0.77], [-0.1, 0.78], [0.4, 0.76], [0.72, 0.76]],
      ws: [0.1, 0.07], side: [0.66, -2.16, 0, 1.2], pillars: [[-0.24, -0.14, 'trim'], [-1.12, -1.02, 'trim']],
      back: {win: [1.17, 1.6], inset: 0.2}, belt: 0.75, edge: 1},
    decals: [
      // The face: the black grille in its chrome surround with the bar across, the big headlamps in black surrounds and
      // the clear corner lamps with amber behind them wrapping round onto the fenders
      ['nose', -0.36, 0.36, 0.76, 0.94, 'trim'], ['nose', -0.38, 0.38, 0.93, 0.955, 'chrome'], ['nose', -0.38, 0.38, 0.745, 0.765, 'chrome'],
      ['nose', 0.36, 0.38, 0.745, 0.955, 'chrome'], ['nose', -0.36, 0.36, 0.84, 0.856, 'chrome', {off: 0.005}],
      ['nose', 0.385, 0.69, 0.78, 0.965, 'trim'], ['nose', 0.39, 0.68, 0.79, 0.955, 'lens', {lens: 1, off: 0.006}],
      ['nose', 0.69, 1.04, 0.8, 0.94, 'clear'], ['nose', 0.72, 0.84, 0.82, 0.9, 'amber', {off: 0.005}],
      // The gray cladding along the bottom and round the openings
      ['side', -0.96, 0.96, 0.42, 0.62, '#5d6064'], ['side', -2.4, -1.88, 0.5, 0.62, '#5d6064'],
      ...flareRing(1.42), ...flareRing(-1.42),
      // Door shut lines (the rear door's steps round the opening), handles, the cowl, the hood's back edge and the
      // creases either side of its raised middle
      ['side', 0.665, 0.671, 0.62, 1.11, 'seam'], ['side', -0.18, -0.174, 0.62, 1.11, 'seam'], ['side', -0.22, -0.214, 0.62, 1.11, 'seam'],
      ['side', -1.06, -1.054, 0.86, 1.11, 'seam'], ['side', -0.99, -0.984, 0.62, 0.86, 'seam'],
      ['side', -0.13, -0.01, 1.0, 1.03, 'trim', {off: 0.004}], ['side', -1.0, -0.88, 1.0, 1.03, 'trim', {off: 0.004}],
      ['top', 0.74, 0.76, -0.78, 0.78, 'seam'], ['top', 0.62, 0.74, -0.74, 0.74, 'trim'], ['top', 0.8, 2.0, 0.38, 0.39, 'seam'],
      // The back: the tail lamps' lower halves with the reversing lamps in them, the liftgate's edges
      ['tail', 0.66, 0.95, 0.92, 1.1, 'red'], ['tail', 0.66, 0.95, 0.84, 0.92, 'clear'], ['tail', 0.66, 0.95, 0.72, 0.84, 'red'],
      ['tail', 0.62, 0.64, 0.62, 1.12, 'seam']],
    parts: [
      // The front bumper: a painted top over the gray face with the fog lamps, the valance under it, the ends wrapping
      // back to the openings; the gray step bumper behind with its reflectors
      ['round', 2.14, 2.29, -0.86, 0.86, 0.58, 0.7, 'paint', {rr: 0.04}], ['round', 2.12, 2.31, -0.85, 0.85, 0.42, 0.58, '#5d6064', {rr: 0.03}],
      ['box', 2.3, 2.316, 0.5, 0.66, 0.47, 0.54, 'clear'], ['round', 2.06, 2.24, -0.72, 0.72, 0.29, 0.43, 'trim', {rr: 0.02}],
      ['round', 1.9, 2.14, 0.8, 0.875, 0.42, 0.62, '#5d6064', {rr: 0.02}],
      ['round', -2.53, -2.4, -0.86, 0.86, 0.42, 0.62, '#5d6064', {rr: 0.03}], ['box', -2.536, -2.528, 0.62, 0.8, 0.5, 0.54, 'dred'],
      // The tail lamps' upper halves, climbing the D-pillars beside the liftgate glass
      ['round', -2.48, -2.43, 0.66, 0.835, 1.1, 1.32, 'red', {rr: 0.01}],
      // The badge, the plate and the liftgate handle (parts: the blunt ends stretch patches near the middle)
      ['box', 2.2, 2.244, -0.08, 0.08, 0.825, 0.87, 'chrome', {one: true}], ['box', -2.478, -2.465, -0.15, 0.15, 0.76, 0.91, 'plate', {one: true}],
      ['box', -2.476, -2.465, -0.3, 0.3, 0.97, 1.02, 'trim', {one: true}],
      // Mirrors on their sails, the running boards and the roof rack's rails and cross bars
      ['round', 0.5, 0.64, 0.87, 1.03, 1.16, 1.33, 'trim', {rr: 0.035}], ['box', 0.56, 0.66, 0.82, 0.88, 1.12, 1.19, 'trim'],
      ['round', -0.92, 0.92, 0.66, 0.86, 0.33, 0.37, 'trim', {rr: 0.015}], ['box', -0.5, 0.5, 0.6, 0.66, 0.35, 0.44, 'under'],
      ['round', -2.15, -0.15, 0.6, 0.66, 1.68, 1.72, 'trim', {rr: 0.01}],
      ['round', -0.55, -0.49, -0.66, 0.66, 1.7, 1.72, 'trim', {rr: 0.006, one: true}], ['round', -1.85, -1.79, -0.66, 0.66, 1.7, 1.72, 'trim', {rr: 0.006, one: true}],
      // Underneath: the frame, the front crossmember and arms, the rear axle on its leaves, gearbox, tank, the spare and
      // the tailpipe
      ['box', -2.38, 2.1, 0.38, 0.46, 0.44, 0.54, 'under'], ['box', 1.3, 1.54, -0.3, 0.3, 0.3, 0.44, 'under', {one: true}], ['box', 1.34, 1.5, 0.3, 0.6, 0.34, 0.4, 'under'],
      ['cyl', -1.49, -1.35, -0.62, 0.62, 0.3, 0.4, 'under', {axis: 'v', one: true}], ['round', -1.54, -1.3, -0.16, 0.22, 0.22, 0.46, 'under', {rr: 0.08, one: true}],
      ['box', -2.05, -0.8, 0.46, 0.53, 0.4, 0.46, 'under'], ['box', -0.2, 0.6, -0.22, 0.22, 0.34, 0.52, 'under', {one: true}],
      ['box', -1.1, -0.35, -0.36, 0.36, 0.38, 0.52, 'under', {one: true}], ['cyl', -2.38, -1.7, -0.36, 0.36, 0.32, 0.5, 'tire', {axis: 'z', one: true}],
      ['cyl', -2.53, -2.3, -0.56, -0.5, 0.34, 0.4, 'chrome', {axis: 'u'}]],
    wheel: {style: 'alloy', spokes: 5, hub: '#c8cac6'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.explorer98.cab3d = {parts: CARS.explorer98.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.4, 0.72, -0.84, 0.84, 1.12, 1.65]])};
}
