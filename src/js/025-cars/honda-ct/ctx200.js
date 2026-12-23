// The Honda CTX200 Bushlander (from 2002): the last of the farm CTs. A 197cc single, five speeds and a real clutch, a
// front disc, a single rear shock, 21- and 18-inch wheels, two carriers, bar guards and a stand on each side. 136 kg wet,
// an 823 mm seat, 8.5 L. Honda gives no power figure that I could find: the XR200's engine makes about 17 hp.
defineBike('ctx200', {
  short: 'CTX200', year: 2004, years: [2002, 2016], name: 'Honda CTX200 Bushlander', price: 2800, tier: 1, family: 'Honda CT series', gen: 'CTX200 Bushlander (2002-)', maker: 'honda',
  paint: '#c8261c', cols: {xa: '#e8e4da', xb: '#2a2a2a', xc: '#c8261c'}, hp: 17, hpRpm: 8000, tq: 16.5, tqRpm: 6500, idle: 1350, red: 9000, fuel: 'carb',
  gears: [2.77, 1.94, 1.45, 1.17, 0.96], fd: 10.9, wet: 136, cda: 0.58, tank: 8.5, grip: 0.84, off: [0.95, 0.32],
  esl: 'thumper', starter: BIKE_START, eng: ['Honda CTX200 197cc', 33], engineCost: 700,
  engine: '197cc overhead-cam single, carbureted: about 17 hp at 8,000 rpm, 16.5 Nm at 6,500 rpm', note: 'Long travel, low gears and a rack at each end',
  blurb: 'The Bushlander: the Trail grown up. Clutch lock, guards on everything and two side stands, so it never falls the wrong way in the mud.',
  rider: {hat: '#e8e6e0', top: '#8a6a3a', legs: '#3f4a3a', hands: '#2a2a2a'}, travel: [0.16, 0.2],
  model: {wb: 1.36, seat: 0.823, r: [0.318, 0.34], tw: [0.052, 0.04], rake: 27, gc: 0.24, bar: {z: 1.1, hw: 0.44}, fork: 'gaiter', frame: 'cradle', tank: [-0.08, 0.36, 0.13, 0.76, 0.98], saddle: [-0.46, 0.0, 0.15, 0.11], eng: {k: 'single', h: 0.22, c: 'k'},
    pipe: 'mx4', canK: 'k', pk: 'k', ff: 'mx', rf: 'road', rfa: 180, chainCase: 'k', shock: 'mono', disc: 1, lamp: 'square', lampZ: 0.94, tail: [-1.02, 0.68], rack: [-1.02, -0.47, 0.2, 0.82], rackK: 'k', frack: [0.4, 0.68, 0.18, 1.03], skid: 'c', sidep: 'p', shroud: 'xc', guards: 'k', pegs: [-0.02, 0.35], lid: 'open', dash: 'one', mirrors: true, signals: true, badge: 'xa', zoom: 1.35}
});
