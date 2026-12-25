// The 2021 Ford Bronco Badlands two-door (sixth generation, 2021-): the name back after 25 years, on a frame of its own
// with an independent front end. The 2.3 EcoBoost turbo four is the one that comes with the manual (300 hp at 5,700 rpm,
// 441 Nm / 325 lb-ft at 3,400 on premium), a Getrag six-speed with an extra crawler gear below first (6.588; here it is
// gear 1, so on the road you pull away in 2), 4.46 axles, a part-time transfer case with a 3.06 low range, 33-inch tires.
// 2,000 kg. Its real size: 4.41 m long with the spare, 1.928 wide, 1.87 high, 2.55 m between the axles, 1.651 m track.
// The first one's face drawn again: round lamps in one dark panel with a light bar through them; flat sides, squared
// black flares, the little sight blocks on the fender tops, a dark hardtop, the spare on the tailgate.
{
const F = 1.275, AX = [-F, F], K = offKit(), {box, add, dec} = K, W = 0.9;
const PF = [[-0.55, 0.56], [-0.44, 0.88], [-0.32, 0.95], [0.34, 0.95], [0.46, 0.86], [0.53, 0.66]], PR = [[-0.55, 0.62], [-0.46, 0.86], [-0.34, 0.95], [0.34, 0.95], [0.46, 0.86], [0.55, 0.56]];
const FL = {m: 'trim', v: [0.85, 0.964], th: 0.075, zc: 0.45, out: 0.025, flat: 1, z0: 0.62};
// ---- the body: flat sides under a clean shoulder, the hood with a raised middle
K.arch(F, PF, {v: [0.78, W], zt: 1.02, flare: FL}); K.arch(-F, PR, {v: [0.78, W], zt: 1.02, flare: FL});
for (const a of AX) for (const d of [-0.5, -0.17, 0.16]) box('k', a + d, a + d + 0.34, -0.68, 0.68, 0.5, 0.94);
box('p', 0.62, 1.88, -W, W, 1.02, 1.17); box('p', F + 0.525, 1.88, -W, W, 0.7, 1.02); box('p', -0.73, 0.73, -W, W, 0.56, 1.19); box('p', -2.0, -0.73, -W, W, 1.02, 1.19); box('p', -2.0, -F - 0.54, -W, W, 0.62, 1.02);
box('p', 0.68, 1.86, -0.8, 0.8, 1.17, 1.195); box('p', 0.75, 1.8, -0.46, 0.46, 1.195, 1.222); K.ramp('paint', 0.74, 1.82, -0.46, 0.46, 1.15, 1.222, 1.21, {only: 's', rr: 0.02}); box('k', 0.6, 0.7, -0.82, 0.82, 1.185, 1.215);
add('trim', 1.6, 1.78, 0.83, 0.87, 1.16, 1.215, {t: 'round', rr: 0.012});                                                     // the fender-top sights
box('ks', 0.66, 1.86, W, W + 0.004, 1.09, 1.096); dec('side', 0.66, 1.84, 1.09, 1.097, 'seam'); add('trim', 0.74, 0.86, W - 0.01, W + 0.01, 1.03, 1.08);
// ---- the face: one dark panel, the round lamps with the light bar across them
add('paint', 1.86, 1.9, -0.88, 0.88, 0.8, 1.17, {t: 'round', rr: 0.03}); add('trim', 1.895, 1.915, -0.84, 0.84, 0.84, 1.12, {t: 'round', rr: 0.01});
for (const z of [0.895, 1.055]) add('black', 1.913, 1.92, -0.5, 0.5, z - 0.03, z + 0.03); add('white', 1.913, 1.924, -0.34, 0.34, 0.955, 1.005, {k: 'w'});
K.lamp(1.94, 0.655, 0.98, 0.105, {ring: 'black'}); add('amber', 1.9, 1.926, 0.79, 0.84, 0.9, 1.06);
// the steel bumper: a middle and two angled ends, fog lamps, tow hooks, the skid plate
add('trim', 1.9, 2.1, -0.52, 0.52, 0.55, 0.79, {t: 'round', rr: 0.03}); add('trim', 1.82, 2.04, 0.5, 0.88, 0.62, 0.79, {t: 'round', rr: 0.04}); add('black', 2.095, 2.104, -0.34, 0.34, 0.64, 0.74);
add('clear', 2.03, 2.05, 0.6, 0.74, 0.67, 0.74, {k: 'hlt'}); add('red', 2.08, 2.115, 0.4, 0.45, 0.58, 0.63, {k: 'dr'}); add('plate', 2.102, 2.11, -0.15, 0.15, 0.56, 0.635); add('chrome', 1.7, 1.98, -0.4, 0.4, 0.42, 0.47);
// ---- windshield and doors: frameless glass, mirrors on the cowl, rock rails
K.glass({n: 7, u0: 0.62, uT: 0.27, z0: 1.21, z1: 1.725, hw0: 0.825, hw1: 0.755, uR: -1.94, pk: 'k', pw: 0.07});
box('p', 0.52, 0.64, -0.84, 0.84, 1.17, 1.215); K.tube('trim', [[0.27, 1.73], [0.635, 1.19]], 0.755, 0.825, 0.07, {only: 's', flat: 1});
add('trim', 0.64, 0.67, -0.6, -0.05, 1.215, 1.23); add('trim', 0.64, 0.67, 0.05, 0.6, 1.215, 1.23, {one: 1});
for (const u of [0.56, -0.62]) { box('ks', u, u + 0.007, W, W + 0.005, 0.6, 1.19); dec('side', u, u + 0.007, 0.6, 1.18, 'seam'); }
add('paint', -0.52, -0.34, W - 0.01, W + 0.022, 1.06, 1.1); add('trim', 0.46, 0.62, 0.84, 0.94, 1.2, 1.25); add('trim', 0.42, 0.56, 0.9, 1.08, 1.22, 1.4, {t: 'round', rr: 0.035});
add('trim', -0.76, 0.74, 0.82, 0.93, 0.48, 0.555, {t: 'round', rr: 0.02}); box('k', -1.95, 0.6, -0.83, 0.83, 1.19, 1.235, {top: 1});
// ---- the tail: upright lamps on the corners, the spare on the gate, the steel bumper
add('trim', -2.03, -1.99, 0.7, 0.86, 0.84, 1.16); add('red', -2.045, -2.02, 0.715, 0.845, 0.86, 1.14); add('clear', -2.05, -2.03, 0.75, 0.81, 0.95, 1.05);
box('ks', -2.006, -2.0, 0.66, 0.667, 0.72, 1.18); add('seam', -2.008, -1.995, 0.66, 0.667, 0.72, 1.18, {only: 's'}); add('trim', -2.03, -1.995, 0.54, 0.63, 0.98, 1.04, {one: 1}); add('plate', -2.015, -2.0, -0.66, -0.36, 0.76, 0.91);
add('trim', -2.12, -1.97, -0.66, 0.66, 0.56, 0.73, {t: 'round', rr: 0.03}); add('trim', -2.08, -1.86, 0.62, 0.9, 0.58, 0.73, {t: 'round', rr: 0.04}); add('under', -2.16, -2.05, -0.05, 0.05, 0.5, 0.57);
K.spare(-2.3, -2.04, 0, 1.0, 0.415, {hub: 'black'}); add('red', -2.1, -2.05, -0.08, 0.08, 1.46, 1.5); add('trim', -2.09, -1.99, -0.02, 0.02, 1.4, 1.46);
// ---- the dark hardtop
K.top(() => {
  box('rk', -1.96, 0.3, -0.76, 0.76, 1.765, 1.83); box('rk', -1.88, 0.18, -0.68, 0.68, 1.83, 1.865); box('k', 0.2, 0.32, -0.75, 0.75, 1.72, 1.77);
  box('rk', -0.8, -0.62, 0.8, 0.845, 1.19, 1.78); box('rk', -2.0, -0.8, 0.81, 0.855, 1.19, 1.26); box('rk', -1.96, 0.26, 0.755, 0.79, 1.69, 1.78);
  for (let k = 0; k < 4; k++) { const u = -2.0 + 0.012 * k, z0 = 1.19 + 0.145 * k; box('rk', u, u + 0.26, 0.79, 0.85 - 0.018 * k, z0, z0 + 0.145); box('rk', u, u + 0.06, 0.64, 0.8, z0, z0 + 0.145); }
  box('rk', -2.005, -1.95, -0.66, 0.66, 1.19, 1.25); box('rk', -1.97, -1.9, -0.75, 0.75, 1.69, 1.78);
});
add('trim', -0.86, -0.78, 0.66, 0.74, 0.9, 1.7, {t: 'cyl', axis: 'z'}); add('trim', -0.86, -0.78, -0.74, 0.74, 1.66, 1.73, {t: 'cyl', axis: 'v'}); K.tube('trim', [[-1.75, 1.15], [-0.84, 1.69]], 0.66, 0.73, 0.07);
// ---- underneath: independent in front, a solid axle on coils behind
K.frame(-1.98, 1.9, 0.4, 0.48, 0.5, 0.62, {tc: -0.15, ax: AX, dv: 0.18, z: 0.4, tank: [-0.85, -0.35, -0.55, -0.24, 0.44, 0.64]}); K.ifs(F, {w: 0.66, z: 0.45}); K.axle(-F, 0, {coil: 1, w: 0.68, z: 0.42, sv: 0.5});
add('chrome', -2.1, -1.6, 0.54, 0.61, 0.46, 0.53, {t: 'cyl', one: 1});
defineCar('bronco21', {
  car: {
    short: 'Bronco Badlands', year: 2021, drive: 'rear', partTime: true, lowRange: 3.06, mass: 2000, r: 0.415, fd: 4.46,
    gears: [6.588, 4.283, 2.365, 1.453, 1.0, 0.776, 0.646], rev: 5.625, gate: 'l7',
    hp: 300, hpRpm: 5700, peakTq: 441, tqPeak: 3400, idle: 700, redline: 6300, gaugeMax: 8000, wb: 2.55, front: 0.53, cyl: 4, inertia: 2.2, stallRpm: 2500,
    // A direct-injected twin-scroll turbo four: a plateau from 2,500 to past 4,500 rpm
    curve: [[0, 0], [800, 200], [1500, 300], [2000, 385], [2600, 432], [3400, 441], [4600, 424], [5700, 375], [6300, 318], [6700, 180]],
    stockTurbo: true, boostPsi: 18, spoolLo: 1500, spoolHi: 2700, offBoost: 0.64,
    grip: [0.83, 0.83], eyeH: 1.62, eyeHor: 0.47, paint: '#3b6b86', lowFrac: 0.7, cgH: 0.76, dragMul: 1.75,
    travel: [0.22, 0.27], bodyRoll: 0.07, offGrip: 0.88, offDrag: 0.25, snowBase: 0.5, wade: 0.85,
    cols: {dr: '#c22a1e'},
    engine: 'EcoBoost 2.3 turbo four: 300 hp at 5,700 rpm, 441 Nm (325 lb-ft) at 3,400 rpm',
    note: 'Gear 1 is a 6.59 crawler for the rocks: pull away in 2 on the road. Press {k:h} for 2H, 4H and 4L',
    blurb: 'A 2021 Ford Bronco Badlands two-door: the old round-eyed face on a new frame, 33-inch tires, a removable roof, and a turbo four because that is the one with the seven-speed manual. Its first gear is slower than walking. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 4.41, wid: 1.928, hgt: 1.865},
    shape: {track: 0.8255, tw: 0.135, axles: AX, hub: '#4a4c50', parts: K.parts},
    ix: {dash: '#25272a', trim: '#33363a', hoodY: 0.64, wheel: 4, cluster: 'pod', upright: true, screen: true},
    smooth: {
      W, nose: [1.8, 1.89, 6], tail: [-1.95, -2.002, 9], bulge: 0.006, rb: 0.04, archProf: [PR, PF],
      zs: [[-2.002, 1.19], [0.56, 1.19], [0.68, 1.185], [1.89, 1.165]], zb: [[-2.002, 0.64], [-1.8, 0.6], [1.5, 0.56], [1.75, 0.66], [1.89, 0.78]],
      cr: [[0.6, 0], [0.75, 0.02], [1.8, 0.015], [1.89, 0]], rt: [[-2.0, 0.04], [0.6, 0.04], [0.75, 0.05], [1.89, 0.05]],
      gh: {zr: [[-1.995, 1.21], [-1.955, 1.7], [-1.94, 1.77], [-1.86, 1.84], [-1.7, 1.865], [0.0, 1.865], [0.18, 1.835], [0.28, 1.765], [0.64, 1.2]], Wb: 0.845, Wt: [[-1.99, 0.75], [0.64, 0.75]], ws: [0.265, 0.24], rw: [-1.92, -1.945],
        side: [0.57, -1.72, 0.04, 1.24], lean: true, pillars: [[-0.8, -0.63, 'trim']], mat: 'trim', belt: 0.72, seal: 0.03, edge: 2},
      decals: K.decals.concat([['top', 0.7, 1.84, 0.79, 0.797, 'seam'], ['top', 0.62, 0.72, -0.8, 0.8, 'trim']]), parts: K.sparts, wheel: {style: 'alloy', spokes: 8, hub: '#6a6d72'}}
  },
  roster: {tier: 3, name: 'Ford Bronco Badlands', price: 38000, years: [2021, 2026]},
  family: 'Ford Bronco', gen: '6th gen (2021-)',
  engine: ['Ford 2.3 EcoBoost turbo four', 150], maker: 'ford', engineCost: 5200,
  swaps: ['mustang18', 'mustang24', 'ls1'], swapInto: ['bronco72'],
  sound: ['twincam', {pk1: [120, 5], pk2: [360, 6], lope: 0.06, rasp: 0.4, sub: 0.12, tw: [2600, 5600], whistle: 0.9}],
  autoBox: {gears: [4.714, 2.997, 2.149, 1.769, 1.521, 1.275, 1.0, 0.853, 0.689, 0.636], rev: 4.885, name: 'ten-speed automatic'},
  safety: 'abs tcs', suv: true, traffic: true,
  cabin: {seatCol: '#2c2f34', ins: '#4a4f56', pat: 'plain', rear: 'bench', doors: 2, radio: 'big', cluster: 'pod', grab: true, floor: 'rubber', hb: 'button', console: 'high', knob: 'sport', cage: true}
});
K.finish('bronco21', [-1.94, 0.62, -0.825, 0.825, 1.21, 1.725]);
}
