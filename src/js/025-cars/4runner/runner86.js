// The 1985 Toyota 4Runner SR5 (first generation, N60): the Hilux 4x4 short-bed with the cab's back wall cut out and a
// removable fiberglass top bolted over the bed, so the back seat and the load space share one cabin. 1985 was the
// first year of the fuel-injected 22R-E (116 hp at 4,800 rpm, 190 Nm / 140 lb-ft at 2,800) and the last of the solid
// front axle on leaf springs (independent front suspension came for 1986). The W56 five-speed, a part-time transfer case
// with a 2.28 low range, 4.10 axles on 225/75R15s. 4.44 m long, 1.69 wide over the fender flares, 1.745 high, 2.615 m
// between the axles, about 1.43 m track, 1,590 kg. Two doors; a tailgate with a wind-down window under the top.
{   // (a block, so the helpers stay out of the shared scope)
const AX = [-1.3075, 1.3075];
const f3 = x => +x.toFixed(3);
// ---- The box model's helpers ----
// Each wheel opening is a round arch, radius 0.44 about a center 0.41 up, stepped in columns (their edges as distances
// from the axle): the painted side from the opening up to zt, and the black flare standing out round it
const rise = (R, d) => 0.41 + Math.sqrt(Math.max(0, R * R - d * d));
const arch = (a, zt) => {
  const D = [0.1, 0.18, 0.25, 0.31, 0.36, 0.4], out = [];
  const col = (d0, d1, s) => {
    const u0 = f3(s ? Math.min(a + s * d0, a + s * d1) : a - d1), u1 = f3(s ? Math.max(a + s * d0, a + s * d1) : a + d1);
    out.push(...sym('p', u0, u1, 0.72, 0.8, f3(rise(0.44, d0)), zt), ...sym('k', u0, u1, 0.8, 0.845, f3(rise(0.44, d1)), f3(rise(0.505, d0))));
  };
  col(0, D[0], 0);
  for (let k = 1; k < D.length; k++) { col(D[k - 1], D[k], -1); col(D[k - 1], D[k], 1); }
  for (const s of [-1, 1]) out.push(...sym('k', f3(a + (s < 0 ? -0.462 : 0.4)), f3(a + (s < 0 ? -0.4 : 0.462)), 0.8, 0.842, 0.6, 0.7));
  return out;
};
// A solid axle: the tube, the differential (off center in front), a leaf pack each side bowed down to it, the shocks
const axle = (a, dv) => parts(full('k', a - 0.055, a + 0.055, 0.59, 0.3, 0.41), [['k', a - 0.13, a + 0.13, dv - 0.15, dv + 0.15, 0.21, 0.48]],
  sym('k', a - 0.24, a + 0.24, 0.44, 0.51, 0.41, 0.47), sym('k', a - 0.44, a - 0.24, 0.44, 0.51, 0.44, 0.5), sym('k', a + 0.24, a + 0.44, 0.44, 0.51, 0.44, 0.5),
  sym('k', a - 0.6, a - 0.44, 0.44, 0.51, 0.47, 0.54), sym('k', a + 0.44, a + 0.6, 0.44, 0.51, 0.47, 0.54), sym('k', a - 0.14, a - 0.09, 0.53, 0.58, 0.38, 0.8));
// A wheel well, black, in short slices so the Classic renderer (which paints whole boxes far to near) keeps it behind the sides
const well = a => [-0.41, -0.21, 0, 0.21].flatMap(d => parts(full('k', f3(a + d), f3(a + d + 0.2), 0.56, 0.54, 0.82), full('k', f3(a + d), f3(a + d + 0.2), 0.71, 0.82, 0.855)));
// The raked windshield in seven thin steps, with the painted pillar beside each; the white top's back leans forward the
// same way (27 degrees): the window between its frame, and the wide corners whose front edges lean with it
const N = 7, ZB = 1.2, ZR = 1.695, glass = [], pillars = [], back = [];
for (let k = 0; k < N; k++) {
  const u = f3(0.8 - 0.36 * (k + 0.35) / N), z0 = f3(ZB + (ZR - ZB) * k / N), z1 = f3(ZB + (ZR - ZB) * (k + 1) / N), hw = f3(0.775 - 0.02 * k / N);
  const ub = f3(-2.2 + 0.25 * (k + 0.35) / N);
  glass.push(...full('g', ub, u, hw, z0, z1));
  back.push(...sym('rw', f3(ub - 0.008), f3(ub + 0.27), 0.74, 0.792, z0, z1), ...sym('rw', f3(ub - 0.008), f3(ub + 0.05), 0.61, 0.74, z0, z1),
    ...sym('rk', f3(ub + 0.27), f3(ub + 0.285), 0.77, 0.79, z0, z1), ...sym('rk', f3(ub - 0.01), ub, 0.597, 0.61, z0, z1));
  if (k === N - 1) back.push(...full('rw', f3(ub - 0.008), f3(ub + 0.05), 0.61, 1.65, z1));
  pillars.push(...sym('r', f3(u - 0.055), f3(u + 0.004), f3(hw - 0.03), f3(hw + 0.006), z0, z1));
}
// ---- The smooth body's helpers ----
// The fender line: over each wheel the side bulges out as far as the top of the flare
const fenderZ = AX.flatMap(a => [-0.5, -0.47, -0.42, -0.36, -0.28, -0.18, 0, 0.18, 0.28, 0.36, 0.42, 0.47, 0.5].map(d => [f3(a + d), f3(Math.max(0.41 + Math.sqrt(0.25 - Math.min(d * d, 0.245)), 0.66))]));
// One arch's flare: an oval tube in short lengths, each slanted to follow the arch (deeper where it is steep, so it
// looks the same thickness all the way round)
const flare = a => Array.from({length: 18}, (_, k) => {
  const t = i => Math.PI - 0.43 - (Math.PI - 0.86) * i / 18, at = i => [a + 0.476 * Math.cos(t(i)), 0.41 + 0.476 * Math.sin(t(i))];
  const [u0, z0] = at(k), [u1, z1] = at(k + 1), h = 0.04 * Math.hypot(1, (z1 - z0) / (u1 - u0));
  return ['cyl', +(u0 - 0.002).toFixed(4), +(u1 + 0.002).toFixed(4), 0.77, 0.847, +(z0 - h).toFixed(4), +(z0 + h).toFixed(4), 'trim', {rise: +(z1 - z0).toFixed(4)}];
});
const stripe = (z0, z1, mat) => [[-2.1, -0.425], [-0.385, 1.84]].map(([a, b]) => ['side', a, b, z0, z1, mat, {off: 0.004}]);
defineCar('runner86', {
  car: {
    short: '4Runner SR5', year: 1985, drive: 'rear', partTime: true, lowRange: 2.28, mass: 1590, r: 0.36, fd: 4.1,
    gears: [3.954, 2.141, 1.384, 1.0, 0.85], rev: 4.091,
    hp: 116, hpRpm: 4800, peakTq: 190, tqPeak: 2800, idle: 800, redline: 5200, gaugeMax: 6000, wb: 2.615, front: 0.54, cyl: 4, inertia: 3,
    lowFrac: 0.74, idleTq: 0.32, grip: [0.78, 0.78], eyeH: 1.45, eyeHor: 0.47, paint: '#a8261f', cgH: 0.8, dragMul: 1.5,
    offGrip: 0.72, offDrag: 0.8, travel: [0.17, 0.22], bodyRoll: 0.09, leafHop: true,
    dims: {len: 4.44, wid: 1.69, hgt: 1.745},
    engine: '22R-E 2.4 fuel-injected four: 116 hp at 4,800 rpm, 190 Nm (140 lb-ft) at 2,800 rpm',
    note: 'Rear drive; press {k:h} for 2H, 4H and 4L (low range shifts slow with the clutch in). A solid front axle on leaf springs, and the top comes off',
    blurb: 'A 1985 Toyota 4Runner SR5: a short-bed Hilux 4x4 wearing a white fiberglass top, with the new fuel-injected 22R-E, a five-speed and the last solid front axle. Press {k:h} for four-wheel drive and again for low range. Slow, square and nearly unbreakable.',
    cols: {dy: '#c3c6c8', dr: '#3c3e42', hc: '#6a5a49'},   // (its stripes: silver and charcoal under a white one; hc: the back seat, with the top off)
    // Its real size: 4.44 m long (0.82 m ahead of the front axle, 1.0 behind the rear), 1.69 wide over the flares,
    // 1.745 high to the top, axles 2.615 m apart, 1.43 m track, 225/75R15s on white spoke wheels. Ahead of the
    // B-pillar it is the Hilux 4x4's cab and nose; behind it, the short bed under a white fiberglass top
    shape: {track: 0.715, tw: 0.115, axles: AX, hub: '#e6e4dc', parts: parts(
      // The front bumper: chrome, a middle and two corners set back, black rubber ends and strip, amber turn signals in it,
      // the slots under them, tow hooks on the frame and the skid plate
      full('c', 2.02, 2.13, 0.5, 0.6, 0.765), sym('c', 1.99, 2.105, 0.5, 0.79, 0.6, 0.765), sym('k', 1.85, 2.07, 0.79, 0.84, 0.605, 0.76),
      full('k', 2.13, 2.137, 0.36, 0.725, 0.75), sym('k', 2.105, 2.112, 0.5, 0.78, 0.725, 0.75), sym('am', 2.105, 2.114, 0.53, 0.74, 0.645, 0.705),
      full('k', 2.13, 2.134, 0.3, 0.625, 0.655), sym('k', 1.94, 2.09, 0.36, 0.42, 0.53, 0.6), full('k', 1.6, 2.0, 0.36, 0.4, 0.43),
      // The face: a middle and two corners; one chrome-framed panel with the slatted grille and a plain badge between two
      // big square headlamps in bright bezels, and amber lamps wrapping round the corners
      nose(1.81, 1.99, 0.8, 0.64, 1.165, 0.46),
      full('k', 1.99, 2.0, 0.78, 0.8, 1.11), full('c', 1.99, 2.012, 0.785, 1.103, 1.122), full('c', 1.99, 2.012, 0.785, 0.785, 0.803), sym('c', 1.99, 2.01, 0.455, 0.47, 0.8, 1.11),
      full('c', 2.0, 2.006, 0.45, 0.84, 0.85), full('c', 2.0, 2.006, 0.45, 0.89, 0.9), full('c', 2.0, 2.006, 0.45, 1.005, 1.015), full('c', 2.0, 2.006, 0.45, 1.055, 1.065), full('c', 2.0, 2.014, 0.1, 0.925, 0.98),
      sym('c', 1.99, 2.008, 0.478, 0.752, 0.825, 1.082), sym('hl', 2.0, 2.018, 0.495, 0.735, 0.842, 1.065),
      sym('am', 1.94, 2.006, 0.757, 0.806, 0.842, 1.065), sym('am', 1.87, 1.94, 0.8, 0.806, 0.842, 1.065),
      // The hood with its raised middle between the fender tops, the cowl vent, wipers and the antenna
      full('p', 0.84, 1.96, 0.755, 1.165, 1.185), full('p', 0.95, 1.9, 0.4, 1.185, 1.2), sym('p', 1.05, 1.86, 0.4, 0.47, 1.185, 1.192),
      full('k', 0.74, 0.84, 0.755, 1.18, 1.21), [['k', 0.76, 0.785, -0.62, -0.04, 1.21, 1.22], ['k', 0.76, 0.785, 0.02, 0.6, 1.21, 1.22]],
      [['k', 0.92, 0.93, -0.785, -0.775, 1.16, 1.74]],
      // The round arches with their flares, the sides either side of them, and the black wheel wells
      // (the sides above the arches are solid blocks: with the top off, 404-tops.js hollows out the ones behind the cab)
      arch(AX[1], 0.855), arch(AX[0], 0.855), well(AX[1]), well(AX[0]),
      full('p', 0.81, 1.81, 0.8, 0.855, 1.165), full('p', 1.707, 1.81, 0.8, 0.64, 0.855), full('p', 0.81, 0.908, 0.8, 0.6, 0.855),
      // The two long doors: shut lines, handles, locks, a black rocker and the mud guards ahead of the rear wheels
      full('p', -0.38, 0.81, 0.8, 0.6, 1.2), sym('ks', 0.7, 0.708, 0.8, 0.806, 0.64, 1.195), sym('ks', -0.3, -0.292, 0.8, 0.806, 0.64, 1.195),
      sym('ks', -0.25, -0.13, 0.8, 0.812, 1.12, 1.147), sym('k', -0.84, 0.84, 0.77, 0.806, 0.575, 0.625),
      // The cab's greenhouse: the roof's inner skin first (the cockpit and the roof rack go by it; the top covers its back),
      // the steel roof's crown and bright drip rails, the windshield, the B-pillars and the vent windows' posts
      full('r', -1.94, 0.46, 0.755, 1.695, 1.725), full('r', -0.4, 0.38, 0.69, 1.725, 1.736), sym('c', -0.4, 0.45, 0.755, 0.768, 1.685, 1.7),
      glass, pillars, sym('r', -0.4, -0.24, 0.745, 0.785, 1.2, 1.695), sym('k', 0.36, 0.375, 0.76, 0.782, 1.2, 1.64),
      // Black mirrors on their arms
      sym('k', 0.6, 0.66, 0.78, 0.86, 1.24, 1.27), sym('k', 0.58, 0.67, 0.85, 0.965, 1.25, 1.42), sym('c', 0.572, 0.58, 0.86, 0.955, 1.265, 1.405),
      // The bed's sides behind the seam at the back of the cab, the fuel door on the left, red side markers
      sym('k', -0.41, -0.38, 0.72, 0.79, 0.62, 1.2), full('p', -2.14, -0.41, 0.8, 0.855, 1.2), full('p', -0.908, -0.41, 0.8, 0.6, 0.855), full('p', -2.14, -1.707, 0.8, 0.62, 0.855), sym('p', -2.2, -2.14, 0.72, 0.8, 0.62, 1.2),
      [['k', -0.72, -0.714, -0.806, -0.8, 1.085, 1.175], ['k', -0.59, -0.584, -0.806, -0.8, 1.085, 1.175], ['k', -0.72, -0.584, -0.806, -0.8, 1.085, 1.09], ['k', -0.72, -0.584, -0.806, -0.8, 1.17, 1.175]],
      // The white fiberglass top bolted onto the bed rails: a black gasket under it, posts and rails round one long side
      // opening with sliding glass, the wide rear corners, and a roof with a raised panel
      sym('rk', -2.2, -0.41, 0.74, 0.803, 1.197, 1.212), sym('rw', -0.54, -0.41, 0.74, 0.792, 1.212, 1.695), back,
      sym('rw', -1.93, -0.54, 0.74, 0.792, 1.212, 1.255), sym('rw', -1.7, -0.54, 0.74, 0.785, 1.635, 1.695),
      full('rw', -1.965, -0.41, 0.775, 1.695, 1.732), full('rw', -1.9, -0.5, 0.66, 1.732, 1.745), full('rk', -0.41, -0.4, 0.765, 1.695, 1.733),
      sym('rk', -1.245, -1.215, 0.77, 0.783, 1.255, 1.635), sym('rk', -0.555, -0.54, 0.77, 0.79, 1.255, 1.635),
      // The wiper across the foot of the tailgate's wind-down window
      [['rk', -2.2, -2.19, -0.3, 0.22, 1.225, 1.24]],
      // The tailgate with its pressed panel, shut lines and handle
      full('p', -2.2, -2.14, 0.655, 0.66, 1.2), sym('p', -2.2, -2.14, 0.655, 0.72, 0.64, 1.2), sym('k', -2.203, -2.2, 0.648, 0.656, 0.68, 1.195),
      full('p', -2.208, -2.2, 0.52, 0.76, 1.05), full('k', -2.214, -2.2, 0.09, 1.09, 1.135),
      // Tall tail lamps, red over amber over white, wrapping round the corners
      sym('k', -2.206, -2.2, 0.665, 0.8, 0.77, 1.13), sym('tl', -2.216, -2.2, 0.675, 0.8, 0.9, 1.12), sym('am', -2.216, -2.2, 0.675, 0.8, 0.84, 0.895), sym('w', -2.216, -2.2, 0.675, 0.8, 0.78, 0.835),
      sym('tl', -2.2, -2.12, 0.8, 0.806, 0.9, 1.12),
      // The chrome step bumper, dropped in the middle for the plate, with its black pads; the hitch, tailpipe, mud flaps
      sym('c', -2.31, -2.21, 0.24, 0.79, 0.58, 0.73), full('c', -2.27, -2.21, 0.24, 0.57, 0.7), sym('k', -2.27, -2.0, 0.79, 0.835, 0.59, 0.725),
      sym('k', -2.31, -2.22, 0.27, 0.77, 0.73, 0.737), full('w', -2.277, -2.27, 0.152, 0.585, 0.69), full('k', -2.29, -2.2, 0.045, 0.5, 0.57),
      [['c', -2.27, -2.0, -0.56, -0.5, 0.45, 0.51]], sym('k', -1.79, -1.775, 0.61, 0.83, 0.3, 0.64), sym('k', 0.83, 0.845, 0.61, 0.83, 0.32, 0.6),
      // Underneath, in plain view on a 4x4: the frame, both solid axles, the transfer case, driveshafts, fuel tank and spare
      sym('k', -2.2, 1.95, 0.36, 0.44, 0.48, 0.61), axle(AX[1], 0.2), axle(AX[0], 0),
      full('k', -0.2, 0.32, 0.2, 0.36, 0.58), full('k', -1.18, -0.2, 0.035, 0.37, 0.45), [['k', 0.32, 1.18, 0.165, 0.235, 0.37, 0.45], ['k', -0.95, -0.25, -0.36, -0.1, 0.4, 0.6]],
      full('k', -2.14, -1.52, 0.31, 0.38, 0.56),
      // The SR5 stripes along the side: white over silver over charcoal
      sym('dw', -2.1, 1.86, 0.8, 0.806, 1.04, 1.075), sym('dy', -2.1, 1.86, 0.8, 0.806, 1.012, 1.032), sym('dr', -2.1, 1.86, 0.8, 0.806, 0.99, 1.004))},
    ix: {dash: '#2b2724', trim: '#3d3630', hoodY: 0.64, wheel: 4, cluster: 'box', upright: true},
    // The smooth body: the square mid-80s nose and flat hood, slab sides that bulge out to a black rubber flare round each
    // arch, the painted cab, and behind it the white top with its long side windows and the tailgate window
    smooth: {
      W: 0.812, nose: [1.88, 1.99, 5], tail: [-2.13, -2.205, 6], arch: [0.44, 0.41], track: 0.715, bulge: 0, rb: 0.03,
      wv: [[-1.83, 0.9852], [-1.77, 1], [-0.845, 1], [-0.785, 0.9852], [0.785, 0.9852], [0.845, 1], [1.77, 1], [1.83, 0.9852]],
      fender: {z: fenderZ, in: [[-1.83, 0], [-1.77, 0.012], [-0.845, 0.012], [-0.785, 0], [0.785, 0], [0.845, 0.012], [1.77, 0.012], [1.83, 0]]},
      zs: [[-2.205, 1.2], [0.74, 1.2], [0.85, 1.185], [1.88, 1.17], [1.99, 1.15]],
      zb: [[-2.205, 0.66], [-2.1, 0.62], [-1.8, 0.6], [1.8, 0.6], [1.9, 0.64], [1.99, 0.64]],
      cr: [[0.8, 0], [0.92, 0.02], [1.8, 0.02], [1.95, 0]], rt: [[-2.205, 0.03], [0.7, 0.03], [0.85, 0.05], [1.99, 0.05]],
      gh: {
        zr: [[-2.195, 1.2], [-2.09, 1.44], [-1.99, 1.665], [-1.945, 1.722], [-1.86, 1.745], [-0.44, 1.745], [-0.405, 1.732], [0.36, 1.732], [0.45, 1.705], [0.79, 1.23], [0.83, 1.19]],
        Wb: [[-2.19, 0.755], [-2.13, 0.785], [0.83, 0.788]], Wt: [[-2.19, 0.745], [-2.1, 0.765], [-0.42, 0.765], [-0.38, 0.75], [0.83, 0.75]], mats: [[-2.2, -0.41, 'white']], ws: [0.42, 0.39], rw: [-1.965, -1.98], edge: 2, side: [0.74, -1.93, 0.48, 1.2], lean: true,
        pillars: [[-1.245, -1.215, 'trim'], [-0.54, -0.41, 'white'], [-0.41, -0.24, 'paint'], [0.355, 0.375, 'trim']], belt: 0.66},
      decals: [
        // The face: the panel in its chrome frame, square headlamps in bezels, slats, corner lamps
        ['nose', -0.76, 0.76, 0.8, 1.11, 'trim'], ['nose', 0.478, 0.752, 0.825, 1.082, 'chrome', {off: 0.005}], ['nose', 0.495, 0.735, 0.842, 1.065, 'lens', {lens: 1, off: 0.009}],
        ['nose', 0.765, 0.93, 0.842, 1.065, 'amber', {off: 0.005}],
        ['nose', -0.79, 0.79, 1.103, 1.122, 'chrome', {off: 0.006}], ['nose', -0.79, 0.79, 0.785, 0.803, 'chrome', {off: 0.006}], ['nose', 0.455, 0.47, 0.8, 1.11, 'chrome', {off: 0.006}],
        ...[0.84, 0.89, 1.005, 1.055].map(z => ['nose', -0.45, 0.45, z, z + 0.01, 'cover', {off: 0.006}]),
        ['top', 0.75, 0.85, -0.75, 0.75, 'trim'], ['top', 0.86, 1.95, 0.742, 0.749, 'seam'],
        // The doors' shut lines and handles, the seam behind the cab, the rocker, the gasket under the top, the fuel door
        ['side', 0.7, 0.708, 0.95, 1.195, 'seam'], ['side', -0.3, -0.292, 0.64, 1.195, 'seam'], ['side', -0.25, -0.13, 1.12, 1.147, 'trim', {off: 0.006}],
        ['side', -0.41, -0.39, 0.64, 1.19, 'trim', {off: 0.005}], ['side', -0.77, 0.77, 0.605, 0.632, 'trim'], ['side', -2.12, -0.41, 1.175, 1.197, 'trim'],
        ['side', -0.72, -0.714, 1.085, 1.165, 'seam', {s: -1}], ['side', -0.59, -0.584, 1.085, 1.165, 'seam', {s: -1}], ['side', -0.72, -0.584, 1.085, 1.091, 'seam', {s: -1}],
        // The tailgate's edges and pressed panel; tall tail lamps wrapping the corners
        ['tail', 0.512, 0.52, 0.76, 1.05, 'seam'], ['tail', -0.52, 0.52, 1.042, 1.05, 'seam'], ['tail', -0.52, 0.52, 0.76, 0.768, 'seam'], ['tail', 0.65, 0.658, 0.67, 1.19, 'seam'],
        ['tail', 0.672, 0.9, 0.772, 1.13, 'trim'], ['tail', 0.68, 0.89, 0.9, 1.12, 'red', {off: 0.006}], ['tail', 0.68, 0.79, 0.84, 0.895, 'amber', {off: 0.006}], ['tail', 0.68, 0.79, 0.78, 0.835, 'clear', {off: 0.006}]]
        .concat(stripe(1.04, 1.075, 'white'), stripe(1.012, 1.032, 'acc1'), stripe(0.99, 1.004, 'acc2')),
      mats: {acc1: '#c3c6c8', acc2: '#3c3e42'},
      parts: [...flare(AX[1]), ...flare(AX[0]),
        // The front bumper with its rubber strip and ends, turn signals, tow hooks; the badge
        ['round', 1.99, 2.13, -0.8, 0.8, 0.6, 0.765, 'chrome', {rr: 0.03}], ['round', 1.85, 2.09, 0.765, 0.84, 0.605, 0.76, 'trim', {rr: 0.03}], ['box', 2.128, 2.137, -0.76, 0.76, 0.725, 0.75, 'rubber'],
        ['round', 2.12, 2.137, 0.53, 0.74, 0.645, 0.705, 'amber', {rr: 0.008}], ['box', 2.128, 2.134, -0.3, 0.3, 0.63, 0.66, 'black'],
        ['round', 1.94, 2.09, 0.36, 0.42, 0.53, 0.6, 'trim', {rr: 0.02}], ['box', 1.6, 2.0, -0.36, 0.36, 0.4, 0.43, 'under'], ['round', 1.985, 2.012, -0.1, 0.1, 0.925, 0.98, 'chrome', {rr: 0.008}],
        // Mirrors, wipers, the antenna, the drip rails
        ['round', 0.58, 0.67, 0.85, 0.965, 1.25, 1.42, 'trim', {rr: 0.02}], ['box', 0.6, 0.66, 0.77, 0.87, 1.24, 1.27, 'trim'], ['box', 0.574, 0.581, 0.862, 0.953, 1.267, 1.403, 'chrome'],
        ['box', 0.785, 0.8, -0.62, -0.04, 1.225, 1.237, 'trim', {one: 1}], ['box', 0.785, 0.8, 0.02, 0.6, 1.225, 1.237, 'trim', {one: 1}],
        ['cyl', 0.92, 0.93, -0.785, -0.775, 1.16, 1.74, 'chrome', {axis: 'z', one: 1}], ['cyl', -0.4, 0.4, 0.748, 0.766, 1.678, 1.696, 'chrome'],
        // The top's raised roof panel, the rear window's wiper, the tailgate handle
        ['round', -1.86, -0.52, -0.6, 0.6, 1.72, 1.752, 'white', {rr: 0.012}], ['box', -2.188, -2.166, -0.3, 0.22, 1.235, 1.25, 'trim', {one: 1}], ['box', -2.216, -2.2, -0.09, 0.09, 1.09, 1.135, 'trim'],
        // The step bumper with its pads, the plate, hitch, tailpipe and mud flaps
        ['round', -2.31, -2.2, 0.24, 0.8, 0.58, 0.73, 'chrome', {rr: 0.025}], ['box', -2.27, -2.2, -0.25, 0.25, 0.57, 0.7, 'chrome'], ['round', -2.27, -1.99, 0.765, 0.835, 0.59, 0.725, 'trim', {rr: 0.03}],
        ['box', -2.3, -2.22, 0.28, 0.76, 0.728, 0.737, 'rubber'], ['box', -2.278, -2.268, -0.152, 0.152, 0.585, 0.69, 'plate'], ['box', -2.29, -2.2, -0.045, 0.045, 0.5, 0.57, 'trim'],
        ['cyl', -2.27, -2.0, -0.56, -0.5, 0.45, 0.51, 'chrome', {one: 1}], ['box', -1.79, -1.775, 0.61, 0.83, 0.3, 0.64, 'rubber'], ['box', 0.83, 0.845, 0.61, 0.83, 0.32, 0.61, 'rubber'],
        // Underneath: the frame, transfer case, driveshafts, tank and spare, and the two solid axles on their leaf packs
        ['box', -2.2, 1.95, 0.36, 0.44, 0.48, 0.61, 'under'], ['box', -0.2, 0.32, -0.2, 0.2, 0.36, 0.58, 'under'], ['cyl', -1.2, -0.2, -0.04, 0.04, 0.37, 0.45, 'under'], ['cyl', 0.32, 1.2, 0.16, 0.24, 0.37, 0.45, 'under', {one: 1}],
        ['box', -0.95, -0.25, -0.36, -0.1, 0.4, 0.6, 'under', {one: 1}], ['cyl', -2.16, -1.48, -0.34, 0.34, 0.38, 0.56, 'tire', {axis: 'z', one: 1}],
        ...[[AX[1], 0.2], [AX[0], 0]].flatMap(([a, v]) => [
          ['cyl', a - 0.055, a + 0.055, -0.6, 0.6, 0.3, 0.41, 'under', {axis: 'v', one: 1}], ['round', a - 0.14, a + 0.14, v - 0.15, v + 0.15, 0.21, 0.48, 'under', {rr: 0.09, one: 1}],
          ['box', a - 0.26, a + 0.26, 0.44, 0.51, 0.41, 0.465, 'under'], ['box', a - 0.46, a - 0.24, 0.44, 0.51, 0.44, 0.495, 'under'], ['box', a + 0.24, a + 0.46, 0.44, 0.51, 0.44, 0.495, 'under'],
          ['box', a - 0.61, a - 0.44, 0.44, 0.51, 0.47, 0.54, 'under'], ['box', a + 0.44, a + 0.61, 0.44, 0.51, 0.47, 0.54, 'under'], ['cyl', a - 0.14, a - 0.09, 0.53, 0.58, 0.38, 0.8, 'trim', {axis: 'z'}]])],
      wheel: {style: 'truck', hub: '#e6e4dc'}
    }
  },
  roster: {tier: 1, name: 'Toyota 4Runner SR5', price: 4200, years: [1984, 1985]},
  family: 'Toyota 4Runner', gen: '1st gen N60 (1984-89)',
  engine: ['Toyota 22R-E 2.4 injected', 150], maker: 'toyota', engineCost: 1300,
  swaps: ['runner92', 'runner99', 'pickup4x4', 'ls1'], swapInto: ['pickup'],
  sound: ['pickup', {gain: 1.05}], esl: '22r',
  suv: true
});
// Its cab: the model's parts with one windshield pane in place of the stepped glass
CARS.runner86.cab3d = {parts: CARS.runner86.shape.parts.filter(p => p[0] !== 'g').concat([['g', -2.15, 0.8, -0.775, 0.775, 1.2, 1.695]])};
}
