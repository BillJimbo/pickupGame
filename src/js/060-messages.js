/* ---------- messages ---------- */
// Hints name keys by action, as {k:action} (see ACTIONS in the Settings code): kt fills in the key the player has for it
// now, so every hint follows the Controls settings. The clutch on its default reads "Shift" (either Shift works)
// (With touch controls, the name of the button instead)
const TOUCH_NAMES = {throttle: 'GAS', brake: 'BRAKE', left: 'steering left', right: 'steering right', clutch: 'CLUTCH', crank: 'START', ebrake: 'E-BRAKE', up: '▲', down: '▼',
  g1: '▲', g2: '▲', g3: '▲', g4: '▲', g5: '▲', g6: '▲', g7: '▲', g8: '▲', rev: '▼', neutral: '▼', x: 'BOOST', enter: 'USE', holdThr: 'GAS', holdClu: 'CLUTCH', horn: 'HORN'};
function keyLabel(id) {
  if (PAD.live) return padKeyLabel(id);
  if (touchOn()) return id === 'x' ? CFG.nosHp ? 'NITROUS' : CFG.thrusters ? 'THRUST' : 'ASSIST' : id === 'h' ? CFG.lowRange || CFG.partTime ? 'the range button' : CFG.rearAssist ? 'REGEN' : CFG.thrusters ? 'HOP' : 'BALL'
    : TOUCH_NAMES[id] || ({lights: 'Lights', view: 'Camera', line: 'Racing line', map: 'World map', photo: 'Photo mode', radio: 'Radio', fs: 'Full screen'})[id] + ' in the ☰ menu';
  const code = bindOf(id), def = ACTIONS.find(a => a[0] === id)[2];
  return id === 'clutch' && code === def ? 'Shift' : keyName(code);
}
function kt(str) { if (PAD.live && typeof str === 'string') str = padText(str); else if (touchOn() && typeof str === 'string') str = str.replace(/\bBackspace\b/g, 'the ☰ menu'); return typeof str === 'string' && str.indexOf('{k:') >= 0 ? str.replace(/\{k:(\w+)\}/g, (m, id) => ACTIONS.some(a => a[0] === id) ? keyLabel(id) : m) : str; }
// The gear keys for a hint: "1–6" while they are the defaults, otherwise each one
// Only gears 1-8 have keys (ACTIONS), so a 9- or 10-speed automatic lists those eight.
function gearKeys(n) { if (PAD.live) return padStickShift() ? 'the right stick' : padName(padBindOf('down')) + ' ' + padName(padBindOf('up')); if (touchOn()) return '▲ ▼'; n = Math.min(n, 8); const ks = Array.from({length: n}, (_, i) => keyLabel('g' + (i + 1))); return ks.every((k, i) => k === String(i + 1)) ? `1–${n}` : ks.join(' '); }
function log(text, cls = '') {
  if (!SETTINGS.tips && cls !== 'bad' && cls !== 'say') return;   // tips turned off in Settings: only the warnings about damage and penalties
  const d = document.createElement('div');
  d.className = cls; d.textContent = kt(text);
  const box = $('log');
  box.prepend(d);
  while (box.children.length > 5) box.lastChild.remove();
  setTimeout(() => d.remove(), 4300);
}

