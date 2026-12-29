/* ---------- tops: the cosmetic "Top" options (soft tops, hardtops, T-tops, targa roofs, topless) ---------- */
// Cars that really came with a top you could put up, lift off or leave at home get a free "Top" category among the
// cosmetic mods (405-cosmetics.js, key `top`, a tier number like the other categories: 0 is the car as modeled).
// Each option is a hidden copy of the car with its box model (shape.parts) and smooth body (car.smooth) changed, kept
// in CARS under `<id>_t<n>` but not enumerable, so no roster, garage or table loop ever sees it; drawModelOf draws that
// copy in place of the car when the option is fitted (cosmBuild's topId), and the card pictures and photos use it.
// Looks only: no weight or drag (the folded top is in the car either way). The cockpit view is the car's own.
const COSM_TOPS = {};
// A part is the one meant: its kind and its u span (and its bottom, where that is needed to tell twins apart)
const topIs = (p, k, u0, u1, z0) => p[0] === k && Math.abs(p[1] - u0) < 1e-6 && Math.abs(p[2] - u1) < 1e-6 && (z0 === undefined || Math.abs(p[5] - z0) < 1e-6);
// defineTops(id, stock, options): stock {name, note} names the car as modeled; each option {name, note, box(parts) ->
// parts, smooth(sm) -> sm, noRack: no roof rack with it} gets a copy of the car's parts (each part an array of its own) and of its smooth profile
function defineTops(id, stock, opts) {
  const C = CARS[id];
  if (!C || !C.shape) return;
  COSM_TOPS[id] = [stock].concat(opts.map((o, i) => {
    const vid = id + '_t' + (i + 1), sm = C.smooth ? JSON.parse(JSON.stringify(C.smooth)) : null;
    const car = Object.assign({}, C, {topOf: id, shape: Object.assign({}, C.shape, {parts: o.box(C.shape.parts.map(p => p.slice()))}),
      smooth: sm && o.smooth ? o.smooth(sm) || sm : sm});
    Object.defineProperty(CARS, vid, {value: car, enumerable: false, configurable: true, writable: true});
    return {name: o.name, note: o.note, id: vid, noRack: !!o.noRack};
  }));
}
// A top over an open car, for both models. o: uH the windshield header, zT the top's height, uR where the top's roof
// ends and its back starts down, uD where the back meets the deck, uS the side glass's rear edge, zB the belt, hw and
// hwT the half widths at the belt and the roof; hard: a hardtop (kinds kRoof / kSide and smooth material smMat, a
// real rear window) rather than black canvas; drop / dropSm: the folded top's boxes and smooth parts to take away
function topOver(o) {
  const hard = !!o.hard, K = hard ? o.kRoof || 'r' : 'rk', S = hard ? o.kSide || 'p' : 'k';
  return {
    box(P) {
      P = P.filter(p => !(o.drop && o.drop(p)));
      const zD = o.zD;
      P.push([K, o.uR, o.uH, -o.hwT, o.hwT, o.zT - 0.045, o.zT]);
      // the back, falling to the deck in three steps that narrow toward the top
      for (let i = 0; i < 3; i++) {
        const ub = o.uR + (o.uD - o.uR) * i / 3, ua = o.uR + (o.uD - o.uR) * (i + 1) / 3, w = o.hwT + (o.hw - o.hwT) * (i + 1) / 3;
        P.push([S, ua, ub, -w, w, zD - 0.02, o.zT - 0.045 - (o.zT - 0.045 - zD) * Math.pow((i + 0.5) / 3, 1.2)]);
      }
      // the side glass from the windshield back, and a blind quarter behind it
      P.push(['g', o.uS, o.uH - 0.01, -o.hw + 0.01, o.hw - 0.01, o.zB, o.zT - 0.045]);
      if (o.uS > o.uR + 0.02) P.push([S, o.uR, o.uS, -o.hw + 0.005, o.hw - 0.005, o.zB, o.zT - 0.045]);
      return P;
    },
    smooth(sm) {
      const zs = smK(sm.zs, 0.9), zD = zs(o.uD), zW = zs(o.uW), um = o.uR + (o.uD - o.uR) * 0.5;
      delete sm.wsFrame;
      sm.parts = (sm.parts || []).filter(q => !(o.dropSm && o.dropSm(q)));
      sm.gh = {zr: [[o.uD, zD + 0.004], [um, o.zT - (o.zT - zD) * (hard ? 0.5 : 0.42)], [o.uR, o.zT], [o.uH - 0.03, o.zT - 0.004], [o.uW, zW + 0.004]],
        Wb: o.hw, Wt: o.hwT, mat: hard ? o.smMat || 'paint' : 'cloth', ws: [o.uH + 0.01, o.uH - 0.02],
        rw: hard ? [o.uR - 0.03, o.uR - 0.06] : [o.uR - 0.22, o.uR - 0.25], side: [o.uW - 0.03, o.uS, 0.25, zW], belt: 0.55, seal: 0.03};
      return sm;
    }
  };
}
// An open car's smooth body for a top taken off: the greenhouse goes, the windshield stands in its frame, the cabin opens
function smTopless(sm, open, frame, dropSm, extra) {
  delete sm.gh;
  sm.open = (sm.open || []).concat(open);
  sm.wsFrame = frame;
  sm.parts = (sm.parts || []).filter(q => !dropSm(q)).concat(extra || []);
  return sm;
}
// T-tops or a targa panel lifted out: the box model's roof glass (or that part of the roof) turns into the dark cabin
// seen through the hole, the smooth greenhouse's roof glass into the cabin's material
const tTopsOut = {name: 'T-tops out', note: 'Both glass panels lifted out and stowed in the back. Sun on your head, the wind in your ears.'};
function tTopsOff(extraBox, roofGlass) {
  return Object.assign({}, tTopsOut, {
    box: P => (extraBox ? extraBox(P) : P).map(p => p[0] === 'rg' ? ['i', p[1], p[2], p[3], p[4], p[5], p[6] + 0.002] : p),
    smooth: sm => { if (roofGlass) sm.gh.roofGlass = roofGlass; sm.gh.rgMat = 'cabin'; return sm; }
  });
}
// A targa: the roof part `roof` (kind r, its u span) keeps its rear piece behind uCut, the rest is the opening
function targaOff(r, uCut, roofGlass) {
  return {name: 'Roof off', note: 'The roof panel unbolted and stowed under the hatch: a targa, open above the seats.',
    box: P => {
      const i = P.findIndex(p => topIs(p, 'r', r[0], r[1]));
      if (i < 0) return P;
      const p = P[i];
      P.splice(i, 1, ['r', p[1], uCut, p[3], p[4], p[5], p[6]], ['i', uCut, p[2], p[3] + 0.02, p[4] - 0.02, p[5] - 0.006, p[6] - 0.004]);
      return P;
    },
    smooth: sm => { sm.gh.roofGlass = roofGlass; sm.gh.rgMat = 'cabin'; return sm; }};
}

// ---- The convertibles: their tops folded as modeled, or up ----
const CABRIO_DOWN = {name: 'Top down', note: 'The soft top folded in its boot behind the roll bar.'};
const MK3_TOP = {name: 'Soft top up', note: 'The power top raised and latched to the header: a snug coupe with a small rear window.'};
defineTops('cabrio90', {name: 'Top down', note: 'The soft top folded in its tall stack on the back, as every Mk1 Cabriolet wore it.'},
  [Object.assign({name: 'Soft top up', note: 'The padded top raised over the roll bar and latched to the header, its little rear window upright behind.'},
    topOver({uH: 0.42, uW: 0.84, zT: 1.395, uR: -0.75, uD: -1.5, zD: 0.91, uS: -0.25, zB: 0.88, hw: 0.74, hwT: 0.66,
      drop: p => p[0] === 'k' && p[1] >= -1.63 && p[2] <= -0.99 && p[5] >= 0.88, dropSm: q => q[7] === 'cloth'}))]);
defineTops('cabrio01', CABRIO_DOWN,
  [Object.assign({}, MK3_TOP, topOver({uH: 0.37, uW: 0.88, zT: 1.42, uR: -0.66, uD: -1.56, zD: 0.96, uS: -0.33, zB: 0.92, hw: 0.77, hwT: 0.68,
    drop: p => p[0] === 'k' && p[1] >= -1.57 && p[2] <= -0.99 && p[5] >= 0.94, dropSm: q => q[7] === 'cloth'}))]);
defineTops('greta', CABRIO_DOWN,
  [Object.assign({}, MK3_TOP, topOver({uH: 0.37, uW: 0.88, zT: 1.38, uR: -0.66, uD: -1.56, zD: 0.92, uS: -0.33, zB: 0.88, hw: 0.77, hwT: 0.68,
    drop: p => p[0] === 'k' && p[1] >= -1.57 && p[2] <= -0.99 && p[5] >= 0.9, dropSm: q => q[7] === 'cloth'}))]);
defineTops('miata90', {name: 'Top down', note: 'The top folded into its well behind the seats, the way it was meant to be driven.'}, [
  Object.assign({name: 'Soft top up', note: 'The vinyl top pulled up and latched with one hand, its zip-out plastic rear window behind.'},
    topOver({uH: 0.02, uW: 0.38, zT: 1.225, uR: -0.74, uD: -1.2, zD: 0.81, uS: -0.6, zB: 0.79, hw: 0.69, hwT: 0.6,
      drop: p => topIs(p, 'k', -1.1, -0.95), dropSm: q => q[7] === 'cloth'})),
  Object.assign({name: 'Hardtop', note: 'The factory removable hardtop in body color, with a glass rear window and a defroster.'},
    topOver({hard: true, uH: 0.02, uW: 0.38, zT: 1.215, uR: -0.6, uD: -1.22, zD: 0.81, uS: -0.6, zB: 0.79, hw: 0.69, hwT: 0.6,
      drop: p => topIs(p, 'k', -1.1, -0.95), dropSm: q => q[7] === 'cloth'}))]);
defineTops('s2000', {name: 'Top down', note: 'The power top folded behind the roll hoops: six seconds, one button.'}, [
  Object.assign({name: 'Soft top up', note: 'The black power top raised and latched, with its small rear window.'},
    topOver({uH: 0.0, uW: 0.42, zT: 1.285, uR: -0.72, uD: -1.3, zD: 0.875, uS: -0.62, zB: 0.82, hw: 0.72, hwT: 0.61,
      drop: p => topIs(p, 'k', -1.2, -1.0), dropSm: q => q[7] === 'cloth'}))]);
defineTops('vette1', {name: 'Top down', note: 'The soft top folded away under its lid behind the seats.'}, [
  Object.assign({name: 'Soft top', note: 'The black canvas top raised on its bows, latched to the chrome windshield frame.'},
    topOver({uH: 0.32, uW: 0.58, zT: 1.31, uR: -0.56, uD: -1.24, zD: 0.868, uS: -0.56, zB: 0.86, hw: 0.78, hwT: 0.68})),
  Object.assign({name: 'Hardtop', note: 'The factory removable hardtop in white, with its wraparound rear window.'},
    topOver({hard: true, kRoof: 'rw', kSide: 'w', smMat: 'white', uH: 0.32, uW: 0.58, zT: 1.3, uR: -0.62, uD: -1.24, zD: 0.868, uS: -0.56, zB: 0.86, hw: 0.78, hwT: 0.7}))]);

// ---- T-tops and targa roofs ----
const TTOPS_IN = {name: 'T-tops in', note: 'Both glass roof panels in place.'};
defineTops('z3290', TTOPS_IN, [tTopsOff()]);
defineTops('camaro86', TTOPS_IN, [tTopsOff()]);
defineTops('mr291', TTOPS_IN, [tTopsOff()]);
defineTops('brat85', TTOPS_IN, [tTopsOff()]);
// The C3's T-tops are painted panels either side of the bar (no roof glass in its models): the box roof becomes the bar
// and two openings, and the smooth roof gets openings
defineTops('vette3', {name: 'T-tops in', note: 'Both painted roof panels latched in place.'}, [tTopsOff(P => {
  const i = P.findIndex(p => topIs(p, 'r', -0.72, -0.04, 1.19));
  if (i >= 0) P.splice(i, 1, ['r', -0.72, -0.04, -0.05, 0.05, 1.19, 1.214], ['r', -0.72, -0.04, -0.62, -0.58, 1.19, 1.214], ['r', -0.72, -0.04, 0.58, 0.62, 1.19, 1.214],
    ['i', -0.7, -0.06, -0.58, -0.05, 1.2, 1.21], ['i', -0.7, -0.06, 0.05, 0.58, 1.2, 1.21]);
  return P;
}, [-0.7, -0.08, 1])]);
const TARGA_ON = {name: 'Roof on', note: 'The lift-off roof panel bolted in place.'};
defineTops('vette4', TARGA_ON, [targaOff([-0.74, 0.12], -0.64, [-0.64, 0.07, 0])]);
defineTops('vette5', TARGA_ON, [targaOff([-0.8, 0.05], -0.66, [-0.66, 0.01, 0])]);
defineTops('vette6', TARGA_ON, [targaOff([-0.82, 0.12], -0.68, [-0.68, 0.09, 0])]);
defineTops('vette7', TARGA_ON, [targaOff([-0.95, 0.14], -0.56, [-0.56, 0.07, 0])]);

// ---- The first 4Runner: its fiberglass top bolted over the back, or off ----
defineTops('runner86', {name: 'Top on', note: 'The fiberglass top bolted over the back seat and the load space.'}, [{
  name: 'Top off', noRack: true, note: 'The fiberglass top unbolted and left in the garage: an open back like a pickup bed with seats in it.',
  box: P => {
    // everything white, and whatever else stands over the bed rails, goes; the glass and the roof stop at the cab
    P = P.filter(p => p[0] !== 'rw' && !(p[2] <= -0.39 && p[5] >= 1.19));
    for (const p of P) if (p[5] >= 1.19 && p[1] < -0.41) p[1] = -0.4;
    // (the solid blocks of the bed's sides become two walls, and the wheel wells stop under the floor)
    P = P.flatMap(p => p[0] === 'p' && p[2] <= -0.41 && p[3] === -0.8 && p[4] === 0.8 ? [[...p.slice(0, 3), 0.72, 0.8, p[5], p[6]], [...p.slice(0, 3), -0.8, -0.72, p[5], p[6]]] : [p])
      .filter(p => !(p[0] === 'k' && p[2] < -0.8 && p[4] === 0.71 && p[5] === 0.82));
    for (const p of P) if (p[0] === 'k' && p[2] < -0.8 && p[4] === 0.56 && p[6] === 0.82) p[6] = 0.78;
    // the open back: a dark floor between the bed's sides, rail caps, the wheel tubs, the roll bar and the rear seat
    P.push(['bf', -2.14, -0.41, -0.72, 0.72, 0.72, 0.78], ['bf', -1.72, -0.9, 0.54, 0.72, 0.78, 0.95], ['bf', -1.72, -0.9, -0.72, -0.54, 0.78, 0.95], ['k', -2.2, -0.41, 0.71, 0.804, 1.2, 1.212], ['k', -2.2, -0.41, -0.804, -0.71, 1.2, 1.212],
      ['k', -0.62, -0.56, 0.62, 0.68, 0.78, 1.68], ['k', -0.62, -0.56, -0.68, -0.62, 0.78, 1.68], ['k', -0.62, -0.56, -0.68, 0.68, 1.62, 1.68],
      ['hc', -1.3, -0.86, -0.52, 0.52, 0.8, 1.0], ['hc', -1.42, -1.27, -0.52, 0.52, 0.95, 1.36], ['hc', -1.4, -1.3, 0.16, 0.4, 1.38, 1.5], ['hc', -1.4, -1.3, -0.4, -0.16, 1.38, 1.5]);
    return P;
  },
  smooth: sm => {
    const g = sm.gh;
    g.zr = [[-0.4, 1.732]].concat(g.zr.filter(k => k[0] > -0.4));
    g.Wt = 0.75; delete g.mats; delete g.rw; delete g.edge; delete g.lean;
    g.side = [0.74, -0.24, 0, 1.2]; g.pillars = [[0.355, 0.375, 'trim']]; g.back = {win: [1.24, 1.66], inset: 0.1};
    sm.open = [{u: [-2.14, -0.46], floor: 0.78, wall: 0.08, mat: 'cabin'}];
    sm.parts = sm.parts.filter(q => q[7] !== 'white' && !(q[7] === 'trim' && q[2] < -2.1 && q[5] > 1.2));   // (the raised roof panel and the rear wiper)
    sm.decals.push(['top', -2.19, -0.42, 0.72, 0.8, 'trim']);
    sm.parts.push(['cyl', -0.62, -0.565, 0.62, 0.675, 0.78, 1.66, 'trim', {axis: 'z'}], ['cyl', -0.62, -0.565, -0.67, 0.67, 1.62, 1.675, 'trim', {axis: 'v'}], ['box', -1.72, -0.9, 0.54, 0.73, 0.78, 0.95, 'cabin'],
      ['round', -1.3, -0.86, -0.52, 0.52, 0.8, 1.0, 'cloth', {rr: 0.05}], ['round', -1.42, -1.27, -0.52, 0.52, 0.9, 1.36, 'cloth', {rr: 0.05}], ['round', -1.4, -1.3, 0.16, 0.4, 1.35, 1.5, 'cloth', {rr: 0.03}]);
    return sm;
  }}]);

// ---- Land Cruisers: hardtop, canvas or nothing over the tub ----
const LC_OPEN = {name: 'Topless', noRack: true, note: 'No top at all: just the windshield, the roll-up door glass and the sky.'};
defineTops('lc40', {name: 'Hardtop', note: 'The white fiberglass hardtop with its sliding side glass and wrapped corner windows.'}, [
  {name: 'Soft top', note: 'A black canvas top over bows in place of the hardtop, with clear side and corner windows.',
    box: P => P.filter(p => !(p[0] === 'rw' && p[5] >= 1.93)).map(p => p[5] >= 1.16 && (p[0] === 'w' || p[0] === 'rw') ? [p[0] === 'w' ? 'k' : 'rk', ...p.slice(1)] : p),
    smooth: sm => {
      sm.gh.mat = 'cloth';
      sm.gh.pillars = sm.gh.pillars.map(q => q[2] === 'white' ? [q[0], q[1], 'cloth'] : q);
      sm.parts = sm.parts.filter(q => !(q[7] === 'white' && q[5] >= 1.9)).map(q => q[7] === 'white' && q[5] >= 1.16 ? [...q.slice(0, 7), 'cloth', ...q.slice(8)] : q);
      return sm;
    }},
  Object.assign({}, LC_OPEN, {
    box: P => P.filter(p => !(((p[0] === 'w' || p[0] === 'rw') && p[5] >= 1.16) || topIs(p, 'r', -1.785, 0.44) || (p[0] === 'g' && p[2] <= -0.49)))
      .map(p => (p[0] === 'p' && p[6] === 1.17 && p[3] < 0 && p[2] <= 0.5) ? ['bf', ...p.slice(1)] : p[2] <= -1.7 && p[6] > 1.2 && p[5] < 1.17 ? [...p.slice(0, 6), 1.17] : p),
    smooth: sm => smTopless(sm, [{u: [-1.74, 0.42], floor: 0.78, wall: 0.05, mat: 'cabin'}],
      {u: [0.49, 0.485], z: [1.17, 1.78], w: [0.77, 0.77], bow: 0.01, t: 0.02, mat: 'paint'},
      q => q[7] === 'white' && q[5] >= 1.16,
      [['round', -0.38, -0.2, 0.15, 0.62, 0.78, 1.5, 'cabin', {rr: 0.04}], ['round', -1.55, -1.4, -0.65, 0.65, 0.78, 1.4, 'cabin', {rr: 0.04}]])})]);
defineTops('lc25', {name: 'Soft top', note: 'The canvas top over its bows, with side curtains and a back curtain.'}, [
  Object.assign({}, LC_OPEN, {note: 'Canvas and bows left at home: just the windshield frame and the sky.',
    box: P => P.filter(p => !((p[0] === 'rk' && p[5] >= 1.16 && p[2] <= 0.47) || (p[0] === 'g' && p[2] <= -0.6)))
      .map(p => p[0] === 'g' && Math.abs(p[1] + 0.4) < 1e-6 ? ['g', 0.44, ...p.slice(2)] : (p[0] === 'p' && p[6] === 1.16 && p[3] < 0 && p[2] <= 0.5) ? ['bf', ...p.slice(1)] : p),
    smooth: sm => smTopless(sm, [{u: [-1.74, 0.42], floor: 0.78, wall: 0.05, mat: 'cabin'}],
      {u: [0.505, 0.5], z: [1.16, 1.68], w: [0.76, 0.76], bow: 0.01, t: 0.02, mat: 'paint'},
      q => q[7] === 'cloth' && q[5] >= 1.16,
      [['round', -0.36, -0.18, 0.15, 0.62, 0.78, 1.48, 'cabin', {rr: 0.04}]])})]);
