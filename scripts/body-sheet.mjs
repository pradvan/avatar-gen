// Body sheet: the full-body sprite for every hair style (or every hat) in its side, front, back and top views.
// usage: node scripts/body-sheet.mjs <out.png> [hair|hat] [scale=5] [bundle=bundle/avatar-gen.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'body.png', what = 'hair', scale = '5', bundle = 'bundle/avatar-gen.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const base = {
  gender: 'female', skinTone: 'medium', hairColor: 'brown', hairStyle: 'short', facialHair: 'none',
  headwear: 'none', clothing: 'tshirt', clothingColor: 'civilian_blue', accessories: [],
};
const items = what === 'hat'
  ? A.DRAWABLE_HEADWEAR.map((h) => ({ headwear: h, hairStyle: 'long' }))
  : A.drawableHairStyles().map((h, i) => ({ hairStyle: h, hairColor: ['brown', 'blonde', 'black', 'ginger'][i % 4] }));
const g = new A.AvatarWalkerGenerator();
const S = +scale, W = 24, H = 28, pad = 6, per = 4;
const C = 4, R = Math.ceil(items.length / C);
const cellW = per * W * S + pad, cellH = H * S + pad + 14;
const cv = createCanvas(C * cellW + pad, R * cellH + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#3a4658';
ctx.fillRect(0, 0, cv.width, cv.height);
ctx.font = '12px sans-serif';
items.forEach((over, n) => {
  const look = A.walkerAppearanceOf(A.resolveIdentity(700, { ...base, ...over }));
  const o = g.generateOrthoFrames(look);
  const x = pad + (n % C) * cellW, y = pad + Math.floor(n / C) * cellH;
  [g.generateFrames(look).idle, o.front, o.back, o.top].forEach((c, i) => ctx.drawImage(c, x + i * W * S, y + 14, W * S, H * S));
  ctx.fillStyle = '#ffffff';
  ctx.fillText(over.headwear ?? over.hairStyle, x + 2, y + 11);
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, items.length, 'items');
