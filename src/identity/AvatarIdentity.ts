/**
 * AvatarIdentity — one person, every renderer.
 *
 * PURE domain code (no React/Phaser/DOM/localStorage/Date.now/Math.random).
 *
 * `resolveIdentity(seed, overrides?)` is the ONLY way an appearance is
 * rolled anywhere in the game. It IS the old
 * `CharacterPortraitGenerator.deriveAppearance` moved out of the generator:
 * the RNG consumption order is preserved VERBATIM (so every existing
 * seed-derived face stays stable), with the new rolls (clothingColor)
 * APPENDED at the end of the sequence. The existing "always consume, then
 * override" pattern is kept — overriding any one field never shifts another.
 *
 * Two thin adapters — `portraitParamsOf` and `walkerAppearanceOf` — are the
 * ONLY field-mapping code between an identity and the two renderers.
 * `applyGearVisual` merges equipped suit/head/accessory item visuals over a
 * base identity.
 */

import { SeededRNG } from '../core/SeededRNG';
import type { JawCurve, PortraitParams } from '../portrait/PortraitTypes';
import { factionKey, type FactionArchetype } from '../factions/factions';
import { getAvatarConfig, jobFacePools } from '../config/active';
import { EYEWEAR } from './slots'; // accessories that already sit on the eyes (no glasses on top of these)

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AvatarIdentity {
  seed: number;
  job: string;             // '' = jobless civilian
  gender: string;          // "male" | "female" | "androgynous"
  skinTone: string;        // SKIN_PALETTES key
  hairStyle: string;
  hairColor: string;       // HAIR_PALETTES key
  facialHair: string;
  eyeColor: string;        // portrait-only render, still canonical
  headwear: string;
  clothing: string;        // ClothingType garment
  clothingColor: string;   // CLOTHING_PALETTES colorway key
  accessories: string[];   // AccessoryType[] (walker renders the readable subset)
  /** Creed ink for insignia / backdrop — not a cloth dye. */
  factionArchetype?: FactionArchetype;
}

/** Portrait-only micro-features — still canonical (same seed, same nose). */
export interface IdentityDetail {
  noseType: string;
  faceShape: JawCurve;
  faceWidthJitter: number;
  faceHeightJitter: number;
  hasScar: boolean;
  scarSide: 'left' | 'right';
  /** Eye shape (PortraitEyes): round, large, narrow, almond, small. */
  eyeShape: string;
  /** adult or older. */
  age: string;
  /** none, freckles, mole, beauty_mark. */
  skinMark: string;
}

export interface ResolvedAvatar extends AvatarIdentity {
  detail: IdentityDetail;
}

/**
 * A stored identity: everything a save persists about a person's look.
 * `battleArenaStore.AvatarConfig` and `galaxy.AvatarSpec` are BOTH this type
 * (aliases kept at their old homes) — one interface owns the field list.
 * Accessories are intentionally absent: player accessories come ONLY from
 * items; NPC accessories stay seed-rolled flavor.
 *
 * Optional detail fields (`faceShape`, `hasScar`) are form/creator pins —
 * when absent the resolver still seed-rolls them (RNG order unchanged).
 */
export type StoredIdentity = Omit<AvatarIdentity, 'seed' | 'accessories'> & {
  faceShape?: JawCurve;
  hasScar?: boolean;
  eyeShape?: string;
  age?: string;
  skinMark?: string;
};

/** Overrides accepted by the resolver — identity fields + detail pins. */
export type IdentityOverrides = Partial<AvatarIdentity> & {
  faceShape?: JawCurve;
  hasScar?: boolean;
  eyeShape?: string;
  age?: string;
  skinMark?: string;
  /** A nose from the config's `noses`. */
  noseType?: string;
  /** Head stretch: added to the face template's width ratio, clamped to -0.05..0.05 (the seed's own range). */
  faceWidthJitter?: number;
  /** Head stretch: added to the face template's height ratio, clamped to -0.03..0.03. */
  faceHeightJitter?: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Strip a resolved identity down to its storable core (specs, saves). */
export function toStoredIdentity(id: AvatarIdentity | ResolvedAvatar): StoredIdentity {
  const base: StoredIdentity = {
    job: id.job,
    gender: id.gender,
    skinTone: id.skinTone,
    hairStyle: id.hairStyle,
    hairColor: id.hairColor,
    facialHair: id.facialHair,
    eyeColor: id.eyeColor,
    headwear: id.headwear,
    clothing: id.clothing,
    clothingColor: id.clothingColor,
  };
  if (id.factionArchetype) base.factionArchetype = id.factionArchetype;
  if ('detail' in id && id.detail) {
    base.faceShape = id.detail.faceShape;
    base.hasScar = id.detail.hasScar;
    base.eyeShape = id.detail.eyeShape;
    base.age = id.detail.age;
    base.skinMark = id.detail.skinMark;
  } else if ('faceShape' in id && (id as StoredIdentity).faceShape) {
    base.faceShape = (id as StoredIdentity).faceShape;
    if ((id as StoredIdentity).hasScar !== undefined) {
      base.hasScar = (id as StoredIdentity).hasScar;
    }
  }
  return base;
}

// ---------------------------------------------------------------------------
// pickWeighted — exact copy of PortraitTemplates.pickWeighted (kept local so
// the resolver has zero data-class dependencies)
// ---------------------------------------------------------------------------


/** Eye shape weights when a config does not set `eyeShapes`. */
export const DEFAULT_EYE_SHAPES: Record<string, number> = { round: 4, almond: 2, large: 1.5, narrow: 1.5, small: 1 };

function pickWeighted(weights: Record<string, number>, rngValue: number): string {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let cumulative = 0;
  const target = rngValue * total;
  for (const [key, weight] of entries) {
    cumulative += weight;
    if (target <= cumulative) return key;
  }
  return entries[0][0];
}

/** Cumulative pick with strict `<` (space: < 0.45 male, < 0.9 female, else androgynous). */
function pickGender(weights: Record<string, number>, r: number): string {
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let cumulative = 0;
  for (const [key, weight] of entries) {
    cumulative += weight;
    if (r * total < cumulative) return key;
  }
  return entries[entries.length - 1]![0];
}

// ---------------------------------------------------------------------------
// The resolver
// ---------------------------------------------------------------------------

/**
 * Resolve a person from a seed. Explicit beats seed: overrides always win;
 * the seed fills what isn't stored. RNG draws happen in the exact order (and
 * with the exact conditionality) of the old deriveAppearance — see the
 * numbered comments. New rolls are appended at the very end.
 */
export function resolveIdentity(seed: number, overrides: IdentityOverrides = {}): ResolvedAvatar {
  const cfg = getAvatarConfig();
  const rng = new SeededRNG(seed);
  // The side stream: attributes added after the numbered sequence below was
  // frozen. They never draw from `rng`, so that sequence stays as it was.
  // Draws here are in a fixed order and always consumed; append, never insert.
  const side = new SeededRNG((seed ^ 0x51a7c0de) || 1);
  const sHair = side.random(), sHairPick = side.random();
  const sColor = side.random(), sColorPick = side.random();
  const sGlasses = side.random();
  const sCover = side.random(), sCoverPick = side.random();
  const sHat = side.random(), sHatPick = side.random();
  const sAge = side.random();
  const sMark = side.random();
  const sFaction = side.random();
  const pickAt = <T,>(pool: T[], r: number): T | undefined => pool[Math.min(pool.length - 1, Math.floor(r * pool.length))];
  let sideHair = '';
  const job = overrides.job ?? '';
  const jobLook = job && Object.prototype.hasOwnProperty.call(cfg.jobs, job) ? cfg.jobs[job] : undefined;
  // A job with its own face pools gates the extra conditional draws below.
  const jobCfg = jobFacePools(jobLook);

  // 1. Gender — always consume
  const derivedGender = pickGender(cfg.genders, rng.random());
  const gender = overrides.gender || derivedGender;

  // 2. Face shape — always consume
  const derivedFaceShape = rng.pick(cfg.faceShapes)!;
  const faceShape: JawCurve = overrides.faceShape || derivedFaceShape;

  // 3./4. Face template jitter — always consume (an override replaces the value after the draw)
  const derivedWidthJitter = rng.range(-0.05, 0.05);
  const derivedHeightJitter = rng.range(-0.03, 0.03);
  const faceWidthJitter = Number.isFinite(overrides.faceWidthJitter) ? clamp(overrides.faceWidthJitter!, -0.05, 0.05) : derivedWidthJitter;
  const faceHeightJitter = Number.isFinite(overrides.faceHeightJitter) ? clamp(overrides.faceHeightJitter!, -0.03, 0.03) : derivedHeightJitter;

  // 5./6./7. Colors — always consume
  const derivedSkinTone = pickWeighted(cfg.skinTones, rng.random());
  const skinTone = overrides.skinTone || derivedSkinTone;
  const derivedHairColor = pickWeighted(cfg.hairColors, rng.random());
  const hairColor = overrides.hairColor || derivedHairColor;
  const derivedEyeColor = pickWeighted(cfg.eyeColors, rng.random());
  const eyeColor = overrides.eyeColor || derivedEyeColor;

  // 8. Hair style — always consume (pool keyed on DERIVED gender, as before)
  const hairPool = cfg.hairStyles[derivedGender] ?? Object.values(cfg.hairStyles)[0] ?? [];
  const derivedHairStyle = rng.pick(hairPool) || 'short';
  // Extra styles (side stream): every style, old or new, is equally likely.
  const extraHair = cfg.hairStylesExtra?.[derivedGender] ?? [];
  if (extraHair.length && sHair < extraHair.length / (hairPool.length + extraHair.length)) {
    sideHair = pickAt(extraHair, sHairPick) ?? '';
  }
  const hairStyle = overrides.hairStyle || sideHair || derivedHairStyle;

  // 9. Facial hair — always consume. 10. The job's own beard: on its OWN stream. It used to be
  // a conditional draw here, so a job with face pools shifted every roll after it (nose, hat, clothes, marks) and the
  // face changed with the job.
  const facialHairPool = cfg.facialHair[derivedGender] ?? Object.values(cfg.facialHair)[0] ?? [];
  const derivedFacialHair = rng.pick(facialHairPool) || 'none';
  const jobFacialHair = jobCfg ? new SeededRNG((seed ^ 0x6a0b5e7d) || 1).pick(jobCfg.facialHair ?? facialHairPool) ?? null : null;
  let facialHair = 'none';
  if (overrides.facialHair) {
    facialHair = overrides.facialHair;
  } else if (gender !== 'female') {
    facialHair = jobFacialHair ?? derivedFacialHair;
  }

  // 11. Nose — always consume
  const derivedNose = rng.pick(cfg.noses) || 'normal';
  const noseType = overrides.noseType || derivedNose;

  // 12./13. Headwear — always consume both draws
  const headwearChance = rng.chance(cfg.chances.headwear);
  const derivedHeadwear = rng.pick(jobCfg ? jobCfg.headwear ?? cfg.headwear : cfg.headwear) || 'none';
  let headwear = 'none';
  if (overrides.headwear) {
    headwear = overrides.headwear;
  } else {
    if ((jobCfg || cfg.civilian.wearsHeadwear) && headwearChance) headwear = derivedHeadwear;
    // Side stream: a head covering, else a hat on a person with no job.
    const coverings = cfg.headCoverings?.[gender] ?? [];
    if (headwear === 'none' && coverings.length && sCover < (cfg.chances.headCovering ?? 0)) {
      headwear = pickAt(coverings, sCoverPick) ?? 'none';
    }
    const hats = cfg.headwear.filter((h) => h !== 'none');
    if (headwear === 'none' && !jobLook && hats.length && sHat < (cfg.chances.civilianHat ?? 0)) {
      headwear = pickAt(hats, sHatPick) ?? 'none';
    }
  }

  // 14. Clothing — always consume ONE pick. The pool: job
  // signature garments (legacy clothingPool is dead) or the civilian set.
  const garmentPool = jobLook ? jobLook.garments : cfg.civilian.garments;
  const derivedClothing = rng.pick(garmentPool) || 'casual';
  const clothing = overrides.clothing || derivedClothing;

  // 15./16./17. Accessories — always consume all three draws
  const hasEarring = rng.chance(cfg.chances.earring);
  // Scar roll always consumes RNG (seed stability); stored pin wins when set.
  const derivedScar = rng.chance(cfg.chances.scar);
  const hasScar = overrides.hasScar !== undefined ? overrides.hasScar : derivedScar;
  const jobAccessory = rng.pick(jobCfg ? jobCfg.accessories ?? cfg.accessories : cfg.accessories);
  let accessories: string[];
  if (overrides.accessories !== undefined) {
    accessories = [...overrides.accessories];
  } else {
    accessories = [];
    if ((jobCfg || cfg.civilian.wearsAccessories) && jobAccessory && jobAccessory !== 'none') accessories.push(jobAccessory);
    if (hasEarring && !accessories.includes('earring')) accessories.push('earring');
    // Side stream: plain glasses on anyone whose eyes are not already covered.
    if (sGlasses < (cfg.chances.glasses ?? 0) && !accessories.some((a) => EYEWEAR.includes(a))) accessories.push('glasses');
  }

  // 18. Scar side — always consume (was the return-position draw)
  const scarSide: 'left' | 'right' = rng.chance(0.5) ? 'left' : 'right';

  // --- APPENDED rolls (new in this overhaul — never insert above) -----------
  // 19. Clothing color — always consume; job colorway wins when present.
  const civilianColorway = rng.pick(cfg.civilian.colorways) || 'neutral';
  // Side stream: half of a job wears its signature colorway, the rest one of its others.
  const jobColorway = jobLook && jobLook.colorways?.length && sColor >= 0.5
    ? pickAt(jobLook.colorways, sColorPick) ?? jobLook.colorway
    : jobLook?.colorway;
  // A faction dyes the clothes in its colours: taken after every roll, so nothing else moves;
  // a colour picked by hand wins. A faction with two colorways wears either (side stream).
  const arch = overrides.factionArchetype && factionKey(overrides.factionArchetype);
  const factionWays = arch && Object.prototype.hasOwnProperty.call(cfg.factions, arch) ? cfg.factions[arch]!.colorways ?? [] : [];
  const factionColorway = factionWays.length ? pickAt(factionWays, sFaction) : undefined;
  const clothingColor = overrides.clothingColor || factionColorway || (jobLook ? jobColorway! : civilianColorway);
  const age = overrides.age || (cfg.ages ? pickWeighted(cfg.ages, sAge) : 'adult');
  const skinMark = overrides.skinMark || (cfg.skinMarks ? pickWeighted(cfg.skinMarks, sMark) : 'none');

  // Eye shape: rolled on its OWN stream (not the sequence above), so adding
  // it moved no other field of any existing seed.
  const eyeWeights = cfg.eyeShapes ?? DEFAULT_EYE_SHAPES;
  const derivedEyeShape = pickWeighted(eyeWeights, new SeededRNG((seed ^ 0x2f6e2b1) || 1).random());
  const eyeShape = overrides.eyeShape || derivedEyeShape;

  return {
    seed,
    job,
    gender,
    skinTone,
    hairStyle,
    hairColor,
    facialHair,
    eyeColor,
    headwear,
    clothing,
    clothingColor,
    accessories,
    ...(overrides.factionArchetype ? { factionArchetype: overrides.factionArchetype } : {}),
    detail: { noseType, faceShape, faceWidthJitter, faceHeightJitter, hasScar, scarSide, eyeShape, age, skinMark },
  };
}

// ---------------------------------------------------------------------------
// Adapters — the ONLY field-mapping code in the game
// ---------------------------------------------------------------------------

/** What the walker renders: the readable subset of an identity. */
export interface WalkerLook {
  gender: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  facialHair: string;
  headwear: string;
  clothing: string;        // garment → silhouette family (GARMENT_FAMILY)
  clothingColor: string;   // CLOTHING_PALETTES colorway key
  accessories: string[];   // readable subset: glasses/shades/visor/goggles/eyepatch/earring/mask/monocle/cigar/necklace/nose_ring
  factionArchetype?: FactionArchetype;
}

export function walkerAppearanceOf(id: AvatarIdentity | ResolvedAvatar): WalkerLook {
  return {
    gender: id.gender,
    skinTone: id.skinTone,
    hairStyle: id.hairStyle,
    hairColor: id.hairColor,
    facialHair: id.facialHair,
    headwear: id.headwear,
    clothing: id.clothing,
    clothingColor: id.clothingColor,
    accessories: [...id.accessories],
    ...(id.factionArchetype ? { factionArchetype: id.factionArchetype } : {}),
  };
}

/** The detail pins a portrait carries, so an overridden nose or head stretch reaches the drawing. */
function detailParams(d: IdentityDetail): Partial<PortraitParams> {
  return {
    faceShape: d.faceShape, eyeShape: d.eyeShape, age: d.age, skinMark: d.skinMark,
    noseType: d.noseType, faceWidthJitter: d.faceWidthJitter, faceHeightJitter: d.faceHeightJitter,
  };
}

/**
 * The portrait-params shape of an identity. Every canonical field is passed
 * explicitly, so the generator's resolver call re-derives ONLY the detail
 * fields (from the same seed → identical) — nothing visible re-rolls.
 * The field mapping is asserted by AV5.
 */
export function portraitParamsOf(id: AvatarIdentity | ResolvedAvatar): PortraitParams {
  return {
    seed: id.seed,
    job: id.job || undefined,
    gender: id.gender,
    skinTone: id.skinTone,
    hairStyle: id.hairStyle,
    hairColor: id.hairColor,
    facialHair: id.facialHair,
    eyeColor: id.eyeColor,
    headwear: id.headwear,
    clothing: id.clothing,
    clothingColor: id.clothingColor,
    accessories: [...id.accessories],
    ...('detail' in id ? detailParams((id as ResolvedAvatar).detail) : {}),
    ...(id.factionArchetype ? { factionArchetype: id.factionArchetype } : {}),
  } as PortraitParams;
}

// ---------------------------------------------------------------------------
// Gear visuals
// ---------------------------------------------------------------------------

/** The visual payload of the player's equipped suit/head/accessory items. */
export interface EquippedVisuals {
  /** Equipped suit item's garment (+ its instance colorway, if rolled). */
  suit?: { garment: string; colorway?: string } | null;
  /** Equipped head item's headwear type. */
  head?: string | null;
  /** Equipped accessory item's accessory type. */
  accessory?: string | null;
}

/**
 * Merge equipped gear visuals over a base identity:
 * - suit equipped → clothing (+clothingColor when the instance has one)
 * - head equipped → headwear (empty slot → the base/creator pick stands)
 * - accessory equipped → appended to accessories
 * Unequip → pass fewer visuals → the base look returns (round-trips, AV6).
 */
export function applyGearVisual(base: ResolvedAvatar, gear: EquippedVisuals): ResolvedAvatar {
  const out: ResolvedAvatar = {
    ...base,
    accessories: [...base.accessories],
    detail: { ...base.detail },
  };
  if (gear.suit) {
    out.clothing = gear.suit.garment;
    if (gear.suit.colorway) out.clothingColor = gear.suit.colorway;
  }
  if (gear.head) {
    out.headwear = gear.head;
  }
  if (gear.accessory && !out.accessories.includes(gear.accessory)) {
    out.accessories.push(gear.accessory);
  }
  return out;
}
