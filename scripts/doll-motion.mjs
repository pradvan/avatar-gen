// Doll motion sheet: the 6 x 16 doll walking and holding the blaster, frame by frame, and the same as a GIF.
// Rows: a walk in each of four ways with the hands empty, then a walk with the blaster aimed in 16 directions.
// usage: node scripts/doll-motion.mjs <out.png> [scale=8] [bundle=bundle/avatar-gen.js]
//   also writes <out>.gif (the same rows, moving). SEED=101:pirate picks the doll.
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import gifenc from 'gifenc';

const { GIFEncoder, quantize, applyPalette } = gifenc;
globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'doll-motion.png', scale = '8', bundle = 'bundle/avatar-gen.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const { Doll, HeldItem } = A;
const S = +scale;
const [seedText, job = ''] = (process.env.SEED || '101:pirate').split(':');
const look = Doll.dollLook(A.resolveIdentity(+seedText, job ? { job } : {}), process.env.SHIRT ? { shirt: process.env.SHIRT } : {});

// Room round the doll's frame for a gun at arm's length
const ROOM = 8;
const CW = (Doll.FRAME_WIDTH + ROOM * 2) * S, CH = (Doll.FRAME_HEIGHT + 4) * S, pad = 6;
const FRAMES = Doll.WALK_FRAMES ?? 4;
const TAU = Math.PI * 2;

/** One doll: a pose from the clock for a walk frame, the held item drawn where the kit says. */
function cell(ctx, x, y, cue, frame, held) {
  ctx.fillStyle = '#2a3442';
  ctx.fillRect(x, y, CW - 2, CH - 2);
  // the deck line under the soles
  ctx.fillStyle = '#3a4658';
  ctx.fillRect(x, y + (Doll.SOLES_ROW + 3) * S, CW - 2, S / 2);
  const walked = cue.moving ? (frame + 0.5) * (Doll.STRIDE_CELLS * 4) / FRAMES : 0;
  const pose = Doll.dollPoseAt(+seedText, 1000, { calm: true, ...cue, walked, shotAt: cue.kick ? 990 : null });
  const dx = x + ROOM * S, dy = y + 2 * S;
  const draw = () => Doll.drawDoll(ctx, null, look, pose, dx, dy, S);
  if (!held) return draw();
  const grip = Doll.gripOf(null, pose);
  const direction = grip.direction ?? HeldItem.heldDirection(cue.aim ?? 0);
  const gun = () => HeldItem.drawHeld(ctx, HeldItem.BLASTER, direction, dx + Math.round(grip.x) * S, dy + Math.round(grip.y) * S, S);
  if (grip.behind) { gun(); draw(); } else { draw(); gun(); }
}

const way = (angle) => ({ dirX: Math.cos(angle), dirY: Math.sin(angle) });
const walks = [];
for (const [label, angle] of [['walk right', 0], ['walk down', Math.PI / 2], ['walk left', Math.PI], ['walk up', -Math.PI / 2], ['down right', Math.PI / 4]]) {
  walks.push({ label, held: false, cue: { facing: Doll.facingOf(angle), moving: true, ...way(angle) } });
}
walks.push({ label: 'gun right', held: true, cue: { facing: 'right', moving: true, ...way(0), aim: 0 } });
walks.push({ label: 'back off', held: true, cue: { facing: 'right', moving: true, ...way(Math.PI), aim: 0 } });
walks.push({ label: 'strafe', held: true, cue: { facing: 'right', moving: true, ...way(Math.PI / 2), aim: 0 } });
walks.push({ label: 'gun down', held: true, cue: { facing: 'front', moving: true, ...way(Math.PI / 2), aim: Math.PI / 2 } });
walks.push({ label: 'gun up', held: true, cue: { facing: 'back', moving: true, ...way(-Math.PI / 2), aim: -Math.PI / 2 } });
// every aim: standing, the kick of a shot, and two frames of a walk that way
const aims = [];
for (let d = 0; d < 16; d++) {
  const aim = (d * TAU) / 16, facing = Doll.facingOf(aim);
  aims.push({ label: `aim ${d}`, held: true, cue: { facing, aim }, frames: [[{}, 0], [{ kick: true }, 0], [{ moving: true, ...way(aim) }, 0], [{ moving: true, ...way(aim) }, 2]] });
}
const PART = process.env.PART || 'walk';
const rows = PART === 'aim' ? aims : walks;
const COLS = PART === 'aim' ? 4 : FRAMES;

const LABEL = 70;
// The sheet: every frame of every row (the aims two blocks across)
{
  const blocks = PART === 'aim' ? 2 : 1, per = Math.ceil(rows.length / blocks), BW = LABEL + COLS * CW + pad;
  const cv = createCanvas(blocks * BW, pad + per * CH);
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#1b222c';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.font = '12px sans-serif';
  rows.forEach((row, i) => {
    const r = i % per, bx = Math.floor(i / per) * BW;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(row.label, bx + pad, pad + r * CH + CH / 2);
    for (let f = 0; f < COLS; f++) {
      const [extra, frame] = row.frames ? row.frames[f] : [{}, f];
      cell(ctx, bx + LABEL + f * CW, pad + r * CH, { ...row.cue, ...extra }, frame, row.held);
    }
  });
  writeFileSync(out, cv.toBuffer('image/png'));
}
// The GIF: the walks laid out in a grid, moving
if (PART !== 'aim') {
  const perRow = 5, lines = Math.ceil(rows.length / perRow);
  const cv = createCanvas(perRow * CW, lines * (CH + 14));
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.font = '11px sans-serif';
  const frames = [];
  for (let f = 0; f < FRAMES; f++) {
    ctx.fillStyle = '#1b222c';
    ctx.fillRect(0, 0, cv.width, cv.height);
    rows.forEach((row, i) => {
      const x = (i % perRow) * CW, y = Math.floor(i / perRow) * (CH + 14);
      cell(ctx, x, y + 14, row.cue, f, row.held);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(row.label, x + 2, y + 11);
    });
    frames.push(ctx.getImageData(0, 0, cv.width, cv.height).data.slice());
  }
  const all = new Uint8Array(frames.length * frames[0].length);
  frames.forEach((d, i) => all.set(d, i * d.length));
  const palette = quantize(all, 128);
  const enc = GIFEncoder();
  // a walk at a pilot's pace: a stride (all its frames) in about 0.56 s
  const delay = Math.round(560 / FRAMES);
  for (const d of frames) enc.writeFrame(applyPalette(d, palette), cv.width, cv.height, { palette, delay });
  enc.finish();
  writeFileSync(out.replace(/\.png$/, '') + '.gif', enc.bytes());
}
console.log(out);
