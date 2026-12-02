/**
 * PortraitStyles - Pixel-level style definitions for HAIR + FACIAL HAIR.
 *
 * clothing + headwear were RETIRED here — the
 * garment/headwear row-templates (clothing.json / headwear.json) and their
 * `getClothingStyle`/`getHeadwearStyle` loaders are gone, replaced by the
 * imperative code painters `src/generators/portrait/PortraitGarments.ts` +
 * `PortraitHeadwear.ts`. This data class now owns ONLY hair + facial-hair
 * silhouette rows (still JSON-driven shape, rendered in the new cel idiom).
 *
 * All coordinates are relative to a 64x64 canvas with face centered.
 */

import {
  HairStyleType,
  FacialHairType,
} from "./PortraitTypes";
import {
  HairStyles,
  FacialHairData,
} from "./PortraitDataTypes";

// ============================================================================
// Constants for 64x64 portrait (NOT loaded from JSON - used widely in code)
// ============================================================================

export const PORTRAIT_SIZE = 64;
export const PORTRAIT_CENTER_X = 32;
export const PORTRAIT_CENTER_Y = 32;

// Face bounds (approximate)
export const FACE_TOP = 14;
export const FACE_BOTTOM = 48;
/** Walker-squat bust: 7×8 head scaled, not a tall brick. */
export const FACE_ORIGIN_Y = 16;
export const FACE_HEIGHT_FRAC = 0.60;

export function portraitFaceBox(heightRatio: number): {
  faceTop: number;
  faceHeight: number;
  headBottom: number;
} {
  const faceTop = FACE_ORIGIN_Y;
  const faceHeight = Math.floor(PORTRAIT_SIZE * heightRatio * FACE_HEIGHT_FRAC);
  return { faceTop, faceHeight, headBottom: faceTop + faceHeight };
}
export const FACE_LEFT = 18;
export const FACE_RIGHT = 46;

// Head/hair bounds
export const HEAD_TOP = 8;
export const HAIR_TOP = 4;

// Body bounds
export const BODY_TOP = 46;
export const BODY_BOTTOM = 64;

// ============================================================================
// Static Config Loading System
// ============================================================================

class PortraitStylesData {
  private static hairStylesData: HairStyles | null = null;
  private static facialHairData: FacialHairData | null = null;

  /**
   * Check if all data is loaded
   */
  static isLoaded(): boolean {
    return this.hairStylesData !== null && this.facialHairData !== null;
  }

  /**
   * Inject data directly (replaces the bundled data): hair and
   * facial hair; clothing/headwear are code painters.
   */
  static injectData(hairStyles: HairStyles, facialHair: FacialHairData): void {
    this.hairStylesData = hairStyles;
    this.facialHairData = facialHair;
  }

  // ==========================================================================
  // Style Getters
  // ==========================================================================

  static get HAIR_STYLES() {
    if (!this.hairStylesData) {
      throw new Error('PortraitStyles: Hair styles data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.hairStylesData.styles;
  }

  static get FACIAL_HAIR_STYLES() {
    if (!this.facialHairData) {
      throw new Error('PortraitStyles: Facial hair data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.facialHairData.styles;
  }
}

// Export the data class
export { PortraitStylesData };

// ============================================================================
// Helper Functions
// ============================================================================

export interface HairStyleDef {
  type: HairStyleType;
  backRows: Array<{ y: number; xStart: number; xEnd: number }>;
  frontRows: Array<{ y: number; xStart: number; xEnd: number }>;
  topRows: Array<{ y: number; xStart: number; xEnd: number }>;
  coversEars: boolean;
}

export interface FacialHairDef {
  type: FacialHairType;
  rows: Array<{ y: number; xStart: number; xEnd: number }>;
}

export function getHairStyle(type: HairStyleType): HairStyleDef {
  const styles = PortraitStylesData.HAIR_STYLES;
  return styles[type] || styles.short;
}

export function getFacialHairStyle(type: FacialHairType): FacialHairDef {
  const styles = PortraitStylesData.FACIAL_HAIR_STYLES;
  return styles[type] || styles.none;
}
