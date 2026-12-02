// Catalog sheet: one face per value of an attribute (hair, hats, garments...), for checking every painter.
// usage: node scripts/catalog.mjs <out.png> <hair|hat|garment|facial|accessory|face|eyes|marks> [scale=5] [bundle=bundle/avatar-face.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'catalog.png', what = 'hair', scale = '5', bundle = 'bundle/avatar-face.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const base = {
  gender: 'male', skinTone: 'medium', hairColor: 'brown', eyeColor: 'brown', hairStyle: 'short', facialHair: 'none',
  headwear: 'none', clothing: 'casual', clothingColor: 'civilian_blue', accessories: [], faceShape: 'oval', age: 'adult', skinMark: 'none', eyeShape: 'round',
};
const skins = ['pale', 'fair', 'light', 'olive', 'medium', 'tan', 'brown', 'dark', 'deep'];
const sets = {
  hair: A.drawableHairStyles().flatMap((h, i) => [
    { hairStyle: h, hairColor: ['brown', 'blonde', 'black', 'ginger', 'gray'][i % 5], gender: i % 2 ? 'female' : 'male' },
  ]),
  hat: A.DRAWABLE_HEADWEAR.map((h, i) => ({ headwear: h, hairStyle: i % 2 ? 'long' : 'short' })),
  garment: A.DRAWABLE_GARMENTS.map((g, i) => ({
    clothing: g, gender: i % 2 ? 'female' : 'male',
    clothingColor: ['civilian_blue', 'pirate_red', 'miner_orange', 'civilian_green', 'military_gray'][i % 5],
  })),
  facial: A.drawableFacialHair().map((f, i) => ({ facialHair: f, hairColor: ['brown', 'black', 'ginger', 'gray'][i % 4] })),
  accessory: A.DRAWABLE_ACCESSORIES.map((a) => ({ accessories: [a] })),
  marks: ['adult', 'older'].flatMap((age) => A.DRAWABLE_SKIN_MARKS.flatMap((m) => ['light', 'brown'].map((t, i) => ({
    age, skinMark: m, skinTone: t, gender: i ? 'female' : 'male', hairStyle: i ? 'bun' : 'slicked', hairColor: age === 'older' ? 'gray' : 'brown',
  })))),
  eyes: A.DRAWABLE_EYE_SHAPES.flatMap((e) => ['male', 'female'].flatMap((g, i) => ['light', 'medium', 'dark'].map((t, j) => ({
    eyeShape: e, gender: g, skinTone: t, hairColor: 'black', hairStyle: i ? 'bob' : 'short', eyeColor: ['brown', 'blue', 'green'][j],
    accessories: j === 2 && i ? ['glasses'] : [],
  })))),
  face: A.drawableFaceShapes().flatMap((f) => skins.map((s, i) => ({
    faceShape: f, skinTone: s, gender: i % 2 ? 'female' : 'male', hairStyle: ['bald', 'short', 'bob', 'buzz'][i % 4],
    hairColor: 'black',
  }))),
};
const items = sets[what];
if (!items) throw new Error('unknown set ' + what);
const S = +scale, pad = 4, C = Math.min(items.length, what === 'face' ? 9 : what === 'eyes' ? 6 : what === 'marks' ? 8 : 7), R = Math.ceil(items.length / C);
const cv = createCanvas(C * (64 * S + pad) + pad, R * (64 * S + pad) + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#202028';
ctx.fillRect(0, 0, cv.width, cv.height);
items.forEach((over, n) => {
  const id = A.resolveIdentity(700, { ...base, ...over });
  const face = new A.CharacterPortraitGenerator(id.seed).generateCanvas({
    ...A.portraitParamsOf(id), backgroundType: 'solid', backgroundColor: '#3a4658',
  });
  ctx.drawImage(face, pad + (n % C) * (64 * S + pad), pad + Math.floor(n / C) * (64 * S + pad), 64 * S, 64 * S);
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, items.length, 'items');
