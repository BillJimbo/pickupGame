/* ---------- games to play together online: tag, cops and robbers; quick chat, and everyone's horns ---------- */
// On top of the rooms in 380. The host's copy is the referee: ten times a second it looks at where every car really was at
// one moment (ogAt: positions carry the host's own clock, so a slow connection does not change who was where), decides tags,
// catches, scores and time, and sends everyone the whole state of the round (ogSnap, message 'og'). Everyone else, the
// host's own screen included, only shows that state (ogApply), so nobody can disagree, a lost message is mended by the next,
// and someone who joins in the middle knows everything at once.
//   HG   the referee's round (host only)       OG   the round as last heard, on every computer
//   OGME this player's part in it: in (driving in it), half, slot, zone
// During a round the other cars are drawn where they are now, worked out from their speed and turning (ogPoseNow), not
// a moment behind as in cruising and races: near is near on both screens. Older copies of the game ignore every message
// here (their kinds are unknown to them), and are left out of the rounds (P.v: the version said in hi and welcome).
const OG_V = 2;
const OG_GAMES = {tag: {name: 'Tag', mins: [3, 5, 8], def: 5, hold: 8}, cops: {name: 'Cops and robbers', mins: [2, 3, 5], def: 3, hold: 10}};
const OG_TAG_R = 7, OG_SAFE = 4;            // tag: close enough, middle to middle (m), and how long nobody can be tagged after one (s)
const OG_CATCH_R = 12, OG_CATCH_T = 3;      // cops: how close, and for how long (two cops together: 2 s)
const OG_LEAD = 3, OG_OUT = 10, OG_AWAY = 6, OG_IDLE = 30;   // seconds: to get everyone on the road, allowed off the playing area, silent before you count as away, parked before "it" is passed on
const OG_ROB = '#f0a93a', OG_COP = '#5b8cff', OG_IT = '#ff5a2a';
var OG = null, HG = null, OGME = {in: false, n: 0, half: 0, slot: 0, zone: null, buf: [], big: 0};
const ogHas = (o, k) => (typeof k === 'string' || typeof k === 'number') && Object.prototype.hasOwnProperty.call(o, k);
const ogNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
const ogId = v => typeof v === 'string' && /^(h|p\d{1,5})$/.test(v);
const ogNow = () => netNow() + (NET && !NET.host ? NET.clockOff || 0 : 0);   // the host's clock
const ogGame = () => ogHas(OG_GAMES, MP_ROOM.kind) ? OG_GAMES[MP_ROOM.kind] : null;   // the room's game, or null for free roam and races
const ogOn = () => !!(OGME.in && OG);                       // driving in a round (or looking at its result)
const ogLive = () => ogOn() && OG.ph === 'play';
const ogMine = () => OG && OG.pl.find(p => p.id === NET.me) || null;
const ogIsCop = p => !!p && OG.g === 'cops' && p.team === OG.half;
const ogNameOf = id => id === (NET && NET.me) ? 'You' : (OG && OG.pl.find(p => p.id === id) || {}).name || 'Someone';
addTravelBlock(() => ogOn() ? 'Not in the middle of a round.' : null);

// ---- Horns, flashes and quick messages
const OG_CHAT = ['Hello!', 'Follow me', 'Wait for me', "Let's go!", 'Ready?', 'Nice one!', 'Sorry!', 'One more round?'];   // (sent as a number: add new ones at the end)
const OG_GAP = {horn: 0.3, flash: 0.6, chat: 1.2};
const CHAT = {open: false, page: 0, t: 0, sent: {}};
// No more than one of a kind in so long, and five in ten seconds of each (a horn ten): both when sending and, a bit looser, when hearing
function ogRate(R, k, slack = 1) {
  const now = netNow(), L = R[k] || (R[k] = []), most = k === 'horn' ? 14 : 5;
  while (L.length && now - L[0] > 10) L.shift();
  if (L.length >= most * (slack > 1 ? 1.4 : 1) || (L.length && now - L[L.length - 1] < OG_GAP[k] / slack)) return false;
  L.push(now); return true;
}
function ogSignal(k, n) {
  if (!MP || !netOn() || !netDriving()) return false;
  if (k !== 'hush' && !ogRate(CHAT.sent, k)) return false;
  mpSendCtl(k === 'chat' ? {k, n} : {k});
  return true;
}
// One from another player. False when it is not to be passed on (nonsense, or too many)
function ogSignalIn(id, m) {
  const P = NET.peers[id];
  if (!P) return false;
  if (m.k === 'chat' && !(Number.isInteger(m.n) && m.n >= 0 && m.n < OG_CHAT.length)) return false;
  if (m.k !== 'hush' && !ogRate(P.rate || (P.rate = {}), m.k, 2)) return false;
  if (P.mute || SETTINGS.onlineSig === 'off') { if (m.k === 'hush') hornOther(id, false); return true; }
  if (m.k === 'horn' || m.k === 'hush') { if (m.k === 'hush' || P.map === MAP_KIND) hornOther(id, m.k === 'horn', P.car); }
  else if (m.k === 'flash') P.flash = netNow();
  else { P.say = {text: OG_CHAT[m.n], t: netNow()}; if ($('garage').hidden) log(`${P.name}: ${OG_CHAT[m.n]}`, 'say'); }
  return true;
}
function chatKey() {
  if (!MP || !netOn()) { log('Quick chat is for online rooms.'); return; }
  if (PAD.live && CHAT.open && !CHAT.page) { CHAT.page = 1; CHAT.t = netNow(); chatShow(); return; }
  CHAT.open = !CHAT.open; CHAT.page = 0; CHAT.t = netNow(); chatShow();
}
function chatShow() {
  let el = $('chatBox');
  if (!el) {
    el = document.createElement('div'); el.id = 'chatBox'; el.className = 'panel'; el.setAttribute('role', 'menu'); el.setAttribute('aria-label', 'Quick chat'); document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) chatSend(+b.dataset.say); });
  }
  el.hidden = !CHAT.open;
  if (!CHAT.open) return;
  const pad = PAD.live, at = pad ? CHAT.page * 4 : 0, keys = pad ? ['↑', '→', '↓', '←'] : touchOn() ? null : [1, 2, 3, 4, 5, 6, 7, 8];
  el.innerHTML = OG_CHAT.slice(at, pad ? at + 4 : 8).map((t, i) => `<button type="button" tabindex="-1" data-say="${at + i}">${keys ? `<b>${keys[i]}</b>` : ''}${t}</button>`).join('')
    + (pad ? `<p>D-pad to send · ${padName(padBindOf('chat'))} for ${CHAT.page ? 'none' : 'more'}</p>` : '');
}
function chatSend(n) {
  CHAT.open = false; chatShow();
  if (!ogSignal('chat', n)) { log('Too many messages. Wait a moment.', 'warn'); return; }
  log(`You: ${OG_CHAT[n]}`, 'say');
}
// While the list is open the number keys pick from it, not the gears
addEventListener('keydown', e => {
  if (!CHAT.open || PAD.sending) return;
  const d = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
  if (d) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) chatSend(d[1] - 1); }
  else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); CHAT.open = false; chatShow(); }
}, true);
// and on a controller the D-pad does (from padDrive, 296): what is left of the buttons just pressed
function chatPad(down) {
  if (!CHAT.open) return down;
  const i = [12, 15, 13, 14].findIndex(b => down.includes(b));
  if (i < 0) return down;
  chatSend(CHAT.page * 4 + i);
  return down.filter(b => b < 12 || b > 15);
}

// ---- Messages between the host and the others
// To the host from a player (L.id): signals, and 'og' {a: 'in' (picked a car, wants to be in the round), 'out' (left the drive), 're' (back to the start)}
function ogFromPlayer(L, m) {
  if (['horn', 'hush', 'flash', 'chat'].includes(m.k)) { if (ogSignalIn(L.id, m)) netAll('ctl', m.k === 'chat' ? {k: 'chat', id: L.id, n: m.n} : {k: m.k, id: L.id}, L); return; }
  if (m.k !== 'og') return;
  if (m.a === 'in') ogJoin(L.id); else if (m.a === 'out') ogOut(L.id); else if (m.a === 're') ogRestarted(L.id);
}
// To a player from the host
function ogFromHost(m) {
  if (['horn', 'hush', 'flash', 'chat'].includes(m.k)) { if (ogId(m.id) && m.id !== NET.me) ogSignalIn(m.id, m); return; }
  if (m.k === 'og' && m.a === 's') { const O = ogCheck(m); if (O) { NET.ogT = netNow(); ogApply(O); } }
  else if (m.k === 'og' && m.a === 'none') { if (OG && OG.ph !== 'over') ogStop('The host ended the game.'); }
}
const ogTell = a => { if (NET.host) ({in: ogJoin, out: ogOut, re: ogRestarted})[a]('h'); else mpSendCtl({k: 'og', a}); };
// A state from the host, checked field by field
function ogCheck(m) {
  const now = ogNow();
  if (!ogHas(OG_GAMES, m.g) || !['play', 'swap', 'over'].includes(m.ph) || !Array.isArray(m.pl) || m.pl.length > 12 || !ogNum(m.n, 1, 1e9) || !ogNum(m.t0, now - 7200, now + 7200) || !ogNum(m.t1, now - 7200, now + 7200)) return null;
  if (typeof m.map !== 'string' || !/^[a-zA-Z]+$/.test(m.map) || !document.querySelector(`#mapPick [data-map="${m.map}"]`)) return null;
  const pl = [], seen = new Set();
  for (const p of m.pl) {
    if (!p || !ogId(p.id) || seen.has(p.id)) continue;
    seen.add(p.id);
    pl.push({id: p.id, name: String(p.name || 'Driver').slice(0, 24), team: p.team === 1 ? 1 : 0, s: ogNum(p.s, 0, 7200) ? p.s : 0, c: ogNum(p.c, 0, 1) ? p.c : 0, f: Number.isInteger(p.f) ? p.f & 7 : 0, slot: ogNum(p.slot, 0, 12) ? Math.floor(p.slot) : 0});
  }
  const pct = v => ogNum(v, 0, 1) ? v : null;
  return {n: Math.floor(m.n), g: m.g, ph: m.ph, map: m.map, rain: m.rain ? 1 : 0, snow: !!m.snow, tod: ogHas(TOD, m.tod) ? m.tod : 'day', t0: m.t0, t1: m.t1, half: m.half === 1 ? 1 : 0, it: ogId(m.it) ? m.it : null, by: ogId(m.by) ? m.by : null,
    safe: ogNum(m.safe, now - 7200, now + 7200) ? m.safe : 0, contact: m.contact ? 1 : 0, why: Number.isInteger(m.why) ? clamp(m.why, 0, 3) : 0, res: Array.isArray(m.res) ? [pct(m.res[0]), pct(m.res[1])] : [null, null], pl};
}

// ---- The referee (host only)
function ogHostStart() {
  const G = ogGame();
  if (!netOn() || !NET.host || !G || !NET.myCar) return;
  const now = netNow(), who = [['h', netName()], ...Object.values(NET.peers).filter(P => P.v >= OG_V && P.pick).map(P => [P.id, P.name])].slice(0, NET_MAX);
  if (who.length < 2) return;
  for (let i = who.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
  HG = {n: (HG ? HG.n : Math.floor(Math.random() * 1e5)) + 1, g: MP_ROOM.kind, map: TT_MAP, rain: TT_RAIN ? 1 : 0, snow: TT_SNOW ? 1 : 0, tod: TT_TIME, mins: ogMins(), contact: MP_ROOM.contact ? 1 : 0, half: 0, it: null, safe: 0, why: 0, res: [null, null], pl: {}, since: now, few: 0};
  who.forEach(([id, name], i) => { HG.pl[id] = ogNew(id, name, i % 2, now); });
  ogHalf(0);
}
const ogMins = () => { const G = ogGame(); return G && G.mins.includes(MP_ROOM.mins) ? MP_ROOM.mins : G ? G.def : 5; };
const ogNew = (id, name, team, now) => ({id, name, team, score: 0, c: 0, caught: null, gone: null, here: false, away: false, since: now, out: 0, idle: 0, slot: 0, join: 0});
const ogPlayers = () => Object.values(HG.pl);
const ogHere = p => p.here && !p.away;
// A new round of tag, or a half of cops and robbers: who is what, the clock, and everyone to their places
function ogHalf(half) {
  const G = OG_GAMES[HG.g], now = netNow(), L = ogPlayers();
  Object.assign(HG, {ph: 'play', half, t0: now + OG_LEAD, T: now + OG_LEAD, run: (HG.run || 0) + 1});
  HG.t1 = HG.t0 + HG.mins * 60;
  for (const p of L) Object.assign(p, {c: 0, caught: null, gone: null, out: 0, idle: 0, join: HG.t0, since: now, here: false, away: false});
  if (HG.g === 'tag') { HG.it = L[Math.floor(Math.random() * L.length)].id; HG.safe = HG.t0 + G.hold; HG.by = null; }
  else {   // never a side with nobody on it, nor one two bigger than the other
    for (;;) { const a = L.filter(p => p.team === 0), b = L.filter(p => p.team === 1); if (Math.abs(a.length - b.length) < 2) break; (a.length > b.length ? a : b).pop().team ^= 1; }
    HG.safe = HG.t0 + G.hold;
  }
  // Places in the line: whoever is chased in front, whoever chases behind them with a gap
  const back = p => HG.g === 'tag' ? p.id === HG.it : p.team === half;
  let k = 0; for (const p of L.filter(q => !back(q))) p.slot = k++;
  k += 2; for (const p of L.filter(back)) p.slot = k++;
  for (const P of Object.values(NET.peers)) P.gb = [];
  OGME.buf = [];
  ogSend();
}
function ogSnap() {
  const cop = p => HG.g === 'cops' && p.team === HG.half;
  return {k: 'og', a: 's', n: HG.n * 100 + HG.run % 100, g: HG.g, ph: HG.ph, map: HG.map, rain: HG.rain, snow: HG.snow, tod: HG.tod, t0: +HG.t0.toFixed(3), t1: +HG.t1.toFixed(3), half: HG.half, it: HG.it, by: HG.by || null, safe: +HG.safe.toFixed(3), contact: HG.contact, why: HG.why, res: HG.res,
    pl: ogPlayers().map(p => ({id: p.id, name: NET.peers[p.id] ? NET.peers[p.id].name : p.id === 'h' ? netName() : p.name, team: p.team, slot: p.slot, c: +p.c.toFixed(2),
      s: +(HG.g === 'tag' ? p.score : cop(p) ? 0 : Math.max(0, (p.caught ?? p.gone ?? Math.min(HG.T, HG.t1)) - p.join)).toFixed(1), f: (p.away || (!p.here && HG.T > p.since + OG_LEAD + 3) ? 1 : 0) | (p.caught !== null ? 2 : 0)}))};
}
function ogSend() { const m = ogSnap(); HG.sent = netNow(); netAll('ctl', m); const O = ogCheck(m); if (O) ogApply(O); }
// Somebody comes into a round already going (or back into it): on the smaller side; in tag, level with the average so far
function ogJoin(id) {
  if (!HG || HG.ph === 'over') return;
  const now = netNow(), P = NET.peers[id], old = HG.pl[id];
  if (id !== 'h' && (!P || !(P.v >= OG_V))) return;
  if (old) { old.here = true; old.away = false; old.since = now; return; }
  if (ogPlayers().length >= NET_MAX) return;
  const L = ogPlayers(), n = [0, 1].map(t => L.filter(p => p.team === t).length), team = n[0] === n[1] ? HG.half : n[0] < n[1] ? 0 : 1, p = ogNew(id, P ? P.name : netName(), team, now);
  if (HG.left && HG.left[id] !== undefined) p.score = HG.left[id]; else if (L.length) p.score = L.reduce((a, q) => a + q.score, 0) / L.length;
  p.join = Math.max(HG.t0, HG.T); p.slot = L.length + 1; HG.pl[id] = p;
  ogSend();
}
function ogOut(id) {
  if (!HG || !ogHas(HG.pl, id) || HG.ph === 'over') return;
  const p = HG.pl[id];
  if (HG.g === 'tag') (HG.left || (HG.left = {}))[id] = p.score;   // (so leaving and coming back does not wipe your time)
  if (p.caught !== null && p.team !== HG.half) (HG.done || (HG.done = [])).push({run: HG.run, share: ogShare(p)});
  delete HG.pl[id];
  if (HG.ph === 'play' && HG.it === id) ogPass(null);
  ogSend();
}
// Back to the start by choice (stuck in a ditch): it costs a runner ten seconds, and a robber the chase
function ogRestarted(id) {
  const p = HG && ogHas(HG.pl, id) ? HG.pl[id] : null;
  if (!p || HG.ph !== 'play') return;
  if (HG.g === 'tag') { if (HG.it !== id) p.score += 10; } else if (p.team !== HG.half && p.caught === null) p.caught = HG.T;
  ogSend();
}
// "It" goes to this player, or, with nobody named, to whoever has been it the least
function ogPass(id, by) {
  if (!id) { const L = ogPlayers().filter(p => p.id !== HG.it && ogHere(p)).sort((a, b) => a.score - b.score); if (!L.length) return; id = L[0].id; }
  HG.by = by && ogHas(HG.pl, by) ? by : null; HG.byT = HG.T;   // (whoever just passed it on gets to drive off before it can come straight back)
  HG.it = id; HG.safe = HG.T + OG_SAFE; HG.pl[id].idle = 0; ogSend();
}
const ogShare = p => clamp(((p.caught ?? p.gone ?? HG.T) - p.join) / Math.max(1, HG.t1 - p.join), 0, 1);
function ogEnd(why, last) {
  HG.why = why;
  if (HG.g === 'cops' && (HG.ph === 'play')) {
    // How long the robbers' side stayed free, on average, as a share of the time they had
    const left = (HG.done || []).filter(d => d.run === HG.run).map(d => d.share), L = ogPlayers().filter(p => p.team !== HG.half && (p.here || p.caught !== null)).map(ogShare).concat(left);
    if (L.length) HG.res[1 - HG.half] = +(L.reduce((a, b) => a + b, 0) / L.length).toFixed(3);
    if (HG.half === 0 && !last && ogPlayers().length > 1) { HG.ph = 'swap'; HG.t1 = netNow() + 8; ogSend(); return; }
  }
  HG.ph = 'over'; HG.t1 = netNow(); ogSend();
}
function ogHostEnd() { if (HG && HG.ph !== 'over') ogEnd(2, true); }
// Where a player's car was at a moment on the host's clock
function ogAt(id, T) {
  const b = id === 'h' ? OGME.buf : NET.peers[id] && NET.peers[id].gb;
  if (!b || !b.length) return null;
  let i = b.length - 1; while (i > 0 && b[i].T > T) i--;
  const a = b[i], c = b[i + 1];
  if (!c) { const dt = clamp(T - a.T, 0, 0.4); return {x: a.x + a.vx * dt, y: a.y + a.vy * dt, v: a.v, map: a.map}; }
  const k = clamp((T - a.T) / Math.max(1e-3, c.T - a.T), 0, 1);
  return {x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k, v: a.v, map: a.map};
}
// Ten times a second on a timer, not with the picture: a host who looks at another tab still keeps the game going (the
// browser then only wakes it once a second, so it catches up from the positions it kept)
function ogHostTick() {
  if (!NET || !NET.host || !HG || HG.ph === 'over') return;
  const now = netNow();
  for (const p of ogPlayers()) {
    if (p.id !== 'h' && !NET.peers[p.id]) { ogOut(p.id); continue; }
    const b = p.id === 'h' ? OGME.buf : NET.peers[p.id].gb, last = b && b.length ? b[b.length - 1].T : 0;
    if (last > p.since) p.here = true;
    if (!p.here && now - p.since > 20) { ogOut(p.id); continue; }   // (never turned up)
    const away = p.here && now - Math.max(last, p.since) > OG_AWAY;
    if (away !== p.away) { p.away = away; p.gone = away ? HG.T : null; if (away && HG.it === p.id) ogPass(null); ogSend(); }
  }
  if (HG.ph === 'swap') { if (ogPlayers().length < 2) ogEnd(1); else if (now >= HG.t1) ogHalf(1); return; }
  const n = ogPlayers().length;
  if (n < 2) { HG.few = HG.few || now; if (now - HG.few > 2) { ogEnd(1, true); return; } } else HG.few = 0;
  if (n > 1 && HG.g === 'cops' && new Set(ogPlayers().map(p => p.team)).size < 2) { ogHalf(HG.half); return; }   // (a whole side left: this half again, with new sides)
  const to = Math.min(now - 0.25, HG.t1);
  if (to - HG.T > 6) HG.T = to - 6;   // (asleep for longer than the positions go back)
  const was = HG.run;
  while (HG.T + 0.1 <= to && HG.ph === 'play' && HG.run === was) { HG.T += 0.1; (HG.g === 'tag' ? ogTagStep : ogCopStep)(0.1); }
  if (HG.ph === 'play' && HG.T >= HG.t1 - 0.1) { ogEnd(0); return; }
  if (HG.ph === 'play' && now - HG.sent > (HG.g === 'cops' && ogPlayers().some(p => p.c > 0 && p.caught === null) ? 0.2 : 1)) ogSend();
}
setInterval(ogHostTick, 100);
// Off the playing area: ten seconds to come back
function ogStray(p, q, dt) {
  const Z = OGME.zone; if (!Z || q.map !== HG.map) return false;
  p.out = Math.hypot(q.x - Z.x, q.y - Z.y) > Z.r ? p.out + dt : 0;
  return p.out > OG_OUT;
}
function ogTagStep(dt) {
  const it = HG.pl[HG.it], T = HG.T, at = it && ogHere(it) ? ogAt(it.id, T) : null;
  if (!it) { ogPass(null); return; }
  if (T < HG.t0 + OG_GAMES.tag.hold) return;
  it.score += dt;
  if (!at || at.map !== HG.map) return;
  it.idle = Math.abs(at.v) < 1 ? it.idle + dt : 0;
  if (it.idle > OG_IDLE) { ogPass(null); return; }   // (stuck, or gone to make tea)
  let best = null;
  for (const p of ogPlayers()) {
    if (p === it || !ogHere(p)) continue;
    const q = ogAt(p.id, T); if (!q || q.map !== HG.map) continue;
    if (ogStray(p, q, dt) && T >= HG.safe) { p.out = 0; ogPass(p.id); return; }
    const d = Math.hypot(q.x - at.x, q.y - at.y);
    if (p.id === HG.by) { if (d > OG_TAG_R * 2 || T - HG.byT > 10) { HG.by = null; ogSend(); } continue; }
    if (d < OG_TAG_R && (!best || d < best.d)) best = {p, d};
  }
  if (best && T >= HG.safe) ogPass(best.p.id, it.id);
}
function ogCopStep(dt) {
  const T = HG.T, L = ogPlayers(), open = T >= HG.t0 + OG_GAMES.cops.hold;
  const cops = L.filter(p => p.team === HG.half && ogHere(p)).map(p => ogAt(p.id, T)).filter(q => q && q.map === HG.map), robs = L.filter(p => p.team !== HG.half);
  for (const p of robs) {
    if (p.caught !== null || !ogHere(p)) continue;
    const q = ogAt(p.id, T); if (!q || q.map !== HG.map) continue;
    const n = open ? cops.filter(c => Math.hypot(c.x - q.x, c.y - q.y) < OG_CATCH_R).length : 0;
    p.c = clamp(p.c + (n ? dt / (n > 1 ? OG_CATCH_T - 1 : OG_CATCH_T) : -dt * 0.4), 0, 1);
    if (p.c >= 1 || ogStray(p, q, dt)) { p.caught = T; p.c = 1; ogSend(); }
  }
  if (open && robs.length && robs.every(p => p.caught !== null || (p.away && T - (p.gone || T) > 10))) ogEnd(3);
}

// ---- Everyone: the round as it is told
function ogApply(O) {
  const was = OG && OG.n === O.n ? OG : null; OG = O;
  const me = ogMine();
  if (O.ph === 'play' && me && NET.myCar && (!OGME.in || OGME.n !== O.n)) { ogEnter(me); return; }
  if (!OGME.in) { if (!was || was.ph !== O.ph || was.pl.length !== O.pl.length) renderNet(); return; }
  if (!was) return;
  if (O.g === 'tag' && O.ph === 'play' && O.it !== was.it) {
    const mine = O.it === NET.me; ogBig(mine ? "You're it!" : `${ogNameOf(O.it)} is it`, mine ? OG_IT : '#eae2cf'); ogDing(mine);
  }
  if (O.g === 'cops') for (const p of O.pl) {
    const q = was.pl.find(o => o.id === p.id);
    if ((p.f & 2) && q && !(q.f & 2)) { const mine = p.id === NET.me; ogBig(mine ? "You're caught" : `${ogNameOf(p.id)} is caught`, mine ? '#ff6a50' : '#eae2cf'); ogDing(mine); }
  }
  for (const q of was.pl) if (q.id !== NET.me && !O.pl.some(p => p.id === q.id)) log(`${q.name} is out of the game.`);
  if (was.ph !== O.ph) { if (O.ph === 'swap') { ogBig('Swap sides', '#eae2cf', 7); ogDing(false); } else if (O.ph === 'over') ogOver(); }
  else if (O.ph === 'over') ogOver();
  OGME.hudT = 0;
}
// Into the round: your car (or the sheriff's), on the room's map, in your place in the line
function ogEnter(me) {
  const O = OG, cop = ogIsCop(me);
  TT_MAP = O.map; TT_RAIN = !!O.rain; TT_SNOW = O.snow; TT_TIME = O.tod;
  if (!$('settings').hidden) closeSettings();
  Object.assign(OGME, {in: true, n: O.n, half: O.half, slot: me.slot, buf: OGME.buf || [], pin: null, hudT: 0, over: false});
  LESSON = null; CAREER_CAR = null; RACE = null; GHOST_RACE = false; EVT = null; MP_RACE = null; PAUSED = false; TC.menu = false; if ($('tcMenu')) $('tcMenu').hidden = true;
  $('pause').hidden = true; CHAT.open = false; chatShow();
  const car = cop ? COP_BODY : NET.myCar;
  loadThen(loadDest(O.map, {sub: 'Online game', car, mods: ttMods(car)}), () => ogArrive(O, me, cop, car));
}
function ogArrive(O, me, cop, car) {
  chooseCar(car);
  if (cop) ogCopTune();
  $('overlay').hidden = true;
  if (!S.dead && S.fuel > 0 && !S.engineOn) { S.engineOn = true; S.rpm = CFG.idle || 0; }
  S.started = true;
  OGME.zone = ogZone(); OGME.pin = {x: S.x, y: S.y, h: S.h};
  if (O.g === 'tag') ogBig(O.it === NET.me ? "You're it!" : `${ogNameOf(O.it)} is it`, O.it === NET.me ? OG_IT : '#eae2cf', 3.5);
  else ogBig(cop ? "You're a cop" : "You're a robber", cop ? OG_COP : OG_ROB, 3.5);
  ogTell('in');
}
// Fair cops: the sheriff's car keeps up with what it is after (as much power for its weight as the robbers' cars, and their grip)
function ogCopTune() {
  let ratio = 0, grip = 0, n = 0;
  for (const p of OG.pl) {
    if (ogIsCop(p)) continue;
    const body = p.id === NET.me ? NET.myCar : (NET.peers[p.id] || {}).pick, C = body && CARS[body], r = C && ROSTER.find(q => q.body === (C.topOf || body));
    if (r) { ratio += r.hp / r.kg; grip = Math.max(grip, (C.grip || [0, 0])[1]); n++; }
  }
  if (!n) return;
  const own = ROSTER.find(q => q.body === 'caprice94');
  CFG.tqMul = (CFG.tqMul || 1) * clamp(ratio / n / (own.hp / own.kg) * 1.05, 1, 2.6);
  if (grip > CFG.muR) CFG.muF = CFG.muR = Math.min(grip, 1.2);
}
// Where the round is played: round the whole of a track, or a kilometer about the start elsewhere
function ogZone() {
  if (MAP_KIND === 'world' || !ROUTE || ROUTE.length < 3 || ['lot', 'suburb', 'willow', 'city', 'plot'].includes(MAP_KIND)) return {x: S.x, y: S.y, r: 1000};
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of ROUTE) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: Math.hypot(x1 - x0, y1 - y0) / 2 + 200};
}
function ogRespawn() {
  if (!ogLive()) return;
  const me = ogMine(); if (!me) return;
  chooseCar(TT_USED.id); if (ogIsCop(me)) ogCopTune();
  $('overlay').hidden = true; S.engineOn = true; S.rpm = CFG.idle || 0; S.started = true; ogTell('re');
}
// Out of the drive (showGarage, showTitle)
function ogLeave() {
  if (!OGME.in) return;
  OGME.in = false; OGME.buf = []; ogHide();
  if (netOn() && OG && OG.ph !== 'over') ogTell('out');
}
function ogHide() { for (const id of ['ogBar', 'ogBig']) if ($(id)) $(id).hidden = true; document.body.classList.remove('og-on'); $('check').hidden = true; CHAT.open = false; chatShow(); }
// The round is gone (the host closed the room, or the connection did): say so, and let everyone out
function ogStop(why) {
  const mine = OGME.in; OG = null; HG = null; OGME.in = false; OGME.buf = [];
  if (!mine || !$('garage').hidden) { if (NET) renderNet(); return; }
  ogHide(); S.finished = true; PAUSED = false; $('pause').hidden = true;
  $('overlay').querySelector('.lbl').textContent = 'Multiplayer';
  showOverlay('The game is over', `<p>${netEsc(why)}</p>`, 'Back to the garage', () => showGarage());
}
// Every frame of a round (from frameBody): held at the start, bumping, and what the screen says
const ogHeld = me => {
  if (!ogLive()) return false;
  const t = ogNow() - OG.t0, chase = OG.g === 'tag' ? OG.it === NET.me : ogIsCop(me);
  return t < (chase ? OG_GAMES[OG.g].hold : 0);
};
function ogFrame() {
  if (CHAT.open && (netNow() - CHAT.t > 6 || PAUSED || S.finished)) { CHAT.open = false; chatShow(); }
  if (!ogOn()) return;
  if (!NET || !netOn()) { ogStop('The connection was lost.'); return; }
  if (!NET.host && NET.ogT && netNow() - NET.ogT > 25 && OG.ph !== 'over') { netFail('Lost the connection to the host.'); return; }
  const me = ogMine();
  if (OGME.pin && ogHeld(me)) { Object.assign(S, OGME.pin, {v: 0, vy: 0, r: 0, ww: 0}); } else if (ogLive()) { OGME.pin = null; if (OG.contact) ogBump(); }
  if (!NET.host && netNow() - (NET.pingT || 0) > 15) { NET.pingT = netNow(); NET.rtt = Math.min(9, NET.rtt * 1.5 + 0.02); mpSendCtl({k: 'ping', t: netNow()}); }   // (the clocks drift apart a little)
  if (netNow() - (OGME.hudT || 0) > 0.1) { OGME.hudT = netNow(); ogHud(me); }
}

// ---- Where the others are now
// A position with the host's clock (from netPoseIn, already a sound one): kept for the referee and for drawing
function ogPoseIn(P, m) {
  const now = ogNow(), T = ogNum(m.ht, now - 2, now + 0.25) ? Math.min(m.ht, now) : now - 0.05, v = clamp(ogNum(m.v, -200, 200) ? m.v : 0, -200, 200), w = ogNum(m.vl, -60, 60) ? m.vl : 0, r = ogNum(m.yr, -8, 8) ? m.yr : 0;
  const b = P.gb || (P.gb = []), c = Math.cos(m.h), s = Math.sin(m.h), a = {T, x: m.x, y: m.y, h: m.h, v, r, vx: v * c - w * s, vy: v * s + w * c, z: m.z || 0, a: m.a || 0, map: String(m.map)};
  if (b.length && T <= b[b.length - 1].T) return;   // (out of order)
  const old = b.length ? ogAhead(b[b.length - 1], now) : null, nu = ogAhead(a, now), e = P.err || (P.err = {x: 0, y: 0, h: 0});
  if (old) { e.x += old.x - nu.x; e.y += old.y - nu.y; e.h += wrapA(old.h - nu.h); if (Math.hypot(e.x, e.y) > 8) e.x = e.y = e.h = 0; }
  b.push(a); if (b.length > 120) b.shift();
}
// A sample carried forward to a moment: along its speed, turning as it was
function ogAhead(a, T) {
  const dt = clamp(T - a.T, 0, 0.45), k = a.r * dt / 2, c = Math.cos(k), s = Math.sin(k);
  return {x: a.x + (a.vx * c - a.vy * s) * dt, y: a.y + (a.vx * s + a.vy * c) * dt, h: wrapA(a.h + a.r * dt), z: a.z, a: a.a, vx: a.vx, vy: a.vy, v: a.v};
}
function ogPoseNow(P) {
  const b = P.gb, now = netNow();
  if (now - P.last > OG_AWAY) return null;
  if (P.sh && now - P.sh.at < 0.004) return P.sh.q;
  const q = ogAhead(b[b.length - 1], ogNow()), e = P.err || {x: 0, y: 0, h: 0}, k = Math.exp(-clamp(now - (P.sh ? P.sh.at : now), 0, 1) / 0.12);
  e.x *= k; e.y *= k; e.h *= k; q.x += e.x; q.y += e.y; q.h = wrapA(q.h + e.h);
  P.sh = {at: now, q};
  return q;
}
// What this player adds to their own position message in a round (netTick), and keeps for the referee
function ogPoseOut(m) {
  const still = PAUSED || S.finished, r3 = v => Math.round(v * 1000) / 1000;
  m.ht = r3(ogNow()); if (still) m.v = 0; m.vl = still ? 0 : r3(S.vy); m.yr = still ? 0 : r3(S.r);
  if (!NET.host) return;
  const c = Math.cos(S.h), s = Math.sin(S.h), b = OGME.buf;
  b.push({T: m.ht, x: m.x, y: m.y, v: m.v, vx: m.v * c - m.vl * s, vy: m.v * s + m.vl * c, map: MAP_KIND}); if (b.length > 120) b.shift();
}
// Contact (the host's setting): each player's computer pushes only its own car, by its share of the knock, from where the
// other one is now. Capped, one knock at a time, and no damage: with the internet between them a bump can only be about right
function ogBump() {
  if (S.hz > 0.6 || ogNow() < OG.t0 + 4) return;
  const f = wkFoot(CFG.body), c = Math.cos(S.h), s = Math.sin(S.h), mP = CFG.mass + (S.trailerKg || 0), now = netNow();
  for (const [P, q] of netVisible()) {
    if (Math.abs(q.x - S.x) > 12 || Math.abs(q.y - S.y) > 12 || q.z > 0.6 || CARS[P.car].horse) continue;
    const g = wkFoot(P.car), ca = Math.cos(q.h), sa = Math.sin(q.h), mA = CARS[P.car].mass || 1400, rP = f.w, rA = g.w;
    const uP = (f.u0 + f.u1) / 2, uA = (g.u0 + g.u1) / 2, eP = Math.max(0, (f.u1 - f.u0) / 2 - rP), eA = Math.max(0, (g.u1 - g.u0) / 2 - rA); let hit = null;
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const px = S.x + c * (uP + i * eP), py = S.y + s * (uP + i * eP), ex = px - q.x - ca * (uA + j * eA), ey = py - q.y - sa * (uA + j * eA), d = Math.hypot(ex, ey) || 1e-3, pen = rP + rA - d;
      if (pen > 0 && (!hit || pen > hit.pen)) hit = {pen, nx: ex / d, ny: ey / d, ax: px - ex / d * rP - S.x, ay: py - ey / d * rP - S.y};
    }
    if (!hit) continue;
    const share = mA / (mP + mA), push = Math.min(hit.pen * share, 0.12); S.x += hit.nx * push; S.y += hit.ny * push;
    const vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c, vn = (vx - q.vx) * hit.nx + (vy - q.vy) * hit.ny;
    if (vn > -0.4 || now < (P.bumpT || 0)) continue;
    P.bumpT = now + 0.35;
    const dv = Math.min(5, -1.15 * vn * share), nx = vx + hit.nx * dv, ny = vy + hit.ny * dv;
    S.v = nx * c + ny * s; S.vy = -nx * s + ny * c; S.ww = S.v;
    S.r = clamp(S.r + clamp((hit.ax * hit.ny - hit.ay * hit.nx) * dv * mP / (CFG.Iz || mP * 1.2) * 0.3, -0.6, 0.6), -3, 3);
    if (dv > 0.5) sfx('clunk');
  }
}

// ---- What you see
function ogBig(text, col, secs = 2.4) {
  let el = $('ogBig');
  if (!el) { el = document.createElement('div'); el.id = 'ogBig'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = text; el.style.color = col; el.hidden = false; clearTimeout(OGME.big); OGME.big = setTimeout(() => { el.hidden = true; }, secs * 1000);
}
function ogDing(mine) { sfx('ding'); if (mine) setTimeout(() => sfx('ding'), 180); }
const ogDist = d => UNITS === 'mph' ? d > 480 ? `${(d / 1609.34).toFixed(1)} mi` : `${Math.round(d * 3.28084 / 10) * 10} ft` : d > 950 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d / 5) * 5} m`;
const ogClock = t => { t = Math.max(0, Math.ceil(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
// The mark on another player's car: [words, color], or null for a plain name tag
function ogMark(P) {
  if (!ogOn() || OG.ph !== 'play') return null;
  const p = OG.pl.find(q => q.id === P.id); if (!p) return null;
  if (OG.g === 'tag') return OG.it === P.id ? ['IT', OG_IT] : null;
  return ogIsCop(p) ? ['COP', OG_COP] : p.f & 2 ? ['CAUGHT', '#8c8170'] : ['ROBBER', OG_ROB];
}
const ogDot = P => { const m = ogMark(P); return m ? m[1] : P.paint; };   // (its dot on the maps)
const ogFlash = P => P.flash ? flashAt(P.flash) : null;
// Who the arrow at the top points to: whoever is it; for the one who is it, or a cop, the nearest to go for; for a robber the nearest cop
function ogAim(me) {
  let best = null;
  for (const [P, q] of netVisible()) {
    const p = OG.pl.find(o => o.id === P.id); if (!p || p.f & 3) continue;
    if (OG.g === 'tag' ? (OG.it !== NET.me && P.id !== OG.it) || (P.id === OG.by && OG.pl.length > 2 && OG.it === NET.me) : ogIsCop(p) === ogIsCop(me)) continue;
    const d = Math.hypot(q.x - S.x, q.y - S.y); if (!best || d < best.d) best = {P, d, a: wrapA(Math.atan2(q.y - S.y, q.x - S.x) - S.h)};
  }
  return best;
}
function ogHud(me) {
  let bar = $('ogBar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'ogBar'; bar.innerHTML = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-10L8 8L0 3.5L-8 8Z"/></svg><div><b></b><span></span></div><i><u></u></i>'; document.body.appendChild(bar); }
  const O = OG, T = ogNow(), show = O.ph === 'play' && $('overlay').hidden && !PAUSED && !STUDIO && $('garage').hidden;
  bar.hidden = !show; document.body.classList.toggle('og-on', show);
  $('check').hidden = O.ph === 'over' || !$('garage').hidden || !!STUDIO;
  if (!me) { bar.hidden = true; document.body.classList.remove('og-on'); return; }
  const row = (p, mark, right) => `<li class="${p.id === NET.me ? 'now' : ''}"><span class="m">${mark}</span><span class="og-n">${netEsc(p.id === NET.me ? 'You' : p.name)}${p.f & 1 ? ' (away)' : ''}</span><span class="og-r">${right}</span></li>`;
  const left = O.ph === 'play' ? ogClock(O.t1 - Math.max(T, O.t0)) : O.ph === 'swap' ? `starts in ${ogClock(O.t1 + OG_LEAD - T)}` : '';
  $('checkT').textContent = `${O.g === 'tag' ? 'Tag' : `Cops, ${O.half ? 'second' : 'first'} half`} · ${left}`;
  let html;
  if (O.g === 'tag') html = O.pl.slice().sort((a, b) => a.s - b.s).map(p => row(p, p.id === O.it ? `<b style="color:${OG_IT}">●</b>` : '·', ogClock(p.s))).join('');
  else html = O.pl.slice().sort((a, b) => ogIsCop(b) - ogIsCop(a)).map(p => row(p, `<b style="color:${ogIsCop(p) ? OG_COP : OG_ROB}">●</b>`, ogIsCop(p) ? 'cop' : p.f & 2 ? `caught, ${ogClock(p.s)}` : 'free')).join('');
  if ($('checkList')._h !== html) { $('checkList').innerHTML = html; $('checkList')._h = html; }
  $('checkX').textContent = O.g === 'tag' ? 'Least time as it wins.' : '';
  if (!show) return;
  if (touchOn()) {   // (a phone has the damage panel on one side and the map on the other: between them, or under them if that is too narrow)
    const k = innerWidth / VW, a = ($('stats').offsetWidth ? $('stats').getBoundingClientRect().right : 62) + 8, b = mapBox(200, 0.22).x0 * k - 8, fits = b - a > 150;
    bar.style.left = `${Math.round(fits ? (a + b) / 2 : innerWidth / 2)}px`; bar.style.top = fits ? '' : '66px'; bar.style.maxWidth = fits ? `${Math.round(b - a)}px` : '';
  } else if (bar.style.left) bar.style.left = bar.style.top = bar.style.maxWidth = '';
  const aim = ogAim(me), cop = ogIsCop(me), held = ogHeld(me), t = T - O.t0, hold = OG_GAMES[O.g].hold, Z = OGME.zone, out = Z && Math.hypot(S.x - Z.x, S.y - Z.y) > Z.r;
  let head = '', sub = '', col = '#eae2cf', prog = 0;
  if (t < 0) { head = 'Get ready'; sub = ogClock(-t); }
  else if (held) { head = O.g === 'tag' ? "You're it" : "You're a cop"; sub = `You can go in ${Math.ceil(hold - t)}`; col = cop ? OG_COP : OG_IT; }
  else if (O.g === 'tag') {
    const it = O.it === NET.me, safe = O.safe - T;
    head = it ? "You're it" : `${ogNameOf(O.it)} is it`; col = it ? OG_IT : col;
    sub = safe > 0 ? t < hold ? `Get away! ${Math.ceil(safe)}` : `No tagging for ${Math.ceil(safe)}` : it && O.by && O.pl.length === 2 ? `Let ${ogNameOf(O.by)} get away first` : aim ? it ? `${aim.P.name}, ${ogDist(aim.d)}` : ogDist(aim.d) : '';
  } else {
    const free = O.pl.filter(p => !ogIsCop(p) && !(p.f & 3)).length;
    if (cop) { const P = aim && O.pl.find(p => p.id === aim.P.id); prog = P ? P.c : 0; head = prog > 0.02 ? 'Stay with them' : `${free} to catch`; sub = aim ? `${aim.P.name}, ${ogDist(aim.d)}` : ''; col = OG_COP; }
    else if (me.f & 2) { head = "You're caught"; sub = `${free} still free`; col = '#a89c88'; }
    else { prog = me.c; head = prog > 0.02 ? 'Shake them off' : 'Stay free'; sub = t < hold ? `Get away! The cops go in ${Math.ceil(hold - t)}` : aim ? `Cop, ${ogDist(aim.d)}` : ''; col = prog > 0.02 ? '#ff6a50' : OG_ROB; }
  }
  if (out && !cop && !(me.f & 2) && !(O.g === 'tag' && O.it === NET.me)) { OGME.outT = OGME.outT || netNow(); head = 'Turn back'; sub = `Out of the playing area: ${Math.max(0, Math.ceil(OG_OUT - netNow() + OGME.outT))}`; col = '#ff6a50'; }
  else OGME.outT = 0;
  const ar = bar.querySelector('svg'), [b, sp] = [bar.querySelector('b'), bar.querySelector('span')], ang = out ? wrapA(Math.atan2(Z.y - S.y, Z.x - S.x) - S.h) : aim ? aim.a : null;
  if (b.textContent !== head) b.textContent = head; if (sp.textContent !== sub) sp.textContent = sub;
  bar.style.setProperty('--c', col); ar.style.visibility = ang === null ? 'hidden' : ''; if (ang !== null) ar.style.transform = `rotate(${(ang * 57.3).toFixed(0)}deg)`;
  bar.querySelector('i').style.visibility = prog > 0.02 ? '' : 'hidden'; bar.querySelector('u').style.width = `${Math.round(prog * 100)}%`;
}
// The result: the table, and the host may go again at once
const OG_WHY = ['', 'Everyone else left.', 'The host ended the game.', 'Everyone was caught.'];
function ogOver() {
  if (OGME.over) return;
  OGME.over = true;
  const O = OG, me = ogMine(); ogHide(); S.finished = true; PAUSED = false; $('pause').hidden = true; if (WORLD) WORLD.big = false;
  let title, body;
  if (O.g === 'tag') {
    const L = O.pl.slice().sort((a, b) => a.s - b.s), top = L[0], tie = L[1] && Math.abs(L[1].s - top.s) < 0.05;
    title = !top ? 'Tag' : tie ? "It's a tie" : top.id === NET.me ? 'You win!' : `${top.name} wins`;
    body = `<table class="cr-table" style="margin-bottom:10px">${L.map((p, i) => `<tr${p.id === NET.me ? ' style="color:var(--accent)"' : ''}><td>${ordinal(i + 1)}</td><td>${netEsc(p.name)}${p.id === NET.me ? ' (you)' : ''}</td><td style="text-align:right">it for ${ogClock(p.s)}</td></tr>`).join('')}</table>`;
  } else {
    const [a, b] = O.res, mine = me ? me.team : -1, win = a === null || b === null ? null : Math.abs(a - b) < 0.005 ? -1 : a > b ? 0 : 1;
    title = win === null ? 'No winner' : win < 0 ? "It's a tie" : mine < 0 ? 'The game is over' : win === mine ? 'Your side wins!' : 'The other side wins';
    const line = t => `<tr${t === mine ? ' style="color:var(--accent)"' : ''}><td>${t === mine ? 'Your side' : mine < 0 ? `Side ${t + 1}` : 'The other side'}<br><small style="color:var(--dim)">${O.pl.filter(p => p.team === t).map(p => netEsc(p.name)).join(', ') || 'left'}</small></td><td style="text-align:right">${O.res[t] === null ? 'did not play as robbers' : `free ${Math.round(O.res[t] * 100)}% of the time`}</td></tr>`;
    body = `<table class="cr-table" style="margin-bottom:10px">${(mine === 1 ? [1, 0] : [0, 1]).map(line).join('')}</table><p>The side whose robbers stay free longest wins.</p>`;
  }
  const why = OG_WHY[O.why === 3 ? 0 : O.why];
  $('overlay').querySelector('.lbl').textContent = OG_GAMES[O.g].name;
  showOverlay(title, `${why ? `<p>${why}</p>` : ''}${body}${NET.host ? '<p><button type="button" class="tt-btn" id="ogAgain">Play again</button></p>' : '<p style="color:var(--dim)">The host can start another round: you will be in it.</p>'}`, 'Back to the room', () => showGarage());
  if ($('ogAgain')) { $('ogAgain').disabled = Object.values(NET.peers).filter(P => P.v >= OG_V && P.pick).length < 1; $('ogAgain').addEventListener('click', ogHostStart); }
}

// ---- The sheriff's lights and siren on the players who are cops (367 draws and sounds them)
const OG_UNITS = {};
function ogUnits() {
  if (!ogOn() || OG.g !== 'cops' || OG.ph !== 'play') return [];
  const out = [], put = (id, x, y, h) => { const u = OG_UNITS[id] || (OG_UNITS[id] = {los: true}); Object.assign(u, {x, y, fx: Math.cos(h), fy: Math.sin(h), d: Math.hypot(x - S.x, y - S.y)}); out.push(u); };
  if (ogIsCop(ogMine())) put('me', S.x, S.y, S.h);
  for (const [P, q] of netVisible()) if (P.car === COP_BODY) put(P.id, q.x, q.y, q.h);
  return out;
}
// The sirens go while the chase is close: a cop within 150 m of a robber who is still free
function ogSirens() {
  if (!ogLive() || OG.g !== 'cops' || PAUSED || ogNow() < OG.t0) return null;
  const me = ogMine(), free = []; if (me && !ogIsCop(me) && !(me.f & 2)) free.push({x: S.x, y: S.y});
  for (const [P, q] of netVisible()) { const p = OG.pl.find(o => o.id === P.id); if (p && !ogIsCop(p) && !(p.f & 3)) free.push(q); }
  return ogUnits().filter(u => free.some(q => Math.hypot(q.x - u.x, q.y - u.y) < 150));
}
function ogGlows() { for (const u of ogUnits()) if (u !== OG_UNITS.me || VIEW === 'chase' || VIEW === 'cinema') copGlow(u); }

// ---- The room's panel (renderNet, 380)
const OG_TEXT = {
  tag: 'One of you is it, and passes it on by getting close. Whoever has been it for the least time wins.',
  cops: 'Half of you chase in sheriff\'s cars, half get away, then you swap. Stay right behind a robber for three seconds to catch them.'};
function ogRoomHtml(seg) {
  const k = MP_ROOM.kind, G = ogGame(), P = Object.values(NET.peers), run = OG && OG.ph !== 'over', left = run ? ogClock(OG.t1 - ogNow()) : '';
  if (!G) return '';
  const old = P.filter(p => !(p.v >= OG_V)), ready = P.filter(p => p.v >= OG_V && p.pick), wait = P.filter(p => p.v >= OG_V && !p.pick).length;
  const say = `<p class="tt-hint">${OG_TEXT[k]} ${['world', 'city', 'suburb', 'night', 'willow'].includes(TT_MAP) ? '' : 'Best with roads to choose from: the Open World, Downtown, Maple Grove or Midnight City.'}</p>`;
  const mine = NET.myCar ? `Your car: <b>${netEsc(carLabel(NET.myCar))}</b>. Pick another below to change it.` : '<b>Pick your car below</b> to be in the game.';
  const set = NET.host ? `<div class="seg net-kind" role="group" aria-label="Minutes"><span>${k === 'cops' ? 'Minutes a half' : 'Minutes'}</span>${seg('mins', ogMins(), G.mins.map(v => [v, v]))}</div>
    <div class="seg net-kind" role="group" aria-label="Cars touching"><span>Cars touching</span>${seg('contact', MP_ROOM.contact ? 1 : 0, [[0, 'Pass through'], [1, 'Bump']])}</div>` : '';
  const more = NET.host ? '' : `<p class="tt-hint">${netEsc(netMapName(TT_MAP))}, ${ogMins()} minutes${k === 'cops' ? ' a half' : ''}${MP_ROOM.contact ? ', cars bump' : ''}. ${run ? '' : 'The host starts the game.'}</p>`;
  const oldies = old.length ? `<p class="tt-hint" style="color:var(--bad)">${old.map(p => netEsc(p.name)).join(', ')} ${old.length > 1 ? 'have' : 'has'} an older copy of the game: reload the page to play this.</p>` : '';
  const go = run ? `<p class="tt-hint"><b>A game is on</b>, ${left} left. ${NET.myCar ? '' : 'Pick a car to join in.'}</p><div class="net-start"><button type="button" class="tt-btn" data-net="ogin" ${NET.myCar ? '' : 'disabled'}>Join in</button>${NET.host ? ' <button type="button" class="tt-btn" data-net="ogend">End the game</button>' : ''}</div>`
    : NET.host ? `<div class="net-start"><button type="button" class="tt-btn" data-net="ogstart" ${NET.myCar && ready.length ? '' : 'disabled'}>Start the game (${ready.length + (NET.myCar ? 1 : 0)} ${ready.length + (NET.myCar ? 1 : 0) === 1 ? 'player' : 'players'})</button>
      ${!NET.myCar ? '<span class="tt-hint"> Pick your own car first.</span>' : !ready.length ? '<span class="tt-hint"> It takes two: a friend has to pick a car too.</span>' : wait ? `<span class="tt-hint"> ${wait} still choosing: they can join in later.</span>` : ''}</div>` : '';
  return set + say + `<p class="tt-hint">${mine}</p>` + more + oldies + go;
}
function ogRoomClick(k) {
  if (k === 'ogstart') ogHostStart();
  else if (k === 'ogend') ogHostEnd();
  else if (k === 'ogin') ogTell('in');
  else if (k.startsWith('mute:')) { const P = NET.peers[k.slice(5)]; if (P) { P.mute = !P.mute; if (P.mute) hornOther(P.id, false); renderNet(); } }
  else if (NET.host && k.startsWith('mins:')) { MP_ROOM.mins = Number(k.slice(5)); netRoomSend(); renderNet(); }
  else if (NET.host && k.startsWith('contact:')) { MP_ROOM.contact = k.slice(8) === '1' ? 1 : 0; netRoomSend(); renderNet(); }
}
// The room's game settings as they arrive (netRoomApply)
const ogRoomIn = r => ({kind: ogHas(OG_GAMES, r.kind) ? r.kind : r.kind === 'race' ? 'race' : 'free', mins: ogNum(r.mins, 1, 15) ? Math.floor(r.mins) : 0, contact: r.contact ? 1 : 0});
