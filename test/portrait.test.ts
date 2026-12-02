/**
 * Portrait probes (PP1-PP9 and friends), carried over from the game the kit grew up in, with
 * their pixel-hash goldens, plus the PP7 walker byte-guard that used to live
 * in the game's headless runner.
 */
import { describe, it, expect } from 'vitest';
import '../src/data';
import { runPortraitSelfTests, WALKER_GOLDEN } from './portraitSelfTest';
import { resolveIdentity, walkerAppearanceOf } from '../src/identity/AvatarIdentity';
import { AvatarWalkerGenerator } from '../src/body/AvatarWalkerGenerator';

function hashCanvas(cv: HTMLCanvasElement): string {
  const data = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) { h ^= data[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

describe('portrait probes', () => {
  const results = runPortraitSelfTests({ headless: true }).filter((r) => !r.name.startsWith('PP7'));
  for (const r of results) {
    it(r.name, () => {
      expect(r.status, r.detail).toBe('pass');
    });
  }
});

describe('PP7 walker byte-guard', () => {
  const g = new AvatarWalkerGenerator();
  for (const row of WALKER_GOLDEN) {
    const [seed, job, want] = row.split('|');
    it(`seed ${seed}${job ? ` (${job})` : ''} idle frame is byte-identical`, () => {
      const id = resolveIdentity(Number(seed), job ? { job } : {});
      expect(hashCanvas(g.generateFrames(walkerAppearanceOf(id)).idle)).toBe(want);
    });
  }
});
