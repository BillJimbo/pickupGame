// The new Tesla Roadster (2026), from Tesla's announced figures where there are any (three motors, all-wheel drive,
// about 10,000 Nm at the wheels, 0-60 in 1.9 s, over 250 mph, a 200 kWh battery) and estimates for the rest. It comes
// with the compressed-air package: cold-gas thrusters behind the plate (hold X) push it along on their own, and a burst
// under the car (H) hops it clean off the ground. A compressor tops the air tank back up (CFG.thrusters, thrusterStep).
// Tesla has published no dimensions; the model follows the shown car: about 4.40 m long, 1.98 wide, 1.16 high, 2.70 m
// between the axles, a 1.64 m track, 245/35R20 tires in front and 325/30R21 behind. The look: a low, smooth nose with
// no grille, slim lamps wrapping round its corners under the high front fender crests, a wide black mouth low down with a lip;
// the windshield raked far back into a black canopy with the removable glass roof, frameless door glass, a long door
// with no handles to speak of, broad haunches over the rear wheels, a short fastback to a ducktail, slim tail lamps
// wrapping round the corners and a deep diffuser with the thruster nozzles in it
CARS.roadster26 = rosterCar('roadster26', {
  short: 'Roadster', year: 2026, drive: 'awd', awdFront: 0.42, mass: 1900, r: 0.36, fd: 1, gears: [7.0], rev: 7.0, gate: 'ev',
  hp: 1340, hpRpm: 7000, peakTq: 1650, tqPeak: 6000, idle: 0, redline: 21500, gaugeMax: 22000, wb: 2.7, front: 0.45, cyl: 0, inertia: 6,
  grip: [1.34, 1.46], eyeH: 0.98, eyeHor: 0.43, paint: '#b3121b', cgH: 0.42, dragMul: 0.55, electric: true, idleTq: 0,
  battery: {kWh: 200, regenNm: 320}, thrusters: {N: 21000, secs: 8, hop: 6.5, hoverSecs: 6},
  engine: 'Three electric motors: about 10,000 Nm at the wheels, a 200 kWh battery, and a compressed-air tank for the thrusters', note: 'Silent and savage. Hold {k:x} for the thrusters, {k:h} to hop. Governed at about 250 mph',
  blurb: "A 2026 Tesla Roadster: three motors, a removable glass roof, 0-60 in under two seconds, and cold-gas thrusters fed from an air tank that can hop it right off the road.",
  dims: {len: 4.4, wid: 1.98, hgt: 1.16},
  shape: {track: 0.82, tw: 0.145, hub: '#2c2e31', axles: [-1.35, 1.35], parts: parts(
    // The face: the black lip right across, the wide low mouth with the air-curtain ducts at its corners, the smooth
    // bumper over it (a middle and two corners), the upper nose with the plain badge and the slim lamps on its corners
    full('k', 1.96, 2.14, 0.8, 0.11, 0.15), nose(2.0, 2.15, 0.9, 0.15, 0.42, 0.52),
    full('k', 2.15, 2.162, 0.56, 0.19, 0.31), sym('k', 2.1, 2.155, 0.62, 0.84, 0.19, 0.33),
    nose(1.8, 2.11, 0.92, 0.42, 0.52, 0.56), full('c', 2.11, 2.116, 0.04, 0.46, 0.49),
    sym('hl', 2.08, 2.12, 0.58, 0.88, 0.44, 0.5), sym('hlt', 2.15, 2.156, 0.62, 0.84, 0.34, 0.36),
    // The front fenders: ahead of the arch rising to the high crests over the tires, the arches left open, the black
    // inner walls and wells under the hood
    full('p', 1.77, 2.0, 0.96, 0.15, 0.42), sym('p', 1.92, 2.04, 0.6, 0.94, 0.52, 0.6), sym('p', 1.77, 1.92, 0.56, 0.96, 0.52, 0.72),
    sym('p', 1.55, 1.77, 0.6, 0.97, 0.76, 0.82), sym('p', 0.93, 1.55, 0.6, 0.97, 0.78, 0.86),
    sym('p', 1.73, 1.77, 0.86, 0.97, 0.3, 0.78), sym('p', 0.93, 0.97, 0.86, 0.97, 0.3, 0.78),
    sym('k', 0.93, 1.77, 0.6, 0.66, 0.5, 0.78), full('k', 0.95, 1.75, 0.6, 0.14, 0.5),
    // The hood low between the crests, rising in steps to the black cowl
    full('p', 1.5, 1.8, 0.6, 0.5, 0.62), full('p', 1.15, 1.5, 0.6, 0.5, 0.7), full('p', 0.86, 1.15, 0.6, 0.5, 0.77),
    full('k', 0.78, 0.88, 0.62, 0.76, 0.8),
    // The long doors with the black side skirts under them and the small flush handles
    full('p', -0.93, 0.93, 0.95, 0.24, 0.8), full('k', -0.93, 0.93, 0.958, 0.13, 0.24), sym('ks', -0.42, -0.28, 0.95, 0.956, 0.7, 0.72),
    // The broad haunches over the rear wheels, the arches left open, the black inner walls and wells, the deck between them
    sym('p', -1.77, -0.93, 0.6, 0.99, 0.78, 0.88), sym('p', -0.93, -0.6, 0.9, 0.96, 0.78, 0.83),
    sym('p', -1.77, -1.73, 0.88, 0.99, 0.3, 0.78), sym('p', -0.97, -0.93, 0.88, 0.99, 0.3, 0.78),
    sym('k', -1.77, -0.93, 0.6, 0.66, 0.5, 0.78), full('k', -1.75, -0.95, 0.6, 0.14, 0.5), full('p', -1.8, -0.93, 0.62, 0.5, 0.9),
    // The tail: the body behind the haunches, the short deck and its ducktail
    full('p', -2.2, -1.77, 0.97, 0.34, 0.9), full('p', -2.15, -1.77, 0.9, 0.9, 0.93), full('s', -2.23, -2.08, 0.84, 0.91, 0.96),
    // The slim tail lamps wrapping round the corners, the dark panel between them with the badge, the reversing lamps
    // beside the plate, the thruster nozzles under it, the deep diffuser with its fins and the reflectors at its corners
    sym('tl', -2.214, -2.2, 0.45, 0.95, 0.8, 0.85), sym('tl', -2.16, -1.96, 0.97, 0.976, 0.8, 0.85), full('k', -2.206, -2.2, 0.45, 0.81, 0.84),
    sym('w', -2.212, -2.2, 0.3, 0.4, 0.62, 0.66), full('c', -2.21, -2.2, 0.05, 0.7, 0.73),
    full('w', -2.208, -2.2, 0.16, 0.5, 0.62), sym('c', -2.23, -2.17, 0.05, 0.17, 0.4, 0.48),
    full('k', -2.215, -1.9, 0.86, 0.12, 0.34), sym('k', -2.23, -1.95, 0.3, 0.32, 0.12, 0.3), sym('k', -2.23, -1.95, 0.6, 0.62, 0.12, 0.3),
    sym('tr', -2.22, -2.215, 0.74, 0.86, 0.36, 0.4),
    // Body-colored mirrors on slim black stalks
    sym('p', 0.55, 0.69, 0.97, 1.1, 0.84, 0.91), sym('k', 0.6, 0.66, 0.84, 0.97, 0.84, 0.87),
    // The canopy: the windshield raked far back in steps, the frameless side glass, all framed in black; the
    // removable glass roof panel on its black frame
    full('g', -0.95, 0.85, 0.86, 0.8, 0.92), full('g', -0.95, 0.56, 0.8, 0.92, 1.03), full('g', -0.92, 0.27, 0.73, 1.03, 1.12),
    full('rg', -0.82, 0.06, 0.6, 1.12, 1.16), sym('rk', -0.85, 0.1, 0.6, 0.68, 1.12, 1.15),
    // The thin black pillar behind the door glass, following the glass's steps
    sym('rk', -0.6, -0.53, 0.855, 0.865, 0.8, 0.92), sym('rk', -0.6, -0.53, 0.795, 0.805, 0.92, 1.03), sym('rk', -0.6, -0.53, 0.725, 0.735, 1.03, 1.12),
    // The short fastback: the rear window falling between the black sail panels to the deck
    full('g', -1.25, -0.95, 0.62, 0.9, 1.09), full('g', -1.55, -1.25, 0.58, 0.9, 1.0),
    sym('rk', -1.25, -0.95, 0.62, 0.86, 0.88, 1.07), sym('rk', -1.55, -1.25, 0.58, 0.88, 0.88, 0.99), full('p', -1.8, -1.55, 0.88, 0.9, 0.95))},
  ix: {dash: '#141518', trim: '#202226', hoodY: 0.68, wheel: 3, cluster: 'pod', wrap: true, digital: 'ev1', screen: true},
  // The smooth body: a low, smooth nose with no grille rising to the high fender crests over the front wheels, the hood
  // low between them; the windshield raked far back into the black canopy with its glass roof, a short roof falling to
  // a fastback, the broad haunches swelling out over the rear wheels (wv), the short tail with its ducktail. The lamps,
  // the mouth and its ducts, seams, the skirts and the tail lamps are patches; the lip, mirrors, ducktail, the diffuser
  // and the thruster nozzles are parts; dark ten-spoke wheels
  smooth: {
    W: 0.99, nose: [1.6, 2.17, 2.2], tail: [-1.9, -2.23, 3.2], arch: [0.42, 0.36], track: 0.82, liner: {v: [0.635, 0.655], z: [0.3, 0.75]}, rt: 0.08, rb: 0.05, bulge: 0.03,
    wv: [[-2.23, 0.965], [-1.9, 0.99], [-1.4, 1], [-0.95, 0.985], [-0.6, 0.96], [0.6, 0.96], [0.95, 0.975], [1.6, 0.975], [2.17, 0.95]],
    zs: [[-2.23, 0.82], [-2.21, 0.92], [-2.12, 0.95], [-1.9, 0.93], [-1.5, 0.9], [-1.0, 0.86], [-0.5, 0.8], [0.5, 0.79], [0.85, 0.8],
      [1.0, 0.84], [1.35, 0.865], [1.6, 0.845], [1.8, 0.775], [1.95, 0.65], [2.08, 0.54], [2.14, 0.46], [2.17, 0.38]],   // the shoulder: deck, belt line, fender crests
    cr: [[-2.23, 0], [-2.1, 0.01], [-1.75, 0.01], [-1.65, 0], [0.85, 0], [1.0, -0.03], [1.4, -0.045], [1.75, -0.02], [2.0, 0], [2.17, 0]],
    zb: [[-2.23, 0.3], [-2.2, 0.14], [-1.9, 0.12], [1.9, 0.12], [2.12, 0.14], [2.17, 0.24]],
    gh: {
      zr: [[-1.8, 0.93], [-1.55, 1.0], [-1.25, 1.08], [-0.95, 1.13], [-0.6, 1.16], [-0.2, 1.16], [0.05, 1.15], [0.25, 1.11], [0.45, 1.03],
        [0.65, 0.93], [0.8, 0.84], [0.88, 0.79]],                                                           // the canopy's top line
      Wb: [[-1.8, 0.66], [-1.2, 0.84], [-0.6, 0.86], [0.5, 0.86], [0.88, 0.8]], Wt: [[-1.8, 0.52], [-1.0, 0.62], [-0.4, 0.66], [0.1, 0.65], [0.88, 0.56]],
      ws: [0.12, 0.09], rw: [-0.92, -0.95], side: [0.84, -1.2, 0.7, 0.8], pillars: [[-0.6, -0.53, 'black']],
      roofGlass: [-0.82, 0.06], mat: 'black'},
    decals: [
      // The face: the slim lamps wrapping round the corners, the strip under them, the wide mouth, its ducts, the badge
      ['nose', 0.56, 1.0, 0.44, 0.5, 'lens', {lens: 1}], ['nose', 0.62, 0.84, 0.34, 0.36, 'clear'],
      ['nose', -0.52, 0.52, 0.2, 0.32, 'trim'], ['nose', 0.62, 0.86, 0.19, 0.33, 'trim'], ['nose', -0.04, 0.04, 0.47, 0.5, 'chrome', {off: 0.005}],
      ['top', 0.76, 0.86, -0.64, 0.64, 'trim'],                                                              // the cowl
      // The sides: the door's shut lines, the flush handle, the black skirts
      ['side', 0.93, 0.936, 0.26, 0.78, 'seam'], ['side', -0.56, -0.554, 0.26, 0.8, 'seam'], ['side', -0.42, -0.28, 0.7, 0.72, 'trim', {off: 0.004}],
      ['side', -0.93, 0.93, 0.13, 0.24, 'trim', {off: 0.004}],
      // The tail: the slim lamps wrapping round, the reversing lamps, the badge, the plate, the diffuser and reflectors
      ['tail', 0.45, 1.05, 0.8, 0.85, 'red'], ['side', -2.16, -1.96, 0.8, 0.85, 'red'], ['tail', -0.45, 0.45, 0.81, 0.84, 'trim'], ['tail', 0.3, 0.4, 0.62, 0.66, 'clear'],
      ['tail', -0.05, 0.05, 0.7, 0.73, 'chrome', {off: 0.005}], ['tail', -0.16, 0.16, 0.5, 0.62, 'plate'],
      ['tail', -0.9, 0.9, 0.14, 0.34, 'trim'], ['tail', 0.74, 0.9, 0.36, 0.4, 'dred', {off: 0.005}],
      ['top', -2.1, -1.8, 0.8, 0.808, 'seam']],
    parts: [
      ['round', 1.94, 2.12, -0.62, 0.62, 0.11, 0.15, 'trim', {rr: 0.01}],                                    // the lip
      ['round', 0.55, 0.69, 0.95, 1.1, 0.84, 0.91, 'paint', {rr: 0.03}], ['box', 0.6, 0.66, 0.8, 0.96, 0.84, 0.87, 'trim'],   // the mirrors
      ['round', -2.23, -2.08, -0.78, 0.78, 0.91, 0.955, 'paint', {rr: 0.02, zf: 0.94}],                      // the ducktail
      ['box', -2.18, -1.9, -0.7, 0.7, 0.12, 0.18, 'trim', {one: true}],                                       // the diffuser and its fins
      ['box', -2.2, -1.95, 0.3, 0.32, 0.12, 0.28, 'trim'], ['box', -2.19, -1.95, 0.6, 0.62, 0.12, 0.26, 'trim'],
      ['cyl', -2.23, -2.17, 0.05, 0.17, 0.4, 0.48, 'chrome', {axis: 'u'}]],                                  // the thruster nozzles
    wheel: {style: 'alloy', spokes: 10, hub: '#2c2e31'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and a black roof carried forward
// to the top step so the cockpit finds its lid (the glass roof panel lifts out, but the game keeps it on)
CARS.roadster26.cab3d = {parts: CARS.roadster26.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.95, 0.85, -0.86, 0.86, 0.8, 1.12], ['rk', -0.85, 0.42, -0.6, 0.6, 1.12, 1.16]])};
