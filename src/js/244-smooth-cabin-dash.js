/* ---------- Smooth cabins: the dash, console, wheel and shifters ---------- */
// The second half of the smooth cabins' builder (243-smooth-cabins.js): what is in front of the driver. The working
// instruments stay crisp 2D (the dials, screens and clock, laid on by 245), so this leaves them their dark recesses and
// lists the small ones in K.w as the flat cab does.

// The cabin kit's flat pieces (241) as smooth ones: while CK.B is set, ckBox, ckTube and the rest come here, so a car's
// extras (a CB radio, a rag on the dash, a trip meter's box) need writing only once
function scGuess(col, o) {
  if (col.startsWith('rgba')) return scM(ckT('#' + col.slice(5, -1).split(',').slice(0, 3).map(x => (+x | 0).toString(16).padStart(2, '0')).join(''), 0), 'gloss');
  if (o && o.lit) return scM(col, 'lit');
  const g = glsCol(col), hi = Math.max(g[0], g[1], g[2]), lo = Math.min(g[0], g[1], g[2]);
  return scM(col, hi > 175 && hi - lo < 14 ? 'chrome' : 'plastic');
}
const scKit = {
  box(u0, u1, v0, v1, z0, z1, col, o) { const c = typeof col === 'string' ? col : col.side || col.top, d = Math.min(Math.abs(u1 - u0), Math.abs(v1 - v0), Math.abs(z1 - z0)); CK.B.box(u0, u1, v0, v1, z0, z1, scGuess(c, o), Math.min(0.012, d * 0.35)); },
  slab(uB, zB, uT, zT, v0, v1, t, col, o) {
    const su = uT - uB, sz = zT - zB, L = Math.hypot(su, sz) || 1, n = [-sz / L, 0, su / L], c = [(uB + uT) / 2 - n[0] * t / 2, (v0 + v1) / 2, (zB + zT) / 2 - n[2] * t / 2];
    CK.B.rbox(c, SC_Y, [su / L, 0, sz / L], n, [(v1 - v0) / 2, L / 2, t / 2], Math.min(0.012, t * 0.4), scGuess(col, o));
  },
  tube(a, b, r, col, o) { CK.B.tube([a, b], r, scGuess(col, o)); },
  disc(c, e1, e2, r, n, col, o) { CK.B.disc(c, v3.norm(v3.cross(e2, e1)), r, scGuess(col, o), 0.0015); },
  quad(pts, col, o) { if (pts.length === 4) CK.B.quad(pts[0], pts[1], pts[2], pts[3], scGuess(col, o)); }
};

function scDash(M, K) {
  const {G, S, m: c, ix, face, dv, pv} = K, {ws, belt, hw, D} = G, E = G.eye, full = M.full, lodge = scM('#101012', 'grille');
  K.bu = ws - 0.48; K.sf = face - 0.017;
  if (ix.style === 't180') { scDashT180(M, K); return; }
  const kind = S.dash, soft = S.era >= 4, pad = kind === 'padded' || kind === 'twin' || kind === 'seventies' || kind === 'modern';
  // The dash: from the foot of the glass over the top, round the lip, down the face and under, swept across the car. The
  // newer ones come round to meet the doors
  const wrap = v => S.era >= 3 && kind !== 'truck' && kind !== 'semi' ? -0.055 * scSm(hw - 0.2, hw - 0.01, Math.abs(v)) : 0; K.wrap = wrap;
  const lip = pad ? 0.032 : kind === 'metal' ? 0.004 : 0.008, rl = pad ? 0.026 : soft ? 0.045 : kind === 'metal' ? 0.022 : 0.02;
  const P0 = [[ws + 0.035, belt - 0.05, 0], [ws + 0.02, belt + 0.006, 0.01], [face + 0.13, belt + 0.034, 0.05], [face - lip, belt + 0.034, rl], [face - lip, belt - (pad ? 0.026 : 0.05), pad ? 0.016 : 0.02],
    [face, belt - (pad ? 0.034 : 0.07), 0.008], [face, belt - 0.42, 0.035], [face + 0.055, belt - 0.5, 0.05], [ws - 0.2, belt - 0.54, 0.02], [ws - 0.1, belt - 0.56, 0]];
  const prof = scRound(P0, full ? 5 : 3), VS = []; for (let k = 0; k <= 26; k++) VS.push(-hw + 0.012 + (2 * hw - 0.024) * k / 26);
  const lipZ = belt - (pad ? 0.03 : 0.012);
  M.grid(VS.length, prof.length, (i, j) => { const p = prof[j], w = wrap(VS[i]) * scSm(ws - 0.1, face + 0.08, p[0]); return [p[0] + w, VS[i], p[1]]; }, (i, j) => prof[j][1] > lipZ ? c.dashT : prof[j][1] > belt - 0.45 ? c.dash : c.dashD);
  M.solid([(face + ws) / 2 + 0.01, 0, belt - 0.23], SC_X, SC_Y, SC_Z, [(ws - face) / 2 - 0.012, hw, 0.25]);
  // along the glass: the defroster slot and the corner speakers; the airbag's seam; a stitched edge on the newest
  M.box(ws - 0.09, ws - 0.06, -hw * 0.72, hw * 0.72, belt + 0.012, belt + 0.019, c.dark, 0.002, {ghost: 1});
  if (S.speakers) for (const s of [-1, 1]) M.box(ws - 0.17, ws - 0.07, s * (hw - 0.13) - 0.05, s * (hw - 0.13) + 0.05, belt + 0.008, belt + 0.022, lodge, 0.004, {ghost: 1});
  if (S.era === 4 || S.era === 5) { const z = belt + 0.0335, a = face + 0.05, b = face + 0.2, p = 0.16, q = hw - 0.16; for (const [A, B] of [[[a, p], [a, q]], [[b, p], [b, q]], [[a, p], [b, p]], [[a, q], [b, q]]]) M.tube([[A[0], A[1], z - (A[0] > a ? 0.008 : 0)], [B[0], B[1], z - (B[0] > a ? 0.008 : 0)]], 0.0016, c.dark, {seg: 4, flat: 1}); }
  if (S.stitch || S.era >= 6) M.tube([[face - lip + 0.03, -hw + 0.24, belt + 0.0345], [face - lip + 0.03, hw - 0.24, belt + 0.0345]], 0.0014, scM(S.stitch || '#55555a', 'stitch'), {seg: 4, flat: 1});
  if (S.accent) {   // the trim strip across the passenger's side (and right across, thin, on the newest)
    const z0 = kind === 'modern' ? belt - 0.13 : belt - 0.145, z1 = kind === 'modern' ? belt - 0.085 : belt - 0.075;
    M.box(face - 0.008, face + 0.01, 0.17, hw - 0.045, z0, z1, c.accent, 0.006, {ghost: 1});
    if (S.era <= 1) for (const z of [z0 - 0.004, z1 + 0.004]) M.tube([[face - 0.006, 0.17, z], [face - 0.006, hw - 0.045, z]], 0.003, c.chrome, {seg: 6});
  }
  if (kind === 'metal' || kind === 'padded' || kind === 'twin') M.tube([[face - 0.004, -hw + 0.04, belt - 0.052], [face - 0.004, hw - 0.04, belt - 0.052]], 0.004, c.chrome, {seg: 6});
  if (S.ambient) K.w.push({k: 'ambient', u: face - 0.009, v0: 0.18, v1: hw - 0.06, z: belt - 0.136});
  // The binnacle: a hood over the dials, round, square or low and wide by its car, with the dark recess they sit in
  if (ix.style === 'vw') scDashVW(M, K);
  else {
    const wide = S.cluster === 'five';
    if (S.cluster === 'semi') scHood(M, K, dv - 0.075, Math.min(0.42, hw + dv - 0.09), 0.05, 6);   // (its wall of small gauges runs on toward the door)
    else scHood(M, K, dv, wide ? 0.268 : 0.25, S.era <= 2 && kind !== 'twin' ? 0.022 : 0.05, S.cluster === 'pod' || ix.cluster === 'pod' ? 2.8 : kind === 'twin' ? 2.3 : S.era <= 2 ? 7 : 5);
    if (kind === 'twin') scArch(M, [[ws - 0.16, 1, 0.55], [ws - 0.28, 1, 0.95], [face - 0.012, 1, 1], [face - 0.03, 0.985, 0.97], [face - 0.026, 0.95, 0.8]], (0.15 + hw - 0.06) / 2, (hw - 0.21) / 2, belt - 0.03, 0.1, 2.3, c.dashT, 0);   // the passenger's cowl to match
  }
  // The center stack, turned toward the driver on a cockpit-style dash
  const s0 = -0.12, s1 = 0.14, sm = 0.01, stack = kind !== 'metal' && kind !== 'semi';
  const turn = ix.wrap && ix.style !== 'vw';
  if (turn) { const a = 0.2; M.box(face - 0.03, face + 0.05, s0 - 0.03, s1 + 0.06, belt - 0.42, belt + 0.02, c.dash, 0.03, {div: [1, 3, 4]}); M.xf = {o: [face - 0.052 - Math.cos(a) * face + Math.sin(a) * sm, sm - Math.sin(a) * face - Math.cos(a) * sm, 0], X: [Math.cos(a), Math.sin(a), 0], Y: [-Math.sin(a), Math.cos(a), 0], Z: SC_Z}; }
  if (ix.style !== 'vw') {
    if (stack) M.box(face - 0.016, face + 0.03, s0 - 0.012, s1 + 0.012, belt - 0.425, belt - 0.022, S.era >= 5 ? c.gloss : c.dash, 0.012, {div: [1, 2, 4]});
    scStack(M, K, stack ? face - 0.017 : face - 0.001, s0, s1, sm);
  }
  // (the small working instruments in the stack move with it)
  const moved = K.w.filter(w => w.stk); for (const w of moved) { const a = M.at([w.u, w.v !== undefined ? w.v : (w.v0 + w.v1) / 2, w.z !== undefined ? w.z : w.z0]); w.u = a[0] - 0.006 * (turn ? 1 : 0); if (w.v !== undefined) w.v = a[1]; else { const h = (w.v1 - w.v0) / 2; w.v0 = a[1] - h; w.v1 = a[1] + h; } }
  M.xf = null;
  // Vents at the dash's ends, the glovebox, the switches by the driver's door, the key
  if (ix.style !== 'vw') {
    if (S.vents === 'slot') { scVent(M, K, face + wrap(hw - 0.13) - 0.004, hw - 0.21, hw - 0.05, belt - 0.085, belt - 0.055); if (kind !== 'modern') scVent(M, K, face - 0.004, 0.18, hw - 0.27, belt - 0.085, belt - 0.063); }
    else if (S.vents !== 'none') scVent(M, K, face + wrap(hw - 0.11) - 0.006, hw - 0.17, hw - 0.055, belt - 0.13, belt - 0.045);
    const g0 = 0.21, g1 = Math.min(hw - 0.08, 0.66), z0 = belt - 0.4, z1 = belt - 0.19, gm = (g0 + g1) / 2;
    M.box(face - 0.002, face + 0.01, g0 - 0.005, g1 + 0.005, z0 - 0.005, z1 + 0.005, c.dark, 0.006, {ghost: 1}); M.box(face - 0.008, face + 0.01, g0, g1, z0, z1, c.dash, 0.007, {div: [1, 4, 2], ghost: 1});
    M.box(face - 0.017, face - 0.004, gm - 0.036, gm + 0.036, z1 - 0.045, z1 - 0.022, S.era <= 2 ? c.chrome : c.blk2, 0.006, {ghost: 1}); if (S.era <= 3) M.lathe([face - 0.017, gm, z1 - 0.033], [-1, 0, 0], [[0, 0.007], [0.002, 0.006], [0.0021, 0]], c.chrome, 10);
  }
  const sw = -hw + 0.2;
  if (S.era <= 2) for (let k = 0; k < 3; k++) M.knob([face - 0.002, sw + k * 0.05, belt - 0.27], [-1, 0, 0], 0.012, 0.028, k ? c.black : c.chrome);
  else { for (let k = 0; k < 3; k++) M.box(face - 0.009, face, sw + k * 0.036, sw + 0.028 + k * 0.036, belt - 0.275, belt - 0.24, c.blk2, 0.004, {ghost: 1}); if (S.era >= 5) M.knob([face - 0.002, sw + 0.05, belt - 0.21], [-1, 0, 0], 0.022, 0.016, c.black, c.white); }
  // the hood release and the lower panel's seam
  M.box(face + 0.03, face + 0.075, -hw + 0.12, -hw + 0.19, belt - 0.5, belt - 0.485, c.blk2, 0.005, {ghost: 1});
  scColumn(M, K);
  // the car's extras, from the flat kit
  ckDashExtras(K, null, K.paint, {ws, belt, hw, face, sf: K.sf - (turn ? 0.055 : 0), sm, D, dv, pv, dc: S.bodyDash ? ckT(K.paint, -0.05) : S.dashCol, chrome: '#c9cbcd', blk: '#121214', lod: {lod: true}, lit: {lit: true, flat: true}, top: G.top});
  if (S.hoodTach) { const u = ws + 0.5, v = dv + 0.05, z = G.hood; M.box(u - 0.05, u + 0.1, v - 0.07, v + 0.07, z, z + 0.1, c.black, 0.03); K.w.push({k: 'hoodtach', u: u - 0.052, v, z: z + 0.05, r: 0.055}); }
  if (S.snorkel) M.tube([[ws + 0.02, hw + 0.09, belt - 0.05], [ws - 0.3, hw + 0.07, G.top]], 0.04, c.black);
}
// An arch swept along u: rows [u, width share, height share], standing on zb, h high, as round as its power n says
function scArch(M, rows, vm, w, zb, h, n, m, over, inner) {
  const NC = 22, sp = x => Math.sign(x) * Math.pow(Math.abs(x), 2 / n);
  M.grid(rows.length, NC + 1, (i, j) => { const a = j / NC * Math.PI, [u, kw, kh] = rows[i], z = sp(Math.sin(a)) * kh; return [u + over * (1 - z), vm - sp(Math.cos(a)) * w * kw, zb + h * z]; }, inner === undefined ? m : i => i >= inner ? M.K.m.black : m);
}
function scHood(M, K, vm, w, over, n) {
  const {G, m: c, bu} = K, D = G.D, zb = D - 0.034, h = 0.19;
  scArch(M, [[G.ws - 0.2, 0.96, 0.7], [G.ws - 0.3, 1, 0.92], [bu - over * 0.5, 1, 1], [bu - over + 0.004, 0.995, 0.995], [bu - over, 0.98, 0.98], [bu - over + 0.002, 0.955, 0.955], [bu - over * 0.5, 0.94, 0.93], [bu - 0.001, 0.93, 0.91]], vm, w, zb, h, n, K.S.dash === 'metal' ? c.dashD : c.dashT, over * 0.85, 5);
  const sp = x => Math.sign(x) * Math.pow(Math.abs(x), 2 / n);
  M.grid(2, 23, (i, j) => { const a = j / 22 * Math.PI, z = i ? sp(Math.sin(a)) * h * 0.925 : 0; return [bu + 0.001, vm - sp(Math.cos(a)) * w * 0.945, zb + z]; }, c.dark, {nrm: () => [-1, 0, 0]});
  M.box(bu - over * 0.35 - 0.012, bu + 0.03, vm - w, vm + w, zb - 0.022, zb + 0.012, K.S.dash === 'metal' ? c.dashD : c.dash, 0.01, {div: [1, 4, 1]});
  M.solid([bu + 0.08, vm, zb + h / 2], SC_X, SC_Y, SC_Z, [0.08, w * 0.97, h / 2]);
  if (K.S.era <= 1) M.tube([[bu - over * 0.35 - 0.008, vm - w + 0.02, zb + 0.013], [bu - over * 0.35 - 0.008, vm + w - 0.02, zb + 0.013]], 0.003, c.chrome, {seg: 6});
}
// One vent: round with a ring and a knob, or square with louvers
function scVent(M, K, u, v0, v1, z0, z1) {
  const {S, m: c} = K, vm = (v0 + v1) / 2, zm = (z0 + z1) / 2, r = Math.min(v1 - v0, z1 - z0) / 2, ax = [-1, 0, 0];
  if (S.vents === 'round') {
    M.lathe([u, vm, zm], ax, [[-0.004, r + 0.004], [0.008, r + 0.003], [0.012, r - 0.002], [0.01, r - 0.007], [0.002, r - 0.009]], S.era >= 5 ? c.alu : c.black, 24);
    M.disc([u - 0.001, vm, zm], ax, r - 0.007, c.dark, 0.001);
    for (let k = -2; k <= 2; k++) { const z = k * r * 0.33, w = Math.sqrt(Math.max(0, (r - 0.009) ** 2 - z * z)); M.rbox([u - 0.006, vm, zm + z], SC_Y, v3.norm([1, 0, 0.45]), v3.norm([-0.45, 0, 1]), [w, 0.006, 0.0012], 0.001, c.slat, {ghost: 1}); }
    M.lathe([u - 0.006, vm, zm], ax, [[0, 0.007], [0.008, 0.006], [0.009, 0]], c.blk2, 10);
  } else {
    const b = 0.006;
    for (const [a0, a1, b0, b1] of [[v0 - b, v1 + b, z1, z1 + b], [v0 - b, v1 + b, z0 - b, z0], [v0 - b, v0, z0, z1], [v1, v1 + b, z0, z1]]) M.box(u - 0.01, u + 0.004, a0, a1, b0, b1, S.vents === 'slot' && c.accent ? c.accent : c.blk2, 0.003, {ghost: 1});
    M.box(u - 0.001, u + 0.004, v0, v1, z0, z1, c.dark, 0.0005, {ghost: 1});
    const n = Math.max(2, Math.round((z1 - z0) / 0.016)); for (let k = 1; k < n; k++) M.rbox([u - 0.005, vm, z0 + (z1 - z0) * k / n], SC_Y, v3.norm([1, 0, 0.4]), v3.norm([-0.4, 0, 1]), [(v1 - v0) / 2, 0.005, 0.0011], 0.001, c.slat, {ghost: 1});
    for (const q of (v1 - v0) > 0.07 ? [0.33, 0.67] : [0.5]) M.box(u - 0.009, u - 0.004, v0 + (v1 - v0) * q - 0.003, v0 + (v1 - v0) * q + 0.003, zm - 0.007, zm + 0.007, c.blk2, 0.002, {ghost: 1});
  }
}
// The stack's face at u = f: vents, hazard switch, radio, heater
function scStack(M, K, f, s0, s1, sm) {
  const {G, S, m: c} = K, {belt, D} = G, ax = [-1, 0, 0], full = M.full, W = K.w, lit = col => scM(col, 'lit');
  const has = S.clock || S.stackG;   // (gauges take the vents' place)
  if (S.vents !== 'none' && S.dash !== 'metal' && !has && S.dash !== 'semi') {
    if (S.vents === 'slot') { scVent(M, K, f, s0 + 0.012, sm - 0.008, belt - 0.085, belt - 0.055); scVent(M, K, f, sm + 0.008, s1 - 0.012, belt - 0.085, belt - 0.055); }
    else { scVent(M, K, f, s0 + 0.014, sm - 0.012, belt - 0.13, belt - 0.045); scVent(M, K, f, sm + 0.012, s1 - 0.014, belt - 0.13, belt - 0.045); }
  }
  if (S.hazard) { M.box(f - 0.008, f, sm - 0.017, sm + 0.017, belt - 0.158, belt - 0.138, c.blk2, 0.004, {ghost: 1}); M.lathe([f - 0.0082, sm, belt - 0.149], ax, [[0, 0.0075], [0.001, 0.0065], [0.0011, 0]], c.red, 3); }
  const r0 = belt - 0.25, r1 = belt - 0.172, v0 = s0 + 0.018, v1 = s1 - 0.018, rm = (r0 + r1) / 2, btn = (a, b, y0, y1, m = c.blk2, d = 0.007) => M.box(f - 0.004 - d, f, a, b, y0, y1, m, 0.0025, {ghost: 1});
  if (S.radio === 'am') {
    M.box(f - 0.006, f + 0.004, v0, v1, r0, r1, c.chrome, 0.006, {ghost: 1}); M.box(f - 0.008, f, v0 + 0.05, v1 - 0.05, r0 + 0.036, r1 - 0.01, scM('#d9c89a', 'lit'), 0.002, {ghost: 1}); M.box(f - 0.0092, f, sm - 0.02, sm - 0.018, r0 + 0.037, r1 - 0.011, c.red, 0.0004, {ghost: 1});
    for (let k = 0; k < 5; k++) btn(v0 + 0.054 + k * 0.026, v0 + 0.074 + k * 0.026, r0 + 0.007, r0 + 0.028, c.chrome, 0.01);
    for (const v of [v0 + 0.025, v1 - 0.025]) M.knob([f - 0.004, v, rm], ax, 0.016, 0.018, c.chrome);
  } else if (['8trk', 'cass', 'cd'].includes(S.radio)) {
    M.box(f - 0.006, f + 0.004, v0, v1, r0, r1, c.gloss, 0.004, {ghost: 1});
    const col = S.radio === 'cd' ? '#7fc4ff' : S.radio === 'cass' ? '#e89a2c' : '#d9c89a';
    M.box(f - 0.0068, f, sm - 0.052, sm + 0.052, r1 - 0.032, r1 - 0.01, scM('#0a0f12', 'gloss'), 0.001, {ghost: 1});
    scText(M, S.radio === '8trk' ? 'AM 98' : S.radio === 'cass' ? 'FM 101' : 'CD 04', [f - 0.0072, sm - 0.04, r1 - 0.013], SC_Y, [0, 0, -1], 0.0024, lit(col));
    M.box(f - 0.0068, f, sm - 0.062, sm + 0.062, r0 + 0.01, r0 + (S.radio === '8trk' ? 0.032 : 0.019), c.dark, 0.002, {ghost: 1});
    for (const v of [v0 + 0.02, v1 - 0.02]) M.knob([f - 0.004, v, rm + 0.004], ax, 0.0135, 0.014, S.era >= 5 ? c.alu : c.black, c.white);
    if (full) for (let k = 0; k < 6; k++) btn(sm - 0.06 + k * 0.0205, sm - 0.043 + k * 0.0205, r0 + 0.026 + (S.radio === '8trk' ? 0.01 : 0), r0 + 0.035 + (S.radio === '8trk' ? 0.01 : 0), c.slat, 0.004);
  } else if (S.radio === 'nav' || S.radio === 'screen') {
    M.box(f - 0.006, f + 0.004, v0 - 0.006, v1 + 0.006, r0 - 0.03, r1 + 0.024, c.gloss, 0.006, {ghost: 1});
    W.push({k: 'screen', stk: 1, u: f - 0.0075, v0: v0 + 0.008, v1: v1 - 0.008, z0: r0 - 0.008, z1: r1 + 0.012, nav: S.radio === 'nav'});
    for (const v of [v0 + 0.014, v1 - 0.014]) M.knob([f - 0.004, v, r0 - 0.019], ax, 0.0085, 0.012, c.alu); for (let k = 0; k < 4; k++) btn(sm - 0.05 + k * 0.026, sm - 0.028 + k * 0.026, r0 - 0.025, r0 - 0.014, c.blk2, 0.003);
  } else if (S.radio === 'big') {
    // a tablet standing on the dash, with a row of keys under the vents
    const z0 = belt - 0.012, z1 = belt + (S.year >= 2024 ? 0.15 : 0.13), h = (z1 - z0) / 2, a = 0.12, n = v3.norm([-1, 0, a]), up = v3.norm([a, 0, 1]), p = [K.face - 0.045, sm, (z0 + z1) / 2];
    M.rbox(p, SC_Y, up, n, [0.182, h, 0.008], 0.007, c.gloss); M.box(K.face - 0.03, K.face + 0.05, sm - 0.08, sm + 0.08, belt - 0.01, belt + 0.05, c.black, 0.012);
    W.push({k: 'screen', stk: 1, u: p[0] - 0.009, v0: sm - 0.172, v1: sm + 0.172, z0: z0 + 0.01, z1: z1 - 0.01, nav: true});
    for (let k = 0; k < 6; k++) btn(sm - 0.09 + k * 0.031, sm - 0.064 + k * 0.031, rm - 0.008, rm + 0.012, k === 2 ? c.red : c.alu, 0.005);
  }
  const h0 = belt - 0.365, h1 = belt - 0.283, hm = (h0 + h1) / 2;
  if (S.hvac === 'levers') {
    M.box(f - 0.005, f + 0.004, v0, v1, h0, h1, c.black, 0.004, {ghost: 1});
    for (let k = 0; k < 3; k++) { const z = h1 - 0.018 - k * 0.022, v = v0 + 0.03 + (v1 - v0 - 0.06) * [0.3, 0.62, 0.45][k]; M.box(f - 0.0056, f, v0 + 0.018, v1 - 0.018, z - 0.0028, z + 0.0028, c.dark, 0.0006, {ghost: 1}); M.box(f - 0.022, f - 0.004, v - 0.007, v + 0.007, z - 0.008, z + 0.008, k ? c.blk2 : scM('#a83a1c'), 0.004, {ghost: 1}); if (!k) { M.box(f - 0.0058, f, v0 + 0.018, v0 + 0.05, z + 0.006, z + 0.009, scM('#2f6fd0'), 0.0005, {ghost: 1}); M.box(f - 0.0058, f, v1 - 0.05, v1 - 0.018, z + 0.006, z + 0.009, c.red, 0.0005, {ghost: 1}); } }
  } else if (S.hvac === 'knobs') for (let k = 0; k < 3; k++) {
    const v = sm + (k - 1) * 0.074; M.lathe([f, v, hm], ax, [[-0.003, 0.034], [0.003, 0.033], [0.004, 0.0285]], c.black, 24); M.disc([f - 0.001, v, hm], ax, 0.0285, c.black, 0.0008);
    if (full) for (let q = 0; q < 7; q++) { const a = (q / 6 - 0.5) * 4.4, col = k === 0 ? (q < 3 ? '#2f6fd0' : '#d0381c') : '#d8d8d2'; M.box(f - 0.0045, f, v + Math.sin(a) * 0.0305 - 0.0015, v + Math.sin(a) * 0.0305 + 0.0015, hm + Math.cos(a) * 0.0305 - 0.0015, hm + Math.cos(a) * 0.0305 + 0.0015, scM(col), 0.0004, {ghost: 1}); }
    M.knob([f, v, hm], ax, 0.0215, 0.02, S.era >= 5 ? c.alu : c.blk2, c.white);
  } else if (S.hvac === 'auto') {
    M.box(f - 0.005, f + 0.004, v0, v1, h0 + 0.006, h1, c.gloss, 0.005, {ghost: 1}); scText(M, '72', [f - 0.0056, sm - 0.013, hm + 0.011], SC_Y, [0, 0, -1], 0.0026, lit('#7fc4ff'));
    for (const v of [v0 + 0.03, v1 - 0.03]) M.knob([f - 0.004, v, hm + 0.003], ax, 0.0195, 0.016, c.alu, c.white); for (let k = 0; k < 4; k++) btn(sm - 0.044 + k * 0.023, sm - 0.025 + k * 0.023, h0 + 0.012, h0 + 0.022, c.blk2, 0.003);
  } else if (S.hvac === 'pull') for (let k = 0; k < 3; k++) M.knob([f - 0.001, sm - 0.055 + k * 0.055, belt - 0.33], ax, 0.0125, 0.03, S.era <= 1 && k !== 1 ? c.chrome : c.black);
  void D;
}
// Small block letters laid on a face (the radio's display, the gear plate): the night city's sign font (180)
const SC_FONT = {0: '.###.#...##...##...#.###.', 1: '..#...##....#....#...###.', 2: '####.....#.###.#....#####', 4: '#...##...######....#....#', 7: '#####...#...#...#....#...', 8: '.###.#...#.###.#...#.###.', 9: '.###.#...#.####....#.###.'};
function scText(M, txt, p, X, Y, s, m) {
  let x = 0;
  for (const ch of txt) {
    const g = SC_FONT[ch] || NIGHT_FONT[ch];
    if (g) for (let r = 0; r < 5; r++) for (let q = 0; q < 5; q++) if (g[r * 5 + q] === '#') { let e = q; while (e < 4 && g[r * 5 + e + 1] === '#') e++; const a = v3.add(p, v3.add(v3.mul(X, (x + q) * s), v3.mul(Y, r * s * 1.25))), w = v3.mul(X, (e - q + 0.86) * s), d = v3.mul(Y, s * 1.1); M.quad(a, v3.add(a, w), v3.add(v3.add(a, w), d), v3.add(a, d), m); q = e; }
    x += ch === ' ' ? 3 : 6;
  }
}
// The Mk3 VW dash (241's `cabDashVW` hands its boxes over), with a rounded hood
function scDashVW(M, K) {
  const {G, S, m: c, paint, bu} = K, {ws, belt, top, hw, D} = G;
  scHood(M, K, K.dv, 0.26, 0.05, 3.4);
  const B = (u0, u1, v0, v1, z0, z1, cols) => { if (u1 > ws - 0.31) return; const d = Math.min(u1 - u0, v1 - v0, z1 - z0); M.box(u0, u1, v0, v1, z0, z1, scGuess(cols.back || cols.top), Math.min(0.008, d * 0.4), {ghost: 1}); };
  cabDashVW({B, Q: () => {}, mesh: M, E: null, H0: 0, G, ix: K.ix, ws, belt, top, hw, D, bu, bz: D - 0.03, driverV: K.dv, dash: S.dashCol, dashTop: ckT(S.dashCol, 0.1), trim: S.trim, deep: ckT(S.dashCol, -0.25), full: M.full, paint});
  const f = ws - 0.44; M.lathe([f - 0.0042, 0, belt - 0.091], [-1, 0, 0], [[0, 0.012], [0.001, 0.011], [0.0011, 0]], c.red, 3);   // the hazard switch's triangle
  for (let q = 0; q < 13; q++) { const a = (q / 12 - 0.5) * 4.6; M.box(f - 0.0036, f, -0.07 + Math.sin(a) * 0.029 - 0.003, -0.07 + Math.sin(a) * 0.029 + 0.003, belt - 0.29 + Math.cos(a) * 0.029 - 0.003, belt - 0.29 + Math.cos(a) * 0.029 + 0.003, scM(q < 6 ? '#2f6fd0' : '#d0381c'), 0.0005, {ghost: 1}); }
}
// The Celicas' dash: the 1991 cockpit's own (210), moved to this car's glass and colored to match
function scDashT180(M, K) {
  const {G, S, m: c} = K, [du, dz, kv] = G.cel, cm = celCabMesh(), dk = S.dashCol, body = CFG.body === 'celica';
  const k = (hex, kind) => scM(hex, kind), shade = t => scM(ckT(dk, t));
  const T = body ? {dash: k('#404247'), top: k('#484a4f'), deep: k('#2e2f33')} : {dash: shade(0.04), top: shade(0.1), deep: shade(-0.1)};
  const map = [T.dash, T.top, T.deep, c.black, c.slat, c.gloss, k('#7fd08a', 'lit'), k('#c44a2a'), c.white, k('#5fc46a', 'lit'), k('#d9a42a', 'lit'), T.dash, c.seat, c.liner, c.leather, c.chrome, c.liner, c.carpet, k('#8fa0b0', 'mirror'), c.dark, scM('#1e1f22')];
  const put = list => { for (const g of list) {
    const qc = g.wrap ? g.cols : g.cols - 1, base = M.p.length / 3;
    // (its materials go by the quad: a point takes that of the quad it starts)
    for (let i = 0; i < g.rows; i++) for (let j = 0; j < g.cols; j++) { const a = (i * g.cols + j) * 3, q = Math.min(i, g.rows - 2) * qc + Math.min(j, qc - 1); M.vert([g.P[a] + du, g.P[a + 1] * kv, g.P[a + 2] + dz], [g.N[a], g.N[a + 1], g.N[a + 2]], map[g.M[q]] || T.dash); }
    for (let i = 0; i < g.rows - 1; i++) for (let j = 0; j < qc; j++) { const j2 = (j + 1) % g.cols, a = base + i * g.cols + j, b = a + g.cols, e = base + (i + 1) * g.cols + j2, d = base + i * g.cols + j2; M.i.push(a, b, e, a, e, d); }
  } };
  put(cm.out.slice(0, cm.nDash));
  M.solid([0.7 + du, 0, 0.66 + dz], SC_X, SC_Y, SC_Z, [0.23, G.hw, 0.25]);
  K.bu = CEL_GAUGE.bu + du; K.celPut = put; K.celMesh = cm; K.celW = {C: [CEL_WHEEL.C[0] + du, CEL_WHEEL.C[1] * kv, CEL_WHEEL.C[2] + dz], n: CEL_WHEEL.n}; K.dialD = CEL_GAUGE.D + dz;
  // (the stalks the old cockpit lacked)
  const W = CEL_WHEEL, p = v3.add(K.celW.C, v3.mul(W.n, -0.07));
  for (const s of [-1, 1]) scStalk(M, K, p, [0, s, 0], W.w);
}
function scStalk(M, K, p, dir, up) {
  const {m: c, S} = K, q = d => v3.add(p, v3.add(v3.mul(dir, d), v3.mul(up, 0.02 + d * 0.16))), old = S.era <= 1;
  M.tube(crPath([q(0.03), q(0.08), q(0.14)], 3), old ? 0.0045 : 0.0065, old ? c.chrome : c.black, {seg: 8}); M.tube([q(0.13), q(0.168)], old ? 0.007 : 0.0095, c.black, {ry: old ? 1 : 0.8, seg: 10});
}
// The steering column, its stalks and the key
function scColumn(M, K) {
  const {G, S, m: c} = K, E = G.eye, big = S.wheel === 'big', al = big ? 0.72 : 0.36;
  const C = [E.u + Math.min(0.38, G.ws - 0.62 - E.u), K.dv, E.z - (big ? 0.46 : S.wheel === 'horn' || S.wheel === 'wood' ? 0.415 : 0.4)], n = [-Math.cos(al), 0, Math.sin(al)], w = [Math.sin(al), 0, Math.cos(al)];
  K.W = {C, n, w, R: big ? 0.235 : S.wheel === 'horn' || S.wheel === 'wood' ? 0.197 : S.wheel === 'race' ? 0.165 : 0.185};
  const a = v3.add(C, v3.mul(n, -0.045)), b = v3.add(C, v3.mul(n, -0.13)), d = [K.face + 0.06, K.dv, Math.min(b[2] - 0.05, G.D - 0.09)], thin = S.era <= 1;
  M.tube(crPath([a, b, d], 4), t => thin ? 0.028 + 0.006 * t : 0.05 + 0.012 * t, S.era <= 1 && S.dash === 'metal' ? c.dashT : S.era <= 2 ? c.black : c.dashD, {ry: 0.8, w: w, seg: 14});
  const p = v3.add(C, v3.mul(n, -0.075));
  scStalk(M, K, p, [0, -1, 0], w); if (S.era >= 3 && !(S.autoShift === 'column' && K.box.auto)) scStalk(M, K, p, SC_Y, w);
  if (S.era <= 5 && !CFG.electric) { const q = S.era <= 1 ? [K.face - 0.004, K.dv + 0.2, G.belt - 0.27] : v3.add(b, [0, 0.055, -0.012]), ax = S.era <= 1 ? [-1, 0, 0] : v3.norm([-0.5, 1, -0.1]); M.lathe(q, ax, [[-0.01, 0.014], [0.006, 0.014], [0.008, 0.011], [0.009, 0]], c.chrome, 14); const e = v3.add(q, v3.mul(ax, 0.022)); M.rbox(e, ax, v3.norm(v3.cross(ax, SC_Z)), SC_Z, [0.016, 0.0012, 0.004], 0.001, c.chrome, {ghost: 1}); M.rbox(v3.add(q, v3.mul(ax, 0.048)), ax, v3.norm(v3.cross(ax, SC_Z)), SC_Z, [0.015, 0.003, 0.013], 0.003, S.era <= 2 ? c.chrome : c.black, {ghost: 1}); }
}

// ---- The console between the seats
function scConsole(M, K) {
  const {G, S, m: c, cw, face} = K, {ws, belt, fz, sz} = G, E = G.eye, hump = fz + 0.14, kind = S.console;
  K.conTop = hump;
  if (S.tray) { M.box(E.u - 0.02, E.u + 0.3, -0.12, 0.12, sz - 0.1, sz - 0.075, c.trimL, 0.01, {div: [2, 2, 1]}); for (const v of [-0.05, 0.05]) scCup(M, K, [E.u + 0.2, v, sz - 0.074]); M.tube([[E.u + 0.08, -0.1, sz - 0.1], [E.u + 0.08, -0.1, fz]], 0.012, c.blk2); }
  if (kind === 'none') return;
  const m = S.bare ? c.trim : scM(ckT(S.dashCol, 0.03)), u1 = face + 0.06, u0 = kind === 'short' ? E.u - 0.02 : E.u - 0.36, h = kind === 'high' ? sz + 0.05 : kind === 'long' ? sz - 0.03 : kind === 'tall' ? sz + 0.09 : sz - 0.11;
  K.conTop = h;
  // one long molding, its top rising to meet the dash
  const US = []; for (let k = 0; k <= 14; k++) US.push(scLerp(u0, u1, k / 14));
  const zU = kind === 'short' ? Math.min(h + 0.06, belt - 0.42) : belt - 0.4, top = u => h + (zU - h) * scSm(face - 0.24, face + 0.03, u), wd = u => cw + (0.12 - cw) * scSm(face - 0.2, face + 0.02, u) * (kind === 'short' ? 0.2 : 1);
  const sec = u => scRound([[-wd(u) - 0.012, fz], [-wd(u), top(u), 0.03], [wd(u), top(u), 0.03], [wd(u) + 0.012, fz]], 4), nc = sec(u0).length;
  M.grid(US.length, nc, (i, j) => { const q = sec(US[i])[j]; return [US[i], q[0], q[1]]; }, m); M.quad([u0, -cw - 0.012, fz], [u0, cw + 0.012, fz], [u0, cw - 0.01, h - 0.006], [u0, -cw + 0.01, h - 0.006], m, 2, 2);
  M.solid([(u0 + face) / 2, 0, (fz + h) / 2], SC_X, SC_Y, SC_Z, [(face - u0) / 2, cw, (h - fz) / 2 - 0.004]);
  const long = kind !== 'short', lever = S.hb === 'lever';
  if (long) {   // the armrest lid, stuffed and seamed, over its box; the two cupholders ahead of it
    const a0 = u0 - 0.02, a1 = E.u - (lever ? 0.1 : 0.02), um = (a0 + a1) / 2, L = a1 - a0;
    M.box(a0 + 0.01, a1 - 0.01, -cw + 0.004, cw - 0.004, h - 0.01, h + 0.045, m, 0.012);
    scCushion(M, [um, 0, h + 0.066], SC_Y, SC_X, SC_Z, 2 * cw + 0.008, L, 0.05, {ins: c.seat, side: c.seat, insX: cw - 0.018, insY: 0.02, bol: 0.002, stitch: S.stitch ? scM(S.stitch, 'stitch') : null, coarse: 1});
    if (S.cups) for (const du of [0.045, 0.13]) scCup(M, K, [E.u + du, lever ? -cw * 0.42 : -0.02, h + 0.001], lever ? Math.min(0.033, cw * 0.5) : 0.036);
  }
  if (S.ash) { M.box(face - 0.12, face - 0.035, -0.045, 0.045, top(face - 0.08) - 0.004, top(face - 0.08) + 0.012, c.blk2, 0.006, {ghost: 1}); }
  if (S.era >= 4 && !S.ash) M.lathe([face - 0.05, 0.05, top(face - 0.05) + 0.004], v3.norm([-0.7, 0, 1]), [[0, 0.014], [0.003, 0.013], [0.001, 0.01], [0.0012, 0]], c.black, 14);   // a power socket
  if (S.buttonWall) for (let k = 0; k < 14; k++) M.box(E.u - 0.28 + k * 0.048, E.u - 0.24 + k * 0.048, cw - 0.012, cw + 0.012, h + 0.012 + 0.004 * k, h + 0.034 + 0.004 * k, k % 5 === 2 ? c.alu : c.blk2, 0.004, {ghost: 1});
  if (S.buttonWall) M.box(E.u - 0.3, face - 0.02, cw - 0.016, cw + 0.018, h - 0.03, h + 0.014, m, 0.01);
  if (S.grabC) M.tube(crPath([[face - 0.02, cw, h + 0.16], [face - 0.14, cw + 0.005, h + 0.13], [face - 0.32, cw + 0.005, h + 0.07], [face - 0.4, cw, h + 0.0]], 4), 0.015, c.leather);
}
function scCup(M, K, p, r = 0.036) { const {m: c} = K; M.lathe(p, SC_Z, [[-0.002, r + 0.005], [0.004, r + 0.004], [0.004, r], [0.0015, r - 0.002]], K.S.era >= 5 ? c.alu : c.blk2, 20); M.lathe(p, SC_Z, [[0.0015, r - 0.001], [0.0012, r * 0.6], [0.001, 0]], c.dark, 20); }

// ---- The steering wheel, built facing the driver at (0, 0, 0): x across, y up its face, z toward the driver; drawn turned
function scWheel(M, K) {
  const {S, m: c, paint} = K, st = K.ix.style === 'vw' ? 'vw' : S.wheel;
  if (K.celMesh) { K.celPut(K.celMesh.wheel); return; }
  const {C, n, w, R} = K.W;
  M.xf = {o: C, X: SC_Y, Y: w, Z: n};
  const full = M.full, N = full ? 72 : 40, flat = st === 'flat' || st === 'modern' ? 0.84 : st === 'race' ? 0.8 : 0;
  const at = a => { let x = Math.cos(a), y = Math.sin(a); if (st === 'squircle') { const m = Math.pow(Math.abs(x) ** 3 + Math.abs(y) ** 3, -1 / 3); x *= m; y *= m * 0.93; } if (flat && y < -flat) { const t = (-flat - y) / (1 - flat); y = -flat - 0.03 * t; } return [x * R, y * R, 0]; };
  const rw = st === 'horn' ? 0.0098 : st === 'wood' ? 0.012 : st === 'big' ? 0.0155 : st === 'race' ? 0.0165 : S.era <= 2 ? 0.0115 : S.era <= 3 ? 0.0145 : 0.0158, sporty = ['three', 'bag3', 'modern', 'flat', 'squircle'].includes(st);
  const rim = []; for (let i = 0; i <= N; i++) rim.push(at(i / N * Math.PI * 2 + Math.PI / 2));
  const wood = scM(S.wheelCol, 'wood'), leather = scM(S.wheelCol === '#151517' ? '#19191b' : S.wheelCol, st === 'race' ? 'suede' : S.era <= 1 && st === 'horn' ? 'gloss' : 'leather');
  const angOf = t => { const a = (t * 360 + 360) % 360; return Math.min(a, 360 - a); };   // (degrees from the top)
  M.tube(rim, t => rw * (1 + (sporty ? 0.13 * Math.exp(-(((angOf(t) - 62) / 14) ** 2)) : 0)), t => st === 'wood' ? wood : st === 'race' && angOf(t) < 4.6 ? scM('#e8c21c', 'suede') : st !== 'race' && S.era >= 6 && S.stitch && angOf(t) < 3 ? scM(S.stitch, 'leather') : leather, {closed: true, seg: full ? 12 : 8, ry: 0.92, w: i => rim[i]});
  if (S.era >= 4 && full && st !== 'vw') { const q = []; for (let i = 0; i <= N; i++) q.push(v3.add(v3.mul(rim[i], 1 - (rw - 0.0004) / R), [0, 0, 0.0008])); M.tube(q, 0.0011, scM(S.stitch || '#3a3a3e', 'stitch'), {closed: true, seg: 4}); }
  if (st === 'wood') for (let i = 0; i < 18; i++) { const p = v3.mul(at(i / 18 * Math.PI * 2), 1); M.lathe([p[0], p[1], rw * 0.86], SC_Z, [[0, 0.003], [0.0012, 0.0024], [0.0014, 0]], c.chrome, 8); }
  if (S.era <= 2 && st !== 'wood' && full) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; if (Math.sin(a) > 0.95) continue; const p = at(a), d = v3.norm(p); M.rbox([p[0], p[1], -rw * 0.75], d, [-d[1], d[0], 0], SC_Z, [rw * 0.5, 0.004, rw * 0.3], 0.002, leather, {ghost: 1}); }   // finger grips behind the rim
  // the spokes, from the hub out to the rim
  const spoke = (a, w0, w1, th, m, z0 = -0.03) => { const e = at(a), d = v3.norm(e), L = Math.hypot(e[0], e[1]); M.tube([[d[0] * 0.03, d[1] * 0.03, z0], [d[0] * L * 0.5, d[1] * L * 0.5, z0 * 0.62], [d[0] * L * 0.82, d[1] * L * 0.82, z0 * 0.18], [d[0] * (L - 0.004), d[1] * (L - 0.004), 0]], t => scLerp(w0, w1, t), m, {ry: th / w0, w: SC_Z, seg: full ? 12 : 8}); };
  const PI = Math.PI, badge = (r = 0.013) => { M.lathe([0, 0, K.hz || 0.02], SC_Z, [[0, r], [0.002, r * 0.94], [0.0022, 0]], c.chrome, 20); M.lathe([0, 0, (K.hz || 0.02) + 0.0022], SC_Z, [[0, r * 0.72], [0.0006, r * 0.68], [0.0007, 0]], S.make === "Bill's" ? c.red : c.black, 20); };
  // a stuffed pad: half width, half height, how much narrower at the foot
  const padOf = (hx, hy, r, m, taper = 0, hz = 0.026) => { K.hz = hz - 0.006 + 0.008; M.rbox([0, 0, -0.006], SC_X, SC_Y, SC_Z, [hx, hy, hz], r, m, {div: [6, 5, 1], disp: (x, y) => 0.008 * (1 - (x / hx) ** 2) * (1 - (y / hy) ** 2), post: p => [p[0] * (1 - taper * scSm(0.2, 1, -p[1] / hy)), p[1], p[2]], ghost: 1}); };
  const alu = c.alu, keys = (dx, dy) => { for (const s of [-1, 1]) { M.rbox([s * dx, dy, -0.002], SC_X, SC_Y, SC_Z, [0.019, 0.022, 0.006], 0.005, c.gloss, {ghost: 1}); if (full) for (let i = 0; i < 4; i++) M.rbox([s * dx + (i % 2 ? 0.0082 : -0.0082), dy + (i < 2 ? 0.0092 : -0.0092), 0.005], SC_X, SC_Y, SC_Z, [0.0062, 0.0066, 0.0016], 0.0012, i === 3 && s < 0 ? c.red : c.slat, {ghost: 1}); } };
  if (st === 'horn') {
    for (const a of [-0.16, PI + 0.16]) spoke(a, 0.011, 0.008, 0.007, S.era <= 0 ? leather : c.chrome, -0.035);
    M.lathe([0, 0, -0.04], SC_Z, [[0, 0.03], [0.03, 0.036], [0.044, 0.034], [0.052, 0.024], [0.055, 0]], leather, 24);
    const q = []; for (let i = 0; i <= 26; i++) { const a = PI * (1.06 + 0.88 * i / 26); q.push([Math.cos(a) * R * 0.66, Math.sin(a) * R * 0.66, 0.004]); } M.tube(crPath([[-0.03, 0, 0.004], ...q.filter((x, i) => i % 3 === 0), [0.03, 0, 0.004]], 3), 0.0036, c.chrome, {seg: 8});
    K.hz = 0.014; badge(0.019);
  } else if (st === 'wood') {
    for (const a of [0, PI, PI * 1.5]) { spoke(a, 0.017, 0.013, 0.0035, alu, -0.032); if (full) for (const t of [0.42, 0.58, 0.73]) { const e = v3.mul(at(a), t), z = -0.032 * (1 - t) * 1.02 + 0.0028; for (const f of [1]) M.lathe([e[0], e[1], z * f], SC_Z, [[0, 0.0066], [0.0007, 0.006], [0.0002, 0.0055], [0.0003, 0]], c.dark, 14); } }
    M.lathe([0, 0, -0.045], SC_Z, [[0, 0.036], [0.018, 0.04], [0.03, 0.038], [0.036, 0.028], [0.04, 0.02], [0.041, 0]], c.black, 24); M.lathe([0, 0, -0.018], SC_Z, [[0, 0.041], [0.003, 0.0415], [0.004, 0.038]], c.chrome, 24); K.hz = -0.005; badge(0.017);
  } else if (st === 'race') {
    for (const a of [0.05, PI - 0.05, PI * 1.5]) { spoke(a, 0.019, 0.016, 0.0035, scM('#232326', 'alu'), -0.03); }
    M.lathe([0, 0, -0.04], SC_Z, [[0, 0.044], [0.014, 0.044], [0.016, 0.042], [0.016, 0.03], [0.022, 0.028], [0.023, 0]], scM('#2a2a2d', 'alu'), 24); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; M.lathe([Math.cos(a) * 0.036, Math.sin(a) * 0.036, -0.024], SC_Z, [[0, 0.004], [0.003, 0.0038], [0.0031, 0]], c.chrome, 6); }
    [['#c4161c', -0.075, 0.018], ['#e8c21c', 0.075, 0.018], ['#2f8f4a', -0.075, -0.016], ['#2f6fd0', 0.075, -0.016]].forEach(([q, x, y]) => { M.lathe([x, y, -0.014], SC_Z, [[0, 0.009], [0.006, 0.0085], [0.0065, 0.006], [0.01, 0.0055], [0.0105, 0]], scM(q), 14); });
    for (const s of [-1, 1]) M.rbox([s * 0.1, 0.015, -0.035], SC_X, SC_Y, SC_Z, [0.03, 0.045, 0.0018], 0.0015, scM('#1b1b1d', 'alu'), {ghost: 1});   // the paddles
  } else if (st === 'big') {
    for (const a of [0.42, PI - 0.42, PI + 0.42, -0.42]) spoke(a, 0.013, 0.011, 0.007, c.chrome, -0.05);
    M.lathe([0, 0, -0.06], SC_Z, [[0, 0.055], [0.03, 0.066], [0.05, 0.064], [0.06, 0.05], [0.064, 0]], scM(ckT(S.seatCol, -0.05), 'leather'), 28); K.hz = 0.004; badge(0.02);
  } else if (st === 'three') {
    for (const a of [0, PI, PI * 1.5]) spoke(a, 0.024, 0.017, 0.007, S.era <= 2 ? alu : c.leather);
    M.lathe([0, 0, -0.035], SC_Z, [[0, 0.05], [0.02, 0.058], [0.034, 0.055], [0.042, 0.042], [0.046, 0.02], [0.047, 0]], c.leather, 28); K.hz = 0.011; badge(0.014);
  } else if (st === 'four' || st === 'vw') {
    const vw = st === 'vw'; for (const a of [vw ? -0.1 : 0.08, PI + (vw ? 0.1 : -0.08), PI * 1.37, PI * 1.63]) spoke(a, vw ? 0.024 : 0.019, 0.014, 0.009, c.leather);
    padOf(vw ? 0.092 : 0.082, vw ? 0.075 : 0.05, vw ? 0.024 : 0.018, vw ? c.black : c.leather, vw ? 0.2 : 0.06);
    if (vw) { M.lathe([0, 0, K.hz], SC_Z, [[0, 0.021], [0.0025, 0.0205], [0.0026, 0.0165]], c.chrome, 24); M.disc([0, 0, K.hz + 0.0008], SC_Z, 0.0175, scM('#1c3f8c', 'gloss'), 0.0008); const L = (a, b) => M.tube([[a[0], a[1], K.hz + 0.0022], [b[0], b[1], K.hz + 0.0022]], 0.0014, c.chrome, {seg: 5}); L([-0.008, 0.012], [0, 0]); L([0, 0], [0.008, 0.012]); L([-0.0135, 0.007], [-0.007, -0.013]); L([-0.007, -0.013], [0, 0]); L([0, 0], [0.007, -0.013]); L([0.007, -0.013], [0.0135, 0.007]); }
    else { badge(0.01); if (full) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) M.rbox([s * 0.058, 0.02 - i * 0.04, K.hz - 0.004], SC_X, SC_Y, SC_Z, [0.013, 0.007, 0.002], 0.0015, c.black, {ghost: 1}); }
  } else {
    // the airbag wheels: a big stuffed pad, its seam, thick spokes with their keys; bright inserts on the later ones
    const four = st === 'bag', a0 = four ? 0.1 : st === 'squircle' ? -0.05 : 0;
    for (const a of four ? [a0, PI - a0, PI * 1.36, PI * 1.64] : [a0, PI - a0, PI * 1.5]) spoke(a, four ? 0.024 : 0.03, 0.017, 0.01, c.black);
    if (!four && S.accent) { spoke(PI * 1.5, 0.017, 0.012, 0.006, alu, -0.018); for (const s of [0, PI]) { const e = v3.mul(at(s), 0.72); M.rbox([e[0], e[1] - 0.031, -0.004], SC_X, SC_Y, SC_Z, [0.034, 0.005, 0.005], 0.004, alu, {ghost: 1}); } }
    padOf(four ? 0.094 : 0.08, four ? 0.078 : 0.064, 0.026, c.black, four ? 0.12 : 0.28, four ? 0.03 : 0.027); badge(st === 'squircle' ? 0.011 : 0.014);
    if (S.era >= 5) keys(0.108, 0.002);
    if (K.box.dct || CFG.dct) for (const s of [-1, 1]) M.rbox([s * 0.128, 0.022, -0.026], SC_X, SC_Y, SC_Z, [0.02, 0.046, 0.0025], 0.002, alu, {ghost: 1});
  }
  M.xf = null; void paint;
}

// ---- Shifters and parking brakes: each its own part, with how it moves (K.mv, read by 245)
const scGate = () => { const g = S.grinding ? S.grindG : S.gear, slots = CFG.gate.slots, a = slots[String(g)] || slots['0'], b = slots['0'], h = S.grinding ? 0.5 : 1; return [(a[0] - b[0]) * h, (a[1] - b[1]) * h]; };
function scShifter(M, K) {
  const {G, S: St, m: c, face, conTop} = K, {ws, belt, fz, sz} = G, E = G.eye, auto = K.box.auto, mv = K.mv = {}, chrome = c.chrome, black = c.black;
  const plate = (u, v, z, hu, hv) => { M.rbox([u, v, z], SC_X, SC_Y, SC_Z, [hu, hv, 0.005], 0.005, St.era >= 5 ? c.gloss : c.black, {ghost: 1}); };
  if (K.box.column) {
    // three on the tree: a chrome lever out of the column's right side with a black knob
    const {C, n} = K.W, p = v3.add(C, v3.add(v3.mul(n, -0.085), [0, 0.03, 0.01])), e = v3.add(p, [-0.03, 0.27, 0.12]);
    M.tube(crPath([p, v3.add(p, [-0.01, 0.13, 0.04]), e], 4), 0.0058, chrome); M.lathe(v3.add(e, [0.004, -0.018, -0.008]), v3.norm([-0.1, 0.9, 0.4]), [[0, 0.008], [0.008, 0.015], [0.022, 0.017], [0.034, 0.012], [0.038, 0]], scM('#0e0e10', 'gloss')); M.lathe(v3.add(p, [0, -0.012, -0.004]), SC_Y, [[0, 0.02], [0.02, 0.018], [0.028, 0.008]], black);
    mv.lever = {p, col: 1}; M.mark('lever');
  } else if (auto && St.autoShift === 'column') {
    const {C, n} = K.W || {C: K.celW.C, n: K.celW.n}, p = v3.add(C, v3.add(v3.mul(n, -0.08), [0, 0.035, 0.01])), e = v3.add(p, [0.0, 0.2, 0.09]);
    M.tube(crPath([p, v3.add(p, [-0.01, 0.1, 0.035]), e], 4), 0.0062, St.era <= 3 ? chrome : black); M.tube([v3.add(e, [0, -0.02, -0.009]), v3.add(e, [0, 0.028, 0.012])], 0.0125, black, {ry: 0.8}); M.lathe(v3.add(p, [0, -0.012, -0.004]), SC_Y, [[0, 0.02], [0.02, 0.018], [0.028, 0.009]], black);
    mv.lever = {p, acol: 1}; M.mark('lever');
  } else if (auto && St.autoShift === 'dash') {
    const p = [face + 0.01, 0.075, belt - 0.31], e = [face - 0.12, 0.075, belt - 0.24];
    M.box(face - 0.026, face, 0.045, 0.105, belt - 0.4, belt - 0.2, black, 0.012, {ghost: 1}); M.box(face - 0.028, face - 0.02, 0.071, 0.079, belt - 0.385, belt - 0.215, c.dark, 0.001, {ghost: 1}); scText(M, 'P', [face - 0.0275, 0.052, belt - 0.225], SC_Y, [0, 0, -1], 0.0016, c.white); scText(M, 'D', [face - 0.0275, 0.052, belt - 0.36], SC_Y, [0, 0, -1], 0.0016, c.white);
    M.mark('fix'); M.tube([p, e], 0.008, c.alu); M.rbox(v3.add(e, [-0.004, 0, 0.006]), v3.norm([-1, 0, 0.5]), SC_Y, v3.norm([0.5, 0, 1]), [0.026, 0.015, 0.018], 0.012, c.leather); mv.lever = {p, dash: 1}; M.mark('lever');
  } else if (St.autoShift === 'buttons' && CFG.electric) {
    M.box(E.u + 0.03, E.u + 0.26, -0.03, 0.03, conTop, conTop + 0.008, c.gloss, 0.004, {ghost: 1}); mv.buttons = 1; M.mark('fix');
  } else {
    // a floor stick (or an automatic's lever) through its boot, the knob of the car's kind on top
    const v = K.cw > 0.09 || St.console === 'none' ? 0.02 : 0, none = St.console === 'none', bu = Math.min(E.u + (none ? 0.46 : 0.4), face - 0.1), z0 = conTop + 0.002, tall = St.knob === 'tall' ? 0.1 : St.knob === 'race' ? 0.09 : 0;
    const kz = auto ? z0 + 0.16 : Math.max(z0 + 0.13, E.z - 0.52 + tall), ku = auto ? bu - 0.02 : E.u + 0.36, p = [bu, v, z0 - 0.03], top = [ku, v, kz], L = kz - p[2];
    const bw = Math.min(0.05, K.cw - 0.012);
    if (auto) {
      plate(bu - 0.01, v, z0 + 0.002, 0.095, bw + 0.004); M.box(bu - 0.08, bu + 0.06, v - 0.006, v + 0.006, z0 + 0.006, z0 + 0.0082, c.dark, 0.001, {ghost: 1});
      ['P', 'R', 'N', 'D'].forEach((t, i) => scText(M, t, [bu + 0.06 - i * 0.036, v + bw * 0.45, z0 + 0.0078], SC_Y, [-1, 0, 0], 0.0019, c.white)); M.mark('fix');
      M.tube([p, v3.add(top, [0, 0, -0.03])], 0.0085, chrome); const m = St.era <= 2 ? scM('#1a1a1c', 'gloss') : c.leather;
      if (St.era <= 2 && St.us) M.tube([v3.add(top, [0, -0.045, 0]), v3.add(top, [0, 0.045, 0])], 0.0145, m, {ry: 1.1, w: SC_Z}); else M.rbox(top, SC_X, SC_Y, SC_Z, [0.021, 0.022, 0.042], 0.016, m, {post: q => [q[0] + q[2] * -0.25, q[1], q[2]]});
      M.box(top[0] - 0.012, top[0] + 0.012, v - 0.028, v - 0.02, kz - 0.002, kz + 0.02, chrome, 0.003, {ghost: 1}); mv.lever = {p, auto: 0.045 / L / 30}; M.mark('lever');
    } else {
      const ring = none ? c.rub : St.era >= 5 ? scM('#5c5f63', 'alu') : c.black, pleats = none || St.knob === 'tall';
      M.rbox([bu, v, z0 + 0.001], SC_X, SC_Y, SC_Z, [bw + 0.022, bw + 0.008, 0.005], 0.004, ring, {ghost: 1}); M.mark('fix');
      // the boot, gathered in folds up to the stick
      const bt = scLerp(z0, kz, pleats ? 0.32 : 0.5), nb = 12, q = t => [scLerp(bu, scLerp(bu, ku, (bt - p[2]) / L), t), v, scLerp(z0 + 0.003, bt, t)];
      if (St.knob !== 'race') M.grid(nb + 1, 24, (i, j) => { const t = i / nb, a = j / 24 * Math.PI * 2, o = q(t), r = scLerp(bw, 0.011, Math.pow(t, 0.7)) * (1 + (pleats ? 0.09 * Math.sin(t * 26) : 0.05 * Math.sin(a * 4 + 0.8) * (1 - t))), k = scLerp(0.72, 1, t), cx = Math.cos(a), sy = Math.sin(a), s = Math.pow(Math.abs(cx) ** 3 + Math.abs(sy) ** 3, -1 / 3) * (1 - t) + t; return [o[0] + cx * r * s / k * 0.95, o[1] + sy * r * s, o[2]]; }, pleats ? c.rub : c.leather, {wrap: true});
      M.mark('boot'); mv.boot = 1;
      const rod = St.knob === 'race' || St.knob === 'tball' || St.knob === 'ball' || St.knob === 'tall' || St.era <= 3 ? chrome : black, kn = scM('#0f0f11', 'gloss'), e = v3.add(top, [0, 0, -0.012]);
      M.tube(crPath([p, [scLerp(bu, ku, 0.55), v, scLerp(p[2], kz, 0.5)], e], 4), St.knob === 'tall' ? 0.0078 : 0.0065, rod); const ax = v3.norm(v3.add(v3.sub(top, p), [0, 0, 0.1]));
      const ball = (r, m) => M.lathe(v3.add(top, v3.mul(ax, -r)), ax, Array.from({length: 11}, (x, i) => [r * (1 - Math.cos(i / 10 * Math.PI)), Math.max(0.0001, r * Math.sin(i / 10 * Math.PI))]), m, 20);
      if (St.knob === 'golf') ball(0.0215, scM('#efefe9', 'gloss')); else if (St.knob === 'ball') ball(0.022, scM('#e8e4d8', 'gloss')); else if (St.knob === 'alu') ball(0.024, c.alu);
      else if (St.knob === 'tball') { M.tube([v3.add(top, [0, -0.044, 0]), v3.add(top, [0, 0.044, 0])], 0.0125, chrome, {w: SC_Z}); M.lathe(v3.add(top, [0, 0, -0.026]), SC_Z, [[0, 0.008], [0.016, 0.011]], chrome); }
      else if (St.knob === 'race') M.tube([v3.add(top, v3.mul(ax, -0.05)), v3.add(top, v3.mul(ax, 0.03))], 0.0145, scM('#1b1b1d', 'suede'));
      else if (St.knob === 'tall') { M.lathe(v3.add(top, v3.mul(ax, -0.03)), ax, [[0, 0.01], [0.012, 0.02], [0.034, 0.027], [0.05, 0.024], [0.058, 0.012], [0.059, 0]], kn, 20); M.lathe(v3.add(top, v3.mul(ax, 0.0292)), ax, [[0, 0.011], [0.0006, 0]], c.white, 16); }
      else { M.lathe(v3.add(top, v3.mul(ax, -0.032)), ax, [[0, 0.012], [0.01, 0.0165], [0.03, 0.0225], [0.046, 0.0225], [0.056, 0.0165], [0.0585, 0.0085], [0.0588, 0]], St.era >= 4 ? c.leather : kn, 20); M.lathe(v3.add(top, v3.mul(ax, 0.0262)), ax, [[0, 0.009], [0.0006, 0]], c.chrome, 16); }
      const th = 0.05 / L; mv.lever = {p, fa: th, sa: 0.045 / L}; M.mark('lever');
    }
  }
  // the parking brake: a lever that comes up, a pull handle, a foot pedal's release, a race car's tall lever, a button
  const hb = St.hb;
  if (hb === 'lever' && St.console !== 'none') {
    const v = K.cw * 0.45, p = [E.u - 0.08, v, conTop + 0.018], e = [E.u + 0.17, v, conTop + 0.035];
    M.tube([p, e], 0.0115, black, {ry: 1.25, w: SC_Z}); M.tube([v3.add(p, [0.11, 0, 0.0085]), e], 0.0155, c.leather, {ry: 1.2, w: SC_Z}); M.lathe(v3.add(e, [0.006, 0, 0.001]), SC_X, [[0, 0.0075], [0.009, 0.007], [0.011, 0]], St.era >= 5 ? c.alu : chrome, 12); mv.brake = {p, up: 0.42};
  } else if (hb === 'hydro') { const p = [E.u + 0.3, 0.13, fz + 0.16], e = [E.u + 0.28, 0.13, sz + 0.34]; M.tube([p, e], 0.008, chrome); M.tube([v3.add(e, [0, 0, -0.05]), v3.add(e, [0, 0, 0.05])], 0.0155, scM('#c4161c', 'suede')); mv.brake = {p, up: -0.28}; }
  else if (hb === 'yellow') { const p = [face, 0.2, belt - 0.2]; M.rbox([face - 0.045, 0.2, belt - 0.2], SC_Y, SC_Z, [-1, 0, 0], [0.026, 0.026, 0.008], 0.005, scM('#e8c21c')); M.tube([p, [face - 0.04, 0.2, belt - 0.2]], 0.006, chrome); mv.brake = {p, out: 0.025, inv: 1}; }
  else if (hb === 'pull' || hb === 'pedal') { const p = [face + 0.02, -G.hw + 0.23, belt - 0.46]; M.tube([p, [p[0] - 0.05, p[1], p[2] - 0.004]], 0.007, chrome); M.tube([[p[0] - 0.055, p[1] - 0.04, p[2] - 0.004], [p[0] - 0.055, p[1] + 0.04, p[2] - 0.004]], 0.0095, black); mv.brake = {p, out: hb === 'pull' ? 0.08 : 0}; }
  else if (hb === 'button') { M.rbox([E.u + 0.2, K.cw * 0.5, conTop + 0.004], SC_X, SC_Y, SC_Z, [0.014, 0.018, 0.004], 0.003, c.alu, {ghost: 1}); mv.brake = {p: [E.u + 0.2, 0, conTop], out: 0}; }
  M.mark('brake');
  if (St.tcase) { void ws; }
}

// ---- The glass, from inside: a trace of tint and reflection, the dark band along the top of the windshield; darker with
// a window tint fitted (cosmetics)
function scGlass(M, K) {
  const {G, S, ub, back} = K, {ws, belt, top, rt, rb} = G, E = G.eye, hT = G.hwAt(top) - 0.02, hB = G.hw - 0.02, tint = K.box.tint, a = tint ? tint : S.era >= 4 ? 0.09 : 0.05;
  const g = scM(`rgba(${tint ? '14,16,20' : '70,96,92'},${a})`, 'glass'), rf = G.rf;
  if (!G.open || ws - rf < 0.5) {
    const at = t => [scLerp(ws, rf, t), scLerp(hB, hT, t), scLerp(belt + 0.01, top, t)], L = (t0, t1, m) => { const p = at(t0), q = at(t1); M.quad([p[0], -p[1], p[2]], [p[0], p[1], p[2]], [q[0], q[1], q[2]], [q[0], -q[1], q[2]], m, 4, 2); };
    L(0, 1, scM('rgba(80,110,104,0.04)', 'glass')); if (S.era >= 2) { const k = S.era <= 3 ? '30,60,70' : '24,34,40'; M.grid(9, 5, (i, j) => { const p = at(0.74 + 0.26 * i / 8), v = j / 2 - 1; return [p[0], p[1] * v, p[2]]; }, i => scM(`rgba(${k},${(0.4 * scSm(0, 7, i)).toFixed(3)})`, 'glass')); }
  }
  if (G.open) return;
  const side = (u0, u1) => { for (const s of [-1, 1]) M.quad([u0, s * hB, belt], [u1, s * hB, belt], [Math.min(u1, rf), s * hT, top], [u0, s * hT, top], g, 4, 2); };
  side(ub + 0.05, ws); if (ub - rt > 0.25 && !K.truck) side(rt + 0.12, ub - 0.04);
  if (K.truck) { const w = G.hw - 0.27; M.quad([rt + 0.01, -w, belt + 0.05], [rt + 0.01, w, belt + 0.05], [rt + 0.01, w, top - 0.06], [rt + 0.01, -w, top - 0.06], g); }
  else M.quad([rb, -hB + 0.1, belt], [rb, hB - 0.1, belt], [rt, hT - 0.1, top], [rt, -hT + 0.1, top], S.era >= 2 && !['none', 'shelf', 'battery'].includes(S.rear) ? scM(`rgba(${tint ? '14,16,20' : '70,96,92'},${a})`, 'heat') : g, 6, 8);
  void E; void back;
}
