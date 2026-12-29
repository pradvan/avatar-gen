# Changelog

What changed in avatar-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.2.3 (2026-12-29)

The voxel doll's feet stay where they land, and it can run. **A walking or carrying voxel doll is drawn
differently, and its stride is 11 doll pixels of ground, not 14**: feed `walked` the ground it really covers. The
pixel dolls, the faces and every other pose draw as before.

- **The walk is planted.** Each foot comes down ahead, goes back under the hip exactly as fast as the body goes
  forward, then lifts clear and swings through. Before, the legs swung like a pendulum: the foot on the ground slid
  and the one coming through dragged through the floor.
- **A run**: `cue.run` from 0 (a walk) to 1. A longer stride, both feet off the ground between steps, knees up,
  elbows closed, the body leaning in. Any value between is a pace between.
- `VoxelDoll.voxelStride(run)` is the ground one stride covers, in doll pixels. When the speed changes, count
  strides yourself (`strides += ground / voxelStride(run)`) and pass `cue.strides`: the legs never jump.

## 0.2.2 (2026-12-24)

- The shared list at version 18, in the drop-in files too: doors between places (`DOORWAYS`, `VIEWS`) and the
  carrier's round. The carrier Kestrel is a place of her own, of kind `ship`, that sails between the worlds.
- `sceneFor({ place: 'kestrel' })` gives the plain `hangar`: aboard her you stand on her hangar deck. Every other
  answer of `sceneFor` is as it was, and nothing a seed draws changes.

## After 0.2.1 (2026-12-23, no new version number)

- The shared list at version 15, in the drop-in files too: addresses and their seeds, the vehicles, the carrier
  HSC-07 and the buildings. A copy of `bundle/` taken before this carries version 14.

## 0.2.1 (2026-12-23)

- The shared list at version 14: The Cantina (a deck of Freeport: `sceneFor` gives the station), three more star
  systems, a cockpit for every ship type and each side's ship paint. Nothing a seed draws changes.

## 0.2.0 (2026-12-23)

The 6 x 16 doll walks and holds a gun properly. **A doll facing left or right, and every walking doll, is drawn
differently**: a game that pins doll pixels records them again. Front and back at rest, the crawl, the work poses,
the wounds and the 3 x 8 crowd doll draw as before.

- **The walk is a stride of eight frames** (`stridePose(pose, frame, dirX, dirY)`, `WALK_FRAMES`, `frameOf(walked)`):
  the lead foot lands ahead with the other behind, the body sinks onto it, the back foot comes off the ground and
  passes, then swings ahead. A leg swings from the hip (`pose.stepL`, `pose.stepR`: the foot across and off the
  ground), where before the whole leg jumped up a pixel and the shoulder with it. Walking across, the legs swing
  apart and together; walking up or down the screen they lift in turn; on a slant both, with a shorter reach.
  `dollPoseAt` takes `dirY` beside `dirX` for this. The body sinks on one frame in four, not two.
- **Side on is a body seen from the side**: one leg behind the other with the far one in shade, the near arm over
  the chest and the far one hidden, the hand swinging against its leg. A doll at rest stands with the far foot a
  pixel back. `pose.flat` keeps the front-on body (the crawl and the work poses set it).
- **A doll aims what it holds.** `dollPoseAt(seed, now, { aim })` (an angle) sets `pose.aim` (one of 16 directions);
  an arm then reaches from the shoulder to the grip, and `gripOf` gives the hand, `direction` and `behind: true`:
  draw the item first and the doll over it, so the hand closes on the grip and a stock tucks in behind the body.
  Side on the hand goes round in front of the chest with the aim. Facing the viewer the item is held low beside the
  hip, facing away up beside the shoulder, on the side the aim leans to: a gun pointed up the screen used to be
  hidden behind the body, now it stands beside the head. With one arm gone the other holds. The kick of a shot
  (`shotAt`) pulls the hand and the item back a pixel (`pose.kick`) and no longer shoves the whole body.
  Without `aim` everything is as before (the grip at the middle of the body, the body kicked back).
- `walkPose(pose, phase, dirX)` still takes four phases and gives four frames of the same stride. `phaseOf` is
  unchanged (`floor(frameOf / 2)`), so a foot still lands at phases 0 and 2.
- `DollSprites` keeps pictures of the new poses too. `scripts/doll-motion.mjs` draws every frame of the walk and
  every aim on a sheet, and the walks as a GIF.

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
