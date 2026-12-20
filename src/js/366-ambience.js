/* ---------- Birds and the sound of the place ---------- */
// Birds: little flocks pecking about in the fields beside the road, which burst up and fly off when you come near (or
// get bored and go), and flocks passing overhead. Each bird is a dark V with its wings beating, drawn in 2D over the
// world like the falling leaves (so a quick look along the line of sight checks it is not behind a hill). Only by day,
// out of the rain, on the open maps (none on Midnight City, the freeway, the speedway, the drag strip or indoors).
const BIRDS = {flocks: [], s: null, map: null};
function birdsHere() {
  if (SHOWCASE || PAUSED || isNightMap() || todNow() === 'night' || (S.rain && !snowing())) return false;
  const k = MAP_KIND;
  return !(k === 'strip' || k === 'lot' || isOvalMap() || k === 'city');
}
// A spot on open ground (not on a road, not in a town) some way ahead of the camera, or null
function birdGroundSpot(near, far) {
  for (let k = 0; k < 8; k++) {
    const a = CAMYAW + (Math.random() - 0.5) * 1.6, d = near + Math.random() * (far - near), x = CAMX + Math.cos(a) * d, y = CAMY + Math.sin(a) * d;
    const rd = distToRoad(x, y);
    if (!(rd > CFG.RW + 4 && rd < 60)) continue;
    if (MAP_KIND === 'suburb' || MAP_KIND === 'willow') return null;   // (houses would hide them, and birds are drawn over the picture)
    if (MAP_KIND === 'world' && WORLD && WORLD.regions && WORLD.regions.some(R => (R.kind === 'city' || R.kind === 'suburb' || R.kind === 'willow') && boxDist(R, x, y) < 10)) continue;
    return [x, y];
  }
  return null;
}
function birdFlock(ground) {
  const n = ground ? 4 + Math.floor(Math.random() * 7) : 5 + Math.floor(Math.random() * 9);
  const crow = Math.random() < 0.5, f = {ground, birds: [], t: 0, bored: 25 + Math.random() * 60, col: crow ? '#16161a' : '#3a3530', span: crow ? 0.95 : 0.45};
  if (ground) {
    const p = birdGroundSpot(70, 170); if (!p) return null;
    f.x = p[0]; f.y = p[1];
    for (let i = 0; i < n; i++) {
      const x = f.x + (Math.random() - 0.5) * 9, y = f.y + (Math.random() - 0.5) * 9;
      f.birds.push({x, y, z: elev(x, y), vx: 0, vy: 0, vz: 0, h: Math.random() * 6.28, ph: Math.random() * 6.28, peck: Math.random() * 3, hop: 0});
    }
  } else {
    // across the sky ahead: from one side to the other, 18-45 m up
    const a = CAMYAW + (Math.random() - 0.5) * 1.2, d = 120 + Math.random() * 160, side = Math.random() < 0.5 ? 1 : -1;
    f.x = CAMX + Math.cos(a) * d - Math.sin(a) * side * 90; f.y = CAMY + Math.sin(a) * d + Math.cos(a) * side * 90;
    const h = a + side * (Math.PI / 2) + (Math.random() - 0.5) * 0.8, v = 9 + Math.random() * 5;
    f.vx = Math.cos(h) * v; f.vy = Math.sin(h) * v; f.zz = elev(f.x, f.y) + 18 + Math.random() * 27;
    for (let i = 0; i < n; i++) {
      const o = {ox: (Math.random() - 0.5) * 14, oy: (Math.random() - 0.5) * 14, oz: (Math.random() - 0.5) * 4};
      f.birds.push(Object.assign(o, {x: f.x + o.ox, y: f.y + o.oy, z: f.zz + o.oz, vx: f.vx, vy: f.vy, vz: 0, ph: Math.random() * 6.28, glide: 0}));
    }
  }
  return f;
}
// Up they go: each bird away from what scared it (or just off, if bored), climbing hard with its wings beating fast
function birdsTakeOff(f, fromX, fromY) {
  let ax = f.x - fromX, ay = f.y - fromY, d = Math.hypot(ax, ay);
  if (!(d > 0.1)) { const a = Math.random() * 6.28; ax = Math.cos(a); ay = Math.sin(a); d = 1; }
  ax /= d; ay /= d;
  const v = 10 + Math.random() * 3; f.vx = ax * v; f.vy = ay * v; f.zz = elev(f.x, f.y) + 14 + Math.random() * 16; f.ground = false;
  for (const b of f.birds) {
    b.ox = b.x - f.x; b.oy = b.y - f.y; b.oz = (Math.random() - 0.5) * 3;
    b.vx = ax * (3 + Math.random() * 4) + (Math.random() - 0.5) * 4; b.vy = ay * (3 + Math.random() * 4) + (Math.random() - 0.5) * 4; b.vz = 3 + Math.random() * 3;
    b.glide = 0; b.up = 1.5 + Math.random();
  }
  const dc = Math.hypot(f.x - CAMX, f.y - CAMY);
  if (AU && dc < 70) {   // the clatter of wings: a quick run of soft thumps, louder the nearer
    const g = clamp(1 - dc / 70, 0, 1) * (f.span > 0.7 ? 0.5 : 0.35);
    for (let k = 0; k < 10 + f.birds.length; k++) burst(0.035 + Math.random() * 0.03, 500 + Math.random() * 700, 0.8, g * (0.4 + Math.random() * 0.6), 'bandpass', k * 0.035 + Math.random() * 0.03);
  }
  if (f.span > 0.7 && Math.random() < 0.7) birdCall('caw', dc);
}
function birdsStep(dt) {
  if (BIRDS.s !== S || BIRDS.map !== MAP_KIND) { BIRDS.s = S; BIRDS.map = MAP_KIND; BIRDS.flocks.length = 0; }
  const NG = LOWG() ? 2 : 4, NS = LOWG() ? 1 : 2;
  let ng = 0, ns = 0;
  for (const f of BIRDS.flocks) if (f.ground) ng++; else ns++;
  if (ng < NG && Math.random() < dt * 0.5) { const f = birdFlock(true); if (f) BIRDS.flocks.push(f); }
  if (ns < NS && Math.random() < dt * 0.08) { const f = birdFlock(false); if (f) BIRDS.flocks.push(f); }
  const me = WK.on ? {x: WK.x, y: WK.y, scare: 9} : {x: S.x, y: S.y, scare: Math.abs(S.v) > 1 ? 22 + Math.abs(S.v) * 0.6 : 8};
  const t = performance.now() / 1000;
  for (let i = BIRDS.flocks.length - 1; i >= 0; i--) {
    const f = BIRDS.flocks[i];
    f.t += dt;
    if (Math.hypot(f.x - CAMX, f.y - CAMY) > 380) { BIRDS.flocks.splice(i, 1); continue; }
    if (f.ground) {
      // pecking about: now and then a bird turns or hops a step; you (or a passing car) coming close sends them all up
      for (const b of f.birds) {
        b.peck -= dt;
        if (b.peck < 0) { b.peck = 0.6 + Math.random() * 2.5; if (Math.random() < 0.4) { b.hop = 0.25; b.h += (Math.random() - 0.5) * 2; } }
        if (b.hop > 0) { b.hop -= dt; b.x += Math.cos(b.h) * 1.4 * dt; b.y += Math.sin(b.h) * 1.4 * dt; }
        b.z = elev(b.x, b.y) + (b.hop > 0 ? Math.sin(b.hop / 0.25 * Math.PI) * 0.12 : 0);
      }
      let scared = Math.hypot(f.x - me.x, f.y - me.y) < me.scare;
      if (!scared && MAP_KIND === 'world' && typeof WL !== 'undefined') for (const c of WL.cars) if (c.li >= 0 && Math.hypot(c.x - f.x, c.y - f.y) < 14) { scared = true; break; }
      if (scared) birdsTakeOff(f, me.x, me.y);
      else if (f.t > f.bored) birdsTakeOff(f, f.x + (Math.random() - 0.5), f.y + (Math.random() - 0.5));
      continue;
    }
    // flying: the flock drifts on, climbing toward its height; each bird holds loosely to its place in it, flapping in
    // bursts and gliding between
    f.x += f.vx * dt; f.y += f.vy * dt;
    const gz = elev(f.x, f.y); if (f.zz < gz + 12) f.zz = gz + 12;
    for (const b of f.birds) {
      const tx = f.x + b.ox + Math.sin(t * 0.7 + b.ph) * 1.5, ty = f.y + b.oy + Math.cos(t * 0.6 + b.ph) * 1.5, tz = f.zz + b.oz;
      const k = b.up > 0 ? 1.2 : 2.5;
      b.vx += ((tx - b.x) * k + (f.vx - b.vx)) * dt * 1.5; b.vy += ((ty - b.y) * k + (f.vy - b.vy)) * dt * 1.5;
      b.vz += ((tz - b.z) * 1.2 - b.vz) * dt * 1.5;
      if (b.up > 0) { b.up -= dt; b.vz = Math.max(b.vz, 2.5); }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      b.glide -= dt; if (b.glide < -1.2 - Math.random() * 2) b.glide = 0.6 + Math.random() * 1.4;   // (flap for a while, glide a while)
      b.ph += dt * (b.up > 0 ? 26 : b.glide > 0 ? 0 : 15);
    }
  }
}
// Hidden by the land? Four looks along the line from the camera to the point
function birdHidden(x, y, z) {
  for (let k = 1; k <= 4; k++) { const s = k / 5, px = CAMX + (x - CAMX) * s, py = CAMY + (y - CAMY) * s; if (elev(px, py) > CAMZ + (z - CAMZ) * s + 0.3) return true; }
  return false;
}
function drawBirds(dt) {
  if (!birdsHere()) { if (BIRDS.flocks.length) BIRDS.flocks.length = 0; return; }
  birdsStep(Math.min(dt, 0.05));
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const f of BIRDS.flocks) {
    ctx.strokeStyle = ctx.fillStyle = f.col;
    for (const b of f.birds) {
      const dx = b.x - CAMX, dy = b.y - CAMY, fwd = dx * c + dy * s, lat = dy * c - dx * s;
      if (fwd < 1 || fwd > 340 || Math.abs(lat) > fwd * 1.3 + 5) continue;
      const x = VW / 2 + lat * F / fwd, y = HOR + (CAMZ - b.z) * F / fwd;
      if (x < -30 || x > VW + 30 || y < -30 || y > VH + 30) continue;
      if (birdHidden(b.x, b.y, b.z + 0.1)) continue;
      const w = Math.max(f.ground ? 1.6 : 2.2, f.span * F / fwd);   // (never smaller than a couple of pixels, so a far flock still reads)
      ctx.globalAlpha = clamp((340 - fwd) / 60, 0, 1);
      if (f.ground) {   // a dark body with its head down pecking now and then
        const by = y - w * 0.18, pk = b.peck < 0.35 ? w * 0.12 : 0;
        ctx.beginPath(); ctx.ellipse(x, by, w * 0.32, w * 0.16, 0, 0, Math.PI * 2); ctx.fill();
        const hd = Math.cos(b.h - CAMYAW) > 0 ? -1 : 1;   // (facing left or right on screen)
        ctx.beginPath(); ctx.arc(x + hd * w * 0.3, by - w * 0.12 + pk, w * 0.1, 0, Math.PI * 2); ctx.fill();
      } else {   // a V: the wings beat up and down about the body
        const fl = Math.sin(b.ph), tipY = -fl * w * 0.32, midY = -fl * w * 0.12 + w * 0.05;
        ctx.lineWidth = Math.max(1, w * 0.09);
        ctx.beginPath(); ctx.moveTo(x - w / 2, y + tipY); ctx.quadraticCurveTo(x - w * 0.22, y + midY - w * 0.08, x, y); ctx.quadraticCurveTo(x + w * 0.22, y + midY - w * 0.08, x + w / 2, y + tipY); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x, y + w * 0.02, w * 0.09, w * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

/* The sound of the place: birdsong by day in the country (a dawn chorus in the morning), a crow now and then, crickets
   in the evening and at night, a low hum of the city Downtown and on Midnight City, and the wind (stronger up in the
   mountains). Quiet beside the engine; in the cockpit the car shuts most of it out, on foot you hear all of it. */
const AMB = {on: false, g: null, hum: null, wind: null, windBP: null, cr: [], next: 0, where: null, whereT: 0};
function ambInit() {
  const c = AU.c, g = c.createGain(); g.gain.value = 0; g.connect(AU.master);
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = nb; src.loop = true; src.start();
  // the city: a low roar of distant traffic and air handlers
  const humLP = c.createBiquadFilter(); humLP.type = 'lowpass'; humLP.frequency.value = 260; humLP.Q.value = 0.4;
  const hum = c.createGain(); hum.gain.value = 0; src.connect(humLP); humLP.connect(hum); hum.connect(g);
  // the wind: a band of noise that wanders in pitch and gusts
  const windBP = c.createBiquadFilter(); windBP.type = 'bandpass'; windBP.frequency.value = 420; windBP.Q.value = 0.7;
  const wind = c.createGain(); wind.gain.value = 0; src.connect(windBP); windBP.connect(wind); wind.connect(g);
  // crickets: a tone chopped into pulses, and the pulses into chirps; three at slightly different rates make a chorus
  const cr = [];
  for (const [f0, p, ch] of [[4380, 31, 1.9], [4650, 27, 1.45], [4120, 35, 2.3]]) {
    const o = c.createOscillator(); o.frequency.value = f0;
    const pulse = c.createGain(); pulse.gain.value = 0.5;
    const lp = c.createOscillator(); lp.type = 'square'; lp.frequency.value = p; const lpg = c.createGain(); lpg.gain.value = 0.5; lp.connect(lpg); lpg.connect(pulse.gain);
    const chirp = c.createGain(); chirp.gain.value = 0.5;
    const lc = c.createOscillator(); lc.type = 'square'; lc.frequency.value = ch; const lcg = c.createGain(); lcg.gain.value = 0.5; lc.connect(lcg); lcg.connect(chirp.gain);
    const lvl = c.createGain(); lvl.gain.value = 0;
    o.connect(pulse); pulse.connect(chirp); chirp.connect(lvl); lvl.connect(g);
    o.start(); lp.start(); lc.start(); cr.push(lvl);
  }
  Object.assign(AMB, {on: true, g, hum, wind, windBP, cr});
}
// One bird's call, from somewhere off to the side: a falling whistle, a two-note "fee-bee", a fast trill, a warble, or a
// crow's caw. `dist` dims it
function birdCall(kind, dist) {
  if (!AU || !AMB.on) return;
  const c = AU.c, t0 = c.currentTime + 0.02, vol = 0.022 * clamp(60 / Math.max(20, dist || 40), 0.25, 1.4);
  const note = (t, dur, f1, f2, v, type = 'sine') => {
    const o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.012, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AMB.g); o.start(t); o.stop(t + dur + 0.02);
  };
  if (kind === 'caw') {   // a harsh, nasal "caaw", two or three times
    const n = 2 + Math.floor(Math.random() * 2), f = 560 + Math.random() * 120;
    for (let k = 0; k < n; k++) {
      const t = t0 + k * (0.38 + Math.random() * 0.1), o = c.createOscillator(), bp = c.createBiquadFilter(), g = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.86, t + 0.26);
      bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 1.4;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 2.2, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(bp); bp.connect(g); g.connect(AMB.g); o.start(t); o.stop(t + 0.3);
    }
    return;
  }
  const pit = 0.85 + Math.random() * 0.35;
  if (kind === 'whistle') { note(t0, 0.32, 4200 * pit, 2300 * pit, vol); if (Math.random() < 0.6) note(t0 + 0.42, 0.28, 4000 * pit, 2400 * pit, vol * 0.8); }
  else if (kind === 'feebee') { note(t0, 0.3, 3900 * pit, 3800 * pit, vol); note(t0 + 0.36, 0.34, 3300 * pit, 3150 * pit, vol * 0.9); }
  else if (kind === 'trill') { const n = 8 + Math.floor(Math.random() * 10); for (let k = 0; k < n; k++) note(t0 + k * 0.055, 0.04, 5200 * pit, 4300 * pit, vol * (0.6 + 0.4 * Math.sin(k / n * Math.PI))); }
  else { let f = 2800 * pit; for (let k = 0; k < 5 + Math.floor(Math.random() * 5); k++) { const f2 = f * (0.8 + Math.random() * 0.5); note(t0 + k * 0.11, 0.09, f, f2, vol * 0.8); f = clamp(f2, 2000, 5600); } }
}
// From updateAudio: where you are (every half second) sets each layer's level; birds sing at random
function ambStep(t) {
  if (!AU) return;
  if (!AMB.on) ambInit();
  const live = !SHOWCASE && !PAUSED && !S.finished && !(typeof GW !== 'undefined' && GW.on) && $('title').hidden;
  const tod = todNow(), night = isNightMap() || tod === 'night', eve = tod === 'evening', rain = S.rain && !snowing(), snow = snowing();
  if ((AMB.whereT -= 1 / 60) <= 0) {
    AMB.whereT = 0.5;
    let city = MAP_KIND === 'city' || isNightMap(), hills = isPassMap() ? 1 : MAP_KIND === 'forest' || MAP_KIND === 'forestR' ? 0.5 : 0, open = 1;
    if (MAP_KIND === 'world' && WORLD && WORLD.regions) {
      const x = WK.on ? WK.x : S.x, y = WK.on ? WK.y : S.y, R = WORLD.regions.find(r => r.kind === 'city' && boxDist(r, x, y) < 150);
      city = !!R; hills = worldZones(x, y).m; open = 1 - ZN.b * 0.6;
    }
    if (MAP_KIND === 'strip' || isOvalMap()) open = 0.4;
    AMB.where = {city, hills, open};
  }
  const W = AMB.where || {city: false, hills: 0, open: 1};
  // the car shuts most of it out (open-topped machines and walking hear it all)
  const shut = WK.on ? 1 : VIEW === 'cockpit' && !CFG.trikeTips && !CFG.horse ? 0.45 : 0.8;
  AMB.g.gain.setTargetAtTime(live ? shut : 0, t, 0.4);
  AMB.hum.gain.setTargetAtTime(W.city ? (night ? 0.16 : 0.2) : 0, t, 1);
  const gust = 0.6 + 0.4 * Math.sin(t * 0.31) * Math.sin(t * 0.13 + 1);
  AMB.wind.gain.setTargetAtTime((0.03 + 0.12 * W.hills + (rain ? 0.05 : 0) + (snow ? 0.05 : 0)) * gust * (W.city ? 0.4 : 1), t, 0.8);
  AMB.windBP.frequency.setTargetAtTime(300 + 260 * gust + 200 * W.hills, t, 0.8);
  const crick = (night || eve) && !rain && !snow && !W.city && !isNightMap() ? (night ? 0.006 : 0.0035) * W.open : 0;
  AMB.cr.forEach((g, i) => g.gain.setTargetAtTime(crick * (1 - i * 0.25), t, 1.5));
  // birdsong: busiest in the morning, none at night, in the rain or in the city
  if (live && !night && !rain && !W.city && t > AMB.next) {
    const rate = (tod === 'morning' ? 1.6 : eve ? 0.5 : 1) * W.open * (snow ? 0.3 : 1);
    AMB.next = t + (0.8 + Math.random() * 3.2) / Math.max(0.1, rate);
    if (rate > 0.15) {
      const r = Math.random();
      birdCall(r < 0.3 ? 'whistle' : r < 0.5 ? 'feebee' : r < 0.7 ? 'trill' : r < 0.95 ? 'warble' : 'caw', 25 + Math.random() * 80);
    }
  }
}
