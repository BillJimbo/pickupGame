/* ---------- Online play: drive together, peer to peer ---------- */
// No server of our own. One player hosts a room and gets a four-letter code; friends type it in to join. The browsers
// find each other through PeerJS's free public broker (a WebSocket that only passes the connection offers along, by
// id: the host registers as NET_PREFIX + code), then talk directly over WebRTC data channels. The host is the hub:
// every joiner connects to the host, and the host passes each player's position on to everyone else (up to NET_MAX
// players in all). Each browser simulates only its own car; the others are drawn where their owners say they are,
// like live ghosts (they pass through you: no contact). Positions go 15 times a second over an unordered channel
// that never resends (a late position is useless); everything else (names, the room's track) over a reliable one.
// The host picks the track, weather and time of day; joiners follow. Some networks block direct connections, and
// without a relay (TURN) server those players cannot connect: the join times out with a message saying so.
const NET_BROKER = 'wss://0.peerjs.com/peerjs?key=peerjs', NET_PREFIX = 'pickuptrial-', NET_MAX = 6, NET_HZ = 15, NET_DELAY = 0.12;
const NET_ICE = [{urls: 'stun:stun.l.google.com:19302'}, {urls: 'stun:stun1.l.google.com:19302'}];
const NET_CODES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
var NET = null;   // (var: the garage code reads it before this block runs)
// Multiplayer: MP is set while the garage is the Multiplayer screen; MP_ROOM is the room's kind ('free' roam or 'race')
// and laps (the host's choice, copied to joiners); MP_RACE is the race being run: its grid (ids, names, cars), the track,
// the moment the lights go green on this computer's clock (goAt) and everyone's finishing times (fin, by player id)
var MP = false, MP_ROOM = {kind: 'free', laps: 2}, MP_RACE = null;   // (NET: {host, code, ws, me, peers: {id: player}, links: {brokerId: link}, status, err, room, sendT, beat}
const netHas = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);   // (names from outside are looked up safely: never 'constructor' and the like)
const netNow = () => performance.now() / 1000;
const netEsc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const netName = () => (SETTINGS.driverName || '').trim().slice(0, 24) || 'Driver';
const netMapName = m => { const b = document.querySelector(`#mapPick [data-map="${m}"]`); return b ? b.textContent.trim() : m; };
const netRand = n => Array.from({length: n}, () => NET_CODES[Math.floor(Math.random() * NET_CODES.length)]).join('');
// The broker: a WebSocket that relays OFFER / ANSWER / CANDIDATE messages to another id, with a heartbeat to stay open
function netBroker(id, onMsg) {
  const ws = new WebSocket(`${NET_BROKER}&id=${encodeURIComponent(id)}&token=${netRand(11).toLowerCase()}&version=1.5.4`);
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (err) { return; } onMsg(m); };
  ws.onerror = () => { if (NET && NET.ws === ws && NET.status !== 'on') netFail('Could not reach the matchmaking server. Check your internet connection.'); };
  ws.onclose = () => { if (NET && NET.ws === ws) { clearInterval(NET.beat); NET.ws = null; if (NET.status === 'wait') netFail('The matchmaking server closed the connection.'); } };
  NET.beat = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({type: 'HEARTBEAT'})); }, 5000);
  return ws;
}
// The public broker checks that messages look like the PeerJS client's own (a real SDP, and these fields with it), and
// drops the connection otherwise, so every message carries them. If joining ever stops working, compare with what the
// PeerJS 1.5.4 client sends.
function netSignal(type, dst, payload) {
  if (!NET || !NET.ws || NET.ws.readyState !== 1) return;
  const L = NET.links[dst], cid = L ? L.cid : 'dc_' + netRand(11).toLowerCase();
  NET.ws.send(JSON.stringify({type, payload: Object.assign({type: 'data', connectionId: cid, label: cid, reliable: false, serialization: 'binary', browser: 'chrome'}, payload), dst}));
}
// One direct connection (a joiner has one, to the host; the host has one per joiner). Both channels are agreed in
// advance (negotiated ids), so neither side waits for the other to open them.
function netLink(remote, cid) {
  const pc = new RTCPeerConnection({iceServers: NET_ICE});
  const L = {remote, pc, id: null, queue: [], ready: false, cid: cid || 'dc_' + netRand(11).toLowerCase(),
    ctl: pc.createDataChannel('ctl', {negotiated: true, id: 0}),
    pose: pc.createDataChannel('pose', {negotiated: true, id: 1, ordered: false, maxRetransmits: 0})};
  pc.onicecandidate = e => { if (e.candidate) netSignal('CANDIDATE', remote, {candidate: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate}); };
  pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) netDrop(L, pc.connectionState === 'failed' ? 'lost' : 'left'); };
  L.ctl.onopen = () => netOpened(L);
  L.ctl.onclose = () => netDrop(L, 'left');
  // (whatever comes in may be anything: over-long or too many messages are dropped, and nothing in one can stop the game)
  const hear = (most, rate, f) => { let t0 = 0, n = 0; return e => {
    if (!NET || L.dead || typeof e.data !== 'string' || e.data.length > most) return;
    const now = netNow(); if (now - t0 > 1) { t0 = now; n = 0; } if (++n > rate) return;
    try { const m = JSON.parse(e.data); if (m && typeof m === 'object') f(L, m); } catch (err) { /* not one of ours */ }
  }; };
  L.ctl.onmessage = hear(6000, 80, netCtl);
  L.pose.onmessage = hear(1200, NET_HZ * NET_MAX * 2, netPoseFrom);
  NET.links[remote] = L;
  return L;
}
const netSendTo = (L, ch, m) => { const c = L[ch]; if (c && c.readyState === 'open') try { c.send(JSON.stringify(m)); } catch (e) { /* closing */ } };
const netAll = (ch, m, except) => { for (const L of Object.values(NET.links)) if (L.ready && L !== except) netSendTo(L, ch, m); };
async function netAddCandidate(L, c) {
  if (!L.pc.remoteDescription) { L.queue.push(c); return; }
  try { await L.pc.addIceCandidate(c); } catch (e) { /* a stale candidate */ }
}
async function netRemoteSet(L, desc) {
  await L.pc.setRemoteDescription(desc);
  for (const c of L.queue.splice(0)) await netAddCandidate(L, c);
}
// Hosting: register the room's id with the broker and answer every offer that comes in
function netHost() {
  netLeave(true);
  const code = netRand(4);
  NET = {host: true, code, me: 'h', peers: Object.create(null), links: {}, status: 'wait', err: '', sendT: 0, nextId: 1};
  NET.ws = netBroker(NET_PREFIX + code, async m => {
    if (!NET || !NET.host) return;
    if (m.type === 'OPEN') { NET.status = 'on'; renderNet(); netRoomSend(); }
    else if (m.type === 'ID-TAKEN') { NET.ws.close(); netHost(); }   // someone has that code already: pick another
    else if (m.type === 'ERROR') netFail('The matchmaking server refused: ' + netEsc((m.payload && m.payload.msg) || 'unknown error'));
    else if (m.type === 'OFFER' && m.src && m.payload && m.payload.sdp) {
      if (Object.keys(NET.links).length >= NET_MAX - 1) return;   // full: the joiner times out
      const L = netLink(m.src, typeof m.payload.connectionId === 'string' ? m.payload.connectionId.slice(0, 40) : null);
      try { await netRemoteSet(L, m.payload.sdp); const a = await L.pc.createAnswer(); await L.pc.setLocalDescription(a); netSignal('ANSWER', m.src, {sdp: L.pc.localDescription}); }
      catch (e) { netDrop(L, 'lost'); }
    } else if (m.type === 'ANSWER') { /* hosts never offer */ }
    else if (m.type === 'CANDIDATE' && m.src && NET.links[m.src] && m.payload) netAddCandidate(NET.links[m.src], m.payload.candidate);
  });
  renderNet();
}
// Joining: register a throwaway id, offer a connection to the room's id and wait for the host to answer
function netJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) { NET = {status: 'off', err: 'A room code has four letters.', peers: {}, links: {}}; renderNet(); return; }
  netLeave(true);
  NET = {host: false, code, me: null, peers: Object.create(null), links: {}, status: 'wait', err: '', sendT: 0};
  const hostId = NET_PREFIX + code;
  NET.ws = netBroker(NET_PREFIX + code + '-' + netRand(8).toLowerCase(), async m => {
    if (!NET || NET.host) return;
    if (m.type === 'OPEN') {
      const L = netLink(hostId);
      try { const o = await L.pc.createOffer(); await L.pc.setLocalDescription(o); netSignal('OFFER', hostId, {sdp: L.pc.localDescription}); }
      catch (e) { netFail('Your browser could not set up a connection.'); }
    } else if (m.type === 'ANSWER' && NET.links[hostId] && m.payload && m.payload.sdp) netRemoteSet(NET.links[hostId], m.payload.sdp).catch(() => netFail('The connection to the host failed.'));
    else if (m.type === 'CANDIDATE' && NET.links[hostId] && m.payload) netAddCandidate(NET.links[hostId], m.payload.candidate);
    else if (m.type === 'EXPIRE' || (m.type === 'ERROR' && NET.status === 'wait')) netFail(`No room called ${code} is open. Check the code with the host.`);
  });
  NET.timer = setTimeout(() => { if (NET && NET.status === 'wait' && !NET.host) netFail('Could not connect to the host. Check the code; if it is right, one of your networks is blocking direct connections (common on school and office Wi-Fi).'); }, 15000);
  renderNet();
}
function netFail(msg) {
  const game = ogOn();   // (in a round of a game: it ends, 381)
  const keep = NET && !NET.host ? NET.code : '';
  netLeave(true);
  NET = {status: 'off', err: msg, code: keep, peers: {}, links: {}};
  if (game) ogStop(msg);
  renderNet();
}
function netLeave(quiet) {
  if (NET) {
    clearInterval(NET.beat); clearTimeout(NET.timer);
    for (const L of Object.values(NET.links || {})) { L.dead = true; try { L.pc.close(); } catch (e) { /* closed */ } }
    if (NET.ws) { const ws = NET.ws; NET.ws = null; try { ws.close(); } catch (e) { /* closed */ } }
  }
  NET = null;
  if (!ogOn()) OG = null;
  HG = null;
  if (!quiet) renderNet();
}
const netOn = () => !!(NET && NET.status === 'on');
// A direct channel opened. A joiner says hello (its name); the host welcomes it with its player id and the room
function netOpened(L) {
  L.ready = true;
  if (NET.host) return;   // the host waits for the hello
  clearTimeout(NET.timer);
  netSendTo(L, 'ctl', {k: 'hi', name: netName(), v: OG_V});
}
function netDrop(L, why) {
  if (L.dead || !NET) return;
  L.dead = true; try { L.pc.close(); } catch (e) { /* closed */ }
  delete NET.links[L.remote];
  if (NET.host) {
    if (L.id && NET.peers[L.id]) { netNote(`${NET.peers[L.id].name} left`); delete NET.peers[L.id]; netAll('ctl', {k: 'leave', id: L.id}); }
    renderNet();
  } else netFail(why === 'lost' ? 'Lost the connection to the host.' : 'The host closed the room.');
}
// A note during a drive (the log) and in the garage panel
function netNote(text) { if ($('garage').hidden && typeof log === 'function') log(text); }
// Players are only ever named in text, escaped; cars, paints and maps are checked against the game's own lists
const netPlayer = (id, name) => NET.peers[id] || (NET.peers[id] = {id, name: String(name || 'Driver').slice(0, 24), buf: [], off: null, last: 0});
function netCtl(L, m) {
  if (!m || typeof m.k !== 'string') return;
  const nm = v => String(v || 'Driver').slice(0, 24), car = v => netHas(CARS, v) ? v : null, ver = v => Number.isInteger(v) ? v : 1;
  if (NET.host) {
    if (m.k === 'hi' && !L.id) {
      L.id = 'p' + NET.nextId++;
      const P = netPlayer(L.id, m.name); P.v = ver(m.v);
      netSendTo(L, 'ctl', {k: 'welcome', v: OG_V, you: L.id, code: NET.code, room: netRoom(), players: [{id: 'h', name: netName(), pick: NET.myCar || null, v: OG_V}].concat(Object.values(NET.peers).filter(q => q !== P).map(q => ({id: q.id, name: q.name, pick: q.pick || null, v: q.v})))});
      netAll('ctl', {k: 'join', id: L.id, name: P.name, v: P.v}, L);
      netNote(`${P.name} joined`); renderNet();
    } else if (!L.id) return;
    else if (m.k === 'ping') netSendTo(L, 'ctl', {k: 'pong', t: m.t, h: netNow()});   // the joiner works out the clock difference
    else if (m.k === 'name' && NET.peers[L.id]) { NET.peers[L.id].name = nm(m.name); netAll('ctl', {k: 'name', id: L.id, name: NET.peers[L.id].name}, L); renderNet(); }
    else if (m.k === 'car' && NET.peers[L.id]) { NET.peers[L.id].pick = car(m.car); netAll('ctl', {k: 'car', id: L.id, car: NET.peers[L.id].pick}, L); renderNet(); }
    else if (m.k === 'fin' && typeof m.time === 'number' && isFinite(m.time)) { netAll('ctl', {k: 'fin', id: L.id, time: m.time}, L); mpFin(L.id, m.time); }
    else ogFromPlayer(L, m);   // (horns, messages and the games: 381)
    return;
  }
  if (m.k === 'welcome') {
    NET.me = String(m.you); NET.status = 'on'; NET.clockOff = 0; NET.rtt = 9;
    if (Array.isArray(m.players)) for (const p of m.players.slice(0, 12)) if (p && ogId(p.id) && p.id !== NET.me) { const P = netPlayer(p.id, p.name); P.pick = car(p.pick); P.v = ver(p.v); }
    netRoomApply(m.room);
    if (NET.ws) { const ws = NET.ws; NET.ws = null; clearInterval(NET.beat); ws.close(); }   // connected: the broker is no longer needed
    for (let i = 0; i < 6; i++) setTimeout(() => { if (netOn()) for (const Q of Object.values(NET.links)) netSendTo(Q, 'ctl', {k: 'ping', t: netNow()}); }, 200 + i * 350);
    if (NET.myCar) netSendTo(L, 'ctl', {k: 'car', car: NET.myCar});
    renderNet();
  } else if (m.k === 'pong' && typeof m.t === 'number' && typeof m.h === 'number') {
    // The host's clock against ours, from the quickest round trip: the host's time when it answered, plus half the trip
    const now = netNow(), rtt = now - m.t;
    if (rtt >= 0 && rtt < NET.rtt) { NET.rtt = rtt; NET.clockOff = m.h + rtt / 2 - now; }
  }
  else if (m.k === 'join' && ogId(m.id) && m.id !== NET.me && Object.keys(NET.peers).length < 12) { netPlayer(m.id, m.name).v = ver(m.v); netNote(`${nm(m.name)} joined`); renderNet(); }
  else if (m.k === 'leave' && m.id && NET.peers[m.id]) { netNote(`${NET.peers[m.id].name} left`); delete NET.peers[m.id]; renderNet(); }
  else if (m.k === 'name' && m.id && NET.peers[m.id]) { NET.peers[m.id].name = nm(m.name); renderNet(); }
  else if (m.k === 'car' && m.id && NET.peers[m.id]) { NET.peers[m.id].pick = car(m.car); renderNet(); }
  else if (m.k === 'room') netRoomApply(m.room);
  else if (m.k === 'start') mpStart(m);
  else if (m.k === 'fin' && m.id && typeof m.time === 'number' && isFinite(m.time)) mpFin(String(m.id), m.time);
  else ogFromHost(m);
}
// The room: the host's track, weather and time of day
const netRoom = () => ({map: TT_MAP, rain: TT_RAIN ? 1 : 0, snow: TT_SNOW, tod: TT_TIME, kind: MP_ROOM.kind, laps: MP_ROOM.laps, mins: MP_ROOM.mins, contact: MP_ROOM.contact});
function netRoomSend() {
  if (!netOn() || !NET.host) return;
  const r = netRoom(), key = JSON.stringify(r);
  if (key === NET.roomKey) return;
  NET.roomKey = key; netAll('ctl', {k: 'room', room: r});
}
function netRoomApply(r) {
  if (!r || typeof r.map !== 'string' || !/^[a-zA-Z]+$/.test(r.map) || !document.querySelector(`#mapPick [data-map="${r.map}"]`)) return;
  const moved = NET.room && NET.room.map !== r.map;
  NET.room = {map: r.map, rain: r.rain ? 1 : 0, snow: r.snow, tod: netHas(TOD, r.tod) ? r.tod : 'day'};
  MP_ROOM = {...ogRoomIn(r), laps: [1, 2, 3, 5].includes(r.laps) ? r.laps : 2};
  TT_MAP = NET.room.map; TT_RAIN = !!NET.room.rain; TT_SNOW = !!NET.room.snow; TT_TIME = NET.room.tod;
  document.querySelectorAll('#mapPick button').forEach(x => x.classList.toggle('on', x.dataset.map === TT_MAP));
  if (moved) netNote(`The host moved the room to ${netMapName(TT_MAP)}. Back to the garage to follow.`);
  renderNet();
}
// Positions. A sample: sender's clock t, x, y, heading, speed, height over the ground and body slope in the air, the
// car, its paint and the map it is on. Kept in a short buffer per player and drawn NET_DELAY behind, between samples.
function netPoseFrom(L, m) {
  if (!m || m.k !== 'p') return;
  if (NET.host) { if (!L.id) return; m.id = L.id; netPoseIn(L.id, m); netAll('pose', m, L); }
  else if (m.id && m.id !== NET.me) netPoseIn(String(m.id), m);
}
function netPoseIn(id, m) {
  const P = NET.peers[id];
  if (!P) return;
  const num = v => typeof v === 'number' && isFinite(v);
  if (![m.t, m.x, m.y, m.h].every(num) || Math.abs(m.x) > 1e5 || Math.abs(m.y) > 1e5 || Math.abs(m.h) > 1e4 || !netHas(CARS, m.car)) return;
  const now = netNow(), lag = now - m.t;
  P.off = P.off === null || lag < P.off ? lag : P.off + Math.min(0.02, lag - P.off) * 0.05;   // the clocks' difference, tracking the quickest arrival
  P.last = now; P.car = m.car; P.map = String(m.map).slice(0, 20); P.paint = /^#[0-9a-f]{6}$/i.test(m.paint) ? m.paint : CARS[m.car].paint;
  const ck = m.car + '|' + m.cm;
  if (P.cmk !== ck) { P.cmk = ck; P.cosm = cosmUnpack(m.car, m.cm); }   // (their cosmetic parts: a string of tier digits, checked; 405-cosmetics.js)
  if (num(m.fn)) { P.fn = m.fn; P.fa = num(m.fa) ? clamp(m.fa, 0, 1) : 0.5; }   // (backfire flames: how many so far, and the last one's strength; 192)
  if (num(m.p)) P.prog = m.p;   // (in a race: how far round, for the positions)
  P.buf.push({t: m.t, x: m.x, y: m.y, h: m.h, v: num(m.v) ? clamp(m.v, -200, 200) : 0, z: num(m.z) ? clamp(m.z, 0, 500) : 0, a: num(m.a) ? clamp(m.a, -7, 7) : 0});
  if (P.buf.length > 40) P.buf.shift();
  if (OG) ogPoseIn(P, m);
}
function netPoseAt(P) {
  const b = P.buf;
  if (ogOn() && P.gb && P.gb.length) return ogPoseNow(P);   // (in a game: where it is now, 381)
  if (!b.length || netNow() - P.last > 2) return null;   // stopped sending (in a menu, or gone)
  const t = netNow() - P.off - NET_DELAY;
  let i = b.length - 1;
  while (i > 0 && b[i].t > t) i--;
  const a = b[i], c = b[i + 1];
  if (!c || t < a.t) {   // past the newest sample: carry on along its heading for a moment
    const dt = Math.max(0, Math.min(0.25, t - a.t));
    return {x: a.x + Math.cos(a.h) * a.v * dt, y: a.y + Math.sin(a.h) * a.v * dt, h: a.h, z: a.z, a: a.a};
  }
  const k = Math.max(0, Math.min(1, (t - a.t) / Math.max(1e-3, c.t - a.t)));
  return {x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k, h: a.h + wrapA(c.h - a.h) * k, z: a.z + (c.z - a.z) * k, a: a.a + (c.a - a.a) * k};
}
// Each frame: in a Test Track drive, send where you are NET_HZ times a second
// (in an online race you keep sending while paused or after the flag, so the others still see your car)
const netDriving = () => !SHOWCASE && $('garage').hidden && $('career').hidden && !CAREER_CAR && LESSON === null && RACE === null && ((!S.finished && !PAUSED) || mpRacing() || ogOn());
const mpRacing = () => !!(MP_RACE && EVT === -1 && RX && RX.ev && RX.ev.mp);
function netTick() {
  if (!netOn() || !netDriving()) return;
  const now = netNow();
  if (now - NET.sendT < 1 / NET_HZ) return;
  NET.sendT = now;
  const r2 = v => Math.round(v * 100) / 100;
  const m = {k: 'p', t: +now.toFixed(3), x: r2(S.x), y: r2(S.y), h: +S.h.toFixed(3), v: r2(S.v), z: S.aloft ? r2(S.hz) : 0, a: S.aloft ? +S.airGu.toFixed(3) : 0,
    car: TT_USED ? TT_USED.id : CFG.body, paint: CFG.paint, map: MAP_KIND, cm: TT_USED ? cosmPack(TT_USED.id, TT_USED.mods) : ''};
  if (mpRacing()) m.p = Math.round(RX.done !== null ? RX.target + 1 : RX.prog);
  if (FLAME_COUNT) { m.fn = FLAME_COUNT; m.fa = +FLAME_AMP.toFixed(2); }
  if (ogOn()) ogPoseOut(m);
  if (NET.host) { m.id = 'h'; netAll('pose', m); } else for (const L of Object.values(NET.links)) netSendTo(L, 'pose', m);
}
// The other players on this map: drawn solid, in their own cars and paint
function netVisible() {
  if (!netOn()) return [];
  const out = [];
  for (const P of Object.values(NET.peers)) {
    if (P.map !== MAP_KIND || !netHas(CARS, P.car)) continue;
    const q = netPoseAt(P);
    if (q) out.push([P, q]);
  }
  return out;
}
function addNetItems(items, dist) {
  for (const [P, q] of netVisible()) {
    const d = dist(q.x, q.y);
    if (d < 400 && !(GLC.on ? false : hiddenByTerrain(q.x, q.y))) glcItem(items, d, q.x, q.y, () => {
      RIDE = q.z > 0.02 ? {oz: elev(q.x, q.y) + q.z, gu: q.a, gv: 0} : null;
      const fl = ogFlash(P); if (fl !== null) NIGHT_CAR = {flash: fl};
      FLAME_CAR = P; drawOther(P.car, q.x, q.y, q.h, P.paint, P.cosm); FLAME_CAR = null; RIDE = null; if (fl !== null) NIGHT_CAR = null;
    });
  }
  ogGlows();   // (the light bars of players who are cops)
}
// Their names float over their cars (nearer than 250 m, and not behind a hill)
function drawNetTags() {
  if (SHOWCASE || !netOn()) return;
  ctx.font = `600 ${Math.round(12 * Math.max(1, VH / 900))}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  for (const [P, q] of netVisible()) {
    const d = Math.hypot(q.x - CAMX, q.y - CAMY);
    const mk = ogMark(P);   // (in a game: it, a cop, a robber. Those show from farther away)
    if (d > (mk ? 700 : 250) || d < 3 || (hiddenByTerrain(q.x, q.y) && !(mk && mk[0] === 'IT'))) continue;
    const p = proj(q.x, q.y, 2.3 + q.z);
    if (!p) continue;
    const w = ctx.measureText(P.name).width + 12, h = Math.round(18 * Math.max(1, VH / 900));
    let top = p[1] - h - 4;
    if (mk) {
      ctx.globalAlpha = 1; const bw = ctx.measureText(mk[0]).width + 14; ctx.fillStyle = mk[1]; ctx.fillRect(p[0] - bw / 2, top - h, bw, h);
      if (mk[0] === 'IT') { ctx.beginPath(); ctx.moveTo(p[0] - 9, top - h - 13); ctx.lineTo(p[0] + 9, top - h - 13); ctx.lineTo(p[0], top - h - 2); ctx.fill(); }
      ctx.fillStyle = '#14100b'; ctx.fillText(mk[0], p[0], top - 2); top -= h + 18;
    }
    if (P.say && netNow() - P.say.t < 5) {   // what they just said
      ctx.globalAlpha = 1; const bw = ctx.measureText(P.say.text).width + 16; ctx.fillStyle = '#f4efe4'; ctx.fillRect(p[0] - bw / 2, top - h - 2, bw, h + 2); ctx.fillStyle = '#14100b'; ctx.fillText(P.say.text, p[0], top - 3);
    }
    ctx.globalAlpha = mk ? 1 : Math.max(0.35, 1 - d / 300);
    ctx.fillStyle = 'rgba(14,12,10,0.7)'; ctx.fillRect(p[0] - w / 2, p[1] - h, w, h);
    ctx.fillStyle = P.paint || '#e8e4da'; ctx.fillRect(p[0] - w / 2, p[1] - 2, w, 2);
    ctx.fillStyle = '#f4efe4'; ctx.fillText(P.name, p[0], p[1] - 3);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
}

// ---- Online races ----
// In a race room each player picks a car (mpPick: a car card's button picks instead of driving); the host's Start race
// sends everyone the grid (who has a car, in the host's order) and the moment the lights go out, a few seconds ahead
// on the host's clock. Joiners turn it into their own clock with the difference measured by pings (NET.clockOff), and
// the race clock runs from that moment (eventTick), so everyone's lights change together. It is the usual race code:
// checkpoints, laps, jump starts and penalties; positions come from everyone's progress round the course (sent with
// their positions) and the finishing times each player reports (fin). The results fill in as players finish.
function mpSendCtl(m) { if (!netOn()) return; if (NET.host) netAll('ctl', Object.assign({id: 'h'}, m)); else for (const L of Object.values(NET.links)) netSendTo(L, 'ctl', m); }
function mpPick(id) {
  NET.myCar = id; mpSendCtl({k: 'car', car: id}); renderNet();
  const b = $('netBox'); if (b.scrollIntoView) b.scrollIntoView({block: 'center', behavior: 'smooth'});
}
function mpHostStart() {
  if (!netOn() || !NET.host || !NET.myCar || MP_ROOM.kind !== 'race') return;
  const grid = [{id: 'h', name: netName(), car: NET.myCar}].concat(Object.values(NET.peers).filter(P => P.pick).map(P => ({id: P.id, name: P.name, car: P.pick})));
  const m = {k: 'start', goAt: netNow() + 6, grid, map: TT_MAP, laps: MP_ROOM.laps, rain: TT_RAIN ? 1 : 0, snow: TT_SNOW, tod: TT_TIME};
  netAll('ctl', m); mpStart(m);
}
function mpStart(m) {
  if (!Array.isArray(m.grid) || typeof m.map !== 'string' || !/^[a-zA-Z]+$/.test(m.map) || !isFinite(m.goAt) || !document.querySelector(`#mapPick [data-map="${m.map}"]`) || !RACE_MAPS.includes(m.map)) return;
  const grid = m.grid.filter(g => g && g.id && netHas(CARS, g.car)).slice(0, NET_MAX).map(g => ({id: String(g.id), name: String(g.name || 'Driver').slice(0, 24), car: g.car}));
  const mine = grid.find(g => g.id === NET.me);
  if (!mine) { netNote('A race started without you: pick a car before the host starts.'); if (!$('garage').hidden) { NET.err2 = 'A race started without you. Pick a car so you are in the next one.'; renderNet(); } return; }
  MP_RACE = {grid, map: m.map, laps: [1, 2, 3, 5].includes(m.laps) ? m.laps : 2, rain: m.rain ? 1 : 0, tod: netHas(TOD, m.tod) ? m.tod : 'day', goAt: +m.goAt - (NET.host ? 0 : NET.clockOff || 0), fin: {}, me: NET.me};
  TT_MAP = MP_RACE.map; TT_RAIN = !!MP_RACE.rain; TT_SNOW = !!MP_RACE.snow; TT_TIME = MP_RACE.tod;
  LESSON = null; CAREER_CAR = null; RACE = null; GHOST_RACE = false; EVT = -1;
  loadThen(loadDest(MP_RACE.map, {sub: 'Online race', car: mine.car, mods: ttMods(mine.car)}), () => { const keep = MP_RACE; chooseCar(mine.car); MP_RACE = keep; });
}
// Everyone in the race, in order: finishers by time, then the rest by how far round they are (a player who has gone
// quiet for 6 s, or left the room, has retired)
function mpStandings() {
  const R = MP_RACE, now = netNow(), peers = NET ? NET.peers : {};   // (if the room is lost mid-race, the others count as retired)
  const rows = R.grid.map(g => {
    if (g.id === R.me) return {g, me: true, fin: R.fin[g.id] ?? (RX && RX.done !== null ? RX.done : null), prog: RX ? RX.prog : 0, out: false};
    const P = peers[g.id];
    return {g, fin: R.fin[g.id] ?? null, prog: P && P.prog !== undefined ? P.prog : 0, out: !P || (RX && RX.t > 8 && now - P.last > 6 && R.fin[g.id] === undefined)};
  });
  return rows.sort((a, b) => (a.out - b.out) || ((a.fin === null) - (b.fin === null)) || (a.fin !== null ? a.fin - b.fin : b.prog - a.prog));
}
function mpFin(id, t) {
  if (!MP_RACE) return;
  MP_RACE.fin[id] = t;
  const g = MP_RACE.grid.find(q => q.id === id);
  if (g && id !== MP_RACE.me && RX && RX.done === null) log(`${g.name} finished: ${fmtRun(t)}.`);
  if (RX && RX.done !== null && mpRacing()) mpResults();
}
function finishMpRace() {
  S.nos = false; S.finished = true; RX.done = RX.t + RX.jump + (RX.pen || 0); bigMsg('');
  MP_RACE.fin[MP_RACE.me] = RX.done; mpSendCtl({k: 'fin', time: +RX.done.toFixed(3)});
  mpResults();
}
function mpResults() {
  const st = mpStandings(), me = st.findIndex(r => r.me) + 1, lead = st[0] && st[0].fin;
  const lapOf = r => Math.min(RX.laps, Math.max(1, Math.floor(r.prog / RX.L) + 1));
  const rows = st.map((r, k) => `<tr${r.me ? ' style="color:var(--accent)"' : ''}><td>${r.out ? '-' : ordinal(k + 1)}</td><td>${netEsc(r.g.name)}${r.me ? ' (you)' : ''}<br><small style="color:var(--dim)">${netEsc(carLabel(r.g.car))}</small></td>
    <td style="text-align:right">${r.fin !== null ? (k === 0 || lead === null ? fmtRun(r.fin) : '+' + (r.fin - lead).toFixed(2) + ' s') : r.out ? 'retired' : `racing, lap ${lapOf(r)}`}</td></tr>`).join('');
  const waiting = st.some(r => r.fin === null && !r.out);
  $('overlay').querySelector('.lbl').textContent = 'Multiplayer';
  showOverlay(me === 1 ? 'You win!' : `You finished ${ordinal(me)}`,
    `<table class="cr-table" style="margin-bottom:10px">${rows}</table>
     <p>${fmtRun(RX.done)}${RX.jump ? ' · includes 3 s for the jump start' : ''}${RX.pen ? ` · includes ${penText()}` : ''}</p>
     ${waiting ? '<p style="color:var(--dim)">Waiting for the others to finish…</p>' : ''}`,
    'Back to the room', () => showGarage());
}
setInterval(() => { if (mpRacing() && RX.done !== null && $('garage').hidden) mpResults(); }, 1500);   // (the "racing, lap n" rows and retirements)
// The garage's Online panel
function renderNet() {
  const box = $('netBox');
  if (!box) return;
  updateTTSetup();
  // On the claude.ai page (an artifact) the page may not connect to outside servers: online play lives on its own page
  if (window.claude && typeof window.claude.use === 'function') { box.innerHTML = `<p class="tt-hint">Online play does not work on this page. Play at <a href="${PLAY_URL}" target="_blank" rel="noopener">${PLAY_URL}</a> to host or join a room (its saves are separate: use Settings, Export save to bring your progress).</p>`; return; }
  if (typeof RTCPeerConnection === 'undefined') { box.innerHTML = '<p class="tt-hint" style="color:var(--bad)">This browser cannot make direct connections, so online play is not available here.</p>'; return; }
  if (!NET || NET.status === 'off') {
    box.innerHTML = `<div class="net-row"><button type="button" class="tt-btn" data-net="host">Host a room</button><span class="net-or">or</span>
      <input type="text" id="netCode" maxlength="4" placeholder="CODE" aria-label="Room code" value="${netEsc((NET && NET.code) || '')}" autocomplete="off" spellcheck="false">
      <button type="button" class="tt-btn" data-net="join">Join</button></div>
      ${NET && NET.err ? `<p class="tt-hint" style="color:var(--bad)">${NET.err}</p>` : ''}`;
    return;
  }
  if (NET.status === 'wait') {
    box.innerHTML = `<div class="net-row"><span>${NET.host ? 'Opening a room…' : `Joining room <b>${netEsc(NET.code)}</b>…`}</span><button type="button" class="tt-btn" data-net="leave">Cancel</button></div>`;
    return;
  }
  const others = Object.values(NET.peers), race = MP_ROOM.kind === 'race', game = !!ogGame();
  const row = (name, P, you) => {
    const pick = you ? NET.myCar : P && P.pick;
    const where = race || game ? (pick ? carLabel(pick) : 'choosing a car') : P ? (netNow() - P.last < 2 && CARS[P.car] ? `${carLabel(P.car)} · ${netMapName(P.map)}` : 'in the garage') : '';
    return `<li><b>${netEsc(name)}</b>${you ? ' (you)' : ''}${where ? ` <span>${netEsc(where)}</span>` : ''}${P ? `<button type="button" class="net-mute" data-net="mute:${P.id}" aria-label="${P.mute ? 'Hear' : 'Mute'} ${netEsc(P.name)}">${P.mute ? 'Muted' : 'Mute'}</button>` : ''}</li>`;
  };
  const me = row(netName(), null, true);
  const list = (NET.host ? [me] : [row((NET.peers.h || {}).name || 'Host', NET.peers.h), me]).concat(others.filter(P => P.id !== 'h').map(P => row(P.name, P))).join('');
  const seg = (attr, cur, opts) => opts.map(([v, t]) => `<button type="button" data-net="${attr}:${v}" class="${String(cur) === String(v) ? 'on' : ''}">${t}</button>`).join('');
  const kind = NET.host
    ? `<div class="seg net-kind" role="group" aria-label="Room"><span>Room</span>${seg('kind', MP_ROOM.kind, [['free', 'Free roam'], ['race', 'Race'], ['tag', 'Tag'], ['cops', 'Cops and robbers']])}</div>
       ${race ? `<div class="seg net-kind" role="group" aria-label="Laps"><span>Laps</span>${seg('laps', MP_ROOM.laps, [[1, '1'], [2, '2'], [3, '3'], [5, '5']])}</div>` : ''}`
    : '';
  const racers = 1 + others.filter(P => P.pick).length, waitFor = others.filter(P => !P.pick).length;
  const what = race
    ? (NET.myCar ? `Your car: <b>${netEsc(carLabel(NET.myCar))}</b>. Pick another below to change it.` : '<b>Pick your car below</b> to be on the grid.')
      + (NET.host ? '' : ` The host starts the race: ${netEsc(netMapName(TT_MAP))}, ${MP_ROOM.laps} ${MP_ROOM.laps === 1 ? 'lap' : 'laps'}${TT_RAIN ? (TT_SNOW ? ', snow' : ', rain') : ''}.`)
    : (NET.host ? 'Everyone picks a car below and drives on your track, wherever they like.' : `Free roam on <b>${netEsc(netMapName(TT_MAP))}</b>${TT_RAIN ? (TT_SNOW ? ', snow' : ', rain') : ''}: pick a car below and drive.`);
  const start = NET.host && race ? `<div class="net-start"><button type="button" class="tt-btn" data-net="start" ${NET.myCar ? '' : 'disabled'}>Start race (${racers} ${racers === 1 ? 'car' : 'cars'})</button>
      ${!NET.myCar ? '<span class="tt-hint"> Pick your own car first.</span>' : waitFor ? `<span class="tt-hint"> ${waitFor} still choosing: they sit this one out if you start now.</span>` : ''}</div>` : '';
  box.innerHTML = `<div class="net-room"><div class="net-row"><span>Room code <b class="net-code">${netEsc(NET.code)}</b></span><button type="button" class="tt-btn" data-net="leave">Leave</button></div>
    ${NET.host ? `<p class="tt-hint">Give your friends this code. You pick the track, weather and time for everyone.${others.length ? '' : ' Nobody has joined yet.'}</p>` : ''}
    ${kind}${game ? ogRoomHtml(seg) : `<p class="tt-hint">${what}</p>`}${NET.err2 ? `<p class="tt-hint" style="color:var(--bad)">${netEsc(NET.err2)}</p>` : ''}
    <ul class="net-list">${list}</ul>${start}${touchOn() ? '' : `<p class="tt-hint">${kt('While you drive: {k:horn} is the horn, {k:flash} flashes your lights and {k:chat} sends a quick message.')}</p>`}</div>`;
}
$('netBox').addEventListener('click', e => {
  const b = e.target.closest('[data-net]');
  if (!b) return;
  if (b.dataset.net === 'host') netHost();
  else if (b.dataset.net === 'join') netJoin($('netCode').value);
  else if (b.dataset.net === 'leave') netLeave();
  else if (b.dataset.net === 'start') { NET.err2 = ''; mpHostStart(); }
  else if (b.dataset.net.startsWith('kind:') && NET && NET.host) { if (OG && OG.ph !== 'over') ogHostEnd(); MP_ROOM.kind = b.dataset.net.slice(5); updateTTSetup(); renderNet(); }
  else if (b.dataset.net.startsWith('laps:') && NET && NET.host) { MP_ROOM.laps = Number(b.dataset.net.slice(5)); netRoomSend(); renderNet(); }
  else if (netOn()) ogRoomClick(b.dataset.net);
});
$('netBox').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'netCode') netJoin(e.target.value); });
$('netName').value = SETTINGS.driverName || '';
$('netName').addEventListener('input', e => {
  SETTINGS.driverName = e.target.value.trim().slice(0, 24); saveSettings(); $('drvName').value = SETTINGS.driverName;
  if (netOn()) { if (NET.host) netAll('ctl', {k: 'name', id: 'h', name: netName()}); else for (const L of Object.values(NET.links)) netSendTo(L, 'ctl', {k: 'name', name: netName()}); }
});
setInterval(() => { if (netOn() && !$('garage').hidden) renderNet(); }, 2000);   // keep "in the garage / driving" fresh
window.addEventListener('beforeunload', () => netLeave(true));
renderNet();
