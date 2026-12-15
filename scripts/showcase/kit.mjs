// The kit and the village example as one module, built from src/ into a temporary folder, plus the few drawing
// helpers every showcase picture shares: one background, whole-number scales, one label style.
import { build } from 'vite';
import { createCanvas } from 'canvas';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join, dirname } from 'node:path';
import { tmpdir } from 'node:os';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const tmp = mkdtempSync(join(tmpdir(), 'avatar-showcase-'));
const entry = join(tmp, 'entry.ts');
writeFileSync(entry, `export * from ${JSON.stringify(join(root, 'src/index.ts'))};\nexport { VILLAGE_CONFIG } from ${JSON.stringify(join(root, 'examples/village.ts'))};\n`);
await build({ root, configFile: false, logLevel: 'warn', build: { outDir: tmp, emptyOutDir: false, minify: false, lib: { entry, formats: ['es'], fileName: () => 'kit.js' } } });
globalThis.document = { createElement: () => createCanvas(1, 1) };
export const A = await import(pathToFileURL(join(tmp, 'kit.js')).href);
rmSync(tmp, { recursive: true, force: true });

export const BG = '#0c0f15', PANEL = '#141922', LINE = '#1f2733', INK = '#9aa4b2', DIM = '#5a6577', HOT = '#ffb23c', WHITE = '#f3ecdb';

/** A canvas with smoothing off. */
export function canvas(w, h, fill) {
  const cv = createCanvas(w, h), ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, w, h); }
  return [cv, ctx];
}

/** A label's words: underscores become spaces. */
export const spell = (s) => String(s).replace(/_/g, ' ');

/** A line of label text; `scale` 2 is the usual label size. `align` is left, center or right of x. */
export function text(ctx, s, x, y, scale = 2, colour = INK, align = 'left') {
  ctx.font = `600 ${Math.round(6.5 * scale)}px "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = align;
  ctx.fillStyle = colour;
  ctx.fillText(spell(s), Math.round(x), y - 2);
  ctx.textAlign = 'left';
}

/** The identity of a seed, and its portrait as a 64 x 64 canvas. */
export const identity = (seed, o = {}) => A.resolveIdentity(seed, o);
export function portrait(seed, o = {}, params = {}) {
  const id = identity(seed, o);
  return new A.CharacterPortraitGenerator(id.seed).generateCanvas({ ...A.portraitParamsOf(id), ...params });
}

/** The first moment from t (10 ms steps) when this seed's face is at rest. */
export function restOf(seed, t = 0) {
  while (t < 120000) {
    const s = A.lifeAt(seed, t);
    if (!s.lid && !s.gx && !s.hx && !s.hy && !s.by && s.brows === 'neutral' && s.mouth === 'neutral') return t;
    t += 10;
  }
  return 0;
}

/** A small seeded stream, so every run draws the same pictures. */
export function stream(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * A grid of tiles on the showcase background. Each cell is [label, canvas]; the tile is drawn at `scale` and its label
 * under it. Rows that are not full sit in the middle.
 */
export function grid(cells, { cols, scale = 2, gap = 12, pad = 24, labels = true, labelScale = 2, w, h } = {}) {
  const tw = (w ?? cells[0][1].width) * scale, th = (h ?? cells[0][1].height) * scale;
  const lh = labels ? 7 * labelScale + 6 : 0, rows = Math.ceil(cells.length / cols);
  const [cv, ctx] = canvas(pad * 2 + cols * tw + (cols - 1) * gap, pad * 2 + rows * (th + lh) + (rows - 1) * gap, BG);
  cells.forEach(([label, img], n) => {
    const r = Math.floor(n / cols), inRow = r === rows - 1 ? cells.length - r * cols : cols;
    const left = pad + Math.round(((cols - inRow) * (tw + gap)) / 2);
    const x = left + (n % cols) * (tw + gap), y = pad + r * (th + lh + gap);
    ctx.drawImage(img, x, y, tw, th);
    if (labels && label) text(ctx, label, x + tw / 2, y + th + 6, labelScale, INK, 'center');
  });
  return cv;
}
