/** editor helpers, the job and faction rolls, the smooth stride. */
import { describe, it, expect } from 'vitest';
import {
  resolveIdentity, eyewearOf, extraOf, withAccessories, FACE_WIDTHS, FACE_LENGTHS, widthName, lengthName, seedFromName,
  getAvatarConfig, AvatarWalkerGenerator, smoothWalkPoses, STRIDE_FRAMES, walkerAppearanceOf,
} from '../src/index';
import { jobFacePools } from '../src/config/active';
const jobFacePoolsOf = (job: string) => jobFacePools(getAvatarConfig().jobs[job]);

describe('eyewear and an extra', () => {
  it('reads and sets each kind, keeping what the seed rolled of the other', () => {
    expect(eyewearOf(['earring', 'shades'])).toBe('shades');
    expect(extraOf(['earring', 'shades'])).toBe('earring');
    expect(eyewearOf([])).toBe('none');
    expect(withAccessories(['earring', 'shades'], { eyewear: 'monocle' })).toEqual(['monocle', 'earring']);
    expect(withAccessories(['earring', 'shades'], { extra: 'none' })).toEqual(['shades']);
    expect(withAccessories(['earring'], { eyewear: 'glasses', extra: 'scar' })).toEqual(['glasses', 'scar']);
    expect(withAccessories(['none'], {})).toEqual([]);
  });
  it('round trips through resolveIdentity', () => {
    const base = resolveIdentity(5150);
    const id = resolveIdentity(5150, { accessories: withAccessories(base.accessories, { eyewear: 'eyepatch_right', extra: 'necklace' }) });
    expect(eyewearOf(id.accessories)).toBe('eyepatch_right');
    expect(extraOf(id.accessories)).toBe('necklace');
  });
});

describe('width and length by name', () => {
  it('names a rolled stretch by thirds and sets the ends', () => {
    expect(widthName(-0.05)).toBe('narrow'); expect(widthName(0)).toBe('normal'); expect(widthName(0.04)).toBe('wide');
    expect(lengthName(-0.03)).toBe('short'); expect(lengthName(0.011)).toBe('long'); expect(lengthName(undefined)).toBe('normal');
    for (const [n, v] of Object.entries(FACE_WIDTHS)) expect(widthName(resolveIdentity(1, { faceWidthJitter: v }).detail.faceWidthJitter)).toBe(n);
    for (const [n, v] of Object.entries(FACE_LENGTHS)) expect(lengthName(resolveIdentity(1, { faceHeightJitter: v }).detail.faceHeightJitter)).toBe(n);
  });
});

describe('a face from a name', () => {
  it('is the same for the same name, case and outer spaces aside, and Scrapship gives the same seed', () => {
    expect(seedFromName(' Ada ')).toBe(seedFromName('ADA'));
    expect(seedFromName('ada')).not.toBe(seedFromName('bob'));
    expect(seedFromName('')).toBe(2166136261);
    expect(seedFromName(null)).toBe(2166136261);
    // Scrapship faces.js named(): FNV-1a over the name trimmed and in capitals
    let h = 2166136261; for (const ch of 'COBALT') h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    expect(seedFromName('cobalt')).toBe(h);
  });
});

describe('a job does not move the rest of the face (item 10)', () => {
  const jobs = Object.keys(getAvatarConfig().jobs).filter((j) => jobFacePoolsOf(j));
  it('has jobs with face pools to check', () => expect(jobs.length).toBeGreaterThan(3));
  it('nose, scar, head, colours and stretch stay those of the plain face', () => {
    for (let s = 0; s < 200; s++) {
      const plain = resolveIdentity(s);
      for (const job of jobs) {
        const id = resolveIdentity(s, { job });
        const d = id.detail, p = plain.detail;
        expect([d.noseType, d.hasScar, d.scarSide, d.faceShape, d.faceWidthJitter, d.faceHeightJitter, d.eyeShape, d.age, d.skinMark]).toEqual(
          [p.noseType, p.hasScar, p.scarSide, p.faceShape, p.faceWidthJitter, p.faceHeightJitter, p.eyeShape, p.age, p.skinMark]);
        expect([id.skinTone, id.hairColor, id.eyeColor, id.gender]).toEqual([plain.skinTone, plain.hairColor, plain.eyeColor, plain.gender]);
      }
    }
  });
});

describe('a faction dyes the clothes (item 12)', () => {
  it('wears one of the faction colorways, moves nothing else, and a picked colour wins', () => {
    const facs = getAvatarConfig().factions;
    for (let s = 0; s < 100; s++) {
      for (const [f, look] of Object.entries(facs)) {
        const plain = resolveIdentity(s, { job: 'pirate' });
        const id = resolveIdentity(s, { job: 'pirate', factionArchetype: f as never });
        expect(look.colorways).toContain(id.clothingColor);
        expect({ ...id, clothingColor: plain.clothingColor, factionArchetype: undefined }).toEqual({ ...plain, factionArchetype: undefined });
        expect(resolveIdentity(s, { factionArchetype: f as never, clothingColor: 'neutral' }).clothingColor).toBe('neutral');
      }
    }
  });
  it('a faction with two colorways wears both across seeds', () => {
    const seen = new Set<string>();
    for (let s = 0; s < 100; s++) seen.add(resolveIdentity(s, { factionArchetype: 'corp' }).clothingColor);
    expect(seen.size).toBe(2);
  });
});

describe('the smooth stride (item 13)', () => {
  it('puts a pose half way between each pair of keys', () => {
    const keys = AvatarWalkerGenerator.walkKeys, poses = smoothWalkPoses(keys);
    expect(poses.length).toBe(STRIDE_FRAMES);
    expect(poses[0]).toEqual(keys[0]); expect(poses[2]).toEqual(keys[1]); expect(poses[4]).toEqual(keys[2]);
    for (const p of poses) for (const v of Object.values(p)) expect(Number.isInteger(v)).toBe(true);
    expect(poses[1]!.frontLeg).toBe(Math.round((keys[0]!.frontLeg + keys[1]!.frontLeg) / 2 + 0.01));
  });
  it('generateStride draws eight different 24x28 frames', () => {
    const frames = new AvatarWalkerGenerator().generateStride(walkerAppearanceOf(resolveIdentity(808)));
    expect(frames.length).toBe(8);
    for (const f of frames) { expect(f.width).toBe(24); expect(f.height).toBe(28); }
    const hashes = new Set(frames.map((f) => Buffer.from(f.getContext('2d')!.getImageData(0, 0, 24, 28).data).toString('base64')));
    expect(hashes.size).toBeGreaterThanOrEqual(6);
  });
});
