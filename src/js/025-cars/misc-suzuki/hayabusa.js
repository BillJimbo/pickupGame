// The 1999 Suzuki GSX1300R Hayabusa, for a while the fastest production vehicle a person could walk in and buy: 1,299cc,
// 173 hp at 9,800 rpm, 138 Nm at 7,000, a six-speed, a shape that is all wind tunnel, and about 194 mph. 250 kg wet.
defineBike('hayabusa', {
  short: 'Hayabusa', year: 1999, years: [1999, 2007], name: 'Suzuki GSX1300R Hayabusa', price: 6500, tier: 2, family: 'Suzuki Hayabusa', gen: '1st generation (1999-2007)', maker: 'suzuki',
  paint: '#a65a2c', cols: {xa: '#b9bab6', xc: '#3a3c3e'}, hp: 173, hpRpm: 9800, tq: 138, tqRpm: 7000, idle: 1100, red: 11000, cyl: 4, low: 0.72,
  gears: [2.615, 1.937, 1.526, 1.285, 1.136, 1.043], fd: 3.754, wet: 250, cda: 0.31, tank: 22, grip: 1.12, dims: {len: 2.14, wid: 0.74}, whSave: 0.85,
  esl: 'sport4', starter: BIKE_START, eng: ['Suzuki 1299cc four', 80], engineCost: 5000,
  engine: '1,299cc double-overhead-cam inline four, fuel injected: 173 hp at 9,800 rpm, 138 Nm at 7,000 rpm', note: 'Six-speed. Quicker than anything else you own, and it does not slow down when you run out of road',
  blurb: 'The Hayabusa, copper and silver, named for a falcon that eats blackbirds. Governments asked the factories to stop after this one.',
  rider: {hat: '#b9bab6', top: '#2a2b2e', legs: '#1c1d20', hands: '#141415'},
  model: {wb: 1.485, seat: 0.805, r: [0.317, 0.3], tw: [0.095, 0.06], rake: 24.2, gc: 0.12, bar: {z: 0.97, hw: 0.34, clip: true}, fork: 'usd', forkCol: 'c', frame: 'spar', fk: 'k', tank: [-0.12, 0.34, 0.17, 0.8, 1.03], tk: 'xa', saddle: [-0.4, -0.1, 0.15, 0.07], step: [0.08, 0.3], sit: -0.24, eng: {k: 'i4', h: 0.24, wet: true, rad: 0.2, c: 'k'}, cast: true, hub: '#b9bab6',
    pipe: 'pair', pz: 0.24, pl: 0.16, ff: 'road', ffa: [25, 160], rf: 'tail', rfk: 'p', shock: 'mono', disc: 2, discR: 0.16, rdisc: true, fair: 'full', f2: 'xa', beam: 'mid', noseU: 0.8, lamp: 'fairing', tail: [-1.02, 0.86], pegs: [-0.24, 0.37], lid: 'full', dash: 'sport', mirrors: [0.29, 0.13], zoom: 1.4,
    extra: [['p', -0.72, -0.4, -0.13, 0.13, 0.84, 0.99]]}   // (the hump over the back seat)
});
