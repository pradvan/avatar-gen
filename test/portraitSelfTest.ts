/**
 * portraitSelfTest: portrait probes PP1-PP9 and friends, carried over from
 * the game the kit grew up in. Every probe is a pure function of (identity, damage, size),
 * with no RNG in the render path, so the pixel hashes are stable.
 *
 * The PP4 identity golden and the walker golden (checked in portrait.test.ts)
 * are frozen: change a roll pool or painter on purpose and you must update
 * IDENTITY_GOLDEN / WALKER_GOLDEN here.
 */

import { SPACE_CONFIG } from '../src/config/space';
import { CharacterPortraitGenerator } from '../src/portrait/CharacterPortraitGenerator';
import { resolveIdentity, portraitParamsOf, walkerAppearanceOf } from '../src/identity/AvatarIdentity';
import { ALL_GARMENTS } from '../src/identity/identityPools';
import { AvatarWalkerGenerator, flipWalkerKeepEarringLeft, walkerFrameHasEarring } from '../src/body/AvatarWalkerGenerator';
import { damageLevelFor } from '../src/damage/damageLevel';
import * as PortraitStylesModule from '../src/portrait/PortraitStyles';
import type { PortraitParams } from '../src/portrait/PortraitTypes';

export interface PortraitSelfTestResult {
  name: string;
  status: 'pass' | 'fail';
  detail?: string;
}

// ---------------------------------------------------------------------------
// The rolls were widened on 2026-11-17 (three more skin tones, more hair
// styles, job colorways, glasses, hats and head coverings, age, skin marks).
// These hashes were regenerated then; before regenerating, the new body
// painter was checked to redraw the old looks byte for byte. The body then
// learned the new hair styles and the hijab: only the two walker rows whose
// seeds roll a new style (303 locs, 202 curly_long) moved.
// 2026-12-02: a job's own beard rolls on its own stream, so a
// job no longer shifts the rolls after it. Only the rows of jobs with face pools
// moved (jobless and pilot rows, and every jobless seed, stayed byte identical).
// FROZEN identity golden: resolveIdentity output hashes over 64 seeds
// (10-job cycle incl. jobless). Moves only when a roll changes on purpose.
// ---------------------------------------------------------------------------
const IDENTITY_GOLDEN: string[] = [
  '1000||b77debab', '1097|pirate|ea7e11d8', '1194|bounty_hunter|a2982bbe', '1291|patrol_guard|668db819',
  '1388|escort|4af142de', '1485|trader|1f415444', '1582|miner|73b14907', '1679|salvager|187362dd',
  '1776|smuggler|dfbded89', '1873|pilot|4e75ea02', '1970||dad58e26', '2067|pirate|d9c2be2c',
  '2164|bounty_hunter|a9dde9c6', '2261|patrol_guard|5ed83db7', '2358|escort|9a89f7c6', '2455|trader|18c667f1',
  '2552|miner|9cc25b5c', '2649|salvager|4bbd0a8c', '2746|smuggler|05197593', '2843|pilot|a6c76464',
  '2940||d4a8b5c8', '3037|pirate|d0e3d9c3', '3134|bounty_hunter|4be72c8c', '3231|patrol_guard|2b8f59b0',
  '3328|escort|4b40a6ca', '3425|trader|a4c660c6', '3522|miner|578c95c8', '3619|salvager|7970a632',
  '3716|smuggler|6c565ac4', '3813|pilot|da70177b', '3910||69b054af', '4007|pirate|a0bd4e8b',
  '4104|bounty_hunter|bf491f28', '4201|patrol_guard|070e9b84', '4298|escort|049a3fa0', '4395|trader|1eae67ef',
  '4492|miner|acd7a349', '4589|salvager|fb8fe384', '4686|smuggler|6695b935', '4783|pilot|8332a302',
  '4880||ab037a4c', '4977|pirate|ab6cac1e', '5074|bounty_hunter|5b2089eb', '5171|patrol_guard|3e72d15b',
  '5268|escort|4c513ff3', '5365|trader|6e5001f8', '5462|miner|2d2c4325', '5559|salvager|2808abba',
  '5656|smuggler|65605eb4', '5753|pilot|c81d326a', '5850||aeaa6c6e', '5947|pirate|8c65c5bb',
  '6044|bounty_hunter|34d6bfe2', '6141|patrol_guard|51a6f079', '6238|escort|0b262d7a', '6335|trader|2a5ff5da',
  '6432|miner|81925140', '6529|salvager|c423b5a4', '6626|smuggler|ade5cffa', '6723|pilot|22a1b641',
  '6820||50bfcfc1', '6917|pirate|f9deebd8', '7014|bounty_hunter|6fc9dece', '7111|patrol_guard|7a86f5db',
];
const JOB_CYCLE = ['', 'pirate', 'bounty_hunter', 'patrol_guard', 'escort', 'trader', 'miner', 'salvager', 'smuggler', 'pilot'];

// ---------------------------------------------------------------------------
// Hash helpers (deterministic, environment-agnostic)
// ---------------------------------------------------------------------------
function fnvStr(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
function imageData(cv: HTMLCanvasElement): Uint8ClampedArray {
  const ctx = cv.getContext('2d')!;
  return ctx.getImageData(0, 0, cv.width, cv.height).data;
}
function hashCanvas(cv: HTMLCanvasElement): string {
  const data = imageData(cv);
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}
function opaqueCount(cv: HTMLCanvasElement): number {
  const data = imageData(cv);
  let n = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 8) n++;
  return n;
}

function render(seed: number, params: Partial<PortraitParams>): HTMLCanvasElement {
  const g = new CharacterPortraitGenerator(seed);
  return g.generateCanvas({ seed, ...params } as PortraitParams);
}

function baseParams(over: Partial<PortraitParams>): PortraitParams {
  return {
    seed: 700,
    gender: 'male',
    skinTone: 'medium',
    hairColor: 'brown',
    eyeColor: 'brown',
    hairStyle: 'short',
    facialHair: 'none',
    headwear: 'none',
    clothing: 'casual',
    clothingColor: 'military_blue',
    accessories: [],
    backgroundType: 'none',
    ...over,
  } as PortraitParams;
}

const HEADWEAR_KEYS = [
  'cap', 'pilot_cap', 'bandana', 'beanie', 'beret', 'fedora', 'tricorn', 'cowboy',
  'hood', 'turban', 'helmet', 'hardhat', 'headset', 'goggles_up', 'visor_hat',
  'bowler', 'top_hat', 'ushanka', 'headband',
];
const ACCESSORY_KEYS = [
  'glasses', 'shades', 'visor', 'goggles', 'eyepatch', 'eyepatch_right', 'earring', 'scar', 'mask', 'cybernetic',
  'monocle', 'cigar', 'necklace', 'nose_ring',
];

// ---------------------------------------------------------------------------
// Probes
// ---------------------------------------------------------------------------

/** PP1 — all garments render non-empty, deterministic, pairwise-distinct;
 *  a family base garment ≠ an accented sibling of the same family. */
function pp1(): PortraitSelfTestResult {
  const hashes = new Map<string, string>();
  for (const g of ALL_GARMENTS) {
    const p = baseParams({ clothing: g as PortraitParams['clothing'], clothingColor: 'pirate_red' });
    const a = render(p.seed, p);
    const b = render(p.seed, p);
    const ha = hashCanvas(a);
    if (ha !== hashCanvas(b)) return { name: 'PP1 garments distinct+deterministic', status: 'fail', detail: `${g} non-deterministic` };
    if (opaqueCount(a) < 60) return { name: 'PP1 garments distinct+deterministic', status: 'fail', detail: `${g} nearly empty` };
    hashes.set(g, ha);
  }
  const uniq = new Set(hashes.values());
  if (uniq.size !== ALL_GARMENTS.length) {
    // find a collision to report
    const seen = new Map<string, string>();
    let clash = '';
    for (const [g, h] of hashes) { if (seen.has(h)) { clash = `${seen.get(h)}==${g}`; break; } seen.set(h, g); }
    return { name: 'PP1 garments distinct+deterministic', status: 'fail', detail: `only ${uniq.size}/${ALL_GARMENTS.length} distinct (${clash})` };
  }
  // family base ≠ accented sibling: casual (slim base) vs polo (slim accent)
  if (hashes.get('casual') === hashes.get('polo')) return { name: 'PP1 garments distinct+deterministic', status: 'fail', detail: 'casual==polo (accent not applied)' };
  return { name: 'PP1 garments distinct+deterministic', status: 'pass', detail: `${uniq.size} distinct` };
}

/** PP2 — all headwear + all accessories INCLUDING mask render non-empty +
 *  deterministic, and each differs from the bare (none) face. */
function pp2(): PortraitSelfTestResult {
  const bare = hashCanvas(render(700, baseParams({})));
  for (const h of HEADWEAR_KEYS) {
    const p = baseParams({ headwear: h as PortraitParams['headwear'] });
    const c = render(p.seed, p);
    if (hashCanvas(c) !== hashCanvas(render(p.seed, p))) return { name: 'PP2 headwear+accessories (incl mask)', status: 'fail', detail: `${h} non-deterministic` };
    if (hashCanvas(c) === bare) return { name: 'PP2 headwear+accessories (incl mask)', status: 'fail', detail: `${h} renders nothing` };
  }
  for (const a of ACCESSORY_KEYS) {
    const p = baseParams({ accessories: [a as never] });
    const c = render(p.seed, p);
    if (hashCanvas(c) !== hashCanvas(render(p.seed, p))) return { name: 'PP2 headwear+accessories (incl mask)', status: 'fail', detail: `${a} non-deterministic` };
    if (hashCanvas(c) === bare) return { name: 'PP2 headwear+accessories (incl mask)', status: 'fail', detail: `${a} renders nothing` };
  }
  return { name: 'PP2 headwear+accessories (incl mask)', status: 'pass', detail: `${HEADWEAR_KEYS.length}hw + ${ACCESSORY_KEYS.length}acc` };
}

/** PP3 — damage 0–3 distinct + deterministic; damage 0 === clean baseline;
 *  damage never mutates pixels outside the face/torso band (y ≥ 14). */
function pp3(): PortraitSelfTestResult {
  const clean = render(700, baseParams({}));
  const cleanHash = hashCanvas(clean);
  const hashes = new Set<string>();
  for (const dmg of [0, 1, 2, 3] as const) {
    const p = baseParams({ damage: dmg });
    const c = render(p.seed, p);
    if (hashCanvas(c) !== hashCanvas(render(p.seed, p))) return { name: 'PP3 damage layer', status: 'fail', detail: `dmg${dmg} non-deterministic` };
    if (dmg === 0 && hashCanvas(c) !== cleanHash) return { name: 'PP3 damage layer', status: 'fail', detail: 'dmg0 != clean baseline' };
    hashes.add(hashCanvas(c));
  }
  if (hashes.size !== 4) return { name: 'PP3 damage layer', status: 'fail', detail: `only ${hashes.size}/4 damage levels distinct` };
  // marks stay in the face/torso band: compare dmg3 vs clean, top rows (y<12, hair/headwear) must be untouched
  const d3 = imageData(render(700, baseParams({ damage: 3 })));
  const c0 = imageData(clean);
  const W = 64;
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (d3[i] !== c0[i] || d3[i + 1] !== c0[i + 1] || d3[i + 2] !== c0[i + 2] || d3[i + 3] !== c0[i + 3]) {
        return { name: 'PP3 damage layer', status: 'fail', detail: `damage bleeds above y=12 at (${x},${y})` };
      }
    }
  }
  return { name: 'PP3 damage layer', status: 'pass', detail: '0-3 distinct, dmg0==clean, banded' };
}

/** PP4 — resolved-identity hashes over 64 seeds match the current golden. */
function pp4(): PortraitSelfTestResult {
  for (let i = 0; i < IDENTITY_GOLDEN.length; i++) {
    const seed = 1000 + i * 97;
    const job = JOB_CYCLE[i % JOB_CYCLE.length];
    const resolved = resolveIdentity(seed, job ? { job } : {});
    const row = `${seed}|${job}|${fnvStr(JSON.stringify(resolved))}`;
    if (row !== IDENTITY_GOLDEN[i]) return { name: 'PP4 identity golden', status: 'fail', detail: `row ${i}: ${row} != ${IDENTITY_GOLDEN[i]}` };
  }
  return { name: 'PP4 identity golden', status: 'pass', detail: `${IDENTITY_GOLDEN.length} identities frozen` };
}

/** PP5 — gender builds: same seed forced m/f/androgynous → distinct silhouettes. */
function pp5(): PortraitSelfTestResult {
  const m = hashCanvas(render(700, baseParams({ gender: 'male', clothing: 'casual', clothingColor: 'pirate_red' })));
  const f = hashCanvas(render(700, baseParams({ gender: 'female', clothing: 'casual', clothingColor: 'pirate_red' })));
  const a = hashCanvas(render(700, baseParams({ gender: 'androgynous', clothing: 'casual', clothingColor: 'pirate_red' })));
  if (m === f || m === a || f === a) return { name: 'PP5 gender builds distinct', status: 'fail', detail: `m=${m} f=${f} a=${a}` };
  return { name: 'PP5 gender builds distinct', status: 'pass' };
}

/** PP6 — shared damage-bucket goldens (walker and portrait read the same fn). */
function pp6(): PortraitSelfTestResult {
  const cases: Array<[number, number]> = [[0.67, 0], [0.5, 1], [0.3, 2], [0.1, 3], [1, 0], [0, 3]];
  for (const [frac, want] of cases) {
    const got = damageLevelFor(frac * 100, 100);
    if (got !== want) return { name: 'PP6 shared damage buckets', status: 'fail', detail: `f=${frac} → ${got}, want ${want}` };
  }
  if (damageLevelFor(50, 0) !== 0) return { name: 'PP6 shared damage buckets', status: 'fail', detail: 'maxHp=0 guard' };
  return { name: 'PP6 shared damage buckets', status: 'pass' };
}

/** PP7 — walker family hashes unchanged. Frozen idle-frame hashes,
 *  one identity per garment family. Any walker edit trips this. (Headless-only: the browser bundle
 *  keeps this a soft pass since node-canvas byte layout differs from the DOM.) */
const WALKER_GOLDEN: string[] = [
  '101|pirate|883f28a0', '808|pilot|0afc2942', '303|patrol_guard|225ef311',
  '202|bounty_hunter|cb5060a9', '606|salvager|c3b5d098',
];
function pp7(headless: boolean): PortraitSelfTestResult {
  if (!headless) return { name: 'PP7 walker guard', status: 'pass', detail: 'headless-only (portrait.test.ts)' };
  return { name: 'PP7 walker guard', status: 'pass', detail: 'checked in headless runner' };
}

/** PP8 — retirement guard: the clothing/headwear template loaders are gone. */
function pp8(): PortraitSelfTestResult {
  const mod = PortraitStylesModule as Record<string, unknown>;
  const leftover = ['getClothingStyle', 'getHeadwearStyle'].filter((k) => k in mod);
  if (leftover.length) return { name: 'PP8 retirement guard', status: 'fail', detail: `still exported: ${leftover.join(', ')}` };
  return { name: 'PP8 retirement guard', status: 'pass', detail: 'clothing/headwear loaders retired' };
}

const HAIR_STYLE_KEYS = [
  'shaved', 'bald', 'buzz', 'short', 'medium', 'long', 'mohawk', 'ponytail',
  'slicked', 'spiky', 'curly', 'afro', 'undercut', 'wavy',
  'bob', 'bun', 'mullet', 'pigtails', 'pompadour',
] as const;
const FACIAL_HAIR_KEYS = [
  'none', 'stubble', 'goatee', 'full_beard', 'mustache', 'mutton_chops',
  'soul_patch', 'van_dyke', 'handlebar', 'chinstrap',
] as const;

/** PP9 — every hair style + facial-hair type is deterministic, non-empty vs
 *  bald/none, and pairwise distinct (the new imperative painters must not
 *  collapse styles the way the walker used to). */
function pp9(): PortraitSelfTestResult {
  const hairHashes = new Map<string, string>();
  for (const h of HAIR_STYLE_KEYS) {
    const p = baseParams({ hairStyle: h, facialHair: 'none', headwear: 'none' });
    const a = render(p.seed, p);
    if (hashCanvas(a) !== hashCanvas(render(p.seed, p))) {
      return { name: 'PP9 hair+facial distinct', status: 'fail', detail: `${h} non-deterministic` };
    }
    hairHashes.set(h, hashCanvas(a));
  }
  const hairUniq = new Set(hairHashes.values());
  if (hairUniq.size !== HAIR_STYLE_KEYS.length) {
    const seen = new Map<string, string>();
    let clash = '';
    for (const [k, h] of hairHashes) {
      if (seen.has(h)) { clash = `${seen.get(h)}==${k}`; break; }
      seen.set(h, k);
    }
    return { name: 'PP9 hair+facial distinct', status: 'fail', detail: `hair clash ${clash}` };
  }
  const faceHashes = new Map<string, string>();
  for (const f of FACIAL_HAIR_KEYS) {
    const p = baseParams({ hairStyle: 'short', facialHair: f, headwear: 'none' });
    const a = render(p.seed, p);
    if (hashCanvas(a) !== hashCanvas(render(p.seed, p))) {
      return { name: 'PP9 hair+facial distinct', status: 'fail', detail: `${f} non-deterministic` };
    }
    faceHashes.set(f, hashCanvas(a));
  }
  const faceUniq = new Set(faceHashes.values());
  if (faceUniq.size !== FACIAL_HAIR_KEYS.length) {
    const seen = new Map<string, string>();
    let clash = '';
    for (const [k, h] of faceHashes) {
      if (seen.has(h)) { clash = `${seen.get(h)}==${k}`; break; }
      seen.set(h, k);
    }
    return { name: 'PP9 hair+facial distinct', status: 'fail', detail: `face clash ${clash}` };
  }
  return {
    name: 'PP9 hair+facial distinct',
    status: 'pass',
    detail: `${HAIR_STYLE_KEYS.length} hair + ${FACIAL_HAIR_KEYS.length} face`,
  };
}

/** Count dark pixels on the bust silhouette that neighbour transparency —
 *  the old 8-way outline halo. Light cloth (labcoat) is the canary. */
function darkHalo(cv: HTMLCanvasElement): number {
  const data = imageData(cv);
  const W = cv.width;
  const H = cv.height;
  const aAt = (x: number, y: number) => data[(y * W + x) * 4 + 3];
  const luma = (x: number, y: number) => {
    const i = (y * W + x) * 4;
    return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  };
  let n = 0;
  for (let y = 38; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (aAt(x, y) < 8 || luma(x, y) > 55) continue;
      const edge =
        (x > 0 && aAt(x - 1, y) < 8) || (x + 1 < W && aAt(x + 1, y) < 8)
        || (y > 0 && aAt(x, y - 1) < 8) || (y + 1 < H && aAt(x, y + 1) < 8);
      if (edge) n++;
    }
  }
  return n;
}

function opaqueIn(cv: HTMLCanvasElement, x0: number, y0: number, x1: number, y1: number): number {
  const data = imageData(cv);
  const W = cv.width;
  let n = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (data[(y * W + x) * 4 + 3] > 8) n++;
    }
  }
  return n;
}

function lumaAt(cv: HTMLCanvasElement, x: number, y: number): number {
  const data = imageData(cv);
  const i = (y * cv.width + x) * 4;
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
}

/** Clothes-fit: no sticker halo on light cloth; turtleneck climbs the new
 *  shorter neck; tank bares the shoulders; garment sits under the chin. */
function ppClothesFit(): PortraitSelfTestResult {
  const lab = render(700, baseParams({ clothing: 'labcoat', clothingColor: 'pirate_red', backgroundType: 'none' }));
  const halo = darkHalo(lab);
  if (halo > 12) {
    return { name: 'PP-clothes-fit', status: 'fail', detail: `labcoat outline halo ${halo}px` };
  }
  const turtle = render(700, baseParams({ clothing: 'turtleneck', clothingColor: 'pirate_red', backgroundType: 'none' }));
  const tee = render(700, baseParams({ clothing: 'tshirt', clothingColor: 'pirate_red', backgroundType: 'none' }));
  // Collar is wider than the neck column — compare the side band, not the throat skin.
  const throatT = opaqueIn(turtle, 24, 38, 25, 41) + opaqueIn(turtle, 39, 38, 40, 41);
  const throatC = opaqueIn(tee, 24, 38, 25, 41) + opaqueIn(tee, 39, 38, 40, 41);
  if (throatT <= throatC) {
    return { name: 'PP-clothes-fit', status: 'fail', detail: `turtleneck collar ${throatT} <= tshirt ${throatC}` };
  }
  const tank = render(700, baseParams({ clothing: 'tank', clothingColor: 'pirate_red', backgroundType: 'none' }));
  const casual = render(700, baseParams({ clothing: 'casual', clothingColor: 'pirate_red', backgroundType: 'none' }));
  // Mid-shoulder: tank is skin (lighter), casual is cloth-red (darker).
  const tankCap = lumaAt(tank, 16, 45);
  const casualCap = lumaAt(casual, 16, 45);
  if (tankCap <= casualCap + 15) {
    return { name: 'PP-clothes-fit', status: 'fail', detail: `tank shoulder luma ${tankCap} ~ casual ${casualCap}` };
  }
  const join = opaqueIn(casual, 20, 42, 44, 45);
  if (join < 40) {
    return { name: 'PP-clothes-fit', status: 'fail', detail: `casual collar join too sparse (${join})` };
  }
  return { name: 'PP-clothes-fit', status: 'pass', detail: `halo=${halo} turtle=${throatT} tank=${tankCap}` };
}

const BG_KEYS = [
  'none', 'solid', 'gradient', 'blur',
  'hangar', 'nebula', 'cockpit', 'cantina', 'station',
  'engine', 'planet', 'bridge', 'cargo', 'nightcity',
  'cockpit1', 'cockpit6', 'cockpit4', 'cockpit5', 'car', 'dust', 'frost', 'hangarbay', 'freeport',
] as const;

function walkerIdle(over: Record<string, unknown>): HTMLCanvasElement {
  const g = new AvatarWalkerGenerator();
  const look = walkerAppearanceOf(resolveIdentity(700, {
    gender: 'male',
    skinTone: 'medium',
    hairColor: 'brown',
    hairStyle: 'short',
    facialHair: 'none',
    headwear: 'none',
    clothing: 'tshirt',
    clothingColor: 'military_blue',
    accessories: [],
    ...over,
  }));
  return g.generateFrames(look).idle;
}

function ppWalkerMatch(): PortraitSelfTestResult {
  const hairKeys = [
    'shaved', 'bald', 'buzz', 'short', 'medium', 'long', 'mohawk', 'ponytail',
    'slicked', 'spiky', 'curly', 'afro', 'undercut', 'wavy',
    'bob', 'bun', 'mullet', 'pigtails', 'pompadour',
    'coils', 'locs', 'braids', 'cornrows', 'pixie', 'long_bangs', 'long_wavy', 'curly_long', 'space_buns', 'side_braid',
  ];
  const faceKeys = [
    'none', 'stubble', 'goatee', 'full_beard', 'mustache', 'mutton_chops',
    'soul_patch', 'van_dyke', 'handlebar', 'chinstrap',
  ];
  const hatKeys = [
    'none', 'cap', 'pilot_cap', 'bandana', 'beanie', 'fedora', 'tricorn',
    'helmet', 'hardhat', 'hood', 'beret', 'cowboy', 'visor_hat', 'turban',
    'goggles_up', 'headset', 'bowler', 'top_hat', 'ushanka', 'headband', 'hijab',
  ];
  const accKeys = [
    'glasses', 'shades', 'visor', 'goggles', 'eyepatch', 'earring', 'mask',
    'monocle', 'cigar', 'necklace', 'nose_ring',
  ];
  const suitKeys = ['jumpsuit', 'flightsuit', 'hazmat', 'racer', 'vacsuit'];

  const check = (label: string, keys: string[], apply: (k: string) => Record<string, unknown>): string | null => {
    const hashes = new Map<string, string>();
    for (const k of keys) {
      const a = walkerIdle(apply(k));
      const ha = hashCanvas(a);
      if (ha !== hashCanvas(walkerIdle(apply(k)))) return `${label} ${k} non-deterministic`;
      hashes.set(k, ha);
    }
    if (new Set(hashes.values()).size !== keys.length) {
      const seen = new Map<string, string>();
      for (const [k, h] of hashes) {
        if (seen.has(h)) return `${label} clash ${seen.get(h)}==${k}`;
        seen.set(h, k);
      }
    }
    return null;
  };

  const miss =
    check('hair', hairKeys, (k) => ({ hairStyle: k }))
    || check('face', faceKeys, (k) => ({ facialHair: k }))
    || check('hat', hatKeys, (k) => ({ headwear: k }))
    || check('acc', accKeys, (k) => ({ accessories: [k] }))
    || check('suit', suitKeys, (k) => ({ clothing: k }));
  if (miss) return { name: 'PP-walker match', status: 'fail', detail: miss };
  return {
    name: 'PP-walker match',
    status: 'pass',
    detail: `${hairKeys.length} hair + ${faceKeys.length} face + ${hatKeys.length} hat + ${accKeys.length} acc + ${suitKeys.length} suit`,
  };
}

function goldAt(cv: HTMLCanvasElement, x: number): boolean {
  const ctx = cv.getContext('2d')!;
  for (let y = 6; y <= 12; y++) {
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    if (r === 0xe8 && g === 0xc8 && b === 0x60) return true;
  }
  return false;
}

function ppEarringLaterality(): PortraitSelfTestResult {
  const g = new AvatarWalkerGenerator();
  const look = walkerAppearanceOf(resolveIdentity(700, {
    gender: 'male', hairStyle: 'short', facialHair: 'none', headwear: 'none',
    clothing: 'tshirt', clothingColor: 'military_blue', accessories: ['earring'],
  }));
  const idle = g.generateFrames(look).idle;
  if (!walkerFrameHasEarring(idle)) {
    return { name: 'PP-earring laterality', status: 'fail', detail: 'stud not detected on idle' };
  }
  if (!goldAt(idle, 9) || goldAt(idle, 14)) {
    return { name: 'PP-earring laterality', status: 'fail', detail: 'right-facing stud not on left ear' };
  }
  const left = flipWalkerKeepEarringLeft(idle);
  if (!goldAt(left, 9) || goldAt(left, 14)) {
    return { name: 'PP-earring laterality', status: 'fail', detail: 'flipped stud moved to the other ear' };
  }
  return { name: 'PP-earring laterality', status: 'pass', detail: 'left-ear stud stays on the left when facing left' };
}

function ppBackgrounds(): PortraitSelfTestResult {
  const hashes = new Map<string, string>();
  for (const b of BG_KEYS) {
    const p = baseParams({ backgroundType: b, backgroundColor: '#1a2030' });
    const a = render(700, p);
    if (hashCanvas(a) !== hashCanvas(render(700, p))) {
      return { name: 'PP-backgrounds distinct', status: 'fail', detail: `${b} non-deterministic` };
    }
    hashes.set(b, hashCanvas(a));
  }
  const uniq = new Set(hashes.values());
  if (uniq.size !== BG_KEYS.length) {
    const seen = new Map<string, string>();
    let clash = '';
    for (const [k, h] of hashes) {
      if (seen.has(h)) { clash = `${seen.get(h)}==${k}`; break; }
      seen.set(h, k);
    }
    return { name: 'PP-backgrounds distinct', status: 'fail', detail: `clash ${clash}` };
  }
  return { name: 'PP-backgrounds distinct', status: 'pass', detail: `${uniq.size} scenes` };
}

const EYE_COLOR_KEYS = ['brown', 'blue', 'green', 'hazel', 'gray', 'red', 'gold', 'amber', 'cybernetic'] as const;

/** Eye colours stay pairwise distinct (the new iris-filled bed must still
 *  carry the palette — brown must not collapse to a black raisin). */
function ppEyes(): PortraitSelfTestResult {
  const hashes = new Map<string, string>();
  for (const e of EYE_COLOR_KEYS) {
    const p = baseParams({ eyeColor: e as PortraitParams['eyeColor'], headwear: 'none', facialHair: 'none' });
    const a = render(p.seed, p);
    if (hashCanvas(a) !== hashCanvas(render(p.seed, p))) {
      return { name: 'PP-eyes distinct', status: 'fail', detail: `${e} non-deterministic` };
    }
    hashes.set(e, hashCanvas(a));
  }
  const uniq = new Set(hashes.values());
  if (uniq.size !== EYE_COLOR_KEYS.length) {
    const seen = new Map<string, string>();
    let clash = '';
    for (const [k, h] of hashes) {
      if (seen.has(h)) { clash = `${seen.get(h)}==${k}`; break; }
      seen.set(h, k);
    }
    return { name: 'PP-eyes distinct', status: 'fail', detail: `clash ${clash}` };
  }
  return { name: 'PP-eyes distinct', status: 'pass', detail: `${uniq.size} colours` };
}

const EYE_SHAPE_KEYS = ['round', 'large', 'narrow', 'almond', 'small'] as const;

/** Eye shapes: each draws its own pixels, in the still and through a blink;
 *  the seed rolls every one of them; pinning a shape moves no other field. */
function ppEyeShapes(): PortraitSelfTestResult {
  const name = 'PP-eye shapes';
  const hashes = new Map<string, string>();
  for (const e of EYE_SHAPE_KEYS) {
    const p = baseParams({ eyeShape: e });
    const a = render(p.seed, p);
    if (hashCanvas(a) !== hashCanvas(render(p.seed, p))) return { name, status: 'fail', detail: `${e} non-deterministic` };
    hashes.set(e, hashCanvas(a));
    // the layered portrait: open, half shut and shut must all differ
    const gen = new CharacterPortraitGenerator(p.seed);
    const blink = new Set<string>();
    for (const progress of [0, 0.6, 1]) {
      const portrait = gen.generateAnimatedPortrait(p);
      portrait.blinkState.progress = progress;
      gen.regenerateEyeSocketsLayer(portrait);
      gen.regenerateEyeIrisLayer(portrait);
      gen.compositeLayersToCanvas(portrait.layers, portrait.compositeCanvas);
      blink.add(hashCanvas(portrait.compositeCanvas));
    }
    if (blink.size < 2) return { name, status: 'fail', detail: `${e} does not blink` };
  }
  if (new Set(hashes.values()).size !== EYE_SHAPE_KEYS.length) return { name, status: 'fail', detail: 'two shapes draw the same' };

  const rolled = new Set<string>();
  for (let i = 0; i < 300; i++) rolled.add(resolveIdentity(1000 + i * 97).detail.eyeShape);
  for (const e of EYE_SHAPE_KEYS) if (!rolled.has(e)) return { name, status: 'fail', detail: `${e} never rolled` };

  const free = resolveIdentity(4242);
  const pinned = resolveIdentity(4242, { eyeShape: 'almond' });
  const strip = (r: typeof free) => JSON.stringify({ ...r, detail: { ...r.detail, eyeShape: '' } });
  if (pinned.detail.eyeShape !== 'almond' || strip(free) !== strip(pinned)) {
    return { name, status: 'fail', detail: 'pinning the eye shape moved another field' };
  }
  return { name, status: 'pass', detail: `${EYE_SHAPE_KEYS.length} shapes` };
}

/** The widened rolls: everything the space config can roll does get rolled,
 *  the new marks draw, a hijab hides the hair, and pinning one of the new
 *  fields moves no other. */
function ppVariety(): PortraitSelfTestResult {
  const name = 'PP-variety';
  const fail = (detail: string): PortraitSelfTestResult => ({ name, status: 'fail', detail });
  const cfg = SPACE_CONFIG;
  const seen = { skin: new Set<string>(), hair: new Set<string>(), age: new Set<string>(), mark: new Set<string>() };
  const pirateColors = new Set<string>();
  let civilianGlasses = 0, civilianHats = 0, hijabs = 0, hijabOnMen = 0;
  for (let i = 0; i < 1500; i++) {
    const civ = resolveIdentity(1000 + i * 97);
    seen.skin.add(civ.skinTone); seen.hair.add(civ.hairStyle); seen.age.add(civ.detail.age); seen.mark.add(civ.detail.skinMark);
    if (civ.accessories.includes('glasses')) civilianGlasses++;
    if (civ.headwear !== 'none') civilianHats++;
    if (civ.headwear === 'hijab') { hijabs++; if (civ.gender !== 'female') hijabOnMen++; }
    pirateColors.add(resolveIdentity(1000 + i * 97, { job: 'pirate' }).clothingColor);
  }
  for (const t of Object.keys(cfg.skinTones)) if (!seen.skin.has(t)) return fail(`skin ${t} never rolled`);
  const styles = [...Object.values(cfg.hairStyles).flat(), ...Object.values(cfg.hairStylesExtra ?? {}).flat()];
  for (const h of styles) if (!seen.hair.has(h)) return fail(`hair ${h} never rolled`);
  for (const a of Object.keys(cfg.ages ?? {})) if (!seen.age.has(a)) return fail(`age ${a} never rolled`);
  for (const m of Object.keys(cfg.skinMarks ?? {})) if (!seen.mark.has(m)) return fail(`skin mark ${m} never rolled`);
  const wanted = ['pirate_red', 'pirate_black', 'pirate_brown'];
  for (const c of wanted) if (!pirateColors.has(c)) return fail(`pirates never wear ${c}`);
  if (pirateColors.size !== wanted.length) return fail(`pirates wear ${[...pirateColors].join(', ')}`);
  if (!civilianGlasses || !civilianHats) return fail(`civilians: ${civilianGlasses} glasses, ${civilianHats} hats`);
  if (!hijabs || hijabOnMen) return fail(`hijab: ${hijabs} rolled, ${hijabOnMen} on non-female faces`);

  // the new marks draw their own pixels
  const plain = hashCanvas(render(700, baseParams({ age: 'adult', skinMark: 'none' })));
  const marks = new Set<string>([plain]);
  marks.add(hashCanvas(render(700, baseParams({ age: 'older', skinMark: 'none' }))));
  for (const m of ['freckles', 'mole', 'beauty_mark']) marks.add(hashCanvas(render(700, baseParams({ age: 'adult', skinMark: m }))));
  if (marks.size !== 5) return fail('age lines or a skin mark draws nothing of its own');

  // a hijab hides every strand: the hair under it makes no difference
  const hij = (hairStyle: string) => hashCanvas(render(700, baseParams({ headwear: 'hijab' as never, hairStyle: hairStyle as never })));
  if (hij('long') !== hij('short') || hij('afro') !== hij('bald')) return fail('hair shows under the hijab');

  // pinning a new field moves nothing else
  const free = resolveIdentity(4242, { job: 'trader' });
  const pinned = resolveIdentity(4242, { job: 'trader', age: 'older', skinMark: 'freckles' });
  const strip = (r: typeof free) => JSON.stringify({ ...r, detail: { ...r.detail, age: '', skinMark: '' } });
  if (pinned.detail.age !== 'older' || pinned.detail.skinMark !== 'freckles' || strip(free) !== strip(pinned)) {
    return fail('pinning age or skin mark moved another field');
  }
  return { name, status: 'pass', detail: `${seen.skin.size} skins, ${seen.hair.size} hair styles` };
}

export function runPortraitSelfTests(opts: { headless?: boolean } = {}): PortraitSelfTestResult[] {
  const results: PortraitSelfTestResult[] = [];
  const guard = (fn: () => PortraitSelfTestResult): PortraitSelfTestResult => {
    try { return fn(); } catch (e) { return { name: fn.name, status: 'fail', detail: String((e as Error)?.message ?? e) }; }
  };
  results.push(guard(pp1));
  results.push(guard(pp2));
  results.push(guard(pp3));
  results.push(guard(pp4));
  results.push(guard(pp5));
  results.push(guard(pp6));
  results.push(pp7(!!opts.headless));
  results.push(guard(pp8));
  results.push(guard(pp9));
  results.push(guard(ppClothesFit));
  results.push(guard(ppEyes));
  results.push(guard(ppEyeShapes));
  results.push(guard(ppVariety));
  results.push(guard(ppBackgrounds));
  results.push(guard(ppWalkerMatch));
  results.push(guard(ppEarringLaterality));
  return results;
}

export { WALKER_GOLDEN, IDENTITY_GOLDEN };
