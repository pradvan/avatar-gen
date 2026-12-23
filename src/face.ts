/**
 * avatar-gen face: everything for seeded pixel faces and nothing for bodies.
 * One identity drives a 64x64 bust portrait (face, hair, clothing, headwear,
 * accessories, faction trim, scene backdrop, damage marks, expressions), and
 * AnimatedPortraitPlayer and LivingFace bring it to life (blinks, gaze, talking, flinch).
 *
 * The full entry (index.ts) is this plus the full-body sprite generator.
 */
import './data';

export { loadBundledData } from './data';

// attributes: what a face can be (edit config/space.ts, or setAvatarConfig)
export { SPACE_CONFIG } from './config/space';
// a second whole look: admirals, privateers, merchants, governors, corsairs; its hats, coats, colours and scenes
// also draw by name under any config
export { SEA_CONFIG } from './config/sea';
export { SEA_SCENES } from './portrait/layers/scenesSea';
export { SEA_PALETTES, SEA_COLORWAYS } from './portrait/seaPalettes';
export {
  getAvatarConfig, setAvatarConfig, resetAvatarConfig, extendAvatarConfig, checkAvatarConfig, attributeChoices,
  type AttributeChoices,
} from './config/active';
export type { AvatarConfig, JobLook, FactionLook, CreedMark, Option, Weights, ScenePainter } from './config/types';
export {
  DRAWABLE_HEADWEAR, DRAWABLE_ACCESSORIES, DRAWABLE_NOSES, DRAWABLE_EYE_SHAPES, DRAWABLE_SKIN_MARKS, DRAWABLE_AGES, DRAWABLE_GENDERS, DRAWABLE_GARMENTS, BUILTIN_BACKGROUNDS,
  CREED_MARKS, drawableHairStyles, drawableFacialHair, drawableFaceShapes,
} from './config/drawable';
// scene painter building blocks, for a config's own backdrops
export { hash2, hex, fill, stars, vignette, paintGradient, paintBlur } from './portrait/layers/scenes';

// identity: the one roll every renderer shares
export {
  resolveIdentity, portraitParamsOf, walkerAppearanceOf, applyGearVisual, toStoredIdentity,
  type AvatarIdentity, type ResolvedAvatar, type IdentityOverrides, type IdentityDetail,
  type StoredIdentity, type WalkerLook, type EquippedVisuals,
} from './identity/AvatarIdentity';
export * from './identity/identityPools';
// editor helpers: eyewear and an extra, the head's width and length by name, a face from a name
export {
  EYEWEAR, eyewearOf, extraOf, withAccessories, FACE_WIDTHS, FACE_LENGTHS, widthName, lengthName, seedFromName,
} from './identity/slots';
export { SKIN_OPTIONS, HAIR_COLOR_OPTIONS, EYE_COLOR_OPTIONS } from './identity/options';

// factions
export * from './factions/factions';
export { dressBustCreed, dressIconCreed, dressFactionBackdrop, type PlotPx } from './factions/factionDress';

// the shared list this kit is held to (factions, cockpit ships, ship types, places), as every kit of the family
// exports it, and the backdrop for a ship or a place of it
export {
  UNIVERSE, VERSION as UNIVERSE_VERSION, FACTIONS, FACTION_ALIAS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, PLACES, WORLDS, WORLD_TYPES, AIRS, worldOf,
  factionId, factionOf, shipOf, placesOf, decksIn, whereIs, regionOf, upper,
} from './universe/universe.mjs';
export type {
  FactionId, CockpitId, HullId, ShipTypeId, ShipId, PlaceId, PlaceKind, RegionId,
  Faction as UniverseFaction, Cockpit as UniverseCockpit, ShipType as UniverseShipType, Place as UniversePlace,
} from './universe/universe.mjs';
export { sceneFor, UNIVERSE_SCENES, type SceneAsk } from './universe/sceneFor';

// portrait
export { CharacterPortraitGenerator, generatePortraitCanvas, generatePortraitName, type AnimatedPortraitBuild, type PortraitBuild } from './portrait/CharacterPortraitGenerator';
export {
  AnimatedPortraitPlayer, expressionForMood,
  type AnimatedPortraitOptions, type Personality, type MoodState,
} from './portrait/AnimatedPortraitPlayer';
// the living face: lifeAt (pure, testable), LivingFace, a pool, lip sync, the pointer
export {
  lifeAt, lidOf, LivingFace, LivingFacePool, mouthOpenFor, mouthAt, MOUTH_SHAPES, pointerLook,
  BLINK_MS, GLANCE_MS, MOOD_MS, FLINCH_MS, TOUCH_HOLD_MS, MOUSE_HOLD_MS,
  type LifeCue, type LifeState, type LivingFaceOptions, type Pointer, type LivingFaceBuild, type LivingFacePoolStats,
} from './portrait/LivingFace';
export * from './portrait/PortraitTypes';
export { NPC_JOBS, type NPCJob } from './portrait/jobs';
export {
  PortraitPalettesData, getSkinPalette, getHairPalette, getEyePalette, getClothingPalette, getAccessoryPalette,
  hexToRgb, rgbToHex, blendColors, darkenColor, lightenColor,
} from './portrait/PortraitPalettes';
export { PortraitStylesData, PORTRAIT_SIZE, getHairStyle, getFacialHairStyle } from './portrait/PortraitStyles';
export { PortraitTemplatesData, getJobPortraitConfig, getFaceTemplate, getFeaturePlacement } from './portrait/PortraitTemplates';
export { SCENE_BACKGROUNDS, defaultBackgroundFor } from './portrait/layers/PortraitBackgrounds';

// damage
export { damageLevelFor, type DamageLevel } from './damage/damageLevel';
export { FACE_DAMAGE, faceDamageMarks, hasFaceMark, type FaceDamageMark } from './damage/faceDamage';

// cost: work spread over frames, the switches, the counters a host can show
export { WarmQueue, type WarmJob, type WarmQueueStats } from './core/WarmQueue';
export { setAvatarPerf, avatarStats, resetAvatarStats, type AvatarPerf, type AvatarStats } from './core/perf';

// low-level
export { SeededRNG } from './core/SeededRNG';
export { PixelBuffer } from './core/PixelBuffer';
