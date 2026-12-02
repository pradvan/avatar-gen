// The studio's tabs and fields for a config. Every list comes from the config,
// so the village example (or any copy's config) fills the same tabs. Call after setAvatarConfig: the swatch colours
// read the active palettes.
import {
  attributeChoices, getSkinPalette, getHairPalette, getEyePalette, getClothingPalette, EYEWEAR, FACE_WIDTHS, FACE_LENGTHS,
  type AvatarConfig, type Option,
} from '../src/index';

/** Fields that map straight onto resolveIdentity overrides. */
export const LOOK = [
  'gender', 'faceShape', 'noseType', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'eyeColor', 'eyeShape', 'age', 'skinMark',
  'headwear', 'clothing', 'clothingColor',
] as const;
export type LookKey = (typeof LOOK)[number];
/** The head's exact stretch: rides with the Width and Length rows (so a lock keeps it to the pixel). */
export const STRETCH = ['faceWidthJitter', 'faceHeightJitter'] as const;
export type StretchKey = (typeof STRETCH)[number];
/** Rows over parts of the identity, by name: the head's width and length, eyewear and one extra. */
export const NAMED = ['faceWidth', 'faceLength', 'eyewear', 'extra'] as const;
export type NamedKey = (typeof NAMED)[number];
/** The exact value a named row carries along. */
export const STRETCH_OF: Partial<Record<NamedKey, StretchKey>> = { faceWidth: 'faceWidthJitter', faceLength: 'faceHeightJitter' };
export type Key = LookKey | StretchKey | NamedKey | 'job' | 'faction' | 'background' | 'damage';

export interface Field {
  key: Key;
  label: string;
  /** The name outside its tab (the locked line, screen readers) when the label alone is unclear: "hair colour". */
  say?: string;
  values: Option[];
  /** Swatch colours for a value (a second colour shows as a split chip). Absent: the field is face tiles. */
  colour?: (v: string) => [string, string?];
  /** Unnamed values that roll and lock with this field (the head's stretch rides with Head). */
  extras?: readonly StretchKey[];
}
export interface Tab { id: string; label: string; fields: Field[] }

/** A field's name outside its tab. */
export const nameOf = (f: Field) => f.say ?? f.label.toLowerCase();

export const DAMAGE: Option[] = [
  { value: '0', label: 'clean' }, { value: '1', label: 'light' }, { value: '2', label: 'hurt' }, { value: '3', label: 'heavy' },
];

/** A job brings its own outfit, colours, hat and scenes: when the job changes, these follow it instead of staying held. */
export const JOB_LOOK: readonly Key[] = ['clothing', 'clothingColor', 'headwear', 'background'];

const names = (m: Readonly<Record<string, number>>): Option[] => Object.keys(m).map((v) => ({ value: v, label: v }));
const opts = (vs: string[]): Option[] => vs.map((v) => ({ value: v, label: v.replace(/_/g, ' ') }));

export function tabsFor(cfg: AvatarConfig): Tab[] {
  const c = attributeChoices(cfg);
  // every accessory the config can roll (plain, jobs), in a stable order
  const accessories = [...new Set([...cfg.accessories, ...Object.values(cfg.jobs).flatMap((j) => j.accessories ?? []), 'glasses'])];
  return [
    { id: 'face', label: 'Face', fields: [
      { key: 'skinTone', label: 'Skin', values: c.skinTones, colour: (v) => [getSkinPalette(v).base] },
      { key: 'eyeColor', label: 'Eyes', values: c.eyeColors, colour: (v) => [getEyePalette(v).iris] },
      { key: 'gender', label: 'Gender', values: c.genders },
      { key: 'faceShape', label: 'Head', values: cfg.faceShapes.map((v) => ({ value: v, label: v })) },
      { key: 'faceWidth', label: 'Width', say: 'head width', values: names(FACE_WIDTHS), extras: ['faceWidthJitter'] },
      { key: 'faceLength', label: 'Length', say: 'head length', values: names(FACE_LENGTHS), extras: ['faceHeightJitter'] },
      { key: 'noseType', label: 'Nose', values: cfg.noses.map((v) => ({ value: v, label: v })) },
      { key: 'age', label: 'Age', values: c.ages },
      { key: 'eyeShape', label: 'Eye shape', values: c.eyeShapes },
      { key: 'skinMark', label: 'Marks', values: c.skinMarks },
    ] },
    { id: 'hair', label: 'Hair', fields: [
      { key: 'hairColor', label: 'Colour', say: 'hair colour', values: c.hairColors, colour: (v) => [getHairPalette(v).base] },
      { key: 'hairStyle', label: 'Style', say: 'hair style', values: c.hairStyles },
      { key: 'facialHair', label: 'Beard', values: c.facialHair },
    ] },
    { id: 'clothes', label: 'Clothes', fields: [
      { key: 'clothingColor', label: 'Colours', say: 'clothes colours', values: c.colorways, colour: (v) => { const p = getClothingPalette(v); return [p.primary, p.secondary]; } },
      { key: 'clothing', label: 'Top', values: c.garments },
      { key: 'headwear', label: 'Hat', values: c.headwear },
      { key: 'eyewear', label: 'Eyewear', values: opts(['none', ...accessories.filter((a) => EYEWEAR.includes(a))]) },
      { key: 'extra', label: 'Extra', say: 'extra accessory', values: opts(['none', ...accessories.filter((a) => !EYEWEAR.includes(a) && a !== 'none')]) },
    ] },
    { id: 'background', label: 'Background', fields: [{ key: 'background', label: 'Background', values: c.backgrounds }] },
    { id: 'more', label: 'More', fields: [
      { key: 'job', label: 'Job', values: [{ value: '', label: 'civilian' }, ...c.jobs] },
      { key: 'faction', label: 'Faction', values: [{ value: '', label: 'none' }, ...c.factions] },
      { key: 'damage', label: 'Damage', values: DAMAGE },
    ] },
  ];
}
