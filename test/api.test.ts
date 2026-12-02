/** The package root works with no setup: bundled data, one identity, both renderers. */
import { describe, it, expect } from 'vitest';
import {
  resolveIdentity, portraitParamsOf, walkerAppearanceOf, CharacterPortraitGenerator,
  generatePortraitCanvas, generatePortraitName, AvatarWalkerGenerator, factionFromSeed,
  FACTION_ARCHETYPES, PORTRAIT_SIZE, SKIN_OPTIONS, PortraitPalettesData,
} from '../src/index';

function hash(cv: HTMLCanvasElement): string {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}

describe('package root', () => {
  it('draws a portrait from a bare seed with no data setup', () => {
    const cv = generatePortraitCanvas(42);
    expect(cv.width).toBe(PORTRAIT_SIZE);
    expect(cv.height).toBe(PORTRAIT_SIZE);
    expect(hash(cv)).toBe(hash(generatePortraitCanvas(42)));
    expect(hash(cv)).not.toBe(hash(generatePortraitCanvas(43)));
  });

  it('names are seed-stable', () => {
    expect(generatePortraitName(7)).toBe(generatePortraitName(7));
    expect(generatePortraitName(7)).toMatch(/^\S+ \S+$/);
  });

  it('one identity drives the portrait and the full body', () => {
    const id = resolveIdentity(1337, { job: 'pirate', factionArchetype: 'cult' });
    const portrait = new CharacterPortraitGenerator(id.seed).generateCanvas(portraitParamsOf(id));
    const frames = new AvatarWalkerGenerator().generateFrames(walkerAppearanceOf(id));
    expect(portrait.width).toBe(64);
    expect(frames.walk.length).toBe(4);
    expect(frames.idle.width).toBeGreaterThan(0);
  });

  it('faction changes the dress, damage changes the face', () => {
    const id = resolveIdentity(99, { job: 'trader' });
    const gen = new CharacterPortraitGenerator(99);
    const base = portraitParamsOf(id);
    const looks = FACTION_ARCHETYPES.map((f) => hash(gen.generateCanvas({ ...base, factionArchetype: f, backgroundType: 'station' })));
    expect(new Set(looks).size).toBeGreaterThan(1);
    expect(hash(gen.generateCanvas({ ...base, damage: 3 }))).not.toBe(hash(gen.generateCanvas({ ...base, damage: 0 })));
  });

  it('faction from seed is stable and in the roster', () => {
    expect(FACTION_ARCHETYPES).toContain(factionFromSeed(123));
    expect(factionFromSeed(123)).toBe(factionFromSeed(123));
  });

  it('editor options are real palette keys', () => {
    const skins = new Set(PortraitPalettesData.SKIN_PALETTE_KEYS);
    for (const o of SKIN_OPTIONS) expect(skins.has(o.value)).toBe(true);
  });
});
