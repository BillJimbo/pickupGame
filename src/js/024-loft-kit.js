/* ---------- the loft kit ---------- */
// Low, curved cars (the Italian ones) are described once, as a smooth body (car.smooth, see 200-smooth-bodies.js).
// loftBoxes() works the box model for the Retro look and the Classic renderer out of that same profile, so both have the
// same shape, lamps and seams:
//   the body in steps along its length, with stepped round wheel openings and dark wells; the greenhouse in tiers of
//   glass with its pillars, roof and sail panels; the decals as thin boxes on the faces of the steps; the smooth parts
//   as boxes; the pop-up lamps, raised.
//   loftBoxes(id, S, {axles, track, tw, r, tiers, skip, extra}) -> parts. skip(entry) true: leave a smooth decal or part
//   out of the boxes; opts.box on a decal or part names another box kind (0: leave it out); extra: more parts at the end.
// loftCab(P, S) -> the cab3d parts: the same with one windshield pane. defineLoft(id, def) does all of it and calls defineCar.
const LOFT_KIND = {paint: 'p', paint2: 'p', white: 'w', chrome: 'c', rim: 'c', cover: 'c', amber: 'am', red: 'tl', dred: 'tr', clear: 'w', plate: 'w', lens: 'hl', glass: 'g', seam: 'k', cloth: 'rk'};
const loftAt = (K, u, d = 0) => {   // a knot list (or number) read at u, straight between the knots
  if (K === undefined) return d;
  if (typeof K === 'number') return K;
  if (u <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * (u - a) / (b - a || 1); }
  return K[K.length - 1][1];
};
const loftPlan = (S, u) => {   // the body's half width at u, with the ends rounded off
  const end = (a, b, m) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return Math.pow(Math.max(0, 1 - Math.pow(t, m)), 1 / m); };
  return S.W * loftAt(S.wv, u, 1) * (u > S.nose[0] ? end(...S.nose) : u < S.tail[0] ? end(...S.tail) : 1);
};
// Distance round the plan from the center line (as nose and tail decals are measured) to a place across the car
const loftAcross = (S, front) => {
  const [a, b] = front ? S.nose : S.tail, P = [[0, 0]], n = 240;
  let d = 0, pu = b, pv = 0;
  for (let i = 1; i <= n; i++) { const u = b + (a - b) * Math.pow(i / n, 3), v = loftPlan(S, u); d += Math.hypot(u - pu, v - pv); P.push([d, v]); pu = u; pv = v; }
  return s => Math.sign(s) * loftAt(P, Math.abs(s));
};
function loftBoxes(id, S, o) {
  const B = [], q = x => +x.toFixed(4), put = (k, ...x) => { if (x[1] - x[0] > 0.0025 && x[3] - x[2] > 0.0025 && x[5] - x[4] > 0.0025) B.push([k, ...x.map(q)]); };
  const pair = (k, u0, u1, v0, v1, z0, z1) => { put(k, u0, u1, v0, v1, z0, z1); put(k, u0, u1, -v1, -v0, z0, z1); };
  const kind = (m, e) => e && e.box !== undefined ? e.box : LOFT_KIND[m] || 'k';
  const tipF = S.nose[1], tipR = S.tail[1], R0 = i => Array.isArray(S.arch[0]) ? S.arch[i] : S.arch;
  const arches = o.axles.map((a, i) => ({a, R: R0(i)[0], z: R0(i)[1]}));
  // Steps along the length: finer where the top or the plan turns quickly
  let U = [tipR, tipF, ...arches.flatMap(A => [A.a - A.R, A.a + A.R])].concat(o.cuts || []).sort((a, b) => a - b);
  const split = (a, b, n) => {
    const dz = Math.abs(loftAt(S.zs, a) - loftAt(S.zs, b)), dv = Math.abs(loftPlan(S, a) - loftPlan(S, b));
    if (n > 5 || b - a < 0.05 || (dz < 0.05 && dv < 0.09 && b - a < 0.9)) return [a];
    const m = (a + b) / 2; return [...split(a, m, n + 1), ...split(m, b, n + 1)];
  };
  U = U.filter((u, i) => !i || u - U[i - 1] > 0.004);
  const st = []; for (let i = 0; i + 1 < U.length; i++) st.push(...split(U[i], U[i + 1], 0)); st.push(U[U.length - 1]);
  const slabs = [];
  for (let i = 0; i + 1 < st.length; i++) {
    const a = st[i], b = st[i + 1], m = (a + b) / 2, e = m > 0 ? a + (b - a) * 0.6 : a + (b - a) * 0.4;
    slabs.push({a, b, hw: Math.max(0.05, loftPlan(S, a < S.tail[0] || b > S.nose[0] ? e : m)), z1: loftAt(S.zs, m) + loftAt(S.cr, m) * 0.5, z0: loftAt(S.zb, m), arch: arches.find(A => Math.abs(m - A.a) < A.R)});
  }
  const well = o.track - o.tw - 0.03;
  for (const s of slabs) {
    if (!s.arch) { put('p', s.a, s.b, -s.hw, s.hw, s.z0, s.z1); continue; }
    const A = s.arch, top = A.z + A.R;   // over a wheel: the body above the opening, and the opening's round edge in steps
    put('p', s.a, s.b, -s.hw, s.hw, Math.min(top, s.z1 - 0.03), s.z1);
  }
  for (const A of arches) {
    put('k', A.a - A.R, A.a + A.R, -well, well, loftAt(S.zb, A.a) + 0.03, A.z + A.R);
    const hw = Math.min(loftPlan(S, A.a - A.R * 0.8), loftPlan(S, A.a + A.R * 0.8));
    for (const [x0, x1] of [[0.9, 1], [0.74, 0.9], [0.5, 0.74]]) { const z = A.z + A.R * Math.sqrt(1 - x0 * x0) * 0.98; for (const g of [-1, 1]) { const c = [A.a + g * A.R * x0, A.a + g * A.R * x1]; pair('p', Math.min(...c), Math.max(...c), well, hw, x0 === 0.9 ? Math.min(loftAt(S.zb, A.a), A.z) : z, A.z + A.R); } }
  }
  // The greenhouse in tiers: each reaches from the windshield to the rear glass at its middle height
  const G = S.gh, belt = Math.max(loftAt(S.zs, G.side[0]), loftAt(S.zs, G.side[1])) - 0.01, zTop = Math.max(...G.zr.map(p => p[1])), n = o.tiers || 5, zRoof = zTop - 0.035;
  const uTop = G.zr.find(p => p[1] === zTop)[0], edge = (z, f) => { let u = uTop; const lim = f ? G.zr[G.zr.length - 1][0] : G.zr[0][0], d = f ? 0.01 : -0.01; while ((f ? u < lim : u > lim) && loftAt(G.zr, u) > z) u += d; return u; };
  const bodyTop = u => loftAt(S.zs, u), post = {k: G.mat === 'black' || G.mat === 'cloth' ? 'rk' : 'r'};
  for (let i = 0; i < n; i++) {
    const z0 = belt + (zRoof - belt) * i / n, z1 = belt + (zRoof - belt) * (i + 1) / n, zm = (z0 + z1) / 2, uF = edge(zm, 1), uB = edge(zm, 0), f = (i + 0.5) / n;
    const w = u => loftAt(G.Wb, u) + (loftAt(G.Wt, u) - loftAt(G.Wb, u)) * f, hw = w(Math.min(0.2, uF));
    const uS = Math.max(uB, G.side[1] + (G.side[2] || 0) * (zm - G.side[3]));   // the side glass's rear edge at this height
    put('g', Math.min(uS, uF - 0.1), uF, -hw, hw, z0, z1);
    pair(post.k, uF - 0.075, uF + 0.004, hw - 0.03, hw + 0.004, z0, z1);
    if (uS - uB > 0.03) { const wb = Math.min(w(uS), w(uB + 0.05) + 0.03); if (G.rw && uB < G.rw[0]) { put('g', uB, uS, -wb + 0.09, wb - 0.09, z0, z1 - 0.004); pair(post.k, uB, uS, wb - 0.09, wb, z0, z1); } else put(post.k, uB, uS, -wb, wb, z0, z1); }
    for (const [a, b, m] of G.pillars || []) if (a > uS && b < uF) pair(m === 'paint' ? 'r' : 'rk', a, b, hw - 0.01, hw + 0.004, z0, z1);
  }
  const rF = edge(zRoof, 1), rB = Math.max(edge(zRoof, 0), G.rw ? G.rw[0] : -9);
  { const hw = loftAt(G.Wt, uTop); put(post.k, rB, rF, -hw, hw, zRoof, zTop - 0.012); put(post.k, Math.max(rB, edge(zTop - 0.012, 0)), Math.min(rF, edge(zTop - 0.012, 1)), -hw + 0.05, hw - 0.05, zTop - 0.012, zTop); }
  if (G.roofGlass) put(G.rgMat ? 'rk' : 'rg', ...G.roofGlass, -loftAt(G.Wt, uTop) + 0.07, loftAt(G.Wt, uTop) - 0.07, zTop - 0.01, zTop + 0.004);   // a sunroof or a cloth top
  if (G.back) put('g', G.zr[0][0] - 0.008, G.zr[0][0], -loftAt(G.Wt, G.zr[0][0]) + G.back.inset, loftAt(G.Wt, G.zr[0][0]) - G.back.inset, ...G.back.win);
  // The decals: cut to each step's own face
  const mirrored = (a0, a1, e) => !e.one && a0 >= 0;
  const nAcross = loftAcross(S, true), tAcross = loftAcross(S, false);
  for (const d of S.decals || []) {
    const [place, a0, a1, b0, b1, m, e = {}] = d, k = kind(m, e), off = 0.002 + (e.off ? Math.min(0.004, e.off * 0.5) : 0);
    if (!k || (o.skip && o.skip(d))) continue;
    if (place === 'side') {
      for (const s of slabs) {
        const u0 = Math.max(a0, s.a), u1 = Math.min(a1, s.b), z0 = Math.max(b0, s.arch ? s.arch.z + s.arch.R : s.z0), z1 = Math.min(b1, s.z1);
        if (u1 - u0 < 0.0015 || z1 - z0 < 0.004) continue;
        if (e.s !== -1) put(k, u0, u1, s.hw, s.hw + off + 0.002, z0, z1);
        if (e.s !== 1) put(k, u0, u1, -s.hw - off - 0.002, -s.hw, z0, z1);
      }
    } else if (place === 'top') {
      for (const s of slabs) for (const g of mirrored(b0, b1, e) ? [1, -1] : [1]) {
        const u0 = Math.max(a0, s.a), u1 = Math.min(a1, s.b), v = [b0 * g, b1 * g].sort((x, y) => x - y), v0 = Math.max(v[0], -s.hw), v1 = Math.min(v[1], s.hw);
        put(k, u0, u1, v0, v1, s.z1, s.z1 + off + 0.002);
      }
    } else {
      const F = place === 'nose', at = F ? nAcross : tAcross, list = F ? slabs.filter(s => s.b > S.nose[0]).reverse() : slabs.filter(s => s.a < S.tail[0]);
      for (const g of mirrored(a0, a1, e) ? [1, -1] : [1]) {
        const v = [at(a0) * g, at(a1) * g].sort((x, y) => x - y);
        let ph = 0, pz = 0;   // what the steps nearer the tip already cover
        for (const s of list) {
          const f = F ? [s.b, s.b + off + 0.003] : [s.a - off - 0.003, s.a], z0 = Math.max(b0, s.z0), z1 = Math.min(b1, s.z1);
          // the face shows above the last step, and outside it
          for (const [c0, c1, y0, y1] of [[-ph, ph, Math.max(z0, pz), z1], [ph, s.hw, z0, z1], [-s.hw, -ph, z0, z1]]) put(k, ...f, Math.max(v[0], c0), Math.min(v[1], c1), y0, y1);
          ph = Math.max(ph, s.hw); pz = Math.max(pz, s.z1);
        }
      }
    }
  }
  // The solid parts
  for (const p of S.parts || []) {
    let [t, u0, u1, v0, v1, z0, z1, m, e = {}] = p; const k = kind(m, e);
    // (a lamp or plate set into the nose or tail: its box stands on the face, or Classic paints the panel behind it over it)
    if (u0 < tipR && u1 > tipR && u1 < tipR + 0.05) u1 = tipR - 0.005;
    if (u1 > tipF && u0 < tipF && u0 > tipF - 0.05) u0 = tipF + 0.005;
    if (!k || (o.skip && o.skip(p))) continue;
    const dz = e.zf !== undefined ? e.zf - z1 : e.rise || 0, run = e.run || 0, N = Math.min(8, Math.max(1, Math.ceil(Math.abs(dz) / 0.045), Math.ceil(Math.abs(run) / 0.05)));
    for (let i = 0; i < N; i++) {
      const f = N > 1 ? (i + 0.5) / N : 0, box = run ? [u0 + run * f, u1 + run * f, v0, v1, z0 + (z1 - z0) * i / N, z0 + (z1 - z0) * (i + 1) / N]
        : [u0 + (u1 - u0) * i / N, u0 + (u1 - u0) * (i + 1) / N, v0, v1, z0 + (e.rise ? dz * f : 0), z1 + dz * f];
      put(k, ...box); if (v0 >= 0 && !e.one) put(k, box[0], box[1], -box[3], -box[2], box[4], box[5]);
    }
  }
  // Pop-up lamps, raised: a painted cover with its lens in front
  if (S.popups) {
    const P = S.popups, [uB, uL] = P.u, zf = bodyTop(uL), w1 = loftPlan(S, uL) - 0.03;
    pair('pp', uB, P.front - 0.01, P.vIn, w1, zf - 0.02, bodyTop(uB) + P.rise * 0.8);
    pair('pl', P.front - 0.01, P.front, P.vIn + 0.025, w1 - 0.025, zf + 0.03, bodyTop(uB) + P.rise * 0.8 - 0.02);
  }
  return B.concat(o.extra || []);
}
// The cab's parts: no stepped glass but one pane from the windshield's foot to the roof, and a header over it, so the
// cockpit finds one windshield tall enough to sit behind (these roofs are barely 30 cm above the hood)
function loftCab(P, S) {
  const G = S.gh, uF = G.side[0], zt = Math.max(...G.zr.map(p => p[1])), hw = loftAt(G.Wb, uF - 0.3), wt = loftAt(G.Wt, 0), z0 = Math.min(loftAt(S.zs, uF), zt - 0.28);
  return P.filter(p => p[0] !== 'g').concat([['g', G.side[1], uF, -hw, hw, z0, zt - 0.005], [G.mat ? 'rk' : 'r', G.side[1], uF - 0.45, -wt, wt, zt - 0.005, zt + 0.02]]);
}
// defineCar for a car whose smooth body is its only model: fills in the box model and the cab. car.shape needs track, tw,
// axles and hub; loft holds loftBoxes's options
function defineLoft(id, def, loft = {}) {
  const c = def.car, h = c.shape;
  h.parts = loftBoxes(id, c.smooth, Object.assign({axles: h.axles, track: h.track, tw: h.tw, r: c.r}, loft));
  h.ordered = true;
  c.smooth.liner = {round: true};
  c.cab3d = {parts: loftCab(h.parts, c.smooth)};
  return defineCar(id, def);
}
