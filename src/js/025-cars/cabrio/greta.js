// Greta: one particular 2001 Cabrio, heavily built but still on her own 2.0 eight-valve (a chip, a mild cam, a freer
// intake and a cat-back take it to about 136 hp; the back seat is out, where the battery sits). Lowered on coilovers, wider sticky tires, a front lip, side skirts, a ducktail and
// twin tips, and the big one: an electric motor on the rear axle with its own small battery (CFG.rearAssist), woken up
// with the nitrous button (X). Hold it and the rear wheels push too, so for a while she is all-wheel drive.
// Her body is the 2001 Cabrio's (see cabrio01.js: 4.08 m long, 1.695 wide, 2.47 m between the axles) sitting 4 cm
// lower, so every height below is the stock car's plus L. The lip adds 3.5 cm in front, the black skirts stand 1.2 cm
// out from the doors (1.72 m over them), she is 1.33 m high over the roll bar, and 225/45R16s on dark alloys fill the
// arches on a 1.48 m track
CARS.greta = rosterCar('greta', {
  short: 'Greta', year: 2001, drive: 'front', mass: 1290, r: 0.3, fd: 3.94, gears: [3.78, 2.12, 1.36, 1.03, 0.84], rev: 3.6,
  hp: 136, hpRpm: 5600, peakTq: 186, tqPeak: 3000, idle: 800, redline: 6600, gaugeMax: 7000, wb: 2.47, front: 0.57, cyl: 4, inertia: 3.2,
  grip: [1.04, 1.04], eyeH: 1.06, eyeHor: 0.45, paint: '#3d9a3f', gate: 'l5', frontDriveShare: 0.5, idleTq: 0.25, cgH: 0.45,
  rearAssist: {kW: 45, wheelNm: 900, kWh: 0.9},   // about a minute of full assist from a full battery
  engine: '2.0 eight valve with a chip, cam, intake and exhaust: 136 hp at 5,600 rpm, 186 Nm at 3,000 rpm, plus a 45 kW rear assist motor',
  note: 'Her own engine, a lot of tuning, and an electric motor on the rear axle: hold {k:x} to wake it up',
  blurb: 'Greta: a 2001 VW Cabrio in bright green, lowered and tuned, still on her own 2.0, with an electric motor on the rear axle for when you need it.',
  dims: {len: 4.115, wid: 1.72, hgt: 1.33},
  shape: (() => {
    const L = -0.04, F = (k, u0, u1, hw, z0, z1) => full(k, u0, u1, hw, z0 + L, z1 + L), Y = (k, u0, u1, a, b, z0, z1) => sym(k, u0, u1, a, b, z0 + L, z1 + L);
    const N = (u0, u1, hw, z0, z1, mid) => nose(u0, u1, hw, z0 + L, z1 + L, mid), R = (k, u0, u1, v0, v1, z0, z1) => [[k, u0, u1, v0, v1, z0 + L, z1 + L]];
    return {track: 0.74, tw: 0.1125, hub: '#45484c', axles: [-1.235, 1.235], parts: parts(
      // The stock bumper with its intake and fog lamps, and her black splitter standing out ahead of it
      R('p', 1.98, 2.095, -0.5, 0.5, 0.26, 0.535), Y('p', 1.96, 2.075, 0.5, 0.76, 0.26, 0.535), Y('p', 1.6, 2.0, 0.76, 0.848, 0.26, 0.535),
      F('k', 2.095, 2.101, 0.5, 0.44, 0.47), F('k', 2.095, 2.101, 0.42, 0.29, 0.4),
      Y('k', 2.075, 2.081, 0.53, 0.7, 0.29, 0.39), Y('w', 2.081, 2.085, 0.55, 0.68, 0.305, 0.375),
      Y('am', 1.8, 1.9, 0.848, 0.852, 0.44, 0.48), F('k', 1.95, 2.13, 0.8, 0.23, 0.275),
      // The Mk4-style face: clear headlamps, the slatted grille and the badge
      N(1.7, 2.04, 0.845, 0.535, 0.665, 0.36), F('p', 1.7, 2.0, 0.845, 0.665, 0.74),
      Y('c', 2.035, 2.042, 0.36, 0.78, 0.55, 0.71), Y('c', 1.93, 2.035, 0.78, 0.835, 0.565, 0.7),
      Y('hl', 2.042, 2.048, 0.56, 0.75, 0.565, 0.695), Y('hl', 2.042, 2.048, 0.4, 0.53, 0.585, 0.68), Y('am', 2.042, 2.046, 0.66, 0.77, 0.553, 0.565),
      F('k', 2.04, 2.047, 0.36, 0.565, 0.69), F('k', 2.047, 2.05, 0.36, 0.64, 0.648), F('k', 2.047, 2.05, 0.36, 0.6, 0.608),
      F('c', 2.05, 2.056, 0.055, 0.58, 0.68),
      // The hood, the cowl, the fenders and their arch lips, now close over the wider tires
      F('p', 1.3, 1.7, 0.845, 0.66, 0.8), F('p', 0.92, 1.3, 0.845, 0.66, 0.848), F('k', 0.84, 0.92, 0.78, 0.848, 0.895),
      Y('p', 1.595, 1.7, 0.76, 0.845, 0.535, 0.66),
      Y('p', 0.875, 1.595, 0.835, 0.851, 0.63, 0.67), Y('p', 1.555, 1.6, 0.835, 0.851, 0.26, 0.63), Y('p', 0.875, 0.915, 0.835, 0.851, 0.25, 0.63),
      F('k', 0.89, 1.58, 0.62, 0.24, 0.66),
      // The doors over her black side skirts, the molding, the shut lines and handles; the mirrors
      F('p', -0.875, 0.875, 0.8475, 0.27, 0.92), Y('k', -0.875, 0.875, 0.8475, 0.86, 0.23, 0.345),
      Y('ks', -0.875, 0.875, 0.8475, 0.852, 0.5, 0.535),
      Y('ks', 0.835, 0.841, 0.8475, 0.851, 0.35, 0.91), Y('ks', -0.336, -0.33, 0.8475, 0.851, 0.35, 0.915),
      Y('ks', -0.3, -0.18, 0.8475, 0.855, 0.82, 0.85),
      Y('p', 0.62, 0.76, 0.855, 0.99, 0.94, 1.05), Y('k', 0.66, 0.78, 0.78, 0.855, 0.91, 0.97),
      // The rear quarters, the tail corners and the trunk lid with the ducktail rising off its edge
      F('p', -1.595, -0.875, 0.835, 0.66, 0.945),
      Y('p', -1.595, -0.875, 0.835, 0.851, 0.63, 0.67), Y('p', -0.915, -0.875, 0.835, 0.851, 0.25, 0.63), Y('p', -1.6, -1.555, 0.835, 0.851, 0.28, 0.63),
      F('k', -1.58, -0.89, 0.62, 0.24, 0.66),
      F('p', -1.935, -1.595, 0.78, 0.3, 0.95), Y('p', -1.9, -1.595, 0.78, 0.84, 0.3, 0.948), F('p', -1.93, -1.56, 0.74, 0.95, 0.965),
      F('s', -1.95, -1.62, 0.75, 0.965, 0.985), F('s', -1.975, -1.84, 0.76, 0.985, 1.02),
      // The tail: the stock lamps, band, bumper and plate; her twin tips on the right
      Y('tl', -1.943, -1.935, 0.42, 0.78, 0.66, 0.8), Y('tl', -1.9, -1.8, 0.84, 0.846, 0.665, 0.79), Y('w', -1.947, -1.943, 0.43, 0.52, 0.67, 0.73),
      F('tr', -1.94, -1.935, 0.42, 0.68, 0.78), F('c', -1.945, -1.94, 0.05, 0.69, 0.77),
      R('p', -1.985, -1.88, -0.55, 0.55, 0.28, 0.6), Y('p', -1.975, -1.88, 0.55, 0.78, 0.28, 0.6), Y('p', -1.9, -1.6, 0.76, 0.848, 0.28, 0.6),
      F('k', -1.99, -1.985, 0.19, 0.38, 0.565), F('w', -1.994, -1.99, 0.153, 0.395, 0.548),
      Y('k', -1.99, -1.984, 0.2, 0.55, 0.44, 0.47), Y('tr', -1.84, -1.74, 0.848, 0.852, 0.44, 0.48),
      F('k', -1.96, -1.86, 0.76, 0.22, 0.28), R('c', -2.02, -1.9, 0.29, 0.37, 0.215, 0.285), R('c', -2.02, -1.9, 0.4, 0.48, 0.215, 0.285),
      // The windshield in steps, its frame and header
      F('g', 0.71, 0.88, 0.73, 0.92, 1.065), F('g', 0.54, 0.71, 0.73, 1.065, 1.205), F('g', 0.37, 0.54, 0.73, 1.205, 1.335),
      Y('r', 0.71, 0.88, 0.73, 0.79, 0.92, 1.065), Y('r', 0.54, 0.71, 0.73, 0.78, 1.065, 1.205), Y('r', 0.37, 0.54, 0.73, 0.77, 1.205, 1.335),
      F('r', 0.35, 0.48, 0.77, 1.335, 1.365),
      // The roll bar
      Y('r', -0.6, -0.32, 0.66, 0.845, 0.92, 1.05), Y('r', -0.55, -0.35, 0.65, 0.8, 1.05, 1.3), F('r', -0.54, -0.37, 0.8, 1.3, 1.37),
      Y('rk', -0.54, -0.37, 0.64, 0.65, 1.05, 1.29), F('rk', -0.53, -0.38, 0.64, 1.29, 1.3),
      // The cockpit: the dash, the wheel, the front seats, and the black battery case where the back seat was
      F('i', -1.0, 0.84, 0.74, 0.915, 0.928), F('i', 0.5, 0.74, 0.74, 0.928, 1.01), R('k', 0.26, 0.3, -0.52, -0.16, 0.94, 1.13),
      Y('i', -0.36, -0.22, 0.12, 0.62, 0.928, 1.16), Y('i', -0.35, -0.26, 0.25, 0.49, 1.16, 1.27), F('k', -0.98, -0.62, 0.46, 0.928, 0.99),
      // The top folded under its boot
      F('k', -1.56, -1.0, 0.74, 0.945, 1.065), F('k', -1.5, -1.06, 0.7, 1.065, 1.105))};
  })(),
  ix: {dash: '#1c1c1e', trim: '#2a2a2c', hoodY: 0.655, open: true, wheel: 4, cluster: 'pod', style: 'vw'},
  // The smooth body: the 2001 Cabrio's (cabrio01.js), every height L lower, with her splitter, skirts, ducktail, twin
  // tips and battery case as parts
  smooth: (() => {
    const L = -0.04, Z = k => k.map(([u, z]) => [u, Math.round((z + L) * 1e4) / 1e4]);
    const D = (pl, a0, a1, b0, b1, m, o) => pl === 'top' ? [pl, a0, a1, b0, b1, m, o] : [pl, a0, a1, b0 + L, b1 + L, m, o];
    const P = (t, u0, u1, v0, v1, z0, z1, m, o = {}) => [t, u0, u1, v0, v1, z0 + L, z1 + L, m, o.zf != null ? {...o, zf: o.zf + L} : o];
    return {
      W: 0.8475, nose: [1.72, 2.045, 2.6], tail: [-1.72, -1.935, 3.0], arch: [0.36, 0.26], bulge: 0.035,
      zs: Z([[-1.935, 0.88], [-1.91, 0.935], [-1.82, 0.958], [-1.56, 0.962], [-1.0, 0.945], [-0.4, 0.928], [0.8, 0.92], [0.88, 0.89],
        [1.0, 0.868], [1.3, 0.846], [1.7, 0.8], [1.95, 0.755], [2.02, 0.725], [2.045, 0.69]]),
      cr: [[-1.935, 0], [-1.85, 0.012], [-1.6, 0.012], [-1.5, 0], [0.88, 0], [1.0, 0.018], [1.9, 0.012], [2.045, 0]],
      zb: Z([[-1.935, 0.33], [-1.8, 0.28], [-1.6, 0.26], [1.6, 0.255], [1.9, 0.28], [2.045, 0.33]]),
      rt: [[-1.935, 0.06], [-1.5, 0.065], [0.88, 0.06], [2.045, 0.06]], rb: 0.05,
      open: [{u: [-1.0, 0.84], floor: 0.42 + L, wall: 0.06, mat: 'cabin'}],
      wsFrame: {u: [0.88, 0.37], z: [0.91 + L, 1.345 + L], w: [0.77, 0.72], bow: 0.07, t: 0.035, mat: 'paint'},
      decals: [
        D('nose', -0.36, 0.36, 0.565, 0.69, 'trim'), D('nose', -0.36, 0.36, 0.64, 0.648, 'under', {off: 0.004}), D('nose', -0.36, 0.36, 0.6, 0.608, 'under', {off: 0.004}),
        D('nose', -0.05, 0.05, 0.58, 0.68, 'chrome', {off: 0.006}),
        D('nose', 0.36, 0.86, 0.55, 0.71, 'chrome'), D('nose', 0.4, 0.53, 0.585, 0.68, 'lens', {lens: 1, off: 0.005}),
        D('nose', 0.56, 0.76, 0.565, 0.695, 'lens', {lens: 1, off: 0.005}), D('nose', 0.66, 0.84, 0.553, 0.565, 'amber', {off: 0.005}),
        D('top', 0.92, 2.0, 0.78, 0.786, 'seam'), D('top', 0.84, 0.92, -0.78, 0.78, 'trim'),
        D('side', 0.835, 0.841, 0.35, 0.91, 'seam'), D('side', -0.336, -0.33, 0.35, 0.915, 'seam'),
        D('side', -0.3, -0.18, 0.82, 0.85, 'trim', {off: 0.004}), D('side', -0.875, 0.875, 0.5, 0.535, 'trim', {off: 0.004}),
        D('top', -1.6, -1.56, -0.74, 0.74, 'seam'),
        D('tail', 0.42, 0.88, 0.66, 0.8, 'red'), D('tail', 0.43, 0.52, 0.67, 0.73, 'clear', {off: 0.005}),
        D('tail', -0.42, 0.42, 0.68, 0.78, 'dred'), D('tail', -0.05, 0.05, 0.69, 0.77, 'chrome', {off: 0.005})],
      parts: [
        P('round', 1.96, 2.095, -0.84, 0.84, 0.26, 0.535, 'paint', {rr: 0.07}), P('round', 1.6, 2.0, 0.74, 0.852, 0.26, 0.535, 'paint', {rr: 0.05}),
        P('round', 2.082, 2.102, -0.5, 0.5, 0.44, 0.47, 'trim', {rr: 0.008}), P('box', 2.085, 2.097, -0.42, 0.42, 0.29, 0.4, 'trim'),
        P('box', 2.07, 2.088, 0.53, 0.7, 0.29, 0.39, 'trim', {front: 'clear'}), P('box', 1.8, 1.9, 0.85, 0.856, 0.44, 0.48, 'amber'),
        P('round', 1.95, 2.13, -0.8, 0.8, 0.23, 0.275, 'trim', {rr: 0.015}),                                       // the splitter
        P('round', -0.875, 0.875, 0.83, 0.86, 0.23, 0.345, 'trim', {rr: 0.02}),                                    // the skirts
        P('round', -1.985, -1.86, -0.84, 0.84, 0.28, 0.6, 'paint', {rr: 0.06}), P('round', -1.92, -1.6, 0.74, 0.852, 0.28, 0.6, 'paint', {rr: 0.05}),
        P('box', -1.99, -1.98, -0.19, 0.19, 0.38, 0.565, 'trim'), P('box', -1.994, -1.99, -0.153, 0.153, 0.395, 0.548, 'plate'),
        P('box', -1.99, -1.982, 0.2, 0.55, 0.44, 0.47, 'trim'), P('box', -1.84, -1.74, 0.85, 0.856, 0.44, 0.48, 'dred'),
        P('round', -1.96, -1.86, -0.76, 0.76, 0.22, 0.29, 'trim', {rr: 0.02}),
        P('cyl', -2.02, -1.88, 0.29, 0.37, 0.215, 0.285, 'chrome', {axis: 'u', one: 1}), P('cyl', -2.02, -1.88, 0.4, 0.48, 0.215, 0.285, 'chrome', {axis: 'u', one: 1}),   // twin tips
        P('round', -1.975, -1.6, -0.76, 0.76, 0.93, 1.02, 'paint', {rr: 0.025, zf: 0.965}),                         // the ducktail
        P('round', 0.62, 0.76, 0.84, 0.99, 0.94, 1.05, 'paint', {rr: 0.035}), P('box', 0.66, 0.78, 0.78, 0.85, 0.91, 0.97, 'trim'),
        P('round', -0.6, -0.33, 0.65, 0.845, 0.84, 1.32, 'paint', {rr: 0.05}), P('round', -0.54, -0.37, -0.8, 0.8, 1.27, 1.37, 'paint', {rr: 0.045}),
        P('round', -1.56, -0.99, -0.74, 0.74, 0.9, 1.075, 'cloth', {rr: 0.06}), P('round', -1.5, -1.06, -0.69, 0.69, 1.0, 1.105, 'cloth', {rr: 0.04}),
        P('round', 0.5, 0.84, -0.74, 0.74, 0.66, 1.01, 'cabin', {rr: 0.05}), P('cyl', 0.26, 0.29, -0.52, -0.16, 0.94, 1.15, 'black', {axis: 'u', one: 1}),
        P('round', -0.38, -0.22, 0.12, 0.62, 0.45, 1.16, 'cabin', {rr: 0.05}), P('round', -0.35, -0.26, 0.25, 0.49, 1.14, 1.27, 'cabin', {rr: 0.035}),
        P('box', -0.98, -0.62, -0.46, 0.46, 0.6, 0.99, 'black')],                                                   // the battery case
      wheel: {style: 'alloy', spokes: 5, hub: '#45484c'}
    };
  })()
});
// Her cab: the model's parts with one windshield pane in place of the stepped glass
CARS.greta.cab3d = {parts: CARS.greta.shape.parts.filter(p => p[0] !== 'g').concat([['g', 0.37, 0.88, -0.73, 0.73, 0.88, 1.295]])};
