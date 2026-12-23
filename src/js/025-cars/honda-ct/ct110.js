// The Honda CT110 Trail 110 (in the US 1980-86, and for decades the Australian mailman's bike, the "postie"): 105cc,
// 7.6 hp at 7,500 rpm, 0.85 kg-m at 6,000, a four-speed with an automatic clutch and the dual-range lever (1.87:1).
defineBike('ct110', {
  short: 'Trail 110', year: 1982, years: [1981, 1986], name: 'Honda CT110 Trail 110', price: 2900, tier: 1, family: 'Honda CT series', gen: 'CT110 (1980-86)', maker: 'honda',
  paint: '#b3201c', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 7.6, hpRpm: 7500, tq: 8.3, tqRpm: 6000, idle: 1400, red: 9000, fuel: 'carb', auto: true, lowRange: 1.87,
  gears: [2.54, 1.61, 1.19, 0.96], fd: 10.8, wet: 92, cda: 0.56, tank: 5.5, grip: 0.8, off: [0.9, 0.42], dims: {len: 1.905, wid: 0.755},
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda CT110 105cc OHC', 23], engineCost: 600, swaps: ['trail125', 'grom14'],
  engine: '105cc overhead-cam single, carbureted: 7.6 hp at 7,500 rpm, 8.3 Nm at 6,000 rpm', note: 'Four-speed foot shifter with an automatic clutch, and two ranges: {k:h} (stopped or in neutral) for low, 1.87:1',
  blurb: 'A 1982 Trail 110. In Idaho it hauls elk; in Australia the same bike has delivered every letter for thirty years.',
  rider: {hat: '#e0a02a', top: '#c8402a', legs: '#3f4a3a', hands: '#c9966b'},
  model: {wb: 1.22, seat: 0.77, r: [0.286, 0.286], tw: [0.038, 0.036], rake: 27, gc: 0.19, bar: {z: 1.02, hw: 0.378}, fork: 'gaiter', frame: 'cub', tank: null, saddle: [-0.42, -0.03, 0.135, 0.11], eng: {k: 'flat', u: -0.02},
    pipe: 'trail', ff: 'road', ffa: [25, 170], rf: 'road', shock: 'twin', shockK: 'k', lamp: 'square', lampR: 0.075, lampK: 'k', lampZ: 0.86, tail: [-0.96, 0.62], rack: [-0.96, -0.43, 0.18, 0.72], skid: 'c', pegs: [0.0, 0.3], auto: true, lid: 'open', dash: 'one', mirrors: true, signals: true, zoom: 1.5,
    extra: [['p', -0.72, -0.5, -0.235, -0.17, 0.5, 0.72], ['k', -0.64, -0.58, -0.225, -0.18, 0.72, 0.745]]}   // (the spare gas can on its rack)
});
