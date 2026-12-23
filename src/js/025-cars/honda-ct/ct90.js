// The Honda CT90 Trail 90 (1966-79): the overhead-cam 89.5cc single, a four-speed with an automatic clutch, and from 1968
// the dual-range lever under the cases (1.87:1). This is a 1972: telescopic fork, folding bars, the big rear carrier.
defineBike('ct90', {
  short: 'Trail 90', year: 1972, years: [1968, 1979], name: 'Honda CT90 Trail 90', price: 2600, tier: 1, family: 'Honda CT series', gen: 'CT90 (1966-79)', maker: 'honda',
  paint: '#d9531e', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 7, hpRpm: 8500, tq: 6.9, tqRpm: 6000, idle: 1400, red: 9500, fuel: 'carb', auto: true, lowRange: 1.87,
  gears: [2.54, 1.61, 1.19, 0.96], fd: 11.2, wet: 92, cda: 0.56, tank: 5.5, grip: 0.8, off: [0.9, 0.42], dims: {len: 1.87, wid: 0.74},
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda CT90 89.5cc OHC', 22], engineCost: 500, swaps: ['ct110', 'trail125', 'grom14'],
  engine: '89.5cc overhead-cam single, carbureted: 7 hp at 8,500 rpm, 6.9 Nm at 6,000 rpm', note: 'Four-speed foot shifter with an automatic clutch, and two ranges: {k:h} (stopped or in neutral) for low, 1.87:1',
  blurb: 'A 1972 Trail 90 in orange. Strapped to the back of half the motorhomes in America, and still running after most of them quit.',
  rider: {hat: '#e8e2d0', top: '#4a6a86', legs: '#4b4535', hands: '#c9966b'},
  model: {wb: 1.22, seat: 0.775, r: [0.286, 0.286], tw: [0.038, 0.036], rake: 27, gc: 0.19, bar: {z: 1.02, hw: 0.37}, fork: 'tele', frame: 'cub', tank: null, saddle: [-0.42, -0.03, 0.135, 0.11], eng: {k: 'flat', u: -0.02},
    pipe: 'trail', ff: 'road', ffa: [30, 168], rf: 'road', shock: 'twin', lamp: 'round', lampZ: 0.86, tail: [-0.94, 0.62], rack: [-0.94, -0.43, 0.17, 0.72], skid: 'c', pegs: [0.0, 0.3], auto: true, lid: 'open', dash: 'one', mirrors: true, signals: true, zoom: 1.5}
});
