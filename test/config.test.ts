/**
 * Attribute config: the space default is valid and drawable, a second config
 * (examples/village.ts) swaps jobs, scenes, palettes, factions and names, and
 * a value the painters can't draw is refused.
 */
import { describe, it, expect, afterEach } from 'vitest';
import {
  SPACE_CONFIG, getAvatarConfig, setAvatarConfig, resetAvatarConfig, extendAvatarConfig, checkAvatarConfig,
  attributeChoices, resolveIdentity, portraitParamsOf, CharacterPortraitGenerator, generatePortraitName,
  factionFromSeed, defaultBackgroundFor, DRAWABLE_HEADWEAR, DRAWABLE_ACCESSORIES, DRAWABLE_GARMENTS, CREED_MARKS,
  drawableHairStyles, drawableFacialHair, AvatarWalkerGenerator, walkerAppearanceOf,
} from '../src/index';
import { VILLAGE_CONFIG } from '../examples/village';

function hash(cv: HTMLCanvasElement): string {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}

const BASE = {
  seed: 4242, gender: 'male', hairStyle: 'short', headwear: 'none', facialHair: 'none', accessories: [] as string[],
  clothing: 'casual', clothingColor: 'neutral', backgroundType: 'none', skinTone: 'medium', hairColor: 'brown', eyeColor: 'brown',
} as const;
const face = (o: Record<string, unknown>) => hash(new CharacterPortraitGenerator(4242).generateCanvas({ ...BASE, ...o } as never));

afterEach(() => resetAvatarConfig());

describe('space default', () => {
  it('is the active config and passes its own check', () => {
    expect(getAvatarConfig()).toBe(SPACE_CONFIG);
    expect(checkAvatarConfig(SPACE_CONFIG)).toEqual([]);
  });

  it('swapping away and back leaves every pixel as it was', () => {
    const before = hash(new CharacterPortraitGenerator(77).generateCanvas(portraitParamsOf(resolveIdentity(77, { job: 'pirate' }))));
    setAvatarConfig(VILLAGE_CONFIG);
    resetAvatarConfig();
    const after = hash(new CharacterPortraitGenerator(77).generateCanvas(portraitParamsOf(resolveIdentity(77, { job: 'pirate' }))));
    expect(after).toBe(before);
  });
});

describe('every drawable value draws something of its own', () => {
  // An unknown value draws the painter's fallback; only that fallback value
  // itself may look the same. Every other value must draw its own pixels.
  const distinct = (key: string, values: readonly string[], fallback: string, wrap: (v: string) => unknown = (v) => v) => {
    const seen = new Map<string, string>([[face({ [key]: wrap('zz_not_a_value') }), fallback]]);
    for (const v of values) {
      if (v === fallback) continue;
      const h = face({ [key]: wrap(v) });
      expect(seen.get(h), `${key} "${v}" draws the same as "${seen.get(h)}"`).toBeUndefined();
      seen.set(h, v);
    }
  };
  it('headwear', () => distinct('headwear', DRAWABLE_HEADWEAR, 'none'));
  it('accessories', () => distinct('accessories', DRAWABLE_ACCESSORIES, 'none', (v) => [v]));
  it('garments', () => distinct('clothing', DRAWABLE_GARMENTS, 'casual'));
  it('hair styles', () => distinct('hairStyle', drawableHairStyles(), 'short'));
  it('facial hair', () => distinct('facialHair', drawableFacialHair(), 'none'));
  it('creed marks each stamp their own shape', () => {
    const looks = CREED_MARKS.map((mark) => {
      setAvatarConfig(extendAvatarConfig(SPACE_CONFIG, { factions: { f: { jewels: ['#ff0000'], nights: ['#200000'], mark } } }));
      return face({ factionArchetype: 'f', backgroundType: 'gradient' });
    });
    expect(new Set(looks).size).toBe(CREED_MARKS.length);
  });
  it('space scenes', () => {
    const looks = Object.keys(SPACE_CONFIG.scenes).map((s) => face({ backgroundType: s }));
    expect(new Set(looks).size).toBe(looks.length);
    expect(looks).not.toContain(face({ backgroundType: 'blur' }));
  });
});

describe('a second config (examples/village.ts)', () => {
  it('passes the check', () => {
    expect(checkAvatarConfig(VILLAGE_CONFIG)).toEqual([]);
  });

  it('swaps jobs: garments, colorway and scene come from the village', () => {
    setAvatarConfig(VILLAGE_CONFIG);
    for (let seed = 1; seed <= 30; seed++) {
      const id = resolveIdentity(seed, { job: 'baker' });
      expect(['apron', 'buttonup']).toContain(id.clothing);
      expect(id.clothingColor).toBe('flour');
      expect(defaultBackgroundFor(seed, 'baker')).toBe('bakery');
      expect(['meadow', 'library', 'gradient']).toContain(defaultBackgroundFor(seed));
    }
  });

  it('draws its own scenes and palettes', () => {
    setAvatarConfig(VILLAGE_CONFIG);
    const blur = face({ backgroundType: 'blur' });
    const scenes = ['meadow', 'bakery', 'library'].map((s) => face({ backgroundType: s }));
    expect(new Set([...scenes, blur]).size).toBe(4);
    expect(face({ clothingColor: 'flour' })).not.toBe(face({ clothingColor: 'neutral' }));
    // the walker shares the palettes
    const g = new AvatarWalkerGenerator();
    const look = walkerAppearanceOf(resolveIdentity(5, { job: 'baker' }));
    expect(hash(g.generateFrames(look).idle)).not.toBe(hash(g.generateFrames({ ...look, clothingColor: 'neutral' }).idle));
  });

  it('its palettes leave again on reset', () => {
    setAvatarConfig(VILLAGE_CONFIG);
    const flour = face({ clothingColor: 'flour' });
    resetAvatarConfig();
    expect(face({ clothingColor: 'flour' })).not.toBe(flour);
    expect(face({ clothingColor: 'flour' })).toBe(face({ clothingColor: 'neutral' }));
  });

  it('swaps factions and names, and dresses civilians in hats', () => {
    setAvatarConfig(VILLAGE_CONFIG);
    const factions = new Set(Array.from({ length: 40 }, (_, i) => factionFromSeed(i)));
    expect([...factions].sort()).toEqual(['crown', 'grove']);
    const [first, last] = generatePortraitName(3, 'female').split(' ');
    expect(VILLAGE_CONFIG.names!.female).toContain(first);
    expect(VILLAGE_CONFIG.names!.last).toContain(last);
    const hats = Array.from({ length: 40 }, (_, i) => resolveIdentity(i).headwear).filter((h) => h !== 'none');
    expect(hats.length).toBeGreaterThan(0);
    const coverings = Object.values(VILLAGE_CONFIG.headCoverings ?? {}).flat();
    for (const h of hats) expect([...VILLAGE_CONFIG.headwear, ...coverings]).toContain(h);
  });

  it('feeds the editor lists', () => {
    const c = attributeChoices(VILLAGE_CONFIG);
    expect(c.jobs.map((o) => o.value)).toEqual(['baker', 'gardener', 'scholar', 'guard']);
    expect(c.jobs.find((o) => o.value === 'guard')!.label).toBe('town guard');
    expect(c.backgrounds.map((o) => o.value)).toEqual(expect.arrayContaining(['meadow', 'bakery', 'library', 'gradient']));
    expect(c.backgrounds.map((o) => o.value)).not.toContain('hangar');
    expect(c.colorways.find((o) => o.value === 'flour')!.label).toBe('Flour');
    expect(c.factions.map((o) => o.value)).toEqual(['crown', 'grove']);
  });
});

describe('a value the painters cannot draw', () => {
  it('is listed by the check and refused by setAvatarConfig', () => {
    const bad = extendAvatarConfig(SPACE_CONFIG, {
      jobs: { ...SPACE_CONFIG.jobs, knight: { garments: ['chainmail'], colorway: 'silver', backgrounds: ['castle'], headwear: ['crown'] } },
    });
    expect(checkAvatarConfig(bad)).toEqual([
      'jobs.knight.garments: "chainmail"',
      'jobs.knight.colorway: "silver"',
      'jobs.knight.backgrounds: "castle"',
      'jobs.knight.headwear: "crown"',
    ]);
    expect(() => setAvatarConfig(bad)).toThrow(/chainmail/);
    expect(getAvatarConfig()).toBe(SPACE_CONFIG);
  });

  it('space option lists cover every colour a seed can roll', () => {
    const o = SPACE_CONFIG.options;
    for (const k of Object.keys(SPACE_CONFIG.skinTones)) expect(o.skin.map((x) => x.value)).toContain(k);
    for (const k of Object.keys(SPACE_CONFIG.hairColors)) expect(o.hairColor.map((x) => x.value)).toContain(k);
    for (const k of Object.keys(SPACE_CONFIG.eyeColors)) expect(o.eyeColor.map((x) => x.value)).toContain(k);
  });
});
