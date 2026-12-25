// The 2011 Ford F-150 SVT Raptor SuperCab (first generation, 2010-14): a pickup widened 18 cm and hung on long control
// arms and three-inch internal-bypass shocks, so it could cross a desert at highway speed. The 6.2 V8 (411 hp at 5,500
// rpm, 588 Nm / 434 lb-ft at 4,500), a six-speed automatic, 4.10 axles, a part-time transfer case with a 2.64 low
// range, 35-inch tires. Ford never sold it with a manual: the six-speed here (Super Duty ratios) is Bill's conversion.
// 2,700 kg. Its real size: 5.61 m long, 2.19 wide, 1.99 high, 3.386 m between the axles, 1.869 m track. A black grille
// with no blue oval and three amber marker lamps, swollen fenders over tall arches, vents in the hood and fenders, a
// silver skid plate under a cut-away bumper, black splashes down the bed (ours, not the factory's graphic).
{
const F = 1.693, AX = [-F, F], K = offKit(), {box, add, dec} = K, W = 1.02;
const PF = [[-0.58, 0.6], [-0.5, 0.86], [-0.32, 1.0], [0.34, 1.0], [0.5, 0.88], [0.58, 0.66]], PR = [[-0.58, 0.64], [-0.5, 0.86], [-0.32, 0.98], [0.32, 0.98], [0.5, 0.86], [0.58, 0.6]];
const FL = {m: 'paint', v: [0.98, 1.09], th: 0.1, zc: 0.5, out: 0.04, flat: 1}, FL2 = {m: 'trim', v: [0.98, 1.096], th: 0.03, zc: 0.5, out: 0.005, flat: 1};
// ---- the front: tall fenders with a black vent behind each wheel, the domed hood with its two vents
K.arch(F, PF, {v: [0.86, W], zt: 1.12, flare: FL}); K.arch(F, PF, {v: [0.86, W], zt: 0, flare: FL2}); K.arch(-F, PR, {v: [0.88, W], zt: 1.12, flare: FL}); K.arch(-F, PR, {v: [0.88, W], zt: 0, flare: FL2});
for (const a of AX) for (const d of [-0.52, -0.18, 0.16]) box('k', a + d, a + d + 0.36, -0.72, 0.72, 0.55, 0.97);
box('p', 1.05, 2.42, -W, W, 1.12, 1.25); box('p', F + 0.56, 2.42, -W, W, 0.72, 1.12); box('p', 1.05, 1.13, -W, W, 0.58, 1.12);
K.ramp('paint', 1.15, 2.42, -0.96, 0.96, 1.2, 1.33, 1.265, {n: 3, rr: 0.03, only: 'b'}); K.ramp('paint', 1.2, 2.36, -0.56, 0.56, 1.2, 1.365, 1.295, {n: 3, rr: 0.03});
K.ramp('trim', 1.62, 2.02, 0.3, 0.5, 1.28, 1.352, 1.33, {n: 2, rr: 0.01}); box('k', 1.05, 1.18, -0.92, 0.92, 1.3, 1.35); box('p', 1.02, 1.2, -W, W, 1.22, 1.3); box('k', 1.13, 2.4, -0.84, 0.84, 1.0, 1.2); box('k', 2.2, 2.46, -0.94, 0.94, 0.72, 0.9);
add('trim', 1.08, 1.13, W - 0.02, W + 0.016, 0.84, 1.14); add('chrome', 1.075, 1.09, W, W + 0.02, 1.08, 1.13);
// ---- the face: the black grille and its bar, three amber lamps in it, stacked lamps at the corners
add('paint', 2.38, 2.46, -0.98, 0.98, 0.84, 1.26, {t: 'round', rr: 0.04}); add('trim', 2.44, 2.5, -0.66, 0.66, 0.84, 1.245, {t: 'round', rr: 0.03}); add('black', 2.498, 2.506, -0.6, 0.6, 0.89, 1.2);
add('trim', 2.5, 2.518, -0.6, 0.6, 1.0, 1.1, {k: 'sk'}); for (const z of [0.94, 1.15]) add('trim', 2.5, 2.514, -0.6, 0.6, z - 0.01, z + 0.01, {k: 'sk'}); for (const v of [-0.14, 0, 0.14]) add('amber', 2.505, 2.522, v - 0.03, v + 0.03, 1.19, 1.215, {one: 1});
add('trim', 2.42, 2.47, 0.68, 0.96, 0.88, 1.235); add('lens', 2.465, 2.485, 0.7, 0.935, 1.06, 1.22, {t: 'round', rr: 0.008, lens: 1}); add('lens', 2.465, 2.482, 0.7, 0.935, 0.9, 1.0, {t: 'round', rr: 0.008, lens: 1}); add('amber', 2.465, 2.482, 0.7, 0.94, 1.01, 1.05); add('amber', 2.36, 2.44, W - 0.01, W + 0.006, 1.0, 1.05);
// the bumper: high and cut away at the corners, the skid plate rising through its middle, tow hooks, fog lamps
add('trim', 2.42, 2.6, -0.6, 0.6, 0.66, 0.84, {t: 'round', rr: 0.03}); add('trim', 2.3, 2.52, 0.58, 1.0, 0.7, 0.86, {t: 'round', rr: 0.05}); K.ramp('chrome', 2.2, 2.57, -0.44, 0.44, 0.5, 0.54, 0.72, {n: 4, rr: 0.02});
add('plate', 2.598, 2.605, -0.15, 0.15, 0.72, 0.83); add('clear', 2.5, 2.53, 0.7, 0.82, 0.74, 0.82, {k: 'hlt'}); add('black', 2.54, 2.62, 0.5, 0.55, 0.62, 0.68);
// ---- the cab: long front door, half rear door, the raked windshield, rear quarter glass
box('p', -0.94, 1.05, -0.985, 0.985, 0.6, 1.33); K.sparts.push(['box', -0.93, 1.05, 0.96, 0.99, 0.6, 1.3, 'paint', {}]);
K.glass({n: 8, u0: 1.17, uT: 0.55, z0: 1.35, z1: 1.88, hw0: 0.9, hw1: 0.79, uR: -0.9, pk: 'r', pw: 0.07});
box('r', -0.94, 0.58, -0.79, 0.79, 1.88, 1.945); box('r', -0.86, 0.46, -0.7, 0.7, 1.945, 1.985); box('p', 1.0, 1.16, -0.93, 0.93, 1.28, 1.345);
const post = (k, u0, u1) => { for (let i = 0; i < 4; i++) box(k, u0, u1, 0.87 - 0.028 * i, 0.935 - 0.028 * i, 1.33 + 0.14 * i, 1.33 + 0.14 * (i + 1) + 0.003); };
post('rk', -0.14, -0.02); post('r', -0.95, -0.68); box('r', -0.95, -0.9, -0.82, 0.82, 1.33, 1.43); box('r', -0.95, -0.9, -0.8, 0.8, 1.8, 1.89); box('g', -0.957, -0.945, -0.62, 0.62, 1.43, 1.8); box('k', -0.93, 1.05, -0.915, 0.915, 1.33, 1.36);
add('red', -0.965, -0.94, -0.2, 0.2, 1.9, 1.93); box('rk', -0.9, 0.62, 0.775, 0.8, 1.86, 1.885);
for (const [u, o] of [[0.98, 0], [-0.1, 0], [-0.64, 0]]) { box('ks', u, u + 0.008, 0.985, 0.991, 0.64, 1.33); add('seam', u, u + 0.008, 0.98, 0.9915, 0.64, 1.3, {only: 's'}); }
add('trim', 0.02, 0.2, 0.98, 1.01, 1.15, 1.2); add('trim', 0.9, 1.02, 0.9, 1.06, 1.36, 1.42); add('trim', 0.82, 1.0, 1.0, 1.24, 1.37, 1.64, {t: 'round', rr: 0.045}); add('trim', -0.9, 1.0, 0.86, 1.04, 0.47, 0.54, {t: 'round', rr: 0.02});
add('trim', 1.18, 1.2, -0.7, -0.05, 1.345, 1.36); add('trim', 1.18, 1.2, 0.05, 0.7, 1.345, 1.36, {one: 1});
// ---- the bed: floor, walls, tubs, black rail caps, the tailgate; black splashes thrown up its sides
box('k', -1.0, -0.94, -0.9, 0.9, 0.62, 1.3); box('bf', -2.86, -1.0, -0.86, 0.86, 0.7, 0.84); box('p', -2.86, -1.0, 0.88, W, 1.12, 1.34); box('p', -1.11, -1.0, 0.88, W, 0.62, 1.12); box('p', -2.86, -F - 0.57, 0.88, W, 0.66, 1.12);
box('p', -1.05, -1.0, -0.9, 0.9, 0.7, 1.34); box('bf', -2.18, -1.2, 0.62, 0.88, 0.84, 1.08); box('k', -2.88, -1.0, 0.87, W + 0.004, 1.34, 1.362); dec('top', -2.86, -1.0, 0.9, 1.0, 'trim');
for (const [u0, u1, z0, z1] of [[-2.8, -2.42, 1.16, 1.3], [-2.7, -2.3, 1.22, 1.33], [-2.34, -2.08, 1.2, 1.27], [-2.2, -1.96, 1.27, 1.32], [-1.98, -1.84, 1.2, 1.25], [-1.78, -1.68, 1.26, 1.31], [-1.6, -1.54, 1.21, 1.25], [-2.78, -2.6, 1.02, 1.14]]) { box('dk', u0, u1, W, W + 0.005, z0, z1); dec('side', u0, u1, z0, z1, 'black'); }
box('p', -2.92, -2.86, -0.8, 0.8, 0.7, 1.34); box('p', -2.92, -2.86, 0.8, W, 0.7, 1.34); box('ks', -2.926, -2.92, 0.795, 0.803, 0.74, 1.33); add('seam', -2.925, -2.91, 0.795, 0.803, 0.74, 1.32, {only: 's'});
add('trim', -2.93, -2.915, -0.5, 0.5, 1.0, 1.2); add('trim', -2.94, -2.915, -0.12, 0.12, 1.24, 1.3);
add('red', -2.94, -2.9, 0.84, 1.005, 0.95, 1.3); add('clear', -2.944, -2.92, 0.87, 0.975, 1.03, 1.12);
add('trim', -3.0, -2.9, -0.98, 0.98, 0.62, 0.79, {t: 'round', rr: 0.03}); add('plate', -3.006, -3.0, -0.15, 0.15, 0.64, 0.77); add('under', -3.02, -2.9, -0.05, 0.05, 0.54, 0.62);
// ---- underneath: long control arms in front, a solid axle on long leaves behind, twin tailpipes
K.frame(-2.9, 2.4, 0.42, 0.52, 0.52, 0.68, {tc: 0.0, ax: AX, dv: 0.2, z: 0.44, tank: [-1.0, 0.1, -0.8, -0.5, 0.48, 0.66]}); K.ifs(F, {w: 0.74, z: 0.5}); K.axle(-F, 0, {w: 0.74, z: 0.45, sv: 0.56}); for (const s of [-1, 1]) add('under', -F + (s < 0 ? -0.85 : 0.5), -F + (s < 0 ? -0.5 : 0.85), 0.525, 0.595, 0.57, 0.63);
add('chrome', -3.0, -2.5, 0.5, 0.58, 0.48, 0.56, {t: 'cyl'}); K.sparts.push(['cyl', -2.8, -2.2, -0.37, 0.37, 0.46, 0.64, 'tire', {axis: 'z', one: 1}]);
defineCar('raptor11', {
  car: {
    short: 'F-150 SVT Raptor', year: 2011, drive: 'rear', partTime: true, lowRange: 2.64, mass: 2700, r: 0.437, fd: 4.1,
    gears: [5.79, 3.31, 2.1, 1.31, 1.0, 0.72], rev: 5.38, gate: 'l6',
    hp: 411, hpRpm: 5500, peakTq: 588, tqPeak: 4500, idle: 650, redline: 5900, gaugeMax: 7000, wb: 3.386, front: 0.57, cyl: 8, inertia: 2.8, stallRpm: 2500,
    grip: [0.78, 0.78], eyeH: 1.72, eyeHor: 0.47, paint: '#c9501c', lowFrac: 0.76, cgH: 0.82, dragMul: 2.1,
    travel: [0.3, 0.36], bodyRoll: 0.09, offGrip: 0.87, offDrag: 0.25, snowBase: 0.48, wade: 0.85,
    engine: '6.2 V8, single cam, 16 valves: 411 hp at 5,500 rpm, 588 Nm (434 lb-ft) at 4,500 rpm',
    note: 'Built to jump: 30 cm of suspension travel. Press {k:h} for 2H, 4H and 4L. The manual is a conversion',
    blurb: 'A 2011 Ford F-150 SVT Raptor: a pickup made 18 centimeters wider, with 411 horsepower, 35-inch tires and shocks from a desert racer. Point it at something and keep your foot down. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 5.61, wid: 2.192, hgt: 1.985},
    shape: {track: 0.9345, tw: 0.158, axles: AX, hub: '#3a3b3e', parts: K.parts},
    ix: {dash: '#1c1c1e', trim: '#2b2b2e', hoodY: 0.62, wheel: 4, cluster: 'pod', upright: true, long: true, screen: true},
    smooth: {
      W, nose: [2.3, 2.45, 5], tail: [-2.87, -2.922, 9], bulge: 0.008, rb: 0.06, archProf: [PR, PF],
      wv: [[-2.922, 1], [-1.02, 1], [-0.94, 0.965], [1.02, 0.965], [1.1, 1], [2.45, 1]],
      zs: [[-2.922, 1.34], [-1.02, 1.34], [-0.94, 1.33], [1.0, 1.33], [1.2, 1.315], [2.45, 1.25]], zb: [[-2.922, 0.7], [-2.4, 0.64], [1.2, 0.58], [2.2, 0.7], [2.45, 0.84]], cr: [[1.0, 0], [1.2, 0.02], [2.3, 0.02], [2.45, 0]],
      rt: [[-2.92, 0.02], [-1.0, 0.02], [-0.9, 0.05], [1.0, 0.05], [1.3, 0.08], [2.45, 0.08]], open: [{u: [-2.85, -1.05], floor: 0.84, wall: 0.1, mat: 'bed'}],
      gh: {zr: [[-0.94, 1.95], [-0.8, 1.98], [0.35, 1.985], [0.52, 1.955], [0.62, 1.88], [1.18, 1.335]], Wb: 0.93, Wt: [[-0.94, 0.78], [1.18, 0.8]], ws: [0.55, 0.515], side: [1.08, -0.72, 0, 1.37],
        pillars: [[-0.14, -0.02, 'trim']], belt: 0.72, seal: 0.035, back: {win: [1.44, 1.8], inset: 0.22}},
      decals: K.decals.concat([['top', 1.2, 2.4, 0.9, 0.908, 'seam'], ['top', 1.06, 1.2, -0.88, 0.88, 'trim']]), parts: K.sparts.concat([['box', -2.18, -1.2, 0.62, 0.9, 0.84, 1.08, 'bed', {}]]),
      wheel: {style: 'alloy', spokes: 6, hub: '#55575a'}}
  },
  roster: {tier: 3, name: 'Ford F-150 SVT Raptor', price: 33000, years: [2011, 2014]},
  family: 'Ford F-150', gen: '12th gen SVT Raptor (2010-14)',
  engine: ['Ford 6.2 SOHC V8', 265], maker: 'ford', engineCost: 6500,
  swaps: ['mustang18', 'fe427', 'ls1', 'ram'], swapInto: ['f15077', 'bronco21'],
  sound: ['v8', {lope: 0.12, pk1: [78, 10], rasp: 0.36, gain: 1.12}], esl: 'sbc',
  autoBox: {gears: [4.17, 2.34, 1.52, 1.14, 0.87, 0.69], rev: 3.4, name: 'six-speed automatic'}, factoryBox: 'auto',
  safety: 'abs tcs', truck: true, traffic: true,
  cabin: {seatCol: '#222224', ins: '#c9501c', pat: 'plain', rear: 'bench', doors: 2, radio: 'nav', overhead: true, wheel: 'bag3', hb: 'pedal', autoShift: 'console', console: 'high', dash: 'truck', toggles: true, incline: true}
});
K.finish('raptor11', [-0.9, 1.17, -0.9, 0.9, 1.35, 1.88], p => p[2] < -0.94);
}
