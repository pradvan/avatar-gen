/**
 * identityPools: the old named exports for the roll pools, kept so existing
 * imports keep working. They are SPACE_CONFIG's values (config/space.ts),
 * NOT the active config: after setAvatarConfig() read getAvatarConfig().
 *
 * To change what a face can be, edit config/space.ts (or pass your own
 * config); nothing here needs touching.
 *
 * What does live here is painter-side: GARMENT_FAMILY, the garments the bust
 * and walker know how to draw and the silhouette each one uses.
 */

import { SPACE_CONFIG } from '../config/space';
import { getAvatarConfig } from '../config/active';

const S = SPACE_CONFIG;

export const SKIN_TONE_WEIGHTS: Record<string, number> = S.skinTones;
export const HAIR_COLOR_WEIGHTS: Record<string, number> = S.hairColors;
export const EYE_COLOR_WEIGHTS: Record<string, number> = S.eyeColors;
export const FACE_SHAPE_KEYS = S.faceShapes;
export const GENDER_HAIR_POOLS: Record<string, string[]> = S.hairStyles;
export const GENDER_FACIAL_HAIR_POOLS: Record<string, string[]> = S.facialHair;
export const NOSE_TYPES = S.noses;
export const DEFAULT_HAT_POOL = S.headwear;
export const DEFAULT_ACCESSORY_POOL = S.accessories;
export const HEADWEAR_CHANCE = S.chances.headwear;
export const EARRING_CHANCE = S.chances.earring;
export const SCAR_CHANCE = S.chances.scar;

/** The old per-job shape (space jobs with face pools). */
export interface JobAppearance {
  hatPool: string[];
  facialHairPool: string[];
  accessoryPool: string[];
  signatureGarments: string[];
  colorway: string;
}

const facePooled = Object.entries(S.jobs).filter(([, j]) => j.headwear || j.facialHair || j.accessories);

/** Space jobs that roll their own face (the 8 legacy NPC jobs). */
export const JOB_APPEARANCE: Record<string, JobAppearance> = Object.fromEntries(
  facePooled.map(([k, j]) => [k, {
    hatPool: j.headwear ?? S.headwear,
    facialHairPool: j.facialHair ?? [],
    accessoryPool: j.accessories ?? S.accessories,
    signatureGarments: j.garments,
    colorway: j.colorway,
  }]),
);

/** Space jobs with a signature outfit but the civilian face ('pilot'). */
export const EXTRA_SIGNATURES: Record<string, { signatureGarments: string[]; colorway: string }> = Object.fromEntries(
  Object.entries(S.jobs).filter(([k]) => !(k in JOB_APPEARANCE))
    .map(([k, j]) => [k, { signatureGarments: j.garments, colorway: j.colorway }]),
);

export const CIVILIAN_GARMENTS = S.civilian.garments;
export const CIVILIAN_COLORWAYS = S.civilian.colorways;

/** Signature garments + colorway of a job in the ACTIVE config (null = civilian). */
export function signatureFor(job: string): { signatureGarments: string[]; colorway: string } | null {
  const j = job ? getAvatarConfig().jobs[job] : undefined;
  return j ? { signatureGarments: j.garments, colorway: j.colorway } : null;
}

export const COLORWAYS: Array<{ key: string; label: string }> = S.colorways.map((o) => ({ key: o.value, label: o.label }));
export const COLORWAY_KEYS = COLORWAYS.map((c) => c.key);

/** Display name of a colorway in the ACTIVE config (the key when it has none). */
export function colorwayLabel(key: string): string {
  return getAvatarConfig().colorways.find((c) => c.value === key)?.label ?? key;
}

export { GARMENT_FAMILY, ALL_GARMENTS, type GarmentFamily } from '../config/drawable';
import { ALL_GARMENTS } from '../config/drawable';

/**
 * Legacy garment token normalization: the pre-overhaul store default was
 * 'flight_suit' (never a real ClothingType — it silently rendered as
 * 'casual'). Old saves and option lists normalize through here.
 */
export function normalizeGarment(token: string): string {
  if (token === 'flight_suit') return 'flightsuit';
  return ALL_GARMENTS.includes(token) ? token : 'casual';
}
