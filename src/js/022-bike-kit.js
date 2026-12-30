/* ---------- the motorcycle kit ---------- */
// Motorcycles are built from a short description instead of a hand-placed parts list: bikeKit(m) turns a frame, an
// engine, a tank, a set of fenders and so on into the box model, sits a rider on it (hips on the seat, feet on the pegs,
// hands on the grips), and hands the same boxes to the rider's view (drawBikeView in 240), so what you see from the
// saddle is the bike you see from outside. defineBike(id, b) is defineCar with everything the bikes have in common
// filled in. The 2002 CR250R and the three-wheelers came first and keep their own hand-placed parts.
//
// The model m (meters; u forward from mid-wheelbase, v right, z up):
//   wb wheelbase, seat its height, r [rear, front] tire radius, tw [rear, front] half tire width, rake degrees, gc ground
//   clearance, hub wheel color, cast true for solid-looking alloy wheels
//   bar {u?, z, hw, clip?} the grips (clip: low clip-ons on the fork), fork 'tele' | 'gaiter' | 'usd' | 'lead'
//   frame 'cub' | 'tbone' | 'cradle' | 'spar' | 'trellis', fk its color kind
//   tank [u0, u1, hw, z0, z1], tk its kind, saddle [u0, u1, hw, thick], step (the passenger's part, raised by this)
//   eng {k: 'flat' | 'single' | 'twin' | 'i4' | 'v45' | 'v90' | 'boxer' | 'flat6', u?, h? cylinder height, c? its color kind}
//   pipe 'trail' | 'low' | 'twin' | 'four' | 'pair' | 'chamber' | 'mx4' | 'sport' | 'under' | 'stub' | 'side'
//   ff front fender 'mx' | 'road' | 'cub' | 'none', rf rear fender 'mx' | 'road' | 'cub' | 'tail'
//   shock 'twin' | 'mono', lamp 'round' | 'square' | 'none' | 'fairing', lampZ, tail [u, z], fair 'full' | 'fly' | 'beak' | 'tour'
//   rack [u0, u1, hw, z], frack (a front rack), plates (number plates), shroud, guards, skid, pegs [u, z]
//   lid 'mx' | 'full' | 'open', dash 'none' | 'one' | 'two' | 'lcd' | 'sport' | 'tft', extra (parts of its own), extraT
//   (parts that turn with the bars)
// Part kinds xa, xb, xc are the bike's own extra colors and rb and rv the rider's boots and face, from car.cols.
GATES.seq3 = {slots: {0: [75, 100], 1: [75, 74], 2: [75, 48], 3: [75, 22]}, lines: 'M75 22V100', labels: {0: 'N', 1: '1', 2: '2', 3: '3'}};
GATES.bike6 = {slots: {0: [75, 114], 1: [75, 97], 2: [75, 80], 3: [75, 63], 4: [75, 46], 5: [75, 29], 6: [75, 12]}, lines: 'M75 12V114', labels: {0: 'N', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6'}};
GATES.wing5 = {slots: {0: [75, 112], 1: [75, 92], 2: [75, 72], 3: [75, 52], 4: [75, 32], 5: [75, 12], '-1': [110, 112]}, lines: 'M75 12V112H110', labels: {0: 'N', 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', '-1': 'R'}};
function bikeKit(m) {
  const B = [], T = [], R = []; let out = B;   // B fixed to the frame, T turning with the bars, R the rider
  const box = (k, u0, u1, v0, v1, z0, z1) => out.push([k, ...[Math.min(u0, u1), Math.max(u0, u1), Math.min(v0, v1), Math.max(v0, v1), Math.min(z0, z1), Math.max(z0, z1)].map(x => +x.toFixed(3))]);
  const F = (k, u0, u1, hw, z0, z1) => box(k, u0, u1, -hw, hw, z0, z1);
  const D = (k, u0, u1, v0, v1, z0, z1) => { box(k, u0, u1, v0, v1, z0, z1); box(k, u0, u1, -v1, -v0, z0, z1); };   // both sides
  // A tube from a to b ([u, v, z]) in short steps, t thick; sides: 0 on the center line, 1 the right only, -1 the left, 2 both
  const tube = (k, a, b, t, sides = 2, tv = t, step = 0.075) => {
    const n = Math.max(1, Math.min(9, Math.ceil(Math.min(Math.max(Math.abs(b[0] - a[0]), 0.001) / step, Math.max(Math.abs(b[2] - a[2]), 0.001) / step) + 0.2))), h = t / 2, hv = tv / 2, L = i => [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * i / n);
    for (let i = 0; i < n; i++) {
      const p = L(i), q = L(i + 1), flat = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]), eu = flat ? 0.004 : h, ez = flat ? h : 0.004;
      const v0 = Math.min(p[1], q[1]) - hv, v1 = Math.max(p[1], q[1]) + hv, g = [Math.min(p[0], q[0]) - eu, Math.max(p[0], q[0]) + eu], z = [Math.min(p[2], q[2]) - ez, Math.max(p[2], q[2]) + ez];
      if (sides === 0) box(k, g[0], g[1], -hv, hv, z[0], z[1]);
      else { if (sides !== -1) box(k, g[0], g[1], v0, v1, z[0], z[1]); if (sides !== 1) box(k, g[0], g[1], -v1, -v0, z[0], z[1]); }
    }
  };
  // A fender: short plates round a wheel from angle a0 to a1 (degrees, 0 forward, 90 up)
  const arc = (k, uc, zc, rad, a0, a1, hw, t = 0.02, n = 6) => {
    for (let i = 0; i < n; i++) {
      const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, b = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180;
      F(k, uc + Math.cos(a) * rad - (Math.cos(b) > Math.cos(a) ? 0 : 0), uc + Math.cos(b) * rad, hw, Math.min(zc + Math.sin(a) * rad, zc + Math.sin(b) * rad) - t / 2, Math.max(zc + Math.sin(a) * rad, zc + Math.sin(b) * rad) + t / 2);
    }
  };
  // A brake disc or hub: three plates that make an octagon
  const disk = (k, u, z, r, v0, v1) => { box(k, u - r * 0.45, u + r * 0.45, v0, v1, z - r, z + r); box(k, u - r * 0.75, u + r * 0.75, v0 + 0.001, v1 - 0.001, z - r * 0.75, z + r * 0.75); box(k, u - r, u + r, v0 + 0.002, v1 - 0.002, z - r * 0.45, z + r * 0.45); };
  const wb = m.wb, uR = -wb / 2, uF = wb / 2, [rR, rF] = m.r, [twR, twF] = m.tw, gc = m.gc ?? 0.16, fk = m.fk || 'k';
  const rk = Math.tan((m.rake ?? 27) * Math.PI / 180), fu = z => uF - 0.03 - (z - rF) * rk;   // the fork's line
  const zb = m.bar.z, hw = m.bar.hw, zc = m.bar.clip ? zb + 0.04 : m.bar.clamp ?? zb - 0.07, uc = fu(zc), ub = m.bar.u ?? uc - 0.06, fv = twF + 0.045;
  const seat = m.seat, [s0, s1, shw, sth] = m.saddle, tank = m.tank, tk = m.tk || 'p', E = m.eng, ue = E.u ?? 0.02, [pu, pz] = m.pegs;
  const zMid = rF + (zc - rF) * 0.5;

  // ---- The front end, which turns with the bars
  out = T;
  if (m.fork === 'lead') {   // a pressed-steel fork with leading links (the early Trails and the Super Cub)
    tube('p', [fu(zc), fv, zc], [fu(rF + 0.1) - 0.05, fv, rF + 0.1], 0.07, 2, 0.035);
    D('c', uF - 0.1, uF + 0.02, fv, fv + 0.02, rF - 0.02, rF + 0.03);
  } else {
    const up = m.fork === 'usd' ? (m.forkCol || 'xb') : m.fork === 'gaiter' ? 'k' : 'c', lo = 'c', tU = m.fork === 'usd' ? 0.055 : m.fork === 'gaiter' ? 0.055 : 0.036, tL = m.fork === 'usd' ? 0.035 : 0.05;
    tube(up, [fu(zc), fv, zc], [fu(zMid), fv, zMid], tU);
    tube(lo, [fu(zMid), fv, zMid], [uF - 0.02, fv, rF], tL);
  }
  F(m.fork === 'lead' ? 'p' : 'k', uc - 0.05, uc + 0.05, fv + 0.03, zc - 0.03, zc + 0.01);   // the clamps
  if (m.fork !== 'lead') F('k', fu(zc - 0.18) - 0.04, fu(zc - 0.18) + 0.05, fv + 0.03, zc - 0.2, zc - 0.165);
  // The bars: a rise either side of the clamp, the grips, levers and mirrors (clip-ons sit straight on the fork legs)
  if (m.bar.clip) D('k', ub - 0.02, ub + 0.02, fv, hw - 0.12, zb - 0.015, zb + 0.015);
  else {
    F('c', uc - 0.05, uc - 0.01, 0.07, zc, zc + 0.03);
    tube('c', [uc - 0.03, 0.06, zc + 0.02], [(uc + ub) / 2, 0.16, zb], 0.026);
    tube('c', [(uc + ub) / 2, 0.16, zb], [ub, hw - 0.12, zb], 0.026);
  }
  D('k', ub - 0.02, ub + 0.02, hw - 0.13, hw, zb - 0.018, zb + 0.018);
  if (!m.auto) D('c', ub + 0.04, ub + 0.06, hw - 0.17, hw - 0.01, zb - 0.01, zb + 0.004); else box('c', ub + 0.04, ub + 0.06, hw - 0.17, hw - 0.01, zb - 0.01, zb + 0.004);
  if (m.guards) D(m.guards, ub + 0.06, ub + 0.09, hw - 0.17, hw + 0.01, zb - 0.05, zb + 0.05);
  if (m.mirrors) { const [mv, mz] = m.mirrors === true ? [hw - 0.12, 0.15] : m.mirrors; D('k', ub + 0.02, ub + 0.035, mv - 0.01, mv + 0.005, zb, zb + mz); D('k', ub + 0.0, ub + 0.03, mv - 0.05, mv + 0.07, zb + mz - 0.02, zb + mz + 0.05); D('c', ub - 0.006, ub, mv - 0.04, mv + 0.06, zb + mz - 0.01, zb + mz + 0.04); }
  if (m.pad) F(m.pad, ub + 0.0, ub + 0.05, 0.11, zb + 0.01, zb + 0.05);
  // Its lamp
  const lz = m.lampZ ?? zc - 0.1, lu = fu(lz) + 0.05;
  if (m.lamp === 'round') { const q = m.lampR || 0.08; F(m.lampK || 'p', lu, lu + 0.09, q, lz - q * 0.8, lz + q * 0.8); F(m.lampK || 'p', lu, lu + 0.08, q * 0.75, lz - q, lz + q); F('c', lu + 0.09, lu + 0.1, q, lz - q * 0.9, lz + q * 0.9); F('hl', lu + 0.1, lu + 0.112, q * 0.85, lz - q * 0.85, lz + q * 0.85); }
  if (m.lamp === 'square') { const q = m.lampR || 0.085; F(m.lampK || 'p', lu - 0.02, lu + 0.08, q + 0.05, lz - q - 0.04, lz + q + 0.05); F('hl', lu + 0.08, lu + 0.092, q, lz - q * 0.75, lz + q * 0.7); }
  if (m.signals) D('am', lu + 0.02, lu + 0.06, 0.15, 0.19, lz - 0.05, lz - 0.01);
  if (m.plates) { F(m.plates, lu + 0.0, lu + 0.03, 0.12, lz - 0.11, lz + 0.13); F('k', lu + 0.03, lu + 0.034, 0.035, lz - 0.05, lz + 0.07); }
  if (m.fly) F('g', lu - 0.02, lu + 0.02, 0.16, zb - 0.02, zb + m.fly);   // a little flyscreen or a touring windshield on the bars
  // The front fender
  const ffk = m.ffk || 'p';
  if (m.ff === 'mx') { const z = rF * 2 + 0.17, u = fu(z); F(ffk, u - 0.16, u + 0.36, twF + 0.035, z - 0.02, z + 0.02); F(ffk, u + 0.34, u + 0.48, twF + 0.03, z - 0.06, z + 0.005); F(ffk, u + 0.46, u + 0.57, twF + 0.025, z - 0.12, z - 0.04); F(ffk, u - 0.24, u - 0.14, twF + 0.02, z - 0.07, z); }
  if (m.ff === 'road') arc(ffk, uF, rF, rF + 0.03, m.ffa ? m.ffa[0] : 40, m.ffa ? m.ffa[1] : 165, twF + 0.015, 0.02, 7);
  if (m.ff === 'cub') { arc(ffk, uF, rF, rF + 0.05, 25, 170, twF + 0.03, 0.025, 7); D(ffk, uF - rF * 0.75, uF + rF * 0.55, twF + 0.02, twF + 0.035, rF * 1.5, rF * 1.95); }
  if (m.ff !== 'none' && m.ff !== 'mx') D('c', uF - 0.02, uF + 0.0, twF + 0.015, twF + 0.025, rF, rF * 2);   // its stays
  if (m.disc) { const q = m.discR || 0.13; disk('c', uF, rF, q, twF + 0.012, twF + 0.022); if (m.disc > 1) disk('c', uF, rF, q, -twF - 0.022, -twF - 0.012); box('k', uF - 0.15, uF - 0.08, twF + 0.01, twF + 0.05, rF + 0.02, rF + 0.12); }
  else disk('c', uF, rF, 0.08, -twF - 0.012, twF + 0.012);   // a drum brake's hub
  if (m.frack) { const [q0, q1, qh, qz] = m.frack; F('c', q0, q1, qh, qz, qz + 0.015); D('c', q0, q1, qh - 0.015, qh, qz + 0.015, qz + 0.06); F('c', q1 - 0.015, q1, qh, qz + 0.015, qz + 0.06); }
  for (const q of m.extraT || []) box(...q);

  // ---- The frame
  out = B;
  const zh = zc - 0.12, uh = fu(zh) - 0.03, zE0 = gc, tE = m.tube || 0.04;
  if (m.frame === 'cub') {   // a step-through: a thick spine dropping from the steering head, a pressed body rising under the seat
    tube('p', [uh, 0, zh], [0.16, 0, 0.5], 0.085, 0, 0.08, 0.055); tube('p', [0.18, 0, 0.5], [-0.12, 0, 0.44], 0.085, 0, 0.08);
    F('p', -0.34, -0.06, 0.075, 0.4, seat - 0.13); F('p', -0.42, -0.2, 0.09, 0.5, seat - 0.07);
    tube('p', [-0.36, 0.08, 0.6], [uR + 0.05, 0.1, seat - 0.12], 0.05);
  } else if (m.frame === 'tbone') {   // the pressed-steel T of the Trail 70
    F('p', -0.42, 0.16, 0.055, seat - 0.23, seat - 0.05); F('p', 0.1, 0.3, 0.05, seat - 0.2, seat - 0.02); tube('p', [uh, 0, zh], [0.28, 0, seat - 0.1], 0.11, 0, 0.09, 0.05);
    F('p', -0.3, -0.08, 0.05, 0.3, seat - 0.2); F('p', -0.62, -0.4, 0.05, seat - 0.2, seat - 0.08);
  } else if (m.frame === 'spar') {   // aluminum beams round the engine
    const k = m.fk || 'c'; tube(k, [uh, 0.07, zh], [-0.16, 0.14, 0.5], 0.13, 2, 0.045, 0.06); D(k, -0.24, -0.1, 0.1, 0.145, gc + 0.12, 0.54); tube(k, [-0.16, 0.07, 0.62], [uR + 0.08, 0.07, seat - 0.06], 0.035);
  } else if (m.frame === 'trellis') {   // short straight tubes
    tube(fk, [uh, 0.06, zh], [-0.2, 0.15, 0.66], 0.03); tube(fk, [uh - 0.03, 0.06, zh - 0.16], [-0.18, 0.15, 0.44], 0.03);
    tube(fk, [uh - 0.02, 0.09, zh - 0.14], [0.14, 0.12, 0.76], 0.024); tube(fk, [0.16, 0.12, 0.56], [0.02, 0.13, 0.7], 0.024); tube(fk, [-0.02, 0.14, 0.5], [-0.18, 0.15, 0.66], 0.024);
    tube(fk, [-0.2, 0.1, 0.62], [uR + 0.06, 0.08, seat - 0.08], 0.03);
  } else {   // a tubular cradle: backbone, down tube, rails under the engine, and the subframe
    tube(fk, [uh, 0.03, zh], [-0.2, 0.09, seat - 0.12], tE); tube(fk, [uh - 0.01, 0.02, zh - 0.1], [0.24, 0.07, gc + 0.04], tE);
    D(fk, -0.24, 0.26, 0.07, 0.07 + tE, gc, gc + tE); tube(fk, [-0.22, 0.09, gc + 0.03], [-0.24, 0.09, seat - 0.14], tE); tube(fk, [-0.22, 0.09, seat - 0.1], [uR - 0.05, 0.09, seat - 0.08], tE * 0.9);
  }
  // The swingarm, the shocks, the chain and the rear brake
  const sw = m.swing || (m.frame === 'spar' ? 'c' : fk), piv = [-0.2, 0.09, Math.max(gc + 0.14, rR + 0.04)];
  tube(sw, piv, [uR, twR + 0.045, rR], m.arm || 0.05, 2, 0.03);
  if (m.shaft) box(sw, uR - 0.08, uR + 0.1, twR + 0.02, twR + 0.09, rR - 0.08, rR + 0.08);
  else if (m.chainCase) box(m.chainCase, uR - 0.02, -0.14, -twR - 0.075, -twR - 0.04, rR - 0.06, rR + 0.07);
  else box('k', uR, -0.1, -twR - 0.055, -twR - 0.04, rR - 0.05, rR + 0.06);
  if (m.shock === 'mono') { tube('k', [-0.24, 0, seat - 0.14], [-0.3, 0, rR + 0.08], 0.07, 0, 0.07); tube('xc', [-0.27, 0, seat - 0.24], [-0.29, 0, rR + 0.16], 0.09, 0, 0.09); }
  else { tube(m.shockK || 'c', [uR + 0.16, twR + 0.09, seat - 0.12], [uR + 0.05, twR + 0.08, rR + 0.2], 0.05); tube('k', [uR + 0.09, twR + 0.085, rR + 0.22], [uR + 0.04, twR + 0.08, rR + 0.03], 0.04); }
  if (m.rdisc) disk('c', uR, rR, 0.105, twR + 0.012, twR + 0.022); else disk('c', uR, rR, 0.08, -twR - 0.012, twR + 0.012);

  // ---- The engine
  const ck = E.c || 'c', fin = (u0, u1, h, z0, z1, k = 'k', n = 3) => { F(k, u0, u1, h, z0, z1); for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * (i + 0.5) / n; F('c', u0 - 0.006, u1 + 0.006, h + 0.006, z - 0.006, z + 0.006); } };
  const Hc = E.h ?? 0.2, zt = zE0 + 0.25;   // the cases' top
  if (E.k === 'flat') {   // the little horizontal Honda single, lying almost flat ahead of its cases
    F(ck, ue - 0.18, ue + 0.12, 0.1, zE0 + 0.02, zE0 + 0.23); box(ck, ue - 0.12, ue + 0.08, 0.1, 0.135, zE0 + 0.04, zE0 + 0.2); box(ck, ue - 0.16, ue - 0.02, -0.135, -0.1, zE0 + 0.05, zE0 + 0.2);
    F('k', ue + 0.12, ue + 0.3, 0.062, zE0 + 0.07, zE0 + 0.19); for (let i = 0; i < 4; i++) F('c', ue + 0.14 + i * 0.04, ue + 0.15 + i * 0.04, 0.072, zE0 + 0.06, zE0 + 0.2); F(ck, ue + 0.3, ue + 0.37, 0.065, zE0 + 0.07, zE0 + 0.2);
    F('k', ue + 0.0, ue + 0.12, 0.045, zE0 + 0.23, zE0 + 0.31);   // the carburetor and its boot
  } else if (E.k === 'v45') {   // a narrow V on one crankpin, air cleaner on the right
    F(ck, ue - 0.24, ue + 0.18, 0.12, zE0, zE0 + 0.24); box('c', ue - 0.18, ue + 0.12, 0.12, 0.17, zE0 + 0.02, zE0 + 0.2); box('c', ue - 0.24, ue + 0.18, -0.17, -0.12, zE0 + 0.03, zE0 + 0.19);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) F(i % 2 ? 'k' : ck, ue + s * (0.05 + i * 0.022) - 0.075, ue + s * (0.05 + i * 0.022) + 0.075, 0.075, zE0 + 0.24 + i * 0.05, zE0 + 0.29 + i * 0.05); F('c', ue + s * 0.14 - 0.085, ue + s * 0.14 + 0.085, 0.08, zE0 + 0.44, zE0 + 0.52); }
    box('c', ue - 0.09, ue + 0.09, 0.09, 0.17, zE0 + 0.32, zE0 + 0.46);
  } else if (E.k === 'v90') {   // an L: one cylinder lying forward, one standing
    F(ck, ue - 0.2, ue + 0.16, 0.12, zE0 + 0.04, zE0 + 0.3); F('k', ue + 0.14, ue + 0.32, 0.075, zE0 + 0.1, zE0 + 0.24); F(ck, ue + 0.32, ue + 0.4, 0.08, zE0 + 0.09, zE0 + 0.26);
    F('k', ue - 0.14, ue + 0.02, 0.075, zE0 + 0.3, zE0 + 0.46); F(ck, ue - 0.15, ue + 0.03, 0.08, zE0 + 0.46, zE0 + 0.53); box('k', ue - 0.12, ue + 0.12, 0.12, 0.15, zE0 + 0.08, zE0 + 0.28);
  } else if (E.k === 'boxer') {   // cylinders out in the wind either side
    F(ck, ue - 0.24, ue + 0.24, 0.12, zE0, zE0 + 0.34); D('k', ue - 0.02, ue + 0.18, 0.12, 0.26, zE0 + 0.12, zE0 + 0.28); D('c', ue - 0.01, ue + 0.17, 0.15, 0.17, zE0 + 0.11, zE0 + 0.29); D('c', ue - 0.01, ue + 0.17, 0.2, 0.22, zE0 + 0.11, zE0 + 0.29); D(ck, ue - 0.03, ue + 0.19, 0.26, 0.36, zE0 + 0.1, zE0 + 0.3); F('k', ue + 0.24, ue + 0.3, 0.1, zE0 + 0.1, zE0 + 0.34);
  } else if (E.k === 'flat6') {
    F(ck, ue - 0.28, ue + 0.32, 0.16, zE0, zE0 + 0.36); D('k', ue - 0.16, ue + 0.32, 0.16, 0.24, zE0 + 0.1, zE0 + 0.3); D('c', ue - 0.18, ue + 0.34, 0.24, 0.32, zE0 + 0.09, zE0 + 0.31); D('k', ue - 0.12, ue + 0.28, 0.32, 0.325, zE0 + 0.17, zE0 + 0.23);
  } else {   // singles, parallel twins and fours: cases, then finned (or plain, water-cooled) barrels leaning forward, and a head
    const wC = E.k === 'i4' ? 0.2 : E.k === 'twin' ? 0.15 : 0.1, wB = E.k === 'i4' ? 0.21 : E.k === 'twin' ? 0.15 : 0.085, b0 = ue - 0.02, b1 = ue + 0.19;
    F(ck, ue - 0.24, ue + 0.24, wC, zE0 + 0.01, zt); box(E.cover || ck, ue - 0.14, ue + 0.1, wC, wC + 0.035, zE0 + 0.03, zt - 0.03); box(E.cover || ck, ue - 0.02, ue + 0.18, -wC - 0.035, -wC, zE0 + 0.04, zt - 0.04);
    if (E.wet) F(E.barrel || 'k', b0, b1, wB, zt, zt + Hc * 0.6); else fin(b0, b1, wB, zt, zt + Hc * 0.6, E.barrel || 'k', 3);
    F(E.head || ck, b0 - 0.01, b1 + 0.02, wB, zt + Hc * 0.6, zt + Hc);
    if (E.k !== 'single') D('k', b0 - 0.16, b0 - 0.02, 0.03, wB - 0.02, zt + Hc * 0.5, zt + Hc * 0.95); else F('k', b0 - 0.16, b0 - 0.02, 0.045, zt + Hc * 0.5, zt + Hc * 0.9);   // carburetors or throttle bodies
    if (E.rad) F('k', b1 + 0.08, b1 + 0.13, E.rad, zt + 0.0, zt + Hc + 0.12);   // the radiator
  }
  if (m.skid) F(m.skid === true ? 'c' : m.skid, ue - 0.2, ue + 0.3, 0.1, gc - 0.025, gc + 0.005);
  const hu = E.k === 'flat' ? ue + 0.34 : ue + 0.22, hz = E.k === 'flat' ? zE0 + 0.08 : zt + Hc * 0.75;   // the exhaust port

  // ---- The exhaust (on the right unless said)
  const P = m.pipe, pk = m.pk || 'c', pl = uR - (m.pl ?? 0.12) - 0.02, pz0 = (m.pz ?? gc + 0.05) + 0.01;
  // Where the gases come out, [u, v, z], for the backfire flames (192)
  const tips = {trail: [[uR - 0.16, 0.16, 0.6]], low: [[pl, 0.13, pz0]], twin: [[pl, 0.16, pz0], [pl, -0.16, pz0]], pair: [[pl, 0.16, pz0], [pl, -0.16, pz0]], four: [[uR - 0.17, 0.19, gc + 0.15], [uR - 0.17, -0.19, gc + 0.15], [uR - 0.2, 0.19, gc + 0.25], [uR - 0.2, -0.19, gc + 0.25]],
    chamber: [[uR - 0.24, 0.15, seat - 0.19]], mx4: [[uR - 0.25, 0.16, seat - 0.225]], sport: [[uR - 0.12, 0.21, m.canZ || gc + 0.36]], under: [[uR - 0.24, 0.06, seat - 0.085], [uR - 0.24, -0.06, seat - 0.085]], stub: [[-0.36, 0.095, gc + 0.02]],
    side: [[uR - 0.16, 0.17, zE0 + 0.07], [uR - 0.08, 0.17, zE0 + 0.18]]}[P];
  if (P === 'trail') {   // up and over the engine on the right, a heat shield over a high muffler
    tube(pk, [hu, 0.06, hz + 0.02], [ue + 0.1, 0.14, 0.42], 0.035, 1); tube(pk, [ue + 0.1, 0.14, 0.42], [-0.2, 0.15, 0.56], 0.035, 1); box('k', uR - 0.12, -0.18, 0.12, 0.2, 0.55, 0.65); box('c', uR - 0.02, -0.12, 0.2, 0.212, 0.545, 0.655); box('c', uR - 0.16, uR - 0.12, 0.14, 0.18, 0.58, 0.62);
  } else if (P === 'low' || P === 'twin' || P === 'pair') {
    const both = P === 'low' ? 1 : 2, v = P === 'low' ? 0.13 : 0.16, z = m.pz ?? gc + 0.05;
    tube(pk, [hu, 0.06, hz], [hu + 0.09, v - 0.02, z + 0.08], 0.042, both); tube(pk, [hu + 0.08, v, z], [-0.2, v, z], 0.042, both);
    for (const s of both === 2 ? [1, -1] : [1]) { box(pk, uR - (m.pl ?? 0.12), -0.22, s * (v - 0.045), s * (v + 0.045), z - 0.035, z + 0.055); box('k', uR - (m.pl ?? 0.12) - 0.02, uR - (m.pl ?? 0.12), s * (v - 0.03), s * (v + 0.03), z - 0.02, z + 0.04); }
  } else if (P === 'four') {   // four into four, two mufflers a side
    for (const v of [0.05, 0.14]) tube(pk, [hu, v, hz], [hu + 0.12, v, gc + 0.08], 0.038); D(pk, -0.2, hu + 0.12, 0.13, 0.17, gc + 0.04, gc + 0.08);
    for (const [z, u] of [[gc + 0.06, 0], [gc + 0.16, 0.03]]) { tube(pk, [-0.18, 0.17, z], [uR - 0.16 - u, 0.19, z + 0.09], 0.075, 2, 0.075, 0.03); }
  } else if (P === 'chamber') {   // a two-stroke's fat expansion chamber and a stinger silencer
    const k = m.pk || 'k'; box(k, hu, hu + 0.12, -0.02, 0.09, hz - 0.18, hz + 0.02); box(k, ue + 0.08, hu + 0.1, 0.05, 0.17, zt - 0.1, zt + 0.06); box(k, -0.14, ue + 0.1, 0.09, 0.17, zt - 0.02, zt + 0.12); box(k, -0.36, -0.12, 0.1, 0.16, zt + 0.1, seat - 0.24); box('c', uR - 0.2, -0.34, 0.11, 0.19, seat - 0.24, seat - 0.14); box('k', uR - 0.24, uR - 0.2, 0.13, 0.17, seat - 0.22, seat - 0.16);
  } else if (P === 'mx4') {   // a four-stroke single's header round the right side to a big canister up under the tail
    tube(pk, [hu, 0.04, hz], [hu + 0.08, 0.1, zt + 0.02], 0.045, 1); tube(pk, [hu + 0.06, 0.12, zt], [-0.1, 0.15, zt + 0.1], 0.045, 1); tube(pk, [-0.1, 0.14, zt + 0.1], [-0.36, 0.14, seat - 0.25], 0.045, 1); box(m.canK || 'c', uR - 0.2, -0.34, 0.11, 0.21, seat - 0.29, seat - 0.16); box('k', uR - 0.25, uR - 0.2, 0.13, 0.19, seat - 0.27, seat - 0.18);
  } else if (P === 'sport') {   // headers under the engine into one big can on the right
    D(pk, hu, hu + 0.06, 0.03, 0.16, gc + 0.02, hz); D(pk, -0.1, hu + 0.04, 0.02, 0.1, gc - 0.01, gc + 0.04); tube(pk, [-0.12, 0.1, gc + 0.04], [-0.3, 0.16, gc + 0.14], 0.05, 1); tube(m.canK || 'c', [-0.3, 0.19, gc + 0.16], [uR - 0.1, 0.21, m.canZ || gc + 0.36], 0.12, 1, 0.11, 0.05);
  } else if (P === 'under') {   // twin pipes coming out under the seat
    tube(pk, [-0.2, 0.05, 0.5], [-0.4, 0.06, seat - 0.12], 0.05); D('c', uR - 0.22, -0.4, 0.02, 0.1, seat - 0.13, seat - 0.04); D('k', uR - 0.24, uR - 0.22, 0.035, 0.085, seat - 0.12, seat - 0.05); tube(pk, [hu + 0.16, 0.03, zE0 + 0.12], [ue, 0.04, gc], 0.045, 0);
  } else if (P === 'stub') {   // a short can tucked under the engine
    D(pk, hu, hu + 0.05, 0.03, 0.08, gc + 0.04, hz); box('k', -0.3, 0.12, 0.04, 0.15, gc - 0.03, gc + 0.07); box('c', -0.36, -0.3, 0.06, 0.13, gc - 0.01, gc + 0.05);
  } else if (P === 'side') {   // both cylinders out on the right into two staggered mufflers
    tube(pk, [ue + 0.22, 0.1, zE0 + 0.46], [ue + 0.3, 0.15, zE0 + 0.1], 0.042, 1); box(pk, -0.2, ue + 0.3, 0.13, 0.172, zE0 + 0.04, zE0 + 0.09); tube(pk, [ue - 0.1, 0.12, zE0 + 0.45], [ue - 0.2, 0.17, zE0 + 0.2], 0.042, 1);
    box(pk, uR - 0.16, -0.18, 0.13, 0.21, zE0 + 0.03, zE0 + 0.11); box(pk, uR - 0.08, -0.22, 0.13, 0.21, zE0 + 0.14, zE0 + 0.22);
  }

  // ---- Tank, seat, rear fender, tail
  if (tank) {
    const [t0, t1, th, tz0, tz1] = tank, h = tz1 - tz0;
    F(tk, t0, t1, th * 0.92, tz0, tz0 + h * 0.35); F(tk, t0 + 0.02, t1 - 0.01, th, tz0 + h * 0.3, tz0 + h * 0.75); F(tk, t0 + (t1 - t0) * 0.25, t1 - 0.05, th * 0.82, tz0 + h * 0.72, tz1); F(tk, t0 + 0.05, t0 + (t1 - t0) * 0.3, th * 0.7, tz0 + h * 0.7, tz1 - h * 0.1);
    F('c', t0 + (t1 - t0) * 0.52, t0 + (t1 - t0) * 0.52 + 0.06, 0.03, tz1, tz1 + 0.012);   // the filler cap
    if (m.badge) D(m.badge, t0 + (t1 - t0) * 0.35, t1 - 0.08, th, th + 0.006, tz0 + h * 0.42, tz0 + h * 0.6);
  }
  F(m.sk || 'k', s0, s1, shw, seat - sth, seat); if (m.step) F(m.sk || 'k', s0 - m.step[1], s0 + 0.04, shw * 0.9, seat - sth * 0.4, seat + m.step[0]);
  if (sth > 0.07) F(m.sk || 'k', s0 + 0.03, s1 - 0.04, shw * 0.85, seat - 0.02, seat + 0.012);
  const rfk = m.rfk || 'p', te = m.tail || [uR - 0.28, seat - 0.12];
  if (m.rf === 'mx') { F(rfk, uR + 0.1, s0 + 0.12, 0.1, seat - 0.09, seat - 0.05); F(rfk, uR - 0.16, uR + 0.12, 0.09, seat - 0.07, seat - 0.025); F(rfk, uR - 0.3, uR - 0.14, 0.075, seat - 0.04, seat + 0.01); D(m.plates || rfk, uR + 0.08, -0.3, 0.1, 0.125, seat - 0.3, seat - 0.09); }
  if (m.rf === 'road') arc(rfk, uR, rR, rR + 0.05, 45, m.rfa ?? 175, twR + 0.02, 0.022, 8);
  if (m.rf === 'cub') { arc(rfk, uR, rR, rR + 0.05, 60, 178, twR + 0.03, 0.025, 7); D(rfk, uR - rR * 0.5, uR + rR * 0.7, twR + 0.02, twR + 0.035, rR * 1.45, rR * 2.02); }
  if (m.rf === 'tail') { tube(rfk, [-0.24, 0, seat - 0.12], [te[0] + 0.04, 0, te[1] + 0.02], 0.12, 0, 0.2, 0.04); arc('k', uR, rR, rR + 0.035, 95, 160, twR + 0.01, 0.02, 4); }
  if (m.shroud) D(m.shroud, 0.06, 0.4, 0.1, 0.19, seat - 0.24, seat - 0.0);   // radiator shrouds
  if (m.sidep) D(m.sidep, -0.32, -0.12, 0.09, 0.125, seat - 0.32, seat - 0.12);   // side panels
  if (m.lamp !== 'none') {
    F('k', te[0], te[0] + 0.07, 0.05, te[1] - 0.05, te[1] + 0.045); F('tl', te[0] - 0.02, te[0], m.tailW || 0.045, te[1] - 0.035, te[1] + 0.035); F('w', te[0] - 0.01, te[0], 0.085, te[1] - 0.2, te[1] - 0.08);
    if (m.signals) D('am', te[0], te[0] + 0.04, 0.11, 0.15, te[1] - 0.05, te[1] - 0.01);
  }
  // The pegs, the shifter and the side stand
  D('k', pu - 0.03, pu + 0.03, 0.12, 0.24, pz - 0.02, pz + 0.01); box('c', pu + 0.02, pu + 0.17, -0.17, -0.155, pz - 0.01, pz + 0.01); box('c', pu + 0.02, pu + 0.17, 0.155, 0.17, pz - 0.01, pz + 0.01);
  if (m.rack) {
    const [q0, q1, qh, qz] = m.rack, rk2 = m.rackK || 'c';
    D(rk2, q0, q1, qh - 0.02, qh, qz, qz + 0.02); for (let i = 0; i <= 4; i++) F(rk2, q0 + (q1 - q0) * i / 4 - 0.01, q0 + (q1 - q0) * i / 4 + 0.01, qh - 0.01, qz, qz + 0.018); D(rk2, q0 + 0.04, q0 + 0.06, qh - 0.04, qh - 0.02, qz - 0.14, qz); D(rk2, q1 - 0.05, q1 - 0.03, qh - 0.04, qh - 0.02, qz - 0.12, qz);
  }
  // ---- Fairings
  if (m.fair === 'full') {   // a sport bike's bodywork: nose, screen, side panels and belly
    const z = m.noseZ ?? zb + 0.0, u = m.noseU ?? uF - 0.02, k = 'p', k2 = m.f2 || 'p';
    F(k, u - 0.14, u, 0.09, z - 0.12, z + 0.02); F(k, u - 0.3, u - 0.12, 0.16, z - 0.16, z + 0.07); F(k, u - 0.44, u - 0.28, 0.2, z - 0.14, z + 0.1);
    F('g', u - 0.34, u - 0.22, 0.12, z + 0.06, z + 0.13); F('g', u - 0.42, u - 0.31, 0.13, z + 0.12, z + 0.19); F('g', u - 0.49, u - 0.4, 0.13, z + 0.18, z + 0.235);
    if (m.beam === 'mid') F('hl', u - 0.02, u + 0.004, 0.075, z - 0.1, z - 0.03); else D('hl', u - 0.13, u - 0.112, 0.045, 0.145, z - 0.1, z - 0.03);
    F('k', u - 0.1, u + 0.002, 0.04, z - 0.14, z - 0.12);
    D(k, 0.12, u - 0.34, 0.17, 0.225, z - 0.3, z + 0.04); D(k2, -0.02, u - 0.3, 0.17, 0.215, z - 0.46, z - 0.28); D('k', 0.2, 0.32, 0.215, 0.222, z - 0.44, z - 0.34); D(k2, -0.16, 0.34, 0.12, 0.18, gc + 0.02, z - 0.44); F(k2, -0.1, 0.34, 0.12, gc - 0.03, gc + 0.03);
    if (m.stripe) D(m.stripe, 0.0, u - 0.36, 0.215, 0.23, z - 0.29, z - 0.23);
  }
  if (m.fair === 'tour') {   // the full-dress tourer: a wide fairing, tall screen, panniers and a trunk
    const u = uF - 0.16, z = 0.86;
    F('p', u - 0.12, u + 0.08, 0.2, z - 0.16, z + 0.14); D('p', u - 0.3, u - 0.02, 0.16, 0.42, z - 0.3, z + 0.18); D('hl', u - 0.02, u + 0.005, 0.2, 0.36, z - 0.04, z + 0.08); D('p', 0.12, u - 0.2, 0.3, 0.38, 0.4, z + 0.02); D('am', u - 0.03, u + 0.0, 0.37, 0.42, z - 0.06, z + 0.04);
    F('k', u - 0.36, u - 0.12, 0.34, z + 0.12, z + 0.2); F('g', u - 0.16, u - 0.06, 0.3, z + 0.18, z + 0.34); F('g', u - 0.26, u - 0.14, 0.28, z + 0.32, z + 0.48); D('p', u - 0.24, u - 0.12, 0.42, 0.52, z + 0.1, z + 0.22); D('c', u - 0.25, u - 0.24, 0.43, 0.51, z + 0.11, z + 0.21);
    D('p', uR - 0.5, uR + 0.2, 0.2, 0.42, 0.36, 0.72); D('tl', uR - 0.52, uR - 0.5, 0.22, 0.4, 0.5, 0.62); F('p', uR - 0.52, uR + 0.02, 0.28, 0.78, 1.12); F('tl', uR - 0.54, uR - 0.52, 0.22, 0.86, 0.92); F('k', uR + 0.02, uR + 0.1, 0.2, 0.86, 1.1);
  }
  if (m.fair === 'beak') {   // an adventure bike: a beak over the front wheel, a tall screen, a split headlamp
    const z = zb - 0.12, u = uF - 0.12;
    F('p', u - 0.02, u + 0.2, 0.06, z - 0.12, z - 0.07); F('p', u - 0.2, u + 0.02, 0.1, z - 0.12, z - 0.02); F('k', u - 0.18, u - 0.06, 0.14, z - 0.04, z + 0.14); D('hl', u - 0.06, u - 0.045, 0.01, 0.12, z + 0.0, z + 0.1);
    F('g', u - 0.2, u - 0.14, 0.17, z + 0.14, z + 0.28); F('g', u - 0.28, u - 0.18, 0.16, z + 0.27, z + 0.4); D('p', 0.12, u - 0.2, 0.17, 0.25, z - 0.26, z + 0.02);
  }
  for (const q of m.extra || []) q[0] === '2' ? D(...q.slice(1)) : box(...q);

  // ---- The rider: hips on the seat, feet on the pegs, hands on the grips. The knee and the lean of the back are worked
  // out from those (a sport bike folds you over the tank, a cruiser sits you back)
  out = R;
  const hip = [m.sit ?? Math.min(s1 - 0.2, (s0 + s1) / 2 + 0.06), seat + 0.1], ft = [pu, pz + 0.07], dl = Math.hypot(ft[0] - hip[0], ft[1] - hip[1]), LG = 0.45;
  const half = Math.min(dl / 2, LG * 0.995), hgt = Math.sqrt(LG * LG - half * half), nx = (hip[1] - ft[1]) / dl, nz = (ft[0] - hip[0]) / dl;
  const kn = [(hip[0] + ft[0]) / 2 + nx * hgt, (hip[1] + ft[1]) / 2 + nz * hgt], kv = Math.max(tank ? tank[2] + 0.07 : 0.16, 0.17);
  let th = -0.12; const sh = () => [hip[0] + Math.sin(th) * 0.45, hip[1] + Math.cos(th) * 0.45];
  while (th < 1.05 && Math.hypot(sh()[0] - ub, sh()[1] - zb, hw - 0.27) > 0.54) th += 0.02;
  const [su, sz] = sh();
  F('rp', hip[0] - 0.13, hip[0] + 0.1, 0.165, hip[1] - 0.09, hip[1] + 0.07);
  tube('rp', [hip[0] + 0.03, 0.12, hip[1]], [kn[0], kv, kn[1]], 0.14, 2, 0.13, 0.09); tube('rp', [kn[0], kv, kn[1]], [ft[0] + (kn[0] - ft[0]) * 0.35, 0.18, ft[1] + (kn[1] - ft[1]) * 0.35], 0.115, 2, 0.11, 0.09);
  tube('rb', [ft[0] + (kn[0] - ft[0]) * (m.lid === 'mx' ? 0.55 : 0.32), 0.18, ft[1] + (kn[1] - ft[1]) * (m.lid === 'mx' ? 0.55 : 0.32)], [ft[0], 0.18, ft[1]], 0.105, 2, 0.1, 0.09); D('rb', ft[0] - 0.07, ft[0] + 0.19, 0.135, 0.225, pz + 0.01, pz + 0.09);
  tube('rj', [hip[0], 0, hip[1] + 0.05], [su, 0, sz - 0.04], 0.22, 0, 0.34, 0.12); F('rj', su - 0.12, su + 0.1, 0.205, sz - 0.12, sz + 0.03);
  const el = [(su + ub) / 2 - 0.02, hw + 0.0, (sz + zb) / 2 - 0.05];
  tube('rj', [su, 0.21, sz - 0.04], [el[0], (0.21 + el[1]) / 2 + 0.02, el[2]], 0.1, 2, 0.1, 0.08); tube('rj', [el[0], (0.21 + el[1]) / 2 + 0.03, el[2]], [ub - 0.05, hw - 0.06, zb + 0.01], 0.085, 2, 0.085, 0.08);
  D('rs', ub - 0.05, ub + 0.04, hw - 0.12, hw - 0.02, zb - 0.03, zb + 0.045);
  const hx = su + 0.03 + Math.max(0, th) * 0.12, hz0 = sz + 0.05;
  F('rv', hx - 0.06, hx + 0.05, 0.06, hz0 - 0.05, hz0 + 0.03);
  if (m.lid === 'open') { F('rv', hx - 0.07, hx + 0.1, 0.075, hz0 + 0.02, hz0 + 0.16); F('rh', hx - 0.14, hx + 0.12, 0.13, hz0 + 0.15, hz0 + 0.29); F('rh', hx - 0.14, hx + 0.02, 0.125, hz0 + 0.04, hz0 + 0.16); F('g', hx + 0.1, hx + 0.12, 0.085, hz0 + 0.1, hz0 + 0.15); }
  else { F('rh', hx - 0.14, hx + 0.12, 0.13, hz0 + 0.02, hz0 + 0.27); F('rh', hx - 0.11, hx + 0.08, 0.11, hz0 + 0.27, hz0 + 0.3); F('rh', hx + 0.1, hx + 0.17, 0.085, hz0 + 0.02, hz0 + 0.09); F('g', hx + 0.115, hx + 0.135, 0.115, hz0 + 0.11, hz0 + 0.2); if (m.lid === 'mx') { F('rh', hx + 0.08, hx + 0.26, 0.11, hz0 + 0.235, hz0 + 0.265); D('rh', hx + 0.08, hx + 0.12, 0.07, 0.125, hz0 + 0.02, hz0 + 0.1); } }

  // The rider's eye, for the view from the saddle: the head, moved back (and down, tucked in, on a sport bike) as far as it
  // takes to see the instruments near the bottom of the picture
  const dash = m.dash || 'none', fixed = m.fair === 'full' || m.fair === 'tour' || m.fair === 'beak', gauge = m.gauge || {u: fixed ? uc + 0.12 : uc + 0.02, z: fixed ? zc + 0.09 : zc + 0.08, fixed};
  const ez = Math.min(hz0 + 0.17, gauge.z + 0.5), eye = {u: +Math.min(hx + 0.07, gauge.u - (ez - gauge.z) / 0.72).toFixed(3), v: 0, z: +ez.toFixed(3)};
  return {
    shape: {trike: true, bike: true, track: 0, tw: twR, twF, rF, hub: m.hub || '#b9bab6', cast: !!m.cast, gz: +(hz0 + 0.05).toFixed(3), axles: [+uR.toFixed(3), +uF.toFixed(3)], parts: B.concat(T, R), cardZoom: m.zoom, tips},
    ix: {bike: {kit: true, eye: {u: eye.u, z: eye.z}, bar: {u: ub, z: zb, hw}, pivot: fu(zc), front: {u: uF, r: rF, w: twF}, knees: {u: kn[0], v: kv, z: kn[1] + 0.06}, B, T,
      dash, gauge}},
    cab: {eye, hor: m.hor ?? 0.32},
    size: {len: 0, wid: hw * 2}
  };
}
// defineCar for a motorcycle. b: id's figures (short, name, year, years, price, tier, family, gen, maker, paint, cols, hp,
// hpRpm, tq, tqRpm, idle, red, gauge, cyl, gears, fd, wet (kg, ready to ride; the rider adds 77), cda (drag area, m2),
// tank (L), grip, off [grip, drag] off the road, engine, note, blurb, eng [name, kg], model (bikeKit's m)), and any other
// car or defineCar field through car / def
function defineBike(id, b) {
  const m = b.model, K = bikeKit(m), kg = b.wet + (b.riderKg ?? 77), front = b.front ?? 0.47, cg = b.cgH ?? clamp(m.seat * 0.72, 0.42, 0.7), n = b.gears.length;
  const gate = b.gate || ['', 'seq3', 'seq3', 'seq3', 'seq4', 'seq5', 'bike6'][n];
  defineCar(id, Object.assign({
    car: Object.assign({
      short: b.short, year: b.year, drive: 'rear', mass: kg, r: m.r[0], fd: b.fd, gears: b.gears, rev: b.rev || 3, gate, hp: b.hp, hpRpm: b.hpRpm, peakTq: b.tq, tqPeak: b.tqRpm, idle: b.idle, redline: b.red,
      gaugeMax: b.gauge || Math.ceil((b.red + 1500) / 1000) * 1000, wb: m.wb, front, cyl: b.cyl || 1, inertia: b.cyl > 2 ? 5 : 7, fuel: b.fuel, grip: [b.grip, b.grip], balance: 0.97, eyeH: K.cab.eye.z, eyeHor: 0.42, paint: b.paint,
      cols: Object.assign({xa: '#e8e4da', xb: '#2a2a2a', xc: '#8d8f8c', rb: m.lid === 'open' ? '#3b2a1e' : '#1a1a1b', rv: m.lid === 'open' ? '#c9966b' : '#1a1a1b'}, b.cols), lowFrac: b.low ?? 0.5, cgH: cg, tank: b.tank, idleTq: b.auto ? 0 : 0.08, dragMul: +(0.6125 * (b.cda || 0.5) / kg / 0.00035).toFixed(2),
      sequential: true, noReverse: !b.rev, autoClutch: !!b.auto, offGrip: b.off ? b.off[0] : 0.6, offDrag: b.off ? b.off[1] : 1.1, travel: b.travel || [0.1, 0.12],
      trikeTips: true, tipAccel: 28, wheelieA: +(9.81 * m.wb * front / Math.max(0.62, m.seat * 0.9) * (b.dirt ? 0.85 : 1)).toFixed(2), whSave: b.whSave ?? 0.9, whTrim: b.whTrim ?? (b.dirt ? 0.62 : 0.75), dirtBike: !!b.dirt, noLights: m.lamp === 'none',
      engine: b.engine, note: b.note, blurb: b.blurb, rider: Object.assign({hat: '#e8e6e0', top: '#33373d', legs: '#2c3442', hands: '#1b1b1c'}, b.rider), shape: K.shape, ix: K.ix
    }, b.lowRange ? {lowRange: b.lowRange} : {}, b.dims ? {dims: b.dims} : {}, b.car),
    roster: Object.assign({tier: b.tier, name: b.name, price: b.price, years: b.years || [b.year, b.year]}, b.noAI ? {noAI: true} : {}),
    family: b.family, gen: b.gen || String(b.year), engine: b.eng, maker: b.maker, engineCost: b.engineCost, swaps: b.swaps, esl: b.esl, sound: b.sound, starter: b.starter, cab: K.cab
  }, b.def));
}
// Things several bikes share: the voices (a twin's two firings, where they fall in the 720 degree cycle), the starters
const BIKE_KICK = {hz: 170, chug: 12, depth: 0.7, whine: 0, whineLv: 0, time: 0.3, flare: 1.8}, BIKE_START = {hz: 110, chug: 10, depth: 0.3, whine: 2600, whineLv: 0.07, time: 0.45, flare: 1.6};
