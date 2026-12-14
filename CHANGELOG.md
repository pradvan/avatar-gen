# Changelog

What changed in avatar-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.1.1 (2026-12-14)

- The shared list at version 4, in the drop-in files too. The four cockpit backdrops come from the list's
  `SHIP_COCKPITS` (exported as well); the list's space car is a car, and `sceneFor({ cockpit: "car" })` gives the
  plain cockpit. No face or backdrop is drawn differently.

## 0.1.0 (2026-12-12)

The first public release: portraits from one seed (face, hair, clothing, factions, backdrops), living faces that
blink, talk and flinch, the small doll and the voxel doll, full-body sprites, the Avatar Studio, and single-file
drop-ins with no dependencies.
