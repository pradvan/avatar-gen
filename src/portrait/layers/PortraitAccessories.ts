/**
 * PortraitAccessories: eyewear, patches, jewellery and the like.
 *
 * Everything is placed from the face it sits on (eye line, eye spacing, nose,
 * mouth, head width), so lenses centre on the pupils and straps reach the
 * edge of the head whatever the face shape.
 *
 * PURE: a function of (accessory, face geometry) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { blendColors } from '../PortraitPalettes';
import type { SkinPalette } from '../PortraitTypes';
import type { FaceAnchors, HeadGeom } from './PortraitHead';

const CX = 32;

export interface AccessoryContext {
  g: HeadGeom;
  anchors: FaceAnchors;
  skin: SkinPalette;
  scarSide: 'left' | 'right';
  earsHidden: boolean;
  lobe: { x: number; y: number };
}

/** A 7x5 lens frame with cut corners around the eye at (ex, ey). */
function lensFrame(buf: PixelBuffer, ex: number, ey: number, frame: string, fill?: string, fillAlpha = 1): void {
  if (fill) {
    buf.fillRect(ex - 2, ey - 2, 5, 5, fill, fillAlpha);
    buf.fillRect(ex - 3, ey - 1, 7, 3, fill, fillAlpha);
  }
  buf.fillRect(ex - 2, ey - 2, 5, 1, frame);
  buf.fillRect(ex - 2, ey + 2, 5, 1, frame);
  buf.fillRect(ex - 3, ey - 1, 1, 3, frame);
  buf.fillRect(ex + 3, ey - 1, 1, 3, frame);
}

/** Bridge between the lenses and the arms out to the temples. */
function bridgeAndArms(buf: PixelBuffer, c: AccessoryContext, y: number, color: string): void {
  const { eyeDx } = c.anchors;
  const edge = c.g.hw(y) + 1;
  buf.fillRect(CX - eyeDx + 4, y, eyeDx * 2 - 7, 1, color);
  buf.fillRect(CX - edge, y, edge - eyeDx - 3, 1, color);
  buf.fillRect(CX + eyeDx + 4, y, edge - eyeDx - 3, 1, color);
}

export function paintAccessory(buf: PixelBuffer, accessory: string, c: AccessoryContext): void {
  const { eyeY, eyeDx, noseY, mouthY } = c.anchors;
  const exL = CX - eyeDx;
  const exR = CX + eyeDx;
  const hwEye = c.g.hw(eyeY);

  switch (accessory) {
    case 'glasses': {
      const frame = '#26262e';
      for (const ex of [exL, exR]) {
        lensFrame(buf, ex, eyeY, frame, '#c8e0f0', 0.14);
        buf.setPixel(ex - 2, eyeY - 1, '#ffffff', 0.55);
      }
      bridgeAndArms(buf, c, eyeY - 1, frame);
      break;
    }
    case 'shades': {
      const frame = '#0c0c12';
      for (const ex of [exL, exR]) {
        lensFrame(buf, ex, eyeY, frame, '#181820');
        buf.setPixel(ex - 2, eyeY - 1, '#6a7890');
        buf.setPixel(ex - 1, eyeY, '#3c4658');
      }
      bridgeAndArms(buf, c, eyeY - 1, frame);
      break;
    }
    case 'visor': {
      const w = hwEye + 1;
      buf.fillRect(CX - w, eyeY - 3, w * 2 + 1, 6, '#003344');
      buf.fillRect(CX - w, eyeY - 3, w * 2 + 1, 1, '#00aacc');
      buf.fillRect(CX - w, eyeY + 2, w * 2 + 1, 1, '#001c28');
      for (let dx = -w + 1; dx <= w - 1; dx += 2) buf.setPixel(CX + dx, eyeY, '#004a5c');
      buf.fillRect(CX - w + 2, eyeY - 2, 4, 1, '#40d8f0');
      buf.setPixel(CX - w + 2, eyeY - 1, '#40d8f0');
      break;
    }
    case 'goggles': {
      const w = hwEye + 1;
      buf.fillRect(CX - w, eyeY - 1, w * 2 + 1, 2, '#2a2420');
      for (const ex of [exL, exR]) {
        lensFrame(buf, ex, eyeY, '#5a4630', '#40a0b0');
        buf.fillRect(ex - 2, eyeY + 1, 5, 1, '#2c7c8c');
        buf.setPixel(ex - 2, eyeY - 1, '#c0f0f8');
        buf.setPixel(ex - 1, eyeY - 1, '#80d0e0');
      }
      buf.fillRect(CX - eyeDx + 4, eyeY, eyeDx * 2 - 7, 1, '#5a4630');
      break;
    }
    case 'eyepatch':
    case 'eyepatch_right': {
      const ex = accessory === 'eyepatch' ? exL : exR;
      const w = c.g.hw(eyeY - 2) + 1;
      buf.fillRect(CX - w, eyeY - 2, w * 2 + 1, 1, '#2a2a30');
      buf.fillRect(ex - 2, eyeY - 2, 5, 5, '#16161a');
      buf.fillRect(ex - 3, eyeY - 1, 7, 3, '#16161a');
      buf.fillRect(ex - 2, eyeY - 2, 4, 1, '#34343c');
      buf.setPixel(ex - 3, eyeY - 1, '#34343c');
      break;
    }
    case 'earring': {
      if (c.earsHidden) break;
      buf.setPixel(c.lobe.x, c.lobe.y, '#e8c060');
      buf.setPixel(c.lobe.x, c.lobe.y + 1, '#d8a840');
      buf.setPixel(c.lobe.x, c.lobe.y + 2, '#a08030');
      break;
    }
    case 'scar': {
      const left = c.scarSide === 'left';
      const x0 = CX + (left ? -(eyeDx + 3) : eyeDx + 3);
      const cut = blendColors(c.skin.deep, '#a04848', 0.5);
      for (let i = 0; i < 6; i++) {
        const x = x0 + (left ? i : -i) * 0.5;
        buf.setPixel(Math.round(x), eyeY + 2 + i, cut);
      }
      buf.setPixel(x0 + (left ? -1 : 1), eyeY + 3, c.skin.highlight);
      break;
    }
    case 'cybernetic': {
      const x = CX + hwEye - 2;
      buf.fillRect(x, eyeY - 4, 3, 8, '#5a5f68');
      buf.fillRect(x, eyeY - 4, 1, 8, '#808892');
      buf.fillRect(x + 2, eyeY - 4, 1, 8, '#3a3e46');
      buf.setPixel(x + 1, eyeY - 2, '#00e0e0');
      buf.setPixel(x + 1, eyeY + 1, '#00e0e0');
      break;
    }
    case 'mask': {
      const metal = '#5a626c';
      const dark = '#3a4048';
      const light = '#7a828c';
      const top = noseY - 1;
      const bottom = c.g.headBottom;
      for (let y = top; y <= bottom; y++) {
        const hw = Math.min(7, Math.max(2, c.g.hw(y) - 1));
        buf.fillRect(CX - hw, y, hw * 2 + 1, 1, y === top ? light : y === bottom ? dark : metal);
        if (y > top) buf.setPixel(CX + hw, y, dark);
      }
      buf.fillRect(CX - 2, noseY + 2, 5, 4, dark);
      buf.setPixel(CX - 1, noseY + 3, light);
      buf.setPixel(CX + 1, noseY + 3, light);
      const edge = c.g.hw(noseY) + 1;
      buf.fillRect(CX - edge, noseY, edge - 7, 1, dark);
      buf.fillRect(CX + 8, noseY, edge - 7, 1, dark);
      break;
    }
    case 'monocle': {
      const gold = '#c8a040';
      lensFrame(buf, exR, eyeY, gold, '#a0d0e8', 0.25);
      buf.setPixel(exR - 2, eyeY - 1, '#ffffff', 0.6);
      for (let i = 0; i < 7; i++) buf.setPixel(exR + 3 + (i > 3 ? 1 : 0), eyeY + 2 + i, i % 2 ? '#8a6820' : gold);
      break;
    }
    case 'cigar': {
      const x0 = CX + 2;
      buf.fillRect(x0, mouthY, 9, 2, '#8a5830');
      buf.fillRect(x0, mouthY + 1, 9, 1, '#5c3418');
      buf.fillRect(x0 + 6, mouthY, 1, 2, '#d8b048');
      buf.fillRect(x0 + 9, mouthY, 1, 2, '#f08030');
      buf.setPixel(x0 + 10, mouthY, '#f8d060');
      buf.setPixel(x0 + 11, mouthY - 2, '#9098a0', 0.7);
      buf.setPixel(x0 + 12, mouthY - 4, '#b0b8c0', 0.5);
      buf.setPixel(x0 + 11, mouthY - 6, '#c8d0d8', 0.35);
      break;
    }
    case 'necklace': {
      const y = c.g.headBottom + 4;
      const gold = '#d8b050';
      const shade = '#8a6820';
      for (let dx = -6; dx <= 6; dx++) {
        const drop = Math.abs(dx) < 2 ? 3 : Math.abs(dx) < 4 ? 2 : Math.abs(dx) < 6 ? 1 : 0;
        buf.setPixel(CX + dx, y + drop, Math.abs(dx) % 2 ? shade : gold);
      }
      buf.fillRect(CX - 1, y + 4, 3, 2, gold);
      buf.setPixel(CX, y + 6, gold);
      buf.setPixel(CX, y + 5, shade);
      break;
    }
    case 'nose_ring': {
      const metal = '#d8b050';
      buf.setPixel(CX + 1, noseY + 1, metal);
      buf.setPixel(CX + 2, noseY + 1, '#8a6820');
      buf.setPixel(CX + 2, noseY, metal);
      break;
    }
  }
}
