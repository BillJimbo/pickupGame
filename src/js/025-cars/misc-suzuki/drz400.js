// The 2000 Suzuki DR-Z400S: a 398cc liquid-cooled single, 39 hp at 8,500 rpm and 39 Nm at 6,500, a five-speed, long legs and
// a license plate. 146 kg wet.
defineBike('drz400', {
  short: 'DR-Z400S', year: 2002, years: [2000, 2020], name: 'Suzuki DR-Z400S', price: 3300, tier: 1, family: 'Suzuki DR-Z', gen: 'DR-Z400S (2000-)', maker: 'suzuki', dirt: true,
  paint: '#e3c41c', cols: {xa: '#2350b8', xb: '#8d8f8c', xc: '#e3c41c'}, hp: 39, hpRpm: 8500, tq: 39, tqRpm: 6500, idle: 1500, red: 9800, fuel: 'carb', low: 0.68,
  gears: [2.285, 1.733, 1.375, 1.09, 0.863], fd: 8.68, wet: 146, cda: 0.58, tank: 10, grip: 0.92, off: [0.96, 0.3], travel: [0.24, 0.27], dims: {len: 2.31, wid: 0.875}, whSave: 0.75,
  esl: 'thumper', starter: BIKE_START, eng: ['Suzuki 398cc single', 40], engineCost: 1500,
  engine: '398cc double-overhead-cam single, carbureted: 39 hp at 8,500 rpm, 39 Nm at 6,500 rpm', note: 'Five-speed. Ride it to the track, ride it at the track, ride it home',
  blurb: 'A DR-Z400: a dirt bike that passed its driving test. Unchanged for twenty years because nobody could think of anything.',
  rider: {hat: '#e3c41c', top: '#2a3f7a', legs: '#2c2e33', hands: '#161616'},
  model: {wb: 1.485, seat: 0.935, r: [0.325, 0.345], tw: [0.058, 0.042], rake: 27.5, gc: 0.3, bar: {z: 1.22, hw: 0.42}, fork: 'tele', frame: 'cradle', fk: 'k', tank: [-0.02, 0.36, 0.14, 0.82, 1.02], saddle: [-0.66, 0.06, 0.12, 0.09], sit: -0.18, eng: {k: 'single', h: 0.26, wet: true, rad: 0.15, c: 'k'}, hub: '#a8a9a4',
    pipe: 'mx4', ff: 'mx', rf: 'mx', plates: null, shock: 'mono', shroud: 'xa', disc: 1, rdisc: true, sidep: 'p', lamp: 'square', lampZ: 1.04, tail: [-1.18, 0.88], skid: 'k', pegs: [-0.08, 0.41], lid: 'mx', dash: 'lcd', mirrors: true, signals: true, zoom: 1.3,
    extra: [['p', -1.2, -1.02, -0.07, 0.07, 0.93, 0.955]]}   // (the long rear fender that carries its lamp and plate)
});
