/* ---------- Mechanic games: hammering out a dent, spraying, welding ---------- */
// Three of the games of 409-mechanic.js (read its head first). Each is an object:
//   start(D)               D is the stage from mgFor; sets up MG.g, its own state
//   step(dt, press, fresh) one frame; ends the stage with mgNextStage([scores 0-1])
//   draw(g)                the whole picture (the readouts go over it, mgHud)
//   aim, work, btn         words for the hints (verb: 'Tap' where it is not 'Hold'); key: how fast the arrow keys and the stick move the aim, screen heights a second
//   good, fair, bad        a line for each grade. MG.U is the unit here: 1.6 U each way across, 1 U up and down from MG.cx, MG.cy
const MGX = 1.6, MGY = 1;
const mgRgb = h => { const n = parseInt((h || '#7a7d82').slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mgCarCol = () => MG.W.car.paint || rosterOf(MG.W.car).paint || '#7a7d82';
const mgToU = () => [(MG.x - MG.cx) / MG.U, (MG.y - MG.cy) / MG.U];
// A picture made pixel by pixel, w by h over the whole MGX by MGY field, kept in G.cv
function mgPixels(G, w, h, f) {
  if (!G.cv) { G.cv = document.createElement('canvas'); G.cv.width = w; G.cv.height = h; G.im = G.cv.getContext('2d').createImageData(w, h); }
  const d = G.im.data, o = [0, 0, 0, 255]; let k = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { o[3] = 255; f((i + 0.5) / w, (j + 0.5) / h, o); d[k++] = o[0]; d[k++] = o[1]; d[k++] = o[2]; d[k++] = o[3]; }
  G.cv.getContext('2d').putImageData(G.im, 0, 0);
}
const mgField = (g, G) => { g.imageSmoothingEnabled = true; g.drawImage(G.cv, MG.cx - MGX * MG.U, MG.cy - MGY * MG.U, MGX * 2 * MG.U, MGY * 2 * MG.U); };
// A grid's value anywhere, x and y 0-1
function mgBil(a, nx, ny, x, y) {
  const u = clamp(x * nx - 0.5, 0, nx - 1.001), v = clamp(y * ny - 0.5, 0, ny - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * nx + i;
  return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + nx] * (1 - p) + a[k + nx + 1] * p) * q;
}

const MG_BODY = {
  // ---- A dent, tapped out from behind. h is the metal's height on a grid: below 0 is dented in, above 0 a high spot. Deep metal is
  // locked by the ridge round it and hardly moves, so the way is from the edge in; as the edge comes up it lets the middle rise.
  dent: {
    aim: 'aim the hammer', work: 'swing harder, let go to strike', btn: 'Hold, let go to hit', key: 0.6,
    good: 'The light runs straight across it.', fair: 'You would have to know where to look.', bad: 'Still wavy in the light',
    start(D) {
      const NX = 96, NY = 60, h = new Float32Array(NX * NY), r = Math.random, a = (r() - 0.5) * 0.9, x0 = (r() - 0.5) * 0.9, y0 = 0.05 + (r() - 0.5) * 0.4, rx = 0.4 + r() * 0.1, ry = 0.25 + r() * 0.07;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const x = ((i + 0.5) / NX * 2 - 1) * MGX - x0, y = ((j + 0.5) / NY * 2 - 1) * MGY - y0, u = (x * Math.cos(a) + y * Math.sin(a)) / rx, v = (y * Math.cos(a) - x * Math.sin(a)) / ry;
        h[j * NX + i] = -Math.exp(-Math.pow(u * u + v * v, 1.25));
      }
      MG.g = {NX, NY, h, pow: 0, hits: 0, most: 28, tol: D.rough ? 0.26 : 0.13, swing: 0, dirty: true};
      mgSay('From the edge in. Watch the lights: they run straight when the metal does.');
    },
    at(x, y) { const G = MG.g; return mgBil(G.h, G.NX, G.NY, (x / MGX + 1) / 2, (y / MGY + 1) / 2); },
    give: d => clamp(1.2 + d * 1.15, 0.12, 1),   // how freely metal this deep moves
    hit(px, py, p) {
      const G = MG.g, {NX, NY, h} = G, d = this.at(px, py), rad = 0.17, high = d > 0.04, eff = this.give(d);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const x = ((i + 0.5) / NX * 2 - 1) * MGX - px, y = ((j + 0.5) / NY * 2 - 1) * MGY - py, e = (x * x + y * y) / (rad * rad); if (e > 6) continue;
        const k = j * NX + i, w = Math.exp(-e);
        if (high) h[k] -= Math.max(0, h[k]) * w * clamp(p * 1.5, 0, 0.95); else h[k] += p * 0.8 * eff * w;
        if (!high && d < -0.6 && p > 0.6) h[k] += 0.16 * Math.exp(-Math.pow(Math.sqrt(e) - 1.6, 2) * 6);   // (too hard on deep metal: it creases round the hammer)
        h[k] = Math.min(h[k], 0.34);
      }
      for (let n = 0; n < 3; n++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {   // the deep part follows its edge up
        const k = j * NX + i, m = (h[k - 1] + h[k + 1] + h[k - NX] + h[k + NX]) / 4; if (h[k] < 0 && m > h[k]) h[k] += (m - h[k]) * 0.7;
      }
      G.hits++; G.dirty = true; G.swing = 1;
      mgPlay(high ? 'dolly' : 'panel', 0.16 + 0.42 * p, 0, high ? 1 : 0.92 + 0.25 * clamp(1 + d, 0, 1)); padBuzz(0.3 + 0.5 * p, 0.3, 50);
      if (!high && d < -0.6) mgSay(p > 0.6 ? 'Too deep to force: that creases it. Start at the edge.' : 'It hardly moves there. Bring the edge up first.', true);
      else if (!high && this.at(px, py) > 0.12) mgSay('Too hard: a high spot. Tap it back down.', true);
      else if (MG.sayBad) MG.sayT = 0;
    },
    left() { let m = 0; for (const v of MG.g.h) m = Math.max(m, Math.abs(v)); return m; },
    step(dt, press, fresh) {
      const G = MG.g; G.swing = Math.max(0, G.swing - dt * 7);
      if (G.done) { G.done -= dt; if (G.done <= 0) mgNextStage([G.q]); return; }
      if (press && (G.on || fresh)) { G.on = true; G.pow = Math.min(1, G.pow + dt / 0.75); return; }
      if (!G.on) return;
      const [x, y] = mgToU(), p = G.pow; G.on = false; G.pow = 0;
      if (Math.abs(x) > MGX || Math.abs(y) > MGY) return;
      this.hit(x, y, 0.12 + 0.88 * p);
      const m = this.left(); G.m = m;
      if (m < G.tol) { G.q = G.hits <= 17 ? 1 : 0.8; G.done = 0.7; mgSay('That is it. Straight.'); }
      else if (G.hits >= G.most) { G.q = m < 0.24 ? 0.7 : 0.4; G.done = 0.9; mgSay('The metal has gone hard. That is as straight as it gets.', true); }
    },
    info() { const G = MG.g; return `${G.hits} of ${G.most} hits`; },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy;
      if (G.dirty) {
        G.dirty = false; const c = mgRgb(mgCarCol()), {NX, NY, h} = G, e = 0.02;
        mgPixels(G, 400, 250, (x, y, o) => {
          const hx = (mgBil(h, NX, NY, x + e, y) - mgBil(h, NX, NY, x - e, y)) / (2 * e * 2 * MGX), hy = (mgBil(h, NX, NY, x, y + e) - mgBil(h, NX, NY, x, y - e)) / (2 * e * 2 * MGY);
          const yy = (y * 2 - 1) + hy * 0.085 + hx * 0.02, k = Math.abs(((yy / 0.4 + 100.5) % 1) - 0.5) * 0.4, tube = clamp(1 - (k - 0.02) / 0.014, 0, 1), halo = Math.exp(-k * k / 0.006) * 0.22;   // the shop's tube lights, mirrored in the paint
          const s = 0.62 + 0.24 * (1 - y) - hy * 0.05 - hx * 0.03;
          for (let i = 0; i < 3; i++) o[i] = (c[i] * s + 14) * (1 - tube * 0.86) + 255 * (tube * 0.86 + halo * (1 - tube));
        });
      }
      const c = mgRgb(mgCarCol()), q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, `rgb(${c.map(v => v * 0.86 + 14 | 0)})`); q.addColorStop(1, `rgb(${c.map(v => v * 0.6 + 10 | 0)})`); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
      mgField(g, G);
      for (const s of [-1, 1]) { g.strokeStyle = 'rgba(0,0,0,0.75)'; g.lineWidth = U * 0.022; g.beginPath(); g.moveTo(X + s * 1.6 * U, 0); g.lineTo(X + s * 1.6 * U, VH); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X + s * 1.6 * U + U * 0.016, 0); g.lineTo(X + s * 1.6 * U + U * 0.016, VH); g.stroke(); }
      for (const y of [-1, 1]) { const k = Y + y * U; g.fillStyle = y < 0 ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.45)'; g.fillRect(0, y < 0 ? 0 : k, VW, y < 0 ? k : VH - k); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(0, k - 1, VW, 2); }
      if (MG.end) return;
      // the hammer is behind the metal: a ring where it will land, filling with the swing, and a tick at how hard this spot needs
      const [x, y] = mgToU(); if (Math.abs(x) > MGX || Math.abs(y) > MGY) return;
      const d = this.at(x, y), r = U * 0.15, high = d > 0.04, col = high ? '#7fc4ff' : '#ffffff';
      g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 5; g.beginPath(); g.arc(MG.x, MG.y, r, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = 2; g.stroke();
      g.fillStyle = col; g.globalAlpha = 0.75; g.beginPath(); g.arc(MG.x, MG.y, 3 + G.swing * r * 0.7, 0, 7); g.fill(); g.globalAlpha = 1;
      const a0 = -Math.PI / 2, full = Math.PI * 2; if (G.on) { g.strokeStyle = G.pow > 0.85 ? '#e2774f' : '#e0b72a'; g.lineWidth = Math.max(5, U * 0.025); g.beginPath(); g.arc(MG.x, MG.y, r * 1.22, a0, a0 + full * G.pow); g.stroke(); }
      if (MG.guide && Math.abs(d) > 0.05) { const w = a0 + full * clamp(high ? 0.5 : (-d / this.give(d) / 0.8 - 0.12) / 0.88, 0.05, 0.95); g.strokeStyle = '#9fd08a'; g.lineWidth = 4; g.beginPath(); g.moveTo(MG.x + Math.cos(w) * r * 1.08, MG.y + Math.sin(w) * r * 1.08); g.lineTo(MG.x + Math.cos(w) * r * 1.4, MG.y + Math.sin(w) * r * 1.4); g.stroke(); }
      if (high) { g.fillStyle = '#7fc4ff'; g.font = '600 15px "Barlow Condensed", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('high spot', MG.x, MG.y + r * 1.45); }
    }
  },

  // ---- Spray paint on a door, the glass and the handle masked off. c is how thick it lies: 1 is a full wet coat, past RUN it runs
  spray: {
    aim: 'move the gun', work: 'spray', btn: 'Hold to spray', key: 0.52, RUN: 1.95, THIN: 0.55,
    good: 'Even all over, and not a run in it.', fair: 'A run or two, if you look for them.', bad: 'Runs all down the side',
    inside(x, y) { return Math.abs(x) < 1.43 && y > -0.54 && y < 0.95 && !(Math.abs(x - 0.98) < 0.2 && Math.abs(y + 0.3) < 0.075); },
    start(D) {
      const NX = 128, NY = 80, c = new Float32Array(NX * NY), on = new Uint8Array(NX * NY); let n = 0;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (this.inside(((i + 0.5) / NX * 2 - 1) * MGX, ((j + 0.5) / NY * 2 - 1) * MGY)) { on[j * NX + i] = 1; n++; }
      const noise = new Float32Array(4096); for (let i = 0; i < 4096; i++) noise[i] = Math.random();
      MG.g = {NX, NY, c, on, n, noise, from: mgRgb(D.from), to: mgRgb(D.to), flat: D.flat, runs: [], used: 0, thin: 1, dirty: true, t: 0, cup: 0};
      mgSay(MG.si ? 'Now the color. Same again, steady.' : 'Long steady passes, each half over the last. Keep it moving.');
    },
    step(dt, press) {
      const G = MG.g, {NX, NY, c, on} = G, [ax, ay] = mgToU(), x1 = clamp(ax, -MGX, MGX), y1 = clamp(ay, -MGY, MGY);
      for (const r of G.runs) if (r.l < r.to) r.l = Math.min(r.to, r.l + dt * 0.09);
      mgLoop('air', press && !G.done ? 0.2 : 0);
      if (G.done) { G.done -= dt; if (G.done <= 0) mgNextStage([Math.max(0.3, 1 - 0.12 * G.runs.length - 0.1 * G.cup)]); return; }
      const x0 = G.x ?? x1, y0 = G.y ?? y1; G.x = x1; G.y = y1; if (!press) return;
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.04)), put = 3.9 * dt / n, rx = 0.115, ry = 0.27;
      for (let s = 1; s <= n; s++) {   // (in small steps along the way, so a quick sweep leaves a stripe and not dots)
        const px = x0 + (x1 - x0) * s / n, py = y0 + (y1 - y0) * s / n, i0 = Math.max(0, Math.floor(((px - rx * 1.7) / MGX + 1) / 2 * NX)), i1 = Math.min(NX - 1, Math.ceil(((px + rx * 1.7) / MGX + 1) / 2 * NX)), j0 = Math.max(0, Math.floor(((py - ry * 1.5) / MGY + 1) / 2 * NY)), j1 = Math.min(NY - 1, Math.ceil(((py + ry * 1.5) / MGY + 1) / 2 * NY));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const k = j * NX + i; if (!on[k]) continue; const u = (((i + 0.5) / NX * 2 - 1) * MGX - px) / rx, v = (((j + 0.5) / NY * 2 - 1) * MGY - py) / ry;
          c[k] += put * Math.exp(-u * u) * Math.exp(-v * v * v * v);
          if (c[k] > this.RUN) { c[k] = this.RUN; const x = ((i + 0.5) / NX * 2 - 1) * MGX, y = ((j + 0.5) / NY * 2 - 1) * MGY;
            if (G.runs.length < 14 && !G.runs.some(r => Math.abs(r.x - x) < 0.13 && Math.abs(r.y - y) < 0.4)) { G.runs.push({x, y, l: 0.02, to: 0.14 + Math.random() * 0.2, w: 0.012 + Math.random() * 0.008}); mgSay('Too thick: it runs. Keep the gun moving.', true); } }
        }
      }
      G.used += dt; G.dirty = true; G.t += dt;
      if (G.used > 34) { G.used = 0; G.cup++; MG.waste += 6; mgSay('The cup ran dry. Another $6 of paint.', true); }
      if (G.t > 0.15) { G.t = 0; let m = 0; for (let k = 0; k < c.length; k++) if (on[k] && c[k] < this.THIN) m++; G.thin = m / G.n; if (G.thin < 0.012) { G.done = 0.9; mgSay('That is full coverage.'); } }
    },
    info() { return `${Math.round((1 - MG.g.thin) * 100)}% covered${MG.g.runs.length ? `  ·  ${MG.g.runs.length} run${MG.g.runs.length > 1 ? 's' : ''}` : ''}`; },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy;
      if (G.dirty) {
        G.dirty = false; const {NX, NY, c, on, noise, from, to} = G;
        mgPixels(G, 384, 240, (x, y, o) => {
          const v = mgBil(c, NX, NY, x, y), n = noise[(x * 384 | 0) * 37 + (y * 240 | 0) * 101 & 4095], a = clamp((v * 1.75 - n * 0.75) * 1.25, 0, 1), s = 0.8 + 0.3 * Math.exp(-Math.pow((y - 0.42) * 5, 2)) - 0.32 * Math.max(0, y - 0.5), wet = G.flat ? 0 : a * 60 * Math.exp(-Math.pow((y - 0.4) * 16, 2)) * clamp(v, 0, 1);
          for (let i = 0; i < 3; i++) o[i] = (from[i] * (1 - a) + to[i] * a) * s + wet;
        });
      }
      mgBack(g); g.fillStyle = 'rgba(210,215,220,0.10)'; for (let i = 0; i < 9; i++) g.fillRect(VW * i / 8 - 1, 0, 2, VH);   // the paint tent's plastic
      g.save(); g.beginPath(); g.roundRect(X - 1.4 * U, Y - 0.54 * U, 2.8 * U, 1.46 * U, U * 0.07); g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = U * 0.1; g.fillStyle = '#222'; g.fill(); g.shadowBlur = 0; g.clip(); mgField(g, G);
      for (const r of G.runs) { const x = X + r.x * U, y = Y + r.y * U, w = r.w * U; g.lineCap = 'round'; const c = G.to; g.strokeStyle = `rgba(${c.map(v => v * 0.55 | 0)},0.85)`; g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + r.l * U); g.stroke(); g.fillStyle = `rgb(${c.map(v => Math.min(255, v * 0.8 + 10) | 0)})`; g.beginPath(); g.arc(x, y + r.l * U, w * 1.25, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - w * 0.5, y + r.l * U - w * 0.6, w * 0.4, w * 0.6); g.lineCap = 'butt'; }
      g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = U * 0.012; g.beginPath(); g.moveTo(X - 1.4 * U, Y + 0.42 * U); g.lineTo(X + 1.4 * U, Y + 0.38 * U); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(X - 1.4 * U, Y + 0.435 * U); g.lineTo(X + 1.4 * U, Y + 0.395 * U); g.stroke();   // the door's crease
      g.restore();
      // the window under brown paper, its tape, and the handle's
      let q = g.createLinearGradient(0, Y - U, 0, Y - 0.54 * U); q.addColorStop(0, '#b2935f'); q.addColorStop(1, '#94784b'); g.fillStyle = q; g.beginPath(); g.moveTo(X - 0.95 * U, Y - 1.12 * U); g.lineTo(X + 1.2 * U, Y - 1.12 * U); g.lineTo(X + 1.36 * U, Y - 0.56 * U); g.lineTo(X - 1.34 * U, Y - 0.56 * U); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(70,50,25,0.35)'; g.lineWidth = 1.5; for (const [a, b] of [[-0.6, -0.3], [0.2, 0.35], [0.8, 0.7]]) { g.beginPath(); g.moveTo(X + a * U, Y - 1.1 * U); g.lineTo(X + b * U, Y - 0.6 * U); g.stroke(); }
      g.fillStyle = '#4f8fc0'; g.fillRect(X - 1.38 * U, Y - 0.6 * U, 2.76 * U, 0.075 * U); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(X - 1.38 * U, Y - 0.6 * U, 2.76 * U, 0.02 * U);
      g.fillStyle = '#4f8fc0'; g.beginPath(); g.roundRect(X + 0.78 * U, Y - 0.375 * U, 0.4 * U, 0.15 * U, U * 0.02); g.fill(); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(X + 0.95 * U, Y - 0.375 * U, 1.5, 0.15 * U);
      if (MG.end || G.done) return;
      // the gun, and its fan of mist
      const on = MG.was, x = MG.x, y = MG.y;
      if (on) { const c = G.to; for (let k = 0; k < 3; k++) { q = g.createRadialGradient(x, y, 0, x, y, U * 0.3); q.addColorStop(0, `rgba(${c},0.17)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.save(); g.translate(x, y); g.scale(0.55 + k * 0.12, 1.05); g.translate(-x, -y); g.beginPath(); g.arc(x, y, U * 0.3, 0, 7); g.fill(); g.restore(); } }
      else { g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.ellipse(x, y, U * 0.115, U * 0.27, 0, 0, 7); g.stroke(); g.setLineDash([]); }
      g.save(); g.translate(x + U * 0.2, y + U * 0.16); g.rotate(0.35); const m = mgSheen(g, U * 0.12, '#e4e6e9', '#7c8086');
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-U * 0.02, U * 0.03, U * 0.34, U * 0.12, U * 0.03); g.fill();
      g.fillStyle = m; g.beginPath(); g.roundRect(-U * 0.06, -U * 0.04, U * 0.34, U * 0.1, U * 0.03); g.fill(); g.beginPath(); g.roundRect(U * 0.15, U * 0.02, U * 0.1, U * 0.36, U * 0.03); g.fill(); g.fillStyle = '#3a3d41'; g.fillRect(-U * 0.1, -U * 0.025, U * 0.05, U * 0.07); g.fillStyle = '#b33a2e'; g.beginPath(); g.roundRect(U * 0.0, -U * 0.24, U * 0.15, U * 0.2, U * 0.025); g.fill(); g.fillStyle = '#c9ccd0'; g.beginPath(); g.moveTo(U * 0.11, U * 0.07); g.quadraticCurveTo(U * 0.03, U * (on ? 0.16 : 0.12), U * (on ? 0.12 : 0.07), U * 0.24); g.lineTo(U * 0.13, U * 0.07); g.fill();
      g.restore();
    }
  },

  // ---- A weld along a seam. d is the metal laid at each point: below LOW a gap, over HIGH too hot, past BURN a hole
  weld: {
    aim: 'move the torch', work: 'weld', btn: 'Hold to weld', key: 0.15, N: 64, LOW: 0.5, HIGH: 1.85, BURN: 2.5,
    good: 'An even bead, end to end.', fair: 'It will hold. A grinder hides the rest.', bad: 'Lumps and holes',
    start(D) {
      const P = [], pipe = D.look === 'pipe', f = Math.random() * 6; for (let i = 0; i < this.N; i++) { const t = i / (this.N - 1); P.push(pipe ? [0.2 * Math.sin(t * Math.PI), -0.66 + 1.32 * t] : [-1.15 + 2.3 * t, 0.07 * Math.sin(t * 5 + f) + 0.02 * Math.sin(t * 13)]); }
      let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      MG.g = {P, L, D, d: new Float32Array(this.N), hot: new Float32Array(this.N), sp: [], arc: 0, v: 0, tx: P[0][0], ty: P[0][1], look: D.look};
      MG.pic = null; mgSay(MG.si ? 'And the other side.' : 'Follow the seam at a steady pace. It should sizzle like bacon.');
    },
    near(x, y) { const P = MG.g.P; let b = 0, bd = 1e9; P.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < bd) { bd = e; b = i; } }); return [b, bd]; },
    step(dt, press) {
      const G = MG.g, N = this.N, [ax, ay] = mgToU(), quiet = () => { mgLoop('arc', 0); mgLoop('pop', 0); mgLoop('burn', 0); };
      for (let i = 0; i < N; i++) G.hot[i] = Math.max(0, G.hot[i] - dt * (0.35 + 0.35 * G.hot[i]));
      for (const s of G.sp) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 3 * dt; } G.sp = G.sp.filter(s => s.t > 0);
      if (G.done) { quiet(); G.arc = 0; G.done -= dt; if (G.done <= 0) { let m = 0, holes = 0; for (const d of G.d) { m += d > this.BURN ? 0 : d > this.HIGH ? 0.6 : 1; } holes = G.holes || 0; mgNextStage([m / N, holes ? Math.max(0, 0.6 - 0.2 * holes) : 1]); } return; }
      if (!press) { G.tx = ax; G.ty = ay; G.arc = 0; G.v = 0; quiet(); return; }
      // the torch follows the hand, smoothed, and is steadied a little onto the seam
      const [n0] = this.near(ax, ay), s0 = G.P[n0], pull = Math.hypot(ax - s0[0], ay - s0[1]) < 0.16 ? 0.6 : 0, gx = ax + (s0[0] - ax) * pull, gy = ay + (s0[1] - ay) * pull, k = 1 - Math.exp(-dt * 9), ox = G.tx, oy = G.ty;
      G.tx += (gx - G.tx) * k; G.ty += (gy - G.ty) * k; G.v += (Math.hypot(G.tx - ox, G.ty - oy) / Math.max(dt, 1e-3) - G.v) * (1 - Math.exp(-dt * 6));
      if (!G.arc) mgPlay('click', 0.12, 0, 1.6);
      G.arc = Math.min(1, (G.arc || 0.7) + dt * 9); const [i0, e] = this.near(G.tx, G.ty), on = e < 0.085; G.i = i0;
      if (on) for (let i = Math.max(0, i0 - 6); i <= Math.min(N - 1, i0 + 6); i++) {
        const u = (G.P[i][0] - G.tx) ** 2 + (G.P[i][1] - G.ty) ** 2, w = Math.exp(-u / 0.0034), was = G.d[i]; G.d[i] = Math.min(3, was + w * dt * 3.0 * G.arc); G.hot[i] = Math.max(G.hot[i], w * 1.1);
        if (was <= this.BURN && G.d[i] > this.BURN) { if (!(G.holeAt >= 0 && Math.abs(G.holeAt - i) < 8)) { G.holes = (G.holes || 0) + 1; G.holeAt = i; MG.waste += 3; mgPlay('crack', 0.25, 0, 1.5); } mgSay('Burned through. Keep it moving.', true); }
      }
      else if (!(MG.sayT > 0)) mgSay('Stay on the seam.', true);
      const d = G.d[i0], heat = on ? clamp((d - 1.35) / 0.8, 0, 1) : 0, fast = on ? clamp((G.v / 0.33 - 1.5) / 1.1, 0, 1) : 0.8;
      mgLoop('arc', 0.3 * (1 - heat * 0.75) * (1 - fast * 0.8)); mgLoop('pop', 0.34 * fast); mgLoop('burn', 0.3 * heat);
      if (Math.random() < dt * (14 + 45 * fast)) { const a = -Math.random() * Math.PI, v = 0.5 + Math.random() * 1.2; G.sp.push({x: G.tx, y: G.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.2 + Math.random() * 0.45}); }
      let gaps = 0; for (const q of G.d) if (q < this.LOW) gaps++;
      if (gaps < 2) { G.done = 1.3; mgSay('Joined all the way.'); }
      else if (i0 > N - 3 && G.arc === 1 && !(MG.sayT > 0) && G.d[N - 1] >= this.LOW) mgSay('Go back over the gaps.');
    },
    info() { let n = 0; for (const d of MG.g.d) if (d >= this.LOW) n++; return `${Math.round(n / this.N * 100)}% joined`; },
    still(g) {   // the metal: a patch in a rusty panel, a new quarter in the car's color, or two pipes
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy, r = seeded(31 + MG.si); mgBack(g);
      const line = () => { g.beginPath(); g.moveTo(X + (G.P[0][0] - 1) * U, Y + G.P[0][1] * U); for (const p of G.P) g.lineTo(X + p[0] * U, Y + p[1] * U); g.lineTo(X + (G.P[G.P.length - 1][0] + 1) * U, Y + G.P[G.P.length - 1][1] * U); };
      if (G.look === 'pipe') {
        for (const s of [-1, 1]) { const h = s < 0 ? 0.68 : 0.62, q = g.createLinearGradient(0, Y - h * U, 0, Y + h * U); (s < 0 ? [[0, '#3a3c40'], [0.25, '#c4c8cc'], [0.4, '#8f9398'], [0.8, '#4a4d52'], [1, '#1d1f22']] : [[0, '#33302d'], [0.25, '#a79a8d'], [0.4, '#7b7067'], [0.8, '#443d37'], [1, '#1b1816']]).forEach(([t, c]) => q.addColorStop(t, c));
          g.save(); g.beginPath(); if (s < 0) { g.moveTo(0, Y - h * U); g.lineTo(X, Y - h * U); g.quadraticCurveTo(X + 0.4 * U, Y, X, Y + h * U); g.lineTo(0, Y + h * U); } else { g.rect(X, Y - h * U, VW, h * 2 * U); } g.clip(); g.fillStyle = q; g.fillRect(0, Y - U, VW, U * 2); g.restore(); if (s < 0) G.under = 1; }
        // (the near pipe over the far one)
        const h = 0.68, q = g.createLinearGradient(0, Y - h * U, 0, Y + h * U); [[0, '#3a3c40'], [0.25, '#c4c8cc'], [0.4, '#8f9398'], [0.8, '#4a4d52'], [1, '#1d1f22']].forEach(([t, c]) => q.addColorStop(t, c)); g.fillStyle = q; g.beginPath(); g.moveTo(0, Y - h * U); g.lineTo(X, Y - h * U); g.quadraticCurveTo(X + 0.4 * U, Y, X, Y + h * U); g.lineTo(0, Y + h * U); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.8)'; g.lineWidth = U * 0.02; g.beginPath(); g.moveTo(X, Y - h * U); g.quadraticCurveTo(X + 0.4 * U, Y, X, Y + h * U); g.stroke();
        for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,82,40,${r() * 0.2})`; g.beginPath(); g.ellipse(X + (0.35 + r() * 1.6) * U, Y + (r() - 0.5) * 1.1 * U, r() * 0.09 * U, r() * 0.03 * U, 0, 0, 7); g.fill(); }
      } else {
        const c = mgRgb(mgCarCol()); g.fillStyle = `rgb(${c.map(v => v * 0.62 | 0)})`; g.fillRect(0, 0, VW, VH); let q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, 'rgba(255,255,255,0.15)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,0.4)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
        g.fillStyle = '#85888d'; g.save(); line(); g.lineTo(VW + U, Y - 0.42 * U); g.lineTo(-U, Y - 0.42 * U); g.closePath(); g.fill(); g.restore();   // ground back to bare metal above the seam
        for (let i = 0; i < 260; i++) { const y = Y - r() * 0.42 * U; g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'; g.lineWidth = 1; const x = r() * VW; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (0.1 + r() * 0.25) * U, y - 0.05 * U); g.stroke(); }
        if (G.look === 'rust') for (let i = 0; i < 240; i++) { const x = r() * VW, y = Y - (0.3 + Math.pow(r(), 1.6) * 0.5) * U, s = r() * 0.06 * U; g.fillStyle = `rgba(${120 + r() * 60 | 0},${55 + r() * 35 | 0},${20 + r() * 15 | 0},${0.25 + r() * 0.4})`; g.beginPath(); g.ellipse(x, y, s * 1.4, s, r() * 3, 0, 7); g.fill(); }
        line(); g.lineTo(X + 2.4 * U, Y + 2 * U); g.lineTo(X - 2.4 * U, Y + 2 * U); g.closePath(); q = g.createLinearGradient(0, Y - 0.1 * U, 0, Y + U); q.addColorStop(0, '#b4b8bd'); q.addColorStop(1, '#74787e'); g.fillStyle = q; g.fill();   // the new steel
        g.save(); g.clip(); for (let i = 0; i < 180; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * VW, Y + r() * U * 1.2, r() * U * 0.8, 1); } g.restore();
      }
      g.lineJoin = 'round'; if (G.look !== 'pipe') { line(); g.strokeStyle = '#0c0d0e'; g.lineWidth = U * 0.026; g.stroke(); g.save(); g.translate(0, U * 0.017); line(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
      mgGrain(g);
    },
    draw(g) {
      const G = MG.g, U = MG.U, X = MG.cx, Y = MG.cy, key = MG.si + '|' + VW + '|' + VH + '|' + DPR + G.look;
      if (!MG.pic || MG.picKey !== key) { const c = document.createElement('canvas'); c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR); const q = c.getContext('2d'); q.setTransform(DPR, 0, 0, DPR, 0, 0); this.still(q); MG.pic = c; MG.picKey = key; }
      g.drawImage(MG.pic, 0, 0, VW, VH);
      // the bead: a stack of ripples, blue and straw at the edges where it was hot
      for (let i = 0; i < this.N; i++) { const d = G.d[i]; if (d < 0.12) continue; const p = G.P[i], w = U * 0.05 * Math.sqrt(Math.min(d, 2.2)); g.fillStyle = `rgba(${d > this.HIGH ? '70,62,110' : '92,84,96'},0.28)`; g.beginPath(); g.arc(X + p[0] * U, Y + p[1] * U, w * 1.75, 0, 7); g.fill(); }
      for (let i = 0; i < this.N; i++) {
        const d = G.d[i]; if (d < 0.12) continue; const p = G.P[i], a = G.P[Math.min(this.N - 1, i + 1)], b = G.P[Math.max(0, i - 1)], x = X + p[0] * U, y = Y + p[1] * U, w = U * 0.05 * Math.sqrt(Math.min(d, 2.2)), h = G.hot[i];
        g.save(); g.translate(x, y); g.rotate(Math.atan2(a[1] - b[1], a[0] - b[0]));
        if (d > this.BURN) { g.fillStyle = '#050505'; g.beginPath(); g.arc(0, 0, w * 0.9, 0, 7); g.fill(); g.strokeStyle = '#5b4a42'; g.lineWidth = 2; g.stroke(); }
        else { const q = g.createLinearGradient(0, -w, 0, w); q.addColorStop(0, '#d5d8db'); q.addColorStop(0.45, '#8d9197'); q.addColorStop(1, '#3c3f44'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, w * 0.62, w, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,20,24,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(-w * 0.12, 0, w * 0.6, w * 0.95, 0, -1.4, 1.4); g.stroke(); }
        if (h > 0.03) { g.fillStyle = h > 0.7 ? `rgba(255,236,170,${h * 0.95})` : `rgba(255,${60 + h * 190 | 0},${h * 60 | 0},${Math.min(0.9, h * 1.4)})`; g.beginPath(); g.ellipse(0, 0, w * 0.62, w, 0, 0, 7); g.fill(); }
        g.restore();
      }
      if (MG.end || G.done) return;
      const tx = X + G.tx * U, ty = Y + G.ty * U;
      if (G.arc) {   // behind the helmet's glass: all dark but what the arc lights
        let q = g.createRadialGradient(tx, ty, U * 0.03, tx, ty, U * 0.85); q.addColorStop(0, 'rgba(6,20,10,0)'); q.addColorStop(0.3, 'rgba(6,18,10,0.5)'); q.addColorStop(1, 'rgba(3,9,5,0.93)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
        const f = 0.8 + Math.random() * 0.35; g.save(); g.globalCompositeOperation = 'lighter'; q = g.createRadialGradient(tx, ty, 0, tx, ty, U * 0.3 * f); q.addColorStop(0, 'rgba(235,255,240,1)'); q.addColorStop(0.1, 'rgba(190,255,205,0.85)'); q.addColorStop(0.35, 'rgba(70,170,95,0.28)'); q.addColorStop(1, 'rgba(20,80,40,0)'); g.fillStyle = q; g.beginPath(); g.arc(tx, ty, U * 0.3 * f, 0, 7); g.fill(); g.restore();
        g.strokeStyle = 'rgba(180,255,190,0.35)'; g.lineWidth = 2; g.setLineDash([5, 7]); g.beginPath(); for (let i = Math.max(0, G.i - 14); i < Math.min(this.N, G.i + 15); i++) if (G.d[i] < this.LOW) g.lineTo(X + G.P[i][0] * U, Y + G.P[i][1] * U); else { g.stroke(); g.beginPath(); } g.stroke(); g.setLineDash([]);
      } else {   // what is still open, and where the torch would start
        g.strokeStyle = `rgba(224,183,42,${0.5 + 0.3 * Math.sin(MG.t * 5)})`; g.lineWidth = 3; g.setLineDash([9, 7]); g.beginPath(); for (let i = 0; i < this.N; i++) if (G.d[i] < this.LOW) g.lineTo(X + G.P[i][0] * U, Y + G.P[i][1] * U); else { g.stroke(); g.beginPath(); } g.stroke(); g.setLineDash([]);
      }
      g.fillStyle = '#ffd890'; for (const s of G.sp) { g.globalAlpha = Math.min(1, s.t * 5); g.fillRect(X + s.x * U, Y + s.y * U, 2.5, 2.5); } g.globalAlpha = 1;
      // the torch: a copper nozzle on a bent neck, from the lower right
      g.save(); g.globalAlpha = G.arc ? 0.55 : 1; g.translate(tx, ty); g.lineCap = 'round'; const neck = (c, w) => { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); g.moveTo(U * 0.1, U * 0.12); g.quadraticCurveTo(U * 0.22, U * 0.27, U * 0.5, U * 0.32); g.stroke(); }; neck('#1c1d1f', 0.075); neck('#4b4e53', 0.045); g.strokeStyle = '#17181a'; g.lineWidth = U * 0.12; g.beginPath(); g.moveTo(U * 0.52, U * 0.325); g.lineTo(U * 0.95, U * 0.44); g.stroke(); g.lineCap = 'butt'; g.strokeStyle = '#b8794a'; g.lineWidth = U * 0.085; g.beginPath(); g.moveTo(U * 0.035, U * 0.045); g.lineTo(U * 0.12, U * 0.145); g.stroke(); g.strokeStyle = 'rgba(255,225,190,0.6)'; g.lineWidth = U * 0.015; g.beginPath(); g.moveTo(U * 0.05, U * 0.035); g.lineTo(U * 0.135, U * 0.13); g.stroke(); g.strokeStyle = '#d9dcdf'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(U * 0.04, U * 0.05); g.stroke(); g.restore();
    }
  }
};
