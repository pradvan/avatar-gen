/**
 * PixelBuffer - Shared pixel-art drawing primitive for procedural generators
 *
 * The generators in src/generators/ historically drew every pixel with the
 * `ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1)` pattern (~750 call sites).
 * That is both verbose and slow: each call sets a style string and issues a
 * separate canvas op. PixelBuffer replaces that pattern with writes into a
 * single backing ImageData that is flushed to the canvas once, while keeping a
 * `.ctx` escape hatch for the passes that genuinely need Canvas2D features
 * (gradients, drawImage, composite ops, text).
 *
 * Semantics are chosen to match the old code exactly:
 *  - setPixel(x, y, color, alpha) === `fillStyle = color; globalAlpha = alpha;
 *    fillRect(x, y, 1, 1)` — i.e. source-over compositing onto whatever is
 *    already in the buffer, with out-of-bounds writes clipped away.
 *  - Reading `.ctx` flushes pending pixel writes first, and the next setPixel
 *    re-syncs from the canvas, so pixel writes and ctx draws can be freely
 *    interleaved (e.g. a pattern loop followed by a composite-op damage pass).
 *
 * Typical use:
 *   const buf = new PixelBuffer(width, height);
 *   buf.setPixel(x, y, "#667788");
 *   buf.setPixel(x, y, colorInfo.color, colorInfo.alpha);
 *   applyDamage(buf.ctx);        // escape hatch, auto-flushes
 *   return buf.toCanvas();
 */

import { PERF, avatarStats } from "./perf";

type RGBA = [number, number, number, number];

// Cache parsed colors so a hex/rgba string is only decoded once per process.
// Bounded: generators can produce per-pixel-unique color strings (dynamic rgba()
// alphas, colorToHex output), which would otherwise grow this map without limit.
const COLOR_CACHE_CAP = 4096;
const colorCache = new Map<string, RGBA>();
// The colour asked for last, and its channels.
let lastColor: string | null = null;
let lastRgba: RGBA = [0, 0, 0, 0];

// Lazily-created 1x1 canvas used to resolve any CSS color string the fast
// hex parser does not handle (named colors, hsl(), etc.).
let parseCanvas: CanvasRenderingContext2D | null = null;

function parseCssColor(color: string): RGBA {
  if (!parseCanvas) {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    parseCanvas = c.getContext("2d", { willReadFrequently: true })!;
  }
  parseCanvas.clearRect(0, 0, 1, 1);
  parseCanvas.fillStyle = color;
  parseCanvas.fillRect(0, 0, 1, 1);
  const d = parseCanvas.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3]];
}

/**
 * Parse a color string to [r, g, b, a] with channels in 0-255.
 * Fast-paths #rgb / #rrggbb / #rrggbbaa; falls back to the browser for the rest.
 */
export function parseColor(color: string): RGBA {
  if (color === lastColor) return lastRgba; // runs of one colour are the usual case
  const cached = colorCache.get(color);
  if (cached) {
    lastColor = color;
    lastRgba = cached;
    return cached;
  }

  let rgba: RGBA;
  if (color.charCodeAt(0) === 35 /* '#' */) {
    const hex = color;
    if (hex.length === 7) {
      rgba = [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16),
        255,
      ];
    } else if (hex.length === 9) {
      rgba = [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16),
        parseInt(hex.slice(7, 9), 16),
      ];
    } else if (hex.length === 4) {
      rgba = [
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
        parseInt(hex[3] + hex[3], 16),
        255,
      ];
    } else {
      rgba = parseCssColor(color);
    }
  } else if (color.charCodeAt(0) === 114 /* 'r' */) {
    // rgb(...) / rgba(...): parse exactly rather than round-tripping through a
    // 1x1 canvas. That readback both cost a synchronous getImageData per unique
    // color AND shifted channels via premultiplied-alpha rounding; exact parsing
    // keeps translucent draws byte-identical when composited onto transparent.
    const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(color);
    rgba = m
      ? [
          Math.round(parseFloat(m[1])),
          Math.round(parseFloat(m[2])),
          Math.round(parseFloat(m[3])),
          m[4] !== undefined ? Math.round(parseFloat(m[4]) * 255) : 255,
        ]
      : parseCssColor(color);
  } else {
    rgba = parseCssColor(color);
  }

  if (colorCache.size >= COLOR_CACHE_CAP) colorCache.clear();
  colorCache.set(color, rgba);
  return rgba;
}

export class PixelBuffer {
  readonly width: number;
  readonly height: number;

  private _canvas: HTMLCanvasElement;
  private _ctx: CanvasRenderingContext2D;
  private imageData: ImageData;
  private data: Uint8ClampedArray;

  // The rectangle of `data` written since it last matched the canvas (none when x1 < x0). Only it is sent by
  // flush(): outside it the canvas already holds what `data` says.
  private x0: number;
  private y0: number;
  private x1 = -1;
  private y1 = -1;
  // True when the whole of `data` must go to the canvas (clear() over a canvas that holds pixels).
  private whole = false;
  // True until the canvas is first written to or handed out: it is known to be all clear.
  private blank = true;
  // True when `data` was read back from the canvas: the next flush sends all of it, as it always has (a
  // see-through pixel read back is not quite the one written, and the look was settled with that).
  private reread = false;
  // True when the canvas may have been drawn to via `.ctx` since we last read
  // it into `data`; the next pixel write must re-sync from the canvas first.
  private needsResync = false;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.x0 = width;
    this.y0 = height;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    // willReadFrequently keeps getImageData cheap for resync / validation.
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.imageSmoothingEnabled = false;

    this._canvas = canvas;
    this._ctx = ctx;
    this.imageData = ctx.createImageData(width, height); // all zeros = transparent
    this.data = this.imageData.data;
    avatarStats.buffers++;
  }

  /**
   * Draw a single pixel with source-over compositing.
   * Equivalent to `fillStyle = color; globalAlpha = alpha; fillRect(x, y, 1, 1)`.
   */
  setPixel(x: number, y: number, color: string, alpha = 1): void {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    if (this.needsResync) this.syncFromCanvas();
    const c = parseColor(color);
    this.blend((y * this.width + x) * 4, c[0], c[1], c[2], (c[3] / 255) * alpha);
    if (x < this.x0) this.x0 = x;
    if (x > this.x1) this.x1 = x;
    if (y < this.y0) this.y0 = y;
    if (y > this.y1) this.y1 = y;
  }

  /**
   * Fill an axis-aligned rectangle with source-over compositing.
   * Equivalent to `fillStyle = color; globalAlpha = alpha; fillRect(x, y, w, h)`.
   */
  fillRect(x: number, y: number, w: number, h: number, color: string, alpha = 1): void {
    let x0 = x | 0;
    let y0 = y | 0;
    let x1 = x0 + (w | 0);
    let y1 = y0 + (h | 0);
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > this.width) x1 = this.width;
    if (y1 > this.height) y1 = this.height;
    if (x0 >= x1 || y0 >= y1) return;
    if (this.needsResync) this.syncFromCanvas();

    const c = parseColor(color);
    const r = c[0], g = c[1], b = c[2];
    const srcA = (c[3] / 255) * alpha;
    for (let py = y0; py < y1; py++) {
      let idx = (py * this.width + x0) * 4;
      for (let px = x0; px < x1; px++) {
        this.blend(idx, r, g, b, srcA);
        idx += 4;
      }
    }
    if (x0 < this.x0) this.x0 = x0;
    if (x1 - 1 > this.x1) this.x1 = x1 - 1;
    if (y0 < this.y0) this.y0 = y0;
    if (y1 - 1 > this.y1) this.y1 = y1 - 1;
  }

  /** Clear the entire buffer to transparent. */
  clear(): void {
    this.data.fill(0);
    this.x0 = this.width;
    this.y0 = this.height;
    this.x1 = this.y1 = -1;
    this.whole = !this.blank; // a canvas that holds pixels must be given the clear ones
    this.reread = false;
    this.needsResync = false;
  }

  /**
   * Canvas2D context escape hatch for passes that need gradients, drawImage,
   * composite operations, or text. Pending pixel writes are flushed first, and
   * the next setPixel/fillRect re-reads the canvas so the two stay consistent.
   */
  get ctx(): CanvasRenderingContext2D {
    this.flush();
    this.needsResync = true;
    this.blank = false;
    return this._ctx;
  }

  /** The backing canvas, with all pending pixel writes flushed. */
  get canvas(): HTMLCanvasElement {
    this.flush();
    // Symmetric with `.ctx`: the caller now holds a live canvas and may draw on
    // it, so the next pixel write must re-read rather than overwrite its content.
    this.needsResync = true;
    this.blank = false;
    return this._canvas;
  }

  /** Alias for `.canvas`: returns the finished canvas. */
  toCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /** Push pending pixel writes to the canvas. Called automatically as needed. */
  flush(): void {
    const any = this.x1 >= this.x0;
    if (this.whole || (any && (this.reread || !PERF.cache))) {
      this._ctx.putImageData(this.imageData, 0, 0);
    } else if (any) {
      // only the rectangle written: the rest of the canvas already holds these pixels
      this._ctx.putImageData(this.imageData, 0, 0, this.x0, this.y0, this.x1 - this.x0 + 1, this.y1 - this.y0 + 1);
    } else {
      return;
    }
    this.x0 = this.width;
    this.y0 = this.height;
    this.x1 = this.y1 = -1;
    this.whole = false;
    this.reread = false;
    this.blank = false;
  }

  /**
   * Put this buffer's picture on another canvas of the same size in place of what it shows: the result of
   * `clearRect()` then `drawImage(buffer.toCanvas(), 0, 0)`, with no canvas in between and one call. A buffer
   * made once, then cleared and painted for each use, repaints a layer this way with no canvas made.
   */
  copyTo(target: CanvasRenderingContext2D): void {
    if (this.needsResync) { // the canvas was drawn on through .ctx: it is the picture
      target.clearRect(0, 0, this.width, this.height);
      target.drawImage(this._canvas, 0, 0);
      return;
    }
    target.putImageData(this.imageData, 0, 0);
  }

  private syncFromCanvas(): void {
    this.imageData = this._ctx.getImageData(0, 0, this.width, this.height);
    this.data = this.imageData.data;
    this.needsResync = false;
    this.x0 = this.width;
    this.y0 = this.height;
    this.x1 = this.y1 = -1;
    this.whole = false;
    this.reread = true;
  }

  /**
   * Source-over blend of (r, g, b, srcA in 0-1) onto the pixel at byte `idx`.
   * Matches Canvas2D globalAlpha compositing exactly for opaque writes; translucent
   * pixels can differ within canvas's 8-bit premultiplied-alpha rounding (a few /255
   * at low alpha, ~1 in displayed premultiplied space): imperceptible.
   */
  private blend(idx: number, r: number, g: number, b: number, srcA: number): void {
    const data = this.data;
    if (srcA >= 1) {
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
      return;
    }
    if (srcA <= 0) return;

    const dstA = data[idx + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA <= 0) {
      data[idx] = data[idx + 1] = data[idx + 2] = data[idx + 3] = 0;
      return;
    }
    const w0 = srcA / outA;
    const w1 = (dstA * (1 - srcA)) / outA;
    data[idx] = r * w0 + data[idx] * w1;
    data[idx + 1] = g * w0 + data[idx + 1] * w1;
    data[idx + 2] = b * w0 + data[idx + 2] * w1;
    data[idx + 3] = outA * 255;
  }
}
