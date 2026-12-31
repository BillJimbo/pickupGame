/* ---------- The world map (M): the road network, routes, a waypoint with turn directions, and fast travel ---------- */
// Everything here is read from the world's own tables (WORLD.regions, WORLD.links, the towns' street lists, the story's
// places), so a road or a region added there turns up on the map and in the routes by itself.
//   roadNet()              the county's roads as a network, worked out the first time it is needed
//   netRoute(from, to)     the quickest way along the roads from a spot and heading to another spot
//   netSteps(route)        its turns, in words
//   setWaypoint(x, y, name), clearWaypoint()   the route drawn on the maps, with a directions card while driving
//   addMapIcons(fn)        another feature's icons on the map (see below)
//   addTravelBlock(fn)     a reason fast travel is refused right now

// ---- The road network
// Each road (a street, a county road, a track) is an object {id, R or L, name, spd, rw, ow}: its region or its place in
// WORLD.links, its name, the speed a route is timed at, half its width, and one-way or not.
const netSpeed = k => k === 'night' ? 14 : k === 'suburb' || k === 'city' || k === 'willow' ? 11 : k === 'lot' || k === 'plot' ? 6 : isMxMap(k) || OFFROAD[k] || k === 'trail' ? 5
  : isRaceway(k) || k === 'pass' || k === 'notch' ? 16 : isDirtMap(k) ? 11 : 15;
const theName = n => /^(Fairground|Airfield|Speedway)$| [a-z]/.test(n) ? 'the ' + n : n;   // ("the Fairground", but "Downtown")
function netRoads(W) {
  const roads = [], raw = [], road = o => { o.id = roads.length; roads.push(o); return o; };
  const put = (o, ax, ay, bx, by) => { const len = Math.hypot(bx - ax, by - ay); if (len > 0.01) raw.push({o, ax, ay, bx, by, len, dx: (bx - ax) / len, dy: (by - ay) / len, cuts: []}); };
  const endName = e => e.r === 'ring' ? 'the Beltway' : theName((W.regions.find(R => R.kind === (e.link ? e.link[1] : e.r)) || {name: 'town'}).name);
  W.links.forEach((L, li) => {
    const o = road({L, li, name: L.name || '', from: L.a && endName(L.a), to: L.b && endName(L.b), spd: L.ring ? 27 : 20, rw: L.rw, ow: false}), P = L.pts;
    for (let k = 0; k + 1 < P.length; k++) put(o, P[k][0], P[k][1], P[k + 1][0], P[k + 1][1]);
    if (L.closed) put(o, P[P.length - 1][0], P[P.length - 1][1], P[0][0], P[0][1]);
  });
  for (const R of W.regions) {
    const spd = netSpeed(R.kind), lines = R.kind === 'willow' ? WB_LINES : R.kind === 'city' ? CITY_LINES : R.kind === 'suburb' ? MG_LINES : null;
    if (lines) {   // (a town's pieces come in its streets' order: each street's own, then its turning circle's)
      let k = 0;
      for (const L of lines) {
        const o = road({R, name: L.name, spd, rw: R.rw, ow: false}), n = L.pl.length - 1 + (L.ring ? L.ring.pts.length - 1 : 0);
        for (let i = 0; i < n && k < R.segs.length; i++, k++) { const g = R.segs[k]; put(o, g.ax + R.ox, g.ay + R.oy, g.bx + R.ox, g.by + R.oy); }
      }
      continue;
    }
    const main = road({R, name: theName(R.name), spd, rw: R.rw, ow: false}), hwy = R.kind === 'night' ? road({R, name: theName(R.name) + ' highway', spd: 25, rw: R.rw, ow: true}) : null;
    withRegion(R, () => { for (const g of R.segs) put(hwy && nightOneWay(g.u0 + g.len / 2) ? hwy : main, g.ax + R.ox, g.ay + R.oy, g.bx + R.ox, g.by + R.oy); });
  }
  return {roads, raw};
}
// A grid of things with a box, for finding what is near a spot: G.near(x, y, r) lists them (some twice)
function netGrid(list, C, box) {
  const M = new Map(), key = (i, j) => i * 4096 + j;
  for (const g of list) { const b = box(g); for (let i = Math.floor(b[0] / C); i <= Math.floor(b[2] / C); i++) for (let j = Math.floor(b[1] / C); j <= Math.floor(b[3] / C); j++) { const k = key(i, j), L = M.get(k); if (L) L.push(g); else M.set(k, [g]); } }
  return {M, near(x, y, r) { const out = []; for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((y - r) / C); j <= Math.floor((y + r) / C); j++) { const L = M.get(key(i, j)); if (L) out.push(...L); } return out; }};
}
const segBox = g => [Math.min(g.ax, g.bx), Math.min(g.ay, g.by), Math.max(g.ax, g.bx), Math.max(g.ay, g.by)];
// The nearest spot on a list of pieces: {g, t (meters along it), x, y, d}, or null
function netNearest(list, x, y, max = 1e9, ok) {
  let best = null, bd = max;
  for (const g of list) {
    if (ok && !ok(g)) continue;
    const t = clamp((x - g.ax) * g.dx + (y - g.ay) * g.dy, 0, g.len), px = g.ax + g.dx * t, py = g.ay + g.dy * t, d = Math.hypot(px - x, py - y);
    if (d < bd) { bd = d; best = {g, t, x: px, y: py, d}; }
  }
  return best;
}
// The network: nodes where roads meet or end, and the stretches of road (edges) between them. Roads that cross are
// joined where they cross (nothing in the county passes over anything else); a county road's end, which stops at the
// other road's edge, is joined to that road's middle.
function roadNet() {
  const W = WORLD;
  if (W.net) return W.net;
  const {roads, raw} = netRoads(W), G = netGrid(raw, 24, segBox), join = [];
  const cut = (g, t, x, y) => g.cuts.push([t, x, y]);
  for (const a of raw) for (const b of new Set(G.near((a.ax + a.bx) / 2, (a.ay + a.by) / 2, a.len / 2 + 1))) {
    if (b === a) continue;
    if (raw.length && a.o.id < b.o.id || (a.o === b.o && a.ax < b.ax)) {   // each pair once: do they cross?
      const den = a.dx * b.dy - a.dy * b.dx;
      if (Math.abs(den) > 1e-4) {
        const ex = b.ax - a.ax, ey = b.ay - a.ay, t = (ex * b.dy - ey * b.dx) / den, u = (ex * a.dy - ey * a.dx) / den;
        if (t > 0.3 && t < a.len - 0.3 && u > 0.3 && u < b.len - 0.3) { const x = a.ax + a.dx * t, y = a.ay + a.dy * t; cut(a, t, x, y); cut(b, u, x, y); }
      }
    }
    for (const [x, y] of [[a.ax, a.ay], [a.bx, a.by]]) {   // an end lying on the other's middle
      const t = (x - b.ax) * b.dx + (y - b.ay) * b.dy;
      if (t > 0.3 && t < b.len - 0.3 && Math.abs((x - b.ax) * b.dy - (y - b.ay) * b.dx) < 0.6) cut(b, t, x, y);
    }
  }
  // The county roads' ends, each to the road it was laid to
  for (const o of roads) {
    const L = o.L; if (!L || L.closed) continue;
    const P = L.pts, m = P.length - 1;
    [[L.a, P[0], P[Math.min(m, 3)]], [L.b, P[m], P[Math.max(0, m - 3)]]].forEach(([e, [x, y], [px, py]]) => {
      const to = e.link ? q => q.L && q.L.a && q.L.a.r === e.link[0] && q.L.b.r === e.link[1] : e.r === 'ring' ? q => q.L && q.L.ring : q => q.R && q.R.kind === e.r;
      let n = netNearest(raw, x, y, 400, g => to(g.o));
      if (!n || n.d < 0.3) return;
      if (n.d > 12) n = netStraight(raw, x, y, e.dir ? -e.dir[0] : x - px, e.dir ? -e.dir[1] : y - py, 200, g => to(g.o)) || n;   // (a gate, a city's side street: straight on the way it was going)
      cut(n.g, n.t, n.x, n.y); join.push([n.g.o, x, y, n.x, n.y]);
    });
  }
  // Nodes: spots within 30 cm of each other are one
  const nodes = [], cells = new Map();
  const node = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const n of cells.get(a * 65536 + b) || []) if (Math.abs(n.x - x) < 0.3 && Math.abs(n.y - y) < 0.3) return n;
    const n = {id: nodes.length, x, y, s: []}; nodes.push(n); const k = i * 65536 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(n); return n;
  };
  const link = (o, a, b) => { if (a === b || a.s.some(q => (q.a === b || q.b === b))) return; const s = {o, a, b, len: Math.hypot(b.x - a.x, b.y - a.y), used: false}; a.s.push(s); b.s.push(s); };
  for (const g of raw) {
    let at = node(g.ax, g.ay);
    for (const [, x, y] of g.cuts.sort((p, q) => p[0] - q[0])) { const n = node(x, y); link(g.o, at, n); at = n; }
    link(g.o, at, node(g.bx, g.by));
  }
  for (const [o, ax, ay, bx, by] of join) link(o, node(ax, ay), node(bx, by));
  netJoinIslands(nodes, link);
  // Edges: from one node that is more than a bend in the road to the next
  const edges = [], bend = n => n.s.length === 2 && n.s[0].o === n.s[1].o;
  const walk = (n, s) => {
    const P = [n], o = s.o; let at = n;
    for (;;) { s.used = true; at = s.a === at ? s.b : s.a; P.push(at); if (!bend(at) || at === n) break; s = at.s[0] === s ? at.s[1] : at.s[0]; if (s.used) break; }
    if (o.ow && s.a === at) P.reverse();   // (one-way: along the way it was laid)
    const pts = P.map(q => [q.x, q.y]), cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const e = {id: edges.length, o, a: P[0], b: P[P.length - 1], pts, cum, len: cum[cum.length - 1]};
    edges.push(e); e.a.e = e.a.e || []; e.b.e = e.b.e || []; e.a.e.push(e); if (e.b !== e.a) e.b.e.push(e);
  };
  for (const n of nodes) if (!bend(n)) for (const s of n.s) if (!s.used) walk(n, s);
  for (const n of nodes) for (const s of n.s) if (!s.used) walk(n, s);   // (a loop nothing joins)
  const segs = [];
  for (const e of edges) for (let k = 0; k + 1 < e.pts.length; k++) { const [ax, ay] = e.pts[k], [bx, by] = e.pts[k + 1], len = e.cum[k + 1] - e.cum[k]; segs.push({e, u: e.cum[k], ax, ay, bx, by, len, dx: (bx - ax) / len, dy: (by - ay) / len}); }
  return (W.net = {roads, nodes: nodes.filter(n => n.e), edges, segs, grid: netGrid(segs, 32, segBox)});
}
// The first piece met going straight on from a spot, within max: as netNearest's answer
function netStraight(list, x, y, dx, dy, max, ok) {
  const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; let best = null, bd = max;
  for (const g of list) {
    if (!ok(g)) continue;
    for (const [t, px, py] of [[0, g.ax, g.ay], [g.len, g.bx, g.by]]) { const d = (px - x) * dx + (py - y) * dy; if (d > 0.3 && d < bd && Math.abs((px - x) * dy - (py - y) * dx) < 1) { bd = d; best = {g, t, x: px, y: py, d}; } }   // (a road in line with this one: its end)
    const den = dx * g.dy - dy * g.dx; if (Math.abs(den) < 0.05) continue;
    const ex = g.ax - x, ey = g.ay - y, d = (ex * g.dy - ey * g.dx) / den, t = (ex * dy - ey * dx) / den;
    if (d > 0.3 && d < bd && t >= -0.01 && t <= g.len + 0.01) { bd = d; best = {g, t: clamp(t, 0, g.len), x: x + dx * d, y: y + dy * d, d}; }
  }
  return best;
}
// Anything still cut off from the rest (a road laid so that it just misses another) is joined by the shortest gap
function netJoinIslands(nodes, link) {
  for (let pass = 0; pass < 40; pass++) {
    for (const n of nodes) n.isle = -1;
    const isles = [];
    for (const n of nodes) if (n.isle < 0) { const L = [n]; n.isle = isles.length; for (let i = 0; i < L.length; i++) for (const s of L[i].s) for (const q of [s.a, s.b]) if (q.isle < 0) { q.isle = n.isle; L.push(q); } isles.push(L); }
    if (isles.length < 2) return;
    const I = isles.reduce((a, b) => b.length < a.length ? b : a), step = Math.max(1, Math.floor(I.length / 200));
    let best = 1e18, p = null, q = null;
    for (let i = 0; i < I.length; i += step) for (const n of nodes) if (n.isle !== I[0].isle) { const d = (n.x - I[i].x) ** 2 + (n.y - I[i].y) ** 2; if (d < best) { best = d; p = I[i]; q = n; } }
    link(p.s[0] ? p.s[0].o : q.s[0].o, p, q);
  }
}
// The road spot nearest a place: {e, u, x, y, d, dx, dy} (looking wider and wider)
function netAt(x, y, ok) {
  const N = roadNet();
  for (const r of [40, 160, 640]) { const n = netNearest(N.grid.near(x, y, r), x, y, r, ok); if (n) return {e: n.g.e, u: n.g.u + n.t, x: n.x, y: n.y, d: n.d, dx: n.g.dx, dy: n.g.dy}; }
  const n = netNearest(N.segs, x, y, 1e9, ok);
  return n && {e: n.g.e, u: n.g.u + n.t, x: n.x, y: n.y, d: n.d, dx: n.g.dx, dy: n.g.dy};
}
// An edge's way at its start (going out of it) or its end (going in), over its first or last 14 m
function edgeDir(e, fwd, out) {
  const P = e.pts, n = P.length, atA = out === fwd; let a, b;
  if (atA) { let k = 1; while (k < n - 1 && e.cum[k] < 14) k++; a = P[0]; b = P[k]; } else { let k = n - 2; while (k > 0 && e.len - e.cum[k] < 14) k--; a = P[n - 1]; b = P[k]; }
  const s = out ? 1 : -1; return Math.atan2((b[1] - a[1]) * s, (b[0] - a[0]) * s);
}
// The quickest way from a spot (and heading h, if given) to another. Worked out over edges and the way each is driven,
// so turning costs a few seconds, one-way roads are kept to, and setting off back the way you face costs a turn round.
// Returns {pts, cum, len, time, parts: [{e, fwd, u}], end: {x, y}}, or null.
const NET_TURN = 3, NET_UTURN = 12;
function netRoute(from, to) {
  const N = roadNet(), A = netAt(from.x, from.y), B = netAt(to.x, to.y);
  if (!A || !B) return null;
  const cost = new Map(), prev = new Map(), heap = [], id = (e, f) => e.id * 2 + (f ? 1 : 0);
  const push = (c, k, p) => { if (c >= (cost.has(k) ? cost.get(k) : 1e18)) return; cost.set(k, c); prev.set(k, p); heap.push([c, k]); let i = heap.length - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const j = (i - 1) >> 1; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let j = i * 2 + 1; if (j >= heap.length) break; if (j + 1 < heap.length && heap[j + 1][0] < heap[j][0]) j++; if (heap[j][0] >= heap[i][0]) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } } return t; };
  let best = 1e18, end = null;   // the best way to the goal so far: the state it is reached from
  const goal = (c, k, p) => { if (c < best) { best = c; end = [k, p]; } };
  for (const f of [true, false]) {
    if (!f && A.e.o.ow) continue;
    const s = f ? 1 : -1, c0 = from.h !== undefined && (Math.cos(from.h) * A.dx + Math.sin(from.h) * A.dy) * s < -0.2 ? NET_UTURN : 0, spd = A.e.o.spd;
    if (A.e === B.e && (B.u - A.u) * s >= 0) goal(c0 + Math.abs(B.u - A.u) / spd, id(A.e, f), 'only');
    push(c0 + (f ? A.e.len - A.u : A.u) / spd, id(A.e, f), -1);   // (cost: at the far end of the edge)
  }
  while (heap.length) {
    const [c, k] = pop(); if (c > cost.get(k)) continue; if (c >= best) break;
    const e = N.edges[k >> 1], fwd = !!(k & 1), n = fwd ? e.b : e.a, h = edgeDir(e, fwd, false);
    for (const q of n.e) for (const f of q.a === q.b ? [true, false] : [q.a === n]) {
      if (!f && q.o.ow || q === e && f !== fwd && n.e.length > 1) continue;
      const w = Math.abs(wrapA(edgeDir(q, f, true) - h)), t = c + (w > 2.6 ? NET_UTURN : w > 0.6 ? NET_TURN : 0);
      if (q === B.e) goal(t + (f ? B.u : q.len - B.u) / q.o.spd, id(q, f), k);
      push(t + q.len / q.o.spd, id(q, f), k);
    }
  }
  if (!end) return null;
  // Back along the way it came
  const keys = [end[0]]; if (end[1] !== 'only') for (let k = end[1]; k !== -1; k = prev.get(k)) keys.push(k);
  keys.reverse();
  const pts = [], cum = [], parts = [];
  const add = (x, y) => { const l = pts.length, d = l ? Math.hypot(x - pts[l - 1][0], y - pts[l - 1][1]) : 0; if (l && d < 0.05) return; pts.push([x, y]); cum.push(l ? cum[l - 1] + d : 0); };
  keys.forEach((k, i) => {
    const e = N.edges[k >> 1], fwd = !!(k & 1), u0 = i ? (fwd ? 0 : e.len) : A.u, u1 = i < keys.length - 1 ? (fwd ? e.len : 0) : B.u;
    if (!i) add(A.x, A.y);
    parts.push({e, fwd, u: cum[cum.length - 1]});
    for (let j = 0; j < e.pts.length; j++) { const q = fwd ? j : e.pts.length - 1 - j, u = e.cum[q]; if (fwd ? u >= u0 && u <= u1 : u <= u0 && u >= u1) add(e.pts[q][0], e.pts[q][1]); }
    if (i === keys.length - 1) add(B.x, B.y);
  });
  return {pts, cum, len: cum[cum.length - 1], time: best, parts, end: {x: B.x, y: B.y}, from: A, to: B};
}
// A spot u meters along a line of points (cum: the distance to each), and the way it points there
function lineAt(P, u) {
  const c = P.cum, p = P.pts, n = p.length; let a = 0, b = n - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (c[m] <= u) a = m; else b = m; }
  if (n < 2) return {x: p[0][0], y: p[0][1], h: 0, k: 0};
  const l = c[a + 1] - c[a] || 0.01, t = clamp((u - c[a]) / l, 0, 1);
  return {x: p[a][0] + (p[a + 1][0] - p[a][0]) * t, y: p[a][1] + (p[a + 1][1] - p[a][1]) * t, h: Math.atan2(p[a + 1][1] - p[a][1], p[a + 1][0] - p[a][0]), k: a};
}
// What a road is called going this way along it
const partName = q => q.e.o.name.replace(/^The /, 'the ') || `the road to ${q.fwd ? q.e.o.to : q.e.o.from}`;
// The turns along a route: [{u, kind: 'left' 'right' 'bear left' 'sharp right' 'on' 'end' ..., name}]. Junctions closer than 25 m are
// one turn (a county road meets the Beltway's middle across a few meters of its edge)
function netSteps(R) {
  const out = [], J = [];
  for (let i = 1; i < R.parts.length; i++) {
    const a = R.parts[i - 1], b = R.parts[i]; if (R.len - b.u < 6) continue;
    const l = J[J.length - 1];
    if (l && b.u - l.u1 < 25) { l.u1 = b.u; l.to = b; l.deg = Math.max(l.deg, (b.fwd ? b.e.a : b.e.b).e.length); }
    else J.push({u0: b.u, u1: b.u, from: a, to: b, deg: (b.fwd ? b.e.a : b.e.b).e.length});
  }
  for (const j of J) {
    const h0 = lineAt(R, Math.max(0, j.u0 - 16)).h, h1 = lineAt(R, Math.min(R.len, j.u1 + 16)).h, w = wrapA(h1 - h0), d = Math.abs(w), side = w > 0 ? 'right' : 'left';
    const was = partName(j.from), name = partName(j.to);
    if (d < 0.5 || j.deg < 3) { if (was !== name) out.push({u: j.u0, kind: 'on', name}); continue; }
    out.push({u: j.u0, w, kind: d < 1 ? 'bear ' + side : d > 2.5 ? 'turn round' : d > 2.2 ? 'sharp ' + side : side, name: was === name ? '' : name});   // (no name: still the same road or track)
  }
  out.push({u: R.len, kind: 'end', name: ''});
  return out;
}
function stepText(s) {
  if (s.kind === 'end') return 'Arrive';
  if (s.kind === 'on') return `Continue onto ${s.name}`;
  if (s.kind === 'turn round') return 'Turn around';
  const w = /^(bear|sharp) (.+)/.exec(s.kind);
  return (w ? (w[1] === 'bear' ? 'Bear ' : 'Sharp ') + w[2] : 'Turn ' + s.kind) + (s.name ? ` onto ${s.name}` : '');
}

// ---- What is on the map
// addMapIcons(fn): fn returns a feature's icons now (or []), and is asked about twice a second. An icon is {id, name, cat, x, y}
// in world meters, with optional col, icon (one or two letters), sub (one line about it), r (how near counts as a
// visit, 70 m), travel: false (never a fast travel stop), draw(x, y, r) (its own mark, on the global ctx). cat is the
// filter it goes under: one of MAP_CATS, or any other word, which gets a filter of its own.
// Both functions keep their lists on themselves, so a file loaded before this one can call them.
function addMapIcons(fn) { (addMapIcons.list || (addMapIcons.list = [])).push(fn); }
// addTravelBlock(fn): fn returns a sentence saying why you cannot fast travel now (a chase, a street race), or null
function addTravelBlock(fn) { (addTravelBlock.list || (addTravelBlock.list = [])).push(fn); }
const MAP_CATS = {place: 'Places', race: 'Tracks', shop: 'Shops', job: 'Jobs', find: 'Finds', meet: 'Meets'};
const WM = {open: false, x: 0, y: 0, k: 0, sel: null, way: null, icons: [], iconT: -1e9, keys: {}, keyed: false, ptr: new Map(), moved: 0, el: null, side: '', fade: 0, visT: 0, world: null, mode: '', hover: null, card: null};

// What the map remembers outside the story: the places visited in a free drive and the filters switched off
const WMAP_KEY = 'pt-world';
let WMAP_SAVE = null;
function wmSave() {
  if (!WMAP_SAVE) {
    let D = null; try { D = JSON.parse(saveRead(WMAP_KEY)); } catch (e) {}
    WMAP_SAVE = {seen: {...(D && D.seen)}, off: {...(D && D.off)}, tip: !!(D && D.tip)};
  }
  return WMAP_SAVE;
}
function wmKeep() { saveWrite(WMAP_KEY, JSON.stringify(wmSave())); }
// Where you have been: the story keeps its own list in its save (CAREER.seen). A story from before the map had one starts
// with the places it shows you must have been to: your unit, venues you have raced at, and Gino's and Bill's if you know them
function wmSeen() {
  if (!SM3.on || !CAREER) return wmSave().seen;
  if (!CAREER.seen || typeof CAREER.seen !== 'object') {
    const s = CAREER.seen = {'s:storage': 1};
    for (const e of S3_RACES) if (s3RaceRec(e.id)) s['r:' + e.venue] = 1;
    if (CAREER.ginoMet) for (const G of S3_GINOS) if (G.jobs.some(id => (CAREER.jobs || {})[id])) s['g:' + G.id] = 1;
    if (CAREER.skills && Object.keys(CAREER.skills).length) s['s:bills'] = 1;
  }
  return CAREER.seen;
}

// The spot that stands for a region: its race venue's sign-in; the middle of a town; else where the first county road comes in
function regionSpot(R) {
  if (R.spot) return R.spot;
  const F = S3_VENUES[R.kind] && s3Venue(R.kind);
  if (F) return (R.spot = {x: F.x, y: F.y});
  const own = p => p.e.o.R === R, N = roadNet();
  if (R.segs.some(g => g.li !== undefined) || R.kind === 'lot') { const q = netAt((R.box[0] + R.box[2]) / 2, (R.box[1] + R.box[3]) / 2, own); return (R.spot = {x: q.x, y: q.y}); }
  const L = WORLD.links.find(l => l.a && !l.a.link && l.a.r === R.kind) || WORLD.links.find(l => l.b && !l.b.link && l.b.r === R.kind), at = L && (L.a.r === R.kind && !L.a.link ? L.pts[0] : L.pts[L.pts.length - 1]);
  const q = netNearest(N.segs, at ? at[0] : R.ox + R.route[0][0], at ? at[1] : R.oy + R.route[0][1], 1e9, own);
  return (R.spot = {x: q.x, y: q.y});
}
// The game's own icons: every region, and in the story its places, Gino's shops, the delivery and the star
addMapIcons(() => {
  const out = [];
  for (const R of WORLD.regions) {
    const p = regionSpot(R), town = R.segs.some(g => g.li !== undefined) || R.kind === 'lot' || R.kind === 'night', F = SM3.on && S3_VENUES[R.kind], track = !town || F;   // (Midnight City holds a race in the story)
    const open = F && s3VenueOpen(R.kind), G = SM3.on && s3Goal(), next = G && G.race && G.race.venue === R.kind;
    out.push({id: 'r:' + R.kind, name: R.name, cat: track ? 'race' : 'place', x: p.x, y: p.y, R, col: track ? '#e8e4da' : '#7fb8e8',
      sub: F ? next ? `Next race: ${G.race.name}` : open ? 'Races open to you here' : 'No race open to you here yet' : track ? 'Open to drive' : '',
      draw: track ? (x, y, r) => { const a = ctx.globalAlpha; if (F && !open) ctx.globalAlpha = a * 0.55; s3Flag(x, y, r); ctx.globalAlpha = a; } : null});
  }
  if (!SM3.on) return out;
  for (const P of s3PadsOf() || []) if (!P.gar && !P.meet) out.push({id: 's:' + P.id, name: P.name, cat: P.id === 'storage' ? 'place' : 'shop', x: P.px, y: P.py, sub: P.id === 'storage' ? 'Your unit' : s3Closed(P.id) || 'Open now', draw: (x, y, r) => s3Mark(x, y, P, r * 0.85)});
  for (const G of s3Ginos() || []) out.push({id: 'g:' + G.id, name: G.name, cat: 'job', x: G.road.cx, y: G.road.cy, sub: s3Closed('ginos') || 'Delivery work', draw: (x, y, r) => s3GinoMark(x, y, r * 0.8)});
  const s = SP && SP.spots[SP.drop], G = s3Goal();
  if (s) out.push({id: 'drop', name: 'Delivery: ' + s.who, cat: '', x: s.road ? s.road.cx : s.house.x, y: s.road ? s.road.cy : s.house.y, sub: 'The next drop', travel: false, draw: (x, y, r) => s3DropDot(x, y, r * 0.8)});
  if (G && G.x !== undefined) out.push({id: 'goal', name: G.head, cat: '', x: G.x, y: G.y, sub: [G.sub, G.place].filter(Boolean).join(' · '), travel: false, draw: (x, y, r) => s3Star(x, y, r * 1.3)});
  if (WK.on && WK.car) out.push({id: 'car', name: `Your ${wkRide()}`, cat: '', x: WK.car.x, y: WK.car.y, travel: false, draw: (x, y) => wkCarMark(x, y)});
  return out;
});
// Everyone's icons now (asked again every half second)
function mapIcons() {
  const now = performance.now();
  if (now - WM.iconT < 500 && WM.world === WORLD && WM.mode === SM3.on) return WM.icons;
  WM.iconT = now; WM.world = WORLD; WM.mode = SM3.on; WM.icons = [];
  for (const fn of addMapIcons.list || []) {
    let L = null; try { L = fn(); } catch (e) { if (!fn.told) { fn.told = true; console.warn('map icons:', e); } }   // (one feature's mistake never takes the map down)
    for (const c of L || []) if (c && Number.isFinite(c.x) && Number.isFinite(c.y)) WM.icons.push(c);
  }
  return WM.icons;
}
const iconOn = c => !c.cat || !wmSave().off[c.cat];
const iconSeen = c => !!wmSeen()[c.id];
// Visits, about twice a second: within reach of a place, or anywhere in a region
function wmVisits(dt) {
  if (S.landed && Math.abs(S.v) > 1.5) S.landed = false;
  if ((WM.visT -= dt) > 0 || PAUSED || S.finished) return;
  WM.visT = 0.5;
  const seen = wmSeen(); let fresh = 0;
  for (const c of mapIcons()) {
    if (c.travel === false || seen[c.id] || !c.id) continue;
    if (!(c.R ? WORLD.ctx === c.R && !WK.on : false) && Math.hypot(c.x - S.x, c.y - S.y) > (c.r || 70)) continue;
    seen[c.id] = 1; fresh++;
  }
  if (!fresh) return;
  if (SM3.on) careerSave();
  const D = wmSave(), n = Object.keys(seen).length;
  if (!D.tip && n > 1) { D.tip = true; log("Places you've been to are fast travel stops now. {k:map} opens the map."); }
  wmKeep();
}

// ---- The waypoint, and the way there
// The route is drawn on both maps. While you drive a card says the next turn; off the route for a second and a half,
// it is worked out again from where you are.
function setWaypoint(x, y, name) {
  WM.way = {x, y, name: name || 'Waypoint', mode: SM3.on, route: null, steps: null, u: 0, off: 0};
  wayRoute(); return WM.way;
}
function clearWaypoint() { WM.way = null; WM.side = ''; }
function wayRoute() {
  const w = WM.way; if (!w || !WORLD || !WORLD.regions) return;
  w.route = netRoute({x: S.x, y: S.y, h: S.h}, w); w.steps = w.route && netSteps(w.route); w.u = 0; w.off = 0;
}
// How far you are along the route (looked for near where you last were) and how far off it
function wayFind(w) {
  const R = w.route, P = R.pts, c = R.cum; let k = lineAt(R, Math.max(0, w.u - 40)).k, bd = 1e9, bu = w.u;
  for (; k + 1 < P.length && c[k] < w.u + 160; k++) {
    const [ax, ay] = P[k], [bx, by] = P[k + 1], l = c[k + 1] - c[k] || 0.01, t = clamp(((S.x - ax) * (bx - ax) + (S.y - ay) * (by - ay)) / (l * l), 0, 1), d = Math.hypot(ax + (bx - ax) * t - S.x, ay + (by - ay) * t - S.y);
    if (d < bd) { bd = d; bu = c[k] + l * t; }
  }
  w.u = bu; return bd;
}
function wayStep(dt) {
  const w = WM.way; if (!w) return;
  if (w.mode !== SM3.on) { clearWaypoint(); return; }   // (set in the other mode)
  if (!w.route) { wayRoute(); if (!w.route) { clearWaypoint(); return; } }
  const d = w.d = wayFind(w);
  if (Math.hypot(w.route.end.x - S.x, w.route.end.y - S.y) < 25 || Math.hypot(w.x - S.x, w.y - S.y) < 25) { const n = w.name; clearWaypoint(); log(n === 'Waypoint' ? "You're there." : `You're there: ${n}.`, 'ok'); return; }
  w.off = d > 35 ? w.off + dt : 0;
  if (w.off > 1.5) { wayRoute(); if (w.route) w.d = wayFind(w); }
}
const distText = m => UNITS === 'kmh' ? m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km` : m < 160 ? `${Math.max(50, Math.round(m * 3.2808 / 50) * 50)} ft` : `${(m / 1609.34).toFixed(1)} mi`;
const minText = s => `${Math.max(1, Math.round(s / 60))} min`;
// The route on the corner map (inside drawWorldHud's clip), and the waypoint's pin held to its edge
function wayMini(x0, y0, size, k) {
  const w = WM.way; if (!w || !w.route) return;
  const R = w.route, cx = x0 + size / 2, cy = y0 + size / 2, reach = size / k;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
  let last = false, uu = -1e9;
  for (let i = lineAt(R, w.u).k, n = R.pts.length - 1; i <= n; i++) {
    if (i < n && (R.cum[i] - uu) * k < 2) continue; uu = R.cum[i];   // (points less than 2 pixels on add nothing)
    const dx = R.pts[i][0] - S.x, dy = R.pts[i][1] - S.y, on = Math.abs(dx) < reach && Math.abs(dy) < reach;
    if (on) { if (last) ctx.lineTo(cx + dx * k, cy + dy * k); else ctx.moveTo(cx + dx * k, cy + dy * k); }
    last = on;
  }
  ctx.strokeStyle = 'rgba(20,8,34,0.8)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = WAY_COL; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  wayPin(clamp(cx + (w.x - S.x) * k, x0 + 7, x0 + size - 7), clamp(cy + (w.y - S.y) * k, y0 + 15, y0 + size - 3), 5);
}
const WAY_COL = '#c98aff';
function wayPin(x, y, r) {   // (its point at the spot)
  ctx.save(); ctx.fillStyle = WAY_COL; ctx.strokeStyle = '#1a0c28'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - r * 1.7, r, Math.PI * 0.85, Math.PI * 0.15); ctx.lineTo(x, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a0c28'; ctx.beginPath(); ctx.arc(x, y - r * 1.7, r * 0.36, 0, 7); ctx.fill(); ctx.restore();
}
// An arrow for the next turn, in a box r either way about (x, y): w is how far it turns (right is positive)
function turnArrow(x, y, r, s) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = ctx.fillStyle = '#fff4d8'; ctx.lineWidth = r * 0.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (s.kind === 'end') { wayPin(0, r * 0.9, r * 0.55); ctx.restore(); return; }
  const head = (px, py, a) => { ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(-r * 0.2, -r * 0.46); ctx.lineTo(-r * 0.2, r * 0.46); ctx.closePath(); ctx.fill(); ctx.restore(); };
  if (s.kind === 'turn round') { ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.9); ctx.lineTo(r * 0.5, -r * 0.2); ctx.arc(0, -r * 0.2, r * 0.5, 0, Math.PI, true); ctx.lineTo(-r * 0.5, r * 0.3); ctx.stroke(); head(-r * 0.5, r * 0.45, Math.PI / 2); ctx.restore(); return; }
  const a = -Math.PI / 2 + (s.w || 0), ex = Math.cos(a) * r * 0.62, ey = Math.sin(a) * r * 0.62;
  ctx.beginPath(); ctx.moveTo(0, r * 0.95); ctx.lineTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke(); head(ex, ey, a); ctx.restore();
}
// The directions card: under the corner map and whatever the story shows there; on a phone beside the map, under those
function wayCard() {
  const w = WM.way; if (!w || !w.route || WK.on || S.finished) { WM.card = null; return; }
  const R = w.route, tc = touchOn(), {size, x0} = mapBox(200, 0.22), slim = tc && x0 < 390, left = R.len - w.u, here = lineAt(R, w.u);
  const next = w.steps.find(s => s.u > w.u + 4) || w.steps[w.steps.length - 1];
  const wrong = w.d < 20 && Math.cos(S.h - here.h) < -0.5 && left > 40;   // (facing back along it)
  let head, big, s = next;   // (slim: a phone held upright, where the menu and damage buttons fill the space beside the map: under the map. Sideways in the story, under the goal card, it keeps left of the money and the clock under the map)
  if (w.d > 35) { s = {kind: 'on', w: wrapA(Math.atan2(here.y - S.y, here.x - S.x) - S.h)}; big = distText(w.d); head = 'Head for the road'; }
  else if (wrong) { s = {kind: 'turn round'}; big = 'Turn around'; head = ''; }
  else { big = distText(Math.max(0, next.u - w.u)); head = next.kind === 'end' ? `Arrive: ${w.name}` : stepText(next); }
  const goal = SM3.on && !SP && !!s3Goal(), stack = SP ? 26 + SP.spots.length * 16 + 36 : goal ? 56 : 0, W = tc ? 210 : Math.max(size, 200);   // (the pizza card's and the goal card's heights: 409)
  const x1 = tc && !slim ? (stack && SM3.on ? Math.min(x0 - 8, x0 + size - 222) : x0 - 8) : VW - 12, y = slim ? Math.max(12 + size + (SM3.on ? 28 : 8), 12 + (stack ? stack + 6 : 0)) : tc ? 12 + (stack ? stack + 6 : 0) : 12 + size + (SM3.on ? 42 : 8) + (stack ? stack + 8 : 0), x = x1 - W;
  ctx.save(); ctx.textAlign = 'left';
  ctx.font = '600 14px "Barlow Condensed", system-ui, sans-serif';
  const lines = [], room = W - 52; let line = '';   // (the turn's words, on up to two lines)
  for (const q of head.split(' ')) { const t = line ? line + ' ' + q : q; if (line && ctx.measureText(t).width > room) { lines.push(line); line = q; } else line = t; }
  if (line) lines.push(line); if (lines.length > 2) { lines.length = 2; lines[1] += '…'; }
  const H = 46 + lines.length * 15;
  ctx.fillStyle = 'rgba(12,14,16,0.78)'; ctx.fillRect(x, y, W, H); ctx.fillStyle = WAY_COL; ctx.fillRect(x, y, 3, H);
  turnArrow(x + 24, y + 22, 13, s);
  ctx.fillStyle = '#fff4d8'; ctx.font = '700 20px "Barlow Condensed", system-ui, sans-serif'; ctx.fillText(big, x + 46, y + 21);
  ctx.font = '600 14px "Barlow Condensed", system-ui, sans-serif'; ctx.fillStyle = '#e8e6e0'; lines.forEach((t, i) => ctx.fillText(t, x + 46, y + 37 + i * 15));
  ctx.font = '500 11px system-ui, sans-serif'; ctx.fillStyle = 'rgba(232,230,224,0.7)'; ctx.fillText(`${distText(left)} · about ${minText(R.time * left / Math.max(1, R.len))} to go`, x + 46, y + H - 8);
  ctx.restore();
  WM.card = {x, y, w: W, h: H, big, head};
}

// ---- Fast travel
// To a place you have already visited, in the car, from a standstill. Free in a plain drive. In the story a flatbed takes
// you: money by the mile, and time on the clock (about what RaceDay's tow costs for a short hop), with the car just as
// it was: no gas used, no wear, no miles.
const TRAVEL = {fee: 10, perKm: 2, min: 15, minPerKm: 6, near: 120};
function travelPrice(c) {
  const R = netRoute({x: S.x, y: S.y}, c), km = R ? R.len / 1000 : 0;
  return {km, time: R ? R.time : 0, cash: SM3.on ? Math.round(TRAVEL.fee + TRAVEL.perKm * km) : 0, min: SM3.on ? Math.round(TRAVEL.min + TRAVEL.minPerKm * km) : 0};
}
// Why you can't go there now, or null. Asked again when the button is pressed
function travelWhy(c, price = travelPrice(c)) {
  if (mpRacing() || EVT !== null || RACE !== null) return 'Not in the middle of a race.';
  if (LESSON !== null) return 'Not in the middle of a lesson.';
  if (SP) return 'You have pizzas to deliver first.';
  for (const fn of addTravelBlock.list || []) { const t = fn(); if (t) return t; }
  if (MAP_KIND !== 'world' || S.finished) return "You can't fast travel now.";
  if (WK.on) return `Get back ${CFG.trikeTips || isBike(CFG.body) ? 'on' : 'in'} the ${wkRide()} first.`;
  if (S.tip) return 'Get it back on its wheels first.';
  if (Math.hypot(S.v, S.vy || 0) > 1 || S.hz > 0.3) return 'Stop first.';
  if (c.travel === false || !c.id) return 'Fast travel goes to places, not to a spot on the map.';
  if (!iconSeen(c)) return "Drive there once, and it's a fast travel stop.";
  if (Math.hypot(c.x - S.x, c.y - S.y) < TRAVEL.near) return "You're already here.";
  if (SM3.on && CAREER.money < price.cash) return `The flatbed costs ${fmt$(price.cash)}, and you have ${fmt$(CAREER.money)}.`;
  return null;
}
// Is there anything solid where a car would stand? u0 to u1 along its heading, w either way
function spotBlocked(x, y, h, u0, u1, w) {
  const c = Math.cos(h), s = Math.sin(h), G = wkWorldGrid(), P = tlParked().grid, T = WORLD.regions.find(R => R.kind === 'trail');
  const rocks = T && boxDist(T, x, y) < 5 ? withRegion(T, () => trailData()).rocks : null;
  const hit = (px, py, o) => {
    if (o.r !== undefined) return Math.hypot(px - o.x, py - o.y) < o.r + w;
    const a = (px - o.x) * o.hx + (py - o.y) * o.hy, b = -(px - o.x) * o.hy + (py - o.y) * o.hx;
    for (const [p0, p1, q0, q1] of o.rects || [[o.u0, o.u1, -o.w, o.w]]) if (Math.hypot(a - clamp(a, p0, p1), b - clamp(b, q0, q1)) < w) return true;
    return false;
  };
  if (rocks) for (const o of rocks) { const e = clamp((o.x + T.ox - x) * c + (o.y + T.oy - y) * s, u0, u1); if (Math.hypot(x + c * e - o.x - T.ox, y + s * e - o.y - T.oy) < o.r + w) return true; }
  for (let u = u0; ; u = Math.min(u1, u + 1.2)) {
    const px = x + c * u, py = y + s * u, i = Math.floor(px / 16), j = Math.floor(py / 16);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const M of [G, P]) { const L = M && M.get(a + ',' + b); if (L) for (const o of L) if (hit(px, py, o)) return true; }
    if (u >= u1) return false;
  }
}
const SPOT_LAT = rw => Math.min(1.9, rw * 0.47);   // how far right of the middle of the road
// Where a car is set down for a place: on the nearest good piece of road, in the right-hand lane, facing the way the
// traffic (or the track) goes. Good: straight, close to level, dry, nothing standing on it, and clear of the junctions. The
// second pass is easier to please (the dunes and the canyon are never level). null: nowhere (never seen in the county)
function landingSpot(x, y) {
  const N = roadNet(), f = wkFoot(CFG.body), back = S.trk ? 10 : S.trl ? 17 : 0, quiet = g => !(g.e.o.R && (g.e.o.R.kind === 'night' || LAP_KINDS[g.e.o.R.kind])), near = netAt(x, y, quiet);   // (quiet: not Midnight City's loop nor a track people lap, where a fast car can't stop for one standing there: the road at the gate)
  // (tried outward from the nearest road, every 6 m or so)
  for (const [easy, r] of [[false, 60], [false, 160], [true, 60], [true, 200], [false, 600], [true, 600]]) {
    const C = [];
    for (const g of new Set(N.grid.near(near.x, near.y, r))) for (let i = 0, m = Math.max(1, Math.round(g.len / 6)); i < m; i++) { const t = (i + 0.5) / m * g.len, d = Math.hypot(g.ax + g.dx * t - near.x, g.ay + g.dy * t - near.y); if (d < r) C.push({g, t, d}); }
    C.sort((p, q) => p.d - q.d);
    for (const {g, t} of C) {
      const e = g.e, u = g.u + t, clear = easy ? 8 : 16;
      if (!quiet(g)) continue;
      if (e.a !== e.b && (u < clear || e.len - u < clear)) continue;
      let dx = g.dx, dy = g.dy; const px = g.ax + g.dx * t, py = g.ay + g.dy * t, R = e.o.R;
      if (!e.o.ow) {
        if (R && !R.segs.some(q => q.li !== undefined)) { const q = netNearest(R.segs, px - R.ox, py - R.oy); if (q && q.g.dx * dx + q.g.dy * dy < 0) { dx = -dx; dy = -dy; } }   // (a track: the way it is raced)
        else if ((x - px) * -dy + (y - py) * dx < 0) { dx = -dx; dy = -dy; }   // (a road: the place on your right)
      }
      const lat = SPOT_LAT(e.o.rw), X = px - dy * lat, Y = py + dx * lat, h = Math.atan2(dy, dx);
      if (spotGood(X, Y, h, dx, dy, e.o.rw, f, back, easy)) return {x: X, y: Y, h, o: e.o};
    }
  }
  return null;
}
function spotGood(x, y, h, dx, dy, rw, f, back, easy) {
  const z = elev(x, y), steep = easy ? 0.2 : 0.075;
  for (const u of [-back - 5, -5, 5, 12]) {   // straight enough that the road is still under it, and close to level
    if (roadNear(x + dx * u, y + dy * u, 14) > rw * 0.75 + 0.3) return false;
    if (Math.abs(elev(x + dx * u, y + dy * u) - z) > Math.abs(u) * steep + 0.05) return false;
  }
  if (Math.abs(elev(x - dy * 1.2, y + dx * 1.2) - elev(x + dy * 1.2, y - dx * 1.2)) / 2.4 > (easy ? 0.16 : 0.03)) return false;
  const r = riverNear(x, y); if (r && r.d < WORLD.river.w + 10) return false;   // (nor on a bridge)
  for (const R of WORLD.regions) if (boxDist(R, x, y) === 0) {
    const zw = R.kind === 'trail' ? TRAIL_ZW : OFFROAD[R.kind] && !OFFROAD[R.kind].ice ? OFFROAD[R.kind].zw : null;
    if (zw !== null && zw !== undefined) for (const u of [-3, 0, 3]) if (elev(x + dx * u, y + dy * u) < zw + 0.05) return false;
  }
  for (const [, q] of netVisible()) if (Math.hypot(q.x - x, q.y - y) < 9) return false;   // (another player's car)
  return !spotBlocked(x, y, h, f.u0 - 0.8 - back, f.u1 + 1.5, f.w + 0.35);
}
// The car set down somewhere, at rest, with everything that remembers where it was started afresh
function placeCar(p) {
  Object.assign(S, {x: p.x, y: p.y, h: p.h, v: 0, vy: 0, r: 0, ax: 0, ww: 0, steer: 0, spin: false, hz: 0, vz: 0, aloft: false, water: 0, offFeel: null, offK: '', off: false, sb: null, trl: null, pitchV: 0});
  delete S.gzP; delete S.vgS; delete S.zc; delete S.airGu;   // (the ground under it, worked out again on the next step)
  if (S.handPull) S.handPull = false;
  S.hand = Math.abs(gradeAhead(p.x, p.y, p.h)) > 0.015;   // (on a slope: the e-brake on, so it stays)
  WORLD.ctx = null; WORLD.onRing = false; SM3.lastPad = null; camS = null; lookReset();
  for (const A of [DUST, TYRE_SMOKE, EXHAUST, BOOMS]) A.length = 0;
  S.landed = true; WL.s = null; TL.s = null; LAPS.s = null;   // (fresh traffic about you, kept clear as at a start)
}
function fastTravel(c) {
  const price = travelPrice(c), why = travelWhy(c, price);
  if (why) { log(why, 'bad'); return false; }
  const p = landingSpot(c.x, c.y);
  if (!p) { log('There is no room to stop there right now.', 'bad'); return false; }   // (nothing charged)
  if (Math.hypot(p.x - S.x, p.y - S.y) < 40) { log("You're already here.", 'bad'); return false; }   // (its gate can be some way from its icon)
  // (the city is the slow place to arrive: its blocks are built as you come near)
  const kind = (c.R || WORLD.regions.find(R => boxDist(R, p.x, p.y) === 0) || {}).kind || 'county';
  loadThen({key: 'ft:' + kind, est: kind === 'night' || kind === 'city' ? 180 : 60, name: c.name, sub: 'Fast travel', car: TT_USED.id, mods: TT_USED.mods, paint: CFG.paint},
    () => fastArrive(c, p, price));
  return true;
}
function fastArrive(c, p, price) {
  if (SM3.on) { CAREER.money -= price.cash; CAREER.clock = s3Clock() + price.min; }
  placeCar(p); wmClose(); WM.fade = 1;
  WORLD.banner = {text: c.name, t: 0}; WORLD.lastRegion = c.R || WORLD.lastRegion;
  if (SM3.on) { s3TodApply(); careerSave(); }
  const w = WM.way; if (w) { w.route = null; }
  log((SM3.on ? `The flatbed drops you at ${theName(c.name)}. ${fmt$(price.cash)}, ${s3TimeText()}.` : `Here you are: ${c.name}.`) + (S.hand ? ' The e-brake is on ({k:ebrake}).' : ''), 'ok');
  return true;
}

// ---- The map screen
// A layer of its own over the game (#wmap), with its own canvas, a row of filters and a panel. WORLD.big is still the flag that
// the M key, the pause screen and the phone's menu switch; wmFrame (first thing in drawWorldHud) opens and closes the layer to
// match. The game is paused while it is up. Mouse: drag, wheel, click, right-click to clear the waypoint. Touch: drag, pinch, tap.
// Keyboard: wmKey below.
const WM_KMAX = 2.4, WM_KEYS = 'Arrows or W A S D: move · + −: zoom · Enter: choose, again to set a waypoint · Tab: buttons and list · C: you · X: clear · T: fast travel · {k:map} or Esc: close';
const wmHelpText = () => touchOn() || PAD.live ? '' : kt(WM_KEYS);   // (a controller has its own line: padRing)
function wmBuild() {
  const el = document.createElement('div'); el.id = 'wmap'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'World map');
  el.innerHTML = `<div class="wm-map"><canvas id="wmCv" tabindex="-1" aria-label="The county's roads and places"></canvas>
    <div class="wm-zoom"><button type="button" data-wm="in" aria-label="Zoom in">+</button><button type="button" data-wm="out" aria-label="Zoom out">−</button><button type="button" data-wm="me" aria-label="Center on you">◎</button></div></div>
    <div class="wm-side"><div class="wm-head"><b>World map</b><span class="wm-now"></span><button type="button" data-wm="close">Close</button></div><div class="wm-chips"></div><div class="wm-card"></div><div class="wm-list"></div></div><p class="wm-help"></p>`;
  document.body.appendChild(el);
  WM.el = el; WM.cv = el.querySelector('canvas'); WM.g = WM.cv.getContext('2d');
  el.addEventListener('click', e => { const b = e.target.closest('[data-wm],[data-pin],[data-cat]'); if (b && !b.disabled) wkAsS(() => wmPick(b)); });
  const c = WM.cv, at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType === 'mouse' && e.button === 2) { clearWaypoint(); return; }
    if (c.setPointerCapture) { try { c.setPointerCapture(e.pointerId); } catch (err) {} }
    if (!WM.ptr.size) WM.moved = 0;
    WM.ptr.set(e.pointerId, at(e)); WM.keyed = false; if (WM.ptr.size > 1) WM.moved = 99;
  });
  c.addEventListener('pointermove', e => {
    const [x, y] = at(e), was = WM.ptr.get(e.pointerId);
    if (!was) { if (e.pointerType === 'mouse') { WM.hover = wmIconAt(x, y, 14); c.style.cursor = WM.hover ? 'pointer' : ''; } return; }
    const others = [...WM.ptr.entries()].filter(q => q[0] !== e.pointerId);
    if (others.length) {   // two fingers: the spot between them stays between them
      const [ox, oy] = others[0][1], d0 = Math.hypot(was[0] - ox, was[1] - oy) || 1, d1 = Math.hypot(x - ox, y - oy) || 1, m = wmWorld((was[0] + ox) / 2, (was[1] + oy) / 2);
      WM.k = wmClampK(WM.k * d1 / d0); WM.x = m[0] - ((x + ox) / 2 - WM.w / 2) / WM.k; WM.y = m[1] - ((y + oy) / 2 - WM.h / 2) / WM.k;
    } else {
      WM.moved += Math.hypot(x - was[0], y - was[1]);
      if (WM.moved > 6) { WM.x -= (x - was[0]) / WM.k; WM.y -= (y - was[1]) / WM.k; }
    }
    WM.ptr.set(e.pointerId, [x, y]); wmHold();
  });
  const up = e => {
    if (!WM.ptr.has(e.pointerId)) return;
    WM.ptr.delete(e.pointerId);
    if (e.type === 'pointerup' && WM.moved <= 6 && !WM.ptr.size) { const [x, y] = at(e); wkAsS(() => wmChoose(x, y, e.pointerType === 'mouse' ? 14 : 24)); }
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('contextmenu', e => e.preventDefault());
  c.addEventListener('dblclick', () => { if (WM.sel) wkAsS(() => setWaypoint(WM.sel.x, WM.sel.y, WM.sel.name)); });
  c.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e); wmZoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * (e.ctrlKey ? 0.01 : 0.0022)), x, y); }, {passive: false});
}
const wmWorld = (x, y) => [WM.x + (x - WM.w / 2) / WM.k, WM.y + (y - WM.h / 2) / WM.k];
const wmXY = (x, y) => [(x - WM.x) * WM.k + WM.w / 2, (y - WM.y) * WM.k + WM.h / 2];
const wmFit = () => { const B = WORLD.bounds; return Math.min(WM.w / (B[2] - B[0]), WM.h / (B[3] - B[1])); };
const wmClampK = k => clamp(k, wmFit() * 0.95, WM_KMAX);
function wmHold() { const B = WORLD.bounds; WM.x = clamp(WM.x, B[0], B[2]); WM.y = clamp(WM.y, B[1], B[3]); }   // (the middle of the view stays in the county)
function wmZoom(f, x = WM.w / 2, y = WM.h / 2) {
  const p = wmWorld(x, y); WM.k = wmClampK(WM.k * f);
  WM.x = p[0] - (x - WM.w / 2) / WM.k; WM.y = p[1] - (y - WM.h / 2) / WM.k; wmHold();
}
function wmSize() {
  const box = WM.cv.parentNode, w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight), d = Math.min(2, devicePixelRatio || 1);
  if (WM.w === w && WM.h === h && WM.d === d) return;
  WM.w = w; WM.h = h; WM.d = d; WM.cv.width = Math.round(w * d); WM.cv.height = Math.round(h * d);
  if (WM.k) WM.k = wmClampK(WM.k);
}
function wmOpen() {
  if (!canPause() || !$('overlay').hidden) { WORLD.big = false; return; }
  if (!WM.el) wmBuild();
  pauseHold(); WM.open = true; WORLD.big = true; WM.el.hidden = false; WM.iconT = -1e9; WM.side = ''; WM.sel = null; WM.hover = null; WM.keys = {}; WM.keyed = false; WM.ptr.clear();
  wmSize();
  const first = !WM.k || WM.was !== WORLD; WM.was = WORLD;
  if (first) { const B = WORLD.bounds; WM.k = wmFit(); WM.x = (B[0] + B[2]) / 2; WM.y = (B[1] + B[3]) / 2; }   // (the first time, the whole county)
  else if (WM.k > wmFit() * 1.3) { WM.x = S.x; WM.y = S.y; }
  WM.el.querySelector('.wm-help').textContent = wmHelpText(); mcMap();
  if (WM.cv.focus) WM.cv.focus({preventScroll: true});
}
function wmClose() {
  if (WORLD) WORLD.big = false;
  if (!WM.open) return;
  WM.open = false; WM.el.hidden = true; WM.ptr.clear(); WM.keys = {};
  resumeRace();
}
// Each frame, first thing in drawWorldHud: true while the map is up (it draws itself and the corner map is left out)
function wmFrame(dt) {
  if (WORLD.big && !WM.open) wmOpen(); else if (!WORLD.big && WM.open) wmClose();
  if (!WM.open) { wmVisits(dt); if (!PAUSED) wayStep(dt); return false; }
  wmSize(); wmMove(Math.min(dt, 0.05)); wmSide(); wmDraw();
  return true;
}
// After the corner map and the story's cards: the turns, and the dark moment as fast travel sets you down
function wmGuide(dt) {
  wayCard();
  if (WM.fade <= 0) return;
  WM.fade -= Math.min(dt, 0.05) / 0.9;
  ctx.save(); ctx.globalAlpha = clamp(WM.fade * 1.7, 0, 1); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); ctx.restore();
}

// Choosing: an icon near the spot, or the spot itself (a pin on the nearest road if one is close)
function wmIconAt(x, y, r) {
  let best = null, bd = r;
  for (const c of mapIcons()) { if (!iconOn(c)) continue; const [a, b] = wmXY(c.x, c.y), d = Math.hypot(a - x, b - y) - (c.id === 'goal' ? 3 : 0); if (d < bd) { bd = d; best = c; } }
  return best;
}
function wmChoose(x, y, r) {
  const c = wmIconAt(x, y, r);
  if (c) { wmSelect(c); return; }
  const [wx, wy] = wmWorld(x, y), q = netAt(wx, wy), near = q && q.d * WM.k < r;
  const n = near ? q.e.o.name.replace(/^The /, 'the ') || 'The road between ' + q.e.o.from + ' and ' + q.e.o.to : 'Open country';
  wmSelect({spot: true, name: 'Waypoint', title: n[0].toUpperCase() + n.slice(1), x: near ? q.x : wx, y: near ? q.y : wy, travel: false});
}
function wmSelect(c) { WM.sel = c; WM.price = travelPrice(c); WM.side = ''; }
function wmGo(c) { WM.x = c.x; WM.y = c.y; wmHold(); }
function wmPick(b) {
  const a = b.dataset.wm, D = wmSave();
  if (b.dataset.cat !== undefined) { const c = b.dataset.cat; if (D.off[c]) delete D.off[c]; else D.off[c] = 1; if (WM.sel && !iconOn(WM.sel)) WM.sel = null; wmKeep(); WM.side = ''; return; }
  if (b.dataset.pin !== undefined) { const c = mapIcons().find(q => q.id === b.dataset.pin); if (c) { wmSelect(c); wmGo(c); if (WM.k < 0.12) WM.k = wmClampK(0.12); } return; }
  if (a === 'close') wmClose(); else if (a === 'in') wmZoom(1.6); else if (a === 'out') wmZoom(1 / 1.6);
  else if (a === 'me') { wmGo(S); if (WM.k < 0.12) WM.k = wmClampK(0.12); }
  else if (a === 'way' && WM.sel) { setWaypoint(WM.sel.x, WM.sel.y, WM.sel.name); WM.side = ''; sfx('switch'); }
  else if (a === 'clear') clearWaypoint();
  else if (a === 'travel' && WM.sel) { if (!fastTravel(WM.sel)) WM.side = ''; }
}
// The panel: the filters, what is chosen, and every place, nearest first. Written again only when something in it changes
function wmSide() {
  const L = mapIcons(), D = wmSave(), sel = WM.sel, w = WM.way;
  if (sel && !sel.spot) { const c = L.find(q => q.id === sel.id); if (c) WM.sel = c; else WM.sel = null; }
  const c = WM.sel, why = c && !c.spot && c.travel !== false ? travelWhy(c, WM.price) : null, key = [L.map(q => q.id + q.name + (q.sub || '')).join(), c && (c.id || c.x + ',' + c.y), why, w && w.x + ',' + w.y, JSON.stringify(D.off), Object.keys(wmSeen()).length].join('|');
  if (key === WM.side) return;
  WM.side = key;
  const el = WM.el, act = document.activeElement, had = act && el.contains(act) && act.dataset ? ['wm', 'pin', 'cat'].filter(k => act.dataset[k] !== undefined).map(k => `[data-${k}="${CSS.escape(act.dataset[k])}"]`)[0] : null;
  const cats = [...new Set(L.map(q => q.cat).filter(Boolean))].sort((a, b) => (Object.keys(MAP_CATS).indexOf(a) + 99) % 99 - (Object.keys(MAP_CATS).indexOf(b) + 99) % 99);
  el.querySelector('.wm-chips').innerHTML = cats.map(k => `<button type="button" data-cat="${netEsc(k)}" aria-pressed="${!D.off[k]}" class="${D.off[k] ? '' : 'on'}">${netEsc(MAP_CATS[k] || k[0].toUpperCase() + k.slice(1))}</button>`).join('');
  let h = '';
  if (c) {
    const P = WM.price, mine = w && Math.hypot(w.x - c.x, w.y - c.y) < 1;
    h = `<h3>${netEsc(c.title || c.name)}</h3>${c.sub ? `<p>${netEsc(c.sub)}</p>` : ''}<p>${distText(P.km * 1000)} by road · about ${minText(P.time)}</p>
      <div class="wm-acts">${mine ? '<button type="button" data-wm="clear">Clear waypoint</button>' : '<button type="button" data-wm="way" class="go">Set waypoint</button>'}
      ${c.spot || c.travel === false ? '' : `<button type="button" data-wm="travel"${why ? ' disabled' : ''}>Fast travel${SM3.on && !why ? ` · ${fmt$(P.cash)}` : ''}</button>`}</div>
      ${why ? `<p class="why">${netEsc(why)}</p>` : !c.spot && c.travel !== false && SM3.on ? `<p>By flatbed: ${P.min} minutes. You'd be there at <span class="wm-eta" data-min="${P.min}">${s3TimeText(s3Clock() + P.min)}</span>.</p>` : ''}`;
  } else h = `<p>${PAD.live ? 'Move the cross over a place, or anywhere on the map, to choose it.' : `${touchOn() ? 'Tap' : 'Click'} a place, or anywhere on the map, to set a waypoint.`}</p>`;
  if (w && !(c && Math.hypot(w.x - c.x, w.y - c.y) < 1)) h += `<div class="wm-way"><span>Waypoint: ${netEsc(w.name === 'Waypoint' ? 'a spot on the map' : w.name)}${w.route ? ' · ' + distText(w.route.len - w.u) : ''}</span><button type="button" data-wm="clear">Clear</button></div>`;
  el.querySelector('.wm-card').innerHTML = h;
  const seen = wmSeen(), near = L.filter(iconOn).map(q => ({q, d: Math.hypot(q.x - S.x, q.y - S.y)})).sort((a, b) => a.d - b.d);
  el.querySelector('.wm-list').innerHTML = near.map(({q, d}) => `<button type="button" data-pin="${netEsc(q.id)}" class="${c && q.id === c.id ? 'on' : ''}"><i style="background:${/^#[0-9a-f]{3,8}$/i.test(q.col || '') ? q.col : '#e0b72a'}"></i><span>${netEsc(q.name)}</span><small>${distText(d)}${q.travel === false ? '' : seen[q.id] ? ' · visited' : ''}</small></button>`).join('');
  if (had) { const b = el.querySelector(had); if (b && !b.disabled) b.focus({preventScroll: true}); else WM.cv.focus({preventScroll: true}); }
}
// The keys, before anything else hears them (capture): the game is paused underneath
addEventListener('keydown', e => {
  if (!WM.open || !$('settings').hidden) return;
  e.stopImmediatePropagation();
  const c = e.code, on = document.activeElement, btn = on && on.tagName === 'BUTTON' && WM.el.contains(on);
  if (c === 'Tab') {   // round and round inside the map
    const bs = [...WM.el.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent), i = bs.indexOf(on);
    e.preventDefault(); if (bs.length) bs[(i + (e.shiftKey ? -1 : 1) + bs.length + (i < 0 && e.shiftKey ? 1 : 0)) % bs.length].focus(); return;
  }
  if (btn && (c === 'Enter' || c === 'Space' || c === 'NumpadEnter')) return;   // (the button's own press)
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  if (keyMap(c) === 'KeyM' || c === 'Escape' || c === 'Backspace' || c === 'Backquote') { if (!e.repeat) { sfx('switch'); wmClose(); } return; }
  const pan = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd'}[c];
  if (pan) { WM.keys[pan] = true; WM.keyed = true; if (btn) WM.cv.focus({preventScroll: true}); }
  else if (c === 'Equal' || c === 'NumpadAdd') { WM.keyed = true; wmZoom(1.35); } else if (c === 'Minus' || c === 'NumpadSubtract') { WM.keyed = true; wmZoom(1 / 1.35); }
  else if (e.repeat) return;
  else if (c === 'KeyC') wkAsS(() => wmGo(S));
  else if (c === 'KeyX' || c === 'Delete') clearWaypoint();
  else if (c === 'KeyT') { if (WM.sel) wkAsS(() => { if (!fastTravel(WM.sel)) WM.side = ''; }); }
  else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') wkAsS(() => {   // at the crosshair: choose it, and once chosen, go there
    const s = WM.sel, p = s && wmXY(s.x, s.y);
    WM.keyed = true;
    if (s && Math.hypot(p[0] - WM.w / 2, p[1] - WM.h / 2) < 18) { setWaypoint(s.x, s.y, s.name); WM.side = ''; sfx('switch'); } else wmChoose(WM.w / 2, WM.h / 2, 18);
  });
}, true);
addEventListener('keyup', e => { const k = {ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd'}[e.code]; if (k) WM.keys[k] = false; }, true);
addEventListener('blur', () => { WM.keys = {}; });
function wmMove(dt) {
  const K = WM.keys, x = (K.r ? 1 : 0) - (K.l ? 1 : 0), y = (K.d ? 1 : 0) - (K.u ? 1 : 0);
  if (x || y) { WM.x += x * 620 * dt / WM.k; WM.y += y * 620 * dt / WM.k; wmHold(); }
}

// The drawing: the land (the corner map's own colors), the water and every road as lines, so they stay sharp however
// close you look, then the route, the icons and their names
function wmPaths() {
  const W = WORLD; if (W.mapPaths) return W.mapPaths;
  const N = roadNet(), P = {ring: new Path2D(), link: new Path2D(), dirt: new Path2D(), track: new Path2D(), town: new Path2D(), river: new Path2D(), names: []};
  const thin = pts => {   // points that hardly bend the line are left out
    const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
    while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = segDist(pts[i][0], pts[i][1], pts[a][0], pts[a][1], pts[b][0], pts[b][1]); if (d > m) { m = d; k = i; } } if (m > 0.35) { keep[k] = 1; st.push([a, k], [k, b]); } }
    return pts.filter((q, i) => keep[i]);
  };
  const put = (path, pts) => thin(pts).forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y));
  for (const e of N.edges) { const o = e.o, k = o.R && o.R.kind; put(o.L ? o.L.ring ? P.ring : P.link : k === 'willow' || k === 'suburb' || k === 'city' ? P.town : isDirtMap(k) ? P.dirt : P.track, e.pts); }
  put(P.river, W.river.pts);
  const best = new Map();   // each named street's longest piece, to write its name along
  for (const e of N.edges) if (e.o.R && e.o.R.segs.some(g => g.li !== undefined)) { const b = best.get(e.o); if (!b || e.len > b.len) best.set(e.o, e); }
  for (const [o, e] of best) { const p = lineAt(e, e.len / 2); P.names.push({name: o.name, x: p.x, y: p.y, h: Math.abs(p.h) > Math.PI / 2 ? p.h + Math.PI : p.h, len: e.len}); }
  return (W.mapPaths = P);
}
function wmDraw() {
  const W = WORLD, keep = ctx, g = WM.g, d = WM.d, k = WM.k, P = wmPaths(), B = W.bounds; worldMapCanvas();
  ctx = g;   // (the story's marks draw on the global one)
  try {
    g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.fillStyle = '#14181a'; g.fillRect(0, 0, WM.w, WM.h);
    const [ox, oy] = wmXY(0, 0), world = () => g.setTransform(d * k, 0, 0, d * k, d * ox, d * oy), flat = () => g.setTransform(d, 0, 0, d, 0, 0);
    world(); g.imageSmoothingEnabled = true; g.drawImage(W.mapLand, B[0], B[1], B[2] - B[0], B[3] - B[1]);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (path, col, wide, least) => { g.strokeStyle = col; g.lineWidth = Math.max(least / k, wide); g.stroke(path); };
    line(P.river, '#4f8fc0', W.river.w * 2, 1.5);
    g.fillStyle = '#4f8fc0'; for (const R of W.regions) { const q = (RACEWAYS[R.kind] || {}).lake; if (q) { g.beginPath(); g.ellipse(q.x + R.ox, q.y + R.oy, q.rx, q.ry, 0, 0, 7); g.fill(); } }
    if (k > 0.1) { const c = 'rgba(10,12,12,0.55)', m = 2.4 / k; line(P.link, c, 8 + m, 3); line(P.town, c, 9 + m, 2.6); line(P.track, c, 10 + m, 3); line(P.dirt, c, 7 + m, 3); line(P.ring, c, 15 + m, 4.5); }
    line(P.dirt, '#d8b27c', 7, 1.3); line(P.track, '#f2efe6', 10, 1.4); line(P.town, '#f2efe6', 9, 0.8); line(P.link, '#e3d9b2', 8, 1.3); line(P.ring, '#f0b04a', 15, 2.4);
    const w = WM.way;
    if (w && w.route) {   // from where you are on
      const R = w.route, p = new Path2D(), a = lineAt(R, w.u); p.moveTo(a.x, a.y); let lx = a.x, ly = a.y;
      for (let i = a.k + 1; i < R.pts.length; i++) { const [x, y] = R.pts[i]; if (i < R.pts.length - 1 && Math.hypot(x - lx, y - ly) * k < 2) continue; p.lineTo(x, y); lx = x; ly = y; }
      line(p, 'rgba(20,8,34,0.85)', 0, 7); line(p, WAY_COL, 0, 4);
      g.setLineDash([5 / k, 5 / k]); g.strokeStyle = WAY_COL; g.lineWidth = 2 / k; g.beginPath(); g.moveTo(S.x, S.y); g.lineTo(a.x, a.y); g.moveTo(R.end.x, R.end.y); g.lineTo(w.x, w.y); g.stroke(); g.setLineDash([]);
    }
    flat(); g.textBaseline = 'alphabetic';
    if (k > 0.55) {   // street names along the streets
      g.textAlign = 'center'; g.font = '600 11px system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(12,14,14,0.85)'; g.fillStyle = '#efe9d6';
      for (const q of P.names) { const [x, y] = wmXY(q.x, q.y); if (x < -60 || y < -60 || x > WM.w + 60 || y > WM.h + 60 || g.measureText(q.name).width > q.len * k) continue; g.save(); g.translate(x, y); g.rotate(q.h); g.strokeText(q.name, 0, 4); g.fillText(q.name, 0, 4); g.restore(); }
    }
    wmMarks(g);
  } finally { ctx = keep; }
}
function wmMarks(g) {
  const L = mapIcons().filter(iconOn), seen = wmSeen(), r = touchOn() ? 9 : 8, sel = WM.sel, taken = [];
  const view = L.map(c => ({c, p: wmXY(c.x, c.y)})).filter(q => q.p[0] > -20 && q.p[1] > -20 && q.p[0] < WM.w + 20 && q.p[1] < WM.h + 20);
  const rank = q => sel && q.c.id && q.c.id === sel.id ? 0 : WM.hover && WM.hover.id === q.c.id ? 1 : q.c.id === 'goal' || q.c.id === 'drop' ? 2 : q.c.id.startsWith && q.c.id.startsWith('s:') ? 3 : q.c.R ? 4 : 5;
  view.sort((a, b) => rank(a) - rank(b));
  for (const {c, p: [x, y]} of [...view].reverse()) {
    if (sel && sel.id && sel.id === c.id) { g.strokeStyle = WAY_COL; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.stroke(); }
    g.save();
    if (c.draw) c.draw(x, y, r);
    else { g.fillStyle = c.col || '#e0b72a'; g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r * 0.85, 0, 7); g.fill(); g.stroke(); if (c.icon) { g.fillStyle = '#111'; g.textAlign = 'center'; g.font = `700 ${r + 2}px system-ui, sans-serif`; g.fillText(String(c.icon).slice(0, 2), x, y + r * 0.42); } }
    g.restore();
    if (seen[c.id] && c.travel !== false) { g.fillStyle = '#95c46e'; g.strokeStyle = '#111'; g.lineWidth = 1; g.beginPath(); g.arc(x + r * 0.8, y - r * 0.8, 2.6, 0, 7); g.fill(); g.stroke(); }   // (a green dot: you can fast travel there)
  }
  // The names: the ones that matter most first, right of the icon, or left, below or above it, or not at all where there is no room
  g.font = `600 ${touchOn() ? 11 : 12}px system-ui, sans-serif`; g.textAlign = 'left';
  for (const {p: [x, y]} of view) taken.push([x - r, y - r, x + r, y + r]);
  for (const {c, p: [x, y]} of view) {
    const w = g.measureText(c.name).width;
    const at = [[x + r + 5, y - 7], [x - r - 5 - w, y - 7], [x - w / 2, y + r + 3], [x - w / 2, y - r - 18]].find(([a, b]) => a > 2 && a + w < WM.w - 2 && !taken.some(t => a - 3 < t[2] && a + w + 3 > t[0] && b < t[3] && b + 15 > t[1]));
    if (!at) continue;
    taken.push([at[0] - 3, at[1], at[0] + w + 3, at[1] + 15]);
    g.fillStyle = 'rgba(12,14,16,0.66)'; g.fillRect(at[0] - 3, at[1], w + 6, 15); g.fillStyle = c.id === 'goal' ? '#ffe48a' : c.R && WORLD.ctx === c.R ? '#ffc94a' : '#fff4d8'; g.fillText(c.name, at[0], at[1] + 11.5);
  }
  for (const [N, q] of netVisible()) {   // online: the other players
    const [x, y] = wmXY(q.x, q.y); g.fillStyle = ogDot(N) || '#e8e4da'; g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f4efe4'; g.textAlign = 'center'; g.fillText(N.name, x, y - 9);
  }
  if (sel && sel.spot) { const [x, y] = wmXY(sel.x, sel.y); g.strokeStyle = WAY_COL; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); }
  if (WM.way) { const [x, y] = wmXY(WM.way.x, WM.way.y); wayPin(x, y, 8); }
  // you: an arrow with a slow ring
  const [px, py] = wmXY(S.x, S.y);
  g.strokeStyle = 'rgba(255,154,46,0.6)'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 12 + 3 * Math.sin(performance.now() / 200), 0, 7); g.stroke();
  g.save(); g.translate(px, py); g.rotate(S.h); g.fillStyle = '#ff9a2e'; g.strokeStyle = '#1a1206'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -6.5); g.lineTo(-4, 0); g.lineTo(-7, 6.5); g.closePath(); g.fill(); g.stroke(); g.restore();
  if (WM.keyed) { const x = WM.w / 2, y = WM.h / 2; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 9, 0, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + a * 5, y + b * 5); g.lineTo(x + a * 14, y + b * 14); } g.stroke(); }   // (the crosshair, once the keys are used)
}
