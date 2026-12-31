/* ---------- Weather that changes while you drive ---------- */
// The fixed choices (Dry, Rain, Snow) set S.rain to 0 or 1 and nothing here touches them: S.wx is null, and every helper
// below gives back S.rain. With changing weather S.wx is set, and:
//   S.rain       how wet (or snowed on) the ground is, 0 to 1: grip, spray, the dark road and the tire hiss follow it
//   S.wx.fall    how hard it is coming down now: the drops, the haze and the sound of it
//   S.wx.cloud   how closed the sky is: the gray, the sun's shadows, the light
//   S.wx.snow    whether it is snow: what falls, or what lies on the ground
// In the story the seasons (092) decide what a day can bring, and snow lies differently on each kind of road, so there
// S.rain is how much is under your own wheels, and SEA.cover how much lies on the open ground.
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
const wxCover = () => SEA.on ? seaCoverHere() : S.wx && S.wx.snow && !SHOWCASE && !isNightMap() && !isTrailMap() && MAP_KIND !== 'frost' ? S.rain || 0 : 0;
// How much snow is under the wheels (in the story a plowed road is bare in the middle of white fields)
const wxUnder = () => SEA.on ? (wxFlakes() ? S.rain || 0 : 0) : wxCover();
// The ground's darkness, wet and under cloud (the fixed Rain's 0.72 when both are full)
const wxDim = () => S.wx ? 1 - 0.1 * S.wx.cloud - (S.wx.snow ? 0 : 0.18 * (S.rain || 0)) : 1 - 0.28 * (S.rain || 0);
// How much of the sun gets through (its shadows go with the first real cloud)
const wxSun = () => S.wx ? 1 - smooth01(0.1, 0.8, S.wx.cloud) : S.rain ? 0 : 1;
// Traffic and deputies ease off on a slippery road, by the share the racing AI already loses (0.74 in rain, 0.42 in snow).
// Only when the weather changes: with a fixed choice they drive as they always have
const wxHold = () => S.wx ? 1 - (S.wx.snow ? 0.58 : 0.26) * (S.rain || 0) : 1;
const wxSlow = () => Math.sqrt(wxHold());   // (the speed that goes with that grip round the same bend)

// The ground under changing snow, for Classic: white by how much there is, the plowed road only a little
function wxSnowOn(c, sf, k) { if (SEA.on) return seaSnowOn(c, sf); const w = isOffMap() ? (c[1] > c[0] - 5 ? 0.8 : 0.45) : (DET_K[sf] ?? 0.8) > 0.46 ? 1 : 0.08; return mix3(c, [226, 230, 236], w * k); }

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

// ---- The story's days. What a day brings goes by its season (092) and is settled by its number alone:
//   spring   showers, often two short ones, with sun between     summer   clear, and now and then a hard, quick storm
//   fall     long gray rain                                      winter   snow every few days, cold rain at either end
// The first two days of the story are always clear. Rain is over, and the road dry, by midnight. Snow stays: how much lies
// on the open ground and on each kind of road carries over from one day to the next (wxLay)
const WX_DAYS = new Map(), WX_SEED = 1413;   // (the seed: picked so the first year has a fair spread, its first rain in the first week)
let WX_FROM = 0;   // (no snow before this day: an older save's few days of warning, seaGrace in 092)
// A winter's snowfalls, by the day of the winter (0 to 13): the first on its third or fourth day, then one every two to
// four days, and none in the last two, so it has all but gone when spring comes
const wxWinter = year => {
  const rnd = seeded(year * 7907 + WX_SEED), D = {};
  for (let d = 2 + Math.floor(rnd() * 2), n = 0; d <= 11; d += 2 + Math.floor(rnd() * 3), n++) {
    const hold = 110 + rnd() * 170;   // (the first comes by day, so you see it start; later ones may come in the night)
    D[d] = {hold, peak: 0.6 + rnd() * 0.4, t: n && rnd() < 0.45 ? 5 + rnd() * 90 : 380 + rnd() * (620 - hold)};
  }
  return D;
};
function wxPlan(day) {
  const rnd = seeded(day * 48611 + WX_SEED), r = rnd(), F = [], {i: sea, d, year} = seasonOf(day);
  const snow = sea === 3 && day >= WX_FROM ? wxWinter(year)[d] : null;
  if (snow) return {kind: 'snow', F: [{t: snow.t, up: 70, rain: snow.t + 60, grow: 50, hold: snow.hold, ease: 50, part: 80, peak: snow.peak, cover: 1, snow: true}]};
  const [pr, pc] = [[0.42, 0.62], [0.17, 0.27], [0.42, 0.74], [d < 2 || d > 11 ? 0.4 : 0, 0.5]][sea];
  const kind = day <= 2 ? 'clear' : r < pr ? 'rain' : r < pc ? 'cloud' : 'clear';
  if (kind === 'rain' && sea === 1) {   // (a summer storm: an afternoon's, sudden, hard and soon over)
    const t = 740 + rnd() * 250;
    F.push({t, up: 45, rain: t + 38, grow: 14, hold: 25 + rnd() * 40, ease: 22, part: 45, peak: 1, cover: 1, snow: false});
  } else if (kind === 'rain') {
    const long = rnd() < [0.12, 0, 0.55, 0.3][sea], two = !long && rnd() < [0.5, 0, 0.25, 0][sea];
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
  return {kind, F};
}
function wxDay(day) {
  if (WX_DAYS.has(day)) return WX_DAYS.get(day);
  const {kind, F} = wxPlan(day), T = Object.assign(wxTable(F, 1440), {kind, day});
  wxLay(T, day);
  if (WX_DAYS.size > 160) WX_DAYS.clear();
  WX_DAYS.set(day, T);
  return T;
}
// The snow on the ground through a day (0 to 1), from what lay there at midnight: cover on open ground, and on the main
// roads, the town streets and the back roads. The plows go round the main roads all through a storm and have them black
// two or three hours after it; the towns take the rest of the day; a back road stays white into the next day or the one after. The sun takes a little off
// the fields, rain a lot, and the last days of winter the rest
const WX_LAID = ['cover', 'main', 'town', 'back'], WX_PLOW = {main: 110, town: 260, back: 1500};   // (minutes for a plow to clear about two thirds of it)
function wxLay(T, day) {
  const {i: sea, d} = seasonOf(day);
  if (sea !== 3 && !(sea === 0 && d < 4 && day > 56)) return;
  const W = sea === 3 && d === 0 ? null : wxDay(day - 1), at = {}, last = W && W.cover ? W.n - 1 : -1;
  for (const k of WX_LAID) { T[k] = new Float32Array(T.n); at[k] = last < 0 ? 0 : W[k][last]; }
  if (T.kind === 'snow') T.wet.fill(0);   // (wxTable wets the road with whatever falls)
  const thaw = sea === 0 ? 1.6 : d > 11 ? 1.1 : d > 10 ? 0.5 : 0;
  for (let i = 0; i < T.n; i++) {
    const h = i * WX_STEP / 60, f = T.fall[i], snow = f && T.snow[i] ? f : 0, rain = f - snow, sun = h > 8 && h < 17 ? 1 - T.cloud[i] : 0;
    const melt = WX_STEP * (thaw / 1440 + rain / 110 + sun / 3600);
    for (const k of WX_LAID) at[k] = clamp(at[k] + (snow ? snow * WX_STEP / (k === 'cover' ? 170 : 130) : 0) - (k === 'cover' ? melt : melt * 2 + at[k] * WX_STEP / WX_PLOW[k]), 0, 1);
    for (const k of WX_LAID) T[k][i] = at[k];
    // (from here on "snow" is the ground's too: as long as more of it lies on the back roads than there is water)
    if (!snow) T.snow[i] = !rain && at.back > 0.02 && at.back > T.wet[i] ? 1 : 0; else T.wet[i] = 0;
  }
}
// The weather at the story's clock (past midnight, still up, the night belongs to the next day)
const WX_STORY = {fall: 0, cloud: 0, wet: 0, snow: false, cover: 0, main: 0, town: 0, back: 0};
function wxAt(day, m) {
  if (m >= 1440) { day++; m -= 1440; }
  const T = wxDay(day), o = wxRead(T, m, WX_STORY), i = Math.min(T.n - 1, Math.round(m / WX_STEP));
  for (const k of WX_LAID) o[k] = T[k] ? T[k][i] : 0;
  return o;
}
const wxStoryNow = () => wxAt(CAREER.day || 1, s3Clock());

// ---- Onto the drive
// A free drive starting (reset, 270): the story's weather, or the garage's Changing choice; anything else is fixed
function wxBegin() {
  S.wx = null;
  if (STUDIO || LESSON !== null || RACE !== null || EVT !== null) return;
  if (SM3.on && CAREER && CAREER_CAR) { S.wx = {story: true, fall: 0, cloud: 0, snow: false}; S.rain = 0; S.snow = false; }
  else if (wxChanging() && !CAREER_CAR) { S.wx = {plan: wxTestPlan(Math.floor(Math.random() * 1e9)), t: 0, fall: 0, cloud: 0, snow: false}; S.rain = 0; S.snow = false; }
  seaUpdate();
  if (S.wx) wxApply();
}
function wxApply(dt) {
  const W = S.wx;
  if (W.story) {
    if (!CAREER) { S.wx = null; S.rain = 0; return; }
    const N = wxStoryNow(); W.fall = N.fall; W.cloud = N.cloud; W.snow = N.snow;
    // Under your wheels: the water, or the snow left on this road (eased, so driving off a plowed road is not a step)
    const u = N.snow ? seaSnowAt(S.x, S.y) : N.wet;
    S.rain = dt === undefined ? u : S.rain + clamp(u - S.rain, -1.5 * dt, 1.5 * dt);
    if (S.rain < 0.004 && !u) S.rain = 0;
  }
  else { wxRead(W.plan, W.t % W.plan.len, WX_STORY); W.fall = WX_STORY.fall; W.cloud = WX_STORY.cloud; S.rain = WX_STORY.wet; W.snow = WX_STORY.snow || WX_MAP_SNOW(); }
  S.snow = W.snow && S.rain > 0;
}
// Each frame, from frameBody
function wxTick(dt) {
  seaUpdate();   // (the season's look: 092)
  if (!S || STUDIO) return;
  if (S.wxWas) { S.wx = S.wxWas; S.wxWas = null; }   // (a photo was taken in some other weather: back to the real one)
  if (!S.wx) return;
  if (!S.wx.story) { if (PAUSED || S.finished || !$('overlay').hidden) return; S.wx.t += dt; }
  wxApply(dt);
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
  // (snow: every track is plowed and salted before a race, so it grips as it always does, and nobody races on a sled)
  if (wxStoryNow().snow) return isOffMap(b.map) || b.map === 'trail' || wxStoryNow().cover < 0.1 ? b : Object.assign({}, b, {plowed: 1, wx0: b});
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
const wxCold = day => seasonOf(day).i === 3;
function wxDaySay(day) {
  const T = wxDay(day), at = () => wxSpells(T).map(q => `${wxHour(q[0])} to ${wxHour(q[1])}`).join(' and ');
  if (T.kind === 'snow') return `Snow, ${at()}`;
  if (T.kind === 'rain') return `${seasonOf(day).i === 1 ? 'Storm' : 'Rain'}, ${at()}`;
  return T.kind === 'cloud' ? 'Cloudy, dry' : wxCold(day) ? 'Clear, cold' : 'Clear';
}
// The day's number and time in the story, allowing for a night that runs past midnight
const wxNowDay = () => s3Clock() >= 1440 ? [CAREER.day + 1, s3Clock() - 1440] : [CAREER.day, s3Clock()];
// What to say about today from now on ('' when there is nothing to say)
function wxTodaySay() {
  const [day, m] = wxNowDay(), T = wxDay(day), q = wxSpells(T).find(s => s[1] > m), sn = T.kind === 'snow', N = wxStoryNow(), L = [];
  if (q) L.push(m >= q[0] ? `It's ${sn ? 'snowing' : 'raining'} until about ${wxHour(q[1])}.` : `${sn ? 'Snow' : seasonOf(day).i === 1 ? 'A storm' : 'Rain'} from about ${wxHour(q[0])}.`);
  if (N.snow) { const r = seaRoadSay(N); if (r) L.push(r); } else if (N.wet > 0.15 && !(q && m >= q[0])) L.push('The roads are still wet.');
  if (!q && wxDay(day + 1).kind === 'snow') L.push('Snow is on the way tomorrow.');
  return L.join(' ');
}
// The forecast on the computer's desktop: the season, today and the next three days, and what winter asks of your tires
function wxForecast() {
  const D = [0, 1, 2, 3].map(k => CAREER.day + k), tip = seaTireTip();
  return `<div class="pc-wx"><b>Forecast</b><span class="wx-sea"><i>Time of year</i>${seasonSay(CAREER.day)}</span>${D.map((d, k) => { const T = wxDay(d); return `<span class="wx-${T.kind}"><i>${k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : 'Day ' + d}</i>${wxDaySay(d)}</span>`; }).join('')}${tip ? `<span class="wx-tip">${tip}</span>` : ''}</div>`;
}
// The pause screen's word for it
const wxWord = () => {
  if (!S.wx) return S.rain ? snowing() ? 'Snow' : 'Rain' : '';
  return S.wx.fall > 0.03 ? S.wx.snow ? 'Snow' : S.wx.fall < 0.3 ? 'Drizzle' : 'Rain' : S.wx.story && SEA.cover > 0.1 ? S.rain > 0.12 ? 'Snow on the road' : 'Snow on the ground' : S.rain > 0.05 ? S.wx.snow ? 'Snow on the ground' : 'Wet road' : S.wx.cloud > 0.4 ? 'Cloudy' : '';
};
