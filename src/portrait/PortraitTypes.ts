/**
 * PortraitTypes.ts - Type definitions for the Character Portrait Generator
 *
 * Defines interfaces for procedural portrait generation including
 * color palettes, face templates, and rendering configurations.
 */

import { NPCJob } from "./jobs";

// ============================================================================
// Generation Parameters
// ============================================================================

/**
 * Input parameters for portrait generation
 */
export interface PortraitParams {
  seed: number;
  gender?: Gender;
  /** A job key of the active config ('' or absent = civilian). */
  job?: NPCJob | (string & {});
  skinTone?: string; // Key from SKIN_PALETTES
  hairColor?: string; // Key from HAIR_PALETTES
  eyeColor?: string; // Key from EYE_PALETTES
  backgroundType?: BackgroundType;
  backgroundColor?: string; // Hex color for solid background
  /** Eye shape: round, large, narrow, almond, small (seed-rolled when absent). */
  eyeShape?: string;
  /** adult or older (older draws lines on the face). */
  age?: string;
  /** none, freckles, mole, beauty_mark. */
  skinMark?: string;
  /** A nose from the config's noses (seed-rolled when absent). */
  noseType?: string;
  /** Head stretch, width: -0.05..0.05 (seed-rolled when absent). */
  faceWidthJitter?: number;
  /** Head stretch, height: -0.03..0.03 (seed-rolled when absent). */
  faceHeightJitter?: number;
  // Debug overrides (optional)
  faceShape?: JawCurve;
  hairStyle?: HairStyleType;
  facialHair?: FacialHairType;
  headwear?: HeadwearType;
  clothing?: ClothingType;
  /** CLOTHING_PALETTES colorway key (garment-driven color). */
  clothingColor?: string;
  /** Creed for insignia / backdrop marks — cloth dye stays clothingColor. */
  factionArchetype?: import('../factions/factions').FactionArchetype;
  accessories?: AccessoryType[];
  /**
   * pilot-HP-driven face damage level (0 clean → 3 heavy).
   * A RENDER INPUT only — never part of identity. Bucketed via the
   * shared `damageLevelFor`; the same 0–3 vocabulary the walker bakes.
   */
  damage?: 0 | 1 | 2 | 3;
}

export type Gender = "male" | "female" | "androgynous";
export type BackgroundType =
  | "blur"
  | "gradient"
  | "solid"
  | "none"
  | "hangar"
  | "nebula"
  | "cockpit"
  | "cantina"
  | "station"
  | "engine"
  | "planet"
  | "bridge"
  | "cargo"
  | "nightcity"
  // any scene a config registers
  | (string & {});

/**
 * Profession category for color theming
 */
export type ProfessionCategory = "combat" | "economic";

// ============================================================================
// Color Palettes
// ============================================================================

/**
 * Skin color palette with shading levels
 */
export interface SkinPalette {
  highlight: string;
  base: string;
  shadow: string;
  deep: string;
  outline: string;
}

/**
 * Hair color palette with shading levels
 */
export interface HairPalette {
  highlight: string;
  base: string;
  shadow: string;
  outline: string;
}

/**
 * Eye color palette
 */
export interface EyePalette {
  iris: string;
  pupil: string;
  highlight: string;
  sclera?: string;
}

/**
 * Clothing color palette
 */
export interface ClothingPalette {
  primary: string;
  secondary: string;
  accent: string;
  outline?: string;
}

// ============================================================================
// Face Templates
// ============================================================================

export type JawCurve = "round" | "square" | "pointed" | "oval";

/**
 * Face shape template
 */
export interface FaceTemplate {
  jawCurve: JawCurve;
  widthRatio: number; // 0.55-0.75 of portrait width
  heightRatio: number; // 0.5-0.65 of portrait height
  foreheadHeight: number; // 0.15-0.25
  chinLength: number; // 0.1-0.2
}

/**
 * Feature placement configuration
 */
export interface FeaturePlacement {
  eyeY: number; // Vertical position (0-1 from face top)
  eyeSpacing: number; // Distance between eyes (pixels)
  eyeSize: number; // Eye width in pixels
  noseY: number; // Nose vertical position
  noseWidth: number;
  mouthY: number; // Mouth vertical position
  mouthWidth: number;
  earY: number; // Ear vertical position
}

// ============================================================================
// Style Definitions
// ============================================================================

export type HairStyleType =
  | "shaved"
  | "bald"
  | "buzz"
  | "short"
  | "medium"
  | "long"
  | "mohawk"
  | "ponytail"
  | "slicked"
  | "spiky"
  | "curly"
  | "afro"
  | "undercut"
  | "wavy"
  | "bob"
  | "bun"
  | "mullet"
  | "pigtails"
  | "pompadour"
  | "coils"
  | "locs"
  | "braids"
  | "cornrows"
  | "pixie"
  | "long_bangs"
  | "long_wavy"
  | "curly_long"
  | "space_buns"
  | "side_braid";

export type NoseType = "normal" | "small" | "wide" | "pointed" | "flat";

export type FacialHairType =
  | "none"
  | "stubble"
  | "goatee"
  | "full_beard"
  | "mustache"
  | "mutton_chops"
  | "soul_patch"
  | "van_dyke"
  | "handlebar"
  | "chinstrap";

export type HeadwearType =
  | "none"
  | "fedora"
  | "cap"
  | "bandana"
  | "tricorn"
  | "hardhat"
  | "helmet"
  | "goggles_up"
  | "hood"
  | "beanie"
  | "beret"
  | "cowboy"
  | "headset"
  | "visor_hat"
  | "turban"
  | "pilot_cap"
  | "bowler"
  | "top_hat"
  | "ushanka"
  | "headband"
  | "hijab"
  | "bicorne"
  | "admiral_hat"
  | "captain_cap"
  | "kerchief";

export type ClothingType =
  | "casual"
  | "tshirt"
  | "vneck"
  | "scoop"
  | "jacket"
  | "vest"
  | "coat"
  | "uniform"
  | "jumpsuit"
  | "tank"
  | "armor"
  | "turtleneck"
  | "hoodie"
  | "buttonup"
  | "overalls"
  | "robe"
  | "flightsuit"
  | "labcoat"
  | "poncho"
  | "apron"
  | "sweater"
  | "polo"
  | "hazmat"
  | "racer"
  | "vacsuit"
  | "frock_coat"
  | "sailor_stripes"
  | "governor_coat"
  | "corsair_vest";

export type AccessoryType =
  | "none"
  | "glasses"
  | "shades"
  | "visor"
  | "eyepatch"
  | "eyepatch_right"
  | "earring"
  | "scar"
  | "goggles"
  | "mask"
  | "cybernetic"
  | "monocle"
  | "cigar"
  | "necklace"
  | "nose_ring";

// ============================================================================
// Derived Parameters (computed from seed)
// ============================================================================

/**
 * Complete derived appearance from seed
 */
export interface DerivedAppearance {
  // Base appearance
  gender: Gender;
  faceTemplate: FaceTemplate;
  featurePlacement: FeaturePlacement;
  faceShapeKey: JawCurve; // The key used to derive faceTemplate

  // Colors
  skinPalette: SkinPalette;
  hairPalette: HairPalette;
  eyePalette: EyePalette;
  clothingPalette: ClothingPalette;

  // Color keys (for UI display)
  skinToneKey: string;
  hairColorKey: string;
  eyeColorKey: string;

  // Styles
  hairStyle: HairStyleType;
  facialHair: FacialHairType;
  noseType: NoseType;
  eyeShape: string;
  age: string;
  skinMark: string;
  headwear: HeadwearType;
  clothing: ClothingType;
  accessories: AccessoryType[];

  // Additional details
  hasEarring: boolean;
  hasScar: boolean;
  scarSide: "left" | "right";
  factionArchetype?: import('../factions/factions').FactionArchetype;
}

// ============================================================================
// Job Portrait Configurations
// ============================================================================

/**
 * Job-specific portrait configuration
 */
export interface JobPortraitConfig {
  hatPool: HeadwearType[];
  facialHairPool: FacialHairType[];
  accessoryPool: AccessoryType[];
  clothingPool: ClothingType[];
  clothingPaletteKey: string;
  professionCategory: ProfessionCategory;
}

// ============================================================================
// Rendering
// ============================================================================

/**
 * Pixel region for drawing
 */
export interface PixelRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Hair style definition with pixel regions
 */
export interface HairStyleDefinition {
  type: HairStyleType;
  backRegions: PixelRegion[]; // Hair behind head
  frontRegions: PixelRegion[]; // Hair in front (bangs, etc.)
  topHeight: number; // How high above head the hair extends
}

/**
 * Headwear definition with pixel regions
 */
export interface HeadwearDefinition {
  type: HeadwearType;
  regions: PixelRegion[];
  coversHair: boolean; // Does this hide the hair?
  palette: ClothingPalette;
}

/**
 * Portrait generation result
 */
export interface PortraitResult {
  textureKey: string;
  seed: number;
  derived: DerivedAppearance;
}

// ============================================================================
// Layer-Based Rendering (for parallax & 3D effects)
// ============================================================================

/**
 * Layer types for portrait composition
 */
export type PortraitLayerType =
  | "background"
  | "backHair"
  | "body"
  | "face"
  | "eyeSockets" // Eye whites and sockets (moves with face)
  | "eyeIris" // Iris and pupils (moves with gaze)
  | "features" // Eyebrows, nose, mouth
  | "facialHair"
  | "damage" // pilot-HP face damage (under frontHair/headwear)
  | "frontHair"
  | "headwear"
  | "accessories";

/**
 * Individual layer for parallax rendering
 */
export interface PortraitLayer {
  type: PortraitLayerType;
  canvas: HTMLCanvasElement;
  parallaxMultiplier: number; // 0.0 (static) to 1.0 (full movement)
  depthOffset: number; // Z-depth for lighting calculation
  offsetX: number; // Current X offset from head turn
  offsetY: number; // Current Y offset from head turn
}

/**
 * 3D vector for lighting direction
 */
export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

/**
 * Head rotation state (in radians)
 */
export interface HeadRotation {
  yaw: number; // Left/right rotation (-π/12 to π/12)
  pitch: number; // Up/down rotation (-π/24 to π/24)
}

/**
 * Eye gaze direction (normalized -1 to 1)
 */
export interface EyeGaze {
  x: number; // Left/right gaze (-1 = look left, 1 = look right)
  y: number; // Up/down gaze (-1 = look up, 1 = look down)
}

/**
 * Blink animation state
 */
export interface BlinkState {
  progress: number; // 0 = eyes open, 1 = fully closed
  isBlinking: boolean; // Currently in a blink animation
  isOpening: boolean; // True if in opening phase, false if closing
  nextBlinkTime: number; // Time (ms) until next automatic blink
  closeDuration: number; // ms for the closing phase of the current blink
  openDuration: number; // ms for the opening phase of the current blink
  doubleBlinkPending: boolean; // Immediately blink again when this one ends
}

/**
 * Procedural talking animation state.
 * `targetOpen` can be driven externally (speech/char sync) or procedurally
 * (isTalking); `currentOpen` is the smoothed value that gets rendered.
 */
export interface TalkState {
  isTalking: boolean; // Procedural viseme generation active
  targetOpen: number; // 0-1 target mouth openness
  currentOpen: number; // 0-1 smoothed rendered openness
  nextVisemeTimer: number; // ms until next procedural viseme change
  energy: number; // 0-1 how animated the procedural talking is
}

/**
 * Hit-reaction (flinch) state: quick head recoil with decaying shake.
 */
export interface FlinchState {
  active: boolean;
  time: number; // elapsed ms since trigger
  duration: number; // total ms
  intensity: number; // 0-1
  dirX: number; // impact direction (normalized-ish)
  dirY: number;
  offsetX: number; // current shake offset in pixels
  offsetY: number;
}

/**
 * Idle micro-motion state: slow head sway + breathing bob.
 */
export interface IdleMotionState {
  time: number; // accumulated ms
  phaseX: number; // seeded phase offsets so portraits don't sway in sync
  phaseY: number;
  breathPhase: number;
  lightBucket?: number; // quantized yaw bucket for face relighting
}

/**
 * Eyebrow expression types
 */
export type EyebrowExpression =
  | "neutral" // Default horizontal line
  | "raised" // Surprised - both brows raised
  | "furrowed" // Angry - inner ends lowered
  | "sad" // Worried - inner ends raised
  | "one_raised"; // Skeptical - left raised, right neutral

/**
 * Mouth expression types
 */
export type MouthExpression =
  | "neutral" // Default straight line
  | "smile" // Corners curved up
  | "frown"; // Corners curved down

/**
 * Expression animation state for eyebrows and mouth
 */
export interface ExpressionState {
  eyebrows: EyebrowExpression;
  mouth: MouthExpression;
  mouthOpenProgress: number; // 0-1 for breathing animation
  expressionTimer: number; // Time until next auto-change (ms)
}

/**
 * Gaze behavior modes for natural eye movement
 */
export type GazeBehaviorMode = "follow_mouse" | "look_straight" | "look_away";

/**
 * Gaze behavior state for natural eye movement patterns
 */
export interface GazeBehaviorState {
  mode: GazeBehaviorMode;
  modeTimer: number; // Time remaining in current mode (ms)
  nextModeCheckTimer: number; // Time until next mode change consideration (ms)
  awayDirection: EyeGaze; // Direction to look when in "look_away" mode
  saccadeTimer: number; // ms until next micro-saccade
  saccadeOffset: EyeGaze; // Small random offset added to the fixation point
}

/**
 * Animated portrait with layers and head tracking
 */
export interface AnimatedPortrait {
  layers: PortraitLayer[];
  lightDir: Vector3D;
  headRotation: HeadRotation;
  targetRotation: HeadRotation;
  eyeGaze: EyeGaze;
  targetEyeGaze: EyeGaze;
  blinkState: BlinkState;
  expressionState: ExpressionState;
  gazeBehavior: GazeBehaviorState;
  talkState: TalkState;
  flinchState: FlinchState;
  idleMotion: IdleMotionState;
  derived: DerivedAppearance;
  compositeCanvas: HTMLCanvasElement;
}

/**
 * Parallax configuration for each layer type
 */
export const LAYER_PARALLAX_CONFIG: Record<PortraitLayerType, number> = {
  background: 0.0,
  backHair: 0.3,
  body: 0.5,
  face: 0.7,
  eyeSockets: 0.72, // Slightly ahead of face
  eyeIris: 0.78, // Moves more than sockets (follows gaze)
  features: 0.75,
  facialHair: 0.8,
  damage: 0.8, // moves with the face like features/facialHair
  frontHair: 0.9,
  headwear: 1.0,
  accessories: 1.0,
};

/**
 * Default light direction (upper-left, slightly forward)
 */
export const DEFAULT_LIGHT_DIRECTION: Vector3D = {
  x: -0.5,
  y: -0.4,
  z: 0.76,
};

// ============================================================================
// Context-Aware Lighting System
// ============================================================================

/**
 * Lighting context types for different game situations
 */
export type LightingContext =
  | "default" // Standard neutral lighting
  | "scanner" // Cold blue scanner light (targeting)
  | "station" // Warm interior station lighting
  | "trade" // Warm friendly trade lighting
  | "combat" // Red emergency/hostile lighting
  | "social" // Soft diffuse social media lighting
  | "planet_lava" // Hot orange/red volcanic lighting
  | "planet_ice" // Cool blue ice world lighting
  | "planet_jungle" // Green-tinted jungle lighting
  | "planet_desert" // Warm yellow desert lighting
  | "planet_ocean" // Blue-green oceanic lighting
  | "nebula"; // Purple/pink nebula lighting

/**
 * Lighting preset with direction and color tint
 */
export interface LightingPreset {
  direction: Vector3D;
  tint: { r: number; g: number; b: number }; // RGB multipliers (0-1)
  intensity: number; // Overall brightness multiplier (0-2)
}

/**
 * Pre-defined lighting presets for different contexts
 */
export const LIGHTING_PRESETS: Record<LightingContext, LightingPreset> = {
  default: {
    direction: { x: -0.5, y: -0.4, z: 0.76 },
    tint: { r: 1.0, g: 1.0, b: 1.0 },
    intensity: 1.0,
  },
  scanner: {
    direction: { x: 0.0, y: -0.3, z: 0.95 },
    tint: { r: 0.7, g: 0.9, b: 1.0 },
    intensity: 1.1,
  },
  station: {
    direction: { x: -0.4, y: -0.5, z: 0.77 },
    tint: { r: 1.0, g: 0.95, b: 0.85 },
    intensity: 0.95,
  },
  trade: {
    direction: { x: -0.3, y: -0.4, z: 0.87 },
    tint: { r: 1.0, g: 0.98, b: 0.9 },
    intensity: 1.0,
  },
  combat: {
    direction: { x: 0.3, y: -0.2, z: 0.93 },
    tint: { r: 1.0, g: 0.6, b: 0.5 },
    intensity: 1.2,
  },
  social: {
    direction: { x: 0.0, y: -0.2, z: 0.98 },
    tint: { r: 1.0, g: 1.0, b: 1.0 },
    intensity: 1.05,
  },
  planet_lava: {
    direction: { x: 0.2, y: 0.3, z: 0.93 },
    tint: { r: 1.0, g: 0.6, b: 0.3 },
    intensity: 1.15,
  },
  planet_ice: {
    direction: { x: -0.3, y: -0.5, z: 0.81 },
    tint: { r: 0.8, g: 0.95, b: 1.0 },
    intensity: 1.1,
  },
  planet_jungle: {
    direction: { x: -0.4, y: -0.3, z: 0.87 },
    tint: { r: 0.85, g: 1.0, b: 0.8 },
    intensity: 0.9,
  },
  planet_desert: {
    direction: { x: 0.5, y: -0.6, z: 0.62 },
    tint: { r: 1.0, g: 0.9, b: 0.7 },
    intensity: 1.2,
  },
  planet_ocean: {
    direction: { x: -0.2, y: -0.4, z: 0.89 },
    tint: { r: 0.8, g: 0.95, b: 1.0 },
    intensity: 0.95,
  },
  nebula: {
    direction: { x: 0.4, y: -0.3, z: 0.87 },
    tint: { r: 0.95, g: 0.8, b: 1.0 },
    intensity: 1.0,
  },
};
