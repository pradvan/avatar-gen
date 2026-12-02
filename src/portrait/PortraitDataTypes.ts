/**
 * PortraitDataTypes - Type definitions for portrait generation data
 *
 * Provides TypeScript interfaces for all JSON-based portrait configuration data.
 */

import {
  HairStyleType,
  HeadwearType,
  FacialHairType,
  ClothingType,
  AccessoryType,
  Gender,
  JawCurve,
  ProfessionCategory,
  SkinPalette,
  HairPalette,
  EyePalette,
  ClothingPalette,
  FaceTemplate,
  FeaturePlacement,
  JobPortraitConfig,
} from "./PortraitTypes";
import { NPCJob } from "./jobs";

// ============================================================================
// Color Palettes
// ============================================================================

// Re-export types from PortraitTypes for convenience
export type { SkinPalette, HairPalette, EyePalette, ClothingPalette };

export interface ColorPalettes {
  version: string;
  description: string;
  skinPalettes: Record<string, SkinPalette>;
  hairPalettes: Record<string, HairPalette>;
  eyePalettes: Record<string, EyePalette>;
  clothingPalettes: Record<string, ClothingPalette>;
  accessoryPalettes: Record<string, ClothingPalette>; // Uses same structure as clothing
  backgroundPalettes: Record<string, { dark: string; mid: string; light: string; accent: string }>;
}

// ============================================================================
// Hair Styles
// ============================================================================

export interface HairRowDef {
  y: number;
  xStart: number;
  xEnd: number;
}

export interface HairStyleDef {
  type: HairStyleType;
  backRows: HairRowDef[];
  frontRows: HairRowDef[];
  topRows: HairRowDef[];
  coversEars: boolean;
}

export interface HairStyles {
  version: string;
  description: string;
  styles: Record<HairStyleType, HairStyleDef>;
}

// ============================================================================
// Facial Hair
// ============================================================================

export interface FacialHairRowDef {
  y: number;
  xStart: number;
  xEnd: number;
}

export interface FacialHairDef {
  type: FacialHairType;
  rows: FacialHairRowDef[];
}

export interface FacialHairData {
  version: string;
  description: string;
  styles: Record<FacialHairType, FacialHairDef>;
}

// the Headwear + Clothing JSON template types
// were RETIRED here — headwear.json / clothing.json and their loaders are gone,
// replaced by the code painters PortraitHeadwear.ts / PortraitGarments.ts.

// ============================================================================
// Face Templates
// ============================================================================

// Re-export types from PortraitTypes for convenience
export type { FaceTemplate, FeaturePlacement, JobPortraitConfig };

export interface FaceTemplates {
  version: string;
  description: string;
  templates: Record<JawCurve, FaceTemplate>;
  featurePlacements: Record<JawCurve, FeaturePlacement>;
  defaultFeaturePlacement: FeaturePlacement;
}

// ============================================================================
// Job Configurations
// ============================================================================

export interface JobConfigs {
  version: string;
  description: string;
  jobs: Record<NPCJob, JobPortraitConfig>;
}

// ============================================================================
// Name Pools
// ============================================================================

export interface NamePools {
  version: string;
  description: string;
  firstNamesMale: string[];
  firstNamesFemale: string[];
  lastNames: string[];
}

// ============================================================================
// Procedural Configuration
// ============================================================================

export interface ProceduralConfig {
  version: string;
  description: string;
  genderDistribution: {
    male: number;
    female: number;
    androgynous: number;
  };
  accessoryChances: {
    earring: number;
    scar: number;
    glasses: number;
    eyepatch: number;
    cybernetic: number;
    goggles: number;
    mask: number;
  };
  headwearChance: number;
  noseTypes: string[];
  portraitSize: number;
  portraitCenterX: number;
  portraitCenterY: number;
  faceBounds: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  headBounds: {
    top: number;
    hairTop: number;
  };
  bodyBounds: {
    top: number;
    bottom: number;
  };
  genderHairPools: Record<Gender, HairStyleType[]>;
  genderFacialHairPools: Record<Gender, FacialHairType[]>;
  skinToneWeights: Record<string, number>;
  hairColorWeights: Record<string, number>;
  eyeColorWeights: Record<string, number>;
}
