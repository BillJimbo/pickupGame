# Studio extras (agent/studio)

New files: `src/js/409-studio-extras.js` (everything below but the saves) and `src/js/012-save-guard.js`. `409-studio.js` keeps the
menu, the replay and the frame, and calls into the extras. ('-' sorts before '.', so the extras load first: nothing at
their top level may use a name from `409-studio.js`; inside functions it is fine.)

## For whoever merges
- **Any new save key should be written with `saveWrite(key, text)` and read with `saveRead(key)`**, not `localStorage`
  directly, or it is not protected when storage is full. (`saveDrop(key)` removes one.) Add the key to `SAVE_KEYS` as before.
- One-line edits in existing files: the save calls in 010, 270, 290, 310, 320, 403, 408 and 410; `studioItems` and the
  photo tilt in `draw` (220); `studioBeams` in `drawHeadBeams` (180); CSS at the end of the Studio part of `main.css`, two lines in `touch.css`.
- `STUDIO.kind === 'photo'` now carries the fields of `photoNew()`. Dents on photo cars are not drawn.

## Saves (012)
- `saveWrite` never throws. A refused write is kept in `SAVE_WAIT` and `saveRead` looks there first, so the game goes on; the
  old copy stays on disk. It asks the gallery for its reserve (`galleryGiveRoom`), tries again every 8 s and after every
  photo deleted, and shows a red strip (`#saveStrip`) with Export save. Closing the tab with something unwritten asks first.
- Loading a save file (`importSave` through `saveReplace`) is all or nothing. It used to erase the old saves before writing the
  new ones, so a full browser could lose the career.

## The gallery
- IndexedDB `pickup-trial-studio`: `shots` (records with a 320 px thumbnail), `pics` (JPEGs, quality 0.95, as ArrayBuffers), `misc`
  (a 2 MB reserve given up to the saves). Photos are never in `localStorage`.
- Its share is `GAL.max` 250 MB, at most half the browser's quota, never the last 30 MB, and no photo is taken in while a save
  waits. Nothing is deleted except by the player. No room, or no storage at all (some embeds): the photo is saved as a file.
- `galAdd`, `galGet`, `galDelete`, `galleryOpen/Draw/Show/Back`; `zipStore` is our own store-only ZIP for Export all.
- Reached from the Studio menu and from photo mode (which waits behind it). Photos are not part of Export save.

## Film music
- `FILM_SONGS`, four original pieces in the radio's notation, played by its `RadioPlayer` into `MUS_BUS.m`, so recording needs
  nothing new: Redline Weather (electronic), The Long Way Round (desert guitar), Two Doors, Four Cousins (chase funk),
  Last Light on the Ridge (piano and strings). Any radio song can be picked too (`radio:<id>`), and the old rock and lounge.
- `filmSecs` works out how long the film will run (slow motion and highlight cuts included) and `filmCut` strings the song's
  sections to fit, moving the tempo at most 9%. The music fades with the film's last second (`studioClosing`).
- Default music is now Redline Weather (it was the title rock). Levels: `FILM_LEVEL`, from offline renders.

## Camera shots
- New: drone, crane, orbit (also the closing shot), wheel, nose (the bumper camera), bridge (over the road) and long lens. `SHOT_KINDS` holds the
  menu's choices (Director, Trackside, Chase, Aerial, Onboard), `SHOT_SECS` how long each runs, `studioShot` places the camera.
- Bridge and long lens stand on the road the ghost is about to drive (`shotPlace`), only with a clear view; if there is none the director
  uses another shot. No shots from the air on the night maps.

## Photo mode
- Four tabs (`PH_TABS`, `photoPanel`): Camera (8 presets `PH_SHOTS`, lens, distance, height, aim, tilt, what to look at), Cars (up to 8 more,
  4 on Low, in 6 lineups `PH_FORMS`, each with its paint, nudged and turned; a driver or a crew), Scene (time, weather, wheel
  smoke: burnout, drift, launch, 7 colors, freeze), Look (looks, light, 5 shapes the photo is cut to, effects).
- A posed burnout wears nothing: health, temperature, fuel and tread are put back.
- Touch: drag, pinch, and a tap brings the hidden panel back.

## Measured
- All four film songs recorded on the circuit (11.5 s films): MP4, 2048 x 1536, plays and seeks, music 0.02-0.035 RMS with the engine off, fading at the end. Film
  music was then raised 1.7 times in replays and Redline Weather recorded again: 0.04-0.057 alone, 0.06-0.18 with the engine, peak 0.62, no clipping.
- `localStorage` really filled: career and settings kept, written once room came back; a save file too big to load left the old saves as they were.
  IndexedDB full, refusing a write, or missing (simulated): the photo came out as a file, no half-saved record.
- Photos survive a reload; delete, delete all and export work; the ZIP code passes `unzip -t`.
- Bridge shots found a spot at 22-23 of 23 moments, long lens at 16-23, on eight tracks.
- Frame script time against origin/main, circuit / forest / world: 2.8-3.6 / 2.6-2.9 / 2.8-3.6 ms, main 2.4-3.4 / 2.6 / 3.1-3.5: no difference beyond the noise.
- Photo mode seen on WebGL, Classic, Low, a phone-sized touch layout, the open world, night maps, bikes, the horse and Boom.

## Not tested
- The songs by ear (only levels). Safari and Firefox, a real phone, and the claude.ai artifact (storage and downloads there).
- A long recording, and playing a film watched start to finish by eye.
