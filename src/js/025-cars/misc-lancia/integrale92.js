// The 1991-1992 Lancia Delta HF Integrale Evoluzione: the 2.0 sixteen-valve turbo four with balance shafts (210 hp at 5,750 rpm,
// 300 Nm at 3,500), a five-speed (3.5 / 2.176 / 1.523 / 1.156 / 0.916, 3.111 final) and full-time four-wheel drive, 47% to the front.
// Its real size: 3.90 m long, 1.77 wide, 1.365 high, 2.48 m between the axles, a 1.516 / 1.506 m track, 205/50R15 tires, 1,300 kg
// with 58% on the front. ABS was fitted.
// The look: an upright five-door hatch with its corners pumped up into square blisters, quad round lamps in a wide black
// grille, a hood with a bulge and vents all over it, slots across the bumper and an adjustable spoiler over the hatch.
{
defineLoft('integrale92', {
  car: {
    short: 'Delta Integrale', year: 1992, drive: 'awd', awdFront: 0.47, mass: 1300, r: 0.293, fd: 3.111, gears: [3.5, 2.176, 1.523, 1.156, 0.916], rev: 3.545,
    hp: 210, hpRpm: 5750, peakTq: 300, tqPeak: 3500, idle: 850, redline: 6500, gaugeMax: 8000, wb: 2.48, front: 0.58, cyl: 4, inertia: 4.2,
    curve: [[0, 0], [600, 95], [1500, 155], [2500, 245], [3000, 288], [3500, 300], [4500, 290], [5000, 280], [5750, 260], [6500, 210], [7200, 100]],
    grip: [1.0, 1.0], eyeH: 1.1, paint: '#22356b', cgH: 0.5, tank: 57, dragMul: 1.08, offGrip: 0.45,
    stockTurbo: true, boostPsi: 14, spoolLo: 1900, spoolHi: 3200, offBoost: 0.58, bovStock: true,
    engine: '2.0 sixteen-valve turbo four: 210 hp at 5,750 rpm, 300 Nm at 3,500 rpm', note: 'Six World Rally titles in a five-door hatchback. It finds grip where there is none',
    blurb: 'A 1992 Lancia Delta HF Integrale Evoluzione: the family hatch that won everything. A big turbo, four driven wheels, and fenders that had to be blistered out to cover them.',
    dims: {len: 3.9, wid: 1.77, hgt: 1.365},
    shape: {track: 0.755, tw: 0.1025, hub: '#c9cbcd', axles: [-1.24, 1.24]},
    ix: {dash: '#1c1c1d', trim: '#2a2a2c', hoodY: 0.63, wheel: 3, cluster: 'box', screen: true},
    smooth: {
      W: 0.885, nose: [1.72, 1.93, 5], tail: [-1.78, -1.92, 6], arch: [0.36, 0.293], bulge: 0.02, rb: 0.04,
      wv: [[-1.92, 0.95], [-1.72, 0.985], [-1.62, 1], [-0.84, 1], [-0.74, 0.93], [0.74, 0.93], [0.86, 1], [1.62, 1], [1.93, 0.95]],
      zs: [[-1.92, 0.88], [-1.88, 0.93], [-1.0, 0.935], [0.4, 0.92], [0.86, 0.91], [1.0, 0.895], [1.4, 0.865], [1.75, 0.825], [1.87, 0.795], [1.93, 0.72]],
      cr: [[-1.9, 0], [0.88, 0], [1.05, 0.02], [1.7, 0.02], [1.93, 0]], rt: [[-1.92, 0.04], [0.8, 0.04], [1.2, 0.05], [1.93, 0.045]],
      zb: [[-1.92, 0.3], [-1.85, 0.24], [-1.6, 0.2], [1.6, 0.18], [1.88, 0.19], [1.93, 0.24]],
      gh: {zr: [[-1.9, 0.92], [-1.84, 1.02], [-1.7, 1.24], [-1.6, 1.33], [-1.3, 1.355], [-0.6, 1.365], [0.0, 1.355], [0.18, 1.325], [0.4, 1.21], [0.65, 1.06], [0.85, 0.935], [0.95, 0.88]],
        Wb: [[-1.9, 0.76], [-1.4, 0.79], [0.4, 0.79], [0.95, 0.73]], Wt: [[-1.9, 0.66], [-1.4, 0.64], [0.1, 0.63], [0.95, 0.62]],
        ws: [0.16, 0.13], rw: [-1.62, -1.65], side: [0.84, -1.34, 0.35, 0.94], lean: true, pillars: [[-0.17, -0.09, 'paint'], [-0.92, -0.86, 'paint']]},
      decals: [
        ['nose', -0.8, 0.8, 0.58, 0.77, 'trim'], ['nose', -0.8, 0.8, 0.77, 0.782, 'red', {box: 0}],
        ['nose', -0.14, 0.14, 0.6, 0.755, 'seam', {off: 0.004, box: 0}], ['nose', -0.42, 0.42, 0.23, 0.36, 'trim'], ['nose', 0.5, 0.8, 0.25, 0.36, 'trim'], ['nose', 0.46, 0.78, 0.43, 0.48, 'trim'], ['nose', -0.36, 0.36, 0.43, 0.47, 'trim'], ['nose', 0.8, 0.93, 0.6, 0.75, 'amber'],
        ['side', 0.68, 0.688, 0.24, 0.91, 'seam'], ['side', -0.13, -0.122, 0.24, 0.92, 'seam'], ['side', -0.84, -0.832, 0.42, 0.93, 'seam'], ['side', 0.0, 0.12, 0.8, 0.83, 'trim'], ['side', -0.74, -0.62, 0.8, 0.83, 'trim'],
        ['side', -0.74, 0.74, 0.5, 0.515, 'trim', {off: 0.004}], ['side', 0.72, 0.82, 0.6, 0.74, 'trim'], ['side', 1.66, 1.74, 0.62, 0.66, 'amber'],
        ['top', 0.9, 0.98, -0.7, 0.7, 'trim'], ['top', 1.12, 1.34, 0.42, 0.62, 'trim'], ['top', 1.45, 1.6, 0.18, 0.36, 'trim'], ['top', 1.45, 1.58, 0.46, 0.64, 'trim'], ['top', 1.0, 1.84, 0.715, 0.721, 'seam'],
        ['tail', 0.5, 0.86, 0.62, 0.78, 'red'], ['tail', 0.7, 0.86, 0.7, 0.78, 'amber', {off: 0.006}], ['tail', 0.5, 0.6, 0.62, 0.7, 'clear', {off: 0.006}], ['tail', -0.42, 0.42, 0.58, 0.8, 'trim'], ['tail', -0.9, 0.9, 0.52, 0.528, 'seam']],
      parts: [
        ['cyl', 1.91, 1.945, 0.55, 0.71, 0.595, 0.755, 'chrome', {axis: 'u', box: 0}], ['cyl', 1.92, 1.952, 0.56, 0.7, 0.605, 0.745, 'lens', {axis: 'u', lens: 1}],
        ['cyl', 1.91, 1.945, 0.36, 0.5, 0.605, 0.745, 'chrome', {axis: 'u', box: 0}], ['cyl', 1.92, 1.952, 0.37, 0.49, 0.615, 0.735, 'clear', {axis: 'u'}],
        ['box', 1.925, 1.945, -0.045, 0.045, 0.64, 0.74, 'chrome'],
        ['round', 1.0, 1.6, -0.34, 0.34, 0.86, 0.915, 'paint', {rr: 0.03, zf: 0.885}],
        ['round', 1.6, 1.9, -0.76, 0.76, 0.15, 0.2, 'trim', {rr: 0.02}], ['round', -0.8, 0.8, 0.8, 0.85, 0.16, 0.26, 'paint', {rr: 0.03}],
        ['round', 0.58, 0.7, 0.84, 1.0, 0.94, 1.05, 'paint', {rr: 0.03}], ['box', 0.62, 0.68, 0.76, 0.86, 0.93, 0.97, 'trim'],
        ['round', -1.9, -1.6, -0.6, 0.6, 1.355, 1.385, 'trim', {rr: 0.012}], ['round', -1.75, -1.6, 0.56, 0.6, 1.3, 1.37, 'trim', {rr: 0.01}],
        ['box', -1.93, -1.9, -0.24, 0.24, 0.61, 0.72, 'plate'], ['box', -1.93, -1.9, 0.1, 0.24, 0.745, 0.775, 'red', {one: 1}], ['cyl', -1.98, -1.8, 0.5, 0.6, 0.2, 0.3, 'chrome', {axis: 'u', one: 1}], ['round', -1.9, -1.65, -0.7, 0.7, 0.17, 0.27, 'trim', {rr: 0.02}]],
      wheel: {style: 'alloy', spokes: 5, hub: '#c9cbcd'}}
  },
  roster: {tier: 3, name: 'Lancia Delta HF Integrale Evoluzione', price: 58000, years: [1991, 1993]},
  family: 'Lancia Delta', gen: 'HF Integrale Evoluzione',
  engine: ['Lancia 2.0 16v turbo four', 165], maker: 'fiat', engineCost: 7000,
  swaps: ['evo6', 'supra4', 'ls1'],
  sound: ['twincam', {pk1: [118, 7], tw: [1900, 4400], whistle: 1.4, rasp: 0.7, drive: 2, gain: 1.0}], esl: '4afe',
  safety: 'abs',
  // A blue shield with a lance and a four-spoke wheel, our own drawing
  badge: ['Lancia', '<path d="M8 8h24v11c0 7-6 11-12 14C14 30 8 26 8 19z" fill="#1f3e8c" stroke="#d8d8d8" stroke-width="1.6"/><circle cx="19" cy="19" r="6.5" fill="none" stroke="#d8d8d8" stroke-width="1.6"/><path d="M12.5 19h13M19 12.5v13" stroke="#d8d8d8" stroke-width="1.2"/><path d="M11 28L29 11" stroke="#d9a420" stroke-width="2"/><path d="M29 11l-5 1.5 3.5 3.5z" fill="#d9a420"/>'],
  cabin: {seat: 'sport', seatCol: '#5c5a52', ins: '#6e6b60', pat: 'plain', rear: 'bench', doors: 4, wheel: 'three', cluster: 'box', gauge: {face: '#0d0d0e', ring: '#2a2a2a', tick: '#e8c21c', ink: '#e8c21c', needle: '#ff5a1a', hub: '#3a3a3a', sub: '#b8a040'}, win: 'power'}
});
}
