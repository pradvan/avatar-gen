/**
 * A voxel doll as pixels, from any angle: for a 2.5D game, or a pixel game that wants its people from eight sides or
 * from above. Every voxel that shows is turned by its part's pose, then by the view, and drawn nearest last; the
 * light is from the upper left as in the rest of the kit, stepped so it reads as pixel art; an outline goes round it.
 */
import type { VoxelBody } from './body';
import type { VoxelPose } from './pose';

export interface VoxelSpriteOptions {
  /** The way the doll faces: 0 walks to the right of the picture, PI / 2 faces you, PI to the left, -PI / 2 away. */
  yaw?: number;
  /** Seen from above by this angle (0 level, about 0.5 for a view from a height). */
  tilt?: number;
  /** Picture pixels a voxel (1 by default; a fraction draws it smaller). */
  scale?: number;
  /** Steps of light (4 by default; 0 for smooth light). */
  steps?: number;
  /** The outline's colour as [r, g, b], or null for none. Near black by default. */
  outline?: [number, number, number] | null;
}

export interface VoxelSprite {
  w: number;
  h: number;
  /** RGBA, w x h. */
  data: Uint8ClampedArray;
  /** Where the middle of the soles is in the picture. */
  ox: number;
  oy: number;
}

const LIGHT = (() => { const v = [-0.45, 0.75, 0.5], l = Math.hypot(v[0]!, v[1]!, v[2]!); return [v[0]! / l, v[1]! / l, v[2]! / l]; })();

/** The pixels of a body in a pose. */
export function voxelSprite(body: VoxelBody, pose: VoxelPose, options: VoxelSpriteOptions = {}): VoxelSprite {
  const yaw = options.yaw ?? Math.PI / 2, k = options.scale ?? 1, steps = options.steps ?? 4;
  const cs = Math.cos(yaw), sn = Math.sin(yaw), ce = Math.cos(options.tilt ?? 0), se = Math.sin(options.tilt ?? 0);
  const splat = k < 2 ? 1 : Math.ceil(k * 1.3);
  const pts: number[] = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of body.parts) {
    const q = pose.P[p.index];
    if (!q) continue;
    const R = q.R, t = q.t;
    for (let i = 0; i < p.n; i++) {
      if (!p.alive[i] || !p.surf[i]) continue;
      const vx = p.x[i]!, vy = p.y[i]!, vz = p.z[i]!;
      const mx = R[0]! * vx + R[1]! * vy + R[2]! * vz + t[0]!, my = R[3]! * vx + R[4]! * vy + R[5]! * vz + t[1]!, mz = R[6]! * vx + R[7]! * vy + R[8]! * vz + t[2]!;
      const sx = mz * cs - mx * sn, flat = mx * cs + mz * sn, depth = flat * ce + my * se;
      const px = Math.round(sx * k - splat / 2), py = Math.round(-(my * ce - flat * se) * k - splat / 2);
      const a = p.nrm[i * 3]! / 100, b = p.nrm[i * 3 + 1]! / 100, c = p.nrm[i * 3 + 2]! / 100;
      const nx = R[0]! * a + R[1]! * b + R[2]! * c, ny = R[3]! * a + R[4]! * b + R[5]! * c, nz = R[6]! * a + R[7]! * b + R[8]! * c;
      const nf = nx * cs + nz * sn, lit = (nz * cs - nx * sn) * LIGHT[0]! + (ny * ce - nf * se) * LIGHT[1]! + (nf * ce + ny * se) * LIGHT[2]!;
      pts.push(px, py, depth, p.col[i]!, lit);
      if (px < x0) x0 = px; if (py < y0) y0 = py; if (px + splat - 1 > x1) x1 = px + splat - 1; if (py + splat - 1 > y1) y1 = py + splat - 1;
    }
  }
  if (!pts.length) return { w: 1, h: 1, data: new Uint8ClampedArray(4), ox: 0, oy: 0 };
  const pad = options.outline === null ? 0 : 1, w = x1 - x0 + 1 + 2 * pad, h = y1 - y0 + 1 + 2 * pad;
  const data = new Uint8ClampedArray(w * h * 4), zb = new Float32Array(w * h).fill(-1e9);
  for (let n = 0; n < pts.length; n += 5) {
    const col = pts[n + 3]!, d = pts[n + 2]!;
    let lit = 0.74 + 0.48 * Math.max(-0.5, pts[n + 4]!);
    if (steps) lit = Math.round(lit * steps) / steps;
    const r = pose.flash ? 255 : Math.min(255, ((col >> 16) & 255) * lit), g = pose.flash ? 255 : Math.min(255, ((col >> 8) & 255) * lit), b = pose.flash ? 255 : Math.min(255, (col & 255) * lit);
    for (let yy = 0; yy < splat; yy++) for (let xx = 0; xx < splat; xx++) {
      const o = (pts[n + 1]! - y0 + pad + yy) * w + pts[n]! - x0 + pad + xx;
      if (d <= zb[o]!) continue;
      zb[o] = d; data[o * 4] = r; data[o * 4 + 1] = g; data[o * 4 + 2] = b; data[o * 4 + 3] = 255;
    }
  }
  for (let pass = 0; pass < 2; pass++) { // pinholes where a turned limb's voxels fall between pixels: filled from beside them
    const A = data.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const o = y * w + x;
      if (A[o * 4 + 3]) continue;
      const lr = A[(o - 1) * 4 + 3] && A[(o + 1) * 4 + 3], ud = A[(o - w) * 4 + 3] && A[(o + w) * 4 + 3];
      if (!lr && !ud) continue;
      const q = lr ? (zb[o - 1]! > zb[o + 1]! ? o - 1 : o + 1) : zb[o - w]! > zb[o + w]! ? o - w : o + w;
      for (let c = 0; c < 4; c++) data[o * 4 + c] = A[q * 4 + c]!;
      zb[o] = zb[q]!;
    }
  }
  if (pad) { // the outline: every empty pixel beside the doll
    const oc = options.outline ?? [14, 14, 18], A = data.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x;
      if (A[o * 4 + 3]) continue;
      if ((x > 0 && A[(o - 1) * 4 + 3]) || (x < w - 1 && A[(o + 1) * 4 + 3]) || (y > 0 && A[(o - w) * 4 + 3]) || (y < h - 1 && A[(o + w) * 4 + 3])) { data[o * 4] = oc[0]; data[o * 4 + 1] = oc[1]; data[o * 4 + 2] = oc[2]; data[o * 4 + 3] = 255; }
    }
  }
  return { w, h, data, ox: -x0 + pad, oy: -y0 + pad };
}

/** Draw a sprite onto a canvas with the middle of its soles at x, y, each sprite pixel `zoom` canvas pixels. */
export function drawVoxelSprite(ctx: CanvasRenderingContext2D, sprite: VoxelSprite, x: number, y: number, zoom = 1): void {
  const s = Math.max(1, Math.round(zoom)), d = sprite.data;
  let last = -1;
  for (let py = 0; py < sprite.h; py++) for (let px = 0; px < sprite.w; px++) {
    const o = (py * sprite.w + px) * 4;
    if (!d[o + 3]) continue;
    const c = (d[o]! << 16) | (d[o + 1]! << 8) | d[o + 2]!;
    if (c !== last) { ctx.fillStyle = '#' + c.toString(16).padStart(6, '0'); last = c; }
    ctx.fillRect(x + (px - sprite.ox) * s, y + (py - sprite.oy) * s, s, s);
  }
}

/** A sprite on a canvas of its own. */
export function voxelCanvas(sprite: VoxelSprite, zoom = 1): HTMLCanvasElement {
  const s = Math.max(1, Math.round(zoom)), canvas = document.createElement('canvas');
  canvas.width = sprite.w * s; canvas.height = sprite.h * s;
  drawVoxelSprite(canvas.getContext('2d')!, sprite, sprite.ox * s, sprite.oy * s, s);
  return canvas;
}
