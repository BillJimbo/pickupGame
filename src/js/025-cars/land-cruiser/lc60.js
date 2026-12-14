// The 1988-90 Toyota Land Cruiser FJ62 (the 60 series wagon, 1980-90), as sold in the US: the 3F-E 4.0 overhead-valve
// straight six on fuel injection (155 hp at 4,000 rpm, 298 Nm / 220 lb-ft at 3,000), the A440F four-speed automatic
// with its built-in transfer case (full-time four-wheel drive through a lockable center differential, a 2.488 low
// range), 4.10 axles on leaf springs front and rear, 225/75R15 tires, about 2,010 kg. 4.675 m long, 1.80 wide, 1.78
// high, 2.73 m between the axles, a 1.475 m track. The gears below are the H55F five-speed of the world-market trucks,
// which Bill can fit. The FJ62's look: four square headlamps beside a barred grille, amber corner lamps wrapping round
// the fenders, chrome bumpers, flat slab sides over mild arch flares, a tall upright greenhouse with big quarter windows
// and drip rails, vertical tail lamps in the rear corners and the lift-up glass over a drop-down tailgate.
defineCar('lc60', {
  car: {
    short: 'Land Cruiser FJ62', year: 1988, drive: 'awd', awdFront: 0.5, mass: 2010, r: 0.359, fd: 4.1, gears: [4.925, 2.643, 1.519, 1.0, 0.814], rev: 4.925, gate: 'r5', lowRange: 2.488,
    hp: 155, hpRpm: 4000, peakTq: 298, tqPeak: 3000, idle: 650, redline: 4500, gaugeMax: 6000, wb: 2.73, front: 0.52, cyl: 6, inertia: 3.4,
    grip: [0.8, 0.8], eyeH: 1.58, eyeHor: 0.47, paint: '#7a2a24', cgH: 0.84, dragMul: 1.6, lowFrac: 0.76, idleTq: 0.36, stallRpm: 2000,
    travel: [0.2, 0.24], offGrip: 0.8, offDrag: 0.6, wade: 0.7, leafHop: true, bodyRoll: 0.1,
    engine: '3F-E 4.0 overhead-valve straight six, fuel-injected: 155 hp at 4,000 rpm, 298 Nm (220 lb-ft) at 3,000 rpm',
    note: 'No clutch: the A440F four-speed automatic and full-time four-wheel drive. Press {k:h} for low range, stopped in neutral. Bill can fit the H55F five-speed from the export trucks',
    blurb: 'A 1988 Toyota Land Cruiser FJ62: the big 4.0 six, full-time four-wheel drive with a low range, four square headlamps, chrome bumpers and a body built to cross a continent. It will get there. Eventually.',
    dims: {len: 4.675, wid: 1.8, hgt: 1.78},
    // Its real size: 4.675 m long, 1.80 wide over the arch lips, 1.78 high, the axles 2.73 m apart (0.84 m of front
    // overhang, 1.105 at the back), a 1.475 m track, 225/75R15 tires 72 cm tall
    shape: {track: 0.735, tw: 0.112, hub: '#c4c4bf', axles: [-1.365, 1.365], parts: parts(
      // The face: the chrome bumper (a middle and two ends wrapped back to the wheels) with its rubber strip, the black
      // splash pan and the crossmember's lip under it; the nose split three ways; the black grille with a chrome frame, three bars
      // and a plain badge, the four square headlamps on a chrome panel, the amber corner lamps wrapping round
      full('c', 2.15, 2.205, 0.56, 0.42, 0.6), sym('c', 2.0, 2.195, 0.56, 0.885, 0.42, 0.6),
      full('k', 2.205, 2.211, 0.56, 0.495, 0.525), sym('k', 2.195, 2.201, 0.56, 0.86, 0.495, 0.525),
      full('k', 1.9, 2.15, 0.72, 0.31, 0.42), full('k', 1.96, 2.1, 0.5, 0.27, 0.31),
      nose(1.88, 2.13, 0.875, 0.6, 1.04, 0.3),
      full('k', 2.13, 2.136, 0.29, 0.72, 0.96),
      full('c', 2.136, 2.142, 0.3, 0.945, 0.96), full('c', 2.136, 2.142, 0.3, 0.72, 0.735),
      full('c', 2.136, 2.14, 0.29, 0.775, 0.785), full('c', 2.136, 2.14, 0.29, 0.83, 0.84), full('c', 2.136, 2.14, 0.29, 0.885, 0.895),
      full('c', 2.14, 2.147, 0.12, 0.815, 0.86),
      sym('c', 2.13, 2.137, 0.3, 0.755, 0.775, 0.955),
      sym('hl', 2.13, 2.146, 0.315, 0.525, 0.79, 0.94), sym('hl', 2.13, 2.146, 0.54, 0.745, 0.79, 0.94),
      sym('am', 2.1, 2.138, 0.755, 0.875, 0.79, 0.94), sym('am', 1.98, 2.1, 0.875, 0.882, 0.79, 0.94),
      // The hood, a little proud of the fender tops, and the black cowl vent at the windshield's foot
      full('p', 0.82, 2.11, 0.8, 1.04, 1.062), full('p', 2.11, 2.135, 0.8, 0.96, 1.055),
      full('k', 0.73, 0.8, 0.78, 1.12, 1.128),
      // The front fenders: over the arch, ahead of it and behind it, the flared lip round
      // the opening and the black wheel well
      full('p', 0.82, 1.88, 0.875, 0.81, 1.04), full('p', 1.81, 1.88, 0.875, 0.6, 0.81), full('p', 0.82, 0.92, 0.875, 0.45, 0.81),
      sym('p', 0.92, 1.81, 0.875, 0.9, 0.8, 0.84), sym('p', 1.765, 1.83, 0.875, 0.9, 0.56, 0.8), sym('p', 0.9, 0.965, 0.875, 0.9, 0.48, 0.8),
      full('k', 0.94, 1.79, 0.62, 0.36, 0.81),
      // The four doors up to the belt, the sills, the shut lines, the chrome pull handles, the chrome belt molding and a
      // crease along the whole side at the arch tops
      full('p', -0.92, 0.82, 0.875, 0.45, 1.12), sym('k', -0.92, 0.82, 0.8, 0.87, 0.34, 0.45),
      sym('k', 0.8, 0.806, 0.875, 0.879, 0.47, 1.11), sym('k', -0.27, -0.264, 0.875, 0.879, 0.47, 1.11), sym('k', -1.1, -1.094, 0.875, 0.879, 0.82, 1.11),
      sym('c', 0.0, 0.13, 0.875, 0.883, 0.99, 1.02), sym('c', -0.86, -0.73, 0.875, 0.883, 0.99, 1.02),
      sym('c', -2.33, 0.72, 0.875, 0.88, 1.108, 1.12), sym('k', -2.4, 2.1, 0.875, 0.878, 0.855, 0.86),
      // The black door mirrors on short arms
      sym('k', 0.62, 0.7, 0.875, 0.91, 1.13, 1.17), sym('k', 0.56, 0.7, 0.91, 1.03, 1.12, 1.29),
      // The rear quarters over the rear wheels (lipped like the front), the rear wheel wells, the fuel door
      // on the left, the red side reflectors
      full('p', -1.81, -0.92, 0.875, 0.81, 1.12), full('p', -2.42, -1.81, 0.875, 0.5, 1.12),
      sym('p', -1.81, -0.92, 0.875, 0.9, 0.8, 0.84), sym('p', -1.83, -1.765, 0.875, 0.9, 0.5, 0.8), sym('p', -0.965, -0.9, 0.875, 0.9, 0.48, 0.8),
      full('k', -1.79, -0.94, 0.62, 0.36, 0.81),
      [['p', -2.08, -1.93, -0.882, -0.875, 0.93, 1.05]],
      sym('tr', -2.36, -2.26, 0.875, 0.881, 0.6, 0.64),
      // The greenhouse, a little narrower at the top: the near-upright windshield in three steps, the tall side glass,
      // the body-color A, B, C and D pillars following the steps, the roof with its drip rails and crown
      full('g', -2.33, 0.72, 0.845, 1.12, 1.32), full('g', -2.33, 0.63, 0.838, 1.32, 1.52), full('g', -2.33, 0.54, 0.83, 1.52, 1.7),
      sym('r', 0.66, 0.72, 0.8, 0.85, 1.12, 1.32), sym('r', 0.57, 0.63, 0.79, 0.843, 1.32, 1.52), sym('r', 0.48, 0.54, 0.78, 0.835, 1.52, 1.7),
      sym('r', -0.31, -0.23, 0.8, 0.85, 1.12, 1.7), sym('r', -1.2, -1.11, 0.8, 0.85, 1.12, 1.7), sym('r', -2.42, -2.25, 0.68, 0.85, 1.12, 1.7),
      full('r', -2.42, 0.56, 0.835, 1.7, 1.755), full('r', -2.36, 0.48, 0.72, 1.755, 1.78), sym('r', -2.42, 0.58, 0.835, 0.847, 1.69, 1.72),
      // The tail: the lift-up glass over the drop-down tailgate, the gate's shut lines, the plate under a chrome garnish
      // with the handle, the tall tail lamps in the corners (red over the clear reversing lamps) wrapping onto the sides
      full('g', -2.425, -2.33, 0.68, 1.16, 1.66), full('r', -2.42, -2.33, 0.68, 1.66, 1.7), full('r', -2.42, -2.33, 0.68, 1.12, 1.16),
      sym('k', -2.426, -2.42, 0.68, 0.686, 0.6, 1.12), full('k', -2.426, -2.42, 0.68, 0.6, 0.606), full('k', -2.426, -2.42, 0.68, 1.114, 1.12),
      full('w', -2.428, -2.42, 0.165, 0.7, 0.86), full('c', -2.428, -2.42, 0.42, 0.9, 0.925), full('k', -2.432, -2.42, 0.1, 0.95, 0.985),
      sym('tl', -2.432, -2.42, 0.7, 0.87, 0.74, 1.02), sym('w', -2.432, -2.42, 0.7, 0.87, 0.64, 0.74), sym('tl', -2.42, -2.36, 0.875, 0.881, 0.68, 1.0),
      // The chrome rear bumper wrapped round the corners, its rubber strip and step pad, the tailpipe under the right
      full('c', -2.465, -2.42, 0.6, 0.42, 0.58), sym('c', -2.46, -2.33, 0.6, 0.885, 0.42, 0.58),
      full('k', -2.47, -2.465, 0.6, 0.485, 0.515), full('k', -2.465, -2.42, 0.32, 0.58, 0.586),
      [['c', -2.455, -2.3, 0.5, 0.56, 0.3, 0.36]],
      // Underneath: the frame rails, both axles' differentials, the spare hung under the back
      sym('k', -2.35, 2.0, 0.38, 0.46, 0.38, 0.5),
      full('k', 1.28, 1.45, 0.15, 0.2, 0.44), full('k', -1.45, -1.28, 0.15, 0.2, 0.44),
      full('k', -2.4, -1.76, 0.32, 0.34, 0.52))},
    ix: {dash: '#2a2826', trim: '#6a5644', hoodY: 0.62, wheel: 4, cluster: 'box', upright: true, long: true},
    // The smooth body: one slab-sided loft from the square nose to the square tail with a crisp shoulder at the belt, the
    // flat hood a step below it, the arch lips standing out round the openings (the fender step, there only); a tall
    // upright greenhouse on it with a near-upright windshield, a flat roof with tight edges, the side glass broken by
    // body-color B- and C-pillars and closed by the upright back with the lift-up glass
    smooth: {
      W: 0.9, nose: [1.96, 2.13, 6], tail: [-2.37, -2.42, 9], arch: [0.44, 0.37],
      zs: [[-2.42, 1.1], [-2.39, 1.12], [0.72, 1.12], [0.8, 1.06], [0.86, 1.045], [2.08, 1.04], [2.13, 1.0]],
      cr: [[-2.42, 0], [0.8, 0], [0.9, 0.016], [2.05, 0.016], [2.13, 0]],
      zb: [[-2.42, 0.52], [-2.36, 0.47], [-1.0, 0.45], [0.85, 0.45], [1.88, 0.5], [2.0, 0.6], [2.13, 0.62]],
      rt: [[-2.42, 0.035], [0.75, 0.035], [0.85, 0.03], [2.13, 0.03]], rb: 0.04, bulge: 0.012,
      fender: {z: [[-2.42, 0.47], [-1.9, 0.47], [-1.83, 0.84], [-0.9, 0.84], [-0.84, 0.47], [0.84, 0.47], [0.9, 0.84], [1.83, 0.84], [1.89, 0.6], [2.13, 0.6]], in: 0.025},
      gh: {
        zr: [[-2.4, 1.7], [-2.37, 1.76], [-2.3, 1.78], [0.4, 1.78], [0.47, 1.76], [0.52, 1.72], [0.6, 1.5], [0.68, 1.27], [0.72, 1.125]],
        Wb: [[-2.4, 0.83], [-2.3, 0.85], [0.66, 0.85], [0.72, 0.84]], Wt: [[-2.4, 0.8], [-2.3, 0.82], [0.4, 0.82], [0.72, 0.8]], belt: 0.82,
        ws: [0.5, 0.47], side: [0.66, -2.3, 0, 1.13], pillars: [[-0.31, -0.23, 'paint'], [-1.2, -1.11, 'paint']],
        back: {win: [1.16, 1.66], inset: 0.15}},
      decals: [
        // The face: the black grille with its chrome frame, bars and badge, the chrome panel with the four square
        // headlamps, the amber corner lamps wrapping round onto the fenders
        ['nose', -0.29, 0.29, 0.72, 0.96, 'trim'], ['nose', -0.3, 0.3, 0.945, 0.96, 'chrome', {off: 0.005}], ['nose', -0.3, 0.3, 0.72, 0.735, 'chrome', {off: 0.005}],
        ['nose', -0.29, 0.29, 0.775, 0.785, 'chrome', {off: 0.005}], ['nose', -0.29, 0.29, 0.83, 0.84, 'chrome', {off: 0.005}], ['nose', -0.29, 0.29, 0.885, 0.895, 'chrome', {off: 0.005}],
        ['nose', -0.12, 0.12, 0.815, 0.86, 'chrome', {off: 0.008}],
        ['nose', 0.3, 0.755, 0.775, 0.955, 'chrome'], ['nose', 0.315, 0.525, 0.79, 0.94, 'lens', {lens: 1, off: 0.006}], ['nose', 0.54, 0.745, 0.79, 0.94, 'lens', {lens: 1, off: 0.006}],
        ['nose', 0.755, 1.03, 0.79, 0.94, 'amber'],
        // The sides: the door shut lines, the chrome handles and belt molding, the crease at the arch tops, the fuel door
        // on the left and the red reflectors at the back
        ['side', 0.8, 0.806, 0.47, 1.11, 'seam'], ['side', -0.27, -0.264, 0.47, 1.11, 'seam'], ['side', -1.1, -1.094, 0.86, 1.11, 'seam'],
        ['side', 0.0, 0.13, 0.99, 1.02, 'chrome', {off: 0.006}], ['side', -0.86, -0.73, 0.99, 1.02, 'chrome', {off: 0.006}],
        ['side', -2.33, 0.72, 1.105, 1.12, 'chrome', {off: 0.004}], ['side', -2.36, 2.0, 0.853, 0.86, 'seam'],
        ['side', -2.08, -1.93, 0.93, 1.05, 'seam', {s: -1}], ['side', -2.36, -2.26, 0.6, 0.64, 'dred'],
        // The tail: the tall lamps in the corners (red over the clear reversing lamps) wrapping round, the tailgate's
        // shut lines
        ['tail', 0.7, 0.97, 0.74, 1.02, 'red'], ['tail', 0.7, 0.97, 0.64, 0.74, 'clear'],
        ['tail', 0.68, 0.686, 0.6, 1.12, 'seam'], ['tail', -0.68, 0.68, 0.6, 0.606, 'seam'],
        // On top: the cowl vent, the hood's shut lines
        ['top', 0.73, 0.8, -0.78, 0.78, 'trim'], ['top', 0.82, 2.11, 0.8, 0.806, 'seam']],
      parts: [
        // The chrome bumpers wrapped round the corners, their rubber strips and the rear step pad; the splash pan and
        // the crossmember's lip
        ['round', 2.1, 2.205, -0.885, 0.885, 0.42, 0.6, 'chrome', {rr: 0.025}], ['round', 2.0, 2.12, 0.8, 0.885, 0.42, 0.6, 'chrome', {rr: 0.025}],
        ['box', 2.2, 2.211, -0.8, 0.8, 0.495, 0.525, 'rubber'],
        ['box', 1.9, 2.15, -0.72, 0.72, 0.31, 0.42, 'under'], ['box', 1.96, 2.1, -0.5, 0.5, 0.27, 0.31, 'under'],
        ['round', -2.465, -2.38, -0.885, 0.885, 0.42, 0.58, 'chrome', {rr: 0.025}], ['round', -2.46, -2.33, 0.8, 0.885, 0.42, 0.58, 'chrome', {rr: 0.025}],
        ['box', -2.47, -2.46, -0.6, 0.6, 0.485, 0.515, 'rubber'], ['box', -2.465, -2.42, -0.32, 0.32, 0.58, 0.586, 'rubber'],
        // On the flat tailgate, as thin plates: the plate, the chrome garnish over it and the handle
        ['box', -2.428, -2.415, -0.165, 0.165, 0.7, 0.86, 'plate'], ['box', -2.428, -2.415, -0.42, 0.42, 0.9, 0.925, 'chrome'],
        ['box', -2.432, -2.415, -0.1, 0.1, 0.95, 0.985, 'trim'],
        // The black mirrors on their arms, the drip rails, the wipers
        ['round', 0.56, 0.7, 0.91, 1.03, 1.12, 1.29, 'trim', {rr: 0.025}], ['box', 0.62, 0.7, 0.86, 0.91, 1.13, 1.17, 'trim'],
        ['round', -2.4, 0.5, 0.835, 0.847, 1.69, 1.72, 'paint', {rr: 0.005}],
        ['box', 0.7, 0.72, 0.08, 0.48, 1.13, 1.14, 'trim'],
        // Underneath: the frame rails, the differentials, the spare hung under the back, the tailpipe
        ['box', -2.35, 2.0, 0.38, 0.46, 0.38, 0.5, 'under'],
        ['round', 1.28, 1.45, -0.15, 0.15, 0.2, 0.44, 'under', {rr: 0.05}], ['round', -1.45, -1.28, -0.15, 0.15, 0.2, 0.44, 'under', {rr: 0.05}],
        ['cyl', -2.4, -1.76, -0.32, 0.32, 0.34, 0.52, 'tire', {axis: 'z'}],
        ['cyl', -2.455, -2.3, 0.5, 0.56, 0.3, 0.36, 'chrome', {axis: 'u', one: true}]],
      wheel: {style: 'steel', hub: '#c4c4bf'}}
  },
  roster: {tier: 2, name: 'Toyota Land Cruiser FJ62', price: 13500, years: [1988, 1990]},
  family: 'Toyota Land Cruiser', gen: 'FJ62 (1980-90)',
  engine: ['Toyota 3F-E 4.0 six', 265], maker: 'toyota', engineCost: 1800,
  swaps: ['lc70', 'ls1'],
  sound: ['i6', {pk1: [100, 7], pk2: [290, 6], lp: [220, 0.24, 440], whistle: 0, lope: 0.08, rasp: 0.3, gain: 1.05}],
  autoBox: {gears: [2.95, 1.53, 1.0, 0.717], rev: 2.678, name: 'A440F four-speed automatic'},
  factoryBox: 'auto', suv: true, parked: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass (the back glass is shorter)
CARS.lc60.cab3d = {parts: CARS.lc60.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.33, 0.72, -0.845, 0.845, 1.12, 1.7], ['g', -2.425, -2.33, -0.68, 0.68, 1.16, 1.66]])};
// The other Land Cruiser generations, each in its own file, join its swap list once every car has loaded (their engines
// bolt into the same family of ladder frames)
afterCars(() => { for (const id in CAR_DEFS) if (id !== 'lc60' && CAR_DEFS[id].family === 'Toyota Land Cruiser' && !CAR_DEFS.lc60.swaps.includes(id)) CAR_DEFS.lc60.swaps.push(id); });
