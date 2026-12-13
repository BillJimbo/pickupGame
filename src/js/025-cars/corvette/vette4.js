// The 1994 Chevrolet Corvette coupe (C4, 1984-96, in its 1991-96 form): the LT1 5.7 small block (300 hp at 5,000 rpm,
// 461 Nm at 3,600 rpm) and the ZF six-speed (2.68, 1.80, 1.31, 1.00, 0.75, 0.50) on a 3.45 axle, about 1,500 kg.
// Its size: 4.53 m long, 1.80 m wide, 1.18 m high, 2.44 m between the axles, a 1.47 m track in front and 1.50 at the
// back, 255/45ZR17 tires in front and 285/40ZR17 behind. A long, low wedge: the clamshell hood over the whole front with
// the pop-up headlamps in its corners, the 1991 nose with lamps wrapping round its corners, four gills behind the front
// wheels, a steeply raked windshield, a lift-off roof panel over a black targa bar, the big wraparound glass hatch, and
// the ZR-1 style convex tail with four square lamps and four tailpipes
CARS.vette4 = rosterCar('vette4', {
  short: 'Corvette (C4)', year: 1994, drive: 'rear', mass: 1500, r: 0.33, fd: 3.45, gears: [2.68, 1.8, 1.31, 1.0, 0.75, 0.5], rev: 2.5, gate: 'l6',
  hp: 300, hpRpm: 5000, peakTq: 461, tqPeak: 3600, idle: 650, redline: 5700, gaugeMax: 7000, wb: 2.44, front: 0.51, cyl: 8, inertia: 3,
  grip: [1.03, 1.03], eyeH: 1.0, eyeHor: 0.43, paint: '#173f2c', lowFrac: 0.72, idleTq: 0.35,
  engine: 'LT1 5.7 V8: 300 hp at 5,000 rpm, 461 Nm at 3,600 rpm', note: 'The ZF six-speed, a clamshell hood and a targa roof',
  blurb: 'A 1994 Corvette: the wedge, pop-up headlights, a lift-off roof and the LT1 V8 with the ZF six-speed.',
  dims: {len: 4.53, wid: 1.796, hgt: 1.176},
  // Its real size: 4.53 m long, 1.80 wide, 1.18 high, axles 2.44 m apart, track 1.47 / 1.50 m, 255 and 285 mm tires on 17s
  shape: {track: 0.742, tw: 0.135, hub: '#b9bbb8', axles: [-1.22, 1.22], parts: parts(
    // The soft nose: the fascia's middle and its corners rounding back, the black air dam under it, the slot intake and
    // the rectangular fog lamps low in its face, the crossed-flags badge (a plain disc here) on the tip
    [['p', 2.16, 2.32, -0.42, 0.42, 0.25, 0.45], ['p', 2.1, 2.28, -0.42, 0.42, 0.17, 0.25]], sym('p', 2.06, 2.27, 0.42, 0.7, 0.17, 0.45), sym('p', 1.6, 2.12, 0.7, 0.88, 0.2, 0.45),
    full('k', 2.0, 2.28, 0.72, 0.13, 0.17),                                                                 // the air dam
    full('k', 2.32, 2.327, 0.34, 0.27, 0.33), sym('hl', 2.27, 2.278, 0.47, 0.64, 0.25, 0.32),
    [['p', 2.0, 2.27, -0.42, 0.42, 0.45, 0.55]], sym('p', 1.95, 2.21, 0.42, 0.72, 0.45, 0.57), sym('p', 1.6, 2.06, 0.72, 0.88, 0.45, 0.6),
    full('c', 2.27, 2.277, 0.045, 0.48, 0.53),
    // The parking and turn lamps wrapping round the nose's corners just under the hood's edge, and the side markers
    sym('hl', 2.21, 2.216, 0.42, 0.56, 0.46, 0.5), sym('am', 2.206, 2.212, 0.56, 0.72, 0.46, 0.5), sym('am', 2.06, 2.066, 0.72, 0.86, 0.46, 0.5),
    sym('am', 1.78, 1.92, 0.88, 0.886, 0.46, 0.5),
    // The clamshell hood rising from the nose to the cowl, the closed pop-up headlamps lying in its front corners (their
    // lenses face forward), the black cowl vent at the foot of the windshield
    full('p', 1.95, 2.21, 0.72, 0.57, 0.6), full('p', 1.6, 1.95, 0.88, 0.6, 0.66), full('p', 1.24, 1.6, 0.88, 0.6, 0.72), full('p', 0.8, 1.24, 0.88, 0.6, 0.78),
    sym('pu', 1.62, 1.92, 0.4, 0.8, 0.66, 0.676), sym('pl', 1.92, 1.925, 0.44, 0.78, 0.662, 0.674),
    full('k', 0.68, 0.8, 0.78, 0.8, 0.835), full('p', 0.62, 0.8, 0.86, 0.6, 0.8),
    full('k', 0.88, 1.56, 0.6, 0.2, 0.6),                                                                   // the wheel wells
    sym('p', 1.56, 1.6, 0.8, 0.88, 0.2, 0.6), sym('p', 0.82, 0.86, 0.8, 0.898, 0.2, 0.6),                    // arch edges
    sym('p', 0.86, 1.6, 0.86, 0.898, 0.6, 0.66),                                                            // the fender lip
    // The four gills in the fender behind each front wheel
    sym('k', 0.62, 0.82, 0.896, 0.9, 0.44, 0.62),
    sym('p', 0.62, 0.8, 0.9, 0.904, 0.475, 0.49), sym('p', 0.62, 0.8, 0.9, 0.904, 0.515, 0.53), sym('p', 0.62, 0.8, 0.9, 0.904, 0.555, 0.57),
    // The long doors over the sills, the body tucking in above the side crease, the rear quarters over their arches
    full('p', -0.86, 0.86, 0.87, 0.15, 0.3), full('p', -0.86, 0.82, 0.896, 0.3, 0.6), full('p', -0.86, 0.62, 0.86, 0.6, 0.84),
    full('p', -1.6, -0.86, 0.86, 0.6, 0.87), sym('p', -1.6, -0.86, 0.86, 0.898, 0.6, 0.66),
    full('k', -1.56, -0.88, 0.6, 0.2, 0.6), sym('p', -0.86, -0.82, 0.8, 0.898, 0.2, 0.6), sym('p', -1.6, -1.56, 0.8, 0.898, 0.2, 0.6),
    // The crease (a black rub line) running round the car at bumper height, the door handles at the top of the doors
    sym('ks', 1.6, 2.06, 0.88, 0.886, 0.44, 0.455), sym('ks', -1.6, 0.86, 0.898, 0.904, 0.44, 0.455), sym('ks', -2.16, -1.6, 0.89, 0.896, 0.44, 0.455),
    sym('ks', -0.6, -0.48, 0.86, 0.866, 0.76, 0.785),
    // Mirrors in body color at the front of the doors, on short black stalks
    sym('p', 0.42, 0.56, 0.88, 1.0, 0.89, 0.97), sym('k', 0.46, 0.52, 0.8, 0.88, 0.88, 0.91),
    // The greenhouse, narrowing to the top: the very raked windshield in steps and the frameless door glass, the lift-off
    // roof panel, the black targa bar, then the big glass hatch wrapping round the sides down to the short deck
    full('g', -0.64, 0.78, 0.8, 0.84, 0.93), full('g', -0.64, 0.56, 0.77, 0.93, 1.02), full('g', -0.64, 0.34, 0.73, 1.02, 1.1),
    full('g', -0.64, 0.12, 0.69, 1.1, 1.155),
    full('r', -0.74, 0.12, 0.66, 1.155, 1.176), sym('rk', -0.74, 0.12, 0.66, 0.672, 1.14, 1.16),
    sym('rk', -0.76, -0.64, 0.795, 0.805, 0.84, 0.93), sym('rk', -0.76, -0.64, 0.765, 0.775, 0.93, 1.02), sym('rk', -0.76, -0.64, 0.725, 0.735, 1.02, 1.1),
    sym('rk', -0.76, -0.64, 0.685, 0.695, 1.1, 1.155),
    full('g', -1.05, -0.76, 0.7, 0.86, 1.14), full('g', -1.35, -1.05, 0.72, 0.87, 1.06), full('g', -1.6, -1.35, 0.74, 0.87, 0.98),
    full('g', -1.82, -1.6, 0.74, 0.87, 0.915),
    // The tail: its block and the deck's lip, the convex fascia with four square lamps (reversing lamps in the inner pair),
    // the high stop lamp, the plate between, black valance and the four tailpipes; red side markers
    full('p', -2.16, -1.6, 0.89, 0.2, 0.87), full('p', -2.2, -1.82, 0.84, 0.87, 0.9),
    [['p', -2.21, -2.16, -0.5, 0.5, 0.24, 0.86]], sym('p', -2.195, -2.16, 0.5, 0.84, 0.24, 0.85),
    sym('tl', -2.218, -2.21, 0.16, 0.44, 0.6, 0.74), sym('tl', -2.203, -2.195, 0.53, 0.81, 0.6, 0.74),
    sym('w', -2.221, -2.218, 0.2, 0.4, 0.61, 0.64), full('tr', -2.215, -2.21, 0.12, 0.8, 0.83),
    full('w', -2.216, -2.21, 0.1525, 0.4, 0.552), sym('tr', -2.08, -1.96, 0.89, 0.896, 0.6, 0.66),
    full('k', -2.2, -2.06, 0.64, 0.15, 0.24),
    sym('c', -2.26, -2.16, 0.36, 0.44, 0.19, 0.25), sym('c', -2.26, -2.16, 0.48, 0.56, 0.19, 0.25))},
  ix: {dash: '#1c1c1f', trim: '#28282c', hoodY: 0.64, popups: true, long: true, wheel: 4, cluster: 'box', wrap: true},
  // The smooth body: a long, low wedge, the nose round in plan and the hood rising gently to a far-forward cowl, a crease
  // round the car at bumper height, round arches, a blunt convex tail. The greenhouse sits narrow on it: the windshield
  // raked back almost flat, the roof panel, the black targa bar and the wraparound hatch glass falling to a short deck.
  // Pop-ups in the hood's corners; lamps, gills, seams and the plate are patches; the air dam, mirrors, valance and
  // tailpipes are parts; silver alloys.
  smooth: {
    W: 0.898, nose: [1.75, 2.32, 2.3], tail: [-1.95, -2.21, 3.2], arch: [0.375, 0.33], bulge: 0.035, track: 0.742,
    zs: [[-2.21, 0.82], [-2.17, 0.875], [-2.05, 0.895], [-1.8, 0.895], [-1.55, 0.88], [-1.2, 0.87], [-0.85, 0.855], [0.0, 0.84], [0.62, 0.835],
      [0.8, 0.79], [1.24, 0.745], [1.6, 0.69], [1.95, 0.625], [2.12, 0.585], [2.24, 0.54], [2.32, 0.44]],
    cr: [[-2.21, 0], [-2.1, 0.01], [-1.85, 0.01], [-1.78, 0], [0.75, 0], [0.9, 0.012], [2.0, 0.012], [2.25, 0]],
    zb: [[-2.21, 0.3], [-2.17, 0.17], [-1.9, 0.15], [1.8, 0.14], [2.2, 0.13], [2.3, 0.19], [2.32, 0.28]],
    rt: [[-2.21, 0.08], [-1.7, 0.08], [-1.2, 0.05], [0.6, 0.05], [1.0, 0.07], [2.32, 0.1]], rb: 0.06,
    gh: {
      zr: [[-1.84, 0.896], [-1.7, 0.93], [-1.5, 0.99], [-1.2, 1.065], [-0.9, 1.13], [-0.7, 1.162], [-0.4, 1.176], [-0.1, 1.172], [0.08, 1.152],
        [0.22, 1.11], [0.4, 1.035], [0.6, 0.94], [0.72, 0.87], [0.78, 0.835]],
      Wb: [[-1.84, 0.74], [-1.4, 0.8], [-0.7, 0.82], [0.5, 0.8], [0.78, 0.72]],
      Wt: [[-1.84, 0.6], [-1.2, 0.645], [-0.4, 0.665], [0.1, 0.655], [0.78, 0.58]],
      ws: [0.1, 0.07], rw: [-0.74, -0.77], side: [0.74, -1.95, 0, 0.88], pillars: [[-0.76, -0.64, 'trim']], seal: 0.03},
    decals: [
      ['nose', -0.34, 0.34, 0.27, 0.33, 'trim'], ['nose', 0.47, 0.64, 0.25, 0.32, 'lens', {lens: 1}],            // slot intake, fog lamps
      ['nose', -0.045, 0.045, 0.48, 0.53, 'chrome', {off: 0.004}],                                           // the badge
      ['nose', 0.42, 0.56, 0.46, 0.5, 'clear'], ['nose', 0.56, 0.9, 0.46, 0.5, 'amber'],                     // wraparound corner lamps
      ['nose', -1.0, 1.0, 0.44, 0.455, 'seam'], ['side', -1.95, 1.75, 0.44, 0.455, 'seam'], ['tail', -1.0, 1.0, 0.44, 0.455, 'seam'],   // the crease
      ['side', 0.62, 0.8, 0.46, 0.475, 'trim'], ['side', 0.62, 0.8, 0.5, 0.515, 'trim'], ['side', 0.62, 0.8, 0.54, 0.555, 'trim'],
      ['side', 0.62, 0.8, 0.58, 0.595, 'trim'],                                                              // the gills
      ['side', 0.62, 0.628, 0.18, 0.835, 'seam'], ['side', -0.64, -0.632, 0.18, 0.85, 'seam'],               // door shut lines
      ['side', -0.6, -0.48, 0.76, 0.785, 'trim', {off: 0.004}],                                              // door handles
      ['side', 1.78, 1.92, 0.46, 0.5, 'amber'], ['side', -2.08, -1.96, 0.6, 0.66, 'red'],                     // side markers
      ['top', 0.68, 0.8, -0.76, 0.76, 'trim'],                                                              // the cowl
      ['tail', 0.16, 0.44, 0.6, 0.74, 'red'], ['tail', 0.53, 0.82, 0.6, 0.74, 'red'],
      ['tail', 0.2, 0.4, 0.61, 0.64, 'clear', {off: 0.004}], ['tail', -0.12, 0.12, 0.8, 0.83, 'dred'],
      ['tail', -0.1525, 0.1525, 0.4, 0.552, 'plate']],
    popups: {u: [1.6, 1.94], vIn: 0.4, front: 1.92, rise: 0.13, vMid: 0.6, lenses: 2},
    parts: [
      ['round', 2.0, 2.2, -0.56, 0.56, 0.13, 0.18, 'trim', {rr: 0.02}],                                    // the air dam
      ['round', 0.42, 0.56, 0.86, 1.0, 0.89, 0.97, 'paint', {rr: 0.03}], ['box', 0.46, 0.52, 0.78, 0.88, 0.88, 0.91, 'trim'],   // mirrors
      ['round', -2.19, -2.06, -0.54, 0.54, 0.15, 0.24, 'trim', {rr: 0.02}],                                  // the valance
      ['cyl', -2.26, -2.16, 0.36, 0.44, 0.19, 0.25, 'chrome'], ['cyl', -2.26, -2.16, 0.48, 0.56, 0.19, 0.25, 'chrome']],   // tailpipes
    wheel: {style: 'alloy', spokes: 10, hub: '#b9bbb8'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.vette4.cab3d = {parts: CARS.vette4.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.64, 0.6, -0.8, 0.8, 0.84, 1.155]])};
