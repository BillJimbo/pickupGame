// The 1968 Honda CT50 Hunter Cub, sold in Japan: the 49cc Super Cub engine, a three-speed with an automatic clutch and
// the two-range gearbox, on a leading-link fork. Weights and ratios are approximate; few were built.
defineBike('ct50', {
  short: 'CT50', year: 1968, name: 'Honda CT50 Hunter Cub', price: 3800, tier: 1, family: 'Honda CT series', gen: 'CT50 (1968)', maker: 'honda',
  paint: '#d8b321', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 4.8, hpRpm: 9500, tq: 3.8, tqRpm: 8000, idle: 1500, red: 10500, fuel: 'carb', auto: true, lowRange: 1.87,
  gears: [3.0, 1.71, 1.09], fd: 13.4, wet: 78, cda: 0.54, tank: 5.5, grip: 0.78, off: [0.88, 0.42], dims: {len: 1.8, wid: 0.68},
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda 49cc OHC', 18], engineCost: 500, swaps: ['ct90', 'ct110', 'trail125', 'grom14'],
  engine: '49cc overhead-cam single, carbureted: 4.8 hp at 9,500 rpm, 3.8 Nm at 8,000 rpm', note: 'Three-speed foot shifter with an automatic clutch, two ranges: {k:h} (stopped or in neutral) for low. Flat out is about 40',
  blurb: 'The littlest Hunter Cub: 49cc, three gears, twice. Japan got it for one year, and collectors have been hiding them since.',
  rider: {hat: '#f0efe8', top: '#6b6f3a', legs: '#33373d', hands: '#c9966b'},
  model: {wb: 1.18, seat: 0.755, r: [0.278, 0.278], tw: [0.034, 0.032], rake: 26, gc: 0.18, bar: {z: 0.99, hw: 0.34}, fork: 'lead', frame: 'cub', tank: null, saddle: [-0.42, -0.05, 0.13, 0.11], eng: {k: 'flat', u: -0.02},
    pipe: 'trail', ff: 'cub', rf: 'cub', shock: 'twin', lamp: 'round', lampR: 0.075, lampZ: 0.84, tail: [-0.89, 0.6], rack: [-0.86, -0.44, 0.15, 0.69], skid: 'xb', pegs: [0.0, 0.29], auto: true, lid: 'open', dash: 'one', zoom: 1.55}
});
