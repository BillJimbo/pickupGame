/* ---------- the garage computer: a desktop from the early 2000s ---------- */
// The page over the room when you sit down at the desk (2026-12-30; the user: "add symbols to the apps, and make it looks like
// a real OS", and of the styles offered, "Early 2000s"). "Dipstick 2003" is made up, and so is every picture in it: a desktop
// with a wallpaper and icons, a taskbar with a Start menu and a tray, and one window at a time. Styles: css/computer.css.
// A new app is one entry in PC_APPS and one picture in PC_ART. The pages themselves are drawn by the files named beside them.
//   SM3.pc is what is open ('home' is the desktop, null is not at the computer), and s3PcRender(note) draws it again.
//   Buttons carry data-pc: an app's id opens it, home is the desktop, close is up from the desk, start is the Start menu.
const PC_OS = 'Dipstick 2003';
const PC_APPS = {
  market: {name: 'Marketplace', say: 'Used cars from private sellers. Go and meet one, or buy unseen. A new lot every day.', page: () => s3MarketPage()},   // (409-market-page.js)
  auction: {name: 'BidRun Auctions', say: 'Older cars in like-new condition. Bid over a few days.', page: () => s3AuctionPage()},   // (409-market-z-bidrun.js)
  races: {name: 'RaceDay', say: 'Every race in the county, what it takes to enter, and a tow to tracks you have been to.', page: () => s3RacesPage()},   // (409-season.js)
  jobs: {name: 'Job Board', say: "Paid work open today: cars to tow for Ray, customers' cars at Bill's, and Gino's.", page: () => jbPage()},   // (409-z-job-board.js)
  journal: {name: 'Your Season', say: 'The story so far, your trophies, and how you stand against the regulars.', page: () => s3JournalPage()},
  parts: {name: 'CrankCase Parts', say: 'Parts, repair kits and tools for your cars. Delivered in about ten minutes.', page: () => s3PartsPage()},   // (409-diy.js)
  looks: {name: 'Curb Appeal', say: 'Wheels, wings, tint and trim. See it on your own car, then order it.', page: () => csPage()},   // (409-z-cosmetic-site.js)
  mine: {name: 'My Parts', say: 'Everything you own: kits on the shelf, what is on each car and what is spare, tires and tools.', page: () => s3MinePage()},   // (409-my-parts.js)
  garages: {name: 'Garages', say: 'Your garages and what is in them, which one is home, and more space for rent or for sale.', page: () => s3GaragesPage()},   // (409-garages.js)
  book: {name: 'Collection Book', say: 'Every car in the game, and the ones you have driven or owned.', open: () => bookOpen()},   // (a full page of its own, over this one)
  wait: {name: 'Wait', say: 'Let some time go by: an hour or three, until dark, or until the shops open.', page: () => s3WaitPage()},   // (409-wait.js)
};

// ---- The pictures, each on a 48 by 48 square. g(color) is one of the glossy fills below, light at the top
const PC_FILLS = {blue: ['#9fd4ff', '#1f63c4'], red: ['#ff9a86', '#b3201a'], orange: ['#ffd08a', '#e0670f'], green: ['#b9ec8a', '#2f8a2a'], gold: ['#fff0a0', '#d08a0c'], steel: ['#ffffff', '#8493a4'],
  dark: ['#7d8896', '#262c35'], brown: ['#dba56a', '#7a4617'], purple: ['#cdb8ff', '#5a3fa8'], white: ['#ffffff', '#d3dde8'], teal: ['#9defe4', '#0f7f80'], sky: ['#e8f7ff', '#7cc0ee']};
const pcG = c => `url(#pcg-${c})`;
const PC_ART = (() => {
  const g = pcG, sh = (x = 24, w = 18) => `<ellipse cx="${x}" cy="44.500" rx="${w}" ry="2.500" fill="#000" opacity=".22"/>`, W = (d, o = 0.55) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#20242a"/><circle cx="${x}" cy="${y}" r="${r * 0.52}" fill="${g('steel')}"/>`;
  const cloud = (f = 'white') => `<path d="M13 34a8 8 0 0 1 .6-16A11 11 0 0 1 34.500 16.500 8.800 8.800 0 0 1 35.500 34Z" fill="${g(f)}" stroke="#7f95ab" stroke-width="1.500"/>${W('M15.500 21.500a8 8 0 0 1 8-7.500c4 0 7 2.500 8 5.500-5-2-11-1-16 2Z', 0.8)}`;
  const flag = [];   // (the checkered cloth, in columns that follow its wave)
  for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) if ((c + r) % 2 === 0) {
    const x = k => 12 + k * 6.4, y = (k, j) => 8 + Math.sin(k * 1.25) * 2.4 + j * 5.6; flag.push(`M${x(c)} ${y(c, r).toFixed(1)}L${x(c + 1)} ${y(c + 1, r).toFixed(1)}V${y(c + 1, r + 1).toFixed(1)}L${x(c)} ${y(c, r + 1).toFixed(1)}Z`); }
  const cloth = 'M12 8C19 13 23 11 28 7.500S38 7 44 8.500V31C38 29 33 26.500 28 30S18 35 12 30.400Z';
  return {
    // a car with a price tag hanging off it
    market: `${sh(23, 20)}<path d="M3 37V29q0-3 3.500-3.600L11 24.500l5-7.500q1.500-2 4-2h9q2.500 0 4.200 1.800L40 24l3 1.200q2 .8 2 3V37q0 2-2 2H5q-2 0-2-2Z" fill="${g('blue')}" stroke="#123f80" stroke-width="1.500"/><path d="M15 24.500l3.800-5.500q.7-1 2-1H24v6.500Zm11.500 0V18H29q1.300 0 2.200 1l4.800 5.500Z" fill="${g('sky')}" stroke="#123f80"/>${W('M5 28.500q12-2.500 38 0v1.500q-22-2-38 1Z')}${wheel(12.5, 39, 5.4)}${wheel(35.5, 39, 5.4)}
      <path d="M28 4.500 39 3.500a2.500 2.500 0 0 1 2.700 2.200L43 17a3 3 0 0 1-.9 2.400l-8 8a2.600 2.600 0 0 1-3.700 0L20.500 17.500a2.600 2.600 0 0 1 0-3.700l5.300-8.200Z" fill="${g('orange')}" stroke="#96400a" stroke-width="1.500"/><circle cx="37.300" cy="8.700" r="2.200" fill="#fff" stroke="#96400a"/><path d="m27 15 6 6m-3-9 5 5" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>`,
    // a gavel coming down on its block
    auction: `${sh(27, 17)}<path d="M22 37.500h21a2 2 0 0 1 2 2V43H20v-3.500a2 2 0 0 1 2-2Z" fill="${g('brown')}" stroke="#54300e" stroke-width="1.500"/><path d="M24.500 20.500 42 36.500a2.700 2.700 0 0 1-3.800 3.800L21 24Z" transform="rotate(180 24 24) translate(4 5)" fill="${g('gold')}" stroke="#8a5a08" stroke-width="1.500"/>
      <g transform="rotate(-45 28 17)"><rect x="17" y="9" width="22" height="16" rx="1.500" fill="${g('brown')}" stroke="#54300e" stroke-width="1.500"/><rect x="14" y="7" width="6" height="20" rx="2" fill="${g('orange')}" stroke="#7a3a08" stroke-width="1.500"/><rect x="36" y="7" width="6" height="20" rx="2" fill="${g('orange')}" stroke="#7a3a08" stroke-width="1.500"/>${W('M20 10.500h16v3H20Z', 0.45)}</g>`,
    races: `${sh(16, 11)}<path d="${cloth}" fill="#fff"/><path d="${flag.join('')}" fill="#1d2229"/><path d="${cloth}" fill="${g('shine')}" stroke="#39424d" stroke-width="1.500"/><rect x="8.500" y="5" width="4" height="39" rx="2" fill="${g('red')}" stroke="#7a1410"/><circle cx="10.500" cy="5" r="3.500" fill="${g('gold')}" stroke="#8a5a08"/>`,
    jobs: `${sh()}<rect x="7" y="6" width="34" height="38" rx="3.500" fill="${g('brown')}" stroke="#54300e" stroke-width="1.500"/><path d="M11 11h26v29H11Z" fill="${g('white')}" stroke="#8c99a8"/><path d="M17 9V6.500h3.500a3.600 3.600 0 0 1 7 0H31V9q0 4-3 4h-8q-3 0-3-4Z" fill="${g('steel')}" stroke="#4c5866" stroke-width="1.500"/><path d="M23 19.500h11M23 27h11M23 34.500h8" stroke="#6b7a8c" stroke-width="2.400"/><path d="m13.500 19 2.300 2.500L20 16.500m-6.500 10 2.300 2.500 4.200-5m-6.500 10 2.300 2.500 4.200-5" fill="none" stroke="#2c9a2c" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,
    journal: `${sh(24, 13)}<path d="M13 9H5q-.5 13 11 15l1-3.500Q9 19.500 9 12.500h4Zm22 0h8q.5 13-11 15l-1-3.500q8-1 8-8h-4Z" fill="${g('gold')}" stroke="#8a5a08" stroke-width="1.300"/><path d="M12 5h24q1 21-9 24v5h-6v-5Q11 26 12 5Z" fill="${g('gold')}" stroke="#8a5a08" stroke-width="1.500"/><path d="M17 33.500h14l2 4H15Z" fill="${g('gold')}" stroke="#8a5a08"/><rect x="12" y="37.500" width="24" height="7" rx="1.500" fill="${g('dark')}" stroke="#15181d"/>${W('M15 7h5q-.5 12 4 19-9-4-9-19Z', 0.6)}<path d="m27 10 1.600 3.300 3.600.5-2.600 2.500.6 3.600-3.200-1.700-3.200 1.700.6-3.600-2.600-2.500 3.600-.5Z" fill="#c4700a"/>`,
    // a piston on its rod, and a wrench across it
    parts: `${sh()}<path d="M20 21h8l2.500 13a7 7 0 1 1-13 0Z" fill="${g('steel')}" stroke="#4c5866" stroke-width="1.500"/><circle cx="24" cy="37" r="3.300" fill="#39424d"/><path d="M11 7q13-4.500 26 0v17q-13 4-26 0Z" fill="${g('steel')}" stroke="#4c5866" stroke-width="1.500"/><path d="M11 11.500q13 4 26 0m-26 4.500q13 4 26 0" fill="none" stroke="#39424d" stroke-width="2.200"/>${W('M14 7.500q4-1.500 6-1.500v18q-4-.3-6-1Z', 0.7)}
      <path d="M44.500 21.500a8 8 0 0 1-10.300 8.300L20.500 43.600a3.400 3.400 0 0 1-4.900-4.800l13.900-13.700a8 8 0 0 1 9.200-10l-4.300 4.500 1 4 4 1Z" fill="${g('red')}" stroke="#7a1410" stroke-width="1.500"/>`,
    // a chrome wheel under a big wing
    looks: `${sh(24, 15)}<circle cx="24" cy="29" r="15.500" fill="#20242a"/><circle cx="24" cy="29" r="11.500" fill="${g('steel')}" stroke="#4c5866"/><path d="M24 29 21.500 19h5Zm0 0 8.700-5.500 1.600 4.700Zm0 0 7.900 6.600-4 2.900Zm0 0-3.900 9.500-4-2.900Zm0 0-10.300-.8 1.600-4.700Z" fill="#2b2346"/><circle cx="24" cy="29" r="3.200" fill="${g('purple')}" stroke="#38266e"/><path d="M11 10v8m26-8v8" stroke="#38266e" stroke-width="3.500"/><path d="M3 5.500q21-5 42 0V11q-21-4.500-42 0Z" fill="${g('green')}" stroke="#1d5a1a" stroke-width="1.500"/><path d="M2 2.500h3.500V15H2Zm40.500 0H46V15h-3.500Z" fill="${g('purple')}" stroke="#38266e"/>`,
    // steel shelves: boxes, a tire and an oil bottle
    mine: `${sh(24, 20)}<path d="M4 4h4v40H4Zm36 0h4v40h-4Z" fill="${g('blue')}" stroke="#123f80"/><rect x="10" y="9" width="12" height="11" fill="${g('brown')}" stroke="#54300e" stroke-width="1.300"/><path d="M14.500 9h3v5h-3Z" fill="#f4e2b8"/><rect x="24" y="12" width="13" height="8" fill="${g('orange')}" stroke="#96400a" stroke-width="1.300"/>${wheel(17, 31.500, 7)}<path d="M28 26.500v-3h4v3q4 1.500 4 5V38H27v-7Z" fill="${g('green')}" stroke="#1d5a1a" stroke-width="1.300"/><path d="M27 32h9v3.500h-9Z" fill="#fff"/><path d="M2 20h44v4H2Zm0 18.500h44v4H2Z" fill="${g('steel')}" stroke="#4c5866" stroke-width="1.200"/>`,
    garages: `${sh(24, 20)}<path d="M6 19h36v24.500H6Z" fill="${g('white')}" stroke="#6b7a8c" stroke-width="1.500"/><path d="M24 3 46 18.500 43.500 22 24 9 4.500 22 2 18.500Z" fill="${g('red')}" stroke="#7a1410" stroke-width="1.500" stroke-linejoin="round"/><path d="M11 22.500h26v21H11Z" fill="${g('purple')}" stroke="#38266e" stroke-width="1.500"/><path d="M11 27.500h26M11 32.500h26M11 37.500h26" stroke="#38266e" stroke-width="1.500"/><path d="M14 23.800h5v2.600h-5Zm7.500 0h5v2.600h-5Zm7.500 0h5v2.600h-5Z" fill="#dff4ff"/><rect x="21" y="39" width="6" height="2.500" rx="1.200" fill="${g('gold')}"/>`,
    book: `${sh(25, 17)}<path d="M8 8q0-4 4-4h28v33H12q-4 0-4 4Z" fill="${g('red')}" stroke="#7a1410" stroke-width="1.500"/><path d="M12 37h28v6.500H12a3.200 3.200 0 0 1 0-6.500Z" fill="${g('white')}" stroke="#7a1410" stroke-width="1.500"/><path d="M13 39.500h26M13 41.500h26" stroke="#9aa7b5" stroke-width=".8"/><path d="M12.500 4.800h2.500V37h-2.500Z" fill="#7a1410" opacity=".55"/>${W('M16.500 5.500H38v6Q26 12 16.500 18Z', 0.35)}<path d="m27.500 10 3 6.300 6.900.9-5 4.800 1.300 6.900-6.200-3.400-6.200 3.400 1.300-6.900-5-4.800 6.900-.9Z" fill="${g('gold')}" stroke="#8a5a08" stroke-width="1.200" stroke-linejoin="round"/>`,
    // an alarm clock
    wait: `${sh(24, 14)}<path d="m13 38-4 5.500m26-5.500 4 5.500" stroke="#39424d" stroke-width="3.500" stroke-linecap="round"/><path d="M5 15a7 7 0 0 1 11-8Zm38 0A7 7 0 0 0 32 7Z" fill="${g('gold')}" stroke="#8a5a08" stroke-width="1.300"/><circle cx="24" cy="25" r="17.500" fill="${g('teal')}" stroke="#0a5455" stroke-width="1.500"/><circle cx="24" cy="25" r="12.800" fill="${g('white')}" stroke="#0a5455"/><path d="M24 14.500v2.500m0 16v2.500M13.500 25H16m16 0h2.500" stroke="#5a6877" stroke-width="2"/><path d="M24 17.500V25l5.500 3.500" fill="none" stroke="#1d2229" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="25" r="1.800" fill="#d8301f"/>`,
    // ---- the system's own: Start's key, the desktop, the way out
    key: `<circle cx="16" cy="17" r="12" fill="${g('white')}" stroke="#7a3a08" stroke-width="2"/><circle cx="13.500" cy="14" r="4" fill="#a8500c"/><path d="m23 21.500 3.500-3L45 37v7h-7.500v-4H33v-4.500h-4.500V31Z" fill="${g('white')}" stroke="#7a3a08" stroke-width="2" stroke-linejoin="round"/>`,
    desktop: `<rect x="3" y="5" width="42" height="30" rx="3" fill="${g('dark')}" stroke="#15181d" stroke-width="1.500"/><path d="M6.500 8.500h35v23h-35Z" fill="${g('sky')}"/><path d="M6.500 25q9-7 18-2t17-3v11.500h-35Z" fill="${g('green')}"/><path d="M19 35h10l2 6h4v3H13v-3h4Z" fill="${g('steel')}" stroke="#4c5866"/>`,
    leave: `<path d="M9 4h22v40H9Z" fill="${g('dark')}" stroke="#15181d" stroke-width="1.500"/><path d="M9 4 24 9v35H9Z" fill="${g('orange')}" stroke="#7a3a08" stroke-width="1.500"/><circle cx="20.500" cy="26" r="1.800" fill="#fff"/><path d="M28 20.500h8V15l9 9.500-9 9.500v-5.500h-8Z" fill="${g('green')}" stroke="#1d5a1a" stroke-width="1.500" stroke-linejoin="round"/>`,
    // ---- the tray
    sun: `<path d="M24 2v7m0 30v7M2 24h7m30 0h7M8.500 8.500l5 5m21 21 5 5m0-31-5 5m-21 21-5 5" stroke="#ffc21f" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="24" r="11" fill="${g('gold')}" stroke="#d08a0c" stroke-width="1.500"/>`,
    moon: `<path d="M31 5a20 20 0 1 0 12 27A17 17 0 0 1 31 5Z" fill="${g('gold')}" stroke="#b98a1a" stroke-width="1.500"/>`,
    cloud: cloud(),
    rain: `${cloud('steel')}<path d="m16 37-2.500 7m11-7L22 44m11-7-2.500 7" stroke="#4aa8ff" stroke-width="3.500" stroke-linecap="round"/>`,
    snow: `${cloud('steel')}<g fill="#fff" stroke="#6fa8d8"><circle cx="14" cy="40" r="3"/><circle cx="24" cy="42" r="3"/><circle cx="34" cy="40" r="3"/></g>`,
    // ---- the Job Board's own headings
    'job-tow': `${sh(24, 20)}<path d="M3 26h22v-9h9q2 0 3 1.500l4.500 7.500q3.500 1 3.500 4V38H3Z" fill="${g('orange')}" stroke="#96400a" stroke-width="1.500"/><path d="M28.500 20H34l3.500 6h-9Z" fill="${g('sky')}" stroke="#96400a"/><path d="M19 26 5 9.500M5 9.500V16q0 3 2.500 3" fill="none" stroke="#39424d" stroke-width="3" stroke-linecap="round"/>${wheel(12, 38.500, 5.500)}${wheel(36, 38.500, 5.500)}`,
    'job-shop': `<path d="M43 10a11 11 0 0 1-14.500 13.500L15 38.500a5 5 0 0 1-7-7L21.500 18A11 11 0 0 1 35 4l-6.500 6.500 1.500 6 6 1.500Z" fill="${g('steel')}" stroke="#4c5866" stroke-width="2"/><circle cx="11.500" cy="35" r="1.800" fill="#39424d"/>`,
    'job-pizza': `<path d="M4 13Q24 0 44 13l-3 5.500Q24 8 7 18.500Z" fill="${g('brown')}" stroke="#54300e" stroke-width="1.500"/><path d="M7.500 18.500Q24 8.500 40.500 18.500L25 45Z" fill="${g('gold')}" stroke="#b0700a" stroke-width="1.500"/><circle cx="19" cy="20" r="3.600" fill="${g('red')}"/><circle cx="30" cy="21" r="3.600" fill="${g('red')}"/><circle cx="24.500" cy="31" r="3.600" fill="${g('red')}"/>`,
  };
})();
// The pictures go into the page once, the first time the computer is used; after that each is a <use>
function pcArtPut() {
  if ($('pcArt')) return;
  const fills = Object.entries(PC_FILLS).map(([k, [a, b]]) => `<linearGradient id="pcg-${k}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')
    + '<linearGradient id="pcg-shine" x1="0" y1="0" x2="1" y2=".3"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#5a6a7a" stop-opacity=".35"/><stop offset=".7" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#5a6a7a" stop-opacity=".25"/></linearGradient>';
  document.body.insertAdjacentHTML('beforeend', `<svg id="pcArt" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${fills}</defs>${Object.entries(PC_ART).map(([k, a]) => `<symbol id="pci-${k}" viewBox="0 0 48 48">${a}</symbol>`).join('')}</svg>`);
}
const pcIcon = k => PC_ART[k] ? `<svg class="pc-ic" aria-hidden="true"><use href="#pci-${k}"/></svg>` : '';

// The wallpaper: the county on a good morning, the road over the hills to the water tower, and Bill's old truck on it
const PC_WALL = `<svg class="pc-wall" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
  <linearGradient id="pcw-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f86d8"/><stop offset=".6" stop-color="#a6dcf6"/><stop offset=".72" stop-color="#fdf3d2"/></linearGradient>
  <linearGradient id="pcw-1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9cc8a4"/><stop offset="1" stop-color="#6fae7c"/></linearGradient>
  <linearGradient id="pcw-2" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#a8d860"/><stop offset="1" stop-color="#4f9a34"/></linearGradient>
  <linearGradient id="pcw-3" x1="0" y1="0" x2="-.2" y2="1"><stop stop-color="#8fd048"/><stop offset=".5" stop-color="#4ba02e"/><stop offset="1" stop-color="#2a7424"/></linearGradient>
  <radialGradient id="pcw-g"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 0h1200v800H0Z" fill="url(#pcw-s)"/><circle cx="905" cy="395" r="230" fill="url(#pcw-g)"/><circle cx="905" cy="395" r="42" fill="#fffdf0"/>
  <g fill="#fff"><path opacity=".9" d="M610 150q8-34 44-30 16-36 58-26 34-18 58 14 40-4 46 32 26 22-10 26H620q-30-2-10-16Z"/><path opacity=".75" d="M250 250q6-22 30-20 14-26 44-16 26-10 40 12 28 0 28 20 16 14-8 16H262q-26 0-12-12Z"/><path opacity=".8" d="M980 236q4-18 24-16 12-20 36-12 20-6 30 10 22 0 22 16 12 10-6 12H988q-18 0-8-10Z"/></g>
  <path d="M0 520Q130 440 290 492T600 470T900 480T1200 440V800H0Z" fill="url(#pcw-1)"/>
  <g transform="translate(330 424)" stroke="#6d7f8c" stroke-width="3" fill="none"><path d="M8 34 0 92m40-58 8 58M24 38v54M5 62l36 14M43 62 7 76"/><path d="M2 12q22-22 44 0v18q-22 14-44 0Z" fill="#eef3f6"/><path d="M4 21q20 8 40 0" stroke="#d0502a" stroke-width="5"/></g>
  <path d="M0 610Q260 470 560 560T1200 500V800H0Z" fill="url(#pcw-2)"/>
  <g fill="#3a7f32"><circle cx="1050" cy="502" r="21"/><circle cx="1078" cy="494" r="26"/><circle cx="1108" cy="499" r="20"/><circle cx="196" cy="528" r="15"/><circle cx="216" cy="521" r="19"/></g>
  <path d="M0 720Q380 540 760 640T1200 610V800H0Z" fill="url(#pcw-3)"/>
  <path d="M640 800Q720 720 850 690T872 640Q800 612 700 604L709 599Q830 606 900 636T900 700Q800 740 790 800Z" fill="#5d646b"/><path d="M712 800Q760 726 866 694T886 638" fill="none" stroke="#ffd75a" stroke-width="4" stroke-dasharray="20 15"/>
  <path d="M700 604Q650 588 618 566l5-2q36 24 86 35Z" fill="#6c747b"/>
  <g transform="translate(772 672) rotate(-13)"><ellipse cx="46" cy="42" rx="52" ry="6" opacity=".25"/><path d="M0 18h40V4q0-4 4-4h16q4 0 6 3l9 13 15 3q5 1 5 6v12H0Z" fill="#d0402a"/><path d="M0 18h95v5H0Z" fill="#f2e6cc"/><path d="M45 4h14l9 13H45Z" fill="#cfeaf6"/><circle cx="19" cy="37" r="9" fill="#22262b"/><circle cx="19" cy="37" r="4" fill="#dfe5ea"/><circle cx="74" cy="37" r="9" fill="#22262b"/><circle cx="74" cy="37" r="4" fill="#dfe5ea"/></g>
  <g stroke="#f4efe2" stroke-width="6" stroke-linecap="round"><path d="M60 742v-44m80 12v-46m84 18v-46m88 18v-46m92 24v-46"/><path fill="none" stroke-width="4" d="M20 728q200-86 440-104M20 744q200-86 440-104"/></g>
  <g fill="#fff"><circle cx="520" cy="742" r="4"/><circle cx="560" cy="764" r="4"/><circle cx="470" cy="772" r="4"/><circle cx="960" cy="752" r="4"/><circle cx="1010" cy="726" r="4"/><circle cx="1080" cy="764" r="4"/></g><g fill="#ffd83a"><circle cx="540" cy="752" r="4"/><circle cx="980" cy="776" r="4"/><circle cx="1050" cy="744" r="4"/><circle cx="420" cy="756" r="4"/></g></svg>`;

// ---- Sitting down and getting up
function s3PcOpen(app = 'home') {
  SM3.pc = app; GW.keys = {}; MC.room = mcRoom();
  if (document.pointerLockElement) document.exitPointerLock();
  pcArtPut();
  $('s3pc').hidden = false; document.body.classList.add('s3pc');
  s3PcRender();
  if (app === 'home' && !PC_UP) pcBoot();
  PC_UP = true;
}
function s3PcClose() { SM3.pc = null; CART.open = ''; const el = $('s3pc'); if (el) el.hidden = true; document.body.classList.remove('s3pc'); }
const s3PcLeave = () => { s3PcClose(); if (GW.on && s3StoryDue()) s3EnterUnit(); else mcRoomAgain(); };   // (up from the desk: buying your first car there brings Bill over)
// Starting up: under a second (computer.css), the first time you sit down after opening the game. Any key or click ends it
let PC_UP = false;
function pcBoot() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = $('s3pc').querySelector('.pc-win'); if (!w) return;
  w.insertAdjacentHTML('beforeend', `<div class="pc-boot">${pcIcon('key')}<b>${PC_OS}</b><span>Checking the oil...</span><i><s></s></i></div>`);
  w.lastElementChild.addEventListener('animationend', e => { if (e.target.classList.contains('pc-boot')) e.target.remove(); });
}
function pcBootEnd() { const b = $('s3pc').querySelector('.pc-boot'); if (b) b.remove(); return !!b; }

// ---- The Start menu. It opens over the page without drawing it again, so nothing you scrolled to is lost
const pcMenu = () => $('s3pc').querySelector('.pc-menu');
const pcMenuUp = () => { const m = pcMenu(); return !!m && !m.hidden; };
function pcStart(on = !pcMenuUp()) {
  const m = pcMenu(), b = $('s3pc').querySelector('.pc-start'); if (!m || !b) return;
  const had = m.contains(document.activeElement);
  m.hidden = !on; b.classList.toggle('on', on); b.setAttribute('aria-expanded', on);
  if (on) { m.scrollTop = 0; m.querySelector('button').focus({preventScroll: true, focusVisible: false}); } else if (had) b.focus({preventScroll: true, focusVisible: false});
}
function s3PcKey(e) {
  if (bookKey(e)) return true;   // (the Collection Book, open over it)
  if (!SM3.pc) return false;
  if (e.type !== 'keydown') return true;
  const boot = pcBootEnd(), esc = e.code === 'Escape' || e.code === 'Backquote';
  const v = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.code];
  if (!boot && cartKey(e)) return true;   // (out of a shop's cart: 409-z-cart.js)
  if (!boot && csPadKey(e)) return true;   // (left and right turn the car on Curb Appeal: 409-z-cosmetic-site.js)
  if (!boot && mkKey(e)) return true;   // (the Marketplace has a page within its page, and photos to flip: 409-market-page.js)
  if (esc) {   // (one step back at a time: the start-up, the menu, the window, the desk)
    e.preventDefault();
    if (boot) return true;
    if (pcMenuUp()) pcStart(false); else if (SM3.pc === 'home') s3PcLeave(); else { SM3.pc = 'home'; s3PcRender(); }
  } else if (v && (pcMenuUp() || SM3.pc === 'home')) {   // (the arrows go from icon to icon; in a window they scroll as ever)
    e.preventDefault();
    const box = pcMenuUp() ? pcMenu() : $('s3pc').querySelector('.pc-win'), L = padItems(box), at = document.activeElement, to = L.includes(at) ? padNext(at, L, v[0], v[1]) : L[0];
    if (to) { to.focus({focusVisible: true, preventScroll: true}); to.scrollIntoView({block: 'nearest'}); }
  }
  return true;
}

// ---- Drawing it
function pcTray() {
  const N = wxStoryNow(), k = N.fall > 0.02 ? N.snow ? 'snow' : 'rain' : N.cloud > 0.5 ? 'cloud' : s3Night() ? 'moon' : 'sun', used = s3Spaces() - s3Free();
  const say = {snow: 'Snowing now', rain: 'Raining now', cloud: 'Cloudy now', moon: 'A clear night', sun: 'Clear now'}[k];
  return `<div class="pc-tray"><span class="pc-now" title="${say}" role="img" aria-label="${say}">${pcIcon(k)}</span><span><b>${fmt$(CAREER.money)}</b><small title="Garage spaces in use at home">${used}/${s3Spaces()} spaces<i> at home</i></small></span><span><b>${s3TimeText()}</b><small>${s3Today()}</small></span></div>`;
}
function pcDesk() {
  return `<div class="pc-body pc-desk"><div class="pc-icons">${Object.entries(PC_APPS).map(([k, A]) => `<button type="button" data-pc="${k}" title="${s3HomeSay(A.say)}">${pcIcon(k)}<b>${A.name}</b></button>`).join('')}</div>
    <div class="pc-side">${wxForecast()}<div class="pc-sticky"><b>From Bill</b>Sleep on the cot to end the day. New listings come in each morning. Dealers are east of the Beltway, by the mall. My garage is just across the road from you: come over and I'll teach you to wrench. Order parts and tools on CrankCase, and use my bay for the big jobs. Wheels and wings are on Curb Appeal, if you must.</div></div></div>`;
}
function s3PcRender(note = '') {
  const el = $('s3pc'), home = !PC_APPS[SM3.pc], A = PC_APPS[SM3.pc];
  note = s3HomeSay(note);   // ("your unit", if home is somewhere else now: the words only, never the page around them)
  const say = note ? `<div class="pc-note" role="status">${note}</div>` : '';
  const page = home ? pcDesk() + say : `<div class="pc-app"><div class="pc-bar">${pcIcon(SM3.pc)}<b>${A.name}</b><button type="button" class="pc-x" data-pc="home">${mkSite() && MKP.open || CART.open ? 'Close' : 'Close (Esc)'}</button></div>${say}<div class="pc-body">${s3HomeSay(A.page())}</div></div>`;
  const menu = `<div class="pc-menu" role="dialog" aria-label="Start menu" hidden><div class="pc-who">${pcIcon('key')}<span><b>${PC_OS}</b><small>${S3_GARAGES[s3GarIn()].name}</small></span></div>
    <div class="pc-list">${Object.entries(PC_APPS).map(([k, P]) => `<button type="button" data-pc="${k}">${pcIcon(k)}<span><b>${P.name}</b><small>${s3HomeSay(P.say)}</small></span></button>`).join('')}</div>
    <div class="pc-foot">${home ? '' : `<button type="button" data-pc="home">${pcIcon('desktop')}Desktop</button>`}<button type="button" data-pc="close">${pcIcon('leave')}Leave the desk</button></div></div>`;
  el.innerHTML = `<div class="pc-win">${PC_WALL}<div class="pc-room">${page}</div>${menu}<div class="pc-task"><button type="button" class="pc-start" data-pc="start" aria-haspopup="true" aria-expanded="false">${pcIcon('key')}<b>Start</b></button>
    <div class="pc-open">${home ? '' : `<span>${pcIcon(SM3.pc)}<b>${A.name}</b></span>`}</div>${pcTray()}<button type="button" class="pc-leave" data-pc="close" title="Leave the desk">${pcIcon('leave')}<b>${home ? 'Leave (Esc)' : 'Leave'}</b></button></div></div>`;
}
document.addEventListener('click', e => {
  if (!SM3.pc || !e.target.closest('#s3pc')) return;
  if (pcBootEnd() && e.isTrusted) return;   // (a click during the start-up only ends it)
  const b = e.target.closest('[data-pc]');
  if (pcMenuUp() && !e.target.closest('.pc-menu') && !(b && b.dataset.pc === 'start')) pcStart(false);   // (a click anywhere else puts the menu away)
  if (!b || b.disabled) return;
  const k = b.dataset.pc, A = PC_APPS[k];
  if (k === 'start') { pcStart(); return; }
  if (k === 'close') { s3PcLeave(); return; }
  if (A && A.open) { pcStart(false); A.open(); return; }
  if (k === 'home' || A) { SM3.pc = k; s3PcRender(); return; }
  if (k === 'buy') {
    const c = s3MarketBuy(CAREER.market.list[Number(b.dataset.i)]); if (!c) return;   // (409-meetups.js)
    s3GarAgain(); s3PcOpen('market');   // (rebuilt with the new car parked)
    s3PcRender(`Bought: ${carTitle(c)}. The seller dropped it off at your unit.`);
    return;
  }
  if (k === 'bid' || k === 'bidjump') { const a = CAREER.auctions[Number(b.dataset.i)]; const msg = s3Bid(a, k === 'bidjump' ? s3Jump(a) : 0); careerSave(); const y = mkBody().scrollTop; s3PcRender(msg); mkBody().scrollTop = y; const again = $('s3pc').querySelector('[data-pc="bid"]:not(:disabled),[data-mkp="back"]'); if (again) again.focus({preventScroll: true, focusVisible: false}); }   // (still at the same lot)
});

// ---- The same picture on the monitor in the room (408 and 409-garages.js put it on the desk): sky, sun, hills, the taskbar
function s3PcScreen(M) {
  gwBox(M, 0.2, 0.21, 1.58, 2.02, 0.79, 1.13, '#5fb4ee', 18);
  gwBox(M, 0.21, 0.211, 1.58, 2.02, 0.815, 0.9, '#58a838', 18);
  gwBox(M, 0.21, 0.212, 1.72, 2.02, 0.9, 0.93, '#7cc44a', 18); gwBox(M, 0.21, 0.212, 1.8, 1.93, 0.93, 0.945, '#7cc44a', 18);
  gwBox(M, 0.21, 0.212, 1.8, 1.92, 1.05, 1.075, '#f4fbff', 18); gwBox(M, 0.21, 0.212, 1.83, 1.89, 1.075, 1.09, '#f4fbff', 18);
  gwBox(M, 0.21, 0.213, 1.58, 2.02, 0.79, 0.815, '#12777c', 18);
  for (let i = 0; i < 6; i++) { const c = ['#2f7ad8', '#d8692a', '#3a9a4a', '#e0b72a', '#b8322a', '#6a5a8a'][i], y = PC_LEFT(0.03 + (i > 2 ? 0.045 : 0)), z = 1.08 - i % 3 * 0.05; gwBox(M, 0.21, 0.213, y - 0.011, y + 0.011, z, z + 0.022, c, 18); }
  gwBox(M, 0.21, 0.214, PC_LEFT(0.035) - 0.035, PC_LEFT(0.035) + 0.035, 0.79, 0.815, '#f08a24', 18);
}
const PC_LEFT = d => 2.02 - d;   // (how far in from the screen's left edge, as you sit at it)
