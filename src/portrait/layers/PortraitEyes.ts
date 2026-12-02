/**
 * PortraitEyes: the eyes of the 64x64 bust, in several shapes.
 *
 * Every shape hangs from the same (cx, cy) anchor and stays inside the same
 * 5-wide bed, so brows, glasses, eyepatch and damage sit the same on all of
 * them. Rows are relative to cy:
 *
 *   round   lid -1, whites 0, iris 0..1          the default 5x3 eye
 *   large   lid -2, whites -1..0, iris -1..1     a taller, open eye
 *   narrow  lid 0, whites 1, iris 1              a low, relaxed 5x2 eye
 *   almond  lid 0 with the outer end lifted and the inner corner folded
 *           down over the white, iris 1          a smooth single lid
 *   small   3 wide: lid -1, iris 0               a small dark eye
 *
 * `inner` is +1 when the nose is to the right of this eye, -1 when it is to
 * the left, so one-sided shapes mirror.
 *
 * PURE: a function of (cx, cy, palette, shape, gaze) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { darkenColor } from '../PortraitPalettes';
import type { EyePalette, SkinPalette } from '../PortraitTypes';

const LID = '#20202a';

export const EYE_SHAPES = ['round', 'large', 'narrow', 'almond', 'small'] as const;
export type EyeShape = (typeof EYE_SHAPES)[number];

export function eyeShapeOf(v: string | undefined): EyeShape {
  return (EYE_SHAPES as readonly string[]).includes(v ?? '') ? (v as EyeShape) : 'round';
}

/** Rows the brow sits above the eye line: a tall eye pushes it up one. */
export function browLiftOf(shape: string | undefined): number {
  return eyeShapeOf(shape) === 'large' ? 1 : 0;
}

function clampi(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** The white, toned down a step so it does not glow against dark skin. */
function scleraOf(pal: EyePalette, shade: number): string {
  const s = pal.sclera ?? '#e8e0d8';
  if (s === '#102020') return s; // cybernetic stays dark
  return darkenColor(s, shade);
}

function gazeXOf(gazeX: number): number {
  return clampi(Math.round(gazeX), -1, 1);
}

/** Lid plus the whites. The iris is painted on top (its own layer when animated). */
export function paintEyeSocket(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  pal: EyePalette,
  shape: string = 'round',
  inner = 1,
): void {
  const white = scleraOf(pal, 0.1);
  const dim = scleraOf(pal, 0.28);
  switch (eyeShapeOf(shape)) {
    case 'large':
      buf.fillRect(cx - 2, cy - 2, 5, 1, LID);
      buf.fillRect(cx - 2, cy - 1, 5, 2, white);
      buf.fillRect(cx - 1, cy + 1, 3, 1, dim);
      break;
    case 'narrow':
      buf.fillRect(cx - 2, cy, 5, 1, LID);
      buf.fillRect(cx - 2, cy + 1, 5, 1, white);
      break;
    case 'almond':
      buf.fillRect(cx - 2, cy, 5, 1, LID);
      buf.setPixel(cx - 2 * inner, cy - 1, LID);
      buf.fillRect(cx - 2, cy + 1, 5, 1, white);
      buf.setPixel(cx + 2 * inner, cy + 1, LID);
      break;
    case 'small':
      buf.fillRect(cx - 1, cy - 1, 3, 1, LID);
      buf.fillRect(cx - 1, cy, 3, 1, white);
      break;
    default:
      buf.fillRect(cx - 2, cy - 1, 5, 1, LID);
      buf.fillRect(cx - 2, cy, 5, 1, white);
      buf.fillRect(cx - 1, cy + 1, 3, 1, dim);
      break;
  }
}

/** Iris, pupil and catchlight, shifted one pixel either way for gaze. */
export function paintEyeIris(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  pal: EyePalette,
  gazeX: number,
  _gazeY: number,
  shape: string = 'round',
  inner = 1,
): void {
  const gx = gazeXOf(gazeX);
  const x0 = cx - 1 + gx;
  const shade = darkenColor(pal.iris, 0.25);
  switch (eyeShapeOf(shape)) {
    case 'large':
      buf.fillRect(x0, cy - 1, 3, 3, pal.iris);
      buf.fillRect(x0 + 1, cy - 1, 1, 2, pal.pupil);
      buf.fillRect(x0, cy + 1, 3, 1, shade);
      buf.setPixel(x0, cy - 1, pal.highlight);
      break;
    case 'narrow':
      buf.fillRect(x0, cy + 1, 3, 1, pal.iris);
      buf.setPixel(x0 + 1, cy + 1, pal.pupil);
      buf.setPixel(x0, cy + 1, pal.highlight);
      break;
    case 'almond': {
      // The folded inner corner hides the iris when the eye looks that way.
      for (let i = 0; i < 3; i++) {
        const x = x0 + i;
        if (x === cx + 2 * inner) continue;
        buf.setPixel(x, cy + 1, i === 1 ? pal.pupil : pal.iris);
      }
      if (x0 !== cx + 2 * inner) buf.setPixel(x0, cy + 1, pal.highlight);
      break;
    }
    case 'small':
      buf.setPixel(cx + gx, cy, pal.pupil);
      if (gx === 0) buf.setPixel(cx - 1, cy, pal.iris);
      break;
    default:
      buf.fillRect(x0, cy, 3, 2, pal.iris);
      buf.fillRect(x0 + 1, cy, 1, 2, pal.pupil);
      buf.setPixel(x0 + 2, cy + 1, shade);
      buf.setPixel(x0, cy, pal.highlight);
      break;
  }
}

/** Static portrait: socket + iris in one pass. */
export function paintEye(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  pal: EyePalette,
  gazeX = 0,
  gazeY = 0,
  shape: string = 'round',
  inner = 1,
): void {
  paintEyeSocket(buf, cx, cy, pal, shape, inner);
  paintEyeIris(buf, cx, cy, pal, gazeX, gazeY, shape, inner);
}

/**
 * Blink over the eye bed. Closed = skin with the lash line on the eye's
 * bottom row. Half = the lid dropped one row over the top of the eye.
 * down: the eye looks down (a script, a console): at half way the pupil shows
 * under the lowered lid. An eye one row tall has no half way, so its lid closes.
 */
export function paintEyeBlink(
  buf: PixelBuffer,
  cx: number,
  cy: number,
  pal: EyePalette,
  skin: SkinPalette,
  blinkProgress: number,
  shape: string = 'round',
  inner = 1,
  down = false,
): void {
  const s = eyeShapeOf(shape);
  if (blinkProgress <= 0.35) {
    paintEyeSocket(buf, cx, cy, pal, s, inner);
    return;
  }
  const hw = s === 'small' ? 1 : 2;
  const bottom = s === 'small' ? cy : cy + 1;
  const lidRow = s === 'large' ? cy - 2 : s === 'narrow' || s === 'almond' ? cy : cy - 1;
  if (blinkProgress >= 0.85 || bottom - lidRow < 2) {
    buf.fillRect(cx - 2, cy - 2, 5, 4, skin.base);
    buf.fillRect(cx - hw, bottom, hw * 2 + 1, 1, LID);
    return;
  }
  // Half closed: skin down to the dropped lid, the lower part of the eye stays.
  const half = lidRow + (s === 'large' ? 2 : 1);
  buf.fillRect(cx - 2, cy - 2, 5, half - (cy - 2), skin.base);
  buf.fillRect(cx - hw, half, hw * 2 + 1, 1, LID);
  buf.fillRect(cx - 1, half + 1, 3, bottom - half, scleraOf(pal, 0.28));
  if (down) buf.setPixel(cx, bottom, pal.pupil);
}
