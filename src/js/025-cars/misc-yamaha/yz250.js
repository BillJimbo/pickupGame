// The Yamaha YZ250 (2006 on, nearly unchanged since): the last two-stroke 250 a big factory kept in the catalog. About
// 48 hp, a five-speed, an aluminum frame and 105 kg with fuel in it.
defineBike('yz250', {
  short: 'YZ250', year: 2015, years: [2006, 2024], name: 'Yamaha YZ250', price: 4200, tier: 1, family: 'Yamaha YZ', gen: 'YZ250 two-stroke (2006-)', maker: 'yamaha', dirt: true,
  paint: '#2350b8', cols: {xa: '#e8e8e6', xb: '#1a1b1c', xc: '#e8e8e6'}, hp: 48, hpRpm: 8800, tq: 41, tqRpm: 7500, idle: 1700, red: 9500, fuel: 'carb', low: 0.35,
  gears: [1.929, 1.588, 1.353, 1.143, 1.0], fd: 10.0, wet: 105, cda: 0.62, tank: 8, grip: 0.88, off: [1.0, 0.24], travel: [0.26, 0.3],
  esl: 'cr250', sound: 'cr250', starter: BIKE_KICK, eng: ['Yamaha 249cc two-stroke', 26], engineCost: 1500, whSave: 0.5,
  engine: '249cc two-stroke single, carbureted: 48 hp at 8,800 rpm, 41 Nm at 7,500 rpm', note: 'A powerband with a motorcycle attached. Clutch, noise, hang on',
  blurb: 'A YZ250: they stopped developing it in 2006 because they were finished. Smells like a Saturday.',
  rider: {hat: '#e8e8e6', top: '#2350b8', legs: '#e0e0dc', hands: '#161616'},
  model: {wb: 1.485, seat: 0.97, r: [0.33, 0.345], tw: [0.052, 0.042], rake: 27, gc: 0.36, bar: {z: 1.25, hw: 0.41}, fork: 'usd', forkCol: 'k', frame: 'cradle', fk: 'c', tank: [0.0, 0.34, 0.11, 0.8, 1.0], saddle: [-0.68, 0.1, 0.1, 0.08], sit: -0.16, eng: {k: 'single', h: 0.17, wet: true, rad: 0.15}, hub: '#2350b8',
    pipe: 'chamber', pk: 'c', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'xb', pegs: [-0.06, 0.43], lid: 'mx', dash: 'none', zoom: 1.35}
});
