// The README's pictures. Builds the kit and the village example into a temporary module, then draws:
//   docs/alive.gif    a row of faces living: blinking, glancing, one talking, one winking, one hit
//   docs/walk.gif     a crew walking (the eight frame stride)
//   docs/faces.png    a crew of seeds
//   docs/living.png   one face through the LivingFace cues
//   docs/walk.png     the stride frame by frame
//   docs/hair.png, docs/hats.png, docs/scenes.png, docs/skin.png   one face per value
//   docs/universe.png the backdrops of the shared list: the four cockpits, Dust, Frost, the Hangar Bay, Freeport
//   docs/worlds.png   the same seeds in the space config and the village example
//   docs/sea.png      the sea look: each of its five jobs, twice, in its own scenes
//   docs/doll.png     the 6 x 16 doll beside its portrait: four facings, a step, shot apart, crawling
//   docs/crowd.png    the 3 x 8 crowd doll: a crowd, one lying down, one crawling, two armed
// usage: node scripts/readme-images.mjs [outDir=docs]
// The studio screenshot (docs/studio.png) is taken from the running studio: see CONTRIBUTING.md.
import { build } from 'vite';
import { createCanvas } from 'canvas';
import gifenc from 'gifenc';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

const { GIFEncoder, quantize, applyPalette } = gifenc;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [outDir = join(root, 'docs')] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

// ---- The kit and the village config, as one module ----
const tmp = mkdtempSync(join(tmpdir(), 'avatar-readme-'));
const entry = join(tmp, 'entry.ts');
writeFileSync(entry, `export * from ${JSON.stringify(join(root, 'src/index.ts'))};\nexport { VILLAGE_CONFIG } from ${JSON.stringify(join(root, 'examples/village.ts'))};\n`);
await build({ root, configFile: false, logLevel: 'warn', build: { outDir: tmp, emptyOutDir: false, minify: false, lib: { entry, formats: ['es'], fileName: () => 'kit.js' } } });
globalThis.document = { createElement: () => createCanvas(1, 1) };
const A = await import(pathToFileURL(join(tmp, 'kit.js')).href);
rmSync(tmp, { recursive: true, force: true });

const BG = '#0f1218', INK = '#9aa4b2';
const save = (name, cv) => { const p = join(outDir, name); writeFileSync(p, cv.toBuffer('image/png')); console.log(p, `${cv.width}x${cv.height}`); };
const portrait = (seed, o = {}, params = {}) => {
  const id = A.resolveIdentity(seed, o);
  return new A.CharacterPortraitGenerator(id.seed).generateCanvas({ ...A.portraitParamsOf(id), ...params });
};

function sheet(cells, cols, cellW, cellH, pad, labelH = 0) {
  const rows = Math.ceil(cells.length / cols);
  const cv = createCanvas(cols * (cellW + pad) + pad, rows * (cellH + labelH + pad) + pad);
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.font = '13px monospace';
  cells.forEach(([label, img], n) => {
    const x = pad + (n % cols) * (cellW + pad), y = pad + Math.floor(n / cols) * (cellH + labelH + pad);
    ctx.drawImage(img, x, y + labelH, cellW, cellH);
    if (label) { ctx.fillStyle = INK; ctx.fillText(label, x + 2, y + labelH - 5); }
  });
  return cv;
}

/** Frames (canvases of one size) to an animated GIF, each frame with its own palette. */
function gif(name, frames, delay) {
  const enc = GIFEncoder();
  for (const cv of frames) {
    const { data } = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
    const palette = quantize(data, 256);
    enc.writeFrame(applyPalette(data, palette), cv.width, cv.height, { palette, delay });
  }
  enc.finish();
  const p = join(outDir, name);
  writeFileSync(p, enc.bytes());
  console.log(p, `${frames[0].width}x${frames[0].height}, ${frames.length} frames`);
}

/** The first moment from t (10 ms steps) when this seed's face is at rest. */
const restOf = (seed, t = 0) => { while (t < 120000) { const s = A.lifeAt(seed, t); if (!s.lid && !s.gx && !s.hx && !s.hy && !s.by && s.brows === 'neutral' && s.mouth === 'neutral') return t; t += 10; } return 0; };

// ---- alive.gif: six faces over four seconds ----
{
  const cast = [[2024, {}], [31337, { job: 'pirate' }], [777, {}], [5150, { job: 'trader' }], [90210, {}], [4242, { job: 'miner' }]];
  const S = 2, W = 64 * S, pad = 8, FPS = 15, SECONDS = 4, LINE = 'HELLO THERE, PILOT. READY TO FLY?';
  const faces = cast.map(([seed, o]) => { const id = A.resolveIdentity(seed, o); return { face: new A.LivingFace(A.portraitParamsOf(id)), t0: restOf(seed) }; });
  const frames = [];
  for (let f = 0; f < FPS * SECONDS; f++) {
    const ms = (f * 1000) / FPS;
    const cv = createCanvas(cast.length * (W + pad) + pad, W + 2 * pad), ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    faces.forEach(({ face, t0 }, i) => {
      const cue = {};
      if (i === 0) { const shown = Math.floor(((ms - 300) / 1000) * 14); if (shown > 0 && shown <= LINE.length) { cue.talking = true; cue.open = A.mouthAt(LINE, shown); } }
      if (i === 2 && ms > 1600 && ms < 2400) { cue.wink = true; cue.mouth = 'smile'; cue.brows = 'one_raised'; }
      if (i === 3) { cue.dmg = ms > 2000 ? 2 : 0; cue.hitAt = ms > 2000 ? t0 + 2000 : null; }
      if (i === 4) cue.look = ms > 2100 && ms < 3300 ? { x: -1, y: 0 } : null;
      if (i === 5 && ms > 900 && ms < 1900) cue.look = { x: 0, y: 1 };
      ctx.drawImage(face.at(t0 + ms, cue), pad + i * (W + pad), pad, W, W);
    });
    frames.push(cv);
  }
  gif('alive.gif', frames, Math.round(1000 / FPS));
}

// ---- walk.gif: a crew walking ----
{
  const g = new A.AvatarWalkerGenerator(), S = 4, W = 24 * S, H = 28 * S, pad = 10;
  const crew = [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard'], [2024, 'miner'], [777, '']]
    .map(([seed, job]) => g.generateStride(A.walkerAppearanceOf(A.resolveIdentity(seed, job ? { job } : {}))));
  const frames = [];
  for (let f = 0; f < A.STRIDE_FRAMES * 2; f++) {
    const cv = createCanvas(crew.length * (W + pad) + pad, H + 2 * pad), ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = '#1c222c'; ctx.fillRect(0, pad + H - 2, cv.width, 2);
    crew.forEach((stride, i) => ctx.drawImage(stride[(f + i * 3) % stride.length], pad + i * (W + pad), pad, W, H));
    frames.push(cv);
  }
  gif('walk.gif', frames, 110);
}

// ---- Stills ----
const jobs = [undefined, ...Object.keys(A.getAvatarConfig().jobs)];
const crew = [];
for (let n = 0; n < 16; n++) { const job = jobs[n % jobs.length]; crew.push(['', portrait(101 + n * 7919, job ? { job } : {})]); }
save('faces.png', sheet(crew, 8, 128, 128, 6));

{
  const id = A.resolveIdentity(4242, {}), params = A.portraitParamsOf(id), t0 = restOf(id.seed);
  const cues = [
    ['rest', {}], ['blink', { shut: true }], ['wink', { wink: true }], ['look down', { look: { x: 0, y: 1 } }],
    ['look aside', { look: { x: 1, y: 0 } }], ['"A"', { open: A.mouthOpenFor('A'), talking: true }], ['"O"', { open: A.mouthOpenFor('O'), talking: true }],
    ['smile', { mouth: 'smile', brows: 'raised' }], ['hurt', { dmg: 3 }],
  ];
  const living = cues.map(([label, cue]) => [label, new A.LivingFace(params).at(t0, cue)]);
  living.push(['flinch', new A.LivingFace(params).at(t0 + 60, { hitAt: t0 })]);
  save('living.png', sheet(living, 5, 128, 128, 6, 18));
}

{
  const g = new A.AvatarWalkerGenerator(), walk = [];
  for (const [seed, job] of [[808, ''], [101, 'pirate']]) g.generateStride(A.walkerAppearanceOf(A.resolveIdentity(seed, job ? { job } : {}))).forEach((c) => walk.push(['', c]));
  save('walk.png', sheet(walk, A.STRIDE_FRAMES, 72, 84, 6));
}

// one face per value, on a plain backdrop so the part reads
const per = (values, make) => values.map((v, i) => [String(v).replace(/_/g, ' '), make(v, i)]);
const plain = { backgroundType: 'gradient' };
const hairColors = ['black', 'brown', 'auburn', 'blonde', 'ginger', 'gray'];
save('hair.png', sheet(per(A.drawableHairStyles(), (h, i) => portrait(300 + i, { hairStyle: h, hairColor: hairColors[i % hairColors.length], headwear: 'none', facialHair: 'none', accessories: [] }, plain)), 10, 96, 96, 6, 18));
save('hats.png', sheet(per(A.DRAWABLE_HEADWEAR.filter((h) => h !== 'none'), (h, i) => portrait(500 + i, { headwear: h, accessories: [] }, plain)), 10, 96, 96, 6, 18));
save('scenes.png', sheet(per(A.SCENE_BACKGROUNDS, (s) => portrait(2024, {}, { backgroundType: s })), 5, 128, 128, 6, 18));
// the ships and places of the shared list, each behind someone who would be there
{
  const cast = {
    cockpit1: [808, { job: 'pilot' }], cockpit6: [4242, { job: 'salvager' }], cockpit4: [31337, { job: 'pirate' }], cockpit5: [303, { job: 'patrol_guard' }],
    dust: [2024, { job: 'miner' }], frost: [90210, { job: 'salvager' }], hangarbay: [777, { job: 'escort' }], freeport: [5150, { job: 'trader', factionArchetype: 'merc' }],
  };
  const labels = A.getAvatarConfig().sceneLabels ?? {};
  save('universe.png', sheet(A.UNIVERSE_SCENES.map((s) => [labels[s] ?? s, portrait(cast[s][0], cast[s][1], { backgroundType: A.sceneFor({ cockpit: s, place: s === 'hangarbay' ? 'hangar' : s }) })]), 4, 192, 192, 6, 18));
}
save('skin.png', sheet(per(['pale', 'fair', 'light', 'olive', 'medium', 'tan', 'brown', 'dark', 'deep'], (t, i) => portrait(4242, { skinTone: t, headwear: 'none', accessories: [], facialHair: 'none', hairStyle: ['curly', 'locs', 'bun', 'afro', 'wavy', 'braids', 'coils', 'long', 'cornrows'][i] }, plain)), 9, 96, 96, 6, 18));

// the same seeds, two worlds
{
  const seeds = [11, 22, 33, 44, 55, 66], cells = [];
  const space = seeds.map((s, i) => portrait(s, i % 2 ? { job: Object.keys(A.SPACE_CONFIG.jobs)[i] } : {}));
  A.setAvatarConfig(A.VILLAGE_CONFIG);
  const village = seeds.map((s, i) => portrait(s, i % 2 ? { job: Object.keys(A.VILLAGE_CONFIG.jobs)[i % Object.keys(A.VILLAGE_CONFIG.jobs).length] } : {}));
  A.resetAvatarConfig();
  space.forEach((c, i) => cells.push([i ? '' : 'space (the default)', c]));
  village.forEach((c, i) => cells.push([i ? '' : 'village (examples/village.ts)', c]));
  save('worlds.png', sheet(cells, 6, 112, 112, 6, 18));
}

// the sea look: five jobs, two people each
{
  A.setAvatarConfig(A.SEA_CONFIG);
  const jobs = Object.keys(A.SEA_CONFIG.jobs), cells = [];
  for (const [r, base] of [[0, 71], [1, 9]]) {
    jobs.forEach((job, i) => cells.push([r ? '' : job, portrait(base + i * 13, { job })]));
  }
  A.resetAvatarConfig();
  save('sea.png', sheet(cells, 5, 112, 112, 6, 18));
}

// the doll beside its portrait
{
  const { Doll, DollWounds } = A, S = 6, FW = Doll.FRAME_WIDTH * S, FH = Doll.FRAME_HEIGHT * S;
  const hurt = () => { const b = Doll.fresh(); DollWounds.shoot(b, Doll.cellAt(0, 6), 1, 0, 1, 2.5, () => 0); DollWounds.carve(b, Doll.cellAt(4, 2), -1, 0, 2, 2.5, () => 0); return b; };
  const legless = () => { const b = Doll.fresh(); for (const c of Doll.living(b)) if (Doll.partOf(c).startsWith('leg')) b[c] = 0; return b; };
  const poses = [
    ['front', null, () => Doll.restPose('front')], ['back', null, () => Doll.restPose('back')],
    ['left', null, () => Doll.restPose('left')], ['right', null, () => Doll.restPose('right')],
    ['a step', null, () => Doll.walkPose(Doll.restPose('right'), 1, 1)], ['shot', hurt, () => Doll.restPose('front')],
    ['crawling', legless, () => Doll.crawlPose(Doll.restPose('right'), 0, 1, true)],
  ];
  const cells = [];
  for (const [seed, job] of [[808, ''], [101, 'pirate'], [303, 'patrol_guard'], [2024, 'miner']]) {
    const id = A.resolveIdentity(seed, job ? { job } : {});
    cells.push([seed === 808 ? 'portrait' : '', new A.CharacterPortraitGenerator(id.seed).generateCanvas(A.portraitParamsOf(id))]);
    const look = Doll.dollLook(id);
    for (const [label, body, pose] of poses) {
      const cv = createCanvas(FW, FH);
      Doll.drawDoll(cv.getContext('2d'), body ? body() : null, look, pose(), 0, 0, S);
      cells.push([seed === 808 ? label : '', cv]);
    }
  }
  // the portrait cell is square; the dolls are drawn into the same tall cell, the portrait at the top
  const tall = cells.map(([label, img]) => {
    if (img.width === FW) return [label, img];
    const cv = createCanvas(FW, FH), ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, (FH - FW) / 2, FW, FW);
    return [label, cv];
  });
  save('doll.png', sheet(tall, poses.length + 1, FW, FH, 10, 18));
}

// the voxel doll beside the pixel doll
{
  const { Doll, VoxelDoll: V } = A, Z = 3, cellW = 30 * Z, cellH = 40 * Z;
  const views = [
    ...[0.5, 0.25, 0, -0.25, -0.5, -0.75, 1, 0.75].map((f, i) => [i ? '' : 'turned', { yaw: Math.PI * f }, { calm: true }]),
    ['from above', { yaw: Math.PI * 0.3, tilt: 0.55 }, { calm: true }], ['walking', { yaw: 0.25 }, { moving: true, walked: 3.5 }],
    ['climbing', { yaw: -Math.PI * 0.35 }, { work: 'climb', moving: true, walked: 1.75 }], ['welding', { yaw: 0.3 }, { work: 'weld' }],
    ['carrying', { yaw: 0.3 }, { work: 'carry', moving: true, walked: 3.5 }], ['kneeling', { yaw: 0.3 }, { work: 'kneel' }], ['reaching', { yaw: Math.PI * 0.3 }, { work: 'reach' }],
  ];
  const cells = [];
  for (const [seed, job] of [[808, ''], [101, 'pirate'], [303, 'patrol_guard'], [2024, 'miner']]) {
    const id = A.resolveIdentity(seed, job ? { job } : {}), look = Doll.dollLook(id), body = V.voxelBody(look);
    const doll = createCanvas(cellW, cellH);
    Doll.drawDoll(doll.getContext('2d'), null, look, Doll.restPose('front'), (cellW - Doll.FRAME_WIDTH * Z * 2) / 2, cellH - 2 * Z - (Doll.SOLES_ROW + 1) * Z * 2, Z * 2);
    cells.push([seed === 808 ? 'pixel doll' : '', doll]);
    for (const [label, view, cue] of views) {
      const cv = createCanvas(cellW, cellH);
      V.drawVoxelSprite(cv.getContext('2d'), V.voxelSprite(body, V.voxelPoseAt(body, seed, 1234, cue), { scale: Z, ...view }), cellW / 2, cellH - 2 * Z, 1);
      cells.push([seed === 808 ? label : '', cv]);
    }
  }
  save('voxel.png', sheet(cells, views.length + 1, cellW, cellH, 6, 18));
}

// the crowd doll
{
  const { Doll, HeldItem } = A, S = 6, F = Doll.CROWD_FRAME;
  const cast = [101, 202, 303, 404, 505, 606, 707, 808, 909, 1010, 1111, 1212].map((seed) => Doll.dollLook(A.resolveIdentity(seed)));
  const cv = createCanvas(cast.length * 7 * S + 6 * S, F * S), ctx = cv.getContext('2d');
  ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#1c222c'; ctx.fillRect(0, (Doll.CROWD_GROUND + 1) * S, cv.width, cv.height);
  cast.forEach((look, i) => {
    const x = i * 7 * S, facing = ['right', 'front', 'left', 'back'][i % 4];
    if (i === 4) return Doll.drawCrowd(ctx, look, Doll.restPose('right'), x - 2 * S, 0, S, { down: true });
    if (i === 9) return Doll.drawCrowd(ctx, look, Doll.restPose('left'), x - 2 * S, 0, S, { crawl: true, phase: 0 });
    const pose = i % 3 === 1 ? Doll.walkPose(Doll.restPose(facing), 1, facing === 'right' ? 1 : -1) : Doll.restPose(facing);
    Doll.drawCrowd(ctx, look, pose, x, 0, S);
    if (i % 5 === 2) { const g = Doll.crowdGripOf(pose); HeldItem.drawHeld(ctx, HeldItem.TINY_BLASTER, facing === 'left' ? 8 : 0, x + g.x * S, g.y * S, S); }
  });
  save('crowd.png', cv);
}
