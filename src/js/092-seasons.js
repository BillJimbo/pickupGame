/* ---------- The seasons (the story only) ---------- */
// Four seasons of 14 story days each: day 1 is the first of spring, day 15 of summer, 29 of fall, 43 of winter, and round
// again on day 57. Everything is worked out from the day's number, so there is nothing to save and a reload changes
// nothing (091 does the same for the weather, and asks seasonOf what a day can bring).
//
// The names players see are made up (2026-12-31, the user: "make up new names for the seasons that resemble a combination of
// the current ones"): each is its old name running into the next one's. The code and its comments keep the plain words.
//
// SEA is the season as it is now. Outside the story SEA.on is false and nothing here is ever asked: the Test Track, timed
// runs, ghosts, the daily challenge, lessons and online play look and drive as they always have.
//   the look    grass, fields, leaf floor and trees by the day (seaLook): baked into the ground's tiles and the trees'
//               meshes like any other color, so it costs a frame nothing. It eases over the first days of each season and
//               the trees turn, drop and come into leaf one by one. SEA.key changes when they must be baked again
//   the snow    how much lies on open ground and on each kind of road (091's wxLay): laid over by the shaders (160, 220)
//   the light   sunrise and sunset move (seaHour, SEA_SUN), and the winter sun stays low
const SEASON_DAYS = 14, SEASONS = ['Sprummer', 'Sumfall', 'Fallinter', 'Wintring'], SEA_YEAR = SEASON_DAYS * 4;
// Which season a story day is in: i 0 to 3, d its day of the season (0 to 13), year from 0
const seasonOf = day => { const n = Math.max(0, day - 1), k = n % SEA_YEAR; return {i: Math.floor(k / SEASON_DAYS), d: k % SEASON_DAYS, year: Math.floor(n / SEA_YEAR)}; };
const seasonSay = day => { const q = seasonOf(day); return `${SEASONS[q.i]}, until ${s3Date(day - q.d + SEASON_DAYS - 1)}`; };
// The story's date, mm/dd/yy (the user's wish, in place of "Day 12"). The save still counts days (CAREER.day); a year is 56 of
// them, so the month is the season, 01 to 04, and its days run 01 to 14. Day 1 is 01/01/26: the dealer's new cars are 2026s.
// s3Today is the date now: past midnight it is already the next one, though the story's day runs on until 6 am or bed.
const S3_YEAR1 = 2026;
const s3Date = day => { const q = seasonOf(day); return [q.i + 1, q.d + 1, (S3_YEAR1 + q.year) % 100].map(n => String(n).padStart(2, '0')).join('/'); };
const s3Today = () => s3Date(wxNowDay()[0]);
const seasonName = () => SM3.on && CAREER ? SEASONS[seasonOf(wxNowDay()[0]).i] : '';

const SEA = {on: false, key: '', day: 0, w: [0, 1, 0, 0], turn: 0, leaf: 1, bloom: 0, grass: [1, 1, 1], fields: null, plains: null, floor: null,
  cover: 0, main: 0, town: 0, back: 0, hold: null};   // (hold: {day, clock} while a race replay is watched: that day's season)
// The grass, as a share of the green it has always been (74, 106, 48), spring to winter: fresh, a little sunburned, tawny, and asleep (straw and brown)
const SEA_GRASS = [[1.2, 1.3, 1.06], [1.1, 1.0, 0.94], [1.5, 1.06, 1.16], [1.62, 1.03, 1.52]];
// The farm's six kinds of field (360's FIELD_RGB is the summer), the dry plains and the forest floor's leaves (110)
const SEA_FIELDS = [
  [[122, 146, 70], [92, 142, 58], [116, 90, 62], [112, 146, 66], [104, 150, 62], [126, 98, 68]],
  null,
  [[190, 160, 104], [170, 154, 84], [116, 90, 62], [196, 164, 88], [150, 134, 76], [146, 114, 76]],
  [[150, 136, 100], [126, 116, 78], [108, 86, 64], [142, 130, 96], [116, 112, 74], [116, 96, 74]]];
const SEA_PLAINS = [[136, 158, 86], [158, 160, 96], [176, 156, 92], [160, 144, 104]];
const SEA_FLOOR = [[[96, 92, 50], [84, 98, 46], [92, 80, 50], [78, 104, 48], [104, 92, 52]], [[76, 100, 46], [84, 108, 48], [82, 88, 46], [70, 96, 44], [92, 102, 52]], null, [[112, 88, 62], [124, 98, 66], [96, 76, 56], [104, 94, 70], [116, 84, 58]]];
const SEA_LEAVES = [[63, 107, 52], [76, 125, 60], [88, 124, 66], [70, 112, 46], [58, 98, 50]];
const SEA_TURNED = [[204, 104, 36], [178, 56, 32], [218, 164, 46], [150, 72, 36], [206, 132, 42], [188, 84, 30], [196, 150, 50], [122, 92, 44]];
const SEA_BLOSSOM = [[238, 196, 208], [244, 232, 232], [226, 168, 190]];

// The look of a day. A new season comes in over its first four days (the first spring is there already)
const SEA_LOOKS = new Map();
function seaLook(day) {
  let L = SEA_LOOKS.get(day); if (L) return L;
  const {i, d, year} = seasonOf(day), first = i === 0 && year === 0, t = first ? 1 : smooth01(0, 1, (d + 1) / 5), w = [0, 0, 0, 0];
  w[i] = t; w[(i + 3) % 4] += 1 - t;
  const mix = A => [0, 1, 2].map(c => A.reduce((a, q, k) => a + q[c] * w[k], 0));
  L = {w, turn: i === 2 ? smooth01(-1, 7, d) : i === 3 ? 1 : 0,   // how far the leaves have turned
    leaf: i === 2 ? 1 - 0.9 * smooth01(7, 14, d) : i === 3 ? 0.08 : i === 0 && !first ? smooth01(-1.5, 5, d) : 1,   // the share of trees still (or already) in leaf
    bloom: i === 0 ? (first ? 1 : smooth01(0, 4, d)) * (1 - smooth01(8, 13, d)) : 0,
    grass: mix(SEA_GRASS), plains: mix(SEA_PLAINS),
    fields: FIELD_RGB.map((s, k) => mix(SEA_FIELDS.map(F => (F ? F[k] : s)))), floor: LEAF_FLOOR.map((s, k) => mix(SEA_FLOOR.map(F => (F ? F[k] : s))))};
  L.key = [...w, L.turn, L.leaf, L.bloom].map(v => Math.round(v * 50)).join(',');   // (the middle of a season is one look: nothing to bake again)
  if (SEA_LOOKS.size > 60) SEA_LOOKS.clear();
  SEA_LOOKS.set(day, L);
  return L;
}
// Every frame, and as a drive starts. A race keeps its cleared track for as long as it lasts (S.wx is only set in a free drive)
function seaUpdate() {
  const H = SEA.hold;
  if (SHOWCASE || !(H || (SM3.on && CAREER))) { if (SEA.on) { SEA.on = false; SEA.key = ''; SEA.cover = SEA.main = SEA.town = SEA.back = 0; } return; }
  seaGrace(H ? H.from || 0 : CAREER.wx0 > 1 ? CAREER.wx0 + 3 : 0);
  const [day, m] = H ? [H.day, H.clock] : wxNowDay(), N = wxAt(day, m);
  if (!SEA.on || SEA.day !== day) { Object.assign(SEA, seaLook(day)); SEA.day = day; SEA.on = true; }
  SEA.cover = S && S.wxWas ? 0 : N.cover;   // (none in a photo that has been given other weather)
  const free = !!(S && S.wx && S.wx.story);
  SEA.main = free ? N.main : 0; SEA.town = free ? N.town : 0; SEA.back = free ? N.back : 0;
}
// The first day with snow for a save from before there were seasons
function seaGrace(d) { if (d !== WX_FROM) { WX_FROM = d; WX_DAYS.clear(); } }

// ---- The ground
const seaCoverHere = () => isNightMap() || isTrailMap() || MAP_KIND === 'frost' ? 0 : SEA.cover;   // (as wxCover: Frostbite Ridge has its own snow)
// Green ground into the season's: how green it is decides how much, so roads, paint, rock and earth stay as they are
function seaTint(c) {
  const k = smooth01(8, 26, c[1] - c[2]) * smooth01(2, 16, c[1] - c[0]);
  if (!k) return c;
  const G = SEA.grass;
  return [c[0] * (1 + (G[0] - 1) * k), c[1] * (1 + (G[1] - 1) * k), c[2] * (1 + (G[2] - 1) * k)];
}
// How the snow lies: 0 a main road (the Beltway, the roads between the towns, every paved track's own road), 1 a back
// road (up into the mountains, the woods, the badlands and the farms). The towns' streets are a kind of their own
const SEA_LOWLAND = new Set(['ring', 'willow', 'suburb', 'city', 'lot', 'plot', 'airfield', 'strip', 'short', 'night', 'oval', 'drift']);
const SEA_WILD = new Set(['pass', 'rally', 'forest', 'notch', 'coast', 'trail', 'mx', 'coyote', 'cedar', 'frost', 'bayou', 'dunes', 'dirt']);
function seaLinkBack(li) {
  const Lk = WORLD.links[li]; if (!Lk || Lk.closed) return 0;
  if (Lk.back === undefined) { const low = e => e.link ? e.link.every(k => SEA_LOWLAND.has(k)) : SEA_LOWLAND.has(e.r); Lk.back = low(Lk.a) && low(Lk.b) ? 0 : 1; }
  return Lk.back;
}
const seaKindBack = kind => SEA_WILD.has(kind) ? 1 : 0;
// How much snow is on the ground at a spot in the open world (0 to 1)
function seaSnowAt(x, y) {
  if (MAP_KIND !== 'world' || !WORLD) return SEA.main;
  return seaSnowOf(surfaceAt(x, y));
}
// ... from the surface just asked for (360's WS and linkPaint keep what they found)
function seaSnowOf(sf) {
  if (WS.conn) return !sf || sf >= 30 ? SEA.cover : LP_LINK.i < 0 ? SEA.town : sf === 19 ? Math.max(SEA.cover * 0.8, SEA.back) : seaLinkBack(LP_LINK.i) ? SEA.back : SEA.main;
  if (!WS.sf || !WS.R) return SEA.cover;
  const k = WS.R.kind;
  return k === 'willow' || k === 'suburb' || k === 'city' || k === 'night' ? (DET_K[WS.sf] > 0.6 ? SEA.cover : SEA.town) : seaKindBack(k) ? SEA.back : SEA.main;
}
// Classic's ground under snow (the shader's own version is in 160)
const SEA_WHITE = [226, 230, 236];
function seaSnowOn(c, sf) {
  const road = (DET_K[sf] ?? 0.8) <= 0.46, dirt = sf === 6 || sf === 7;
  let k = MAP_KIND === 'world' ? seaSnowOf(sf) : isOffMap() ? SEA.cover * (c[1] > c[0] - 5 ? 0.8 : 0.45) : road || dirt ? 0 : SEA.cover;
  if (road) { k *= 0.85; const d = 1 - 0.2 * Math.min(1, SEA.cover * 2) * (1 - k); c = [c[0] * d, c[1] * d, c[2] * d]; }
  return k ? mix3(c, SEA_WHITE, road ? k * 0.8 : Math.min(1, k * 1.25)) : c;   // (a snowed-over road stays a little grayer than the land, so it can be followed)
}

// ---- The trees. Each one turns, drops its leaves and comes out again in its own time (seaDice: three dice of its own)
const seaDice = (t, k) => { const h = Math.sin(t.cx * 12.9898 + t.cy * 78.233 + k * 37.719) * 43758.5453; return h - Math.floor(h); };
const seaMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// A tree's crown today: its color, or null when it is bare
function seaTree(t) {
  if (t.sea === SEA.key) return t.seaRgb;
  t.sea = SEA.key;
  if (t.evergreen && t.kind !== 'pine') return (t.seaRgb = t.rgb);   // (the coast's salal)
  if (t.kind === 'pine') return (t.seaRgb = seaMix(t.rgb, [44, 66, 54], 0.45 * SEA.w[3]));
  const a = seaDice(t, 1), b = seaDice(t, 2), c = seaDice(t, 3);
  if (a > SEA.leaf) return (t.seaRgb = null);
  const own = t.autumn || t.peak;   // (the fall woods' trees carry their fall colors: green for the rest of the year)
  let rgb = own ? SEA_LEAVES[Math.floor(b * SEA_LEAVES.length)] : t.rgb;
  if (SEA.w[0]) rgb = seaMix(rgb, [132, 168, 72], 0.42 * SEA.w[0]);   // young leaves
  if (SEA.bloom && !own && !t.mossy && c < 0.34) rgb = seaMix(rgb, SEA_BLOSSOM[Math.floor(b * 3)], 0.9 * smooth01(0, 0.5, SEA.bloom - c));
  if (SEA.turn) rgb = seaMix(rgb, own ? t.rgb : SEA_TURNED[Math.floor(b * SEA_TURNED.length)], smooth01(0, 0.45, SEA.turn * 1.45 - c));
  if (SEA.w[3] > 0.3) rgb = seaMix(rgb, [116, 82, 52], 0.7);   // (the few that hang on, brown)
  return (t.seaRgb = rgb);
}
// A bare broadleaf: the trunk carried up, limbs out of it and twigs out of each. leg(x0, y0, z0, x1, y1, z1, r0, r1) draws one
function seaBranches(t, base, near, leg) {
  const z0 = base + t.trunk, H = t.h - t.trunk, n = near ? 6 : 4;
  leg(t.cx, t.cy, z0, t.cx, t.cy, base + t.h * 0.93, t.tr * 0.75, 0.03);
  for (let k = 0; k < n; k++) {
    const a = t.rot + k * 2.4, f = k / n, zs = z0 + H * (0.02 + 0.52 * f), L = t.r * (0.95 - 0.4 * f), ca = Math.cos(a), sa = Math.sin(a), up = H * (0.3 + 0.1 * seaDice(t, k + 4));
    const x1 = t.cx + ca * L, y1 = t.cy + sa * L, z1 = Math.min(base + t.h * 0.97, zs + up);
    leg(t.cx, t.cy, zs, x1, y1, z1, t.tr * (0.5 - 0.2 * f), 0.03);
    if (!near) continue;
    for (const s of [-1, 1]) {
      const m = 0.45 + 0.15 * s, b = a + s * 0.75, l = t.r * 0.5;
      const x = t.cx + ca * L * m, y = t.cy + sa * L * m, z = zs + (z1 - zs) * m;
      leg(x, y, z, x + Math.cos(b) * l, y + Math.sin(b) * l, z + up * 0.62, t.tr * 0.2, 0.02);
    }
  }
}

// ---- The light. The clock's hour as the hour it would look like on the day the story's light was first drawn for (up at
// 5:45, down at 19:15): long summer evenings, and dark by six in the winter
const SEA_SUN = [[5.75, 19.25, 0.9], [5.4, 20, 1.02], [6.35, 18.4, 0.72], [7.1, 17.4, 0.5]];   // (sunrise, sunset, how high at noon in radians)
const SEA_SKYS = {rise: 5.75, set: 19.25, top: 0.9, day: -1};
function seaSun() {
  const day = SEA.hold ? SEA.hold.day : CAREER ? CAREER.day : 1;
  if (SEA_SKYS.day !== day) { const w = seaLook(day).w, m = k => w.reduce((a, v, i) => a + v * SEA_SUN[i][k], 0); Object.assign(SEA_SKYS, {day, rise: m(0), set: m(1), top: m(2)}); }
  return SEA_SKYS;
}
function seaHour(h) {
  const q = seaSun(), lin = (a, b, c, d) => c + (h - a) / (b - a) * (d - c);
  return h < q.rise ? lin(0, q.rise, 0, 5.75) : h < 12.5 ? lin(q.rise, 12.5, 5.75, 12.5) : h < q.set ? lin(12.5, q.set, 12.5, 19.25) : lin(q.set, 24, 19.25, 24);
}
// The other way: the clock's hour when it looks like h (for "until dark")
function seaClockOf(h) { let a = 12.5, b = 24; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (seaHour(m) < h) a = m; else b = m; } return a; }
// By day the sky takes the season too: pale and low in winter, a softer blue in fall. The fall woods' own sky is for the fall
const seaSky = k => !SEA.on ? k : k === 'autumn' && SEA.w[2] >= 0.5 ? k : k === 'day' || k === 'autumn' ? (SEA.w[3] >= 0.5 ? 'winter' : SEA.w[2] >= 0.5 ? 'fallday' : 'day') : k;

// The air on a story morning, C: what an engine left standing cools to (080). Summer is the figure it always was
const seaAir = () => SEA.w[0] * 13 + SEA.w[1] * 20 + SEA.w[2] * 11 + SEA.w[3] * -3;

// ---- In words
// How the roads are, with snow about
function seaRoadSay(N) {
  if (N.main > 0.15) return 'Every road has snow on it.';
  if (N.town > 0.15) return 'The main roads are plowed. The towns and the back roads still have snow.';
  if (N.back > 0.15) return 'The main roads and the towns are plowed. The back roads still have snow.';
  return '';
}
// The next day with snow, from today on, within n days (0: none)
function seaNextSnow(n) { for (let k = 0; k <= n; k++) if (wxDay(CAREER.day + k).kind === 'snow') return CAREER.day + k; return 0; }
// Four-wheeled cars you own without winter tires
const seaBareCars = () => CAREER.cars.filter(c => { const r = rosterOf(c); return r && !isBike(r.body) && !isAtc(r.body) && !CARS[r.body].horse && !tierOf((c.parts || {}).winter); });
// Under the forecast, from the last days of fall until the last snow: winter tires, before they are needed
function seaTireTip() {
  const {i, d} = seasonOf(CAREER.day), n = seaNextSnow(6);
  if (!(i === 2 && d >= 9 || i === 3) || !n || !seaBareCars().length) return '';
  return `Snow is expected ${n === CAREER.day ? 'today' : n === CAREER.day + 1 ? 'tomorrow' : 'on ' + s3Date(n)}. Ordinary tires keep about a third of their grip on it, winter tires over half (${fmt$(PART_TIERS.winter.tiers[1].price)}, at Bill's Garage or CrankCase Parts on this computer).`;
}
