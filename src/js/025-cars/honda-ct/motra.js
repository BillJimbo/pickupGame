// The 1982-83 Honda CT50 Motra, sold in Japan: a 49cc packhorse, all frame rails and carriers, on fat 5.4-10 tires. 4.5 hp
// at 7,500 rpm, a three-speed with an automatic clutch and a low range, 81 kg ready to ride. In yellow (it also came green).
defineBike('motra', {
  short: 'Motra', year: 1982, years: [1982, 1983], name: 'Honda CT50 Motra', price: 5200, tier: 1, family: 'Honda CT series', gen: 'CT50 Motra (1982-83)', maker: 'honda',
  paint: '#dba51f', cols: {xa: '#dba51f', xb: '#8d8f8c', xc: '#2a2a2a'}, hp: 4.5, hpRpm: 7500, tq: 4.6, tqRpm: 6000, idle: 1500, red: 8800, fuel: 'carb', auto: true, lowRange: 1.87,
  gears: [3.18, 1.82, 1.19], fd: 13.0, wet: 81, cda: 0.62, tank: 4.5, grip: 0.76, off: [0.9, 0.42], dims: {len: 1.65, wid: 0.74}, cgH: 0.5,
  esl: 'cub', starter: BIKE_KICK, eng: ['Honda 49cc OHC', 18], engineCost: 500, swaps: ['ct90', 'ct110', 'trail125', 'grom14'],
  engine: '49cc overhead-cam single, carbureted: 4.5 hp at 7,500 rpm, 4.6 Nm at 6,000 rpm', note: 'Three-speed foot shifter with an automatic clutch, two ranges: {k:h} (stopped or in neutral) for low. Climbs walls, tops out under 40',
  blurb: 'The Motra: what a motorcycle looks like if you ask a forklift company to design one. Two racks, fat tires, 49cc and no hurry.',
  rider: {hat: '#2f5a3a', top: '#4f5a3a', legs: '#3a3a34', hands: '#c9966b'},
  model: {wb: 1.125, seat: 0.725, r: [0.235, 0.235], tw: [0.068, 0.068], rake: 25, gc: 0.19, bar: {z: 0.98, hw: 0.37}, fork: 'gaiter', frame: 'none', fk: 'p', tank: null, saddle: [-0.4, -0.02, 0.14, 0.1], eng: {k: 'flat', u: -0.02}, cast: true, hub: '#dba51f', tube: 0.055,
    pipe: 'trail', ff: 'none', rf: 'none', shock: 'twin', lamp: 'round', lampR: 0.075, lampK: 'k', lampZ: 0.68, tail: [-0.78, 0.5], rack: [-0.8, -0.42, 0.23, 0.68], rackK: 'p', skid: 'p', pegs: [0.0, 0.28], auto: true, lid: 'open', dash: 'one', signals: true, zoom: 1.6,
    extra: [['2', 'p', 0.3, 0.78, 0.2, 0.23, 0.8, 0.83], ['p', 0.76, 0.79, -0.23, 0.23, 0.8, 0.83], ['p', 0.3, 0.33, -0.23, 0.23, 0.8, 0.83], ['p', 0.45, 0.47, -0.21, 0.21, 0.805, 0.82], ['p', 0.6, 0.62, -0.21, 0.21, 0.805, 0.82], ['2', 'p', 0.52, 0.55, 0.14, 0.17, 0.62, 0.8],
      ['k', -0.4, -0.12, -0.1, 0.1, 0.42, 0.62], ['p', -0.36, -0.14, -0.12, 0.12, 0.45, 0.6]]}
});
