// The 1977 Honda CT125: a farm bike for the United States for one year (and for Australia long after). An upright 124cc
// single with a manual clutch and five speeds in an ordinary frame, enclosed chain, mud flaps, bash plate and a big rack.
defineBike('ct125', {
  short: 'CT125', year: 1977, name: 'Honda CT125', price: 1800, tier: 1, family: 'Honda CT series', gen: 'CT125 farm bike (1977)', maker: 'honda',
  paint: '#d9531e', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 11, hpRpm: 8000, tq: 10.3, tqRpm: 6500, idle: 1300, red: 9000, fuel: 'carb',
  gears: [2.77, 1.88, 1.42, 1.13, 0.96], fd: 13.4, wet: 107, cda: 0.56, tank: 6, grip: 0.82, off: [0.92, 0.38], dims: {len: 2.035, wid: 0.9},
  esl: 'thumper', starter: BIKE_KICK, eng: ['Honda CT125 124cc', 28], engineCost: 500,
  engine: '124cc overhead-cam single, carbureted: 11 hp at 8,000 rpm, 10.3 Nm at 6,500 rpm', note: 'A real clutch and five speeds, geared low for hauling feed',
  blurb: 'A 1977 CT125, the farm Trail: a proper clutch, a covered chain, mud flaps and a rack that will take a sheep. America bought it for exactly one year.',
  rider: {hat: '#e8e2d0', top: '#8a4a2c', legs: '#46536b', hands: '#c9966b'},
  model: {wb: 1.295, seat: 0.813, r: [0.303, 0.318], tw: [0.046, 0.04], rake: 27, gc: 0.22, bar: {z: 1.07, hw: 0.45}, fork: 'gaiter', frame: 'cradle', tank: [-0.06, 0.34, 0.12, 0.76, 0.95], saddle: [-0.44, 0.0, 0.14, 0.1], eng: {k: 'single', h: 0.2},
    pipe: 'low', ff: 'road', ffa: [25, 172], rf: 'road', rfa: 185, chainCase: 'k', shock: 'twin', lamp: 'round', lampZ: 0.9, tail: [-0.98, 0.64], rack: [-0.98, -0.46, 0.18, 0.79], rackK: 'k', skid: 'c', sidep: 'p', pegs: [-0.02, 0.32], lid: 'open', dash: 'one', mirrors: true, signals: true, badge: 'w', zoom: 1.4,
    extra: [['k', -1.0, -0.99, -0.07, 0.07, 0.2, 0.42]], extraT: [['k', 0.33, 0.345, -0.07, 0.07, 0.16, 0.38]]}
});
