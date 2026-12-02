/**
 * PortraitHead: the head itself. One rounded silhouette (dome, cheeks, a jaw
 * per face shape) that every other painter fits to, plus the skin painters:
 * head, ears, neck, brows, nose and closed mouth.
 *
 * Light comes from the upper left. The head is cel shaded in four skin tones:
 * a form shadow down the far side, a shadow under the jaw, a highlight on the
 * forehead and a full outline. `lightX` (negative = lit from the left) moves
 * the form shadow, so the living portrait relights as the head turns.
 *
 * Eye beds and the mouth stay on the base tone: the blink and the talking
 * mouth repaint those patches with `skin.base`.
 *
 * PURE: functions of (geometry, palette) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { blendColors, darkenColor } from '../PortraitPalettes';
import { portraitFaceBox } from '../PortraitStyles';
import type { FaceTemplate, FeaturePlacement, HairPalette, SkinPalette } from '../PortraitTypes';

const CX = 32;

export interface HeadGeom {
  headTop: number;
  faceTop: number;
  faceHeight: number;
  headBottom: number;
  /** Widest half-width (the head is 2 * hwMax + 1 px across at the cheeks). */
  hwMax: number;
  /** Half-width of the head on row y, or -1 above or below it. */
  hw(y: number): number;
  inside(x: number, y: number): boolean;
}

interface Jaw { start: number; chin: number; pow: number; cut: number }
const JAWS: Record<string, Jaw> = {
  round: { start: 0.56, chin: 0.58, pow: 2.2, cut: 2 },
  square: { start: 0.62, chin: 0.7, pow: 2.3, cut: 2 },
  pointed: { start: 0.44, chin: 0.36, pow: 1.5, cut: 1 },
  oval: { start: 0.5, chin: 0.46, pow: 1.9, cut: 2 },
};

/** Hair styles that leave the scalp showing: the skull is drawn a row taller. */
export function showsScalp(hairStyle: string): boolean {
  return hairStyle === 'bald' || hairStyle === 'shaved' || hairStyle === 'mohawk' || hairStyle === 'buzz';
}

export function headGeomOf(template: FaceTemplate, scalp: boolean): HeadGeom {
  const headWidth = Math.floor(64 * template.widthRatio * 0.65);
  const hwMax = Math.max(8, Math.floor(headWidth / 2));
  const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
  const headBottom = faceTop + faceHeight;
  const headTop = scalp ? 9 : 10;
  const domeEnd = faceTop + 3;
  const jaw = JAWS[template.jawCurve] ?? JAWS.oval!;

  const rows: number[] = [];
  for (let y = headTop; y <= headBottom; y++) {
    let f: number;
    if (y < domeEnd) {
      const u = (y - headTop) / (domeEnd - headTop);
      f = 0.42 + 0.58 * Math.sqrt(1 - (1 - u) * (1 - u));
    } else {
      const t = (y - faceTop) / faceHeight;
      if (t <= jaw.start) f = 1;
      else {
        const v = (t - jaw.start) / (1 - jaw.start);
        f = 1 - (1 - jaw.chin) * Math.pow(v, jaw.pow);
      }
    }
    let hw = Math.round(hwMax * f);
    if (y === headBottom) hw = Math.max(2, hw - jaw.cut);
    rows.push(hw);
  }
  const hw = (y: number) => (y < headTop || y > headBottom ? -1 : rows[y - headTop]!);
  return {
    headTop, faceTop, faceHeight, headBottom, hwMax, hw,
    inside: (x, y) => Math.abs(x - CX) <= hw(y),
  };
}

/** Where the features sit, in pixels. */
export interface FaceAnchors {
  eyeY: number;
  /** Eye centres are at CX - eyeDx and CX + eyeDx. */
  eyeDx: number;
  noseY: number;
  mouthY: number;
  mouthHw: number;
}

export function faceAnchorsOf(template: FaceTemplate, placement: FeaturePlacement): FaceAnchors {
  const { faceTop, faceHeight } = portraitFaceBox(template.heightRatio);
  return {
    eyeY: Math.floor(faceTop + faceHeight * placement.eyeY),
    eyeDx: Math.floor(placement.eyeSpacing / 2),
    noseY: Math.floor(faceTop + faceHeight * placement.noseY),
    mouthY: Math.floor(faceTop + faceHeight * placement.mouthY),
    mouthHw: Math.min(3, Math.max(1, Math.floor(placement.mouthWidth / 2))),
  };
}

const TONES = ['highlight', 'base', 'shadow', 'deep'] as const;

function skinTone(g: HeadGeom, dx: number, y: number, lightX: number, scalp: boolean): number {
  const hw = g.hw(y);
  const nx = hw > 0 ? dx / hw : 0;
  const t = (y - g.faceTop) / g.faceHeight;
  const dark = lightX <= 0 ? 1 : -1; // which side the form shadow falls on
  const strength = Math.min(1, Math.abs(lightX) / 0.5);
  const s = nx * dark;

  let tone = 1;
  if (s > 0.92 - 0.14 * strength) tone = 2;
  if (-s > 0.9 && t > 0.42) tone = 2; // the lit cheek still turns away at its edge
  if (y >= g.headBottom - 1) tone = tone === 2 ? 3 : 2; // under the jaw
  if (tone !== 1) return tone;

  const hx = -dark * g.hwMax * 0.3;
  const hy = scalp ? g.headTop + 3 : g.faceTop + 3;
  const ex = (dx - hx) / (g.hwMax * 0.42);
  const ey = (y - hy) / (scalp ? 2.3 : 1.6);
  if (ex * ex + ey * ey <= 1) return 0;
  return 1;
}

export function paintHead(buf: PixelBuffer, g: HeadGeom, skin: SkinPalette, scalp: boolean, lightX = -0.5): void {
  for (let y = g.headTop; y <= g.headBottom; y++) {
    const hw = g.hw(y);
    for (let dx = -hw; dx <= hw; dx++) {
      buf.setPixel(CX + dx, y, skin[TONES[skinTone(g, dx, y, lightX, scalp)]!]);
    }
  }
  // Outline ring, one pixel outside the fill. Softer on the lit upper side.
  const lit = lightX <= 0 ? -1 : 1;
  const mid = g.faceTop + g.faceHeight * 0.6;
  for (let y = g.headTop - 1; y <= g.headBottom + 1; y++) {
    for (let x = CX - g.hwMax - 1; x <= CX + g.hwMax + 1; x++) {
      if (g.inside(x, y)) continue;
      if (!(g.inside(x - 1, y) || g.inside(x + 1, y) || g.inside(x, y - 1) || g.inside(x, y + 1))) continue;
      const soft = (x - CX) * lit > 0 && y < mid;
      buf.setPixel(x, y, soft ? skin.deep : skin.outline);
    }
  }
}

/**
 * Lines of an older face: a crease from each side of the nose toward the
 * mouth, a fold under each eye, crow's feet and two short lines on the brow.
 * All in the skin shadow tone, and clear of the eye beds and the mouth.
 */
export function paintAgeLines(buf: PixelBuffer, g: HeadGeom, a: FaceAnchors, skin: SkinPalette): void {
  for (const side of [-1, 1]) {
    const ex = CX + side * a.eyeDx;
    buf.fillRect(ex - 1, a.eyeY + 3, 3, 1, skin.shadow);
    if (g.inside(ex + side * 4, a.eyeY + 1)) buf.setPixel(ex + side * 4, a.eyeY + 1, skin.shadow);
    for (let i = 0; i < 3; i++) buf.setPixel(CX + side * (3 + (i > 0 ? 1 : 0)), a.noseY + i, skin.shadow);
  }
  buf.fillRect(CX - 5, a.eyeY - 6, 4, 1, skin.shadow);
  buf.fillRect(CX + 1, a.eyeY - 6, 5, 1, skin.shadow);
}

/** Freckles across the nose and cheeks, a mole on the cheek, or a beauty mark by the mouth. */
export function paintSkinMark(buf: PixelBuffer, mark: string, g: HeadGeom, a: FaceAnchors, skin: SkinPalette, seed: number): void {
  if (mark === 'freckles') {
    const dot = blendColors(skin.shadow, '#a05a32', 0.45);
    for (let y = a.eyeY + 3; y <= a.noseY; y++) {
      for (let dx = -a.eyeDx - 3; dx <= a.eyeDx + 3; dx++) {
        if (Math.abs(dx) < 2 || !g.inside(CX + dx + (dx < 0 ? -1 : 1), y)) continue;
        const h = ((dx * 374761393 + y * 668265263 + seed) & 0x7fffffff) / 0x7fffffff;
        if (h < 0.3) buf.setPixel(CX + dx, y, dot);
      }
    }
  } else if (mark === 'mole') {
    const side = seed % 2 ? 1 : -1;
    buf.setPixel(CX + side * (a.eyeDx + 1), a.noseY + 1, skin.outline);
  } else if (mark === 'beauty_mark') {
    const side = seed % 2 ? -1 : 1;
    buf.setPixel(CX + side * (a.mouthHw + 2), a.mouthY - 1, skin.outline);
  }
}

/** Ears hang from the eye line to the nose, just outside the cheeks. */
export function paintEars(buf: PixelBuffer, g: HeadGeom, skin: SkinPalette, eyeY: number): void {
  const top = eyeY;
  for (const side of [-1, 1]) {
    const fill = side < 0 ? skin.base : skin.shadow;
    const fold = side < 0 ? skin.shadow : skin.deep;
    const x1 = CX + side * (g.hw(top + 2) + 1);
    const x2 = x1 + side;
    const x3 = x2 + side;
    for (let i = 0; i < 5; i++) {
      const y = top + i;
      buf.setPixel(x1, y, i === 1 || i === 2 ? fold : fill);
      if (i < 4) buf.setPixel(x2, y, fill);
      else buf.setPixel(x2, y, skin.outline);
      if (i >= 1 && i <= 3) buf.setPixel(x3, y, skin.outline);
    }
    buf.setPixel(x1, top - 1, skin.outline);
    buf.setPixel(x2, top - 1, skin.outline);
    buf.setPixel(x1, top + 5, skin.outline);
  }
}

/** Where an earring hangs: under the lobe of the ear on the image left. */
export function earLobeOf(g: HeadGeom, eyeY: number): { x: number; y: number } {
  return { x: CX - (g.hw(eyeY + 2) + 2), y: eyeY + 5 };
}

/** Neck column with the chin's cast shadow falling down and to the right. */
export function paintNeck(buf: PixelBuffer, g: HeadGeom, skin: SkinPalette): void {
  const top = g.headBottom - 3;
  const bottom = 49;
  for (let y = top; y <= bottom; y++) {
    const t = (y - top) / (bottom - top);
    const hw = Math.round(6 + 2 * t * t);
    for (let dx = -hw; dx <= hw; dx++) {
      const castEdge = g.headBottom + 2 + (dx + hw) / 4;
      const cast = y <= castEdge;
      const side = dx > hw - 4;
      let c = skin.base;
      if (cast && side) c = skin.deep;
      else if (cast || side) c = skin.shadow;
      if (Math.abs(dx) === hw) c = dx > 0 ? skin.outline : skin.deep;
      buf.setPixel(CX + dx, y, c);
    }
  }
}

export function browColorOf(hair: HairPalette, skin: SkinPalette): string {
  return darkenColor(blendColors(hair.shadow, skin.deep, 0.5), 0.18);
}

export type BrowShape = 'neutral' | 'raised' | 'furrowed' | 'sad';

/** One 5px brow over the eye at (cx, eyeY). `inner` is +1 when the nose is to the right. */
export function paintBrow(buf: PixelBuffer, cx: number, eyeY: number, inner: number, shape: BrowShape, color: string): void {
  const y = eyeY - 3;
  for (let i = -2; i <= 2; i++) {
    const k = i * inner; // -2 at the outer end, +2 by the nose
    let dy = 0;
    if (shape === 'raised') dy = -1;
    else if (shape === 'furrowed') dy = k >= 1 ? 1 : k <= -2 ? -1 : 0;
    else if (shape === 'sad') dy = k >= 1 ? -1 : k <= -2 ? 1 : 0;
    buf.setPixel(cx + i, y + dy, color);
  }
}

/** The nose is drawn by its shadows: the far side of the bridge and the underside. */
export function paintNose(buf: PixelBuffer, type: string, noseY: number, skin: SkinPalette): void {
  const cx = CX;
  switch (type) {
    case 'small':
      buf.fillRect(cx, noseY, 2, 1, skin.shadow);
      buf.setPixel(cx, noseY - 1, skin.highlight);
      break;
    case 'wide':
      buf.fillRect(cx - 2, noseY, 5, 1, skin.shadow);
      buf.setPixel(cx - 2, noseY, skin.deep);
      buf.setPixel(cx + 2, noseY, skin.deep);
      buf.setPixel(cx + 2, noseY - 1, skin.shadow);
      buf.setPixel(cx, noseY - 1, skin.highlight);
      break;
    case 'pointed':
      buf.fillRect(cx + 1, noseY - 3, 1, 3, skin.shadow);
      buf.fillRect(cx, noseY, 2, 1, skin.deep);
      buf.setPixel(cx, noseY - 1, skin.highlight);
      break;
    case 'flat':
      buf.fillRect(cx - 2, noseY, 4, 1, skin.shadow);
      buf.setPixel(cx + 2, noseY, skin.deep);
      break;
    default:
      buf.fillRect(cx + 1, noseY - 2, 1, 2, skin.shadow);
      buf.fillRect(cx - 1, noseY, 3, 1, skin.shadow);
      buf.setPixel(cx + 1, noseY, skin.deep);
      buf.setPixel(cx, noseY - 1, skin.highlight);
      break;
  }
}

/** Closed mouth: a lip line, a tinted lower lip and the dip under it. */
export function paintMouthClosed(
  buf: PixelBuffer,
  mouthY: number,
  hw: number,
  skin: SkinPalette,
  gender: string,
  shape: 'neutral' | 'smile' | 'frown',
): void {
  const cx = CX;
  const line = darkenColor(blendColors(skin.deep, '#6a2028', 0.4), 0.12);
  const lip = blendColors(skin.base, '#c85060', gender === 'female' ? 0.42 : 0.16);
  if (shape === 'neutral') {
    buf.fillRect(cx - hw, mouthY, hw * 2 + 1, 1, line);
  } else {
    const corner = shape === 'smile' ? -1 : 1;
    buf.setPixel(cx - hw, mouthY + corner, line);
    buf.setPixel(cx + hw, mouthY + corner, line);
    buf.fillRect(cx - hw + 1, mouthY, Math.max(1, hw * 2 - 1), 1, line);
  }
  if (hw >= 2) {
    buf.fillRect(cx - hw + 1, mouthY + 1, hw * 2 - 1, 1, lip);
    buf.fillRect(cx - 1, mouthY + 2, 3, 1, skin.shadow);
  }
}
