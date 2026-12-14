/* ---------- the airfield ---------- */
// The airfield map as a real airfield, laid out round the course (which runs on its runway and taxiways): the main
// runway along the start straight (concrete, edge lines, centerline dashes, threshold stripes and touchdown bars at both
// ends, edge lights and an approach-light line off the west end), asphalt taxiways with yellow center and edge lines
// where the course turns off it, a concrete apron where the course crosses in front of three hangars, a terminal and
// its apron with an airliner, a control tower, light planes parked in front of the hangars, a windsock, and mown grass.
const AIRF = {
  rw: {x0: -150, x1: 950, hw: 22.5},
  taxi: [[[770, 0], [778, 60], [780, 110], [740, 162]], [[740, 166], [620, 170], [420, 170]], [[420, 170], [360, 210]], [[42, 200], [18, 160], [14, 100], [18, 50], [45, 8]]],
  aprons: [{x0: 40, x1: 360, y0: 195, y1: 322}, {x0: -185, x1: -25, y0: 60, y1: 192}],
  hangars: [100, 200, 300], hy: 352,
  planes: [[70, 292, 0.3], [112, 296, -0.2], [154, 292, 0.15], [196, 296, -0.3], [238, 292, 0.2], [280, 296, -0.1], [322, 292, 0.25]],
  bounds: [-330, -150, 1090, 450]
};
function taxiDist(x, y) {
  let d = 1e9;
  for (const L of AIRF.taxi) for (let i = 0; i < L.length - 1; i++) d = Math.min(d, segDist(x, y, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1]));
  return d;
}
// Codes: 12 runway concrete, 13 apron concrete, 14/15 mown grass stripes, 16 taxiway asphalt, 17 taxiway yellow, 3 white paint
function airfieldSurface(x, y) {
  const R = AIRF.rw, ay = Math.abs(y);
  if (x >= R.x0 && x <= R.x1 && ay <= R.hw) {
    if (ay >= R.hw - 1) return 3;                                                       // edge lines
    if ((x < R.x0 + 30 || x > R.x1 - 30) && x > R.x0 + 6 && x < R.x1 - 6 && ay < R.hw - 3 && Math.floor((ay + 0.6) / 2.4) % 2 === 0) return 3;   // threshold "piano keys"
    if (((x > R.x0 + 160 && x < R.x0 + 190) || (x < R.x1 - 160 && x > R.x1 - 190)) && ay > 7 && ay < 11) return 3;   // touchdown bars
    if (ay < 0.45 && (x - R.x0) % 50 < 30) return 3;                                   // centerline dashes
    return 12;
  }
  for (const A of AIRF.aprons) if (x >= A.x0 && x <= A.x1 && y >= A.y0 && y <= A.y1) {
    if (y > 270 && y < 271 && x > A.x0 + 10 && x < A.x1 - 10 && A.y0 > 100) return 17;   // the stand line in front of the hangars
    return 13;
  }
  const td = taxiDist(x, y);
  if (td < 11.5) return td < 0.3 || (td > 10.6 && td < 11) ? 17 : 16;
  return Math.floor((x + y * 0.2 + 2000) / 18) % 2 ? 14 : 15;
}
const airfieldPaved = (x, y) => { const v = airfieldSurface(x, y); return v !== 14 && v !== 15; };
// A small high-wing plane, white with a colored stripe, at x, y facing heading h
function drawLightPlane(x, y, h, col) {
  const cp = {x, y, hx: Math.cos(h), hy: Math.sin(h)};
  queued(() => {
    QFIRST = true; for (const [u, v] of [[1.6, 0], [-0.6, -1.1], [-0.6, 1.1]]) drawBox(cp, u - 0.18, u + 0.18, v - 0.1, v + 0.1, 0, 0.45, '#161413', '#161413', '#161413', null); QFIRST = false;
    drawBox(cp, -3.4, 3.4, -0.55, 0.55, 0.45, 1.75, '#f0eee8', '#fbfaf6', '#d8d4cc', null);          // fuselage
    drawBox(cp, -3.4, 3.4, -0.57, 0.57, 0.95, 1.12, col, col, col, null);                            // the stripe
    drawBox(cp, 0.6, 2.0, -0.5, 0.5, 1.3, 1.85, '#2a3a48', '#2a3a48', '#2a3a48', null);               // cabin windows
    drawBox(cp, 0.4, 1.9, -5.4, 5.4, 1.88, 2.0, '#f4f2ec', '#ffffff', '#dad6ce', null);               // the high wing
    drawBox(cp, -3.5, -2.7, -0.07, 0.07, 1.4, 2.9, '#f0eee8', '#ffffff', col, null);                  // fin
    drawBox(cp, -3.6, -2.8, -1.7, 1.7, 1.45, 1.55, '#f0eee8', '#ffffff', '#d8d4cc', null);            // tailplane
    drawBox(cp, 3.4, 3.7, -0.35, 0.35, 0.85, 1.35, '#2b2b2b', '#2b2b2b', '#2b2b2b', null);            // the nose and prop
  });
}
// An airliner parked at the terminal: a long white fuselage with a blue tail, swept wings, two engines
function drawAirliner(x, y, h) {
  const cp = {x, y, hx: Math.cos(h), hy: Math.sin(h)}, W = '#eef0f2', WT = '#ffffff', WS = '#cfd4d8', B = '#1f4e8c';
  queued(() => {
    QFIRST = true; for (const [u, v] of [[14, 0], [-1, -3], [-1, 3]]) drawBox(cp, u - 0.6, u + 0.6, v - 0.5, v + 0.5, 0, 1.8, '#1b1b1b', '#1b1b1b', '#1b1b1b', null); QFIRST = false;
    drawBox(cp, -16, 16, -1.9, 1.9, 1.8, 5.6, W, WT, WS, null);                                       // fuselage
    drawBox(cp, 16, 18.5, -1.5, 1.5, 2.2, 5.0, W, WT, WS, null);                                      // the nose
    drawBox(cp, 15.5, 17.2, -1.55, 1.55, 4.1, 4.7, '#1d2a36', '#1d2a36', '#1d2a36', null);             // cockpit windows
    drawBox(cp, -16, 16, -1.93, 1.93, 3.9, 4.25, '#2a3a48', '#2a3a48', '#2a3a48', null);               // the cabin window line
    drawBox(cp, -3, 5, -9, 9, 2.3, 2.8, W, WT, WS, null); drawBox(cp, -6, 1, -17, -9, 2.4, 2.75, W, WT, WS, null); drawBox(cp, -6, 1, 9, 17, 2.4, 2.75, W, WT, WS, null);   // swept wings
    for (const v of [-6.5, 6.5]) drawBox(cp, 1.5, 6.5, v - 1.2, v + 1.2, 0.9, 3.0, '#d8dce0', '#e8ecef', '#2a2d31', null);   // engines
    drawBox(cp, -18, -14.5, -0.25, 0.25, 5.6, 12, B, B, B, null); drawBox(cp, -16, -13, -0.3, 0.3, 5.6, 8.5, B, B, B, null);   // the tail fin
    drawBox(cp, -18, -15, -6, 6, 5.5, 6.0, W, WT, WS, null);                                          // tailplane
  });
}
// A hangar: corrugated walls, an arched roof in three steps, big sliding doors facing the apron, one of them open
function drawHangar(cx) {
  const cp = {x: cx, y: AIRF.hy, hx: 1, hy: 0};
  queued(() => {
    drawBox(cp, -42, 42, -27, 27, 0, 11, '#9aa0a6', '#a8aeb4', '#8a9096', null);
    drawBox(cp, -40, 40, -25, 25, 11, 13.5, '#7d838a', '#8c939a', '#6d7379', null);
    drawBox(cp, -40, 40, -18, 18, 13.5, 15.2, '#7d838a', '#8c939a', '#6d7379', null);
    drawBox(cp, -40, 40, -9, 9, 15.2, 16.2, '#7d838a', '#8c939a', '#6d7379', null);
    drawBox(cp, -38, -12, -27.4, -27.05, 0, 9.5, '#5f6870', '#5f6870', '#5f6870', null);              // doors
    drawBox(cp, 12, 38, -27.4, -27.05, 0, 9.5, '#5f6870', '#5f6870', '#5f6870', null);
    drawBox(cp, -11.5, 11.5, -27.3, -27.02, 0, 9.5, '#16181b', '#16181b', '#16181b', null);           // the open one: dark inside
    drawBox(cp, -40, 40, -27.5, -27.1, 9.9, 10.6, '#b5271f', '#b5271f', '#b5271f', null);              // a red band over the doors
  });
}
function drawControlTower() {
  const cp = {x: 398, y: 296, hx: 1, hy: 0};
  queued(() => {
    drawBox(cp, -2.5, 2.5, -2.5, 2.5, 0, 20, '#d8d4cc', '#e4e0d8', '#c4c0b8', null);
    drawBox(cp, -5, 5, -5, 5, 20, 20.6, '#4a4e54', '#5a5e64', '#4a4e54', null);
    drawBox(cp, -4.6, 4.6, -4.6, 4.6, 20.6, 24.2, '#24394a', '#2e4558', '#24394a', null);             // the glass cab
    drawBox(cp, -5.2, 5.2, -5.2, 5.2, 24.2, 24.9, '#3a3e44', '#4a4e54', '#3a3e44', null);
    drawBox(cp, -0.1, 0.1, -0.1, 0.1, 24.9, 30, '#888', '#999', '#888', null);                        // antenna
  });
}
function drawTerminal() {
  const cp = {x: -105, y: 212, hx: 1, hy: 0};
  queued(() => {
    drawBox(cp, -80, 80, -16, 16, 0, 10, '#d8d4cc', '#e2ded6', '#c6c2ba', null);
    drawBox(cp, -78, 78, -16.25, -15.95, 3, 7.5, '#33506a', '#33506a', '#33506a', null);             // the glass band facing the apron
    drawBox(cp, -80, 80, -16, 16, 10, 10.8, '#b8b4ac', '#c4c0b8', '#a8a49c', null);
  });
}
function drawWindsock() {
  if (GLC.rec) {   // on the graphics chip: the pole, and the sock's bands streaming east
    const z = elev(520, -62);
    glcPoly([[519.94, -62, z], [520.06, -62, z], [520.06, -62, z + 6], [519.94, -62, z + 6]], '#d8d8d8');
    glcPoly([[520, -62.06, z], [520, -61.94, z], [520, -61.94, z + 6], [520, -62.06, z + 6]], '#d8d8d8');
    for (let i = 0; i < 4; i++) {
      const x0 = 520 + i * 0.9, x1 = x0 + 0.9, z0 = z + 5.8 - i * 0.08, z1 = z0 - 0.08, h0 = 0.45 * (1 - i * 0.15), h1 = 0.4 * (1 - i * 0.15), col = i % 2 ? '#f2f2f2' : '#ef6a1f';
      glcPoly([[x0, -62, z0 - h0], [x1, -62, z1 - h1], [x1, -62, z1 + h1], [x0, -62, z0 + h0]], col);
    }
    return;
  }
  const b = proj(520, -62, 0), t = proj(520, -62, 6);
  if (!b || !t) return;
  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = Math.max(1, 0.12 * F / b[2]); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); ctx.stroke();
  for (let i = 0; i < 4; i++) {   // the sock, streaming east in bands of orange and white
    const a = proj(520 + i * 0.9, -62, 5.8 - i * 0.08), c = proj(520 + (i + 1) * 0.9, -62, 5.8 - (i + 1) * 0.08);
    if (!a || !c) return;
    const k = F / a[2];
    ctx.fillStyle = i % 2 ? '#f2f2f2' : '#ef6a1f'; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 0.45 * k * (1 - i * 0.15)); ctx.lineTo(c[0], c[1] - 0.4 * k * (1 - i * 0.15)); ctx.lineTo(c[0], c[1] + 0.4 * k * (1 - i * 0.15)); ctx.lineTo(a[0], a[1] + 0.45 * k * (1 - i * 0.15)); ctx.fill();
  }
}
// Traffic cones along both edges of the course, so its line across the wide runway and aprons is clear: one every 12 m,
// every 5 m where the course bends. A car that runs into one knocks it flying; it lies where it lands until the next
// drive (setMap clears them).
let AIRF_CONES = null;
function buildCones() {
  const L = ROUTE_LEN, out = [];
  const head = u => { const a = pointAt(((u % L) + L) % L); return Math.atan2(a.dy, a.dx); };
  for (let u = 0; u < L;) {
    const bend = Math.abs(wrapA(head(u + 10) - head(u - 10)));
    for (const side of [-1, 1]) { const q = roadside(u, side * (CFG.RW + 0.7)); out.push({x: q.x, y: q.y, down: false, a: 0}); }
    u += bend > 0.12 ? 5 : 12;
  }
  return out;
}
function drawCone(c, d) {
  if (GLC.rec) return glcCone(c, d);
  const b = proj(c.x, c.y, 0); if (!b) return;
  const k = F / b[2];
  if (c.down) {   // knocked over: lying on its side
    const ex = Math.cos(c.a) * 0.36 * k, ey = Math.sin(c.a) * 0.1 * k;
    ctx.fillStyle = '#e8571c'; ctx.beginPath(); ctx.moveTo(b[0] - ex, b[1] - ey - 0.08 * k); ctx.lineTo(b[0] + ex, b[1] + ey - 0.03 * k); ctx.lineTo(b[0] - ex, b[1] - ey + 0.08 * k); ctx.fill();
    return;
  }
  const t = proj(c.x, c.y, 0.7); if (!t) return;
  const w = 0.17 * k, bw = 0.22 * k, h = b[1] - t[1];
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(b[0] - bw, b[1] - 0.04 * k, bw * 2, 0.04 * k + 1);                      // the square base
  ctx.fillStyle = '#ee5a1d'; ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(b[0] + w, b[1] - 0.04 * k); ctx.lineTo(b[0] - w, b[1] - 0.04 * k); ctx.fill();
  if (k > 6) { ctx.fillStyle = '#f2f0ea'; ctx.beginPath(); ctx.moveTo(t[0] - w * 0.35, t[1] + h * 0.35); ctx.lineTo(t[0] + w * 0.35, t[1] + h * 0.35); ctx.lineTo(t[0] + w * 0.55, t[1] + h * 0.55); ctx.lineTo(t[0] - w * 0.55, t[1] + h * 0.55); ctx.fill(); }   // a reflective band
}
function addAirfieldItems(items, dist) {
  const R = AIRF.rw;
  if (!AIRF_CONES) AIRF_CONES = buildCones();
  const far = LOWG() ? 110 : 220, cfx = Math.cos(CAMYAW), cfy = Math.sin(CAMYAW);
  for (const c of AIRF_CONES) {
    // Hit by the car (not while flying over): knocked over and thrown ahead of it
    if (!c.down && (S.hz || 0) < 0.4 && Math.abs(S.v) > 2 && Math.hypot(c.x - S.x, c.y - S.y) < 1.3) {
      c.down = true; c.a = S.h + (Math.random() - 0.5) * 1.5; const fl = Math.min(8, Math.abs(S.v) * 0.25);
      c.x += Math.cos(S.h) * fl; c.y += Math.sin(S.h) * fl;
      sfx('knock');
    }
    if ((c.x - CAMX) * cfx + (c.y - CAMY) * cfy < 0) continue;   // behind the camera
    const d = dist(c.x, c.y); if (d < far) glcItem(items, d, c.x, c.y, () => drawCone(c, d));
  }
  for (const cx of AIRF.hangars) { const d = dist(cx, AIRF.hy); if (d < 900) glcItem(items, d + 20, cx, AIRF.hy, () => drawHangar(cx), 900); }
  { const d = dist(398, 296); if (d < 900) glcItem(items, d, 398, 296, drawControlTower, 900); }
  { const d = dist(-105, 212); if (d < 900) glcItem(items, d + 10, -105, 212, drawTerminal, 900); }
  { const d = dist(-105, 125); if (d < 700) glcItem(items, d, -105, 125, () => drawAirliner(-105, 125, -Math.PI / 2), 700); }
  for (const [x, y, h] of AIRF.planes) { const d = dist(x, y); if (d < 500) glcItem(items, d, x, y, () => drawLightPlane(x, y, -Math.PI / 2 + h, ['#b5271f', '#1f4e8c', '#2f7a46', '#d9a420'][Math.round(x) % 4]), 500); }
  { const d = dist(520, -62); if (d < 399) glcItem(items, d, 520, -62, drawWindsock); }
  // Runway edge lights every 60 m, and the approach lights off the west end
  const lights = [];
  for (let x = R.x0; x <= R.x1; x += 60) lights.push([x, R.hw + 1], [x, -R.hw - 1]);
  for (let x = R.x0 - 30; x >= R.x0 - 300; x -= 30) for (const y of [-6, -3, 0, 3, 6]) lights.push([x, y]);
  for (const [x, y] of lights) { const d = dist(x, y); if (d < 350) glcItem(items, d, x, y, () => {   // a short post with a small round lamp
    if (GLC.rec) { const z = elev(x, y); glcPoly([[x - 0.03, y, z], [x + 0.03, y, z], [x + 0.03, y, z + 0.35], [x - 0.03, y, z + 0.35]], '#5a5a5a'); glcDisc(x, y, z + 0.35, Math.max(0.09, d * 0.0025), 255, 243, 196, 1, 1); return; }
    const b = proj(x, y, 0), p = proj(x, y, 0.35); if (!b || !p) return; const k = F / p[2];
    ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = Math.max(1, 0.05 * k); ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(1, 0.09 * k), 0, Math.PI * 2); ctx.fill(); }); }
}
