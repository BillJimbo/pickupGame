/* ---------- Birds and the sound of the place ---------- */
// Birds: little flocks pecking about in the fields beside the road, which burst up and fly off when you come near (or
// get bored and go), and flocks passing overhead. Each bird is a dark V with its wings beating, sorted in with the trees
// and cars so that whatever stands in front hides it (and a quick look along the line of sight checks for a hill). Only
// by day, out of the rain, on the open maps (none on Midnight City, the freeway, the speedway, the drag strip or indoors).
const BIRDS = {flocks: [], s: null, map: null};
function birdsHere() {
  if (SHOWCASE || PAUSED || isNightMap() || todNow() === 'night' || (wxFall() > 0.1 && !wxFlakes())) return false;
  const k = MAP_KIND;
  return !(k === 'strip' || k === 'lot' || isOvalMap() || k === 'city');
}
// A spot on open ground (not on a road, not in a town) some way ahead of the camera, or null
function birdGroundSpot(near, far) {
  for (let k = 0; k < 8; k++) {
    const a = CAMYAW + (Math.random() - 0.5) * 1.6, d = near + Math.random() * (far - near), x = CAMX + Math.cos(a) * d, y = CAMY + Math.sin(a) * d;
    const rd = distToRoad(x, y);
    if (!(rd > CFG.RW + 4 && rd < 60)) continue;
    if (MAP_KIND === 'suburb' || MAP_KIND === 'willow') return null;   // (houses would hide them)
    if (MAP_KIND === 'world' && WORLD && WORLD.regions && WORLD.regions.some(R => (R.kind === 'city' || R.kind === 'suburb' || R.kind === 'willow' || R.kind === 'night') && boxDist(R, x, y) < 10)) continue;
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
// The birds in sight, put among the frame's standing objects by distance, so trees, houses and cars in front hide them
function addBirdItems(items, dt) {
  if (!birdsHere()) { if (BIRDS.flocks.length) BIRDS.flocks.length = 0; return; }
  birdsStep(Math.min(dt, 0.05));
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW);
  for (const f of BIRDS.flocks) for (const b of f.birds) {
    const dx = b.x - CAMX, dy = b.y - CAMY, fwd = dx * c + dy * s, lat = dy * c - dx * s;
    if (CAMP ? fwd > 340 : fwd < 1 || fwd > 340 || Math.abs(lat) > fwd * 1.3 + 5) continue;
    const q = camPt(fwd, lat, b.z - CAMZ); if (!q) continue;
    const x = q[0], y = q[1], dp = q[2];
    if (x < -30 || x > VW + 30 || y < -30 || y > VH + 30) continue;
    if (birdHidden(b.x, b.y, b.z + 0.1)) continue;
    const w = Math.max(f.ground ? 1.6 : 2.2, f.span * F / dp), al = clamp((340 - fwd) / 60, 0, 1);   // (never smaller than a couple of pixels, so a far flock still reads)
    glcItem(items, Math.hypot(dx, dy), b.x, b.y, () => { if (GLC.rec) glcBird(f, b, w * dp / F, al); else paintBird(f, b, x, y, w, al); });
  }
}
// A bird painted at (x, y) on the screen, w pixels across (Classic)
function paintBird(f, b, x, y, w, al) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = f.col; ctx.globalAlpha = al;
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
  ctx.restore();
}
// The same bird on the graphics chip: flat shapes facing the camera, m meters across, in the list drawn last (tested
// against the depth of everything solid)
function glcBird(f, b, m, al) {
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), L = GLC.g, q = glsCol(f.col), col = (Math.round(al * 255) << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0;
  if (GLC.nG > GLC_V - 90) return;
  // (r to the right, u up, in widths of the bird)
  const put = (r, u) => { const o = GLC.nG * 7, g = L.f; g[o] = b.x - s * r * m - c * CPS * u * m + GOX; g[o + 1] = b.y + c * r * m - s * CPS * u * m + GOY; g[o + 2] = b.z + CPC * u * m; L.u[o + 3] = col; g[o + 4] = GLC.cx; g[o + 5] = GLC.cy; g[o + 6] = GLC.reach; GLC.nG++; };
  const oval = (r, u, R, U, n) => { for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832; put(r, u); put(r + Math.cos(a0) * R, u + Math.sin(a0) * U); put(r + Math.cos(a1) * R, u + Math.sin(a1) * U); } };
  if (f.ground) {
    const pk = b.peck < 0.35 ? 0.12 : 0, hd = Math.cos(b.h - CAMYAW) > 0 ? -1 : 1;
    oval(0, 0.18, 0.32, 0.16, 8); oval(hd * 0.3, 0.3 - pk, 0.1, 0.1, 6);
    return;
  }
  // each wing a bent strip, thinner to the tip, never under a pixel thick
  const fl = Math.sin(b.ph), px = 0.5 * Math.hypot(b.x - CAMX, b.y - CAMY) / F / m, h0 = Math.max(0.045, px), h1 = Math.max(0.03, px);
  const mid = fl * 0.09 + 0.008, tip = fl * 0.32;   // (the middle of the painted wing's curve, and its end)
  for (const k of [-1, 1]) for (const [r0, u0, r1, u1, t0, t1] of [[0, 0, 0.24, mid, h0, h0], [0.24, mid, 0.5, tip, h0, h1]]) {
    put(k * r0, u0 - t0); put(k * r1, u1 - t1); put(k * r1, u1 + t1);
    put(k * r0, u0 - t0); put(k * r1, u1 + t1); put(k * r0, u0 + t0);
  }
  oval(0, -0.02, 0.09, 0.05, 6);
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
  const tod = todNow(), night = isNightMap() || tod === 'night', eve = tod === 'evening', rain = wxFall() > 0.1 && !wxFlakes(), snow = S.wx ? wxFlakes() && S.rain > 0.5 : snowing();
  if ((AMB.whereT -= 1 / 60) <= 0) {
    AMB.whereT = 0.5;
    let city = MAP_KIND === 'city' || isNightMap(), hills = isPassMap() ? 1 : MAP_KIND === 'forest' || MAP_KIND === 'forestR' ? 0.5 : 0, open = 1;
    if (MAP_KIND === 'world' && WORLD && WORLD.regions) {
      const x = WK.on ? WK.x : S.x, y = WK.on ? WK.y : S.y, R = WORLD.regions.find(r => (r.kind === 'city' || r.kind === 'night') && boxDist(r, x, y) < 150);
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
  coastSurf(t);   // the sea, on the Coast Highway (184)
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

/* ---------- Cows in the fields ---------- */
// Herds of 3-8 cows graze the open world's farmland (and a few on the plains), on ground at least 20 m from any road.
// Where they are is fixed by a 250 m grid (each cell seeded by its number, so a herd is always found in the same field),
// and a herd is only made while you are within 450 m of it. Each cow wanders to a new spot near the herd's middle, grazes
// with its head down a while, looks up, sometimes moos; a car or you on foot coming close moves it on at a trot. Three
// coats: black and white, red with a white face, all black. Solid for your car and on foot.
const COWS = {cells: new Map(), s: null};
const COW_CELL = 250;
function cowCell(i, j) {
  const rnd = seeded(91000 + i * 7919 + j * 104729), cx = (i + 0.5) * COW_CELL, cy = (j + 0.5) * COW_CELL;
  const z = worldZones(cx, cy), chance = z.f * 0.55 + z.p * 0.15;
  const cell = {herd: null};
  if (rnd() > chance || z.m > 0.3 || z.b > 0.3 || z.fl > 0.5) return cell;
  for (let k = 0; k < 6; k++) {
    const x = cx + (rnd() - 0.5) * COW_CELL * 0.7, y = cy + (rnd() - 0.5) * COW_CELL * 0.7;
    if (distToRoad(x, y) < 20 || WORLD.regions.some(R => boxDist(R, x, y) < 30) || (typeof riverNear === 'function' && riverNear(x, y) && riverNear(x, y).d < 25)) continue;
    const coat = Math.floor(rnd() * 3), n = 3 + Math.floor(rnd() * 6), cows = [];
    for (let c = 0; c < n; c++) {
      const a = rnd() * 6.28, r = 2 + rnd() * 9, ox = x + Math.cos(a) * r, oy = y + Math.sin(a) * r;
      cows.push({x: ox, y: oy, h: rnd() * 6.28, tx: ox, ty: oy, st: 'graze', t: rnd() * 8, head: 1, step: 0, coat: rnd() < 0.75 ? coat : Math.floor(rnd() * 3), size: 0.9 + rnd() * 0.18});
    }
    cell.herd = {x, y, cows};
    break;
  }
  return cell;
}
function cowsStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  if (COWS.s !== WORLD) { COWS.s = WORLD; COWS.cells.clear(); }
  const me = WK.on ? {x: WK.x, y: WK.y, v: 1.2, foot: true} : {x: S.x, y: S.y, v: Math.abs(S.v), foot: false};
  // make the herds within reach, drop the far ones
  const I = Math.floor(me.x / COW_CELL), J = Math.floor(me.y / COW_CELL);
  let made = 0;   // (at most three new cells a step: finding open ground costs about 0.7 ms a cell)
  for (let r = 0; r <= 2 && made < 3; r++) for (let i = I - r; i <= I + r && made < 3; i++) for (let j = J - r; j <= J + r && made < 3; j++) { const k = i + ',' + j; if (!COWS.cells.has(k)) { COWS.cells.set(k, cowCell(i, j)); made++; } }
  for (const [k, c] of COWS.cells) { const [i, j] = k.split(',').map(Number); if (Math.abs(i - I) > 3 || Math.abs(j - J) > 3) COWS.cells.delete(k); }
  for (const cell of COWS.cells.values()) {
    const H = cell.herd; if (!H) continue;
    if (Math.abs(H.x - me.x) > 600 || Math.abs(H.y - me.y) > 600) continue;
    for (const c of H.cows) {
      const dx = c.x - me.x, dy = c.y - me.y, d = Math.hypot(dx, dy);
      // startled: something coming close moves it off, away, at a trot
      if (d < (me.foot ? 3.5 : 9 + me.v * 0.4) && c.st !== 'flee' && (me.foot || me.v > 1)) {
        c.st = 'flee'; c.t = 2.5 + Math.random() * 2; c.tx = c.x + dx / (d || 1) * 14; c.ty = c.y + dy / (d || 1) * 14;
        if (Math.random() < 0.3) cowMoo(c, d);
      }
      c.t -= dt;
      if (c.st === 'graze') {
        c.head = approach(c.head, 1, dt * 1.5);
        if (c.t < 0) {   // done grazing here: look up a moment, then off to a new spot near the herd's middle
          if (Math.random() < 0.5) { c.st = 'look'; c.t = 1.5 + Math.random() * 3; if (Math.random() < 0.12) cowMoo(c, d); }
          else { const a = Math.random() * 6.28, r = Math.random() * 12; c.tx = H.x + Math.cos(a) * r; c.ty = H.y + Math.sin(a) * r; c.st = 'walk'; }
        }
      } else if (c.st === 'look') {
        c.head = approach(c.head, 0, dt * 1.5);
        if (c.t < 0) { c.st = 'graze'; c.t = 6 + Math.random() * 14; }
      } else {   // walking to a spot (or trotting away)
        c.head = approach(c.head, c.st === 'flee' ? 0 : 0.2, dt * 2);
        const ex = c.tx - c.x, ey = c.ty - c.y, e = Math.hypot(ex, ey), sp = c.st === 'flee' ? 2.6 : 0.7;
        const want = Math.atan2(ey, ex); c.h += clamp(wrapA(want - c.h), -1.4 * dt, 1.4 * dt);
        if (Math.abs(wrapA(want - c.h)) < 0.9) { c.x += Math.cos(c.h) * sp * dt; c.y += Math.sin(c.h) * sp * dt; c.step += sp * dt * 2.2; }
        if (e < 0.6 || (c.st === 'flee' && c.t < 0)) { c.st = 'graze'; c.t = 5 + Math.random() * 12; }
      }
      // keep off each other a little (they stand close, but not inside one another)
      for (const o of H.cows) { if (o === c) continue; const ox = c.x - o.x, oy = c.y - o.y, od = Math.hypot(ox, oy); if (od < 1.6 && od > 0.01) { c.x += ox / od * (1.6 - od) * 0.5; c.y += oy / od * (1.6 - od) * 0.5; } }
      // solid: you on foot, or your car (pushed out as from a parked car, a softer clunk)
      if (me.foot) { const q = wkPushRect(WK.x, WK.y, c.x, c.y, Math.cos(c.h), Math.sin(c.h), -1.15 * c.size, 1.3 * c.size, -0.38, 0.38); if (q) [WK.x, WK.y] = q; }
      else if (d < 5 && (S.hz || 0) < 1) cowHitCar(c);
    }
  }
}
function cowHitCar(c) {
  const cs = Math.cos(S.h), sn = Math.sin(S.h);
  for (const end of [1.55, -1.55]) {
    const px = S.x + cs * end, py = S.y + sn * end, dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy), R0 = 0.95 + 0.6 * c.size;
    if (d >= R0 || d < 0.01) continue;
    const nx = dx / d, ny = dy / d, ov = R0 - d;
    // the cow gives a little (it is pushed half the overlap), the car the rest
    S.x += nx * ov * 0.6; S.y += ny * ov * 0.6; c.x -= nx * ov * 0.4; c.y -= ny * ov * 0.4;
    let vx = S.v * cs - S.vy * sn, vy = S.v * sn + S.vy * cs;
    const vn = vx * nx + vy * ny;
    if (vn < 0) {
      vx -= 1.15 * vn * nx; vy -= 1.15 * vn * ny;
      if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.3, nx, ny, -vn, 'soft', end); cowMoo(c, 0); c.st = 'flee'; c.t = 3; c.tx = c.x - nx * 15; c.ty = c.y - ny * 15; if (vn < -5 && !S.cowTold) { S.cowTold = true; log('You hit a cow! It seems fine. Your car, less so.', 'bad'); } }
    }
    S.v = vx * cs + vy * sn; S.vy = -vx * sn + vy * cs; S.ww = S.v;
  }
}
// A moo: a low buzzy tone that swells and sags, through two vowel-like resonances that open from "mm" to "oo"
function cowMoo(c, d) {
  if (!AU || !AMB.on || d > 160) return;
  const ac = AU.c, t0 = ac.currentTime + 0.05, len = 0.9 + Math.random() * 0.7, f = (105 + Math.random() * 40) / c.size, v = 0.06 * clamp(30 / Math.max(10, d), 0.12, 1.2);
  const o = ac.createOscillator(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain(), mix = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f * 0.92, t0); o.frequency.linearRampToValueAtTime(f * 1.06, t0 + len * 0.35); o.frequency.linearRampToValueAtTime(f * 0.82, t0 + len);
  f1.type = 'bandpass'; f1.Q.value = 3; f1.frequency.setValueAtTime(260, t0); f1.frequency.linearRampToValueAtTime(420, t0 + len * 0.4); f1.frequency.linearRampToValueAtTime(330, t0 + len);
  f2.type = 'bandpass'; f2.Q.value = 4; f2.frequency.setValueAtTime(700, t0); f2.frequency.linearRampToValueAtTime(820, t0 + len * 0.4);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.18); g.gain.setValueAtTime(v, t0 + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  o.connect(f1); o.connect(f2); f1.connect(mix); f2.connect(mix); mix.gain.value = 1; mix.connect(g); g.connect(AMB.g);
  o.start(t0); o.stop(t0 + len + 0.05);
}
const COW_COATS = [['#e8e4da', '#1b1b1b', '#e8e4da'], ['#7a3a22', '#7a3a22', '#e8e4da'], ['#1d1b1a', '#1d1b1a', '#1d1b1a']];   // body, patches, face
function drawCow(c) {
  const cp = {x: c.x, y: c.y, hx: Math.cos(c.h), hy: Math.sin(c.h)}, k = c.size, [bc, pc, fc] = COW_COATS[c.coat];
  const sw = Math.sin(c.step) * 0.18, hd = c.head;   // (legs swing as it walks; the head comes down to graze)
  queued(() => {
    const B = (u0, u1, v0, v1, z0, z1, col) => drawBox(cp, u0 * k, u1 * k, v0 * k, v1 * k, z0 * k, z1 * k, col, tint(col, 0.08), tint(col, -0.18), null);
    for (const [u, v, s] of [[0.75, -0.22, sw], [0.75, 0.22, -sw], [-0.75, -0.22, -sw], [-0.75, 0.22, sw]]) B(u - 0.08 + s, u + 0.08 + s, v - 0.08, v + 0.08, 0, 0.78, bc === '#e8e4da' ? '#d8d2c6' : bc);
    B(-0.95, 0.95, -0.36, 0.36, 0.72, 1.38, bc);   // the barrel
    if (pc !== bc) { B(-0.5, 0.1, -0.37, 0.37, 0.95, 1.36, pc); B(0.35, 0.8, -0.37, 0.37, 0.8, 1.2, pc); B(-0.9, -0.62, -0.37, 0.2, 0.9, 1.3, pc); }
    B(-0.2, 0.2, -0.16, 0.16, 0.62, 0.74, '#e0b0a8');   // the udder
    B(-1.02, -0.95, -0.04, 0.04, 0.55, 1.34, bc); B(-1.03, -0.96, -0.06, 0.06, 0.45, 0.6, '#2a2420');   // the tail and its tuft
    // neck and head: level and forward looking up, down at the grass grazing
    const hz = 1.25 - hd * 0.85, hu = 1.05 + hd * 0.25;
    B(0.85, 1.12, -0.18, 0.18, Math.min(hz + 0.05, 1.1), 1.32, bc);
    B(hu, hu + 0.48, -0.17, 0.17, hz - 0.12, hz + 0.24, fc);
    B(hu + 0.38, hu + 0.52, -0.15, 0.15, hz - 0.12, hz + 0.04, '#d8a89a');   // the muzzle
    B(hu + 0.02, hu + 0.12, -0.3, 0.3, hz + 0.14, hz + 0.22, bc === '#1d1b1a' ? '#1d1b1a' : pc);   // the ears
  });
}
function cowsItems(items, dist) {
  if (MAP_KIND !== 'world' || COWS.s !== WORLD) return;
  const far = LOWG() ? 120 : 220;
  for (const cell of COWS.cells.values()) {
    const H = cell.herd; if (!H || Math.abs(H.x - CAMX) > far + 20 || Math.abs(H.y - CAMY) > far + 20) continue;
    for (const c of H.cows) { const d = dist(c.x, c.y); if (d < far) glcItem(items, d, c.x, c.y, () => drawCow(c)); }
  }
}

/* ---------- Lit windows in the evening and at night ---------- */
// The houses of Maple Grove and Willow Bend (and Downtown's offices, below) show lit windows once it gets dark: about 55% of the windows on each
// house's front (warm lamplight, now and then the blue of a television), painted over the time of day's grade like the
// car lamps so they stay bright: a pane with its cross bars and a soft glow round it. Only windows facing the camera
// within 110 m, and only when nothing stands between: the line of sight is stepped every 2.5 m against the houses'
// footprints (Willow Bend's collision grid, a grid of Maple Grove's own), so a house never shows through another.
const WINL = {key: null, houses: [], grid: null};
function winBuild() {
  const key = MAP_KIND === 'world' ? WORLD : MAP_KIND;
  if (WINL.key === key) return WINL;
  WINL.key = key; WINL.houses = []; WINL.grid = new Map();
  const off = kind => { if (MAP_KIND === kind) return [0, 0]; if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return null; const R = WORLD.regions.find(r => r.kind === kind); return R ? [R.ox, R.oy] : null; };
  const rnd = seeded(2468);
  const addRect = (H, rects) => {
    let R = 0;   // (filed in every grid cell its footprint can reach: offices run to 50 m wide)
    for (const r of rects) { H.rects.push(r); R = Math.max(R, Math.hypot(Math.max(-r[0], r[1]), Math.max(-r[2], r[3]))); }
    const k0 = Math.floor((H.x - R) / 16), k1 = Math.floor((H.x + R) / 16), j0 = Math.floor((H.y - R) / 16), j1 = Math.floor((H.y + R) / 16);
    for (let i = k0; i <= k1; i++) for (let j = j0; j <= j1; j++) { const k = i + ',' + j; if (!WINL.grid.has(k)) WINL.grid.set(k, []); const L = WINL.grid.get(k); if (!L.includes(H)) L.push(H); }
  };
  const lit = () => rnd() < 0.55 ? (rnd() < 0.12 ? [140, 170, 255] : [255, 196 + Math.floor(rnd() * 30), 110 + Math.floor(rnd() * 40)]) : null;
  const o1 = off('suburb');
  if (o1 && typeof SUBURB !== 'undefined') for (const h of SUBURB.houses) {
    const H = {x: h.x + o1[0], y: h.y + o1[1], hx: h.dx, hy: h.dy, rects: [], wins: [], cols: []};
    H.base = elev(H.x, H.y);
    const two = h.st === 1 || h.st === 3;   // (the windows drawHouse draws: two downstairs, three more upstairs on a two-story)
    for (const [u, z] of two ? [[-2.6, 1.2], [2.6, 1.2], [-2.6, 4.0], [0, 4.0], [2.6, 4.0]] : [[-2.6, 1.2], [2.6, 1.2]]) { const c = lit(); if (c) H.wins.push({u0: u - 0.8, u1: u + 0.8, v: -3.56, z0: z, z1: z + 1.0, c}); }
    addRect(H, houseRects(h).map(r => [Math.max(r[0], -4), Math.min(r[1], 7.6), r[2], Math.min(r[3], 3.5)]));
    WINL.houses.push(H);
  }
  // Downtown's offices: the shopfront lit at street level, and the window bands cut into bays 2.6 m wide, each floor's
  // bay lit or not (a building's own share, 20-60%; a few cooler office whites among the warm ones)
  const o3 = off('city');
  if (o3 && typeof CITY !== 'undefined') for (const b of CITY.buildings) {
    const hw = b.w / 2, hd = b.d / 2, H = {x: b.x + o3[0], y: b.y + o3[1], hx: b.dx, hy: b.dy, rects: [], wins: [], cols: [], v: -hd - 0.22};
    H.base = elev(H.x, H.y);
    // (each building's own window rows and bays, as drawOffice draws them: bands cut into bays, or panes between piers)
    const share = 0.2 + rnd() * 0.4, cool = b.type !== 'brick' && b.type !== 'shops' && rnd() < 0.5;
    const rows = b.rows || [], n = b.bays || Math.max(1, Math.round(b.w / 2.6)), bw = b.w / n;
    for (let i = 0; i < n && rows.length; i++) {
      const um = -hw + (i + 0.5) * bw, u0 = b.pane ? um - b.pane : um - bw / 2 + 0.25, u1 = b.pane ? um + b.pane : um + bw / 2 - 0.25, ws = [];
      for (const z of rows) if (rnd() < share) ws.push(z);
      H.cols.push({u0, u1, ws, cool: cool && rnd() < 0.6, k: i & 3, vis: false, f: -9});
    }
    const sw = b.type === 'theater' ? 11.7 : hw - 0.3, top = b.type === 'shops' ? 3.0 : 3.3;
    if (b.shopLit !== false && b.type !== 'garage' && b.type !== 'firehouse' && rnd() < 0.75) H.wins.push({u0: -sw, u1: sw, v: -hd - 0.22, z0: 0.4, z1: top, c: [255, 225, 170], shop: true});
    addRect(H, [[-hw, hw, -hd, hd]]);
    WINL.houses.push(H);
  }
  const o2 = off('willow');
  if (o2 && typeof willowData === 'function') for (const h of willowData().houses) {
    const H = {x: h.x + o2[0], y: h.y + o2[1], hx: h.dx, hy: h.dy, rects: [], wins: [], cols: []};
    H.base = elev(H.x, H.y);
    let main = h.rects[0];
    for (const r of h.rects) if ((r[1] - r[0]) * (r[3] - r[2]) > (main[1] - main[0]) * (main[3] - main[2])) main = r;
    for (let u = main[0] + 1.6; u <= main[1] - 1.5; u += 3.2) {
      if (h.gar && Math.abs(u - h.gu) < 2.6) continue;   // (not on the garage door)
      for (const [z0, z1] of h.stories > 1 ? [[1.0, 2.0], [3.8, 4.8]] : [[1.0, 2.0]]) { const c = lit(); if (c) H.wins.push({u0: u - 0.65, u1: u + 0.65, v: main[2] - 0.06, z0, z1, c}); }
    }
    addRect(H, h.rects);
    WINL.houses.push(H);
  }
  if (MAP_KIND === 'world') for (const H of hhWindows()) { addRect(H, H.own); WINL.houses.push(H); }   // (the hillside house: 409)
  return WINL;
}
// Is anything between the camera and this point? Another house, or a car (yours in the chase views, a parked car, town
// traffic) where the line of sight passes lower than its roof (the line's height at each step from the window's to the eye's)
function winBlocked(px, py, pz, own) {
  const dx = CAMX - px, dy = CAMY - py, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const me = VIEW !== 'cockpit' && !WK.on, cs = Math.cos(S.h), sn = Math.sin(S.h), P = TL.parked && TL.s === S ? TL.parked.grid : null;
  for (let t = 1.2; t < d - 0.5; t += Math.max(1.25, Math.min(4, (d - t) * 0.08))) {   // (finer near the eye, where cars stand in the way)
    const x = px + ux * t, y = py + uy * t, z = pz + (CAMZ - pz) * t / d, k = Math.floor(x / 16) + ',' + Math.floor(y / 16), L = WINL.grid.get(k);
    if (L) for (const H of L) {
      const ex = x - H.x, ey = y - H.y, u = ex * H.hx + ey * H.hy, v = -ex * H.hy + ey * H.hx;
      for (const r of H.rects) if (u > r[0] && u < r[1] && v > r[2] && v < r[3]) { if (H !== own || t > 2) return true; }
    }
    const gz = z - elev(x, y);
    if (gz > 2.2) continue;   // (high enough to pass over any car)
    if (me) { const ex = x - S.x, ey = y - S.y, u = ex * cs + ey * sn, v = -ex * sn + ey * cs; if (Math.abs(u) < 2.3 && Math.abs(v) < 0.95 && gz < 1.5) return true; }
    const Q = P && P.get(k);
    if (Q) for (const o of Q) { const ex = x - o.x, ey = y - o.y, u = ex * o.hx + ey * o.hy, v = -ex * o.hy + ey * o.hx; if (u > o.u0 && u < o.u1 && Math.abs(v) < o.w && gz < 1.5) return true; }
    for (const c of TL.cars) if (c.li >= 0 && Math.abs(c.x - x) < 2.3 && Math.abs(c.y - y) < 2.3 && gz < 1.5) return true;
  }
  return false;
}
function drawWindowLights() {
  const tod = todNow();
  if (SHOWCASE || isNightMap()) return;
  if (MAP_KIND !== 'world' && MAP_KIND !== 'suburb' && MAP_KIND !== 'willow' && MAP_KIND !== 'city') return;
  const dk = nightDark(); if (dk > 0.02 && wglWindows(dk)) return;   // (on the graphics chip, with rooms behind them: 366-city-windows. The rest is the Classic renderer's)
  if (!(tod === 'night' || tod === 'evening')) return;
  const W = winBuild(); if (!W.houses.length) return;
  W.f = (W.f || 0) + 1;
  const c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), far = LOWG() ? 70 : 110, farO = LOWG() ? 140 : 240, a = tod === 'night' ? 1 : 0.6;
  const warm = WIN_PATH.warm, cool = WIN_PATH.cool; warm.length = 0; cool.length = 0;
  const P = (x, y, z) => { const dx = x - CAMX, dy = y - CAMY; return camPt(dx * c + dy * s, dy * c - dx * s, z - CAMZ, 0.5); };   // (Classic's, so never tilted)
  ctx.save();
  for (const H of W.houses) {
    const reach = H.cols.length ? farO : far;
    if (Math.abs(H.x - CAMX) > reach || Math.abs(H.y - CAMY) > reach) continue;
    const ex = CAMX - H.x, ey = CAMY - H.y;
    if (-ex * H.hy + ey * H.hx > -2) continue;   // (the camera must be out in front of the house)
    const fwd = -ex * c - ey * s; if (fwd < -5 - (H.cols.length ? 30 : 0)) continue;   // (behind the camera)
    // an office's window columns: one sight test per column (at its first floor), the panes gathered by color
    for (const col of H.cols) {
      if (!col.ws.length) continue;
      const um = (col.u0 + col.u1) / 2, wx = H.x + H.hx * um - H.hy * H.v, wy = H.y + H.hy * um + H.hx * H.v;
      const q0 = P(H.x + H.hx * col.u0 - H.hy * H.v, H.y + H.hy * col.u0 + H.hx * H.v, H.base), q1 = P(H.x + H.hx * col.u1 - H.hy * H.v, H.y + H.hy * col.u1 + H.hx * H.v, H.base);
      if (!q0 || !q1 || Math.max(q0[0], q1[0]) < -10 || Math.min(q0[0], q1[0]) > VW + 10) continue;
      // (the sight test is kept four frames, each column on its own frame of the four, so the work is spread out)
      if (WINL.f - col.f > 3 || (WINL.f & 3) === col.k) { col.vis = !winBlocked(wx, wy, H.base + col.ws[0] + 0.7, H); col.f = WINL.f; }
      if (!col.vis) continue;
      const L = col.cool ? cool : warm, k0 = F / q0[2], k1 = F / q1[2], y0 = HOR + (CAMZ - H.base) * k0, y1 = HOR + (CAMZ - H.base) * k1;
      for (const z of col.ws) L.push(q0[0], y0 - z * k0, q1[0], y1 - z * k1, q1[0], y1 - (z + 1.4) * k1, q0[0], y0 - (z + 1.4) * k0);
    }
    for (const w of H.wins) {
      const um = (w.u0 + w.u1) / 2, wx = H.x + H.hx * um - H.hy * w.v, wy = H.y + H.hy * um + H.hx * w.v;
      if (Math.hypot(wx - CAMX, wy - CAMY) > far) continue;
      const p0 = P(H.x + H.hx * w.u0 - H.hy * w.v, H.y + H.hy * w.u0 + H.hx * w.v, H.base + w.z0), p1 = P(H.x + H.hx * w.u1 - H.hy * w.v, H.y + H.hy * w.u1 + H.hx * w.v, H.base + w.z0);
      const p2 = P(H.x + H.hx * w.u1 - H.hy * w.v, H.y + H.hy * w.u1 + H.hx * w.v, H.base + w.z1), p3 = P(H.x + H.hx * w.u0 - H.hy * w.v, H.y + H.hy * w.u0 + H.hx * w.v, H.base + w.z1);
      if (!p0 || !p1 || !p2 || !p3) continue;
      if (Math.max(p0[0], p1[0]) < -20 || Math.min(p0[0], p1[0]) > VW + 20) continue;
      if (winBlocked(wx, wy, H.base + (w.z0 + w.z1) / 2, H)) continue;
      const [r, g, b] = w.c;
      // the pane, then its cross bars, then a soft glow round it
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
      const ww = Math.abs(p1[0] - p0[0]);
      if (ww > 6) {
        ctx.strokeStyle = 'rgba(40,30,20,0.8)'; ctx.lineWidth = Math.max(1, ww * 0.06);
        ctx.beginPath(); ctx.moveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); ctx.lineTo((p2[0] + p3[0]) / 2, (p2[1] + p3[1]) / 2);
        ctx.moveTo((p0[0] + p3[0]) / 2, (p0[1] + p3[1]) / 2); ctx.lineTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * a;
      const cx = (p0[0] + p2[0]) / 2, cy = (p0[1] + p2[1]) / 2, R = Math.max(4, ww * 1.4);
      ctx.drawImage(lampSprite(r, g, b), cx - R, cy - R, R * 2, R * 2);
    }
  }
  // the offices' panes, one fill per color
  ctx.globalCompositeOperation = 'source-over';
  for (const [L, col] of [[warm, '#ffd890'], [cool, '#cfe0ff']]) {
    if (!L.length) continue;
    ctx.globalAlpha = 0.85 * a; ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < L.length; i += 8) { ctx.moveTo(L[i], L[i + 1]); ctx.lineTo(L[i + 2], L[i + 3]); ctx.lineTo(L[i + 4], L[i + 5]); ctx.lineTo(L[i + 6], L[i + 7]); ctx.closePath(); }
    ctx.fill();
  }
  ctx.restore();
}
const WIN_PATH = {warm: [], cool: []};

/* ---------- Street lamps in the open world's towns ---------- */
// Cobra-head lamps on 6.6 m poles along the streets of Maple Grove (every 42 m, sides taking turns), Willow Bend (46 m)
// and Downtown (30 m, both sides). By day they just stand there; in the evening and at night the head glows (a glow
// sprite after the time-of-day grade, hidden when a building stands in the way) and throws a warm pool of light on the
// road (painted with the headlight beams, under everything standing on the ground). One lamp in 25 is out, one in 40
// flickers. Poles are solid, for your car and on foot.
const SLAMP = {W: null, list: [], grid: new Map(), f: 0};
// Room for a pole here: no road under it, a little to each side, or just behind it
function slampClear(x, y, nx, ny) {
  const road = (a, b) => { const s = surfaceAt(x + nx * a - ny * b, y + ny * a + nx * b); return s === 1 || s === 3 || s === 18; };
  return !(road(0, 0) || road(0.3, 1.2) || road(0.3, -1.2) || road(1.5, 0));
}
function slampBuild() {
  if (SLAMP.W === WORLD) return SLAMP;
  SLAMP.W = WORLD; SLAMP.list = []; SLAMP.grid = new Map();
  const T = townLines(), rnd = seeded(8282);
  for (const town of T.towns) {
    if (town.R.kind === 'night') continue;   // (Midnight City has its own lamps)
    const kind = town.R.kind, sp = kind === 'city' ? 30 : kind === 'suburb' ? 42 : 46, both = kind === 'city';
    for (const line of town.lines) {
      const L = line.cum[line.cum.length - 1];
      let k = 0;
      for (let u0 = sp / 2; u0 < L - 4; u0 += sp, k++) {
        if (line.nodes.some(n => Math.abs(n.u - u0) < 9)) continue;   // (none in a junction)
        const o = line.rw + 0.55;
        for (const side of both ? [1, -1] : [k % 2 ? 1 : -1]) {
          // (never on asphalt: where a street crosses itself or a county road comes in there is no junction in the list, so
          // the ground itself is asked, and the lamp slides along the curb to the nearest clear spot, or is left out)
          let p, nx, ny, x, y, ok = false;
          for (const du of [0, 4, -4, 8, -8, 12, -12, 16, -16]) {
            const u = u0 + du; if (u < 2 || u > L - 2 || (du && line.nodes.some(n => Math.abs(n.u - u) < 9))) continue;
            p = wlAt(line, u); nx = -p.dy * side; ny = p.dx * side; x = p.x + nx * o; y = p.y + ny * o;
            if (slampClear(x, y, nx, ny)) { ok = true; break; }
          }
          if (!ok) continue;
          if (SLAMP.list.some(q => Math.abs(q.x - x) < 6 && Math.abs(q.y - y) < 6)) continue;   // (where two streets' lamps meet)
          const r = rnd(), Lm = {x, y, ax: -nx, ay: -ny, z: elev(x, y), out: r < 0.04, flick: r > 0.975, vis: true, f: -9};
          SLAMP.list.push(Lm);
          const key = Math.floor(x / 32) + ',' + Math.floor(y / 32);
          (SLAMP.grid.get(key) || SLAMP.grid.set(key, []).get(key)).push(Lm);
        }
      }
    }
  }
  return SLAMP;
}
const slampLit = () => !SHOWCASE && (isDark() || isDusk());
function slampOn(L) { return !L.out && (!L.flick || Math.sin(performance.now() * 0.013 + L.x) + Math.sin(performance.now() * 0.031 + L.y) > -0.9); }
function drawLampPost(L) {
  const cp = {x: L.x, y: L.y, hx: L.ax, hy: L.ay}, lit = slampLit() && slampOn(L), head = lit ? '#fff4d0' : '#c8c8c0';
  queued(() => {
    drawBox(cp, -0.16, 0.16, -0.16, 0.16, 0, 0.5, '#8a8a86', '#9a9a96', '#767672', null);   // the base
    drawBox(cp, -0.07, 0.07, -0.07, 0.07, 0.5, 6.6, '#7c8084', '#8e9296', '#686c70', null);   // the pole
    drawBox(cp, 0, 1.75, -0.05, 0.05, 6.5, 6.62, '#7c8084', '#8e9296', '#686c70', null);   // the arm
    drawBox(cp, 1.3, 2.05, -0.17, 0.17, 6.42, 6.6, '#6e7276', '#80848a', '#5c6064', null);   // the head
    drawBox(cp, 1.38, 1.98, -0.13, 0.13, 6.36, 6.42, head, head, head, null);   // its lens, underneath
  });
}
function slampItems(items, dist) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  const W = slampBuild(), far = LOWG() ? 140 : 260, c0 = Math.floor((CAMX - far) / 32), c1 = Math.floor((CAMX + far) / 32), r0 = Math.floor((CAMY - far) / 32), r1 = Math.floor((CAMY + far) / 32);
  for (let i = c0; i <= c1; i++) for (let j = r0; j <= r1; j++) {
    const list = W.grid.get(i + ',' + j); if (!list) continue;
    for (const L of list) { const d = dist(L.x, L.y); if (d < far) glcItem(items, d, L.x, L.y, () => drawLampPost(L)); }
  }
}
// The pools of light on the road (from drawHeadBeams: before anything is drawn on the ground, and again after the grade)
function slampPools(post) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions || !isDark()) return;
  const W = slampBuild(), far = LOWG() ? 45 : 75, c = Math.cos(CAMYAW), s = Math.sin(CAMYAW), N = LOWG() ? 12 : 20;
  const chip = hlgInit();   // (lit per pixel with the headlight beams, 181: whole even when you stand in one)
  ctx.save();
  ctx.globalCompositeOperation = post ? 'lighter' : 'color-dodge';
  for (let i = Math.floor((CAMX - far) / 32); i <= Math.floor((CAMX + far) / 32); i++) for (let j = Math.floor((CAMY - far) / 32); j <= Math.floor((CAMY + far) / 32); j++) {
    const list = W.grid.get(i + ',' + j); if (!list) continue;
    for (const L of list) {
      if (!slampOn(L)) continue;
      const cx = L.x + L.ax * 1.7, cy = L.y + L.ay * 1.7, d = Math.hypot(cx - CAMX, cy - CAMY);
      if (d > far || (cx - CAMX) * c + (cy - CAMY) * s < -12) continue;
      const fade = 1 - smooth01(far * 0.6, far, d), rad = 10;
      if (chip) { if (!post) hlgPool(L, cx, cy, rad, fade); continue; }
      // the outline is the true circle on the ground; the falloff inside it is a radial gradient laid on the ground
      // through the projection's local slope at the middle (so it never shows as rings)
      const C = proj(cx, cy, 0.02), X = proj(cx + 2, cy, 0.02), Y = proj(cx, cy + 2, 0.02);
      if (!C || !X || !Y) continue;
      ctx.beginPath();
      let ok = true;
      for (let k = 0; k < N; k++) {
        const t = k / N * 6.2832, q = proj(cx + Math.cos(t) * rad, cy + Math.sin(t) * rad, 0.02);
        if (!q) { ok = false; break; }
        if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      }
      if (!ok) continue;
      ctx.closePath();
      ctx.save();
      ctx.transform((X[0] - C[0]) / 2, (X[1] - C[1]) / 2, (Y[0] - C[0]) / 2, (Y[1] - C[1]) / 2, C[0], C[1]);
      ctx.globalAlpha = (post ? 0.1 : 0.55) * fade;
      ctx.fillStyle = post ? slampGrad(1) : slampGrad(0);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}
// The pool's falloff, in meters from the lamp (made once per drawing context)
function slampGrad(post) {
  const key = post ? 'gp' : 'g0';
  if (SLAMP[key] && SLAMP[key].ctx === ctx) return SLAMP[key].g;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 10), col = post ? '255,214,150' : '214,190,128';
  g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.3, `rgba(${col},0.75)`); g.addColorStop(0.6, `rgba(${col},0.32)`); g.addColorStop(0.85, `rgba(${col},0.08)`); g.addColorStop(1, `rgba(${col},0)`);
  SLAMP[key] = {ctx, g};
  return g;
}
// The heads' glow, queued for drawLampQueue (from drawTodGrade, after the grade)
function slampGlows() {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions || !slampLit()) return;
  const W = slampBuild(), far = LOWG() ? 140 : 240, a = isDark() ? 1 : 0.55;
  W.f++;
  for (let i = Math.floor((CAMX - far) / 32); i <= Math.floor((CAMX + far) / 32); i++) for (let j = Math.floor((CAMY - far) / 32); j <= Math.floor((CAMY + far) / 32); j++) {
    const list = W.grid.get(i + ',' + j); if (!list) continue;
    for (const L of list) {
      if (!slampOn(L)) continue;
      const hx = L.x + L.ax * 1.68, hy = L.y + L.ay * 1.68, d = Math.hypot(hx - CAMX, hy - CAMY);
      if (d > far) continue;
      if (W.f - L.f > 5 || (W.f & 3) === (L.out ? 0 : Math.floor(L.x) & 3)) { L.vis = !winBlocked(hx, hy, L.z + 6.38, null); L.f = W.f; }
      if (!L.vis) continue;
      LAMP_Q.push({x: hx, y: hy, z: 6.36, rad: 1.6, r: 255, g: 196, b: 120, a: 0.85 * a});
    }
  }
}
// Solid poles: your car's two circles against each one, as Willow Bend's tree trunks; and on foot
function slampStep() {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  const W = slampBuild();
  if (WK.on) {
    const list = W.grid.get(Math.floor(WK.x / 32) + ',' + Math.floor(WK.y / 32));
    if (list) for (const L of list) { const q = wkPushRect(WK.x, WK.y, L.x, L.y, L.ax, L.ay, -0.12, 0.12, -0.12, 0.12); if (q) [WK.x, WK.y] = q; }
    return;
  }
  if (S.hz > 1) return;
  const c = Math.cos(S.h), s = Math.sin(S.h);
  for (const end of [1.55, -1.55]) {
    const px = S.x + c * end, py = S.y + s * end, list = W.grid.get(Math.floor(px / 32) + ',' + Math.floor(py / 32));
    if (!list) continue;
    for (const L of list) {
      const dx = px - L.x, dy = py - L.y, d = Math.hypot(dx, dy) || 0.01, over = 0.12 + 0.95 - d;
      if (over <= 0) continue;
      const nx = dx / d, ny = dy / d;
      S.x += nx * over; S.y += ny * over;
      let vx = S.v * c - S.vy * s, vy = S.v * s + S.vy * c;
      const vn = vx * nx + vy * ny;
      if (vn < 0) {
        vx -= 1.2 * vn * nx; vy -= 1.2 * vn * ny;
        S.r += clamp(end * (nx * s - ny * c) * vn * 0.12, -1.5, 1.5);
        if (vn < -1.5) { sfx('clunk'); damageBody(-vn * 0.5, nx, ny, -vn, 'post', end); if (vn < -6) log('Into a lamp post!', 'bad'); }
      }
      S.v = vx * c + vy * s; S.vy = -vx * s + vy * c; S.ww = S.v;
    }
  }
}

/* ---------- Park life: people in the parks and the plaza, kids at the playground, dogs, ducks on the pond ---------- */
// In the open world, while you are within 300 m of one: Maple Grove Park (walkers round the pond path and along the
// paths in, someone on a bench now and then, kids running about the playground, a dog or two on a lead, ducks paddling
// on the pond) and Downtown's Union Square and City Hall's plaza (walkers round the square's rings and across the
// plaza). Everyone is put down once (once each time you come near) and moves in the
// town's own frame; drawn with 365's `drawPed`, a dog and a duck of their own. Fewer at night (`pedBusy`).
const PARK = {key: null, list: []};
function parkSpots(kind) {
  if (kind === 'suburb') {
    const P = MG_POND, ring = P.r + 6;
    return [
      {n: 8, make: r => ({mode: 'ring', cx: P.x, cy: P.y, r: ring + (r() - 0.5) * 1.2, a: r() * 6.28, dir: r() < 0.5 ? 1 : -1})},
      {n: 4, make: r => { const [a, b] = MG_PATHS[Math.floor(r() * MG_PATHS.length)]; return {mode: 'line', a, b, t: r(), dir: r() < 0.5 ? 1 : -1}; }},
      {n: 5, make: r => ({mode: 'kid', cx: MG_PLAY.x, cy: MG_PLAY.y, r: MG_PLAY.r + 3})},
      {n: 2, make: r => ({mode: 'kid', cx: MG_DIAMOND.x, cy: MG_DIAMOND.y + 6, r: 12})},
      {n: 6, make: r => ({mode: 'duck', cx: P.x, cy: P.y, r: P.r - 5})}
    ];
  }
  const sq = [420, 420];
  return [
    {n: 6, make: r => ({mode: 'ring', cx: sq[0], cy: sq[1], r: (r() < 0.5 ? 13 : 26) + (r() - 0.5) * 0.8, a: r() * 6.28, dir: r() < 0.5 ? 1 : -1})},
    {n: 4, make: r => { const s = r() < 0.5 ? 1 : -1, t = r(); return {mode: 'line', a: [sq[0] - 55 * s, sq[1] - 55], b: [sq[0] + 55 * s, sq[1] + 55], t, dir: r() < 0.5 ? 1 : -1}; }},
    {n: 8, make: r => ({mode: 'area', x0: 10, y0: 14, x1: 110, y1: 55, avoid: [60, 36, 7]})}
  ];
}
function parkLifeStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions || typeof TL === 'undefined' || !TL.towns) return;
  const me = wlMe(), T = tlTown(me), kind = T && T.R.kind, sp = kind === 'suburb' || kind === 'city';
  const key = sp ? T.R.kind : null;
  if (!sp || boxDist(T.R, me.x, me.y) > 300) { PARK.list.length = 0; PARK.key = null; return; }
  if (PARK.key !== key || PARK.s !== S) {   // put everyone down
    PARK.key = key; PARK.s = S; PARK.R = T.R; PARK.list = [];
    const r = seeded(7000 + (key.length * 131 + Math.floor(Math.random() * 1000))), busy = pedBusy(), dark = isDark();
    for (const g of parkSpots(kind)) {
      const n = g.make(r).mode === 'duck' ? g.n : Math.round(g.n * busy * (dark ? 0.4 : 1));
      for (let i = 0; i < n; i++) {
        const p = g.make(r);
        if (p.mode === 'kid' && dark) continue;   // (the kids are home by dark)
        Object.assign(p, {x: p.cx || 0, y: p.cy || 0, h: 0, ph: r() * 6.28, v: p.mode === 'kid' ? 2 + r() * 1.5 : p.mode === 'duck' ? 0.35 : 1 + r() * 0.5, stop: r() * 3,
          tall: p.mode === 'kid' ? 1.05 + r() * 0.3 : 1.6 + r() * 0.25, shirt: tlPick(PED_SHIRTS), pants: tlPick(PED_PANTS), skin: tlPick(PED_SKIN), hair: tlPick(PED_HAIR),
          hat: r() < 0.15 ? tlPick(['#c4302b', '#2a3550', '#e8e4da']) : null, dog: (p.mode === 'ring' || p.mode === 'line') && r() < 0.25 ? tlPick(['#6b4a2e', '#e8dcc0', '#1b1b1b', '#c89a5a']) : null,
          duck: p.mode === 'duck' ? (r() < 0.5 ? 'm' : 'f') : null, tx: null, ty: null});
        PARK.list.push(p);
      }
    }
  }
  for (const p of PARK.list) {
    if (p.stop > 0) { p.stop -= dt; }
    if (p.mode === 'ring') {
      if (p.stop <= 0) { p.a += p.dir * p.v * dt / p.r; p.ph += p.v * dt * 3.4; if (Math.random() < dt / 30) p.stop = 2 + Math.random() * 5; }
      p.x = p.cx + Math.cos(p.a) * p.r; p.y = p.cy + Math.sin(p.a) * p.r; p.h = p.a + p.dir * Math.PI / 2;
    } else if (p.mode === 'line') {
      const L = Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);
      if (p.stop <= 0) { p.t += p.dir * p.v * dt / L; p.ph += p.v * dt * 3.4; if (p.t > 1 || p.t < 0) { p.dir = -p.dir; p.t = clamp(p.t, 0, 1); p.stop = 1 + Math.random() * 3; } }
      p.x = p.a[0] + (p.b[0] - p.a[0]) * p.t; p.y = p.a[1] + (p.b[1] - p.a[1]) * p.t; p.h = Math.atan2((p.b[1] - p.a[1]) * p.dir, (p.b[0] - p.a[0]) * p.dir);
    } else {   // wander to random spots: kids run about, ducks paddle, people cross the plaza
      if (p.tx === null || (p.stop <= 0 && Math.hypot(p.tx - p.x, p.ty - p.y) < 0.3)) {
        if (p.tx !== null) p.stop = p.mode === 'kid' ? Math.random() * 1.5 : p.mode === 'duck' ? 1 + Math.random() * 4 : 1 + Math.random() * 6;
        for (let k = 0; k < 10; k++) {
          if (p.mode === 'area') { p.tx = p.x0 + Math.random() * (p.x1 - p.x0); p.ty = p.y0 + Math.random() * (p.y1 - p.y0); }
          else { const a = Math.random() * 6.28, rr = Math.sqrt(Math.random()) * p.r; p.tx = p.cx + Math.cos(a) * rr; p.ty = p.cy + Math.sin(a) * rr; }
          if (!p.avoid || Math.hypot(p.tx - p.avoid[0], p.ty - p.avoid[1]) > p.avoid[2]) break;
        }
        if (p.x === 0 && p.y === 0 || p.mode === 'area' && p.x === 0) { p.x = p.tx; p.y = p.ty; }
      }
      if (p.stop <= 0) {
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), s = Math.min(d, p.v * dt);
        if (d > 1e-3) { p.x += dx / d * s; p.y += dy / d * s; p.h = Math.atan2(dy, dx); p.ph += p.v * dt * 3.4; }
      }
    }
  }
}
// A dog on a lead: a body, legs trotting, a head and a wagging tail, a pace to the walker's right and a little ahead
function drawDog(p, wx, wy) {
  const c = Math.cos(p.h), s = Math.sin(p.h), x = wx + c * 0.9 - s * 0.55, y = wy + s * 0.9 + c * 0.55, cp = {x, y, hx: c, hy: s};
  const col = p.dog, dk = tint(col, -0.25), sw = p.stop > 0 ? 0 : Math.sin(p.ph * 1.6) * 0.08, wag = Math.sin(performance.now() / 90) * 0.06;
  queued(() => {
    for (const [u, v, k] of [[0.22, -0.08, 1], [0.22, 0.08, -1], [-0.2, -0.08, -1], [-0.2, 0.08, 1]]) drawBox(cp, u - 0.03 + sw * k, u + 0.03 + sw * k, v - 0.03, v + 0.03, 0, 0.26, dk, dk, dk, null);
    drawBox(cp, -0.28, 0.28, -0.1, 0.1, 0.24, 0.42, col, tint(col, 0.1), dk, null);
    drawBox(cp, 0.26, 0.42, -0.07, 0.07, 0.36, 0.52, col, tint(col, 0.1), dk, null);
    drawBox(cp, 0.4, 0.48, -0.04, 0.04, 0.38, 0.44, dk, dk, dk, null);
    drawBox(cp, -0.38, -0.27, -0.02 + wag, 0.02 + wag, 0.38, 0.48, col, col, dk, null);
  });
}
// A mallard or a hen paddling: body, tail up, neck and head (green on the drake), an orange bill
function drawDuck(p, z) {
  const cp = {x: p.x, y: p.y, hx: Math.cos(p.h), hy: Math.sin(p.h)}, m = p.duck === 'm', body = m ? '#8a8478' : '#7a5e40', bob = Math.sin(p.ph) * 0.01;
  queued(() => {
    const B = (u0, u1, v0, v1, z0, z1, col) => drawBox(cp, u0, u1, v0, v1, z + z0 + bob, z + z1 + bob, col, tint(col, 0.1), tint(col, -0.2), null);
    B(-0.17, 0.15, -0.09, 0.09, 0, 0.13, body); B(-0.24, -0.15, -0.05, 0.05, 0.07, 0.16, m ? '#2a2a2a' : body);
    B(0.09, 0.15, -0.035, 0.035, 0.12, 0.24, m ? '#2f6b3a' : body); B(0.07, 0.17, -0.045, 0.045, 0.22, 0.3, m ? '#2f6b3a' : tint(body, -0.1));
    B(0.17, 0.24, -0.02, 0.02, 0.24, 0.27, '#e89a2a');
  });
}
function parkLifeItems(items, dist) {
  if (!PARK.list.length || !PARK.R) return;
  const R = PARK.R, far = LOWG() ? 70 : 120;
  for (const p of PARK.list) {
    const x = p.x + R.ox, y = p.y + R.oy, d = dist(x, y);
    if (d > far) continue;
    if (p.mode === 'duck') { const q = {x, y, h: p.h, ph: p.ph, duck: p.duck}; glcItem(items, d, x, y, () => drawDuck(q, 0)); continue; }   // (z over the ground: the pond is painted on it)
    const q = {x, y, h: p.h, ph: p.ph, stop: p.stop, tall: p.tall, shirt: p.shirt, pants: p.pants, skin: p.skin, hair: p.hair, hat: p.hat, dog: d < 60 && p.dog, lod: d > 45};
    glcItem(items, d, x, y, () => { drawPed(q); if (q.dog) drawDog(q, x, y); });
  }
}

/* ---------- The Fairground's crowd ---------- */
// In the open world, within 350 m of the Fairground (the dirt course): spectators in little groups behind the hay
// bales on the outside of the bends and lining both sides of the start straight, facing the course, and a few people
// round the sign-in tent. Laid out once per world (seeded). They stand, shift about, and throw their arms up and bob
// as a car comes past within 22 m (yours, or the racers' in a story race on the standalone map, which has its own).
// Thinner in the evening, a handful at night.
function fairCrowd() {
  if (!WORLD || !WORLD.regions) return null;
  if (WORLD.crowd) return WORLD.crowd;
  const R = WORLD.regions.find(q => q.kind === 'dirt'); if (!R) return null;
  const rnd = seeded(4711), list = [], F = s3Fair();
  withRegion(R, () => {
    const W = CFG.RW, head = u => { const a = pointAt(((u % ROUTE_LEN) + ROUTE_LEN) % ROUTE_LEN); return Math.atan2(a.dy, a.dx); };
    const person = (x, y, h) => list.push({x: x + R.ox, y: y + R.oy, h, ph: rnd() * 6.28, tall: 1.55 + rnd() * 0.3, cheer: 0, bob: rnd() * 6.28, k: rnd(),
      shirt: PED_SHIRTS[Math.floor(rnd() * PED_SHIRTS.length)], pants: PED_PANTS[Math.floor(rnd() * PED_PANTS.length)], skin: PED_SKIN[Math.floor(rnd() * PED_SKIN.length)],
      hair: PED_HAIR[Math.floor(rnd() * PED_HAIR.length)], hat: rnd() < 0.35 ? ['#c4302b', '#2a3550', '#e8e4da', '#3a7a3c', '#e0a43a'][Math.floor(rnd() * 5)] : null, stop: 1});
    for (let u = 0; u < ROUTE_LEN; u += 4) {
      const turn = wrapA(head(u + 8) - head(u - 8)) / 16, start = u > ROUTE_LEN - 70 || u < 25;
      const sides = start ? [1, -1] : Math.abs(turn) < 0.018 ? [] : [turn > 0 ? -1 : 1];
      for (const side of sides) {
        if (rnd() > (start ? 0.75 : 0.45)) continue;
        const n = 1 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) {
          const p = roadside(u + (rnd() - 0.5) * 3.5, side * (W + 4.2 + rnd() * 2.2));
          if (distToRoad(p.x, p.y) < W + 3.6) continue;
          if (F && Math.hypot(p.x + R.ox - F.x, p.y + R.oy - F.y) < 9) continue;   // (clear of the tent)
          if (list.some(q => Math.hypot(q.x - R.ox - p.x, q.y - R.oy - p.y) < 0.8)) continue;
          const c = roadside(u, 0); person(p.x, p.y, Math.atan2(c.y - p.y, c.x - p.x) + (rnd() - 0.5) * 0.6);
        }
      }
    }
  });
  if (F) {   // at the tent: an official behind the table, and riders waiting to sign up
    const at = (u, v) => [F.x + F.hx * u - F.hy * v, F.y + F.hy * u + F.hx * v], v = F.rw + 2.5;
    for (const [u, w, back] of [[0, v + 2.4, 1], [-0.8, v + 0.4, 0], [0.7, v - 0.3, 0], [3.2, v + 0.6, 0]]) {
      const [x, y] = at(u, w), h = Math.atan2(F.hy, F.hx) + (back ? -Math.PI / 2 : Math.PI / 2);
      list.push({x, y, h, ph: rnd() * 6.28, tall: 1.6 + rnd() * 0.25, cheer: 0, bob: 0, k: rnd(), tent: true, shirt: back ? '#c6262e' : PED_SHIRTS[Math.floor(rnd() * PED_SHIRTS.length)],
        pants: PED_PANTS[Math.floor(rnd() * PED_PANTS.length)], skin: PED_SKIN[Math.floor(rnd() * PED_SKIN.length)], hair: PED_HAIR[Math.floor(rnd() * PED_HAIR.length)], hat: back ? '#e8c21e' : null, stop: 1});
    }
  }
  return (WORLD.crowd = {R, list});
}
function fairCrowdStep(dt) {
  if (MAP_KIND !== 'world' || !WORLD || !WORLD.regions) return;
  const C = fairCrowd(); if (!C) return;
  const me = wlMe();
  if (boxDist(C.R, me.x, me.y) > 350) return;
  const share = isDark() ? 0.12 : isDusk() ? 0.5 : 1;
  for (const p of C.list) {
    p.on = p.tent || p.k < share;
    if (!p.on) continue;
    const d = Math.hypot(S.x - p.x, S.y - p.y), fast = !me.foot && Math.abs(S.v) > 6 && d < 22;
    p.cheer = approach(p.cheer, fast ? 1 : 0, (fast ? 4 : 0.8) * dt);
    if (!me.foot && d < 4 && d > 0.01 && Math.abs(S.v) > 2) { const k = Math.min(4 - d, 6 * dt) / d; p.x += (p.x - S.x) * k; p.y += (p.y - S.y) * k; }   // (a car off the course: they jump out of its way)
    p.bob += dt * (p.cheer > 0.3 ? 9 : 1.5);
  }
}
function fairCrowdItems(items, dist) {
  const C = WORLD && WORLD.crowd; if (!C) return;
  const far = LOWG() ? 70 : 120, cf = Math.cos(CAMYAW), sf = Math.sin(CAMYAW);
  for (const p of C.list) {
    if (!p.on) continue;
    if ((p.x - CAMX) * cf + (p.y - CAMY) * sf < -2) continue;   // (behind the camera)
    const d = dist(p.x, p.y); if (d > far) continue;
    const q = {x: p.x, y: p.y, h: p.h, ph: 0, stop: 1, tall: p.tall * (1 + Math.max(0, Math.sin(p.bob)) * 0.03 * (0.3 + p.cheer)), cheer: p.cheer > 0.3 ? p.cheer : 0,
      shirt: p.shirt, pants: p.pants, skin: p.skin, hair: p.hair, hat: p.hat, lod: d > 30 && p.cheer < 0.3};
    glcItem(items, d, p.x, p.y, () => drawPed(q));
  }
}
