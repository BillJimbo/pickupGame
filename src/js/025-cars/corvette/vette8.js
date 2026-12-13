// The 2020 Corvette Stingray coupe with the Z51 package (C8): the first mid-engined Corvette, the LT2 6.2 V8 behind the
// seats and the eight-speed dual-clutch (the game lets Bill fit a manual Chevy never built). 4.630 m long, 1.933 wide,
// 1.234 high, 2.722 m between the axles (about 0.99 m overhang in front, 0.92 behind), 1.65 m track in front and 1.60
// behind, 245/35R19 tires in front and 305/30R20 behind (the rolling radius is kept at 0.35). The C8's look: a low,
// short nose with slim angular headlamps over big corner intakes, the cab pushed far forward under a steeply raked
// windshield, a short roof, the deep scoop along each door into the big intake ahead of the rear wheel, the engine under
// glass between body-colored buttresses, a high square tail with the Z51 spoiler, angular two-part tail lamps and the
// four square tailpipes, two at each corner
CARS.vette8 = rosterCar('vette8', {
  short: 'Corvette (C8)', year: 2020, drive: 'rear', mid: true, mass: 1530, r: 0.35, fd: 5.17, gears: [2.91, 1.76, 1.22, 0.88, 0.65, 0.51, 0.4, 0.33], rev: 2.8, gate: 'l8',
  hp: 495, hpRpm: 6450, peakTq: 637, tqPeak: 5150, idle: 700, redline: 6500, gaugeMax: 8000, wb: 2.72, front: 0.4, cyl: 8, inertia: 4,
  grip: [1.185, 1.185], eyeH: 1.04, eyeHor: 0.43, paint: '#e6c31d', lowFrac: 0.74, idleTq: 0.3, cam: {kind: 'vvt', name: 'VVT'},
  engine: 'LT2 6.2 V8: 495 hp at 6,450 rpm, 637 Nm at 5,150 rpm', note: 'The eight-speed dual-clutch shifts in a blink. Chevy never built a manual; Bill can',
  blurb: 'A 2020 Corvette with the engine behind you at last: the LT2, eight gears and a Z51 package. Chevy only made it as a dual-clutch.',
  dims: {len: 4.63, wid: 1.933, hgt: 1.234},
  shape: {track: 0.815, tw: 0.145, hub: '#6a6c70', axles: [-1.361, 1.361], parts: parts(
    // The face: the black splitter, the low middle grille under a body-colored lip, the short pointed nose over it with a
    // plain badge, and the big black intakes in the corners
    full('k', 2.18, 2.34, 0.78, 0.11, 0.15), full('p', 2.22, 2.345, 0.55, 0.15, 0.21),
    full('k', 2.3, 2.356, 0.55, 0.21, 0.38), full('p', 2.2, 2.351, 0.55, 0.38, 0.5), full('c', 2.351, 2.356, 0.05, 0.42, 0.46),
    sym('p', 2.0, 2.28, 0.55, 0.88, 0.15, 0.5), sym('k', 2.28, 2.286, 0.58, 0.86, 0.19, 0.46), sym('k', 1.82, 2.08, 0.88, 0.884, 0.22, 0.44),
    // The slim angular headlamps on the corners, their tops swept back along the fenders, the amber side markers
    sym('hl', 2.2, 2.3, 0.55, 0.78, 0.5, 0.555), sym('p', 1.92, 2.2, 0.55, 0.88, 0.5, 0.56), sym('hlt', 1.92, 2.22, 0.72, 0.9, 0.555, 0.62),
    sym('am', 1.86, 1.96, 0.955, 0.959, 0.5, 0.55),
    // The front trunk lid rising in steps to the cowl between the fender crests
    full('p', 1.98, 2.2, 0.55, 0.5, 0.6), full('p', 1.77, 1.98, 0.6, 0.5, 0.67), full('p', 1.2, 1.77, 0.6, 0.5, 0.745), full('p', 0.95, 1.2, 0.6, 0.5, 0.8),
    full('k', 0.9, 1.0, 0.74, 0.8, 0.845), full('k', 1.9, 1.98, 0.4, 0.6, 0.665),
    // The front fenders: ahead of the arch down to the sill, the crest over the tire (the arch left open), and behind the
    // arch; the black wheel wells
    sym('p', 1.78, 2.0, 0.88, 0.955, 0.2, 0.6), sym('p', 1.72, 1.92, 0.6, 0.88, 0.2, 0.5), sym('p', 1.77, 1.92, 0.6, 0.955, 0.5, 0.7),
    sym('p', 0.94, 1.77, 0.6, 0.955, 0.74, 0.8), sym('p', 1.72, 1.78, 0.88, 0.955, 0.5, 0.74), sym('p', 0.94, 1.0, 0.86, 0.955, 0.3, 0.74),
    sym('p', 0.82, 0.94, 0.6, 0.94, 0.22, 0.84),
    full('k', 0.95, 1.77, 0.665, 0.15, 0.72),
    // The doors with the deep scoop along them running back into the intake, the shut lines, the hidden handle at the top
    // of the scoop; the black rockers
    full('p', -0.62, 0.82, 0.9, 0.22, 0.86), sym('p', 0.2, 0.82, 0.9, 0.925, 0.22, 0.6), sym('k', -0.62, -0.2, 0.9, 0.904, 0.4, 0.6), sym('k', -0.2, 0.25, 0.9, 0.904, 0.44, 0.55),
    sym('k', 0.8, 0.808, 0.925, 0.929, 0.26, 0.6), sym('ks', -0.56, -0.44, 0.9, 0.906, 0.76, 0.78),
    sym('k', -0.94, 0.94, 0.86, 0.93, 0.11, 0.24),
    // The rear quarters: the big black intake ahead of each rear wheel with its mouth facing forward, the wide haunch over
    // the arch, the black well
    sym('k', -0.94, -0.62, 0.86, 0.94, 0.4, 0.88), sym('k', -0.66, -0.62, 0.9, 0.96, 0.4, 0.88), sym('p', -0.94, -0.66, 0.86, 0.9665, 0.22, 0.4),
    sym('p', -0.94, -0.62, 0.86, 0.9665, 0.88, 0.99), sym('p', -1.0, -0.94, 0.86, 0.9665, 0.3, 0.99),
    full('p', -1.78, -0.94, 0.9665, 0.74, 0.99), sym('p', -1.78, -1.72, 0.86, 0.9665, 0.45, 0.74), full('p', -0.94, -0.62, 0.86, 0.4, 0.99),
    full('k', -1.77, -0.95, 0.665, 0.15, 0.72),
    // The high square tail and its deck, the Z51 spoiler standing across the end of it
    full('p', -2.27, -1.72, 0.92, 0.3, 1.0), full('p', -2.27, -1.78, 0.88, 1.0, 1.03),
    sym('s', -2.22, -2.14, 0.5, 0.56, 1.03, 1.075), full('s', -2.279, -2.08, 0.84, 1.075, 1.105), sym('s', -2.279, -2.1, 0.84, 0.86, 1.03, 1.11),
    // The angular tail lamps in their black frames, a long upper bar and a shorter lower one a side, the reversing lamps
    // and the vents under them
    sym('k', -2.274, -2.27, 0.38, 0.92, 0.76, 0.99), sym('tl', -2.279, -2.274, 0.42, 0.9, 0.9, 0.96), sym('tl', -2.279, -2.274, 0.62, 0.9, 0.79, 0.86),
    sym('w', -2.278, -2.274, 0.44, 0.58, 0.8, 0.86), sym('tl', -2.2, -2.08, 0.92, 0.924, 0.84, 0.96),
    sym('k', -2.274, -2.27, 0.6, 0.9, 0.48, 0.72), sym('tr', -2.276, -2.27, 0.3, 0.44, 0.48, 0.52),
    // The rear bumper: the plate in the middle, the black diffuser and the two square tailpipes at each corner
    full('w', -2.276, -2.27, 0.16, 0.5, 0.65), full('k', -2.279, -2.05, 0.9, 0.11, 0.32),
    sym('c', -2.295, -2.2, 0.54, 0.63, 0.21, 0.3), sym('c', -2.295, -2.2, 0.67, 0.76, 0.21, 0.3),
    // The body-colored mirrors on black stalks
    sym('p', 0.66, 0.8, 0.94, 1.05, 0.9, 0.98), sym('k', 0.7, 0.76, 0.86, 0.94, 0.9, 0.93),
    // The greenhouse, pushed far forward: the windshield raked well back in steps, the door glass, the short roof, the
    // small rear window behind the seats, then the engine under its glass cover between the buttresses
    full('g', -0.6, 0.95, 0.75, 0.84, 0.96), full('g', -0.6, 0.67, 0.72, 0.96, 1.08), full('g', -0.6, 0.4, 0.68, 1.08, 1.19),
    full('r', -0.64, 0.16, 0.64, 1.19, 1.234), full('k', -0.6, 0.95, 0.755, 0.83, 0.85),
    sym('rk', -0.66, -0.6, 0.745, 0.755, 0.86, 0.96), sym('rk', -0.66, -0.6, 0.715, 0.725, 0.96, 1.08), sym('rk', -0.66, -0.6, 0.675, 0.685, 1.08, 1.19),
    full('g', -0.7, -0.64, 0.5, 0.99, 1.18),
    full('g', -1.05, -0.7, 0.5, 0.99, 1.15), full('g', -1.45, -1.05, 0.5, 0.99, 1.1), full('g', -1.85, -1.45, 0.5, 0.99, 1.05),
    sym('r', -1.05, -0.64, 0.5, 0.86, 0.99, 1.17), sym('r', -1.45, -1.05, 0.5, 0.86, 0.99, 1.11), sym('r', -1.85, -1.45, 0.5, 0.88, 0.99, 1.06),
    full('k', -1.9, -1.85, 0.5, 1.0, 1.05))},
  // The C8's cockpit: the driver wrapped in by the tall console, the pod over the dials, a squared-off wheel
  ix: {dash: '#141416', trim: '#1f1f22', hoodY: 0.675, mid: true, wheel: 3, cluster: 'pod', wrap: true},
  // The smooth body: a short pointed nose, the trunk lid rising to a cowl right over the front wheels, the windshield
  // raked far back to a short roof, then the engine cover falling gently between the buttresses to the high square
  // tail; the belt line sweeps up behind the doors into the haunches, and the waist pinches in along the scoops. The
  // corner intakes, the slim lamps, the scoops and side intakes, the lamps in their frames and the diffuser are
  // patches; the splitter, mirrors, the Z51 spoiler and the four square tailpipes are parts; split-spoke alloys
  smooth: {
    W: 0.9665, nose: [1.75, 2.356, 2.2], tail: [-1.95, -2.279, 4], arch: [0.4, 0.34], track: 0.815, rt: 0.06, rb: 0.05, bulge: 0.03,
    wv: [[-2.279, 0.95], [-1.9, 0.99], [-1.2, 1.0], [-0.95, 1.0], [-0.62, 0.935], [0.6, 0.935], [0.95, 0.988], [1.8, 0.988], [2.356, 0.93]],
    zs: [[-2.279, 0.99], [-2.24, 1.03], [-1.9, 1.035], [-1.5, 1.015], [-1.0, 0.99], [-0.75, 0.96], [-0.45, 0.88], [0.2, 0.86], [0.95, 0.84],
      [1.2, 0.8], [1.5, 0.755], [1.8, 0.69], [2.0, 0.63], [2.2, 0.56], [2.356, 0.48]],                     // the shoulder: deck, belt line, fender crests
    cr: [[-2.279, 0], [-2.15, 0.01], [-1.95, 0.01], [-1.9, 0], [1.0, 0], [1.15, 0.01], [2.2, 0.01], [2.356, 0]],
    zb: [[-2.279, 0.3], [-2.25, 0.12], [-2.0, 0.11], [2.0, 0.11], [2.3, 0.13], [2.356, 0.2]],
    gh: {
      zr: [[-1.92, 1.04], [-1.8, 1.06], [-1.45, 1.1], [-1.05, 1.15], [-0.7, 1.19], [-0.45, 1.222], [-0.2, 1.234], [0.0, 1.226],
        [0.16, 1.2], [0.35, 1.12], [0.55, 1.03], [0.75, 0.94], [0.95, 0.84]],                                 // the greenhouse's top line
      Wb: [[-1.92, 0.72], [-1.3, 0.85], [-0.75, 0.85], [-0.45, 0.79], [0.5, 0.775], [0.95, 0.68]],
      Wt: [[-1.92, 0.62], [-1.1, 0.7], [-0.6, 0.66], [0.0, 0.63], [0.95, 0.55]],
      ws: [0.18, 0.15], rw: [-0.62, -0.66], side: [0.9, -0.64, 0.35, 0.86]},
    decals: [
      ['nose', -0.55, 0.55, 0.21, 0.38, 'trim'], ['nose', 0.6, 1.02, 0.19, 0.46, 'trim'],                    // the middle grille and the corner intakes
      ['nose', -0.05, 0.05, 0.42, 0.46, 'chrome', {off: 0.005}],                                             // the badge
      ['nose', 0.52, 0.98, 0.5, 0.56, 'lens', {lens: 1}], ['side', 1.96, 2.15, 0.5, 0.55, 'lens'],          // the slim headlamps sweeping back
      ['side', 1.86, 1.96, 0.5, 0.55, 'amber'], ['side', 1.82, 2.08, 0.22, 0.44, 'trim'],                    // side markers, the intakes' sides
      ['top', 1.9, 1.98, -0.4, 0.4, 'trim'], ['top', 0.9, 1.0, -0.72, 0.72, 'trim'],                         // the vent behind the nose, the cowl
      ['side', -0.62, 0.15, 0.46, 0.54, 'trim'],                                                       // the scoop along the door
      ['side', -0.94, -0.62, 0.4, 0.88, 'trim'],                                                             // the side intake
      ['side', 0.8, 0.808, 0.26, 0.84, 'seam'], ['side', -0.56, -0.44, 0.76, 0.78, 'trim', {off: 0.004}],    // the door's shut line, the handle
      ['side', -0.94, 0.94, 0.11, 0.24, 'trim'], ['side', -2.2, -2.08, 0.84, 0.96, 'red'],                   // the rockers, the side lamps
      ['tail', 0.38, 0.95, 0.76, 0.99, 'trim'], ['tail', 0.42, 0.92, 0.9, 0.96, 'red', {off: 0.005}],        // the tail lamps in their frames
      ['tail', 0.62, 0.92, 0.79, 0.86, 'red', {off: 0.005}], ['tail', 0.44, 0.58, 0.8, 0.86, 'clear', {off: 0.005}],
      ['tail', 0.6, 0.92, 0.48, 0.72, 'trim'], ['tail', 0.3, 0.44, 0.48, 0.52, 'dred'],                      // the vents, the reflectors
      ['tail', -0.16, 0.16, 0.5, 0.65, 'plate'], ['tail', -0.9, 0.9, 0.11, 0.32, 'trim']],                   // the plate, the diffuser
    parts: [
      ['round', 2.18, 2.34, -0.72, 0.72, 0.11, 0.15, 'trim', {rr: 0.01}],                                    // the splitter
      ['round', 0.66, 0.8, 0.9, 1.05, 0.9, 0.98, 'paint', {rr: 0.03}], ['box', 0.7, 0.76, 0.72, 0.92, 0.86, 0.92, 'trim'],   // the mirrors
      ['round', -2.279, -2.08, -0.84, 0.84, 1.075, 1.105, 'paint', {rr: 0.012}],                             // the Z51 spoiler on two stands
      ['round', -2.22, -2.14, 0.5, 0.56, 1.02, 1.08, 'paint', {rr: 0.015}], ['box', -2.279, -2.1, 0.84, 0.86, 1.02, 1.11, 'paint'],
      ['box', -2.295, -2.2, 0.54, 0.63, 0.21, 0.3, 'chrome', {back: 'liner'}], ['box', -2.295, -2.2, 0.67, 0.76, 0.21, 0.3, 'chrome', {back: 'liner'}]],
    liner: {v: [0.63, 0.65], z: [0.28, 0.68]},   // the well liners stop under the low hood so they do not show through it
    wheel: {style: 'alloy', spokes: 10, hub: '#6a6c70'}
  }
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass, and the roof's front edge carried
// forward to the top step so the cockpit finds its roof (the windshield's real header is at u 0.16)
CARS.vette8.cab3d = {parts: CARS.vette8.shape.parts.filter(p => p[0] !== 'g').concat([['g', -0.6, 0.95, -0.75, 0.75, 0.84, 1.19], ['rk', 0.16, 0.4, -0.64, 0.64, 1.19, 1.21]])};
