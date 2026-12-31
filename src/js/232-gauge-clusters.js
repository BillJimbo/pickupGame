/* ---------- gauge clusters ---------- */
// Every car's instruments, described as data and drawn the same way in all three cockpits (3D, simple and Classic 2D).
// A cluster is a layout (GC_LAY: which instruments, where), a style (GC_ST: faces, numbers, needles, night lighting) and
// the car's own figures (GC_CARS in 233: the speedometer's top number, the step between numbers and so on). A car with no line
// gets a sensible one from its year, make, class, redline and real top speed (gcAuto). Everything that stands still is
// painted once into a picture kept until something changes (the car, the size, the units, the light); each frame then
// only draws that picture, the needles, the lamps and the odometer.
//
// Places are in cluster units: the panel is 1 high and 3 wide, (0, 0) in its middle, x to the right, y down.
// Angles are degrees clockwise from straight up.
const GC = {pics: [], build: {}, nBuilt: 0};
const GC_FONT = {
  sans: 'Helvetica, Arial, sans-serif', cond: '"Barlow Condensed", "Arial Narrow", sans-serif', mono: '"IBM Plex Mono", monospace',
  fut: 'Futura, "Century Gothic", "Trebuchet MS", sans-serif', serif: 'Georgia, "Times New Roman", serif', wide: 'Eurostile, Microgramma, "Helvetica Neue", Verdana, sans-serif',
  din: '"DIN Alternate", Bahnschrift, "Barlow Condensed", sans-serif'
};
// ---- Styles. face, ink (numbers and ticks), need (needle), hub, ring (rim; none if missing), red (redline), night (the lit
// numbers' color), nneed (the needle at night), dual (color of the small ring in the other unit), font, fw (weight), num
// (number height, share of the dial's radius), nk (needle: line / taper / blade / wedge), rk (redline: band / hatch / line /
// num), sm (small gauges: fan / round / half), sub (small lettering), panel (what the dials are set in)
const GC_BASE = {face: '#0b0b0c', ink: '#f0efe9', need: '#ff5a1a', hub: '#26262a', red: '#c4241c', night: '#f4f1e4', font: 'sans', fw: 700, num: 0.17, nk: 'taper', rk: 'band', sm: 'fan'};
const GC_ST = {
  atach: {face: '#0a0a0b', ink: '#f4f2ea', need: '#ff4a1a', ring: '#b8babd', hub: '#1c1c1e', night: '#fff2d0', fw: 700, rk: 'band'},   // an add-on tachometer
  // America, by decade
  us50: {face: '#1d2a2c', ink: '#efe9d2', need: '#e8431f', hub: '#c9c9c2', ring: '#c9c9c2', night: '#bfe8b8', font: 'fut', fw: 500, rk: 'line'},
  us60: {face: '#101213', ink: '#eceade', need: '#ff6a1a', hub: '#b9bbbd', ring: '#c4c6c8', night: '#8fe6c4', font: 'fut', fw: 500, rk: 'line', sm: 'half'},
  us70: {face: '#0d0d0d', ink: '#e9e4d2', need: '#ff6a1a', hub: '#2c2c2c', ring: '#3a3a3a', night: '#8fe08a', font: 'sans', fw: 500, sm: 'fan'},
  us80: {face: '#0a0b0d', ink: '#f0f0ee', need: '#ff6a1a', hub: '#1c1c1e', night: '#9fe8b0', dual: '#5f8fc4', fw: 500, num: 0.16},
  us90: {face: '#0a0a0c', ink: '#f2f2f2', need: '#ff4a1a', hub: '#1c1c1e', night: '#8ff0c0', dual: '#7f8f9f', fw: 500},
  us00: {face: '#101114', ink: '#f4f4f4', need: '#ff3a20', hub: '#1c1c20', ring: '#8d9298', night: '#e6f2ff', dual: '#93a0ad', fw: 700},
  us10: {face: '#0a0c0f', ink: '#f4f6f8', need: '#ff3a20', hub: '#16181c', ring: '#7e858d', night: '#eaf4ff', dual: '#8b98a6', fw: 700, font: 'din'},
  gmTruck: {face: '#0c0c0c', ink: '#efece2', need: '#ff6a1a', hub: '#1a1a1a', ring: '#1f1f1f', night: '#8fe08a', dual: '#9a8f6a', fw: 500},
  corv60: {face: '#101418', ink: '#eef0ea', need: '#e8431f', hub: '#c9cbcd', ring: '#c9cbcd', night: '#9fe8c0', font: 'fut', fw: 500, rk: 'line', sm: 'half'},
  corv70: {face: '#0b0c0d', ink: '#e8efe6', need: '#ff4a20', hub: '#1c1c1e', ring: '#55585c', night: '#8fe6a8', font: 'fut', fw: 500, rk: 'hatch', sm: 'round'},
  c4: {face: '#0c0c0f', ink: '#f2b84a', need: '#ffb020', hub: '#141416', night: '#ffa62a', red: '#ff5a2a', fw: 700, nk: 'line', sm: 'fan'},
  corvNew: {face: '#24262a', ink: '#f2f4f6', need: '#ff2a1a', hub: '#1a1a1c', ring: '#0e0e10', night: '#f0f6ff', dual: '#9aa4ae', fw: 700, rk: 'hatch', sm: 'round'},
  c6: {face: '#1d1f22', ink: '#f2f6f8', need: '#ff2a1a', hub: '#2a2c30', ring: '#a4a9ae', night: '#bfe8ff', dual: '#7fb0c4', fw: 700, rk: 'hatch', sm: 'round'},
  pont60: {face: '#0f1f26', ink: '#e8efe8', need: '#ff6a1a', hub: '#c4c6c8', ring: '#c9cbcd', night: '#7fe0d8', font: 'fut', fw: 500, rk: 'band', sm: 'half', panel: {k: 'wood', c: '#7a4a22'}},
  pontRed: {face: '#0a0a0b', ink: '#eeeeea', need: '#ff7a1a', hub: '#1c1c1e', night: '#ff4a30', nneed: '#ffb04a', red: '#d8281c', fw: 700},
  turned: {face: '#0c0c0c', ink: '#f0eee4', need: '#ff6a1a', hub: '#1a1a1a', ring: '#2a2a2a', night: '#ff6a40', fw: 500, panel: {k: 'turned', c: '#b4b0a4'}, sm: 'fan', dual: '#9a968a'},
  mopar: {face: '#0c0e10', ink: '#eceee8', need: '#ff6a1a', hub: '#2a2a2c', ring: '#b4b8bc', night: '#9fe8d0', font: 'fut', fw: 500, rk: 'band', sm: 'half'},
  mopar80: {face: '#0b0c0d', ink: '#efefe8', need: '#ff7a1a', hub: '#1c1c1e', ring: '#8a7a5a', night: '#8fe0b0', dual: '#c49a4a', fw: 500, panel: {k: 'wood', c: '#6a4426'}},
  dodgeWhite: {face: '#e6e6e2', ink: '#17181a', need: '#e8281a', hub: '#1c1c1e', ring: '#9aa0a6', night: '#7fe8e0', red: '#d8281c', fw: 700, sm: 'round'},
  fordGreen: {face: '#0a0c0c', ink: '#eef0ec', need: '#ff5a1a', hub: '#1c1c1e', night: '#5fe88a', dual: '#6f9f84', fw: 500, num: 0.16},
  mach: {face: '#141518', ink: '#f2f4f4', need: '#ff4a1a', hub: '#1c1c1e', ring: '#9aa0a6', night: '#6fd8e8', fw: 700, font: 'cond', num: 0.21, rk: 'line'},
  stang05: {face: '#3a4048', ink: '#f2f4f6', need: '#ff3a1a', hub: '#1c1c20', ring: '#d4d8dc', ringW: 0.09, night: '#8fd0ff', fw: 700, sm: 'fan', rk: 'line', font: 'cond', num: 0.2},
  srtWhite: {face: '#dcdcd8', ink: '#1b1b1d', need: '#e0201a', hub: '#1c1c1e', ring: '#b8bcc0', night: '#ff5a40', red: '#e0201a', fw: 700, sm: 'round'},
  hellcat: {face: '#0a0a0b', ink: '#f2f2f2', need: '#ff2a1a', hub: '#141416', ring: '#a81c16', ringW: 0.1, night: '#ffffff', red: '#ff2a1a', fw: 700, sm: 'fan', font: 'din'},
  g8: {face: '#141416', ink: '#f2f2f2', need: '#f4f4f4', hub: '#1c1c1e', ring: '#3a3a3e', night: '#ff5a48', nneed: '#ffffff', core: '#b8241c', fw: 700, sm: 'fan', rk: 'line'},
  gtoRed: {face: '#8a1c20', ink: '#f6f2ee', need: '#ffffff', hub: '#2a2a2c', ring: '#c4c8cc', night: '#ffe0d8', nneed: '#ffffff', red: '#ffd0c0', fw: 700, sm: 'fan', rk: 'line'},
  luxo: {face: '#0c0b0c', ink: '#f4efe4', need: '#ff3a30', hub: '#1c1c1e', ring: '#6a6460', night: '#f4f0e8', fw: 500, font: 'sans', num: 0.15, rk: 'line'},
  // Germany
  vwOld: {face: '#17181a', ink: '#ecebe2', need: '#e8e4d0', hub: '#c4c6c2', ring: '#c9cbc6', night: '#f0ecd0', core: '#8a8d8a', fw: 500, font: 'fut', nk: 'line'},
  vw80: {face: '#0b0b0c', ink: '#f2f2ee', need: '#ff5a20', hub: '#1c1c1e', night: '#f4c04a', dual: '#c49a4a', fw: 700, rk: 'line', sm: 'fan'},
  vw90: {face: '#09090a', ink: '#f2f2ee', need: '#e3401b', hub: '#2a2a2e', ring: '#1e1e21', night: '#f2f2ee', dual: '#c4642a', fw: 700, sm: 'fan'},
  vwBlue: {face: '#0b0b0e', ink: '#f2f2f4', need: '#ff3a20', hub: '#c4c6c8', ring: '#5a5e64', night: '#6fa0ff', nneed: '#ff4a3a', dual: '#8f96a0', fw: 700, sm: 'fan'},
  vwNew: {face: '#0c0c0e', ink: '#f6f6f6', need: '#ff2a1a', hub: '#a4a8ac', ring: '#b8bcc0', night: '#f6f6f6', dual: '#a0a4a8', fw: 700, sm: 'fan', rk: 'hatch'},
  bmw80: {face: '#0b0b0c', ink: '#f4f4ee', need: '#ff5a1a', hub: '#141416', night: '#ff7a2a', nneed: '#ff5a1a', red: '#d8281c', dual: '#c46a3a', fw: 700, num: 0.165, nk: 'blade', rk: 'hatch', sm: 'fan'},
  bmw90: {face: '#0c0c0e', ink: '#f4f4f0', need: '#ff4a1a', hub: '#1a1a1c', ring: '#8d9196', ringW: 0.035, night: '#ff7a30', nneed: '#ff5a1a', red: '#d8281c', dual: '#b4653a', fw: 700, num: 0.165, nk: 'blade', sm: 'fan'},
  bmwM: {face: '#54575c', ink: '#f6f6f6', need: '#ff2a1a', hub: '#2a2a2c', ring: '#c9cdd1', ringW: 0.04, night: '#ffa04a', nneed: '#ff3a1a', red: '#ff2a1a', fw: 700, num: 0.165, nk: 'blade', sm: 'fan'},
  por: {face: '#0a0a0b', ink: '#f2f2ec', need: '#ff6a2a', hub: '#0e0e10', ring: '#141416', night: '#f2efe0', red: '#e0281c', dual: '#d0c8b0', fw: 700, num: 0.17, nk: 'blade', rk: 'line', sm: 'half', font: 'din'},
  p944: {face: '#0b0b0d', ink: '#f0efe8', need: '#ff7a1a', hub: '#1a1a1c', ring: '#232326', night: '#ffb45a', red: '#e0281c', dual: '#b0a890', fw: 500, rk: 'line', sm: 'fan', font: 'din'},
  audi: {face: '#0a0a0b', ink: '#f2f0ea', need: '#ff4a1a', hub: '#1a1a1c', night: '#ffe0a0', dual: '#c4502a', red: '#ff6a1a', fw: 700, rk: 'band'},
  merc: {face: '#0b0b0c', ink: '#f2efe4', need: '#ff8a1a', hub: '#141416', ring: '#1c1c1f', night: '#f4e8c0', dual: '#a8a08c', fw: 500, nk: 'blade', rk: 'line', sm: 'half', num: 0.15},
  // Italy, Britain, Sweden
  alfa: {face: '#0c0d0e', ink: '#f0efe8', need: '#f0efe8', hub: '#141416', ring: '#a4a8ac', night: '#a8f0b0', fw: 500, nk: 'line', rk: 'band', font: 'sans', num: 0.16, sm: 'half'},
  fiat: {face: '#d8d4c4', ink: '#22221f', need: '#d8281c', hub: '#3a3a36', night: '#f0e6b0', font: 'fut', fw: 700, num: 0.24, nk: 'line'},
  ferO: {face: '#0c0b0a', ink: '#ff8a2a', need: '#ff6a1a', hub: '#141416', ring: '#1f1f22', night: '#ff8a2a', red: '#e8281c', fw: 700, num: 0.15, sm: 'half', font: 'sans'},
  ferW: {face: '#0a0a0b', ink: '#f4f4ee', need: '#ff4a1a', hub: '#141416', ring: '#c4c8cc', ringW: 0.035, night: '#5ff0a0', red: '#e8281c', fw: 700, num: 0.15, sm: 'half'},
  ferF: {face: '#0a0a0b', ink: '#f2efe6', need: '#ff7a1a', hub: '#141416', ring: '#26262a', night: '#ffb060', red: '#e8281c', fw: 700, num: 0.15, sm: 'half'},
  lambo: {face: '#0a0b0b', ink: '#dff0dc', need: '#ff6a1a', hub: '#141416', ring: '#8a8e92', night: '#7fe8a0', red: '#e8281c', fw: 700, num: 0.15, sm: 'half'},
  lamboY: {face: '#0a0b0c', ink: '#f2f2ea', need: '#ffd020', hub: '#141416', ring: '#3a3a3e', night: '#a8f0d0', red: '#e8281c', fw: 700, num: 0.15, sm: 'half'},
  lancia: {face: '#0b0b0c', ink: '#f4d02a', need: '#ffd020', hub: '#141416', ring: '#1c1c1e', night: '#ffd43a', nneed: '#ff7a1a', red: '#ff3a1a', fw: 700, num: 0.15, nk: 'line', sm: 'round', panel: {k: 'flat', c: '#4a4c50'}},
  smiths: {face: '#141516', ink: '#f2f0e6', need: '#f2f0e6', hub: '#1c1c1e', ring: '#5a5c5e', night: '#a0f0b0', dual: '#a8a698', fw: 500, nk: 'line', sm: 'half', rk: 'line'},
  volvo: {face: '#0c0d0e', ink: '#f0f0ea', need: '#ff7a1a', hub: '#1c1c1e', night: '#b8f0b0', dual: '#a8a89c', fw: 500, rk: 'line', sm: 'fan'},
  // Japan
  jp60: {face: '#121314', ink: '#e8e6da', need: '#ff6a1a', hub: '#c4c6c8', ring: '#c4c6c8', night: '#a8e8b0', font: 'fut', fw: 500, sm: 'half', rk: 'line', core: '#2a2c2e'},
  jp70: {face: '#0d0d0e', ink: '#ece8da', need: '#ff6a1a', hub: '#26262a', ring: '#5a5c5e', night: '#8fe08a', font: 'sans', fw: 500, sm: 'half', rk: 'band', dual: '#8a8a7e'},
  toy80: {face: '#0c0d0f', ink: '#eeeee6', need: '#ff6a1a', hub: '#1c1c1f', night: '#6fe07a', dual: '#c49a3a', fw: 500, num: 0.16, rk: 'band', sm: 'fan'},
  toy90: {face: '#0b0b0d', ink: '#f2f2ee', need: '#ff5a1a', hub: '#1c1c1f', night: '#7fe88a', dual: '#8f9890', fw: 500, num: 0.165, sm: 'fan'},
  toy00: {face: '#0b0c0e', ink: '#f4f4f0', need: '#ff4a1a', hub: '#1c1c1f', ring: '#4a4e54', night: '#ff9a4a', dual: '#9a9690', fw: 700, sm: 'fan', rk: 'line'},
  opti: {face: '#0b0c10', ink: '#f4f8ff', need: '#ff3a20', hub: '#1c1c20', ring: '#6a7078', night: '#e8f4ff', dual: '#7f98b4', fw: 700, sm: 'fan', rk: 'line', font: 'din'},
  lcOld: {face: '#15171a', ink: '#f0f0ea', need: '#e8431f', hub: '#1c1c1e', night: '#c4f0b0', font: 'fut', fw: 700, num: 0.22, panel: {k: 'flat', c: '#b4b2a8'}, nk: 'line'},
  sup4: {face: '#0a0a0b', ink: '#f4f4f0', need: '#ff5a1a', hub: '#1a1a1c', ring: '#26262a', night: '#f0b860', red: '#c4241c', fw: 700, sm: 'fan', rk: 'band', font: 'sans'},
  honda80: {face: '#0b0b0c', ink: '#f4f4f0', need: '#ff5a1a', hub: '#1c1c1e', night: '#ffb04a', dual: '#8f8f88', fw: 500, sm: 'fan', rk: 'band', num: 0.165},
  acura: {face: '#0a0a0b', ink: '#f6f6f2', need: '#ff6a1a', hub: '#1a1a1c', night: '#ffa83a', dual: '#9a968a', fw: 700, sm: 'fan', rk: 'band'},
  typeR: {face: '#101012', ink: '#f6f6f0', need: '#ffd02a', hub: '#1a1a1c', night: '#ffb04a', nneed: '#ffd02a', dual: '#9a968a', fw: 700, sm: 'fan', rk: 'num', ring: '#26262a'},
  crv: {face: '#16181b', ink: '#f4f6f8', need: '#ff2a1a', hub: '#1c1c20', ring: '#c4c8cc', ringW: 0.045, night: '#8fb4ff', dual: '#9aa4ae', fw: 700, sm: 'fan', rk: 'line'},
  nis80: {face: '#0c0d0f', ink: '#f0f0ec', need: '#ff6a1a', hub: '#1c1c1f', night: '#9ff0b0', dual: '#8a948c', fw: 500, sm: 'fan', rk: 'line', num: 0.16},
  nisZ: {face: '#0b0b0d', ink: '#f2f2ee', need: '#ff3a1a', hub: '#1c1c1f', night: '#ff9a4a', dual: '#a48a6a', fw: 500, sm: 'fan', rk: 'line', num: 0.16},
  gtr: {face: '#0b0b0d', ink: '#f2f2ec', need: '#ff4a1a', hub: '#1c1c1f', ring: '#2a2a2e', night: '#ffb060', fw: 700, sm: 'round', rk: 'line', num: 0.16},
  r34: {face: '#0c0d10', ink: '#f0f4e8', need: '#ff4a1a', hub: '#1c1c1f', ring: '#8d9298', ringW: 0.05, night: '#b8f04a', red: '#d8281c', fw: 700, sm: 'round', rk: 'line', num: 0.16},
  s15: {face: '#d6d8da', ink: '#1a1a1c', need: '#e8281a', hub: '#1c1c1e', ring: '#8a8e94', night: '#ffb46a', red: '#d8281c', fw: 700, sm: 'round', rk: 'band'},
  z33: {face: '#0c0c0e', ink: '#f4f2ea', need: '#ff4a1a', hub: '#1c1c1f', ring: '#a4a8ac', ringW: 0.07, night: '#ff8a3a', red: '#e8281c', fw: 700, sm: 'fan', rk: 'line', font: 'din'},
  maz80: {face: '#0c0b0b', ink: '#f2efe6', need: '#ff4a1a', hub: '#1c1c1e', night: '#ff6a30', dual: '#c4502a', fw: 500, sm: 'fan', rk: 'line', num: 0.16},
  miata: {face: '#0b0b0d', ink: '#f4f4ee', need: '#ff5a1a', hub: '#1c1c1e', ring: '#b0b4b8', ringW: 0.03, night: '#8ff0b8', fw: 500, sm: 'half', rk: 'band', num: 0.165},
  fd: {face: '#0a0a0b', ink: '#f4f2ec', need: '#ff3a1a', hub: '#1c1c1e', ring: '#5a5c60', ringW: 0.03, night: '#ff5a40', nneed: '#ffffff', fw: 700, sm: 'half', rk: 'line', num: 0.16},
  rx8: {face: '#0a0a0c', ink: '#f6f6f6', need: '#ff2a1a', hub: '#1c1c20', ring: '#9aa0a6', ringW: 0.05, night: '#ff6a5a', nneed: '#ffffff', fw: 700, rk: 'band', font: 'din', sm: 'fan'},
  sub80: {face: '#17191b', ink: '#eeeeE6', need: '#ffd24a', hub: '#1c1c1e', night: '#8fe89a', dual: '#c49a3a', fw: 500, sm: 'fan', rk: 'band'},
  subRed: {face: '#0b0b0d', ink: '#f4f2ee', need: '#ff3a1a', hub: '#1c1c1f', night: '#ff4a38', nneed: '#ffd0c0', dual: '#a8604a', fw: 700, sm: 'fan', rk: 'band'},
  wrx: {face: '#d8dadc', ink: '#17181a', need: '#e8281a', hub: '#1c1c1e', night: '#ff6a50', red: '#d8281c', fw: 700, sm: 'fan', rk: 'num', ring: '#6a6e74'},
  subNew: {face: '#0a0a0c', ink: '#f4f2f0', need: '#ff2a1a', hub: '#1c1c20', ring: '#8d9298', night: '#ff4a40', nneed: '#ffffff', dual: '#a86a60', fw: 700, sm: 'fan', rk: 'hatch', font: 'din'},
  evo: {face: '#101114', ink: '#f6f6f2', need: '#ff2a1a', hub: '#1c1c1f', ring: '#3a3a3e', night: '#ff9a5a', red: '#ff2a1a', fw: 700, sm: 'round', rk: 'num'},
  cheap: {face: '#101113', ink: '#ecece6', need: '#ff6a1a', hub: '#1c1c1e', night: '#9fe89a', dual: '#5f9fc4', fw: 500, num: 0.17, sm: 'half'},
  jeep: {face: '#0c0d0d', ink: '#eeece2', need: '#ff6a1a', hub: '#1c1c1e', ring: '#8a8e90', night: '#8fe08a', dual: '#6fa0b4', fw: 500, sm: 'fan'},
  jeep00: {face: '#101214', ink: '#f2f4f4', need: '#ff4a1a', hub: '#1c1c1e', ring: '#b0b4b8', night: '#8fe8c0', dual: '#8fa49c', fw: 700, sm: 'fan', rk: 'line'},
  // Screens: lit day and night
  scr: {face: '#070a0f', ink: '#e8f2ff', need: '#ff3a2a', hub: '#0e141c', night: '#e8f2ff', screen: true, fw: 700, font: 'din', rk: 'band', nk: 'line', sm: 'fan', dual: '#5f7f9f', panel: {k: 'screen', c: '#05080c'}},
  scrBlue: {face: '#08111f', ink: '#e4f0ff', need: '#6fc4ff', hub: '#0e1a2c', ring: '#2a5f9a', night: '#e4f0ff', red: '#ff4a30', screen: true, fw: 700, font: 'din', rk: 'band', nk: 'line', sm: 'fan', panel: {k: 'screen', c: '#060c16'}},
  scrRed: {face: '#0a0607', ink: '#fbeeee', need: '#ff2a1a', hub: '#1c0e0e', ring: '#8a1c18', night: '#fbeeee', red: '#ff2a1a', yel: '#ffb020', screen: true, fw: 700, font: 'din', rk: 'band', nk: 'line', sm: 'fan', panel: {k: 'screen', c: '#100708'}},
  scrGR: {face: '#060708', ink: '#f2f4f4', need: '#ff2a1a', hub: '#101214', ring: '#5a5e62', night: '#f2f4f4', red: '#ff2a1a', screen: true, fw: 700, font: 'din', rk: 'band', nk: 'line', sm: 'fan', panel: {k: 'screen', c: '#040506'}},
  scrGreen: {face: '#081008', ink: '#eef6e4', need: '#c4f04a', hub: '#0e160e', ring: '#6f9f2a', night: '#eef6e4', red: '#ff4a30', yel: '#f0d02a', screen: true, fw: 700, font: 'din', rk: 'band', nk: 'line', sm: 'fan', panel: {k: 'screen', c: '#060906'}},
  semi: {face: '#101112', ink: '#f2f0e6', need: '#ff6a1a', hub: '#1c1c1e', ring: '#c9cbcd', ringW: 0.08, night: '#a0f0b0', dual: '#9a968a', fw: 500, sm: 'half', rk: 'band', panel: {k: 'wood', c: '#5a3318'}}
};

// ---- Layouts: a list of instruments. dial(what, x, y, r, extra); what: speed, tach, or a small gauge. The first argument
// of each layout is the car's line, for the few things that differ (tl: tachometer on the left)
const gcD = (k, x, y, r, o) => Object.assign({t: 'd', k, x, y, r}, o);
const gcBar = (k, x, y, w, h, o) => Object.assign({t: 'b', k, x, y, w, h}, o);
const gcGear = (x, y, s) => ({t: 'gear', x, y, s});
const gcLamps = (x, y, n = 1, s = 0.075) => ({t: 'lamps', x, y, n, s});   // n: how many side by side before the next row
const gcOdo = (x, y, h, o) => Object.assign({t: 'odo', x, y, h}, o);
const gcNum = (x, y, h, o) => Object.assign({t: 'num', x, y, h}, o);
const gcTwo = (a, b, x, y, r, o) => [gcD(a, x, y, r, o), gcD(b, x, y, r, o)];
const GC_LAY = {
  // two big dials; a small one at each end
  twin: c => { const a = c.tl ? 0.55 : -0.55; return [gcD('speed', a, 0, 0.45), gcD('tach', -a, 0, 0.45), gcD(c.g1 || 'fuel', -1.22, 0.1, 0.2), gcD(c.g2 || 'temp', 1.22, 0.1, 0.2), gcGear(0, -0.36, 0.16), gcLamps(0, -0.2)]; },
  // two big dials; two small ones stacked at each end
  twin4: c => { const a = c.tl ? 0.47 : -0.47; return [gcD('speed', a, 0, 0.42), gcD('tach', -a, 0, 0.42), gcD('fuel', -1.12, -0.22, 0.19), gcD('temp', -1.16, 0.22, 0.19), gcD(c.g1 || 'oil', 1.12, -0.22, 0.19), gcD(c.g2 || 'volt', 1.16, 0.22, 0.19), gcGear(0, -0.38, 0.13), gcLamps(0, -0.26, 1, 0.06)]; },
  // two big dials apart, small ones stacked between
  twinV: c => { const a = c.tl ? 0.8 : -0.8; return [gcD('speed', a, 0, 0.46), gcD('tach', -a, 0, 0.46), gcD(c.g1 || 'temp', 0, -0.24, 0.21), gcD(c.g2 || 'fuel', 0, 0.23, 0.21), gcGear(-0.27, -0.4, 0.13), gcLamps(0.27, -0.42, 1, 0.06)]; },
  // two big dials apart, four small ones in a square between
  mid4: c => { const a = c.tl ? 0.88 : -0.88; return [gcD('speed', a, 0, 0.46), gcD('tach', -a, 0, 0.46), gcD('fuel', -0.2, -0.2, 0.185), gcD('temp', 0.2, -0.2, 0.185), gcD('oil', -0.2, 0.2, 0.185), gcD('volt', 0.2, 0.2, 0.185), gcGear(-0.42, -0.41, 0.12), gcLamps(0.42, -0.43, 1, 0.055)]; },
  // two big dials apart and three small ones in an arch between (the third-generation Camaro)
  arch3: c => [gcD('speed', -0.85, 0.02, 0.46), gcD('tach', 0.85, 0.02, 0.46), gcD('oil', -0.24, 0.02, 0.15), gcD('temp', 0, -0.26, 0.17), gcD('volt', 0.24, 0.02, 0.15), gcD('fuel', 0, 0.2, 0.13), gcGear(-0.36, -0.36, 0.13), gcLamps(0.36, -0.42, 1, 0.055)],
  // small ones at the left, then the two big dials
  left2: c => [gcD(c.g1 || 'temp', -1.12, -0.22, 0.2), gcD(c.g2 || 'fuel', -1.16, 0.23, 0.2), gcD(c.tl ? 'tach' : 'speed', -0.36, 0, 0.46), gcD(c.tl ? 'speed' : 'tach', 0.66, 0, 0.46), gcGear(1.27, -0.12, 0.16), gcLamps(1.27, 0.05)],
  left3: c => [gcD('oil', -1.16, -0.23, 0.18), gcD('fuel', -1.22, 0.18, 0.18), gcD('temp', -0.86, 0.29, 0.16), gcD('tach', -0.28, 0, 0.47), gcD('speed', 0.7, 0.03, 0.42), gcGear(1.26, -0.1, 0.16), gcLamps(1.27, 0.07)],
  left4: c => [gcD('temp', -1.24, -0.2, 0.17), gcD('oil', -0.86, -0.24, 0.17), gcD('fuel', -1.24, 0.2, 0.17), gcD(CFG.turbo || CFG.sc ? 'boost' : 'volt', -0.86, 0.2, 0.17), gcD(c.tl ? 'tach' : 'speed', -0.17, 0, 0.46), gcD(c.tl ? 'speed' : 'tach', 0.8, 0, 0.46), gcGear(1.34, 0, 0.13), gcLamps(1.35, 0.13, 1, 0.055)],
  // the two big dials, then small ones at the right
  right2: c => [gcD(c.tl ? 'tach' : 'speed', -0.82, 0, 0.46), gcD(c.tl ? 'speed' : 'tach', 0.18, 0, 0.46), gcD(c.g1 || 'temp', 0.9, -0.22, 0.2), gcD(c.g2 || 'fuel', 0.94, 0.23, 0.2), gcGear(1.27, -0.12, 0.15), gcLamps(1.28, 0.04, 1, 0.065)],
  // three in a row: a big one in the middle (c.c: what it is), the other to one side, fuel and temperature sharing the third
  trio: c => { const m = c.c || 'tach', o = m === 'tach' ? 'speed' : 'tach', s = c.flip ? 1 : -1, r = c.sr || 0.38, x = 0.5 + r;
    return [gcD(o, s * x, 0.05, r), {t: 'pod', x: -s * x, y: 0.05, r}, gcD(c.g1 || 'temp', -s * x, 0.05 - r * 0.42, r * 0.5, {bare: 1}), gcD(c.g2 || 'fuel', -s * x, 0.05 + r * 0.42, r * 0.5, {bare: 1}), gcD(m, 0, 0, 0.48), gcGear(-0.53, -0.4, 0.12), gcLamps(0.53, -0.44, 1, 0.055)]; },
  // three pods with a pair of gauges each side of one big speedometer (no tachometer)
  pods3: c => [{t: 'pod', x: -1.0, y: 0, r: 0.37, sq: c.sq}, gcD('temp', -1.0, -0.16, 0.19, {bare: 1}), gcD('oil', -1.0, 0.18, 0.19, {bare: 1}), gcD('speed', 0, 0, 0.47, {sq: c.sq}), {t: 'pod', x: 1.0, y: 0, r: 0.37, sq: c.sq}, gcD('fuel', 1.0, -0.16, 0.19, {bare: 1}), gcD('volt', 1.0, 0.18, 0.19, {bare: 1}), gcGear(-0.55, -0.36, 0.13), gcLamps(0.55, -0.4, 1, 0.055)],
  // the 911's five, overlapping, the tachometer in the middle
  five911: c => [gcD('fuel', -1.24, 0.06, 0.24), gcD('clock', 1.24, 0.06, 0.24), {t: 'pod', x: -0.77, y: 0.03, r: 0.36}, gcD('oilt', -0.77, -0.13, 0.18, {bare: 1}), gcD('oil', -0.77, 0.19, 0.18, {bare: 1}), gcD('speed', 0.77, 0.03, 0.36), gcD('tach', 0, 0, 0.48), gcGear(-0.53, -0.42, 0.12), gcLamps(0.5, -0.44, 1, 0.055)],
  // four or five equal pods in a row
  row4: c => { const w = c.row || ['fuel', 'speed', 'tach', 'temp'], n = w.length, d = n === 3 ? 0.92 : n === 4 ? 0.7 : 0.56, r = Math.min(d * 0.49, 0.44), out = []; w.forEach((k, i) => { const x = (i - (n - 1) / 2) * d; if (k.includes('+')) { const [a, b] = k.split('+'); out.push({t: 'pod', x, y: 0, r}, gcD(a, x, -r * 0.4, r * 0.48, {bare: 1}), gcD(b, x, r * 0.44, r * 0.48, {bare: 1})); } else out.push(gcD(k, x, 0, r)); }); out.push(gcGear(n % 2 ? d / 2 : 0, -0.41, 0.12), gcLamps(n === 3 ? -d / 2 : d, -0.44, 1, 0.055)); return out; },
  // the Charger's: two big, then four small in a row
  two4: c => [gcD(c.tl ? 'tach' : 'speed', -0.98, 0, 0.43), gcD(c.tl ? 'speed' : 'tach', -0.1, 0, 0.43), ...['fuel', 'temp', 'oil', 'amp'].map((k, i) => gcD(k, 0.47 + (i % 2) * 0.05 + i * 0.235, i % 2 ? 0.15 : -0.17, 0.165)), gcGear(1.27, -0.33, 0.14), gcLamps(0.55, 0.3, 1, 0.055)],
  // a big speedometer with four small ones in a square beside it, and the other big dial at the far end
  four1: c => { const s = c.flip ? -1 : 1; return [gcD('fuel', -1.2 * s, -0.22, 0.19), gcD('temp', -0.79 * s, -0.22, 0.19), gcD('volt', -1.2 * s, 0.2, 0.19), gcD('oil', -0.79 * s, 0.2, 0.19), gcD('speed', -0.08 * s, 0, 0.47), ...(c.noTach ? [gcD('clock', 0.85 * s, 0, 0.36)] : [gcD('tach', 0.86 * s, 0, 0.4)]), gcGear(0.41 * s, -0.4, 0.12), gcLamps(1.34 * s, -0.2, 1, 0.06)]; },
  // one big speedometer with everything in it (c.in: the small gauges in its foot)
  one: c => [gcD('speed', 0, 0, 0.49, c.in ? {a0: -112, a1: 112, odoY: -0.27, unitY: -0.42} : {}), ...(c.sm ? c.sm.map((k, i) => gcD(k, i ? 0.92 : -0.92, 0.08, 0.27)) : []), ...(c.in ? c.in.map((k, i, a) => gcD(k, a.length > 2 ? (i - 1) * 0.235 : (i ? 0.145 : -0.145), a.length > 2 ? (i === 1 ? 0.32 : 0.27) : 0.27, a.length > 2 ? 0.115 : 0.135, {bare: 1})) : []), gcGear(c.sm ? 0.55 : 0.66, -0.36, 0.14), gcLamps(c.sm ? -0.57 : 0.66, -0.4 + (c.sm ? 0 : 0.18), 1)],
  // a half-round speedometer with little windows under it (1950s trucks, the FJ40, the Fiat 500)
  half: c => [{t: 'd', k: 'speed', x: 0, y: 0.32, r: 0.76, a0: -72, a1: 72, fan: 0.42}, ...(c.win || ['oil', 'fuel', 'temp', 'amp']).map((k, i, a) => { const n = a.length, w = n > 2 ? 0.44 : 0.5, side = i < n / 2 ? -1 : 1, j = n > 2 ? (i < n / 2 ? n / 2 - 1 - i : i - n / 2) : 0; return gcBar(k, side * (0.3 + j * 0.5), 0.36, w, 0.17); }), gcGear(1.0, -0.2, 0.17), gcLamps(-1.0, -0.28, 1)],
  // a strip speedometer right across with a needle that slides or swings, small gauges under it
  strip: c => [{t: 'strip', k: 'speed', x: 0, y: -0.2, w: 2.3, h: 0.42, bow: c.bow || 0, slide: c.slide}, ...(c.win || ['fuel', 'temp']).map((k, i, a) => gcBar(k, a.length === 2 ? (i ? 0.72 : -0.72) : (i - (a.length - 1) / 2) * 0.6 - 0.05, 0.2, a.length === 2 ? 0.66 : 0.54, 0.2)), c.win && c.win.length > 2 ? gcGear(1.31, 0.13, 0.14) : gcGear(0, 0.17, 0.17), c.win && c.win.length > 2 ? gcLamps(1.31, 0.25, 1, 0.055) : gcLamps(1.22, 0.14)],
  // strip speedometer over two round gauge pods (1963 Galaxie)
  stripPods: c => [{t: 'strip', k: 'speed', x: 0, y: -0.12, w: 1.86, h: 0.46, bow: 0}, gcD('fuel', -1.18, 0, 0.24), gcD('temp', 1.18, 0, 0.24), gcGear(0, 0.25, 0.17), gcLamps(-0.34, 0.22, 2)],
  // the first Corvette's arch over a round tachometer
  arch: c => [{t: 'd', k: 'speed', x: 0, y: 0.46, r: 0.94, a0: -66, a1: 66, fan: 0.66}, gcD('tach', 0, 0.16, 0.31), gcD('temp', -1.05, 0.23, 0.165), gcD('oil', -0.68, 0.33, 0.14), gcD('volt', 0.68, 0.33, 0.14), gcD('fuel', 1.05, 0.23, 0.165), gcGear(1.2, -0.2, 0.17), gcLamps(-1.2, -0.28, 1)],
  // the 1990-96 Corvette: a sweeping tachometer, digital speed on an orange display, four small gauges
  c4: c => [{t: 'd', k: 'tach', x: -0.62, y: 0.3, r: 0.72, a0: -80, a1: 22, fan: 0.6, nob: 1}, {t: 'lcd', x: 0, y: -0.1, w: 0.52, h: 0.5, c: '#ff8a2a', b: '#3a1606'}, gcNum(0, -0.14, 0.3, {c: '#1c0a02', on: '#ff8a2a'}), gcD('fuel', 0.48, -0.25, 0.18, {bare: 1}), gcD('oil', 0.82, -0.19, 0.18, {bare: 1}), gcD('temp', 1.09, 0.0, 0.18, {bare: 1}), gcD('volt', 1.25, 0.27, 0.17, {bare: 1}), gcOdo(0, 0.09, 0.08, {lcd: '#1c0a02', b: '#ff8a2a'}), gcGear(0.42, 0.24, 0.17), gcLamps(0.68, 0.2, 2, 0.065)],
  // the S2000: an arc of lit segments over a digital speed
  s2k: c => [{t: 'seg', x: 0, y: 0.98, r: 1.34, a0: -52, a1: 52, w: 0.13, c: '#ff8a1a', hi: '#ff3a20'}, gcNum(0.02, 0.1, 0.4, {on: '#ff5a1a'}), {t: 'segv', k: 'temp', x: -1.16, y: 0.4, w: 0.36, h: 0.06, c: '#ff8a1a'}, {t: 'segv', k: 'fuel', x: 1.16, y: 0.4, w: 0.36, h: 0.06, c: '#ff8a1a'}, gcOdo(0, 0.4, 0.085, {lcd: '#ff5a1a'}), gcGear(-0.5, 0.12, 0.2), gcLamps(-0.84, 0.0, 1, 0.065)],
  // screens
  scrRound: c => [gcD('tach', 0, 0, 0.49, {digit: 1, r0: 0.6}), {t: 'card', x: -1.0, y: 0, w: 0.76, h: 0.72}, {t: 'card', x: 1.0, y: 0, w: 0.76, h: 0.72}, gcD('temp', -1.0, -0.16, 0.2, {bare: 1}), gcD('oil', -1.0, 0.2, 0.2, {bare: 1}), gcD('fuel', 1.0, -0.16, 0.2, {bare: 1}), gcD(CFG.turbo || CFG.sc ? 'boost' : 'volt', 1.0, 0.2, 0.2, {bare: 1}), gcGear(0, -0.23, 0.14), gcLamps(0.56, -0.43, 1, 0.055)],
  scrTwin: c => [gcD(c.tl ? 'tach' : 'speed', -0.86, 0, 0.46, c.tl ? {} : {digit: 1, r0: 0.55}), gcD(c.tl ? 'speed' : 'tach', 0.86, 0, 0.46, c.tl ? {digit: 1, r0: 0.55} : {}), {t: 'card', x: 0, y: 0.0, w: 0.72, h: 0.8}, gcGear(0, -0.24, 0.26), gcD('fuel', -0.17, 0.12, 0.16, {bare: 1}), gcD('temp', 0.17, 0.12, 0.16, {bare: 1}), gcOdo(0, 0.33, 0.075, {lcd: 1}), gcLamps(0.3, -0.33, 1, 0.06)],
  scrArc: c => [gcD('tach', -0.86, 0.04, 0.45, {a0: -140, a1: 60, r0: 0.62, gearIn: 1}), {t: 'd', k: 'speed', x: 0.86, y: 0.04, r: 0.45, a0: -60, a1: 140, r0: 0.62, digit: 1}, ...['fuel', 'temp', 'oil', 'volt'].map((k, i) => gcD(k, (i - 1.5) * 0.24, -0.2, 0.115, {bare: 1, nw: 1})), {t: 'card', x: 0, y: 0.18, w: 0.8, h: 0.34}, gcOdo(0, 0.24, 0.08, {lcd: 1}), gcLamps(0, 0.06, 2, 0.055), gcGear(-0.86, 0.04, 0.24)],
  scrBar: c => [{t: 'strip', k: 'tach', x: 0, y: -0.3, w: 2.4, h: 0.3, bow: 0, fill: 1}, gcNum(0, 0.16, 0.42, {}), gcGear(-0.6, 0.16, 0.34), {t: 'segv', k: 'temp', x: -1.12, y: 0.32, w: 0.4, h: 0.06}, {t: 'segv', k: 'fuel', x: 1.12, y: 0.32, w: 0.4, h: 0.06}, gcOdo(0.72, 0.1, 0.08, {lcd: 1}), gcLamps(0.6, 0.2, 2, 0.065)],
  // a pair of dials either side of a small screen with the digital speed
  scrMid: c => { const a = c.tl ? 0.87 : -0.87; return [gcD('speed', a, 0, 0.46), gcD('tach', -a, 0, 0.46), {t: 'card', x: 0, y: -0.02, w: 0.7, h: 0.78, c: '#06080c'}, gcNum(0, -0.12, 0.26, {on: '#f2f6fa'}), gcGear(0, 0.12, 0.17), {t: 'segv', k: 'temp', x: -0.17, y: 0.28, w: 0.26, h: 0.045, c: c.scol}, {t: 'segv', k: 'fuel', x: 0.17, y: 0.28, w: 0.26, h: 0.045, c: c.scol}, gcLamps(0, -0.37, 2, 0.05)]; },
  // the Tesla's: a thin digital speed, a power bar and the battery
  tesla: c => [gcNum(0, -0.12, 0.5, {on: '#f4f6f8', thin: 1}), {t: 'power', x: 0, y: 0.28, w: 1.7, h: 0.05}, {t: 'segv', k: 'fuel', x: 1.05, y: -0.12, w: 0.42, h: 0.12, solid: 1, c: '#5fc46a'}, gcGear(-1.05, -0.12, 0.26), gcLamps(-0.7, -0.16, 1, 0.065)],
  // the big truck: speedometer and tachometer, and a wall of small gauges running on toward the door
  semi: c => [gcD('speed', -0.26, 0, 0.42), gcD('tach', 0.77, 0, 0.42), ...['air', 'air', 'oil', 'temp', 'fuel', 'volt', 'pyro', 'boost'].map((k, i) => gcD(k, -0.83 - (i % 4) * 0.315, i < 4 ? -0.2 : 0.2, 0.155)), gcGear(0.255, -0.36, 0.13), gcLamps(0.255, -0.24, 1, 0.055)],
  // the VW Cabrio's and the 1991 Celica's, as their dashes have them
  vw3: c => [gcD('tach', -0.82, -0.05, 0.42, {unitY: -0.24}), gcD('speed', 0.82, -0.05, 0.42, {unitY: -0.24}), gcD('temp', -0.82, 0.22, 0.13, {bare: 1}), gcD('fuel', 0.82, 0.22, 0.13, {bare: 1}), {t: 'dots', x: 0, y: -0.3}, gcGear(0, 0.12, 0.16), gcLamps(0.24, -0.2), gcOdo(0, 0.34, 0.075, {lcd: '#9fd8a8', b: '#0d1a10'})],
  t180: c => [gcD('speed', -0.6, 0.02, 0.44), gcD('tach', 0.6, 0.02, 0.44), gcD('fuel', -1.24, 0.1, 0.18), gcD('temp', 1.24, 0.1, 0.18), gcGear(0, -0.32, 0.16), gcLamps(0, -0.14)]
};
// The small gauges: where the needle is (0 to 1), what stands on the scale, the word on it, and the red part
const gcOil = () => S.engineOn ? clamp(0.25 + S.rpm / CFG.redline * 0.55, 0, 1) : 0;
const GC_SMALL = {
  fuel: {f: () => fuelFrac(), l: ['E', '', 'F'], w: 'FUEL', red: [0, 0.1]},
  temp: {f: () => tempFrac(), l: ['C', '', 'H'], n: ['100', '', '260'], w: 'TEMP', red: [5 / 6, 1]},
  oil: {f: gcOil, l: ['0', '40', '80'], w: 'OIL', red: [0, 0.1]},
  oilt: {f: () => tempFrac() * 0.9, l: ['60', '', '150'], w: 'OIL °C', red: [0.86, 1]},
  volt: {f: () => S.engineOn ? 0.62 : 0.42, l: ['8', '', '18'], w: 'VOLTS'},
  amp: {f: () => S.engineOn ? 0.58 : 0.42, l: ['−', '0', '+'], w: 'AMPS'},
  boost: {f: () => clamp(boostNow() * (CFG.boostPsi || 0) / gcBoostTop(), 0, 1), l: () => ['0', '', String(gcBoostTop())], w: 'BOOST'},
  vac: {f: () => S.engineOn ? clamp(0.85 - S.thr * 0.7, 0, 1) : 0, l: ['', '', ''], w: 'ECON'},
  air: {f: () => S.engineOn ? 0.8 : 0.7, l: ['0', '', '150'], w: 'AIR', red: [0, 0.4]},
  pyro: {f: () => clamp(S.thr * S.rpm / CFG.redline, 0, 1), l: ['', '', ''], w: 'PYRO', red: [0.85, 1]},
  clock: {f: () => 0, l: ['', '', ''], w: ''}
};
const gcBoostTop = () => Math.max(10, Math.ceil(((CFG.boostPsi || 0) + 2) / 5) * 5);
const gcMins = () => typeof SM3 !== 'undefined' && SM3.on && CAREER && CAREER.clock !== undefined ? CAREER.clock : (() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); })();
const gcMph = () => Math.abs(S.v) * (UNITS === 'mph' ? 2.23694 : 3.6);

// ---- A car's cluster, worked out from its line (or its year, make and speed), for the units and engine it has now
// What a car's own top speed is, in mph, near enough: the power against the air, or its gearing if that runs out first
function gcTopSpeed(car) {
  const P = (parseFloat(car.hp) || 100) * 746 * 0.85, A = (car.cda || car.dragA || 0.72) * 0.6, m = car.mass || 1400; let v = 5;
  while (v < 130 && (m * 0.12 + A * v * v) * v < P) v += 0.5;
  const n = car.ratios && Math.max(...Object.keys(car.ratios).map(Number)), g = n > 0 && car.fd && car.redline ? car.redline * Math.PI / 30 / (car.ratios[n] * car.fd) * (car.r || 0.31) : 999;
  return Math.min(v, g) * 2.23694;
}
function gcAuto(body) {
  const car = CARS[body], y = car.year || 1990, r = ROSTER.find(q => q.body === body), make = r ? r.name.split(' ')[0] : '', truck = r ? isTruck(r) : false, top = gcTopSpeed(car);
  const us = ['Chevrolet', 'Pontiac', 'Ford', 'Buick', 'Lincoln', 'Dodge', 'Ram', 'Jeep', 'GMC', 'Oldsmobile', 'Plymouth', 'Cadillac', 'Chrysler', 'Mercury', 'AMC'].includes(make);
  const st = us ? y < 1960 ? 'us50' : y < 1970 ? (make === 'Dodge' || make === 'Plymouth' ? 'mopar' : make === 'Pontiac' ? 'pont60' : 'us60') : y < 1980 ? 'us70' : y < 1990 ? 'us80' : y < 2000 ? 'us90' : y < 2010 ? 'us00' : y < 2020 ? 'us10' : 'scrBlue'
    : make === 'BMW' ? y < 1990 ? 'bmw80' : y < 2000 ? 'bmw90' : 'bmwM' : make === 'Porsche' ? 'por' : make === 'Audi' ? 'audi' : make === 'Mercedes-Benz' ? 'merc' : make === 'Volkswagen' ? y < 1975 ? 'vwOld' : y < 1993 ? 'vw80' : y < 2010 ? 'vwBlue' : 'vwNew'
    : make === 'Ferrari' ? 'ferF' : make === 'Lamborghini' ? 'lambo' : make === 'Alfa' ? 'alfa' : make === 'Volvo' ? 'volvo' : make === 'Honda' || make === 'Acura' ? y < 2001 ? 'honda80' : 'crv' : make === 'Nissan' ? y < 1995 ? 'nis80' : 'z33'
    : make === 'Mazda' ? y < 1992 ? 'maz80' : 'fd' : make === 'Subaru' ? y < 1990 ? 'sub80' : y < 2010 ? 'subRed' : 'subNew' : y < 1970 ? 'jp60' : y < 1980 ? 'jp70' : y < 1990 ? 'toy80' : y < 2000 ? 'toy90' : y < 2020 ? 'toy00' : 'scr';
  const l = y < 1960 ? 'half' : y < 1970 ? (truck ? 'one' : us ? 'strip' : 'one') : y < 1980 ? (truck ? 'pods3' : 'twin') : y >= 2020 ? 'scrTwin' : truck ? 'twin4' : 'twin';
  const mph = us && y >= 1979 && y < 1985 ? 85 : [60, 80, 100, 120, 140, 160, 180, 200, 220].find(q => q >= top * 0.97) || 240;
  return {l, s: st, mph};
}
// Speedometer steps that divide evenly: what is numbered, and the ticks between
function gcBuild(body) {
  const key = body + UNITS + CFG.gaugeMax + '|' + CFG.redZone + CFG.engineKey + (CFG.turbo || CFG.sc ? CFG.boostPsi : 0) + (CFG.electric ? 'e' : '');
  if (GC.build.key === key) return GC.build;
  const line = Object.assign(gcAuto(body), typeof GC_CARS !== 'undefined' ? GC_CARS[body] : null), st = Object.assign({}, GC_BASE, GC_ST[line.s], line.st), mph = UNITS === 'mph';
  const stock = CFG.engineKey === body || !CFG.engineKey, kph = !mph;
  const list = GC_LAY[line.l](line).map(I => Object.assign({}, I));
  // the speedometer's figures: to line.mph by line.step (or by tens, twenties when it goes past 140), odd fives if line.five
  const top = kph ? line.kph || Math.ceil(line.mph * 1.609 / 20 - 0.15) * 20 : line.mph, five = line.five && !kph, step = kph ? 20 : line.step || (top > 140 ? 20 : 10);
  const rMax = Math.max(stock && line.rpm ? line.rpm * 1000 : 0, CFG.gaugeMax);
  for (const I of list) {
    I.st = st;
    if (I.k === 'speed') {
      Object.assign(I, {max: top, step, first: five ? 5 : 0, unit: kph ? 'km/h' : 'MPH', val: gcMph, hi: line.hi55 && !kph ? 55 : 0, dual: st.dual && line.dual !== 0});
      const o = line.sp; if (o && I.t === 'd' && !I.fan) Object.assign(I, o);
      if (I.a1 - I.a0 <= 200 && !I.fan && top >= 120 && I.step === 10) I.step = 20;
      I.over = line.over !== undefined ? line.over : top <= 85 && !kph ? 0.13 : 0.03;
    } else if (I.k === 'tach') {
      const n = rMax / 1000, big = n > 12 ? 2000 : n <= 4 && !line.semi ? 500 : 1000;
      Object.assign(I, {max: rMax, step: big, first: 0, unit: line.r100 ? 'RPM x100' : line.runit || 'RPM x1000', div: line.r100 ? 100 : 1000, val: () => S.rpm, red: CFG.redZone, over: 0.03});
      if (line.r100) I.step = Math.max(1000, big);
      const o = line.ta; if (o && I.t === 'd' && !I.fan) Object.assign(I, o);
    } else if (I.k && GC_SMALL[I.k]) { const q = GC_SMALL[I.k]; Object.assign(I, {max: 1, val: q.f, small: q, over: 0}); }
    if (I.t === 'd' && !I.small) { if (I.a0 === undefined) I.a0 = st.a0 ?? -135; if (I.a1 === undefined) I.a1 = st.a1 ?? 135; if (I.sq === undefined) I.sq = line.sq; }
    if (I.small && I.t === 'd') gcSmallArc(I, st, line);
  }
  return (GC.build = {key, body, list, st, line, ext: line.l === 'semi' ? [-2.05, 1.35] : [-1.5, 1.5], tach: list.some(I => I.k === 'tach' || I.t === 'seg')});
}
// How a small gauge's needle swings: a fan over a pivot low in the dial, half a turn, or most of the way round
function gcSmallArc(I, st, line) {
  const m = I.bare ? 'fan' : line.small || st.sm;
  if (I.k === 'clock') { I.a0 = 0; I.a1 = 360; I.pv = 0; return; }
  if (m === 'round') { I.a0 = -120; I.a1 = 120; I.pv = 0; } else if (m === 'half') { I.a0 = -78; I.a1 = 78; I.pv = 0.12; } else { I.a0 = -52; I.a1 = 52; I.pv = 0.42; }
}
// Where a needle points: the value's angle in degrees, held at the peg a little past the last number
const gcAngle = (I, v) => I.a0 + (I.a1 - I.a0) * clamp(v / I.max, 0, 1 + (I.over || 0));
// Which cars have no tachometer of their own (they get one on the dash, since you shift by it)
const gcNoTach = body => { const c = GC_CARS[body] || gcAuto(body); return !!GC_LAY[c.l] && !!CARS[body] && (c.noTach || ['half', 'strip', 'stripPods', 'one', 'pods3'].includes(c.l) || (c.l === 'row4' && !!c.row && !c.row.includes('tach'))); };

// ---- The light: how dark it is where the car is (0 to 1), and whether the instruments are lit
function gcLight() {
  const mul = SHOWCASE ? null : todMulNow(), d = !SHOWCASE && isNightMap() ? 0.9 : mul ? clamp((0.86 - mul[1] / 255) / 0.42, 0, 1) : 0;
  return {d: Math.round(d * 6) / 6, lit: !!(S.lightsOn || (typeof flashOwn === 'function' && flashOwn()))};
}
const gcMix = (a, b, t) => { const p = glsCol(a), q = glsCol(b); return rgbS(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
function gcColors(st, L) {
  if (st.screen) return {face: st.face, ink: st.ink, need: st.need, ring: st.ring, dual: st.dual, red: st.red, hub: st.hub, core: st.core, yel: st.yel, L, glow: 0};
  const f = glsCol(st.face), light = f[0] + f[1] + f[2] > 380, d = L.d, dim = c => c ? gcMix(c, '#050506', d * 0.86) : c, up = light ? (d > 0.45 ? 1 : 0) : d;
  const on = L.lit ? st.night : '#77766f';
  return {face: dim(st.face), ink: gcMix(st.ink, on, up), need: gcMix(st.need, L.lit ? st.nneed || st.need : '#8a4a2a', d), ring: dim(st.ring), dual: st.dual && gcMix(st.dual, L.lit ? gcMix(st.night, '#101010', 0.4) : '#4a4a46', up),
    red: gcMix(st.red, L.lit ? '#ff3a28' : '#5a1a14', d), hub: dim(st.hub), core: dim(st.core), yel: st.yel, L, glow: L.lit ? d : 0};
}

// ---- Painting the faces (into the kept picture; everything here is in the picture's own pixels, d of them to a CSS pixel)
const gcAt = (X, Y, a, r) => [X + Math.sin(a * Math.PI / 180) * r, Y - Math.cos(a * Math.PI / 180) * r];
function gcFont(g, st, px, w) { g.font = `${w || st.fw} ${Math.max(4, px).toFixed(1)}px ${GC_FONT[st.font] || GC_FONT.sans}`; }
function gcRR(g, x, y, w, h, r, col) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } }
// How many numbers fit: the wanted step, doubled until no two neighbors touch at a readable size. place(v) gives a number's
// middle; the result keeps each number's box, which the tests read
function gcNumbers(g, st, I, want, d, place) {
  const div = I.div || 1, small = Math.max(want * 0.82, 7.4 * d);
  const more = I.k === 'speed' && I.step === 20 ? [1, 2, 3, 4, 8] : [1, 2, 4, 5, 8];   // 20, 40, 60... or 10, 20, 40, 50...
  for (let k = 0, step = I.step; k < 5; step = I.step * more[++k]) for (const px of k ? [Math.max(want, 7.4 * d)] : [Math.max(want, 7.4 * d), small]) {
    gcFont(g, st, px);
    const out = []; let ok = true;
    for (let v = I.first || 0; v <= I.max + 1e-6; v += step) {
      const s = String(+(v / div).toFixed(1)), w = g.measureText(s).width, h = px * 0.74, [x, y] = place(v, w, h), p = out[out.length - 1];
      if (p && Math.abs(p.x - x) < (p.w + w) / 2 + px * 0.16 && Math.abs(p.y - y) < (p.h + h) / 2 + px * 0.12) { ok = false; break; }
      out.push({v, s, x, y, w, h});
    }
    if (ok || k === 4) return {step, px, list: out};
  }
}
function gcTicks(I, step, len) {   // the ticks between the numbers: [value, 0 long / 1 middle / 2 short]; len: pixels per unit of value
  const T = [], subs = I.k === 'tach' ? (step / I.step >= 2 ? [2, 4, 10] : [5, 4, 2]) : step === 60 ? [6, 3] : step === 50 ? [5] : step >= 40 ? [8, 4, 2] : step >= 20 ? [10, 4, 2] : [5, 2];
  const n = subs.find(q => step / q * len >= 3.4) || 1, mid = n % 2 ? 0 : n / 2;
  for (let v = (I.first || 0) - (I.first ? step : 0), i = 0; v <= I.max + 1e-6; v = (I.first || 0) - (I.first ? step : 0) + ++i * step / n) if (v >= -1e-6) T.push([v, i % n === 0 ? 0 : i % n === mid ? 1 : 2]);
  return T;
}
function gcFace(g, I, C, st, X, Y, R, d) {
  const sm = !!I.small, out = I.sq ? 0.93 : 0.94, A = v => I.a0 + (I.a1 - I.a0) * v / I.max;
  if (I.fan) {   // a half-round window
    const a = (I.a0 - 7) * Math.PI / 180 - Math.PI / 2, b = (I.a1 + 7) * Math.PI / 180 - Math.PI / 2;
    if (!I.nob) { g.beginPath(); g.arc(X, Y, R, a, b); g.arc(X, Y, R * I.fan * 0.92, b, a, true); g.closePath(); g.fillStyle = C.face; g.fill(); if (C.ring) { g.strokeStyle = C.ring; g.lineWidth = R * 0.03; g.stroke(); } }
  } else if (!I.bare) {
    if (I.sq) { gcRR(g, X - R, Y - R, 2 * R, 2 * R, R * 0.1, C.face); g.strokeStyle = C.ring || 'rgba(255,255,255,0.14)'; g.lineWidth = Math.max(1, R * 0.02); g.stroke(); }
    else {
      g.fillStyle = C.face; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill();
      if (C.core && !sm) { g.fillStyle = C.core; g.beginPath(); g.arc(X, Y, R * (st.core === '#b8241c' ? 0.7 : 0.45), 0, 7); g.fill(); if (st.core === '#b8241c') { g.fillStyle = C.face; g.beginPath(); g.arc(X, Y, R * 0.44, 0, 7); g.fill(); } }
      if (C.ring) { const w = Math.max(1, R * (st.ringW || 0.045)); g.strokeStyle = C.ring; g.lineWidth = w; g.beginPath(); g.arc(X, Y, R - w / 2, 0, 7); g.stroke(); }
    }
  }
  if (sm) { gcSmallFace(g, I, C, st, X, Y, R, d); return; }
  const arc = (r, v0, v1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.arc(X, Y, r, (A(v0) - 90) * Math.PI / 180, (A(v1) - 90) * Math.PI / 180); g.stroke(); };
  // the redline, in the car's own way
  if (I.red !== undefined && I.red < I.max) {
    if (C.yel) arc(R * 0.89, I.red * 0.92, I.red, R * 0.09, C.yel);
    if (st.rk === 'band') arc(R * 0.89, I.red, I.max, R * 0.1, C.red);
    else if (st.rk === 'line') arc(R * 0.925, I.red, I.max, Math.max(1.5, R * 0.035), C.red);
    else if (st.rk === 'hatch') { g.strokeStyle = C.red; g.lineWidth = Math.max(1, R * 0.03); const n = Math.max(3, Math.round((I.max - I.red) / I.max * 40)); for (let i = 0; i <= n; i++) { const a = A(I.red + (I.max - I.red) * i / n), p = gcAt(X, Y, a, R * 0.8), q = gcAt(X, Y, a, R * out); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  }
  if (C.glow > 0.3) { g.shadowColor = C.ink; g.shadowBlur = R * 0.05 * C.glow; }
  const want = st.num * R * (I.fan ? (I.fan > 0.6 ? 0.5 : I.nob ? 0.7 : 0.6) : I.digit || I.r0 > 0.5 ? 0.86 : 1) * (I.sq ? 0.95 : 1);
  const N = gcNumbers(g, st, I, want, d, (v, w, h) => { const a = A(v), s = Math.abs(Math.sin(a * Math.PI / 180)), c = Math.abs(Math.cos(a * Math.PI / 180)); return gcAt(X, Y, a, R * 0.815 - Math.max(h * 0.62, (s * w + c * h) / 2 + R * 0.03)); });
  I.num = N; I.px = {X, Y, R};
  const len = R * 0.9 * Math.abs(I.a1 - I.a0) * Math.PI / 180 / I.max;
  for (const [v, k] of gcTicks(I, N.step, len)) {
    const a = A(v), hot = I.red !== undefined && v >= I.red - 1, p = gcAt(X, Y, a, R * (k === 0 ? 0.83 : k === 1 ? 0.86 : 0.89)), q = gcAt(X, Y, a, R * out);
    g.strokeStyle = hot && st.rk !== 'line' && st.rk !== 'hatch' ? (st.rk === 'num' ? C.red : C.ink) : C.ink; g.lineCap = 'butt'; g.lineWidth = Math.max(0.8, R * (k === 0 ? 0.03 : k === 1 ? 0.02 : 0.012));
    g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke();
  }
  g.textAlign = 'center'; g.textBaseline = 'middle'; gcFont(g, st, N.px);
  for (const q of N.list) { g.fillStyle = (I.hi && q.v === I.hi) ? '#ff8a2a' : I.red !== undefined && q.v >= I.red && st.rk === 'num' ? C.red : C.ink; g.fillText(q.s, q.x, q.y + N.px * 0.04); }
  g.shadowBlur = 0;
  // the small ring in the other unit
  const css = R / d;
  if (I.dual && C.dual && css >= 46 && !I.fan && !I.digit) {
    const mph = UNITS === 'mph', k = mph ? 1.609 : 1 / 1.609, tp = I.max * k, s0 = mph ? (tp > 200 ? 40 : 20) : 20, px = Math.max(R * 0.088, 5.6 * d), inner = R * 0.815 - N.px * 1.35, rn = inner - px * 0.95;
    gcFont(g, st, px, 500); g.fillStyle = C.dual; g.strokeStyle = C.dual; g.lineWidth = Math.max(0.7, R * 0.012);
    for (let q = s0; q <= tp; q += s0) { const a = A(q / k), t = gcAt(X, Y, a, rn - px * 0.3), p = gcAt(X, Y, a, inner), e = gcAt(X, Y, a, inner + R * 0.035); g.fillText(String(q), t[0], t[1]); g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); }
  }
  // what it reads
  if (css > 24 && !I.digit && !I.r0 && !I.nou) { gcFont(g, st, Math.max(R * 0.1, 5.2 * d), 500); g.fillStyle = gcMix(C.ink, C.face, 0.25); const p = I.nob ? gcAt(X, Y, -28, R * 0.5) : I.fan ? [X, Y - R * (I.fan + 0.05)] : [X, Y + R * (I.unitY ?? (I.k === 'speed' ? 0.34 : 0.5))]; const u = I.fan ? I.unit : [I.unit, I.k === 'tach' ? I.unit.split(' ')[1] || '' : ''].find(t => g.measureText(t).width < R * (I.k === 'tach' ? 0.74 : 0.5)); if (u && (!I.fan || I.fan < 0.6 || I.nob)) g.fillText(u, p[0], p[1]); }   // (left out where it would run into the numbers)
}
// A small gauge's scale: end marks, ticks, its word and its red part
function gcSmallFace(g, I, C, st, X, Y, R, d) {
  const q = I.small, cy = Y + I.pv * R, sr = R * (I.pv > 0.3 ? 1.12 : I.pv > 0 ? 0.86 : 0.8), css = R / d, rad = a => (a - 90) * Math.PI / 180;
  if (I.k === 'clock') { g.strokeStyle = C.ink; for (let i = 0; i < 12; i++) { const a = i * 30, p = gcAt(X, Y, a, R * (i % 3 ? 0.78 : 0.68)), e = gcAt(X, Y, a, R * 0.88); g.lineWidth = Math.max(1, R * (i % 3 ? 0.03 : 0.06)); g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); } return; }
  g.lineCap = 'butt'; g.lineWidth = Math.max(1, R * 0.05); g.strokeStyle = C.ink; g.beginPath(); g.arc(X, cy, sr, rad(I.a0), rad(I.a1)); g.stroke();
  if (q.red) { g.strokeStyle = C.red; g.lineWidth = Math.max(1.6, R * 0.13); g.beginPath(); g.arc(X, cy, sr - R * 0.05, rad(I.a0 + (I.a1 - I.a0) * q.red[0]), rad(I.a0 + (I.a1 - I.a0) * q.red[1])); g.stroke(); }
  g.strokeStyle = C.ink;
  for (let i = 0; i <= 4; i++) { const a = I.a0 + (I.a1 - I.a0) * i / 4, p = gcAt(X, cy, a, sr - R * (i % 2 ? 0.12 : 0.22)), e = gcAt(X, cy, a, sr); g.lineWidth = Math.max(1, R * (i % 2 ? 0.04 : 0.07)); g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.ink;
  const px = Math.max(R * 0.27, 5.4 * d); if (css < 7) return;
  if (css > 9.5) {
    const L = typeof q.l === 'function' ? q.l() : q.l; gcFont(g, st, px, 700);
    for (const [i, a] of [[0, I.a0], [2, I.a1]]) { const p = I.pv > 0.3 ? gcAt(X, cy, a * 0.93, sr - R * 0.44) : I.pv > 0 ? [X + (i ? 1 : -1) * R * 0.6, cy + R * 0.22] : gcAt(X, cy, a, sr - R * 0.4); g.fillText(L[i], p[0], p[1]); }
  }
  if (!I.nw) { gcFont(g, st, Math.max(R * 0.22, 4.8 * d), 500); g.fillStyle = gcMix(C.ink, C.face, 0.2); g.fillText(q.w, X, Y + R * (I.pv > 0.3 ? 0.72 : I.pv > 0 ? 0.62 : 0.6)); }
}
function gcPanel(g, P, C, x0, y0, w, h, U) {
  const dim = c => gcMix(c, '#050506', P.k === 'screen' ? 0 : C.L.d * 0.8), r = U * 0.2;
  gcRR(g, x0, y0, w, h, r, dim(P.c));
  if (P.k === 'screen') return;
  g.save(); gcRR(g, x0, y0, w, h, r); g.clip();
  if (P.k === 'wood') for (let i = 0; i < 26; i++) { const y = y0 + h * (i + 0.5) / 26 + Math.sin(i * 2.4) * U * 0.012; g.strokeStyle = i % 3 ? 'rgba(20,8,0,0.16)' : 'rgba(255,200,140,0.09)'; g.lineWidth = U * (0.006 + 0.008 * ((i * 7) % 5) / 5); g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo(x0 + w * 0.3, y + U * 0.05 * Math.sin(i * 1.7), x0 + w * 0.65, y - U * 0.06 * Math.cos(i * 1.1), x0 + w, y + U * 0.02); g.stroke(); }
  else if (P.k === 'turned') { const s = U * 0.115; for (let j = 0; j * s < h + s; j++) for (let i = 0; i * s < w + s; i++) { const cx = x0 + i * s + (j % 2) * s / 2, cy = y0 + j * s; g.lineWidth = U * 0.008; for (let k = 1; k < 4; k++) { g.strokeStyle = k % 2 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(cx, cy, s * 0.17 * k, 0, 7); g.stroke(); } } }
  else if (P.k === 'brushed') for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'; g.lineWidth = U * 0.006; const y = y0 + h * ((i * 37) % 60) / 60; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.stroke(); }
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = U * 0.012; gcRR(g, x0, y0, w, h, r); g.stroke();
}
// The whole standing picture: U pixels to a cluster unit, d pixels to a CSS pixel
function gcPaint(B, U, d, L) {
  const c = document.createElement('canvas'), [e0, e1] = B.ext, st = B.st, C = gcColors(st, L);
  c.width = Math.ceil((e1 - e0) * U); c.height = Math.ceil(U * 1.04);
  const g = c.getContext('2d'), ox = -e0 * U, oy = c.height / 2;
  g.lineJoin = 'round';
  if (st.panel) gcPanel(g, st.panel, C, ox + (e0 + 0.09) * U, oy - 0.495 * U, (e1 - e0 - 0.18) * U, 0.99 * U, U);
  for (const I of B.list) {
    const X = ox + I.x * U, Y = oy + I.y * U, R = I.r * U;
    if (I.t === 'pod') { g.fillStyle = C.face; if (I.sq) gcRR(g, X - R, Y - R, 2 * R, 2 * R, R * 0.1, C.face); else { g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); } g.strokeStyle = C.ring || 'rgba(255,255,255,0.14)'; g.lineWidth = Math.max(1, R * (I.sq ? 0.02 : st.ringW || 0.045)); if (I.sq) gcRR(g, X - R, Y - R, 2 * R, 2 * R, R * 0.1); else { g.beginPath(); g.arc(X, Y, R - g.lineWidth / 2, 0, 7); } g.stroke(); }
    else if (I.t === 'card') { gcRR(g, X - I.w * U / 2, Y - I.h * U / 2, I.w * U, I.h * U, U * 0.05, I.c || gcMix(st.face, '#ffffff', 0.045)); }
    else if (I.t === 'lcd') { gcRR(g, X - I.w * U / 2, Y - I.h * U / 2, I.w * U, I.h * U, U * 0.03, L.lit || L.d < 0.3 ? I.c : gcMix(I.c, '#000000', 0.4)); }
    else if (I.t === 'd') gcFace(g, I, C, st, X, Y, R, d);
    else if (I.t === 'strip') gcStripFace(g, I, C, st, X, Y, U, d);
    else if (I.t === 'b') {
      const w = I.w * U, h = I.h * U, q = I.small, px = Math.max(Math.min(h * 0.34, w * 0.15), 4.4 * d); gcRR(g, X - w / 2, Y - h / 2, w, h, h * 0.16, C.face); g.strokeStyle = C.ring || 'rgba(255,255,255,0.16)'; g.lineWidth = Math.max(1, U * 0.008); g.stroke();
      g.strokeStyle = C.ink; for (let i = 0; i <= 4; i++) { const x = X - w * 0.4 + w * 0.8 * i / 4; g.lineWidth = Math.max(1, U * (i % 2 ? 0.006 : 0.011)); g.beginPath(); g.moveTo(x, Y - h * 0.4); g.lineTo(x, Y - h * (i % 2 ? 0.24 : 0.14)); g.stroke(); }
      if (q.red) { g.fillStyle = C.red; g.fillRect(X - w * 0.4 + w * 0.8 * q.red[0], Y - h * 0.42, w * 0.8 * (q.red[1] - q.red[0]), h * 0.1); }
      g.fillStyle = C.ink; g.textBaseline = 'middle'; g.textAlign = 'center'; gcFont(g, st, px); const lab = typeof q.l === 'function' ? q.l() : q.l; g.fillText(lab[0], X - w * 0.38, Y + h * 0.22); g.fillText(lab[2], X + w * 0.38, Y + h * 0.22); gcFont(g, st, px * 0.88, 500); if (g.measureText(q.w).width < w * 0.58) g.fillText(q.w, X, Y + h * 0.24);
    }
    else if (I.t === 'gear' && st.panel && st.panel.k !== 'screen') gcRR(g, X - I.s * U * 0.62, Y - I.s * U * 0.58, I.s * U * 1.24, I.s * U * 1.12, U * 0.02, '#0a0a0b');
    else if (I.t === 'seg') {   // the numbers round a lit tachometer
      const max = B.rMax || CFG.gaugeMax, n = max / 1000; gcFont(g, st, Math.max(0.1 * U, 7 * d), 700); g.fillStyle = '#ffb06a'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= n; i += n > 12 ? 2 : 1) { const p = gcAt(X, Y, I.a0 + (I.a1 - I.a0) * i / n, R - 0.17 * U); g.fillText(String(i), p[0], p[1]); }
    }
  }
  return {cv: c, C, ox, oy};
}
function gcStripFace(g, I, C, st, X, Y, U, d) {
  const w = I.w * U, h = I.h * U, x0 = X - w / 2, y0 = Y - h / 2, xv = v => X + w * (-0.44 + 0.88 * v / I.max);
  if (!I.fill) { gcRR(g, x0, y0, w, h, U * 0.03, C.face); g.strokeStyle = C.ring || 'rgba(255,255,255,0.16)'; g.lineWidth = Math.max(1, U * 0.014); g.stroke(); }
  const bow = v => { const t = v / I.max * 2 - 1; return I.bow * U * t * t; }, ny = Y - h * (I.fill ? -0.32 : 0.16), N = gcNumbers(g, st, I, h * (I.fill ? 0.3 : 0.28), d, v => [xv(v), ny + bow(v)]);
  I.num = N; if (C.glow > 0.3) { g.shadowColor = C.ink; g.shadowBlur = U * 0.03 * C.glow; }
  if (!I.fill) for (const [v, k] of gcTicks(I, N.step, w * 0.88 / I.max)) { const x = xv(v), yb = Y + h * 0.1 + bow(v); g.strokeStyle = C.ink; g.lineWidth = Math.max(0.8, U * (k === 0 ? 0.013 : 0.007)); g.beginPath(); g.moveTo(x, yb); g.lineTo(x, yb + h * (k === 0 ? 0.24 : k === 1 ? 0.17 : 0.12)); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; gcFont(g, st, N.px); for (const q of N.list) { g.fillStyle = I.hi && q.v === I.hi ? '#ff8a2a' : I.red !== undefined && q.v >= I.red ? C.red : C.ink; g.fillText(q.s, q.x, q.y); }
  g.shadowBlur = 0;
}

// ---- Each frame: the kept picture, then what moves
function gcPic(B, U, d, key) {
  const L = gcLight(), k = `${key}|${B.st.screen ? 0 : L.d + (L.lit ? 'l' : '')}|${d}`;
  let P = GC.pics.find(p => p.k === k && Math.abs(p.U / U - 1) < 0.04);
  if (!P) {
    P = Object.assign(gcPaint(B, U * d, d, L), {k, U}); GC.nBuilt++;
    GC.pics = GC.pics.filter(p => p.k !== k); GC.pics.push(P); if (GC.pics.length > 9) GC.pics.shift();
  }
  return P;
}
function gcNeedle(x, y, r, a, I, C, st) {
  const t = a * Math.PI / 180, s = Math.sin(t), c = Math.cos(t), kind = st.nk, w = Math.max(1.1, r * (I.small ? 0.075 : kind === 'line' ? 0.028 : kind === 'blade' ? 0.05 : kind === 'wedge' ? 0.065 : 0.042)), r0 = I.r0 ? r * I.r0 : I.fan ? r * I.fan : I.small ? 0 : -r * 0.2, r1 = r * (I.small ? (I.pv > 0.3 ? 1.05 : 0.78) : 0.9);
  const P = (q, o) => [x + s * q + c * o, y - c * q + s * o], tip = kind === 'taper' || kind === 'wedge' ? 0.35 : 0.8;
  ctx.fillStyle = C.need; ctx.beginPath(); ctx.moveTo(...P(r0, -w)); ctx.lineTo(...P(r1 - w, -w * tip)); ctx.lineTo(...P(r1, 0)); ctx.lineTo(...P(r1 - w, w * tip)); ctx.lineTo(...P(r0, w)); ctx.closePath(); ctx.fill();
  if (!I.r0 && !I.fan) { ctx.fillStyle = C.hub; ctx.beginPath(); ctx.arc(x, y, r * (I.small ? 0.14 : 0.1), 0, Math.PI * 2); ctx.fill(); }
}
const gcGearText = () => S.gear === 0 ? 'N' : S.gear === -1 ? 'R' : CFG.electric || CFG.cvt ? 'D' : CFG.auto ? 'D' + (S.agear || 1) : String(S.gear);
// The warning lamps that are lit now: [text, color] or a symbol. Oil and battery come on with the engine stopped, as in a real car
function gcLampList() {
  const L = [], blink = Math.floor(S.t * 2.5) % 2 === 0;
  if (S.hot && blink) L.push(['TEMP', '#c4161c']);
  if (!S.engineOn && !CFG.electric && !S.autoStop) L.push(['OIL', '#c4161c'], ['BATT', '#c4161c']);
  if (S.handOn) L.push(['BRAKE', '#c4161c']);
  if (S.vtec) L.push(['VTEC', '#3fa34d']);
  if (tractionLit()) L.push(['trac']);
  if (S.low) L.push(['4LO', '#2f9e5a']); else if (S.fwd) L.push(['4WD', '#2f9e5a']);
  if (S.regenMode) L.push(['REGEN', S.regenOn ? '#2f9e5a' : '#25502f']);
  if (S.autoStop) L.push(['STOP', '#2f9e5a']);
  if (fuelFrac() < 0.1) L.push(['FUEL', '#c47a10']);
  if ((flashOwn() ?? S.lightsOn) && !CFG.horse) L.push(['head']);
  return L;
}
function gcLampDraw(x, y, U, I) {
  const L = gcLampList(), h = I.s * U, w = h * 2.3;
  L.slice(0, 6).forEach(([t, col], i) => {
    const px = x + (i % I.n - (I.n - 1) / 2) * w * 1.08, py = y + Math.floor(i / I.n) * h * 1.2;
    if (t === 'trac') tractionIcon(px, py - h * 0.1, h * 1.2); else if (t === 'head') headlampIcon(px, py, h * 1.25);
    else { rrect(px - w / 2, py - h / 2, w, h, h * 0.2, col); ctx.fillStyle = '#fff'; ctx.font = `700 ${(h * 0.74).toFixed(1)}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.fillText(t, px, py + h * 0.04); }
  });
}
// The miles on it: the story car's own, or a figure that suits its age; this drive's distance on top
function gcMiles() {
  if (typeof CAREER_CAR !== 'undefined' && CAREER_CAR && CAREER_CAR.miles !== undefined) return CAREER_CAR.miles + (S.odo || 0) / 1609.34;
  let h = 7; for (const c of CFG.body) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return clamp(2026 - ((CARS[CFG.body] || {}).year || 1990), 0.2, 14) * (2600 + h % 5200) + h % 997 + (S.odo || 0) / 1609.34;
}
function gcOdoDraw(x, y, h, o, C) {
  const v = gcMiles() * (UNITS === 'mph' ? 1 : 1.609), s = String(Math.floor(v) % 1000000), w = h * 3.7;
  if (h < 3.4) return;
  if (o.lcd) { if (o.b) rrect(x - w / 2, y - h / 2, w, h, h * 0.15, o.b); ctx.fillStyle = o.lcd === 1 ? C.ink : o.lcd; ctx.font = `500 ${(h * 0.92).toFixed(1)}px "IBM Plex Mono", monospace`; ctx.fillText(s, x, y + h * 0.05); return; }
  const n = 6, cw = w / n, t = (s + Math.floor(v * 10) % 10).padStart(n, '0').slice(-n);   // drums: five digits and the tenths, white on black, the last black on white
  ctx.fillStyle = C.L.d > 0.4 ? '#16161a' : '#050506'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = C.L.d > 0.4 ? '#8a8880' : '#d8d6ce'; ctx.fillRect(x + w / 2 - cw, y - h / 2, cw, h);
  ctx.font = `500 ${(h * 0.86).toFixed(1)}px "IBM Plex Mono", monospace`;
  for (let i = 0; i < n; i++) { ctx.fillStyle = i === n - 1 ? '#101012' : C.L.d > 0.4 ? gcMix(C.ink, '#000000', 0.25) : '#e4e2da'; ctx.fillText(t[i], x - w / 2 + cw * (i + 0.5), y + h * 0.05); }
}
// The cluster, its middle at (cx, cy) on the screen, h pixels high (and three times as wide)
function gcDraw(cx, cy, h) {
  if (!(h > 4) || !isFinite(cx + cy + h) || h > 4000) return;
  const B = gcBuild(CFG.body), d = ctx.getTransform().a || 1, P = gcPic(B, h, d, B.key), C = P.C, st = B.st, U = h, z = U / P.U / d;
  ctx.drawImage(P.cv, cx - P.ox * z, cy - P.oy * z, P.cv.width * z, P.cv.height * z);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lcd = (CARS[CFG.body].year || 1990) >= 1998;
  for (const I of B.list) {
    const x = cx + I.x * U, y = cy + I.y * U;
    if (I.t === 'd') {
      const r = I.r * U;
      if (I.k === 'speed' && !I.digit && !B.list.some(q => q.t === 'odo')) { if (I.fan) gcOdoDraw(x, y - r * (I.fan > 0.6 ? 0.685 : 0.3), r * (I.fan > 0.6 ? 0.055 : 0.09), {}, C); else gcOdoDraw(x, y + r * (I.odoY ?? 0.62), r * 0.135, lcd ? {lcd: st.face[1] > '8' ? '#1a2a1a' : '#ffb060', b: st.face[1] > '8' ? '#9fb09a' : '#0d0906'} : {}, C); }
      if (I.k === 'clock') { const m = gcMins(); for (const [f, len] of [[m / 720, 0.5], [m % 60 / 60, 0.8]]) gcNeedle(x, y, r * len / 0.78, f * 360, I, {need: C.ink, hub: C.hub}, st); continue; }
      gcNeedle(x, I.small ? y + I.pv * r : y, r, gcAngle(I, I.val()), I, C, st);
      if (I.digit) { ctx.fillStyle = C.ink; ctx.font = `700 ${(r * 0.52).toFixed(1)}px ${GC_FONT[st.font]}`; ctx.fillText(String(Math.round(gcMph())), x, y + (I.k === 'tach' ? r * 0.1 : 0)); ctx.font = `500 ${(r * 0.13).toFixed(1)}px ${GC_FONT[st.font]}`; ctx.fillText(UNITS === 'mph' ? 'MPH' : 'km/h', x, y + r * (I.k === 'tach' ? 0.42 : 0.34)); }
    } else if (I.t === 'strip') {
      const w = I.w * U, hh = I.h * U, f = clamp(I.val() / I.max, 0, 1.03), xv = x + w * (-0.44 + 0.88 * f);
      if (I.fill) { const n = 48, fr = I.red / I.max; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; ctx.fillStyle = q < f ? (q > fr ? C.red : '#6fc4ff') : q > fr ? '#3a1210' : '#15222e'; ctx.fillRect(x + w * (-0.44 + 0.88 * i / n), y - hh * 0.42, w * 0.88 / n * 0.72, hh * 0.5); } }
      else if (I.slide) { ctx.fillStyle = C.need; ctx.fillRect(xv - Math.max(1, U * 0.008), y - hh * 0.46, Math.max(2, U * 0.016), hh * 0.92); }
      else { ctx.strokeStyle = C.need; ctx.lineWidth = Math.max(1.4, U * 0.016); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xv, y + hh * 0.0); ctx.lineTo(x + (xv - x) * 0.72, y + hh * 0.49); ctx.stroke(); }
    } else if (I.t === 'b') { const xv = x + I.w * U * (-0.4 + 0.8 * clamp(I.val(), 0, 1)); ctx.fillStyle = C.need; ctx.fillRect(xv - Math.max(0.8, U * 0.007), y - I.h * U * 0.44, Math.max(1.6, U * 0.014), I.h * U * 0.5); }
    else if (I.t === 'num') { ctx.fillStyle = I.c || I.on || C.ink; ctx.font = `${I.thin ? 500 : 700} ${(I.h * U).toFixed(1)}px ${GC_FONT.din}`; ctx.fillText(String(Math.round(gcMph())), x, y); ctx.font = `500 ${(Math.max(I.h * 0.24, 0.07) * U).toFixed(1)}px ${GC_FONT.din}`; if (I.h > 0.35) ctx.fillText(UNITS === 'mph' ? 'mph' : 'km/h', x + I.h * U * 1.02, y + I.h * U * 0.2); }
    else if (I.t === 'odo') gcOdoDraw(x, y, I.h * U, I, C);
    else if (I.t === 'gear') { ctx.fillStyle = st.screen ? C.ink : C.L.d > 0.4 && C.L.lit ? gcMix('#e8c84a', st.night, 0.35) : '#e8c84a'; ctx.font = `700 ${(I.s * U).toFixed(1)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillText(gcGearText(), x, y); gcCharge(x, y + I.s * U * 0.6, I.s * U); }
    else if (I.t === 'lamps') gcLampDraw(x, y, U, I);
    else if (I.t === 'seg') { const n = 40, f = clamp(S.rpm / CFG.gaugeMax, 0, 1), fr = CFG.redZone / CFG.gaugeMax; ctx.lineCap = 'butt'; ctx.lineWidth = I.w * U; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, a = k => (I.a0 + (I.a1 - I.a0) * k / n - 90) * Math.PI / 180; ctx.strokeStyle = q < f ? (q > fr ? I.hi : I.c) : q > fr ? '#3c120c' : '#2a1a10'; ctx.beginPath(); ctx.arc(x, y, I.r * U, a(i), a(i + 0.78)); ctx.stroke(); } }
    else if (I.t === 'segv') { const q = GC_SMALL[I.k], f = clamp(q.f(), 0, 1), n = I.solid ? 1 : 9, w = I.w * U, hh = I.h * U, bad = I.k === 'temp' ? f > 0.83 : f < 0.12, c = bad ? '#ff4a30' : I.c || '#8fc4f0';
      if (I.solid) { rrect(x - w / 2, y - hh / 2, w, hh, hh * 0.25, '#23282e'); rrect(x - w / 2, y - hh / 2, Math.max(hh * 0.4, w * f), hh, hh * 0.25, c); } else for (let i = 0; i < n; i++) { ctx.fillStyle = i < Math.round(f * n) ? c : 'rgba(255,255,255,0.1)'; ctx.fillRect(x - w / 2 + w * i / n, y - hh / 2, w / n * 0.76, hh); }
      ctx.fillStyle = c; ctx.font = `700 ${Math.max(hh * 0.95, U * 0.07).toFixed(1)}px "Barlow Condensed", sans-serif`; ctx.fillText(I.solid ? Math.round(f * 100) + '%' : q.w, x, y - hh / 2 - Math.max(hh * 0.6, U * 0.05)); }
    else if (I.t === 'power') { const p = clamp(S.ima || 0, -1, 1), w = I.w * U, hh = I.h * U; rrect(x - w / 2, y - hh / 2, w, hh, hh / 2, '#22262b'); if (p > 0.01) rrect(x, y - hh / 2, w / 2 * p, hh, hh / 2, '#e8eaec'); else if (p < -0.01) rrect(x + w / 2 * p, y - hh / 2, -w / 2 * p, hh, hh / 2, '#5fc46a'); }
    else if (I.t === 'dots') [['#c4161c', S.engineOn ? 0 : 1], ['#ff8a1a', tractionLit() ? 1 : 0], ['#5fc46a', S.regenMode ? 1 : 0], ['#2f6fd0', S.lightsOn ? 1 : 0]].forEach(([c, on], i) => { ctx.fillStyle = on ? c : 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(x, y + i * U * 0.085, Math.max(1.5, U * 0.024), 0, Math.PI * 2); ctx.fill(); });
  }
}
// A hybrid's (or an electric car's) charge under the gear letter, with what the motor is doing
function gcCharge(x, y, s) {
  if (!(CFG.hybrid || CFG.electric || CFG.eAxle || CFG.rearAssist)) return;
  const w = s * 1.7, h = Math.max(2, s * 0.16), bx = x - w / 2;
  rrect(bx, y, w, h, h * 0.3, '#1a1d22'); rrect(bx, y, Math.max(h, w * clamp(S.soc, 0, 1)), h, h * 0.3, S.soc < 0.2 ? '#c4161c' : '#d8d4c4');
  if (Math.abs(S.ima) > 0.02) { ctx.fillStyle = S.ima > 0 ? '#5fc46a' : '#4f9fdf'; ctx.fillRect(x, y + h * 1.4, (S.ima > 0 ? 1 : -1) * w / 2 * Math.min(1, Math.abs(S.ima)), h * 0.7); }
}
// One dial by itself, with the same faces: an add-on tachometer, a gauge in the center stack, a motorcycle's clock.
// o: {st, max, step, unit, red, div, top}
const GC_SOLO = {};
function gcSolo(k, x, y, r, o = {}) {
  if (!(r > 2) || !isFinite(x + y + r)) return;
  const key = `solo${k}|${o.st || ''}|${UNITS}|${o.max || 0}|${k === 'tach' ? CFG.gaugeMax + '/' + CFG.redZone : k === 'boost' ? CFG.boostPsi : ''}`;
  let B = GC_SOLO[key];
  if (!B) {
    const st = Object.assign({}, GC_BASE, GC_ST[o.st], {panel: null}), I = gcD(k, 0, 0, 0.5, {st});
    if (k === 'speed') Object.assign(I, {max: o.max, step: o.step || (o.max > 140 ? 20 : 10), first: 0, unit: UNITS === 'mph' ? 'mph' : 'km/h', val: gcMph, over: 0.03, a0: o.a0 ?? -135, a1: o.a1 ?? 135});
    else if (k === 'tach') { const n = CFG.gaugeMax / 1000; Object.assign(I, {max: CFG.gaugeMax, step: n > 12 ? 2000 : 1000, first: 0, unit: 'RPM x1000', div: 1000, val: () => S.rpm, red: CFG.redZone, over: 0.03, a0: o.a0 ?? -135, a1: o.a1 ?? 135}); }
    else { Object.assign(I, {max: 1, val: GC_SMALL[k].f, small: GC_SMALL[k], over: 0}); gcSmallArc(I, st, {}); }
    B = GC_SOLO[key] = {key, list: [I], st, line: {}, ext: [-0.52, 0.52]};
  }
  const d = ctx.getTransform().a || 1, U = r * 2, P = gcPic(B, U, d, key), I = B.list[0], z = U / P.U / d;
  ctx.drawImage(P.cv, x - P.ox * z, y - P.oy * z, P.cv.width * z, P.cv.height * z);
  if (k === 'clock') { const m = gcMins(); for (const [f, len] of [[m / 720, 0.5], [m % 60 / 60, 0.8]]) gcNeedle(x, y, r * len / 0.78, f * 360, I, {need: P.C.ink, hub: P.C.hub}, B.st); return; }
  gcNeedle(x, I.small ? y + I.pv * r : y, r, gcAngle(I, I.val()), I, P.C, B.st);
}
// The Classic 2D dashes: the cluster as large as it goes in the recess drawn for it, and a tachometer on the dash if it has none
function gcFlat(x, y, w, h) {
  const ix = CARS[CFG.body].ix || {}, U = Math.min(h * 0.96, w / (gcBuild(CFG.body).line.l === 'semi' ? 4 : 3)), cx = x + w / 2, cy = y + h / 2;
  if (ix.digital) { digitalCluster(ix.digital, cx, cy, Math.min(w * 0.96, h * 3.1), h * 0.86); return; }
  gcDraw(cx, cy, U);
  if (gcNoTach(CFG.body)) gcSolo('tach', x + w + h * 0.36, y - h * 0.02, h * 0.36, {st: 'atach'});
}
