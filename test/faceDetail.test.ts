/** Nose and head stretch can be set like any other detail pin, and leaving them out changes nothing. */
import { describe, it, expect } from 'vitest';
import { resolveIdentity, portraitParamsOf, CharacterPortraitGenerator, SPACE_CONFIG } from '../src/index';

function hash(cv: HTMLCanvasElement): string {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}
const draw = (seed: number, o = {}) => hash(new CharacterPortraitGenerator(seed).generateCanvas(portraitParamsOf(resolveIdentity(seed, o))));

describe('face detail overrides', () => {
  it('an override sets the nose and head stretch and moves nothing else', () => {
    const base = resolveIdentity(87210);
    const nose = SPACE_CONFIG.noses.find((n) => n !== base.detail.noseType)!;
    const set = resolveIdentity(87210, { noseType: nose, faceWidthJitter: 0.04, faceHeightJitter: -0.02 });
    expect(set.detail.noseType).toBe(nose);
    expect(set.detail.faceWidthJitter).toBe(0.04);
    expect(set.detail.faceHeightJitter).toBe(-0.02);
    const { detail: d1, ...rest1 } = base;
    const { detail: d2, ...rest2 } = set;
    expect(rest2).toEqual(rest1);
    expect({ ...d2, noseType: d1.noseType, faceWidthJitter: d1.faceWidthJitter, faceHeightJitter: d1.faceHeightJitter }).toEqual(d1);
  });

  it('passing the seed\'s own values back draws the same face (the portrait params carry them)', () => {
    for (const seed of [1, 42, 87210, 424242]) {
      const id = resolveIdentity(seed);
      const params = portraitParamsOf(id);
      expect(params.noseType).toBe(id.detail.noseType);
      expect(params.faceWidthJitter).toBe(id.detail.faceWidthJitter);
      expect(draw(seed, { noseType: id.detail.noseType, faceWidthJitter: id.detail.faceWidthJitter, faceHeightJitter: id.detail.faceHeightJitter })).toBe(draw(seed));
    }
  });

  it('a different nose or stretch reaches the drawing', () => {
    const id = resolveIdentity(87210);
    const nose = SPACE_CONFIG.noses.find((n) => n !== id.detail.noseType)!;
    expect(draw(87210, { noseType: nose })).not.toBe(draw(87210));
    const far = id.detail.faceWidthJitter > 0 ? -0.05 : 0.05;
    expect(draw(87210, { faceWidthJitter: far })).not.toBe(draw(87210));
  });

  it('clamps a stretch to the seed\'s own range and ignores a non-number', () => {
    expect(resolveIdentity(5, { faceWidthJitter: 9 }).detail.faceWidthJitter).toBe(0.05);
    expect(resolveIdentity(5, { faceHeightJitter: -9 }).detail.faceHeightJitter).toBe(-0.03);
    expect(resolveIdentity(5, { faceWidthJitter: Number.NaN }).detail.faceWidthJitter).toBe(resolveIdentity(5).detail.faceWidthJitter);
  });
});
