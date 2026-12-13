/**
 * What the painters can draw. A config may only pick from these; anything
 * else silently falls back to a default look, which checkAvatarConfig flags.
 *
 * Add a value here only together with the painter code that draws it
 * (test/config.test.ts renders every value and fails on one that draws
 * nothing new).
 */

import { PortraitStylesData } from '../portrait/PortraitStyles';
import { PortraitPalettesData } from '../portrait/PortraitPalettes';
import { PortraitTemplatesData } from '../portrait/PortraitTemplates';
import type { CreedMark } from './types';

/** Headwear the portrait (PortraitHeadwear) and walker paint. */
export const DRAWABLE_HEADWEAR = [
  'none', 'fedora', 'cap', 'bandana', 'tricorn', 'hardhat', 'helmet', 'goggles_up', 'hood', 'beanie',
  'beret', 'cowboy', 'headset', 'visor_hat', 'turban', 'pilot_cap', 'bowler', 'top_hat', 'ushanka', 'headband',
  'hijab',
  // the sea look (appended: order is never rolled from, but keep the habit)
  'bicorne', 'admiral_hat', 'captain_cap', 'kerchief',
];

/** Skin marks PortraitHead can draw. */
export const DRAWABLE_SKIN_MARKS = ['none', 'freckles', 'mole', 'beauty_mark'];

/** Ages PortraitHead can draw (older adds lines to the face). */
export const DRAWABLE_AGES = ['adult', 'older'];

/** Accessories the portrait paints (the walker shows a readable subset: no scar, no cybernetic). */
export const DRAWABLE_ACCESSORIES = [
  'none', 'glasses', 'shades', 'visor', 'eyepatch', 'eyepatch_right', 'earring', 'scar', 'goggles', 'mask',
  'cybernetic', 'monocle', 'cigar', 'necklace', 'nose_ring',
];

export const DRAWABLE_NOSES = ['normal', 'small', 'wide', 'pointed', 'flat'];

/** Eye shapes PortraitEyes can draw. */
export const DRAWABLE_EYE_SHAPES = ['round', 'large', 'narrow', 'almond', 'small'];

export const DRAWABLE_GENDERS = ['male', 'female', 'androgynous'];

/** Backgrounds every config gets on top of its own scenes. */
export const BUILTIN_BACKGROUNDS = ['gradient', 'solid', 'blur', 'none'];

export const CREED_MARKS: CreedMark[] = ['leaf', 'rank', 'sash', 'medallion', 'wrap', 'patch'];

// ---------------------------------------------------------------------------
// Garment → walker silhouette family
// ---------------------------------------------------------------------------

export type GarmentFamily = 'slim' | 'layered' | 'suit' | 'bulk' | 'drape';

export const GARMENT_FAMILY: Record<string, GarmentFamily> = {
  // slim — current torso, garment-colored, dark pants
  casual: 'slim', tshirt: 'slim', vneck: 'slim', scoop: 'slim',
  tank: 'slim', polo: 'slim', turtleneck: 'slim', sweater: 'slim',
  // layered — +1px torso outline, lapel/zip line; coat = longer hem
  jacket: 'layered', coat: 'layered', hoodie: 'layered', buttonup: 'layered',
  // suit — full-body garment color incl. legs
  jumpsuit: 'suit', flightsuit: 'suit', uniform: 'suit', overalls: 'suit', labcoat: 'suit',
  hazmat: 'suit', racer: 'suit', vacsuit: 'suit',
  // bulk — +1px wider torso, plate shading band
  armor: 'bulk', vest: 'bulk',
  // drape — flared hem over upper legs
  robe: 'drape', poncho: 'drape', apron: 'drape',
  // the sea look (appended)
  frock_coat: 'layered', sailor_stripes: 'slim', governor_coat: 'layered', corsair_vest: 'bulk',
};

/** Every garment key the identity system may emit (AV4 closure check). */
export const ALL_GARMENTS = Object.keys(GARMENT_FAMILY);

/** Garments the bust and walker paint (keys of GARMENT_FAMILY). */
export const DRAWABLE_GARMENTS: readonly string[] = ALL_GARMENTS;

/** Data-driven sets, read live from the injected JSON (plus config palettes). */
export function drawableHairStyles(): string[] {
  return Object.keys(PortraitStylesData.HAIR_STYLES);
}
export function drawableFacialHair(): string[] {
  return Object.keys(PortraitStylesData.FACIAL_HAIR_STYLES);
}
export function drawableFaceShapes(): string[] {
  return PortraitTemplatesData.FACE_TEMPLATE_KEYS;
}
export function paletteKeys(): { skin: string[]; hair: string[]; eye: string[]; clothing: string[] } {
  return {
    skin: PortraitPalettesData.SKIN_PALETTE_KEYS,
    hair: PortraitPalettesData.HAIR_PALETTE_KEYS,
    eye: PortraitPalettesData.EYE_PALETTE_KEYS,
    clothing: PortraitPalettesData.CLOTHING_PALETTE_KEYS,
  };
}
