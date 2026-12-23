/**
 * Kept doll pictures. A doll in one pose is the same hundred rectangles every frame until the pose changes; here it
 * is drawn once, a pixel a pixel, into a small canvas of its own (10 x 20, under 1 KB) and after that costs one
 * drawImage, scaled up as it is drawn. For a screen with many dolls.
 *
 *   const sprites = new Doll.DollSprites();
 *   ctx.imageSmoothingEnabled = false;
 *   sprites.draw(ctx, cells, look, pose, x, y, scale);        // in place of Doll.drawDoll(...)
 *   sprites.drawCrowd(ctx, look, pose, x, y, scale, options); // in place of Doll.drawCrowd(...)
 *
 * Set ctx.imageSmoothingEnabled = false (as for any pixel art that is scaled): a kept picture is used only then,
 * and it is then the picture drawDoll gives, pixel for pixel, where the doll lands on whole canvas pixels.
 * Anything else is drawn the plain way: a canvas that smooths, a position between pixels, a pose that reaches
 * outside the doll's frame, a canvas set to draw see-through or with another blend, the kit's shortcuts switched
 * off (setAvatarPerf({ cache: false })).
 *
 * A picture is kept the second time it is asked for (a pose seen once costs nothing extra), keyed by the look
 * (the object dollLook gave: hold it, do not make it again each frame), the pose and what is left of the body.
 * Kept pictures are capped by their pixels; when the cap is reached they are all let go and kept again as they
 * come back.
 */
import { PERF } from '../core/perf';
import type { DollLook } from './look';
import { REST, type Pose } from './pose';
import { FRAME_HEIGHT, FRAME_WIDTH, dollPixels, drawDoll } from './draw';
import { CROWD_FRAME, crowdPixels, drawCrowd, type CrowdOptions } from './crowd';

export interface DollSpriteStats {
  /** Pictures kept now. */
  kept: number;
  /** Their size in pixels, all together. */
  pixels: number;
  /** Draws answered with a kept picture (one drawImage), the draw that made it included. */
  hits: number;
  /** Draws done the plain way (a first sighting, or a doll that cannot be kept). */
  plain: number;
}

type Kept = HTMLCanvasElement | 1 | 2; // 1: seen once; 2: reaches outside its frame, always drawn the plain way
type Key = number | string;

/** One more small whole number (-8 to 7) onto a key; -1 when it does not fit. */
function pack(n: number, v: number): number {
  return n < 0 || v !== (v | 0) || v < -8 || v > 7 ? -1 : n * 16 + v + 8;
}

/**
 * A pose as one number (nothing is made: this runs for every doll of every frame), with `extra` (0 to 15) on top.
 * -1 for a pose with a part moved by a fraction or by more than 8: such a doll is off whole pixels or outside its
 * frame (the margin is 2), and is drawn the plain way. The stride and the aim are a second number: strideNumber.
 */
function poseNumber(p: Pose, extra: number): number {
  let n = extra * 4 + (p.facing === 'front' ? 0 : p.facing === 'back' ? 1 : p.facing === 'left' ? 2 : 3);
  n = pack(pack(pack(n, p.x), p.y), p.upperY);
  n = pack(pack(pack(pack(n, p.legL[0]), p.legL[1]), p.legR[0]), p.legR[1]);
  n = pack(pack(pack(pack(n, p.armL), p.armR), p.armLX), p.armRX);
  return n < 0 ? -1 : n * 4 + (p.blink ? 2 : 0) + (p.flash ? 1 : 0);
}

/** The rest of a pose as one number: the stride, the swing of the arms, the aim and its kick. 0 for a doll at rest. */
function strideNumber(p: Pose): number {
  let n = pack(pack(pack(pack(1, p.stepL[0]), p.stepL[1]), p.stepR[0]), p.stepR[1]);
  n = pack(pack(pack(pack(n, p.swingL), p.swingR), p.way), p.kick);
  if (n < 0 || p.aim !== (p.aim | 0) || p.aim < -1 || p.aim > 15) return -1;
  return ((n - STRIDE_REST) * 17 + p.aim + 1) * 2 + (p.flat ? 1 : 0);
}

const STRIDE_REST = (((((((1 * 16 + 8) * 16 + 8) * 16 + 8) * 16 + 8) * 16 + 8) * 16 + 8) * 16 + 8) * 16 + 8;

/** What is left of a body, as two numbers. */
function bodyText(cells: Uint8Array): string {
  let a = 0x811c9dc5, b = 0x9e3779b1;
  for (let i = 0; i < cells.length; i++) {
    a = Math.imul(a ^ cells[i]!, 0x01000193);
    b = Math.imul(b + cells[i]! + i, 0x85ebca6b) ^ (b >>> 15);
  }
  return '|' + (a >>> 0) + '.' + (b >>> 0);
}

export class DollSprites {
  readonly stats: DollSpriteStats = { kept: 0, pixels: 0, hits: 0, plain: 0 };
  // by the look, then by the stride and the aim (strideNumber), then by the rest of the pose and the body
  private readonly byLook = new WeakMap<DollLook, Map<number, Map<Key, Kept>>>();
  private readonly maps = new Set<Map<Key, Kept>>();

  /** `maxPixels`: how many pixels of kept pictures to hold at most (a doll's frame is 200, a crowd doll's 144). */
  constructor(readonly maxPixels = 1 << 18) {}

  /** Doll.drawDoll with the picture kept: the same arguments, the same pixels. */
  draw(ctx: CanvasRenderingContext2D, cells: Uint8Array | null, look: DollLook, pose: Pose = REST, x = 0, y = 0, scale = 1): void {
    const n = poseNumber(pose, 0), m = n < 0 ? -1 : strideNumber(pose);
    if (m >= 0 && this.usable(ctx, x, y)) {
      const map = this.mapOf(look, m);
      // a whole body is found by a number (nothing made); a hurt one by a text
      const k: Key = cells ? n + bodyText(cells) : n;
      let had = map.get(k);
      if (had === undefined || had === 1) had = this.sighted(look, map, k, had, FRAME_WIDTH, FRAME_HEIGHT, cells, pose, null);
      if (had !== 1 && had !== 2) {
        const s = Math.max(1, Math.round(scale));
        this.stats.hits++;
        if (s === 1) ctx.drawImage(had, x, y);
        else ctx.drawImage(had, x, y, FRAME_WIDTH * s, FRAME_HEIGHT * s);
        return;
      }
    }
    this.stats.plain++;
    drawDoll(ctx, cells, look, pose, x, y, scale);
  }

  /** Doll.drawCrowd with the picture kept: the same arguments, the same pixels. */
  drawCrowd(ctx: CanvasRenderingContext2D, look: DollLook, pose: Pose = REST, x = 0, y = 0, scale = 1, options: CrowdOptions = {}): void {
    const n = poseNumber(pose, 8 + (options.down ? 1 : 0) + (options.crawl ? 2 + ((options.phase ?? 0) % 2 === 0 ? 0 : 4) : 0));
    const m = n < 0 ? -1 : strideNumber(pose);
    if (m >= 0 && this.usable(ctx, x, y)) {
      const map = this.mapOf(look, m);
      let had = map.get(n);
      if (had === undefined || had === 1) had = this.sighted(look, map, n, had, CROWD_FRAME, CROWD_FRAME, null, pose, options);
      if (had !== 1 && had !== 2) {
        const s = Math.max(1, Math.round(scale));
        this.stats.hits++;
        if (s === 1) ctx.drawImage(had, x, y);
        else ctx.drawImage(had, x, y, CROWD_FRAME * s, CROWD_FRAME * s);
        return;
      }
    }
    this.stats.plain++;
    drawCrowd(ctx, look, pose, x, y, scale, options);
  }

  /** Let every kept picture go (a level left behind). */
  clear(): void {
    for (const m of this.maps) m.clear();
    this.maps.clear();
    this.stats.kept = 0;
    this.stats.pixels = 0;
  }

  /** Can a kept picture stand in for the rectangles on this canvas, at this place? */
  private usable(ctx: CanvasRenderingContext2D, x: number, y: number): boolean {
    // parts of a doll overlap: drawn see-through or with another blend, pixel by pixel is not the same as one picture
    return PERF.cache && ctx.imageSmoothingEnabled === false && x === Math.round(x) && y === Math.round(y)
      && ctx.globalAlpha === 1 && ctx.globalCompositeOperation === 'source-over';
  }

  private mapOf(look: DollLook, stride: number): Map<Key, Kept> {
    let strides = this.byLook.get(look);
    if (!strides) this.byLook.set(look, strides = new Map());
    let map = strides.get(stride);
    if (!map) strides.set(stride, map = new Map());
    return map;
  }

  /** A doll with no picture yet. The first sighting is only noted; the second makes the picture, if it fits its frame. */
  private sighted(look: DollLook, map: Map<Key, Kept>, k: Key, had: 1 | undefined, w: number, h: number, cells: Uint8Array | null, pose: Pose, crowd: CrowdOptions | null): Kept {
    if (had === undefined) {
      map.set(k, 1);
      this.maps.add(map);
      return 1;
    }
    const list = crowd ? crowdPixels(look, pose, crowd) : dollPixels(cells, look, pose);
    for (const p of list) if (p.x < 0 || p.y < 0 || p.x >= w || p.y >= h) { map.set(k, 2); return 2; }
    if (this.stats.pixels + w * h > this.maxPixels) {
      this.clear();
      this.maps.add(map);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d')!;
    if (crowd) drawCrowd(c, look, pose, 0, 0, 1, crowd);
    else drawDoll(c, cells, look, pose, 0, 0, 1);
    map.set(k, canvas);
    this.stats.kept++;
    this.stats.pixels += w * h;
    return canvas;
  }
}
