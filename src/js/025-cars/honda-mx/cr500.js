// The 1991 Honda CR500R: 491cc of two-stroke in a motocross frame, about 58 hp at 6,000 rpm and 84 Nm, 101 kg dry. The
// open class died because nobody could hold on to these.
defineBike('cr500', {
  short: 'CR500R', year: 1991, years: [1989, 2001], name: 'Honda CR500R', price: 7800, tier: 1, family: 'Honda motocross', gen: 'CR500R (1984-2001)', maker: 'honda', dirt: true,
  paint: '#d3121a', cols: {xa: '#ececea', xb: '#1a1b1c', xc: '#2f4f9a'}, hp: 58, hpRpm: 6000, tq: 78, tqRpm: 5200, idle: 1300, red: 7000, fuel: 'carb', low: 0.5,
  gears: [1.75, 1.389, 1.15, 0.96, 0.808], fd: 7.7, wet: 110, cda: 0.62, tank: 9, grip: 0.88, off: [1.0, 0.24], travel: [0.26, 0.3], dims: {len: 2.18, wid: 0.825},
  esl: 'cr250', sound: 'cr250', starter: BIKE_KICK, eng: ['Honda 491cc two-stroke', 32], engineCost: 2600, whSave: 0.45, swapInto: ['cr250'],
  engine: '491cc two-stroke single, liquid-cooled: 58 hp at 6,000 rpm, 78 Nm at 5,200 rpm', note: 'Five gears and only needs two. Lifts the front in any of them',
  blurb: 'A CR500R. Ask anyone who raced one about the first time they opened it up. They will look at the horizon for a while.',
  rider: {hat: '#ececea', top: '#d3121a', legs: '#2f4f9a', hands: '#161616'},
  model: {wb: 1.49, seat: 0.95, r: [0.332, 0.345], tw: [0.056, 0.042], rake: 27, gc: 0.33, bar: {z: 1.23, hw: 0.41}, fork: 'usd', forkCol: 'c', frame: 'cradle', fk: 'p', tank: [0.0, 0.34, 0.12, 0.8, 0.99], saddle: [-0.68, 0.08, 0.1, 0.08], sk: 'xc', sit: -0.16, eng: {k: 'single', h: 0.22, wet: true, rad: 0.15, barrel: 'c'}, hub: '#c9a24a',
    pipe: 'chamber', pk: 'k', ff: 'mx', rf: 'mx', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'p', pegs: [-0.06, 0.41], lid: 'mx', dash: 'none', zoom: 1.35}
});
