// The 2019 BMW R 1250 GS: a 1,254cc boxer twin with shifting cams, 134 hp at 7,750 rpm and 143 Nm at 6,250, a six-speed,
// shaft drive, a beak, and a 20-liter tank. 249 kg wet and it goes anywhere.
defineBike('r1250gs', {
  short: 'R 1250 GS', year: 2019, years: [2019, 2023], name: 'BMW R 1250 GS', price: 13500, tier: 2, family: 'BMW GS', gen: 'R 1250 GS (2019-23)', maker: 'bmw',
  paint: '#2b57a6', cols: {xa: '#ececea', xb: '#c9a24a', xc: '#b5232a'}, hp: 134, hpRpm: 7750, tq: 143, tqRpm: 6250, idle: 1050, red: 9000, cyl: 2, low: 0.78,
  gears: [2.438, 1.714, 1.296, 1.059, 0.943, 0.848], fd: 4.8, wet: 249, cda: 0.56, tank: 20, grip: 1.05, off: [0.88, 0.5], travel: [0.19, 0.2], cgH: 0.55, dims: {len: 2.207, wid: 0.952}, def: {safety: 'abs tcs'}, whSave: 0.95,
  esl: 'bmwbox', starter: BIKE_START, eng: ['BMW 1254cc boxer', 88], engineCost: 5500,
  engine: '1,254cc boxer twin with variable valve timing: 134 hp at 7,750 rpm, 143 Nm at 6,250 rpm', note: 'Six-speed, shaft drive, ABS and traction control. The cylinders make good hand warmers',
  blurb: 'The big GS: built to cross the Sahara, bought to cross town for coffee. It is genuinely good at both.',
  rider: {hat: '#ececea', top: '#5a5e58', legs: '#4c5048', hands: '#1b1b1c'},
  model: {wb: 1.514, seat: 0.85, r: [0.325, 0.335], tw: [0.085, 0.06], rake: 25.7, gc: 0.2, bar: {z: 1.17, hw: 0.44}, fork: 'usd', forkCol: 'k', frame: 'trellis', fk: 'k', tank: [-0.08, 0.38, 0.19, 0.84, 1.08], saddle: [-0.4, -0.04, 0.16, 0.09], step: [0.03, 0.28], sit: -0.22, eng: {k: 'boxer', u: 0.08}, hub: '#c9a24a',
    pipe: 'sport', canZ: 0.58, ff: 'road', ffk: 'k', ffa: [55, 150], rf: 'tail', rfk: 'xa', shock: 'mono', shockK: 'k', shaft: true, disc: 2, discR: 0.152, rdisc: true, fair: 'beak', lamp: 'fairing', tail: [-1.0, 0.88], rack: [-0.98, -0.7, 0.14, 0.93], rackK: 'k', skid: 'c', guards: 'xa', pegs: [-0.12, 0.38], lid: 'mx', dash: 'tft', mirrors: true, signals: false, zoom: 1.3}
});
