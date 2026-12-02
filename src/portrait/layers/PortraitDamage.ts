/**
 * PortraitDamage — deterministic face-damage painter (D2).
 *
 * Implements the shared `faceDamage` vocabulary on 64×64 front-view geometry.
 * Hurt side = character's RIGHT (left side of the canvas when facing camera) so
 * it matches the walker's right-facing profile eye. Same palette, same marks,
 * same escalation — no bleeding-eye trails, no solid black socket masks.
 *
 * NO RNG. Drawn AFTER features/facialHair and BEFORE frontHair/
 * headwear/accessories so hats/glasses occlude marks beneath them (D7).
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { darkenColor } from '../PortraitPalettes';
import { portraitFaceBox } from '../PortraitStyles';
import type { DamageLevel } from '../../damage/damageLevel';
import { FACE_DAMAGE, hasFaceMark } from '../../damage/faceDamage';

const CX = 32;
const PORTRAIT_SIZE = 64;

const { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;

interface DamageGeom {
  heightRatio: number;
  eyeYFrac: number;    // featurePlacement.eyeY
  eyeSpacing: number;
  noseYFrac: number;
  mouthYFrac: number;
  clothOutline: string;
}

/**
 * Paint face damage. `geom` is derived from the resolved appearance (kept
 * structural so this stays dependency-light). Levels are additive via
 * `hasFaceMark` — the same gates the walker uses.
 */
export function paintPortraitDamage(buf: PixelBuffer, level: DamageLevel, geom: DamageGeom): void {
  if (!level) return;

  const { faceTop, faceHeight } = portraitFaceBox(geom.heightRatio);
  const eyeY = Math.floor(faceTop + faceHeight * geom.eyeYFrac);
  const half = Math.floor(geom.eyeSpacing / 2);
  // Character's RIGHT eye sits on the LEFT of a front-facing portrait (matches
  // the walker's right-facing profile eye / forward cheek).
  const hurtEyeX = CX - half;
  const browY = eyeY - 4;
  const cheekY = eyeY + 5;
  // Cheek is outward of the hurt eye (toward the image left / character right).
  const cheekX = hurtEyeX - 3;
  const mouthY = Math.floor(faceTop + faceHeight * geom.mouthYFrac);
  const chinY = faceTop + faceHeight;

  const px = (x: number, y: number, c: string) => {
    if (x >= 0 && x < PORTRAIT_SIZE && y >= 0 && y < PORTRAIT_SIZE) buf.setPixel(x, y, c);
  };

  // --- L1: cheek cut + brow bruise (hurt eye) --------------------------------
  if (hasFaceMark(level, 'cheekCut')) {
    // Slash nick on the outer cheek (bright + short drip).
    buf.fillRect(cheekX, cheekY, 1, 2, BLOOD2);
    px(cheekX, cheekY + 2, BLOOD);
    px(cheekX + 1, cheekY + 2, BLOOD);
  }
  if (hasFaceMark(level, 'browBruise')) {
    buf.fillRect(hurtEyeX - 1, browY, 2, 1, BRUISE);
    px(hurtEyeX + 1, browY, BRUISE2);
  }

  // --- L2: socket bruise (same eye), worsen cut, lip, brow swell, collar -----
  if (hasFaceMark(level, 'socketBruise')) {
    // Bag + corners — never a blood trail from the pupil.
    px(hurtEyeX - 2, eyeY, BRUISE);                     // outer corner
    px(hurtEyeX + 2, eyeY, BRUISE);                     // inner corner
    buf.fillRect(hurtEyeX - 1, eyeY + 2, 3, 1, BRUISE2); // bag under eye
    px(hurtEyeX - 2, eyeY + 3, BRUISE);                 // puffy cheekbone
  }
  if (hasFaceMark(level, 'cheekWorsen')) {
    px(cheekX, cheekY + 3, BLOOD);
    px(cheekX + 1, cheekY + 2, BLOOD);
  }
  if (hasFaceMark(level, 'splitLip')) {
    buf.fillRect(CX - 1, mouthY, 3, 1, BLOOD2);
  }
  if (hasFaceMark(level, 'foreheadSwell')) {
    buf.fillRect(hurtEyeX - 1, browY - 2, 3, 1, BRUISE);
  }
  if (hasFaceMark(level, 'collarStain')) {
    buf.fillRect(CX - 1, chinY + 2, 2, 1, BLOOD2);
    px(CX - 1, chinY + 3, BLOOD);
  }

  // --- L3: mottled black eye (same eye), smear, chin, torn cloth -------------
  if (hasFaceMark(level, 'blackEye')) {
    // Mottled swollen bruise — leave iris/pupil row center alone.
    buf.fillRect(hurtEyeX - 1, eyeY - 2, 3, 1, BRUISE);   // swollen lid
    px(hurtEyeX - 2, eyeY - 1, BRUISE);
    px(hurtEyeX + 2, eyeY - 1, BRUISE);
    px(hurtEyeX - 2, eyeY, BLACKEYE);                     // outer deep bruise
    px(hurtEyeX + 2, eyeY, BRUISE);                       // inner corner
    buf.fillRect(hurtEyeX - 1, eyeY + 2, 3, 1, BLACKEYE); // heavy under-eye bag
    px(hurtEyeX - 2, eyeY + 3, BRUISE);                   // puffy cheekbone
    px(hurtEyeX + 2, eyeY + 2, BRUISE2);                  // soft inner bag
  }
  if (hasFaceMark(level, 'cheekSmear')) {
    buf.fillRect(cheekX, cheekY - 1, 1, 2, BLOOD);
    px(cheekX - 1, cheekY, BLOOD2);
    px(cheekX, cheekY + 1, BLOOD);
  }
  if (hasFaceMark(level, 'chinNick')) {
    px(CX, mouthY + 2, BLOOD2);
  }
  if (hasFaceMark(level, 'tornCloth')) {
    // Ragged gash: offset frays + hole + blood (not a flat black bar).
    buf.fillRect(CX - 2, chinY + 2, 1, 7, TORN);
    buf.fillRect(CX + 1, chinY + 3, 1, 6, TORN);
    buf.fillRect(CX - 1, chinY + 2, 2, 7, darkenColor(geom.clothOutline, 0.15));
    buf.fillRect(CX, chinY + 4, 1, 4, BLOOD);
    px(CX, chinY + 8, BLOOD2);
  }
}

/** Adapter used by the generator: build the geometry from a DerivedAppearance. */
export function damageGeomOf(d: {
  faceTemplate: { heightRatio: number };
  featurePlacement: { eyeY: number; eyeSpacing: number; noseY: number; mouthY: number };
  clothingPalette: { outline?: string; primary: string };
}): DamageGeom {
  return {
    heightRatio: d.faceTemplate.heightRatio,
    eyeYFrac: d.featurePlacement.eyeY,
    eyeSpacing: d.featurePlacement.eyeSpacing,
    noseYFrac: d.featurePlacement.noseY,
    mouthYFrac: d.featurePlacement.mouthY,
    clothOutline: d.clothingPalette.outline ?? darkenColor(d.clothingPalette.primary, 0.5),
  };
}
