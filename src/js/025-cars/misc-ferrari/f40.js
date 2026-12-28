// The 1987-1992 Ferrari F40: the F120A 2.9 twin-turbo flat-plane V8 behind the seats (478 PS / 471 hp at 7,000 rpm, 577 Nm at
// 4,000, 16 psi), a five-speed (2.769 / 1.722 / 1.227 / 0.962 / 0.766), composite panels, no carpets and no radio.
// Its real size: 4.358 m long, 1.970 wide, 1.124 high, 2.45 m between the axles, a 1.594 / 1.606 m track, 245/40ZR17 and
// 335/35ZR17 tires, about 1,250 kg ready to drive with 41% on the front. The final drive here (3.53) stands for the step
// gear and axle together, worked back from its 324 km/h top speed near 7,000 rpm: the axle's own ratio is quoted as 2.73-2.9.
// The look: a low drooping nose with clear lamps in the bumper and pop-ups above, NACA ducts in the hood and flanks, the black
// line right round the waist, the long louvered plastic rear window, four round lamps on black mesh and that wing.
{
const zr = [[-1.86, 0.925], [-1.5, 0.965], [-1.1, 1.01], [-0.7, 1.062], [-0.4, 1.1], [-0.15, 1.12], [0.05, 1.124], [0.2, 1.105], [0.4, 1.04], [0.7, 0.925], [0.95, 0.825], [1.04, 0.785]];
const louvers = Array.from({length: 9}, (_, i) => { const u = -0.72 - i * 0.115; return ['box', u - 0.05, u, -0.45, 0.45, loftAt(zr, u) - 0.004, loftAt(zr, u) + 0.012, 'trim']; });
defineLoft('f40', {
  car: {
    short: 'F40', year: 1990, drive: 'rear', mid: true, mass: 1250, r: 0.33, fd: 3.53, gears: [2.769, 1.722, 1.227, 0.962, 0.766], rev: 2.6,
    hp: 471, hpRpm: 7000, peakTq: 577, tqPeak: 4000, idle: 1000, redline: 7750, gaugeMax: 10000, wb: 2.45, front: 0.41, cyl: 8, inertia: 3.6,
    curve: [[0, 0], [600, 150], [1500, 260], [2500, 400], [3200, 520], [4000, 577], [5000, 560], [6000, 527], [7000, 479], [7750, 415], [8400, 200]],
    grip: [1.096, 1.096], eyeH: 0.93, paint: '#c4161c', cgH: 0.42, tank: 120, dragMul: 0.85,
    stockTurbo: true, twin: true, boostPsi: 16, spoolLo: 2600, spoolHi: 4200, offBoost: 0.52, bovStock: true,
    engine: '2.9 twin-turbo V8: 471 hp at 7,000 rpm, 577 Nm at 4,000 rpm', note: 'Nothing, nothing, then everything. No ABS, no power steering, no mercy',
    blurb: 'A 1990 Ferrari F40: two turbos, composite panels, pull cords for door handles and a wing you could serve dinner on. Wait for 4,000 rpm with the wheel straight.',
    dims: {len: 4.358, wid: 1.97, hgt: 1.124},
    shape: {track: 0.8, tw: 0.135, hub: '#b9bcbf', axles: [-1.225, 1.225]},
    ix: {dash: '#4a4b4d', trim: '#2a2a2b', hoodY: 0.675, popups: true, wheel: 3, cluster: 'pod', mid: true},
    smooth: {
      W: 0.985, nose: [1.72, 2.245, 2.9], tail: [-1.9, -2.113, 5], arch: [[0.385, 0.325], [0.36, 0.325]], bulge: 0.025, rb: 0.05,
      wv: [[-2.113, 0.97], [-1.6, 1], [-0.85, 1], [-0.55, 0.965], [0.6, 0.955], [0.9, 0.985], [1.6, 0.985], [2.245, 0.94]],
      zs: [[-2.113, 0.88], [-2.06, 0.915], [-1.6, 0.93], [-1.1, 0.925], [-0.7, 0.895], [-0.3, 0.86], [0.6, 0.845], [0.95, 0.815], [1.2, 0.77], [1.5, 0.7], [1.75, 0.625], [1.95, 0.55], [2.12, 0.475], [2.245, 0.39]],
      cr: [[-2.1, 0], [1.0, 0], [1.2, 0.008], [2.0, 0.008], [2.245, 0]], rt: [[-2.113, 0.05], [0.9, 0.05], [1.3, 0.08], [2.245, 0.07]],
      zb: [[-2.113, 0.42], [-2.04, 0.24], [-1.7, 0.15], [1.75, 0.13], [2.12, 0.14], [2.245, 0.22]],
      gh: {zr, Wb: [[-1.86, 0.62], [-1.1, 0.74], [-0.4, 0.78], [0.3, 0.78], [1.04, 0.7]], Wt: [[-1.86, 0.52], [-1.1, 0.58], [-0.4, 0.61], [0.2, 0.61], [1.04, 0.56]],
        ws: [0.16, 0.13], rw: [-0.62, -0.65], side: [0.98, -0.6, 0.5, 0.88], lean: true, pillars: [[-0.36, -0.31, 'paint']]},
      popups: {u: [1.55, 1.86], vIn: 0.46, front: 1.84, rise: 0.15, vMid: 0.62, lenses: 2},
      liner: {v: [0.62, 0.64], z: [0.28, 0.672]},   // (stops under the low hood)
      decals: [
        ['nose', -0.3, 0.3, 0.24, 0.385, 'paint', {off: 0.001, box: 0}], ['nose', -0.42, 0.42, 0.19, 0.3, 'trim'], ['nose', 0.52, 0.84, 0.2, 0.3, 'trim'],
        ['nose', 0.5, 0.8, 0.335, 0.405, 'lens', {lens: 1}], ['nose', 0.8, 0.94, 0.335, 0.405, 'amber'], ['nose', -0.03, 0.03, 0.335, 0.375, 'yellow', {off: 0.004, box: 'am'}],
        ['side', 1.63, 1.73, 0.4, 0.44, 'amber'], ['side', -2.0, 1.62, 0.515, 0.527, 'seam'],
        ['top', 1.24, 1.46, 0.28, 0.42, 'trim'], ['top', 0.98, 1.05, -0.68, 0.68, 'trim'], ['top', 1.06, 1.064, -0.9, 0.9, 'seam', {box: 0}],
        ['side', 0.6, 0.76, 0.56, 0.7, 'trim'], ['side', 0.52, 0.528, 0.2, 0.84, 'seam'], ['side', -0.44, -0.432, 0.2, 0.86, 'seam'], ['side', -0.3, 0.06, 0.3, 0.4, 'trim'],
        ['side', -0.78, -0.52, 0.58, 0.82, 'trim'], ['side', -0.36, -0.28, 0.7, 0.735, 'trim'], ['side', -1.75, -1.62, 0.6, 0.74, 'trim'],
        ['tail', -0.9, 0.9, 0.53, 0.82, 'trim'], ['tail', -0.8, 0.8, 0.27, 0.4, 'trim']],
      parts: [
        ['round', 1.92, 2.19, -0.7, 0.7, 0.1, 0.145, 'trim', {rr: 0.015}], ['round', -0.8, 0.8, 0.84, 0.93, 0.12, 0.2, 'trim', {rr: 0.02}],
        ['round', 0.62, 0.78, 0.86, 1.02, 0.87, 0.97, 'paint', {rr: 0.035}], ['box', 0.67, 0.74, 0.76, 0.88, 0.85, 0.9, 'trim'],
        ...louvers, ['round', -2.113, -1.74, 0.875, 0.925, 0.88, 1.09, 'paint', {rr: 0.02}], ['round', -2.113, -1.8, -0.925, 0.925, 1.07, 1.105, 'paint', {rr: 0.016}],
        ['cyl', -2.128, -2.09, 0.42, 0.57, 0.6, 0.75, 'red', {axis: 'u'}], ['cyl', -2.128, -2.09, 0.65, 0.8, 0.6, 0.75, 'red', {axis: 'u'}], ['box', -2.122, -2.09, -0.1, 0.1, 0.66, 0.69, 'chrome'],
        ['box', -2.12, -2.09, -0.17, 0.17, 0.415, 0.515, 'plate'],
        ['cyl', -2.15, -1.98, 0.1, 0.19, 0.29, 0.38, 'chrome', {axis: 'u'}], ['cyl', -2.15, -1.98, -0.045, 0.045, 0.29, 0.38, 'chrome', {axis: 'u', one: 1}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#b9bcbf'}}
  },
  roster: {tier: 3, name: 'Ferrari F40', price: 450000, years: [1987, 1992]},
  family: 'Ferrari F40', gen: '1987-92',
  engine: ['Ferrari 2.9 twin-turbo V8', 230], maker: 'ferrari', engineCost: 90000,
  swaps: ['ls1', 'supra4'],
  sound: ['vtec', {pk1: [130, 6], pk2: [400, 8], rasp: 1.1, lope: 0.08, tw: [2600, 5600], whistle: 1.5, gain: 1.1, drive: 3, wet: 0.2}], esl: 'flat8',
  // A prancing nothing: a yellow shield with a leaping hare of our own under a tricolor bar
  badge: ['Ferrari', '<path d="M10 7h20v17c0 5-5 8-10 10-5-2-10-5-10-10z" fill="#e8c21c" stroke="#9a9a95" stroke-width="1"/><path d="M10 7h6.7v3.4H10z" fill="#3f7d4c"/><path d="M16.7 7h6.6v3.4h-6.6z" fill="#eee8da"/><path d="M23.3 7H30v3.4h-6.7z" fill="#b8323a"/><path d="M13 25c2-5 5-7 9-7l2-5 1.200 4.500 2.300 1.500-2.500 1.500c-1 3-3 4-6 4.200l-3 4z" fill="#151517"/>'],
  cabin: {seat: 'race', seatCol: '#a81c20', pat: 'plain', rear: 'wall', bare: true, radio: 'none', win: 'crank', wheel: 'three', floor: 'metal', console: 'none', knob: 'ball', liner: '#3a3a3c'}
});
}
