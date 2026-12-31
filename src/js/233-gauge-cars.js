/* ---------- each car's gauges ---------- */
// One-off layouts, for clusters like no other (the rest are GC_LAY in 232)
Object.assign(GC_LAY, {
  // just the two big dials and a fuel gauge: the other gauges are in the center stack
  duo: c => { const a = (c.tl ? 1 : -1) * 0.76; return [gcD('speed', a, 0, 0.48), gcD('tach', -a, 0, 0.48), gcD(c.g1 || 'fuel', 0, 0.14, 0.2), gcGear(0, -0.24, 0.18), gcLamps(-0.24, -0.42, 1, 0.055)]; },
  // a dial of small gauges beside the speedometer (1968 Corolla)
  duoC: c => [{t: 'pod', x: -0.72, y: 0, r: 0.47}, gcD('temp', -0.92, -0.08, 0.19, {bare: 1}), gcD('fuel', -0.52, -0.08, 0.19, {bare: 1}), gcD('oil', -0.72, 0.24, 0.16, {bare: 1}), gcD('speed', 0.72, 0, 0.47), gcGear(0, -0.3, 0.17), gcLamps(0, -0.14)],
  // the first Miata: oil pressure up in the middle, fuel and temperature low at the ends
  miata: c => [gcD('tach', -0.52, 0.02, 0.44), gcD('speed', 0.52, 0.02, 0.44), gcD('oil', 0, -0.29, 0.17), gcD('temp', -1.18, 0.2, 0.2), gcD('fuel', 1.18, 0.2, 0.2), gcGear(-1.16, -0.18, 0.16), gcLamps(1.16, -0.2, 1, 0.065)],
  // four little windows in two stacks either side of the dials (1980s and 90s Toyota trucks, the BRAT)
  boxes4: c => { const a = c.tl ? 0.47 : -0.47; return [gcD('speed', a, 0, 0.44), gcD('tach', -a, 0, 0.44), gcBar('oil', -1.17, -0.2, 0.4, 0.26), gcBar('volt', -1.17, 0.13, 0.4, 0.26), gcBar('fuel', 1.17, -0.2, 0.4, 0.26), gcBar('temp', 1.17, 0.13, 0.4, 0.26), gcGear(0, -0.4, 0.13), gcLamps(-1.17, 0.36, 2, 0.055)]; },
  // square dials with a pair of gauges down each side (the 1984-88 Toyota SR5 trucks)
  cols: c => { const a = c.tl ? 0.5 : -0.5; return [gcD('speed', a, 0, 0.42, {sq: 1}), gcD('tach', -a, 0, 0.42, {sq: 1}), gcD('oil', -1.14, -0.2, 0.2, {bare: 1}), gcD('temp', -1.14, 0.22, 0.2, {bare: 1}), gcD('volt', 1.14, -0.2, 0.2, {bare: 1}), gcD('fuel', 1.14, 0.22, 0.2, {bare: 1}), gcGear(0, 0.34, 0.12), gcLamps(0, -0.4, 1, 0.05)]; },
  // the Grand National: a wide strip speedometer over fuel, a lit tachometer, boost and temperature
  gn: c => [{t: 'strip', k: 'speed', x: 0, y: -0.22, w: 2.3, h: 0.42, bow: 0.05, slide: 1}, gcBar('fuel', -0.9, 0.15, 0.46, 0.2), gcBar('boost', 0.36, 0.15, 0.46, 0.2), gcBar('temp', 0.9, 0.15, 0.46, 0.2), {t: 'strip', k: 'tach', x: -0.28, y: 0.17, w: 0.66, h: 0.24, bow: 0, fill: 1}, gcGear(-1.27, 0.14, 0.17), gcLamps(1.3, 0.12)],
  // the police Caprice: a certified digital speedometer between four gauges
  cop: c => [{t: 'lcd', x: 0, y: -0.07, w: 1.24, h: 0.56, c: '#0c2420'}, gcNum(-0.1, -0.09, 0.44, {on: '#7ff0c8'}), gcD('volt', -0.98, -0.23, 0.2, {sq: 1}), gcD('oil', -0.98, 0.22, 0.2, {sq: 1}), gcD('temp', 0.98, -0.23, 0.2, {sq: 1}), gcD('fuel', 0.98, 0.22, 0.2, {sq: 1}), gcOdo(0, 0.31, 0.09, {}), gcGear(0.44, 0.33, 0.17), gcLamps(-0.44, 0.27, 1, 0.065)],
  // the DeLorean: four square panels, volts and temperature, speed, revs, oil and fuel
  dmc: c => [{t: 'pod', x: -1.17, y: 0, r: 0.3, sq: 1}, gcD('volt', -1.17, -0.13, 0.16, {bare: 1}), gcD('temp', -1.17, 0.16, 0.16, {bare: 1}), gcD('speed', -0.43, 0, 0.42, {sq: 1}), gcD('tach', 0.43, 0, 0.42, {sq: 1}), {t: 'pod', x: 1.17, y: 0, r: 0.3, sq: 1}, gcD('oil', 1.17, -0.13, 0.16, {bare: 1}), gcD('fuel', 1.17, 0.16, 0.16, {bare: 1}), gcGear(-1.17, 0.4, 0.12), gcLamps(1.17, 0.39, 2, 0.055)],
  // a round speedometer between little windows (1950 Power Wagon)
  pw: c => [gcD('speed', 0, 0, 0.48), gcBar('amp', -0.92, -0.14, 0.62, 0.24), gcBar('oil', -0.92, 0.17, 0.62, 0.24), gcBar('fuel', 0.92, -0.14, 0.62, 0.24), gcBar('temp', 0.92, 0.17, 0.62, 0.24), gcGear(-0.56, -0.38, 0.14), gcLamps(0.6, -0.42)],
  // 1967-72 Chevrolet trucks: big dials at the ends, a small one between and four along the bottom
  c10: c => [gcD('speed', -0.92, -0.02, 0.45), gcD('tach', 0.92, -0.02, 0.45), gcD('volt', 0, -0.26, 0.2), gcD('temp', -0.33, 0.2, 0.17), gcD('oil', 0, 0.22, 0.17), gcD('fuel', 0.33, 0.2, 0.17), gcGear(-0.36, -0.26, 0.15), gcLamps(0.37, -0.3)],
  // the Syclone: a pod of four, the speedometer, and the tachometer with the boost gauge in it
  syc: c => [{t: 'pod', x: -0.9, y: 0.04, r: 0.42}, gcD('fuel', -1.07, -0.12, 0.145, {bare: 1}), gcD('temp', -0.73, -0.12, 0.145, {bare: 1}), gcD('oil', -1.07, 0.21, 0.145, {bare: 1}), gcD('volt', -0.73, 0.21, 0.145, {bare: 1}), gcD('speed', 0, -0.02, 0.46), gcD('tach', 0.9, 0.04, 0.42, {a0: -120, a1: 90, unitY: -0.33}), gcD('boost', 0.96, 0.27, 0.14, {bare: 1}), gcGear(-0.48, -0.4, 0.12), gcLamps(0.48, -0.42, 1, 0.055)],
  // the Countach's scattered dials
  count: c => [gcD('speed', -0.95, 0, 0.46), gcD('oilt', -0.27, -0.2, 0.18), gcD('oil', -0.27, 0.23, 0.18), gcD('tach', 0.42, 0, 0.46), gcD('temp', 1.13, -0.21, 0.19), gcD('fuel', 1.16, 0.22, 0.19), gcGear(-0.02, -0.41, 0.11), gcLamps(0.0, 0.42, 1, 0.055)],
  // the Integrale: five small dials in two rows between the big ones
  lancia: c => [gcD('speed', -0.98, 0, 0.43), gcD('tach', 0.98, 0, 0.43), gcD('boost', -0.19, -0.23, 0.17), gcD('oilt', 0.19, -0.23, 0.17), gcD('oil', -0.37, 0.18, 0.17), gcD('temp', 0, 0.2, 0.17), gcD('fuel', 0.37, 0.18, 0.17), gcGear(-0.48, -0.36, 0.13), gcLamps(0.48, -0.4, 1, 0.055)],
  // the Defender: a big speedometer and a row of three
  def: c => [gcD('speed', -0.88, 0, 0.47), gcD('fuel', -0.1, -0.12, 0.24), gcD('temp', 0.45, -0.12, 0.24), gcD('clock', 1.0, -0.12, 0.24), gcGear(-0.33, -0.38, 0.14), gcLamps(0.42, 0.22, 3)],
  // the Volvo 240: a square speedometer, a smaller tachometer, and upright gauges at the end
  volvo: c => [gcD('speed', -0.86, 0, 0.45, {sq: 1}), gcD('tach', 0.08, 0.06, 0.36), gcBar('temp', 0.95, -0.26, 0.72, 0.2), gcBar('fuel', 0.95, 0.0, 0.72, 0.2), gcBar('volt', 0.95, 0.26, 0.72, 0.2), gcGear(-0.3, -0.36, 0.14), gcLamps(0.42, -0.4, 1, 0.06)],
  // the New Beetle: one big speedometer with the tachometer and fuel gauge inside it
  newb: c => [gcD('speed', 0, 0, 0.5, {a0: -104, a1: 104, odoY: -0.27, unitY: -0.43}), gcD('tach', -0.165, 0.285, 0.155, {a0: -110, a1: 110, nou: 1}), gcD('fuel', 0.165, 0.285, 0.14), gcGear(0.72, -0.2, 0.18), gcLamps(-0.72, -0.24)],
  // the RX-8: a big tachometer with the speed in digits inside it
  rx8: c => [{t: 'pod', x: -0.93, y: 0.05, r: 0.4}, gcD('oil', -0.93, -0.12, 0.2, {bare: 1}), gcD('temp', -0.93, 0.23, 0.2, {bare: 1}), {t: 'pod', x: 0.93, y: 0.05, r: 0.4}, gcD('fuel', 0.93, -0.08, 0.24, {bare: 1}), gcOdo(0.93, 0.24, 0.09, {lcd: '#ff9a8a', b: '#1a0808'}), gcD('tach', 0, 0, 0.49, {a0: -120, a1: 105, unitY: -0.33}), gcNum(0.14, 0.26, 0.2, {on: '#ff8a7a'}), gcGear(-0.53, -0.4, 0.12), gcLamps(0.53, -0.42, 1, 0.055)],
  // the Mustang II: a pair of big squares, small ones between
  sq2: c => [gcD(c.tl ? 'tach' : 'speed', -0.82, 0, 0.45, {sq: 1}), gcD(c.tl ? 'speed' : 'tach', 0.82, 0, 0.45, {sq: 1}), {t: 'pod', x: 0, y: 0, r: 0.33, sq: 1}, gcD('temp', 0, -0.14, 0.18, {bare: 1}), gcD('fuel', 0, 0.18, 0.18, {bare: 1}), gcGear(0, -0.41, 0.12), gcLamps(0, 0.42, 3, 0.055)]
});
// Each car's line over what its year and make would give it. l: layout, s: style, mph: the speedometer's last number, step:
// between numbers (else 10, or 20 past 140), five: numbered 5, 15, 25... (as many American ones were), hi55: 55 in orange (the
// law from 1979), over: how far past the last number the needle can go, tl: tachometer on the left, noTach: none (it gets one
// on the dash), rpm: the tachometer's last number in thousands, r100: marked in hundreds, sq: square faces, g1 / g2 / row /
// win / in / sm: which small gauges, st: changes to the style, sp / ta: changes to the speedometer / the tachometer.
// "photo" marks the ones laid out from pictures of the real cluster; the others share a style by maker and age.
const GC_CARS = {
  // Toyota
  pickup: {l: 'boxes4', s: 'toy90', mph: 110, tl: 1},   // photo
  billtruck: {l: 'boxes4', s: 'toy90', mph: 100, st: {need: '#ffd24a', ink: '#e4dfcc', night: '#b8d88a'}},
  pickup4x4: {l: 'cols', s: 'toy80', mph: 110, tl: 1},   // photo
  runner86: {l: 'cols', s: 'toy80', mph: 100, tl: 1, st: {need: '#ffd24a'}},
  hilux86: {l: 'cols', s: 'toy80', mph: 120, tl: 1, st: {rk: 'line', ink: '#dfe8ee'}},
  celica: {l: 't180', s: 'toy90', mph: 140, st: {face: '#0b0c0e', ring: '#26282d', need: '#ff6a1a'}},
  alltrac91: {l: 't180', s: 'toy90', mph: 160, st: {face: '#0b0c0e', ring: '#26282d', need: '#ff4a1a'}},
  ae86: {l: 'twin4', s: 'toy80', mph: 140, tl: 1, sq: 0},   // photo
  mr291: {l: 'twin4', s: 'toy90', mph: 160, tl: 1, g1: 'boost', st: {ring: '#2f3136', night: '#ffb45a'}},   // photo
  supra3: {l: 'left4', s: 'toy80', mph: 160, tl: 1, st: {night: '#ffa04a', ring: '#2a2c30'}},   // photo
  supra4: {l: 'trio', s: 'sup4', mph: 180, c: 'tach', sr: 0.42},   // photo
  jzx100: {l: 'left2', s: 'toy90', mph: 160, tl: 1, st: {night: '#ff7a3a', ink: '#f6e8dc', ring: '#6a6e74'}},   // photo
  gr86: {l: 'scrRound', s: 'scrGR', mph: 160},   // photo
  grcorolla23: {l: 'scrRound', s: 'scrGR', mph: 180, st: {ring: '#d8dadc', need: '#f2f4f4', panel: {k: 'screen', c: '#0b0d10'}}},   // photo
  corolla68: {l: 'duoC', s: 'jp60', mph: 100, noTach: 1},   // photo
  corolla72: {l: 'duo', s: 'jp70', mph: 120, st: {ring: '#c4c6c8'}},
  corolla77: {l: 'two4', s: 'jp70', mph: 110, st: {panel: {k: 'wood', c: '#5a3a20'}}},   // photo
  corolla81: {l: 'twin4', s: 'toy80', mph: 85, sq: 1},
  corolla85: {l: 'one', s: 'toy80', mph: 85, sm: ['temp', 'fuel'], noTach: 1},
  corolla90: {l: 'twin', s: 'toy90', mph: 140, tl: 1},
  corolla95: {l: 'twinV', s: 'toy90', mph: 120, st: {night: '#8ff0c0'}},
  corolla00: {l: 'one', s: 'toy90', mph: 120, sm: ['temp', 'fuel'], noTach: 1, st: {ring: '#3a3d42'}},
  corolla05: {l: 'twin', s: 'toy00', mph: 140, tl: 1, st: {ring: '#c4502a', night: '#ff6a4a', need: '#ff3a1a'}},
  corolla10: {l: 'right2', s: 'toy00', mph: 140, tl: 1},
  corolla16: {l: 'scrMid', s: 'opti', mph: 140, tl: 1, st: {night: '#7fb8ff', ring: '#3f6f9f'}, scol: '#7fb8ff'},
  corolla20: {l: 'scrRound', s: 'scr', mph: 160, st: {ring: '#3f6f9f'}},
  runner92: {l: 'twin4', s: 'toy90', mph: 110, tl: 1},
  runner99: {l: 'twin', s: 'toy90', mph: 110, tl: 1, st: {need: '#ffd24a', night: '#ffb45a'}},
  runner06: {l: 'trio', s: 'toy00', mph: 120, c: 'speed', st: {core: '#6a4a2a', ring: '#a4a8ac', night: '#ff8a3a'}},   // photo
  runner14: {l: 'trio', s: 'opti', mph: 120, c: 'speed', st: {ring: '#c4c8cc'}},
  runner25: {l: 'scrRound', s: 'scr', mph: 120, st: {need: '#ff8a2a', ring: '#8a5a2a'}},
  tacoma98: {l: 'twin', s: 'toy90', mph: 120, tl: 1, st: {need: '#ffd24a', rk: 'line'}},   // photo
  tacoma09: {l: 'trio', s: 'toy00', mph: 120, c: 'speed'},
  tacoma18: {l: 'scrMid', s: 'toy00', mph: 120, tl: 1, scol: '#ff9a4a'},
  tacoma24: {l: 'scrArc', s: 'scr', mph: 120, st: {need: '#ff8a2a', ring: '#8a5a2a'}},
  t100: {l: 'twin4', s: 'toy90', mph: 110, tl: 1, st: {need: '#ffd24a', rk: 'line'}},
  tundra03: {l: 'trio', s: 'toy90', mph: 120, c: 'speed', st: {ring: '#3a3d42', night: '#ffa85a'}},
  tundra10: {l: 'scrMid', s: 'opti', mph: 120, tl: 1, st: {night: '#ffa04a'}, scol: '#ffa04a'},
  tundra22: {l: 'scrTwin', s: 'scr', mph: 120, tl: 1},   // photo
  hilux69: {l: 'one', s: 'jp60', mph: 90, sm: ['temp', 'fuel'], sq: 1, noTach: 1, st: {core: null}},
  hilux75: {l: 'right2', s: 'jp70', mph: 100},
  hilux81: {l: 'sq2', s: 'toy80', mph: 85, hi55: 1},
  lc25: {l: 'one', s: 'jp60', mph: 80, in: ['fuel', 'temp'], noTach: 1, st: {panel: null}},
  lc40: {l: 'half', s: 'lcOld', mph: 100, win: ['oil', 'fuel', 'temp', 'amp'], noTach: 1},   // photo
  lc55: {l: 'strip', s: 'lcOld', mph: 100, win: ['oil', 'fuel', 'temp', 'amp'], slide: 1, noTach: 1},
  lc60: {l: 'trio', s: 'toy80', mph: 110, c: 'speed', sr: 0.36, st: {ink: '#dfe8f4', ring: '#3a4048'}},   // photo
  lc70: {l: 'right2', s: 'toy90', mph: 110, kph: 180, tl: 1},
  lc80: {l: 'twin4', s: 'toy90', mph: 120, tl: 1, st: {need: '#ffb82a', night: '#ffc06a'}},   // photo
  lc100: {l: 'twin4', s: 'opti', mph: 130, tl: 1},
  lc200: {l: 'scrMid', s: 'opti', mph: 140, tl: 1, st: {ring: '#c4c8cc'}},
  lc250: {l: 'scrTwin', s: 'scr', mph: 120, tl: 1, st: {need: '#e8f2ff', ring: '#5a6470'}},
  lc300: {l: 'scrRound', s: 'scr', mph: 140, st: {need: '#f0c878', ring: '#8a7448', ink: '#f6efe0'}},
  // Honda and Acura
  civic88: {l: 'twinV', s: 'honda80', mph: 140, tl: 1},   // photo
  crv97: {l: 'twin', s: 'honda80', mph: 120, tl: 1},
  crv03: {l: 'twin', s: 'crv', mph: 140, tl: 1},   // photo
  crv07: {l: 'scrMid', s: 'crv', mph: 140, tl: 1, scol: '#8fb4ff', st: {ring: '#6f7fe0'}},   // photo
  odyssey10: {l: 'trio', s: 'crv', mph: 160, c: 'speed', st: {ring: '#3f62d0', ringW: 0.06}},   // photo
  integra97: {l: 'twin', s: 'typeR', mph: 160, tl: 1},   // photo
  nsx91: {l: 'left2', s: 'acura', mph: 180, tl: 1, st: {need: '#ff5a1a'}},   // photo
  s2000: {l: 's2k', s: 'acura', mph: 160},   // photo
  // Mazda, Mitsubishi, Nissan, Subaru
  miata90: {l: 'miata', s: 'miata', mph: 140},   // photo
  fc88: {l: 'left4', s: 'maz80', mph: 160, tl: 1},   // photo
  fd93: {l: 'left3', s: 'fd', mph: 180},   // photo
  rx8: {l: 'rx8', s: 'rx8', mph: 160},   // photo
  evo6: {l: 'right2', s: 'evo', mph: 180, tl: 1},   // photo
  s13: {l: 'twin', s: 'nis80', mph: 160, g1: 'fuel', g2: 'temp'},   // photo
  z3290: {l: 'twin', s: 'nisZ', mph: 160, g1: 'temp', g2: 'fuel', st: {ring: '#26262a', rk: 'band'}},   // photo
  r32: {l: 'twin4', s: 'gtr', mph: 200, kph: 320, g1: 'boost', g2: 'volt'},   // photo (the Nismo dial: the home market's stopped at 180 km/h)
  r34: {l: 'twin', s: 'r34', mph: 180, kph: 300, tl: 1, st: {panel: {k: 'brushed', c: '#74787c'}}},   // photo
  silvia15: {l: 'trio', s: 's15', mph: 160, c: 'tach', sr: 0.4},   // photo
  z33: {l: 'trio', s: 'z33', mph: 160, c: 'tach', flip: 1, sr: 0.4},   // photo
  brat85: {l: 'boxes4', s: 'sub80', mph: 85},   // photo
  justy90: {l: 'twinV', s: 'cheap', mph: 110},
  wrx99: {l: 'twin', s: 'wrx', mph: 160},   // photo
  wrc99: {l: 'scrBar', s: 'scrGR', mph: 160},
  wrx16: {l: 'scrMid', s: 'subNew', mph: 160, tl: 1, scol: '#ff6a5a'},   // photo
  svx92: {l: 'twin4', s: 'subRed', mph: 160, tl: 1},   // photo
  forester11: {l: 'trio', s: 'subNew', mph: 140, c: 'speed', st: {night: '#e8f0ff', rk: 'band'}},
  // Volkswagen, BMW, Porsche, Audi, Mercedes
  beetle67: {l: 'one', s: 'vwOld', mph: 90, noTach: 1, sp: {a0: -122, a1: 122}},   // photo
  beetle99: {l: 'newb', s: 'vwBlue', mph: 160, st: {core: null, ring: '#7a7f86', dual: null}},   // photo
  beetle13: {l: 'trio', s: 'vwNew', mph: 160, c: 'speed'},
  gti84: {l: 'twinV', s: 'vw80', mph: 120, st: {ring: '#a8241c', ringW: 0.025}},
  cabrio90: {l: 'twinV', s: 'vw80', mph: 120, sq: 1},
  rabbit83: {l: 'sq2', s: 'vw80', mph: 85},
  rabbitpu: {l: 'duoC', s: 'vw80', mph: 85, noTach: 1},
  cabrio01: {l: 'vw3', s: 'vw90', mph: 140, step: 20},
  greta: {l: 'vw3', s: 'vw90', mph: 140, step: 20, st: {need: '#5fd06a', nneed: '#6fe07a'}},
  e30m3: {l: 'twin', s: 'bmw80', mph: 160},   // photo
  e36m3: {l: 'twin', s: 'bmw90', mph: 160},   // photo
  e46m3: {l: 'twin', s: 'bmwM', mph: 180},   // photo
  e39m5: {l: 'twin', s: 'bmw90', mph: 180, st: {ring: '#c9cdd1', ringW: 0.06, night: '#ff9a4a', face: '#121214'}},   // photo
  c964: {l: 'five911', s: 'por', mph: 180},   // photo
  p944t: {l: 'twin4', s: 'p944', mph: 180},   // photo
  quattro83: {l: 'sq2', s: 'audi', mph: 160},   // photo
  merc190e: {l: 'trio', s: 'merc', mph: 160, c: 'speed', flip: 1, sr: 0.41},   // photo
  // Italy, Britain, Sweden
  gtv1750: {l: 'duo', s: 'alfa', mph: 140, sp: {a0: -165, a1: 122, odoY: 0.4, unitY: -0.33}, ta: {a0: -165, a1: 122, unitY: -0.33}},   // photo
  integrale92: {l: 'lancia', s: 'lancia', mph: 160},   // photo
  fiat500: {l: 'half', s: 'fiat', mph: 80, win: ['fuel', 'oil'], noTach: 1},   // photo
  f355: {l: 'twinV', s: 'ferW', mph: 200},   // photo
  f40: {l: 'twin', s: 'ferF', mph: 220, g1: 'oil', g2: 'fuel'},   // photo
  testarossa85: {l: 'twinV', s: 'ferO', mph: 200, st: {panel: {k: 'flat', c: '#1e1f22'}}},   // photo
  countach85: {l: 'count', s: 'lambo', mph: 200, st: {panel: {k: 'brushed', c: '#8f8878'}}},   // photo
  diablo91: {l: 'mid4', s: 'lamboY', mph: 220},   // photo
  defender90: {l: 'def', s: 'smiths', mph: 100, noTach: 1},   // photo
  volvo242t: {l: 'volvo', s: 'volvo', mph: 120},   // photo
  // Chevrolet, GMC, Geo
  vette1: {l: 'arch', s: 'corv60', mph: 160, step: 10},   // photo
  vette2: {l: 'twin4', s: 'corv60', mph: 160},   // photo
  vette3: {l: 'duo', s: 'corv70', mph: 160},   // photo
  vette4: {l: 'c4', s: 'c4', mph: 180},   // photo
  vette5: {l: 'twin4', s: 'corvNew', mph: 200, tl: 1},   // photo
  vette6: {l: 'twin4', s: 'c6', mph: 200, tl: 1},   // photo
  vette7: {l: 'trio', s: 'us10', mph: 200, c: 'tach', ta: {digit: 1, r0: 0.6}, st: {ring: '#3a3d42', rk: 'band', yel: '#f0b020'}},   // photo
  vette8: {l: 'scrRound', s: 'scrRed', mph: 200},   // photo
  camaro69: {l: 'duo', s: 'us60', mph: 120, sq: 1, st: {rk: 'band', night: '#8fe6a8', ring: '#8a8e92'}},   // photo
  camaro86: {l: 'arch3', s: 'us80', mph: 145, five: 1, step: 10, st: {rk: 'hatch', night: '#ffb45a'}},   // photo
  chevelle70: {l: 'twin4', s: 'us70', mph: 120, st: {ring: '#b4b6b8', night: '#8fe6a8'}},   // photo
  caprice66: {l: 'strip', s: 'us60', mph: 120, noTach: 1, win: ['fuel', 'temp']},   // photo
  caprice85: {l: 'pods3', s: 'us80', mph: 85, sq: 1, hi55: 1, noTach: 1, st: {panel: {k: 'wood', c: '#5a3a24'}}},   // photo
  caprice94: {l: 'cop', s: 'us90', mph: 140, noTach: 1},   // photo
  c1072: {l: 'c10', s: 'gmTruck', mph: 100, st: {ring: '#c4c6c8', panel: {k: 'wood', c: '#4a2f1c'}}},   // photo
  k5blazer72: {l: 'c10', s: 'gmTruck', mph: 100, st: {ring: '#c4c6c8'}},   // photo (the C10's)
  c1085: {l: 'four1', s: 'gmTruck', mph: 85, hi55: 1, st: {panel: {k: 'brushed', c: '#9a9c9e'}}},   // photo
  ss454: {l: 'pods3', s: 'us80', mph: 110, sq: 1, noTach: 1, st: {need: '#ff4a1a'}},   // photo
  s1098: {l: 'twin4', s: 'us90', mph: 100, tl: 1, st: {need: '#ffb82a', ring: '#3a3d42'}},   // photo
  duramax06: {l: 'four1', s: 'us00', mph: 120, flip: 1, st: {ring: '#6a6e74', night: '#b8d8ff'}},   // photo
  silverado24: {l: 'scrTwin', s: 'scrBlue', mph: 140, tl: 1},
  metro90: {l: 'one', s: 'cheap', mph: 85, five: 1, sm: ['fuel', 'temp'], noTach: 1},   // photo
  syclone91: {l: 'syc', s: 'us90', mph: 120, st: {need: '#ffb82a', night: '#ffc06a', ring: '#2a2c30'}},   // photo
  typhoon92: {l: 'syc', s: 'us90', mph: 120, st: {need: '#ffb82a', night: '#ffc06a', ring: '#2a2c30'}},   // photo (the Syclone's)
  // Pontiac, Buick, Oldsmobile
  gto64: {l: 'row4', s: 'pont60', mph: 120, row: ['fuel+volt', 'speed', 'temp+oil', 'tach']},   // photo
  gto67: {l: 'row4', s: 'pont60', mph: 120, row: ['fuel+volt', 'speed', 'tach', 'temp+oil'], st: {panel: {k: 'wood', c: '#93602f'}, face: '#0e1418'}},   // photo
  gto69: {l: 'row4', s: 'pont60', mph: 140, step: 20, row: ['fuel+volt', 'speed', 'temp+oil'], noTach: 1, st: {panel: {k: 'wood', c: '#54321c'}, face: '#0f1113'}},
  gto73: {l: 'row4', s: 'us70', mph: 120, row: ['fuel+volt', 'speed', 'tach', 'temp+oil'], st: {panel: {k: 'turned', c: '#a8a498'}}},
  gto74: {l: 'twinV', s: 'us70', mph: 120, st: {panel: {k: 'wood', c: '#4f331f'}}},
  grandam73: {l: 'four1', s: 'us70', mph: 120, flip: 1, st: {panel: {k: 'wood', c: '#6f3f20'}, ring: '#8a8c8e'}},   // photo
  grandam79: {l: 'four1', s: 'us70', mph: 100, st: {panel: {k: 'brushed', c: '#85888b'}}},
  grandam87: {l: 'trio', s: 'pontRed', mph: 120, c: 'speed', flip: 1, sr: 0.4},   // photo
  grandam93: {l: 'twin4', s: 'pontRed', mph: 130, tl: 1},   // photo
  grandam01: {l: 'twin', s: 'pontRed', mph: 120, tl: 1, st: {ring: '#4a4d52', need: '#ff8a2a', rk: 'hatch'}},   // photo
  g6: {l: 'trio', s: 'pontRed', mph: 140, c: 'speed', st: {ring: '#b8bcc0', ringW: 0.07, need: '#ff2a1a', face: '#26282c'}},   // photo
  g8: {l: 'scrMid', s: 'g8', mph: 180, tl: 1, scol: '#ff4a38'},   // photo
  g8gxp: {l: 'scrMid', s: 'g8', mph: 180, tl: 1, scol: '#ff4a38', st: {ring: '#a4a8ac'}},   // photo
  gto04: {l: 'twin', s: 'gtoRed', mph: 180, tl: 1, g1: 'temp', g2: 'fuel'},   // photo
  transam77: {l: 'twinV', s: 'turned', mph: 100, tl: 1, over: 0.12},   // photo
  gn87: {l: 'gn', s: 'us80', mph: 85, five: 1, hi55: 1, st: {need: '#ff8a2a', night: '#e8f0ff'}},   // photo
  lesabre98: {l: 'twin4', s: 'us90', mph: 110, st: {night: '#8fe8d0', num: 0.15, fw: 500, rk: 'line'}},   // photo
  olds442: {l: 'trio', s: 'us60', mph: 120, c: 'speed', flip: 1, sr: 0.42, st: {panel: {k: 'wood', c: '#4a2c1a'}}},   // photo
  // Ford and Lincoln
  galaxie63: {l: 'stripPods', s: 'us60', mph: 120, slide: 1, noTach: 1, st: {face: '#d6d4c8', ink: '#1c1d1e', need: '#d8281c'}},   // photo
  mustang67: {l: 'twinV', s: 'us60', mph: 120, g1: 'oil', st: {panel: {k: 'brushed', c: '#34363a'}}},   // photo
  mustang78: {l: 'sq2', s: 'us70', mph: 120, st: {panel: {k: 'wood', c: '#5a3a24'}}},
  fox87: {l: 'twin4', s: 'fordGreen', mph: 85, tl: 1, five: 1, hi55: 1, st: {yel: '#e8b820'}},   // photo
  mustang03: {l: 'twin4', s: 'mach', mph: 150, step: 10},   // photo
  mustang07: {l: 'mid4', s: 'stang05', mph: 140, tl: 1},   // photo
  mustang18: {l: 'scrMid', s: 'us10', mph: 160, tl: 1, scol: '#8fd0ff', st: {ring: '#c9cdd1', ringW: 0.06}},
  mustang24: {l: 'scrTwin', s: 'scrGreen', mph: 180, tl: 1},   // photo
  f10056: {l: 'half', s: 'us50', mph: 100, noTach: 1},   // photo
  f15077: {l: 'pods3', s: 'fordGreen', mph: 100, sq: 1, noTach: 1, st: {ring: '#7a5a3a', need: '#ff7a1a'}},   // photo
  f25096: {l: 'four1', s: 'fordGreen', mph: 100},   // photo
  f35097: {l: 'four1', s: 'fordGreen', mph: 100},   // (the F-250's)
  lightning01: {l: 'twin4', s: 'dodgeWhite', mph: 140, st: {night: '#6fe0a0', sm: 'fan', ring: '#5a5e64'}},   // photo
  ranger94: {l: 'twin', s: 'fordGreen', mph: 100, tl: 1, sq: 1},
  f15024: {l: 'scrArc', s: 'scrBlue', mph: 120},
  raptor11: {l: 'twin4', s: 'us10', mph: 120, tl: 1, st: {need: '#ff7a1a', ring: '#b85a1a', night: '#ffc48a'}},
  bronco72: {l: 'one', s: 'us70', mph: 100, in: ['fuel', 'temp', 'oil'], noTach: 1, st: {ring: '#c4c6c8', night: '#a8e8b0'}},   // photo
  bronco21: {l: 'scrArc', s: 'scrBlue', mph: 140, st: {ring: '#3f8fa0', need: '#ff8a3a', panel: {k: 'screen', c: '#071318'}}},   // photo
  explorer91: {l: 'twin4', s: 'fordGreen', mph: 110, tl: 1},   // photo
  explorer98: {l: 'twin', s: 'us90', mph: 120, tl: 1, st: {night: '#6fe8a0', ring: '#3a3d42'}},
  aviator04: {l: 'trio', s: 'luxo', mph: 140, c: 'speed'},   // photo
  escape04: {l: 'right2', s: 'us00', mph: 120, tl: 1, st: {ring: '#5a5e64', night: '#8ff0b0'}},
  // Dodge, Plymouth, Ram, Jeep
  charger69: {l: 'two4', s: 'mopar', mph: 150, step: 10, tl: 1, st: {panel: {k: 'flat', c: '#232527'}}},   // photo
  challenger70: {l: 'row4', s: 'mopar', mph: 150, row: ['speed', 'tach', 'fuel+temp', 'oil+amp'], st: {panel: {k: 'wood', c: '#7a4a26'}}},   // photo
  cuda70: {l: 'row4', s: 'mopar', mph: 150, row: ['speed', 'tach', 'fuel+temp', 'clock'], st: {panel: {k: 'flat', c: '#1c1d1f'}, need: '#ff4a1a'}},
  lilred78: {l: 'four1', s: 'mopar80', mph: 100, st: {panel: {k: 'brushed', c: '#a8a49a'}, ring: '#3a3a3a'}},   // photo
  powerwagon50: {l: 'pw', s: 'us50', mph: 90, noTach: 1, st: {face: '#111213', ink: '#ece6cf'}},   // photo
  ram91: {l: 'pods3', s: 'mopar80', mph: 100, noTach: 1},   // photo
  dakotart98: {l: 'twin4', s: 'us90', mph: 120, tl: 1, st: {night: '#8fe0b0', rk: 'line'}},   // photo
  ramsrt10: {l: 'twin4', s: 'srtWhite', mph: 180, tl: 1},   // photo
  ram: {l: 'twin4', s: 'dodgeWhite', mph: 120, tl: 1},   // photo
  trx21: {l: 'scrMid', s: 'hellcat', mph: 140, tl: 1, st: {ring: '#8d9298', ringW: 0.05, night: '#f4f4f4'}, scol: '#ff4a38'},   // photo
  viper96: {l: 'duo', s: 'srtWhite', mph: 200, tl: 1, st: {night: '#9ff0c0', ring: '#2a2c30'}},   // photo
  hellcat15: {l: 'scrMid', s: 'hellcat', mph: 200, tl: 1, scol: '#ff3a28'},   // photo
  cherokee93: {l: 'twin4', s: 'jeep', mph: 100, tl: 1, st: {ring: null}},   // photo
  jeepcj7: {l: 'one', dual: 0, s: 'jeep', mph: 85, five: 1, hi55: 1, in: ['temp', 'fuel'], sm: ['oil', 'volt'], noTach: 1},   // photo
  jkrubicon: {l: 'twin', s: 'jeep00', mph: 120, st: {ring: '#c9cdd1'}},   // photo
  // The rest
  dmc81: {l: 'dmc', s: 'us80', mph: 85, five: 1, hi55: 1, r100: 1, st: {need: '#f4f4f0', night: '#a8f0b8', dual: '#5f8fc4'}},   // photo
  semi379: {l: 'semi', s: 'semi', mph: 80},   // photo
  roadster26: {l: 'tesla', s: 'scr', mph: 240, st: {panel: {k: 'screen', c: '#0c0e11'}}}
};
mergeCarDefs(GC_CARS, d => d.gauges);   // the cars added with defineCar that carry their own line (see 020-roster-cars.js)
// The motorcycles' and three-wheelers' clocks: the last number in mph, and a style
const GC_BIKES = {
  cb750: {mph: 150, st: 'bikeGreen'}, bonnie69: {mph: 150, st: 'smiths'}, sportster: {mph: 120, st: 'us10'}, klr650: {mph: 110, st: 'jp70'}, duc916: {mph: 180, st: 'ferF'}, gsxr750: {mph: 180, st: 'dodgeWhite'},
  hayabusa: {mph: 220, st: 'evo'}, yzfr1: {mph: 180, st: 'bikeWhite'}, ninja400: {mph: 140, st: 'us10'}, goldwing: {mph: 160, st: 'opti'}, cub50: {mph: 50, st: 'bikeCream'}, ct50: {mph: 50, st: 'jp60'}, ct70: {mph: 60, st: 'jp60'},
  ct90: {mph: 60, st: 'jp70'}, ct200: {mph: 60, st: 'bikeCream'}, ct110: {mph: 60, st: 'jp70'}, ct125: {mph: 70, st: 'jp70'}, ct185: {mph: 70, st: 'jp70'}, ct200ag: {mph: 70, st: 'cheap'}, ct250: {mph: 85, st: 'toy80'}, ctx200: {mph: 80, st: 'cheap'}, motra: {mph: 50, st: 'jp70'}
};
Object.assign(GC_ST, {
  bikeGreen: {face: '#16463e', ink: '#eef4ea', need: '#f4f4ee', hub: '#1c1c1e', ring: '#3a3a3c', night: '#a8f0d0', fw: 500, rk: 'band', nk: 'line'},
  bikeWhite: {face: '#e2e2de', ink: '#17181a', need: '#e8281a', hub: '#1c1c1e', ring: '#3a3d42', night: '#ffb46a', fw: 700, rk: 'band'},
  bikeCream: {face: '#ddd6bf', ink: '#2a2722', need: '#c4281c', hub: '#3a3a36', ring: '#c4c6c8', night: '#f4e6a8', font: 'fut', fw: 500}
});
