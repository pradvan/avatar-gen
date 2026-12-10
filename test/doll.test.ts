/**
 * The doll: its colours come from the identity's real palettes, every facing and pose draws, the clock is a pure
 * function of seed and time, and pixel-hash goldens pin what a handful of seeds look like.
 */
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import {
  resolveIdentity, getSkinPalette, getHairPalette, getClothingPalette, Doll, DollWounds,
} from '../src/index';
import type { DollLook, Facing, Pose } from '../src/doll/index';

const { cellAt } = Doll;

function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}

const lookOf = (seed: number, o = {}) => Doll.dollLook(resolveIdentity(seed, o));
const row = (y: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => cellAt(from + i, y));
const colourAt = (look: DollLook, x: number, y: number, facing: Facing = 'front', blink = false) => Doll.cellColour(look, cellAt(x, y), facing, blink);

describe('the look comes from the identity', () => {
  it('uses the real skin, hair and clothing palettes', () => {
    for (const seed of [1, 42, 808, 4242, 9001]) {
      const id = resolveIdentity(seed);
      const look = Doll.dollLook(id);
      expect(look.skin).toBe(getSkinPalette(id.skinTone).base);
      expect(look.skinDark).toBe(getSkinPalette(id.skinTone).shadow);
      expect(look.hair).toBe(getHairPalette(id.hairColor).base);
      if (id.clothing !== 'labcoat') expect(look.shirt).toBe(getClothingPalette(id.clothingColor).primary);
    }
  });

  it('gives every cell a colour in every facing', () => {
    for (const seed of [1, 2, 3, 101, 808]) {
      const look = lookOf(seed);
      for (const facing of Doll.FACINGS) {
        const colours = Doll.paintedCells(look, facing);
        expect(colours.length).toBe(Doll.living(Doll.fresh()).length);
        for (const c of colours) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('shows two eyes from the front, none from behind, none while blinking, and they move with the facing', () => {
    const look = lookOf(7);
    const eyes = (facing: Facing, blink = false) => [0, 1, 2, 3, 4, 5].filter((x) => colourAt(look, x, 3, facing, blink) === look.eye);
    expect(eyes('front')).toEqual([1, 4]);
    expect(eyes('back')).toEqual([]);
    expect(eyes('front', true)).toEqual([]);
    expect(eyes('left')).toEqual([0, 2]);
    expect(eyes('right')).toEqual([3, 5]);
  });

  it('wears a team colour over its own clothes when asked', () => {
    const own = lookOf(7);
    const team = Doll.dollLook(resolveIdentity(7), { shirt: '#00ff00' });
    expect(team.shirt).toBe('#00ff00');
    expect(colourAt(team, 2, 7)).toBe('#00ff00');
    expect(team.skin).toBe(own.skin);
  });

  it('draws a bare scalp, a hat over the crown, a band, and a covering that frames the face', () => {
    const base = resolveIdentity(5);
    const bald = Doll.dollLook({ ...base, hairStyle: 'bald', headwear: 'none' });
    expect(colourAt(bald, 2, 0)).toBe(bald.skin);
    const hat = Doll.dollLook({ ...base, headwear: 'hardhat' });
    expect([colourAt(hat, 2, 0), colourAt(hat, 2, 1)]).toEqual(['#d8c030', '#d8c030']);
    const band = Doll.dollLook({ ...base, hairStyle: 'short', headwear: 'bandana' });
    expect(colourAt(band, 2, 0)).toBe(band.hair);
    expect(colourAt(band, 2, 1)).toBe(getClothingPalette(base.clothingColor).accent);
    const hijab = Doll.dollLook({ ...base, headwear: 'hijab' });
    expect(colourAt(hijab, 0, 3)).toBe(hijab.frame);
    expect(colourAt(hijab, 2, 2, 'back')).toBe(hijab.frame);
    expect(colourAt(hijab, 1, 4)).toBe(hijab.skin);
  });

  it('dresses like the walker: suits on the legs, a lab coat in white, bare arms in a tank, a hem for robes', () => {
    const base = resolveIdentity(5);
    const suit = Doll.dollLook({ ...base, clothing: 'jumpsuit' });
    expect(colourAt(suit, 1, 13)).toBe(suit.shirt);
    const plain = Doll.dollLook({ ...base, clothing: 'tshirt' });
    expect(colourAt(plain, 1, 13)).toBe(Doll.PANTS);
    expect(Doll.dollLook({ ...base, clothing: 'labcoat' }).shirt).toBe('#d8d8d0');
    const tank = Doll.dollLook({ ...base, clothing: 'tank' });
    expect(colourAt(tank, 0, 8)).toBe(tank.skin);
    const robe = Doll.dollLook({ ...base, clothing: 'robe' });
    expect(colourAt(robe, 1, 11)).toBe(robe.shirt);
    expect(colourAt(plain, 1, 11)).toBe(Doll.PANTS);
  });

  it('wears a beard on the chin row and long hair down the back', () => {
    const base = resolveIdentity(5);
    const beard = Doll.dollLook({ ...base, facialHair: 'full_beard' });
    expect(row(5, 1, 4).map((c) => Doll.cellColour(beard, c))).toEqual([beard.hair, beard.hair, beard.hair, beard.hair]);
    const goatee = Doll.dollLook({ ...base, facialHair: 'goatee' });
    expect(row(5, 1, 4).map((c) => Doll.cellColour(goatee, c) === goatee.hair)).toEqual([false, true, true, false]);
    const long = Doll.dollLook({ ...base, hairStyle: 'long', headwear: 'none' });
    expect(colourAt(long, 2, 6, 'back')).toBe(long.hair);
    expect(colourAt(long, 0, 4)).toBe(long.hair);
  });

  it('is raw where it is torn, in the colours asked for', () => {
    const look = lookOf(7);
    const cells = Doll.fresh();
    const whole = cellAt(2, 8);
    expect(Doll.shownColour(cells, look, whole)).toBe(Doll.cellColour(look, whole));
    cells[cellAt(2, 7)] = 0;
    expect(look.raw).toContain(Doll.shownColour(cells, look, whole));
    const sparks = Doll.dollLook(resolveIdentity(7), { raw: ['#ffcc00', '#ff8800'] });
    expect(['#ffcc00', '#ff8800']).toContain(Doll.shownColour(cells, sparks, whole));
  });
});

describe('poses', () => {
  it('looks the way an angle points', () => {
    expect(Doll.facingOf(0)).toBe('right');
    expect(Doll.facingOf(Math.PI)).toBe('left');
    expect(Doll.facingOf(Math.PI / 2)).toBe('front');
    expect(Doll.facingOf(-Math.PI / 2)).toBe('back');
  });

  it('walks in four phases, one leg up at a time', () => {
    const keys = new Set<string>();
    for (let phase = 0; phase < 4; phase++) {
      const pose = Doll.walkPose(Doll.restPose(), phase, 1);
      keys.add(Doll.poseKey(pose));
      expect(pose.legL[1] < 0 && pose.legR[1] < 0).toBe(false);
    }
    expect(keys.size).toBe(3);
  });

  it('hauls itself along on its hands with no legs: reach, haul, reach, haul', () => {
    const at = (phase: number, moving = true) => Doll.crawlPose(Doll.restPose(), phase, 1, moving);
    expect(at(0, false)).toMatchObject({ armL: 1, armR: 1, x: 0 });
    expect(at(0).armLX).toBe(1);
    expect(at(2).armRX).toBe(1);
    expect(at(1)).toMatchObject({ x: 1, upperY: 1 });
    expect(at(3)).toMatchObject({ x: 1, upperY: 1 });
    expect(new Set([0, 1, 2, 3].map((phase) => Doll.poseKey(at(phase)))).size).toBe(3);
  });

  it('works: climbs hand over hand, welds with an arm held out, carries, kneels and reaches overhead', () => {
    const at = (work: Doll.Work, beat: number, dir = 1) => Doll.workPose(Doll.restPose(dir ? 'right' : 'back'), work, beat, dir);
    // a climb: one hand up and the other knee up, swapping every beat
    for (let b = 0; b < 4; b++) { const p = at('climb', b, 0); expect((p.armL < 0) !== (p.armR < 0)).toBe(true); expect(p.armL < 0 ? p.legR[1] : p.legL[1]).toBe(-1); }
    expect(new Set([0, 1, 2, 3].map((b) => Doll.poseKey(at('climb', b, 0)))).size).toBeGreaterThanOrEqual(3);
    // welding: the arm is held out the way the doll faces, and stays out
    for (let b = 0; b < 4; b++) { expect(at('weld', b, 1).armRX).toBe(1); expect(at('weld', b, -1).armRX).toBe(-1); expect(at('weld', b).armR).toBe(-1); }
    // carrying: a walk (one foot up at a time) with both arms out in front
    for (let b = 0; b < 4; b++) { const p = at('carry', b); expect([p.armLX, p.armRX]).toEqual([1, 1]); expect(p.legL[1] < 0 && p.legR[1] < 0).toBe(false); }
    expect(at('kneel', 0)).toMatchObject({ y: 1, armL: 1, armR: 1 });
    expect(at('reach', 0).armR).toBe(-3); expect(at('reach', 8).armL).toBe(-3);
    // every one of them draws inside the doll's frame, on every facing
    const look = Doll.dollLook(resolveIdentity(77, { job: 'miner' }));
    for (const work of ['climb', 'weld', 'carry', 'kneel', 'reach'] as Doll.Work[]) for (const f of Doll.FACINGS) for (let b = 0; b < 16; b++) {
      const px = Doll.dollPixels(null, look, Doll.workPose(Doll.restPose(f), work, b, f === 'left' ? -1 : f === 'right' ? 1 : 0));
      expect(px.length).toBeGreaterThan(40);
    }
    // the clock: a crew at work moves with time, holds still when calm, and two crews are not in step
    const w = (seed: number, now: number, calm = false) => Doll.poseKey(Doll.dollPoseAt(seed, now, { work: 'weld', facing: 'right', dirX: 1, calm, blinkAt: null }));
    expect(new Set([0, 260, 520, 780].map((t) => w(5, t))).size).toBeGreaterThan(1);
    expect(new Set([0, 260, 520, 780, 1040].map((t) => w(5, t, true))).size).toBe(1);
    expect(Doll.dollPoseAt(5, 0, { work: 'climb', moving: true, walked: Doll.STRIDE_CELLS, facing: 'back' }).armR).toBe(-2);
  });

  it('keys poses apart even when their numbers would run together', () => {
    const a: Pose = { ...Doll.restPose(), x: 1, y: -1 };
    const b: Pose = { ...Doll.restPose(), x: -1, y: 1 };
    const c: Pose = { ...Doll.restPose(), legL: [1, 1], legR: [0, 0] };
    const d: Pose = { ...Doll.restPose(), legL: [1, 0], legR: [1, 0] };
    expect(new Set([a, b, c, d, Doll.REST].map(Doll.poseKey)).size).toBe(5);
  });

  it('leaves REST alone', () => {
    expect(Object.isFrozen(Doll.REST)).toBe(true);
    const p = Doll.restPose('back');
    p.legL[0] = 1;
    expect(Doll.REST.legL).toEqual([0, 0]);
  });
});

describe('the clock', () => {
  const seed = 808;

  it('is a pure function of seed, time and cue', () => {
    for (const now of [0, 123, 4567, 98765]) {
      expect(Doll.dollPoseAt(seed, now)).toEqual(Doll.dollPoseAt(seed, now));
    }
  });

  it('blinks once in each slot, for BLINK_MS, at a time the seed picks', () => {
    for (let slot = 0; slot < 6; slot++) {
      let frames = 0;
      for (let t = slot * Doll.BLINK_SLOT_MS; t < (slot + 1) * Doll.BLINK_SLOT_MS; t += 10) if (Doll.dollPoseAt(seed, t).blink) frames++;
      expect(frames).toBeGreaterThanOrEqual(Doll.BLINK_MS / 10 - 1);
      expect(frames).toBeLessThanOrEqual(Doll.BLINK_MS / 10 + 1);
    }
    const when = (s: number) => { for (let t = 0; t < Doll.BLINK_SLOT_MS; t += 10) if (Doll.blinkingAt(s, t)) return t; return -1; };
    expect(new Set([1, 2, 3, 4, 5, 6].map(when)).size).toBeGreaterThan(3);
  });

  it('breathes when standing: a pixel lower for about a third of each breath', () => {
    let out = 0;
    for (let t = 0; t < Doll.BREATH_MS; t += 10) if (Doll.dollPoseAt(seed, t).upperY === 1) out++;
    expect(out / (Doll.BREATH_MS / 10)).toBeCloseTo(0.35, 1);
  });

  it('holds still when calm, but still walks', () => {
    for (let t = 0; t < 8000; t += 25) {
      const p = Doll.dollPoseAt(seed, t, { calm: true });
      expect(p.blink || p.upperY !== 0).toBe(false);
    }
    expect(Doll.dollPoseAt(seed, 0, { calm: true, moving: true, walked: Doll.STRIDE_CELLS, dirX: 1 }).legL).toEqual([1, -1]);
  });

  it('walks or crawls by the ground covered', () => {
    const phases = [0, 1, 2, 3].map((q) => Doll.dollPoseAt(seed, 0, { moving: true, walked: q * Doll.STRIDE_CELLS + 0.1, dirX: 1, facing: 'right' }));
    expect(phases[1]!.legL).toEqual([1, -1]);
    expect(phases[3]!.legR).toEqual([1, -1]);
    expect(phases[0]!.upperY).toBe(1);
    expect(Doll.dollPoseAt(seed, 0, { crawl: true, moving: true, walked: 0, dirX: 1 }).armLX).toBe(1);
    expect(Doll.dollPoseAt(seed, 0, { crawl: true })).toMatchObject({ armL: 1, armR: 1 });
  });

  it('kicks back a pixel when it shoots, and jolts and flashes when hit', () => {
    expect(Doll.dollPoseAt(seed, 1030, { facing: 'right', shotAt: 1000 }).x).toBe(-1);
    expect(Doll.dollPoseAt(seed, 1030, { facing: 'left', shotAt: 1000 }).x).toBe(1);
    expect(Doll.dollPoseAt(seed, 1100, { facing: 'right', shotAt: 1000 }).x).toBe(0);
    const hit = Doll.dollPoseAt(seed, 1030, { hitAt: 1000, hitAngle: Math.PI / 2 });
    expect(hit).toMatchObject({ x: 0, y: 1, flash: true });
    expect(Doll.dollPoseAt(seed, 1090, { hitAt: 1000, hitAngle: 0 })).toMatchObject({ x: 1, flash: false });
    expect(Doll.dollPoseAt(seed, 1200, { hitAt: 1000, hitAngle: 0 })).toMatchObject({ x: 0, flash: false });
    expect(Doll.dollPoseAt(seed, 1050, { blinkAt: 1000, calm: true }).blink).toBe(true);
  });
});

describe('drawing', () => {
  it('fits every pose on its frame, soles on SOLES_ROW', () => {
    const look = lookOf(3);
    const px = Doll.dollPixels(null, look);
    expect(Math.max(...px.map((p) => p.y))).toBe(Doll.SOLES_ROW);
    for (let t = 0; t < 4000; t += 37) {
      for (const cue of [{}, { moving: true, walked: t / 50, dirX: -1 }, { crawl: true, moving: true, walked: t / 50, dirX: 1 }, { hitAt: t - 20, hitAngle: 2 }]) {
        for (const p of Doll.dollPixels(null, look, Doll.dollPoseAt(3, t, cue))) {
          expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThan(Doll.FRAME_WIDTH);
          expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThan(Doll.FRAME_HEIGHT);
        }
      }
    }
  });

  it('sinks a body with no legs to the ground', () => {
    const legless = Doll.fresh();
    for (const c of Doll.living(legless)) if (Doll.partOf(c).startsWith('leg')) legless[c] = 0;
    const torso = Doll.dollPixels(legless, lookOf(3)).filter((p) => p.part === 'torso');
    expect(Math.max(...torso.map((p) => p.y))).toBe(Doll.SOLES_ROW);
  });

  it('draws nothing of what is gone, and all white when flashed', () => {
    const look = lookOf(3);
    const body = Doll.fresh();
    DollWounds.shoot(body, cellAt(0, 6), 1, 0, 1, 2.5, () => 0);
    const px = Doll.dollPixels(body, look);
    expect(px.some((p) => p.part === 'armL')).toBe(false);
    expect(px.length).toBe(Doll.living(body).length);
    expect(new Set(Doll.dollPixels(null, look, { ...Doll.restPose(), flash: true }).map((p) => p.colour))).toEqual(new Set(['#ffffff']));
  });

  it('puts the same pixels on a canvas, at a whole scale', () => {
    const look = lookOf(42);
    const pose = Doll.walkPose(Doll.restPose('left'), 1, -1);
    const cv = Doll.dollCanvas(null, look, pose, 3);
    expect([cv.width, cv.height]).toEqual([Doll.FRAME_WIDTH * 3, Doll.FRAME_HEIGHT * 3]);
    const data = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
    const shown = new Map<string, string>();
    for (const p of Doll.dollPixels(null, look, pose)) shown.set(`${p.x},${p.y}`, p.colour);
    for (const [key, colour] of shown) {
      const [x, y] = key.split(',').map(Number) as [number, number];
      for (const [dx, dy] of [[0, 0], [2, 2]]) {
        const i = ((y * 3 + dy) * cv.width + x * 3 + dx) * 4;
        const hex = '#' + [data[i], data[i + 1], data[i + 2]].map((v) => v!.toString(16).padStart(2, '0')).join('');
        expect(hex).toBe(colour);
      }
    }
    // An empty corner stays clear
    expect(data[3]).toBe(0);
  });

  it('holds things at the hands, lower when sunk, behind when facing away', () => {
    expect(Doll.gripOf(null)).toEqual({ x: 5, y: 10, behind: false });
    expect(Doll.gripOf(null, { ...Doll.restPose('back'), upperY: 1 })).toEqual({ x: 5, y: 11, behind: true });
    const legless = Doll.fresh();
    for (const c of Doll.living(legless)) if (Doll.partOf(c).startsWith('leg')) legless[c] = 0;
    expect(Doll.gripOf(legless).y).toBe(10 + Doll.LEG_ROWS);
  });
});

// ---- Goldens: what a handful of seeds look like, as FNV hashes of their pixels ----

function hurt(): Uint8Array {
  const b = Doll.fresh();
  DollWounds.shoot(b, cellAt(0, 6), 1, 0, 1, 2.5, () => 0);
  DollWounds.carve(b, cellAt(4, 2), -1, 0, 2, 2.5, () => 0);
  return b;
}
function legless(): Uint8Array {
  const b = Doll.fresh();
  for (const c of Doll.living(b)) if (Doll.partOf(c).startsWith('leg')) b[c] = 0;
  return b;
}
const CASES: Array<[string, () => Uint8Array | null, () => Pose]> = [
  ...Doll.FACINGS.map((f): [string, () => null, () => Pose] => [f, () => null, () => Doll.restPose(f)]),
  ['walk1', () => null, () => Doll.walkPose(Doll.restPose('right'), 1, 1)],
  ['walk3', () => null, () => Doll.walkPose(Doll.restPose('left'), 3, -1)],
  ['blink', () => null, () => ({ ...Doll.restPose(), blink: true })],
  ['flash', () => null, () => ({ ...Doll.restPose('right'), flash: true })],
  ['hurt', hurt, () => Doll.restPose()],
  ['crawl', legless, () => Doll.crawlPose(Doll.restPose('right'), 0, 1, true)],
];
const SEEDS: Array<[number, string]> = [[808, ''], [101, 'pirate'], [4242, ''], [303, 'patrol_guard'], [77, 'miner']];

function dollHashes(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [seed, job] of SEEDS) {
    const look = Doll.dollLook(resolveIdentity(seed, job ? { job } : {}));
    for (const [name, body, pose] of CASES) {
      out[`${seed}${job ? ' ' + job : ''} ${name}`] = fnv(JSON.stringify(Doll.dollPixels(body(), look, pose()).map((p) => [p.x, p.y, p.colour])));
    }
  }
  return out;
}

// Regenerate on purpose: DOLL_REGEN=1 npx vitest run test/doll.test.ts, then paste doll-golden.json here.
const DOLL_GOLDEN: Record<string, string> = {
  '808 front': 'e5b817f6',
  '808 back': '7491092e',
  '808 left': 'dfa7ff91',
  '808 right': '4c0739cd',
  '808 walk1': '545c8f53',
  '808 walk3': '16dc2d7d',
  '808 blink': 'e5b817f6',
  '808 flash': 'fbd85156',
  '808 hurt': 'd791a144',
  '808 crawl': '74974c47',
  '101 pirate front': '6d274c4b',
  '101 pirate back': '293c9244',
  '101 pirate left': '57117cbf',
  '101 pirate right': '244d291f',
  '101 pirate walk1': '85d3ae35',
  '101 pirate walk3': '8bc7bdab',
  '101 pirate blink': '94e532a4',
  '101 pirate flash': 'fbd85156',
  '101 pirate hurt': '8b73833',
  '101 pirate crawl': '270813fb',
  '4242 front': '443ad646',
  '4242 back': 'a377715d',
  '4242 left': 'e7ac86a2',
  '4242 right': '5ca3573a',
  '4242 walk1': 'd1deafb6',
  '4242 walk3': 'b2a5f888',
  '4242 blink': 'b5d31fe6',
  '4242 flash': 'fbd85156',
  '4242 hurt': '18810459',
  '4242 crawl': 'c8caee5c',
  '303 patrol_guard front': 'f05db44e',
  '303 patrol_guard back': '9aa93fbe',
  '303 patrol_guard left': '7022b81',
  '303 patrol_guard right': 'e94ff08d',
  '303 patrol_guard walk1': '8218ea7f',
  '303 patrol_guard walk3': '1e732895',
  '303 patrol_guard blink': 'f05db44e',
  '303 patrol_guard flash': 'fbd85156',
  '303 patrol_guard hurt': 'f465c7c4',
  '303 patrol_guard crawl': '8e5166b5',
  '77 miner front': 'bd33ed3e',
  '77 miner back': '686f25e9',
  '77 miner left': '39970d76',
  '77 miner right': '8ea1bc6',
  '77 miner walk1': 'bac953a2',
  '77 miner walk3': '116ea980',
  '77 miner blink': '3a768e2a',
  '77 miner flash': 'fbd85156',
  '77 miner hurt': 'f33b542d',
  '77 miner crawl': '95a7b6e8',
};

describe('doll goldens', () => {
  it('draws the same pixels for these seeds, facings and poses', () => {
    const now = dollHashes();
    if (process.env.DOLL_REGEN) writeFileSync('doll-golden.json', JSON.stringify(now, null, 2));
    expect(now).toEqual(DOLL_GOLDEN);
  });
});

describe('eyewear on the doll', () => {
  const base = resolveIdentity(808);
  const wearing = (acc: string[]) => Doll.dollLook({ ...base, accessories: acc });
  const row3 = (look: ReturnType<typeof Doll.dollLook>, facing: Doll.Facing, blink = false) =>
    [0, 1, 2, 3, 4, 5].map((x) => Doll.cellColour(look, Doll.cellAt(x, 3), facing, blink));

  it('reads the eyewear from the accessories, and nothing else there counts', () => {
    expect(wearing(['glasses', 'earring']).eyewear).toBe('glasses');
    expect(wearing(['earring']).eyewear).toBe('');
    expect(wearing([]).eyewear).toBe('');
  });

  it('glasses: lenses on the eyes and a rim between, from the front and the side', () => {
    const look = wearing(['glasses']);
    const front = row3(look, 'front');
    expect([front[1], front[4]]).toEqual(['#8ab8c8', '#8ab8c8']);
    expect([front[2], front[3]]).toEqual(['#20242c', '#20242c']);
    expect([front[0], front[5]]).not.toContain('#8ab8c8');
    const right = row3(look, 'right');
    expect([right[3], right[4], right[5]]).toEqual(['#8ab8c8', '#20242c', '#8ab8c8']);
  });

  it('shades and a visor cover the eyes and the bridge; a monocle and a patch take one eye', () => {
    expect(row3(wearing(['shades']), 'front').slice(1, 5)).toEqual(Array(4).fill('#101018'));
    expect(row3(wearing(['visor']), 'left').slice(0, 3)).toEqual(Array(3).fill('#60c8d8'));
    const mono = row3(wearing(['monocle']), 'front');
    expect([mono[1], mono[4]]).toEqual([wearing(['monocle']).eye, '#8ab8c8']);
    expect(row3(wearing(['eyepatch']), 'front')[1]).toBe('#0a0a0e');
    expect(row3(wearing(['eyepatch_right']), 'front')[4]).toBe('#0a0a0e');
    expect(Doll.cellColour(wearing(['eyepatch']), Doll.cellAt(1, 2), 'front')).toBe('#0a0a0e');
  });

  it('stays on through a blink, and does not show from behind', () => {
    const look = wearing(['shades']);
    expect(row3(look, 'front', true)).toEqual(row3(look, 'front'));
    expect(row3(look, 'back')).toEqual(row3(Doll.dollLook({ ...base, accessories: [] }), 'back'));
  });
});
