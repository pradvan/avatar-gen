# avatar-gen

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A pixel art procedural generator for faces and bodies, for games and apps.** Hand-crafted pixel by pixel and drawn by code. One number rolls one person: a 64x64 portrait with a face, hair, clothes, a hat, accessories and a backdrop, plus a matching full-body sprite that walks. Faces can come alive: they blink, glance around, talk in sync with text, wink, flinch and look worried when things go badly.

![Six generated faces, alive: one talks, one winks, one takes a hit, the others blink and glance around](docs/alive.gif)

**[Try the Avatar Studio](https://pradvan.github.io/avatar-gen/)**: roll faces, pick every part, make them talk, and download a PNG.

One of my open-source pixel art kits. The others, with a lab you can play with in the browser, are on [multipirates.com/tools](https://multipirates.com/tools?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme); the cockpits these faces sit in are [cockpit-gen](https://github.com/pradvan/cockpit-gen).

## Why this exists

I have been building these little pixel people for years, one game after another, improving them a bit at a time: better heads and hair, more skin tones and hair textures, head coverings, eye shapes, faces that age, bodies that walk, faces that breathe and blink. They now run the pilots in [Scrapship.io](https://scrapship.io), from the match HUD to the news anchors. Every face part, palette and rule in it is hand-crafted, pixel by pixel; the code only draws from them. I make it myself, and Claude helps me build it faster.

I'm releasing it so other people can use it in their own projects, and so we can keep improving it together. If you make something with it, add a hair style, draw a new hat or fix a bug, I'd love to see it: open an issue or a pull request.

## What it does

- **Deterministic.** The same seed and choices always give the same pixels, on every machine. Save a number, not an image.
- **Portraits:** face shape, skin, five eye shapes, nose, mouth, age, freckles and marks, 29 hair styles, beards, hats and head coverings (hijab, turban, hood), glasses and other accessories, outfits and colours, job and faction looks, ten painted backdrops a seed can roll and eight more to pick (four cockpits, two planets, a hangar bay, a station), damage marks (0 to 3) and expressions.
- **Living faces:** blinks, glances, head drift, breathing, passing expressions, a flinch when hit, a wink, looking down, sleeping, lip sync from text, eyes that follow the pointer. A pure function of the seed and the clock, so it is testable and the same on every screen. Many faces can be alive at once.
- **The doll in voxels:** the same person as a jointed body of voxels: for a 3D renderer, or as a picture from any angle for 2.5D and pixel games, moving without a step.
- **A tiny doll:** the same person in 6x16 pixels (and 3x8 for crowds), with four facings, a walk, a crawl, blinks and breath, and an optional body model that lets it be shot apart pixel by pixel.
- **Full body:** a 24x28 sprite from the same identity, with idle, a smooth eight frame walk, sitting, leaning, working, sleeping, cheering, combat moves, and front, side, back and top views.
- **Make it your own:** every attribute (pools, weights, jobs, scenes, palettes, factions, names) lives in one config object. Ship the space look as it is, or swap in your own (a village example is included).
- **No dependencies.** Plain `<canvas>`, TypeScript source, and single-file drop-ins for plain JavaScript.

## Gallery

Every picture here is drawn by the kit from a seed and its hand-made parts, with no image files. `npm run images` redraws them all.

### A crew from sixteen seeds

![Sixteen generated faces with different jobs, skin, hair, hats and backdrops](docs/faces.png)

### Everyone belongs

Nine skin tones, hair textures from coils and locs to cornrows and braids, head coverings, five eye shapes, freckles, older faces. Every combination works with every other, and who someone is (skin, hair, coverings) is never locked behind a job or a level.

![One face in nine skin tones](docs/skin.png)

### 29 hair styles

![One face per hair style](docs/hair.png)

### Hats and head coverings

![One face per hat or head covering](docs/hats.png)

### Ten painted backdrops

![One face in front of each backdrop](docs/scenes.png)

### Ships and places to sit in

Eight more backdrops that no seed rolls: you pick them. The cockpits of four ships, each in her own frames and instrument colour, two planets from the ground, a hangar bay and a station concourse. They are the ships and places of [one list shared with the other kits](#one-list-with-the-other-kits).

![Eight faces: in the cockpits of the PC-17, DE-32, FF-37 and PG-27, on Dust, on Frost, in the Hangar Bay and in Freeport](docs/universe.png)

### Faces that feel alive

Blink, wink, glance, lip sync, smile, worry and flinch. The same moment on every screen, because it is a pure function of the seed and the clock.

![One face through every living cue](docs/living.png)

### A body for every face

The same identity as a walking sprite, with a smooth eight frame stride and dozens of other poses.

![Six people walking](docs/walk.gif)

### A doll in 6 x 16 pixels

The same person again, small enough for a whole crowd on one screen: four facings, a step, shot apart, crawling.

![The doll beside its portrait for four seeds: four facings, a step, shot apart, crawling](docs/doll.png)

And smaller still, 3 x 8, for a crowd or a far-off view: walking, lying where they fell, crawling, armed.

![Twelve crowd dolls, 3 by 8 pixels: standing, walking, one lying down, one crawling, two holding blasters](docs/crowd.png)

### The same doll in voxels

And solid: the doll's pixels become a body of voxels in ten jointed parts, painted by the same rules, so it can be
seen from any side, from above, lit, and moved without a step. Draw the body in a 3D renderer of your own, or ask for
a picture of it from any angle for a 2.5D or a pixel game.

![The voxel doll for four seeds beside the pixel doll: turned through eight facings, from above, walking, climbing, welding, carrying, kneeling, reaching](docs/voxel.png)

### Your world, not ours

The default look is a space game. Swap one config and the same seeds become villagers: new jobs, clothes, colours and scenes, with the faces kept.

![The same six seeds in the space config and the village example](docs/worlds.png)

A third look ships in the kit: the sea. Admirals in cocked hats on the quarterdeck, privateers, merchants in the harbor, governors in the chart room, corsairs out on the open sea, with frock coats, sailor stripes and kerchiefs. Use it whole with `setAvatarConfig(SEA_CONFIG)`, or keep your own look and draw one sea person by name: the sea hats, clothes, colours and scenes draw under any config (`{ headwear: 'admiral_hat', clothing: 'frock_coat', clothingColor: 'sea_navy', backgroundType: 'quarterdeck' }`). Open the studio with `#theme=sea`.

![The sea look: an admiral, a privateer, a merchant, a governor and a corsair, two of each](docs/sea.png)

## Try it

Play with it online in the [Avatar Studio](https://pradvan.github.io/avatar-gen/), nothing to install, or run it yourself:

```sh
git clone https://github.com/pradvan/avatar-gen.git
cd avatar-gen
npm install
npm run dev
```

## Use it in a game

### Plain JavaScript, no build step

Copy one file from [`bundle/`](bundle):

- `avatar-face.iife.js`: a classic `<script src>`; it sets `window.AvatarGen`.
- `avatar-face.js`: an ES module for `<script type="module">` or `import`.
- `avatar-doll.js` / `avatar-doll.iife.js`: faces plus the small dolls (6x16 and 3x8), without the full-body walker.
- `avatar-gen.js` / `avatar-gen.iife.js`: the same plus full bodies.

Each file stands alone (no imports, data inlined, unminified so you can read and edit it in place).

```html
<script src="avatar-face.iife.js"></script>
<script>
  const id = AvatarGen.resolveIdentity(1234, { job: 'trader' });
  const face = new AvatarGen.CharacterPortraitGenerator(id.seed).generateCanvas(AvatarGen.portraitParamsOf(id));
  face.style.cssText = 'width:256px;image-rendering:pixelated';
  document.body.append(face);
</script>
```

### TypeScript

Copy `src/` into your project (for example `src/avatar/`) and import `src/avatar/face.ts` (faces) or `src/avatar/index.ts` (faces and bodies). It needs `resolveJsonModule` for the data files.

```ts
import {
  resolveIdentity, portraitParamsOf, walkerAppearanceOf,
  CharacterPortraitGenerator, AvatarWalkerGenerator,
} from './avatar';

const id = resolveIdentity(1337, { job: 'pirate', factionArchetype: 'cult' });

const portrait = new CharacterPortraitGenerator(id.seed)
  .generateCanvas({ ...portraitParamsOf(id), backgroundType: 'cantina', damage: 1 });

const body = new AvatarWalkerGenerator().generateFrames(walkerAppearanceOf(id));
// body.idle, body.walk[0..3], body.sit, ...
```

Shortcuts: `generatePortraitCanvas(seed, params?)` and `generatePortraitName(seed, gender?)`.

Draw portraits scaled up with `imageSmoothingEnabled = false` (or CSS `image-rendering: pixelated`).

**A kit to copy, not a library to depend on.** The idea is that your project takes its own copy and changes it freely: pools, jobs, backdrops, how attributes are picked. For bigger changes, fork this repo, change `src/`, run `npm run bundle`, and copy the result.

## Living faces

`lifeAt(seed, now, cue)` says what a face is doing at a moment, as a pure function of the seed and the clock: a blink in every 3.4 s slot (the odd double), glances aside and down, a slow head drift, breath and passing looks. `LivingFace` draws it, repainting only the layer that changed; the head moves as one piece and the light stays put as it turns.

```ts
import { LivingFace, mouthAt, pointerLook } from './avatar';

const face = new LivingFace(portraitParamsOf(id));            // { bare: true } for no backdrop
function frame(now) {
  const pic = face.at(now, {                                  // a 64x64 canvas
    open: mouthAt(line, lettersShown),                        // lip sync: A wide, E/I teeth, O/U round, M/B/P shut
    talking: true,                                            // eyes stay on the camera while talking
    look: pointerLook(pointer, cx, cy, size, now),            // eyes on the pointer; null once it goes quiet
    wink: false, shut: false, dmg: 0,                         // a wink, asleep, the mood of damage 0..3
    hitAt: lastHit, blinkAt: lastBlinkButton,                 // a flinch, a blink on demand
    calm: reducedMotion,                                      // holds still; a talking mouth still moves
  });
  ctx.drawImage(pic, 0, 0, 256, 256);
  requestAnimationFrame(frame);
}
```

`LivingFacePool` keeps up to 16 faces alive for a screen full of them (`pool.face(key, params, now)` returns null when all are in use; draw the still portrait then). The mouth has five openings that are shapes, not sizes (0 shut, 0.2 round O, 0.4 small gap, 0.6 teeth, 0.8 teeth and tongue); `mouthOpenFor(letter)` picks one.

There is also `AnimatedPortraitPlayer`, an older self-running player that owns a canvas and animates with chance (talking, blinking, mouse tracking, flinch with a glitch burst, `expressionForMood`). Use `LivingFace` when you want the same moment on every screen or want to test it.

## The doll

A third size of the same identity: 6 pixels wide and 16 tall, one pixel for every cell of its body. It is in the full entry (`index.ts`, `avatar-gen.js`) and the doll entry (`doll-entry.ts`, `avatar-doll.js`: faces and dolls, no walker) as four namespaces, so it never clashes with the walker or the living face.

```ts
import { resolveIdentity, Doll } from './avatar';

const id = resolveIdentity(808);
const look = Doll.dollLook(id);                        // its colours, from the same palettes as the portrait (hat, beard and eyewear too)
// or Doll.dollLook(id, { shirt: '#3a7bd5' }) to wear a team colour

function frame(now) {
  const pose = Doll.dollPoseAt(id.seed, now, {           // pure: the same moment on every screen
    facing: 'right', moving: true, dirX: 1, walked,      // walked = cells covered; the step follows the ground
    shotAt, hitAt, hitAngle, blinkAt, calm,              // a kick, a jolt and a white flash, a blink on demand
  });
  ctx.clearRect(0, 0, 80, 160);
  Doll.drawDoll(ctx, body, look, pose, 0, 0, 8);         // or Doll.dollPixels(...) for a list of pixels, no canvas
}
```

- **`Doll`**: the grid (`fresh()` is a whole body, `null` works too), `dollLook`, `cellColour`, `walkPose`, `crawlPose`, `facingOf`, `dollPoseAt`, `dollPixels`, `drawDoll`, `dollCanvas`, `gripOf` (where the hands are). The frame is 10x20: the grid with two pixels of room each side, the soles always on the same row.
- **The crowd doll** (in `Doll` too): `crowdPixels(look, pose, { down, crawl })`, `drawCrowd`, `crowdCanvas`, `crowdGripOf`. The same look and poses in 3 x 8 pixels, on a 12 x 12 frame so a body lying down fits the same frame. No wounds and no face at that size; `HeldItem.TINY_BLASTER` is its two-pixel gun.
- **`DollWounds`** (optional): `standAt` places a doll in your world, `trace` finds the first pixel a shot meets, `carve` and `detach` (or `shoot` for both) take pixels and drop what is no longer held, `fallenPieces` gives what fell ready to draw, `condition` says what the body can still do, and `encode` / `decode` turn wounds into a 24-character string. Torn edges show raw. How hard each part is hit and when a limb or a life is lost are `DEFAULT_RULES`; pass your own with `rulesWith({ cutRows: 1 })`.
- **`HeldItem`**: something held, drawn in 16 directions by placing every pixel on a whole pixel (never a turned picture), with a sample `BLASTER`.
- **`PixelFont`**: a 3x5 font for name tags over dolls.

### The voxel doll

The same look as a body of voxels: two voxels a doll pixel (12 wide, 32 tall, about 2,100 voxels of which 1,200 show),
in ten rigid parts: head, torso, upper arms, forearms, thighs, shins. Each part is a list of voxels about its joint
(`x`, `y`, `z`, `col` as 0xRRGGBB, `nrm`, `surf`), and a pose is one rotation and one place a part: a layout any
voxel renderer can draw.

```ts
import { resolveIdentity, Doll, VoxelDoll } from './avatar';

const id = resolveIdentity(808, { job: 'miner' });
const body = VoxelDoll.voxelBody(Doll.dollLook(id));       // once a person; { detail: 1 } is a voxel a doll pixel

function frame(now: number) {
  const pose = VoxelDoll.voxelPoseAt(body, id.seed, now, {  // pure, and it never steps: joints turn by any angle
    moving, walked,                                          // the cue the pixel doll takes: walk, work: 'weld' | 'climb' | 'carry' | 'kneel' | 'reach'
  });
  VoxelDoll.setBlink(body, pose.blink);
  // 3D: draw body.parts with pose.P[part.index] = { R, t } in your renderer
  // 2D and 2.5D: a picture from any side, lit from the upper left, outlined
  const sprite = VoxelDoll.voxelSprite(body, pose, { yaw: Math.PI / 2, tilt: 0, scale: 2 });
  VoxelDoll.drawVoxelSprite(ctx, sprite, x, solesY);        // sprite.data is RGBA, sprite.ox / oy the soles
}
```

- **Space:** x to the doll's column 0 (the left of the picture when it faces you), y up from the soles, z the way it faces, in voxels. `yaw` 0 walks to the right of the picture, `PI / 2` faces you.
- **Joints:** `voxelJointsAt(seed, now, cue)` gives the angles, `poseOf(body, joints)` the transforms; ease from one activity to the next with `mixJoints(a, b, k)`. `handOf(body, pose, 'R')` is where a hand is, for something held.
- **Not yet:** wounds. The voxel body is whole; shooting a doll apart is the pixel doll's.

In the studio, the **Doll** tab shows the doll beside the portrait: turn it, walk, crawl, blink, fire, and **Shoot it** to click pixels off. Under it, a strip of crowd dolls walks past.

## What it costs

Measured in Chromium as a phone (844x390 at 3 pixels a pixel, the processor slowed 4 times): a still portrait takes about 4 to 8 ms to make, a living face 10 to 15 ms (it is 13 small canvases), and a face on screen well under 1 ms a frame at rest. Showing is cheap; making is the part to plan for.

- **A match start.** Do not build a dozen faces on one frame. `WarmQueue` takes work cut into pieces and runs a few milliseconds of it each frame: `LivingFace.begin(params)` builds a face a layer a call (13 calls), `generator.beginCanvas(params)` a still in 8.

  ```ts
  const queue = new WarmQueue();
  const build = LivingFace.begin(params);
  queue.add(build.step, () => faces.set(key, build.face));
  // once a frame, after the game has drawn:
  queue.tick(4);            // about 4 ms of it; queue.hold = true while a fight is on
  ```

  With a pool: `pool.warm(key, params)` for every pilot at the start and `pool.tick(now, 4)` each frame. With `pool.hold = true`, `pool.face()` never builds on the frame that asks: it gives null (draw the still) until `tick()` has built the face.
- **Damage.** `face.setDamage(level)`, or `face.at(now, cue, level)`, repaints the damage layer of the face that exists. Do not build a face for each damage level. The picture is the one a face built at that level shows, pixel for pixel.
- **The pool's cap.** `pool.stats.rebuilt` counts faces built again after they were freed. If it climbs, more faces take turns on screen than the cap (16): raise it (a face is about 210 KB).
- **Many dolls.** `new Doll.DollSprites()` keeps a small picture of each doll in each pose: `sprites.draw(ctx, body, look, pose, x, y, scale)` in place of `Doll.drawDoll(...)`, `sprites.drawCrowd(...)` in place of `Doll.drawCrowd(...)`. One `drawImage` a doll in place of about a hundred rectangles, the same pixels. It needs `ctx.imageSmoothingEnabled = false` and the look object held between frames.
- **Reading it.** `avatarStats` counts what was made and repainted (`setAvatarPerf({ stats: true })` also times it); `setAvatarPerf({ cache: false })` turns every shortcut off and draws the slow way, the same pixels, to compare.

## What you can set

`resolveIdentity(seed, overrides)` takes any of: `job`, `gender`, `skinTone`, `hairStyle`, `hairColor`, `facialHair`, `eyeColor`, `eyeShape` (round, large, narrow, almond, small), `age` (adult, older), `skinMark` (none, freckles, mole, beauty_mark), `headwear`, `clothing`, `clothingColor`, `accessories`, `factionArchetype`, `faceShape`, `noseType`, `faceWidthJitter` (-0.05 to 0.05) and `faceHeightJitter` (-0.03 to 0.03) for the head's small stretch, and `hasScar`. Anything you leave out comes from the seed. Setting one field never changes another.

- A job changes only the job's own look (outfit, colours, its hat, beard and accessory pools); the rest is the seed's own face.
- A `factionArchetype` dyes the clothes in one of the faction's colours, after every roll; a `clothingColor` you pass wins.
- Portrait-only params: `backgroundType` (a scene name; left out, the seed rolls one of its job's), `backgroundColor` (for `solid` and `gradient`), `damage` (0 to 3). `sceneFor({ cockpit, place })` names the scene for a ship or a place (see [One list with the other kits](#one-list-with-the-other-kits)).
- Gear: `applyGearVisual(identity, { suit, head, accessory })` puts on equipped items.

Helpers for building an editor: `eyewearOf` / `extraOf` / `withAccessories(rolled, { eyewear, extra })` offer one thing on the eyes and one other accessory; `FACE_WIDTHS` / `FACE_LENGTHS` / `widthName` / `lengthName` name the head's stretch; `seedFromName(name)` gives a name its own face (trimmed, case blind); `attributeChoices(cfg)` lists every value for a config, labelled.

Bodies: `generateFrames(look)` gives every pose (`walk` is the four key frames); `generateStride(look)` gives the smooth eight frame walk; `generateOrthoFrames(look)` the front, side, back and top views.

## Make it your own

Every "what can a face be" choice sits in one object, `SPACE_CONFIG` in [`src/config/space.ts`](src/config/space.ts): gender and colour weights, hair and facial-hair pools, noses, eye shapes, ages, skin marks, head coverings, hats, accessories, roll chances, jobs (garments, colours, backdrops and the job's own hat, beard and accessory pools), civilian sets, factions (colours and creed mark), scenes (name to painter function, and a display name where it wants one), colour names, extra palettes, name pools and editor option lists.

Edit that file in your copy, or pass your own config once at start-up, before drawing:

```ts
import { setAvatarConfig, extendAvatarConfig, SPACE_CONFIG } from './avatar/face';

setAvatarConfig(extendAvatarConfig(SPACE_CONFIG, {
  jobs: { baker: { garments: ['apron', 'buttonup'], colorway: 'flour', backgrounds: ['meadow'] } },
  scenes: { meadow: (buf, seed) => { /* paint 64x64 */ } },
  palettes: { clothing: { flour: { primary: '#e8e0d0', secondary: '#c8c0b0', accent: '#a07850', outline: '#585048' } } },
}));
```

`extendAvatarConfig` replaces whole top-level fields (to add one job, keep the rest with `{ ...SPACE_CONFIG.jobs, baker }`); `resetAvatarConfig()` goes back to space. The bundle files carry the same calls (`AvatarGen.setAvatarConfig`). A full second look is in [`examples/village.ts`](examples/village.ts) (baker, gardener, scholar, town guard; meadow, bakery and library scenes; new colours, factions and names). Open the studio with `#theme=village` to see it; [`examples/plain.html`](examples/plain.html) swaps a small config through the drop-in file.

Rules a config follows:

- **Only drawable values.** The painters decide what exists (`DRAWABLE_HEADWEAR`, `DRAWABLE_ACCESSORIES`, `DRAWABLE_GARMENTS`, `drawableHairStyles()`, `drawableFacialHair()`, `CREED_MARKS`, palette keys, and registered scenes plus `gradient`, `solid`, `blur`, `none`). `setAvatarConfig` refuses anything else and lists it; `checkAvatarConfig(cfg)` returns the list without throwing. A new hat or garment needs painter code first.
- **Order is identity.** The seed walks every pool and weight table in order. Reorder or insert and existing seeds roll different faces; append to keep them.
- **New attributes roll on a side stream**, so adding them moves nothing else (see `resolveIdentity`).
- **One look per page.** The config is global: set it before drawing anything.

What is space flavour in the default: the jobs (pirate, bounty hunter, patrol guard, escort, trader, miner, salvager, smuggler, pilot), the scenes (hangar, nebula, cockpit, cantina, station, engine, planet, bridge, cargo, nightcity, and the nine picked by name: cockpit1, cockpit6, cockpit4, cockpit5, car, dust, frost, hangarbay, freeport), the factions and some colours (cyan, purple and pink hair; red, gold and cybernetic eyes). The face pools themselves are neutral.

## One list with the other kits

The six factions, the four cockpit ships, the space car and the places a face can be seen in are not this kit's own invention: they come from the MultiPirates universe: one small list, kept in a private repo, that [ship-gen](https://github.com/pradvan/ship-gen), [cockpit-gen](https://github.com/pradvan/cockpit-gen) and this kit all carry a copy of (`src/universe/universe.mjs`, stamped in `src/universe/UNIVERSE-VERSION`). A test holds the tables here to it, so the Pirates wear the same red and the FF-37 is the same frigate in every kit and every game.

- **Factions.** `SPACE_CONFIG.factions` has the list's six ids in the list's order. Each one's first colour is the one colour the list knows that side by, its chest mark is the list's mark and its label the list's name. The sixth faction's id is `independent` and its name is Mercenaries; `merc` and `mercenaries` are taken wherever a faction key is, and paint the same pixels.
- **Scenes.** Nine backdrops for the list's ships and places: `cockpit1`, `cockpit6`, `cockpit4` and `cockpit5` (the inside of the PC-17, DE-32, FF-37 and PG-27, each with her own cut of glass and the frame, hull and instrument colours cockpit-gen paints her in), `car` (the inside of the HC-5 space car: a wide windshield in chrome, ivory visors and wheel, a seafoam dash), `dust` and `frost` (the two planets, from the ground), `hangarbay` (Freeport's dock) and `freeport` (its concourse, hung with the Mercenaries' grey). No job and no civilian rolls them, so every seed keeps the backdrop it had: pass one as `backgroundType`, or ask for it.
- **`sceneFor({ cockpit, place })`** gives the scene name for a cockpit ship or the space car (by cockpit id, hull id or designation) or for a place id. A deck gives the scene of what it stands in (`dustworks` is `dust`, `brig` is `freeport`), open space gives `nebula`, any other ship the plain `cockpit`. It only names a scene the active config can paint, and gives `undefined` when there is none: as a `backgroundType` that leaves the seed's own backdrop.

```ts
import { resolveIdentity, portraitParamsOf, CharacterPortraitGenerator, sceneFor } from './avatar/face';

const id = resolveIdentity(1337, { job: 'pilot', factionArchetype: 'merc' });                // painted as independent
const params = { ...portraitParamsOf(id), backgroundType: sceneFor({ cockpit: 'FF-37' }) };  // 'cockpit4'
const face = new CharacterPortraitGenerator(id.seed).generateCanvas(params);

sceneFor({ place: 'dustworks' });  // 'dust'
sceneFor({ place: 'hangar' });     // 'hangarbay'
sceneFor({ place: 'belt' });       // 'nebula'
```

The list itself is exported too: `UNIVERSE`, `UNIVERSE_VERSION`, `FACTIONS`, `FACTION_ALIAS`, `COCKPITS`, `SHIP_TYPES`, `SHIP_IDS`, `PLACES`, and the helpers `factionId("merc")`, `factionOf`, `shipOf("FF-37")`, `placesOf`, `decksIn`, `whereIs("hangar")`, `regionOf` and `upper`. `UNIVERSE_SCENES` lists the eight scenes. The list is kept in the MultiPirates universe, a private repo: do not edit the copy here.

## The Avatar Studio

![The Avatar Studio](docs/studio.png)

`npm run dev` opens the studio locally (or use the [hosted one](https://pradvan.github.io/avatar-gen/)). In the middle, a big living face with its name and what it is at a glance, ROLL and DOWNLOAD (PNG at 8x), and under it buttons to make it talk, blink, wink, flinch, follow the pointer, look down, sleep, change expression and say a line you type, plus the body walking. On the right, tabs of pictures (face, hair, clothes, background, more, and the doll), each split into rows; tap a picture to set that part. Every tab and row has its own ROLL, and LOCK keeps a row through every roll. On the left, a face from a name, and every face you met this session: click one to bring it back as it was. Space rolls, the arrow keys move between tabs, and the address holds the face, so a bookmark brings it back.

## Project layout

```
src/
  config/     space.ts (the attribute config), types, active config and checks, what painters can draw
  identity/   resolveIdentity, adapters, editor helpers (slots.ts)
  portrait/   CharacterPortraitGenerator, LivingFace, AnimatedPortraitPlayer, palettes, styles, types
    layers/   head, eyes, hair, facial hair, garments, headwear, accessories, damage, scenes, backgrounds
  body/       AvatarWalkerGenerator (full-body frames)
  doll/       the 6x16 doll: grid, look, poses and clock, drawing; wounds, held items, the pixel font
  voxel/      the voxel doll: the body in ten jointed parts, its joints' clock, a picture from any angle
  factions/   archetypes, faction colours, creed dressing
  universe/   the list shared with ship-gen and cockpit-gen (a stamped copy), and sceneFor
  damage/     damage levels and face marks
  core/       SeededRNG, PixelBuffer
  data/       bundled JSON (face templates, names, palettes, hair)
  face.ts     face-only entry; index.ts = faces and bodies
bundle/       drop-in single files (rebuilt by npm run bundle)
demo/         the Avatar Studio (index.html at the root)
examples/     plain.html (the drop-in file, no build) and village.ts (a second config)
scripts/      bundle, contact sheets for checking art, the README images, the studio browser check
test/         unit and integration tests, with pixel-hash goldens
docs/         the README images
```

## Development

Requires Node 20 or newer.

```sh
npm install
npm run dev          # the studio
npm test             # unit and integration tests (vitest + node-canvas, headless)
npm run typecheck
npm run bundle       # rebuild bundle/ after any change to src/ (a test fails while it is stale)
npm run test:studio  # the studio in a real browser (Playwright; Chromium from STUDIO_CHROME or the Playwright folder)
npm run build        # dist/ (JS and type declarations)
```

The cost is measured by `node scripts/perf/lab.cjs` (the bundle in real Chromium as a slowed phone; the head of the file lists its modes: `bench`, `show`, `pool`, `match`, `frame`, `alloc`, `load`, `prof`, `picture`). `test/perf.test.ts` holds the counts (canvases made, faces built, pieces a frame) and `test/picture.test.ts` the pixels, with the shortcuts on and off.

Looking at art changes: `node scripts/sheet.mjs out.png` (a crew), `node scripts/catalog.mjs out.png hair` (one face per value: also `hat`, `garment`, `facial`, `accessory`, `face`, `eyes`, `marks`), `node scripts/body-sheet.mjs out.png hair` (bodies), `node scripts/live-sheet.mjs out.png` (living face states), `node scripts/walk-sheet.mjs out.png` (the walk), `node scripts/doll-sheet.mjs out.png` (dolls in every facing and pose), `node scripts/scene-sheet.mjs out.png` (backdrops alone and behind faces: the ones picked by name, or `all`, `rolled`, or a list of names). They read the bundle, so run `npm run bundle` first.

The identity rolls, body sprites and dolls are pinned by pixel-hash goldens (`test/portraitSelfTest.ts`, `test/doll.test.ts`), the backdrops picked by name by `test/universeScenes.test.ts`. If you change a roll pool or a painter on purpose, those tests fail: check the change on a sheet, then regenerate the goldens and say why in the pull request.

## Contributing

Contributions are welcome: new hair styles, hats, garments, backdrops, expressions, configs for other settings, bug fixes, docs. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE), by Philip Radvan.
