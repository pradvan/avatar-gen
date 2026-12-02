// Walk sheet: the smooth eight frame stride (generateStride) for a few people, frame by frame,
// with the four key frames of the old walk above them for comparison.
// usage: node scripts/walk-sheet.mjs <out.png> [scale=5] [bundle=bundle/avatar-gen.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'walk.png', scale = '5', bundle = 'bundle/avatar-gen.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const g = new A.AvatarWalkerGenerator();
const S = +scale, W = 24, H = 28, pad = 6, F = A.STRIDE_FRAMES;
const people = [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard']];
const rowH = 2 * (H * S + 14) + pad;
const cv = createCanvas(F * (W * S + pad) + pad, people.length * rowH + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#3a4658';
ctx.fillRect(0, 0, cv.width, cv.height);
ctx.font = '12px sans-serif';
people.forEach(([seed, job], r) => {
  const look = A.walkerAppearanceOf(A.resolveIdentity(seed, job ? { job } : {}));
  const keys = g.generateFrames(look).walk, stride = g.generateStride(look);
  const y = pad + r * rowH;
  ctx.fillStyle = '#ffffff';
  keys.forEach((c, i) => { const x = pad + i * 2 * (W * S + pad); ctx.drawImage(c, x, y + 14, W * S, H * S); ctx.fillText(`key ${i}`, x + 2, y + 11); });
  stride.forEach((c, i) => { const x = pad + i * (W * S + pad), yy = y + H * S + 14; ctx.drawImage(c, x, yy + 14, W * S, H * S); ctx.fillText(`${seed}${job ? ' ' + job : ''} f${i}`, x + 2, yy + 11); });
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, people.length, 'people,', F, 'frames');
