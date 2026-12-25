# Police in the open world (agent/police)

All in `src/js/367-police.js`; one or two lines each in 010 (`SETTINGS.police: 'on'`), 070 (`copSound` from `updateAudio`), 290 (a Settings row, Driving tab, "Open world"), 360 (`policeMini`, `policeHud`), 365 (`policeStep`, `policeItems`) and 408 (`s3TryEnter` refuses while a chase is on).

**For other features (street racing):** `callPolice(heat, {why, onEnd})` starts a chase at heat 1-5 (returns false if police are off, a chase is already on, or this is not the open world); `callPolice(0)` calls it off. `onEnd` gets `'escaped'`, `'busted'` or `'off'`. `copsOn()` says whether one is running: anything that takes you out of the world (fast travel, garages) should refuse while it is true, as `s3TryEnter` does.

## How it works
- **Patrols**: `copPatrols` turns two of the county's traffic cars (`WL.cars`) and one town car (`TL.cars`) into patrol cars (`c.cop`, body `COP_BODY`). They drive by the ordinary traffic code. When 365 puts the car down again somewhere with another body it stops being one (`copIs`).
- **The car**: `caprice94_so`, a hidden (not enumerable) copy of `caprice94` as 404 does for tops, with box and smooth versions of the livery: white, green and gold stripe, gold star, SHERIFF from little rectangles, light bar, push bar. No real agency's.
- **Noticing** (`copWatch`): within 130 m and in sight. Limits 35 in Willow Bend, Maple Grove and Downtown, 55 on county roads, 65 on the Beltway, none on tracks, trails, lots or in Midnight City; nobody cares until 12-17 mph over. Suspicion (`COP.sus`) fills faster the faster you go; at a quarter there is a warning (message, a whoop, lights), and a chase only if you keep it up.
- **Crashes** (`copCrashes`): reads the jump in a traffic car's `hit` that `wlHit` sets. A hard hit seen within 110 m is a chase; a light one, a car turning across you, or being hit while stopped is not.
- **The chase**: deputies follow the trail you leave (`COP.trail`, a crumb every 5 m), so they use the roads and bridges you did. `COP.known` is how much of it they know: it stops 2.5 s after they lose sight, then they search near there (`copSearch`). In close (`mode: 'close'`) they take places round you (`copSlots`: ahead, beside, behind) and the one ahead slows you down. Modes: trail, road (coming the other way), close, block, leave.
- **Heat** 1-5: rises with time in sight (1 per 45 s, to 3 for speeding alone) and with hard hits. It sets how many deputies (1-5, at most 3 on Low), top speed (43-63 m/s), cornering, catching-up speed, sight range and time to lose them; roadblocks from heat 4 (`copBlock`).
- **Away**: out of everyone's sight for 7 + 2.5 x heat seconds. Sight (`copLOS`) is blocked by hills, town buildings and the story's places, not by trees; range 170 m + 15 x heat, half that at night with your lights off. Deputies are slow off the road.
- **Busted**: under 1.8 m/s (or on foot) with a deputy within 13 m for 3 to 5.5 s. Story fines `COP_FINE` 120 / 250 / 450 / 700 / 1,000, never over 30% of your money. Then 30 s when nobody bothers you (20 s after getting away).
- Traffic pulls over and slows for a siren (`copTraffic`, by its `cruise` and `lane`).

## Merging
- Trial merges are clean with damage2, trail-story, cars-japan, studio and drift-battles. `agent/garages` conflicts in 408 in `s3TryEnter`: keep both, with the `copsOn()` line before anything that takes you inside. New ways into a garage need the same line.
- With damage2, deputies show dents: `policeItems` sets `DENT_CAR` when `dentOther` exists. Not tried with the two branches together.

## Tested (bots through `physics(1/120)`)
- Careful driving with a patrol car watching throughout: 60 s each on the Beltway and three county roads, 40 s Downtown at 30 mph: suspicion stayed 0. Speeding: 95 in a 65, 83 in a 55 and 64 in a 35 each gave the warning, then a chase.
- Escaped: a Viper on two county roads (about 19 s), and stopped out of sight Downtown, 5 of 5 (roads emptied of traffic for these). Busted: pulled over at heat 1, boxed in at heat 3, and on foot. The fines at four amounts of money, the off switch, `callPolice`.
- Seen: box and smooth car, night, Classic, phone layout on Low. `policeStep` 0.01 ms with five deputies.

## Not tested
- Played by hand; the story played through (its fine was tested by calling `copBusted`); the siren by ear (levels measured only: 0.034 at 10 m, set after 0.05 came out 7 dB over a traffic horn); online play (each player has their own police).
- In Downtown a slow driver (about 20 mph round the corners) with a deputy close behind did not get away: it takes speed or a head start.
- Classic draws the Caprice's back panel over its tail lamps. The plain `caprice94` does it too, so it was there before.
