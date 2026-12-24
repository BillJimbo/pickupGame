/* ---------- The Studio: ghost replays as a film, and photo mode ---------- */
// The title screen's Studio button opens a menu with two things in it.
// Replay: load a ghost file and watch the run as a film, with a director cutting between trackside, chase, helicopter
// and low tracking shots, letterbox bars, a title card, the lap times at the end and music; or record that film to a
// video file (MP4 where the browser can make one, else WebM) with its sound.
// Photo shoot: pick a car, a track, the time of day and the weather and go; P (action 'photo') in any drive opens photo
// mode: the car stands where it is, the camera orbits it, and a panel sets the headlights, the engine, the brake lights,
// the steering, the time of day, the weather and a look (black and white, film, tilt-shift...). Snap saves a PNG.
// While STUDIO is set, frameBody hands its frames to studioFrame: no physics (a stopped car in photo mode still idles),
// no HUD (draw stops after the vignette, body.studio hides the panels), the camera from studioCam.
// (STUDIO itself is declared in 100-renderer.js, since setCam reads it while the page loads)
let STUDIO_G = null;        // the ghost loaded in the Studio menu
let STUDIO_VIDEO = null;    // the last recording: {blob, ext}
const STUDIO_OPT = {music: 'title', engine: true, shots: 'mix', len: 'full', slow: 'moments'};
const studioEsc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

// ---- Saving a file the player made (a video or a photo): the website's own save prompt, else a plain download
async function offerBlob(name, blob, btn, done) {
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({filename: name, data: blob}); if (btn) btn.textContent = done || 'Saved'; return; }
      catch (e) { if (e && e.code === 'declined') { if (btn) btn.textContent = 'Not saved'; return; } }   // (anything else: try a plain download)
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  if (btn) btn.textContent = done || 'Saved';
}

// ---- The menu
function studioMenu(msg) {
  $('title').hidden = true;
  const g = STUDIO_G, dev = id => carUnlocked(id);
  const cars = ROSTER.filter(r => CARS[r.body] && !r.special && dev(r.body)).map(r => r.body).filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => carLabel(a).localeCompare(carLabel(b)));
  const maps = [...Object.keys(MAP_NAMES), 'lot', 'suburb', 'city', 'willow', 'notch', 'world'].filter((v, i, a) => a.indexOf(v) === i);
  const mapName = m => MAP_NAMES[m] || {lot: 'Training lot', suburb: 'Maple Grove', city: 'Downtown', willow: 'Willow Bend', notch: 'Old Notch Road', world: 'Open World'}[m] || m;
  const P = studioPickState.p || (studioPickState.p = {car: cars.includes('celica') ? 'celica' : cars[0], map: 'circuit', tod: 'evening', wx: 'dry'});
  const opt = (v, cur, label) => `<option value="${v}"${v === cur ? ' selected' : ''}>${studioEsc(label)}</option>`;
  const seg = (name, cur, list) => `<span class="st-seg">${list.map(([v, l]) => `<button type="button" data-st-${name}="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`;
  const vid = STUDIO_VIDEO;
  $('studio').innerHTML = `<div class="lbl">Studio</div><h2>Replays and photos</h2>
    ${msg ? `<p class="st-msg">${msg}</p>` : ''}
    ${vid ? `<p class="st-row"><button type="button" class="go" id="stSaveVid">Save the video (${(vid.blob.size / 1048576).toFixed(1)} MB, ${vid.ext.toUpperCase()})</button></p>` : ''}
    <section><h3>Replay a ghost</h3>
      <p class="st-dim">Load a ghost file (saved at the end of a timed run) and watch it as a film, or record it as a video with its music and engine sound.</p>
      <p class="st-row"><button type="button" id="stLoad">Load ghost file</button>${g ? `<span><b>${studioEsc(carLabel(g.car))}</b> · ${studioEsc(MAP_NAMES[g.map] || g.map)} · ${g.laps} ${g.laps === 1 ? 'lap' : 'laps'} · ${fmtRun(g.time)}${g.driver ? ' · ' + studioEsc(g.driver) : ''}</span>` : '<span class="st-dim">No ghost loaded</span>'}</p>
      <p class="st-row"><span class="st-k">Music</span>${seg('music', STUDIO_OPT.music, [['title', 'Rock'], ['menu', 'Lounge'], ['off', 'Off']])}</p>
      <p class="st-row"><span class="st-k">Engine</span>${seg('engine', STUDIO_OPT.engine ? 'on' : 'off', [['on', 'On'], ['off', 'Off']])}<span class="st-k">Cameras</span>${seg('shots', STUDIO_OPT.shots, [['mix', 'Director'], ['track', 'Trackside'], ['chase', 'Chase']])}</p>
      <p class="st-row"><span class="st-k">Length</span>${seg('len', STUDIO_OPT.len, [['full', 'Full run'], ['high', 'Highlights']])}<span class="st-k">Slow-mo</span>${seg('slow', STUDIO_OPT.slow, [['off', 'Off'], ['moments', 'Big moments'], ['half', 'Half speed']])}</p>
      <p class="st-row"><button type="button" class="go" id="stWatch"${g ? '' : ' disabled'}>Watch</button><button type="button" class="go" id="stRec"${g ? '' : ' disabled'}>Record video</button><span class="st-dim">${studioVideoType() ? 'Saves as ' + studioVideoType().ext.toUpperCase() : 'This browser cannot record video'}. Esc stops.</span></p>
    </section>
    <section><h3>Photo shoot</h3>
      <p class="st-dim">Drive somewhere good, then press {k:photo} for photo mode (it works in any drive): set the lights, the engine, the time of day and a look, move the camera round the car and snap.</p>
      <p class="st-row"><span class="st-k">Car</span><select id="stCar">${cars.map(id => opt(id, P.car, carLabel(id))).join('')}</select></p>
      <p class="st-row"><span class="st-k">Place</span><select id="stMap">${maps.map(m => opt(m, P.map, mapName(m))).join('')}</select></p>
      <p class="st-row"><span class="st-k">Time</span>${seg('tod', P.tod, [['morning', 'Morning'], ['day', 'Day'], ['evening', 'Evening'], ['night', 'Night']])}</p>
      <p class="st-row"><span class="st-k">Weather</span>${seg('wx', P.wx, [['dry', 'Dry'], ['rain', 'Rain'], ['snow', 'Snow']])}</p>
      <p class="st-row"><button type="button" class="go" id="stShoot">Go to the photo shoot</button></p>
    </section>
    <p class="st-row"><button type="button" id="stBack">Back</button></p>`;
  $('studio').innerHTML = kt($('studio').innerHTML);
  $('studio').hidden = false;
}
const studioPickState = {p: null};   // the photo shoot's choices, kept while the game is open
function studioOpen(msg) { studioMenu(msg); }
function studioClose() { $('studio').hidden = true; showTitle(); }
$('studioBtn').addEventListener('click', () => studioOpen());
$('studio').addEventListener('click', e => {
  const t = e.target, P = studioPickState.p;
  if (t.id === 'stBack') return studioClose();
  if (t.id === 'stLoad') return $('studioFile').click();
  if (t.id === 'stSaveVid' && STUDIO_VIDEO) return offerBlob(`pickup-trial-replay-${new Date().toISOString().slice(0, 10)}.${STUDIO_VIDEO.ext}`, STUDIO_VIDEO.blob, t, 'Video saved');
  if (t.id === 'stWatch' && STUDIO_G) return studioReplay(false);
  if (t.id === 'stRec' && STUDIO_G) return studioReplay(true);
  if (t.id === 'stShoot') { P.car = $('stCar').value; P.map = $('stMap').value; return studioShoot(P); }
  const b = t.closest('button'); if (!b) return;
  for (const k of ['music', 'engine', 'shots', 'len', 'slow', 'tod', 'wx']) if (b.dataset['st' + k[0].toUpperCase() + k.slice(1)] !== undefined) {
    const v = b.dataset['st' + k[0].toUpperCase() + k.slice(1)];
    if (k === 'music') STUDIO_OPT.music = v; else if (k === 'engine') STUDIO_OPT.engine = v === 'on'; else if (k === 'shots' || k === 'len' || k === 'slow') STUDIO_OPT[k] = v; else P[k] = v;
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  }
});
$('studio').addEventListener('change', e => { const P = studioPickState.p; if (e.target.id === 'stCar') P.car = e.target.value; if (e.target.id === 'stMap') P.map = e.target.value; });
$('studioFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try { STUDIO_G = readGhost(await f.text()); studioOpen(); }
  catch (err) { studioOpen(`<span style="color:var(--bad)">${studioEsc(err.message || 'That file could not be read.')}</span>`); }
});

// ---- Starting a drive for the Studio with a given car and parts (chooseCar without its garage rules)
function studioUseCar(id, m) {
  LESSON = null; CAREER_CAR = null; RACE = null; EVT = null; MP = false; GHOST_RACE = false;
  SHOWCASE = false; document.body.classList.remove('on-title');
  $('title').hidden = true; $('studio').hidden = true; $('garage').hidden = true; $('career').hidden = true;
  setMusic(null); camS = null;
  TT_USED = {id, mods: JSON.parse(JSON.stringify(m || {}))};
  applyCarDefaults(id, m && m.engine); applyMods(id, m || {});
  buildGate(); buildTach(); $('next').textContent = CFG.power;
  THR_HOLD = null; CLU_HOLD = null;
  initAudio();
  reset();
  $('overlay').hidden = true; $('log').innerHTML = '';
}
function studioShoot(P) {
  const prev = [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME];
  TT_MAP = P.map; TT_RAIN = P.wx !== 'dry'; TT_SNOW = P.wx === 'snow'; TT_TIME = P.tod;
  if (P.map === 'world') { OW = true; } else OW = false;
  studioUseCar(P.car, ttMods(P.car));
  [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME] = prev;   // (the Test Track garage keeps its own choices)
  if (P.map === 'world') TT_MAP = 'world';
  studioPhotoOn(true);
}

// ---- Replay
function studioVideoType() {
  if (!window.MediaRecorder || !cv.captureStream) return null;
  for (const [t, ext] of [['video/mp4;codecs=avc1.640028,mp4a.40.2', 'mp4'], ['video/mp4;codecs=avc1,opus', 'mp4'], ['video/mp4', 'mp4'], ['video/webm;codecs=vp9,opus', 'webm'], ['video/webm', 'webm']])
    if (MediaRecorder.isTypeSupported(t)) return {type: t, ext};
  return null;
}
function studioReplay(record) {
  const g = STUDIO_G, m = Object.assign({}, g.mods || {});
  if (g.paint) m.paint = g.paint;
  const prev = [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME];
  TT_MAP = g.map; TT_RAIN = !!g.rain; TT_SNOW = !!g.snow; TT_TIME = g.tod || 'day'; OW = false;
  studioUseCar(g.car, m);
  [TT_MAP, TT_RAIN, TT_SNOW, TT_TIME] = prev;
  S.trailerKg = 0; S.hand = false;
  const p0 = ghostPose(g, 0);
  Object.assign(S, {x: p0.x, y: p0.y, h: p0.h, v: 0, engineOn: STUDIO_OPT.engine && !CFG.electric && !CFG.horse, rpm: CFG.idle || 800, gear: 1});
  const plan = studioPlan(g);
  STUDIO = {kind: 'replay', g, t: -2.5, end: g.time + 4, gear: 1, prev: p0, shot: null, shotT: 0, shotN: 0, pitch: 0, rec: null,
    spd: STUDIO_OPT.slow === 'half' ? 0.5 : 1, clips: STUDIO_OPT.len === 'high' ? plan.clips : null, clip: 0, moments: STUDIO_OPT.slow === 'moments' ? plan.moments : [], inMoment: -1, fade: 0};
  VIEW = 'cinema'; camS = null;
  document.body.classList.add('studio');
  if (STUDIO_OPT.music !== 'off' && SETTINGS.music) { MUS_KIND = null; setMusic(STUDIO_OPT.music); }
  if (record) studioRecStart();
}
// Recording: the canvas as video, and the sound (the game's own and the music, which play in two audio contexts) mixed
// into one track through the music's context
function studioRecStart() {
  const T = studioVideoType(); if (!T) return;
  try {
    musInit();
    const vs = cv.captureStream(60), mix = MUS.createMediaStreamDestination();
    MUS_BUS.m.connect(mix);
    let auDest = null;
    if (AU && AU.c) { auDest = AU.c.createMediaStreamDestination(); AU.master.connect(auDest); MUS.createMediaStreamSource(auDest.stream).connect(mix); }
    const stream = new MediaStream([...vs.getVideoTracks(), ...mix.stream.getAudioTracks()]);
    const rec = new MediaRecorder(stream, {mimeType: T.type, videoBitsPerSecond: 12e6, audioBitsPerSecond: 192e3});
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      try { MUS_BUS.m.disconnect(mix); } catch (e) {}
      try { if (auDest) AU.master.disconnect(auDest); } catch (e) {}
      vs.getTracks().forEach(t => t.stop());
      STUDIO_VIDEO = {blob: new Blob(chunks, {type: T.type.split(';')[0]}), ext: T.ext};
      studioOpen(`The video is ready: ${(STUDIO_VIDEO.blob.size / 1048576).toFixed(1)} MB.`);
    };
    rec.start(1000);
    STUDIO.rec = rec;
  } catch (e) { console.warn('Studio: recording failed', e); STUDIO.rec = null; }
}
function studioReplayEnd() {
  const R = STUDIO; STUDIO = null;
  document.body.classList.remove('studio');
  setMusic(null); endDrive();
  if (R && R.rec && R.rec.state !== 'inactive') { R.rec.stop(); showTitle(); $('title').hidden = true; studioOpen('Finishing the video...'); }
  else { showTitle(); studioOpen(); }
}
// One frame of the replay: the car put where the ghost was, its speed, revs, steering and lean worked out from the
// recording, so the wheels turn, the body pitches and rolls, the brake lights come on and the engine sounds right
// Reading the run for its best bits. Each sample gets a score: cornering force (speed x turning rate, smoothed over a
// second), speed against the run's top speed, and air time. Big moments (for slow motion) are the strongest peaks of
// cornering or air, at least 12 s apart; highlights are the launch, the finish and clips of about 7 s round the best
// peaks, kept apart, up to about a minute (or half the run, if shorter) in their order on the track.
function studioPlan(g) {
  const n = g.x.length, dt = g.dt, v = new Float32Array(n), lat = new Float32Array(n), sc = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    v[i] = Math.hypot(g.x[i] - g.x[i - 1], g.y[i] - g.y[i - 1]) / dt;
    lat[i] = Math.abs(v[i] * wrapA(g.h[i] - g.h[i - 1]) / dt);
  }
  const w = Math.max(1, Math.round(0.5 / dt)), latS = new Float32Array(n);
  let vmax = 1; for (let i = 0; i < n; i++) vmax = Math.max(vmax, v[i]);
  for (let i = 0; i < n; i++) {
    let a = 0, c = 0; for (let j = Math.max(1, i - w); j <= Math.min(n - 1, i + w); j++) { a += Math.min(lat[j], 25); c++; }
    latS[i] = c ? a / c : 0;
    const air = g.z && g.z[i] > 0.25 ? 1.5 + Math.min(2, g.z[i]) : 0;
    sc[i] = latS[i] / 9.81 * (0.4 + 0.6 * v[i] / vmax) + 0.35 * v[i] / vmax + air;
  }
  // peaks: the best sample, then the best one far enough from those already taken
  const peaks = (minGap, ok, max) => {
    const out = [], order = [...sc.keys()].sort((a, b) => sc[b] - sc[a]);
    for (const i of order) {
      if (out.length >= max) break;
      const t = i * dt;
      if (t < 4 || t > g.time - 3 || !ok(i)) continue;
      if (out.every(o => Math.abs(o - t) > minGap)) out.push(t);
    }
    return out.sort((a, b) => a - b);
  };
  const moments = peaks(12, i => latS[i] > 6 || (g.z && g.z[i] > 0.4), 8);
  const want = Math.min(60, Math.max(20, g.time * 0.5));
  const clips = [[-2.5, 6]], fin = [Math.max(6.5, g.time - 6), g.time + 4];
  // the middle of the run cut into as many stretches as there is room for clips, the best moment of each stretch taken,
  // so the reel covers the whole run instead of piling up wherever the best bends happen to be
  const lo = 7, hi = fin[0] - 1, N = Math.max(0, Math.min(Math.floor((want - 8.5 - (fin[1] - fin[0])) / 7), Math.floor((hi - lo) / 8)));
  for (let k = 0; k < N; k++) {
    const w0 = lo + (hi - lo) * k / N, w1 = lo + (hi - lo) * (k + 1) / N;
    let best = -1, bt = 0;
    for (let i = Math.ceil((w0 + 4) / dt); i <= Math.floor((w1 - 3) / dt) && i < n; i++) if (sc[i] > best) { best = sc[i]; bt = i * dt; }
    if (best < 0) continue;
    clips.push([bt - 4, bt + 3]);
    if (!moments.some(m => Math.abs(m - bt) < 2) && (latS[Math.round(bt / dt)] > 6 || (g.z && g.z[Math.round(bt / dt)] > 0.4))) moments.push(bt);   // (each clip's own big moment gets its slow motion)
  }
  clips.push(fin);
  clips.sort((a, b) => a[0] - b[0]); moments.sort((a, b) => a - b);
  return {clips, moments};
}
// One frame of the replay: the car put where the ghost was, its speed, revs, steering and lean worked out from the
// recording, so the wheels turn, the body pitches and rolls, the brake lights come on and the engine sounds right.
// R.spd is the playback speed (slow motion eases it down round a big moment); R.clips, in highlights, jump the clock
// from the end of one clip to the start of the next, behind a quick fade through black.
function studioReplayStep(dt) {
  const R = STUDIO, g = R.g;
  // slow motion: down to 0.3 x for the 2.4 s of the run round each big moment, eased in and out
  const mi = R.moments.findIndex(m => R.t > m - 1.4 && R.t < m + 1.0);
  const base = STUDIO_OPT.slow === 'half' ? 0.5 : 1, aim = mi >= 0 ? 0.3 : base;
  R.spd += (aim - R.spd) * Math.min(1, dt * (aim < R.spd ? 5 : 2.5));
  if (mi >= 0 && mi !== R.inMoment && STUDIO_OPT.shots === 'mix') {   // a big moment: a fresh low shot to watch it in
    R.shot = Math.random() < 0.5 ? 'side' : 'front'; R.shotT = 9; R.cam = null; camS = null; R.side = Math.random() < 0.5 ? 1 : -1;
  }
  if (mi < 0 && R.inMoment >= 0 && STUDIO_OPT.shots === 'mix') R.shotT = Math.min(R.shotT, 0.6);   // (and a cut soon after it)
  R.inMoment = mi;
  const gt = dt * R.spd;   // run time passing this frame
  R.t += gt;
  let jumped = false;
  if (R.clips) {
    const c = R.clips[R.clip];
    if (c && R.t > c[1]) {
      R.clip++;
      const nx = R.clips[R.clip];
      if (!nx) return studioReplayEnd();
      R.t = nx[0]; jumped = true; R.fade = 0.45;
      R.shot = null; R.shotT = 0; R.cam = null; camS = null;
    }
  }
  if (R.t > R.end) return studioReplayEnd();
  R.fade = Math.max(0, R.fade - dt);
  const p = ghostPose(g, clamp(R.t, 0, g.time));
  if (jumped) R.prev = ghostPose(g, clamp(R.t - 0.05, 0, g.time));
  const q = R.prev, gs = jumped ? 0.05 : gt;
  const ds = Math.hypot(p.x - q.x, p.y - q.y), fwd = (p.x - q.x) * Math.cos(p.h) + (p.y - q.y) * Math.sin(p.h);
  const v = gs > 0 ? Math.sign(fwd || 1) * ds / gs : 0, vS = jumped ? v : S.v + (v - S.v) * Math.min(1, gt * 8);
  const ax = gt > 0 && !jumped ? (vS - S.v) / gt : 0, r = gs > 0 ? wrapA(p.h - q.h) / gs : 0;
  R.prev = p;
  S.ax = S.ax === undefined || jumped ? ax : S.ax + (ax - S.ax) * Math.min(1, gt * 5);
  Object.assign(S, {x: p.x, y: p.y, h: p.h, v: vS, ww: vS, r: jumped ? r : S.r + (r - S.r) * Math.min(1, gt * 8), vy: 0});
  S.ay = S.v * S.r;
  S.steer = clamp(Math.abs(S.v) > 1 ? Math.atan(S.r * (CFG.wb || 2.5) / S.v) : 0, -0.5, 0.5); S.swA = S.steer * STEER_RATIO;
  S.brake = S.ax < -2.5 ? 1 : 0;
  S.pitch = (S.pitch || 0) + (clamp(-S.ax * 0.004, -0.04, 0.04) - (S.pitch || 0)) * Math.min(1, gt * 6);
  // revs: a gear held until near the limiter, then the next; down again when the revs sag
  const top = Object.keys(CFG.ratios).length - 1, rpmIn = n => Math.abs(S.v) / CFG.r * CFG.ratios[n] * CFG.fd * 30 / Math.PI;
  if (jumped) { R.gear = 1; while (R.gear < top && rpmIn(R.gear) > CFG.redline * 0.8) R.gear++; }
  else if (!CFG.electric && top > 1) {
    if (rpmIn(R.gear) > CFG.redline * 0.93 && R.gear < top) R.gear++;
    else if (R.gear > 1 && rpmIn(R.gear - 1) < CFG.redline * 0.7 && rpmIn(R.gear) < CFG.redline * 0.42) R.gear--;
  }
  // in slow motion the engine drops to a deep drawn-out growl, as the sound in a slowed film does
  S.gear = R.gear; S.rpm = Math.max((CFG.idle || 800) * 0.6, rpmIn(R.gear) * (0.45 + 0.55 * R.spd));
  S.thr = R.t < 0 ? 0.08 : S.ax > 0.4 ? clamp(0.5 + S.ax / 6, 0, 1) : S.ax < -1 ? 0 : 0.25;
  S.cut = false; S.clutch = 0;
  // air time and three-wheelers' lean, from the recording
  S.aloft = (p.hz || 0) > 0.05; S.hz = p.hz || 0; S.zc = elev(S.x, S.y) + S.hz; S.airGu = p.gu || 0; S.airRate = 0;
  if (jumped) S.sb = null;   // (the body settles on the ground where the new clip starts)
  rideStep(Math.max(gt, 1e-4));
  if (S.sb) { S.sb.tilt = p.tilt || 0; S.sb.tv = p.tv || 0; S.sb.dz = 0; S.sb.wh = p.wh || 0; }
  wheelStep(gt);
  if (typeof updateTyreSmoke === 'function') updateTyreSmoke(gt);
}
// The director: which shot, and for how long. Trackside (the game's own cinema camera) most of the time, cut with a low
// chase, a helicopter circling, a tracking shot from ahead looking back, and a low one beside the wheels
function studioDirect(dt) {
  const R = STUDIO;
  R.shotT -= dt;
  if (R.shot && R.shotT > 0) return;
  const pool = STUDIO_OPT.shots === 'track' ? ['track'] : STUDIO_OPT.shots === 'chase' ? ['chase'] : ['track', 'track', 'chase', 'heli', 'front', 'side', 'track'];
  let s = pool[Math.floor(Math.random() * pool.length)];
  if (R.shotN === 0 && STUDIO_OPT.shots === 'mix') s = 'heli';   // the opening: from the air, over the start
  if (s === R.shot && pool.length > 1) s = pool[(pool.indexOf(s) + 1) % pool.length];
  R.shot = s; R.shotN++; R.shotT = s === 'track' ? 7 + Math.random() * 5 : 4 + Math.random() * 3;
  R.cam = null; camS = null;
  R.side = Math.random() < 0.5 ? 1 : -1; R.orb = Math.random() * Math.PI * 2;
}
// Returns true when it has set the camera itself
function studioCam(dt) {
  const R = STUDIO;
  F = VH * 0.9;
  if (R.kind === 'photo') return photoCam(dt);
  if (R.kind !== 'replay') return false;
  studioDirect(dt);
  if (R.shot === 'track') { VIEW = 'cinema'; return false; }
  VIEW = 'chase';
  const ch = Math.cos(S.h), sh = Math.sin(S.h), gz = S.sb ? S.sb.oz : elev(S.x, S.y);
  let want;
  if (R.shot === 'chase') want = {x: S.x - ch * 7.5 + -sh * R.side * 1.2, y: S.y - sh * 7.5 + ch * R.side * 1.2, z: gz + 1.25, lens: 1};
  else if (R.shot === 'heli') { R.orb += dt * 0.18; want = {x: S.x + Math.cos(R.orb) * 30, y: S.y + Math.sin(R.orb) * 30, z: gz + 16, lens: 1.5}; }
  else if (R.shot === 'front') want = {x: S.x + ch * 9 - sh * R.side * 1.5, y: S.y + sh * 9 + ch * R.side * 1.5, z: gz + 0.9, lens: 1.1};
  else want = {x: S.x - sh * R.side * 3.4 - ch * 0.8, y: S.y + ch * R.side * 3.4 - sh * 0.8, z: gz + 0.45, lens: 0.75};
  const k = !R.cam || dt <= 0 ? 1 : 1 - Math.exp(-dt / (R.shot === 'heli' ? 0.5 : 0.12));
  if (!R.cam) R.cam = Object.assign({}, want);
  for (const key of ['x', 'y', 'z', 'lens']) R.cam[key] += (want[key] - R.cam[key]) * k;
  const c = R.cam; c.z = Math.max(c.z, elev(c.x, c.y) + 0.3);
  CAMX = c.x; CAMY = c.y; CAMZ = c.z; CAMYAW = Math.atan2(S.y - c.y, S.x - c.x);
  const d = Math.max(2, Math.hypot(S.x - c.x, S.y - c.y));
  F = VH * 0.9 * c.lens;
  HOR = VH * 0.5 + Math.atan((gz + 0.7 - c.z) / d) * F;
  return true;
}

// ---- Photo mode
function studioPhotoOn(fromMenu) {
  if (STUDIO || WK.on || GW.on || SHOWCASE) return;
  const still = Math.abs(S.v) < 0.5;
  STUDIO = {kind: 'photo', frozen: !still, fromMenu, cam: {yaw: 2.4, dist: 7, z: 1.4, lens: 1}, fx: {look: 'none', grain: false, vig: true, box: false, tilt: false},
    lights: !!S.lightsOn, brake: false, steer: 0, view: VIEW, drag: null};
  if (still) { S.gear = 0; S.hand = true; S.v = 0; }
  for (const k in KEYS) KEYS[k] = false;
  THR_HOLD = null; CLU_HOLD = null;
  if (document.pointerLockElement) document.exitPointerLock();
  document.body.classList.add('studio');
  photoPanel();
}
function studioPhotoOff() {
  const R = STUDIO; if (!R || R.kind !== 'photo') return;
  STUDIO = null; VIEW = R.view; camS = null;
  document.body.classList.remove('studio');
  $('studioUi').hidden = true;
  if (R.steerSet) S.steer = 0;
  log(R.fromMenu ? 'Drive somewhere good and press {k:photo} for photo mode again.' : 'Back to the drive.', 'ok');
}
function photoPanel(note) {
  const R = STUDIO, fx = R.fx, b = (id, on, label) => `<button type="button" data-ph="${id}" class="${on ? 'on' : ''}">${label}</button>`;
  const looks = [['none', 'Natural'], ['vivid', 'Vivid'], ['warm', 'Warm'], ['cool', 'Cool'], ['film', 'Faded film'], ['sepia', 'Sepia'], ['bw', 'Black and white'], ['noir', 'Noir']];
  $('studioUi').innerHTML = `<div class="lbl">Photo mode</div>
    <div class="ph-row">${b('lights', S.lightsOn, 'Headlights')}${b('engine', S.engineOn, 'Engine running')}${b('brake', R.brake, 'Brake lights')}</div>
    <div class="ph-row"><span>Wheels</span>${b('steerL', R.steer < 0, 'Left')}${b('steer0', !R.steer, 'Straight')}${b('steerR', R.steer > 0, 'Right')}</div>
    <div class="ph-row"><span>Time</span>${['morning', 'day', 'evening', 'night'].map(t => b('tod-' + t, S.tod === t, t[0].toUpperCase() + t.slice(1))).join('')}</div>
    <div class="ph-row"><span>Weather</span>${b('wx-dry', !S.rain, 'Dry')}${b('wx-rain', S.rain && !S.snow, 'Rain')}${b('wx-snow', S.rain && S.snow, 'Snow')}</div>
    <div class="ph-row"><span>Look</span><select data-ph="look">${looks.map(([v, l]) => `<option value="${v}"${v === fx.look ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="ph-row">${b('vig', fx.vig, 'Vignette')}${b('grain', fx.grain, 'Grain')}${b('tilt', fx.tilt, 'Tilt-shift')}${b('box', fx.box, 'Wide frame')}</div>
    <div class="ph-row"><span>Lens</span><input type="range" data-ph="lens" min="0.5" max="3" step="0.05" value="${R.cam.lens}"></div>
    <div class="ph-row">${b('snap', false, 'Snap photo (Enter)')}${b('done', false, 'Done (Esc)')}</div>
    <p class="ph-help">Drag on the picture or use A / D to move round the car, W / S or the wheel to come closer, R / F for height. H hides this panel.</p>
    ${note ? `<p class="ph-note">${note}</p>` : ''}`;
  $('studioUi').hidden = false;
}
$('studioUi').addEventListener('click', e => {
  const b = e.target.closest('button[data-ph]'), R = STUDIO; if (!b || !R || R.kind !== 'photo') return;
  const k = b.dataset.ph;
  if (k === 'snap') return photoSnap(b);
  if (k === 'done') return studioPhotoOff();
  if (k === 'lights') { S.lightsOn = !S.lightsOn; if (CFG.body === 'celica') S.popOn = S.lightsOn; sfx('switch'); }
  if (k === 'engine') { if (S.engineOn) Object.assign(S, {engineOn: false, rpm: 0}); else if (!CFG.horse) Object.assign(S, {engineOn: true, rpm: CFG.idle || 800, gear: 0, hand: true}); }
  if (k === 'brake') R.brake = !R.brake;
  if (k.startsWith('steer')) { R.steer = k === 'steerL' ? -1 : k === 'steerR' ? 1 : 0; R.steerSet = true; }
  if (k.startsWith('tod-')) { S.tod = k.slice(4); S.todMix = null; }
  if (k.startsWith('wx-')) { const w = k.slice(3); S.rain = w === 'dry' ? 0 : 1; S.snow = w === 'snow'; }
  if (['vig', 'grain', 'tilt', 'box'].includes(k)) R.fx[k] = !R.fx[k];
  photoPanel();
});
$('studioUi').addEventListener('input', e => {
  const R = STUDIO; if (!R || R.kind !== 'photo') return;
  if (e.target.dataset.ph === 'look') R.fx.look = e.target.value;
  if (e.target.dataset.ph === 'lens') R.cam.lens = Number(e.target.value);
});
// Dragging on the picture moves the camera round the car (sideways) and up and down; the wheel comes closer
cv.addEventListener('pointerdown', e => { if (STUDIO && STUDIO.kind === 'photo') { STUDIO.drag = {x: e.clientX, y: e.clientY}; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => {
  const R = STUDIO; if (!R || R.kind !== 'photo' || !R.drag) return;
  R.cam.yaw -= (e.clientX - R.drag.x) * 0.008; R.cam.z = clamp(R.cam.z + (e.clientY - R.drag.y) * 0.02, 0.15, 30);
  R.drag = {x: e.clientX, y: e.clientY};
});
cv.addEventListener('pointerup', () => { if (STUDIO) STUDIO.drag = null; });
cv.addEventListener('wheel', e => { if (STUDIO && STUDIO.kind === 'photo') { e.preventDefault(); STUDIO.cam.dist = clamp(STUDIO.cam.dist * Math.exp(e.deltaY * 0.0015), 2.2, 60); } }, {passive: false});
// The orbiting camera, held above the ground and looking at the middle of the car
function photoCam(dt) {
  const R = STUDIO, c = R.cam, held = c => KEYS[c] || false, sp = dt * 1.2;
  if (held('KeyA')) c.yaw += sp; if (held('KeyD')) c.yaw -= sp;
  if (held('KeyW')) c.dist = Math.max(2.2, c.dist * (1 - dt * 0.9)); if (held('KeyS')) c.dist = Math.min(60, c.dist * (1 + dt * 0.9));
  if (held('KeyR')) c.z = Math.min(30, c.z + dt * 1.5); if (held('KeyF')) c.z = Math.max(0.15, c.z - dt * 1.5);
  const a = S.h + c.yaw, gz = S.sb ? S.sb.oz : elev(S.x, S.y);
  CAMX = S.x + Math.cos(a) * c.dist; CAMY = S.y + Math.sin(a) * c.dist;
  CAMZ = Math.max(gz + c.z, elev(CAMX, CAMY) + 0.12); CAMYAW = Math.atan2(S.y - CAMY, S.x - CAMX);
  F = VH * 0.9 * c.lens;
  HOR = VH * 0.5 + Math.atan((gz + 0.65 - CAMZ) / c.dist) * F;
  VIEW = 'chase';
  return true;
}
// One frame of photo mode: a car that was standing still keeps idling (exhaust, lights, the idle shake), held on its
// brake with no keys; one caught on the move stays frozen where it was
function photoStep(dt) {
  const R = STUDIO;
  if (!R.frozen) {
    const keys = {}; for (const k in KEYS) { keys[k] = KEYS[k]; KEYS[k] = false; }
    S.hand = true; if (S.gear && S.engineOn) S.gear = 0;
    const n = Math.max(1, Math.ceil(dt / (1 / 120)));
    for (let i = 0; i < n; i++) physics(dt / n);
    for (const k in keys) KEYS[k] = keys[k];
    S.v = 0; wheelStep(dt);
  }
  if (R.steerSet) { S.steer = R.steer * 0.45; S.swA = S.steer * STEER_RATIO; }
  S.brake = R.brake ? 1 : 0;
}
// The looks and lens effects, laid over the finished picture (in photo mode live, so you see what you will get)
let PH_TMP = null, PH_GRAIN = null;
const PH_LOOKS = {none: '', vivid: 'saturate(1.45) contrast(1.08)', warm: 'sepia(0.25) saturate(1.2) brightness(1.04)', cool: 'saturate(0.85) hue-rotate(-12deg) brightness(1.02) contrast(1.05)',
  film: 'sepia(0.18) saturate(0.75) contrast(0.88) brightness(1.08)', sepia: 'sepia(0.9) contrast(1.05)', bw: 'grayscale(1) contrast(1.12)', noir: 'grayscale(1) contrast(1.6) brightness(0.9)'};
function studioPost() {
  const R = STUDIO, W = cv.width, H = cv.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const fx = R.kind === 'photo' ? R.fx : {look: 'none', vig: true, box: true, grain: false, tilt: false};
  const tmp = () => { if (!PH_TMP) PH_TMP = document.createElement('canvas'); if (PH_TMP.width !== W || PH_TMP.height !== H) { PH_TMP.width = W; PH_TMP.height = H; } return PH_TMP; };
  if (fx.tilt) {   // tilt-shift: a blurred copy laid over the top and bottom, the middle band left sharp
    const t = tmp(), c = t.getContext('2d');
    c.globalCompositeOperation = 'copy'; c.filter = `blur(${Math.round(H / 140)}px)`; c.drawImage(cv, 0, 0); c.filter = 'none';
    c.globalCompositeOperation = 'destination-in';
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.36, 'rgba(0,0,0,0)'); gr.addColorStop(0.64, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
    c.fillStyle = gr; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    ctx.drawImage(t, 0, 0);
  }
  if (fx.look !== 'none' && PH_LOOKS[fx.look]) {
    const t = tmp(), c = t.getContext('2d');
    c.globalCompositeOperation = 'copy'; c.filter = PH_LOOKS[fx.look]; c.drawImage(cv, 0, 0); c.filter = 'none'; c.globalCompositeOperation = 'source-over';
    ctx.globalCompositeOperation = 'copy'; ctx.drawImage(t, 0, 0); ctx.globalCompositeOperation = 'source-over';
  }
  if (fx.vig) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.58);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (fx.grain) {
    if (!PH_GRAIN) {
      PH_GRAIN = document.createElement('canvas'); PH_GRAIN.width = PH_GRAIN.height = 256;
      const c = PH_GRAIN.getContext('2d'), im = c.createImageData(256, 256);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 90; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 40; }
      c.putImageData(im, 0, 0);
    }
    const ox = Math.floor(Math.random() * 256), oy = Math.floor(Math.random() * 256);
    ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(PH_GRAIN, 'repeat');
    ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, W, H); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
  }
  if (fx.box) {   // letterbox to 2.39 : 1
    const bh = Math.max(0, (H - W / 2.39) / 2); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  }
  if (R.kind === 'replay') studioTitles(W, H);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
// The replay's title card at the start (car, driver, track) and the lap times at the end, inside the letterbox
function studioTitles(W, H) {
  const R = STUDIO, g = R.g, u = H / 900, fade = (a, b, t) => clamp(Math.min((t - a) / 0.8, (b - t) / 0.8), 0, 1);
  const card = (alpha, big, small, y) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f4efe2';
    ctx.font = `700 ${Math.round(54 * u)}px "Barlow Condensed", Impact, sans-serif`; ctx.fillText(big, W * 0.06, y);
    ctx.font = `${Math.round(20 * u)}px "IBM Plex Mono", monospace`; ctx.fillStyle = '#d9a420';
    small.forEach((s, i) => ctx.fillText(s, W * 0.06, y + (34 + i * 28) * u));
    ctx.globalAlpha = 1;
  };
  card(fade(-2.3, 2.5, R.t), carLabel(g.car), [`${MAP_NAMES[g.map] || g.map} · ${g.laps} ${g.laps === 1 ? 'lap' : 'laps'}`, g.driver ? `Driven by ${g.driver}` : modsText(g.car, g.mods)], H * 0.68);
  if (R.t > g.time) {
    const laps = (g.lapTimes || []).map((t, k) => `Lap ${k + 1}   ${fmtRun(t)}`);
    card(fade(g.time, R.end + 1, R.t), fmtRun(g.time), laps.length > 1 ? laps.slice(0, 5) : [`${MAP_NAMES[g.map] || g.map}`], H * 0.42);
  }
  if (R.spd < 0.8) {   // slow motion: a small mark in the corner
    ctx.globalAlpha = clamp((0.8 - R.spd) / 0.3, 0, 1) * 0.85; ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.font = `${Math.round(16 * u)}px "IBM Plex Mono", monospace`; ctx.fillText(`SLOW MOTION  ${R.spd.toFixed(1)}x`, W * 0.95, H - Math.max(0, (H - W / 2.39) / 2) - 18 * u); ctx.globalAlpha = 1;
  }
  if (R.clips && R.t < 6 && R.t > -2.5) {   // highlights: say so under the title card
    ctx.globalAlpha = clamp(Math.min((R.t + 2.3) / 0.8, (6 - R.t) / 0.8), 0, 1) * 0.85; ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.font = `${Math.round(16 * u)}px "IBM Plex Mono", monospace`; ctx.fillText('HIGHLIGHTS', W * 0.95, H - Math.max(0, (H - W / 2.39) / 2) - 18 * u); ctx.globalAlpha = 1;
  }
  if (R.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(R.fade / 0.45, 0, 1)})`; ctx.fillRect(0, 0, W, H); }   // the cut between highlight clips
  if (R.rec) { ctx.fillStyle = '#c4161c'; ctx.beginPath(); ctx.arc(W - 30 * u, 30 * u, 8 * u, 0, Math.PI * 2); ctx.fill(); }   // (a red dot while recording; it is in the video too, small)
}
// Snap: the picture as it is now, effects and all, saved as a PNG
function photoSnap(btn) {
  draw(0); if (PIXEL()) pixelPass(); studioPost();
  cv.toBlob(b => { if (b) offerBlob(`pickup-trial-photo-${CFG.body}-${Date.now().toString(36)}.png`, b, btn, 'Photo saved'); }, 'image/png');
  sfx('switch');
}

// ---- The frame and the keys
function studioFrame(dt) {
  const R = STUDIO;
  if (R.kind === 'replay') studioReplayStep(dt);
  else if (R.kind === 'photo') photoStep(dt);
  if (!STUDIO) return;   // (the replay just ended)
  draw(dt); if (PIXEL()) pixelPass(); studioPost();
  updateAudio();
}
window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT' && e.target.type !== 'range' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) return;
  const R = STUDIO;
  if (!R) {   // P in a drive: photo mode
    if (e.code === bindOf('photo') && !e.repeat && !SHOWCASE && !PAUSED && !GW.on && !WK.on && $('overlay').hidden && $('garage').hidden && $('career').hidden && $('title').hidden && $('studio').hidden) {
      e.preventDefault(); e.stopImmediatePropagation(); studioPhotoOn(false);
    }
    return;
  }
  if (R.kind === 'menu') return;
  if (R.kind === 'replay') {
    if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); studioReplayEnd(); return; }
    e.stopImmediatePropagation(); return;   // (no driving keys reach the car during a replay)
  }
  if (R.kind === 'photo') {
    if (e.code === 'Escape' || e.code === 'Backquote' || e.code === bindOf('photo')) { e.preventDefault(); e.stopImmediatePropagation(); studioPhotoOff(); return; }
    if (e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); photoSnap(null); return; }
    if (['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyR', 'KeyF'].includes(e.code)) KEYS[e.code] = true;
    if (e.code === 'KeyH') { $('studioUi').hidden = !$('studioUi').hidden; e.stopImmediatePropagation(); return; }   // (the panel out of the way while framing)
    if (e.code === 'KeyL') { S.lightsOn = !S.lightsOn; if (CFG.body === 'celica') S.popOn = S.lightsOn; photoPanel(); }
    e.stopImmediatePropagation();
  }
}, true);
window.addEventListener('keyup', e => { if (STUDIO && STUDIO.kind === 'photo') { KEYS[e.code] = false; e.stopImmediatePropagation(); } }, true);
