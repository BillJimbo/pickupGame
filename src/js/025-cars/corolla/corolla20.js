// The 2019 Toyota Corolla Hatchback XSE (E210, the twelfth generation; the Corolla Sport in Japan, built there from
// 2018) with the six-speed manual: the M20A-FKS 2.0 Dynamic Force engine, direct and port injection with Dual VVT-iE
// (168 hp at 6,600 rpm, 205 Nm at 4,800), front drive, about 1,365 kg, on 225/40R18 alloys. The "Intelligent Manual"
// blips the throttle on downshifts; the Direct Shift-CVT, a belt with a real first gear for pulling away, was the usual
// choice. ABS, stability and traction control standard. Its real size: 4.32 m long (US bumpers; 4.37 elsewhere), 1.79
// wide, 1.45 high, 2.64 m between the axles, about 1.53 / 1.56 m track. The face: slim swept LED headlamps over a thin
// slot with the badge, a huge trapezoid lower grille in black mesh, black "fang" vents in the corners and a black
// chin; a shoulder line rising into broad rear haunches; a short tail with a steeply raked rear window under the roof
// spoiler, slim tail lamps wrapping round onto the quarters, the plate low in the bumper over a black diffuser
defineCar('corolla20', {
  car: {
    short: 'Corolla Hatchback', year: 2019, drive: 'front', mass: 1365, r: 0.318, fd: 4.214, gears: [3.538, 2.045, 1.333, 1.028, 0.82, 0.673], rev: 3.831, gate: 'l6',
    hp: 168, hpRpm: 6600, peakTq: 205, tqPeak: 4800, idle: 700, redline: 6800, gaugeMax: 8000, wb: 2.64, front: 0.61, cyl: 4, inertia: 3.8,
    grip: [1.0, 1.0], eyeH: 1.1, eyeHor: 0.44, paint: '#2a6fc0', cgH: 0.52, dragMul: 0.92, lowFrac: 0.72,
    cam: {kind: 'vvt', name: 'Dual VVT-iE'},
    engine: 'M20A-FKS 2.0 Dynamic Force, direct and port injection: 168 hp at 6,600 rpm, 205 Nm at 4,800 rpm', note: 'Light-footed and eager. It wants revs, and the six-speed blips its own downshifts',
    blurb: 'A 2019 Toyota Corolla Hatchback XSE: the short, wide-hipped one with the 2.0 Dynamic Force engine, the rare six-speed manual, 18-inch alloys and a roof spoiler. The first Corolla in years that likes a back road.',
    dims: {len: 4.315, wid: 1.79, hgt: 1.45},
    shape: {track: 0.773, tw: 0.1125, hub: '#8a8d92', axles: [-1.32, 1.32], parts: parts(
      // The bumper face: a middle and two corners, rounded back at the ends; the black chin, the huge trapezoid
      // lower grille (wider at the bottom), the black corner vents
      nose(2.1, 2.225, 0.8, 0.2, 0.64, 0.5), sym('p', 1.96, 2.1, 0.8, 0.875, 0.2, 0.68),
      full('k', 2.08, 2.222, 0.8, 0.14, 0.2),
      full('k', 2.215, 2.225, 0.58, 0.22, 0.36), full('k', 2.215, 2.225, 0.47, 0.36, 0.5),
      sym('k', 2.2, 2.224, 0.62, 0.8, 0.26, 0.48), sym('k', 2.06, 2.2, 0.8, 0.85, 0.3, 0.44),
      // The upper nose: the thin slot between the lamps with the badge in it, the slim headlamps sweeping back along
      // the fenders, amber turn signals at their outer ends
      nose(2.0, 2.2, 0.82, 0.64, 0.76, 0.42),
      full('k', 2.2, 2.21, 0.42, 0.62, 0.68), full('c', 2.205, 2.216, 0.07, 0.62, 0.69),
      sym('hl', 2.12, 2.205, 0.42, 0.74, 0.66, 0.745), sym('am', 2.06, 2.17, 0.74, 0.8, 0.67, 0.75), sym('hl', 1.9, 2.06, 0.8, 0.85, 0.69, 0.765),
      // The fenders ahead of the front wheels, the arch with rounded corners, its lip, the black well
      full('p', 1.72, 1.96, 0.875, 0.2, 0.74), sym('p', 1.64, 1.72, 0.8, 0.885, 0.5, 0.74), sym('p', 0.92, 1.0, 0.8, 0.885, 0.5, 0.74),
      sym('p', 1.0, 1.64, 0.86, 0.892, 0.71, 0.77), full('k', 0.94, 1.7, 0.64, 0.24, 0.73),
      // The hood rising in steps from the nose to the black cowl
      full('p', 1.72, 2.0, 0.85, 0.74, 0.8), full('p', 1.3, 1.72, 0.875, 0.74, 0.86), full('p', 0.92, 1.3, 0.885, 0.74, 0.92),
      full('p', 0.8, 0.92, 0.89, 0.24, 0.95), full('k', 0.78, 0.9, 0.8, 0.94, 0.97),
      // The doors, the belt rising toward the back, the black rocker under them, the shut lines, the handles
      full('p', -0.92, 0.8, 0.895, 0.24, 0.98), full('p', -0.92, 0.1, 0.89, 0.98, 1.0),
      sym('k', -0.95, 0.95, 0.84, 0.885, 0.16, 0.25),
      sym('k', 0.79, 0.8, 0.895, 0.9, 0.3, 0.96), sym('k', -0.08, -0.07, 0.895, 0.9, 0.26, 0.99),
      sym('ks', 0.18, 0.31, 0.895, 0.903, 0.86, 0.89), sym('ks', -0.72, -0.6, 0.895, 0.903, 0.88, 0.91),
      // The rear wheel arch and well, the broad haunches over it, the quarter behind
      sym('p', -1.0, -0.92, 0.8, 0.885, 0.5, 0.74), sym('p', -1.72, -1.64, 0.8, 0.885, 0.5, 0.74),
      sym('p', -1.64, -1.0, 0.86, 0.893, 0.71, 0.77), full('k', -1.7, -0.94, 0.64, 0.24, 0.73),
      full('p', -1.72, -0.92, 0.895, 0.74, 1.03), full('p', -1.98, -1.72, 0.875, 0.22, 1.02),
      // The hatch below the glass, the slim tail lamps on it wrapping round onto the quarters, the badge between them
      full('p', -2.06, -1.98, 0.8, 0.6, 1.0), sym('p', -2.04, -1.98, 0.8, 0.86, 0.6, 0.94),
      sym('tl', -2.075, -2.055, 0.36, 0.84, 0.87, 0.98), sym('tl', -2.02, -1.82, 0.86, 0.878, 0.88, 0.99), full('c', -2.064, -2.056, 0.07, 0.9, 0.96),
      // The rear bumper (a middle and corners) with its reflectors, the plate in its recess, the black diffuser and
      // the tailpipe on the left
      nose(-2.09, -1.98, 0.84, 0.2, 0.62, 0.5), full('k', -2.09, -1.95, 0.76, 0.15, 0.3),
      sym('tr', -2.096, -2.09, 0.6, 0.76, 0.32, 0.36), full('w', -2.096, -2.09, 0.26, 0.38, 0.52),
      [['c', -2.095, -2.0, -0.62, -0.54, 0.17, 0.23]],
      // Black-capped mirrors on the doors, the side glass in black frames
      sym('p', 0.56, 0.72, 0.86, 1.02, 1.0, 1.1), sym('k', 0.6, 0.74, 0.8, 0.86, 0.98, 1.04),
      // The greenhouse: the long raked windshield in steps, the side glass, the roof; the black B-pillar and the rear
      // door's frame, the thick body-colored C-pillar with its small quarter window
      full('g', -1.5, 0.82, 0.84, 1.0, 1.12), full('g', -1.36, 0.52, 0.8, 1.12, 1.24), full('g', -1.2, 0.22, 0.76, 1.24, 1.35),
      full('g', -1.05, -0.02, 0.72, 1.35, 1.4), full('r', -1.2, -0.1, 0.7, 1.4, 1.43), full('r', -1.74, -1.2, 0.68, 1.38, 1.415),
      full('k', -1.52, -1.36, 0.03, 1.415, 1.45),                                                             // the shark-fin antenna
      sym('rk', -0.12, -0.04, 0.83, 0.845, 1.0, 1.12), sym('rk', -0.12, -0.04, 0.79, 0.805, 1.12, 1.24), sym('rk', -0.12, -0.04, 0.75, 0.765, 1.24, 1.35),
      sym('rk', -0.98, -0.94, 0.83, 0.845, 1.0, 1.2),
      sym('r', -1.72, -1.5, 0.74, 0.86, 1.0, 1.4), sym('r', -1.5, -1.36, 0.74, 0.82, 1.12, 1.4), sym('r', -1.36, -1.2, 0.72, 0.78, 1.24, 1.4),
      // The rear window, raked hard, between the D-pillars, under the roof spoiler
      full('g', -2.0, -1.72, 0.7, 1.0, 1.12), full('g', -1.92, -1.72, 0.68, 1.12, 1.24), full('g', -1.84, -1.72, 0.66, 1.24, 1.35),
      sym('r', -2.02, -1.72, 0.7, 0.8, 1.0, 1.12), sym('r', -1.94, -1.72, 0.68, 0.78, 1.12, 1.24), sym('r', -1.86, -1.72, 0.66, 0.74, 1.24, 1.37),
      full('s', -1.94, -1.68, 0.62, 1.36, 1.4), full('sk', -1.96, -1.92, 0.56, 1.34, 1.37))},
    ix: {dash: '#1b1b1e', trim: '#2a2a2e', hoodY: 0.655, wheel: 3, cluster: 'pod'},
    // The smooth body: short and wide, a wedge from the low pointed nose up to the high tail. The hood falls away to
    // the slim lamps, the belt climbs a little toward the back, the windshield is long and laid back, the roof runs
    // nearly level to the spoiler, and the rear window drops steeply under it to the short hatch. The side glass ends
    // in the thick C-pillar's upward kink. Lamps, grilles, vents, the diffuser, seams and the plate are decals;
    // mirrors, the roof spoiler and the tailpipe are parts; the XSE's ten-spoke 18-inch alloys
    smooth: {
      W: 0.895, nose: [1.82, 2.225, 2.4], tail: [-1.84, -2.095, 3.2], arch: [0.395, 0.33], track: 0.773,
      zs: [[-2.095, 0.6], [-2.091, 0.9], [-2.07, 0.965], [-2.03, 0.995], [-1.8, 1.015], [-1.3, 1.025], [-0.6, 1.0], [0.2, 0.985], [0.7, 0.975],
        [0.86, 0.96], [1.05, 0.925], [1.35, 0.875], [1.65, 0.83], [1.9, 0.795], [2.06, 0.77], [2.16, 0.73], [2.21, 0.67], [2.225, 0.6]],
      cr: [[-2.0, 0], [0.86, 0], [1.05, 0.03], [1.9, 0.03], [2.15, 0]],
      zb: [[-2.095, 0.3], [-2.07, 0.2], [-1.95, 0.165], [-1.0, 0.165], [1.0, 0.165], [1.95, 0.16], [2.18, 0.17], [2.225, 0.3]],
      rt: [[-2.095, 0.08], [-1.8, 0.08], [-1.4, 0.05], [0.75, 0.05], [1.1, 0.08], [2.225, 0.08]], rb: 0.06, bulge: 0.035,
      gh: {
        zr: [[-2.035, 0.995], [-1.99, 1.09], [-1.92, 1.19], [-1.85, 1.28], [-1.78, 1.345], [-1.68, 1.38], [-1.4, 1.405], [-0.9, 1.422], [-0.4, 1.43],
          [-0.1, 1.426], [0.06, 1.41], [0.25, 1.33], [0.45, 1.215], [0.65, 1.095], [0.8, 1.0], [0.86, 0.962]],
        Wb: [[-2.0, 0.72], [-1.6, 0.8], [-1.0, 0.83], [0.5, 0.83], [0.8, 0.79], [0.86, 0.74]],
        Wt: [[-2.0, 0.6], [-1.6, 0.66], [-0.9, 0.7], [0.0, 0.7], [0.86, 0.6]],
        ws: [0.0, -0.03], rw: [-1.74, -1.77], side: [0.82, -1.55, 0.8, 1.02],
        pillars: [[-0.12, -0.04, 'trim'], [-0.98, -0.94, 'trim']]},
      decals: [
        ['nose', 0.42, 0.95, 0.66, 0.75, 'lens', {lens: 1}], ['nose', 0.88, 1.0, 0.67, 0.71, 'amber', {off: 0.004}],   // the slim headlamps, amber outboard
        ['nose', -0.42, 0.42, 0.62, 0.68, 'trim'], ['nose', -0.06, 0.06, 0.615, 0.69, 'chrome', {off: 0.005}],          // the slot and the badge
        ['nose', -0.58, 0.58, 0.22, 0.36, 'trim'], ['nose', -0.47, 0.47, 0.36, 0.5, 'trim'],                            // the big trapezoid lower grille
        ['nose', 0.64, 0.86, 0.26, 0.48, 'trim'], ['nose', -0.84, 0.84, 0.15, 0.2, 'trim'], ['nose', -0.88, 0.88, 0.636, 0.642, 'seam'],
        ['tail', 0.36, 1.06, 0.87, 0.98, 'red'], ['tail', 0.3, 0.36, 0.88, 0.96, 'clear', {off: 0.004}],               // the slim tail lamps, wrapping round
        ['tail', -0.29, 0.29, 0.36, 0.54, 'trim'], ['tail', -0.26, 0.26, 0.38, 0.52, 'plate', {off: 0.004}],           // the plate in its recess
        ['tail', 0.6, 0.76, 0.32, 0.36, 'dred', {off: 0.004}], ['tail', -0.78, 0.78, 0.15, 0.3, 'trim'],               // reflectors, the diffuser
        ['tail', -0.86, 0.86, 0.618, 0.624, 'seam'], ['tail', -0.07, 0.07, 0.9, 0.96, 'chrome', {off: 0.004}],
        ['side', -0.95, 0.95, 0.17, 0.25, 'trim'], ['side', -1.55, 0.82, 0.995, 1.008, 'trim'],                         // the rocker, the window belt
        ['side', -1.6, 0.9, 0.872, 0.878, 'seam'],                                                                       // the shoulder line
        ['side', 0.79, 0.8, 0.3, 0.96, 'seam'], ['side', -0.08, -0.07, 0.26, 0.99, 'seam'], ['side', -0.99, -0.98, 0.5, 1.0, 'seam'],   // door shut lines
        ['side', 0.18, 0.31, 0.86, 0.89, 'trim', {off: 0.004}], ['side', -0.72, -0.6, 0.88, 0.91, 'trim', {off: 0.004}],   // door handles
        ['top', 0.86, 0.95, -0.78, 0.78, 'trim'], ['top', 0.95, 2.02, 0.7, 0.708, 'seam']],                             // the cowl, the hood shut line
      parts: [
        ['round', 0.56, 0.72, 0.84, 1.02, 0.99, 1.1, 'paint', {rr: 0.035}],                                              // the mirrors
        ['round', -1.95, -1.68, -0.62, 0.62, 1.355, 1.395, 'paint', {rr: 0.015}],                                          // the roof spoiler
        ['round', -1.52, -1.36, -0.03, 0.03, 1.4, 1.45, 'black', {rr: 0.02, zf: 1.425}],                                   // the shark-fin antenna
        ['box', -1.955, -1.945, -0.15, 0.15, 1.36, 1.378, 'red'],                                                       // its high brake lamp
        ['box', -2.1, -2.0, -0.62, -0.54, 0.17, 0.23, 'chrome', {back: 'liner'}]],                                       // the tailpipe
      wheel: {style: 'alloy', spokes: 10, hub: '#8a8d92'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla Hatchback XSE', price: 16500, years: [2019, 2022]},
  family: 'Toyota Corolla', gen: 'E210 hatchback (2019-)',
  engine: ['Toyota M20A-FKS 2.0', 108], maker: 'toyota', engineCost: 1600,
  swaps: ['grcorolla23', 'corolla16', 'mr291', 'k20'],
  sound: ['twincam', {rasp: 0.75, gain: 0.88}],
  cvt: {name: 'Direct Shift-CVT (with a launch gear)', lo: 3.38, hi: 0.53, launch: 2400},
  safety: 'abs tcs',
  traffic: true, parked: true
});
// The cockpit takes its windshield from the tallest glass box, so it gets the same parts with one full-height pane
CARS.corolla20.cab3d = {parts: CARS.corolla20.shape.parts.filter(p => p[0] !== 'g').concat([['g', -1.5, 0.82, -0.84, 0.84, 1.0, 1.4], ['r', -1.0, 0.3, -0.7, 0.7, 1.4, 1.43]])};
