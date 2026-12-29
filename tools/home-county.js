// Bakes the home menu's map of the county (HOME_COUNTY, src/js/399-home-data.js) from the open world. Paste this into the
// browser's console on the running game's home menu: it copies the new file's JSON to the clipboard (or logs its length).
(() => {
  setMap('world'); worldMapCanvas();
  const W = WORLD, D = {b: W.bounds.map(Math.round), r: {ring: [], link: [], dirt: [], track: [], town: []}};
  const thin = (pts, tol) => {   // points that bend the line by less than tol meters are left out
    const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
    while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = segDist(pts[i][0], pts[i][1], pts[a][0], pts[a][1], pts[b][0], pts[b][1]); if (d > m) { m = d; k = i; } } if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); } }
    return pts.filter((q, i) => keep[i]).flatMap(p => [Math.round(p[0]), Math.round(p[1])]);
  };
  for (const e of roadNet().edges) { const o = e.o, k = o.R && o.R.kind; D.r[o.L ? o.L.ring ? 'ring' : 'link' : ['willow', 'suburb', 'city', 'night'].includes(k) ? 'town' : isDirtMap(k) ? 'dirt' : 'track'].push(thin(e.pts, 5)); }
  D.river = thin(W.river.pts, 5);
  const c = document.createElement('canvas'); c.width = 412; c.height = 335; c.getContext('2d').drawImage(W.mapLand, 0, 0, 412, 335); D.land = c.toDataURL('image/jpeg', 0.82);
  setMap('circuit'); S = newState(); camS = null;
  const s = JSON.stringify(D); if (typeof copy === 'function') copy(s); console.log('county map baked:', s.length, 'characters'); return s;
})();
