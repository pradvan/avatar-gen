/**
 * The doll's colours, from the same identity and palettes the portrait and the walker use, and the colour of every
 * cell for four facings. One pixel each: skin, hair, eyes, a hat or a covering, a beard, the clothes.
 */
import { EYEWEAR } from '../identity/slots';
import { getSkinPalette, getHairPalette, getEyePalette, getClothingPalette, darkenColor } from '../portrait/PortraitPalettes';
import { GARMENT_FAMILY } from '../config/drawable';
import type { AvatarIdentity } from '../identity/AvatarIdentity';
import { CELLS, PART_OF, cellAt, cellX, cellY } from './grid';

export type Facing = 'front' | 'back' | 'left' | 'right';
export const FACINGS: readonly Facing[] = ['front', 'back', 'left', 'right'];

export interface DollLook {
  skin: string;
  skinDark: string;
  hair: string;
  hairDark: string;
  eye: string;
  /** What is on the eyes, from the identity's accessories ('' when nothing): glasses, shades, visor, goggles, monocle, eyepatch, eyepatch_right. */
  eyewear: string;
  shirt: string;
  shirtDark: string;
  sleeve: string;
  pants: string;
  boots: string;
  /** Hair on the head: 'full', 'short' (one row), or 'none' (a bare scalp). */
  scalp: 'full' | 'short' | 'none';
  /** Hair that falls past the jaw (seen at the sides and down the back). */
  long: boolean;
  /** A hat over the top two rows ('crown'), a band on the second row ('band'), or nothing. */
  hat: { colour: string; kind: 'crown' | 'band' | 'ears' } | null;
  /** A hood or hijab: the head is framed in this colour (sides and back). '' for none. */
  frame: string;
  /** A beard on the chin row ('full' or 'chin'), a moustache on the mouth row ('lip'), or none. */
  beard: 'full' | 'chin' | 'lip' | '';
  /** A robe, poncho or apron: the hem hangs over the thighs. */
  hem: boolean;
  /** The colours of a torn edge. */
  raw: [string, string];
}

export interface DollLookOptions {
  /** What it fights or works in: a team colour over the identity's clothes. */
  shirt?: string;
  /** Torn edges (default blood). */
  raw?: [string, string];
}

/** The walker's own pants and boots, so the doll and the walker dress alike. */
export const PANTS = '#34343c';
export const BOOTS = '#1e1e26';
export const RAW: [string, string] = ['#a8101c', '#6e0c16'];
const LABCOAT = '#d8d8d0';

const BARE = new Set(['bald', 'shaved']);
const SHORT = new Set(['buzz']);
const LONG = new Set(['long', 'long_wavy', 'curly_long', 'ponytail', 'side_braid', 'braids', 'locs', 'long_bangs', 'pigtails', 'mullet']);
const FULL_BEARD = new Set(['full_beard', 'mutton_chops', 'chinstrap']);
const CHIN = new Set(['goatee', 'van_dyke', 'soul_patch']);
const LIP = new Set(['mustache', 'handlebar']);
const FRAMES = new Set(['hijab', 'hood']);

/** The colour of a hat on the doll, as the walker paints it. */
function hatOf(headwear: string, cloth: { primary: string; secondary: string; accent: string }): DollLook['hat'] {
  switch (headwear) {
    case '': case 'none': return null;
    case 'hardhat': return { colour: '#d8c030', kind: 'crown' };
    case 'helmet': return { colour: '#6a7078', kind: 'crown' };
    case 'cowboy': return { colour: '#a87040', kind: 'crown' };
    case 'beanie': case 'turban': case 'ushanka': return { colour: cloth.secondary, kind: 'crown' };
    case 'bandana': case 'headband': return { colour: cloth.accent, kind: 'band' };
    case 'goggles_up': return { colour: '#403020', kind: 'band' };
    case 'headset': return { colour: '#303030', kind: 'ears' };
    case 'bicorne': return { colour: cloth.primary, kind: 'crown' };
    case 'admiral_hat': return { colour: '#1a1c26', kind: 'crown' };
    case 'captain_cap': return { colour: '#e6e4dc', kind: 'crown' };
    case 'kerchief': return { colour: cloth.primary, kind: 'crown' };
    default: return { colour: cloth.primary, kind: 'crown' };
  }
}

/** The fields of an identity the doll reads. */
export type DollIdentity = Pick<AvatarIdentity, 'skinTone' | 'hairStyle' | 'hairColor' | 'eyeColor' | 'facialHair' | 'headwear' | 'clothing' | 'clothingColor'> & Partial<Pick<AvatarIdentity, 'accessories'>>;

/** The doll's colours for an identity (from resolveIdentity). */
export function dollLook(id: DollIdentity, options: DollLookOptions = {}): DollLook {
  const skin = getSkinPalette(id.skinTone);
  const hair = getHairPalette(id.hairColor);
  const eye = getEyePalette(id.eyeColor);
  const cloth = getClothingPalette(id.clothingColor);
  const family = GARMENT_FAMILY[id.clothing] ?? 'slim';
  const labcoat = id.clothing === 'labcoat';
  const shirt = options.shirt ?? (labcoat ? LABCOAT : cloth.primary);
  const sleeve = options.shirt ? darkenColor(options.shirt, 0.3) : id.clothing === 'tank' ? skin.base : labcoat ? LABCOAT : cloth.secondary;
  const legs = family === 'suit' ? (labcoat ? LABCOAT : options.shirt ?? cloth.primary) : PANTS;
  const frame = FRAMES.has(id.headwear) ? cloth.primary : '';
  return {
    skin: skin.base,
    skinDark: skin.shadow,
    hair: hair.base,
    hairDark: hair.shadow,
    eye: darkenColor(eye.iris, 0.6),
    eyewear: EYEWEAR.find((e) => id.accessories?.includes(e)) ?? '',
    shirt,
    shirtDark: darkenColor(shirt, 0.3),
    sleeve,
    pants: legs,
    boots: BOOTS,
    scalp: BARE.has(id.hairStyle) ? 'none' : SHORT.has(id.hairStyle) ? 'short' : 'full',
    long: LONG.has(id.hairStyle),
    hat: frame ? { colour: frame, kind: 'crown' } : hatOf(id.headwear, cloth),
    frame,
    beard: FULL_BEARD.has(id.facialHair) ? 'full' : CHIN.has(id.facialHair) ? 'chin' : LIP.has(id.facialHair) ? 'lip' : '',
    hem: family === 'drape',
    raw: options.raw ?? RAW,
  };
}

/** Eyewear colours, as the walker paints them. */
const LENS = '#8ab8c8';
const RIM = '#20242c';
const SHADES = '#101018';
const VISOR = '#60c8d8';
const GOGGLE_RIM = '#3a3a30';
const GOLD = '#c8a040';
const PATCH = '#0a0a0e';

/** The eye row with eyewear on: the colour of column x, or '' to paint the face as usual. eyes = the two eye columns. */
function eyewearColour(kind: string, x: number, eyes: number[]): string {
  const [a, b] = [eyes[0]!, eyes[eyes.length - 1]!];
  const on = x === a || x === b;
  const between = x > a && x < b;
  switch (kind) {
    case 'glasses': return on ? LENS : between ? RIM : '';
    case 'goggles': return on ? LENS : between ? GOGGLE_RIM : '';
    case 'shades': return on || between ? SHADES : '';
    case 'visor': return on || between ? VISOR : '';
    case 'monocle': return x === b ? LENS : '';
    case 'eyepatch': return x === a ? PATCH : '';
    case 'eyepatch_right': return x === b ? PATCH : '';
    default: return '';
  }
}

/** Which columns of the head are its sides from this facing: the near cheek shows the face, the far side hair. */
function backSide(facing: Facing, x: number): boolean {
  return facing === 'left' ? x === 5 : facing === 'right' ? x === 0 : x === 0 || x === 5;
}

/** The columns of the two eyes, by facing (lists made once: this runs for every cell of every doll drawn). */
const EYES_LEFT = [0, 2];
const EYES_RIGHT = [3, 5];
const EYES_FRONT = [1, 4];

/** The colour of one cell of a whole body. */
export function cellColour(look: DollLook, cell: number, facing: Facing = 'front', blink = false): string {
  const x = cellX(cell);
  const y = cellY(cell);
  const hair = look.scalp === 'none' ? look.skin : look.hair;

  if (y <= 5) {
    // The head: what is on top, then the face (the back of the head from behind)
    const crown = look.hat?.kind === 'crown' ? look.hat.colour : '';
    if (y === 0) return crown || hair;
    if (y === 1) return crown || (look.hat?.kind === 'band' ? look.hat.colour : look.scalp === 'full' ? look.hair : look.skin);
    if (facing === 'back') {
      if (look.frame) return look.frame;
      if (y === 5) return look.long ? look.hair : look.skinDark;
      return look.scalp === 'full' ? look.hair : look.scalp === 'short' && y === 2 ? look.hair : look.skin;
    }
    const side = backSide(facing, x);
    if (side && y <= 4) {
      if (look.frame) return look.frame;
      if (y === 2 && look.hat?.kind === 'ears') return look.hat.colour;
      if (look.scalp === 'full' && (y === 2 || look.long)) return look.hair;
    }
    if (y === 2 && look.eyewear.startsWith('eyepatch')) {
      // The patch runs up over the brow, so it reads as more than a dark eye
      const eyes = facing === 'left' ? EYES_LEFT : facing === 'right' ? EYES_RIGHT : EYES_FRONT;
      if (eyewearColour(look.eyewear, x, eyes)) return PATCH;
    }
    if (y === 3) {
      const eyes = facing === 'left' ? EYES_LEFT : facing === 'right' ? EYES_RIGHT : EYES_FRONT;
      const worn = look.eyewear ? eyewearColour(look.eyewear, x, eyes) : '';
      if (worn) return worn; // eyewear stays on through a blink
      if (!blink && eyes.includes(x)) return look.eye;
    }
    if (y === 4 && look.beard === 'lip') {
      const lip = facing === 'left' ? [1] : facing === 'right' ? [4] : [2, 3];
      if (lip.includes(x)) return look.hair;
    }
    if (y === 5) {
      if (look.beard === 'full' && !(facing === 'left' && x === 4) && !(facing === 'right' && x === 1)) return look.hair;
      if (look.beard === 'chin') {
        const chin = facing === 'left' ? [1, 2] : facing === 'right' ? [3, 4] : [2, 3];
        if (chin.includes(x)) return look.hair;
      }
      return look.frame && (x === 1 || x === 4) ? look.frame : look.skinDark;
    }
    return look.skin;
  }

  if (y <= 10) {
    if (x === 0 || x === 5) return y === 10 ? look.skin : look.sleeve; // a sleeve, then a hand
    if (y === 6 && facing === 'back' && look.long && !look.frame) return look.hair; // hair down the back
    if (y === 10) return look.pants === PANTS ? PANTS : look.shirtDark; // the belt
    return x === 4 ? look.shirtDark : look.shirt; // light from the upper left
  }

  if (y === 11 && look.hem) return x === 1 || x === 2 ? look.shirt : look.shirtDark; // a robe or apron over the thighs
  return y >= 15 ? look.boots : look.pants;
}

/** True when a living cell borders a hole where the body used to be: it shows raw. */
export function torn(cells: Uint8Array, cell: number): boolean {
  const x = cellX(cell);
  const y = cellY(cell);
  return hole(cells, cellAt(x - 1, y)) || hole(cells, cellAt(x + 1, y)) || hole(cells, cellAt(x, y - 1)) || hole(cells, cellAt(x, y + 1));
}

/** A cell of the body's shape that is gone. */
function hole(cells: Uint8Array, other: number): boolean {
  return other >= 0 && !!PART_OF[other] && !cells[other];
}

/** The colour a cell shows now: its own, or raw where the body is torn next to it. */
export function shownColour(cells: Uint8Array, look: DollLook, cell: number, facing: Facing = 'front', blink = false): string {
  if (torn(cells, cell)) return (cell * 7 + cellY(cell)) % 3 === 0 ? look.raw[1] : look.raw[0];
  return cellColour(look, cell, facing, blink);
}

/** Every cell of a whole body has a colour (for checks). */
export function paintedCells(look: DollLook, facing: Facing): string[] {
  const out: string[] = [];
  for (let cell = 0; cell < CELLS; cell++) if (PART_OF[cell]) out.push(cellColour(look, cell, facing));
  return out;
}

/** A light on a doll: a colour ('#5c6ca0' for a night; '#ffffff' changes nothing) or its three parts, 0 to 255. */
export type DollLight = string | readonly [number, number, number];

const LIT = new Map<string, Map<string, string>>();

/**
 * A colour under a light: multiplied with it, part by part, the way a scene lights its ground and its walls. Drawing
 * takes the same light (drawDoll, dollPixels, drawCrowd, crowdPixels), so a doll standing in a scene is lit by the
 * scene's hour. Each colour is worked out once for a light.
 */
export function lit(colour: string, light: DollLight | null | undefined): string {
  if (!light || colour.length !== 7 || colour[0] !== '#') return colour;
  const key = typeof light === 'string' ? light : light.join(',');
  let seen = LIT.get(key);
  if (!seen) { if (LIT.size > 32) LIT.clear(); seen = new Map(); LIT.set(key, seen); }
  let out = seen.get(colour);
  if (out === undefined) {
    const l = typeof light === 'string' ? [1, 3, 5].map((i) => parseInt(light.slice(i, i + 2), 16)) : light;
    out = '#' + [1, 3, 5].map((i, c) => Math.max(0, Math.min(255, Math.round((parseInt(colour.slice(i, i + 2), 16) * l[c]!) / 255))).toString(16).padStart(2, '0')).join('');
    seen.set(colour, out);
  }
  return out;
}
