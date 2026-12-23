/** The 3 x 8 crowd doll: same look and poses as the big doll, standing, stepping, lying down, crawling, holding. */
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolveIdentity, Doll, HeldItem } from '../src/index';

function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}
const lookOf = (seed: number, o = {}) => Doll.dollLook(resolveIdentity(seed, o));
const inFrame = (ps: Array<{ x: number; y: number }>) => ps.every((p) => p.x >= 0 && p.y >= 0 && p.x < Doll.CROWD_FRAME && p.y < Doll.CROWD_FRAME);

describe('the crowd doll', () => {
  it('is 3 wide and 8 tall, 22 pixels, standing on CROWD_GROUND', () => {
    const px = Doll.crowdPixels(lookOf(1));
    expect(px.length).toBe(22);
    const xs = px.map((p) => p.x), ys = px.map((p) => p.y);
    expect(Math.max(...xs) - Math.min(...xs) + 1).toBe(Doll.CROWD_WIDTH);
    expect(Math.max(...ys) - Math.min(...ys) + 1).toBe(Doll.CROWD_HEIGHT);
    expect(Math.max(...ys)).toBe(Doll.CROWD_GROUND);
  });

  it('takes its colours from the same look as the big doll', () => {
    const look = lookOf(4242);
    const at = (x: number, y: number, f: Doll.Facing = 'front') => Doll.crowdColour(look, x, y, f);
    expect(at(1, 2)).toBe(look.shirt);
    expect(at(0, 3)).toBe(look.sleeve);
    expect(at(0, 4)).toBe(look.skin);
    expect(at(0, 7)).toBe(look.boots);
    const base = resolveIdentity(5);
    const hat = Doll.dollLook({ ...base, headwear: 'hardhat' });
    expect(Doll.crowdColour(hat, 1, 0)).toBe('#d8c030');
    const bald = Doll.dollLook({ ...base, hairStyle: 'bald', headwear: 'none' });
    expect(Doll.crowdColour(bald, 1, 0)).toBe(bald.skin);
    const hijab = Doll.dollLook({ ...base, headwear: 'hijab' });
    expect([0, 1, 2].map((x) => Doll.crowdColour(hijab, x, 1))).toEqual([hijab.frame, hijab.skin, hijab.frame]);
    const team = Doll.dollLook(base, { shirt: '#00ff00' });
    expect(Doll.crowdColour(team, 1, 3)).toBe('#00ff00');
  });

  it('shows the back of the head from behind and from the side', () => {
    const look = Doll.dollLook({ ...resolveIdentity(5), hairStyle: 'short', headwear: 'none' });
    expect([0, 1, 2].map((x) => Doll.crowdColour(look, x, 1, 'back'))).toEqual([look.hair, look.hair, look.hair]);
    expect(Doll.crowdColour(look, 0, 1, 'right')).toBe(look.hair);
    expect(Doll.crowdColour(look, 2, 1, 'left')).toBe(look.hair);
    expect(Doll.crowdColour(look, 1, 1, 'front')).toBe(look.skin);
  });

  it('steps with its legs, flinches and flashes, and stays in its frame', () => {
    const look = lookOf(3);
    const still = JSON.stringify(Doll.crowdPixels(look, Doll.restPose('right')));
    const step = Doll.crowdPixels(look, Doll.walkPose(Doll.restPose('right'), 1, 1));
    expect(JSON.stringify(step)).not.toBe(still);
    expect(step.filter((p) => p.part.startsWith('arm')).map((p) => p.y)).toEqual(Doll.crowdPixels(look, Doll.restPose('right')).filter((p) => p.part.startsWith('arm')).map((p) => p.y));
    for (let t = 0; t < 3000; t += 31) {
      for (const cue of [{}, { moving: true, walked: t / 40, dirX: 1 }, { hitAt: t - 30, hitAngle: 1 }]) {
        expect(inFrame(Doll.crowdPixels(look, Doll.dollPoseAt(3, t, cue)))).toBe(true);
      }
    }
    expect(new Set(Doll.crowdPixels(look, { ...Doll.restPose(), flash: true }).map((p) => p.colour))).toEqual(new Set(['#ffffff']));
  });

  it('lies down along the ground, head the way it faced', () => {
    const look = lookOf(3);
    const down = Doll.crowdPixels(look, Doll.restPose('right'), { down: true });
    expect(down.length).toBe(22);
    expect(inFrame(down)).toBe(true);
    expect(Math.max(...down.map((p) => p.y))).toBe(Doll.CROWD_GROUND);
    expect(Math.max(...down.map((p) => p.y)) - Math.min(...down.map((p) => p.y)) + 1).toBe(Doll.CROWD_WIDTH);
    const head = (ps: typeof down) => ps.filter((p) => p.part === 'head').map((p) => p.x);
    const feet = (ps: typeof down) => ps.filter((p) => p.part === 'legL').map((p) => p.x);
    expect(Math.min(...head(down))).toBeGreaterThan(Math.max(...feet(down)));
    const left = Doll.crowdPixels(look, Doll.restPose('left'), { down: true });
    expect(Math.max(...head(left))).toBeLessThan(Math.min(...feet(left)));
  });

  it('crawls on its belly: a hand reaches out, then the body is hauled up to it', () => {
    const look = lookOf(3);
    const reach = Doll.crowdPixels(look, Doll.restPose('right'), { crawl: true, phase: 0 });
    const haul = Doll.crowdPixels(look, Doll.restPose('right'), { crawl: true, phase: 1 });
    expect(reach.length).toBe(23);
    const hand = (ps: typeof reach) => ps[ps.length - 1]!.x;
    expect(hand(reach)).toBe(hand(haul) + 1);
    expect(inFrame(reach) && inFrame(haul)).toBe(true);
    expect(inFrame(Doll.crowdPixels(look, Doll.restPose('left'), { crawl: true, phase: 0 }))).toBe(true);
  });

  it('holds the tiny blaster at its hand, on the side it faces', () => {
    expect(HeldItem.heldProblems(HeldItem.TINY_BLASTER)).toEqual([]);
    expect(Doll.crowdGripOf(Doll.restPose('right')).x).toBe(Doll.crowdGripOf(Doll.restPose('left')).x + 2);
    expect(Doll.crowdGripOf(Doll.restPose('back')).behind).toBe(true);
    for (let d = 0; d < 16; d++) expect(HeldItem.heldPixels(HeldItem.TINY_BLASTER, d).length).toBe(2);
  });

  it('draws the same pixels on a canvas', () => {
    const look = lookOf(42);
    const cv = Doll.crowdCanvas(look, Doll.restPose('left'), 2);
    expect([cv.width, cv.height]).toEqual([Doll.CROWD_FRAME * 2, Doll.CROWD_FRAME * 2]);
    const p = Doll.crowdPixels(look, Doll.restPose('left'))[0]!;
    const d = cv.getContext('2d')!.getImageData(p.x * 2 + 1, p.y * 2 + 1, 1, 1).data;
    expect('#' + [d[0], d[1], d[2]].map((v) => v!.toString(16).padStart(2, '0')).join('')).toBe(p.colour);
  });
});

const SEEDS: Array<[number, string]> = [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard'], [77, 'miner']];
const CASES: Array<[string, () => Doll.Pose, Doll.CrowdOptions]> = [
  ...Doll.FACINGS.map((f): [string, () => Doll.Pose, Doll.CrowdOptions] => [f, () => Doll.restPose(f), {}]),
  ['step', () => Doll.walkPose(Doll.restPose('left'), 3, -1), {}],
  ['down', () => Doll.restPose('right'), { down: true }],
  ['crawl', () => Doll.restPose('left'), { crawl: true, phase: 0 }],
];

// Regenerate on purpose: CROWD_REGEN=1 npx vitest run test/dollCrowd.test.ts, then paste crowd-golden.json here.
const CROWD_GOLDEN: Record<string, string> = {
  '808 front': '1b00a33e',
  '808 back': '72c98356',
  '808 left': '3eac3956',
  '808 right': '173f49d6',
  '808 step': 'f594862a',
  '808 down': '14a61f56',
  '808 crawl': 'a204282e',
  '101 pirate front': 'dbe06077',
  '101 pirate back': '6be06beb',
  '101 pirate left': 'eabf09b3',
  '101 pirate right': 'bb27e023',
  '101 pirate step': 'd09d3937',
  '101 pirate down': '61aaa6ab',
  '101 pirate crawl': '41227f95',
  '4242 front': '6c649ea2',
  '4242 back': 'bf4c05ba',
  '4242 left': '6c649ea2',
  '4242 right': '6c649ea2',
  '4242 step': '832f4f86',
  '4242 down': 'e1dc92e2',
  '4242 crawl': 'f5cb7f1a',
  '303 patrol_guard front': '62b6b70d',
  '303 patrol_guard back': '9d496c57',
  '303 patrol_guard left': '62b6b70d',
  '303 patrol_guard right': '62b6b70d',
  '303 patrol_guard step': '36d8f529',
  '303 patrol_guard down': '34f1f5b1',
  '303 patrol_guard crawl': '9b76163f',
  '77 miner front': '6544b4f5',
  '77 miner back': '75de361d',
  '77 miner left': '6544b4f5',
  '77 miner right': '6544b4f5',
  '77 miner step': '8e5d42d1',
  '77 miner down': 'fcf7fc31',
  '77 miner crawl': 'bf4a001f',
};

describe('crowd goldens', () => {
  it('draws the same pixels for these seeds and poses', () => {
    const now: Record<string, string> = {};
    for (const [seed, job] of SEEDS) {
      const look = Doll.dollLook(resolveIdentity(seed, job ? { job } : {}));
      for (const [name, pose, opt] of CASES) now[`${seed}${job ? ' ' + job : ''} ${name}`] = fnv(JSON.stringify(Doll.crowdPixels(look, pose(), opt).map((p) => [p.x, p.y, p.colour])));
    }
    if (process.env.CROWD_REGEN) writeFileSync('crowd-golden.json', JSON.stringify(now, null, 2));
    expect(now).toEqual(CROWD_GOLDEN);
  });
});

describe('a doll in a scene', () => {
  const night: [number, number, number] = [92, 108, 160];
  it('takes the light of the scene: every colour multiplied with it, part by part', () => {
    expect(Doll.lit('#ffffff', night)).toBe('#5c6ca0');
    expect(Doll.lit('#804020', '#5c6ca0')).toBe(Doll.lit('#804020', night));
    expect(Doll.lit('#804020', '#ffffff')).toBe('#804020');
    expect(Doll.lit('#804020', null)).toBe('#804020');
    const look = lookOf(77), plain = Doll.dollPixels(null, look), dark = Doll.dollPixels(null, look, undefined, night);
    expect(dark.length).toBe(plain.length);
    dark.forEach((p, i) => { expect(p.x).toBe(plain[i]!.x); expect(p.colour).toBe(Doll.lit(plain[i]!.colour, night)); });
    expect(dark.some((p, i) => p.colour !== plain[i]!.colour)).toBe(true);
    const crowd = Doll.crowdPixels(look), crowdDark = Doll.crowdPixels(look, undefined, { light: night });
    crowdDark.forEach((p, i) => expect(p.colour).toBe(Doll.lit(crowd[i]!.colour, night)));
  });
  it('draws with the lit colours, and with no light as before', () => {
    const fills: string[] = [];
    const ctx = { set fillStyle(v: string) { fills.push(v); }, fillRect() {} } as unknown as CanvasRenderingContext2D;
    const look = lookOf(77);
    Doll.drawDoll(ctx, null, look, undefined, 0, 0, 1, night);
    const lit = new Set(Doll.dollPixels(null, look, undefined, night).map((p) => p.colour));
    expect(fills.length).toBeGreaterThan(3);
    for (const f of fills) expect(lit.has(f)).toBe(true);
    fills.length = 0;
    Doll.drawDoll(ctx, null, look);
    const plain = new Set(Doll.dollPixels(null, look).map((p) => p.colour));
    for (const f of fills) expect(plain.has(f)).toBe(true);
  });
});

