// The Honda CRF50F: a 49cc four-stroke with a three-speed and an automatic clutch, 3.1 hp, 50 kg, a 548 mm seat and
// 10-inch wheels. Made for six-year-olds, raced in backyards by their fathers.
defineBike('crf50', {
  short: 'CRF50F', year: 2012, years: [2004, 2024], name: 'Honda CRF50F', price: 700, tier: 1, family: 'Honda motocross', gen: 'CRF50F pit bike (2004-)', maker: 'honda', dirt: true,
  paint: '#d3121a', cols: {xa: '#ececea', xb: '#1a1b1c', xc: '#1a1b1c'}, hp: 3.1, hpRpm: 8500, tq: 2.9, tqRpm: 6500, idle: 1600, red: 9500, fuel: 'carb', auto: true,
  gears: [3.27, 1.82, 1.19], fd: 13.6, wet: 50, cda: 0.42, tank: 3, grip: 0.78, off: [0.92, 0.4], travel: [0.09, 0.08], cgH: 0.44,
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda 49cc OHC', 16], engineCost: 400, swaps: ['ct70', 'ct90', 'ct110', 'trail125', 'grom14'],
  engine: '49cc overhead-cam single, carbureted: 3.1 hp at 8,500 rpm, 2.9 Nm at 6,500 rpm', note: 'Three-speed foot shifter with an automatic clutch. Bigger engines bolt straight in, which is how backyards get dug up',
  blurb: 'A CRF50. It was the kid\'s. Then Dad and his friends found out it fits a 125.',
  rider: {hat: '#ececea', top: '#2a2b2e', legs: '#33405c', hands: '#161616'},
  model: {wb: 0.912, seat: 0.548, r: [0.205, 0.205], tw: [0.036, 0.036], rake: 25, gc: 0.146, bar: {z: 0.8, hw: 0.29}, fork: 'usd', forkCol: 'c', frame: 'cradle', fk: 'k', tube: 0.03, tank: [-0.04, 0.2, 0.08, 0.5, 0.62], saddle: [-0.42, 0.04, 0.08, 0.06], sit: -0.2, eng: {k: 'flat', u: -0.04}, hub: '#1c1c1d',
    pipe: 'low', pz: 0.18, pl: -0.06, pk: 'k', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: null, lamp: 'none', pegs: [-0.08, 0.24], auto: true, lid: 'mx', dash: 'none', zoom: 1.7}
});
