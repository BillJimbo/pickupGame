// The 1990 Toyota Corolla GT-S coupe (AE92, the E90 generation, US market 1988-91): the Corolla gone front drive for
// good, the two-door on the Sprinter Trueno's body with its pop-up headlamps. The small-port 4A-GE 1.6 twin cam,
// 16 valves on fuel injection (130 hp at 6,600 rpm, 142 Nm at 4,800 rpm), the C52 five-speed (3.166, 1.904, 1.392,
// 1.031, 0.815, reverse 3.25) and a 4.312 final drive; 1,100 kg. Its size: 4.28 m long over the US bumpers (4.215 in
// Japan), 1.665 m wide, 1.30 m high, 2.43 m between the axles, a 1.42 m track, 195/60R14 tires on alloys. A low wedge
// nose, body-colored bumpers with black rubbing strips, a black B-pillar, a full-width band of tail lamps and the
// GT-S's skirts and decklid spoiler.
defineCar('corolla90', {
  car: {
    short: 'Corolla GT-S', year: 1990, drive: 'front', mass: 1100, r: 0.295, fd: 4.312, gears: [3.166, 1.904, 1.392, 1.031, 0.815], rev: 3.25,
    hp: 130, hpRpm: 6600, peakTq: 142, tqPeak: 4800, idle: 850, redline: 7600, gaugeMax: 9000, wb: 2.43, front: 0.62, cyl: 4, inertia: 4.5,
    grip: [0.95, 0.95], eyeH: 1.03, paint: '#a51d24', lowFrac: 0.6, cgH: 0.48, dragMul: 0.95,
    engine: '4A-GE 1.6 twin cam, 16 valves, injected: 130 hp at 6,600 rpm, 142 Nm at 4,800 rpm', note: 'The AE86\'s engine, revving harder, in a front-drive coupe. Keep it above 5,000',
    blurb: 'A 1990 Corolla GT-S coupe: the 4A-GE twin cam with 130 hp and a 7,600 rpm redline, front drive, pop-up headlamps, skirts and a decklid spoiler. Light, sharp and happiest wound right out.',
    dims: {len: 4.28, wid: 1.665, hgt: 1.3},
    // Its real size: 4.28 m long, 1.665 wide, 1.30 high, axles 2.43 m apart, a 1.42 m track, 195/60R14 tires
    shape: {track: 0.71, tw: 0.0975, hub: '#c4c6c4', axles: [-1.215, 1.215], parts: parts(
      // The body-colored bumper (a middle, two corners and the ends wrapping back) with a black rubbing strip, the black
      // intake slot in its face and the lip below; clear parking lamps and amber turn lamps wrapping round its corners
      [['p', 2.04, 2.16, -0.45, 0.45, 0.3, 0.5]], sym('p', 2.0, 2.13, 0.45, 0.72, 0.3, 0.5), sym('p', 1.88, 2.05, 0.72, 0.832, 0.3, 0.5),
      full('k', 2.16, 2.175, 0.45, 0.4, 0.44), sym('k', 2.13, 2.142, 0.45, 0.72, 0.4, 0.44),
      full('k', 2.155, 2.165, 0.4, 0.31, 0.38), full('k', 1.98, 2.1, 0.7, 0.22, 0.3),
      sym('hl', 2.13, 2.142, 0.45, 0.6, 0.45, 0.495), sym('am', 2.1, 2.132, 0.6, 0.74, 0.45, 0.495), sym('am', 1.96, 2.06, 0.832, 0.838, 0.45, 0.495),
      // The low wedge nose: its tip over the bumper with the slim black grille slot and the badge, the fender fronts and
      // the hood rising from it, the closed pop-up headlamps lying in the hood's corners
      nose(1.95, 2.06, 0.8, 0.5, 0.625, 0.4),
      full('k', 2.05, 2.064, 0.38, 0.53, 0.59), full('c', 2.064, 2.071, 0.05, 0.545, 0.585),
      nose(1.55, 1.95, 0.832, 0.27, 0.665),
      full('p', 1.55, 1.95, 0.42, 0.665, 0.69), sym('pu', 1.6, 1.93, 0.42, 0.76, 0.655, 0.695),
      full('p', 1.2, 1.55, 0.832, 0.62, 0.73), full('p', 0.86, 1.2, 0.832, 0.62, 0.785), full('k', 0.7, 0.86, 0.76, 0.8, 0.85),
      full('k', 0.9, 1.53, 0.6, 0.2, 0.62),                                                                // the wheel wells
      sym('am', 1.66, 1.76, 0.832, 0.838, 0.56, 0.6),                                                       // side markers
      // The long coupe doors, the GT-S skirts, the rear quarters and the short tail under the trunk lid
      full('p', -0.86, 0.86, 0.832, 0.3, 0.86), sym('p', -0.86, 0.86, 0.78, 0.834, 0.2, 0.3),
      full('p', -1.57, -0.86, 0.832, 0.62, 0.88), full('k', -1.53, -0.9, 0.6, 0.2, 0.62),
      [['p', -2.06, -1.57, -0.3, 0.3, 0.27, 0.92]], sym('p', -2.06, -1.57, 0.3, 0.82, 0.27, 0.91),
      full('p', -2.06, -1.5, 0.76, 0.91, 0.935),                                                            // the trunk lid
      sym('tl', -1.92, -1.84, 0.826, 0.832, 0.62, 0.66),                                                     // rear side markers
      // The thin black body-side molding (fender, door, quarter) and the door handles
      sym('ks', 1.55, 1.9, 0.832, 0.839, 0.48, 0.51), sym('ks', -0.86, 0.86, 0.832, 0.839, 0.48, 0.51), sym('ks', -2.02, -1.57, 0.832, 0.839, 0.48, 0.51),
      sym('ks', -0.42, -0.3, 0.832, 0.839, 0.74, 0.765),
      // Mirrors at the door's front corner, black
      sym('k', 0.52, 0.66, 0.832, 0.96, 0.88, 0.98), sym('k', 0.58, 0.64, 0.76, 0.832, 0.86, 0.9),
      // The greenhouse, narrower than the body: the steeply raked windshield in steps, the frameless door glass and the
      // quarter window behind the black B-pillar, the roof with its black drip trim; the sloping rear window between
      // the broad C-pillars, down to a short trunk
      full('g', -0.92, 0.72, 0.76, 0.86, 0.98), full('g', -0.92, 0.48, 0.73, 0.98, 1.1), full('g', -0.92, 0.22, 0.7, 1.1, 1.25),
      full('r', -0.95, 0.22, 0.68, 1.25, 1.3), sym('rk', -0.95, 0.22, 0.68, 0.692, 1.235, 1.255),
      sym('rk', -0.5, -0.44, 0.755, 0.765, 0.86, 0.98), sym('rk', -0.5, -0.44, 0.725, 0.735, 0.98, 1.1), sym('rk', -0.5, -0.44, 0.695, 0.705, 1.1, 1.25),
      full('g', -1.12, -0.92, 0.64, 0.9, 1.22), full('g', -1.32, -1.12, 0.62, 0.9, 1.1), full('g', -1.5, -1.32, 0.6, 0.9, 0.99),
      sym('r', -1.12, -0.92, 0.64, 0.74, 0.88, 1.22), sym('r', -1.32, -1.12, 0.62, 0.77, 0.88, 1.1), sym('r', -1.5, -1.32, 0.6, 0.8, 0.88, 0.99),
      // The GT-S decklid spoiler on two stands
      sym('s', -2.0, -1.94, 0.45, 0.55, 0.935, 0.98), full('s', -2.08, -1.92, 0.74, 0.98, 1.0),
      // The tail: the band of lamps across it, red outboard and wrapping round, white reversing lamps inboard, a dark red
      // garnish between; the body-colored bumper with its black strip either side of the plate; the tailpipe on the left
      sym('tl', -2.075, -2.06, 0.52, 0.82, 0.66, 0.82), sym('tl', -2.04, -1.95, 0.82, 0.826, 0.68, 0.8), sym('w', -2.077, -2.06, 0.42, 0.52, 0.68, 0.79),
      full('tr', -2.07, -2.06, 0.42, 0.66, 0.82),
      [['p', -2.09, -2.0, -0.45, 0.45, 0.3, 0.52]], sym('p', -2.08, -2.0, 0.45, 0.72, 0.3, 0.52), sym('p', -2.04, -1.88, 0.72, 0.832, 0.3, 0.52),
      sym('k', -2.105, -2.09, 0.2, 0.62, 0.41, 0.45), full('w', -2.096, -2.09, 0.152, 0.33, 0.48), full('k', -2.0, -1.9, 0.62, 0.22, 0.3),
      [['c', -2.1, -1.95, -0.56, -0.48, 0.21, 0.27]])},
    ix: {dash: '#18181b', trim: '#25252a', hoodY: 0.64, popups: true, wheel: 3, cluster: 'pod'},
    // The smooth body: a rounded wedge, low at the nose with the bumper molded in, the hood rising to the cowl, a straight
    // belt and a short high tail; softer radii than the boxy eighties cars before it. The greenhouse: a steeply raked
    // windshield, the roof, the sloping rear window to a short trunk, frameless door glass and a quarter window behind
    // the black B-pillar. Pop-up headlamps in the hood's corners; lamps, slots, strips and moldings are patches; the
    // mirrors, the front lip, the decklid spoiler and the tailpipe are parts; alloy wheels.
    smooth: {
      W: 0.832, nose: [1.72, 2.16, 2.5], tail: [-1.9, -2.09, 3.0], arch: [0.36, 0.3], bulge: 0.04,
      zs: [[-2.09, 0.86], [-2.04, 0.915], [-1.9, 0.932], [-1.55, 0.918], [-0.86, 0.882], [0.0, 0.866], [0.7, 0.852], [0.76, 0.83], [0.86, 0.79],
        [1.2, 0.74], [1.6, 0.695], [1.95, 0.655], [2.06, 0.62], [2.12, 0.55], [2.16, 0.49]],
      cr: [[-2.09, 0], [-1.95, 0.012], [-1.6, 0.012], [-1.5, 0], [0.76, 0], [0.9, 0.02], [1.9, 0.02], [2.1, 0]],
      zb: [[-2.09, 0.33], [-2.04, 0.27], [-1.9, 0.235], [-1.5, 0.21], [1.5, 0.21], [2.0, 0.22], [2.12, 0.25], [2.16, 0.31]],
      rt: [[-2.09, 0.07], [-1.6, 0.06], [-1.0, 0.04], [0.8, 0.04], [1.2, 0.07], [2.16, 0.08]], rb: 0.05,
      gh: {
        zr: [[-1.55, 0.92], [-1.48, 0.96], [-1.32, 1.07], [-1.12, 1.19], [-0.98, 1.25], [-0.85, 1.285], [-0.5, 1.3], [-0.1, 1.298], [0.12, 1.28],
          [0.25, 1.235], [0.4, 1.15], [0.55, 1.04], [0.68, 0.93], [0.755, 0.83]],
        Wb: [[-1.55, 0.72], [-1.2, 0.775], [0.5, 0.785], [0.755, 0.74]],
        Wt: [[-1.55, 0.6], [-1.0, 0.66], [0.0, 0.68], [0.755, 0.62]],
        ws: [0.2, 0.17], rw: [-0.95, -0.98], side: [0.72, -1.15, 0.75, 0.88], pillars: [[-0.5, -0.44, 'trim']], seal: 0.03},
      decals: [
        ['top', 2.065, 2.1, -0.38, 0.38, 'trim'], ['top', 2.07, 2.09, -0.05, 0.05, 'chrome', {off: 0.005}],          // grille slot, badge
        ['nose', -0.9, 0.9, 0.4, 0.44, 'trim', {off: 0.005}], ['nose', -0.4, 0.4, 0.31, 0.38, 'trim'],             // rubbing strip, intake
        ['nose', 0.45, 0.6, 0.45, 0.495, 'lens', {lens: 1, off: 0.005}], ['nose', 0.6, 0.95, 0.45, 0.495, 'amber'],    // bumper lamps
        ['side', 1.66, 1.76, 0.56, 0.6, 'amber'], ['side', -1.92, -1.84, 0.62, 0.66, 'red'],                        // side markers
        ['side', 1.55, 1.95, 0.48, 0.51, 'trim', {off: 0.004}], ['side', -0.86, 0.86, 0.48, 0.51, 'trim', {off: 0.004}],
        ['side', -2.02, -1.57, 0.48, 0.51, 'trim', {off: 0.004}],                                                 // the side molding
        ['side', 0.76, 0.768, 0.3, 0.84, 'seam'], ['side', -0.474, -0.466, 0.3, 0.86, 'seam'], ['side', -0.86, 0.86, 0.3, 0.306, 'seam'],
        ['side', -0.42, -0.3, 0.74, 0.765, 'trim', {off: 0.004}],                                                  // door handles
        ['top', 0.86, 1.62, 0.76, 0.767, 'seam'], ['top', 0.74, 0.86, -0.75, 0.75, 'trim'],                        // hood shut lines, cowl
        ['top', -2.04, -1.56, 0.74, 0.747, 'seam'], ['top', -1.565, -1.557, -0.74, 0.74, 'seam'],                   // the trunk lid
        ['tail', 0.52, 0.98, 0.66, 0.82, 'red'], ['tail', 0.42, 0.52, 0.68, 0.79, 'clear'], ['tail', -0.42, 0.42, 0.66, 0.82, 'dred'],
        ['tail', 0.2, 0.92, 0.41, 0.45, 'trim', {off: 0.005}], ['tail', -0.152, 0.152, 0.33, 0.48, 'plate', {off: 0.005}]],
      popups: {u: [1.62, 1.98], vIn: 0.42, front: 1.96, rise: 0.14, vMid: 0.6, lenses: 2},
      parts: [
        ['round', 1.98, 2.1, -0.7, 0.7, 0.22, 0.3, 'trim', {rr: 0.02}],                                           // the front lip
        ['round', 0.52, 0.66, 0.8, 0.96, 0.88, 0.98, 'trim', {rr: 0.03}],                                          // the mirrors
        ['round', -2.08, -1.92, -0.74, 0.74, 0.98, 1.0, 'paint', {rr: 0.01}], ['round', -2.0, -1.94, 0.45, 0.55, 0.92, 0.985, 'paint', {rr: 0.015}],   // the spoiler
        ['box', -2.1, -1.95, -0.56, -0.48, 0.21, 0.27, 'chrome', {back: 'liner'}]],                                // the tailpipe
      wheel: {style: 'alloy', spokes: 8, hub: '#c4c6c4'}
    }
  },
  roster: {tier: 1, name: 'Toyota Corolla GT-S Coupe', price: 2400, years: [1988, 1991]},
  family: 'Toyota Corolla', gen: 'E90 GT-S coupe (1988-92)',
  engine: ['Toyota 4A-GE 1.6 (small port)', 125], maker: 'toyota', engineCost: 1600,
  swaps: ['ae86', 'celica', 'alltrac91', 'mr291', 'k20', 'corolla85'], swapInto: ['ae86', 'celica'],
  sound: ['twincam', {rasp: 1.2}],
  autoBox: {gears: [3.643, 2.008, 1.296, 0.892], fd: 3.526, rev: 2.977},
  traffic: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.corolla90.cab3d = {parts: CARS.corolla90.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.92, 0.72, -0.76, 0.76, 0.86, 1.25]])};
