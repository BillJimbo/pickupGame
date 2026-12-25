// The 2012 Jeep Wrangler Rubicon (JK, 2007-18), the two-door with the hardtop: the year the 3.6 Pentastar V6 replaced
// the old minivan 3.8 (285 hp at 6,400 rpm, 353 Nm / 260 lb-ft at 4,800). The Rubicon's hardware: solid Dana 44 axles at
// both ends on coils with 4.10 gears, the Rock-Trac transfer case with its 4.0 low range, 32-inch LT255/75R17 mud
// tires, rock rails. The NSG370 six-speed manual, or the five-speed automatic. 1,875 kg. Its real size: 3.88 m long with
// the spare, 1.872 wide over the fenders, 1.84 high, 2.423 m between the axles, 1.572 m track. A narrow slotted face
// between round lamps, big black trapezoid fender flares standing well out from the tub, outside door hinges, a black
// hardtop, the spare on the tailgate, black bumpers with fog lamps and red tow hooks.
{
const F = 1.2115, AX = [-F, F], K = offKit(), {box, add, dec} = K;
const PF = [[-0.53, 0.56], [-0.4, 0.93], [0.42, 0.93], [0.5, 0.82]], PR = [[-0.53, 0.56], [-0.42, 0.9], [0.4, 0.9], [0.54, 0.56]];
// ---- the tub and doors, the hood between the flares
box('p', 0.5, 0.66, -0.78, 0.78, 0.58, 1.17); box('p', -0.5, 0.5, -0.78, 0.78, 0.58, 1.14);
K.arch(-F, PR, {v: [0.7, 0.78], zt: 1.14}); box('p', -1.83, -F - 0.52, -0.78, 0.78, 0.6, 1.14); box('p', -F + 0.53, -0.5, -0.78, 0.78, 0.58, 1.14); box('p', -1.74, -0.6, -0.7, 0.7, 0.92, 1.14);
for (const d of [-0.5, -0.17, 0.16]) box('k', -F + d, -F + d + 0.34, -0.6, 0.6, 0.55, 0.92);
box('p', 0.66, 1.64, -0.66, 0.66, 0.9, 1.15); box('p', 0.66, 1.62, -0.62, 0.62, 1.15, 1.175); box('p', 0.72, 1.55, -0.36, 0.36, 1.175, 1.195);
box('k', 0.6, 0.7, -0.66, 0.66, 1.17, 1.2); add('black', 0.6, 0.7, -0.64, 0.64, 1.17, 1.198, {only: 's'}); add('under', 0.67, 1.58, -0.56, 0.56, 0.55, 0.93);
box('ks', 0.66, 1.62, 0.66, 0.664, 1.03, 1.036); dec('side', 0.68, 1.6, 1.03, 1.036, 'seam');                     // the hood's side shut line
add('trim', 1.5, 1.56, 0.64, 0.68, 1.04, 1.14); add('trim', 0.76, 0.84, 0.655, 0.672, 1.05, 1.1);                 // hood latches, side vents
// ---- the flares: flat tops, sloped ends, thick enough to stand on
const flare = (a, P, out) => { K.tube('trim', P.map(([d, z]) => [a + d * 1.05, z + 0.03]), out, 0.936, 0.065, {flat: 1}); };
flare(F, PF, 0.62); flare(-F, PR, 0.74);
add('amber', 1.73, 1.745, 0.8, 0.9, 0.82, 0.87); K.sparts.push(['box', 0.6, 0.69, 0.6, 0.79, 0.58, 0.9, 'paint', {}]);
// ---- the face: seven slots, round lamps, small round signals low and outboard
add('paint', 1.6, 1.68, -0.64, 0.64, 0.72, 1.16, {t: 'round', rr: 0.045});
for (let i = -3; i <= 3; i++) add('black', 1.675, 1.684, i * 0.083 - 0.024, i * 0.083 + 0.024, 0.8, 1.09, {one: 1});
K.lamp(1.708, 0.435, 1.0, 0.09, {ring: 'trim'}); add('amber', 1.67, 1.69, 0.535, 0.605, 0.83, 0.9, {t: 'cyl'});
add('trim', 1.68, 1.83, -0.62, 0.62, 0.53, 0.72, {t: 'round', rr: 0.04}); add('trim', 1.6, 1.78, 0.6, 0.86, 0.55, 0.71, {t: 'round', rr: 0.05});
add('under', 1.45, 1.7, 0.36, 0.44, 0.5, 0.62); add('clear', 1.82, 1.836, 0.43, 0.54, 0.6, 0.69, {t: 'cyl', k: 'hlt'}); add('red', 1.8, 1.842, 0.28, 0.32, 0.6, 0.65, {k: 'dr'});
add('plate', 1.828, 1.836, -0.15, 0.15, 0.57, 0.68); add('under', 1.5, 1.72, -0.4, 0.4, 0.42, 0.46);
// ---- the windshield, nearly flat glass in a painted frame
K.glass({n: 6, u0: 0.6, uT: 0.36, z0: 1.19, z1: 1.68, hw0: 0.735, hw1: 0.71, uR: -1.77, pk: 'p', pw: 0.07});
box('p', 0.52, 0.63, -0.74, 0.74, 1.14, 1.195); box('p', 0.32, 0.4, -0.715, 0.715, 1.675, 1.73);
K.tube('paint', [[0.355, 1.7], [0.615, 1.17]], 0.69, 0.75, 0.07, {only: 's', flat: 1}); add('paint', 0.31, 0.39, -0.715, 0.715, 1.68, 1.735, {only: 's', t: 'round', rr: 0.02});
add('trim', 0.63, 0.66, -0.55, -0.05, 1.2, 1.215); add('trim', 0.63, 0.66, 0.05, 0.55, 1.2, 1.215, {one: 1});
// ---- doors: hinges, handles, shut lines, the black window sill; square mirrors; rock rails
for (const z of [0.68, 0.98]) add('paint', 0.46, 0.56, 0.775, 0.797, z, z + 0.05);
add('trim', -0.44, -0.3, 0.775, 0.8, 1.03, 1.065);
for (const u of [0.45, -0.51]) { box('ks', u, u + 0.007, 0.78, 0.786, 0.62, 1.14); dec('side', u, u + 0.007, 0.62, 1.13, 'seam'); }
box('k', -1.78, 0.56, -0.745, 0.745, 1.14, 1.2, {top: 1});
add('trim', 0.4, 0.46, 0.76, 0.86, 1.2, 1.24); add('trim', 0.36, 0.45, 0.84, 1.0, 1.19, 1.38, {t: 'round', rr: 0.03});
add('trim', -0.66, 0.64, 0.74, 0.82, 0.51, 0.58, {t: 'round', rr: 0.02});
// ---- the tail: tall square lamps standing off the corners, the spare in the middle of the gate with the high lamp over it
add('trim', -1.88, -1.82, 0.66, 0.8, 0.82, 1.06); add('red', -1.89, -1.87, 0.675, 0.785, 0.9, 1.045); add('clear', -1.89, -1.87, 0.675, 0.785, 0.835, 0.895);
box('ks', -1.836, -1.83, 0.6, 0.606, 0.68, 1.13); add('seam', -1.838, -1.825, 0.598, 0.606, 0.68, 1.13, {only: 's'}); add('trim', -1.85, -1.825, 0.5, 0.58, 1.0, 1.06, {one: 1});
add('plate', -1.845, -1.83, -0.62, -0.32, 0.72, 0.87);
add('trim', -1.95, -1.8, -0.62, 0.62, 0.53, 0.68, {t: 'round', rr: 0.03}); add('trim', -1.9, -1.72, 0.6, 0.84, 0.54, 0.67, {t: 'round', rr: 0.04}); add('under', -2.0, -1.9, -0.05, 0.05, 0.48, 0.55);
K.spare(-2.07, -1.85, 0, 1.02, 0.4, {hub: 'rim', hubK: 'c'}); add('red', -1.9, -1.86, -0.07, 0.07, 1.46, 1.5); add('trim', -1.9, -1.82, -0.02, 0.02, 1.4, 1.46);
// ---- the black hardtop
K.top(() => {
  box('rk', -1.78, 0.38, -0.715, 0.715, 1.725, 1.8); box('rk', -1.72, 0.26, -0.66, 0.66, 1.8, 1.835);
  box('rk', -0.66, -0.46, 0.72, 0.758, 1.14, 1.75); box('rk', -1.83, -0.66, 0.725, 0.765, 1.14, 1.22); box('rk', -1.8, 0.36, 0.7, 0.735, 1.64, 1.74);
  for (let k = 0; k < 4; k++) { const u = -1.83 + 0.014 * k, z0 = 1.14 + 0.15 * k; box('rk', u, u + 0.24, 0.715, 0.76 - 0.005 * k, z0, z0 + 0.15); box('rk', u, u + 0.06, 0.6, 0.72, z0, z0 + 0.15); }
  box('rk', -1.835, -1.78, -0.6, 0.6, 1.14, 1.2); box('rk', -1.8, -1.74, -0.7, 0.7, 1.64, 1.74);
});
// ---- the padded sport bar inside; underneath: coils, the Dana 44s
add('trim', -0.72, -0.64, 0.6, 0.67, 0.8, 1.64, {t: 'cyl', axis: 'z'}); add('trim', -0.72, -0.64, -0.67, 0.67, 1.6, 1.67, {t: 'cyl', axis: 'v'}); K.tube('trim', [[-1.6, 1.1], [-0.7, 1.62]], 0.6, 0.66, 0.06);
K.frame(-1.8, 1.7, 0.36, 0.44, 0.48, 0.6, {tc: -0.15, ax: AX, dv: 0.2, z: 0.38, tank: [-0.75, -0.3, -0.5, -0.2, 0.42, 0.6]}); K.axle(F, 0.22, {coil: 1, w: 0.64, z: 0.4, sv: 0.48}); K.axle(-F, 0, {coil: 1, w: 0.64, z: 0.4, sv: 0.48});
add('chrome', -1.9, -1.5, 0.5, 0.56, 0.46, 0.52, {t: 'cyl', one: 1});
defineCar('jkrubicon', {
  car: {
    short: 'Jeep Wrangler Rubicon', year: 2012, drive: 'rear', partTime: true, lowRange: 4.0, mass: 1875, r: 0.4, fd: 4.1,
    gears: [4.46, 2.61, 1.72, 1.25, 1.0, 0.84], rev: 4.06, gate: 'l6',
    hp: 285, hpRpm: 6400, peakTq: 353, tqPeak: 4800, idle: 650, redline: 6600, gaugeMax: 8000, wb: 2.423, front: 0.51, cyl: 6, inertia: 2.4, stallRpm: 2300,
    grip: [0.75, 0.75], eyeH: 1.6, eyeHor: 0.47, paint: '#5c6040', lowFrac: 0.7, cgH: 0.78, dragMul: 1.75,
    travel: [0.22, 0.28], bodyRoll: 0.09, offGrip: 0.88, offDrag: 0.25, snowBase: 0.5, wade: 0.8,
    cols: {dr: '#c22a1e'},
    engine: 'Pentastar 3.6 twin-cam V6: 285 hp at 6,400 rpm, 353 Nm (260 lb-ft) at 4,800 rpm',
    note: 'Press {k:h} for 2H, 4H and 4L. Low range is geared 4 to 1, the lowest here: it walks over rocks with no throttle at all',
    blurb: 'A 2012 Jeep Wrangler Rubicon two-door: the new Pentastar V6, a six-speed, solid Dana 44 axles, 32-inch mud tires and a 4-to-1 low range. The one people buy for the trail and drive to work. Press {k:h} for four-wheel drive and again for low range.',
    dims: {len: 3.88, wid: 1.872, hgt: 1.84},
    shape: {track: 0.786, tw: 0.128, axles: AX, hub: '#5a5c5e', parts: K.parts},
    ix: {dash: '#1d1e20', trim: '#2c2d30', hoodY: 0.64, wheel: 3, cluster: 'pod', upright: true},
    smooth: {
      W: 0.78, nose: [1.58, 1.64, 7], tail: [-1.79, -1.832, 10], bulge: 0, rb: 0.03, archProf: [PR, PF],
      wv: [[-1.832, 1], [0.64, 1], [0.665, 0.85], [1.64, 0.82]], zs: [[-1.832, 1.145], [0.5, 1.145], [0.56, 1.17], [1.64, 1.155]], zb: [[-1.832, 0.6], [0.62, 0.58], [0.7, 0.9], [1.64, 0.9]],
      cr: [[0.64, 0], [0.75, 0.035], [1.5, 0.03], [1.64, 0]], rt: [[-1.8, 0.03], [0.62, 0.03], [0.7, 0.06], [1.64, 0.06]],
      gh: {zr: [[-1.822, 1.16], [-1.79, 1.68], [-1.77, 1.75], [-1.7, 1.81], [-1.5, 1.835], [0.1, 1.835], [0.28, 1.8], [0.36, 1.73], [0.61, 1.18]], Wb: 0.753, Wt: [[-1.83, 0.71], [0.6, 0.71]], ws: [0.35, 0.325], rw: [-1.755, -1.775],
        side: [0.55, -1.6, 0.05, 1.2], lean: true, pillars: [[-0.66, -0.48, 'trim']], mat: 'trim', belt: 0.72, seal: 0.03, edge: 2},
      decals: K.decals, parts: K.sparts, wheel: {style: 'alloy', spokes: 5, hub: '#77797b'}}
  },
  roster: {tier: 2, name: 'Jeep Wrangler Rubicon', price: 24000, years: [2012, 2018]},
  family: 'Jeep Wrangler', gen: 'JK (2007-18)',
  engine: ['Chrysler 3.6 Pentastar V6', 150], maker: 'chrysler', engineCost: 3800,
  swaps: ['jeepcj7', 'cherokee93', 'ls1', 'tdi'], swapInto: ['jeepcj7'],
  sound: ['v6', {lope: 0.05, rasp: 0.32, gain: 0.95}], esl: 'v6',
  autoBox: {gears: [3.59, 2.19, 1.41, 1.0, 0.83], rev: 3.16, fd: 4.1, name: 'five-speed automatic'},
  safety: 'abs tcs', suv: true, traffic: true, parked: true,
  cabin: {seatCol: '#26272a', ins: '#34363a', pat: 'plain', rear: 'bench', doors: 2, tcase: true, grab: true, vents: 'round', wheel: 'bag3', hb: 'lever', knob: 'ball', radio: 'cd', cage: '#1c1c1e', console: 'long', liner: '#2c2c2e'}
});
K.finish('jkrubicon', [-1.77, 0.6, -0.735, 0.735, 1.19, 1.68]);
}
