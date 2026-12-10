// Scene sheet: each backdrop on its own, then behind a few faces, one row a scene, for eyeballing scene art.
// usage: node scripts/scene-sheet.mjs <out.png> [scenes=list|all|rolled, default: the ones no seed rolls] [scale=3] [bundle=bundle/avatar-face.js]
//   scenes: names with commas between (cockpit1,dust), "all", or "rolled" (the ones a job or a civilian can roll)
// Run npm run bundle first: it draws from the bundle.
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'scenes.png', which = '', scale = '3', bundle = 'bundle/avatar-face.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const cfg = A.getAvatarConfig();
const rolled = new Set([...cfg.civilian.backgrounds, ...Object.values(cfg.jobs).flatMap((j) => j.backgrounds)]);
const all = Object.keys(cfg.scenes);
const scenes = which === 'all' ? all : which === 'rolled' ? all.filter((s) => rolled.has(s)) : which ? which.split(',') : all.filter((s) => !rolled.has(s));
const FACES = [[2024, {}], [31337, { job: 'pirate' }], [4242, { job: 'pilot' }], [777, { factionArchetype: 'independent' }], [90210, { job: 'miner' }]];
const Z = +scale, cell = 64 * Z, pad = 4, labelH = 14;
const cv = createCanvas((FACES.length + 1) * (cell + pad) + pad, scenes.length * (cell + labelH + pad) + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#202028';
ctx.fillRect(0, 0, cv.width, cv.height);
ctx.font = '11px monospace';
scenes.forEach((scene, r) => {
  const y = pad + r * (cell + labelH + pad);
  ctx.fillStyle = '#9aa4b2';
  ctx.fillText(scene, pad + 2, y + labelH - 4);
  // the backdrop alone
  const buf = new A.PixelBuffer(64, 64);
  const paint = cfg.scenes[scene];
  if (!paint) throw new Error('no such scene: ' + scene);
  paint(buf, 2024);
  ctx.drawImage(buf.toCanvas(), pad, y + labelH, cell, cell);
  FACES.forEach(([seed, o], c) => {
    const id = A.resolveIdentity(seed, o);
    const face = new A.CharacterPortraitGenerator(id.seed).generateCanvas({ ...A.portraitParamsOf(id), backgroundType: scene });
    ctx.drawImage(face, pad + (c + 1) * (cell + pad), y + labelH, cell, cell);
  });
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, cv.width + 'x' + cv.height, scenes.join(' '));
