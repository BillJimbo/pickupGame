// The 1981 Honda CT250S Silk Road, sold in Japan: a 248cc four-valve single, 20 PS at 7,500 rpm and 2.0 kg-m at 6,000, a
// five-speed plus an extra-low first for walking pace, a solo seat and a long chrome carrier. 141 kg ready to ride. The
// primary drive (2.464) and final drive (3.642) are Honda's; the gears themselves are approximate.
defineBike('ct250', {
  short: 'Silk Road', year: 1981, name: 'Honda CT250S Silk Road', price: 4600, tier: 1, family: 'Honda CT series', gen: 'CT250S (1981)', maker: 'honda',
  paint: '#7a2420', cols: {xa: '#d9d4c4', xb: '#8d8f8c', xc: '#8d8f8c'}, hp: 20, hpRpm: 7500, tq: 19.6, tqRpm: 6000, idle: 1300, red: 9000, fuel: 'carb',
  gears: [4.6, 2.8, 1.85, 1.38, 1.12, 0.92], fd: 8.97, wet: 141, cda: 0.56, tank: 11, grip: 0.84, off: [0.9, 0.42], dims: {len: 2.14, wid: 0.815},
  esl: 'thumper', starter: BIKE_KICK, eng: ['Honda 248cc four-valve single', 38], engineCost: 700,
  engine: '248cc overhead-cam four-valve single, carbureted: 20 hp at 7,500 rpm, 19.6 Nm at 6,000 rpm', note: 'Six speeds, but first is a crawler for climbing goat tracks: pull away on the road in second',
  blurb: 'The Silk Road: a 250 built to carry one person and a tent a very long way, slowly. Only Japan got it, and only just.',
  rider: {hat: '#ded6c0', top: '#6a5a3c', legs: '#4a4a40', hands: '#5a3d24'},
  model: {wb: 1.39, seat: 0.775, r: [0.318, 0.318], tw: [0.046, 0.04], rake: 28, gc: 0.225, bar: {z: 1.08, hw: 0.407}, fork: 'tele', frame: 'cradle', tank: [-0.08, 0.38, 0.14, 0.76, 0.96], saddle: [-0.42, -0.02, 0.15, 0.1], eng: {k: 'single', h: 0.24},
    pipe: 'mx4', canK: 'c', ff: 'road', ffa: [30, 170], ffk: 'c', rf: 'road', rfk: 'c', shock: 'twin', lamp: 'round', lampZ: 0.92, tail: [-1.0, 0.64], rack: [-1.02, -0.45, 0.18, 0.77], skid: 'k', sidep: 'p', pegs: [-0.02, 0.33], lid: 'open', dash: 'two', mirrors: true, signals: true, badge: 'w', zoom: 1.35}
});
