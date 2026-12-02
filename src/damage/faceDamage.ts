/**
 * faceDamage — ONE face-damage vocabulary for walker + portrait.
 *
 * Both renderers paint the same marks, same palette, same escalation. Geometry
 * differs (side-view 24×28 vs front 64×64) but the *story* of the face matches:
 *
 *   0 clean
 *   1 cheek cut + brow bruise (hurt eye's brow)
 *   2 socket bruise on the SAME eye (no blood trail from the pupil) +
 *     longer cheek cut + split lip + forehead swell + short collar stain
 *   3 mottled black-eye bag on that SAME eye (pupil stays readable) +
 *     cheek smear + chin nick + torn cloth
 *
 * Hurt side = the character's right (walker's visible right-facing profile eye;
 * portrait leftEye = character's right when facing the camera).
 *
 * PURE — no DOM, no RNG. Painters import palette + which marks fire at a level.
 */

import type { DamageLevel } from './damageLevel';

/** Shared pixel palette (walker applyDamage + PortraitDamage). */
export const FACE_DAMAGE = {
  BLOOD: '#8a1414',
  BLOOD2: '#c02424',
  BRUISE: '#4a2c48',
  BRUISE2: '#6a3a58',
  BLACKEYE: '#241018',
  TORN: '#17171b',
} as const;

/**
 * Semantic marks both painters implement. Order is documentation only —
 * painters apply whatever their level gates include.
 */
export type FaceDamageMark =
  | 'cheekCut'       // L1+: nick on the forward/right cheek
  | 'browBruise'     // L1+: bruise on the hurt-eye brow
  | 'socketBruise'   // L2+: bag + corners around hurt eye (never blood-from-pupil)
  | 'cheekWorsen'    // L2+: jaw streak extending the cheek cut
  | 'splitLip'       // L2+
  | 'foreheadSwell'  // L2+
  | 'collarStain'    // L2+: short collar/chest stain
  | 'blackEye'       // L3: mottled bruise around the same hurt eye
  | 'cheekSmear'     // L3: short blood smear near the cheek cut
  | 'chinNick'       // L3
  | 'tornCloth';     // L3: ragged garment gash

const L1: FaceDamageMark[] = ['cheekCut', 'browBruise'];
const L2: FaceDamageMark[] = [...L1, 'socketBruise', 'cheekWorsen', 'splitLip', 'foreheadSwell', 'collarStain'];
const L3: FaceDamageMark[] = [...L2, 'blackEye', 'cheekSmear', 'chinNick', 'tornCloth'];

/** Marks active at a damage level (additive, deterministic). */
export function faceDamageMarks(level: DamageLevel | number): ReadonlySet<FaceDamageMark> {
  const n = level | 0;
  if (n >= 3) return new Set(L3);
  if (n >= 2) return new Set(L2);
  if (n >= 1) return new Set(L1);
  return new Set();
}

export function hasFaceMark(level: DamageLevel | number, mark: FaceDamageMark): boolean {
  return faceDamageMarks(level).has(mark);
}
