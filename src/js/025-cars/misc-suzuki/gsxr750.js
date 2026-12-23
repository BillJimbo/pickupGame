// The 2006 Suzuki GSX-R750 (K6): the only 750 left in a class of 600s and thousands, and to many the best of them. 148 hp
// at 12,800 rpm, 86 Nm at 11,200, a six-speed, 190 kg wet. In blue and white, as they should be.
defineBike('gsxr750', {
  short: 'GSX-R750', year: 2006, years: [2006, 2007], name: 'Suzuki GSX-R750', price: 5600, tier: 2, family: 'Suzuki GSX-R', gen: 'GSX-R750 K6 (2006-07)', maker: 'suzuki',
  paint: '#1f4fb4', cols: {xa: '#ececea', xb: '#1a1b1c'}, hp: 148, hpRpm: 12800, tq: 86, tqRpm: 11200, idle: 1200, red: 14500, cyl: 4, low: 0.52,
  gears: [2.785, 2.052, 1.681, 1.45, 1.304, 1.181], fd: 4.661, wet: 190, cda: 0.33, tank: 16.5, grip: 1.24, dims: {len: 2.04, wid: 0.715}, whSave: 0.8,
  esl: 'sport4', starter: BIKE_START, eng: ['Suzuki 749cc four', 60], engineCost: 4000, swaps: ['hayabusa'],
  engine: '749cc double-overhead-cam inline four, fuel injected: 148 hp at 12,800 rpm, 86 Nm at 11,200 rpm', note: 'Six-speed. Asleep under 8,000 rpm. Do not wake it mid-corner',
  blurb: 'A GSX-R750 in blue and white. Twenty years of racing the same idea, sanded down until nothing was left but the good part.',
  rider: {hat: '#ececea', top: '#1f4fb4', legs: '#1c1d20', hands: '#141415'},
  model: {wb: 1.4, seat: 0.81, r: [0.315, 0.3], tw: [0.09, 0.06], rake: 23.8, gc: 0.13, bar: {z: 0.92, hw: 0.33, clip: true}, fork: 'usd', forkCol: 'k', frame: 'spar', fk: 'k', tank: [-0.1, 0.3, 0.16, 0.8, 1.02], saddle: [-0.36, -0.08, 0.13, 0.06], step: [0.1, 0.28], sit: -0.22, eng: {k: 'i4', h: 0.23, wet: true, rad: 0.19, c: 'k'}, cast: true, hub: '#1f4fb4',
    pipe: 'stub', pk: 'c', ff: 'road', ffk: 'xa', ffa: [40, 150], rf: 'tail', rfk: 'xa', shock: 'mono', disc: 2, discR: 0.155, rdisc: true, fair: 'full', f2: 'xa', beam: 'mid', stripe: 'xa', lamp: 'fairing', tail: [-0.94, 0.89], pegs: [-0.25, 0.38], lid: 'full', dash: 'sport', mirrors: [0.29, 0.14], zoom: 1.45}
});
