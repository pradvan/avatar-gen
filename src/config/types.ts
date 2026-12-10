/**
 * AvatarConfig: every "what can a face be" choice in one object.
 *
 * The kit ships one config, SPACE_CONFIG (config/space.ts): the space
 * look with pirates, hangars and creeds. A project's copy either edits
 * space.ts in place, or builds its own config and calls setAvatarConfig().
 *
 * The painters decide what CAN be drawn (see config/drawable.ts); a config
 * only picks from that. checkAvatarConfig() lists any value a painter can't
 * draw, and setAvatarConfig() refuses a config that has one.
 *
 * Order matters in every list and weight table: the seed walks them in
 * order, so reordering changes which face a given seed rolls.
 */

import type { ScenePainter } from '../portrait/layers/scenes';
import type { ClothingPalette, EyePalette, HairPalette, JawCurve, SkinPalette } from '../portrait/PortraitTypes';

export type { ScenePainter };

/** Weight table: keys are rolled in insertion order, weights need not sum to 1. */
export type Weights = Record<string, number>;

/** A labelled choice for an editor dropdown. */
export interface Option {
  value: string;
  label: string;
}

/**
 * A job's signature look. `garments`, `colorway` and `backgrounds` dress the
 * person; the three optional face pools make the job roll its own hat,
 * facial hair and accessory (a job without them keeps the civilian face).
 */
export interface JobLook {
  label?: string;
  /** ClothingType keys (2 or 3 reads best); one is rolled per seed. */
  garments: string[];
  /** The job's signature clothing palette key: half of them wear it. */
  colorway: string;
  /** Other colorways the job is seen in; the other half roll one of these. */
  colorways?: string[];
  /** Scene names rolled when no backgroundType is passed. */
  backgrounds: string[];
  /** Headwear pool; with a face pool set, the job wears a hat 70% of the time (chances.headwear). */
  headwear?: string[];
  /** Facial hair pool for non-female faces. */
  facialHair?: string[];
  /** One accessory rolled from this pool ('none' allowed). */
  accessories?: string[];
}

/**
 * The creed marks the painters know. Each is a shape stamped on the chest
 * (bust and walker) and on the backdrop corners. Space: settlers = leaf,
 * corp = rank, pirates = sash, cult = medallion, nomads = wrap,
 * independent = patch.
 */
export type CreedMark = 'leaf' | 'rank' | 'sash' | 'medallion' | 'wrap' | 'patch';

/** A faction (creed): ink colours plus the mark it stamps. */
export interface FactionLook {
  label?: string;
  /** Bright ink, 1 or 2 shades. */
  jewels: string[];
  /** Dark wash for the backdrop, 1 or 2 shades. */
  nights: string[];
  mark: CreedMark;
  /** Clothing palette keys dyed in this faction's colours (shade 0, 1). */
  colorways?: string[];
}

export interface AvatarConfig {
  /** Shown in the studio's theme picker. */
  name: string;

  // --- the face -----------------------------------------------------------
  /** Gender weights, rolled first. Keys used: male, female, androgynous (female never gets facial hair). */
  genders: Weights;
  /** Face template keys (face-templates.json). */
  faceShapes: JawCurve[];
  /** Skin palette key weights. */
  skinTones: Weights;
  /** Hair palette key weights. */
  hairColors: Weights;
  /** Eye palette key weights. */
  eyeColors: Weights;
  /** Hair style pool per gender (first pool is the fallback). */
  hairStyles: Record<string, string[]>;
  /** Facial hair pool per gender. */
  facialHair: Record<string, string[]>;
  noses: string[];
  /** Eye shape weights (round, large, narrow, almond, small). Left out = the kit default mix. */
  eyeShapes?: Weights;
  /**
   * More hair styles per gender, on top of `hairStyles`. They roll on their
   * own stream (a face takes one with chance extra / (base + extra)), so
   * adding a style here leaves every other face with the hair it had.
   */
  hairStylesExtra?: Record<string, string[]>;
  /** Head coverings per gender, worn at chances.headCovering by people with no hat. */
  headCoverings?: Record<string, string[]>;
  /** Age weights: adult, older (older draws lines on the face). Left out = everyone adult. */
  ages?: Weights;
  /** Skin mark weights: none, freckles, mole, beauty_mark. Left out = none. */
  skinMarks?: Weights;

  // --- what a jobless face wears -------------------------------------------
  /** Hat pool for people without a job's face pools. */
  headwear: string[];
  /** Accessory pool for people without a job's face pools. */
  accessories: string[];
  chances: {
    /** Chance a job with face pools wears a hat. */
    headwear: number;
    /** Chance of an earring on top of everything else. */
    earring: number;
    /** Chance of a scar. */
    scar: number;
    /** Chance of plain glasses on anyone with no other eyewear. Left out = 0. */
    glasses?: number;
    /** Chance a person with no job wears a hat from `headwear`. Left out = 0. */
    civilianHat?: number;
    /** Chance of a head covering (see `headCoverings`). Left out = 0. */
    headCovering?: number;
  };
  civilian: {
    garments: string[];
    /** Rolled colorways for people without a job. */
    colorways: string[];
    backgrounds: string[];
    /** Space: false (civilians never wear hats). True rolls from `headwear` at chances.headwear. */
    wearsHeadwear?: boolean;
    /** Space: false (civilians only get the earring). True adds one roll from `accessories`. */
    wearsAccessories?: boolean;
  };

  // --- jobs, factions, scenes, colours ---------------------------------------
  /** Job key → look. '' (no job) uses `civilian`. */
  jobs: Record<string, JobLook>;
  /** Faction key → creed. May be empty. */
  factions: Record<string, FactionLook>;
  /**
   * Scene name → painter. Always available on top of these:
   * 'gradient', 'solid', 'blur', 'none'. An unknown name draws 'blur'.
   */
  scenes: Record<string, ScenePainter>;
  /** Display names for scenes, by scene name; a scene left out shows its own name, a name with no scene is ignored. */
  sceneLabels?: Record<string, string>;
  /** Colorways an editor offers, with display names. */
  colorways: Option[];
  /** Palettes this config adds to (or replaces in) the bundled color-palettes.json, by key. */
  palettes?: {
    skin?: Record<string, SkinPalette>;
    hair?: Record<string, HairPalette>;
    eye?: Record<string, EyePalette>;
    clothing?: Record<string, ClothingPalette>;
  };
  /** Name pools; leave out to use the bundled name-pools.json. */
  names?: { male: string[]; female: string[]; last: string[] };

  /** Editor option lists with display names. */
  options: {
    skin: Option[];
    hairColor: Option[];
    eyeColor: Option[];
  };
}
