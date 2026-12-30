/* ---------- Weather that changes while you drive ---------- */
// The fixed choices (Dry, Rain, Snow) set S.rain to 0 or 1 and nothing here touches them: S.wx is null, and every helper
// below gives back S.rain. With changing weather S.wx is set, and:
//   S.rain       how wet (or snowed on) the ground is, 0 to 1: grip, spray, the dark road and the tire hiss follow it
//   S.wx.fall    how hard it is coming down now: the drops, the haze and the sound of it
//   S.wx.cloud   how closed the sky is: the gray, the sun's shadows, the light
//   S.wx.snow    whether this front brings snow (Test Track only; always on the mountain pass)
// Everything is worked out ahead as a table (wxTable) and read by time, so the same day always has the same weather, however
// often you reload, wait or sleep. Story days are seeded by their number; a Test Track drive gets a new sky each time.
let TT_WXC = false;   // the garage's Changing choice
const WX_STEP = 2;    // seconds (or story minutes, which pass at the same pace) between a table's entries
const WX_MAP_SNOW = () => MAP_KIND === 'pass' || MAP_KIND === 'passR' || MAP_KIND === 'frost';
const wxFall = () => S.wx ? S.wx.fall : S.rain || 0;
const wxCloud = () => S.wx ? S.wx.cloud : S.rain || 0;
// Is what falls (or fell last) snow? snowing() (090) is about the ground, this is about the sky
const wxFlakes = () => S.wx ? S.wx.snow : snowing();
// The fixed Snow's white ground is baked into the map; changing snow is laid over the picture instead, by how much there is
const snowGround = () => !S.wx && snowing();
const wxCover = () => S.wx && S.wx.snow && !SHOWCASE && !isNightMap() && !isTrailMap() && MAP_KIND !== 'frost' ? S.rain || 0 : 0;
// The ground's darkness, wet and under cloud (the fixed Rain's 0.72 when both are full)
const wxDim = () => S.wx ? 1 - 0.1 * S.wx.cloud - (S.wx.snow ? 0 : 0.18 * (S.rain || 0)) : 1 - 0.28 * (S.rain || 0);
// How much of the sun gets through (its shadows go with the first real cloud)
const wxSun = () => S.wx ? 1 - smooth01(0.1, 0.8, S.wx.cloud) : S.rain ? 0 : 1;
// Traffic and deputies ease off on a slippery road, by the share the racing AI already loses (0.74 in rain, 0.42 in snow).
// Only when the weather changes: with a fixed choice they drive as they always have
const wxHold = () => S.wx ? 1 - (S.wx.snow ? 0.58 : 0.26) * (S.rain || 0) : 1;
const wxSlow = () => Math.sqrt(wxHold());   // (the speed that goes with that grip round the same bend)

// The ground under changing snow, for Classic: white by how much there is, the plowed road only a little
function wxSnowOn(c, sf, k) { const w = isOffMap() ? (c[1] > c[0] - 5 ? 0.8 : 0.45) : (DET_K[sf] ?? 0.8) > 0.46 ? 1 : 0.08; return mix3(c, [226, 230, 236], w * k); }

// ---- The table
// A front: {t the clouds start, up how long they take to close in, rain it starts to fall (0: it never does), grow until
// it is at its hardest, hold, ease until it stops, part until the sky is clear, peak how hard, cover how thick, snow}
const wxRamp = (t, a, b) => b > a ? smooth01(a, b, t) : t >= a ? 1 : 0;
const wxEnd = f => (f.rain ? f.rain + f.grow + f.hold + f.ease : f.t + f.up + f.hold) + f.part;
function wxTable(fronts, len) {
  const n = Math.ceil(len / WX_STEP) + 1, T = {n, len, fall: new Float32Array(n), cloud: new Float32Array(n), wet: new Float32Array(n), snow: new Uint8Array(n), fronts};
  let w = 0, snow = 0;
  for (let i = 0; i < n; i++) {
    const t = i * WX_STEP;
    let fall = 0, cloud = 0;
    for (const f of fronts) {
      if (t < f.t || t > wxEnd(f)) continue;
      const over = f.rain ? f.rain + f.grow + f.hold + f.ease * 0.5 : f.t + f.up + f.hold;
      cloud = Math.max(cloud, f.cover * wxRamp(t, f.t, f.t + f.up) * (1 - wxRamp(t, over, wxEnd(f))));
      if (f.rain) {
        const s = f.rain + f.grow + f.hold, r = f.peak * wxRamp(t, f.rain, f.rain + f.grow) * (1 - wxRamp(t, s, s + f.ease));
        if (r > fall) fall = r;
      }
      if (f.rain && w === 0) snow = f.snow ? 1 : 0;   // (rain or snow is settled before the first drop)
    }
    if (fall < 0.01) fall = 0;
    // The road: wet through in a minute and a half of proper rain, dry again two or three minutes after it, slower while it is gray
    if (fall > 0) w += (1 - w) * (1 - Math.exp(-WX_STEP * (0.25 + fall) / 38));
    if (fall < 0.15) w -= WX_STEP / 150 * (1 - 0.5 * cloud) * (1 - fall / 0.15);
    w = clamp(w, 0, 1); if (w < 0.004 && !fall) w = 0; if (w > 0.996) w = 1;
    T.fall[i] = fall; T.cloud[i] = cloud; T.wet[i] = w; T.snow[i] = snow;
  }
  return T;
}
function wxRead(T, t, o) {
  const x = clamp(t / WX_STEP, 0, T.n - 1.001), i = Math.floor(x), k = x - i, L = a => a[i] + (a[i + 1] - a[i]) * k;
  o.fall = L(T.fall); o.cloud = L(T.cloud); o.wet = L(T.wet); o.snow = !!T.snow[i];
  return o;
}

// ---- The Test Track's: dry to begin with, then a front every few minutes for an hour, and round again
function wxTestPlan(seed) {
  const rnd = seeded(seed), F = [];
  let t = 45 + rnd() * 25;
  for (let k = 0; k < 8; k++) {
    const up = 70 + rnd() * 30, f = {t, up, rain: t + up * 0.8, grow: 55 + rnd() * 35, hold: 70 + rnd() * 110, ease: 45 + rnd() * 30, part: 60 + rnd() * 30, peak: 0.6 + rnd() * 0.4, cover: 1, snow: k > 0 && rnd() < 0.3};
    F.push(f);
    t = wxEnd(f) + 200 + rnd() * 90;   // (time for the road to dry, and some driving on it)
  }
  return wxTable(F, t);
}

// ---- The story's days: about three in ten see rain, a few more are gray, the rest are clear. Never snow. The first two
// days are always clear. All of it is over, and dry, by midnight, so each day stands on its own
const WX_DAYS = new Map(), WX_SEED = 144;   // (the seed: picked so the first month has a fair spread, its first rain on day 4)
function wxDay(day) {
  if (WX_DAYS.has(day)) return WX_DAYS.get(day);
  const rnd = seeded(day * 48611 + WX_SEED), r = rnd(), F = [];
  let kind = day <= 2 ? 'clear' : r < 0.3 ? 'rain' : r < 0.52 ? 'cloud' : 'clear';
  if (kind === 'rain') {
    const long = rnd() < 0.3, two = !long && rnd() < 0.3;
    let t = 365 + rnd() * (long ? 380 : two ? 200 : 560);
    for (let k = 0; k < (two ? 2 : 1); k++) {
      const up = 75 + rnd() * 40, f = {t, up, rain: t + up * 0.85, grow: 55 + rnd() * 35, hold: long ? 150 + rnd() * 130 : 45 + rnd() * 75, ease: 40 + rnd() * 30, part: 70 + rnd() * 50, peak: 0.45 + rnd() * 0.55, cover: 1, snow: false};
      F.push(f); t = wxEnd(f) + 80 + rnd() * 140;
    }
  } else if (kind === 'cloud') {
    const up = 60 + rnd() * 90;
    F.push({t: 365 + rnd() * 240, up, rain: 0, hold: 150 + rnd() * 330, part: 90 + rnd() * 60, cover: 0.55 + rnd() * 0.3, snow: false});
  }
  // (all dry again by midnight: a second shower that would not be is left out, a late rain comes earlier)
  if (F.length > 1 && wxEnd(F[1]) > 1260) F.pop();
  const late = F.length ? wxEnd(F[F.length - 1]) - 1260 : 0;
  if (late > 0) for (const f of F) { f.t -= late; if (f.rain) f.rain -= late; }
  const T = Object.assign(wxTable(F, 1440), {kind, day});
  if (WX_DAYS.size > 40) WX_DAYS.clear();
  WX_DAYS.set(day, T);
  return T;
}
// The weather at the story's clock (past midnight it is still the same day, and clear by then)
const WX_STORY = {fall: 0, cloud: 0, wet: 0, snow: false};
const wxStoryNow = () => wxRead(wxDay(CAREER.day || 1), s3Clock(), WX_STORY);

// ---- Onto the drive
// A free drive starting (reset, 270): the story's weather, or the garage's Changing choice; anything else is fixed
function wxBegin() {
  S.wx = null;
  if (STUDIO || LESSON !== null || RACE !== null || EVT !== null) return;
  if (SM3.on && CAREER && CAREER_CAR) { S.wx = {story: true, fall: 0, cloud: 0, snow: false}; S.rain = 0; S.snow = false; }
  else if (wxChanging() && !CAREER_CAR) { S.wx = {plan: wxTestPlan(Math.floor(Math.random() * 1e9)), t: 0, fall: 0, cloud: 0, snow: false}; S.rain = 0; S.snow = false; }
  if (S.wx) wxApply();
}
function wxApply() {
  const W = S.wx;
  if (W.story) { if (!CAREER) { S.wx = null; S.rain = 0; return; } wxRead(wxDay(CAREER.day || 1), s3Clock(), WX_STORY); W.fall = WX_STORY.fall; W.cloud = WX_STORY.cloud; S.rain = WX_STORY.wet; W.snow = false; }
  else { wxRead(W.plan, W.t % W.plan.len, WX_STORY); W.fall = WX_STORY.fall; W.cloud = WX_STORY.cloud; S.rain = WX_STORY.wet; W.snow = WX_STORY.snow || WX_MAP_SNOW(); }
  S.snow = W.snow && S.rain > 0;
}
// Each frame, from frameBody
function wxTick(dt) {
  if (!S || STUDIO) return;
  if (S.wxWas) { S.wx = S.wxWas; S.wxWas = null; }   // (a photo was taken in some other weather: back to the real one)
  if (!S.wx) return;
  if (!S.wx.story) { if (PAUSED || S.finished || !$('overlay').hidden) return; S.wx.t += dt; }
  wxApply();
}
// Changing weather is for free drives by yourself: a timed run, a race, a ghost, a drift battle and an online room keep one
// set weather, the same for everyone from start to finish
const wxCanChange = () => TT_MODE === 'free' && !MP && !(NET && NET.status === 'on');
const wxChanging = () => TT_WXC && wxCanChange();
// Rain on the roof while you are in a garage (070)
const wxRoof = () => GW.on && SM3.on && CAREER ? 0.4 * wxStoryNow().fall : 0;
// A story race with a field on a paved track is run in the rain if it is raining when you line up: the same for everyone, from
// start to finish, as in the Wet Weather Cup. (Not the drag strip, dirt, rally stages, drifting or the mountains.)
function wxRace(e) {
  const b = e.wx0 || e;
  if (b.rain || b.stage || b.drift || (b.series && b.series.solo) || b.map === 'strip' || b.map === 'pass' || b.map === 'passR' || isDirtMap(b.map) || isOffMap(b.map)) return b;
  return wxStoryNow().fall > 0.2 ? Object.assign({}, b, {rain: 1, wx0: b}) : b;
}

// ---- In words
// The hint under the garage's weather buttons
const WX_HINT = 'Starts dry. Clouds build over a minute or two, then rain (now and then snow), and it clears again. The road gets wet slowly and dries slowly.';
const wxHour = m => s3TimeText(Math.round(m / 30) * 30).replace(':00', '');
// When it rains on a story day: [[from, to], ...] in minutes
function wxSpells(T) {
  const L = []; let a = -1;
  for (let i = 0; i < T.n; i++) { const on = T.fall[i] > 0.12; if (on && a < 0) a = i; if (!on && a >= 0) { L.push([a * WX_STEP, i * WX_STEP]); a = -1; } }
  return L;
}
function wxDaySay(day) {
  const T = wxDay(day);
  if (T.kind === 'rain') return `Rain, ${wxSpells(T).map(q => `${wxHour(q[0])} to ${wxHour(q[1])}`).join(' and ')}`;
  return T.kind === 'cloud' ? 'Cloudy, dry' : 'Clear';
}
// What to say about today from now on ('' when there is nothing to say)
function wxTodaySay() {
  const T = wxDay(CAREER.day), m = s3Clock(), q = wxSpells(T).find(s => s[1] > m);
  if (q) return m >= q[0] ? `It's raining until about ${wxHour(q[1])}.` : `Rain from about ${wxHour(q[0])}.`;
  return wxStoryNow().wet > 0.15 ? 'The roads are still wet.' : '';
}
// The forecast on the computer's desktop: today and the next three days
function wxForecast() {
  const D = [0, 1, 2, 3].map(k => CAREER.day + k);
  return `<div class="pc-wx"><b>Forecast</b>${D.map((d, k) => { const T = wxDay(d); return `<span class="wx-${T.kind}"><i>${k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : 'Day ' + d}</i>${wxDaySay(d)}</span>`; }).join('')}</div>`;
}
// The pause screen's word for it
const wxWord = () => {
  if (!S.wx) return S.rain ? snowing() ? 'Snow' : 'Rain' : '';
  return S.wx.fall > 0.03 ? S.wx.snow ? 'Snow' : S.wx.fall < 0.3 ? 'Drizzle' : 'Rain' : S.rain > 0.05 ? S.wx.snow ? 'Snow on the ground' : 'Wet road' : S.wx.cloud > 0.4 ? 'Cloudy' : '';
};
