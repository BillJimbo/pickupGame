# The world map, routes and fast travel (agent: fast-travel)

New file `web/src/js/361-map-and-travel.js` and `web/src/css/map.css`. The M map of the open world (free drive and story) is
now a layer of its own over the game: zoom and pan, icons with filters, a waypoint with a route along the roads, turn
directions while driving, and fast travel to places already visited.

## How it fits together
- **Opening:** `WORLD.big` is still the flag that M (290), the pause screen (292) and the phone menu (295) switch. `wmFrame(dt)`,
  the first thing in `drawWorldHud` (360), opens and closes the layer (`#wmap`) to match. The game is paused while it is up.
- **Road network:** `roadNet()` builds it once from `WORLD.links` and the regions' own roads, kept as `WORLD.net`: 117 roads,
  225 nodes, 329 edges. New `WORLD_LINKS` rows and regions are picked up by themselves. A road that stops short of the one
  it meets (the Speedway's and Midnight City's gates) is carried straight on (`netStraight`), not to the nearest road, which
  took the route through a wall. `netRoute(from, to)` finds the quickest way (about 0.15 to 0.5 ms), `netSteps` the turns.
- **Icons:** `addMapIcons(fn)`: fn returns `{id, name, cat, x, y}` rows, optional `col`, `icon`, `sub`, `r`, `travel: false`, `draw`.
  A new `cat` gets a filter of its own. The game's own icons come from the regions, `S3_VENUES`, the pads, Gino's and the story's goal.
- **Waypoint:** `setWaypoint(x, y, name)`, `clearWaypoint()`. `wayStep` follows it (new route after 1.5 s more than 35 m off,
  arrival within 25 m), `wayMini` draws it on the corner map, `wayCard` the directions.
- **Fast travel:** `travelWhy` says why not, `travelPrice` the price, `landingSpot` finds the place, `placeCar` sets the car down.
  `addTravelBlock(fn)`: return a sentence to refuse it. **Anything timed or with a stake in the open world needs one.**
- **Saves:** story: `CAREER.seen` (an old save starts with the storage unit, the venues raced at, Gino's and Bill's if used).
  Free drive: `pt-world` (`{seen, off, tip}`), added to `SAVE_KEYS`. The filters are kept there for both.

## Choices
- Only from a standstill, in the car, to a named place already visited. Refused in a race, a lesson, a delivery, on foot, tipped
  over, without the money, or by another feature's block. It never ends or skips any of those.
- Story price: $10 plus $2 a km, and 15 minutes plus 6 a km (`TRAVEL`), close to RaceDay's tow ($15, 30 min) for a short hop. A flatbed
  takes the car, so no gas, wear or miles. Free outside the story.
- The car lands on a straight, level, dry, empty stretch in the right-hand lane. Not on Midnight City's loop nor on a track
  people lap (`LAP_KINDS`): those drivers come too fast to stop. There it is the road at the gate, up to 350 m from the icon (Speedway).
- `S.landed`: other cars cannot shove a car just set down until it first drives off (one line in `wlHit`, 365).
- Nothing new on the driving keys. Inside the map: arrows or WASD, + and -, Enter, Tab, C, X, T; M, Esc or Backspace closes.

## Changed elsewhere
360 (`drawWorldBigMap` gone, three calls in `drawWorldHud`, `W.mapLand` kept), 365 (`wlHit`), 290 (`SAVE_KEYS`); `s3BigMarks`, `s3VenueBig`,
`s3GoalBig` (408, 409-season) and `s3PizzaBig` (409-pizza) removed, as nothing calls them any more.

## Measured
- Routes between all 702 ordered pairs of regions: none missing, none ending in the wrong place.
- Bots drove 16 different routes (1.4 to 7.2 km, every kind of junction, both gates) with the county traffic switched off, and all
  arrived. Midnight City to Airfield sometimes scrapes the highway wall: the bot only steers full left or right, and on that long
  straight its weaving grows into a slide. The route itself runs down the middle there.
- Landings: all 33 named places with a pickup, a three-wheeler and a semi with trailer, and 40 random spots with the first two: on the
  road, dry, no damage. 20 s parked at each named place, three rounds, traffic about: no hits.
- draw() on this Mac, median: 5.1 to 6.3 ms on origin/main, 4.3 to 5.4 here, 5.6 to 5.7 with a waypoint set. (Noise is about 1 ms.)
- In the browser: mouse, keyboard, touch pointers (tap, drag, pinch; sent by script), desktop and phone both ways up, WebGL, and
  Classic with Low; a story save made by origin/main; a damaged `pt-world`.

## Not tested
- A real phone. An online room. Fast travel refused inside a real race (the check was tested with the race flag set by hand).
- The other agents' icons and blocks (only a made-up one of each).

## Seen, not changed
- Four county roads (Beltway to Maple Grove, Beltway to Downtown, Maple Grove to Downtown, Maple Grove to the Driving school)
  run through a house or building near the town's edge. Cars pass through it, as it is not solid there, but it looks wrong.
- A phone held upright: the story's goal card and the roll gauge sit under the Damage button, as before.
