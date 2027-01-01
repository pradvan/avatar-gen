# avatar-gen

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A pixel art procedural generator for people.** One number rolls one person: a 64x64 portrait that blinks, glances, talks and flinches, and the same person again as a walking body, a 6x16 doll you can shoot apart pixel by pixel, a 3x8 crowd doll and a jointed body of voxels. Hand-crafted pixel by pixel, drawn by code. No image files, no dependencies, one file to copy into your game.

![A wall of generated faces rolling by seed, then settling and coming alive: one talks, one winks, two take hits](docs/alive.gif)

**[Try it in your browser](https://radvangames.com/tools/avatar-gen/lab?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)**: the Avatar Studio, no install. Roll a face, pick every part, make it talk, shoot the doll, download a PNG.

**Use it**: copy one file from [`bundle/`](bundle) into your game ([`avatar-face.js`](bundle/avatar-face.js) for faces alone). Nothing to install, MIT. The [quick start](#use-it-in-a-game) is five lines.

[![Watch the video: a wall of faces comes alive, one person at five sizes, dolls shot apart, a voxel crew at work](docs/video.jpg)](https://youtu.be/Dn_kpaMiCcI)

Every frame of that video is drawn by the kit itself (`node scripts/showcase.mjs video <dir>`).

One of my open-source pixel art kits: [cockpit-gen](https://github.com/pradvan/cockpit-gen) draws the cockpits these faces sit in, [ship-gen](https://github.com/pradvan/ship-gen) the ships and [item-gen](https://github.com/pradvan/item-gen) the guns and gear they carry. All of them are on [radvangames.com/tools](https://radvangames.com/tools?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme). Or [play the games made with it](#games-made-with-avatar-gen).

## One number, one person

Save a seed, not a picture. The same seed and choices give the same pixels on every machine, at every size the kit draws.

![Eighteen people from eighteen seeds, with different jobs, factions, skin, hair, hats and backdrops](docs/crew.png)

![One seed at a time as a portrait, a walking body, a doll, a crowd doll and a voxel body](docs/sizes.gif)

| | Size | What it is for |
|---|---|---|
| **Portrait** | 64 x 64 | Faces for a HUD, a chat, a profile, a news desk. Still, or alive. |
| **Body** | 24 x 28 | A side-on sprite with a smooth eight frame walk and dozens of poses. |
| **Doll** | 6 x 16 | One pixel a body cell: four facings, work poses, wounds that take pixels off. |
| **Crowd doll** | 3 x 8 | A whole street on one screen. |
| **Voxel doll** | 12 x 32 voxels | Ten jointed parts for a 3D renderer, or a picture from any angle. |

## Faces that live

A face is a pure function of its seed and the clock: it blinks, glances aside, drifts, breathes and lets a look pass over it. Tell it more and it winks, smiles, looks where the pointer is, sleeps, flinches when hit and wears the damage. Give it a line of text and the mouth follows the letters.

![Three faces: one speaking a line with its mouth following the letters, one winking and glancing, one taking three hits](docs/faces.gif)

Because nothing in it is random at draw time, the same moment shows on every screen, and it can be tested.

![One face at rest, blinking, winking, glancing, looking down, smiling, saying A and O, doubting, and hit once, twice and three times](docs/living.png)

## Every part is yours to pick

Leave everything to the seed, or set any part and let the seed fill in the rest. Setting one thing never changes another.

![One person with the hair, hair colour, hat, skin, clothes and backdrop changed one at a time](docs/parts.gif)

**Nine skin tones.** Who someone is (skin, hair, coverings) is never locked behind a job or a level, and every combination works with every other.

![One face in nine skin tones](docs/skin.png)

**29 hair styles** in twelve colours, from coils, locs, cornrows and braids to a pompadour and space buns.

![One face per hair style](docs/hair.png)

**19 hats and head coverings**, hijab, turban and hood among them.

![One face per hat or head covering](docs/hats.png)

**19 garments** in 21 colourways.

![One face per garment](docs/clothes.png)

**The small things:** nine beards, five eye shapes, older faces, freckles and marks, and fourteen things to wear on a face.

![One face per beard, eye shape, age, skin mark and accessory](docs/details.png)

## Somewhere to be

Nineteen painted backdrops. A seed rolls one of the first ten from its job; the other nine you pick by name: the cockpits of four ships and a retro space car, two planets from the ground, a hangar bay and a station.

![One face in front of each of the nineteen backdrops](docs/scenes.png)

**Six factions**, each with its colours and its mark on the chest.

![Three people from each of the six factions](docs/factions.png)

## Your world, not mine

Everything a face can be sits in one config object. The default is a space game. Swap the config and the same seeds become villagers or sailors: new jobs, clothes, colours and scenes, with the faces kept. Both of these ship in the repo.

![The same six seeds in the space look, the village example and the sea look](docs/worlds.png)

## A body for every face

The same identity as a 24x28 sprite: idle, a smooth eight frame walk, sitting, leaning, working, a console, cheering, sleeping, a full set of fight moves, and front, back and top views.

![Two people through the body poses](docs/body.png)

## A doll you can shoot apart

The same person in 6x16 pixels, one pixel for every cell of the body. It walks, crawls, climbs, welds, carries, kneels, reaches and holds a blaster in sixteen directions. An optional body model takes pixels off where a shot lands, drops what is no longer held, and says what the body can still do: lose both legs and it crawls on.

![Eight dolls walk and turn, then swing a blaster round the whole circle, firing](docs/walk-aim.gif)

![Five dolls under fire: pixels carved off, limbs falling, one crawling on without legs](docs/shot.gif)

![Three dolls in four facings, a step, five work poses, armed, shot, and crawling](docs/doll.png)

**And smaller still.** The crowd doll is 3x8 pixels, for a street, a deck or a far-off view.

![A street of crowd dolls walking both ways](docs/crowd.gif)

## The same doll in voxels

The doll's pixels become a body of voxels in ten jointed parts, painted by the same rules. Joints turn by any angle, so nothing steps. Draw the parts in a 3D renderer of your own, or ask the kit for a picture from any angle for a 2.5D or a pixel game.

![Six voxel people walking, climbing, welding, carrying, kneeling and reaching while they turn, then seen from above](docs/voxel.gif)

![Two voxel dolls beside their pixel dolls: turned through eight facings, from above, and at work](docs/voxel.png)

## Games made with avatar-gen

These are my own games, and every one runs on this kit. Play one to see what it does in a real game.

| Game | What avatar-gen does in it | Play |
|---|---|---|
| **[Scrapship](https://multipirates.com/scrapship?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | Your pilot, the news anchors, and the pilots thrown from a wreck | Free, in the browser |
| **[Deckfire](https://multipirates.com/deckfire/about?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | The fighters, who come apart where they are hit | Free, in the browser |
| **[MultiPirates](https://multipirates.com/canopy-down?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | Your pilot and the crew at the dock | Free, in the browser |
| **[Tidewar](https://multipirates.com/tidewar/about?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | The faces of the leaders in a match | Free, in the browser |
| **[Hardstep](https://radvangames.com/hardstep?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | The carrier's crew as voxel dolls, and the crowds in the arena | Open beta, in the browser |
| **[Long Haul](https://multipirates.com/long-haul?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | The pilot and the bay crew | Coming |
| **[Landfall](https://multipirates.com/landfall?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)** | The faces of the leaders in a match | Coming |

One more game of mine: [Crush Depth: Unknown](https://radvangames.com/crush-depth?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme) (a WW2 submarine career from inside the boat). All of them are on [radvangames.com/games](https://radvangames.com/games?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme).

### See it in the games

These people run in my [MultiPirates](https://multipirates.com/?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme) games. Each game took its own copy of the kit and went its own way with it.

| | | |
|---|---|---|
| ![Scrapship: a news anchor at the desk reading the war bulletin, lips moving](docs/games/scrapship.gif) | ![Deckfire: a pilot in a top-down fight shot apart](docs/games/deckfire.gif) | ![MultiPirates: the pilot rides the lift up to the ship and boards](docs/games/canopy-down.gif) |
| **Scrapship**: the news anchors, lip synced | **Deckfire**: pilots that come apart | **[MultiPirates](https://multipirates.com/canopy-down?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme)**, the game you travel the universe in (free): the walk to the ship |

**Scrapship** (free, live) uses the faces everywhere: your pilot in the HUD, the editor, and six news desks where anchors read the war. Pilots thrown from a wreck are dolls.

| | |
|---|---|
| ![Scrapship: a faction's anchor at the news desk](docs/games/scrapship-faces.jpg) | ![Scrapship: a pilot thrown clear of a wreck](docs/games/scrapship-pilots.jpg) |

**Hardstep**, my walker game, is 3D, so its crew are voxel dolls: in the mess, in the rooms of the ship, on the hangar deck under the walkers. The people who run from your walker in the arena are crowd dolls.

| | |
|---|---|
| ![Hardstep: voxel crew in the ship's mess](docs/games/hardstep-mess.jpg) | ![Hardstep: the hangar, crew on the deck under the walkers](docs/games/hardstep-hangar.jpg) |

## Why this exists

I have been building these little pixel people for years, one game after another, improving them a bit at a time: better heads and hair, more skin tones and hair textures, head coverings, eye shapes, faces that age, bodies that walk, faces that breathe and blink, then dolls, then voxels. Every face part, palette and rule in it is hand-crafted, pixel by pixel; the code only draws from them. I make it myself, and Claude helps me build it faster.

I'm releasing it so other people can use it in their own projects, and so we can keep improving it together. If you make something with it, add a hair style, draw a new hat or fix a bug, I'd love to see it: open an issue or a pull request.

Every picture above is drawn by the kit from seeds: `npm run images` redraws them all (the game pictures are from the games).

## Try it

Play with it online in the [Avatar Studio](https://radvangames.com/tools/avatar-gen/lab?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme), or run it yourself:

```sh
git clone https://github.com/pradvan/avatar-gen.git
cd avatar-gen
npm install
npm run dev
```

![The Avatar Studio](docs/studio.png)

In the middle, a big living face with its name, ROLL and DOWNLOAD (PNG at 8x), and buttons to make it talk, blink, wink, flinch, follow the pointer, look down, sleep, change expression and say a line you type, with the body walking beside them. On the right, tabs of pictures (face, hair, clothes, background, more, and the doll): tap one to set that part. Every tab and row has its own ROLL, and LOCK keeps a row through every roll. On the left, a face from a name, and every face you met this session. Space rolls, the arrow keys move between tabs, and the address holds the face, so a bookmark brings it back. The **Doll** tab has the doll to walk, turn, arm and shoot apart, the crowd, and the voxel doll.

## Use it in a game

**A kit to copy, not a library to depend on.** Your project takes its own copy and changes it freely.

### Plain JavaScript, no build step

Copy one file from [`bundle/`](bundle). Each stands alone: no imports, data inlined, unminified so you can read and edit it in place.

| File | What is in it |
|---|---|
| `avatar-face.js` / `avatar-face.iife.js` | Faces: portraits and living faces. |
| `avatar-doll.js` / `avatar-doll.iife.js` | Faces, the doll, the crowd doll and the voxel doll. |
| `avatar-gen.js` / `avatar-gen.iife.js` | Everything, with the full bodies. |

The `.js` files are ES modules; the `.iife.js` files are classic scripts that set `window.AvatarGen`.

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

Copy `src/` into your project (for example `src/avatar/`) and import `src/avatar/face.ts` (faces) or `src/avatar/index.ts` (everything). It needs `resolveJsonModule` for the data files.

```ts
import {
  resolveIdentity, portraitParamsOf, walkerAppearanceOf,
  CharacterPortraitGenerator, AvatarWalkerGenerator, LivingFace, Doll, VoxelDoll,
} from './avatar';

const id = resolveIdentity(1337, { job: 'pirate', factionArchetype: 'cult' });   // one seed, one person

const portrait = new CharacterPortraitGenerator(id.seed)                         // a 64x64 canvas
  .generateCanvas({ ...portraitParamsOf(id), backgroundType: 'cantina', damage: 1 });
const face = new LivingFace(portraitParamsOf(id));                               // face.at(now, cue) each frame
const body = new AvatarWalkerGenerator().generateFrames(walkerAppearanceOf(id)); // body.idle, body.walk, body.sit, ...
const look = Doll.dollLook(id);                                                  // Doll.drawDoll(ctx, null, look, pose, x, y, 8)
const voxels = VoxelDoll.voxelBody(look);                                        // ten jointed parts
```

Shortcuts: `generatePortraitCanvas(seed, params?)`, `generatePortraitName(seed, gender?)` and `seedFromName(name)` (a name gets its own face).

Draw everything scaled up with `imageSmoothingEnabled = false` (or CSS `image-rendering: pixelated`). For bigger changes, fork this repo, change `src/`, run `npm run bundle`, and copy the result.

## Reference

### Living faces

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

### The doll and the voxel doll

A third size of the same identity: 6 pixels wide and 16 tall, one pixel for every cell of its body. It is in the full entry (`index.ts`, `avatar-gen.js`) and the doll entry (`doll-entry.ts`, `avatar-doll.js`: faces and dolls, no walker) as four namespaces, so it never clashes with the walker or the living face.

```ts
import { resolveIdentity, Doll } from './avatar';

const id = resolveIdentity(808);
const look = Doll.dollLook(id);                        // its colours, from the same palettes as the portrait (hat, beard and eyewear too)
// or Doll.dollLook(id, { shirt: '#3a7bd5' }) to wear a team colour

function frame(now) {
  const pose = Doll.dollPoseAt(id.seed, now, {           // pure: the same moment on every screen
    facing: Doll.facingOf(aim), moving: true,            // which way it looks: four ways, side on drawn from the side
    dirX, dirY, walked,                                  // the way it walks and the cells covered: the stride follows the ground
    aim,                                                 // where it points what it holds (leave out for empty hands)
    shotAt, hitAt, hitAngle, blinkAt, calm,              // a kick, a jolt and a white flash, a blink on demand
  });
  ctx.clearRect(0, 0, 80, 160);
  const grip = Doll.gripOf(body, pose);                  // the hand on the grip, and which of the item's 16 drawings
  HeldItem.drawHeld(ctx, HeldItem.BLASTER, grip.direction, grip.x * 8, grip.y * 8, 8);   // the item first...
  Doll.drawDoll(ctx, body, look, pose, 0, 0, 8);         // ...the doll over it. Or Doll.dollPixels(...): a list of pixels, no canvas
}
```

- **`Doll`**: the grid (`fresh()` is a whole body, `null` works too), `dollLook`, `cellColour`, `stridePose` (the walk, eight frames: a foot lands ahead, the body sinks onto it, the other leg comes through; legs swing from the hip), `walkPose` (the same in four frames), `crawlPose`, `facingOf`, `dollPoseAt`, `dollPixels`, `drawDoll`, `dollCanvas`, `gripOf` (where the hands are). Left and right are drawn side on: one leg behind the other and in its shade, one arm over the chest. With `aim` an arm reaches to the grip in 16 directions and takes the kick of a shot; facing the viewer the item is held low at the hip and facing away up at the shoulder, so it shows whichever way it points. The frame is 10x20: the grid with two pixels of room each side, the soles always on the same row.
- **The crowd doll** (in `Doll` too): `crowdPixels(look, pose, { down, crawl })`, `drawCrowd`, `crowdCanvas`, `crowdGripOf`. The same look and poses in 3 x 8 pixels, on a 12 x 12 frame so a body lying down fits the same frame. No wounds and no face at that size; `HeldItem.TINY_BLASTER` is its two-pixel gun.
- **`DollWounds`** (optional): `standAt` places a doll in your world, `trace` finds the first pixel a shot meets, `carve` and `detach` (or `shoot` for both) take pixels and drop what is no longer held, `fallenPieces` gives what fell ready to draw, `condition` says what the body can still do, and `encode` / `decode` turn wounds into a 24-character string. Torn edges show raw. How hard each part is hit and when a limb or a life is lost are `DEFAULT_RULES`; pass your own with `rulesWith({ cutRows: 1 })`.
- **`HeldItem`**: something held, drawn in 16 directions by placing every pixel on a whole pixel (never a turned picture), with a sample `BLASTER`.
- **`PixelFont`**: a 3x5 font for name tags over dolls.

**A doll in a scene takes the scene's light.** `drawDoll` and `dollPixels` take a last argument, `light`, and the
crowd doll takes it as `options.light`: a colour (or its three parts, 0 to 255) that every colour of the doll is
multiplied with, the way a painted scene lights its ground and its walls. `'#ffffff'` changes nothing, `'#5c6ca0'`
is a night. `Doll.lit(colour, light)` is the same sum for one colour. The street in my
planet kit (not released yet) hands its walker painter the hour's light for exactly this:

```ts
street.setWalkerPainter((ctx, w) => {
  const id = resolveIdentity(w.seed), look = Doll.dollLook(id);   // keep these by seed in a game
  const pose = Doll.dollPoseAt(id.seed, w.time, { facing: w.facing > 0 ? 'right' : 'left', moving: w.moving, dirX: w.facing, dirY: 0, walked: w.moving ? w.time / 50 : 0 });
  Doll.drawDoll(ctx, null, look, pose, w.x - 2, w.y - 2, 1, w.light);   // the frame has two pixels of room round the doll
});
```

#### The voxel doll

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
- **Walking and running:** a foot on the ground stays where it landed, if you feed `walked` the ground the doll really covers, in doll pixels. `run` goes from 0 (a walk) to 1 (a run). `voxelStride(run)` is the ground one stride covers; when the speed changes, add up `strides += ground / voxelStride(run)` and pass `strides` in place of `walked`, so the legs never jump.
- **Joints:** `voxelJointsAt(seed, now, cue)` gives the angles, `poseOf(body, joints)` the transforms; ease from one activity to the next with `mixJoints(a, b, k)`. `handOf(body, pose, 'R')` is where a hand is, for something held.
- **Not yet:** wounds. The voxel body is whole; shooting a doll apart is the pixel doll's.

In the studio, the **Doll** tab shows the doll beside the portrait: turn it, walk, crawl, blink, fire, and **Shoot it** to click pixels off. Under it, a strip of crowd dolls walks past.

### What it costs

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

### What you can set

`resolveIdentity(seed, overrides)` takes any of: `job`, `gender`, `skinTone`, `hairStyle`, `hairColor`, `facialHair`, `eyeColor`, `eyeShape` (round, large, narrow, almond, small), `age` (adult, older), `skinMark` (none, freckles, mole, beauty_mark), `headwear`, `clothing`, `clothingColor`, `accessories`, `factionArchetype`, `faceShape`, `noseType`, `faceWidthJitter` (-0.05 to 0.05) and `faceHeightJitter` (-0.03 to 0.03) for the head's small stretch, and `hasScar`. Anything you leave out comes from the seed. Setting one field never changes another.

- A job changes only the job's own look (outfit, colours, its hat, beard and accessory pools); the rest is the seed's own face.
- A `factionArchetype` dyes the clothes in one of the faction's colours, after every roll; a `clothingColor` you pass wins.
- Portrait-only params: `backgroundType` (a scene name; left out, the seed rolls one of its job's), `backgroundColor` (for `solid` and `gradient`), `damage` (0 to 3). `sceneFor({ cockpit, place })` names the scene for a ship or a place (see [One list with the other kits](#one-list-with-the-other-kits)).
- Gear: `applyGearVisual(identity, { suit, head, accessory })` puts on equipped items.

Helpers for building an editor: `eyewearOf` / `extraOf` / `withAccessories(rolled, { eyewear, extra })` offer one thing on the eyes and one other accessory; `FACE_WIDTHS` / `FACE_LENGTHS` / `widthName` / `lengthName` name the head's stretch; `seedFromName(name)` gives a name its own face (trimmed, case blind); `attributeChoices(cfg)` lists every value for a config, labelled.

Bodies: `generateFrames(look)` gives every pose (`walk` is the four key frames); `generateStride(look)` gives the smooth eight frame walk; `generateOrthoFrames(look)` the front, side, back and top views.

### Make it your own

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

### One list with the other kits

The six factions, the four cockpit ships, the space car and the places a face can be seen in are not this kit's own invention: they come from the MultiPirates universe: one small list, kept in a private repo, that [ship-gen](https://github.com/pradvan/ship-gen), [cockpit-gen](https://github.com/pradvan/cockpit-gen) and this kit all carry a copy of (`src/universe/universe.mjs`, stamped in `src/universe/UNIVERSE-VERSION`). A test holds the tables here to it, so the Pirates wear the same red and the FF-37 is the same frigate in every kit and every game.

- **Factions.** `SPACE_CONFIG.factions` has the list's six ids in the list's order. Each one's first colour is the one colour the list knows that side by, its chest mark is the list's mark and its label the list's name. The sixth faction's id is `independent` and its name is Mercenaries; `merc` and `mercenaries` are taken wherever a faction key is, and paint the same pixels.
- **Scenes.** Nine backdrops for the list's ships and places: `cockpit1`, `cockpit6`, `cockpit4` and `cockpit5` (the inside of the PC-17, DE-32, FF-37 and PG-27, each with her own cut of glass and the frame, hull and instrument colours cockpit-gen paints her in), `car` (the inside of the HC-5 space car: a wide windshield in chrome, ivory visors and wheel, a seafoam dash), `dust` and `frost` (the two planets, from the ground), `hangarbay` (Freeport's dock) and `freeport` (its concourse, hung with the Mercenaries' grey). No job and no civilian rolls them, so every seed keeps the backdrop it had: pass one as `backgroundType`, or ask for it.
- **`sceneFor({ cockpit, place })`** gives the scene name for a cockpit ship or the space car (by cockpit id, hull id or designation) or for a place id. A deck gives the scene of what it stands in (`dustworks` is `dust`, `brig` is `freeport`), open space gives `nebula`, the carrier (a ship that is a place of her own) the plain `hangar`, any other ship the plain `cockpit`. It only names a scene the active config can paint, and gives `undefined` when there is none: as a `backgroundType` that leaves the seed's own backdrop.

```ts
import { resolveIdentity, portraitParamsOf, CharacterPortraitGenerator, sceneFor } from './avatar/face';

const id = resolveIdentity(1337, { job: 'pilot', factionArchetype: 'merc' });                // painted as independent
const params = { ...portraitParamsOf(id), backgroundType: sceneFor({ cockpit: 'FF-37' }) };  // 'cockpit4'
const face = new CharacterPortraitGenerator(id.seed).generateCanvas(params);

sceneFor({ place: 'dustworks' });  // 'dust'
sceneFor({ place: 'hangar' });     // 'hangarbay'
sceneFor({ place: 'belt' });       // 'nebula'
```

The list itself is exported too: `UNIVERSE`, `UNIVERSE_VERSION`, `FACTIONS`, `FACTION_ALIAS`, `COCKPITS`, `SHIP_TYPES`, `SHIP_IDS`, `PLACES`, `WORLDS` (what each world is: its type, its air, its hour), and the helpers `worldOf("frost")`, `factionId("merc")`, `factionOf`, `shipOf("FF-37")`, `placesOf`, `decksIn`, `whereIs("hangar")`, `regionOf` and `upper`. `UNIVERSE_SCENES` lists the eight scenes. The list is kept in the MultiPirates universe, a private repo: do not edit the copy here.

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
scripts/      bundle, contact sheets for checking art, the showcase (README pictures, GIFs, videos), the studio browser check
test/         unit and integration tests, with pixel-hash goldens
docs/         the README pictures and GIFs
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

## If you use it

It is free, for any game or app, free or paid. If avatar-gen ends up in yours, I would love a shout-out and a link back: in your credits, on your game's page or in its README. Any of these is perfect:

```
Pixel people by avatar-gen (https://github.com/pradvan/avatar-gen), by Philip Radvan, Rad Van Games (https://radvangames.com)
```

The licence does not make you do it (it only asks you to keep the copyright notice), but it helps other game makers find the kit, and it helps me keep working on it.

And please show me what you make. Open an issue with a screenshot, or tag [@aiwithphil](https://x.com/aiwithphil) on X. Seeing these in other people's games is the best part of giving them away.

## Who makes this

<img src="docs/philip-radvan.jpg" width="96" height="96" alt="Philip Radvan" align="left">

I'm Philip Radvan. [Rad Van Games](https://radvangames.com/?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme) is my game studio, and [MultiPirates](https://multipirates.com/?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme) is the universe most of my games share. I make avatar-gen for my own games and give it away. More about me, and how to reach me: [radvangames.com/about](https://radvangames.com/about?utm_source=github&utm_medium=referral&utm_campaign=avatar-gen-readme).

<br clear="left">

## Licence

[MIT](LICENSE), by Philip Radvan. Use it in anything, free or commercial; keep the copyright notice.
