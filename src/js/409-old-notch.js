/* ---------- The Old Notch Stage: a story race run like a rally stage ---------- */
// Old Notch Road is one narrow lane each way from one end to the other: nowhere to line up a grid, and nowhere to pass.
// So the cars leave one at a time and the clock decides (a race with `stage: true`, 409-season.js). The others are never
// on the road with you. Their times are worked out when you line up, from the same numbers the AI drivers race by (their
// car's power and grip, the bends, the hills), with a split at each of the three checkpoints: RX.stage.
function s3StageField(ev) {
  const du = 2, u0 = 13, K = buildKappa(), n = Math.floor((RX.uEnd - u0) / du), grade = new Float32Array(n + 1);   // (u0: where you start from, just behind the line)
  let was = null;
  for (let i = 0; i <= n; i++) { const p = pointAt(u0 + i * du), z = elev(p.x, p.y); grade[i] = was === null ? 0 : (z - was) / du; was = z; }
  RX.stage = makeField(ev, CAREER_CAR).map(ai => {
    // How fast each spot can be taken: the bend itself, then the braking for what comes after it
    const lim = new Float32Array(n + 1);
    for (let i = n; i >= 0; i--) { const k = K[Math.floor((u0 + i * du) / 2)] || 0, vc = Math.min(ai.vTop || 99, k > 1e-4 ? Math.sqrt(ai.latG / k) : 99); lim[i] = i === n ? vc : Math.min(vc, Math.sqrt(lim[i + 1] ** 2 + 2 * ai.brk * du)); }
    let v = 0, t = ai.react; const cps = [];
    for (let i = 0; i < n; i++) {
      const a = rivalPullNow(ai, v, du / Math.max(v, 2)) - (0.15 + 0.00035 * ai.drag * v * v) - 9.81 * grade[i + 1];
      const next = Math.min(lim[i + 1], Math.sqrt(Math.max(4, v * v + 2 * a * du)));
      t += du / Math.max(1, (v + next) / 2); v = next;
      if (cps.length < 3 && u0 + (i + 1) * du >= RX.cps[cps.length]) cps.push(t);
    }
    return Object.assign(ai, {fin: t, cps});
  }).sort((a, b) => a.fin - b.fin);
}
const s3StageClock = t => fmtClock(t) + '.' + Math.floor(t * 10 % 10);
function s3StageBriefing(ev) {
  const talk = RX.stage.filter(a => a.cast).map(a => `<p style="margin:4px 0"><b>${a.name}</b>: <i>"${s3Pick(S3_CAST[a.cast].pre)}"</i></p>`).join('');
  return `${fuelWarn(RX.target)}<p>${s3VenueName(ev.venue)}, ${UNITS === 'kmh' ? (RX.target / 1000).toFixed(1) + ' km' : (RX.target / 1609.34).toFixed(1) + ' miles'}, start to finish. The road is closed to traffic. The others have been and gone, and you're last away.</p>
    ${talk}<p><b>Times to beat:</b> ${RX.stage.map(a => `${a.name} (${a.r.year} ${a.r.name}) ${s3StageClock(a.fin)}`).join(', ')}.</p>
    <p>${s3PrizeText(ev)}. Each checkpoint tells you how you stand.</p>
    <p class="keys">The engine's running: clutch in, first gear, and go on green. Moving early costs 3 seconds. Esc or Backspace pauses.</p>`;
}
// Through checkpoint k (0 to 2): how you stand against everyone's time there
function s3StageStand(k) { const me = RX.t + RX.jump + (RX.pen || 0), T = RX.stage.map(a => a.cps[k]).sort((a, b) => a - b); return {pos: T.filter(t => t < me).length + 1, gap: me - T[0]}; }
function s3StageSplit(k) {
  const q = RX.split = s3StageStand(k), g = Math.abs(q.gap).toFixed(1);
  log(`Checkpoint ${k + 1} of 3: ${ordinal(q.pos)}, ${q.gap > 0 ? g + ' s off the best' : g + ' s up on the best'}.`, q.pos <= 3 ? 'ok' : 'warn');
}
function s3StageHud() {
  const q = RX.split, best = RX.stage[0];
  return [`<li class="now"><span class="m">▸</span><span>Time <b>${RX.t > 0 ? s3StageClock(RX.t) : '0:00.0'}</b>${RX.jump ? ' (+3 s)' : ''}${penHud()}</span></li>`,
    `<li><span class="m">·</span><span>${q ? `At checkpoint ${RX.cpNext}: <b>${ordinal(q.pos)} of ${RX.stage.length + 1}</b>, ${q.gap > 0 ? '+' : '−'}${Math.abs(q.gap).toFixed(1)} s` : 'Checkpoint 0 / 3'}</span></li>`,
    `<li><span class="m">·</span><span>To beat: ${best.name}, ${s3StageClock(best.fin)}</span></li>`].join('');
}
