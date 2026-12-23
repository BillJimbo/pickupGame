// The 2018 Kawasaki Ninja 400: a 399cc parallel twin with a 180-degree crank, 49 hp (Europe's 45, a little more in the US)
// at 10,000 rpm and 38 Nm at 8,000, a six-speed, 168 kg wet. The beginner bike that wins club races.
defineBike('ninja400', {
  short: 'Ninja 400', year: 2018, years: [2018, 2023], name: 'Kawasaki Ninja 400', price: 4300, tier: 1, family: 'Kawasaki Ninja', gen: 'Ninja 400 (2018-23)', maker: 'kawasaki',
  paint: '#3fae2a', cols: {xa: '#1a1b1c', xb: '#1a1b1c', xc: '#3fae2a'}, hp: 49, hpRpm: 10000, tq: 38, tqRpm: 8000, idle: 1300, red: 12000, cyl: 2, low: 0.62,
  gears: [2.929, 2.056, 1.619, 1.333, 1.154, 1.037], fd: 6.5, wet: 168, cda: 0.36, tank: 14, grip: 1.1, dims: {len: 1.99, wid: 0.71}, def: {safety: 'abs'},
  esl: 'twin180', starter: BIKE_START, eng: ['Kawasaki 399cc twin', 55], engineCost: 2200,
  engine: '399cc double-overhead-cam parallel twin: 49 hp at 10,000 rpm, 38 Nm at 8,000 rpm', note: 'Six-speed. Light, eager and hard to upset',
  blurb: 'The Ninja 400: the one your riding instructor recommends, and the one that passes you on the outside.',
  rider: {hat: '#1c1d1f', top: '#1f2a22', legs: '#1c1d20', hands: '#141415'},
  model: {wb: 1.37, seat: 0.785, r: [0.31, 0.3], tw: [0.075, 0.055], rake: 24.7, gc: 0.14, bar: {z: 0.99, hw: 0.34, clip: true}, fork: 'tele', frame: 'trellis', fk: 'k', tank: [-0.08, 0.32, 0.15, 0.8, 1.02], saddle: [-0.36, -0.06, 0.13, 0.07], step: [0.09, 0.3], sit: -0.2, eng: {k: 'twin', h: 0.24, wet: true, rad: 0.16, c: 'k'}, cast: true, hub: '#2a2a2c',
    pipe: 'sport', canK: 'k', ff: 'road', ffk: 'k', ffa: [40, 150], rf: 'tail', rfk: 'p', shock: 'mono', disc: 1, discR: 0.15, rdisc: true, fair: 'full', f2: 'xa', lamp: 'fairing', tail: [-0.94, 0.86], pegs: [-0.22, 0.36], lid: 'full', dash: 'sport', mirrors: [0.29, 0.15], signals: false, zoom: 1.45}
});
