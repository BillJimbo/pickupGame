# Story mode garages (agent/garages, 2026-12-25; belongs in notes/story-mode.md)

Bill's two-space Unit 14 is yours for good. Four more garages, each a real place with a yellow box (T goes in), all in
**`web/src/js/409-garages.js`**, table `S3_GARAGES`:

| id | Place | Spaces | Cost | Tools of its own |
|---|---|---|---|---|
| `unit4` | Unit 22, Cedar Self Storage; rented at the front office (its own yellow box) | 4 cars, 2 bikes | $150, then $25 a day | none |
| `bay` | Bay 6, the back of 192 Main St, Downtown, reached between the buildings | 6 cars, 2 bikes | $500, then $60 a day | lift, jack, air |
| `house` | 1452 Willow Bend Dr, an existing house; you go in by its garage | 3 cars, 2 bikes | $18,000 | none; a real bed (up at 6, not 7) |
| `ware` | a new pad on the airfield to Midnight City road | 12 cars, 4 bikes | $45,000 | every tool |

## How it works
- **Every car has a place**, `car.at`; read it with `s3CarAt(car)`, list with `s3CarsAt(id)`, room with `s3GarFree(id, bike)`.
  `s3Free(id)` still means "room for a delivery", now at home. A car pushed onto `CAREER.cars` without `at` goes home by itself.
- **Home** (`CAREER.home`, `s3HomeId`, `s3GarHome`): you sleep there, and bought, won or gifted cars arrive there. Set at the key
  rack or on the computer's new **Garages** page (`s3GaragesPage`), or with E on a bed. The trophies stand on the home desk.
- **Going in** (`s3GarGo`): the car now lives there. If it is full, the car waits outside (`SM3.out`) and you can still look
  round; driving another car out swaps the two.
- **Towed home** (`s3GarInto`): to home if there is room, else to the car's own garage. `SM3.gar` is the garage you are in.
- **Cab** between garages: $15 and 20 minutes, or a free 90-minute walk when broke, so cars are never out of reach.
- **Rent** (`s3GarDay`, from `s3EndDay`): unpaid rent goes on a tab, a week at most. Three days behind, the power is off
  (`s3GarDark`): the place's own tools stop working and the lamps go out. The door always opens. An empty rental can be given up.
- **Rooms**: `s3GarRoom(id, {title, layout, build, wake, sees})` on 407's walker, built from `s3GarShell`, `s3GarDesk`, `s3GarLift` and so on.
  `sees` stops you picking things through the house's inside wall. The desk is in the same spot in every room because
  `s3UnitTrophies` draws at fixed coordinates.
- **Places**: `S3_GAR_FIND` (frames for the two in town), `S3_PLACES` for the warehouse (`gar`, `build`, `ends`: the county road by
  its two ends), `S3_GAR_DRAW` (doors), `S3_GAR_SIGN` (the for-sale signs). `s3ZoneAt` finds the yellow box, driving and on foot.
- `s3HomeSay(text)` turns "your unit" into your house, shop or warehouse in messages. Use it in new story text.
- If agent/fast-travel's `addMapIcons` exists, the garages register with it.

## Saved
`CAREER.garages` {id: {day, owed}}, `CAREER.home`, `car.at`. `s3GarLoad` fills them in: an older save has everything in Unit 14.

## Choices
- Your own tools and parts travel with you to every garage; only the built-in ones stay put.
- You sleep only at home. The office and the for-sale signs keep no hours.
- Spaces and prices are guesses set against race prizes ($250 to $4,500, the Cup $15,000); nobody has played them for balance.

## Changed in existing files
- `408-story-mode.js`: small hooks (zones, drawing, marks, `s3EnterUnit(msg, at, visit)`, computer page). `409-diy.js`, `409-season.js`:
  three lines each. `220`: one call that paints the boxes.
- `409-walk.js`: **a bug fixed**: `wkCollide` measured the places' buildings from the pad's middle instead of its frame, so on foot you walked
  through the storage units, Bill's and the dealers. The new places needed it right.

## Tested (scripted, in the browser)
- 25 checks: buying all four, home, sleeping, rent and the tab, power off, paying, delivery, Bill's Corvette, cab, walk, full garage, swap, tow, giving up a lease, reload.
- A save made by origin/main's own page loads with its cars in Unit 14.
- Car and walker stop at the walls; the spawn points are clear. A 2.2 m circle (a car with room to spare) fits from the street to the bay's yard.
- Screenshots of all four, inside and out. Outside only: the warehouse and bay on Classic, the house on Low. The room buttons' text for touch.
- A throwaway merge with agent/damage2 and agent/trail-story: no conflicts, `--check` passes, and buying a house and the computer pages work.
- `node tools/build.mjs --check` passes.

## Not tested
- Nobody has driven to the garages by hand: the tests place the car in the box. Not on a real phone. Frame times were not compared with origin/main.
- The warehouse with 16 vehicles drew with Realistic cars off or still loading; its frame rate was not measured.
- Not merged with the police, drift battle, street racing or fast travel branches.
