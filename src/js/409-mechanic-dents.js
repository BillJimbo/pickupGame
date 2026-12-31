/* ---------- Mechanic games: filler and sanding, the dent puller, and which dent gets which ---------- */
// The user: "make a second mini game for bodywork, hammering out dents gets old fast", and of the choices: "Small dents get
// filler and sanding, deep creases get the puller, and hammering stays for the ones in between." Both games are made as
// those in 409-mechanic-body.js are (its head says how), on the same panel under the same lights:
//   fill    spread filler into a low spot, then block it flat. Calm: long strokes, never standing still
//   pull    weld pins along a crease, then tap as the slide hammer's weight crosses the green. Quick
// Which one: mgBodyStages (asked by mgFor, 409-mechanic). Filler, block, pins and puller are part of the body kit: nothing to buy.
const MB_SHALLOW = 0.075, MB_DEEP = 0.11;   // (a dent's depth in meters, car.dents [5])
const MB_TITLE = {pull: 'The deep crease', dent: 'The dent', fill: 'The low spot'}, MB_ORDER = ['pull', 'dent', 'fill'];
// The two games of a whole-body job, always two different ones, in the order a body shop would: pull, hammer, fill.
// The car's own dents decide where it has any left; a car bought worn has none stored, so its condition stands in for them.
// CAREER.mech.bw counts finished body jobs, and turns through what fits, so the same kind of car does not always play the same.
function mgBodyKinds(car) {
  const n = (CAREER.mech && CAREER.mech.bw) || 0, body = rosterOf(car).body;
  const L = (carDents(car) || []).filter(q => panelsOf([q], body).length).map(q => q[5]).sort((a, b) => b - a);
  const w = car.body, D = L.length ? L : w < 42 ? [0.16, 0.1, 0.05] : w < 78 ? [0.1, 0.05] : [0.05];
  const kinds = [...new Set(D.map(d => d < MB_SHALLOW ? 'fill' : d > MB_DEEP ? 'pull' : 'dent'))], first = kinds[0];
  // the second: another of its dents, or what a body shop would do next. Every third job in between has a dent no hammer gets behind: pulled, and filled
  if (first === 'dent' && n % 3 === 2) return ['pull', 'fill'];
  const next = {pull: ['fill', 'dent'], dent: ['fill', 'pull'], fill: ['dent', 'pull']}[first], own = kinds[1 + n % 2] || kinds[1];
  const second = own && n % 3 < (L.length ? 2 : 1) ? own : next[n % 2];
  return MB_ORDER.filter(k => k === first || k === second);
}
const mgBodyStages = car => mgBodyKinds(car).map(game => ({game, title: MB_TITLE[game], bw: 1}));

// The panel round the work, with a gap each side and its edges in shadow, as the hammer game has it
function mbPanel(g, G) {
  const U = MG.U, X = MG.cx, Y = MG.cy, c = mgRgb(mgCarCol()), q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, `rgb(${c.map(v => v * 0.86 + 14 | 0)})`); q.addColorStop(1, `rgb(${c.map(v => v * 0.6 + 10 | 0)})`); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
  mgField(g, G);
  for (const s of [-1, 1]) { g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = U * 0.022; g.beginPath(); g.moveTo(X + s * 1.6 * U, 0); g.lineTo(X + s * 1.6 * U, VH); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X + s * 1.6 * U + U * 0.016, 0); g.lineTo(X + s * 1.6 * U + U * 0.016, VH); g.stroke(); }
  for (const y of [-1, 1]) { const k = Y + y * U; g.fillStyle = y < 0 ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.45)'; g.fillRect(0, y < 0 ? 0 : k, VW, y < 0 ? k : VH - k); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0, k - 1, VW, 2); }
}
// Paint with the shop's tube lights mirrored in it, bent by the metal's slope (hx, hy), into o: the hammer game's sum
function mbPaint(o, c, y, hx, hy) {
  const yy = (y * 2 - 1) + hy * 0.085 + hx * 0.02, k = Math.abs(((yy / 0.4 + 100.5) % 1) - 0.5) * 0.4, tube = clamp(1 - (k - 0.02) / 0.014, 0, 1), halo = Math.exp(-k * k / 0.006) * 0.22, s = 0.62 + 0.24 * (1 - y) - hy * 0.05 - hx * 0.03;
  for (let i = 0; i < 3; i++) o[i] = (c[i] * s + 14) * (1 - tube * 0.86) + 255 * (tube * 0.86 + halo * (1 - tube));
}

const MG_DENTS = {
  // ---- Filler. h is the metal (below 0: low), f the filler on it, co the guide coat: a mist of black put on before sanding, which
  // goes from the highs first, so what is still black is still low. The block is rigid: it rides on the highest thing under it.
  fill: {
    NX: 112, NY: 70, key: 0.72, tap: true, BX: 0.31, BY: 0.105, THICK: 0.55, HOLLOW: -0.15, FLAT: 0.08,
    get aim() { return MG.g && MG.g.ph === 'sand' ? 'move the block' : 'move the spreader'; }, get work() { return MG.g && MG.g.ph === 'sand' ? 'sand' : 'spread'; }, get btn() { return MG.g && MG.g.ph === 'sand' ? 'Hold to sand' : 'Hold to spread'; },
    good: 'Run your hand over it: nothing there.', fair: 'Flat, if nobody runs a hand over it.', bad: 'Hollows and lumps under the paint',
    start(D) {
      const {NX, NY} = this, N = NX * NY, r = Math.random, k = mgShort('fill') ? 0.74 : 1, h = new Float32Array(N), prep = new Float32Array(N), noise = new Float32Array(4096), a = (r() - 0.5) * 0.7, x0 = (r() - 0.5) * 0.7, y0 = 0.05 + (r() - 0.5) * 0.3, rx = (0.42 + r() * 0.08) * k, ry = (0.25 + r() * 0.05) * k, w1 = r() * 6, w2 = r() * 6;
      for (let i = 0; i < 4096; i++) noise[i] = r();
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const [x, y] = this.xy(i, j), dx = x - x0, dy = y - y0, u = (dx * Math.cos(a) + dy * Math.sin(a)) / rx, v = (dy * Math.cos(a) - dx * Math.sin(a)) / ry, t = Math.atan2(v, u), R = Math.hypot(u, v) * (1 + 0.1 * Math.sin(t * 2 + w1) + 0.06 * Math.sin(t * 3 + w2));
        h[j * NX + i] = -Math.exp(-Math.pow(R * R, 1.2)); prep[j * NX + i] = R;
      }
      MG.g = {D, h, prep, noise, f: new Float32Array(N), co: new Float32Array(N), ph: 'fill', dry: 0, x: null, y: null, ax: 0, ay: 0, v: 0, roam: 0.3, ang: 0, part: 0, thick: 0, hollow: 0, low: 1, dust: [], q: [], t: 0, on: false, dirty: true, c0: [x0, y0]};
      mgSay('Pull the filler across the low in long strokes. Cover it all, not too thick.');
    },
    xy(i, j) { return [((i + 0.5) / this.NX * 2 - 1) * MGX, ((j + 0.5) / this.NY * 2 - 1) * MGY]; },
    // every cell within bx, by of a spot: fn(index, how far across -1 to 1, how far up)
    near(px, py, bx, by, fn) {
      const {NX, NY} = this, i0 = Math.max(0, Math.floor(((px - bx) / MGX + 1) / 2 * NX)), i1 = Math.min(NX - 1, Math.ceil(((px + bx) / MGX + 1) / 2 * NX)), j0 = Math.max(0, Math.floor(((py - by) / MGY + 1) / 2 * NY)), j1 = Math.min(NY - 1, Math.ceil(((py + by) / MGY + 1) / 2 * NY));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const [x, y] = this.xy(i, j), u = (x - px) / bx, v = (y - py) / by; if (u >= -1 && u <= 1 && v >= -1 && v <= 1) fn(j * NX + i, u, v); }
    },
    spread(px, py, dt) {   // the blade fills what is under it to a little proud of the panel, and goes on piling up where it lingers
      const G = MG.g;
      this.near(px, py, 0.27, 0.15, (k, u, v) => { const w = Math.max(0, 1 - u * u * u * u - v * v) * (0.82 + 0.18 * Math.sin((k % this.NX) * 0.55 + 1.7 * Math.sin(k / this.NX * 0.6))), s = G.h[k] + G.f[k]; G.f[k] += dt * w * (19 * clamp((0.12 - s) / 0.3, 0, 1) + 0.19); if (G.f[k] + G.h[k] > 0.9) G.f[k] = 0.9 - G.h[k]; });
    },
    sand(px, py, dt) {
      const G = MG.g, {h, f, co} = G, still = 1 - clamp((G.roam - 0.025) / 0.07, 0, 1), flex = 0.115 + 0.4 * still, cut = dt * 3.8 * clamp(G.v / 0.55, 0.45, 1.6); let H = -9;
      this.near(px, py, this.BX, this.BY, k => { const s = h[k] + f[k]; if (s > H) H = s; }); H = Math.max(H, -0.03);   // (it spans the low, onto the metal round it)
      this.near(px, py, this.BX, this.BY, k => {
        const s = h[k] + f[k], p = clamp((s - H + flex) / flex, 0, 1); if (!p) return;
        if (f[k] > 0) f[k] = Math.max(0, f[k] - cut * p);
        co[k] = Math.max(0, co[k] - dt * 20 * p);
      });
    },
    step(dt, press, fresh) {
      const G = MG.g, {h, f, co, prep} = G, N = h.length, [ax, ay] = mgToU(), x1 = clamp(ax, -MGX, MGX), y1 = clamp(ay, -MGY, MGY), hush = () => { mgLoop('scrape', 0); mgLoop('sand', 0); };
      for (const s of G.dust) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.5 * dt; } if (G.dust.length) G.dust = G.dust.filter(s => s.t > 0);
      const x0 = G.x ?? x1, y0 = G.y ?? y1, d = Math.hypot(x1 - x0, y1 - y0), k = 1 - Math.exp(-dt * 10); G.x = x1; G.y = y1; G.v += (d / Math.max(dt, 1e-3) - G.v) * k;
      if (d > 0.002) { const a = clamp((x1 - x0) / d, -1, 1) * 0.22; G.ang += (a - G.ang) * k * 0.6; }
      if (G.done) { hush(); G.done -= dt; if (G.done <= 0) mgNextStage(G.q); return; }
      if (G.ph === 'dry') {   // it goes off, and a mist of black goes over it from left to right
        hush(); const was = G.dry; G.dry += dt / 1.1; G.dirty = true;
        for (let i = 0; i < N; i++) { const c = (i % this.NX) / this.NX; if (c <= G.dry * 1.5 - 0.5 && c > was * 1.5 - 0.5 - 0.02 && (prep[i] < 1.6 || f[i] > 0.02)) co[i] = 1; }
        if (was < 0.35 && G.dry >= 0.35) mgPlay('mist', 0.2);
        if (G.dry >= 1) { G.ph = 'sand'; G.on = false; G.t = 0; for (let i = 0; i < N; i++) if (prep[i] < 1.6 || f[i] > 0.02) co[i] = 1; mgSay('Now block it flat. The black goes from the highs first. Keep moving.'); }
        return;
      }
      if (fresh) { G.on = true; G.ax = x1; G.ay = y1; G.roam = 0.16; } if (!press) G.on = false;
      // how far the block has been roaming lately: round and round on one spot is standing still too
      G.ax += (x1 - G.ax) * (1 - Math.exp(-dt / 0.5)); G.ay += (y1 - G.ay) * (1 - Math.exp(-dt / 0.5)); G.roam += (Math.hypot(x1 - G.ax, y1 - G.ay) - G.roam) * (1 - Math.exp(-dt / 0.35));
      const sand = G.ph === 'sand', go = G.on ? clamp(G.v / 1.1, 0, 1) : 0; mgLoop('scrape', sand ? 0 : 0.17 * go); mgLoop('sand', sand ? 0.21 * go : 0);
      if (!G.on) return;
      const n = Math.max(1, Math.ceil(d / 0.05)); for (let s = 1; s <= n; s++) this[sand ? 'sand' : 'spread'](x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n, dt / n);
      G.dirty = true; G.t += dt; if (sand && go > 0.3 && Math.random() < dt * 26) G.dust.push({x: x1 + (Math.random() - 0.5) * 0.6, y: y1 + 0.1, vx: (Math.random() - 0.5) * 0.3, vy: 0.1 + Math.random() * 0.3, t: 0.5 + Math.random() * 0.4});
      if (G.t < 0.1) return; G.t = 0;
      if (!sand) {
        let low = 0, all = 0, thick = 0, bi = -1, bv = -0.01; for (let i = 0; i < N; i++) { if (h[i] < -0.05) { all++; const s = h[i] + f[i]; if (s < -0.01) { low++; if (s < bv) { bv = s; bi = i; } } } if (h[i] + f[i] > this.THICK) thick++; }
        G.low = low / all; G.miss = G.low < 0.15 && bi >= 0 ? this.xy(bi % this.NX, bi / this.NX | 0) : null; G.thick = thick / all;
        if (G.thick > 0.03 && !G.told) { G.told = 1; MG.waste += 4; mgSay('That is thick. All of it has to come off again.', true); }
        if (G.low < 0.02) { G.miss = null; G.ph = 'dry'; G.on = false; G.q[0] = G.thick < 0.05 ? 1 : G.thick < 0.25 ? 0.75 : 0.45; mgSay('Covered. Let it go off, then a mist of guide coat.'); }
      } else {
        let left = 0, all = 0, hol = 0, zone = 0, bi = -1, bv = 0, hx = 0, hy = 0; for (let i = 0; i < N; i++) { const s = h[i] + f[i]; if (h[i] < -0.05) zone++; if (s < this.HOLLOW && h[i] < -0.05) { hol++; const [x, y] = this.xy(i % this.NX, i / this.NX | 0); hx += x; hy += y; continue; } const high = s > this.FLAT && f[i] > 0; if (s < -0.07 || prep[i] > 1.35 && !high) continue; all++; if (high || co[i] > 0.4) { left++; const v = co[i] + (high ? s * 4 : 0) - prep[i] * 0.2; if (v > bv) { bv = v; bi = i; } } }   // (the block never reaches a pinhole the spreader left, and black out at the rim is nobody's business)
        G.all = Math.max(G.all || 1, all); G.left = left / G.all; G.miss = G.left < 0.15 && bi >= 0 ? this.xy(bi % this.NX, bi / this.NX | 0) : null; const was = G.hollow; G.hollow = hol / zone; G.at = hol ? [hx / hol, hy / hol] : null;
        if (G.hollow > was + 0.002 && G.hollow > 0.01 && !(MG.sayT > 0 && MG.sayBad)) mgSay('It digs in when you stay in one place. Longer strokes.', true);
        if (G.left < 0.04) { G.q[1] = G.hollow < 0.05 ? 1 : G.hollow < 0.18 ? 0.75 : G.hollow < 0.32 ? 0.4 : 0.15; G.done = 0.9; mgSay(G.q[1] === 1 ? 'Flat as the day it was stamped.' : 'That is as flat as it gets, with a hollow in it.', G.q[1] < 1); hush(); }
      }
    },
    info() { const G = MG.g; return G.ph === 'fill' ? `${Math.round((1 - G.low) * 100)}% filled` : G.ph === 'dry' ? 'setting' : `${Math.round((1 - (G.left ?? 1)) * 100)}% flat`; },
    // the panel as it was ground for the work: paint, a ring of primer, bare steel. Made once
    base(G, w, h) {
      const c = mgRgb(mgCarCol()), {NX, NY} = this, B = new Float32Array(w * h * 3), o = [0, 0, 0]; let k = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = (i + 0.5) / w, y = (j + 0.5) / h, R = mgBil(G.prep, NX, NY, x, y) + (G.noise[i * 7 + j * 131 & 4095] - 0.5) * 0.035; mbPaint(o, c, y, 0, 0);
        const q = i / 26 + G.noise[j * 53 & 4095] * 9, n0 = q | 0, e = q - n0, n = G.noise[j * 53 + n0 * 17 & 4095] * (1 - e) + G.noise[j * 53 + n0 * 17 + 17 & 4095] * e, st = 150 + 38 * (n - 0.5) + 20 * (1 - y), a = clamp((2.02 - R) / 0.05, 0, 1), b = clamp((1.82 - R) / 0.06, 0, 1);   // (steel, brushed along)
        for (let m = 0; m < 3; m++) { const pr = [136, 140, 143][m] * (0.8 + 0.25 * (1 - y)); B[k++] = (o[m] * (1 - a) + pr * a) * (1 - b) + (st + m * 3) * b; }
      }
      return B;
    },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy, {NX, NY} = this, W = 336, HH = 210;
      if (!G.base) G.base = this.base(G, W, HH);
      if (G.dirty) {
        G.dirty = false; const {h, f, co, noise, base} = G, N = NX * NY, L = G.L = G.L || new Float32Array(N), A = G.A = G.A || new Float32Array(N), dry = G.ph === 'fill' ? 0 : Math.min(1, G.dry), wet = [203, 142, 128], set = [219, 186, 160];
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {   // the light comes from the upper left, low across the panel
          const k = j * NX + i, a = i ? k - 1 : k, b = i < NX - 1 ? k + 1 : k, p = j ? k - NX : k, q = j < NY - 1 ? k + NX : k; L[k] = clamp(((h[b] + f[b] - h[a] - f[a]) * -0.9 + (h[q] + f[q] - h[p] - f[p]) * -1.5) * 1.5 + (h[k] + f[k]) * 0.16, -0.5, 0.42); if (dry && f[k] > 0) L[k] -= clamp((this.HOLLOW - h[k] - f[k]) * 3, 0, 0.3); A[k] = clamp(f[k] / 0.045, 0, 1);
        }
        const fc = wet.map((v, m) => v + (set[m] - v) * dry); let z = 0;
        mgPixels(G, W, HH, (x, y, o) => {
          const n = noise[(x * W | 0) * 37 + (y * HH | 0) * 101 & 4095], u = clamp(x * NX - 0.5, 0, NX - 1.001), v = clamp(y * NY - 0.5, 0, NY - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * NX + i, w0 = (1 - p) * (1 - q), w1 = p * (1 - q), w2 = (1 - p) * q, w3 = p * q;
          const l = 1 + L[k] * w0 + L[k + 1] * w1 + L[k + NX] * w2 + L[k + NX + 1] * w3, a = A[k] * w0 + A[k + 1] * w1 + A[k + NX] * w2 + A[k + NX + 1] * w3, c = co[k] * w0 + co[k + 1] * w1 + co[k + NX] * w2 + co[k + NX + 1] * w3;
          const b = c > 0.01 ? clamp((c * 1.6 - n * 0.8) * 1.3, 0, 1) * 0.66 : 0, sm = 0.985 + n * 0.03 + (1 - dry) * 0.05 * Math.sin(x * 60 + Math.sin(y * 34) * 2.4);   // (streaks of hardener, till it sets)
          for (let m = 0; m < 3; m++) o[m] = ((base[z++] * (1 - a) + fc[m] * sm * a) * (1 - b) + 24 * b) * l;
        });
      }
      mbPanel(g, G);
      if (MG.end) return;
      if (G.hollow > 0.01 && G.at) { const x = X + G.at[0] * U, y = Y + G.at[1] * U; mgEdge(g, x, y, U * 0.11, 2, '#7fc4ff'); g.fillStyle = '#7fc4ff'; g.font = '600 15px "Barlow Condensed", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('hollow', x, y + U * 0.125); }
      g.fillStyle = '#ecd9c4'; for (const s of G.dust) { g.globalAlpha = Math.min(0.55, s.t); g.beginPath(); g.arc(X + s.x * U, Y + s.y * U, U * 0.007, 0, 7); g.fill(); } g.globalAlpha = 1;
      if (G.done || G.ph === 'dry') return;
      if (G.miss) { g.strokeStyle = `rgba(224,183,42,${0.6 + 0.3 * Math.sin(MG.t * 5)})`; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.beginPath(); g.arc(X + G.miss[0] * U, Y + G.miss[1] * U, U * 0.09, 0, 7); g.stroke(); g.setLineDash([]); }   // (the last bit that still wants doing)
      const x = MG.x, y = MG.y, on = G.on, up = on ? 0 : U * 0.03, rr = (a, b, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(a * U, b * U, w * U, h * U, r * U); g.fill(); };
      g.save(); g.translate(x, y - up); 
      if (G.ph === 'fill') {   // a yellow plastic spreader leaning into the stroke, with a roll of filler along its edge
        g.rotate(G.ang * 0.6); g.save(); g.translate(U * 0.02 + up * 0.7, U * 0.03 + up * 1.5); rr(-0.27, -0.03, 0.54, 0.3, 0.03, 'rgba(0,0,0,0.3)'); g.restore();
        const q = g.createLinearGradient(0, 0, 0, U * 0.32); q.addColorStop(0, '#f6dc6e'); q.addColorStop(0.25, '#e3b92c'); q.addColorStop(1, '#b98a14');
        g.fillStyle = q; g.beginPath(); g.moveTo(-0.27 * U, 0); g.lineTo(0.27 * U, 0); g.lineTo(0.2 * U, 0.27 * U); g.quadraticCurveTo(0, 0.32 * U, -0.2 * U, 0.27 * U); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,55,0,0.45)'; g.lineWidth = 1.5; g.stroke();
        rr(-0.12, 0.2, 0.24, 0.022, 0.01, 'rgba(90,65,0,0.3)'); rr(-0.265, -0.035, 0.53, 0.05, 0.025, '#a86f62'); rr(-0.26, -0.035, 0.52, 0.036, 0.018, '#d59a8b'); rr(-0.24, -0.03, 0.44, 0.01, 0.005, 'rgba(255,255,255,0.35)');
      } else {   // a long sanding block: the paper's edge, the foam, a wooden grip
        const bx = this.BX, by = this.BY; g.rotate(G.ang * 0.15); g.globalAlpha = on ? 0.86 : 0.95; g.save(); g.translate(U * 0.02 + up * 0.7, U * 0.035 + up * 1.5); rr(-bx, -by, bx * 2, by * 2, 0.02, 'rgba(0,0,0,0.38)'); g.restore();
        rr(-bx, -by, bx * 2, by * 2, 0.015, '#7a4a2c'); rr(-bx + 0.006, -by + 0.006, bx * 2 - 0.012, by * 2 - 0.022, 0.015, mgSheen(g, U * 0.25, '#4d5157', '#25272b'));
        const q = g.createLinearGradient(0, -U * 0.055, 0, U * 0.05); q.addColorStop(0, '#e2b277'); q.addColorStop(0.5, '#bb8145'); q.addColorStop(1, '#74481f'); rr(-bx * 0.78, -0.045, bx * 1.56, 0.1, 0.045, 'rgba(0,0,0,0.35)'); rr(-bx * 0.8, -0.055, bx * 1.6, 0.1, 0.045, q); rr(-bx * 0.7, -0.045, bx * 1.4, 0.014, 0.007, 'rgba(255,240,215,0.4)');
      }
      g.restore();
    }
  },

  // ---- The puller. d is how far in the crease still is at each pin; a stretch is locked while the metal on both sides of it is in,
  // so the way is from an end. The weight slides out and back along the rod by itself: a tap throws it at the stop from where it is,
  // and the longer its run (the nearer the pin), the harder the yank. The green is what this pin needs, the red tears it off.
  pull: {
    aim: 'pick a pin', key: 0.95, tap: true, T: 1.7, TOL: 0.14, LIFT: 0.74,
    get work() { return MG.g && MG.g.ph === 'pull' ? 'yank, in the green' : 'weld the pins'; }, get btn() { return MG.g && MG.g.ph === 'pull' ? 'Yank' : 'Hold to weld'; },
    get verb() { return MG.g && MG.g.ph === 'pull' ? 'Tap' : 'Hold'; },
    good: 'Popped right out, end to end.', fair: 'Out, with a ripple or two.', bad: 'Pulled out of shape',
    start(D) {
      const r = Math.random, n = mgShort('pull') ? 4 : 6, half = n > 4 ? 1.05 : 0.72, a = (r() - 0.5) * 0.3, y0 = 0.02 + (r() - 0.5) * 0.3, b = (r() < 0.5 ? -1 : 1) * (0.05 + r() * 0.08), P = [], d = [];
      for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1; P.push([t * half, y0 + t * half * a + b * (1 - t * t)]); d.push(-(0.5 + 0.5 * (1 - Math.pow(Math.abs(t), 1.6))) * (0.94 + r() * 0.06)); }
      const NX = 112, NY = 70, h = new Float32Array(NX * NY), at = new Float32Array(NX * NY), w = new Float32Array(NX * NY), sp = half * 2 / (n - 1);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {   // (each cell: how far along the crease it is, in pins, and how much of the crease's depth it has)
        const x = ((i + 0.5) / NX * 2 - 1) * MGX, y = ((j + 0.5) / NY * 2 - 1) * MGY, t = clamp(x / half, -1.6, 1.6), cy = y0 + clamp(t, -1, 1) * half * a + b * (1 - Math.min(1, t * t)), e = Math.abs(y - cy) / 0.17, past = Math.max(0, Math.abs(x) - half) / (sp * 0.62);
        at[j * NX + i] = clamp((x + half) / sp, 0, n - 1); w[j * NX + i] = Math.exp(-Math.pow(e, 1.35)) * Math.exp(-past * past);
      }
      MG.g = {D, n, P, d, show: d.slice(), NX, NY, h, at, w, pin: P.map(() => 0), end: P.map(() => 0), q: P.map(() => 1), hits: P.map(() => 0), i: 0, ph: 'weld', s: 0, p: 0, rest: 0, kick: 0, gun: 0, flash: 0, dirty: true, sp: [], off: []};
      this.shape(); mgSay('Weld a pin on every mark along the crease.');
    },
    shape() { const G = MG.g, s = G.show; for (let k = 0; k < G.h.length; k++) { const t = G.at[k], i = Math.min(G.n - 2, t | 0), p = t - i, m = p * p * (3 - 2 * p); G.h[k] = (s[i] * (1 - m) + s[i + 1] * m) * G.w[k]; } G.dirty = true; },
    lock(i) { const d = MG.g.d, a = i ? d[i - 1] : 0, b = i < MG.g.n - 1 ? d[i + 1] : 0; return clamp((-Math.max(a, b) - 0.42) / 0.3, 0, 1); },   // 0: free, 1: held from both sides
    tear(i) { return 0.93 - 0.33 * this.lock(i); },
    zone(i) {   // [from, to] of the weight's run that is right for this pin now
      const G = MG.g, g = this.LIFT * (1 - 0.72 * this.lock(i)), top = this.tear(i) - 0.05, lo = (-G.d[i] - this.TOL) / g, hi = (-G.d[i] + this.TOL) / g;
      return lo > top - 0.2 ? [top - 0.24, top] : [Math.max(0.05, lo), Math.min(top, hi)];
    },
    open(i) { const G = MG.g; return !G.end[i]; },
    pick() {   // the pin the aim is nearest to, of those still to do
      const G = MG.g, [x, y] = mgToU(); let b = -1, bd = 1e9; for (let i = 0; i < G.n; i++) if (this.open(i) && (G.ph === 'pull' || !G.pin[i])) { const e = Math.hypot(G.P[i][0] - x, G.P[i][1] - y); if (e < bd) { bd = e; b = i; } } return [b, bd];
    },
    weld(i) {
      const G = MG.g; G.pin[i] = 1; G.gun = 0.13; G.flash = 1; G.i = i; mgPlay('zap', 0.3); padBuzz(0.2, 0.6, 40);
      for (let k = 0; k < 9; k++) { const a = -Math.random() * Math.PI, v = 0.4 + Math.random() * 1.1; G.sp.push({x: G.P[i][0], y: G.P[i][1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.15 + Math.random() * 0.3}); }
      if (G.ph === 'weld' && G.pin.every((p, k) => p || G.end[k])) { G.ph = 'pull'; G.s = 0; G.rest = 0.45; G.held = true; mgSay('Now the puller. Tap as the weight crosses the green, and work in from an end.'); }
    },
    yank(i) {
      const G = MG.g, p = G.p, lock = this.lock(i), was = G.d[i]; G.kick = 1; G.rest = 0.26; G.s = 0; G.p = 0; G.hits[i]++;
      mgPlay('clunk', 0.22 + 0.34 * p, 0, 1.06 - 0.12 * p); padBuzz(0.3 + 0.6 * p, 0.3, 60);
      if (p > this.tear(i)) {   // the pin lets go
        G.pin[i] = 0; G.q[i] = Math.max(0.1, G.q[i] - 0.45); MG.waste += 2; mgPlay('crack', 0.34, 0.02, 1.3); G.off.push({x: G.P[i][0], y: G.P[i][1], vx: 0.7, vy: -0.9, a: 0, t: 0.7});
        mgSay(lock > 0.4 ? 'Tore the pin off: it is locked in there. Start from an end.' : 'Too hard: tore the pin off. Tap to weld another.', true); return;
      }
      const up = this.LIFT * p * (1 - 0.72 * lock); G.d[i] = Math.min(0.42, was + up);
      for (const k of [i - 1, i + 1]) if (k >= 0 && k < G.n && G.d[k] < 0) G.d[k] = Math.min(0, G.d[k] + up * 0.16);   // (it brings its neighbors along a little)
      if (G.d[i] > this.TOL) { G.end[i] = 2; G.q[i] = Math.min(G.q[i], 0.2); mgPlay('panel', 0.3, 0.015, 1.2); mgSay('Too far: a high spot.', true); }
      else if (G.d[i] >= -this.TOL) { G.end[i] = 1; if (G.hits[i] > 5) G.q[i] = Math.min(G.q[i], 0.8); G.d[i] *= 0.3; mgPlay('pop', 0.34, 0.012, 0.95 + 0.25 * i / G.n); if (MG.sayBad) MG.sayT = 0; }
      else if (lock > 0.4) mgSay('It hardly moves: both sides of it are still in. Start from an end.', true);
      else if (p < 0.2) mgSay('Too soft. Let the weight run back toward the pin.');
      if (G.end[i]) { G.pin[i] = 0; G.off.push({x: G.P[i][0], y: G.P[i][1], vx: 0.25, vy: -0.5, a: 0, t: 0.6}); G.rest = 0.36; }
    },
    step(dt, press, fresh) {
      const G = MG.g; G.kick = Math.max(0, G.kick - dt * 6); G.flash = Math.max(0, G.flash - dt * 9); G.gun = Math.max(0, G.gun - dt); G.rest = Math.max(0, G.rest - dt); if (!press) G.held = false;
      for (const s of G.sp) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 3 * dt; } G.sp = G.sp.filter(s => s.t > 0);
      for (const s of G.off) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 4.5 * dt; s.a += dt * 9; } G.off = G.off.filter(s => s.t > 0);
      let m = 0; for (let i = 0; i < G.n; i++) { const e = G.d[i] - G.show[i]; if (Math.abs(e) > 0.002) { G.show[i] += e * (1 - Math.exp(-dt * 26)); m = 1; } } if (m) this.shape();   // (it springs up, not all in one frame)
      if (G.done) { G.done -= dt; if (G.done <= 0) { const q = G.q.reduce((a, b) => a + b, 0) / G.n; mgNextStage([q, q]); } return; }
      const [b, e] = this.pick(); if (b >= 0 && b !== G.i) { G.i = b; if (G.ph === 'pull') { G.s = 0; G.rest = Math.max(G.rest, 0.12); } }
      if (G.ph === 'weld') { if (press && !G.gun && b >= 0 && e < (fresh ? 0.3 : 0.13)) this.weld(b); return; }
      const T = this.T; if (!G.rest) G.s += dt; G.p = 0.5 - 0.5 * Math.cos(G.s / T * Math.PI * 2);
      if (fresh && !G.held && !G.rest && b >= 0) { if (G.pin[b]) this.yank(b); else { this.weld(b); G.s = 0; G.rest = 0.25; } }
      if (G.end.every(Boolean)) { G.done = 0.8; const q = G.q.every(v => v === 1); mgSay(q ? 'Out, all the way along.' : 'It is out. Not all of it is pretty.', !q); }
    },
    info() { const G = MG.g; return G.ph === 'weld' ? `${G.pin.filter(Boolean).length} of ${G.n} pins` : `${G.end.filter(Boolean).length} of ${G.n} pulled`; },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy, px = i => [X + G.P[i][0] * U, Y + G.P[i][1] * U];
      if (G.dirty) {
        G.dirty = false; const c = mgRgb(mgCarCol()), {NX, NY, h} = G, e = 0.012;
        mgPixels(G, 400, 250, (x, y, o) => {
          const hy = (mgBil(h, NX, NY, x, y + e) - mgBil(h, NX, NY, x, y - e)) * 0.62 / (4 * e * MGY), v = mgBil(h, NX, NY, x, y);
          mbPaint(o, c, y, (mgBil(h, NX, NY, x + e, y) - mgBil(h, NX, NY, x - e, y)) * 0.62 / (4 * e * MGX), hy);
          const l = clamp(1 - hy * 0.1, 0.55, 1.4) * (1 - 0.5 * clamp(-v - 0.45, 0, 0.6)); for (let i = 0; i < 3; i++) o[i] *= l;   // (the crease's upper side is in shadow, its lower side in the light, its bottom dark)
        });
      }
      mbPanel(g, G);
      const pin = (x, y, r, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round'; g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = U * 0.02; g.beginPath(); g.moveTo(U * 0.01, U * 0.015); g.lineTo(U * 0.06, U * 0.075); g.stroke(); g.strokeStyle = '#8d5a34'; g.lineWidth = U * 0.022; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 0.7, r * 0.55); g.stroke(); g.strokeStyle = '#f0c096'; g.lineWidth = U * 0.008; g.beginPath(); g.moveTo(0, -U * 0.004); g.lineTo(r * 0.7, r * 0.55 - U * 0.004); g.stroke(); mgDisc(g, r * 0.7, r * 0.55, U * 0.02, '#c98a58'); g.lineCap = 'butt'; g.restore(); };
      for (let i = 0; i < G.n; i++) {
        const [x, y] = px(i); mgDisc(g, x, y, U * 0.036, 'rgba(150,154,160,0.85)'); mgEdge(g, x, y, U * 0.036, 1.5, 'rgba(0,0,0,0.35)');   // ground to bare metal, so the pin takes
        if (G.end[i] || G.pin[i]) mgDisc(g, x, y, U * 0.014, '#4a3f3a');
        if (G.pin[i]) pin(x, y, U * 0.09);
        if (G.end[i] === 2 && !MG.end) { mgEdge(g, x, y, U * 0.07, 2, '#7fc4ff'); g.fillStyle = '#7fc4ff'; g.font = '600 15px "Barlow Condensed", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('high spot', x, y + U * 0.085); }
      }
      for (const s of G.off) { g.globalAlpha = Math.min(1, s.t * 3); pin(X + s.x * U, Y + s.y * U, U * 0.09, s.a); } g.globalAlpha = 1;
      g.fillStyle = '#ffd890'; for (const s of G.sp) { g.globalAlpha = Math.min(1, s.t * 6); g.fillRect(X + s.x * U, Y + s.y * U, 2.5, 2.5); } g.globalAlpha = 1;
      if (MG.end || G.done) return;
      const ring = i => { const [x, y] = px(i); g.strokeStyle = `rgba(224,183,42,${0.6 + 0.3 * Math.sin(MG.t * 5)})`; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.beginPath(); g.arc(x, y, U * 0.075, 0, 7); g.stroke(); g.setLineDash([]); };
      if (G.ph === 'weld') {
        for (let i = 0; i < G.n; i++) if (!G.pin[i]) ring(i);
        if (G.flash) { const [x, y] = px(G.i), q = g.createRadialGradient(x, y, 0, x, y, U * 0.3); q.addColorStop(0, `rgba(235,245,255,${G.flash})`); q.addColorStop(0.2, `rgba(150,195,255,${G.flash * 0.6})`); q.addColorStop(1, 'rgba(80,130,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, U * 0.3, 0, 7); g.fill(); }
        // the stud gun, its nose on the metal
        g.save(); g.translate(MG.x, MG.y); g.rotate(0.62); const m = mgSheen(g, U * 0.15, '#d8463a', '#7e1c16');
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.roundRect(U * 0.06, U * 0.03, U * 0.5, U * 0.14, U * 0.03); g.fill();
        g.fillStyle = '#b8794a'; g.beginPath(); g.roundRect(0, -U * 0.02, U * 0.13, U * 0.04, U * 0.01); g.fill(); g.fillStyle = '#2b2d31'; g.beginPath(); g.roundRect(U * 0.1, -U * 0.045, U * 0.09, U * 0.09, U * 0.015); g.fill();
        g.fillStyle = m; g.beginPath(); g.roundRect(U * 0.18, -U * 0.07, U * 0.36, U * 0.14, U * 0.04); g.fill(); g.fillStyle = '#26282b'; g.save(); g.translate(U * 0.44, U * 0.04); g.rotate(-0.5); g.beginPath(); g.roundRect(-U * 0.05, 0, U * 0.1, U * 0.27, U * 0.03); g.fill(); g.restore(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(U * 0.21, -U * 0.055, U * 0.28, U * 0.018);
        g.restore(); return;
      }
      if (MG.guide) { let b = -1; for (let i = 0; i < G.n; i++) if (this.open(i) && i !== G.i && this.lock(i) < 0.4) { b = i; break; } if (this.lock(G.i) > 0.4 && b >= 0) ring(b); }
      if (!G.pin[G.i]) { ring(G.i); return; }
      // the slide hammer on its pin: the rod toward you, the weight on it, the stop and the handle. (Off to the side with more room)
      const i = G.i, [x, y] = px(i), s = G.P[i][0] > 0.25 ? -1 : 1, L = U * 0.98, k = G.kick * U * 0.035, at = p => U * 0.2 + (L - U * 0.2) * (1 - p), w = U * 0.032, [z0, z1] = this.zone(i), red = this.tear(i);
      g.save(); g.translate(x, y); g.scale(s, 1); g.rotate(0.5); g.translate(k, 0);
      const bar = (a, b, h, c0, c1, c2) => { const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, c0); q.addColorStop(0.35, c1); q.addColorStop(1, c2); g.fillStyle = q; g.beginPath(); g.roundRect(a, -h, b - a, h * 2, Math.min(h * 0.5, U * 0.02)); g.fill(); };
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.roundRect(U * 0.1, U * 0.07, L + U * 0.12, U * 0.045, U * 0.02); g.fill(); g.beginPath(); g.roundRect(at(G.p) - U * 0.09, U * 0.03, U * 0.18, U * 0.15, U * 0.03); g.fill();
      bar(U * 0.035, U * 0.12, w * 1.5, '#9a9ea4', '#d9dcdf', '#4b4e53');   // the collet on the pin
      bar(U * 0.1, L + U * 0.1, w * 0.62, '#aeb2b7', '#f2f3f4', '#5b5e63');
      // the marks on the rod: green where a tap is right, red where the pin tears
      g.fillStyle = '#e2552f'; g.fillRect(at(1) - U * 0.02, -w * 0.62, at(red) - at(1) + U * 0.02, w * 1.24); g.fillStyle = '#7fd05f'; g.fillRect(at(z1), -w * 0.62, at(z0) - at(z1), w * 1.24);
      bar(L + U * 0.045, L + U * 0.085, w * 1.9, '#8b8f95', '#d5d8db', '#3d4045'); bar(L + U * 0.085, L + U * 0.33, w * 1.35, '#3a3c40', '#5a5d62', '#17181a');   // the stop, the grip
      const wx = at(G.p) + U * 0.0, hit = G.p >= z0 && G.p <= z1 && !G.rest; bar(wx - U * 0.075, wx + U * 0.075, U * 0.08, '#80858c', '#cfd3d7', '#36393d'); g.fillStyle = hit ? '#9fe08a' : G.p > red ? '#ff7a55' : '#e8e6e0'; g.fillRect(wx - U * 0.008, -U * 0.08, U * 0.016, U * 0.16);
      // the same marks beside it, where the weight does not hide them
      g.lineWidth = Math.max(4, U * 0.022); const line = (a, b, c) => { g.strokeStyle = c; g.beginPath(); g.moveTo(at(a), -U * 0.135); g.lineTo(at(b), -U * 0.135); g.stroke(); }; line(1, 0, 'rgba(10,12,14,0.72)'); line(1, red, '#e2552f'); line(z1, z0, hit ? '#b6f5a0' : '#7fd05f');
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(wx, -U * 0.125); g.lineTo(wx - U * 0.022, -U * 0.088); g.lineTo(wx + U * 0.022, -U * 0.088); g.closePath(); g.fill();
      g.restore();
    }
  }
};
// Their sounds: the loops (MG_LOOPS) and the single ones (mgSounds, 409-mechanic, which hands over its own way of making them)
const MB_LOOPS = {
  // plastic drawn over grit: a dry, dull hiss with a slow flutter
  scrape: (d, sr) => { let a = 0, b = 0, w = 0; for (let i = 0; i < d.length; i++) { a += ((Math.random() * 2 - 1) - a) * 0.3; b += (a - b) * 0.05; w += ((Math.random() * 2 - 1) - w) * 0.004; d[i] = (a - b) * (0.7 + 5 * w); } },
  // paper on filler: brighter, and grainy, each grain its own small tick
  sand: (d, sr) => { let a = 0, b = 0, e = 0; for (let i = 0; i < d.length; i++) { if (Math.random() < 900 / sr) e = 0.5 + Math.random() * 0.7; e *= 0.994; a += ((Math.random() * 2 - 1) - a) * 0.5; b += (a - b) * 0.14; d[i] = (a - b) * (0.45 + e); } }
};
function mbSounds(make, wob, c) {
  const raw = (len, f) => { const sr = c.sampleRate, b = c.createBuffer(1, Math.ceil(sr * len), sr), d = b.getChannelData(0); f(d, sr); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] = d[i] / p * Math.min(1, i / 40, (d.length - i) / (sr * 0.006)); return b; };
  return {
    // a stud gun: a few cycles of mains hum driven through the pin, and the snap as it takes
    zap: [0, 1, 2].map(() => raw(0.17, (d, sr) => { let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, h = Math.pow(Math.abs(Math.sin(6.2832 * 60 * t)), 5); lp += ((Math.random() * 2 - 1) - lp) * 0.55; d[i] = lp * (h * 0.9 * Math.exp(-t / 0.06) + 1.3 * Math.exp(-t / 0.005)) + 0.3 * Math.sin(6.2832 * 120 * t) * Math.exp(-t / 0.05); } })),
    // the weight running into its stop: a solid lump of steel, with the rod ringing after it
    clunk: [0, 1, 2].map(() => make(0.3, [[wob(148), 0.028, 0.9], [wob(395), 0.03, 0.9], [wob(930), 0.034, 0.7], [wob(1780), 0.026, 0.45], [wob(3350), 0.012, 0.3]], [1.1, 0.003, 0.45], [0.021, 0.3])),
    // a crease letting go: sheet metal flipping back through flat, a low boing that rises
    pop: [0, 1, 2].map(() => raw(0.3, (d, sr) => { const f = wob(150), g = wob(520); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, k = 1 + 0.5 * (1 - Math.exp(-t / 0.018)); a += 6.2832 * f * k / sr; b += 6.2832 * g * k / sr; d[i] = Math.sin(a) * Math.exp(-t / 0.05) + 0.55 * Math.sin(b) * Math.exp(-t / 0.03) + 0.25 * Math.sin(b * 2.31) * Math.exp(-t / 0.014) + (Math.random() - 0.5) * 0.7 * Math.exp(-t / 0.003); } })),
    // a short puff from a spray can: the guide coat
    mist: [0].map(() => raw(0.75, (d, sr) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; a += ((Math.random() * 2 - 1) - a) * 0.6; b += (a - b) * 0.2; d[i] = (a - b) * Math.min(1, t * 12, (1 - t) * 6); } }))
  };
}
