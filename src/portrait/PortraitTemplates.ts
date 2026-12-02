/**
 * PortraitTemplates - Face shape and job-specific configuration templates
 *
 * Defines the structural templates for face generation and
 * job-specific accessory/clothing pools.
 *
 * Loads template data from portrait-face-templates.json, portrait-job-configs.json,
 * portrait-name-pools.json, and portrait-procedural-config.json
 */

import { NPC_JOBS, NPCJob } from "./jobs";
import {
  FaceTemplate,
  FeaturePlacement,
  JobPortraitConfig,
  JawCurve,
  HairStyleType,
  Gender,
} from "./PortraitTypes";
import {
  FaceTemplates,
  JobConfigs,
  NamePools,
  ProceduralConfig,
} from "./PortraitDataTypes";

// ============================================================================
// Static Config Loading System
// ============================================================================

class PortraitTemplatesData {
  private static faceTemplatesData: FaceTemplates | null = null;
  private static jobConfigsData: JobConfigs | null = null;
  private static namePoolsData: NamePools | null = null;
  private static proceduralConfigData: ProceduralConfig | null = null;

  /**
   * Check if all data is loaded
   */
  static isLoaded(): boolean {
    return (
      this.faceTemplatesData !== null &&
      this.jobConfigsData !== null &&
      this.namePoolsData !== null &&
      this.proceduralConfigData !== null
    );
  }

  /**
   * Inject data directly (replaces the bundled data)
   */
  static injectData(
    faceTemplates: FaceTemplates,
    jobConfigs: JobConfigs,
    namePools: NamePools,
    proceduralConfig: ProceduralConfig
  ): void {
    this.faceTemplatesData = faceTemplates;
    this.jobConfigsData = jobConfigs;
    this.namePoolsData = namePools;
    this.proceduralConfigData = proceduralConfig;
  }

  // ==========================================================================
  // Template Getters
  // ==========================================================================

  static get FACE_TEMPLATES() {
    if (!this.faceTemplatesData) {
      throw new Error('PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.faceTemplatesData.templates;
  }

  static get FACE_TEMPLATE_KEYS(): JawCurve[] {
    return Object.keys(this.FACE_TEMPLATES) as JawCurve[];
  }

  static get FEATURE_PLACEMENTS() {
    if (!this.faceTemplatesData) {
      throw new Error('PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.faceTemplatesData.featurePlacements;
  }

  static get DEFAULT_FEATURE_PLACEMENT() {
    if (!this.faceTemplatesData) {
      throw new Error('PortraitTemplates: Face templates data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.faceTemplatesData.defaultFeaturePlacement;
  }

  static get JOB_PORTRAIT_CONFIGS() {
    if (!this.jobConfigsData) {
      throw new Error('PortraitTemplates: Job configs data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.jobConfigsData.jobs;
  }

  static get FIRST_NAMES_MALE() {
    if (!this.namePoolsData) {
      throw new Error('PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.namePoolsData.firstNamesMale;
  }

  static get FIRST_NAMES_FEMALE() {
    if (!this.namePoolsData) {
      throw new Error('PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.namePoolsData.firstNamesFemale;
  }

  static get LAST_NAMES() {
    if (!this.namePoolsData) {
      throw new Error('PortraitTemplates: Name pools data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.namePoolsData.lastNames;
  }

  static get GENDER_HAIR_POOLS() {
    if (!this.proceduralConfigData) {
      throw new Error('PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.proceduralConfigData.genderHairPools;
  }

  static get GENDER_FACIAL_HAIR_POOLS() {
    if (!this.proceduralConfigData) {
      throw new Error('PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.proceduralConfigData.genderFacialHairPools;
  }

  static get SKIN_TONE_WEIGHTS() {
    if (!this.proceduralConfigData) {
      throw new Error('PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.proceduralConfigData.skinToneWeights;
  }

  static get HAIR_COLOR_WEIGHTS() {
    if (!this.proceduralConfigData) {
      throw new Error('PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.proceduralConfigData.hairColorWeights;
  }

  static get EYE_COLOR_WEIGHTS() {
    if (!this.proceduralConfigData) {
      throw new Error('PortraitTemplates: Procedural config data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.proceduralConfigData.eyeColorWeights;
  }
}

// Export the data class
export { PortraitTemplatesData };

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get job portrait config with fallback
 */
export function getJobPortraitConfig(job: NPCJob): JobPortraitConfig {
  const configs = PortraitTemplatesData.JOB_PORTRAIT_CONFIGS;
  return configs[job] || configs[NPC_JOBS.TRADER];
}

/**
 * Get face template by jaw curve
 */
export function getFaceTemplate(jawCurve: JawCurve): FaceTemplate {
  return PortraitTemplatesData.FACE_TEMPLATES[jawCurve];
}

/**
 * Get feature placement for face shape
 */
export function getFeaturePlacement(jawCurve: JawCurve): FeaturePlacement {
  return PortraitTemplatesData.FEATURE_PLACEMENTS[jawCurve];
}

/**
 * Pick from weighted options using RNG value (0-1)
 */
export function pickWeighted<T extends string>(
  weights: Record<T, number>,
  rngValue: number
): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);

  let cumulative = 0;
  const target = rngValue * total;

  for (const [key, weight] of entries) {
    cumulative += weight;
    if (target <= cumulative) {
      return key;
    }
  }

  // Fallback to first key
  return entries[0][0];
}
