// The Honda CT200 AutoAg (MD12, 1984 into the early 1990s, for Australia and New Zealand): the ATC200's 192cc single and
// its automatic clutch in the farm Trail's frame, five speeds, recoil and electric start.
defineBike('ct200ag', {
  short: 'CT200 AutoAg', year: 1986, years: [1984, 1991], name: 'Honda CT200 AutoAg', price: 2200, tier: 1, family: 'Honda CT series', gen: 'CT200 AutoAg (1984-91)', maker: 'honda',
  paint: '#c8261c', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 14, hpRpm: 7000, tq: 15.7, tqRpm: 5500, idle: 1400, red: 8500, fuel: 'carb', auto: true,
  gears: [2.77, 1.88, 1.42, 1.13, 0.96], fd: 11.6, wet: 122, cda: 0.58, tank: 8, grip: 0.82, off: [0.94, 0.34], dims: {len: 2.03, wid: 0.9},
  esl: 'thumper', starter: BIKE_START, eng: ['Honda ATC200 192cc', 32], engineCost: 600,
  engine: '192cc overhead-cam single, carbureted: 14 hp at 7,000 rpm, 15.7 Nm at 5,500 rpm', note: 'The ATC200\'s engine and automatic clutch: five speeds and nothing to squeeze',
  blurb: 'The AutoAg: a three-wheeler\'s engine in a farm bike, so you can shift with a lamb under your arm.',
  rider: {hat: '#c9b48a', top: '#4a6a86', legs: '#46536b', hands: '#c9966b'},
  model: {wb: 1.295, seat: 0.82, r: [0.318, 0.318], tw: [0.05, 0.042], rake: 27, gc: 0.23, bar: {z: 1.08, hw: 0.45}, fork: 'gaiter', frame: 'cradle', tank: [-0.06, 0.35, 0.13, 0.75, 0.97], saddle: [-0.44, 0.0, 0.15, 0.1], eng: {k: 'single', h: 0.19},
    pipe: 'low', ff: 'road', ffa: [25, 172], rf: 'road', rfa: 185, chainCase: 'k', shock: 'twin', shockK: 'k', lamp: 'square', lampK: 'k', lampZ: 0.9, tail: [-0.98, 0.65], rack: [-0.98, -0.46, 0.2, 0.8], rackK: 'k', frack: [0.38, 0.7, 0.18, 1.0], skid: 'c', sidep: 'w', guards: 'k', pegs: [-0.02, 0.33], auto: true, lid: 'open', dash: 'one', mirrors: true, signals: true, badge: 'w', zoom: 1.4,
    extra: [['k', -1.0, -0.99, -0.08, 0.08, 0.2, 0.46], ['2', 'k', 0.3, 0.33, 0.12, 0.24, 0.28, 0.7]], extraT: [['k', 0.32, 0.335, -0.08, 0.08, 0.16, 0.4]]}
});
