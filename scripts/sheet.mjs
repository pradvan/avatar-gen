// Contact sheet: renders a grid of portraits from the bundle to a PNG, for eyeballing art changes.
// usage: node scripts/sheet.mjs <out.png> [scale=6] [cols=8] [rows=5] [seedStart=1] [bundle=bundle/avatar-face.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'sheet.png', scale = '6', cols = '8', rows = '5', seedStart = '1', bundle = 'bundle/avatar-face.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const S = +scale, C = +cols, R = +rows, pad = 4;
const jobs = [undefined, ...Object.keys(A.getAvatarConfig().jobs)];
const cv = createCanvas(C * (64 * S + pad) + pad, R * (64 * S + pad) + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#202028';
ctx.fillRect(0, 0, cv.width, cv.height);
let n = 0;
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++, n++) {
  const seed = +seedStart + n * 7919;
  const job = jobs[n % jobs.length];
  const id = A.resolveIdentity(seed, job ? { job } : {});
  const face = new A.CharacterPortraitGenerator(id.seed).generateCanvas(A.portraitParamsOf(id));
  ctx.drawImage(face, pad + c * (64 * S + pad), pad + r * (64 * S + pad), 64 * S, 64 * S);
}
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, cv.width + 'x' + cv.height);
