/* ---------- smooth bodies: a profile worked out from a car's boxes ---------- */
// A car without its own car.smooth still gets a smooth body on Realistic: smoothFromShape reads its box model
// (car.shape.parts) and writes a profile in the car.smooth schema (200-smooth-bodies.js). The lower body comes from the
// painted boxes: along the car, the tallest box's top is the shoulder, the lowest bottom the sill, the widest the
// width; a box beside the body that stops lower than it makes a fender line (a semi's or a beetle's fenders); the
// steps between boxes are smoothed over a few centimeters. A cargo bed (bf) or a roadster's tub (i) is left open. The
// glass and roof boxes standing on it make the greenhouse: its top line from their tops, the windshield raked by how
// tall the car is, an upright back closed by a flat wall with a window, thin painted or black boxes beside the glass as
// its pillars. Lamps, plates, grilles, trim strips and decals lying on the panels become patches; bumpers, mirrors,
// spoilers, seats, fins and everything else standing proud become rounded blocks, colored by their kind.
function smoothFromShape(car) {
  const sh = car.shape, r = car.r || 0.3, all = sh.parts.map((p, i) => ({k: p[0], u0: p[1], u1: p[2], v0: p[3], v1: p[4], z0: p[5], z1: p[6], i})).filter(p => p.k !== 'wc');
  const spans = p => p.v0 < 0.02 && p.v1 > -0.02, wide = p => p.v1 - p.v0, out = p => Math.max(Math.abs(p.v0), Math.abs(p.v1)), inn = p => spans(p) ? 0 : Math.min(Math.abs(p.v0), Math.abs(p.v1));
  const used = new Set();
  // The greenhouse's boxes: glass across the middle, and the roof boxes over it
  const glass = all.filter(p => (p.k === 'g' || p.k === 'rg') && spans(p) && p.z1 - p.z0 > 0.04);
  const zBelt = glass.length ? Math.min(...glass.map(p => p.z0)) : 99;
  // The body's boxes: painted ones below the belt, not thin strips or the pillars beside the glass
  const isBody = p => (p.k === 'p' || p.k === 's' || p.k === 'bf') && !(p.z0 >= zBelt - 0.03 && !spans(p) && wide(p) < 0.08) && (spans(p) || wide(p) >= 0.04);
  let body = all.filter(isBody);
  if (!body.length) body = all.filter(p => spans(p) && p.k !== 'g' && p.k !== 'rg');
  // roof boxes not over the glass (a sleeper's roof) count as body
  const gu0 = glass.length ? Math.min(...glass.map(p => p.u0)) : 0, gu1 = glass.length ? Math.max(...glass.map(p => p.u1)) : 0;
  for (const p of all) if ((p.k === 'r' || p.k === 'rk') && spans(p) && (!glass.length || p.u1 <= gu0 + 0.02 || p.u0 >= gu1 - 0.02)) body.push(p);
  const uMin = Math.min(...body.map(p => p.u0)), uMax = Math.max(...body.map(p => p.u1)), len = uMax - uMin;
  // Tailfins: narrow boxes on the outer edge standing above the deck beside them
  const centerTop = u => Math.max(-1, ...body.filter(q => spans(q) && q.u0 <= u && q.u1 > u).map(q => q.z1));
  const fins = body.filter(p => !spans(p) && wide(p) < 0.15 && p.z1 > centerTop((p.u0 + p.u1) / 2) + 0.02 && p.z1 - p.z0 < 0.25);
  body = body.filter(p => !fins.includes(p));
  for (const p of body.concat(fins)) used.add(p.i);
  // Along the car every centimeter: the shoulder, the sill, the width, a fender line below a narrower top
  const S = [];
  for (let u = uMin + 0.005; u < uMax; u += 0.01) {
    const cov = body.filter(p => p.u0 <= u && p.u1 > u);
    if (!cov.length) { S.push(null); continue; }
    const ctr = cov.filter(spans), Wc = ctr.length ? Math.max(...ctr.map(out)) : 0, zC = ctr.length ? Math.max(...ctr.map(p => p.z1)) : 0;
    let W = Wc, zs = zC, fz = 0, fin = 0;
    for (const p of cov.filter(p => !spans(p)).sort((a, b) => inn(a) - inn(b))) {
      if (inn(p) > W + 0.03) continue;   // (standing apart: a block of its own)
      if (out(p) > W) { if (p.z1 < zs - 0.05 && Wc > 0.2) { fz = Math.max(fz, p.z1); fin = Math.max(fin, out(p) - Wc); } W = out(p); }
      if (p.z1 >= zs - 0.05) zs = Math.max(zs, p.z1);
    }
    if (!ctr.length) zs = Math.max(...cov.map(p => p.z1));
    S.push({u, W, zs, zb: Math.min(...cov.map(p => p.z0)), fz, fin});
  }
  // A stepped profile as knots: two at the ends of every run (a few cm in), so the curve eases between runs
  const knots = (get, tol = 0.004) => {
    const runs = [];
    for (const s of S) {
      if (!s) continue;
      const v = get(s), R = runs[runs.length - 1];
      if (R && Math.abs(R.v - v) <= tol && s.u - R.b < 0.03) R.b = s.u; else runs.push({a: s.u, b: s.u, v});
    }
    const K = [];
    runs.forEach((R, n) => {
      const L = R.b - R.a, d = Math.min(0.06, L / 4);
      if (n === 0) K.push([uMin, R.v]); else if (L < 0.05) K.push([(R.a + R.b) / 2, R.v]); else K.push([R.a + d, R.v]);
      if (n === runs.length - 1) K.push([uMax, R.v]); else if (L >= 0.05) K.push([R.b - d, R.v]);
    });
    return K.filter((k, i) => i === 0 || k[0] > K[i - 1][0] + 1e-4);
  };
  const Wmax = Math.max(...S.filter(Boolean).map(s => s.W)), hMid = (() => { const s = S[Math.floor(S.length / 2)] || S.find(Boolean); return s.zs - s.zb; })();
  const bed = all.find(p => p.k === 'bf' && spans(p));
  const boxy = !!bed || hMid > 0.75 || zBelt > 1.25 || (glass.length && Math.max(...glass.map(p => p.z1)) - zBelt > 0.6);
  const sp = {W: Wmax, refine: true, axles: sh.axles, track: sh.track, r, tw: sh.tw};
  sp.nose = boxy ? [uMax - Math.min(0.18, len * 0.05), uMax, 4] : [uMax - Math.min(0.42, len * 0.1), uMax, 2.6];
  sp.tail = boxy ? [uMin + Math.min(0.12, len * 0.04), uMin, 5] : [uMin + Math.min(0.3, len * 0.07), uMin, 2.7];
  sp.zs = knots(s => s.zs); sp.zb = knots(s => s.zb, 0.01);
  const wv = knots(s => s.W / Wmax, 0.012);
  if (wv.some(k => k[1] < 0.985)) sp.wv = wv;
  sp.rt = boxy ? 0.05 : 0.08; sp.cr = boxy ? 0 : [[uMin, 0], [uMin + len * 0.15, 0.012], [uMax - len * 0.15, 0.015], [uMax, 0]];
  if (S.some(s => s && s.fin > 0.03)) sp.fender = {z: knots(s => s.fin > 0.03 ? s.fz : s.zs, 0.01), in: knots(s => s.fin > 0.03 ? s.fin : 0, 0.01)};
  // Open tops: a cargo bed (inside its end walls) or a roadster's tub
  const zsK = smK(sp.zs), zbK = smK(sp.zb);
  sp.open = [];
  if (bed) {
    const walls = body.filter(p => spans(p) && p !== bed && p.u0 >= bed.u0 - 0.02 && p.u1 <= bed.u1 + 0.02 && p.u1 - p.u0 < 0.2 && p.z1 > bed.z1 + 0.1);
    const back = walls.filter(p => p.u0 < (bed.u0 + bed.u1) / 2), front = walls.filter(p => p.u0 >= (bed.u0 + bed.u1) / 2);
    const u0 = back.length ? Math.max(...back.map(p => p.u1)) : bed.u0 + 0.06, u1 = front.length ? Math.min(...front.map(p => p.u0)) : bed.u1 - 0.06;
    const side = body.filter(p => !spans(p) && p.u0 < u1 && p.u1 > u0 && p.z0 >= bed.z1 - 0.02), wall = side.length ? Math.min(...side.map(wide)) : 0.05;
    sp.open.push({u: [u0, u1], floor: bed.z1, wall: Math.max(0.03, wall), mat: 'bed'});
    sp.rt = [[uMin, 0.03], [u1 + 0.05, 0.03], [u1 + 0.15, 0.05], [uMax, 0.05]];
  }
  const tub = all.find(p => p.k === 'i' && spans(p) && p.u1 - p.u0 > 0.6 && p.z1 >= zsK((p.u0 + p.u1) / 2) - 0.08);
  const ghBoxes = all.filter(p => (p.k === 'r' || p.k === 'rk' || p.k === 'rg') && spans(p) && glass.length && p.u0 < gu1 && p.u1 > gu0 && p.z1 > zBelt + 0.1 && !(p.k === 'rg' && p.z1 - p.z0 < 0.03));
  const roofs = ghBoxes.filter(p => p.z0 >= zBelt + 0.15);
  const openCar = !roofs.length && glass.length > 0 && glass.every(p => p.u1 - p.u0 < 0.25);
  if (tub && (openCar || !glass.length)) {
    used.add(tub.i);
    const uc = (tub.u0 + tub.u1) / 2;
    sp.open.push({u: [tub.u0, tub.u1], floor: Math.max(zbK(uc) + 0.1, zsK(uc) - 0.36), wall: 0.06, mat: 'cabin'});
  }
  if (!sp.open.length) delete sp.open;
  // The greenhouse
  if (glass.length && openCar) {   // just a windshield in its frame
    const g = glass.reduce((a, b) => (b.u1 > a.u1 ? b : a)), h = g.z1 - g.z0, run = h * 0.9, um = (g.u0 + g.u1) / 2;
    sp.wsFrame = {u: [um + run / 2, um - run / 2], z: [g.z0, g.z1], w: [Math.min(out(g), Wmax - 0.04), Math.min(out(g), Wmax - 0.04) - 0.06]};
    for (const p of glass) used.add(p.i);
  } else if (glass.length) {
    const grp = glass.concat(ghBoxes), top = u => Math.max(-1, ...grp.filter(p => p.u0 <= u && p.u1 > u).map(p => p.z1));
    for (const p of grp) used.add(p.i);
    const h0 = Math.min(...grp.map(p => p.u0)), h1 = Math.max(...grp.map(p => p.u1)), zRoof = Math.max(...grp.map(p => p.z1)), H = zRoof - zBelt;
    // the windshield: raked about the glass's front, more on a low car, near upright on a semi
    const rake = (zBelt < 0.95 ? 58 : zBelt < 1.4 ? 45 : 18) * Math.PI / 180, run = H * Math.tan(rake);
    const uB = Math.min(h1 + run * 0.4, uMax - 0.15), uRf = Math.max(h0 + 0.3, Math.min(h1 - 0.05, uB - run));
    // the back: upright (closed by a wall) when the glass stands tall at its back end, else sloping down onto a trunk
    const tBack = top(h0 + 0.015), upright = tBack - zBelt > 0.6 * H;
    const zr = [];
    let u = h0;
    const step = [];
    for (let x = h0 + 0.005; x < uRf; x += 0.01) if (top(x) > 0) step.push([x, top(x)]);
    // runs of the stepped top line, behind the windshield
    const runs = [];
    for (const [x, z] of step) { const R = runs[runs.length - 1]; if (R && Math.abs(R.v - z) < 0.004) R.b = x; else runs.push({a: x, b: x, v: z}); }
    // behind the roof the steps are a slope (a fastback, a rear window): a knot at each step's back corner; the roof
    // (the highest run) is flat to its front
    const ir = runs.reduce((m, R, n) => (R.v > runs[m].v + 0.004 ? n : m), 0);
    runs.forEach((R, n) => { if (n < ir) zr.push([n ? R.a : h0, R.v]); else if (n === ir) { zr.push([n ? R.a : h0, R.v]); if (R.b - R.a > 0.1) zr.push([R.b - Math.min(0.05, (R.b - R.a) / 4), R.v]); } else zr.push([R.a + Math.min(0.05, (R.b - R.a) / 4), R.v]); });
    if (!upright) {   // slope it down at the back to below the deck, so it is buried there
      const uE = Math.max(h0 - 0.12, uMin + 0.01), zE = Math.min(zBelt, zsK(uE)) - 0.03;   // (not past the tail)
      zr[0] = [Math.max(h0, uE + 0.05), Math.max(zBelt + 0.04, Math.min(zr[0][1], zBelt + 0.3 * H))];
      if (zr[1] && zr[1][0] <= zr[0][0] + 0.004) zr.splice(1, 1);
      zr.unshift([uE, zE]);
    }
    const zTop = top(uRf - 0.01) > 0 ? top(uRf - 0.01) : zRoof;
    zr.push([uRf, zTop], [uRf + (uB - uRf) * 0.5, zBelt + (zTop - zBelt) * 0.52], [uB, Math.max(zsK(uB) + 0.01, zBelt - 0.02)], [uB + 0.03, Math.min(zBelt, zsK(uB + 0.03)) - 0.03]);
    const zrK = zr.sort((a, b) => a[0] - b[0]).filter((k, i, A) => i === 0 || k[0] > A[i - 1][0] + 0.004);
    const Wb = Math.min(Math.max(...glass.map(out)), Wmax - 0.03), Wt = Math.min(Wb, roofs.length ? Math.max(...roofs.map(out)) : Wb) - (boxy ? 0.04 : 0.07);
    const gh = {zr: zrK, Wb, Wt, ws: [uRf + 0.03, uRf]};
    // the rear window: behind the roof (or the thin glass panes at the back)
    const panes = glass.filter(p => p.u1 - p.u0 < 0.1 && p.u1 < (h0 + h1) / 2), roofBack = roofs.length ? Math.min(...roofs.filter(p => p.z1 >= zRoof - 0.04).map(p => p.u0).concat([h1])) : h0 + 0.3;
    if (!upright) { const rw = panes.length ? Math.max(...panes.map(p => p.u1)) : roofBack; gh.rw = [rw, rw - 0.03]; }
    else gh.back = {win: [zBelt + 0.1, tBack - 0.07], inset: 0.1};
    // the side glass: between the pillars beside it (thin painted or black boxes), or from the windshield's foot back
    const pil = all.filter(p => !spans(p) && !used.has(p.i) && (p.k === 'p' || p.k === 'r' || p.k === 's' ? wide(p) < 0.3 : (p.k === 'rk' || p.k === 'k') && wide(p) < 0.08) && p.z0 >= zBelt - 0.03
      && p.z1 - p.z0 > 0.18 && p.u0 < h1 + 0.1 && p.u1 > h0 - 0.1 && inn(p) <= Wb + 0.01 && out(p) >= Wb - 0.08);
    for (const p of pil) used.add(p.i);
    const uF = pil.length && Math.max(...pil.map(p => p.u1)) > uRf ? Math.min(...pil.filter(p => p.u1 > uRf).map(p => p.u0)) : uRf + (uB - uRf) * 0.75;
    const rearP = pil.filter(p => p.u0 < (h0 + uF) / 2), uR = rearP.length ? Math.max(...rearP.map(p => p.u1)) : upright ? h0 + 0.12 : (gh.rw ? gh.rw[0] : h0 + 0.3) - 0.03;
    gh.side = [uF, uR, upright || rearP.length ? 0 : 0.85, zBelt];
    const mids = pil.filter(p => p.u0 > uR + 0.05 && p.u1 < uF - 0.05);
    if (mids.length) gh.pillars = mids.map(p => [p.u0, p.u1, p.k === 'p' || p.k === 's' || p.k === 'r' ? 'paint' : 'trim']);
    else if (uF - uR > 1.3) { const b = uR + (uF - uR) * 0.42; gh.pillars = [[b - 0.03, b + 0.03, 'trim']]; }
    void u;
    // T-tops and sunroofs: thin glass on the roof
    const tt = all.filter(p => p.k === 'rg' && p.z1 - p.z0 < 0.03 && p.z0 >= zRoof - 0.08);
    if (tt.length) { gh.roofGlass = [Math.min(...tt.map(p => p.u0)), Math.max(...tt.map(p => p.u1)), tt.every(p => !spans(p)) ? 1 : 0]; for (const p of tt) used.add(p.i); }
    sp.gh = gh;
  }
  // Everything else: patches on the panels or rounded blocks
  const C = smoothLoft(Object.assign({arch: null}, sp)), zsC = C.zs;
  const decals = [], parts = [], kindMat = k => SM_KIND_MAT[k] || 'paint', zrG = sp.gh ? smK(sp.gh.zr) : null;
  const lens = k => k === 'hl' || k === 'hlt' || k === 'pl';
  const arcs = (p, nose, z) => {
    const u = nose ? p.u0 : p.u1, a = C.arcOf(u, inn(p), z, nose), b = C.arcOf(u, out(p), z, nose);
    return spans(p) ? [-C.arcOf(u, Math.abs(p.v0), z, nose), C.arcOf(u, Math.abs(p.v1), z, nose)] : p.v0 >= 0 ? [a, b] : [-b, -a];
  };
  // (a disc or cap over a wheel's face: the round wheels draw their own, in its color)
  let hubBox = null;
  for (const p of all) {
    if (used.has(p.i) || spans(p)) continue;
    const ucx = (p.u0 + p.u1) / 2, zcx = (p.z0 + p.z1) / 2;
    if (sh.axles.some(a => Math.abs(a - ucx) < 0.12) && Math.abs(zcx - r) < 0.12 && Math.abs(out(p) - (sh.track + sh.tw)) < 0.06 && p.u1 - p.u0 < 2.4 * r) { used.add(p.i); hubBox = hubBox || p; }
  }
  for (const p of all) {
    if (used.has(p.i)) continue;
    const uc = (p.u0 + p.u1) / 2, zc = (p.z0 + p.z1) / 2, mat = kindMat(p.k), o = {one: 1};
    if (lens(p.k)) { o.lens = 1; o.part = p.i; }
    const Wu = C.W(clamp(uc, uMin, uMax)), zTop = zsC(uc), inBody = p.z0 >= zbK(uc) - 0.03 && p.z1 <= zTop + 0.03;
    // a long black band along the lower body (bumpers and sills in one): patches round the sides and ends
    if ((p.k === 'k' || p.k === 'sk') && spans(p) && p.u1 - p.u0 > len * 0.5 && out(p) >= Wmax - 0.03 && inBody) {
      decals.push(['side', Math.max(p.u0, uMin + 0.02), Math.min(p.u1, uMax - 0.02), p.z0, p.z1, 'trim', {off: 0.004}]);
      const zn = clamp(zc, C.z0(uMax - 0.05) + 0.01, zsC(uMax - 0.05) - 0.01), zt = clamp(zc, C.z0(uMin + 0.05) + 0.01, zsC(uMin + 0.05) - 0.01);
      if (p.u1 >= uMax - 0.05) { const a = C.arcOf(sp.nose[0], Wmax, zn, true); decals.push(['nose', -a, a, p.z0, p.z1, 'trim', {off: 0.004}]); }
      if (p.u0 <= uMin + 0.05) { const a = C.arcOf(sp.tail[0], Wmax, zt, false); decals.push(['tail', -a, a, p.z0, p.z1, 'trim', {off: 0.004}]); }
      continue;
    }
    // thin and lying on a side
    if (!spans(p) && wide(p) < 0.045 && out(p) >= Wu - 0.04 && out(p) <= Wu + 0.06 && inBody && p.u0 > uMin && p.u1 < uMax) { decals.push(['side', p.u0, p.u1, p.z0, p.z1, mat, Object.assign(o, {s: p.v0 >= 0 ? 1 : -1})]); continue; }
    // thin and lying on the nose or the tail
    const nose = p.u1 >= uMax - 0.06 && p.u0 >= uMax - 0.12 && p.u1 <= uMax + 0.025, tail = p.u0 <= uMin + 0.06 && p.u1 <= uMin + 0.12 && p.u0 >= uMin - 0.025;
    if ((nose || tail) && p.u1 - p.u0 < 0.12 && inBody && out(p) <= Wmax + 0.01) {
      const z = clamp(zc, C.z0(nose ? uMax - 0.05 : uMin + 0.05) + 0.005, zsC(nose ? uMax - 0.05 : uMin + 0.05) - 0.005), [a0, a1] = arcs(p, nose, z);
      if (a1 - a0 > 0.01) { decals.push([nose ? 'nose' : 'tail', a0, a1, p.z0, p.z1, mat, o]); continue; }
    }
    // thin and lying on the hood, trunk or bed rail
    if (p.z1 - p.z0 < 0.035 && Math.abs(p.z0 - zTop) < 0.04 && p.u0 >= uMin && p.u1 <= uMax && out(p) <= Wu) { decals.push(['top', p.u0, p.u1, p.v0, p.v1, mat, o]); continue; }
    // anything else stands proud: a rounded block
    if (p.u1 - p.u0 < 0.004 || p.v1 - p.v0 < 0.004 || p.z1 - p.z0 < 0.004) continue;
    const rr = Math.min(p.k === 'c' || p.k === 'k' ? 0.03 : 0.02, (p.u1 - p.u0) / 3, (p.v1 - p.v0) / 3, (p.z1 - p.z0) / 3);
    const q = ['round', p.u0, p.u1, p.v0, p.v1, p.z0, p.z1, mat, Object.assign(o, {rr})];
    if (zrG && uc > sp.gh.zr[0][0] && uc < sp.gh.zr[sp.gh.zr.length - 1][0] && p.z0 >= zrG(uc) - 0.04) q[5] = p.z0 - 0.1;   // (roof rails and racks: down into the roof's curve)
    if (p.k === 'pu' || p.k === 'pp') { q[7] = 'trim'; o.face = 'lens'; if (p.k === 'pu') { o.lens = 1; o.part = p.i; } }
    else if (lens(p.k)) { q[7] = 'trim'; o.face = 'lens'; }
    parts.push(q);
  }
  for (const p of fins) { const z0 = Math.min(p.z0, zsC((p.u0 + p.u1) / 2)) - 0.04; parts.push(['round', p.u0, p.u1, p.v0, p.v1, z0, p.z1, 'paint', {one: 1, rr: Math.min(0.03, wide(p) / 3), zf: z0 + 0.03 + (p.z1 - z0) * 0.3}]); }
  sp.decals = decals; sp.parts = parts;
  sp.wheel = {style: sh.duals ? 'truck' : hubBox ? 'dish' : 'alloy', spokes: 8, hub: sh.hub || (hubBox && (hubBox.k === 'c' ? '#c9c9c4' : '#8e8f8a'))};
  return sp;
}
