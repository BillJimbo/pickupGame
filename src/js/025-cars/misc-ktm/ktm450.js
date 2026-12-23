// The 2019 KTM 450 SX-F: a single-cam 449cc four-stroke, about 60 hp, a steel frame where everyone else uses aluminum, an
// electric starter and 106 kg wet.
defineBike('ktm450', {
  short: '450 SX-F', year: 2019, years: [2019, 2022], name: 'KTM 450 SX-F', price: 5900, tier: 1, family: 'KTM SX-F', gen: '450 SX-F (2019-22)', maker: 'ktm', dirt: true,
  paint: '#ee6a12', cols: {xa: '#ececea', xb: '#1a1b1c', xc: '#ececea'}, hp: 60, hpRpm: 9500, tq: 51, tqRpm: 7200, idle: 1900, red: 11500, low: 0.66,
  gears: [2.0, 1.611, 1.316, 1.095, 0.957], fd: 9.1, wet: 106, cda: 0.62, tank: 7, grip: 0.9, off: [1.0, 0.24], travel: [0.26, 0.3],
  esl: 'mx4', starter: BIKE_START, eng: ['KTM 449cc four-stroke single', 28], engineCost: 2900, whSave: 0.5,
  engine: '449cc four-stroke single, fuel injected: 60 hp at 9,500 rpm, 51 Nm at 7,200 rpm', note: 'Five-speed. The most power on the gate, and it will use it to throw you off',
  blurb: 'A 450 SX-F in the only color they own. Ready to race, says the sticker, and it means you had better be.',
  rider: {hat: '#ee6a12', top: '#1f2022', legs: '#ee6a12', hands: '#161616'},
  model: {wb: 1.485, seat: 0.95, r: [0.332, 0.345], tw: [0.054, 0.042], rake: 26.1, gc: 0.36, bar: {z: 1.24, hw: 0.41}, fork: 'usd', forkCol: 'k', frame: 'cradle', fk: 'p', tank: [0.02, 0.33, 0.12, 0.8, 0.98], tk: 'xa', saddle: [-0.66, 0.12, 0.1, 0.08], sit: -0.16, eng: {k: 'single', h: 0.25, wet: true, rad: 0.15, c: 'k'}, hub: '#1c1c1d',
    pipe: 'mx4', ff: 'mx', rf: 'mx', rfk: 'xa', plates: 'xa', shock: 'mono', shroud: 'p', disc: 1, rdisc: true, lamp: 'none', pad: 'p', skid: 'k', pegs: [-0.06, 0.42], lid: 'mx', dash: 'none', zoom: 1.35}
});
