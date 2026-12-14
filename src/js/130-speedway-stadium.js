/* ---------- the speedway's stadium ---------- */
// Generated once from a fixed seed: one long main grandstand with a roof down the front straight, then sections of
// varying length, depth and height round the rest (taller along the back straight, lower in the turns), each with its
// own seat color and fascia, gaps between them for the entrance tunnels, a crowd scattered over the seats, light towers
// in some gaps, and a scoreboard pylon in the infield. Each section is split into 20 m chunks for the depth sort.
let STADIUM = null;
function buildStadium() {
  const rnd = seeded(2024), seats = ['#2a4f8c', '#b5271f', '#d9a420', '#3c6e47', '#6b6e73', '#1f6f8b', '#7a2f6b'];
  const fascias = ['#e8e6e0', '#1d2a44', '#b3121b', '#d8d4c8'], crowd = ['#e8e4da', '#c4302b', '#2f6fb3', '#f0c040', '#1b1b1b', '#5fc46a', '#d98a3a', '#9b59b6'];
  const sections = [], towers = [];
  const add = (s0, s1, depth, h, roof) => {
    const sec = {s0, s1, depth, h, roof, seat: seats[Math.floor(rnd() * seats.length)], fascia: fascias[Math.floor(rnd() * fascias.length)], crowd: [], tunnels: []};
    const n = Math.min(900, Math.round((s1 - s0) * depth / 4));
    for (let k = 0; k < n; k++) sec.crowd.push([s0 + rnd() * (s1 - s0), 0.06 + rnd() * 0.9, crowd[Math.floor(rnd() * crowd.length)]]);
    for (let a = s0 + 10 + rnd() * 10; a < s1 - 8; a += 22 + rnd() * 14) sec.tunnels.push(a);   // entrance tunnels up through the seats
    sections.push(sec);
  };
  add(40, 360, 34, 19, true);   // the main grandstand down the front straight
  towers.push(20, 380);
  for (let s = 380; s < OVAL_L + 20;) {
    const back = s > 400 + Math.PI * 100 + 30 && s < 800 + Math.PI * 100 - 30;   // the back straight
    const len = 30 + rnd() * 45, depth = back ? 22 + rnd() * 8 : 14 + rnd() * 8, h = back ? 11 + rnd() * 4 : 7 + rnd() * 4;
    const s1 = Math.min(s + len, OVAL_L + 30);
    if (s1 - s > 15) add(s, s1, depth, h, false);
    const gap = rnd() < 0.15 ? 14 + rnd() * 6 : 0.6;   // nearly continuous, with now and then a gap for a light tower
    if (gap > 10) towers.push(s1 + gap / 2);
    s = s1 + gap;
  }
  if (OVAL_GATE) {   // the open world's gate: no stands over the cut, and no light tower beside it
    const sg = ovalS(OVG.x, 260), g0 = sg - OVG.half - 1.5, g1 = sg + OVG.half + 1.5;
    for (const sec of sections.splice(0)) {
      if (sec.s1 <= g0 || sec.s0 >= g1) { sections.push(sec); continue; }
      for (const [a, b] of [[sec.s0, g0], [g1, sec.s1]]) if (b - a > 8) sections.push(Object.assign({}, sec, {s0: a, s1: b, crowd: sec.crowd.filter(q => q[0] >= a && q[0] < b), tunnels: sec.tunnels.filter(t => t > a + 3 && t < b - 3)}));
    }
    for (let i = towers.length - 1; i >= 0; i--) if (Math.abs(towers[i] - sg) < OVG.half + 12) towers.splice(i, 1);
  }
  const chunks = [];
  for (const sec of sections) for (let a = sec.s0; a < sec.s1 - 0.5; a += 20) chunks.push({sec, a, b: Math.min(sec.s1, a + 20), first: a === sec.s0, last: a + 20 >= sec.s1});
  return {sections, chunks, towers, gate: OVAL_GATE};
}
const stadium = () => (STADIUM && STADIUM.gate === OVAL_GATE) ? STADIUM : (STADIUM = buildStadium());
// How far out the stands reach at arc length s (their back wall), or the outer wall where there is no stand
function ovalBack(s) {
  s = ((s % OVAL_L) + OVAL_L) % OVAL_L;
  for (const sec of stadium().sections) if ((s >= sec.s0 && s < sec.s1) || (s + OVAL_L >= sec.s0 && s + OVAL_L < sec.s1)) return OV_STAND + sec.depth;
  return OV_OUTER;
}
// The outer wall in pieces of about 6 m, leaving the gate open in the open world
function ovalWallPieces() {
  const out = [], sg = ovalS(OVG.x, 260), g0 = sg - OVG.half, g1 = sg + OVG.half;
  for (let s = 0; s < OVAL_L; s += 6) {
    const e = Math.min(s + 6, OVAL_L);
    if (!OVAL_GATE || e <= g0 || s >= g1) out.push([s, e]);
    else { if (s < g0) out.push([s, g0]); if (e > g1) out.push([g1, e]); }
  }
  return out;
}
// The gate's cut: its two concrete retaining walls, each face toward the road, from the road up to the stadium's level
// (a meter over it beside the outer wall) or the ground behind, in 6 m pieces; each(x, y, pts, lit)
function ovalGateWalls(each) {
  if (!OVAL_GATE) return;
  for (const sd of [-1, 1]) for (let o = 7; o < 110; o += 6) {
    const o1 = Math.min(o + 6, 110), x = OVG.x + sd * OVG.half, top = q => q < 13 ? OV_BASE + 1.1 : ovalElev0(x + sd * 2.5, 200 + q) + 0.4;
    const lit = 0.62 + 0.4 * Math.max(0, -sd * SUN_V[0]);
    each(x, 200 + (o + o1) / 2, [[x, 200 + o, ovalGateRoadZ(x, o) - 0.2], [x, 200 + o1, ovalGateRoadZ(x, o1) - 0.2], [x, 200 + o1, top(o1)], [x, 200 + o, top(o)]], lit);
  }
}
const shadeCol = (hex, l) => { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16 & 255) * l) | 0},${Math.min(255, (n >> 8 & 255) * l) | 0},${Math.min(255, (n & 255) * l) | 0})`; };
// A vertical quad on the oval from s0 to s1 at offset o, z0 to z1 above the ground there, lit by how it faces the sun
function ovalWallQuad(s0, s1, o, z0, z1, col, facing) {
  const a = ovalPt(s0, o), b = ovalPt(s1, o), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = ovalO(mx, my);
  const nx = w.nx * facing, ny = w.ny * facing, lit = 0.62 + 0.4 * Math.max(0, nx * SUN_V[0] + ny * SUN_V[1]);
  polyFill([proj(a[0], a[1], z0), proj(b[0], b[1], z0), proj(b[0], b[1], z1), proj(a[0], a[1], z1)], shadeCol(col, lit));
}
function drawWallSeg(s0, s1, outer) {
  if (outer) {
    // The concrete wall, its face toward the track: from the track's edge (lower on the straights' gentler banking) up to
    // a meter above the stadium level, with a blue band along its top; the catch fence stands on it
    const a = ovalPt(s0, OV_OUTER), b = ovalPt(s1, OV_OUTER), top = OV_BASE + 1.1;
    const ea = 2 * OV_TRACK * ovalBank(a[0]), eb = 2 * OV_TRACK * ovalBank(b[0]), w = ovalO((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const lit = 0.62 + 0.4 * Math.max(0, -w.nx * SUN_V[0] - w.ny * SUN_V[1]);
    polyFill([projZ(a[0], a[1], ea), projZ(b[0], b[1], eb), projZ(b[0], b[1], top), projZ(a[0], a[1], top)], shadeCol('#e8e6e0', lit));
    polyFill([projZ(a[0], a[1], top - 0.25), projZ(b[0], b[1], top - 0.25), projZ(b[0], b[1], top - 0.05), projZ(a[0], a[1], top - 0.05)], shadeCol('#1d4f9c', lit));
    polyFill([projZ(a[0], a[1], top), projZ(b[0], b[1], top), projZ(b[0], b[1], top + 3.5), projZ(a[0], a[1], top + 3.5)], 'rgba(200,206,214,0.22)');
    const p0 = projZ(a[0], a[1], top), p1 = projZ(a[0], a[1], top + 3.5), r0 = projZ(a[0], a[1], top + 3.5), r1 = projZ(b[0], b[1], top + 3.5);
    ctx.strokeStyle = '#9a9da2';
    if (p0 && p1) { ctx.lineWidth = Math.max(1, 0.06 * F / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    if (r0 && r1) { ctx.lineWidth = Math.max(1, 0.05 * F / r0[2]); ctx.beginPath(); ctx.moveTo(r0[0], r0[1]); ctx.lineTo(r1[0], r1[1]); ctx.stroke(); }   // the top rail
  } else {
    ovalWallQuad(s0, s1, OV_INNER, 0, 0.9, '#dedad2', 1);
    ovalWallQuad(s0, s1, OV_INNER + 0.02, 0.7, 0.86, '#b5271f', 1);   // a red band on the inner wall
  }
}
function drawStandChunk(ch, d) {
  const sec = ch.sec, o0 = OV_STAND, o1 = OV_STAND + sec.depth, f = 2.2, h = sec.h;
  const steps = Math.max(1, Math.round((ch.b - ch.a) / 7)), ds = (ch.b - ch.a) / steps;
  const pt = (s, o, z) => { const q = ovalPt(s, o); return projZ(q[0], q[1], OV_BASE + z); };   // on the level stadium base
  const outside = ovalO(CAMX, CAMY).o > o1;   // the back wall only shows from outside the stadium
  const seat = (s, t) => pt(s, o0 + sec.depth * t, f + (h - f) * t);
  for (let k = 0; k < steps; k++) {
    const s0 = ch.a + k * ds, s1 = s0 + ds;
    if (outside) seamFill([pt(s0, o1, 0), pt(s1, o1, 0), pt(s1, o1, h), pt(s0, o1, h)], shadeCol('#7d7a74', 0.8));   // the back wall
    seamFill([seat(s0, 0), seat(s1, 0), seat(s1, 1), seat(s0, 1)], shadeCol(sec.seat, 0.9));                       // the seats, rising away
    if (d < 260 && !LOWG()) for (let r = 1; r < 14; r++) {   // the rows: a faint darker line every fourteenth of the way up
      const a = seat(s0, r / 14), b = seat(s1, r / 14);
      if (a && b) { ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    }
  }
  for (const a of sec.tunnels) if (a >= ch.a && a < ch.b) {   // the stair aisles, and a dark tunnel mouth part way up each
    polyFill([seat(a - 0.6, 0), seat(a + 0.6, 0), seat(a + 0.6, 1), seat(a - 0.6, 1)], shadeCol('#b8b4ac', 0.9));
    polyFill([seat(a - 2.2, 0.32), seat(a + 2.2, 0.32), seat(a + 2.2, 0.46), seat(a - 2.2, 0.46)], '#1c1b1a');
  }
  // The crowd: little figures over the seats, a shirt in its color and a head (only near enough to see)
  if (d < (LOWG() ? 110 : 300)) for (const [cs, t, col] of sec.crowd) {
    if (cs < ch.a || cs >= ch.b || sec.tunnels.some(a => Math.abs(cs - a) < 1)) continue;   // nobody sits in the aisles
    const p = pt(cs, o0 + sec.depth * t, f + (h - f) * t + 0.02);
    if (!p) continue;
    const k = F / p[2], w = Math.max(1, 0.32 * k), hh = Math.max(1, 0.4 * k);
    ctx.fillStyle = col; ctx.fillRect(p[0] - w / 2, p[1] - hh, w, hh);
    if (k > 6) { ctx.fillStyle = '#d9b48f'; ctx.beginPath(); ctx.arc(p[0], p[1] - hh - 0.09 * k, 0.09 * k, 0, Math.PI * 2); ctx.fill(); }
  }
  for (let k = 0; k < steps; k++) {   // the fascia along the front, in the section's color
    const s0 = ch.a + k * ds, s1 = s0 + ds;
    seamFill([pt(s0, o0, 0), pt(s1, o0, 0), pt(s1, o0, f), pt(s0, o0, f)], shadeCol(sec.fascia, 0.95));
  }
  // Where a section meets the next one, a thin divider; where it ends at a gap, a concrete end wall
  for (const [s, on, dir] of [[ch.a, ch.first, 1], [ch.b, ch.last, -1]]) if (on) {
    const next = STADIUM.sections.find(o => o !== sec && Math.abs(((dir > 0 ? o.s1 : o.s0) - s + OVAL_L * 1.5) % OVAL_L - OVAL_L / 2) < 2);
    const gap = !next || next.h < h - 1 || next.depth < sec.depth - 2;   // open beside it, or a lower neighbor: its end shows
    if (gap) polyFill([pt(s, o0, 0), pt(s, o0, f), pt(s, o1, h), pt(s, o1, 0)], shadeCol('#a29e96', 0.85));
    else { const a = seat(s, 0), b = seat(s, 1); if (a && b) { ctx.strokeStyle = 'rgba(30,30,30,0.6)'; ctx.lineWidth = Math.max(1, 0.25 * F / a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  }
  if (sec.roof) for (let k = 0; k < steps; k++) {   // the main grandstand's roof, on posts
    const s0 = ch.a + k * ds, s1 = s0 + ds;
    polyFill([pt(s0, o0 + sec.depth * 0.25, h + 5), pt(s1, o0 + sec.depth * 0.25, h + 5), pt(s1, o1 + 2, h + 6.5), pt(s0, o1 + 2, h + 6.5)], '#3a3d42');
    const p0 = pt(s0, o0 + sec.depth * 0.35, f + (h - f) * 0.35), p1 = pt(s0, o0 + sec.depth * 0.35, h + 5.2);
    if (p0 && p1 && k % 2 === 0) { ctx.strokeStyle = '#55585e'; ctx.lineWidth = Math.max(1, 0.3 * F / p0[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
  }
}
function drawLightTower(s) {
  const q = ovalPt(s, OV_STAND + 30), b = projZ(q[0], q[1], OV_BASE), t = projZ(q[0], q[1], OV_BASE + 42);
  if (!b || !t) return;
  ctx.strokeStyle = '#6a6d72'; ctx.lineWidth = Math.max(1, 0.8 * F / b[2]); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); ctx.stroke();
  const k = F / t[2]; ctx.fillStyle = '#2a2c30'; ctx.fillRect(t[0] - 4 * k, t[1] - 2.5 * k, 8 * k, 3 * k);
  ctx.fillStyle = '#fff8dc'; for (let i = 0; i < 4; i++) ctx.fillRect(t[0] - 3.6 * k + i * 1.9 * k, t[1] - 2.1 * k, 1.4 * k, 1 * k);
}
function drawPylon() {
  const q = ovalPt(200, -60), cp = {x: q[0], y: q[1], hx: 1, hy: 0};
  drawBoxNow(cp, -1.5, 1.5, -1, 1, 0, 24, '#22252b', '#2c3038', '#22252b', null);
  const t = proj(q[0], q[1] + 1.05, 22);   // a few lit position bars on its face
  if (t) { const k = F / t[2]; ctx.fillStyle = '#f0c040'; for (let i = 0; i < 6; i++) ctx.fillRect(t[0] - 1.2 * k, t[1] + i * 2.6 * k, 2.4 * k, 1.4 * k); }
}
function addOvalItems(items, dist) {
  stadium();
  for (const [s0, s1] of ovalWallPieces()) { const q = ovalPt((s0 + s1) / 2, OV_OUTER), d = dist(q[0], q[1]); if (d < 420) items.push({d, fn: () => drawWallSeg(s0, s1, true)}); }
  for (let s = 0; s < OVAL_L; s += 6) { const q = ovalPt(s + 3, OV_INNER), d = dist(q[0], q[1]); if (d < 420) items.push({d, fn: () => drawWallSeg(s, s + 6, false)}); }
  ovalGateWalls((x, y, pts, lit) => { const d = dist(x, y); if (d < 420) items.push({d, fn: () => polyFill(pts.map(p => projZ(p[0], p[1], p[2])), shadeCol('#cfcabf', lit))}); });
  for (const ch of STADIUM.chunks) {
    const q = ovalPt((ch.a + ch.b) / 2, OV_STAND + ch.sec.depth * 0.4), d = dist(q[0], q[1]);
    // Always behind the walls, fence and cars (they are always outside the wall): on the curved ends a stand chunk can be
    // nearer the camera than the stretch of wall in front of it, and sorting by distance alone painted it over the wall
    if (d < 900) items.push({d: 1e6 + d, fn: () => drawStandChunk(ch, d)});
  }
  for (const s of STADIUM.towers) { const q = ovalPt(s, OV_STAND + 30), d = dist(q[0], q[1]); if (d < 900) items.push({d: 1e6 + d, fn: () => drawLightTower(s)}); }
  const pq = ovalPt(200, -60), pd = dist(pq[0], pq[1]); if (pd < 900) items.push({d: pd, fn: drawPylon});
}
