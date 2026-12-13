/**
 * The sea look: SEA_CONFIG is a valid whole config, its jobs dress in its own
 * clothes and scenes, and its hats, coats, colours and scenes also draw by
 * name while another config (space) stays active.
 */
import { describe, it, expect, afterEach } from 'vitest';
import {
  SEA_CONFIG, SEA_SCENES, SEA_PALETTES, SPACE_CONFIG, setAvatarConfig, resetAvatarConfig, getAvatarConfig, checkAvatarConfig,
  attributeChoices, resolveIdentity, defaultBackgroundFor, CharacterPortraitGenerator, AvatarWalkerGenerator,
  walkerAppearanceOf, generatePortraitName, getClothingPalette, DRAWABLE_HEADWEAR, DRAWABLE_GARMENTS, Doll,
} from '../src/index';

function hash(cv: HTMLCanvasElement): string {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}
const BASE = {
  seed: 9001, gender: 'male', hairStyle: 'short', headwear: 'none', facialHair: 'none', accessories: [] as string[],
  clothing: 'casual', clothingColor: 'neutral', backgroundType: 'none', skinTone: 'medium', hairColor: 'brown', eyeColor: 'brown',
} as const;
const face = (o: Record<string, unknown>) => hash(new CharacterPortraitGenerator(9001).generateCanvas({ ...BASE, ...o } as never));

const HATS = ['bicorne', 'admiral_hat', 'captain_cap', 'kerchief'];
const COATS = ['frock_coat', 'sailor_stripes', 'governor_coat', 'corsair_vest'];

afterEach(() => resetAvatarConfig());

describe('the sea pieces', () => {
  it('are appended to the drawable lists, after every older value', () => {
    expect(DRAWABLE_HEADWEAR.slice(-4)).toEqual(HATS);
    expect(DRAWABLE_GARMENTS.slice(-4)).toEqual(COATS);
  });

  it('each draw their own pixels', () => {
    const looks = [...HATS.map((h) => face({ headwear: h })), ...COATS.map((c) => face({ clothing: c }))];
    expect(new Set(looks).size).toBe(8);
    expect(looks).not.toContain(face({}));
  });
});

describe('SEA_CONFIG', () => {
  it('passes its own check', () => {
    expect(checkAvatarConfig(SEA_CONFIG)).toEqual([]);
  });

  it('dresses each job in sea clothes, colours and scenes', () => {
    setAvatarConfig(SEA_CONFIG);
    for (const [job, look] of Object.entries(SEA_CONFIG.jobs)) {
      for (let seed = 1; seed <= 25; seed++) {
        const id = resolveIdentity(seed, { job });
        expect(look.garments).toContain(id.clothing);
        expect([look.colorway, ...(look.colorways ?? [])]).toContain(id.clothingColor);
        expect(look.backgrounds).toContain(defaultBackgroundFor(seed, job));
      }
    }
  });

  it('draws its four scenes, each its own', () => {
    setAvatarConfig(SEA_CONFIG);
    const looks = Object.keys(SEA_SCENES).map((s) => face({ backgroundType: s }));
    expect(new Set([...looks, face({ backgroundType: 'blur' })]).size).toBe(5);
  });

  it('names people from its own lists and feeds the editor', () => {
    setAvatarConfig(SEA_CONFIG);
    const [first, last] = generatePortraitName(12, 'female').split(' ');
    expect(SEA_CONFIG.names!.female).toContain(first);
    expect(SEA_CONFIG.names!.last).toContain(last);
    const c = attributeChoices(SEA_CONFIG);
    expect(c.jobs.map((o) => o.value)).toEqual(['admiral', 'privateer', 'merchant', 'governor', 'corsair']);
    expect(c.backgrounds.map((o) => o.value)).toEqual(expect.arrayContaining(Object.keys(SEA_SCENES)));
    expect(c.colorways.find((o) => o.value === 'sea_navy')!.label).toBe('Navy and Gold');
  });

  it('leaves the space faces as they were after a swap and back', () => {
    const before = face({ headwear: 'tricorn', clothing: 'coat', clothingColor: 'pirate_red', backgroundType: 'cantina' });
    setAvatarConfig(SEA_CONFIG);
    resetAvatarConfig();
    expect(getAvatarConfig()).toBe(SPACE_CONFIG);
    expect(face({ headwear: 'tricorn', clothing: 'coat', clothingColor: 'pirate_red', backgroundType: 'cantina' })).toBe(before);
  });
});

describe('a sea person drawn by name while the space config is active', () => {
  it('gets the sea scene, not the blur fallback', () => {
    expect(getAvatarConfig()).toBe(SPACE_CONFIG);
    for (const s of Object.keys(SEA_SCENES)) expect(face({ backgroundType: s })).not.toBe(face({ backgroundType: 'blur' }));
  });

  it('gets the sea colours, not the neutral fallback', () => {
    for (const k of Object.keys(SEA_PALETTES)) {
      expect(getClothingPalette(k)).toEqual(SEA_PALETTES[k]);
      expect(face({ clothing: 'frock_coat', clothingColor: k })).not.toBe(face({ clothing: 'frock_coat', clothingColor: 'neutral' }));
    }
  });

  it('is the same picture under either config', () => {
    const look = { headwear: 'admiral_hat', clothing: 'frock_coat', clothingColor: 'sea_navy', backgroundType: 'quarterdeck' };
    const space = face(look);
    setAvatarConfig(SEA_CONFIG);
    expect(face(look)).toBe(space);
  });

  it('walks and stands as a doll in every sea hat and coat', () => {
    const g = new AvatarWalkerGenerator();
    for (const headwear of HATS) {
      for (const clothing of COATS) {
        const look = { ...walkerAppearanceOf(resolveIdentity(3)), headwear, clothing, clothingColor: 'sea_navy' };
        const frames = g.generateFrames(look);
        expect(frames.idle.width).toBeGreaterThan(0);
        expect(g.generateOrthoFrames(look).top.width).toBeGreaterThan(0);
      }
    }
    // a sea hat draws on the body (as the nearest hat), not as bare hair
    const bare = { ...walkerAppearanceOf(resolveIdentity(3)), headwear: 'none', clothingColor: 'sea_navy' };
    expect(hash(g.generateFrames({ ...bare, headwear: 'bicorne' }).idle)).not.toBe(hash(g.generateFrames(bare).idle));
    const id = { ...resolveIdentity(3), headwear: 'captain_cap', clothing: 'frock_coat', clothingColor: 'sea_navy' };
    expect(Doll.dollLook(id).hat).not.toBeNull();
  });
});
