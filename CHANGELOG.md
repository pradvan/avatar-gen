# Changelog

What changed in avatar-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.1.3 (2026-12-22)

Nothing a seed draws changes.

- A doll takes the light of the scene it stands in: `drawDoll(..., light)`, `dollPixels(..., light)` and the crowd
  doll's `options.light` multiply every colour with a light, the way the planet kit lights its streets by the hour.
  `Doll.lit(colour, light)` does one colour.
- The shared list at version 10: the worlds Cinder and Verdance, three more decks, and `WORLDS` / `worldOf` (what
  each world is: its type, its air, its hour), exported with `WORLD_TYPES` and `AIRS`. `sceneFor` gives the plain
  `planet` backdrop for the worlds that have no scene of their own yet (Tide, Cinder, Verdance) and their decks.

## 0.1.2 (2026-12-14)

- A new backdrop, `car`: the inside of the HC-5 space car, from the driver's seat. A wide windshield in a chrome
  frame, ivory sun visors and the mirror along the roof, a seafoam dash with chrome strips, the rim of the ivory
  wheel and two chrome-ringed dials. `sceneFor({ cockpit: "car" })` (or `"HC-5"`, or `"hardtop"`) gives it now.
- The four cockpit backdrops read their colours from the shared list's `COCKPIT_PAINT` (exported), the colours
  cockpit-gen and ship-gen paint the same ships in. The same pixels.
- The shared list at version 6.

## 0.1.1 (2026-12-14)

- The shared list at version 4, in the drop-in files too. The four cockpit backdrops come from the list's
  `SHIP_COCKPITS` (exported as well); the list's space car is a car, and `sceneFor({ cockpit: "car" })` gives the
  plain cockpit. No face or backdrop is drawn differently.

## 0.1.0 (2026-12-12)

The first public release: portraits from one seed (face, hair, clothing, factions, backdrops), living faces that
blink, talk and flinch, the small doll and the voxel doll, full-body sprites, the Avatar Studio, and single-file
drop-ins with no dependencies.
