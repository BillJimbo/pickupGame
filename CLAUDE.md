# Pickup Game

A browser driving game (stick-shift trials, test track, open world, career/story) that ships as **one
self-contained HTML file**. No dependencies, no bundler, no assets: everything is drawn and synthesized in code.

## Layout

| Path | What it is |
| --- | --- |
| `src/index.html` | The page: head, DOM, SVG icons. Holds the `/* @build:css */` and `/* @build:js */` markers. |
| `src/css/*.css` | Styles, joined in filename order. |
| `src/js/NNN-name.js` | The game script, joined in path order (see below). |
| `src/js/025-cars/<family>/<id>.js` | **One file per car** (see "Cars" below). `025-cars/zz-*.js` hold the family table and the final ordering. |
| `tools/build.mjs` | Compiles `src/` into `index.html`; `--check` also syntax-checks and load-runs it. |
| `tools/car-check.mjs`, `tools/lib/` | Checks a car's model and draws PNG previews of it in node (see "Authoring a car"). |
| `index.html` | **Build output. Never edit by hand.** This is the deliverable, served by GitHub Pages; commit it with `src/`. |

The game before it was split into `src/` is `index.html` at commit `fe556d5` (`git show fe556d5:index.html`): use that
as the reference for how anything used to look or behave.

## Build and check

```
node tools/build.mjs --check
```

Builds `index.html`, syntax-checks the joined script, then runs the whole script once in node with a do-nothing
stand-in for the browser ("load run OK (N cars, M added with defineCar)"). Every top-level statement runs, so a bad
car definition or a table naming an unknown car fails here, reported as `src/js/<file>:<line>`. Always rebuild after
editing `src/`, and open `index.html` in a browser to confirm the title screen loads with no console errors before calling work done.
There is no test suite; verification is the check plus driving the real page. The build makes LF line endings whatever
the sources have (a Windows checkout with `core.autocrlf` gives CRLF files).

Testing in a browser: serve a copy of `index.html` from a scratch folder (`python -m http.server <port> --bind
127.0.0.1`); `localStorage` (saves) is per origin, so serving the original (`git show fe556d5:index.html > orig.html`)
from the same port lets you make a save in the original and load it in the new build. In a hidden or background tab `requestAnimationFrame` does not fire, so
nothing moves: drive frames by hand, replacing `window.requestAnimationFrame` with a no-op and calling `frame(t)` with
your own steadily rising `t` (keys: dispatch `KeyboardEvent`s on `window`; the game reads `e.code`). Replace rAF
*before* your clock runs ahead of `performance.now()`: one already-queued real frame arriving with `now < last` gives
`physics()` a negative step and the car explodes (a harness artifact, not a game bug).

## Rules that matter

- **One script scope.** Every file in `src/js` is concatenated into a single `<script id="game">`. Top-level
  `const`/`let`/`function` are shared globals, and **path order is load order**: files (subfolders included) are
  sorted by their path relative to `src/js`, written with `/` and compared as plain strings, so
  `025-cars/corvette/vette1.js` loads between `020-*.js` and `030-*.js`. A top-level statement can only use a
  `const`/`let` declared in an earlier file (function bodies can reference later ones). No `import`/`export`,
  no modules. Each file must still parse on its own (`node --check src/js/<file>`).
- **Adding a file:** pick a number that sorts where it must load (the numbering leaves gaps of 10). Boot code
  (`showTitle()`, `requestAnimationFrame(frame)`) is at the end of `410-story-and-boot.js` and must stay last, so
  new files need a prefix below 410 unless they only define things used after boot.
- **Single file out.** Nothing may be loaded at runtime from a separate file: no external JS, images, audio or
  JSON. (The Google Fonts `<link>` is the one existing exception, and the game works without it.)
- **Section names are historical.** Files were cut at the original `/* ---------- section ---------- */` headers,
  and several hold more than their name says (for example `040-transmissions.js` also has `effCar` and `SAFETY`;
  `410-story-and-boot.js` also has the racing line, tuning parts, paint rows and mods panels). Grep
  before assuming where something lives.
- **Some lines are thousands of characters long** (data tables). Use targeted greps or `cut -c` rather than
  reading those lines whole.
- `DEV = true` in `010-core-and-base-cars.js` opens every car and part on the Test Track.
- Saves live in `localStorage` (`pt-settings` and the career save): write with `saveWrite`, read with `saveRead`
  (`012-save-guard.js`), which survive a full browser. Keep old saves loading: add new fields with
  defaults rather than renaming existing ones.

## Cars: one car per file

**Rule: one car, one file, `src/js/025-cars/<family>/<id>.js`.** Adding a car never needs an edit to a shared table.
Family folders: `toyota-pickup tacoma tundra 4runner land-cruiser corolla celica supra cr-v rx-7 mazda-go skyline
explorer corvette caprice grand-am gto g8 rabbit cabrio beetle impreza mustang`, plus `misc-<make>` (`misc-toyota`,
`misc-chevrolet`, `misc-dodge`, `misc-horse`...) for one-offs. Put a new generation in its family's folder (create the
folder for a new family).

The roster: 171 drivable machines (`ROSTER` rows; 35 of them are the motorcycles below) plus `trailer53` (defined in the boot file, towed only, no roster row).
79 are the original cars; 57 are `defineCar` cars (the Ford Escape `escape04`, in `misc-ford/`, and the Mustangs `mustang67 mustang78 mustang03 mustang07 mustang18 mustang24`, in `mustang/` with `fox87` as the third generation, besides these): Toyota Pickup `hilux69 hilux75 hilux81 hilux86` (with `pickup`,
`pickup4x4`), Tacoma `tacoma98 tacoma09 tacoma18 tacoma24`, Tundra `t100 tundra03 tundra10 tundra22`, 4Runner `runner86
runner92 runner99 runner06 runner14 runner25`, Corolla `corolla68 corolla72 corolla77 corolla81 corolla85 corolla90
corolla95 corolla00 corolla05 corolla10 corolla16 corolla20 grcorolla23` (with `ae86`), Land Cruiser `lc25 lc40 lc55
lc60 lc70 lc80 lc100 lc200 lc300 lc250`, Pontiac GTO `gto64 gto67 gto69 gto73 gto74 gto04`, Pontiac G8 `g8 g8gxp`, and
`g6` (in the `'Pontiac Grand Am'` family, `grand-am/g6.js`). Every car except the horse, buggy, Boom, the bikes/trikes and
the trailer has a hand-written `car.smooth` and a box model at the wrc99 level (86-146 boxes); all pass `car-check`.

- **Machinery stays in `020-roster-cars.js`:** `GATES`, `makeCurve`, `rosterCar`, the parts DSL (`full`, `sym`,
  `parts`, `nose`), `horseParts`/`buggyParts`/`boomParts`, and the registry (`defineCar`, `CAR_DEFS`, `mergeCarDefs`,
  `afterCars`, `defaultStarter`). Car files may use anything declared in `010` and `020`.
- **The 79 existing cars** are plain `CARS.<id> = rosterCar('<id>', {...});` files, and their rows are still in the
  shared tables (`ENGINE_INFO`, `SWAPS`, `ENGINE_COST`, `MAKER` in `030`; `AUTO_BOX`, `SAFETY`... in `040`; `SOUND`,
  `STARTERS`, `ESL_BY_KEY` in `070`; `ROSTER` in `310`; ...). `pickup`, `celica` and `ram` keep their physics in
  `const CARS` (`010`); their files hold only their outside model, side view and cab (`CEL_POP_BOXES` is in `celica.js`).
- **New cars use `defineCar`** (below): everything in the one file, merged into each table by one `mergeCarDefs`
  line placed right after that table is declared. Never add a new car to the shared tables by hand.
- **Load order inside `025-cars`:** folders and files load alphabetically, then `zz-families.js`, then `zz-order.js`.
  A car file must not read another car at top level (the other may load later). For a variant built from a sibling,
  wrap the work in `afterCars(() => { ... })`: it runs in `zz-order.js` once every car has loaded (see
  `mazda-go/ginogo.js`). Derive from the sibling's raw options, `CAR_DEFS.<id>.car`, not from `CARS.<id>` (a built car
  carries computed fields such as `curve`, `a`, `b` and `specs` that would override the new figures).
- **CARS order is fixed:** `zz-order.js` re-orders `CARS` after all files: `CAR_ORDER` (the 79 original cars, in their
  original order), then defineCar cars in definition order. ROSTER rows from defineCar are appended after the existing
  rows in the same order. A new car does not go in `CAR_ORDER`.
- **Families** (for the grouped car browser): `CAR_FAMILY[id] = {family, gen}` in `025-cars/zz-families.js` covers the
  existing cars (e.g. `vette1`..`vette8` are `'Chevrolet Corvette'` `'C1'`..`'C8'`; `celica`/`alltrac91` are `'Toyota
  Celica'` `'ST'`/`'All-Trac Turbo'`; one-car families are listed too). `familyOf(id)` returns `{family, gen}` for any
  car (defineCar's own, then the table, then a one-car family from its roster name). A new generation must spell its
  family exactly as the table does (`'Toyota Pickup'`, `'Toyota Corolla'`, `'Pontiac Grand Am'`, `'Chevrolet Caprice'`...).

### defineCar(id, def)

`id`: lower-case letters and digits (used as an object key and in DOM ids). It throws `defineCar('<id>'): ...` naming
the missing or malformed field, so `node tools/build.mjs --check` fails at once. Fields (see the comment above
`defineCar` in `020-roster-cars.js` for the full list):

| Field | Required | Goes to | Default |
| --- | --- | --- | --- |
| `car` | yes | `CARS[id] = rosterCar(id, car)` | must have `short year drive mass r fd gears hp hpRpm peakTq tqPeak idle redline gaugeMax wb front cyl grip eyeH paint engine note blurb shape ix` (shape with a `'g'` glass part unless `cab` is given). Any other key (`cab3d`, `smooth`, flags) is kept on the car. |
| `roster` | yes | a `ROSTER` row `{id, body: id, ...}` | needs `tier name price`; `year hp kg drive paint` default to the car's, `years` to `[year, year]`; optional `factory`, `noAI`, `special` |
| `family` | yes | `familyOf` | - |
| `gen` | | `familyOf` | the roster year |
| `engine` | yes | `ENGINE_INFO` `[name, kg]` | - |
| `maker` | yes | `MAKER` (swap labor) | - |
| `engineCost` | | `ENGINE_COST` | $10 per hp, at least $500 |
| `swaps` / `swapInto` | | `SWAPS[id]` / appended to `SWAPS[other]` | none |
| `sound` | | `SOUND`: `'twincam'`, `['twincam', {rasp: 0.7}]` (a `VOICE` or `SOUND` name, with overrides) or a voice object | picked from cylinders, fuel, diesel, electric |
| `esl` | | `ESL_BY_KEY` (an `ESL_PRESETS` name) | chosen at run time by `eslPresetFor` |
| `starter` | | `STARTERS` | `defaultStarter(car)` from cylinders and age |
| `autoBox`, `factoryBox` | | `AUTO_BOX`, `FACTORY_BOX` (`'auto'` needs `autoBox`) | manual only |
| `dct`, `cvt` | | `DCT_OPTION`, `CVT_OPTION` | none |
| `safety` | | `SAFETY` (`'abs'` or `'abs tcs'`) | none |
| `cab` | | `CAB3D` (hand-set eye) | worked out from `shape` + `ix` |
| `truck` / `suv` | | `isTruck` / `SUVS` (race series) | no |
| `traffic` / `parked` | | `NIGHT_TRAFFIC_CARS` / `WB_PARKED` | no |
| `cabin` | | `CABIN[id]` (241, the smooth cabin) | worked out |
| `gauges` | | `GC_CARS[id]` (233, the gauge cluster) | worked out from make, year and top speed |
| `badge` | | `MAKE_BADGE` (310), as `[make, svg]`: our own drawing, never a real logo | none |

Worked example (shortened, figures illustrative; the real `src/js/025-cars/corolla/corolla85.js` is the full model with
`dims`, `smooth` and `cab3d`):

```js
// The 1985 Corolla sedan (E80, front drive): the 4A-C 1.6 on a carburetor, a five-speed, 4.14 m long
defineCar('corolla85', {
  car: {
    fuel: 'carb',
    short: 'Corolla', year: 1985, drive: 'front', mass: 940, r: 0.29, fd: 3.72, gears: [3.545, 1.904, 1.31, 0.969, 0.815], rev: 3.25,
    hp: 90, hpRpm: 4800, peakTq: 115, tqPeak: 2800, idle: 750, redline: 6000, gaugeMax: 8000, wb: 2.43, front: 0.62, cyl: 4,
    grip: [0.84, 0.84], eyeH: 1.1, paint: '#b8b2a4', lowFrac: 0.66,
    engine: '4A-C 1.6 carbureted: 90 hp at 4,800 rpm, 115 Nm at 2,800 rpm', note: 'Light, honest and slow. It will outlive you',
    blurb: 'A 1985 Corolla sedan: front drive, a carbureted 1.6 and a five-speed. The car everybody\'s aunt had.',
    shape: {track: 0.7, tw: 0.09, axles: [-1.2, 1.23], parts: parts(
      nose(1.75, 2.1, 0.82, 0.28, 0.72), full('p', -2.07, 1.75, 0.83, 0.28, 0.82),
      full('g', -1.0, 0.95, 0.76, 0.82, 1.36), full('r', -0.95, 0.6, 0.74, 1.36, 1.4),
      sym('hl', 2.08, 2.1, 0.45, 0.78, 0.55, 0.68), sym('tl', -2.09, -2.07, 0.45, 0.82, 0.55, 0.72))},
    ix: {dash: '#2a2a2c', trim: '#3a3a3e', hoodY: 0.64, wheel: 4, cluster: 'box'}
  },
  roster: {tier: 1, name: 'Toyota Corolla DX', price: 1600, years: [1984, 1987]},
  family: 'Toyota Corolla', gen: 'E80 sedan',
  engine: ['Toyota 4A-C 1.6', 115], maker: 'toyota', engineCost: 700,
  swaps: ['ae86', 'celica'], swapInto: ['ae86'],
  sound: ['sohc', {rasp: 0.5}],
  autoBox: {gears: [2.81, 1.55, 1.0, 0.69]},
  traffic: true, parked: true
});
```

A real car file should model the car to the `wrc99` level (80-120 boxes, accurate dimensions); this example is short.
Patterns the real car files use:
- Helpers and a shared parts list stay out of the one script scope: wrap the file in `{ ... }` or an IIFE (`const P =
  parts(...)` used by both `shape` and `cab3d`).
- Stepped glass: set `CARS.<id>.cab3d = {parts}` after the call, the shape's parts with the stepped windshield replaced
  by one pane (and a roof part reaching the header, so `cabGeom` finds a roof), as `impreza/wrc99.js` does.
- Smooth decals that cross the centre of a blunt nose or tail stretch (the decal mapper measures arc length from the tip):
  make badges, plates and garnishes there smooth `parts` boxes instead. `lens` tail decals draw white: use plain `'red'`.
- Swaps among a whole family: an `afterCars` hook pushing onto `CAR_DEFS.<id>.swaps` (see `land-cruiser/lc60.js`).
- Gears: only gears 1-8 have keys (`ACTIONS` in 290). A 9- or 10-speed automatic works (`gearKeys` in 060 lists 1-8;
  the box shifts itself), but a manual must have at most 8 forward ratios. `lc300` plays its 10-speed as 8 ratios;
  `tundra22` keeps its real 10-speed automatic.
To check a new car in the page: the Test Track lists it inside its family (open the family's card), `familyOf('corolla85')`
gives its family, and every table above has its entry.

### Motorcycles (`022-bike-kit.js`, `defineBike`)

One file per bike like the cars, but written with `defineBike(id, {...})`, which works out the box model (wheels, fork, frame,
engine, tank, seat, pipes, racks, rider) from a short `model` block (wheelbase, rake, seat height, bar, tank, `ff`/`rf` fenders,
`pipe`, `lamp`, `lid`, `extra` boxes...) and calls `defineCar`. Folders: `honda-ct/` (the CT series: `ct200 ct90 ct50 ct70 ct125
ct110 ct250 ct185 motra ct200ag ctx200 trail125`), `honda-mx/`, and `misc-<make>/`. Test for one with `isBike(id)` (410);
`car.dirtBike` marks the dirt bikes and `noLights` the race bikes. `242-bike-view.js` draws the rider's view. Parts come from
`BIKE_PARTS` (410), low range (`lowRange`, the CT90/110's sub-transmission) is the 4x4's. Physics (090): a slide model that lets
the rear step out and saves it, a crash only after hanging on the limit, wheelies trimmed by `whTrim`/`whSave`, and in the air
the gas lifts the nose and the brake drops it. AI riders: 400 (`aiAir` for the jumps; `makeField` leaves bikes out unless
`series.bikes`; bikes corner at 0.8 of a car's `aiLatG`). `car-check` warns about single lamps on every bike: expected.

### Motocross tracks (`045-motocross.js`, map kinds `mx` and `coyote`)

Quarry Hill (`mx`, 1.2 km) and Coyote Hills (`coyote`, a 2.1 km course round a freeride ground). Each is an entry in
`MX_TRACKS`: its route, the land's `base` height, and its `jumps` (table, double, triple, rollers), each placed by a spot on
the track; Coyote Hills adds `rows` of free-standing jumps, a `bowl` and a `hill` (`mxParkZ`). `mxBuild` makes one 2 m height
grid per track, with berms, once; `mxElev(x, y, kind)`, `mxBerm`. Test for either with `isMxMap()`. In the open world keep a
track's region offset even, so the grid lines up with the ground mesh. A new `WORLD_LINKS` road goes at the end of the list
(the roads' bends come from one seeded generator, in order).

### Raceways and the drift park (`047-raceways.js`, `177-raceway-scenery.js`, `403-drift.js`)

Four paved tracks (map kinds `lakeside kestrel mesa drift`), each one entry in `RACEWAYS`: control points `[x, y, height]`, half
width `rw`, `pit` (the stretch of the start straight, which runs along +x, with the buildings), trees, sky, and flags `lake`,
`desert`, `paved` (run-off width), `drift`. `rwBuild` works the rest out from the bends: per 2 m and side, `edge` has a curb (1),
a gravel trap (2) and a tire wall (4). `rwLook(x, y)` gives offset and distance along; `rwSurface` the surface code (26 curb red,
27 gravel, 28 run-off, 29 pit lane and paddock); `rwPaved` is what physics counts as road. The ground shader draws them in mode 6
(offsets 9 cm a step in the aux texture's R, curb stripes in B). `racewayData` makes everything standing, once a track, with its
solids for `townSolids`. **A new raceway is one more `RACEWAYS` entry and its button in `index.html`**; keep other stretches
70 m apart and the infield side (+y) of the start straight clear for 45 m. Test for one with `isRaceway()`.
Drift scoring (`driftStep` from the main loop, `driftHud`) runs only in a free drive on `drift`; bests are in `pt-drift`. At night
the park is floodlit: `rwFloodK()` (0-1) mixes the night grade toward `RW_FLOOD` in `todMulNow`.
In the open world they are regions like any other. `racewayData`/`townSolids` keep a second copy there (`rwKey`: `'drift@'`) with
nothing standing on a county road; `driftHere()` is the park while your car is on its grounds. World tiles draw them through mode 4:
the second aux texture's A marks a raceway and its B holds the curbs. A `WORLD_LINKS` end can be a spot on a track (`{r, u, side}`:
pick one with no curb, trap or wall) or another county road (`{link: [a, b]}`, second end only), and a third element `{bow}`
fixes how far a long road bends, so it draws nothing from the seed.

### Authoring a car: see it and check it (`tools/car-check.mjs`)

```
node tools/car-check.mjs <id> [<id> ...] [--out <dir>] [--no-smooth] [--no-png] [--paint #rrggbb] [--brief]
```

Loads `src/js` in node without a browser (the boot file is not run; a file another agent has half-edited is skipped
with a `load:` line, and a skipped original car gets a stand-in), checks each car, and draws two PNG contact sheets,
`<id>-box.png` and `<id>-smooth.png`: side (1 m grid, axles marked), front, rear, top, front-3/4 from the right,
rear-3/4 from the left, with the figures in the header and the warnings in a notes panel. They go to `<OS temp>/previews`
(printed at the end) unless `--out` says otherwise; never write them into the project. **Open both PNGs (Read tool)
after every change to a model.** About a second a car; exit code 1 when anything FAILs. Give a new car its real size
as `car.dims = {len, wid, hgt}` (meters, width without mirrors) so the size check has something to compare.

FAIL (must fix) / WARN (fix, or say in a comment why not) / INFO (report):
- **load, fields, tables:** the car's file loads (FAIL, with file:line); defineCar's required fields, `drive`, `paint`
  (FAIL); odd figures, gears that do not fall (WARN); its `ROSTER` row, `ENGINE_INFO`, `ENGINE_COST`, `MAKER` (FAIL).
- **boxes:** every part `[kind, u0, u1, v0, v1, z0, z1]` has a known kind, finite numbers, u0 < u1, v0 < v1, z0 < z1
  (FAIL); boxes under 2 mm, below the ground or repeated (WARN); boxes without a mirror twin (INFO).
- **size and wheels:** length, width and height against `car.dims` (WARN past 1.5% or 3 cm, FAIL past 6%); axles
  against `wb` (WARN past 1 cm, FAIL past 5 cm); u = 0 at mid-wheelbase, boxes cutting into a tire's lower half, the
  arch edge more than 12 cm into or 15 cm above the tire top, a tire face more than 2 cm outside or 12 cm inside the
  body (WARN).
- **lamps:** two headlamp spots from `hl`/`hlt`/`pl` parts with u1 > 0.3 and two tail-lamp spots from `tl` with
  u0 < -0.3, as `lampSpots` needs (FAIL); lamp faces hidden behind another box (WARN).
- **cockpit:** `cabGeom` (or the `CAB3D` eye) finds a windshield, and the eye is behind it, above the belt, under the
  roof and inside the glass (FAIL); a forward glass step it did not pick (add `cab3d` with one pane, as `wrc99`), no
  roof found (drawn open-topped), the eye inside a box (WARN).
- **bumpers and damage:** a front and a rear bumper `damagePlan` can sag and drop (WARN); a `p`/`s` box, and
  `damagePlan` running (FAIL).
- **detail:** a score against the wrc99 checklist (bumpers, splitter, grille, head, fog and corner lamps, badge,
  hood/cowl, arches/flares, wheel wells, sills, mirrors, door handles, pillars, stepped glass, rear window, roof, tail
  lamps and panel, plate, exhaust) listing what is missing (INFO); fewer than 60 boxes (WARN).
- **smooth:** `car.smooth`'s required fields and nose/tail order (FAIL); knots whose u does not rise, a greenhouse
  wider than the body, an arch smaller or lower than the tire, a tire outside the body, `smooth.axles` not matching
  `shape.axles`, unknown materials or part types (WARN); both levels of detail build with no NaN or bad index (FAIL)
  and no degenerate triangles (WARN); the body's box within 5 cm of the box model's (WARN).

Expected results over the whole roster (all ids, `--no-png --brief`): every car PASSes with 0 FAIL. The only WARNs are
lamp spots on the horse, buggy and Boom (no lamps) and the bikes/trikes (`atc110`, `cr250`, `mazdago`, `ginogo`: one
headlamp, one tail lamp), and `pickup4x4` (its 33s stand outside the body on purpose, under the flares). `trailer53` is not a roster car (no physics, tables or cockpit) and FAILs those checks by
design; leave it out of sweeps.

### Car browser (`395-car-browser.js`)

The Test Track / Open World / Multiplayer car list (`#garage .cars`) is built from `ROSTER` + `familyOf` at load by
`buildRosterCards()`; there are no hand-written cards in `index.html`. A one-car family is a plain `.car-card`; a bigger
family is a `.car-fam` (picture of its `FAMILY_FACE` or newest model, name, year span, a `[data-gen]` chip per model)
that opens full width onto its models' cards, **built the first time it opens** (`famOpen` -> `carCardHtml` ->
`cbFinish`: `buildModLists(root)` and `lockCard`). So a car's card, `[data-car="id"]` and `ul#spec-<id>` may not exist:
guard every `$('spec-' + id)` / `querySelector`. **Every car card is written by `carCardHtml(id)`** (its comment lists
the parts and hooks): add a new per-car panel there. `[data-car]` means a Drive button only (one delegated listener on
`#garage` in 410). Sort/favorites/locks (`sortGarage`, `applyGarageLocks` in 310) call `sortCarBrowser`, `lockCard`; a family sorts by its (unlocked) models, lifts if any model is a
favorite, and is locked only when all its models are. `FAMILY_FACE` (top of 395) names a family's picture car when its
newest model is not the iconic one. Known: an open family spans the full row, so the cell after the card before it can
stay empty (dense packing would reorder cards).

**The car map** (`398-car-map.js`) is what opens first: a world map, then a nation's makes, then the list above, plus the
favorites' island and the search. `cmShows(id)` decides what `filterCarBrowser` lists. **A new make goes in its brand's
nation in `NATIONS` (`397-car-map-data.js`)**; one that is missing still shows, on the Uncharted Isle. `CB.flat`
(favorites, short searches) lists cars without their family cards.

**Smooth card pictures** (`396-card-shots.js`): with Car models: Realistic on the WebGL renderer, each card's and
family face's box picture is covered by a still of its smooth body (`smShot`: the smooth shader rendered from a front
three-quarter view into the top-left of `GLT.cv`, copied out as a data URL, GL state put back), cached by car, paint
and cosmetic set (`SHOT.cache`), one per timer tick. The `<svg>` stays in the page with class `sm-hid`, so `paintCard`,
`famRefresh` and anything reading `:scope > svg` work unchanged; a MutationObserver on `#garage` re-scans. Family
pictures carry their car as `.fam-pic[data-face]`.
The market's and My Garage's photos (`marketPhoto`, 320) do the same through `mktShotTag`: a flat side view
(`smShot` with `side` = the photo's crop box in meters, a 60 m long lens) framed exactly as the box drawing, so the
condition marks (rust, primer, dent, grime) still land in place; the box drawing waits under it in `g.sm-box` until
`mktShotWork` fills the `<image class="sm-mkt">`.

### Cosmetic mods (`405-cosmetics.js`)

Parts that change how a car looks and drives. Test Track: each card's "Cosmetic mods" panel (`cosmCardHtml`, filled by
`buildCosmLists` from `buildModLists`), saved in `MODS[id]`. Career: Bill's Shop, a second rig under the tuning one
(`cosmShopHtml`; prices x `tierMul`, bought tiers kept in `car.owned`, unlocked for the Test Track by `noteUnlocks`).
Each category is a flat key of the same mod set holding a tier number (0 / absent = stock), so older saves load
unchanged. Every part is placed from the car's own box model (`cosmGeom`: axles, tail deck, roof, bed, nose, hood,
sills), and `cosmBody` sorts it into pickup / suv / roadster / super / sports / car (`truck` = pickup or SUV) for which
tiers fit (`cosmFits`; unfitting tiers show dimmed). No cosmetics: bikes, trikes, the horse, buggy, Boom, the semi
(duals), the Ram (no shape), the trailer. A car whose own model has a rack on the roof gets no Roof category; one with a
roll bar in its bed (`shape.bedBar`, pickup4x4) gets the roof racks but not the bed-rack box and tent.

| Category (key) | Tiers: kg, downforce at 100 mph, drag area | Other effects |
| --- | --- | --- |
| Rear spoiler (`wing`) | lip 2 kg 60 N -0.005 m2 (tailgate lip on a pickup 30 N; roof spoiler on a truck or hatch); ducktail 4 kg 200 N; pedestal wing 8 kg 300 N +0.05; big GT wing 12 kg 900 N +0.10; whale tail 9 kg 320 N | trucks: lip only; no ducktail or whale tail on a hatch |
| Front aero (`splitter`) | air dam 3 kg 100 N -0.01; splitter 5 kg 250 N +0.01; race splitter and canards 7 kg 450 N +0.03 | no race splitter on trucks |
| Side skirts (`skirts`) | skirts 6 kg 40 N -0.005 (running boards on a truck: 14 kg, +0.01); side pipes 12 kg | pipes: not on an electric, looks only |
| Fenders (`flares`) | flares 6 kg (+1 kg per tire) +0.01; widebody 22 kg (+2 per tire) +0.03 | track +3 / +6 cm, tires +1 / +2.5 cm wide, grip x1.03 / 1.06 |
| Ride height (`ride`) | lowered -3.5 cm; slammed -7 cm; lifted +5 cm; big lift +15 cm (trucks only, 60 kg) | CG, roll, load transfer, dirt drag and grip, wading, eye height, under-car lift or downforce (+/-30-80 N per axle) |
| Wheels (`rims`) | steel; 5-spoke +1 in (radius +0.5%); mesh +2 in (+1%); deep-dish; beadlock off-road (+8% radius, +12 kg per tire; trucks / AWD only); wire wheels; turbofans; bronze twin-spoke (2.5 kg a wheel lighter); big chrome +4 in (+1.5%, 22 kg) | rolling radius = gearing; rotating mass (`CFG.mRot`); grip, tire width and track; beadlocks: road grip x0.95, much better off road; turbofans cool the brakes up to 15% faster (`CFG.brakeFan`) |
| Roof (`rack`) | rack 15 kg +0.04; rack and light bar 22 kg +0.07; cargo box 30 kg +0.12; roof tent 65 kg +0.20 (trucks only; on a pickup the box and tent sit on a bed rack, drag x0.6); surf rack 18 kg; sport bar and lamps 28 kg (pickups with a plain bed) | raises the CG; the light bar and the sport bar's lamps light the road; the roof tent adds a sleep to Wait |
| Hood (`hood`) | scoop 3 kg; cowl hood -6 kg (front-engined, hood at least 0.6 m); drag scoop 5 kg | engine runs 3 / 5 C cooler (`coolDrop`) |
| Bumper (`bumper`) | bull bar 25 kg (push bar 15 kg on a car); steel bumper and winch 70 kg (trucks) | weight on the nose; `CFG.guard` takes 25 / 20 / 40% off front-hit damage |
| Mud flaps (`flaps`) | mud flaps 2 kg; rally flaps 3 kg | tiny drag; 30 / 50% less mud and dust thrown up (`CFG.flaps`) |
| Window tint (`tint`) | light / dark / limo / blue mirror / gold mirror | the glass color in every renderer and the card |
| Top (`top`) | free, looks only, each car its own list (`COSM_TOPS`, `404-tops.js`): soft top up (VW Cabriolet, Cabrio, Greta, Miata, C1), hardtop (Miata, C1 in white), T-tops out (300ZX, Camaro, MR2, BRAT, C3), roof off (C4-C7), top off (first 4Runner), soft top / topless (FJ40), topless (FJ25) | each option is a hidden copy of the car (`<id>_t<n>`, a non-enumerable `CARS` key) with its box parts and smooth profile changed; `cosmBuild` gives its `topId`, `drawModelOf` draws it (standing in as `CFG.body` for the draw), and the cards, photos and shop use it. `noRack` options drop the roof rack. The cockpit stays the car's own |
| Extra lamps (`lamps`, last in `COSM_CATS`) | driving lamps 3 kg; rally light pod 9 kg | they light the road with the headlights, to about 80 and 100 m |

New tiers go at the end of a category and new categories at the end of `COSM_CATS`: saves keep tier numbers, and the online
packet (`cosmSig`) is one digit per category, so **nine tiers is the most a category can have, and the wheels have nine**.
The four newest wheels are patterns in `WHEEL_X` (200-smooth-bodies.js): one table read by the smooth mesh, the box wheels
(150), the garage's (407) and the card picture (`cosmRimSvg`), through `wheelRuns`. In Classic, any car with cosmetic parts
on gets the true paint order (`classicKeys`, 142), or the lamps and bars on its nose are painted over.

In the story, parts are ordered from **Curb Appeal** (`409-z-cosmetic-site.js`), on a garage computer: it draws the part on
your own car (`csPaint`, the walk-around garage's renderer). Parts go in a cart, from the site or the workbench, and the cart's page
(`409-z-cart.js`, `cartBuy`) pays and puts `cosm:<category>:<tier>` into `CAREER.inv`; fitting (`cosmFit`) takes the part off the shelf and costs nothing. The
older menu career still pays at the bench.

Physics (`applyCosmetics`, called at the end of `applyMods`, so the career's `applyCarDefaults` -> `applyMods` ->
`applyCareerCar` order and `carStats`' snapshot both see it): each part's mass at its own place moves `CFG.mass`, `a`/`b`
(the axle split; `Cf`/`Cr` scaled with their loads), `Iz` (parallel axis) and `cgH` (the stock CG rises by 0.88 x the
ride-height change plus the tire radius change). Downforce: `CFG.dfF` / `dfR` in N per (m/s)^2 (the 100 mph figure /
44.704^2); a part's downforce is split over the axles by where it sits, so a wing behind the rear axle levers load off
the nose (`kF = (u - uR) / wb`, clamped -0.5..1.5). In `090-physics.js` (both zero on a stock car, none in the air) it
adds to the drive axle's load, the brake balance, the braking deceleration (x `1 + DF / mg`) and the cornering axle
loads (`Fzf`/`Fzr`, `FzfE`/`FzrE`, `FzfL`/`FzrL`; the static `Fzf0`/`Fzr0` stay the car's weight, so with load
sensitivity downforce adds grip a little less than in proportion). Drag: `dragMul` becomes `dragMul x M0/M + cda x
0.6125 / (0.00035 x M)` (the drag force stays the same when only the mass changes). Ride height and track scale the
lateral load transfer `llt` by `(h1 / h0) x track / (track + dv)` and `bodyRoll` with the CG. Rotating mass: `CFG.mRot =
4 x (0.25 x rim kg + 0.75 x tire kg)` is added to the accelerated mass and a share to the wheel inertia `mw`.
Measured with the game's own `physics()` on a steady-state skidpad (240SX): 0.845 g stock at 100 mph, 0.809 g with the
big GT wing alone (the front is the limit and the wing unloads it), 0.868 g with wing and race splitter; slammed +
widebody + mesh 0.844 -> 0.925 g at any speed; the pickup with big lift, beadlocks, tent and steel bumper 0.725 -> 0.666 g.
Bill's Shop's stats show the cornering grip at 100 mph and the top speed (`carStats`: the 0-60 run carries on to the
drag-limited top speed; the stop from 60 integrates the downforce).

Speedometer: Bill recalibrates the speedometer whenever the wheel diameter changes, so every speed readout (from `S.v`)
stays true; a bigger tire only changes the gearing (`CFG.r`: lower rpm per mph, longer gears, slower acceleration).

Drawing: `cosmBuild(id, m)` (cached by `id:sig`) gives the extra boxes in the car's own coordinates (`cosmParts`,
`cosmKey`), `rideDz` (body offset: ride height + radius change), `wheelStyle` and `glass`. Your car: these fields on
`CFG` (reset in `applyCarDefaults`). Others: `cosmOpt` (a ghost's `mods`) or `cosmUnpack` (an online player's `cm`
digit string, validated) passed as `drawOther`'s opt. Retro: `drawModelOf` sets `COSM_DRAW`, read by
`drawShapeModelRaw` (body shifted, parts appended after the car's own so damage-plan indexes hold, wheels) and
`drawCarLights`. Realistic: `smoothDrawCar` (`smExtraGpu`, `rideDz`, `wheelStyle`; tint through `smMatFor`'s glass).
Cards and shop: `sideSvg(cosmView(id, m, paint))`. Cockpit and bumper cameras rise with `CFG.rideDz`; `gearReadouts`
uses the cosmetic rolling radius. Not modeled: the AI racers and `racingLimits` ignore downforce.

### Dyno and charts (`406-dyno.js`)

A "Dyno and charts" `<details>` on every Test Track card (`dynoCardHtml`, from `carCardHtml`; built when first opened,
redrawn when opened again) and a "Dyno" panel at the end of Bill's Shop for the car on the lift (`dynoShopHtml`, from
`crBill`; mounted by a MutationObserver on `#crBody`, since the career rewrites that page on every click). Not for the
horses. Stock (`applyMods(id, {})`, a new engine) against yours (the card's `ttMods`, or the career car's parts plus
`applyCareerCar` and its engine condition), in `UNITS` (hp / lb-ft / mph / lbf / ft, or kW / Nm / km/h / N / m). Tabs:
**Dyno** (crank power and torque vs rpm, idle to the limiter, the soft cut shaded, nitrous or the Insight's motor
dashed), **Aero** (front/rear downforce and drag vs speed, the front axle's share of the load, grip at 100 mph),
**Gearing** (rpm vs road speed per gear flat out, top speed per gear, the drag-limited top speed and why), **Advanced**
(a flat-out run, speed vs time or distance, and the pull at the wheels per gear against drag + rolling and the grip).

How: `dynoData(id, m, car)` snapshots `CFG`, `$('next')` and `S.boost/sc/camK`, runs `dynoSetup` twice (applyCarDefaults
-> applyMods -> applyCareerCar, then samples) and puts them all back (cached by build). `dynoTq(rpm, health)` is the
steady-state version of `engTorque`: the real `torqueCurve`, `camMul` (VTEC on its big cam above the switch) and
`turboMul` with `S.boost` set to the turbo's spool fraction and `S.sc` to the supercharger's rev ramp (where physics()
lets them settle flat out; lag not shown), `tqMul`, valve float, health. The drivetrain copies physics(): efficiency
0.92 manual / 0.78 converter (multiplying up to 1.45 while it slips, engine held at `stallRpm`) / 0.94 DCT (slips at
3,000) / 0.83 CVT (`cvtStep`'s target revs) / 0.95 EV; the soft limiter; drag + rolling as `mTot x (0.15 + 0.00035 x
dragMul x v^2)`; traction `muR x LONG_MU x Fz` with weight transfer and `dfF/dfR`; shift points from `autoShift`.
**If you change any of that in physics (engTorque, turboMul, camMul, the drive force, drag, autoShift, cvtStep), change
`dynoSetup` to match.** Charts are plain canvas 2D (`dyPlot(cv)` draws a spec `cv._P`: axes, series, lines, marks, a
pointer/arrow-key readout) at `devicePixelRatio`, repainted by a ResizeObserver. Live: clicks on `[data-tier]`,
`[data-ctier]`, `[data-gearreset]`, changes in `[data-modcar]` and gear sliders redraw that car's open panels. Attribute
names: `data-dyno`, `data-dynouid`, `data-dyview`, `data-dytab`, `data-dyax` (never `data-tab`: the career's click
handler takes any `[data-tab]` as a page tab).

What the dyno shows is what the game's physics makes, which is not always the stated spec: VVT cars (`cam.kind
'vvt'`) make about 4.7% more than their stated torque (camMul's bump on top of a curve that already peaks there);
factory turbos peak later and lower when `spoolHi` is above `tqPeak` (gn87 446 vs 481 Nm); VTEC cars sag below the
switch; the EV1's constant-power motor makes 147 hp against a stated 137; the 22R pickup (no curve table) makes about
108 hp at its limiter against "about 95". Stated hp at stated rpm matches for every other car with a curve.

### Car data in brief

- `CARS` (`010`, `025-cars`): physics and description per car id. Roster cars are built by `rosterCar()`.
- Outside models are box lists (`shape.parts`, built with `parts()`, `full()`, `sym()`, `nose()`); the 1999
  Impreza WRC99 (`impreza/wrc99.js`) is the reference for the level of detail expected.
- The "Realistic" car-model setting draws every car that `smoothCapable(id)` allows as a smooth lofted WebGL body
  (Retro, the 2D renderer and cars past 80 m keep the boxes). `200-smooth-bodies.js` is the pure-JS mesh builder; the
  `car.smooth` schema, with a sedan and a pickup example, is its header comment (put `smooth: {...}` inside defineCar's
  `car`, as plain numbers, strings and material names: a car file loads before 200, so it cannot use that file's
  constants). A car without `car.smooth` gets one worked out from its boxes (`smoothFromShape`, `202-smooth-fallback.js`);
  the Celica's hand-written one is in `201-smooth-celica-profile.js`. `203-smooth-gl.js` uploads and draws them (full
  mesh under 25 m, reduced to 80 m, only the nearest 12 besides yours; a mesh that fails to build stays boxes with a
  console warning). Not smooth: the Ram (no `shape`), the horse, buggy, Boom and the bikes and trikes.
- Transmissions (`040-transmissions.js`): a car's boxes are `boxesFor(id)`: its factory box, a manual conversion, the
  factory `auto`/`dct`/`cvt` options, and `alt`, an aftermarket six-speed from `ALT_MANUAL`, filled in by
  `sixKit(id)` for every car whose own manual has three or four gears (kits in `SIX_KITS`, exceptions in `SIX_FOR`). Read a box's gears with
  `baseRatios(id, box)`, not `CARS[id].ratios`, and test for a clutch with `isManualBox(box)`.
- Hard-coded checks by id still exist (`body === 'celica'`, `id === 'atc110'`, `r.body.startsWith('vette')` in the
  race series...): grep for the id before reusing or renaming one.

### Cabin kit (`241-cabin-kit.js`)

Every 3D cockpit's interior (seats, doors, pillars, headliner, the back of the cabin, the dash's details, the cluster,
shifter, parking brake and wheel) is built per car by `cabinKit(body)` from its model and `cabinStyle(body)` (era
defaults `CK_ERA`, then the car's line in `CABIN`; the key list is in the comment above `CABIN`). Give a new car a
`CABIN` line for anything its era's defaults get wrong (seat type and colors, rear seats, roof, wheel, cluster, extras).
`drawCab3D` (240) draws its groups in order; the faces are built once and cached. Use `ckT`, not `tint`, on colors that
may already be `rgb(...)`.

**Steering wheels**: the rim and spokes come from points on the wheel's plane (`rimPt`); everything in the middle (pad, badge,
buttons) must be drawn inside `onWheel(E, H0, C, tilt, rot, k => ...)` (240), which lays the canvas on that same plane, turned
with the rim. Never `ctx.rotate(rot)` by hand: the canvas's y runs down, so that turns the pad backward (it did until 2026-12-23).

### Gauge clusters (`232-gauge-clusters.js`, `233-gauge-cars.js`)

One system draws every car's gauges in all three cockpit settings: `gcDraw(cx, cy, h)`, h pixels high and three times as
wide. A car's line in `GC_CARS` (or `gauges: {...}` in its `defineCar`) picks a layout, a style and the speedometer's last
number, and changes what differs: `gauges: {l: 'twin4', s: 'us80', mph: 85, five: 1, hi55: 1, st: {need: '#ffb82a'}}`. The keys
are in the comment above `GC_CARS`; layouts are `GC_LAY`, styles `GC_ST` (face, ink, needle, ring, night lighting, lettering,
panel). With no line, `gcAuto` works one out. Look up the real cluster first; give it the real last number, even if the car can
go faster (the needle then stops at the peg). The faces are painted once and kept (`gcPic`, again when the size or the light
changes); only needles, lamps, digits and the odometer are drawn each frame, so nothing that moves may go in `gcPaint`. `gcNumbers`
leaves numbers out when they would touch, so the same line works on a phone. The tachometer follows `CFG.gaugeMax` and
`CFG.redZone`, so engine swaps need nothing. `gcSolo` draws one dial alone (motorcycles, with `GC_BIKES`; add-on gauges).

### Smooth cabins (`243-smooth-cabins.js`, `244-smooth-cabin-dash.js`, `245-smooth-cabin-gl.js`)

With Car models: Realistic, a 3D cockpit and the WebGL renderer, every car with a cabin (not the bikes, trikes, horse, buggy or
Boom) gets a smooth, lit interior instead of the kit's flat faces. It reads the same two sources as the kit (`cabinGeo`, `CABIN`),
so a new car needs nothing extra. 243 builds the shell, doors, roof and seats (`scBuild`, class `ScMesh`), 244 the dash, wheel,
console and shifters, 245 the shader and the drawing (`drawSmoothCab`, called by `drawInterior` when `cabGLOn()`). The kit's own
dash extras come through too: while `CK.B` is set, `ckBox` and friends emit into the mesh (`scKit`). The Celica and All-Trac use
the hand-built T180 dash in 210. Materials are `scM(color, kind)`; a new kind needs a number in `SC_K` and a branch in the shader.
- One mesh a car, paint and gearbox, built when you first sit in it (60-150 ms, the last five kept). Parts that move are their
  own ranges (`M.mark('wheel')`...), turned by `turn(pivot, rotation)`. A mesh that fails to build falls back to the flat cab.
- Order: body beyond the glass (cut by `uClip`/`uClip2` in 203), windshield cracks, a depth-only pass, the cabin, its glass; then
  the live 2D dials; then the wheel, shifter and brake lever over them. Low graphics uses a lighter mesh and shader (`LITE`).
- `cabGLOn()` is asked while the script is still loading (`resize` -> `setCam`), so it answers no until `CABS_READY`, the last
  line of 245. **Test startup with a saved `models: 'real'`**: the build check runs with default settings and misses this.

### Crash damage (`143-dents.js`, `252-damage-diagram.js`)

Your own car only. Any new thing to crash into calls `damageBody(amount, nx, ny, sp, kind, ou)` (080): (nx, ny) is the way the
car was pushed in the frame `S` is in, `sp` the closing speed in m/s, `kind` a `DENT_KINDS` name, `ou` which end touched
(1.55 / -1.55); without a direction it only costs condition. Dents are `[u, v, z, du, dv, depth, ru, rv, rz, scrape]` in the car's
frame, in `car.dents` (career, story) or `S.dents`. `dentState(list, body)` works out everything else once (shader numbers, broken
lamps and bumpers, glass, panels) and is cached by the list: after changing a list by hand, `DENT_STATES.delete(list)`.
**The displacement is written twice and must match**: `dentAt` in JS (boxes, cockpit nose, diagram) and the vertex shader in 203.
Uniforms go up through `smDent(gl, L, state)`; whoever sets a state must set `null` after, since card pictures, the cockpit and
the walk-around garage share the program. `damagePlan` (140) is only the wear a car was bought with: pass it `wearBody(car)`.

`dentFx()` is what the dents do to the driving (grip, braking, drag, heat, noise, the crooked wheel in the cab). Keep it small,
and never let it steer: with no key held a bent car must go exactly straight, since a keyboard can't hold a small correction.

### Sun shadows (`225-shadows.js`)

Settings > Shadows (Off / Low / High / Ultra). A shadow map drawn each frame from the sun (`shadowPass`, in `glsRender`
after `glcUpload`), read by the ground (a layer laid over it in the first slice, `shadowOverlay`), the scenery and box
cars (220's fragment shader) and the smooth bodies (203), all through `SHADOW_GLSL`. **A new WebGL shader that draws
something standing in the sun should include `SHADOW_GLSL` and call `shadowVis`, and a new caster buffer needs a draw in
`shadowPass`.** Texture unit 5 holds the map; it is unbound while the map is drawn (a sampler reading it then would be a
feedback loop).

### Walk-around garage (`407-garage-walk.js`)

The first piece of a 3D story mode (2026-12-14): the career's garage as a room you walk round in first person, opened
from the career Home page's **Walk into your garage** button (`data-act="walk3d"` -> `gwEnter`). While `GW.on` the main
loop hands its frames to `gwFrame` (top of `frame` in 300) and `body.gw` hides every panel but the canvas and
`#gwHelp`. Keys are taken in a capture-phase listener before the game's (WASD walk, Shift run, arrows or the mouse to
look, a click captures the pointer, E drives the car looked at through `careerDrive`, C makes it current, E at the side
door or Esc goes back to `showCareer`). Layout (`gwLayout`): a workshop end (x 0-9) with the current car between the
posts of a two-post lift, a bench, pegboard, tool chest, shelves, tires, compressor; then two rows of bays, `GW_BAY`
3.4 m, half the cars a side, enough bays for `garageMax()` (so buying garage room lengthens the building); row A
against the roll-up doors (y 0, noses to the aisle), row B against the back wall's windows (noses to the wall); long
trucks stand out into the aisle. Drawing: on `GLT.cv`, copied with `glBlit`. The room is one static mesh (`gwBuild`:
`gwBox`, `gwCyl`, `gwQuad`, 11 floats a vertex) in its own shader, with per-pixel patterns by number (1 concrete, 2/3
block along x/y, 4/5 pegboard, 6 lit, 7 roll-up door, 8 wood, 9 painted metal, 10 daylight glass, 11 rubber, 12 floor
shadow, 13 ceiling, 14 grate) and the 16 nearest lights (fixtures and windows, `GW.lights`). Cars: the smooth body
through the smooth shader with the same camera (`gwDrawSmooth`, built one a frame, with damage, cosmetics, a changed
top and rust-tinted paint), or its boxes (`gwCarBoxes`, `shapeLook` colors, riders left off) on Retro and until the
smooth body is ready. The camera is the game's (no true pitch: looking up and down shifts `uCtr`), so both shaders
share one depth buffer. Collision: the walker is a 0.28 m circle against axis-aligned boxes (`GW.obst`, the cars'
footprints too). Needs WebGL (an alert otherwise).

### Story mode (`408-story-mode.js`)

The garage computer is in `408-z-computer.js` (a new app: one entry in `PC_APPS`, one drawing in `PC_ART`), styles in `css/computer.css`.

The new first-person, open-world story (2026-12-14). Its own save `pt-story3d` in the career's format: while `SM3.on`,
`CAREER` is that save (`careerSave` writes `S3_KEY`, `garageMax` returns `s3Spaces()`), and `showTitle` calls `s3Off`.
Rooms are 407 room specs (`gwEnter(spec)`: `layout`, `build` returning `{M, S, obst, lights, W, spots, spawn, msg}`,
`title`, `status`, `lines(T)`, `use(T, key)`, `leave`, `keyFirst`, `help`; spots are things to look at by position).
The 407 key listener ignores the key press that opened a room (`GW.t0`). The storage unit (`S3_UNIT_SPEC`) has the
computer page `#s3pc` (Marketplace, BidRun auctions) and the cot (next day); the dealers' showrooms (`s3DealerSpec`)
sell their stock (`s3DealerStock`, kept in `CAREER.dealers`). The places in the world (`S3_PLACES` -> `WORLD.pads`,
built at the end of `worldBuild`) hook into 360: `padElev` (in `worldElev`), `padSurface` (in `worldSurface`),
`padNear` (trees), `s3Spawn` (in `worldSpawn`), `s3WorldItems`/`s3Bake` (drawing), `s3WorldStep` (collision, in
`worldPhysics`), `s3MiniMarks`/`s3Hud` (minimap and prompt; the M map is 361, through `addMapIcons`); and `padAt` in 090 (no grass drag on a pad).
Driving: `s3Drive(car, place)` (a career drive on the world map, starting at the place); T (action `enter`) in a
place's yellow box goes in; "Back to your unit" on the pause screen goes home (292); a dead engine is towed home (080); no overlay at the start (260).
The tools you own stand in your garages: 409-garage-tools.js (models `S3_GT`, places `S3_GT_AT`), put into the room's mesh
by `s3GtPut` in its build, so a new garage needs a row there.
New room shader patterns in 407: 15/16 corrugated steel along x/y, 17 polished tile, 18 lit screen.
Bill's Garage: `S3_BILLS_SPEC` (the room), `s3ShopOpen`/`s3ShopClose` (the career's `renderCareer('bill')` page over
the room with `body.s3shop`; the CSS lets `#career` past `body.gw`'s hide rule only then). Testing trap: send test key
presses to `document.body` with `bubbles: true`; dispatched on `window` itself, the game's handlers can run before the
walker's capture listener and send you to the title.
Doing the work yourself (`409-diy.js`): skills from Bill (`S3_SKILLS`, lessons), tools and parts from CrankCase on the
computer (`409-z-crankcase.js`, its cart `409-z-cart.js`; `S3_TOOLS`, `CAREER.inv`, here about ten minutes later); `crBill` asks `s3Gate` for every job button
while `SM3.on`, and a picked job is done by holding E on the car (`GW.work`, the room spec's `hud` hook), which then runs
`crApplyJob(..., free)`. Change what a job needs in `S3_SVC` / `S3_PART` / `s3Job`.
Walking outside (`409-walk.js`, `WK`): T out of the car anywhere; `wkStep` stands in for physics in `frame`, `wkCam` for
the camera (`VIEW` 'walk'), its own capture key listener; `SM3.foot` keeps the parked car when you walk into a place.
Open-world traffic (`365-world-life.js`, `WL`): cars on the county roads and the Beltway, kept round you, stepped from `worldPhysics` and `wkStep`, drawn from `worldItems`; town cars, pedestrians and parked cars in the same file (`TL`, `townLifeStep`, `drawPed`, `tlParked`), and drivers lapping the tracks (`LAPS`, `lapsStep`, `lapsItems`).
The towns (`330-downtown.js`, `340-maple-grove.js`): streets as polylines (`CITY_LINES`, `MG_LINES`, built in 040 by `townStreets`), the raster painted by `townRoadMap` (150), buildings and houses placed along them with road frames; `townSolids`/`solidStep` (330) make them solid for driving and walking (Willow Bend uses `solidStep` too); Downtown's traffic lights (`CITY_SIGNALS`, `sigState`) are obeyed by 365's town cars and pedestrians.
Midnight City in the world (`185-midnight-daylight.js`): the night map's layout with a daytime look that follows the clock. Use `isNightCity()` for "is it this layout" and `isNightMap()` for "is it always midnight" (false in the open world, `NIGHT_WORLD`). A new color in `nightData` (180) needs a daytime one in `nightDaylight`; anything that glows carries `em` and is drawn by `nightEmissive`, added after the time of day's grade. New things standing in the city go in `nightSolids` and `nightCellList`.
Lit windows at night (`366-city-windows.js`): `winBuild` (366-ambience) says which are lit in Downtown and the two suburbs, `win`/`wc` on a decor polygon does in Midnight City (180), and `wglPane` makes each one rectangle whose room is worked out in the shader. Drawn after the grade against the world's depth; `drawWindowLights`' flat panes are only for the Classic renderer.
Old Notch Road's smooth edges and its guard rails: `182-notch-road.js` (rails are baked with the trees, kind `rail`; what they do to a car is in 080).

Headlight beams and every lamp glow (`181-headlights.js`): queue a lamp in `LAMP_Q` and it is hidden by what stands in front; `drawBeam` is smooth and stops at walls. Classic falls back to the 2D ones in 180. Each copy from the WebGL canvas costs about 1 ms, so share one where you can.
Birds, cows, lit windows at night (`drawWindowLights`, from `drawTodGrade`), street lamps (`SLAMP`: poles through `worldLifeItems`, pools from `drawHeadBeams`, glows from `drawTodGrade`) and ambient sound (`366-ambience.js`): cows (`COWS`, `cowsStep`, `cowsItems`, through `glcItem`), `drawBirds` (from `draw`, 2D after the world, kept out of towns since it draws over the picture) and `ambStep` (from `updateAudio`).
The clock (end of 408): `CAREER.clock` (minutes after midnight) runs in `s3ClockTick` from `frameBody`; `s3TodApply` puts the time of day on `S.todMix`/`S.tod`, which 100's `todFromHour`, `todMulNow` and 105's `skyBlendNow` mix continuously; opening hours in `S3_HOURS` / `s3Closed`; `s3EndDay` turns a day over (from the cot, or at 6 am with no sleep); `lifeBusy`/`pedBusy` (365) thin the traffic at night.
Gino's Pizza in the story (`409-pizza.js`, `SP`): the town delivery jobs in the open world, ordered at the towns' own Gino's shops (T in the yellow box), stepped from `s3WorldStep`, drawn through `s3WorldItems`, the maps' story marks and `s3Hud`.
The Studio's pages (the wall, the car picker, replays and films) are in `409-studio-wall.js`, what a shoot is made of (story cars, places, garage rooms) in `409-studio-cars.js`, styles in `css/studio.css`. The story save is only ever read there.

The Studio (`409-studio.js`, title screen button): ghost replays as a film (`studioReplayStep`, `studioDirect`, recorded by MediaRecorder to MP4 or WebM) and photo mode (P in any drive, `studioPhotoOn`, `studioPost` effects, PNG snaps); while `STUDIO` is set it owns `frameBody`, `setCam` and the end of `draw`.
The season (`409-season.js`): the plot, the race ladder and the rivals. `S3_CHAPTERS`, `S3_RACES` (id, chapter, map, laps, fee,
prize, `cls` in `S3_CLASS`, `need`/`needWin`, `cast` of named rivals), `S3_CAST` (their lines), `S3_VENUES`/`s3Venue(kind)`
(a sign-in tent on each track; spawn ids `'v:' + kind`), `s3Goal()` (what comes next: HUD card, map star, unit line),
`S3_BEATS` (story scenes with a `due` test, played by `s3StoryThen(fn)`) and `S3_SCENES` (their pictures, looked up in
`drawIntroScene`). A story race is `EVT === -2` with `SM3.race` as its event (400's `startEvent`/`finishEvent`, 290's Backspace
and `quitRace`): `s3TryRace` -> `s3EnterRace` -> `s3FinishRace` -> `s3AfterRace`. Race records are `CAREER.events[id]`
{best, wins, runs, miss}; keep race ids stable, saves hold them. `makeField` reads `series.cast` and `series.field`.

Two wheels (`409-twowheels.js`): the story's dirt bike ladder, added to `S3_RACES` through `s3MakeRace` (ids `mx1`-`mx5`,
`du_casey`), its classes, pools, cast (Casey, Moose), beats and pictures. On the side: it never gates the County Cup. Bikes have
two spots of their own in the storage unit (`S3_BIKES`; ask `s3Free(id)`, which counts bikes and cars apart). Rivals' pace is set
against `racingEnvelope`'s ideal lap: the best one 6-13% off it.

### Features that hook into each other
- `361-map-and-travel.js`: `addMapIcons(fn)` puts places on the M map, `addTravelBlock(fn)` refuses fast travel (return a
  sentence, or null). Anything timed or at stake in the open world needs a block.
- `367-police.js`: `callPolice(heat, {why, onEnd})`, `copsOn()`; `copsSayNo()` at the top of anything that takes you indoors,
  into a race or a job, or home.
- Mechanic mini games: `409-mechanic.js` (shared parts, `mgFor` says which job has which), `-body` (hammer, spray, weld), `-dents` (filler and sanding, dent puller, and `mgBodyKinds`, which picks between them and the hammer), `-drive`, `-quick`. Each file but the first is one object of games, loaded before it.
- `409-garages.js`: `car.at` is where a car is kept; `s3EnterUnit(msg)` goes home, `s3HomeSay(text)` names it.
- `144-other-dents.js`: `dentByYou` / `dentOther`, and `DENT_CAR = c` right before `drawOther(...)`. `DENT_PANELS` is in saves:
  never reorder it.
- `403-drift-battles.js`: `RX.db` is the battle. `023-offroad-kit.js`: `offKit()` for trucks and SUVs. `142-classic-order.js`:
  `shape.ordered: true` gives a car a true painting order in Classic.

### Radio (`373-radio-engine.js`, `374-radio-songs.js`, `375-radio.js`)

Six stations of original music, synthesized live: no internet, no audio files. 373 is the band (instruments, `rCompile`, which
turns a song written as text into notes, and `RadioPlayer`), 374 the stations and songs (`R_STATIONS`), 375 the car radio: B
tunes, `radioStep` runs on its own 100 ms timer, `radioOnAir` says what a station is playing by the clock. Notes are rendered
in a Web Worker (`rAsk`), whose source is made from the functions' own text (`rWorker`): a function `rSound` calls must be in
that list. 373 and 374 are developed in a separate test page (`radio-lab/`, outside this repository) and copied here as they are.

## Performance

The game has to hold 60 fps on low-end laptops. Time any change to the draw path before and after it: the open world
while driving, a race with the AI, and the cockpit view on a side slope while pressing V. These are the rules:

- **Allocate nothing per box, face or vertex.** The box paths run thousands of times a frame: `glcBox` (190),
  `queued`/`drawBox`/`drawShapeModelRaw` (140) and `drawWheel` (150). Inside them, use no closures, array literals, rest
  arguments, `map` or `Array.from`. Use the pooled queue entries (`mqEntry`) and the scratch globals (`GQ_*`,
  `GLS_FR`/`GLS_FQ`). What comes from a car's look is cached per look (`shapeLook`, `SHAPE_LOOKS`, `SHAPE_LEN`), so treat a
  look as fixed: build a new object to change one, never edit one in place. `tint()` is memoized (`tint.memo`).
- **Never resize the WebGL canvas in a frame.** `GLT.cv` is the size of the screen (`VW*DPR` x `VH*DPR`). Resizing it
  reallocates the GPU buffers and stalls for tens of ms (this was the lag on hills in the cockpit view). The cockpit's
  roll is done in the vertex shaders of the ground, scenery and smooth bodies: `uRoll` is the cos and sin of `VIEW_ROLL`,
  which `draw()` sets while the view is rolled. Copy the GL picture with `glBlit()` (1:1, identity transform). Only the
  2D sky and the Classic terrain are still turned by the canvas transform, and they reach past the screen's edges by
  `VIEW_PAD` (`rollPad`).
- **No bulk work in one frame.** Ground tiles (160) bake a few rows at a time (`glBakeTileGen`, resumed through
  `GLT.bake`) within a time budget per frame: 4 ms, or 2 ms at Low. The nearest missing tile in view goes first, then the
  ring around the car (`GLT_RING`). Only tiles in view within 90 m bake at once (140 m when no tiles are baked yet).
  Trees (220) are grouped into 128 m cells (`GLS.cells`), each with its own GPU chunk. A cell is built when it comes in
  view (`glsTreeCells`), built ahead within a 3 ms budget (1.5 ms at Low), and freed past `GLS_TREE_DROP`. Build any new
  world-wide geometry the same way: by area, lazily, within a budget, never all of it when the map loads. Code reading
  `GLS.cells` or `GLT.tiles` must allow for a cell or tile that is not built yet.
- **Keep boot light.** The mods panels are built when the garage opens (`showGarage` -> `buildModLists`), not at load.
  `glDetailPx` makes the ground's detail texture, and its bytes must stay identical to the original noise. The Google
  Fonts stylesheet does not block rendering (`media="print"`, switched to `all` when it loads).
- **Graphics: Full / Low** (`SETTINGS.gfx`, read with `LOWG()` in 100) is set by the title screen's Graphics button and
  by Settings > Graphics. Low draws at `LOW_DPR` (0.8) of the CSS size with no antialiasing on the WebGL context. It also
  cuts the view distance to 0.7 (`glFar`), the scenery to 3 slices, the tree reach from 260 to 150 m and the bake budgets
  in half. Smooth bodies use the reduced mesh from 15 m and boxes from 56 m, with at most 6 drawn. Classic ground columns
  are 8 px, and each map's own `LOWG()` trims (crowds, rain, traffic...) also apply. **Full must look exactly as it did
  before:** any new saving belongs behind `LOWG()`. `setGraphics` applies a change at once with `resize()` and `glReset()`.
  `glReset()` drops the GL context and every cache built on it (GLT, GLS, GLC, CELG, SMG), because antialiasing can only
  be chosen when a context is made. Anything else that keeps a program or buffer must remember its `gl` and make them
  again when `GLT.gl` is a different one, as GSH, SKID, SCG and the walk-around rooms (`gwStale`, 407) do. A save with the old `terrain: 'low'` loads as `gfx: 'low'`. The `terrain` setting is
  now "Classic ground detail" (High / Normal) and only changes the Classic renderer.

## Style

Match the surrounding code: dense modern JS, two-space indent, single quotes, explanatory `//` comments written
as plain sentences. Real-world figures (dimensions, power, gearing) should be accurate to the actual vehicle.
Liveries and brand marks are our own designs, not copies of real teams' or makers' artwork.

## Game controllers (`296-controller.js`, `297-controller-menus.js`, `298-controller-settings.js`, `css/pad.css`)
Sticks and triggers write `TOUCH`; every button sends the key event of its action, so there is no second input path. `PAD.live` (010) is on
while the controller was used last, and `kt()` then names buttons instead of keys: always write hints as `{k:action}`. Any screen made of
real buttons that closes on Esc works with the D-pad as it is; a new readout with buttons in it that is not a screen goes in `PAD_HUD` (297).

## Phones: touch controls and the auto clutch (`085-auto-clutch.js`, `295-touch-controls.js`, `css/touch.css`)
`touchOn()` (010) says whether the on-screen controls are in use. Steering and pedals are analog in `TOUCH`; every other button sends the
key its action is on (`tcKey`), so a new action needs only a button in `tcBuild` or a line in `tcMenu`. `tcMode()` decides what shows:
drive, walk, room, studio, intro or off; a new full-screen page must be added there. Room buttons come from the room's own `lines(T)`
("E: drive it out   R: work on it"), so keep that form. Hints: write keys as `{k:action}` and phones get the button's name (`TOUCH_NAMES`).
The corner maps ask `mapBox` for their place. All phone CSS sits under `body.touch`. `gearAid()`, `footOn()`, `boxOn()`: the driving aid;
`footStep` replaces the clutch key in `physics`. The build check load-runs the script twice, as a computer and as a phone with a save.

## The pause screen (`292-pause-screen.js`)
Esc or Backspace in a drive or on foot: `showPause()` (allowed by `canPause()`), `pausePick(k)` for its buttons, `askQuitRace(dest)` for the question before
losing a race, run or delivery, `leaveDrive(dest)` for every other way out, `resumeRace()`. `PAUSED` stops the physics, the clocks and the sound
(`updateAudio` fades the master gain). Losing the captured mouse without the game asking (the browser eats that first Esc) pauses too. Rooms, the
Studio and cutscenes keep their own Esc. A key worth knowing goes in `pauseKeys()`. The phone's ☰ menu shares the quit question.

## The Settings menu
`290-settings-menu.js` draws it from `SET_TABS`: tabs, then groups, then rows. A new setting is one row object
(`{key, name, note, opts}` or `{key, name, note, slide: [min, max, step]}`) plus its default in `SETTINGS` (010).
Keep notes to two lines, list choices from less to more (Off first), and give `needs()` a reason when another setting
rules it out, which grays the row out. A new key also needs a line in `ON_PARTS` (`299-online-profile.js`)
and in `tools/firestore.rules`, which the owner then publishes in the Firebase console, or it will not follow players online. A new `localStorage` key that holds progress goes in `SAVE_KEYS`, or exported
saves leave it behind. A new entry in `ACTIONS` goes in one of the `BIND_GROUPS`.
