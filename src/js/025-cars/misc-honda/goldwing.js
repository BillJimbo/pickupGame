// The Honda GL1800 Gold Wing (2001-17): an 1,832cc flat six, 118 hp at 5,500 rpm and 167 Nm at 4,000, a five-speed with
// overdrive, shaft drive and an electric reverse, 1.69 m between the axles and about 400 kg ready to ride.
defineBike('goldwing', {
  short: 'Gold Wing', year: 2006, years: [2001, 2010], name: 'Honda Gold Wing GL1800', price: 8800, tier: 1, family: 'Honda Gold Wing', gen: 'GL1800 (2001-17)', maker: 'honda',
  paint: '#6d1520', cols: {xa: '#c9a24a', xc: '#5a4a3c'}, hp: 118, hpRpm: 5500, tq: 167, tqRpm: 4000, idle: 700, red: 6000, cyl: 6, low: 0.8, rev: 3.0,
  gears: [2.375, 1.454, 1.068, 0.843, 0.685], fd: 4.0, gate: 'wing5', wet: 400, cda: 0.72, tank: 25, grip: 0.9, cgH: 0.5, front: 0.48, dims: {len: 2.635},
  esl: 'wing6', starter: {hz: 75, chug: 9, depth: 0.2, whine: 2700, whineLv: 0.08, time: 0.5, flare: 1.3}, sound: 'v6', eng: ['Honda 1832cc flat six', 118], engineCost: 5000, def: {safety: 'abs'},
  engine: '1,832cc flat six, fuel injected: 118 hp at 5,500 rpm, 167 Nm at 4,000 rpm', note: 'Five-speed, shaft drive and a reverse gear. Top gear is an overdrive',
  blurb: 'A Gold Wing: a flat six, a sofa and a stereo. It weighs as much as three dirt bikes and will cross a state on a tank.',
  rider: {hat: '#d8d8d4', top: '#1f2a3c', legs: '#2c3442', hands: '#1b1b1c'},
  model: {wb: 1.69, seat: 0.74, r: [0.33, 0.325], tw: [0.09, 0.065], rake: 29, gc: 0.125, bar: {z: 1.02, hw: 0.4, u: 0.12}, fork: 'tele', frame: 'spar', tank: [-0.12, 0.3, 0.2, 0.72, 0.9], saddle: [-0.36, -0.08, 0.2, 0.12], sit: -0.2, sk: 'xc', eng: {k: 'flat6', u: 0.12}, cast: true, hub: '#b9bab6',
    pipe: 'pair', pz: 0.18, pl: 0.32, ff: 'road', ffa: [30, 185], rf: 'none', shock: 'mono', shaft: true, disc: 2, discR: 0.148, rdisc: true, fair: 'tour', lamp: 'fairing', tail: [-1.2, 0.5], pegs: [0.12, 0.31], lid: 'open', dash: 'sport', gauge: {u: 0.42, z: 1.05, fixed: true}, signals: false, zoom: 1.2,
    extra: [['xc', -0.82, -0.36, -0.19, 0.19, 0.7, 0.82]]}
});
