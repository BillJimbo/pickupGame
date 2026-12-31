/* ---------- the pickup kit ---------- */
// Most of a pickup is the same few pieces: two fenders and a hood, an upright cab, a box behind it. truckKit(s) builds
// those from a truck's own measurements, in both of its models (the box model and the smooth body), on top of offKit()
// (023). The car's file then adds what tells one truck from another: its face, its lamps, trim, wheels and stripes.
//
// const T = truckKit({...});  (meters; u forward from mid-wheelbase, v right, z up). The fields:
//   wb, W           wheelbase; the body's half width
//   nose, tail      where the sheet metal ends (the bumpers are the car's own); nb, tb: how low it reaches there
//   sill            the bottom of the doors;  belt: the window line;  r: the tire's radius
//   PF, PR          the wheel openings' outlines (TK.flat, TK.round);  flare: K.arch's flare, or {f, r}
//   fz, hz          knots [[u, z], ...]: the fender tops and the hood's top, from the cowl to the nose
//   hw, step        the hood's half width; step: how far the hood stands in from the fenders (0: one flat top)
//   cab             {u0, u1: its back and the front of the doors, foot, head: the windshield's, top, hb, ht: the glass's half
//                   width at the belt and the roof, qr: the side glass's rear edge, W, doors: [shut lines], handles: [[u0, u1]],
//                   hm: their material, hzz: their height, pillars: [[u0, u1, 'trim' | 'paint' | 'chrome']], win: [z0, z1, hw], roof}
//   bed             {kind: 'fleet' | 'step' | 'dually', u1: its front, rail, floor, wall, hb: a step box's half width, Wd: a dually's
//                   half width, tubs, cap: rail caps, gate: the tailgate's half width}, or null: no bed, a wagon's back
//   front, rear     'ifs' | 'solid' | '2wd' and the rear axle's options;  dv, tc: 4x4
// It returns offKit's tools (box, add, dec, lamp...) with T.bar, T.grid, T.bumper, T.mirror, T.side added, and
// T.shape(o), T.smooth(o): the two models, to go into defineCar;  T.cab3d(id) after it.
const TK = {
  // A flat-topped opening: half its length, its top, the bottom at each side, how much of each corner is cut
  flat: (h, top, z0, z1 = z0, c = 0.17) => [[-h, z0], [-h * 0.95, top - c], [-h * 0.68, top - 0.012], [-h * 0.5, top], [h * 0.5, top], [h * 0.68, top - 0.012], [h * 0.95, top - c], [h, z1]],
  // A round one: radius R about a center zc up, stopping at height z0
  round: (R, zc, z0, n = 12) => Array.from({length: n + 1}, (_, i) => { const a0 = Math.asin(clamp((z0 - zc) / R, -1, 1)), a = Math.PI - a0 - (Math.PI - 2 * a0) * i / n; return [+(R * Math.cos(a)).toFixed(4), +(zc + R * Math.sin(a)).toFixed(4)]; }),
  // The nose the Syclone and the Typhoon share (n: the sheet metal's front, z: how far to lift it all)
  sonoma: (T, n, tail) => { const {add} = T;
    add('black', n - 0.02, n + 0.012, -0.8, 0.8, 0.6, 0.795, {t: 'round', rr: 0.012}); T.grid('trim', n + 0.02, 0.47, 0.61, 0.785, 4, 0, 0.012); add('acc1', n + 0.018, n + 0.026, -0.13, 0.13, 0.68, 0.73, {k: 'tr'});
    add('lens', n + 0.006, n + 0.022, 0.52, 0.75, 0.665, 0.785, {t: 'round', rr: 0.012, lens: 1}); add('amber', n + 0.006, n + 0.018, 0.52, 0.75, 0.61, 0.65); add('amber', n - 0.1, n - 0.02, 0.846, 0.87, 0.64, 0.76);
    T.bumper('paint', 1, n + 0.095, 0.85, 0.36, 0.585, {d: 0.13, sw: 0.045, rr: 0.035}); add('black', n + 0.088, n + 0.099, -0.32, 0.32, 0.4, 0.5); add('trim', n + 0.05, n + 0.098, -0.5, 0.5, 0.548, 0.562);
    add('paint', n - 0.08, n + 0.08, -0.82, 0.82, 0.22, 0.38, {t: 'round', rr: 0.03}); add('black', n + 0.07, n + 0.084, -0.45, 0.45, 0.25, 0.34); add('trim', n + 0.07, n + 0.1, 0.53, 0.66, 0.385, 0.515, {t: 'cyl'}); add('lens', n + 0.085, n + 0.106, 0.545, 0.645, 0.4, 0.5, {t: 'cyl'}); },
  // The 1992-97 Ford F-series face (n: the sheet metal's front, z: how far to lift it): one long rounded front with the lamps
  // and their amber corners flush in it, a chrome grille of two long openings, a wide chrome bumper
  obs: (T, n, z) => { const {add} = T;
    add('chrome', n - 0.01, n + 0.035, -0.64, 0.64, z + 0.79, z + 1.02, {t: 'round', rr: 0.02}); add('black', n + 0.033, n + 0.041, -0.6, 0.6, z + 0.82, z + 0.99); T.grid('chrome', n + 0.05, 0.6, z + 0.82, z + 0.99, 3, 9, 0.011); add('acc1', n + 0.046, n + 0.058, -0.09, 0.09, z + 0.935, z + 0.99, {t: 'round', rr: 0.02, k: 'tl'});
    add('trim', n - 0.02, n + 0.02, 0.645, 0.97, z + 0.785, z + 1.025, {t: 'round', rr: 0.02}); add('lens', n, n + 0.032, 0.655, 0.875, z + 0.8, z + 1.01, {t: 'round', rr: 0.025, lens: 1}); add('amber', n - 0.12, n + 0.012, 0.88, 1.0, z + 0.8, z + 1.01, {t: 'round', rr: 0.02});
    T.bumper('chrome', 1, n + 0.14, 1.0, z + 0.48, z + 0.71, {d: 0.13, sw: 0.05, rr: 0.03}); add('trim', n + 0.132, n + 0.146, -0.58, 0.58, z + 0.66, z + 0.7); add('black', n + 0.132, n + 0.144, 0.3, 0.55, z + 0.52, z + 0.6); T.plate(n + 0.142, z + 0.575, 1);
    add('trim', n - 0.2, n + 0.06, -0.86, 0.86, z + 0.36, z + 0.49, {t: 'round', rr: 0.03}); },
  at: (P, u) => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * (u - a) / (b - a || 1); } return P[P.length - 1][1]; }
};
const truckKit = s => {
  const K = offKit(), {box, add, dec} = K, F = s.wb / 2, R = -F, AX = [R, F], W = s.W, C = s.cab, B = s.bed, cw = C.W || W - 0.012;
  const top = P => Math.max(...P.map(p => p[1])), zA = Math.min(top(s.PF) + 0.07, TK.at(s.fz, F + s.PF[s.PF.length - 1][0]) - 0.03), zAr = top(s.PR) + 0.07, f0 = s.PF[0][0], f1 = s.PF[s.PF.length - 1][0], r0 = s.PR[0][0], r1 = s.PR[s.PR.length - 1][0];
  const flF = s.flare && (s.flare.f || (s.flare.r ? null : s.flare)), flR = s.flare && (s.flare.r || (s.flare.f ? null : s.flare)), nb = s.nb ?? s.sill, tb = s.tb ?? s.sill, step = s.step || 0, hw = s.hw || W - 0.05;
  const fzAt = u => TK.at(s.fz, u), hzAt = u => TK.at(s.hz, u), u1 = C.u1;
  const seam = (u, z0, z1, w = cw) => { box('ks', u, u + 0.008, w, w + 0.004, z0, z1); dec('side', u, u + 0.007, z0, z1, 'seam'); };
  // ---- the front fenders, their tops followed in steps, and the hood between them
  const wide = step > 0.12;   // (fenders of their own beside a narrow hood: each slice runs from the opening up to the crown)
  K.arch(F, s.PF, {v: [W - 0.16, W], zt: wide ? 0 : zA, flare: flF});
  if (wide) for (let i = 0; i < 26; i++) { const a = u1 + (s.nose - u1) * i / 26, b = u1 + (s.nose - u1) * (i + 1) / 26, d = (a + b) / 2 - F, z0 = d < f0 ? s.sill : d > f1 ? nb : TK.at(s.PF, d), z1 = fzAt(F + d);
    if (z1 > z0 + 0.005) box('p', a, b, W - step - 0.02, W, z0, z1); }
  const wv = Math.min(W - 0.18, s.track - s.tw - 0.012), wr = B && B.kind === 'dually' ? s.track - 2 * s.tw - 0.03 : Math.min(W - 0.14, wv);   // (the wells' half widths: clear of the tires)
  box('k', F + f0 + 0.01, F + f1 - 0.01, -wv, wv, Math.min(0.5, s.sill), wide ? top(s.PF) - 0.03 : zA);
  K.sparts.push(['round', s.nose - 0.12, s.nose + 0.004, -(s.noseW || W) + 0.025 + (s.faceIn || 0), (s.noseW || W) - 0.025 - (s.faceIn || 0), nb, (wide ? fzAt(s.nose) : step ? hzAt(s.nose) : fzAt(s.nose)) - 0.006, 'paint', {rr: 0.03}]);   // (the smooth body's blunt nose, faced square)
  const n = s.fn || 6, zN = Math.min(zA, fzAt(s.nose) - 0.03);
  if (!wide) for (let i = 0; i < n; i++) { const a = u1 + (s.nose - u1) * i / n, b = u1 + (s.nose - u1) * (i + 1) / n, z = fzAt((a + b) / 2);
    box('p', a, b, -W, W, Math.min(b > F + f1 ? zN : zA, z - 0.02), z); }
  if (wide) box('p', s.nose - 0.12, s.nose, -(W - step), W - step, nb, Math.min(fzAt(s.nose), hzAt(s.nose))); else if (F + f1 < s.nose) box('p', F + f1, s.nose, -W, W, nb, zN);
  if (wide) box('p', u1 - 0.02, F + f0, -(W - step - 0.01), W - step - 0.01, s.sill, fzAt(F + f0));
  if (!wide && F + f0 > u1) box('p', u1, F + f0, W - 0.16, W, s.sill, zA);
  if (!wide) box('k', u1 + 0.05, s.nose - 0.1, -(W - 0.22), W - 0.22, zN - 0.02, Math.max(zN, Math.min(fzAt(u1), fzAt(s.nose)) - 0.05));
  const ch = C.foot + 0.02, hn = s.hoodU || s.nose - 0.01, m = s.hn || 5;
  for (let i = 0; i < m; i++) { const a = ch + (hn - ch) * i / m, b = ch + (hn - ch) * (i + 1) / m; box('p', a, b, -hw, hw, wide ? Math.max(nb, top(s.PF) - 0.04) : Math.min(fzAt(a), fzAt(b)) - 0.03, hzAt((a + b) / 2)); }
  if (!s.noCowl) box('k', C.foot - 0.04, ch + 0.07, -(hw - 0.06), hw - 0.06, hzAt(ch) - 0.01, hzAt(ch) + 0.012);
  // ---- the cab: doors, the greenhouse in steps, the roof, the back wall and its window
  box('p', C.u0, u1, -cw, cw, s.sill, s.belt);
  if (C.foot > u1 - 0.05) box('p', u1 - 0.02, C.foot + 0.03, -C.hb - 0.02, C.hb + 0.02, s.belt - 0.12, s.belt + 0.006);
  const zt = C.top - 0.07, gz = s.belt + 0.012, N = 6, back = B ? C.u0 : s.tail + 0.02, post = (k, a, b) => { for (let i = 0; i < N; i++) { const w = C.hb + (C.ht - C.hb) * i / N, z0 = gz + (zt - gz) * i / N, z1 = gz + (zt - gz) * (i + 1) / N; box(k, a, b, w - 0.05, w + 0.008, z0, z1 + 0.002); } };
  K.glass({n: s.gn || 8, u0: C.foot, uT: C.head, z0: gz, z1: zt, hw0: C.hb, hw1: C.ht, uR: back + 0.05, pk: C.pk || 'r', pw: 0.065});
  const rk = C.roof || 'r';
  box('k', back + 0.01, u1 - 0.02, -C.hb, C.hb, s.belt - 0.02, gz + 0.004);
  box(rk, back, C.head + 0.03, -C.ht, C.ht, zt, C.top - 0.03); box(rk, back + 0.07, C.head - 0.08, -(C.ht - 0.08), C.ht - 0.08, C.top - 0.03, C.top);
  if (rk === 'rw') box('r', back + 0.06, C.head + 0.02, -(C.ht - 0.03), C.ht - 0.03, zt - 0.004, C.top - 0.032);   // (the headliner: the cockpit looks for a roof in r)
  const win = C.win || [s.belt + 0.1, C.top - 0.14, C.hb - 0.25];
  post(rk, back, C.qr);
  box(rk, back, back + 0.05, -C.hb, C.hb, gz, win[0]); box(rk, back, back + 0.05, -C.ht, C.ht, win[1], zt); for (const v of [[win[2], C.ht]]) box(rk, back, back + 0.05, v[0], v[1], win[0], win[1]);
  box('g', back - 0.007, back + 0.004, -win[2], win[2], win[0], win[1]);
  for (const [a, b, mt] of C.pillars || []) post(mt === 'trim' ? 'rk' : mt === 'chrome' ? 'c' : rk, a, b);
  for (const u of C.doors || []) seam(u, s.sill + 0.03, s.belt - 0.01);
  for (const [a, b] of C.handles || []) add(C.hm || 'trim', a, b, cw - 0.01, cw + 0.02, C.hzz - 0.018, C.hzz + 0.018, {t: 'round', rr: 0.008});
  // ---- the box
  const kind = B ? B.kind || 'fleet' : 'none', sm = {};
  if (B) {
    const wl = B.wall || 0.09, bw = kind === 'step' ? B.hb : W, gate = B.gate || bw - wl - 0.03;
    box('k', B.u1 - 0.01, C.u0 + 0.01, -(bw - 0.08), bw - 0.08, s.sill + 0.05, B.rail - 0.06);
    box('bf', s.tail + 0.06, B.u1 - 0.05, -(bw - wl), bw - wl, B.floor - 0.12, B.floor);
    box('p', B.u1 - 0.05, B.u1, -bw, bw, kind === 'step' ? B.floor - 0.12 : zAr, B.rail);
    const cap = B.cap ? 'k' : 'p';
    if (kind !== 'step') {
      K.arch(R, s.PR, {v: [W - 0.12, W], zt: zAr, flare: kind === 'dually' ? null : flR});
      box('p', s.tail, B.u1, W - wl, W, zAr, B.rail); box('p', R + r1, B.u1, W - wl, W, s.sill, zAr); box('p', s.tail, R + r0, W - wl, W, tb, zAr);
      box('k', R + r0 + 0.01, R + r1 - 0.01, -wr, wr, Math.min(0.5, s.sill), Math.max(B.floor - 0.13, zAr));
      if (B.tubs !== 0) add('under', R - 0.44, R + 0.44, W - wl - 0.24, W - wl + 0.01, B.floor, B.floor + 0.2, {k: 'bf', only: 'b'}), K.sparts.push(['box', R - 0.44, R + 0.44, W - wl - 0.24, W - wl + 0.01, B.floor, B.floor + 0.2, 'bed', {}]);
      if (B.cap) { box('k', s.tail + 0.01, B.u1, W - wl - 0.01, W + 0.004, B.rail, B.rail + 0.016); dec('top', s.tail + 0.02, B.u1 - 0.01, W - wl + 0.01, W - 0.02, 'trim'); }
      dec('side', B.u1, C.u0, s.sill + 0.02, B.rail - 0.005, 'trim'); dec('top', B.u1, C.u0, -(W - 0.02), W - 0.02, 'trim');
      if (kind === 'dually') {   // the fender swelling out over the second tire
        const D = B.Wd, e = s.PR.map(([d, z]) => [d, z]);
        K.arch(R, e, {v: [W, D], zt: zAr - 0.0});
        for (let i = 0; i < 4; i++) box('p', R + r0 - 0.14 + 0.05 * i, R + r1 + 0.14 - 0.05 * i, W, D - 0.045 * i, zAr + 0.05 * i, zAr + 0.05 * (i + 1));
        box('p', R + r1, R + r1 + 0.12, W, D, s.sill + 0.06, zAr); box('p', R + r0 - 0.12, R + r0, W, D, tb + 0.06, zAr);
      }
    } else {
      // A narrow box with the fenders standing outside it, each a stepped crown over the tire, a step plate in front
      const rr = B.fen || 0.62, ft = B.ft || top(s.PR) + 0.08, fw = B.fw || W;
      box('p', s.tail, B.u1, bw - 0.05, bw, B.floor - 0.12, B.rail); box(cap, s.tail, B.u1, bw - 0.07, bw + 0.015, B.rail, B.rail + 0.022);
      for (const u of [s.tail + 0.1, (s.tail + B.u1) / 2, B.u1 - 0.12]) add('paint', u - 0.03, u + 0.03, bw - 0.01, bw + 0.018, Math.abs(u - R) < rr ? ft - 0.03 : B.floor - 0.1, B.rail, {});
      const P = Array.from({length: 13}, (_, i) => { const a = Math.PI * (0.03 + 0.94 * i / 12); return [-rr * Math.cos(a), s.sill + 0.04 + (ft - s.sill - 0.04) * Math.pow(Math.sin(a), 0.62)]; });
      for (let i = 1; i < P.length; i++) { const [d0, z0] = P[i - 1], [d1, z1] = P[i], z = (z0 + z1) / 2, inn = Math.min(TK.at(s.PR, d0), TK.at(s.PR, d1)), lo = d1 <= r0 || d0 >= r1 ? s.sill + 0.05 : inn; if (z > lo) box('p', R + d0, R + d1, bw, fw, lo, z); }
      box('k', R + r0 + 0.02, R + r1 - 0.02, -(bw - 0.02), bw - 0.02, 0.5, B.floor - 0.12);
      if (R + rr < B.u1 - 0.06) add('under', R + rr - 0.02, B.u1 + 0.05, bw - 0.02, fw - 0.03, s.sill + 0.04, s.sill + 0.08, {only: 'b'});
      sm.fen = {rr, ft, fw, bw};
    }
    box('p', s.tail, s.tail + 0.05, -gate, gate, kind === 'step' ? B.floor - 0.1 : Math.min(tb + 0.12, B.floor - 0.1), B.rail - 0.006);
    if (kind !== 'step') { box('p', s.tail, s.tail + 0.07, gate + 0.006, W, tb, B.rail); dec('tail', gate, gate + 0.008, tb + 0.12, B.rail, 'seam'); }
  }
  if (!B) {   // no bed: the body side runs on to a wagon's back (the cab's u0 is then just ahead of the rear wheels)
    K.arch(R, s.PR, {v: [W - 0.16, W], zt: zAr, flare: flR});
    box('p', s.tail, C.u0, -W, W, zAr, s.belt); box('p', R + r1, C.u0, W - 0.16, W, s.sill, zAr); box('p', s.tail, R + r0, -W, W, tb, zAr);
    box('k', R + r0 + 0.01, C.u0, -wv, wv, Math.min(0.5, s.sill), zAr);
  }
  // ---- underneath
  const rz = s.r - 0.02;
  K.frame(s.tail + 0.05, s.nose - 0.05, 0.42, 0.5, Math.max(0.3, s.sill - 0.08), s.sill + 0.05, s.tc !== undefined ? {tc: s.tc, ax: AX, dv: s.dv || 0.2, z: rz} : {tc: C.foot - 0.75, ax: null});
  if (s.front === 'solid') K.axle(F, s.dv || 0.2, {w: s.track - s.tw - 0.03, z: rz, sv: 0.46, coil: s.coil}); else if (s.front === 'ifs') K.ifs(F, {w: s.track - s.tw - 0.03, z: rz + 0.02});
  else { add('under', F - 0.08, F + 0.08, 0.3, s.track - s.tw - 0.03, rz - 0.12, rz - 0.06); add('under', F - 0.09, F + 0.09, -0.45, 0.45, rz - 0.08, rz + 0.02, {one: 1}); }
  K.axle(R, 0, {w: B && B.kind === 'dually' ? s.track - 2 * s.tw - 0.04 : s.track - s.tw - 0.03, z: rz, sv: 0.5, coil: s.rcoil});
  if (s.tc === undefined) add('under', R + 0.12, C.foot - 0.9, -0.035, 0.035, rz, rz + 0.07, {t: 'cyl', one: 1});
  // ---- tools for the car's own trim
  const T = Object.assign(K, {F, R, AX, seam, fzAt, hzAt});
  // A strip along the side at half width w (default the body's), broken over the wheels
  T.side = (m, z0, z1, o = {}) => { const w = o.w || W, g = o.gap ?? 0.02, U0 = o.u0 ?? s.tail + 0.03, U1 = o.u1 ?? s.nose - 0.06, cut = z0 < Math.max(top(s.PF), top(s.PR)) + 0.03;
    const seg = cut ? [[U0, R + r0 - g], [R + r1 + g, F + f0 - g], [F + f1 + g, U1]] : [[U0, U1]];
    for (let [a, b] of seg) { a = Math.max(a, U0); b = Math.min(b, U1); if (b - a > 0.05) { if (o.flat) { box(o.k || OFF_KIND[m] || 'k', a, b, w, w + 0.005, z0, z1); dec('side', a, b, z0, z1, m); } else add(m, a, b, w - 0.01, w + (o.t || 0.012), z0, z1, o.k ? {k: o.k} : {}); } } };
  // n bars across (h) or m bars upright (v) filling a grille opening
  T.grid = (m, u, hw0, z0, z1, h, v, th = 0.012, o = {}) => { for (let i = 1; i <= h; i++) { const z = z0 + (z1 - z0) * i / (h + 1); add(m, u - 0.01, u, -hw0, hw0, z - th / 2, z + th / 2, o); }
    for (let i = 1; i <= v; i++) { const y = -hw0 + 2 * hw0 * i / (v + 1); add(m, u - 0.01, u - 0.002, y - th / 2, y + th / 2, z0, z1, Object.assign({one: 1}, o)); } };
  // A frame round an opening
  T.rim = (m, u, hw0, z0, z1, th = 0.03, o = {}) => { add(m, u - 0.03, u, -hw0, hw0, z1 - th, z1, o); add(m, u - 0.03, u, -hw0, hw0, z0, z0 + th, o); add(m, u - 0.03, u, hw0 - th, hw0, z0 + th, z1 - th, o); };
  // A bumper: a middle and two ends swept back by sw; at: 1 front, -1 back
  T.bumper = (m, at, u, hw0, z0, z1, o = {}) => { const d = o.d || 0.1, sw = o.sw ?? 0.05, md = o.mid || hw0 * 0.62, a = at > 0 ? [u - d, u] : [u, u + d], b = at > 0 ? [u - d - sw - (o.wrap || 0), u - sw] : [u + sw, u + d + sw + (o.wrap || 0)];
    add(m, ...a, -md - 0.02, md + 0.02, z0, z1, {t: 'round', rr: o.rr || 0.025}); add(m, ...b, md, hw0, z0 + (o.up || 0), z1, {t: 'round', rr: o.rr || 0.025}); };
  T.plate = (u, z, at = -1) => add('plate', at < 0 ? u - 0.006 : u, at < 0 ? u : u + 0.006, -0.152, 0.152, z - 0.075, z + 0.075);
  T.mirror = (m, u, z, o = {}) => { const w = cw; add(o.arm || m, u - 0.02, u + 0.01, w - 0.06, w + (o.out || 0.12), z - 0.01, z + 0.015); add(m, u - (o.d || 0.05), u + 0.02, w + (o.out || 0.12) - 0.02, w + (o.out || 0.12) + (o.w || 0.16), z, z + (o.h || 0.2), {t: 'round', rr: o.rr || 0.025}); };
  T.wipers = (z = hzAt(C.foot) + 0.02) => { add('trim', C.foot + 0.005, C.foot + 0.025, -0.62, -0.06, z, z + 0.014, {one: 1}); add('trim', C.foot + 0.005, C.foot + 0.025, 0.06, 0.62, z, z + 0.014, {one: 1}); };
  T.shape = o => Object.assign({track: s.track, tw: s.tw, axles: AX, hub: '#c9c9c4', parts: K.parts}, kind === 'dually' ? {duals: true} : {}, o);
  // ---- the smooth body of the same measurements
  T.smooth = (o = {}) => {
    const D = kind === 'dually' ? B.Wd : W, k = W / D, bk = B ? kind === 'step' ? B.hb / D : k : k, railU = B ? [[s.tail, B.rail], [B.u1, B.rail]] : [[s.tail, s.belt]], U = B ? B.u1 : s.tail + 0.1;
    const S = {W: D, nose: s.sn || [s.nose - 0.09, s.nose, 7], tail: s.st || [s.tail + 0.05, s.tail, 9], bulge: s.bulge ?? 0.01, rb: s.rb || 0.05, archProf: [s.PR, s.PF]};
    const lines = step ? s.hz : s.fz;
    S.zs = railU.concat(B ? [[C.u0, s.belt]] : [], [[u1 - 0.03, s.belt]], lines.filter(p => p[0] > u1 + 0.03));
    S.zb = [[s.tail, kind === 'step' ? B.floor - 0.12 : tb], [R + r0 - 0.02, kind === 'step' ? s.sill : tb], [R + r1 + 0.02, s.sill], [F + f0, s.sill], [F + f1 + 0.02, nb], [s.nose, nb]];
    S.zb = S.zb.filter((p, i) => !i || p[0] > S.zb[i - 1][0]);
    S.cr = step ? [[u1, 0], [u1 + 0.1, 0.012], [s.nose - 0.08, 0.012], [s.nose, 0]] : [[u1, 0]].concat(s.hz.filter(p => p[0] > u1 + 0.03 && p[0] < s.nose - 0.03).map(([u, z]) => [u, Math.max(0, z - fzAt(u))]), [[s.nose, 0]]);
    S.rt = [[s.tail, 0.02], [U, 0.02], [C.u0 + 0.05, 0.035], [u1, 0.035], [u1 + 0.15, s.rt || 0.05], [s.nose, s.rt || 0.05]];
    S.wv = [[s.tail, bk], [U, bk]].concat(B ? [[C.u0, cw / D]] : [], [[u1 - 0.02, cw / D], [u1 + 0.05, k], [s.nose, (s.noseW || W) / D]]);
    const fz = [], fi = [];
    if (kind === 'step') { const {rr, ft, fw, bw} = sm.fen, inn = fw - bw;   // the pontoons: out to full width beside the narrow box
      const e0 = R - rr, e1 = R + rr;
      S.wv = [[s.tail, bw / D], [e0 - 0.03, bw / D], [e0, 1], [C.u0, 1], [C.u0 + 0.02, cw / D], [u1 - 0.02, cw / D], [u1 + 0.05, k], [s.nose, (s.noseW || W) / D]];
      for (const [q, h] of [[-1, 0.12], [-0.97, 0.45], [-0.85, 0.72], [-0.6, 0.92], [-0.25, 1], [0.25, 1], [0.6, 0.92], [0.85, 0.72], [0.97, 0.42], [1, 0.06]]) fz.push([R + rr * q, s.sill + 0.06 + (ft - s.sill - 0.06) * h]);
      fz.push([C.u0 - 0.01, s.sill + 0.06]); fi.push([e0 - 0.03, 0], [e0, inn], [B.u1, inn], [C.u0, 0]);
      S.zb = [[s.tail, B.floor - 0.12], [e0 - 0.03, B.floor - 0.12], [e0, s.sill + 0.04], [B.u1, s.sill], [F + f0, s.sill], [F + f1 + 0.02, nb], [s.nose, nb]].filter((p, i, A) => !i || p[0] > A[i - 1][0]); }
    if (kind === 'dually') { const e0 = R + r0 - 0.14, e1 = R + r1 + 0.14, inn = D - W, tz = zAr + 0.17;
      S.wv = [[s.tail, k], [e0 - 0.06, k], [e0, 1], [e1, 1], [e1 + 0.06, k], [C.u0, cw / D], [u1 - 0.02, cw / D], [u1 + 0.05, k], [s.nose, (s.noseW || W) / D]];
      fz.push([e0, zAr - 0.1], [e0 + 0.13, tz - 0.03], [R - 0.3, tz], [R + 0.3, tz], [e1 - 0.13, tz - 0.03], [e1, zAr - 0.1]); fi.push([e0 - 0.06, 0], [e0, inn], [e1, inn], [e1 + 0.06, 0]); }
    if (step) { const a = s.fz.filter(p => p[0] > u1 + 0.01); fz.push([u1 + 0.01, fzAt(u1)], ...a); const ns = s.stepN ?? step; fi.push([u1 - 0.02, 0], [u1 + (step > 0.12 ? 0.1 : 0.04), step], [s.nose - 0.14, step], [s.nose, ns]); }
    if (fz.length) S.fender = {z: fz, in: fi};
    if (B) S.open = [{u: [s.tail + 0.055, B.u1 - 0.05], floor: B.floor, wall: kind === 'step' ? 0.045 : B.wall || 0.09, mat: 'bed'}];
    const mid = (C.head + back) / 2;
    S.gh = {zr: [[back, C.top - 0.035], [back + 0.09, C.top - 0.006], [mid, C.top], [C.head - 0.18, C.top - 0.004], [C.head - 0.03, C.top - 0.03], [C.head + 0.05, zt - 0.02], [C.foot, s.belt + 0.006]], Wb: C.hb + 0.02, Wt: C.ht, ws: [C.head, C.head - 0.035],
      side: [C.sf || C.foot - 0.12, C.qr, 0, s.belt + 0.04], pillars: C.pillars || [], belt: 0.72, seal: 0.03, back: {win: [win[0], win[1]], inset: C.hb - win[2]}};
    if (C.gh) Object.assign(S.gh, C.gh);
    if (!step) dec('top', C.foot + 0.12, s.nose - 0.06, hw, hw + 0.007, 'seam');
    dec('top', C.foot + 0.0, C.foot + 0.1, -(hw - 0.08), hw - 0.08, 'trim');
    S.decals = K.decals; S.parts = K.sparts; S.wheel = {style: 'steel', hub: '#c9c9c4'};
    return Object.assign(S, o);
  };
  T.cab3d = id => K.finish(id, [back + 0.05, C.foot, -C.hb, C.hb, gz, zt], p => p[2] < back + 0.01);
  return T;
};
