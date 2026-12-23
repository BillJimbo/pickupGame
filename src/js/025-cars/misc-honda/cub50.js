// The Honda Super Cub C100 (1958-67), the best-selling motor vehicle ever made and the bike every CT grew out of: a 49cc
// pushrod single, 4.5 hp at 9,500 rpm, a three-speed with an automatic clutch, plastic leg shields, a leading-link fork.
defineBike('cub50', {
  short: 'Super Cub', year: 1964, years: [1959, 1967], name: 'Honda Super Cub C100', price: 1900, tier: 1, family: 'Honda Super Cub', gen: 'C100 (1958-67)', maker: 'honda',
  paint: '#2c5f9e', cols: {xa: '#ece8dc', xc: '#8e2a22'}, hp: 4.5, hpRpm: 9500, tq: 3.6, tqRpm: 8000, idle: 1500, red: 10000, fuel: 'carb', auto: true,
  gears: [3.0, 1.71, 1.09], fd: 12.2, wet: 65, cda: 0.56, tank: 3, grip: 0.78, dims: {len: 1.78},
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda 49cc pushrod', 18], engineCost: 400, swaps: ['ct90', 'ct110', 'trail125', 'grom14'],
  engine: '49cc pushrod single, carbureted: 4.5 hp at 9,500 rpm, 3.6 Nm at 8,000 rpm', note: 'Three-speed foot shifter with an automatic clutch. Flat out is about 40, eventually',
  blurb: 'You meet the nicest people on one. Honda has built more than a hundred million Cubs, and most of them are still delivering lunch.',
  rider: {hat: '#f0efe8', top: '#8a2f3a', legs: '#8a8272', hands: '#c9966b'},
  model: {wb: 1.18, seat: 0.76, r: [0.27, 0.27], tw: [0.03, 0.03], rake: 26, gc: 0.13, bar: {z: 0.97, hw: 0.3}, fork: 'lead', frame: 'cub', tank: null, saddle: [-0.42, -0.06, 0.13, 0.12], sk: 'xc', eng: {k: 'flat', u: -0.02},
    pipe: 'low', pz: 0.2, ff: 'cub', rf: 'cub', shock: 'twin', chainCase: 'p', lamp: 'round', lampR: 0.075, lampZ: 0.86, tail: [-0.88, 0.58], rack: [-0.84, -0.44, 0.12, 0.68], pegs: [0.0, 0.25], auto: true, lid: 'open', dash: 'one', zoom: 1.6, signals: true,
    extra: [['2', 'xa', 0.16, 0.24, 0.07, 0.24, 0.28, 0.62], ['2', 'xa', 0.2, 0.3, 0.06, 0.2, 0.6, 0.76]]}   // (the white leg shields)
});
