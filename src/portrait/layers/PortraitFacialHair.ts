/**
 * PortraitFacialHair: beards and moustaches for the 64x64 bust.
 *
 * Every shape is cut to the jaw it grows on: rows are clipped to the head
 * silhouette, placed from the real nose and mouth rows, and leave the lips
 * clear. Solid shapes are shaded like the hair (lit from the upper left,
 * shadow on the far side and the lower edge, a few darker strands). Stubble
 * is a translucent speckle in the hair colour.
 *
 * PURE: a function of (type, palettes, seed, head geometry) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import type { HairPalette, SkinPalette } from '../PortraitTypes';
import type { FaceAnchors, HeadGeom } from './PortraitHead';

const CX = 32;

interface Row { y: number; a: number; b: number }
const span = (y: number, a: number, b: number): Row => ({ y, a, b });

function hash2(x: number, y: number, seed: number): number {
  return ((x * 374761393 + y * 668265263 + seed) & 0x7fffffff) / 0x7fffffff;
}

/** Jaw half-width on row y; rows just under the chin keep the chin's width. */
function jawAt(g: HeadGeom, y: number): number {
  if (y > g.headBottom) return Math.max(1, g.hw(g.headBottom) - (y - g.headBottom));
  return g.hw(y);
}

function paintSolid(buf: PixelBuffer, rows: Row[], pal: HairPalette, g: HeadGeom, seed: number): void {
  const set = new Set<number>();
  const key = (x: number, y: number) => (y << 7) | (x & 0x7f);
  const clipped: Row[] = [];
  for (const r of rows) {
    const j = jawAt(g, r.y);
    const a = Math.max(r.a, -j);
    const b = Math.min(r.b, j);
    if (a > b) continue;
    clipped.push(span(r.y, a, b));
    for (let dx = a; dx <= b; dx++) set.add(key(CX + dx, r.y));
  }
  const inside = (x: number, y: number) => set.has(key(x, y));
  for (const r of clipped) {
    for (let dx = r.a; dx <= r.b; dx++) {
      const x = CX + dx;
      const h = hash2(x, r.y, seed);
      let c = pal.base;
      if (!inside(x, r.y + 1) || (dx > 0 && !inside(x + 1, r.y))) c = pal.shadow;
      else if (dx > jawAt(g, r.y) * 0.55) c = pal.shadow;
      else if (h < 0.1 && inside(x, r.y - 1)) c = pal.shadow;
      else if (!inside(x, r.y - 1) && dx < 0 && inside(x, r.y + 2)) c = pal.highlight;
      buf.setPixel(x, r.y, c);
    }
  }
}

export function paintFacialHair(
  buf: PixelBuffer,
  type: string,
  hair: HairPalette,
  skin: SkinPalette,
  seed: number,
  g: HeadGeom,
  anchors: FaceAnchors,
): void {
  void skin;
  const chin = g.headBottom;
  const mouth = anchors.mouthY;
  const nose = anchors.noseY;
  const lipHw = anchors.mouthHw + 1;
  const solid = (rows: Row[]) => paintSolid(buf, rows, hair, g, seed);

  const moustache = (reach: number): Row[] => [
    span(nose + 1, -reach + 1, -1), span(nose + 1, 1, reach - 1),
    span(nose + 2, -reach, -1), span(nose + 2, 1, reach),
    span(nose + 3, -reach, -reach + 2), span(nose + 3, reach - 2, reach),
  ];
  const chinTuft = (hw: number): Row[] => {
    const rows: Row[] = [];
    for (let y = mouth + 2; y <= chin + 1; y++) {
      const fromEnd = chin + 1 - y;
      rows.push(span(y, -Math.min(hw, fromEnd + 2), Math.min(hw, fromEnd + 2)));
    }
    return rows;
  };

  switch (type) {
    case 'stubble': {
      for (let y = nose + 1; y <= chin; y++) {
        const j = jawAt(g, y);
        for (let dx = -j; dx <= j; dx++) {
          if (y >= mouth - 1 && y <= mouth + 1 && Math.abs(dx) <= lipHw) continue;
          if (y < mouth - 1 && Math.abs(dx) < j - 3 && Math.abs(dx) > lipHw + 1) continue;
          const h = hash2(CX + dx, y, seed);
          if (h > 0.6) continue;
          buf.setPixel(CX + dx, y, hair.shadow, h < 0.2 ? 0.42 : 0.26);
        }
      }
      return;
    }
    case 'goatee':
      solid(chinTuft(4));
      return;
    case 'mustache':
      solid(moustache(6));
      return;
    case 'full_beard': {
      const rows: Row[] = [];
      for (let y = anchors.eyeY + 2; y <= chin + 2; y++) {
        const j = jawAt(g, y);
        if (y <= nose) {
          rows.push(span(y, -j, -j + 2), span(y, j - 2, j));
        } else if (y >= mouth - 1 && y <= mouth + 1) {
          rows.push(span(y, -j, -lipHw - 1), span(y, lipHw + 1, j));
        } else if (y < mouth - 1) {
          const inner = Math.max(1, j - 3 - (y - nose) * 3);
          rows.push(span(y, -j, -inner), span(y, inner, j));
        } else {
          rows.push(span(y, -j, j));
        }
      }
      solid(rows);
      return;
    }
    case 'mutton_chops': {
      const rows: Row[] = [];
      for (let y = anchors.eyeY + 1; y <= chin - 2; y++) {
        const j = jawAt(g, y);
        const thick = y > nose ? 4 : y > anchors.eyeY + 3 ? 3 : 2;
        rows.push(span(y, -j, -j + thick - 1), span(y, j - thick + 1, j));
      }
      solid(rows);
      return;
    }
    case 'soul_patch':
      solid([span(mouth + 2, -1, 1), span(mouth + 3, -1, 1), span(mouth + 4, 0, 0)]);
      return;
    case 'van_dyke':
      solid([...moustache(5), ...chinTuft(2)]);
      return;
    case 'handlebar':
      solid([
        span(nose, -8, -7), span(nose, 7, 8),
        span(nose + 1, -8, -6), span(nose + 1, 6, 8),
        span(nose + 2, -7, -1), span(nose + 2, 1, 7),
        span(nose + 3, -6, -1), span(nose + 3, 1, 6),
      ]);
      return;
    case 'chinstrap': {
      const rows: Row[] = [];
      for (let y = anchors.eyeY + 2; y <= chin + 1; y++) {
        const j = jawAt(g, y);
        if (y >= chin - 1) rows.push(span(y, -j, j));
        else rows.push(span(y, -j, -j + 1), span(y, j - 1, j));
      }
      solid(rows);
      return;
    }
    default:
      return;
  }
}
