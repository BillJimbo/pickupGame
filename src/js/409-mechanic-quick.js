/* ---------- Mechanic games: the short ones ---------- */
// The user: "add minigames for all jobs, even if theyre super short ones". Five small games for the jobs that were only
// holding E, a few seconds each, made as those in 409-mechanic-body.js are (its head says how):
//   pour    a jug over a funnel, stopped between the lines: oil, coolant, gas, feed
//   link    leads or hoses dragged onto the ends they belong to: battery, starter, fuel pump, lamps, cooling, nitrous
//   press   hold on each spot and let go at the mark: a nail pulled and a plug pushed in, trim clips, a horse's shoe
//   tune    keep the needle in the green: engine and motor tuning
//   smooth  sweep over every spot: window film, a window's seal, a horse's coat
// mqStages(W, ...) says which job has which, and every job has one: anything new gets four bolts. On a phone these can be
// worked with one finger on the picture (tap), as well as with the button.
const MQ_LIQ = {oil: ['#c98a22', '#6e430c'], coolant: ['#4fc46c', '#1c6b35'], fuel: ['#ecd28a', '#a98432'], brake: ['#e6c766', '#8f6a1c'], feed: ['#d9b45a', '#8a6420']};
const mqScore = (bad, a, b) => bad <= a ? 1 : bad <= b ? 0.75 : 0.4;
// Drawing in units of U from the middle, over the dim garage
function mqKit(g) {
  const U = MG.U; mgBack(g); g.translate(MG.cx, MG.cy); g.lineCap = 'butt'; g.lineJoin = 'round';
  const lin = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0 * U, y0 * U, x1 * U, y1 * U); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
  const poly = (p, f) => { g.fillStyle = f; g.beginPath(); for (const [x, y] of p) g.lineTo(x * U, y * U); g.closePath(); g.fill(); };
  return {U, lin, poly,
    rr: (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * U, y * U, w * U, h * U, r * U); g.fill(); },
    disc: (x, y, r, f) => mgDisc(g, x * U, y * U, r * U, f), ring: (x, y, r, w, c) => mgEdge(g, x * U, y * U, r * U, w * U, c),
    // a cable or a hose, [x0, y0, bend x, bend y, x1, y1]
    hose: (p, w, c) => { g.lineCap = 'round'; for (const [cc, k, o] of [['rgba(0,0,0,0.45)', 1.2, 0.02], ['#0b0c0d', 1.25, 0], [c, 1, 0], ['rgba(255,255,255,0.25)', 0.22, -0.22 * w]]) { g.strokeStyle = cc; g.lineWidth = w * k * U; g.beginPath(); g.moveTo(p[0] * U, (p[1] + o) * U); g.quadraticCurveTo(p[2] * U, (p[3] + o) * U, p[4] * U, (p[5] + o) * U); g.stroke(); } g.lineCap = 'butt'; },
    text: (t, x, y, s, c, al = 'center') => { g.font = `600 ${Math.round(Math.max(13, s * U))}px "Barlow Condensed", system-ui, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x * U, y * U); },
    // how far a hold has gone, round a spot: v 0 to 2, the green from 1 to good
    dial: (x, y, r, v, good, fair) => {
      const a0 = -Math.PI * 0.75, k = Math.PI * 0.75, arc = (a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); g.arc(x * U, y * U, r * U, a0 + a * k, a0 + b * k); g.stroke(); };
      arc(0, 2, 'rgba(10,12,14,0.75)', 0.045); arc(1, good, 'rgba(159,208,138,0.6)', 0.03); arc(0, Math.min(2, v), v > fair ? '#e2552f' : v > good ? '#e0a02a' : v >= 1 ? '#9fd08a' : '#e8e6e0', 0.03);
    }};
}
// Under the hood: the car's own color round a dark bay
function mqBay(K) {
  const c = mgRgb(mgCarCol()), col = k => `rgb(${c.map(v => v * k | 0)})`, {rr, lin} = K;
  rr(-1.75, -0.98, 3.5, 2.1, 0.14, col(0.5)); rr(-1.7, -0.95, 3.4, 2.02, 0.12, lin(-1.7, -0.95, 1.2, 1, col(1), col(0.55)));
  rr(-1.55, -0.82, 3.1, 1.75, 0.08, '#0b0c0d'); rr(-1.51, -0.79, 3.02, 1.68, 0.07, lin(-1.5, -0.8, 1, 0.9, '#303336', '#141517'));
}
const mqEnd = (G, dt, q) => { G.done -= dt; if (G.done <= 0) mgNextStage(q); };

const MG_QUICK = {
  // ---- What is poured goes on running down for a moment after the jug is tipped back, so stop a little early
  pour: {
    tap: true, aim: 'hold it over the funnel', work: 'pour', btn: 'Hold to pour', key: 0.6,
    good: 'Right on the line, and not a drop spilled.', fair: 'Near enough to the line.', bad: 'More on the floor than it needed',
    start(D) {
      const gas = D.look === 'fuel';
      MG.g = {look: D.look, fx: (Math.random() < 0.5 ? -1 : 1) * (0.15 + Math.random() * 0.4), lvl: gas ? clamp(tankLeft(MG.W.car) / tankFor(rosterOf(MG.W.car).body), 0.06, 0.6) : 0.1, lo: gas ? 0.86 : 0.78, hi: gas ? 1 : 0.94, flow: 0, pipe: 0, spill: 0, tick: 0};
      MG.x = MG.cx + (MG.g.fx > 0 ? -0.6 : 0.6) * MG.U; MG.y = MG.cy - 0.35 * MG.U;
      mgSay('Stop between the lines: it runs on a little.');
    },
    tip() { const [x, y] = mgToU(); return [clamp(x, -1.2, 0.95), clamp(y, -0.55, 0.02)]; },
    step(dt, press) {
      const G = MG.g; if (G.done) return mqEnd(G, dt, [Math.min(G.lvl <= G.hi + 0.005 ? 1 : G.lvl <= G.hi + 0.07 ? 0.75 : 0.4, mqScore(G.spill, 0.25, 0.9))]);
      const over = Math.abs(this.tip()[0] - G.fx) < 0.19; G.over = over;
      G.flow += ((press ? 1 : 0) - G.flow) * (1 - Math.exp(-dt * (press ? 4 : 10))); if (!press && G.flow < 0.03) G.flow = 0;
      const f = G.flow * dt;
      if (f && over) G.pipe += f * 0.4;
      if (f && !over) { G.spill += f; if (!G.told) { G.told = 1; mgSay('Not on the floor! Over the funnel.', true); } if (G.spill > 0.9 && !G.paid) { G.paid = 1; MG.waste += 3; } }
      const d = Math.min(G.pipe, G.pipe * dt * 3.4 + dt * 0.01); G.pipe -= d; G.lvl += d;
      mgLoop('burn', G.flow * 0.05); G.tick -= dt * G.flow; if (G.tick < 0) { mgPlay('panel', 0.045, 0, 0.42 + Math.random() * 0.12); G.tick = 0.17 + Math.random() * 0.12; }   // (the jug gulping air)
      if (G.lvl > 1.12) { G.done = 0.6; mgSay('Over the top.', true); }
      else if (!press && !G.flow && !G.pipe) {
        if (G.lvl >= G.lo) { G.done = 0.45; MG.sayBad = false; if (G.lvl <= G.hi + 0.005) mgSay('That is the line.'); else mgSay('A bit too much.', true); }
        else if (G.was) mgSay('Not up to the line yet: a little more.');
      }
      G.was = press;
    },
    info() { const G = MG.g; return G.lvl < G.lo ? 'below the line' : G.lvl <= G.hi + 0.005 ? 'on the line' : 'too much'; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, lin, poly, disc, text, U} = K, [c, dk] = MQ_LIQ[G.look], [x, y] = this.tip(), fx = G.fx, fy = 0.42;
      if (G.look === 'feed') { rr(-1.7, 0.5, 3.4, 0.7, 0.04, lin(0, 0.5, 0, 1.1, '#7a5530', '#3c2817')); for (let i = 0; i < 9; i++) rr(-1.7 + i * 0.4, 0.5, 0.012, 0.7, 0, 'rgba(0,0,0,0.35)'); }
      else if (G.look === 'fuel') { const q = mgRgb(mgCarCol()), k = v => `rgb(${q.map(n => n * v | 0)})`; rr(-1.75, 0.3, 3.5, 0.9, 0.1, lin(0, 0.3, 0, 1.1, k(1), k(0.45))); rr(fx - 0.27, 0.52, 0.54, 0.4, 0.06, 'rgba(0,0,0,0.45)'); }
      else { mqBay(K); rr(-1.35, 0.5, 2.5, 0.34, 0.06, lin(0, 0.5, 0, 0.85, G.look === 'oil' ? '#b5372f' : '#8f9399', G.look === 'oil' ? '#611a16' : '#3c3f44')); for (let i = 0; i < 6; i++) rr(-1.22 + i * 0.41, 0.57, 0.27, 0.025, 0.01, 'rgba(255,255,255,0.18)'); }
      // what was spilled
      if (G.spill > 0.05) { const r = seeded(4); g.globalAlpha = 0.8; for (let i = 0; i < Math.min(14, G.spill * 16); i++) disc(fx + (r() - 0.5) * 1.5, 0.62 + r() * 0.3, 0.02 + r() * 0.05, i % 3 ? c : dk); g.globalAlpha = 1; }
      // the stream, and the funnel round it
      const to = G.over ? fy - 0.05 : 0.95; if (G.flow > 0.03) { const w = 0.02 + 0.045 * G.flow, wv = Math.sin(MG.t * 23) * 0.006; poly([[x - w * 0.6, y], [x + w * 0.6, y], [x + w * 0.45 + wv, to], [x - w * 0.45 + wv, to]], c); poly([[x - w * 0.1, y], [x + w * 0.25, y], [x + w * 0.2 + wv, to], [x + wv, to]], 'rgba(255,255,255,0.35)'); }
      disc(fx, 0.62, 0.13, '#0c0d0e'); poly([[fx - 0.27, fy - 0.13], [fx + 0.27, fy - 0.13], [fx + 0.06, fy + 0.13], [fx + 0.05, fy + 0.24], [fx - 0.05, fy + 0.24], [fx - 0.06, fy + 0.13]], lin(fx - 0.27, 0, fx + 0.27, 0, '#8e2a22', '#e0584a', '#7a211b'));
      g.fillStyle = '#3a100d'; g.beginPath(); g.ellipse(fx * U, (fy - 0.13) * U, 0.27 * U, 0.05 * U, 0, 0, 7); g.fill(); if (G.pipe > 0.005) { g.fillStyle = c; g.beginPath(); g.ellipse(fx * U, (fy - 0.12) * U, 0.2 * U, 0.035 * U, 0, 0, 7); g.fill(); }
      // the jug: it tips as it pours, its spout where you aim
      g.save(); g.translate(x * U, y * U); g.rotate(-0.25 - 0.5 * G.flow); const body = G.look === 'fuel' ? ['#d8362b', '#7c1812'] : G.look === 'feed' ? ['#b9b2a2', '#6c675b'] : G.look === 'coolant' ? ['#e8e4d6', '#9a978c'] : ['#3b4a5c', '#171d26'];
      poly([[0, -0.03], [0.22, -0.16], [0.28, -0.05], [0.03, 0.05]], body[1]); rr(0.18, -0.5, 0.62, 0.66, 0.07, lin(0.18, -0.5, 0.8, 0.1, body[0], body[1])); rr(0.42, -0.6, 0.3, 0.16, 0.05, body[1]); rr(0.48, -0.55, 0.18, 0.07, 0.03, '#17181a'); rr(0.27, -0.33, 0.44, 0.3, 0.03, 'rgba(255,255,255,0.85)');
      text(G.look === 'fuel' ? 'GAS' : G.look === 'oil' ? '5W-30' : G.look === 'feed' ? 'OATS' : G.look === 'brake' ? 'DOT 4' : 'COOLANT', 0.49, -0.18, G.look === 'coolant' ? 0.1 : 0.13, '#22252a'); g.restore();
      // the sight glass, with its two lines
      const h = 1.15, yb = 0.62, Y = v => yb - v / 1.12 * h; rr(1.13, yb - h - 0.05, 0.3, h + 0.1, 0.06, 'rgba(10,12,14,0.85)'); rr(1.18, yb - h, 0.2, h, 0.03, '#23272b'); rr(1.18, Y(G.hi), 0.2, Y(G.lo) - Y(G.hi), 0, 'rgba(159,208,138,0.38)');
      const l = Math.min(1.12, G.lvl); rr(1.18, Y(l), 0.2, yb - Y(l), 0.02, lin(1.18, 0, 1.38, 0, dk, c, dk)); for (const v of [G.lo, G.hi]) rr(1.13, Y(v) - 0.008, 0.3, 0.016, 0, '#9fd08a'); rr(1.21, yb - h, 0.03, h, 0.01, 'rgba(255,255,255,0.22)'); text('FULL', 1.28, Y(G.hi) - 0.075 < yb - h - 0.02 ? yb + 0.13 : Y(G.hi) - 0.075, 0.09, '#d8d5ce');
    }
  },

  // ---- Each loose end on its own terminal: hold it, carry it over, let go. D.first: the first lead has to go on first
  link: {
    tap: true, aim: 'pick an end, carry it over', work: 'hold on to it, let go to connect', btn: 'Hold to carry', key: 0.75,
    good: 'Everything where it belongs.', fair: 'Connected, after a spark.', bad: 'Connected, after some guessing',
    start(D) {
      const n = D.leads.length, mix = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, row = i => (i - (n - 1) / 2) * Math.min(0.55, 1.15 / n), a = mix(D.leads.map((_, i) => i)), b = mix(D.leads.map((_, i) => i));
      const bat = D.look === 'battery', s = Math.random() < 0.5 ? -1 : 1;
      MG.g = {D, h: -1, wrong: 0, E: D.leads.map((L, i) => ({L, on: false, root: bat ? [i ? 1.75 * s : -1.75 * s, 0.5] : [-1.75, row(a[i])], home: bat ? [i ? 0.95 * s : -0.95 * s, 0.62] : [-0.72, row(a[i])], to: bat ? [i ? 0.42 : -0.42, -0.12] : [0.72, row(b[i])]}))};
      for (const e of MG.g.E) e.at = e.home.slice();
      mgSay(D.say || (D.look === 'hose' ? 'Each hose on the fitting with its color.' : 'Each wire on the terminal with its color.'));
    },
    near(k, [x, y], r) { let b = -1, bd = r; MG.g.E.forEach((e, i) => { if (e.on) return; const d = Math.hypot(e[k][0] - x, e[k][1] - y); if (d < bd) { bd = d; b = i; } }); return b; },
    step(dt, press, fresh) {
      const G = MG.g, p = mgToU(); if (G.done) return mqEnd(G, dt, [mqScore(G.wrong, 0, 1)]);
      if (G.h < 0) { G.hot = this.near('at', p, 0.42); if (press && fresh && G.hot >= 0) { G.h = G.hot; mgPlay('pawl', 0.25); } }
      const e = G.E[G.h];
      if (e && press) { const k = 1 - Math.exp(-dt * 22); e.at[0] += (clamp(p[0], -1.5, 1.5) - e.at[0]) * k; e.at[1] += (clamp(p[1], -0.95, 0.95) - e.at[1]) * k; }
      else if (e) {
        const t = this.near('to', p, 0.24), bad = say => { G.wrong++; mgPlay('crack', 0.25); padBuzz(0.6, 0.6, 80); G.spark = {x: G.E[t].to[0], y: G.E[t].to[1], t: 0.35}; if (G.wrong === 2) MG.waste += 3; mgSay(say, true); };
        if (t === G.h && G.D.first && t && !G.E[0].on) bad(G.D.first);
        else if (t === G.h) { e.on = true; e.at = e.to.slice(); mgPlay('seat', 0.45); mgPlay('click', 0.18, 0.05); padBuzz(0.3, 0.6, 40); MG.sayBad = false; if (G.E.every(q => q.on)) { G.done = 0.5; mgSay('All connected.'); } }
        else if (t >= 0) bad(`That is the wrong one: ${e.L.n} does not go there.`);
        G.h = -1;
      }
      for (const [i, q] of G.E.entries()) if (!q.on && i !== G.h) { const k = 1 - Math.exp(-dt * 9); q.at[0] += (q.home[0] - q.at[0]) * k; q.at[1] += (q.home[1] - q.at[1]) * k; }
      if (G.spark && (G.spark.t -= dt) <= 0) G.spark = null;
    },
    info() { const E = MG.g.E; return `${E.filter(e => e.on).length} of ${E.length} connected`; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, lin, disc, ring, hose, text, U} = K, look = G.D.look, fat = look === 'hose' ? 0.1 : look === 'battery' ? 0.075 : 0.04; mqBay(K);
      if (look === 'battery') {
        rr(-0.85, -0.33, 1.76, 1.0, 0.05, 'rgba(0,0,0,0.6)'); rr(-0.88, -0.38, 1.76, 1.0, 0.05, lin(0, -0.38, 0, 0.62, '#474b51', '#17181a')); rr(-0.8, 0.12, 1.6, 0.36, 0.03, '#c9b23a'); text('12 V', 0, 0.3, 0.2, '#22200f');
        for (const e of G.E) { const [x, y] = e.to; disc(x + 0.01, y + 0.02, 0.115, 'rgba(0,0,0,0.5)'); disc(x, y, 0.11, '#5a5d62'); disc(x, y, 0.075, '#c6c9cd'); text(e.L.s, x + (x < 0 ? -0.22 : 0.22), y, 0.22, e.L.c === '#26282b' ? '#d8d5ce' : e.L.c); }
      } else {
        const w = look === 'hose' ? 0.34 : 0.3; rr(0.55, -0.72, 0.75, 1.5, 0.08, 'rgba(0,0,0,0.5)'); rr(0.52, -0.75, 0.75, 1.5, 0.08, lin(0.52, -0.75, 1.2, 0.7, '#a4a8ae', '#4c5056'));
        for (const e of G.E) { const [x, y] = e.to; if (look === 'hose') { rr(x - w * 0.55, y - 0.055, w * 0.7, 0.11, 0.03, lin(0, y - 0.055, 0, y + 0.055, '#e4e6e8', '#74787d')); rr(x - w * 0.38, y - 0.07, 0.035, 0.14, 0.01, '#c9ccd0'); } else { rr(x - 0.14, y - 0.1, 0.28, 0.2, 0.04, '#17181a'); disc(x, y, 0.055, '#c6a24a'); } ring(x, y, 0.125, 0.026, e.L.c === '#26282b' ? '#8d9196' : e.L.c); text(e.L.t || e.L.n, x + 0.2, y + 0.002, 0.11, '#0c0d0f', 'left'); }
      }
      G.E.forEach((e, i) => {
        const [x, y] = e.at, hot = !e.on && (G.h === i || G.h < 0 && G.hot === i); hose([e.root[0], e.root[1], (e.root[0] + x) / 2, Math.max(e.root[1], y) + (e.on ? 0.12 : 0.22), x, y], fat, e.L.c);
        if (look === 'battery') { disc(x, y, 0.12, '#8d9298'); ring(x, y, 0.09, 0.04, '#54585d'); } else if (look === 'hose') { rr(x - 0.05, y - 0.07, 0.1, 0.14, 0.02, '#1c1e20'); rr(x - 0.03, y - 0.078, 0.028, 0.156, 0.01, '#d5d8db'); } else { rr(x - 0.06, y - 0.045, 0.14, 0.09, 0.02, e.L.c); rr(x + 0.07, y - 0.02, 0.05, 0.04, 0.01, '#d8b85a'); }
        if (hot) ring(x, y, 0.17, 0.014, '#ffffff'); if (!e.on && G.h !== i) text(e.L.n, x + (x < 0.3 ? 0.2 : -0.2), y - 0.11, 0.09, '#e8e6e0', x < 0.3 ? 'left' : 'right');
      });
      if (G.h >= 0) { const [x, y] = G.E[G.h].to; g.setLineDash([U * 0.04, U * 0.03]); ring(x, y, look === 'battery' ? 0.2 : 0.165, 0.012, '#e0b72a'); g.setLineDash([]); }
      if (G.spark) { const r = seeded(Math.floor(MG.t * 30)); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = r() * 6.3, d = (0.08 + r() * 0.25) * U; g.beginPath(); g.moveTo(G.spark.x * U, G.spark.y * U); g.lineTo(G.spark.x * U + Math.cos(a) * d, G.spark.y * U + Math.sin(a) * d); g.stroke(); } }
      if (G.h < 0) { const [x, y] = mgToU(); disc(x, y, 0.02, '#ffffff'); ring(x, y, 0.035, 0.01, 'rgba(0,0,0,0.6)'); }
    }
  },

  // ---- Hold on a spot till the dial is in the green, then let go
  press: {
    tap: true, aim: 'pick a spot', work: 'let go in the green', btn: 'Hold, let go in the green', key: 0.9, GOOD: 1.36, FAIR: 1.7,
    good: 'Neat, quick work.', fair: 'It will do.', bad: 'A bit heavy-handed',
    start(D) {
      const W = MG.W; if (D.look === 'nail' || !W.spot) W.spot = [(Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 0.9];
      const at = D.look === 'nail' || D.look === 'plug' ? [W.spot] : D.look === 'shoe' ? [[-0.5, -0.05], [-0.36, 0.38], [0.36, 0.38], [0.5, -0.05]] : [[-1.05, -0.5], [0, -0.56], [1.05, -0.5], [-0.85, 0.5], [0.85, 0.5]].slice(0, mgShort('press') ? 3 : 5);
      MG.g = {D, B: at.map(([x, y]) => ({x, y, d: 0, q: 0})), a: -1, hot: 0, rate: 0};
      mgSay(D.say || 'Hold on each one, and let go in the green.');
    },
    step(dt, press, fresh) {
      const G = MG.g, [x, y] = mgToU(); if (G.done) return mqEnd(G, dt, G.B.map(b => b.q));
      if (G.a < 0) {
        let bd = 1e9; G.B.forEach((b, i) => { const d = Math.hypot(b.x - x, b.y - y); if (!b.q && d < bd) { bd = d; G.hot = i; } });
        if (press && fresh && bd < 0.5) { G.a = G.hot; G.rate = 1.05 + Math.random() * 0.35; G.tick = 0; mgPlay('seat', 0.2); }
        return;
      }
      const b = G.B[G.a], end = q => { b.q = q; G.a = -1; if (q === 1) MG.sayBad = false; mgPlay(q < 0.5 ? 'crack' : 'dolly', 0.35); padBuzz(0.5, 0.5, 50); if (q < 0.5) { MG.waste += 3; mgSay(G.D.over || 'Too far.', true); } if (G.B.every(k => k.q)) G.done = 0.45; };
      if (press) {
        const was = b.d; b.d += G.rate * dt; G.tick -= dt; if (G.tick < 0) { mgCreak(clamp(b.d * 0.6, 0.1, 1)); G.tick = 0.16; }
        if (was < 1 && b.d >= 1) mgPlay('click', 0.35); if (b.d >= 2) end(0.3);
      } else if (b.d >= 1) end(b.d <= this.GOOD ? 1 : b.d <= this.FAIR ? 0.75 : 0.45);
      else { b.d *= 0.8; G.a = -1; mgSay('Not there yet: hold until the green.'); }
    },
    info() { const B = MG.g.B; return B.length > 1 ? `${B.filter(b => b.q).length} of ${B.length}` : MG.g.done ? 'done' : 'one to do'; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, lin, poly, disc, ring, U} = K, look = G.D.look, [ax, ay] = mgToU();
      if (look === 'nail' || look === 'plug') {   // the tread, close up
        rr(-1.75, -0.98, 3.5, 1.96, 0.1, lin(0, -1, 0, 1, '#0d0e0f', '#34363a', '#2c2e31', '#0a0b0c'));
        for (let i = -5; i < 6; i++) for (const s of [-1, 1]) poly([[i * 0.36 - 0.13, s * 0.86], [i * 0.36 + 0.14, s * 0.86], [i * 0.36 + 0.22, s * 0.42], [i * 0.36 - 0.05, s * 0.42]], 'rgba(255,255,255,0.045)');
        for (const y of [-0.38, 0, 0.38]) rr(-1.75, y - 0.03, 3.5, 0.06, 0, '#08090a'); for (let i = -5; i < 6; i++) rr(i * 0.36 - 0.14, -0.31, 0.29, 0.25, 0.03, 'rgba(255,255,255,0.05)');
      } else if (look === 'shoe') {
        disc(0, 0.05, 0.86, '#2a211a'); disc(0, 0.05, 0.8, lin(-0.6, -0.7, 0.6, 0.8, '#7d6a55', '#4a3c2f')); g.lineCap = 'round'; for (const [c, w, o] of [['rgba(0,0,0,0.5)', 0.23, 0.03], ['#6d7177', 0.2, 0], ['#a9adb3', 0.13, -0.01]]) { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); g.arc(0, (0.02 + o) * U, 0.5 * U, -0.75, Math.PI + 0.75); g.stroke(); } g.lineCap = 'butt';
      } else {   // the back of a door's trim panel
        rr(-1.45, -0.8, 2.9, 1.6, 0.12, 'rgba(0,0,0,0.5)'); rr(-1.48, -0.84, 2.96, 1.6, 0.12, lin(-1.4, -0.8, 1.2, 0.8, '#7b6a55', '#443a2e')); rr(-0.75, -0.16, 1.5, 0.3, 0.1, lin(0, -0.16, 0, 0.14, '#2b2520', '#574a3c')); rr(-1.36, -0.72, 2.72, 1.36, 0.09, 'rgba(255,255,255,0.05)');
      }
      G.B.forEach((b, i) => {
        const v = Math.min(1, b.q ? 1 : b.d), x = b.x, y = b.y;
        if (look === 'nail') { disc(x, y, 0.05, '#050505'); if (!b.q) { const o = v * 0.3; g.lineCap = 'round'; g.strokeStyle = '#8d9298'; g.lineWidth = 0.03 * U; g.beginPath(); g.moveTo(x * U, y * U); g.lineTo((x + o) * U, (y - o) * U); g.stroke(); g.lineCap = 'butt'; disc(x + o, y - o, 0.065, '#5b5f65'); disc(x + o - 0.01, y - o - 0.012, 0.05, '#c9ccd0'); } }
        else if (look === 'plug') { disc(x, y, 0.06, '#050505'); const o = (1 - v) * 0.36; if (!b.q) { rr(x - 0.03, y - 0.05 - o, 0.06, 0.05 + o, 0.02, '#6b4423'); rr(x - 0.018, y - 0.45 - o, 0.036, 0.42, 0.01, lin(x - 0.02, 0, x + 0.02, 0, '#7b7f85', '#e4e6e8')); rr(x - 0.16, y - 0.53 - o, 0.32, 0.1, 0.05, '#b3292b'); } else { disc(x, y, 0.055, '#6b4423'); disc(x - 0.01, y - 0.01, 0.03, '#8a5a30'); } }
        else if (look === 'shoe') { const o = (1 - v) * 0.12; disc(x, y, 0.045, '#1b1c1e'); rr(x - 0.03, y - 0.03 - o, 0.06, 0.06 + o, 0.012, '#d5d8db'); }
        else if (b.q) { disc(x, y, 0.06, '#15120e'); } else { disc(x + 0.01, y + 0.015, 0.09, 'rgba(0,0,0,0.5)'); disc(x, y - v * 0.05, 0.085, '#e4dfd0'); disc(x, y - v * 0.05, 0.05, '#b3ad9b'); }
        if (b.q) ring(x, y, 0.13, 0.014, b.q > 0.9 ? '#9fd08a' : b.q > 0.5 ? '#e0a02a' : '#e2552f'); else if (i !== G.a && G.a < 0) ring(x, y, 0.15, i === G.hot ? 0.018 : 0.01, i === G.hot ? '#ffffff' : '#e0b72a');
        if (i === G.a) K.dial(x, y, 0.24, b.d, this.GOOD, this.FAIR);
      });
      if (G.a < 0) { disc(ax, ay, 0.02, '#ffffff'); ring(ax, ay, 0.035, 0.01, 'rgba(0,0,0,0.6)'); }
    }
  },

  // ---- The mixture (or the motor's timing) wanders: turn it left and right to keep the needle in the green, and hold to save it
  tune: {
    tap: true, aim: 'turn it left or right', work: 'set it while it is in the green', btn: 'Hold to set', key: 0.3, IN: 0.16,
    good: 'Runs like a watch.', fair: 'It runs well enough.', bad: 'Not quite right, but it runs',
    start(D) {
      MG.g = {D, L: mgShort('tune') ? D.cells.slice(0, 2) : D.cells, i: 0, p: 0, bad: 0, Q: [], t: Math.random() * 9, v: 1, s: 0}; this.next();
      mgSay('Get the needle into the green, then hold to set it.');
    },
    next() { const G = MG.g, x = mgToU()[0], s = x > 0 ? -1 : 1; G.s = clamp(x + s * (0.5 + Math.random() * 0.6), -1.1, 1.1); G.p = 0; G.bad = 0; },
    step(dt, press) {
      const G = MG.g; if (G.done) return mqEnd(G, dt, G.Q);
      G.t += dt; const want = clamp((clamp(mgToU()[0], -1.4, 1.4) - G.s) / 0.9 + 0.07 * Math.sin(G.t * 1.7) + 0.03 * Math.sin(G.t * 4.1), -1.15, 1.15); G.v += (want - G.v) * (1 - Math.exp(-dt * 9));
      const ok = Math.abs(G.v) < this.IN; G.ok = ok; G.on = press; if (!press) { G.p = Math.max(0, G.p - dt * 0.5); return; }
      G.tick = (G.tick || 0) - dt; if (G.tick < 0) { mgPlay(ok ? 'pawl' : 'slip', ok ? 0.14 : 0.1); G.tick = ok ? 0.1 : 0.16; }
      if (ok) G.p += dt / 0.75; else { G.bad += dt; G.p = Math.max(0, G.p - dt); if (G.bad > 0.35 && !(MG.sayT > 0 && MG.sayBad)) mgSay('Not in the green yet: let go and turn it.', true); }
      if (G.p >= 1) { G.Q.push(mqScore(G.bad, 0.35, 1.2)); mgPlay('click', 0.4); padBuzz(0.3, 0.6, 40); G.i++; MG.sayBad = false; if (G.i >= G.L.length) { G.i = G.L.length - 1; G.end = 1; G.done = 0.5; mgSay('Saved.'); } else { this.next(); mgSay(`Set. Now ${G.L[G.i].toLowerCase()}.`); } }
    },
    info() { const G = MG.g; return G.L[G.i].toLowerCase(); },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, lin, disc, ring, text, U} = K, lap = G.D.look !== 'carb', x = clamp(mgToU()[0], -1.4, 1.4), a = v => -Math.PI / 2 + v * 1.15, cy = 0.22, R = 0.72; mqBay(K);
      if (lap) { rr(-1.2, -0.76, 2.4, 1.38, 0.05, '#0b0c0e'); rr(-1.17, -0.73, 2.34, 1.32, 0.04, '#24272b'); rr(-1.1, -0.67, 2.2, 1.2, 0.02, lin(0, -0.67, 0, 0.53, '#10202b', '#0a141b')); for (let i = 1; i < 11; i++) rr(-1.1 + i * 0.2, -0.67, 0.004, 1.2, 0, 'rgba(120,200,220,0.10)'); }
      else { disc(0.02, cy - 0.12, 0.88, 'rgba(0,0,0,0.5)'); disc(0, cy - 0.15, 0.87, mgSheen(g, U * 0.8, '#e2e4e7', '#6d7177')); disc(0, cy - 0.15, 0.79, '#efeadb'); }
      const arc = (v0, v1, c, w) => { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); g.arc(0, cy * U, R * U, a(v0), a(v1)); g.stroke(); }, ink = lap ? '#cfe6ee' : '#22252a';
      arc(-1.1, 1.1, lap ? '#2c3f49' : '#c9c2ae', 0.07); arc(-this.IN, this.IN, '#5fae4e', 0.07); arc(-1.1, -0.75, '#b3452f', 0.07); arc(0.75, 1.1, '#b3452f', 0.07); for (let i = -5; i <= 5; i++) { const q = a(i * 0.22); g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(q) * R * 0.86 * U, (cy + Math.sin(q) * R * 0.86) * U); g.lineTo(Math.cos(q) * R * 0.93 * U, (cy + Math.sin(q) * R * 0.93) * U); g.stroke(); }
      text(G.D.ends[0], -0.52, cy - 0.08, 0.1, ink); text(G.D.ends[1], 0.52, cy - 0.08, 0.1, ink); const q = a(G.v); g.lineCap = 'round'; g.strokeStyle = G.ok ? '#5fae4e' : '#d8452f'; g.lineWidth = 0.028 * U; g.beginPath(); g.moveTo(0, cy * U); g.lineTo(Math.cos(q) * R * 0.9 * U, (cy + Math.sin(q) * R * 0.9) * U); g.stroke(); g.lineCap = 'butt'; disc(0, cy, 0.06, '#17181a');
      if (G.p > 0) { g.strokeStyle = '#9fd08a'; g.lineWidth = 0.03 * U; g.beginPath(); g.arc(0, cy * U, 0.12 * U, -Math.PI / 2, -Math.PI / 2 + G.p * Math.PI * 2); g.stroke(); }
      // what is set already
      const n = G.L.length; G.L.forEach((t, i) => { const w = 0.56, bx = (i - (n - 1) / 2) * 0.62, on = i < G.i || G.end; rr(bx - w / 2, 0.36, w, 0.14, 0.03, on ? '#4f7a3f' : i === G.i ? '#e0b72a' : 'rgba(20,24,28,0.85)'); text(t, bx, 0.432, 0.09, on ? '#eef6ea' : i === G.i ? '#1a140c' : '#8d9196'); });
      // the screw, or the slider, it is turned with
      rr(-1.4, 0.76, 2.8, 0.05, 0.025, '#0b0c0d'); rr(-1.4, 0.765, 2.8, 0.02, 0.01, 'rgba(255,255,255,0.14)'); disc(x + 0.01, 0.8, 0.13, 'rgba(0,0,0,0.5)'); disc(x, 0.785, 0.125, mgSheen(g, U * 0.12, '#f0d9a0', '#8a6a2c')); g.save(); g.translate(x * U, 0.785 * U); g.rotate(x * 3); g.fillStyle = '#3c2d10'; g.fillRect(-0.1 * U, -0.016 * U, 0.2 * U, 0.032 * U); g.restore(); if (G.on) ring(x, 0.785, 0.16, 0.014, G.ok ? '#9fd08a' : '#e2552f');
    }
  },

  // ---- Sweep over every spot, not in a hurry
  smooth: {
    tap: true, aim: 'move over every spot', work: 'press while you sweep', btn: 'Hold to press', key: 0.8, FAST: 7.5,
    good: 'Smooth all over.', fair: 'Good from a few steps away.', bad: 'A crease or two in it',
    start(D) {
      const P = [], n = mgShort('smooth') ? 6 : 9;
      if (D.look === 'seal') for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c), Math.abs(s)) * 0.86 + 0.14; P.push([c * k * 1.13, s * k * 0.58]); }
      else for (let t = 0; P.length < n && t < 400; t++) { const p = [(Math.random() - 0.5) * 2.1, (Math.random() - 0.5) * 1.05]; if (P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.34)) P.push(p); }
      const [x, y] = mgToU(); MG.g = {D, P: P.map(([a, b]) => ({x: a, y: b, r: 0.06 + Math.random() * 0.05, d: 0})), px: x, py: y, sp: 0, bad: 0, rest: 0};
      mgSay(D.say || 'Hold, and sweep over every bubble. Not too fast.');
    },
    step(dt, press) {
      const G = MG.g, [x, y] = mgToU(), dx = x - G.px, dy = y - G.py, L = Math.hypot(dx, dy); if (G.done) return mqEnd(G, dt, [mqScore(G.bad, 0, 2)]);
      G.sp += (L / Math.max(dt, 0.004) - G.sp) * (1 - Math.exp(-dt * 14)); G.rest -= dt; G.on = press;
      if (press) {
        if (L > 0.004) { G.tick = (G.tick || 0) - dt; if (G.tick < 0) { mgPlay('slip', 0.05, 0, 0.6); G.tick = 0.07; } }
        for (const p of G.P) if (!p.d) { const t = L ? clamp(((p.x - G.px) * dx + (p.y - G.py) * dy) / (L * L), 0, 1) : 0; if (Math.hypot(G.px + dx * t - p.x, G.py + dy * t - p.y) < 0.17) { p.d = 1; mgPlay('pawl', 0.22, 0, 0.7); } }
        if (G.sp > this.FAST && G.rest <= 0) { G.bad++; G.rest = 0.7; mgPlay('slip', 0.4, 0, 0.5); mgSay(G.D.fast || 'Slower: that put a crease in it.', true); }
        if (G.P.every(p => p.d)) { G.done = 0.45; MG.sayBad = false; mgSay('That is all of it.'); }
      }
      G.px = x; G.py = y;
    },
    info() { const P = MG.g.P; return `${P.filter(p => p.d).length} of ${P.length}`; },
    draw(g) {
      const G = MG.g, K = mqKit(g), {rr, lin, disc, ring, U} = K, look = G.D.look, [x, y] = mgToU(), k = G.P.filter(p => p.d).length / G.P.length;
      if (look === 'coat') {
        rr(-1.6, -0.9, 3.2, 1.8, 0.4, lin(-1, -0.9, 0.8, 0.9, mgCarCol(), '#2c1a10')); const r = seeded(12); g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1.5; for (let i = 0; i < 260; i++) { const a = (r() * 3 - 1.5) * U, b = (r() * 1.6 - 0.8) * U; g.beginPath(); g.moveTo(a, b); g.lineTo(a + U * 0.06, b + U * 0.02); g.stroke(); }
        for (const p of G.P) if (!p.d) { g.globalAlpha = 0.75; disc(p.x, p.y, p.r * 1.5, '#8d7a5e'); disc(p.x + 0.05, p.y + 0.03, p.r, '#a08c6d'); g.globalAlpha = 1; } else ring(p.x, p.y, 0.05, 0.006, 'rgba(255,255,255,0.25)');
      } else {
        const c = mgRgb(mgCarCol()), col = v => `rgb(${c.map(n => n * v | 0)})`; rr(-1.7, -0.95, 3.4, 1.95, 0.15, lin(0, -0.95, 0, 1, col(1), col(0.5))); rr(-1.36, -0.78, 2.72, 1.56, 0.2, '#0b0c0d'); rr(-1.24, -0.68, 2.48, 1.36, 0.14, lin(-1.2, -0.7, 1.2, 0.7, '#9fc0cc', '#dbe8ea', '#6f8d99'));
        if (look === 'film') rr(-1.24, -0.68, 2.48, 1.36, 0.14, `rgba(16,20,26,${0.5 + 0.16 * k})`); g.save(); g.beginPath(); g.roundRect(-1.24 * U, -0.68 * U, 2.48 * U, 1.36 * U, 0.14 * U); g.clip(); K.poly([[-0.9, -0.7], [-0.45, -0.7], [-1.05, 0.7], [-1.5, 0.7]], 'rgba(255,255,255,0.12)'); g.restore();
        for (const p of G.P) if (look === 'seal') { rr(p.x - 0.11, p.y - 0.045 - (p.d ? 0 : 0.03), 0.22, 0.09, 0.04, p.d ? '#1d1f22' : '#4a4e54'); if (!p.d) ring(p.x, p.y, 0.1, 0.01, '#e0b72a'); } else if (!p.d) { disc(p.x + 0.01, p.y + 0.015, p.r, 'rgba(0,0,0,0.35)'); disc(p.x, p.y, p.r, 'rgba(210,225,232,0.42)'); ring(p.x, p.y, p.r, 0.008, 'rgba(255,255,255,0.55)'); disc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.22, 'rgba(255,255,255,0.85)'); }
      }
      // the squeegee, the roller or the brush
      const o = G.on ? 0 : -0.04; g.save(); g.translate(x * U, (y + o) * U); if (look === 'coat') { rr(-0.17, -0.07, 0.34, 0.14, 0.06, '#6b4423'); rr(-0.15, 0.04, 0.3, 0.06, 0.01, '#c9b48a'); } else { rr(-0.035, 0.02, 0.07, 0.34, 0.03, lin(-0.035, 0, 0.035, 0, '#2c2e32', '#6a6e73')); rr(-0.17, -0.05, 0.34, 0.09, 0.02, look === 'seal' ? '#d8a02a' : '#b3292b'); rr(-0.18, -0.075, 0.36, 0.035, 0.01, '#17181a'); } g.restore();
    }
  }
};

// Two more parts for the bolts game: an engine's oil pan from below, and a starter motor
const MQ_DRAW = {
  pan(g, R) {
    const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * R, y * R, w * R, h * R, r * R); g.fill(); };
    rr(-1.75, -1.2, 3.5, 2.4, 0.1, '#1a1b1d'); rr(-1.35, -0.88, 2.76, 1.84, 0.16, 'rgba(0,0,0,0.6)'); rr(-1.4, -0.92, 2.8, 1.84, 0.16, mgSheen(g, R * 1.4, '#5d6166', '#292b2e')); rr(-1.18, -0.72, 2.36, 1.44, 0.14, mgSheen(g, R, '#4c5055', '#33363a'));
    for (let i = 0; i < 9; i++) for (const y of [-0.82, 0.82]) { mgDisc(g, (-1.2 + i * 0.3) * R, y * R, R * 0.045, '#8d9196'); mgDisc(g, (-1.2 + i * 0.3) * R, y * R, R * 0.022, '#2a2c2f'); }
    for (let i = 0; i < 4; i++) rr(-0.95 + i * 0.55, -0.6, 0.05, 1.2, 0.025, 'rgba(255,255,255,0.06)');
    mgDisc(g, 0, 0, R * 0.24, '#26282b'); mgDisc(g, 0, 0, R * 0.21, mgLathe(g, R * 0.2, '#6d7177', '#c6c9cd')); mgDisc(g, 0, 0, R * 0.15, '#b08d4a');   // the boss, and the copper washer
  },
  starter(g, R) {
    const rr = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x * R, y * R, w * R, h * R, r * R); g.fill(); }; rr(-1.8, -1.1, 3.6, 2.2, 0.1, mgSheen(g, R * 1.5, '#4a4d52', '#1c1e20'));
    g.fillStyle = '#26282b'; g.beginPath(); g.ellipse(0, 0, R * 0.98, R * 0.36, 0, 0, 7); g.fill(); g.fillStyle = mgSheen(g, R, '#a9adb3', '#54585d'); g.beginPath(); g.ellipse(0, -R * 0.02, R * 0.95, R * 0.33, 0, 0, 7); g.fill();   // its two ears
    mgDisc(g, 0, 0, R * 0.47, '#1b1c1e'); mgDisc(g, 0, 0, R * 0.44, mgLathe(g, R * 0.44, '#5d6166', '#d2d5d8')); mgTeeth(g, R * 0.17, 9, R * 0.06, '#c9ccd0'); mgDisc(g, 0, 0, R * 0.17, '#8d9196'); mgDisc(g, 0, 0, R * 0.06, '#17181a');   // the pinion, end on
    mgDisc(g, 0.02 * R, -0.62 * R, R * 0.22, 'rgba(0,0,0,0.5)'); mgDisc(g, 0, -0.65 * R, R * 0.21, mgSheen(g, R * 0.2, '#d2bd84', '#6a5a33'));   // the solenoid
  }
};

// Which short game a job has: the stages, as mgFor gives them (409-mechanic.js asks here when it has none of its own)
function mqStages(W, cat, C, wheel, bracket) {
  const n = (c, name, t, s) => ({c, n: name, t, s}), wires = (title, ...leads) => ({game: 'link', look: 'wire', title, leads}), hoses = (title, ...leads) => ({game: 'link', look: 'hose', title, leads}), RED = '#d23a30', BLK = '#26282b';
  if (C.horse) {
    if (W.act === 'svc' && cat === 'fuel') return [{game: 'pour', look: 'feed', title: 'The feed bucket'}];
    if (cat === 'tires' || cat === 'patch') return [{game: 'press', look: 'shoe', title: 'A new shoe', say: 'Four nails. Hold on each, and let go in the green.', over: 'Too deep. Sorry, friend.'}];
    return [{game: 'smooth', look: 'coat', title: 'A good brushing', say: 'Hold, and brush out every muddy patch.', fast: 'Easy, not so rough.'}];
  }
  if (W.act === 'svc') {
    if (cat === 'oil') return C.electric ? [{game: 'pour', look: 'coolant', title: 'Fresh coolant'}] : [{draw: 'pan', title: 'Drain plug', spec: 25, at: [[0, 0]], say: 'The old oil is out. Snug the drain plug up to the click.'}, {game: 'pour', look: 'oil', title: 'Fresh oil'}];
    if (cat === 'fuel') return [{game: 'pour', look: 'fuel', title: 'Filling the tank'}];
    if (cat === 'patch') return [{game: 'press', look: 'nail', title: 'Pull the nail', say: 'There it is. Hold to pull it, and let go in the green.', over: 'You tore the hole wider.'}, {game: 'press', look: 'plug', title: 'Push in the plug', say: 'Push the plug in, and stop in the green.', over: 'Pushed right through.'}];
    const bat = {game: 'link', look: 'battery', title: 'Battery cables', first: 'Red first: with the black one on, a slip of the wrench shorts it.', say: 'Red to plus first, then black to minus.', leads: [n(RED, 'red', '', '+'), n(BLK, 'black', '', '−')]};
    if (cat === 'battery') return [bat];
    if (cat === 'starter') return [{draw: 'starter', title: 'Starter bolts', spec: 35, at: [[-0.7, 0], [0.7, 0]], say: 'Two bolts. Stop at the click.'}, wires('Starter wiring', n(RED, 'battery cable', 'BAT'), n('#7a4fc0', 'key wire', 'S'))];
    if (cat === 'pump') return [hoses('Fuel lines', n('#c98a22', 'feed line', 'FEED'), n('#4a7fc0', 'return line', 'RET'), n(RED, 'power', '12V'))];
  }
  if (W.act === 'panel') {
    if (/^lamps/.test(cat)) return [wires('Lamp wiring', n('#e8e6e0', 'low beam', 'LO'), n('#4a7fc0', 'high beam', 'HI'), n('#c98a22', 'signal', 'SIG'))].map(D => { if (cat === 'lampsR') { D.leads[0] = n('#e8e6e0', 'tail', 'TAIL'); D.leads[1] = n(RED, 'brake', 'BRK'); } return D; });
    if (cat === 'glass') return [{game: 'smooth', look: 'seal', title: 'The rubber seal', say: 'Hold, and press the seal down all the way round.', fast: 'Slower: it popped back out there.'}];
  }
  if (W.act === 'cosm') {
    if (cat === 'tint') return [{game: 'smooth', look: 'film', title: 'Window film'}];
    if (cat === 'rims' || cat === 'ride') return wheel();
    return bracket((COSM_TIERS[cat] || {name: 'Mount'}).name + ' mounts');
  }
  if (cat === 'ecu') { const carb = !C.electric && !!fuelOf(rosterOf(W.car).body, (W.car.parts || {}).engine); return [{game: 'tune', look: carb ? 'carb' : 'laptop', title: C.electric ? 'Motor controller' : carb ? 'Mixture and timing' : 'Engine map', cells: C.electric ? ['Launch', 'Cruise', 'Full power'] : ['Idle', 'Cruise', 'Full gas'], ends: C.electric ? ['WEAK', 'HOT'] : ['LEAN', 'RICH']}]; }
  if (cat === 'cooling') return [hoses('Radiator hoses', n(RED, 'top hose', 'TOP'), n('#4a7fc0', 'bottom hose', 'LOW')), {game: 'pour', look: 'coolant', title: 'Fresh coolant'}];
  // (the caliper, or putting the old drum back on, then the fluid. The big kits go on at both ends)
  if (cat === 'brakes') {
    const n1 = +W.ds.key.split(':')[1], cal = t => Object.assign({}, bracket(t)[0], {spec: 75});
    return [cal(n1 ? n1 > 1 ? 'Front caliper bracket' : 'Caliper bracket' : 'Factory brakes')].concat(n1 > 1 ? [cal('Rear caliper bracket')] : [], [{game: 'pour', look: 'brake', title: 'Fresh brake fluid'}]);
  }
  if (cat === 'nitrous') return [hoses('Nitrous lines', n('#4a7fc0', 'nitrous', 'N2O'), n(RED, 'fuel', 'FUEL'), n('#c98a22', 'switch wire', 'ARM'))];
  if (cat === 'tow') {
    const n1 = +W.ds.key.split(':')[1], bolts = (title, spec) => Object.assign({}, bracket(title)[0], {spec});
    return n1 ? [bolts('Hitch to the frame', 75)].concat(n1 > 1 ? [bolts('Helper springs', 40)] : [], n1 > 2 ? [hoses('Transmission cooler', n(RED, 'hot line', 'HOT'), n('#4a7fc0', 'return line', 'RET'))] : []) : [bolts('Factory hitch', 40)];
  }
  if (cat === 'weight') return [{game: 'press', look: 'clip', title: 'Trim clips', say: 'Pop every clip: hold, and let go in the green.', over: 'That clip snapped.'}];
  return bracket(cat === 'wheelie' ? 'Wheelie bar mounts' : 'Mounting bolts');
}
