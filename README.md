# Pickup Trial

A manual-transmission driving sim in a single HTML file: a career with a used-car market, Bill's Shop, pizza deliveries and race series, an open world, plus a Test Track with 129 vehicles. Keyboard controls, desktop browsers.

Play it at https://billjimbo.github.io/pickupGame/ or open `index.html` in a browser.

## Working on it

`index.html` is built from the sources in `src/`: the page, the styles, and the game script in numbered files, with one file per car under `src/js/025-cars/`. Edit `src/`, never `index.html`, then rebuild and commit both:

```
node tools/build.mjs --check
```

It needs Node 20 or later and nothing else. `node tools/car-check.mjs <car id>` checks a car's model and draws previews of it. `CLAUDE.md` has the details.
