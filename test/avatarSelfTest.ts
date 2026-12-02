/**
 * avatarSelfTest: identity and full-body probes (AV1-AV7, AV9, AN1), carried
 * over from the game the kit grew up in.
 */

import { SeededRNG } from '../src/core/SeededRNG';
import {
  applyGearVisual,
  resolveIdentity,
  portraitParamsOf,
  walkerAppearanceOf,
  type AvatarIdentity,
  type ResolvedAvatar,
} from '../src/identity/AvatarIdentity';
import {
  ALL_GARMENTS,
  CIVILIAN_COLORWAYS,
  CIVILIAN_GARMENTS,
  COLORWAY_KEYS,
  EXTRA_SIGNATURES,
  GARMENT_FAMILY,
  JOB_APPEARANCE,
  SKIN_TONE_WEIGHTS,
  HAIR_COLOR_WEIGHTS,
  EYE_COLOR_WEIGHTS,
} from '../src/identity/identityPools';
import '../src/data';
import { PortraitPalettesData } from '../src/portrait/PortraitPalettes';
import { AvatarWalkerGenerator } from '../src/body/AvatarWalkerGenerator';
import { SKIN_OPTIONS, HAIR_COLOR_OPTIONS, EYE_COLOR_OPTIONS } from '../src/identity/options';

export interface ProbeResult {
  name: string;
  status: 'pass' | 'fail';
  detail?: string;
}

const SEEDS = [1, 7, 42, 1337, 98765, 424242, 2147480000];



const ok = (v: boolean): 'pass' | 'fail' => (v ? 'pass' : 'fail');

// ---- AV1 — determinism ------------------------------------------------------
function av1(): ProbeResult {
  for (const seed of SEEDS) {
    for (const job of ['', 'pirate', 'pilot', 'trader']) {
      const a = resolveIdentity(seed, job ? { job } : {});
      const b = resolveIdentity(seed, job ? { job } : {});
      if (JSON.stringify(a) !== JSON.stringify(b)) {
        return { name: 'AV1 determinism', status: 'fail', detail: `seed ${seed} job '${job}' diverged` };
      }
    }
  }
  return { name: 'AV1 determinism', status: 'pass', detail: `${SEEDS.length} seeds × 4 jobs deep-equal` };
}

// ---- AV2 — override independence -------------------------------------------
function av2(): ProbeResult {
  // Overriding one field must leave every OTHER field unchanged. Two designed
  // couplings are exempt: gender→facialHair (females never roll facial hair —
  // pre-overhaul rule) and job→(everything job-flavored).
  const fieldOverrides: Array<[keyof AvatarIdentity, string, string[]]> = [
    ['gender', 'female', ['gender', 'facialHair']],
    ['skinTone', 'olive', ['skinTone']],
    ['hairColor', 'red', ['hairColor']],
    ['eyeColor', 'amber', ['eyeColor']],
    ['hairStyle', 'mohawk', ['hairStyle']],
    ['facialHair', 'goatee', ['facialHair']],
    ['headwear', 'tricorn', ['headwear']],
    ['clothing', 'robe', ['clothing']],
    ['clothingColor', 'pirate_black', ['clothingColor']],
  ];
  const KEYS: Array<keyof AvatarIdentity> = [
    'gender', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'eyeColor',
    'headwear', 'clothing', 'clothingColor',
  ];
  for (const seed of SEEDS) {
    const base = resolveIdentity(seed, { job: 'pirate' });
    for (const [field, value, allowed] of fieldOverrides) {
      const over = resolveIdentity(seed, { job: 'pirate', [field]: value });
      for (const k of KEYS) {
        if (allowed.includes(k)) continue;
        if (JSON.stringify(over[k]) !== JSON.stringify(base[k])) {
          return {
            name: 'AV2 override independence', status: 'fail',
            detail: `seed ${seed}: overriding ${String(field)} shifted ${String(k)}`,
          };
        }
      }
      if (JSON.stringify(over.detail) !== JSON.stringify(base.detail)) {
        return { name: 'AV2 override independence', status: 'fail', detail: `seed ${seed}: ${String(field)} shifted detail` };
      }
    }
  }
  return { name: 'AV2 override independence', status: 'pass', detail: `${SEEDS.length} seeds × 9 fields` };
}

// ---- AV3 — palette closure (needs palettes loaded) --------------------------
function av3(): ProbeResult {
  const skins = new Set(PortraitPalettesData.SKIN_PALETTE_KEYS);
  const hairs = new Set(PortraitPalettesData.HAIR_PALETTE_KEYS);
  const eyes = new Set(PortraitPalettesData.EYE_PALETTE_KEYS);
  const cloths = new Set(PortraitPalettesData.CLOTHING_PALETTE_KEYS);
  const misses: string[] = [];

  // Editor option lists
  for (const o of SKIN_OPTIONS) if (!skins.has(o.value)) misses.push(`skin:${o.value}`);
  for (const o of HAIR_COLOR_OPTIONS) if (!hairs.has(o.value)) misses.push(`hair:${o.value}`);
  for (const o of EYE_COLOR_OPTIONS) if (!eyes.has(o.value)) misses.push(`eye:${o.value}`);

  // Resolver roll pools (weights keys are what seeds can produce)
  for (const k of Object.keys(SKIN_TONE_WEIGHTS)) if (!skins.has(k)) misses.push(`pool-skin:${k}`);
  for (const k of Object.keys(HAIR_COLOR_WEIGHTS)) if (!hairs.has(k)) misses.push(`pool-hair:${k}`);
  for (const k of Object.keys(EYE_COLOR_WEIGHTS)) if (!eyes.has(k)) misses.push(`pool-eye:${k}`);

  // Job colorways + colorway list + civilian colorways
  for (const [job, cfg] of Object.entries(JOB_APPEARANCE)) if (!cloths.has(cfg.colorway)) misses.push(`colorway:${job}:${cfg.colorway}`);
  for (const [job, cfg] of Object.entries(EXTRA_SIGNATURES)) if (!cloths.has(cfg.colorway)) misses.push(`colorway:${job}:${cfg.colorway}`);
  for (const k of COLORWAY_KEYS) if (!cloths.has(k)) misses.push(`colorway-list:${k}`);
  for (const k of CIVILIAN_COLORWAYS) if (!cloths.has(k)) misses.push(`civ-colorway:${k}`);

  return {
    name: 'AV3 palette closure',
    status: ok(misses.length === 0),
    detail: misses.length ? misses.slice(0, 6).join(', ') : 'every option/pool/colorway hits a real palette key',
  };
}

// ---- AV4 — job garments ------------------------------------------------------
function av4(): ProbeResult {
  const misses: string[] = [];
  const all = new Set(ALL_GARMENTS);
  for (const [job, cfg] of Object.entries(JOB_APPEARANCE)) {
    if (cfg.signatureGarments.length < 2 || cfg.signatureGarments.length > 3) misses.push(`${job}: ${cfg.signatureGarments.length} garments`);
    for (const g of cfg.signatureGarments) {
      if (!all.has(g) || !GARMENT_FAMILY[g]) misses.push(`${job}:${g}`);
    }
  }
  for (const [job, cfg] of Object.entries(EXTRA_SIGNATURES)) {
    for (const g of cfg.signatureGarments) if (!GARMENT_FAMILY[g]) misses.push(`${job}:${g}`);
  }
  for (const g of CIVILIAN_GARMENTS) if (!GARMENT_FAMILY[g]) misses.push(`civilian:${g}`);
  return {
    name: 'AV4 job garments',
    status: ok(misses.length === 0),
    detail: misses.length ? misses.join(', ') : 'every signature garment is a real ClothingType with a family',
  };
}

// ---- AV5 — adapter totality ---------------------------------------------------
function av5(): ProbeResult {
  for (const seed of SEEDS) {
    const id = resolveIdentity(seed, { job: 'smuggler' });
    // walker adapter carries every field it claims to render
    const look = walkerAppearanceOf(id);
    const lookKeys: Array<keyof typeof look> = ['gender', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'headwear', 'clothing', 'clothingColor'];
    for (const k of lookKeys) {
      if (look[k] !== id[k as keyof AvatarIdentity]) {
        return { name: 'AV5 adapter totality', status: 'fail', detail: `walker dropped ${String(k)}` };
      }
    }
    if (JSON.stringify(look.accessories) !== JSON.stringify(id.accessories)) {
      return { name: 'AV5 adapter totality', status: 'fail', detail: 'walker dropped accessories' };
    }
    // portrait adapter echoes exactly
    const params = portraitParamsOf(id);
    const pKeys = ['gender', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'eyeColor', 'headwear', 'clothing', 'clothingColor'] as const;
    for (const k of pKeys) {
      if (params[k] !== id[k]) return { name: 'AV5 adapter totality', status: 'fail', detail: `portrait dropped ${k}` };
    }
    if (params.faceShape !== id.detail.faceShape) {
      return { name: 'AV5 adapter totality', status: 'fail', detail: 'portrait dropped faceShape' };
    }
    // full-identity round trip: re-resolving with the identity as overrides
    // reproduces it exactly (no re-roll)
    const echo = resolveIdentity(seed, { ...id });
    const idKeys: Array<keyof AvatarIdentity> = ['job', 'gender', 'skinTone', 'hairStyle', 'hairColor', 'facialHair', 'eyeColor', 'headwear', 'clothing', 'clothingColor'];
    for (const k of idKeys) {
      if (JSON.stringify(echo[k]) !== JSON.stringify(id[k])) {
        return { name: 'AV5 adapter totality', status: 'fail', detail: `echo re-rolled ${String(k)}` };
      }
    }
    if (JSON.stringify(echo.accessories) !== JSON.stringify(id.accessories)) {
      return { name: 'AV5 adapter totality', status: 'fail', detail: 'echo re-rolled accessories' };
    }
  }
  return { name: 'AV5 adapter totality', status: 'pass', detail: 'walker/portrait adapters + full-identity echo exact' };
}

// ---- AV6 — gear visuals --------------------------------------------------------
function av6(): ProbeResult {
  const misses: string[] = [];
  // equip → unequip round-trips across all three slots
  const base: ResolvedAvatar = resolveIdentity(4242, { job: 'pilot', accessories: [] });
  const dressed = applyGearVisual(base, {
    suit: { garment: 'armor', colorway: 'military_gray' },
    head: 'helmet',
    accessory: 'shades',
  });
  if (dressed.clothing !== 'armor' || dressed.clothingColor !== 'military_gray'
    || dressed.headwear !== 'helmet' || !dressed.accessories.includes('shades')) {
    misses.push('applyGearVisual did not apply');
  }
  const undressed = applyGearVisual(base, {});
  if (JSON.stringify(undressed) !== JSON.stringify(base)) misses.push('unequip did not round-trip');
  // player identities never carry seed-rolled accessories
  if (base.accessories.length !== 0) misses.push('player identity carried seed accessories');

  return {
    name: 'AV6 gear visuals',
    status: ok(misses.length === 0),
    detail: misses.length ? misses.slice(0, 5).join(', ') : 'equip/unequip round-trips; player accessories item-only',
  };
}

// ---- AV7 — walker frames -------------------------------------------------------
function av7(): ProbeResult {
  const gen = new AvatarWalkerGenerator();
  const familyGarment: Record<string, string> = {
    slim: 'tshirt', layered: 'jacket', suit: 'flightsuit', bulk: 'armor', drape: 'robe',
  };
  const hashes = new Map<string, string>();
  for (const [family, garment] of Object.entries(familyGarment)) {
    const look = walkerAppearanceOf(resolveIdentity(777, {
      gender: 'male', clothing: garment, clothingColor: 'neutral', headwear: 'none', accessories: [],
    }));
    const frames = gen.generateFrames(look);
    const combat = gen.generateCombatFrames(look);
    const all = [frames.idle, ...frames.walk, combat.guard, combat.jab, combat.stagger];
    let familyHash = '';
    for (const [i, canvas] of all.entries()) {
      const ctx = canvas.getContext('2d')!;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let opaque = 0;
      let h = 0;
      for (let p = 0; p < data.length; p += 4) {
        if (data[p + 3] > 0) {
          opaque++;
          h = (h * 31 + data[p] + data[p + 1] * 7 + data[p + 2] * 13) | 0;
        }
      }
      if (opaque < 40) {
        return { name: 'AV7 walker frames', status: 'fail', detail: `${family} pose ${i} nearly empty (${opaque}px)` };
      }
      familyHash += `${h.toString(16)}.`;
    }
    hashes.set(family, familyHash);
  }
  const unique = new Set(hashes.values());
  if (unique.size !== hashes.size) {
    return { name: 'AV7 walker frames', status: 'fail', detail: 'two families rendered identical pixel sets' };
  }
  return { name: 'AV7 walker frames', status: 'pass', detail: '5 families × 8 poses non-empty + pairwise distinct' };
}

// ---- AV9 — orthogonal idle views (front / back / top turnaround) -----------------
function av9(): ProbeResult {
  const gen = new AvatarWalkerGenerator();
  const look = walkerAppearanceOf(resolveIdentity(1337, {
    gender: 'female', clothing: 'flightsuit', clothingColor: 'military_blue',
    hairStyle: 'long', headwear: 'none', accessories: ['glasses'],
  }));
  const ortho = gen.generateOrthoFrames(look, 2);
  const views = ['side', 'front', 'back', 'top'] as const;
  const hashes: string[] = [];
  for (const v of views) {
    const canvas = ortho[v];
    if (canvas.width !== AvatarWalkerGenerator.FRAME_W || canvas.height !== AvatarWalkerGenerator.FRAME_H) {
      return { name: 'AV9 ortho views', status: 'fail', detail: `${v} wrong size ${canvas.width}×${canvas.height}` };
    }
    const ctx = canvas.getContext('2d')!;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let opaque = 0;
    let h = 0;
    for (let p = 0; p < data.length; p += 4) {
      if (data[p + 3] > 0) {
        opaque++;
        h = (h * 31 + data[p] + data[p + 1] * 7 + data[p + 2] * 13) | 0;
      }
    }
    if (opaque < 30) {
      return { name: 'AV9 ortho views', status: 'fail', detail: `${v} nearly empty (${opaque}px)` };
    }
    hashes.push(h.toString(16));
  }
  if (new Set(hashes).size !== hashes.length) {
    return { name: 'AV9 ortho views', status: 'fail', detail: 'two views rendered identical pixels' };
  }
  // Determinism: second generate matches first
  const again = gen.generateOrthoFrames(look, 2);
  for (const v of views) {
    const a = ortho[v].getContext('2d')!.getImageData(0, 0, ortho[v].width, ortho[v].height).data;
    const b = again[v].getContext('2d')!.getImageData(0, 0, again[v].width, again[v].height).data;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        return { name: 'AV9 ortho views', status: 'fail', detail: `${v} non-deterministic` };
      }
    }
  }
  return { name: 'AV9 ortho views', status: 'pass', detail: 'side/front/back/top idle non-empty, distinct, deterministic' };
}


// ---- AN1 — move frames (every pose × family × gender) ------------------
function hashCanvas(canvas: HTMLCanvasElement): { opaque: number; hash: number } {
  const ctx = canvas.getContext('2d')!;
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let opaque = 0, h = 0;
  for (let p = 0; p < data.length; p += 4) {
    if (data[p + 3] > 0) { opaque++; h = (h * 31 + data[p] + data[p + 1] * 7 + data[p + 2] * 13 + p) | 0; }
  }
  return { opaque, hash: h };
}

function an1(): ProbeResult {
  const gen = new AvatarWalkerGenerator();
  const familyGarment: Record<string, string> = {
    slim: 'tshirt', layered: 'jacket', suit: 'flightsuit', bulk: 'armor', drape: 'robe',
  };
  const genders = ['male', 'female', 'androgynous'];
  for (const [family, garment] of Object.entries(familyGarment)) {
    for (const gender of genders) {
      const look = walkerAppearanceOf(resolveIdentity(4242, {
        gender, clothing: garment, clothingColor: 'neutral', headwear: 'none', accessories: [],
      }));
      // base-frame extras (breathe/shift/settle/turn) — same
      // 24×28 / non-empty / deterministic contract as the move frames.
      const bf = gen.generateFrames(look);
      const extras: [string, HTMLCanvasElement | undefined][] = [
        ['idleBreathe0', bf.idleBreathe?.[0]], ['idleBreathe1', bf.idleBreathe?.[1]],
        ['settle', bf.settle], ['turnPivot', bf.turnPivot],
        ['climb0', bf.climb?.[0]], ['climb1', bf.climb?.[1]],
        // ambient poses (AM5 rides this).
        ['sit', bf.sit], ['sitBar', bf.sitBar], ['lean', bf.lean],
        ['sip0', bf.sip?.[0]], ['sip1', bf.sip?.[1]],
        ['chat0', bf.chat?.[0]], ['chat1', bf.chat?.[1]],
        // Avatar polish W1–W5 work / transition / limp / job kits.
        ['dig0', bf.dig?.[0]], ['dig1', bf.dig?.[1]],
        ['search0', bf.search?.[0]], ['work0', bf.work?.[0]],
        ['console0', bf.console?.[0]], ['inspect0', bf.inspect?.[0]],
        ['rest', bf.rest], ['board0', bf.board?.[0]], ['door0', bf.door?.[0]],
        ['limp0', bf.limpWalk?.[0]], ['wipe0', bf.wipe?.[0]],
        ['tinker0', bf.tinker?.[0]], ['sleep', bf.sleep], ['cheer0', bf.cheer?.[0]],
      ];
      for (const [name, c] of extras) {
        if (!c) return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} missing` };
        if (c.width !== 24 || c.height !== 28) return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} out of frame` };
        const h = hashCanvas(c);
        if (h.opaque < 24) return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} nearly empty (${h.opaque}px)` };
      }
      const m1 = gen.generateMoveFrames(look);
      const m2 = gen.generateMoveFrames(look);
      const flat = (m: ReturnType<typeof gen.generateMoveFrames>): [string, HTMLCanvasElement][] => [
        ['guard', m.guard], ['duck', m.duck], ['hit', m.hit],
        ['guardJolt', m.guardJolt], ['knockSkid', m.knockSkid], ['pivot', m.pivot],
        ...m.hitLow.map((c, i): [string, HTMLCanvasElement] => [`hitLow${i}`, c]),
        ...m.punch.map((c, i): [string, HTMLCanvasElement] => [`punch${i}`, c]),
        ...m.kick.map((c, i): [string, HTMLCanvasElement] => [`kick${i}`, c]),
        // strike variants (each phase's new arrays — else the
        // determinism/non-empty probe silently skips them).
        ...m.punchStraight.map((c, i): [string, HTMLCanvasElement] => [`punchStraight${i}`, c]),
        ...m.punchUpper.map((c, i): [string, HTMLCanvasElement] => [`punchUpper${i}`, c]),
        ...m.kickSweep.map((c, i): [string, HTMLCanvasElement] => [`kickSweep${i}`, c]),
        ...m.kickRound.map((c, i): [string, HTMLCanvasElement] => [`kickRound${i}`, c]),
        ...m.kickKnee.map((c, i): [string, HTMLCanvasElement] => [`kickKnee${i}`, c]),
        ...m.kickAxe.map((c, i): [string, HTMLCanvasElement] => [`kickAxe${i}`, c]),
        ...m.flinch.map((c, i): [string, HTMLCanvasElement] => [`flinch${i}`, c]),
        ...m.jump.map((c, i): [string, HTMLCanvasElement] => [`jump${i}`, c]),
        ...m.ko.map((c, i): [string, HTMLCanvasElement] => [`ko${i}`, c]),
        ...m.death.map((c, i): [string, HTMLCanvasElement] => [`death${i}`, c]),
        ...m.victory.map((c, i): [string, HTMLCanvasElement] => [`victory${i}`, c]),
        ...m.koSit.map((c, i): [string, HTMLCanvasElement] => [`koSit${i}`, c]),
        ...m.deathBack.map((c, i): [string, HTMLCanvasElement] => [`deathBack${i}`, c]),
        ...m.victoryAlt.map((c, i): [string, HTMLCanvasElement] => [`victoryAlt${i}`, c]),
        ...m.medkit.map((c, i): [string, HTMLCanvasElement] => [`medkit${i}`, c]),
        ...m.yieldPose.map((c, i): [string, HTMLCanvasElement] => [`yield${i}`, c]),
      ];
      const f1 = flat(m1), f2 = flat(m2);
      for (let i = 0; i < f1.length; i++) {
        const [name, c1] = f1[i];
        if (c1.width !== 24 || c1.height !== 28) {
          return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} out of frame (${c1.width}×${c1.height})` };
        }
        const a = hashCanvas(c1), b = hashCanvas(f2[i][1]);
        if (a.opaque < 24) return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} nearly empty (${a.opaque}px)` };
        if (a.hash !== b.hash) return { name: 'AN1 move frames', status: 'fail', detail: `${family}/${gender} ${name} non-deterministic` };
      }
    }
  }
  return { name: 'AN1 move frames', status: 'pass', detail: '5 families × 3 genders × 38 move frames non-empty, in-frame, deterministic' };
}

/** Run AV1–AV9 + AN1 (loads the portrait JSON first for AV3). */
export async function runAvatarSelfTests(): Promise<ProbeResult[]> {
  const results: ProbeResult[] = [];
  const probes: Array<() => ProbeResult> = [av1, av2, av3, av4, av5, av6, av7, av9, an1];
  for (const probe of probes) {
    try {
      results.push(probe());
    } catch (e) {
      results.push({ name: probe.name, status: 'fail', detail: `threw: ${e}` });
    }
  }
  return results;
}
