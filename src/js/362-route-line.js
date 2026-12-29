/* ---------- The route line: the way to your waypoint (361), painted on the road ahead ---------- */
// A purple ribbon with arrows on it, in the lane you drive in, for the next few hundred meters of the route. The same
// purple as the route on the maps. Settings > Open world > Route line turns it off (SETTINGS.wayLine).
const WAY_LINE = {ds: 1, ahead: 300, half: 0.42, gap: 14};   // meters: between points, how far ahead, half its width, between arrows

// The line for a whole route, worked out once and kept on it (route.line): a point every meter, with corners rounded off
// and moved from the middle of the road into the right-hand lane. X, Y: the points; TX, TY: which way it runs there.
function wayLinePts(R) {
  if (R.line) return R.line;
  const ds = WAY_LINE.ds, n = Math.max(2, Math.ceil(R.len / ds) + 1), f = () => new Float64Array(n);
  let X = f(), Y = f(), O = f(), k = 0, p = 0;
  for (let i = 0; i < n; i++) {
    const u = Math.min(R.len, i * ds);
    while (k < R.pts.length - 2 && R.cum[k + 1] < u) k++;
    while (p < R.parts.length - 1 && R.parts[p + 1].u <= u) p++;
    const l = R.cum[k + 1] - R.cum[k] || 0.01, t = R.pts.length > 1 ? clamp((u - R.cum[k]) / l, 0, 1) : 0, a = R.pts[k], b = R.pts[k + 1] || a, o = R.parts[p].e.o;
    X[i] = a[0] + (b[0] - a[0]) * t; Y[i] = a[1] + (b[1] - a[1]) * t;
    O[i] = o.ow ? 0 : o.L ? wlLane(o.L, false) : Math.min(1.9, o.rw * 0.47);   // (the traffic's own lane: 365)
  }
  const soft = (A, r) => { const B = f(); for (let i = 0; i < n; i++) { const q = Math.min(r, i, n - 1 - i); let s = 0; for (let j = i - q; j <= i + q; j++) s += A[j]; B[i] = s / (2 * q + 1); } return B; };
  X = soft(soft(X, 4), 4); Y = soft(soft(Y, 4), 4); O = soft(O, 8);
  const way = (A, B) => { const TX = f(), TY = f(); for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = A[b] - A[a], dy = B[b] - B[a], l = Math.hypot(dx, dy) || 1; TX[i] = dx / l; TY[i] = dy / l; } return [TX, TY]; };
  const [tx, ty] = way(X, Y);
  for (let i = 0; i < n; i++) { X[i] -= ty[i] * O[i]; Y[i] += tx[i] * O[i]; }
  const [TX, TY] = way(X, Y);
  return (R.line = {n, X, Y, TX, TY, Z: [f().fill(NaN), f().fill(NaN)], hid: new Map(), tick: 0});   // (Z: the road's height under each edge, and hid: behind a hill or not, both filled in as they are needed)
}

// Painted with the ground, so everything that stands on it covers it. True when you are on the route and it is drawn
// (then the racing line of a track you pass through is left out: two lines on one road only confuse)
function drawWayLine() {
  const w = WM.way;
  if (MAP_KIND !== 'world' || SETTINGS.wayLine === 'off' || !w || !w.route || WK.on || STUDIO || S.finished) return false;
  const L = wayLinePts(w.route), {ds, ahead, half, gap} = WAY_LINE, i0 = Math.ceil((w.u + 3) / ds), i1 = Math.min(L.n - 1, i0 + ahead / ds);
  const cc = Math.cos(CAMYAW), cs = Math.sin(CAMYAW);   // (proj, with the height kept: elev is too slow to ask 300 times a frame)
  const at = (x, y, z) => { const dx = x - CAMX, dy = y - CAMY, fwd = dx * cc + dy * cs; return fwd < 1.2 ? null : [VW / 2 + (dy * cc - dx * cs) * F / fwd, HOR + (CAMZ - z) * F / fwd, fwd]; };
  const high = (i, s) => { const Z = L.Z[s > 0 ? 1 : 0]; if (Z[i] !== Z[i]) Z[i] = elev(L.X[i] - L.TY[i] * half * s, L.Y[i] + L.TX[i] * half * s) + 0.05; return Z[i]; };
  const edge = (i, s) => at(L.X[i] - L.TY[i] * half * s, L.Y[i] + L.TX[i] * half * s, high(i, s));
  // The ribbon, in bands that fade with distance. Each band is one shape, so no seams show between its pieces
  const seen = i => { const d = Math.hypot(L.X[i] - CAMX, L.Y[i] - CAMY); return d < 25 || !hiddenByTerrain(L.X[i], L.Y[i]); };
  L.tick++;   // (behind a hill or not: asked every 16 m, each spot again every sixth frame)
  const isHid = i => { const q = i >> 4; let h = L.hid.get(q); if (!h || h.t !== L.tick && (L.tick + q) % 6 === 0 || L.tick - h.t > 6) L.hid.set(q, h = {t: L.tick, v: !seen(Math.min(L.n - 1, q << 4))}); return h.v; };
  const alpha = i => 0.64 * clamp(1.15 - (i - i0) * ds / ahead, 0.12, 1);
  let A = [], B = [], from = i0;
  const flush = () => { if (A.length > 1) fillStrip(A, B, `rgba(176,98,255,${alpha(from).toFixed(2)})`); A = []; B = []; };
  for (let i = i0; i <= i1;) {
    const a = isHid(i) ? null : edge(i, -1), b = a && edge(i, 1), ok = a && b;
    if (!ok) flush();
    else {
      if (!A.length) from = i;
      A.push(a); B.push(b);
      if (i - from >= 40) { flush(); from = i; A.push(a); B.push(b); }
    }
    if (i === i1) break;
    i = Math.min(i1, i + (i - i0 < 50 ? 1 : i - i0 < 130 ? 3 : 7));   // (longer pieces farther off)
  }
  flush();
  // The arrows, at set spots along the road, so they go by under you like paint
  const spot = (i, f, s) => { const j = clamp(i + Math.round(f), 0, L.n - 1); return at(L.X[i] + L.TX[i] * f - L.TY[i] * s, L.Y[i] + L.TY[i] * f + L.TX[i] * s, (high(j, -1) + high(j, 1)) / 2 + 0.01); };
  for (let u = Math.ceil((w.u + 4) / gap) * gap; u < w.u + 130; u += gap) {
    const i = Math.round(u / ds); if (i > i1) break; if (i < i0 || isHid(i)) continue;
    const P = [[1.1, 0], [-0.1, 0.36], [-0.9, 0.36], [0.3, 0], [-0.9, -0.36], [-0.1, -0.36]].map(([f, s]) => spot(i, f, s));
    if (P.every(q => q)) polyFill(P, `rgba(246,232,255,${(0.9 * clamp(1.1 - (u - w.u) / 150, 0.2, 1)).toFixed(2)})`);
  }
  return w.d < 35;
}
