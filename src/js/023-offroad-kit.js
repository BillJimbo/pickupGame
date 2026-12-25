/* ---------- the off-road kit ---------- */
// The Jeeps, Broncos, the Blazer, the Defender and the Raptor are flat-sided trucks with a lot bolted on in plain view:
// fender flares, round lamps, a spare on the tailgate, solid axles on springs. offKit() lets such a part be written once
// and puts it in both of a car's models: the box model (car.shape.parts) and the smooth body (car.smooth.parts). Each
// car file still writes its own body, greenhouse and face.
//
// const K = offKit();  then (meters; u forward from mid-wheelbase, v right, z up; v0 >= 0 is mirrored to the other side):
//   K.box(kind, u0, u1, v0, v1, z0, z1)        a box in the box model only (its part kinds: p k c g r rk w ...)
//   K.add(mat, u0, u1, v0, v1, z0, z1, o)      a solid in both, by smooth material name (paint trim chrome white under
//                                              tire lens amber red plate cloth acc1 acc2 ...). o: t 'box' | 'round' |
//                                              'cyl' (its boxes make a rough circle), rr, axis, one, lens, face, zf,
//                                              k (another box kind), only 'b' | 's' (one model), top (goes with the top off)
//   K.dec(place, a0, a1, b0, b1, mat, o)       a smooth decal
//   K.tube(mat, [[u, z], ...], v0, v1, th, o)  a tube along a path in the side view (a flare, a roll bar's leg); o.flat a flat plate
//   K.arch(a, P, {v, zt, flare})               the body side over a wheel opening at axle a; P is the opening's outline
//                                              [[distance from the axle, height], ...], also used as smooth.archProf
//   K.ramp(mat, u0, u1, v0, v1, z0, zB, zF, o) a block whose top runs from zB at the back to zF at the front
//   K.lamp(u, v, z, R, o)                      a round headlamp in its chrome ring, its face at u
//   K.glass({...})                             box model only: a raked windshield in thin steps with its pillars
//   K.axle(a, dv, o), K.ifs(a, o), K.frame(...), K.spare(...)   what shows underneath and behind
// K.parts, K.sparts and K.decals are the lists; K.finish(id, ...) sets the cab's one-pane glass after defineCar.
const OFF_KIND = {paint: 'p', white: 'w', trim: 'k', under: 'k', tire: 'k', rubber: 'k', black: 'k', seam: 'k', cloth: 'rk', chrome: 'c', rim: 'c', cover: 'c', amber: 'am', red: 'tl', dred: 'tr',
  clear: 'w', plate: 'w', lens: 'hl', glass: 'g', acc1: 'hc', acc2: 'wd', slot: 'k'};
const offKit = () => {
  const B = [], S = [], D = [], topB = new Set(), topS = new Set(), q = x => +x.toFixed(4);
  let topOn = false;   // (while set, everything added belongs to the removable top)
  const box = (k, u0, u1, v0, v1, z0, z1, o = {}) => {
    const put = (a, b) => { if (topOn || o.top) topB.add(B.length); B.push([k, q(u0), q(u1), q(a), q(b), q(z0), q(z1)]); };
    put(v0, v1);
    if (v0 >= 0 && !o.one) put(-v1, -v0);
  };
  const smooth = (t, u0, u1, v0, v1, z0, z1, m, o) => { if (topOn || o.top) topS.add(S.length); const {only, k, top, flat, t: _t, ...so} = o; S.push([t, q(u0), q(u1), q(v0), q(v1), q(z0), q(z1), m, so]); };
  const add = (m, u0, u1, v0, v1, z0, z1, o = {}) => {
    const t = o.t || 'box', k = o.k || OFF_KIND[m] || 'k';
    if (o.only !== 's') {
      const c = [[u0, u1], [v0, v1], [z0, z1]], ax = {u: 0, v: 1, z: 2}[o.axis || 'u'], e = [0, 1, 2].filter(i => i !== ax);
      if (t === 'cyl' && e.every(i => c[i][1] - c[i][0] > 0.07)) {   // a rough circle: three boxes across each other
        for (const f of [[1, 0.42], [0.76, 0.76], [0.42, 1]]) {
          const d = c.map(p => p.slice());
          e.forEach((i, j) => { const mid = (c[i][0] + c[i][1]) / 2, h = (c[i][1] - c[i][0]) / 2 * f[j]; d[i] = [mid - h, mid + h]; });
          box(k, ...d.flat(), o);
        }
      } else box(k, u0, u1, v0, v1, z0, z1, o);
    }
    if (o.only !== 'b') smooth(t, u0, u1, v0, v1, z0, z1, m, o);
  };
  const dec = (...a) => D.push(a);
  const lin = (P, d) => { for (let i = 1; i < P.length; i++) if (d <= P[i][0]) { const [a, za] = P[i - 1], [b, zb] = P[i]; return b === a ? zb : za + (zb - za) * clamp((d - a) / (b - a), 0, 1); } return P[P.length - 1][1]; };
  const tube = (m, P, v0, v1, th, o = {}) => {
    const k = o.k || OFF_KIND[m] || 'k', h = th / 2;
    for (let i = 1; i < P.length; i++) {
      const [ua, za] = P[i - 1], [ub, zb] = P[i], [u0, z0, u1, z1] = ua <= ub ? [ua, za, ub, zb] : [ub, zb, ua, za], du = u1 - u0, dz = z1 - z0;
      if (o.only !== 's') {
        const n = Math.max(1, Math.min(12, Math.ceil(Math.min(Math.abs(dz) / 0.045, du / 0.012 + 0.1))));
        for (let j = 0; j < n; j++) { const a = z0 + dz * j / n, b = z0 + dz * (j + 1) / n, steep = Math.abs(dz) > du ? h : 0;
          box(k, u0 + du * j / n - steep, u0 + du * (j + 1) / n + steep, v0, v1, Math.min(a, b) - (steep ? 0 : h), Math.max(a, b) + (steep ? 0 : h), o); }
      }
      if (o.only === 'b') continue;
      const type = o.flat ? 'round' : 'cyl', opt = Object.assign(o.flat ? {rr: 0.012} : {}, o);
      if (Math.abs(dz) > du) {   // steep: an upright piece leaning by du
        const hu = h * Math.hypot(1, du / dz), zl = Math.min(z0, z1), ul = dz > 0 ? u0 : u1;
        smooth(type, ul - hu, ul + hu, v0, v1, zl - 0.004, Math.max(z0, z1) + 0.004, m, Object.assign(opt, {run: q(dz > 0 ? du : -du)}, o.flat ? {} : {axis: 'z'}));
      } else { const hz = h * Math.hypot(1, dz / du); smooth(type, u0 - 0.004, u1 + 0.004, v0, v1, z0 - hz, z0 + hz, m, Object.assign(opt, {rise: q(dz)})); }
    }
  };
  // A round outline for K.arch: radius R about a center zc up, down to height zs at each side
  const round = (R, zc, zs, n = 10) => Array.from({length: n + 1}, (_, i) => { const a0 = Math.asin(clamp((zs - zc) / R, -1, 1)), a = Math.PI - a0 - (Math.PI - 2 * a0) * i / n; return [q(R * Math.cos(a)), q(zc + R * Math.sin(a))]; });
  const arch = (a, P, o) => {
    const [vi, vo] = o.v, f = o.flare;
    for (let i = 1; i < P.length; i++) {
      const [d0, z0] = P[i - 1], [d1, z1] = P[i], n = Math.max(1, Math.ceil(Math.min(Math.abs(z1 - z0) / 0.05, (d1 - d0) / 0.012)));
      if (d1 - d0 > 0.004) for (let j = 0; j < n; j++) {
        const x0 = d0 + (d1 - d0) * j / n, x1 = d0 + (d1 - d0) * (j + 1) / n, z = Math.min(lin(P, x0 + 1e-6), lin(P, x1 - 1e-6));
        if (o.zt > z) box(o.k || 'p', a + x0, a + x1, vi, vo, z, o.zt);
      }
    }
    // (the flare stops at height f.z0 where the opening runs on down to the sill)
    const cut = f && f.z0 ? P.map((p, i) => { const n = P[i ? i - 1 : 1]; return p[1] >= f.z0 ? p : [p[0] + (n[0] - p[0]) * (f.z0 - p[1]) / (n[1] - p[1]), f.z0]; }) : P;
    if (f) tube(f.m || 'trim', cut.map(([d, z]) => { const r = Math.hypot(d, z - f.zc) || 1, g = f.out ?? f.th / 2; return [a + d + d / r * g, z + (z - f.zc) / r * g]; }), f.v[0], f.v[1], f.th, {flat: f.flat});
  };
  const ramp = (m, u0, u1, v0, v1, z0, zB, zF, o = {}) => {
    const k = o.k || OFF_KIND[m] || 'k', n = o.n || Math.max(1, Math.ceil(Math.abs(zF - zB) / 0.03));
    if (o.only !== 's') for (let j = 0; j < n; j++) box(k, u0 + (u1 - u0) * j / n, u0 + (u1 - u0) * (j + 1) / n, v0, v1, z0, zB + (zF - zB) * (j + 0.5) / n, o);
    if (o.only !== 'b') smooth('round', u0, u1, v0, v1, z0, zB, m, Object.assign({rr: 0.02}, o, {zf: zF}));
  };
  const lamp = (u, v, z, R, o = {}) => {
    add(o.ring || 'chrome', u - 0.03, u - 0.006, v - R - 0.015, v + R + 0.015, z - R - 0.015, z + R + 0.015, {t: 'cyl', one: o.one});
    add('lens', u - 0.02, u, v - R, v + R, z - R, z + R, {t: 'cyl', lens: 1, one: o.one});
  };
  // The windshield from (u0, z0) at its foot to (uT, z1) at the header, hw0 to hw1 wide, the glass running back to uR;
  // pillars of box kind pk, pw deep, beside it
  const glass = o => {
    const n = o.n || 6;
    for (let k = 0; k < n; k++) {
      const u = o.u0 + (o.uT - o.u0) * (k + 0.35) / n, z0 = o.z0 + (o.z1 - o.z0) * k / n, z1 = o.z0 + (o.z1 - o.z0) * (k + 1) / n, hw = o.hw0 + (o.hw1 - o.hw0) * k / n;
      box('g', o.uR, u, -hw, hw, z0, z1, {top: 0});
      if (o.pk) box(o.pk, u - (o.pw || 0.06), u + 0.006, hw - 0.04, hw + 0.007, z0, z1, {top: 0});
    }
  };
  // Underneath. A solid axle: its tube, the differential (dv off center), and leaf packs or coils with trailing arms
  const axle = (a, dv, o = {}) => {
    const w = o.w || 0.56, zc = o.z || 0.36, sv = o.sv || 0.45;
    add('under', a - 0.05, a + 0.05, -w, w, zc - 0.05, zc + 0.05, {t: 'cyl', axis: 'v', one: 1});
    add('under', a - 0.14, a + 0.14, dv - 0.14, dv + 0.14, zc - 0.13, zc + 0.12, {t: 'round', rr: 0.09, one: 1});
    if (o.coil) {
      add('trim', a - 0.06, a + 0.06, sv - 0.06, sv + 0.06, zc + 0.05, zc + 0.36, {t: 'cyl', axis: 'z'});
      add('under', ...(a > 0 ? [a - 0.75, a] : [a, a + 0.75]), sv - 0.03, sv + 0.03, zc - 0.03, zc + 0.04);
    } else for (const [d0, d1, dz] of [[0, 0.24, 0], [0.24, 0.42, 0.035], [0.42, 0.56, 0.075]]) for (const s of [-1, 1]) add('under', a + (s < 0 ? -d1 : d0), a + (s < 0 ? -d0 : d1), sv - 0.035, sv + 0.035, zc + 0.045 + dz, zc + 0.1 + dz);
    add('trim', a - (a > 0 ? 0.16 : -0.11), a - (a > 0 ? 0.11 : -0.16), w - 0.05, w, zc, zc + 0.4, {t: 'cyl', axis: 'z'});
  };
  // Independent front suspension: the differential between the frame rails, half shafts, two arms and a coil-over a side
  const ifs = (a, o = {}) => {
    const w = o.w || 0.62, zc = o.z || 0.42;
    add('under', a - 0.15, a + 0.15, -0.18, 0.18, zc - 0.13, zc + 0.12, {t: 'round', rr: 0.08, one: 1});
    add('under', a - 0.03, a + 0.03, 0.18, w, zc - 0.03, zc + 0.03);
    add('under', a - 0.22, a + 0.14, 0.3, w, zc - 0.14, zc - 0.09); add('under', a - 0.12, a + 0.1, 0.42, w, zc + 0.16, zc + 0.2);
    add('trim', a - 0.05, a + 0.05, w - 0.17, w - 0.07, zc - 0.1, zc + 0.42, {t: 'cyl', axis: 'z'});
  };
  // The frame rails from u0 to u1, the transfer case at tc with its shafts to both axles
  const frame = (u0, u1, vi, vo, z0, z1, o = {}) => {
    add('under', u0, u1, vi, vo, z0, z1);
    const tc = o.tc ?? -0.1, dz = o.z || 0.4, dv = o.dv || 0.18;
    add('under', tc - 0.2, tc + 0.28, -0.18, 0.2, z0 - 0.12, z1 - 0.02, {one: 1});
    if (o.ax) { add('under', o.ax[0] + 0.1, tc - 0.2, -0.035, 0.035, dz, dz + 0.07, {t: 'cyl'}); add('under', tc + 0.28, o.ax[1] - 0.1, dv - 0.03, dv + 0.03, dz, dz + 0.06, {t: 'cyl', one: 1}); }
    if (o.tank) add('under', ...o.tank, {one: 1});
  };
  // A spare standing on the tailgate: from u0 (its outer face) to u1, centered at v, z
  const spare = (u0, u1, v, z, R, o = {}) => {
    const t = {t: 'cyl', one: 1}, disc = (m, a, b, r, x) => add(m, a, b, v - r, v + r, z - r, z + r, Object.assign({}, t, x));
    disc('tire', u0, u1, R); disc(o.hub || 'rim', u0 - 0.006, u0 + 0.03, R * 0.58, {k: o.hubK}); disc('trim', u0 - 0.012, u0 + 0.03, R * 0.2);
    if (o.arm !== 0) add('under', u1, u1 + 0.05, v - 0.05, v + 0.05, z - 0.1, z + 0.1, {one: 1});
  };
  const top = fn => { topOn = true; fn(); topOn = false; };
  // The cab (3D cockpit): the model's parts with one tall windshield pane in place of the stepped glass
  const finish = (id, pane, keep = () => false) => { const P = CARS[id].shape.parts; CARS[id].shape.ordered = true; CARS[id].cab3d = {parts: P.filter(p => p[0] !== 'g' || keep(p)).concat([['g', ...pane]])}; };
  return {parts: B, sparts: S, decals: D, topB, topS, box, add, dec, tube, round, arch, ramp, lamp, glass, axle, ifs, frame, spare, top, finish};
};
