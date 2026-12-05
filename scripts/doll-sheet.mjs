// Doll sheet: the 6 x 16 doll next to its portrait for a few seeds, in four facings and a walk, a crawl, a blink,
// a hurt body with a fallen limb, and the blaster in 16 directions.
// usage: node scripts/doll-sheet.mjs <out.png> [scale=8] [bundle=bundle/avatar-gen.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'doll.png', scale = '8', bundle = 'bundle/avatar-gen.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const { Doll, DollWounds, HeldItem } = A;
const S = +scale, FW = Doll.FRAME_WIDTH * S, FH = Doll.FRAME_HEIGHT * S, pad = 8;
const seeds = [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard'], [77, 'miner'], [9001, 'trader']];

/** A hurt body: the left arm shot off at the shoulder and a hole in the head. */
function hurt() {
  const b = Doll.fresh();
  DollWounds.shoot(b, Doll.cellAt(0, 6), 1, 0, 1, 2.5, () => 0);
  DollWounds.carve(b, Doll.cellAt(4, 2), -1, 0, 2, 2.5, () => 0);
  return b;
}
function legless() {
  const b = Doll.fresh();
  for (const c of Doll.living(b)) if (Doll.partOf(c).startsWith('leg')) b[c] = 0;
  return b;
}
const columns = [
  ['front', null, () => Doll.restPose('front')],
  ['back', null, () => Doll.restPose('back')],
  ['left', null, () => Doll.restPose('left')],
  ['right', null, () => Doll.restPose('right')],
  ['walk 1', null, () => Doll.walkPose(Doll.restPose('right'), 1, 1)],
  ['walk 3', null, () => Doll.walkPose(Doll.restPose('right'), 3, 1)],
  ['blink', null, () => ({ ...Doll.restPose('front'), blink: true })],
  ['hurt', hurt, () => Doll.restPose('front')],
  ['crawl', legless, () => Doll.crawlPose(Doll.restPose('right'), 0, 1, true)],
];
const cols = columns.length + 1;
const rowH = FH + 18 + pad;
const cv = createCanvas(pad + cols * (Math.max(FW, 64 * 2) + pad), pad + seeds.length * rowH + 100 + seeds.length * (Doll.CROWD_FRAME * S + 4));
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#3a4658';
ctx.fillRect(0, 0, cv.width, cv.height);
ctx.font = '12px sans-serif';
const cw = Math.max(FW, 128) + pad;
seeds.forEach(([seed, job], r) => {
  const id = A.resolveIdentity(seed, job ? { job } : {});
  const look = Doll.dollLook(id);
  const y = pad + r * rowH;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${seed}${job ? ' ' + job : ''}`, pad, y + 11);
  ctx.drawImage(new A.CharacterPortraitGenerator(seed).generateCanvas(A.portraitParamsOf(id)), pad, y + 16, 128, 128);
  columns.forEach(([label, body, pose], i) => {
    const x = pad + (i + 1) * cw;
    if (r === 0) { ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 11); }
    ctx.fillStyle = '#2a3442';
    ctx.fillRect(x, y + 16, FW, FH);
    Doll.drawDoll(ctx, body ? body() : null, look, pose(), x, y + 16, S);
  });
});
// The blaster in 16 directions
const yb = pad + seeds.length * rowH;
ctx.fillStyle = '#ffffff';
ctx.fillText('held: 16 directions', pad, yb + 11);
for (let d = 0; d < 16; d++) {
  const x = pad + 40 + d * 14 * S / 2 + 60;
  HeldItem.drawHeld(ctx, HeldItem.BLASTER, d, x, yb + 40, S / 2);
}
// The crowd doll (3 x 8) for the same seeds: four facings, a step, down, crawling, holding the tiny blaster
const yc = yb + 60;
ctx.fillStyle = '#ffffff';
ctx.fillText('crowd: front back left right step step down crawl crawl held', pad, yc - 4);
const C = S, CF = Doll.CROWD_FRAME * C;
seeds.forEach(([seed, job], r) => {
  const look = Doll.dollLook(A.resolveIdentity(seed, job ? { job } : {}));
  const shots = [
    [Doll.restPose('front')], [Doll.restPose('back')], [Doll.restPose('left')], [Doll.restPose('right')],
    [Doll.walkPose(Doll.restPose('right'), 1, 1)], [Doll.walkPose(Doll.restPose('right'), 3, 1)],
    [Doll.restPose('right'), { down: true }], [Doll.restPose('right'), { crawl: true, phase: 0 }], [Doll.restPose('left'), { crawl: true, phase: 1 }],
    [Doll.restPose('right'), {}, true],
  ];
  shots.forEach(([pose, opt, held], i) => {
    const x = pad + i * (CF + 4), y = yc + r * (CF + 4);
    ctx.fillStyle = '#2a3442'; ctx.fillRect(x, y, CF, CF);
    Doll.drawCrowd(ctx, look, pose, x, y, C, opt || {});
    if (held) { const g = Doll.crowdGripOf(pose); HeldItem.drawHeld(ctx, HeldItem.TINY_BLASTER, 0, x + g.x * C, y + g.y * C, C); }
  });
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out);
