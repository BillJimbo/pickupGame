// The 1982 Honda CT185 farm bike (MD05): 180cc, 13.2 hp at 7,500 rpm, 1.43 kg-m at 4,500, a five-speed, the CT125's frame
// with bigger wheels, and the same enclosed chain, flaps and carriers.
defineBike('ct185', {
  short: 'CT185', year: 1982, name: 'Honda CT185', price: 1900, tier: 1, family: 'Honda CT series', gen: 'CT185 farm bike (1982)', maker: 'honda',
  paint: '#b3201c', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 13.2, hpRpm: 7500, tq: 14, tqRpm: 4500, idle: 1300, red: 8800, fuel: 'carb',
  gears: [2.77, 1.88, 1.42, 1.13, 0.96], fd: 11.9, wet: 112, cda: 0.57, tank: 6.2, grip: 0.82, off: [0.92, 0.36], dims: {len: 2.035, wid: 0.9},
  esl: 'thumper', starter: BIKE_KICK, eng: ['Honda CT185 180cc', 30], engineCost: 500,
  engine: '180cc overhead-cam single, carbureted: 13.2 hp at 7,500 rpm, 14 Nm at 4,500 rpm', note: 'Pulls from nothing. Five speeds and a real clutch',
  blurb: 'A 1982 CT185: more engine for the farm Trail, and a carrier on both ends. Dogs learn to ride on the back one.',
  rider: {hat: '#e8e2d0', top: '#3f6a4a', legs: '#46536b', hands: '#c9966b'},
  model: {wb: 1.295, seat: 0.82, r: [0.318, 0.318], tw: [0.046, 0.04], rake: 27, gc: 0.23, bar: {z: 1.08, hw: 0.45}, fork: 'gaiter', frame: 'cradle', tank: [-0.06, 0.34, 0.125, 0.76, 0.96], saddle: [-0.44, 0.0, 0.14, 0.1], eng: {k: 'single', h: 0.21},
    pipe: 'low', ff: 'road', ffa: [25, 172], rf: 'road', rfa: 185, chainCase: 'k', shock: 'twin', shockK: 'k', lamp: 'square', lampK: 'k', lampZ: 0.9, tail: [-0.98, 0.65], rack: [-0.98, -0.46, 0.18, 0.8], rackK: 'k', frack: [0.4, 0.66, 0.14, 1.0], skid: 'c', sidep: 'p', guards: 'k', pegs: [-0.02, 0.33], lid: 'open', dash: 'one', mirrors: true, signals: true, badge: 'w', zoom: 1.4,
    extra: [['k', -1.0, -0.99, -0.07, 0.07, 0.2, 0.44]], extraT: [['k', 0.32, 0.335, -0.07, 0.07, 0.16, 0.38]]}
});
