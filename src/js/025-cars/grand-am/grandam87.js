// The third Grand Am, the front-drive N-body (1985-91), here a 1987 SE Turbo coupe: the 2.0 turbo four (165 hp at
// 5,600 rpm, 237 Nm at 4,000) and a five-speed, about 1,200 kg. 4.51 m long, 1.69 wide, 1.33 high, 2.626 m (103.4 in)
// between the axles, 1.41 m track, 215/60R14 tires on cast alloy wheels. A low wedge: a black band across the sloping
// nose with two composite headlamps a side, twin air slots and fog lamps in the fascia, louvers in the turbo's hood,
// monochrome body cladding round the lower body and the arches, framed door glass with black frames and pillar, a
// small quarter window, a short high deck with a lip spoiler and a full-width band of tail lamps
(() => {
  // Its real size: 4.51 m long, 1.69 wide, 1.33 high; front overhang 0.98 m, rear 0.91
  const P = parts(
    // The fascia: body color with a black rubbing strip, the twin air slots either side of a divider, the fog lamps
    // in the outer corners, the black lip under it
    nose(2.14, 2.28, 0.82, 0.2, 0.5, 0.44), full('k', 2.28, 2.29, 0.8, 0.4, 0.44), full('k', 2.27, 2.285, 0.34, 0.25, 0.36),
    full('p', 2.28, 2.288, 0.04, 0.25, 0.36), full('k', 2.08, 2.27, 0.78, 0.14, 0.2),
    sym('k', 2.265, 2.28, 0.48, 0.7, 0.25, 0.35), sym('hl', 2.28, 2.286, 0.5, 0.68, 0.27, 0.33),
    // The nose: the black band with two composite headlamps a side and the badge, amber lamps round the corners
    nose(2.0, 2.22, 0.82, 0.5, 0.66, 0.44), full('k', 2.22, 2.25, 0.8, 0.52, 0.63), full('c', 2.25, 2.256, 0.03, 0.55, 0.6),
    sym('hl', 2.245, 2.255, 0.1, 0.42, 0.535, 0.615), sym('hl', 2.24, 2.252, 0.44, 0.72, 0.535, 0.615),
    sym('am', 2.12, 2.22, 0.8, 0.826, 0.535, 0.615),
    // The fenders ahead of the arches, the hood sloping down to the nose with the turbo's louvers, the black cowl and
    // wipers, the wells and the clad arch lips
    full('p', 1.68, 2.12, 0.835, 0.2, 0.68), full('p', 1.31, 1.68, 0.835, 0.67, 0.74), full('p', 0.92, 1.31, 0.835, 0.67, 0.8),
    sym('k', 1.4, 1.64, 0.16, 0.4, 0.74, 0.746), full('k', 0.8, 0.92, 0.8, 0.8, 0.83), sym('k', 0.86, 0.88, 0.05, 0.45, 0.83, 0.84),
    full('k', 0.96, 1.66, 0.58, 0.26, 0.67), sym('p', 0.92, 0.98, 0.8, 0.845, 0.44, 0.67), sym('p', 1.64, 1.7, 0.8, 0.845, 0.44, 0.67),
    sym('p', 1.7, 2.14, 0.835, 0.845, 0.2, 0.44),
    // The long doors with the cladding along their bottoms and its groove, the shut lines and the handles
    full('p', -0.4, 0.92, 0.835, 0.2, 0.84), sym('p', -0.92, 0.92, 0.835, 0.848, 0.2, 0.44), sym('k', -0.92, 0.92, 0.8, 0.84, 0.15, 0.2), sym('ks', -2.12, -1.7, 0.845, 0.85, 0.435, 0.445), sym('ks', -0.92, 0.92, 0.845, 0.85, 0.435, 0.445), sym('ks', 1.7, 2.14, 0.845, 0.85, 0.435, 0.445),
    sym('ks', 0.86, 0.866, 0.835, 0.838, 0.45, 0.82), sym('ks', -0.4, -0.394, 0.835, 0.838, 0.45, 0.84), sym('k', -0.32, -0.2, 0.835, 0.843, 0.74, 0.765),
    // The rear quarters over the arches, the wells and clad lips, the high deck with its lip spoiler
    full('p', -0.94, -0.4, 0.835, 0.2, 0.86), full('p', -1.68, -0.94, 0.835, 0.67, 0.88), full('p', -2.12, -1.68, 0.835, 0.22, 0.9),
    full('k', -1.66, -0.96, 0.58, 0.26, 0.67), sym('p', -0.98, -0.92, 0.8, 0.845, 0.44, 0.67), sym('p', -1.7, -1.64, 0.8, 0.845, 0.44, 0.67),
    sym('p', -2.12, -1.7, 0.835, 0.845, 0.22, 0.44), full('p', -2.14, -1.42, 0.8, 0.9, 0.922), full('s', -2.16, -2.02, 0.74, 0.922, 0.95),
    sym('tl', -2.02, -1.94, 0.835, 0.838, 0.6, 0.66),
    // The tail: the full-width band of lamps with the reversing lamps and the badge in its dark middle, the
    // body-color bumper with its black strip and the plate, the tailpipe
    full('p', -2.16, -2.12, 0.82, 0.46, 0.9), sym('tl', -2.17, -2.16, 0.3, 0.81, 0.62, 0.78), full('tr', -2.165, -2.16, 0.3, 0.62, 0.78),
    sym('w', -2.168, -2.16, 0.18, 0.28, 0.65, 0.73), full('c', -2.172, -2.165, 0.04, 0.68, 0.72),
    full('p', -2.22, -2.1, 0.82, 0.2, 0.47), full('k', -2.225, -2.22, 0.8, 0.4, 0.44), full('w', -2.228, -2.22, 0.155, 0.24, 0.39),
    full('k', -2.12, -1.95, 0.75, 0.14, 0.2), [['c', -2.235, -2.1, -0.55, -0.47, 0.17, 0.23]],
    // Black sport mirrors
    sym('k', 0.56, 0.66, 0.835, 0.86, 0.84, 0.87), sym('k', 0.52, 0.66, 0.86, 0.93, 0.86, 0.94),
    // The greenhouse, narrower than the body: the windshield well raked in steps, the roof, the A-pillars, the
    // black pillar and belt molding, the small quarter window, the rear window between the C-pillars down to the deck
    full('g', -0.95, 0.9, 0.8, 0.84, 0.98), full('g', -0.88, 0.66, 0.76, 0.98, 1.13), full('g', -0.82, 0.4, 0.71, 1.13, 1.27),
    full('r', -0.85, 0.34, 0.66, 1.27, 1.334), sym('k', -0.95, 0.9, 0.8, 0.84, 0.835, 0.85),
    sym('r', 0.8, 0.9, 0.795, 0.805, 0.84, 0.98), sym('r', 0.56, 0.66, 0.755, 0.765, 0.98, 1.13), sym('r', 0.3, 0.4, 0.705, 0.715, 1.13, 1.27),
    sym('rk', -0.46, -0.4, 0.795, 0.805, 0.84, 0.98), sym('rk', -0.46, -0.4, 0.755, 0.765, 0.98, 1.13), sym('rk', -0.46, -0.4, 0.705, 0.715, 1.13, 1.27),
    full('g', -1.42, -0.95, 0.62, 0.9, 1.03), full('g', -1.22, -0.88, 0.6, 1.03, 1.16), full('g', -1.02, -0.82, 0.58, 1.16, 1.27),
    sym('r', -1.42, -0.95, 0.62, 0.805, 0.86, 1.03), sym('r', -1.22, -0.88, 0.6, 0.765, 1.03, 1.16), sym('r', -1.02, -0.82, 0.58, 0.715, 1.16, 1.27));
  CARS.grandam87 = rosterCar('grandam87', {
    short: 'Grand Am Turbo', year: 1987, drive: 'front', mass: 1200, r: 0.3, fd: 3.61, gears: [3.5, 2.05, 1.38, 0.94, 0.72], rev: 3.41,
    hp: 165, hpRpm: 5600, peakTq: 237, tqPeak: 4000, idle: 800, redline: 6000, gaugeMax: 7000, wb: 2.62, front: 0.62, cyl: 4, inertia: 4,
    grip: [0.95, 0.95], eyeH: 1.05, eyeHor: 0.44, paint: '#9b1c22', frontDriveShare: 0.5, lowFrac: 0.6,
    stockTurbo: true, boostPsi: 9, spoolLo: 2200, spoolHi: 3400, offBoost: 0.65,
    engine: '2.0 turbo four: 165 hp at 5,600 rpm, 237 Nm at 4,000 rpm', note: 'Lag, then a shove and a fistful of torque steer',
    blurb: 'A 1987 Grand Am SE Turbo: body cladding, composite headlamps, a digital-looking dash and a turbocharged 2.0 with a Getrag five-speed.',
    dims: {len: 4.51, wid: 1.69, hgt: 1.334},
    shape: {track: 0.705, tw: 0.108, hub: '#b4b6b2', axles: [-1.31, 1.31], parts: P},
    // Its cab: the model's parts with one windshield pane in place of the stepped glass (the rear window kept)
    cab3d: {parts: P.filter(p => p[0] !== 'g' || p[2] < -0.5).concat([['g', -0.95, 0.9, -0.8, 0.8, 0.84, 1.27]])},
    ix: {dash: '#151517', trim: '#222226', hoodY: 0.64, wheel: 4, cluster: 'pod', wrap: true},
    // The smooth body: a wedge, the hood sloping down to a low rounded nose and the shoulder rising to the high
    // short deck; the greenhouse with a steeply raked windshield, the roof and a rear window between the C-pillars,
    // the small quarter window behind a black pillar. Monochrome cladding with its groove round the lower body, the
    // black lamp band, the air slots and fog lamps, the hood louvers, the band of tail lamps, the lip spoiler
    smooth: {
      W: 0.845, nose: [1.95, 2.29, 2.2], tail: [-2.06, -2.2, 2.2], arch: [0.37, 0.31], rt: 0.06, rb: 0.05, bulge: 0.02,
      zs: [[-2.2, 0.8], [-2.15, 0.9], [-2.0, 0.918], [-1.42, 0.912], [-0.9, 0.882], [0.0, 0.856], [0.9, 0.836], [1.31, 0.75], [1.7, 0.7],
        [2.1, 0.67], [2.24, 0.645], [2.29, 0.6]],
      zb: [[-2.2, 0.28], [-2.14, 0.2], [-1.9, 0.18], [1.85, 0.18], [2.1, 0.15], [2.22, 0.15], [2.29, 0.2]],
      cr: [[-2.2, 0], [-2.05, 0.01], [-1.5, 0.01], [-1.42, 0], [0.9, 0], [1.0, 0.02], [2.1, 0.015], [2.29, 0]],
      gh: {
        zr: [[-1.48, 0.912], [-1.4, 0.95], [-1.2, 1.06], [-1.0, 1.18], [-0.86, 1.26], [-0.7, 1.31], [-0.4, 1.334], [0.0, 1.33], [0.15, 1.295],
          [0.3, 1.22], [0.5, 1.1], [0.7, 0.98], [0.85, 0.88], [0.9, 0.837]],
        Wb: [[-1.48, 0.78], [-1.0, 0.8], [0.7, 0.8], [0.9, 0.76]], Wt: [[-1.48, 0.62], [-0.9, 0.66], [0.2, 0.67], [0.9, 0.62]],
        ws: [0.15, 0.12], rw: [-0.82, -0.85], side: [0.88, -1.0, 0.5, 0.885], pillars: [[-0.46, -0.4, 'trim']]},
      decals: [
        ['nose', -0.8, 0.8, 0.52, 0.63, 'trim'], ['nose', 0.1, 0.42, 0.535, 0.615, 'lens', {lens: 1, off: 0.005}],
        ['nose', 0.44, 0.72, 0.535, 0.615, 'lens', {lens: 1, off: 0.005}], ['nose', -0.03, 0.03, 0.55, 0.6, 'chrome', {off: 0.007}],   // the lamp band
        ['nose', 0.78, 0.98, 0.535, 0.615, 'amber'],                                                         // corner lamps
        ['nose', -0.34, 0.34, 0.25, 0.36, 'trim'], ['nose', -0.04, 0.04, 0.25, 0.36, 'paint', {off: 0.005}],
        ['nose', 0.48, 0.7, 0.25, 0.35, 'trim'], ['nose', 0.5, 0.68, 0.27, 0.33, 'lens', {lens: 2, off: 0.005}],   // air slots and fog lamps
        ['nose', -0.82, 0.82, 0.4, 0.44, 'rubber', {off: 0.005}], ['nose', -0.82, 0.82, 0.15, 0.21, 'trim'],   // rubbing strip, black lip
        ['top', 1.4, 1.64, 0.16, 0.4, 'trim'], ['top', 1.42, 1.62, 0.2, 0.36, 'seam', {off: 0.004}],          // the hood louvers
        ['top', 0.92, 2.1, 0.5, 0.507, 'seam'], ['top', 0.8, 0.92, -0.78, 0.78, 'trim'],                     // hood shut lines and cowl
        ['side', -2.12, -1.7, 0.435, 0.445, 'seam'], ['side', -0.92, 0.92, 0.435, 0.445, 'seam'], ['side', 1.7, 2.14, 0.435, 0.445, 'seam'], ['side', 0.86, 0.867, 0.45, 0.82, 'seam'], ['side', -0.401, -0.394, 0.45, 0.84, 'seam'],
        ['side', -0.32, -0.2, 0.74, 0.765, 'trim', {off: 0.006}], ['side', -0.95, 0.9, 0.835, 0.85, 'trim'],   // cladding groove, shuts, handles, belt
        ['side', -2.02, -1.94, 0.6, 0.66, 'red'],
        ['tail', 0.3, 0.81, 0.62, 0.78, 'red'], ['tail', -0.3, 0.3, 0.62, 0.78, 'dred'], ['tail', 0.18, 0.28, 0.65, 0.73, 'clear', {off: 0.005}],
        ['tail', 0.3, 0.81, 0.698, 0.704, 'dred', {off: 0.004}], ['tail', -0.04, 0.04, 0.68, 0.72, 'chrome', {off: 0.006}],
        ['tail', -0.8, 0.8, 0.4, 0.44, 'rubber', {off: 0.005}], ['tail', -0.155, 0.155, 0.24, 0.39, 'plate', {off: 0.006}],
        ['top', -2.1, -1.48, 0.76, 0.767, 'seam']],
      parts: [
        ['round', -2.16, -2.02, -0.74, 0.74, 0.92, 0.95, 'paint', {rr: 0.012}],                               // the lip spoiler
        ['round', 0.52, 0.66, 0.86, 0.93, 0.86, 0.94, 'trim', {rr: 0.03}], ['box', 0.56, 0.66, 0.8, 0.87, 0.84, 0.87, 'trim'],   // mirrors
        ['box', 0.86, 0.88, 0.05, 0.45, 0.83, 0.84, 'trim'],                                                  // wipers
        ['cyl', -2.235, -2.08, -0.55, -0.47, 0.17, 0.23, 'chrome', {axis: 'u'}]],                             // the tailpipe
      wheel: {style: 'alloy', spokes: 10, hub: '#b4b6b2'}}
  });
})();
