// The showcase: every picture and GIF in docs/, drawn by the kit itself from seeds, and the videos.
//
//   node scripts/showcase.mjs                 the stills and the GIFs, into docs/
//   node scripts/showcase.mjs stills          only the stills (or: gifs)
//   node scripts/showcase.mjs video <dir>     the videos, as mp4 (needs ffmpeg on the path): a main cut and short clips
//   OUT=<dir>                                  write the stills and GIFs somewhere else
//
// Nothing here is a recording: a scene is a function of the clock, so a frame is drawn at exactly its time and every
// pixel lands on the grid. docs/studio.png is the one screenshot (see CONTRIBUTING.md).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import gifenc from 'gifenc';
import { canvas, root } from './showcase/kit.mjs';
import { stills } from './showcase/stills.mjs';
import { SCENES } from './showcase/scenes.mjs';

const { GIFEncoder, quantize, applyPalette } = gifenc;
const [what = 'all', dir] = process.argv.slice(2);
const outDir = process.env.OUT || join(root, 'docs');
mkdirSync(outDir, { recursive: true });

const save = (name, cv) => { const p = join(outDir, name); writeFileSync(p, cv.toBuffer('image/png')); console.log(p, `${cv.width}x${cv.height}`); };

/** The frames of a run of scenes: calls back with each frame's canvas. `parts` is [[scene name, seconds], ...]. */
async function play(parts, { u, fps, labels }, each) {
  const W = 960 * u, H = 540 * u, [cv, ctx] = canvas(W, H);
  let n = 0;
  for (const [name, seconds] of parts) {
    const draw = SCENES[name]({ labels, seconds });
    for (let f = 0; f < Math.round(seconds * fps); f++) {
      ctx.setTransform(u, 0, 0, u, 0, 0);
      draw(ctx, (f * 1000) / fps, u);
      await each(cv, ctx, n++);
    }
  }
  return { W, H, frames: n };
}

/** A GIF with one palette, each frame holding only the pixels that changed: small where little moves. */
async function makeGif(name, parts, { u = 1, fps = 15, labels = true } = {}) {
  const frames = [];
  const { W, H } = await play(parts, { u, fps, labels }, (cv, ctx) => void frames.push(ctx.getImageData(0, 0, cv.width, cv.height).data));
  const step = Math.max(1, Math.floor(frames.length / 10)), sample = new Uint8ClampedArray(Math.ceil(frames.length / step) * W * H * 4);
  for (let i = 0, o = 0; i < frames.length; i += step, o += W * H * 4) sample.set(frames[i], o);
  const palette = quantize(sample, 255);
  while (palette.length < 256) palette.push([0, 0, 0]);
  const enc = GIFEncoder();
  let last = null;
  frames.forEach((data, i) => {
    const index = applyPalette(data, palette.slice(0, 255));
    if (last) { const a = new Uint32Array(data.buffer, data.byteOffset, W * H), b = new Uint32Array(last.buffer, last.byteOffset, W * H); for (let p = 0; p < a.length; p++) if (a[p] === b[p]) index[p] = 255; }
    enc.writeFrame(index, W, H, { palette: i ? undefined : palette, delay: Math.round(1000 / fps), transparent: i > 0, transparentIndex: 255, dispose: 1 });
    last = data;
  });
  enc.finish();
  const bytes = enc.bytes(), p = join(outDir, name);
  writeFileSync(p, bytes);
  console.log(p, `${W}x${H}, ${frames.length} frames, ${(bytes.length / 1024).toFixed(0)} KB`);
}

/** An mp4 through ffmpeg, with a silent track (players and editors want one). */
async function video(file, parts, { u = 2, fps = 60, labels = false, crf = 14 } = {}) {
  const W = 960 * u, H = 540 * u;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, no) => ff.on('close', (code) => (code ? no(new Error(`ffmpeg ${code}`)) : ok())));
  const { frames } = await play(parts, { u, fps, labels }, (cv) => new Promise((ok) => (ff.stdin.write(cv.toBuffer('raw')) ? ok() : ff.stdin.once('drain', ok))));
  ff.stdin.end();
  await done;
  console.log(file, `${W}x${H}, ${(frames / fps).toFixed(1)} s`);
}

if (what === 'all' || what === 'stills') stills(save);

const pick = process.env.ONLY?.split(',');
if (what === 'all' || what === 'gifs') {
  const gif = (name, ...rest) => (!pick || pick.includes(name) ? makeGif(name, ...rest) : null);
  await gif('alive.gif', [['wall', 7]]);
  await gif('faces.gif', [['alive', 6]]);
  await gif('parts.gif', [['parts', 7]], { fps: 10 });
  await gif('sizes.gif', [['sizes', 6]]);
  await gif('shot.gif', [['shot', 6]], { fps: 20 });
  await gif('voxel.gif', [['voxel', 6]]);
  await gif('crowd.gif', [['crowd', 5]]);
}

if (what === 'video') {
  if (!dir) throw new Error('usage: node scripts/showcase.mjs video <dir>');
  mkdirSync(dir, { recursive: true });
  const only = pick;
  const cuts = {
    'avatar-gen-main': [[['wall', 5], ['alive', 4.5], ['parts', 4.5], ['sizes', 4], ['shot', 4.5], ['voxel', 3.5]], {}],
    'avatar-gen-faces': [[['alive', 5]], {}],
    'avatar-gen-shot': [[['shot', 5]], {}],
    'avatar-gen-voxel': [[['voxel', 5]], {}],
    'avatar-gen-wall': [[['wall', 6]], {}],
    'avatar-gen-sizes': [[['sizes', 6]], {}],
    'avatar-gen-crowd': [[['crowd', 5]], {}],
    'avatar-gen-parts': [[['parts', 6]], {}],
  };
  for (const [name, [parts, o]] of Object.entries(cuts)) if (!only || only.includes(name)) await video(join(dir, `${name}.mp4`), parts, o);
}
