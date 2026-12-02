// Living-portrait sheet: the layered (animated) portrait in its key states, for checking blink, talk and expressions,
// then the LivingFace (lifeAt) cues: wink, look down, asleep, looks, damage mood, lip sync shapes, a flinch.
// usage: node scripts/live-sheet.mjs <out.png> [seed=1] [scale=6] [bundle=bundle/avatar-face.js]
import { createCanvas } from 'canvas';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

globalThis.document = { createElement: () => createCanvas(1, 1) };
const [out = 'live.png', seed = '1', scale = '6', bundle = 'bundle/avatar-face.js'] = process.argv.slice(2);
const A = await import(pathToFileURL(resolve(bundle)).href);
const S = +scale, pad = 4;
const id = A.resolveIdentity(+seed, {});
const params = A.portraitParamsOf(id);
const gen = new A.CharacterPortraitGenerator(id.seed);
const still = gen.generateCanvas(params);

const frames = [['still', still]];
const snap = (label, fn) => {
  const p = gen.generateAnimatedPortrait(params);
  fn(p);
  gen.compositeLayersToCanvas(p.layers, p.compositeCanvas);
  frames.push([label, p.compositeCanvas]);
  return p;
};
const base = snap('layered', () => {});
for (const b of [0.5, 0.75, 1]) snap('blink ' + b, (p) => { p.blinkState.progress = b; gen.regenerateEyeSocketsLayer(p); gen.regenerateEyeIrisLayer(p); });
for (const m of [0.3, 0.6, 1]) snap('mouth ' + m, (p) => gen.setMouthOpenAmount(p, m));
for (const e of ['raised', 'furrowed', 'sad', 'one_raised']) snap(e, (p) => gen.setExpression(p, e, undefined));
for (const m of ['smile', 'frown']) snap(m, (p) => gen.setExpression(p, undefined, m));
for (const g of [-1, 1]) snap('gaze ' + g, (p) => { p.eyeGaze.x = g; gen.regenerateEyeIrisLayer(p); });
for (const yaw of [-0.3, 0.3]) snap('turn ' + yaw, (p) => {
  p.headRotation.yaw = yaw;
  gen.regenerateFaceLayer(p, gen.adjustLightForHeadTurn({ x: -0.5, y: -0.4, z: 0.76 }, yaw, 0));
  gen.updateLayerOffsets(p);
});

// the living face (LivingFace + lifeAt cues): a moment with the eyes open, then each cue at that moment
if (A.LivingFace) {
  let t0 = 0;
  while (t0 < 120000) { const s = A.lifeAt(id.seed, t0); if (!s.lid && !s.gx && !s.hx && !s.hy && !s.by && s.brows === 'neutral' && s.mouth === 'neutral') break; t0 += 10; }
  const cues = [
    ['life rest', {}], ['wink', { wink: true }], ['look down', { look: { x: 0, y: 1 } }], ['asleep', { shut: true }],
    ['look left', { look: { x: -1, y: 0 } }], ['look right', { look: { x: 1, y: 0 } }], ['dmg 3 mood', { dmg: 3 }],
    ['say A', { open: A.mouthOpenFor('A'), talking: true }], ['say E', { open: A.mouthOpenFor('E'), talking: true }],
    ['say O', { open: A.mouthOpenFor('O'), talking: true }], ['say T', { open: A.mouthOpenFor('T'), talking: true }],
  ];
  for (const [label, cue] of cues) frames.push([label, new A.LivingFace(params).at(t0, cue)]);
  const L = new A.LivingFace(params);
  for (const dt of [0, 60, 200]) frames.push(['flinch +' + dt, L.at(t0 + dt, { hitAt: t0 })]);
}

// how far the layered composite is from the still
const a = still.getContext('2d').getImageData(0, 0, 64, 64).data;
const b = base.compositeCanvas.getContext('2d').getImageData(0, 0, 64, 64).data;
let diff = 0, worst = 0;
for (let i = 0; i < a.length; i += 4) {
  const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
  if (d > 0) diff++;
  worst = Math.max(worst, d);
}
console.log(`layered vs still: ${diff} px differ, worst channel delta ${worst}`);

const C = 6, R = Math.ceil(frames.length / C);
const cv = createCanvas(C * (64 * S + pad) + pad, R * (64 * S + pad) + pad);
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.fillStyle = '#202028';
ctx.fillRect(0, 0, cv.width, cv.height);
frames.forEach(([label, c], n) => {
  const x = pad + (n % C) * (64 * S + pad), y = pad + Math.floor(n / C) * (64 * S + pad);
  ctx.drawImage(c, x, y, 64 * S, 64 * S);
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px sans-serif';
  ctx.fillText(label, x + 4, y + 16);
});
writeFileSync(out, cv.toBuffer('image/png'));
console.log(out, frames.length, 'frames');
