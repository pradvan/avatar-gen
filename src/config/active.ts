/**
 * The active AvatarConfig. Every roll and painter reads it through
 * getAvatarConfig(); SPACE_CONFIG is active until setAvatarConfig() swaps it.
 *
 *   setAvatarConfig(MY_CONFIG);                        // whole config
 *   setAvatarConfig(extendAvatarConfig(SPACE_CONFIG, { jobs: { ... } }));
 *
 * The switch is global (one look per page), which suits a kit a project
 * copies: set it once at start-up, before drawing.
 */

import { SPACE_CONFIG } from './space';
import type { AvatarConfig, JobLook, Option } from './types';
import { PortraitPalettesData } from '../portrait/PortraitPalettes';
import {
  BUILTIN_BACKGROUNDS, CREED_MARKS, DRAWABLE_ACCESSORIES, DRAWABLE_GARMENTS, DRAWABLE_GENDERS,
  DRAWABLE_HEADWEAR, DRAWABLE_NOSES, DRAWABLE_EYE_SHAPES, DRAWABLE_SKIN_MARKS, DRAWABLE_AGES, drawableFaceShapes, drawableFacialHair, drawableHairStyles, paletteKeys,
} from './drawable';

let active: AvatarConfig = SPACE_CONFIG;

export function getAvatarConfig(): AvatarConfig {
  return active;
}

/**
 * Make `config` the look for everything drawn from now on. Its palettes are
 * layered over the bundled ones. Throws, listing the problems, when a value
 * can't be drawn (call checkAvatarConfig yourself to see them first).
 */
export function setAvatarConfig(config: AvatarConfig): void {
  const previous = active;
  PortraitPalettesData.setExtras(config.palettes);
  const problems = checkAvatarConfig(config);
  if (problems.length) {
    PortraitPalettesData.setExtras(previous.palettes);
    throw new Error(`avatar config "${config.name}" has values the painters can't draw:\n  ${problems.join('\n  ')}`);
  }
  active = config;
}

/** Back to SPACE_CONFIG. */
export function resetAvatarConfig(): void {
  setAvatarConfig(SPACE_CONFIG);
}

/**
 * A new config: `base` with the top-level fields of `patch` replacing its
 * own. Records are replaced, not merged; to add one job, spread the base:
 * `{ jobs: { ...SPACE_CONFIG.jobs, cook: {...} } }`.
 */
export function extendAvatarConfig(base: AvatarConfig, patch: Partial<AvatarConfig>): AvatarConfig {
  return { ...base, ...patch, civilian: { ...base.civilian, ...patch.civilian }, chances: { ...base.chances, ...patch.chances } };
}

/** The job's face pools, or undefined when the job keeps the civilian face. */
export function jobFacePools(job: JobLook | undefined): JobLook | undefined {
  return job && (job.headwear || job.facialHair || job.accessories) ? job : undefined;
}

/**
 * Every value in `config` that the painters can't draw, as readable lines.
 * Empty means the config is good. Reads palettes as currently loaded, so
 * call it after the config's palettes are in (setAvatarConfig does).
 */
export function checkAvatarConfig(config: AvatarConfig): string[] {
  const out: string[] = [];
  const pal = paletteKeys();
  const extra = config.palettes ?? {};
  const has = (list: readonly string[], v: string, more?: Record<string, unknown>) => list.includes(v) || !!more?.[v];
  const each = (where: string, values: readonly string[], ok: (v: string) => boolean) => {
    if (!values.length) out.push(`${where}: empty`);
    for (const v of values) if (!ok(v)) out.push(`${where}: "${v}"`);
  };
  const hair = drawableHairStyles();
  const facial = drawableFacialHair();
  const scenes = (v: string) => BUILTIN_BACKGROUNDS.includes(v) || typeof config.scenes[v] === 'function';
  const garment = (v: string) => DRAWABLE_GARMENTS.includes(v);
  const clothing = (v: string) => has(pal.clothing, v, extra.clothing);

  each('genders', Object.keys(config.genders), (v) => DRAWABLE_GENDERS.includes(v));
  each('faceShapes', config.faceShapes, (v) => drawableFaceShapes().includes(v));
  each('skinTones', Object.keys(config.skinTones), (v) => has(pal.skin, v, extra.skin));
  each('hairColors', Object.keys(config.hairColors), (v) => has(pal.hair, v, extra.hair));
  each('eyeColors', Object.keys(config.eyeColors), (v) => has(pal.eye, v, extra.eye));
  for (const [g, pool] of Object.entries(config.hairStyles)) each(`hairStyles.${g}`, pool, (v) => hair.includes(v));
  for (const [g, pool] of Object.entries(config.facialHair)) each(`facialHair.${g}`, pool, (v) => facial.includes(v));
  each('noses', config.noses, (v) => DRAWABLE_NOSES.includes(v));
  if (config.eyeShapes) each('eyeShapes', Object.keys(config.eyeShapes), (v) => DRAWABLE_EYE_SHAPES.includes(v));
  for (const [g, pool] of Object.entries(config.hairStylesExtra ?? {})) each(`hairStylesExtra.${g}`, pool, (v) => hair.includes(v));
  for (const [g, pool] of Object.entries(config.headCoverings ?? {})) each(`headCoverings.${g}`, pool, (v) => DRAWABLE_HEADWEAR.includes(v));
  if (config.ages) each('ages', Object.keys(config.ages), (v) => DRAWABLE_AGES.includes(v));
  if (config.skinMarks) each('skinMarks', Object.keys(config.skinMarks), (v) => DRAWABLE_SKIN_MARKS.includes(v));
  each('headwear', config.headwear, (v) => DRAWABLE_HEADWEAR.includes(v));
  each('accessories', config.accessories, (v) => DRAWABLE_ACCESSORIES.includes(v));
  each('civilian.garments', config.civilian.garments, garment);
  each('civilian.colorways', config.civilian.colorways, clothing);
  each('civilian.backgrounds', config.civilian.backgrounds, scenes);
  for (const [k, j] of Object.entries(config.jobs)) {
    each(`jobs.${k}.garments`, j.garments, garment);
    each(`jobs.${k}.colorway`, [j.colorway], clothing);
    if (j.colorways) each(`jobs.${k}.colorways`, j.colorways, clothing);
    each(`jobs.${k}.backgrounds`, j.backgrounds, scenes);
    if (j.headwear) each(`jobs.${k}.headwear`, j.headwear, (v) => DRAWABLE_HEADWEAR.includes(v));
    if (j.facialHair) each(`jobs.${k}.facialHair`, j.facialHair, (v) => facial.includes(v));
    if (j.accessories) each(`jobs.${k}.accessories`, j.accessories, (v) => DRAWABLE_ACCESSORIES.includes(v));
  }
  if (config.jobs['']) out.push('jobs: "" is reserved for no job (use civilian)');
  for (const [k, f] of Object.entries(config.factions)) {
    if (!CREED_MARKS.includes(f.mark)) out.push(`factions.${k}.mark: "${f.mark}"`);
    each(`factions.${k}.jewels`, f.jewels, (v) => /^#[0-9a-f]{6}$/i.test(v));
    each(`factions.${k}.nights`, f.nights, (v) => /^#[0-9a-f]{6}$/i.test(v));
    if (f.colorways) each(`factions.${k}.colorways`, f.colorways, clothing);
  }
  for (const [k, p] of Object.entries(config.scenes)) {
    if (typeof p !== 'function') out.push(`scenes.${k}: not a painter function`);
  }
  each('colorways', config.colorways.map((o) => o.value), clothing);
  each('options.skin', config.options.skin.map((o) => o.value), (v) => has(pal.skin, v, extra.skin));
  each('options.hairColor', config.options.hairColor.map((o) => o.value), (v) => has(pal.hair, v, extra.hair));
  each('options.eyeColor', config.options.eyeColor.map((o) => o.value), (v) => has(pal.eye, v, extra.eye));
  if (config.names) {
    for (const k of ['male', 'female', 'last'] as const) if (!config.names[k]?.length) out.push(`names.${k}: empty`);
  }
  return out;
}

const pretty = (v: string) => v.replace(/_/g, ' ');
const uniq = (xs: string[]) => [...new Set(xs)];
const asOptions = (xs: string[]): Option[] => uniq(xs).map((v) => ({ value: v, label: pretty(v) }));

/** Labelled choice lists an avatar editor shows, all from one config. */
export interface AttributeChoices {
  jobs: Option[];
  factions: Option[];
  backgrounds: Option[];
  genders: Option[];
  skinTones: Option[];
  hairStyles: Option[];
  hairColors: Option[];
  facialHair: Option[];
  eyeColors: Option[];
  eyeShapes: Option[];
  ages: Option[];
  skinMarks: Option[];
  headwear: Option[];
  garments: Option[];
  colorways: Option[];
}

/**
 * The editor lists for a config: everything its rolls can produce, in pool
 * order, labelled (option lists and colorway names where it has them).
 */
export function attributeChoices(config: AvatarConfig = active): AttributeChoices {
  const jobs = Object.values(config.jobs);
  const withLabels = (labelled: Option[], rolled: string[]): Option[] => {
    const seen = new Set(labelled.map((o) => o.value));
    return [...labelled, ...asOptions(rolled.filter((v) => !seen.has(v)))];
  };
  return {
    jobs: Object.entries(config.jobs).map(([value, j]) => ({ value, label: j.label ?? pretty(value) })),
    factions: Object.entries(config.factions).map(([value, f]) => ({ value, label: f.label ?? pretty(value) })),
    backgrounds: asOptions([
      ...Object.keys(config.scenes), ...config.civilian.backgrounds, ...jobs.flatMap((j) => j.backgrounds),
      ...BUILTIN_BACKGROUNDS,
    ]).map((o) => {
      const label = config.sceneLabels && Object.prototype.hasOwnProperty.call(config.sceneLabels, o.value) ? config.sceneLabels[o.value] : undefined;
      return label ? { value: o.value, label } : o;
    }),
    genders: asOptions(Object.keys(config.genders)),
    skinTones: withLabels(config.options.skin, Object.keys(config.skinTones)),
    hairStyles: asOptions([...Object.values(config.hairStyles).flat(), ...Object.values(config.hairStylesExtra ?? {}).flat()]),
    hairColors: withLabels(config.options.hairColor, Object.keys(config.hairColors)),
    facialHair: asOptions(['none', ...Object.values(config.facialHair).flat(), ...jobs.flatMap((j) => j.facialHair ?? [])]),
    eyeColors: withLabels(config.options.eyeColor, Object.keys(config.eyeColors)),
    eyeShapes: asOptions(config.eyeShapes ? Object.keys(config.eyeShapes) : DRAWABLE_EYE_SHAPES),
    ages: asOptions(config.ages ? Object.keys(config.ages) : DRAWABLE_AGES),
    skinMarks: asOptions(config.skinMarks ? Object.keys(config.skinMarks) : DRAWABLE_SKIN_MARKS),
    headwear: asOptions([
      'none', ...config.headwear, ...jobs.flatMap((j) => j.headwear ?? []), ...Object.values(config.headCoverings ?? {}).flat(),
    ]),
    garments: asOptions([...config.civilian.garments, ...jobs.flatMap((j) => j.garments)]),
    colorways: withLabels(config.colorways, [
      ...config.civilian.colorways, ...jobs.flatMap((j) => [j.colorway, ...(j.colorways ?? [])]),
      ...Object.values(config.factions).flatMap((f) => f.colorways ?? []),
    ]),
  };
}
