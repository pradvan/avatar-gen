/**
 * PortraitPalettes - Color palettes for procedural character portrait generation
 *
 * Each palette type has discrete colors with multiple shading levels
 * for proper pixel-art lighting. Following the same pattern as PlanetPalettes.
 *
 * Loads palette data from portrait-color-palettes.json
 */

import { SEA_PALETTES } from './seaPalettes';
import {
  SkinPalette,
  HairPalette,
  EyePalette,
  ClothingPalette,
} from "./PortraitTypes";
import { ColorPalettes } from "./PortraitDataTypes";

/** Palettes layered over the bundled ones, by key. */
export interface PaletteExtras {
  skin?: Record<string, SkinPalette>;
  hair?: Record<string, HairPalette>;
  eye?: Record<string, EyePalette>;
  clothing?: Record<string, ClothingPalette>;
}

// ============================================================================
// Static Config Loading System
// ============================================================================

class PortraitPalettesData {
  private static palettesData: ColorPalettes | null = null;
  private static baseData: ColorPalettes | null = null;
  private static extras: PaletteExtras = {};

  /**
   * Check if data is loaded
   */
  static isLoaded(): boolean {
    return this.palettesData !== null;
  }

  /**
   * Inject data directly (replaces the bundled data)
   */
  static injectData(colorPalettes: ColorPalettes): void {
    this.baseData = colorPalettes;
    this.rebuild();
  }

  /**
   * Layer extra palettes over the injected data, by key (an AvatarConfig's
   * `palettes`; setAvatarConfig calls this). Pass {} to drop them again.
   */
  static setExtras(extras: PaletteExtras | undefined): void {
    this.extras = extras ?? {};
    this.rebuild();
  }

  private static rebuild(): void {
    const base = this.baseData;
    const e = this.extras;
    if (!base || !(e.skin || e.hair || e.eye || e.clothing)) {
      this.palettesData = base;
      return;
    }
    this.palettesData = {
      ...base,
      skinPalettes: { ...base.skinPalettes, ...e.skin },
      hairPalettes: { ...base.hairPalettes, ...e.hair },
      eyePalettes: { ...base.eyePalettes, ...e.eye },
      clothingPalettes: { ...base.clothingPalettes, ...e.clothing },
    };
  }

  // ==========================================================================
  // Palette Getters
  // ==========================================================================

  static get SKIN_PALETTES(): Record<string, SkinPalette> {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.skinPalettes;
  }

  static get SKIN_PALETTE_KEYS(): string[] {
    return Object.keys(this.SKIN_PALETTES);
  }

  static get HAIR_PALETTES(): Record<string, HairPalette> {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.hairPalettes;
  }

  static get HAIR_PALETTE_KEYS(): string[] {
    return Object.keys(this.HAIR_PALETTES);
  }

  static get EYE_PALETTES(): Record<string, EyePalette> {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.eyePalettes;
  }

  static get EYE_PALETTE_KEYS(): string[] {
    return Object.keys(this.EYE_PALETTES);
  }

  static get CLOTHING_PALETTES(): Record<string, ClothingPalette> {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.clothingPalettes;
  }

  static get CLOTHING_PALETTE_KEYS(): string[] {
    return Object.keys(this.CLOTHING_PALETTES);
  }

  static get ACCESSORY_PALETTES(): Record<string, ClothingPalette> {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.accessoryPalettes;
  }

  static get BACKGROUND_PALETTES() {
    if (!this.palettesData) {
      throw new Error('PortraitPalettes: Data not loaded! Import from the package root (it injects the bundled data) or call injectData().');
    }
    return this.palettesData.backgroundPalettes;
  }

  static get PROFESSION_COLORS() {
    // This appears to be a constant that might not be in JSON yet
    // TODO: Add to JSON when ready
    return {
      combat: {
        primary: "#ff4444",
        secondary: "#cc3333",
        glow: "rgba(255, 68, 68, 0.3)",
      },
      economic: {
        primary: "#00ff00",
        secondary: "#00cc00",
        glow: "rgba(0, 255, 0, 0.3)",
      },
    };
  }
}

// Export the data class
export { PortraitPalettesData };

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get a skin palette by key, with fallback
 */
export function getSkinPalette(key: string): SkinPalette {
  const palettes = PortraitPalettesData.SKIN_PALETTES;
  return palettes[key] || palettes.medium;
}

/**
 * Get a hair palette by key, with fallback
 */
export function getHairPalette(key: string): HairPalette {
  const palettes = PortraitPalettesData.HAIR_PALETTES;
  return palettes[key] || palettes.brown;
}

/**
 * Get an eye palette by key, with fallback
 */
export function getEyePalette(key: string): EyePalette {
  const palettes = PortraitPalettesData.EYE_PALETTES;
  return palettes[key] || palettes.brown;
}

/**
 * Get a clothing palette by key, with fallback
 */
export function getClothingPalette(key: string): ClothingPalette {
  const palettes = PortraitPalettesData.CLOTHING_PALETTES;
  if (palettes[key]) return palettes[key];
  // A named colour of the sea look is found under any config (it is never rolled outside SEA_CONFIG).
  if (Object.prototype.hasOwnProperty.call(SEA_PALETTES, key)) return SEA_PALETTES[key]!;
  return palettes.neutral;
}

/**
 * Get accessory palette by key, with fallback
 */
export function getAccessoryPalette(key: string): ClothingPalette {
  const palettes = PortraitPalettesData.ACCESSORY_PALETTES;
  return palettes[key] || palettes.leather_brown;
}

/**
 * Parse hex color to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Blend two colors
 */
export function blendColors(
  color1: string,
  color2: string,
  factor: number
): string {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  const f = Math.max(0, Math.min(1, factor));

  return rgbToHex(
    c1.r + (c2.r - c1.r) * f,
    c1.g + (c2.g - c1.g) * f,
    c1.b + (c2.b - c1.b) * f
  );
}

/**
 * Darken a color
 */
export function darkenColor(color: string, amount: number): string {
  const c = hexToRgb(color);
  const f = 1 - Math.max(0, Math.min(1, amount));
  return rgbToHex(c.r * f, c.g * f, c.b * f);
}

/**
 * Lighten a color
 */
export function lightenColor(color: string, amount: number): string {
  const c = hexToRgb(color);
  const f = Math.max(0, Math.min(1, amount));
  return rgbToHex(
    c.r + (255 - c.r) * f,
    c.g + (255 - c.g) * f,
    c.b + (255 - c.b) * f
  );
}
