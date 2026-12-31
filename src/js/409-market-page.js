/* ---------- the Marketplace: its pages on the garage computer (and the gallery BidRun shares) ---------- */
// The ads in a grid, and a page for each: its photos (409-market-photos.js), what the seller wrote (409-market-ads.js), the
// condition as the ad has it (s3AdBars, 409-meetups.js) and the buttons to meet the seller or buy. MKP.open is the ad you
// are looking at (its mkLKey), MKP.at the photo. Arrow keys: from ad to ad in the grid, from photo to photo in an ad; Esc
// goes back to the grid. A finger swipes the photo. A controller has the buttons.
const MKP = {open: null, at: 0, top: 0, list: 0};
const mkName = l => { const r = rosterOf(l); return `${l.year || r.year} ${r.name}${l.feLabel ? ' ' + l.feLabel : ''}`; };
// The listings of whichever site is open: today's ads, or BidRun's lots (409-market-z-bidrun.js)
const mkSite = () => SM3.pc === 'market' || SM3.pc === 'auction';
const mkLots = () => SM3.pc === 'auction' ? CAREER.auctions : CAREER.market ? s3Ads() : [];
const mkOpenIx = () => MKP.open ? mkLots().findIndex(l => mkLKey(l) === MKP.open) : -1;
const mkEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// A photo's place on the page: the picture if it is ready, else it is asked for and turns up (mkWork)
const mkImg = (l, i, k, big, alt) => { const u = mkPhoto(l, k); return `<img data-mk="${i}.${k}"${big ? ' data-big="1"' : ''} alt="${mkEsc(alt)}"${u ? ` src="${u}"` : ''} draggable="false">`; };
const mkNoPhoto = '<div class="mk-none"><i></i>No photo</div>';
function s3MarketPage() {
  const i = mkOpenIx(); mkSoon();
  if (i < 0) MKP.open = null;
  return i < 0 ? mkGrid() : mkAdPage(s3Ads()[i], i);
}
function mkGrid() {
  const now = s3Meet(), L = s3Ads();
  return `<div class="mk-head"><b>Marketplace</b><span>${L.filter(l => !l.sold).length} vehicles for sale near you today</span></div>
    <p class="pc-tip">Private sellers: they take their own photos and write their own ads, some better than others. A photo shows the car as it is, but nobody has to show you everything.${s3Free() <= 0 ? ' <b style="color:#e2552f">Your unit has no space for another car.</b>' : ''} Bikes fit in beside the cars.</p>${dcWaitHtml()}<div class="mk-grid">` +
    L.map((l, i) => {
      const S = mkShoot(l), n = S.shots.length;
      return `<button type="button" class="mk-card${l.sold ? ' sold' : ''}" data-mkp="open" data-i="${i}"><span class="mk-pic">${n ? mkImg(l, i, 0, false, mkName(l)) : mkNoPhoto}${n > 1 ? `<i class="mk-n">${n} photos</i>` : ''}${l.sold ? '<i class="mk-tag bad">Sold</i>' : l === now ? '<i class="mk-tag ok">Meetup set</i>' : l.nr ? '<i class="mk-tag bad">Does not run</i>' : ''}</span>
        <b class="mk-price">${fmt$(s3AskPrice(l))}</b><span class="mk-t">${mkEsc(S.title)}</span><small>${l.miles.toLocaleString('en-US')} miles · ${mkEsc(S3_MEETS[l.ad.spot].at.replace(/^the /, 'The ').split(',').slice(0, 2).join(','))}</small></button>`;
    }).join('') + '</div>';
}
// The photos: a large one, its caption and the thumbnails. BidRun's lots use it too
function mkGallery(l, i) {
  const S = mkShoot(l), n = S.shots.length, at = MKP.at = clamp(MKP.at, 0, Math.max(0, n - 1));
  return n ? `<div class="mk-big">${mkImg(l, i, at, true, mkAlt(l, S, at))}${n > 1 ? '<button type="button" class="mk-go" data-mkp="prev" aria-label="Previous photo">‹</button><button type="button" class="mk-go next" data-mkp="next" aria-label="Next photo">›</button>' : ''}</div>
    <div class="mk-cap" aria-live="polite">${mkCap(S, at)}</div>${n > 1 ? `<div class="mk-thumbs">${S.shots.map((t, k) => `<button type="button" data-mkp="shot" data-k="${k}"${k === at ? ' class="on" aria-current="true"' : ''} aria-label="Photo ${k + 1}">${mkImg(l, i, k, false, '')}</button>`).join('')}</div>` : ''}`
    : `<div class="mk-big">${mkNoPhoto}</div><div class="mk-cap"><span>The seller posted no photos.</span></div>`;
}
function mkAdPage(l, i) {
  const S = mkShoot(l), r = rosterOf(l), now = s3Meet(), price = s3AskPrice(l), short = price - CAREER.money, full = s3Free(l.id) <= 0, can = !l.sold && short <= 0 && !full, was = l.deal && l.deal.price < l.price;
  return `<div class="mk-back"><button type="button" class="cr-btn ghost" data-mkp="back">‹ All listings (Esc)</button></div>
    <div class="mk-ad"><div class="mk-l">${mkGallery(l, i)}<p class="mk-miss">${S.miss.length ? `<b>Not pictured:</b> ${S.miss.join(', ')}.` : '<b>Everything is pictured.</b>'}</p></div>
    <div class="mk-r"><h3 class="mk-h">${mkEsc(S.title)}</h3><div class="cr-row mk-pr"><span class="cr-price">${fmt$(price)}</span>${was ? `<s class="sub">${fmt$(l.price)}</s>` : ''}${l.nr ? '<b class="mk-nr" style="color:#e2552f">DOES NOT RUN</b>' : ''}</div>
      <div class="mk-text">${S.text.map(t => `<p>${mkEsc(t)}</p>`).join('')}<small>Posted by ${s3Seller(l).name}, at ${S3_MEETS[l.ad.spot].at}</small></div>
      <h4 class="bs-h">Details</h4><div class="sub mk-spec"><b>${mkName(l)}</b><br>${l.miles.toLocaleString('en-US')} miles · ${l.fe ? ENGINES[l.fe].hp : r.hp} hp · ${r.drive}${l.fb === 'auto' ? ' · automatic' : ''}</div>${s3AdBars(l)}<p class="sub mk-key">The bars are what the ad says; ✓ marks what you have seen for yourself.</p>
      ${l === now ? `<div class="mk-set" style="color:#9fd08a">Meetup set: ${s3MeetWhen(l)}. It's on your map.</div>` : ''}
      <div class="mk-do">${l.sold ? '<button class="cr-btn ghost" disabled>Sold</button>' : `<button class="cr-btn" data-pc="meet" data-i="${i}">${l === now ? 'Call it off' : 'Meet the seller'}</button>${l.nr ? dcCardRows(l, i) : `<button class="cr-btn ghost" data-pc="buy" data-i="${i}"${can ? '' : ' disabled'}>${full ? 'Unit full' : short > 0 ? `Need ${fmt$(short)} more` : 'Buy it unseen'}</button>`}`}</div>
      ${l.sold ? '' : `<p class="sub mk-key">${l.nr ? 'Cars that don\'t run are cheap, but they have to be hauled home and fixed.' : 'Meet the seller to look it over and talk about the price. Bought unseen, it is dropped off at your unit.'}</p>`}</div></div>`;
}
const mkCap = (S, k) => `<span>${mkEsc(S.shots[k].cap)}</span><small>${k + 1} of ${S.shots.length}</small>`;
const mkAlt = (l, S, k) => `Photo ${k + 1} of ${S.shots.length} of the ${mkName(l)}: ${S.shots[k].cap}`;

// ---- Getting about. Another photo only changes the picture, not the page, so the focus and the scrolling stay put
function mkShow(k) {
  const i = mkOpenIx(), box = $('s3pc').querySelector('.mk-l'); if (i < 0 || !box) return;
  const l = mkLots()[i], S = mkShoot(l), n = S.shots.length; if (n < 2) return;
  MKP.at = (k + n) % n;
  const old = box.querySelector('.mk-big img,.mk-big .mk-drawn'); if (old) old.outerHTML = mkImg(l, i, MKP.at, true, mkAlt(l, S, MKP.at));
  box.querySelector('.mk-cap').innerHTML = mkCap(S, MKP.at);
  box.querySelectorAll('.mk-thumbs button').forEach((b, j) => { b.classList.toggle('on', j === MKP.at); if (j === MKP.at) { b.setAttribute('aria-current', 'true'); const T = b.parentNode; T.scrollLeft = b.offsetLeft - T.offsetLeft - (T.clientWidth - b.offsetWidth) / 2; } else b.removeAttribute('aria-current'); });
  mkSoon();
}
const mkBody = () => $('s3pc').querySelector('.pc-body');
function mkOpen(i) {
  const l = mkLots()[i]; if (!l) return;
  MKP.top = mkBody().scrollTop; MKP.list = i; MKP.open = mkLKey(l); MKP.at = 0; s3PcRender();
  const b = $('s3pc').querySelector('.mk-go.next,[data-mkp="back"]'); if (b) b.focus({preventScroll: true, focusVisible: false});
}
function mkBack() {
  MKP.open = null; s3PcRender(); mkBody().scrollTop = MKP.top;
  const b = $('s3pc').querySelector(`[data-mkp="open"][data-i="${MKP.list}"]`); if (b) b.focus({preventScroll: true, focusVisible: false});
}
// Keys, from s3PcKey (408): true if it was one of ours
function mkKey(e) {
  if (!mkSite() || pcMenuUp()) return false;
  const esc = e.code === 'Escape' || e.code === 'Backquote', v = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
  if (MKP.open) {
    if (esc) { e.preventDefault(); mkBack(); return true; }
    if (v && v[0]) { e.preventDefault(); mkShow(MKP.at + v[0]); return true; }
    return false;
  }
  if (!v) return false;
  const L = [...$('s3pc').querySelectorAll('[data-mkp="open"]')], at = document.activeElement, to = L.includes(at) ? padNext(at, L, v[0], v[1]) : L[0];
  if (to) { e.preventDefault(); to.focus({focusVisible: true, preventScroll: true}); to.scrollIntoView({block: 'nearest'}); }
  return true;
}
document.addEventListener('click', e => {
  const p = e.target.closest('#s3pc [data-pc]'); if (p && ['market', 'auction', 'home', 'close'].includes(p.dataset.pc)) { MKP.open = null; MKP.top = 0; }   // (opened afresh: the grid, from the top)
  const b = e.target.closest('#s3pc [data-mkp]'); if (!b || !mkSite()) return;
  const k = b.dataset.mkp;
  if (k === 'open') mkOpen(+b.dataset.i); else if (k === 'back') mkBack(); else if (k === 'prev') mkShow(MKP.at - 1); else if (k === 'next') mkShow(MKP.at + 1); else if (k === 'shot') mkShow(+b.dataset.k);
}, true);
{ let x0 = null, y0 = 0;   // a finger across the photo
  document.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = e.touches.length === 1 && e.target.closest && e.target.closest('#s3pc .mk-big') ? t.clientX : null; y0 = t.clientY; }, {passive: true});
  document.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (x0 === null) return; const dx = t.clientX - x0; if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(t.clientY - y0)) mkShow(MKP.at + (dx < 0 ? 1 : -1)); x0 = null; }, {passive: true});
}
