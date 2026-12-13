/**
 * AvatarWalkerGenerator — procedural walking pilot art.
 *
 * Produces plain <canvas> frames, like the other generators, so it
 * is unit-testable and can be consumed by any renderer.
 *
 * **Production runtime** uses the **side** view only: all locomotion / combat
 * frames face RIGHT; the runtime sprite flips horizontally for left.
 *
 * **Orthogonal idle views** (`generateOrthoFrames`) add front / back / top
 * idle turnarounds — same identity, garment family, gender build, and damage
 * vocabulary.
 *
 * The walker consumes a `WalkerLook`
 * from the canonical identity adapter (`walkerAppearanceOf`) — never a
 * hand-built appearance. It renders:
 * - garment SILHOUETTE FAMILIES (slim/layered/suit/bulk/drape) with ≤3px
 *   per-garment accents, across every pose (idle, walk×4, guard/jab/stagger)
 * - GENDER builds (male +1px shoulder / female −1px shoulder +1px hip +
 *   2px chest hint / androgynous neutral)
 * - the readable ACCESSORY subset (glasses/shades/visor/goggles/eyepatch/
 *   earring/mask/monocle/cigar/necklace/nose_ring)
 * - garment color through `getClothingPalette(clothingColor)` — the job
 *   hand-map is gone.
 * Head/body proportions, anchors and frame count for the SIDE sheet are
 * UNCHANGED — ortho views are additive.
 *
 * Colors resolve through the portrait palette system so the walker matches
 * the portrait exactly. When the palette JSON hasn't been injected yet the
 * synth fallbacks below keep generation from throwing.
 */

import {
  PortraitPalettesData,
  getSkinPalette,
  getHairPalette,
  getClothingPalette,
  lightenColor,
  darkenColor,
} from '../portrait/PortraitPalettes';
import { GARMENT_FAMILY, type GarmentFamily } from '../identity/identityPools';
import type { WalkerLook } from '../identity/AvatarIdentity';
import { dressWalkerCreed } from '../factions/factionDress';
import { avatarStats, started, spent } from '../core/perf';
import type { SkinPalette, HairPalette, ClothingPalette } from '../portrait/PortraitTypes';
import { FACE_DAMAGE, hasFaceMark, type FaceDamageMark } from '../damage/faceDamage';

// Clothing palette with a guaranteed (non-optional) outline, used internally.
interface ResolvedClothing {
  primary: string;
  secondary: string;
  accent: string;
  outline: string;
}

/** The walker's input IS the identity adapter's output. */
export type WalkerAppearance = WalkerLook;

/** Camera angle for idle turnarounds. `side` is the production walk sprite. */
export type WalkerOrthoView = 'side' | 'front' | 'back' | 'top';

/** Idle frames in each orthographic view (same identity / damage). */
export interface WalkerOrthoFrames {
  side: HTMLCanvasElement;
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  top: HTMLCanvasElement;
}

export interface WalkerFrames {
  idle: HTMLCanvasElement;
  walk: HTMLCanvasElement[]; // 4 frames, facing RIGHT
  /** idle breathe-loop frames [breathe (chest lift), shift
   *  (weight shift)]. Absent for plain walkers — the idle loop is then 1 frame. */
  idleBreathe?: HTMLCanvasElement[];
  /**
   * Front/back idle turnarounds (same identity as side idle), for a character
   * facing the camera or turned away (a glance, working at a wall).
   * Optional — missing frames keep the walker side-only.
   */
  idleFront?: HTMLCanvasElement;
  idleBack?: HTMLCanvasElement;
  /** the stop-settle frame played briefly on a halt. */
  settle?: HTMLCanvasElement;
  /** the 1-frame turn played on a facing flip while moving. */
  turnPivot?: HTMLCanvasElement;
  /** 2-frame climb (played during a floor-transport switch). */
  climb?: HTMLCanvasElement[];
  /** ambient life poses — held seats/lean + gesture loops. */
  sit?: HTMLCanvasElement;
  sitBar?: HTMLCanvasElement;
  lean?: HTMLCanvasElement;
  sip?: HTMLCanvasElement[]; // 2-frame gesture
  chat?: HTMLCanvasElement[]; // 2-frame gesture
  /** Avatar polish W1: work / activity channel language (pulsed or held). */
  dig?: HTMLCanvasElement[]; // 2: crouch-stroke
  search?: HTMLCanvasElement[]; // 2: rummage lean
  work?: HTMLCanvasElement[]; // 3: wrench / smother / repair
  console?: HTMLCanvasElement[]; // 2: hand on panel
  inspect?: HTMLCanvasElement[]; // 2: lean + look
  rest?: HTMLCanvasElement; // held bunk rest
  /** Avatar polish W3: body transition one-shots. */
  board?: HTMLCanvasElement[]; // 2: hatch crouch-step
  door?: HTMLCanvasElement[]; // 2: door push + step
  /** Avatar polish W4: injured walk cycle (used when damage ≥ 2). */
  limpWalk?: HTMLCanvasElement[]; // 4: reduced-stride limp
  /** Avatar polish W5: ambient job kits. */
  wipe?: HTMLCanvasElement[]; // 2: keeper counter wipe
  tinker?: HTMLCanvasElement[]; // 2: hands-at-mid tinker
  sleep?: HTMLCanvasElement; // held flophouse bunk
  cheer?: HTMLCanvasElement[]; // 2: ringside clap / cheer
}

/** brawl poses — ADDITIVE frames (walk/idle timing untouched). */
export interface WalkerCombatFrames {
  guard: HTMLCanvasElement; // fists up, slight crouch
  jab: HTMLCanvasElement; // lead arm extended, lunging stride
  stagger: HTMLCanvasElement; // rocked back, arms flailing
}

/** the full real-time move set — all procedural, per-appearance.
 *  Multi-frame sets index by move phase (startup/active/recover), so a game
 *  can sync them to its simulation; JUMP body-lift comes from runtime airY,
 *  so the JUMP frames only need the legs-tucked poses. */
export interface WalkerMoveFrames {
  guard: HTMLCanvasElement;
  // real windup → smear → CRUNCH → recover timelines.
  punch: HTMLCanvasElement[]; // 6: [chamber, coil, smear, contact, retract, settle]
  kick: HTMLCanvasElement[]; // 8: [chamber, lift, coil, smear, contact, retract, plant, settle]
  // presentation variants (same 6/8-frame skeleton + timing).
  punchStraight: HTMLCanvasElement[]; // 6: direct lead punch
  punchUpper: HTMLCanvasElement[]; // 6: uppercut
  kickSweep: HTMLCanvasElement[]; // 8: low ground sweep
  kickRound: HTMLCanvasElement[]; // 8: high roundhouse
  kickKnee: HTMLCanvasElement[]; // 8: close knee strike
  kickAxe: HTMLCanvasElement[]; // 8: axe/stomp
  jump: HTMLCanvasElement[]; // [crouch, tuck, land]
  duck: HTMLCanvasElement; // held drop
  hit: HTMLCanvasElement; // legacy single flinch (kept for static previews / stagger)
  // event-driven reaction overlays (host-armed).
  flinch: HTMLCanvasElement[]; // 2: [flinch_a (snap), flinch_b (recoil settle)]
  guardJolt: HTMLCanvasElement; // shield-arm shudder on a guarded blow
  knockSkid: HTMLCanvasElement; // lean-back skid (kick knockback, pairs w/ visual-x spring)
  pivot: HTMLCanvasElement; // 1-frame facing-flip turn
  // low-hit stagger (height-keyed vs the high 'hit'): a 3-frame
  // gut-fold pulse [deep fold, doubled-over a, doubled-over b] the host cycles.
  hitLow: HTMLCanvasElement[];
  ko: HTMLCanvasElement[]; // 4: [crumple, kneel, slump, prone]
  death: HTMLCanvasElement[]; // 6: [crumple, kneel, collapse, bounce, sprawl, prone]
  victory: HTMLCanvasElement[]; // 3: [pump A, pump B, pump C]
  // down/out + victory variants.
  koSit: HTMLCanvasElement[]; // 4: sit-back slump (last frame = seated render)
  deathBack: HTMLCanvasElement[]; // 6: backward launch (last 2 = face-up prone)
  victoryAlt: HTMLCanvasElement[]; // 3: both-arms-raised bounce
  /** Avatar polish W2: fight meta actions. */
  medkit: HTMLCanvasElement[]; // 3: reach belt → inject → settle
  yieldPose: HTMLCanvasElement[]; // 2: hands-up surrender (named yieldPose — `yield` is reserved-ish)
}

// A single pose in the walk cycle. Exported so AM4 can table-assert the mirror
// rule (directional strikes carry the negated-offset convention).
export interface Pose {
  bob: number;        // vertical body offset (negative = up). Large + = crouch/duck.
  /**
   * Extra head Y offset on top of `bob` (default 0). Idle breathe uses
   * `bob: -1, headBob: +1` so the torso/shoulders rise while the head stays
   * planted — the neck shortens 1px and the read is a chest rise, not a
   * floating head bob (the old full-body bob looked like nodding).
   */
  headBob?: number;
  frontLeg: number;   // foot X offset from hip (world +x = forward/right)
  backLeg: number;
  frontLegLift: number; // foot Y raise (positive = lifted off ground)
  backLegLift: number;
  frontArm: number;   // hand X offset (opposite phase to front leg)
  backArm: number;
  // raise a hand above the shoulder (punch reach, victory, flinch).
  frontArmLift?: number;
  backArmLift?: number;
}

// ============================================================================
// Colour resolution (palette system with synth fallback)
// ============================================================================

// Fallback base colours (only used before the palette JSON is injected).
const FALLBACK_SKIN_BASE: Record<string, string> = {
  pale: '#e8c8a8', fair: '#e0bd98', light: '#ddb890', medium: '#c89868',
  tan: '#b07a48', olive: '#a07850', brown: '#8a5a34', dark: '#8a5a34', deep: '#5e3a20',
};
const FALLBACK_HAIR_BASE: Record<string, string> = {
  black: '#2a2a2e', brown: '#685030', auburn: '#6a3820', blonde: '#c8a860',
  ginger: '#b05a28', gray: '#8a8a8a', white: '#d8d8d8', cyan: '#40b0c0',
  purple: '#7a4aa0', pink: '#c86aa0', red: '#a83828', blue: '#3a5aa0',
};
const FALLBACK_CLOTHING_BASE: Record<string, string> = {
  pirate_red: '#a03030', pirate_black: '#2c2c30', pirate_brown: '#6a4a2a',
  military_blue: '#35507a', military_gray: '#566070', civilian_brown: '#7a5a3a',
  civilian_blue: '#3a5a7a', civilian_green: '#3a6a40', miner_orange: '#b06a20',
  miner_yellow: '#b0902a', smuggler_dark: '#303038', hunter_leather: '#6a4a2a',
  neutral: '#585858',
};

// The non-suit families wear neutral dark PANTS — suits color the legs with the garment.
const PANTS = '#34343c';
const PANTS_OUTLINE = '#16161c';
const BOOT = '#1e1e26';

function synthSkin(base: string): SkinPalette {
  return {
    highlight: lightenColor(base, 0.22),
    base,
    shadow: darkenColor(base, 0.22),
    deep: darkenColor(base, 0.42),
    outline: darkenColor(base, 0.62),
  };
}
function synthHair(base: string): HairPalette {
  return {
    highlight: lightenColor(base, 0.28),
    base,
    shadow: darkenColor(base, 0.28),
    outline: darkenColor(base, 0.55),
  };
}
function synthClothing(primary: string): ResolvedClothing {
  return {
    primary,
    secondary: lightenColor(primary, 0.16),
    accent: lightenColor(primary, 0.34),
    outline: darkenColor(primary, 0.5),
  };
}

// Normalize a possibly-partial ClothingPalette into one with a guaranteed outline.
function normalizeClothing(p: ClothingPalette): ResolvedClothing {
  return {
    primary: p.primary,
    secondary: p.secondary,
    accent: p.accent,
    outline: p.outline ?? darkenColor(p.primary, 0.5),
  };
}

function resolveSkin(key: string): SkinPalette {
  if (PortraitPalettesData.isLoaded()) return getSkinPalette(key);
  return synthSkin(FALLBACK_SKIN_BASE[key] ?? FALLBACK_SKIN_BASE.medium);
}
function resolveHair(key: string): HairPalette {
  if (PortraitPalettesData.isLoaded()) return getHairPalette(key);
  return synthHair(FALLBACK_HAIR_BASE[key] ?? FALLBACK_HAIR_BASE.brown);
}
/** colorway-driven — `getClothingPalette(clothingColor)`, no job map. */
function resolveClothing(colorway: string): ResolvedClothing {
  if (PortraitPalettesData.isLoaded()) return normalizeClothing(getClothingPalette(colorway));
  return synthClothing(FALLBACK_CLOTHING_BASE[colorway] ?? FALLBACK_CLOTHING_BASE.neutral);
}

// Gender build deltas.
interface BodyBuild {
  shoulder: number; // extra px on the torso's top rows (+1 male, −1 female)
  hip: number;      // extra px on the torso's bottom rows (+1 female)
  chest: boolean;   // 2px chest hint (female)
}
function buildOf(gender: string): BodyBuild {
  if (gender === 'male') return { shoulder: 1, hip: 0, chest: false };
  if (gender === 'female') return { shoulder: -1, hip: 1, chest: true };
  return { shoulder: 0, hip: 0, chest: false };
}

// ============================================================================
// Generator
// ============================================================================

/** Exact gold of the left-ear stud (`accessories()` earring pixel). */
const EARRING_GOLD = { r: 0xe8, g: 0xc8, b: 0x60 };

/** True when a right-facing frame has the left-ear stud baked in. */
export function walkerFrameHasEarring(src: HTMLCanvasElement): boolean {
  const ctx = src.getContext('2d');
  if (!ctx) return false;
  const { data } = ctx.getImageData(8, 6, 3, 8);
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === EARRING_GOLD.r && data[i + 1] === EARRING_GOLD.g && data[i + 2] === EARRING_GOLD.b) {
      return true;
    }
  }
  return false;
}

/**
 * Horizontal flip that keeps a left-ear stud on the LEFT of the sprite.
 * flipX of a baked stud would put it on the face (the other ear). We flip
 * the body, then swap the stud back to x=9 so walking left doesn't pierce
 * both ears.
 */
export function flipWalkerKeepEarringLeft(src: HTMLCanvasElement): HTMLCanvasElement {
  const W = src.width;
  const H = src.height;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const fromX = W - 1 - 9; // 14 on a 24px frame — where the flipped stud landed
  const toX = 9;
  const isGold = (idx: number) =>
    d[idx] === EARRING_GOLD.r && d[idx + 1] === EARRING_GOLD.g && d[idx + 2] === EARRING_GOLD.b;
  for (let y = 0; y < H; y++) {
    const fi = (y * W + fromX) * 4;
    if (!isGold(fi)) continue;
    const ti = (y * W + toX) * 4;
    for (let c = 0; c < 4; c++) {
      const tmp = d[ti + c];
      d[ti + c] = d[fi + c];
      d[fi + c] = tmp;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

/** Frames in the smooth stride (generateStride). */
export const STRIDE_FRAMES = 8;

/**
 * The smooth stride's poses from a walk cycle's keys (from Scrapship's walk):
 * each key, then the pose half way to the next, in whole pixels, so legs and arms swing through twice as many
 * frames. With the four walk keys a foot is down on frames 0 and 4.
 */
export function smoothWalkPoses(keys: readonly Pose[]): Pose[] {
  const out: Pose[] = [];
  keys.forEach((p, i) => {
    const q = keys[(i + 1) % keys.length]!;
    const m = {} as Record<string, number>;
    const pr = p as unknown as Record<string, number | undefined>, qr = q as unknown as Record<string, number | undefined>;
    for (const k of Object.keys(p)) m[k] = Math.round(((pr[k] || 0) + (qr[k] || 0)) / 2 + (p.bob < q.bob ? -0.01 : 0.01));
    out.push(p, m as unknown as Pose);
  });
  return out;
}

/**
 * The sea hats, drawn on the 24 x 28 body as the hat nearest in shape: at this size a bicorne and a cocked hat read
 * as a tricorn, a ship's cap as a cap, a kerchief as a bandana. The colour still comes from the person.
 */
const WALKER_HAT: Record<string, string> = { bicorne: 'tricorn', admiral_hat: 'tricorn', captain_cap: 'cap', kerchief: 'bandana' };
function walkerFit(a: WalkerAppearance): WalkerAppearance {
  const hat = Object.prototype.hasOwnProperty.call(WALKER_HAT, a.headwear) ? WALKER_HAT[a.headwear] : undefined;
  return hat ? { ...a, headwear: hat } : a;
}

export class AvatarWalkerGenerator {
  static readonly FRAME_W = 24;
  static readonly FRAME_H = 28;

  // Body anchors (in frame pixels). Facing right; head slightly right of center.
  private static readonly HIP_X = 11;
  private static readonly HIP_Y = 20;
  private static readonly FOOT_Y = 27;
  private static readonly SHOULDER_Y = 13;

  // Walk cycle: contact, passing, contact, passing.
  private static readonly WALK_POSES: Pose[] = [
    { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 1, frontArm: -2, backArm: 2 },
    { bob: -1, frontLeg: 0, backLeg: 0, frontLegLift: 1, backLegLift: 0, frontArm: 0, backArm: 0 },
    { bob: 0, frontLeg: -3, backLeg: 3, frontLegLift: 1, backLegLift: 0, frontArm: 2, backArm: -2 },
    { bob: -1, frontLeg: 0, backLeg: 0, frontLegLift: 0, backLegLift: 1, frontArm: 0, backArm: 0 },
  ];
  private static readonly IDLE_POSE: Pose = {
    bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0,
  };

  // locomotion-weight poses (base frames, non-directional so no
  // mirror negation): a chest-rise breathe (torso up, head planted via headBob),
  // an occasional weight shift, the stop-settle on halt, and a turn played on a
  // facing flip while moving.
  //
  // Breathe: shoulders/chest lift 1px while the head stays put (headBob cancels
  // bob on head layers). Feet already ignore bob, so the silhouette reads as an
  // inhale — not the old "whole upper body including head pops 1px" nod.
  private static readonly IDLE_BREATHE_POSE: Pose = {
    bob: -1, headBob: 1,
    frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0,
    frontArm: 0, backArm: 0,
  };
  // Soft weight shift: one foot eases off the ground, arms counter-balance.
  // No vertical bob — keeps the head steady between breathe pulses.
  private static readonly IDLE_SHIFT_POSE: Pose = {
    bob: 0, frontLeg: 2, backLeg: -1, frontLegLift: 0, backLegLift: 1, frontArm: 1, backArm: -1,
  };
  // bob 0: height-matched to the walk contact frames + idle rest, so a halt
  // never dips the silhouette (the settle reads in the arms/legs only).
  private static readonly STOP_SETTLE_POSE: Pose = {
    bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: 0,
  };
  private static readonly TURN_PIVOT_POSE: Pose = {
    bob: 1, frontLeg: 0, backLeg: 0, frontLegLift: 1, backLegLift: 0, frontArm: 0, backArm: 0,
  };
  // alternating climb steps (a floor-transport switch). Both
  // legs+arms reach in turn — non-directional, so no mirror negation needed.
  private static readonly CLIMB_A_POSE: Pose = {
    bob: -1, frontLeg: 1, backLeg: -2, frontLegLift: 3, backLegLift: 0, frontArm: 1, backArm: -2, frontArmLift: 3,
  };
  private static readonly CLIMB_B_POSE: Pose = {
    bob: -2, frontLeg: -2, backLeg: 1, frontLegLift: 0, backLegLift: 3, frontArm: -2, backArm: 1, backArmLift: 3,
  };
  // ambient life poses (a place reads as inhabited). Sip/chat
  // reach the FRONT hand forward (toward the mouth / out) — negated like a strike.
  // sit / sitBar / rest / sleep are dedicated painters (renderAmbientSeat /
  // renderSleeping) — standing-limb high-bob crouches hid the legs.
  private static readonly LEAN_POSE: Pose = {
    bob: 1, frontLeg: 3, backLeg: -4, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: 3, backArmLift: 1,
  };
  private static readonly SIP_A_POSE: Pose = {
    bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: 0, frontArmLift: 5,
  };
  private static readonly SIP_B_POSE: Pose = {
    bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: 0, frontArmLift: 2,
  };
  private static readonly CHAT_A_POSE: Pose = {
    bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -4, backArm: 1, frontArmLift: 2,
  };
  private static readonly CHAT_B_POSE: Pose = {
    bob: -1, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: 2, frontArmLift: 3,
  };

  // ── Avatar polish W1–W5: work / transition / limp / job ambient ──────────
  // Directional reaches use NEGATED frontArm (mirror rule — forward = neg).
  private static readonly DIG_A_POSE: Pose = {
    bob: 4, frontLeg: 3, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: 1, frontArmLift: -3,
  };
  private static readonly DIG_B_POSE: Pose = {
    bob: 5, frontLeg: 3, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -4, backArm: 2, frontArmLift: -4,
  };
  private static readonly SEARCH_A_POSE: Pose = {
    bob: 2, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -5, backArm: 1, frontArmLift: 1,
  };
  private static readonly SEARCH_B_POSE: Pose = {
    bob: 3, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: 0, frontArmLift: -1,
  };
  private static readonly WORK_A_POSE: Pose = {
    bob: 2, frontLeg: 2, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 4, backArm: -1, frontArmLift: 3, backArmLift: 1,
  };
  private static readonly WORK_B_POSE: Pose = {
    bob: 1, frontLeg: 2, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -6, backArm: 2, frontArmLift: 2,
  };
  private static readonly WORK_C_POSE: Pose = {
    bob: 2, frontLeg: 2, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 2, backArm: 0, frontArmLift: 2,
  };
  private static readonly CONSOLE_A_POSE: Pose = {
    bob: 1, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -4, backArm: -1, frontArmLift: 1,
  };
  private static readonly CONSOLE_B_POSE: Pose = {
    bob: 1, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -5, backArm: 0, frontArmLift: 2,
  };
  private static readonly INSPECT_A_POSE: Pose = {
    bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: 1, frontArmLift: 4,
  };
  private static readonly INSPECT_B_POSE: Pose = {
    bob: 2, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: 1, frontArmLift: 3,
  };
  // rest → renderAmbientSeat('rest'); sleep → renderSleeping
  private static readonly BOARD_A_POSE: Pose = {
    bob: 3, frontLeg: -2, backLeg: 2, frontLegLift: 2, backLegLift: 0, frontArm: -2, backArm: 1, frontArmLift: 1,
  };
  private static readonly BOARD_B_POSE: Pose = {
    bob: 4, frontLeg: -3, backLeg: 1, frontLegLift: 1, backLegLift: 0, frontArm: -1, backArm: 0,
  };
  private static readonly DOOR_A_POSE: Pose = {
    bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -5, backArm: 0, frontArmLift: 2,
  };
  private static readonly DOOR_B_POSE: Pose = {
    bob: 0, frontLeg: -2, backLeg: 2, frontLegLift: 1, backLegLift: 0, frontArm: -3, backArm: 1, frontArmLift: 1,
  };
  // Limp: shorter stride, one foot favors lift, slight body lean (bob +1).
  private static readonly LIMP_WALK: Pose[] = [
    { bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 2, frontArm: -1, backArm: 1 },
    { bob: 0, frontLeg: 0, backLeg: 0, frontLegLift: 0, backLegLift: 1, frontArm: 0, backArm: 0 },
    { bob: 1, frontLeg: -1, backLeg: 2, frontLegLift: 1, backLegLift: 0, frontArm: 1, backArm: -1 },
    { bob: 0, frontLeg: 0, backLeg: 0, frontLegLift: 0, backLegLift: 1, frontArm: 0, backArm: 0 },
  ];
  private static readonly WIPE_A_POSE: Pose = {
    bob: 1, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -5, backArm: 2, frontArmLift: 2,
  };
  private static readonly WIPE_B_POSE: Pose = {
    bob: 1, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: 3, frontArmLift: 2, backArmLift: 1,
  };
  private static readonly TINKER_A_POSE: Pose = {
    bob: 2, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: -2, frontArmLift: 1, backArmLift: 1,
  };
  private static readonly TINKER_B_POSE: Pose = {
    bob: 2, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: -3, frontArmLift: 2, backArmLift: 0,
  };
  private static readonly CHEER_A_POSE: Pose = {
    bob: -1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 1, backArm: -1, frontArmLift: 6, backArmLift: 5,
  };
  private static readonly CHEER_B_POSE: Pose = {
    bob: 0, frontLeg: 2, backLeg: -2, frontLegLift: 1, backLegLift: 0, frontArm: 2, backArm: -2, frontArmLift: 7, backArmLift: 6,
  };

  // combat poses — ADDITIVE to the pose table (WALK_POSES and
  // IDLE_POSE untouched, so existing idle/walk animation timing is undisturbed).
  private static readonly COMBAT_POSES: Record<'guard' | 'jab' | 'stagger', Pose> = {
    guard: { bob: 1, frontLeg: 2, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: -2 },
    jab: { bob: 0, frontLeg: -4, backLeg: 4, frontLegLift: 0, backLegLift: 1, frontArm: -6, backArm: 2 },
    stagger: { bob: 1, frontLeg: -3, backLeg: 3, frontLegLift: 1, backLegLift: 0, frontArm: 4, backArm: 4 },
  };

  // the real-time move poses (offsets only —
  // every garment family, gender build and palette renders untouched, AN1).
  //
  // MIRROR RULE (WALKER_FACING_OVERHAUL, AM4): every DIRECTIONAL strike frame
  // NEGATES its horizontal offsets vs a naive forward=+x authoring, so the strike
  // renders toward the FACING side under the body-limb mirror. A forward reach =
  // NEGATIVE frontArm/frontLeg; a wind-up (pulling BACK) = POSITIVE. Walk/idle
  // keep their liked look — only these directional entries flip.
  // Public so AM4 can table-assert the mirror rule (below) without duplicating
  // the offsets; it stays a compile-time-frozen constant table.
  static readonly MOVE_POSES: Record<string, Pose> = {
    // ── PUNCH (6 frames): chamber → coil (windup) → smear → contact (active,
    //    the CRUNCH) → retract → settle (recover). The FEET STAY PLANTED in a
    //    boxing stance (lead foot forward frontLeg +3 / rear foot back backLeg
    //    -3) across the whole strike — the punch is ARM-driven with a small
    //    weight-shift (bob), NOT a stride (user feedback: legs must not walk).
    //    Only the arm's horizontal offset is negated (forward = neg). ──
    punch_chamber: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 5, backArm: -3, frontArmLift: 2 },
    punch_coil: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 7, backArm: -2, frontArmLift: 2 },
    punch_smear: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -8, backArm: 3, frontArmLift: 3 },
    punch_contact: { bob: -1, frontLeg: 3, backLeg: -4, frontLegLift: 0, backLegLift: 0, frontArm: -12, backArm: 3, frontArmLift: 3 },
    punch_retract: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: 0, frontArmLift: 2 },
    punch_settle: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -2, frontArmLift: 2 },
    // ── punch variants (6 frames each, same planted boxing stance
    //    + PUNCH_SEQ timing as the wide swing; only the arm path differs). ──
    // punchStraight — the direct lead: fist chambered at the cheek (elbow high),
    // then a tight straight snap on a HIGHER line than the wide swing (contact
    // frontArm −13 / lift 5), no big horizontal wind-up. Forward = negative.
    punchStraight_chamber: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: -2, frontArmLift: 4 },
    punchStraight_coil: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 4, backArm: -1, frontArmLift: 4 },
    punchStraight_smear: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -9, backArm: 2, frontArmLift: 4 },
    punchStraight_contact: { bob: 0, frontLeg: 3, backLeg: -4, frontLegLift: 0, backLegLift: 0, frontArm: -13, backArm: 2, frontArmLift: 5 },
    punchStraight_retract: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -4, backArm: 0, frontArmLift: 4 },
    punchStraight_settle: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 1, backArm: -1, frontArmLift: 3 },
    // punchUpper — the uppercut: crouch-coil with the fist dropped LOW (negative
    // lift), then a rising under-arc that ends with the body RISEN (contact bob
    // −2) and the fist HIGH (lift 7 → 8). The vertical read is the finisher tell.
    punchUpper_chamber: { bob: 3, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 4, backArm: -2, frontArmLift: -2 },
    punchUpper_coil: { bob: 4, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 5, backArm: -2, frontArmLift: -2 },
    punchUpper_smear: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -6, backArm: 1, frontArmLift: 2 },
    punchUpper_contact: { bob: -2, frontLeg: 3, backLeg: -4, frontLegLift: 0, backLegLift: 0, frontArm: -7, backArm: 2, frontArmLift: 8 },
    punchUpper_follow: { bob: -2, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -4, backArm: 1, frontArmLift: 10 },
    punchUpper_settle: { bob: 1, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: -1, frontArmLift: 3 },
    // ── KICK (8 frames): chamber → lift → coil (windup) → smear → contact
    //    (active) → retract → plant → settle (recover). Forward = negated. ──
    kick_chamber: { bob: 1, frontLeg: -1, backLeg: 3, frontLegLift: 3, backLegLift: 0, frontArm: 2, backArm: 2 },
    kick_lift: { bob: 1, frontLeg: -3, backLeg: 3, frontLegLift: 5, backLegLift: 0, frontArm: 3, backArm: 3 },
    kick_coil: { bob: 0, frontLeg: -4, backLeg: 4, frontLegLift: 6, backLegLift: 0, frontArm: 3, backArm: 4, backArmLift: 1 },
    kick_smear: { bob: 0, frontLeg: -8, backLeg: 4, frontLegLift: 5, backLegLift: 0, frontArm: 4, backArm: 4 },
    kick_contact: { bob: 0, frontLeg: -10, backLeg: 4, frontLegLift: 5, backLegLift: 0, frontArm: 4, backArm: 5, backArmLift: 1 },
    kick_retract: { bob: 0, frontLeg: -5, backLeg: 3, frontLegLift: 3, backLegLift: 0, frontArm: 2, backArm: 2 },
    kick_plant: { bob: 1, frontLeg: -3, backLeg: 2, frontLegLift: 1, backLegLift: 0, frontArm: 1, backArm: 1 },
    kick_settle: { bob: 1, frontLeg: -2, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0 },
    // ── kick variants (8 frames each, same KICK_SEQ timing; only
    //    the leg arc + body drop differ). Forward = negative frontLeg. ──
    // kickSweep — low ground sweep (not a slide-punch with a leg).
    //    Story: drop weight → load the kicking foot BACK → whip it through a
    //    low arc that skims the floor → longest reach at contact → recover.
    //    Plant leg digs in (backLeg high); arms counterbalance the whip
    //    (both go "back"/up under the mirror rule as the foot goes forward).
    //    Foot height stays LOW (lift ≤2) so it never reads as a mid kick.
    kickSweep_chamber: {
      // Drop + open stance; kick foot still under the hip, slight heel lift.
      bob: 2, frontLeg: 1, backLeg: 3, frontLegLift: 1, backLegLift: 0,
      frontArm: 2, backArm: 2, frontArmLift: 1, backArmLift: 1,
    },
    kickSweep_lift: {
      // Deeper crouch; plant leg loads, kick foot picks up for the load-back.
      bob: 3, frontLeg: 2, backLeg: 4, frontLegLift: 2, backLegLift: 0,
      frontArm: 3, backArm: 3, frontArmLift: 2, backArmLift: 1,
    },
    kickSweep_coil: {
      // Deepest crouch + wind-up: kick foot BACK (positive = rear under mirror)
      // with a bent knee (lift 2). Arms cock high for the whip.
      bob: 5, frontLeg: 3, backLeg: 5, frontLegLift: 2, backLegLift: 0,
      frontArm: 5, backArm: 4, frontArmLift: 3, backArmLift: 2,
    },
    kickSweep_smear: {
      // Explosive low arc — foot races past the plant leg, skimming (lift 1).
      bob: 4, frontLeg: -7, backLeg: 5, frontLegLift: 1, backLegLift: 0,
      frontArm: 5, backArm: 5, frontArmLift: 3, backArmLift: 2,
    },
    kickSweep_contact: {
      // Peak reach (−11 = hip→frame-edge under the limb mirror), foot on the
      // floor. Body still low; arms flung back/up so the silhouette reads sweep.
      bob: 4, frontLeg: -11, backLeg: 5, frontLegLift: 0, backLegLift: 0,
      frontArm: 6, backArm: 6, frontArmLift: 4, backArmLift: 3,
    },
    kickSweep_retract: {
      // Snap the foot back along the same low line; start rising.
      bob: 3, frontLeg: -5, backLeg: 4, frontLegLift: 1, backLegLift: 0,
      frontArm: 3, backArm: 3, frontArmLift: 2, backArmLift: 1,
    },
    kickSweep_plant: {
      // Weight returns to both feet; arms settle.
      bob: 2, frontLeg: -2, backLeg: 3, frontLegLift: 0, backLegLift: 0,
      frontArm: 1, backArm: 1, frontArmLift: 1,
    },
    kickSweep_settle: {
      bob: 1, frontLeg: -1, backLeg: 2, frontLegLift: 0, backLegLift: 0,
      frontArm: 0, backArm: 0,
    },
    // kickRound — a HIGH roundhouse: knee chambered high (lift 6) then a wide arc
    // to a HIGH contact (foot lift 8, well above the base push kick), tall stance.
    kickRound_chamber: { bob: 0, frontLeg: -2, backLeg: 3, frontLegLift: 6, backLegLift: 0, frontArm: 3, backArm: 3, backArmLift: 1 },
    kickRound_lift: { bob: -1, frontLeg: -3, backLeg: 3, frontLegLift: 7, backLegLift: 0, frontArm: 3, backArm: 4, backArmLift: 1 },
    kickRound_coil: { bob: -1, frontLeg: -4, backLeg: 4, frontLegLift: 7, backLegLift: 0, frontArm: 4, backArm: 4, backArmLift: 2 },
    kickRound_smear: { bob: -1, frontLeg: -7, backLeg: 4, frontLegLift: 8, backLegLift: 0, frontArm: 5, backArm: 5, backArmLift: 2 },
    kickRound_contact: { bob: -1, frontLeg: -9, backLeg: 4, frontLegLift: 8, backLegLift: 0, frontArm: 5, backArm: 6, backArmLift: 2 },
    kickRound_retract: { bob: 0, frontLeg: -6, backLeg: 3, frontLegLift: 5, backLegLift: 0, frontArm: 3, backArm: 3, backArmLift: 1 },
    kickRound_plant: { bob: 1, frontLeg: -3, backLeg: 2, frontLegLift: 2, backLegLift: 0, frontArm: 1, backArm: 1 },
    kickRound_settle: { bob: 1, frontLeg: -2, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0 },
    // kickKnee — a close knee: the leg stays SHORT (frontLeg −5, not extended) but
    // the knee drives HIGH (lift 7) while both arms reach FORWARD-DOWN (negative
    // arm + negative lift) pulling the foe onto it. Compact/brutal at short range.
    kickKnee_chamber: { bob: 0, frontLeg: -2, backLeg: 2, frontLegLift: 2, backLegLift: 0, frontArm: -1, backArm: 1 },
    kickKnee_lift: { bob: -1, frontLeg: -3, backLeg: 2, frontLegLift: 4, backLegLift: 0, frontArm: -2, backArm: 0, frontArmLift: -1 },
    kickKnee_coil: { bob: -1, frontLeg: -4, backLeg: 2, frontLegLift: 6, backLegLift: 0, frontArm: -3, backArm: 0, frontArmLift: -1 },
    kickKnee_smear: { bob: -1, frontLeg: -5, backLeg: 2, frontLegLift: 7, backLegLift: 0, frontArm: -4, backArm: 1, frontArmLift: -2 },
    kickKnee_contact: { bob: -1, frontLeg: -5, backLeg: 2, frontLegLift: 7, backLegLift: 0, frontArm: -5, backArm: 1, frontArmLift: -2 },
    kickKnee_retract: { bob: 0, frontLeg: -3, backLeg: 2, frontLegLift: 3, backLegLift: 0, frontArm: -2, backArm: 1 },
    kickKnee_plant: { bob: 1, frontLeg: -2, backLeg: 2, frontLegLift: 1, backLegLift: 0, frontArm: -1, backArm: 0 },
    kickKnee_settle: { bob: 1, frontLeg: -2, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0 },
    // kickAxe — an axe/stomp: the leg RAISES very high (coil lift 9) then CHOPS
    // DOWN to a low-forward contact (lift 1, bob +1 as the weight drops), heavy plant.
    kickAxe_chamber: { bob: 0, frontLeg: -1, backLeg: 3, frontLegLift: 4, backLegLift: 0, frontArm: 2, backArm: 2 },
    kickAxe_lift: { bob: -1, frontLeg: -2, backLeg: 3, frontLegLift: 7, backLegLift: 0, frontArm: 3, backArm: 3, backArmLift: 1 },
    kickAxe_coil: { bob: -2, frontLeg: -3, backLeg: 4, frontLegLift: 9, backLegLift: 0, frontArm: 4, backArm: 4, backArmLift: 2 },
    kickAxe_smear: { bob: 0, frontLeg: -6, backLeg: 4, frontLegLift: 5, backLegLift: 0, frontArm: 3, backArm: 4, backArmLift: 1 },
    kickAxe_contact: { bob: 1, frontLeg: -8, backLeg: 4, frontLegLift: 1, backLegLift: 0, frontArm: 3, backArm: 3 },
    kickAxe_retract: { bob: 1, frontLeg: -5, backLeg: 3, frontLegLift: 1, backLegLift: 0, frontArm: 2, backArm: 2 },
    kickAxe_plant: { bob: 2, frontLeg: -3, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 1, backArm: 1 },
    kickAxe_settle: { bob: 1, frontLeg: -2, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0 },
    // JUMP: crouch (deep bob) → tuck (legs pulled up) → land (absorb). airY lifts.
    jump_crouch: { bob: 3, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: -2 },
    jump_tuck: { bob: -1, frontLeg: 2, backLeg: -1, frontLegLift: 4, backLegLift: 4, frontArm: 1, backArm: 1, frontArmLift: 1 },
    jump_land: { bob: 2, frontLeg: 3, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -1 },
    // DUCK (held): whole upper body drops toward the hips, legs bend.
    duck: { bob: 5, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -1 },
    // HIT flinch (legacy single — kept for stagger + static previews).
    hit: { bob: 1, frontLeg: -2, backLeg: 3, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: 3, frontArmLift: 2, backArmLift: 2 },
    // ── Reaction overlays (host-armed on hit/guard/knockback). Rocked
    //    BACKWARD = away from the facing = POSITIVE limbs (opposite of a strike). ──
    flinch_a: { bob: 1, frontLeg: -2, backLeg: 3, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: 3, frontArmLift: 2, backArmLift: 1 },
    flinch_b: { bob: 0, frontLeg: -1, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: 2, backArm: 2, frontArmLift: 1 },
    guard_jolt: { bob: 1, frontLeg: 1, backLeg: -3, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -1, frontArmLift: 1 },
    knock_skid: { bob: 1, frontLeg: -4, backLeg: 5, frontLegLift: 1, backLegLift: 0, frontArm: 4, backArm: 4, frontArmLift: 1 },
    pivot: { bob: 1, frontLeg: 0, backLeg: 0, frontLegLift: 1, backLegLift: 1, frontArm: 1, backArm: -1 },
    // ── low-hit reactions (a gut blow FOLDS you over, vs the
    //    high head-snap `hit`/`flinch`). Body doubles over (bob +), arms clutch the
    //    belly (small forward-negative + negative lift = hands pulled DOWN), legs
    //    rock back (positive). ──
    // hitLow — the LOW STAGGER's first frame (analog of the high `hit`); the host
    // cycles [hitLow, flinch_gut_a, flinch_gut_b] as a gut-fold pulse.
    hitLow: { bob: 4, frontLeg: 1, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: -2, backArm: -2, frontArmLift: -3, backArmLift: -2 },
    // flinch_gut_a/b — the pulse continuation (doubled-over, then easing up).
    flinch_gut_a: { bob: 4, frontLeg: 1, backLeg: 3, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -1, frontArmLift: -3, backArmLift: -2 },
    flinch_gut_b: { bob: 3, frontLeg: 1, backLeg: 2, frontLegLift: 0, backLegLift: 0, frontArm: -1, backArm: -1, frontArmLift: -2, backArmLift: -1 },
    // KO / DEATH crumple stages (standing → kneeling; the final frame is prone).
    crumple: { bob: 4, frontLeg: -1, backLeg: 2, frontLegLift: 0, backLegLift: 1, frontArm: 2, backArm: 3 },
    kneel: { bob: 7, frontLeg: 0, backLeg: 1, frontLegLift: 0, backLegLift: 3, frontArm: 1, backArm: 2 },
    slump: { bob: 9, frontLeg: 0, backLeg: 1, frontLegLift: 0, backLegLift: 4, frontArm: 0, backArm: 1 },
    collapse: { bob: 9, frontLeg: 1, backLeg: 0, frontLegLift: 1, backLegLift: 4, frontArm: 0, backArm: 1 },
    death_bounce: { bob: 8, frontLeg: 2, backLeg: -1, frontLegLift: 2, backLegLift: 2, frontArm: 3, backArm: 3, frontArmLift: 1 },
    // VICTORY: fist-pump loop (three frames).
    victory_a: { bob: -1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: -1, frontArmLift: 6, backArmLift: 5 },
    victory_b: { bob: 0, frontLeg: 3, backLeg: -3, frontLegLift: 1, backLegLift: 0, frontArm: 1, backArm: -2, frontArmLift: 7, backArmLift: 4 },
    victory_c: { bob: -1, frontLeg: 2, backLeg: -2, frontLegLift: 1, backLegLift: 0, frontArm: -1, backArm: 0, frontArmLift: 8, backArmLift: 3 },
    // ── down/out + victory variants ──
    // koSit — a sit-back slump: stagger back → sag → butt-down sit; the FINAL
    // frame is a seated render (see generateMoveFrames), not the prone.
    koSit_stagger: { bob: 2, frontLeg: 1, backLeg: 3, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: 3, frontArmLift: 1, backArmLift: 1 },
    koSit_sag: { bob: 5, frontLeg: 2, backLeg: 2, frontLegLift: 1, backLegLift: 1, frontArm: 2, backArm: 2 },
    koSit_sit: { bob: 9, frontLeg: 4, backLeg: 3, frontLegLift: 2, backLegLift: 2, frontArm: 1, backArm: 1 },
    // deathBack — launched BACKWARD: rock back → off-balance lean → airborne sprawl
    // → back-first bounce (arms flung up = POSITIVE, high lifts). The last 2 frames
    // are a face-UP prone render (renderProne dir='back').
    deathBack_rock: { bob: 0, frontLeg: -2, backLeg: 3, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: 3, frontArmLift: 3, backArmLift: 3 },
    deathBack_lean: { bob: -1, frontLeg: -3, backLeg: 4, frontLegLift: 1, backLegLift: 0, frontArm: 4, backArm: 4, frontArmLift: 5, backArmLift: 5 },
    deathBack_air: { bob: -2, frontLeg: -1, backLeg: 2, frontLegLift: 3, backLegLift: 3, frontArm: 5, backArm: 5, frontArmLift: 6, backArmLift: 6 },
    deathBack_bounce: { bob: 4, frontLeg: 3, backLeg: -1, frontLegLift: 2, backLegLift: 2, frontArm: 4, backArm: 4, frontArmLift: 4, backArmLift: 4 },
    // victoryAlt — BOTH arms raised high in a bounce loop (alternating bob),
    // distinct from the one-arm fist-pump.
    victoryAlt_a: { bob: -1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 1, backArm: -1, frontArmLift: 8, backArmLift: 8 },
    victoryAlt_b: { bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 2, backArm: -2, frontArmLift: 9, backArmLift: 7 },
    victoryAlt_c: { bob: -1, frontLeg: 2, backLeg: -2, frontLegLift: 1, backLegLift: 0, frontArm: 1, backArm: -1, frontArmLift: 8, backArmLift: 9 },
    // ── Avatar polish W2: medkit (reach hip → inject → settle) + yield hands-up.
    //    Non-strike, but arm-forward uses negated offsets. ──
    medkit_reach: { bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 2, backArm: -1, frontArmLift: -2 },
    medkit_inject: { bob: 1, frontLeg: 2, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: -3, backArm: 1, frontArmLift: 1, backArmLift: 1 },
    medkit_settle: { bob: 0, frontLeg: 1, backLeg: -1, frontLegLift: 0, backLegLift: 0, frontArm: 0, backArm: 0 },
    yield_a: { bob: 0, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 2, backArm: -2, frontArmLift: 6, backArmLift: 6 },
    yield_b: { bob: 1, frontLeg: 1, backLeg: -2, frontLegLift: 0, backLegLift: 0, frontArm: 3, backArm: -1, frontArmLift: 7, backArmLift: 5 },
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_seed?: number) {
    // Seed intentionally ignored — the identity carries ALL variation.
  }

  /** The walk cycle's four key poses (contact, passing, contact, passing). */
  static get walkKeys(): Pose[] { return AvatarWalkerGenerator.WALK_POSES.map((p) => ({ ...p })); }

  /**
   * The smooth stride: STRIDE_FRAMES side views facing right (the walk keys and the frames between them), a foot
   * down on frames 0 and STRIDE_FRAMES / 2. generateFrames().walk stays the four keys.
   */
  generateStride(a: WalkerAppearance, damage = 0): HTMLCanvasElement[] {
    a = walkerFit(a);
    avatarStats.bodies++;
    const t0 = started();
    const made = this.makeStride(a, damage);
    spent(t0, 'makeMs');
    return made;
  }

  private makeStride(a: WalkerAppearance, damage = 0): HTMLCanvasElement[] {
    const colors = this.resolveColors(a);
    return smoothWalkPoses(AvatarWalkerGenerator.WALK_POSES).map((p) => this.renderPose(p, a, colors, damage));
  }

  generateFrames(a: WalkerAppearance, damage = 0): WalkerFrames {
    a = walkerFit(a);
    avatarStats.bodies++;
    const t0 = started();
    const made = this.makeFrames(a, damage);
    spent(t0, 'makeMs');
    return made;
  }

  private makeFrames(a: WalkerAppearance, damage = 0): WalkerFrames {
    const colors = this.resolveColors(a);
    const G = AvatarWalkerGenerator;
    const r = (p: Pose) => this.renderPose(p, a, colors, damage);
    return {
      idle: r(G.IDLE_POSE),
      walk: G.WALK_POSES.map((p) => r(p)),
      // locomotion-weight frames (breathe loop + settle + turn).
      idleBreathe: [r(G.IDLE_BREATHE_POSE), r(G.IDLE_SHIFT_POSE)],
      // Front/back idle (same painters as the ortho views).
      idleFront: this.renderFront(a, colors, damage),
      idleBack: this.renderBack(a, colors, damage),
      settle: r(G.STOP_SETTLE_POSE),
      turnPivot: r(G.TURN_PIVOT_POSE),
      // the floor-climb frames.
      climb: [r(G.CLIMB_A_POSE), r(G.CLIMB_B_POSE)],
      // ambient life poses (held seats/lean + gesture loops).
      // sit/sitBar/rest/sleep use dedicated seated painters — the old high-bob
      // pose offsets dropped the torso over fixed hips and hid the legs
      // (bunk-wake "legless" flash + patron seats).
      sit: this.renderAmbientSeat(a, colors, 'sit', damage),
      sitBar: this.renderAmbientSeat(a, colors, 'sitBar', damage),
      lean: r(G.LEAN_POSE),
      sip: [r(G.SIP_A_POSE), r(G.SIP_B_POSE)],
      chat: [r(G.CHAT_A_POSE), r(G.CHAT_B_POSE)],
      // Avatar polish W1–W5: work / transitions / limp / job ambient.
      dig: [r(G.DIG_A_POSE), r(G.DIG_B_POSE)],
      search: [r(G.SEARCH_A_POSE), r(G.SEARCH_B_POSE)],
      work: [r(G.WORK_A_POSE), r(G.WORK_B_POSE), r(G.WORK_C_POSE)],
      console: [r(G.CONSOLE_A_POSE), r(G.CONSOLE_B_POSE)],
      inspect: [r(G.INSPECT_A_POSE), r(G.INSPECT_B_POSE)],
      rest: this.renderAmbientSeat(a, colors, 'rest', damage),
      board: [r(G.BOARD_A_POSE), r(G.BOARD_B_POSE)],
      door: [r(G.DOOR_A_POSE), r(G.DOOR_B_POSE)],
      limpWalk: G.LIMP_WALK.map((p) => r(p)),
      wipe: [r(G.WIPE_A_POSE), r(G.WIPE_B_POSE)],
      tinker: [r(G.TINKER_A_POSE), r(G.TINKER_B_POSE)],
      sleep: this.renderSleeping(a, colors, damage),
      cheer: [r(G.CHEER_A_POSE), r(G.CHEER_B_POSE)],
    };
  }

  /** brawl pose frames (guard/jab/stagger). Additive — the
   *  walk/idle tables above are untouched. "Down" is a draw-time rotation. */
  generateCombatFrames(a: WalkerAppearance): WalkerCombatFrames {
    a = walkerFit(a);
    avatarStats.bodies++;
    const t0 = started();
    const made = this.makeCombatFrames(a);
    spent(t0, 'makeMs');
    return made;
  }

  private makeCombatFrames(a: WalkerAppearance): WalkerCombatFrames {
    const colors = this.resolveColors(a);
    const P = AvatarWalkerGenerator.COMBAT_POSES;
    return {
      guard: this.renderPose(P.guard, a, colors),
      jab: this.renderPose(P.jab, a, colors),
      stagger: this.renderPose(P.stagger, a, colors),
    };
  }

  /** the full real-time move set (punch/kick/jump/duck/hit/KO/
   *  death/victory). Additive — the walk/idle/combat tables are untouched.
   *  ANIMATION FOLLOWUP: `damage` (0–3) bakes progressive blood/bruises/tears
   *  into every frame (like a ship's damageLevel), driven from HP by the host. */
  generateMoveFrames(a: WalkerAppearance, damage = 0): WalkerMoveFrames {
    a = walkerFit(a);
    avatarStats.bodies++;
    const t0 = started();
    const made = this.makeMoveFrames(a, damage);
    spent(t0, 'makeMs');
    return made;
  }

  private makeMoveFrames(a: WalkerAppearance, damage = 0): WalkerMoveFrames {
    const colors = this.resolveColors(a);
    const P = AvatarWalkerGenerator.MOVE_POSES;
    const pose = (p: Pose) => this.renderPose(p, a, colors, damage);
    return {
      guard: this.renderPose(AvatarWalkerGenerator.COMBAT_POSES.guard, a, colors, damage),
      punch: [pose(P.punch_chamber), pose(P.punch_coil), pose(P.punch_smear), pose(P.punch_contact), pose(P.punch_retract), pose(P.punch_settle)],
      kick: [pose(P.kick_chamber), pose(P.kick_lift), pose(P.kick_coil), pose(P.kick_smear), pose(P.kick_contact), pose(P.kick_retract), pose(P.kick_plant), pose(P.kick_settle)],
      // punch variants.
      punchStraight: [pose(P.punchStraight_chamber), pose(P.punchStraight_coil), pose(P.punchStraight_smear), pose(P.punchStraight_contact), pose(P.punchStraight_retract), pose(P.punchStraight_settle)],
      punchUpper: [pose(P.punchUpper_chamber), pose(P.punchUpper_coil), pose(P.punchUpper_smear), pose(P.punchUpper_contact), pose(P.punchUpper_follow), pose(P.punchUpper_settle)],
      // kick variants.
      kickSweep: [pose(P.kickSweep_chamber), pose(P.kickSweep_lift), pose(P.kickSweep_coil), pose(P.kickSweep_smear), pose(P.kickSweep_contact), pose(P.kickSweep_retract), pose(P.kickSweep_plant), pose(P.kickSweep_settle)],
      kickRound: [pose(P.kickRound_chamber), pose(P.kickRound_lift), pose(P.kickRound_coil), pose(P.kickRound_smear), pose(P.kickRound_contact), pose(P.kickRound_retract), pose(P.kickRound_plant), pose(P.kickRound_settle)],
      kickKnee: [pose(P.kickKnee_chamber), pose(P.kickKnee_lift), pose(P.kickKnee_coil), pose(P.kickKnee_smear), pose(P.kickKnee_contact), pose(P.kickKnee_retract), pose(P.kickKnee_plant), pose(P.kickKnee_settle)],
      kickAxe: [pose(P.kickAxe_chamber), pose(P.kickAxe_lift), pose(P.kickAxe_coil), pose(P.kickAxe_smear), pose(P.kickAxe_contact), pose(P.kickAxe_retract), pose(P.kickAxe_plant), pose(P.kickAxe_settle)],
      jump: [pose(P.jump_crouch), pose(P.jump_tuck), pose(P.jump_land)],
      duck: pose(P.duck),
      hit: pose(P.hit),
      flinch: [pose(P.flinch_a), pose(P.flinch_b)],
      guardJolt: pose(P.guard_jolt),
      knockSkid: pose(P.knock_skid),
      pivot: pose(P.pivot),
      // low-hit stagger — a 3-frame gut-fold pulse.
      hitLow: [pose(P.hitLow), pose(P.flinch_gut_a), pose(P.flinch_gut_b)],
      ko: [pose(P.crumple), pose(P.kneel), pose(P.slump), this.renderProne(a, colors, 'ko', 'settle', damage)],
      death: [
        pose(P.crumple), pose(P.kneel), pose(P.collapse), pose(P.death_bounce),
        this.renderProne(a, colors, 'death', 'land', damage), this.renderProne(a, colors, 'death', 'settle', damage),
      ],
      victory: [pose(P.victory_a), pose(P.victory_b), pose(P.victory_c)],
      // down/out + victory variants.
      koSit: [pose(P.koSit_stagger), pose(P.koSit_sag), pose(P.koSit_sit), this.renderSeated(a, colors, damage)],
      deathBack: [
        pose(P.deathBack_rock), pose(P.deathBack_lean), pose(P.deathBack_air), pose(P.deathBack_bounce),
        this.renderProne(a, colors, 'death', 'land', damage, 'back'), this.renderProne(a, colors, 'death', 'settle', damage, 'back'),
      ],
      victoryAlt: [pose(P.victoryAlt_a), pose(P.victoryAlt_b), pose(P.victoryAlt_c)],
      // Avatar polish W2: fight meta.
      medkit: [pose(P.medkit_reach), pose(P.medkit_inject), pose(P.medkit_settle)],
      yieldPose: [pose(P.yield_a), pose(P.yield_b)],
    };
  }

  /**
   * Idle turnaround sheets: side (production idle) + front / back / top.
   * Same identity, garment family, gender build, and face-damage vocabulary.
   * Front/back/top are idle-only; gameplay hosts keep using side frames.
   */
  generateOrthoFrames(a: WalkerAppearance, damage = 0): WalkerOrthoFrames {
    a = walkerFit(a);
    avatarStats.bodies++;
    const t0 = started();
    const made = this.makeOrthoFrames(a, damage);
    spent(t0, 'makeMs');
    return made;
  }

  private makeOrthoFrames(a: WalkerAppearance, damage = 0): WalkerOrthoFrames {
    const colors = this.resolveColors(a);
    return {
      side: this.renderPose(AvatarWalkerGenerator.IDLE_POSE, a, colors, damage),
      front: this.renderFront(a, colors, damage),
      back: this.renderBack(a, colors, damage),
      top: this.renderTop(a, colors, damage),
    };
  }

  /** Single idle canvas for one orthographic view. */
  generateOrthoView(a: WalkerAppearance, view: WalkerOrthoView, damage = 0): HTMLCanvasElement {
    a = walkerFit(a);
    const colors = this.resolveColors(a);
    switch (view) {
      case 'front': return this.renderFront(a, colors, damage);
      case 'back': return this.renderBack(a, colors, damage);
      case 'top': return this.renderTop(a, colors, damage);
      default: return this.renderPose(AvatarWalkerGenerator.IDLE_POSE, a, colors, damage);
    }
  }

  /** A collapsed body on the ground line (KO/death final frame). 
   *  1: garment-detailed (family treatment + colorway trim + hair), stage-varied
   *  (a death `land` throws the arm high, then `settle`s it). Palette-true,
   *  non-empty, in-frame and deterministic (AN1). */
  private renderProne(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    variant: 'ko' | 'death',
    stage: 'land' | 'settle' = 'settle',
    damage = 0,
    dir: 'forward' | 'back' = 'forward',
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const { skin, hair } = colors;
    const labcoat = a.clothing === 'labcoat';
    const cloth = labcoat ? synthClothing('#d8d8d0') : colors.cloth;
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const suited = family === 'suit';
    const legColor = suited ? cloth.primary : PANTS;
    const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
    const gy = 26; // ground band; body lies head-left → feet-right
    // dir='back' = the face-UP sprawl of a backward launch —
    // legs flung wider, BOTH arms thrown up, face tilted up. dir='forward' keeps
    // the pre-overhaul curl byte-for-byte (VY-INV5).
    const back = dir === 'back';
    const bare = a.clothing === 'tank';

    // Legs (right end), sprawled apart on a death; garment-colored for suits.
    const legSpread = variant === 'death' ? (back ? 2 : 1) : 0;
    this.fill(ctx, 15, gy - 1, 6, 2, legColor);
    this.fill(ctx, 15, gy + 1, 6 + legSpread, 1, legOutline);
    this.fill(ctx, 19, gy - 2 - legSpread, 2, 2, BOOT); // one boot kicked up
    if (back) this.fill(ctx, 17, gy + 1, 2, 2, darkenColor(BOOT, 0.1)); // the other boot flung apart
    // Torso bar (garment-colored, outlined). Bulk = 1px taller/plated block.
    const torsoTop = gy - (family === 'bulk' ? 4 : 3);
    const torsoH = family === 'bulk' ? 5 : 4;
    this.rectOutlined(ctx, 7, torsoTop, 9, torsoH, cloth.primary, cloth.outline);
    this.fill(ctx, 8, torsoTop + 1, 7, 1, cloth.secondary);
    // Family treatment across the recumbent torso (≤3px, echoing the standing art).
    switch (family) {
      case 'bulk':
        this.fill(ctx, 8, torsoTop + 2, 7, 1, darkenColor(cloth.primary, 0.22)); // plate band
        break;
      case 'layered':
        this.fill(ctx, 8, torsoTop, 1, torsoH, cloth.accent); // open front rim
        break;
      case 'drape':
        this.fill(ctx, 7, gy, 9, 1, darkenColor(cloth.primary, 0.25)); // hem pooled on the ground
        break;
      case 'suit':
        this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
        break;
      default:
        this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 2, cloth.accent); // placket
        break;
    }
    this.stampCreed(ctx, a, 11, torsoTop + 1);
    if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, '#3a3a42');
    const armColor = bare ? skin.base : cloth.secondary;
    const armOutline = bare ? skin.outline : cloth.outline;
    if (back) {
      // Both arms flung UP over the head (the face-up sprawl of a launch).
      this.limb(ctx, 10, gy - 2, 11, gy - 8, 2, armColor, armOutline);
      this.fill(ctx, 10, gy - 9, 2, 2, skin.base);
      this.limb(ctx, 9, gy - 2, 6, gy - 6, 2, darkenColor(armColor, 0.2), armOutline);
      this.fill(ctx, 5, gy - 7, 2, 2, skin.base);
    } else {
      // A single arm splayed — a death `land` throws it high; it `settle`s down after.
      const armTop = variant === 'death' && stage === 'land' ? gy - 8 : variant === 'death' ? gy - 5 : gy - 3;
      this.limb(ctx, 10, gy - 2, 13, armTop, 2, armColor, armOutline);
      this.fill(ctx, 13, armTop, 2, 2, skin.base); // hand
    }
    // Head (left end): skin block, hair/hat matching the standing identity.
    this.rectOutlined(ctx, 3, gy - 4, 5, 5, skin.base, skin.outline);
    this.compactCrown(ctx, a, hair, cloth, 3, gy - 4, 5);
    if (back) {
      // Face UP: chin lifted, eye/mouth toward the sky (the top of the head block).
      this.fill(ctx, 4, gy - 5, 3, 1, skin.shadow); // chin-up tilt
      this.fill(ctx, 5, gy - 3, 1, 1, skin.deep);   // slack eye looking up
      this.fill(ctx, 5, gy - 1, 2, 1, skin.deep);   // open mouth
    } else {
      this.fill(ctx, 4, gy - 2, variant === 'death' ? 3 : 1, 1, skin.deep); // eye/grimace
    }
    // Beaten-down body damage — same faceDamage vocabulary as standing (scaled
    // to the prone layout: head left block, torso mid-strip).
    const D = FACE_DAMAGE;
    if (hasFaceMark(damage, 'cheekCut') || variant === 'death') {
      this.fill(ctx, 5, gy - 1, 1, 1, D.BLOOD2);
      this.fill(ctx, 6, gy - 1, 1, 1, D.BLOOD);
    }
    if (hasFaceMark(damage, 'socketBruise') || variant === 'death') {
      this.fill(ctx, 5, gy - 3, 1, 1, D.BRUISE); // brow / socket bag
      this.fill(ctx, 6, gy - 2, 1, 1, D.BRUISE2);
      this.fill(ctx, 9, gy - 2, 1, 1, D.BLOOD2); // collar
      this.fill(ctx, 9, gy - 1, 2, 1, D.BLOOD);
    }
    if (hasFaceMark(damage, 'blackEye') || variant === 'death') {
      this.fill(ctx, 5, gy - 3, 1, 1, D.BRUISE);
      this.fill(ctx, 6, gy - 2, 1, 1, D.BLACKEYE); // mottled bag, not a bar
      this.fill(ctx, 11, gy - 2, 1, 2, D.TORN);
      this.fill(ctx, 12, gy - 2, 1, 2, skin.base);
      this.fill(ctx, 12, gy - 1, 1, 1, D.BLOOD);
    }
    return canvas;
  }

  /** the koSit final frame — a slumped SEATED body (butt on
   *  the ground, legs forward, torso upright-but-sagging, head lolling), distinct
   *  from the flat prone. Same garment/hair/damage treatment as renderProne. */
  private renderSeated(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    return this.renderAmbientSeat(a, colors, 'koSit', damage);
  }

  /**
   * Dedicated seated painters for ambient life + bunk wake + KO slump.
   *
   * Standing-limb poses only bob the torso while hips stay at HIP_Y, so a high
   * bob paints the garment block over the legs (the "missing legs until idle"
   * flash on bunk spawn / cryo eject / patron seats). Here hips drop, thighs
   * run FORWARD, and boots stay on the ground line so legs always read.
   */
  private renderAmbientSeat(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    kind: 'sit' | 'sitBar' | 'rest' | 'koSit',
    damage = 0,
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const { skin, hair } = colors;
    const labcoat = a.clothing === 'labcoat';
    const cloth = labcoat ? synthClothing('#d8d8d0') : colors.cloth;
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const suited = family === 'suit';
    const legColor = suited ? cloth.primary : PANTS;
    const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
    const bare = a.clothing === 'tank';
    const gy = 27; // boots rest on the ground line (origin bottom)

    // Geometry variants — all keep legs OUT in front of the seat.
    // sit: upright chair · sitBar: stool + arms on the counter · rest: bunk-edge
    // wake (slight slump) · koSit: KO slump (head lolling, butt lower).
    const hipX = kind === 'sitBar' ? 10 : 9;
    const hipY = kind === 'sitBar' ? 20 : kind === 'sit' ? 21 : kind === 'rest' ? 22 : 22;
    const torsoTop = kind === 'sit' ? 10 : kind === 'sitBar' ? 9 : kind === 'rest' ? 12 : 13;
    const headTop = kind === 'sit' || kind === 'sitBar' ? 4 : kind === 'rest' ? 6 : 7;
    const kneeX = kind === 'sitBar' ? 15 : 16;
    const kneeY = kind === 'sitBar' ? 23 : 23;
    const footX = kind === 'sitBar' ? 15 : 17;
    const backKneeX = kind === 'sitBar' ? 13 : 14;
    const backFootX = kind === 'sitBar' ? 12 : 13;

    // --- Legs first (behind torso): thigh → knee → shin → boot ---
    // Back leg (darker, slightly tucked).
    this.limb(ctx, hipX, hipY, backKneeX, kneeY + 1, 3, darkenColor(legColor, 0.22), legOutline);
    this.limb(ctx, backKneeX, kneeY + 1, backFootX, gy, 3, darkenColor(legColor, 0.22), legOutline);
    this.fill(ctx, backFootX - 1, gy - 1, 3, 2, darkenColor(BOOT, 0.1));
    // Front leg (lit, more forward).
    this.limb(ctx, hipX + 1, hipY, kneeX, kneeY, 3, legColor, legOutline);
    this.limb(ctx, kneeX, kneeY, footX, gy - 1, 3, legColor, legOutline);
    this.fill(ctx, footX - 1, gy - 2, 4, 2, BOOT);

    // --- Torso rising from the lowered hips ---
    const torsoH = hipY - torsoTop + 1;
    this.rectOutlined(ctx, 8, torsoTop, 6, torsoH, cloth.primary, cloth.outline);
    this.fill(ctx, 9, torsoTop + 1, 4, 1, cloth.secondary);
    // Forward chest bulge so the seat still reads right-facing.
    this.fill(ctx, 14, torsoTop + 1, 1, Math.min(4, torsoH - 2), cloth.secondary);
    this.fill(ctx, 15, torsoTop + 1, 1, Math.min(4, torsoH - 2), cloth.outline);
    if (family === 'suit') this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
    else if (family === 'bulk') this.fill(ctx, 9, torsoTop + 3, 4, 1, darkenColor(cloth.primary, 0.22));
    else this.fill(ctx, 11, torsoTop + 1, 1, Math.max(1, torsoH - 2), cloth.accent);
    this.stampCreed(ctx, a, 11, torsoTop + 1);
    if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, '#3a3a42');
    // Spine-side darken (behind).
    this.fill(ctx, 8, torsoTop, 1, torsoH, darkenColor(cloth.primary, 0.34));

    // --- Arms ---
    const armColor = bare ? skin.base : cloth.secondary;
    const armOutline = bare ? skin.outline : cloth.outline;
    if (kind === 'sitBar') {
      // Both forearms on the counter (forward + slightly up).
      this.limb(ctx, 13, torsoTop + 2, 17, torsoTop + 1, 2, armColor, armOutline);
      this.fill(ctx, 17, torsoTop, 2, 2, skin.base);
      this.limb(ctx, 11, torsoTop + 3, 15, torsoTop + 2, 2, darkenColor(armColor, 0.2), armOutline);
      this.fill(ctx, 15, torsoTop + 1, 2, 2, skin.base);
    } else if (kind === 'koSit') {
      // Arms limp in the lap.
      this.limb(ctx, 12, torsoTop + 2, 14, hipY, 2, armColor, armOutline);
      this.fill(ctx, 13, hipY, 2, 2, skin.base);
    } else {
      // Lap / side-of-thigh rest (sit + rest).
      this.limb(ctx, 13, torsoTop + 2, 15, hipY - 1, 2, armColor, armOutline);
      this.fill(ctx, 14, hipY - 1, 2, 2, skin.base);
      this.limb(ctx, 10, torsoTop + 3, 12, hipY, 2, darkenColor(armColor, 0.2), armOutline);
    }

    // --- Head ---
    const headH = 6;
    this.rectOutlined(ctx, 9, headTop, 6, headH, skin.base, skin.outline);
    // Neck into collar.
    this.fill(ctx, 10, headTop + headH, 3, Math.max(1, torsoTop - (headTop + headH) + 1), skin.shadow);
    this.compactCrown(ctx, a, hair, cloth, 9, headTop, 6);
    if (kind === 'koSit') {
      this.fill(ctx, 13, headTop + 4, 1, 1, skin.deep); // slack eye
      this.fill(ctx, 12, headTop + 5, 2, 1, skin.deep); // lolling mouth
    } else if (kind === 'rest') {
      // Half-lidded wake.
      this.fill(ctx, 13, headTop + 3, 1, 1, skin.deep);
      this.fill(ctx, 12, headTop + 5, 2, 1, skin.deep);
    } else {
      // Open profile eye + neutral mouth (alive patrons).
      this.fill(ctx, 13, headTop + 2, 1, 1, skin.deep);
      this.fill(ctx, 14, headTop + 2, 1, 1, '#2a1a0a');
      this.fill(ctx, 13, headTop + 4, 2, 1, skin.deep);
    }

    // Face damage (scaled to seated head anchors).
    const D = FACE_DAMAGE;
    if (hasFaceMark(damage, 'cheekCut')) {
      this.fill(ctx, 13, headTop + 3, 1, 1, D.BRUISE);
      this.fill(ctx, 14, headTop + 5, 1, 1, D.BLOOD2);
    }
    if (hasFaceMark(damage, 'splitLip')) {
      this.fill(ctx, 13, headTop + 5, 2, 1, D.BLOOD2);
      this.fill(ctx, 10, torsoTop + 2, 1, 2, D.BLOOD);
    }
    if (hasFaceMark(damage, 'blackEye')) {
      this.fill(ctx, 12, headTop + 3, 1, 1, D.BRUISE);
      this.fill(ctx, 14, headTop + 4, 1, 1, D.BLACKEYE);
      this.fill(ctx, 13, headTop + 5, 1, 1, D.BRUISE2);
      this.fill(ctx, 10, torsoTop + 1, 1, 4, D.TORN);
      this.fill(ctx, 11, torsoTop + 1, 1, 4, skin.base);
      this.fill(ctx, 11, torsoTop + 3, 1, 1, D.BLOOD);
    }
    return canvas;
  }

  /**
   * Peaceful side-lie for cryo / flophouse sleep — reuses prone layout language
   * but with closed eyes and tucked arms (not a death sprawl).
   */
  private renderSleeping(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const { skin, hair } = colors;
    const labcoat = a.clothing === 'labcoat';
    const cloth = labcoat ? synthClothing('#d8d8d0') : colors.cloth;
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const suited = family === 'suit';
    const legColor = suited ? cloth.primary : PANTS;
    const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
    const bare = a.clothing === 'tank';
    const gy = 26; // body on the bunk line

    // Legs (right end), soft curl — not a fight sprawl.
    this.fill(ctx, 15, gy - 1, 6, 2, legColor);
    this.fill(ctx, 15, gy + 1, 6, 1, legOutline);
    this.fill(ctx, 19, gy - 2, 2, 2, BOOT);
    this.fill(ctx, 17, gy, 2, 1, darkenColor(BOOT, 0.1));

    // Torso bar (garment).
    const torsoTop = gy - (family === 'bulk' ? 4 : 3);
    const torsoH = family === 'bulk' ? 5 : 4;
    this.rectOutlined(ctx, 7, torsoTop, 9, torsoH, cloth.primary, cloth.outline);
    this.fill(ctx, 8, torsoTop + 1, 7, 1, cloth.secondary);
    switch (family) {
      case 'bulk':
        this.fill(ctx, 8, torsoTop + 2, 7, 1, darkenColor(cloth.primary, 0.22));
        break;
      case 'layered':
        this.fill(ctx, 8, torsoTop, 1, torsoH, cloth.accent);
        break;
      case 'drape':
        this.fill(ctx, 7, gy, 9, 1, darkenColor(cloth.primary, 0.25));
        break;
      case 'suit':
        this.suitMark(ctx, a.clothing, cloth, 11, torsoTop + 1, torsoH - 1);
        break;
      default:
        this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 2, cloth.accent);
        break;
    }
    this.stampCreed(ctx, a, 11, torsoTop + 1);
    if (labcoat) this.fill(ctx, 11, torsoTop + 1, 1, torsoH - 1, '#3a3a42');

    // Arms tucked along the torso (asleep, not splayed).
    const armColor = bare ? skin.base : cloth.secondary;
    const armOutline = bare ? skin.outline : cloth.outline;
    this.limb(ctx, 10, gy - 2, 14, gy - 1, 2, armColor, armOutline);
    this.fill(ctx, 14, gy - 1, 2, 2, skin.base);

    // Head (left end): peaceful closed eye + identity crown.
    this.rectOutlined(ctx, 3, gy - 4, 5, 5, skin.base, skin.outline);
    this.compactCrown(ctx, a, hair, cloth, 3, gy - 4, 5);
    this.fill(ctx, 4, gy - 2, 2, 1, skin.deep); // closed lid line
    this.fill(ctx, 5, gy - 1, 1, 1, skin.deep); // soft mouth

    const D = FACE_DAMAGE;
    if (hasFaceMark(damage, 'cheekCut')) {
      this.fill(ctx, 5, gy - 1, 1, 1, D.BLOOD2);
      this.fill(ctx, 6, gy - 1, 1, 1, D.BLOOD);
    }
    if (hasFaceMark(damage, 'socketBruise')) {
      this.fill(ctx, 5, gy - 3, 1, 1, D.BRUISE);
      this.fill(ctx, 6, gy - 2, 1, 1, D.BRUISE2);
    }
    if (hasFaceMark(damage, 'blackEye')) {
      this.fill(ctx, 5, gy - 3, 1, 1, D.BRUISE);
      this.fill(ctx, 6, gy - 2, 1, 1, D.BLACKEYE);
    }
    return canvas;
  }

  // --------------------------------------------------------------------------
  // Orthogonal idle views (front / back / top) — turnaround sheet language
  // --------------------------------------------------------------------------

  /**
   * Front idle: face the camera. Same 24×28 frame, feet on the ground line.
   * Shared body scaffold with `renderBack` so front↔back reads as one person.
   */
  private renderFront(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    return this.renderOrthoStanding(a, colors, 'front', damage);
  }

  /** Back idle: hair/nape, no face — garment spine + same body scaffold as front. */
  private renderBack(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    return this.renderOrthoStanding(a, colors, 'back', damage);
  }

  /**
   * Standing front/back body. Legs → torso → arms → head, feet on y=27.
   *
   * **Bilateral symmetry:** every horizontal feature is mirrored about the
   * center column `CX = 11` (torso x=8..14). Arms, boots, eyes, and accents
   * use the same offsets L/R so the figure never reads crooked.
   */
  private renderOrthoStanding(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    facing: 'front' | 'back',
    damage: number,
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    const { skin, hair } = colors;
    const labcoat = a.clothing === 'labcoat';
    const cloth = labcoat ? synthClothing('#d8d8d0') : colors.cloth;
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const build = buildOf(a.gender);
    const suited = family === 'suit';
    const bareArms = a.clothing === 'tank';
    const legColor = suited ? (labcoat ? '#d8d8d0' : cloth.primary) : PANTS;
    const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
    const armColor = bareArms ? skin.base : cloth.secondary;
    const armOutline = bareArms ? skin.outline : cloth.outline;
    const isFront = facing === 'front';
    // Ground line matches side idle (FOOT_Y = 27).
    const gy = AvatarWalkerGenerator.FOOT_Y;

    // Center column — torso is 7px wide (CX-3 .. CX+3).
    const CX = 11;
    const shoulderExtra = Math.max(0, build.shoulder) + (family === 'bulk' ? 1 : 0);
    const shoulderTrim = build.shoulder < 0 ? 1 : 0;
    const hipExtra = Math.max(0, build.hip);
    const torsoHalf = 3; // CX ± 3 → 7 wide
    const torsoX = CX - torsoHalf;
    const torsoW = torsoHalf * 2 + 1;
    // Side idle: head ~y3–10, torso y12–19, hip y20, foot y27.
    // Front was torsoH=8 + legs only 6px and read stump-legged vs side.
    // Match side: shorter torso (7), legs hip→foot (HIP_Y→FOOT_Y), boots on gy.
    const torsoTop = 12;
    const torsoH = 7; // y12–18 (was 8 → y12–19)

    // --- Legs (mirrored about CX) -------------------------------------------
    // Vertical rects (not limb()) — limb()'s half-px round biases +x and reads crooked.
    // Side idle: HIP_Y=20 → FOOT_Y=27. Front starts the pant 1px under the
    // shortened torso hem so visible leg length matches the side silhouette.
    const legY0 = torsoTop + torsoH; // 19 — first free row under torso
    const bootH = 2;
    const bootY = gy - bootH + 1; // y26–27 with gy=27
    const legH = bootY - legY0; // y19–25 → 7px pant (was 6 from y20)
    this.rectOutlined(ctx, CX - 3, legY0, 3, legH, legColor, legOutline);
    this.rectOutlined(ctx, CX + 1, legY0, 3, legH, legColor, legOutline);
    this.fill(ctx, CX - 3, bootY, 3, bootH, BOOT);
    this.fill(ctx, CX + 1, bootY, 3, bootH, BOOT);

    // Drape hems — over upper legs, even width on CX.
    if (family === 'drape') {
      const hem = a.clothing === 'apron' ? lightenColor(cloth.secondary, 0.2) : cloth.primary;
      this.fill(ctx, CX - 4, legY0, 9, 1, hem);
      this.fill(ctx, CX - 5, legY0 + 1, 11, 1, darkenColor(hem, 0.15));
      this.fill(ctx, CX - 5, legY0 + 2, 11, 1, darkenColor(hem, 0.28));
    }
    if (a.clothing === 'coat') {
      this.fill(ctx, CX - 4, legY0, 9, 1, cloth.primary);
      this.fill(ctx, CX - 4, legY0 + 1, 9, 1, darkenColor(cloth.primary, 0.2));
    }

    // --- Torso --------------------------------------------------------------
    this.rectOutlined(ctx, torsoX, torsoTop, torsoW, torsoH, cloth.primary, cloth.outline);
    // Shoulder pads — same width L/R
    if (shoulderExtra > 0) {
      this.fill(ctx, torsoX - shoulderExtra, torsoTop, shoulderExtra, 3, cloth.primary);
      this.fill(ctx, torsoX + torsoW, torsoTop, shoulderExtra, 3, cloth.primary);
      this.fill(ctx, torsoX - shoulderExtra - 1, torsoTop, 1, 3, cloth.outline);
      this.fill(ctx, torsoX + torsoW + shoulderExtra, torsoTop, 1, 3, cloth.outline);
    } else if (shoulderTrim) {
      // Female: carve top corners equally.
      this.fill(ctx, torsoX, torsoTop, 1, 2, cloth.outline);
      this.fill(ctx, torsoX + torsoW - 1, torsoTop, 1, 2, cloth.outline);
    }
    // Hip flare — equal L/R at the lower torso rows
    if (hipExtra > 0) {
      const hipRow = torsoTop + torsoH - 3;
      this.fill(ctx, torsoX - 1, hipRow, 1, 3, cloth.primary);
      this.fill(ctx, torsoX + torsoW, hipRow, 1, 3, cloth.primary);
      this.fill(ctx, torsoX - 2, hipRow, 1, 3, cloth.outline);
      this.fill(ctx, torsoX + torsoW + 1, hipRow, 1, 3, cloth.outline);
    }
    // Chest shade / secondary strip
    if (isFront) {
      this.fill(ctx, torsoX + 1, torsoTop + 1, torsoW - 2, 1, cloth.secondary);
      if (build.chest) {
        // Symmetric bust hints at CX-2 and CX+1 (2px each).
        this.fill(ctx, CX - 2, torsoTop + 2, 2, 2, cloth.accent);
        this.fill(ctx, CX + 1, torsoTop + 2, 2, 2, cloth.accent);
      }
    } else {
      // Back: spine on CX, soft shadow band around it.
      this.fill(ctx, CX - 1, torsoTop + 1, 3, torsoH - 2, darkenColor(cloth.primary, 0.22));
      this.fill(ctx, CX, torsoTop + 1, 1, torsoH - 2, darkenColor(cloth.primary, 0.38));
    }

    // Family centerline treatments (use CX)
    this.orthoGarmentAccent(ctx, a.clothing, family, cloth, skin, torsoX, torsoTop, torsoW, torsoH, isFront);
    if (isFront) this.stampCreed(ctx, a, CX, torsoTop + 4);

    // Belt + center buckle (near torso bottom — side's waist line)
    if (family !== 'drape') {
      const beltY = torsoTop + torsoH - 2;
      this.fill(ctx, torsoX + 1, beltY, torsoW - 2, 1, darkenColor(cloth.outline, 0.05));
      if (isFront) this.fill(ctx, CX, beltY, 1, 1, cloth.accent);
    }

    // --- Arms (true mirrors about CX) ---------------------------------------
    // 2px sleeves + 2px hands, flush on the same x.
    // rightX = 2*CX - leftX - (w-1). Sleeve outline is sides+top ONLY — a full
    // rectOutlined bottom-bleed into the hand row made hands read 1px outward.
    // Hands land near mid-thigh (side: arms end ~y20); keep them off the boots.
    const armTop = torsoTop + 1;
    const sleeveH = 7; // was 8 — torso lost 1px; keep hand above mid-leg
    const handY = armTop + sleeveH; // first free row under the sleeve
    const handH = 2;
    const armW = 2;
    const sleeveOuter = torsoHalf + shoulderExtra + 2;
    const leftArmX = CX - sleeveOuter;
    const rightArmX = 2 * CX - leftArmX - (armW - 1);
    // Sleeves: fill + left/right/top outline (no bottom bleed into hand rows).
    for (const ax of [leftArmX, rightArmX]) {
      this.fill(ctx, ax, armTop, armW, sleeveH, armColor);
      this.fill(ctx, ax - 1, armTop, 1, sleeveH, armOutline);
      this.fill(ctx, ax + armW, armTop, 1, sleeveH, armOutline);
      this.fill(ctx, ax - 1, armTop - 1, armW + 2, 1, armOutline);
    }
    // Hands: same x as sleeve body, no shared pixels with sleeve outline.
    this.fill(ctx, leftArmX, handY, armW, handH, skin.base);
    this.fill(ctx, rightArmX, handY, armW, handH, skin.base);
    // Hand outline: outer side + bottom only (mirrored).
    this.fill(ctx, leftArmX - 1, handY, 1, handH, skin.outline);
    this.fill(ctx, rightArmX + armW, handY, 1, handH, skin.outline);
    this.fill(ctx, leftArmX - 1, handY + handH, armW + 1, 1, skin.outline);
    this.fill(ctx, rightArmX, handY + handH, armW + 1, 1, skin.outline);

    // --- Head (odd width, centered on CX) -----------------------------------
    const headHalf = 3; // 7 wide
    const headX = CX - headHalf;
    const headY = 3;
    const headW = headHalf * 2 + 1;
    const headH = 7;
    // Neck — 3 wide on CX
    this.fill(ctx, CX - 1, 10, 3, 2, skin.shadow);
    if (a.clothing === 'turtleneck') this.fill(ctx, CX - 1, 10, 3, 2, cloth.primary);
    if (a.clothing === 'hoodie' && !isFront) {
      this.fill(ctx, headX, 9, headW, 3, cloth.primary);
    }

    this.headBlock(ctx, headX, headY, headW, headH, skin);

    if (isFront) {
      // Symmetric cheek shade + centered forehead highlight
      this.fill(ctx, headX, headY + 2, 1, 4, skin.shadow);
      this.fill(ctx, headX + headW - 1, headY + 2, 1, 4, skin.shadow);
      this.fill(ctx, CX - 1, headY, 3, 1, skin.highlight);
      // Eyes at CX-1 and CX+1 (1px gap on center)
      this.fill(ctx, CX - 1, headY + 3, 1, 1, '#20202a');
      this.fill(ctx, CX + 1, headY + 3, 1, 1, '#20202a');
      // Brows — 2px each, mirrored
      this.fill(ctx, CX - 2, headY + 2, 2, 1, skin.deep);
      this.fill(ctx, CX + 1, headY + 2, 2, 1, skin.deep);
      // Nose on CX; mouth 3px centered on CX (true mirror for odd center)
      this.fill(ctx, CX, headY + 4, 1, 1, skin.shadow);
      this.fill(ctx, CX - 1, headY + 6, 3, 1, skin.deep);
      this.orthoFacialHair(ctx, a.facialHair, hair, skin, headY, true);
      if (a.headwear !== 'hijab') this.orthoHairFront(ctx, a.hairStyle, hair, headX, headY, headW);
      this.orthoHeadwear(ctx, a.headwear, cloth, headX, headY, headW, true);
      this.orthoAccessories(ctx, a.accessories, headY, true);
      if (damage > 0) this.applyOrthoFrontDamage(ctx, damage, headY, torsoTop, skin);
    } else {
      if (a.headwear !== 'hijab') this.orthoHairBack(ctx, a.hairStyle, hair, headX, headY, headW, headH);
      this.orthoHeadwear(ctx, a.headwear, cloth, headX, headY, headW, false);
      if (a.hairStyle === 'bald' || a.hairStyle === 'shaved' || a.hairStyle === 'buzz') {
        this.fill(ctx, headX - 1, headY + 3, 1, 2, skin.base);
        this.fill(ctx, headX + headW, headY + 3, 1, 2, skin.base);
      }
      if (damage >= 3) {
        const { BLOOD, TORN } = FACE_DAMAGE;
        // Tear just left of CX (hurt-side convention) — intentional asymmetry.
        this.fill(ctx, CX - 1, torsoTop + 2, 1, 4, TORN);
        this.fill(ctx, CX, torsoTop + 2, 1, 4, skin.base);
        this.fill(ctx, CX, torsoTop + 4, 1, 2, BLOOD);
      }
    }

    return canvas;
  }

  /** Front/back garment centerline accents (≤3px language, family-keyed). */
  private orthoGarmentAccent(
    ctx: CanvasRenderingContext2D,
    garment: string,
    family: GarmentFamily,
    cloth: ResolvedClothing,
    skin: SkinPalette,
    tx: number, ty: number, tw: number, th: number,
    isFront: boolean,
  ) {
    // Prefer the true body center column (CX=11); floor(tw/2) is wrong for odd widths
    // when tx is not aligned — keep tx+floor only as a fallback.
    const cx = tx + Math.floor(tw / 2);
    if (!isFront) {
      if (family === 'bulk') {
        this.fill(ctx, tx, ty + 2, tw, 1, darkenColor(cloth.primary, 0.22));
        this.fill(ctx, tx, ty + 4, tw, 1, darkenColor(cloth.primary, 0.22));
      } else if (family === 'suit' || family === 'layered') {
        this.fill(ctx, cx, ty + 1, 1, th - 2, darkenColor(cloth.primary, 0.3));
      }
      return;
    }
    const placketH = Math.max(3, th - 2);
    switch (family) {
      case 'slim':
        this.fill(ctx, cx, ty, 1, 1, cloth.accent);
        this.fill(ctx, cx, ty + 1, 1, placketH, cloth.accent);
        if (garment === 'vneck' || garment === 'scoop') {
          this.fill(ctx, cx - 1, ty, 3, 1, skin.base);
          if (garment === 'scoop') this.fill(ctx, cx - 1, ty + 1, 3, 1, skin.shadow);
        } else if (garment === 'tank') {
          // Symmetric shoulder straps
          this.fill(ctx, tx + 1, ty, 2, 1, skin.base);
          this.fill(ctx, tx + tw - 3, ty, 2, 1, skin.base);
        }
        break;
      case 'layered':
        if (garment === 'coat' || garment === 'buttonup') {
          this.fill(ctx, cx - 1, ty, 1, 1, cloth.accent);
          this.fill(ctx, cx + 1, ty, 1, 1, cloth.accent);
        } else {
          this.fill(ctx, cx, ty, 1, placketH + 1, cloth.accent);
        }
        break;
      case 'suit':
        if (garment === 'labcoat') {
          this.fill(ctx, cx, ty + 1, 1, placketH, '#3a3a42');
        } else if (garment === 'hazmat') {
          this.fill(ctx, tx + 1, ty + 3, tw - 2, 1, cloth.accent);
        } else if (garment === 'racer') {
          this.fill(ctx, cx - 1, ty + 1, 1, 1, cloth.accent);
          this.fill(ctx, cx, ty + 2, 1, 1, cloth.accent);
          this.fill(ctx, cx + 1, ty + 3, 1, 1, lightenColor(cloth.primary, 0.15));
        } else if (garment === 'vacsuit') {
          this.fill(ctx, cx - 1, ty + 2, 3, 3, cloth.secondary);
        } else if (garment === 'flightsuit') {
          this.fill(ctx, cx, ty + 1, 1, placketH, darkenColor(cloth.primary, 0.25));
          this.fill(ctx, tx + 1, ty + 1, 2, 1, cloth.accent);
        } else {
          this.fill(ctx, cx, ty + 1, 1, placketH, darkenColor(cloth.primary, 0.25));
        }
        break;
      case 'bulk':
        this.fill(ctx, tx, ty + 2, tw, 1, darkenColor(cloth.primary, 0.22));
        this.fill(ctx, tx, ty + 4, tw, 1, darkenColor(cloth.primary, 0.22));
        if (garment === 'armor') {
          this.fill(ctx, tx, ty, 2, 1, lightenColor(cloth.accent, 0.15));
          this.fill(ctx, tx + tw - 2, ty, 2, 1, lightenColor(cloth.accent, 0.15));
        }
        break;
      case 'drape':
        if (garment === 'apron') {
          this.fill(ctx, cx - 1, ty + 1, 3, placketH, lightenColor(cloth.secondary, 0.2));
        } else {
          this.fill(ctx, cx, ty + 1, 1, placketH + 1, darkenColor(cloth.primary, 0.3));
        }
        break;
    }
  }

  private orthoHairFront(
    ctx: CanvasRenderingContext2D,
    style: string,
    hair: HairPalette,
    hx: number, hy: number, hw: number,
  ) {
    const top = hy - 1;
    const CX = 11;
    switch (style) {
      case 'bald':
        return;
      case 'shaved':
        this.fill(ctx, hx + 1, hy, hw - 2, 1, hair.shadow);
        return;
      case 'buzz':
        this.fill(ctx, hx, hy, hw, 1, hair.shadow);
        return;
      case 'mohawk':
        this.fill(ctx, CX - 1, top - 1, 3, 3, hair.base);
        this.fill(ctx, CX - 1, top - 1, 3, 1, hair.highlight);
        return;
      case 'long':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx - 1, hy + 2, 1, 5, hair.shadow); // side fall L
        this.fill(ctx, hx + hw, hy + 2, 1, 5, hair.shadow); // side fall R
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        return;
      case 'ponytail':
        // Short cap, no side curtain — tail lives on the back view
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        return;
      case 'slicked':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        return;
      case 'spiky':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        // Three spikes, center + mirrored pair
        this.fill(ctx, CX, top - 1, 1, 1, hair.base);
        this.fill(ctx, CX - 3, top - 1, 1, 1, hair.base);
        this.fill(ctx, CX + 3, top - 1, 1, 1, hair.base);
        return;
      case 'curly':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
        this.fill(ctx, hx - 1, top, 1, 1, hair.shadow);
        this.fill(ctx, hx + hw, top, 1, 1, hair.shadow);
        return;
      case 'afro':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 4, hair.base);
        this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
        return;
      case 'wavy':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx - 1, hy + 3, 1, 1, hair.shadow);
        this.fill(ctx, hx + hw, hy + 3, 1, 1, hair.base);
        return;
      case 'undercut':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        this.fill(ctx, CX - 2, top, 5, 1, hair.highlight);
        return;
      case 'medium':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx - 1, hy + 2, 1, 3, hair.shadow);
        this.fill(ctx, hx + hw, hy + 2, 1, 3, hair.shadow);
        return;
      case 'bob':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx - 1, hy + 2, 1, 5, hair.shadow);
        this.fill(ctx, hx + hw, hy + 2, 1, 5, hair.shadow);
        return;
      case 'bun':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        this.fill(ctx, CX - 2, top - 2, 4, 3, hair.base);
        this.fill(ctx, CX - 1, top - 2, 3, 1, hair.highlight);
        return;
      case 'mullet':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        return;
      case 'pigtails':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx - 2, hy + 1, 2, 4, hair.shadow);
        this.fill(ctx, hx + hw, hy + 1, 2, 4, hair.shadow);
        return;
      case 'pompadour':
        this.fill(ctx, hx, top - 2, hw, 4, hair.base);
        this.fill(ctx, hx + 1, top - 2, hw - 2, 1, hair.highlight);
        return;
      case 'coils':
        this.fill(ctx, hx, top - 1, hw, 1, hair.base);
        this.fill(ctx, hx - 1, top, hw + 2, 2, hair.base);
        for (let x = hx + 1; x < hx + hw; x += 2) this.fill(ctx, x, top - 1, 1, 1, hair.highlight);
        for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, top + 1, 1, 1, hair.shadow);
        return;
      case 'locs':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        for (const x of [hx - 2, hx + hw]) {
          this.fill(ctx, x, hy + 1, 2, 8, hair.base);
          this.fill(ctx, x === hx - 2 ? x + 1 : x, hy + 2, 1, 7, hair.outline);
          this.fill(ctx, x === hx - 2 ? x : x + 1, hy + 4, 1, 1, hair.shadow);
        }
        return;
      case 'braids':
        this.fill(ctx, hx - 1, top, hw + 2, 2, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        for (let i = 0; i < 11; i++) {
          this.fill(ctx, hx - 2, hy + 1 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
          this.fill(ctx, hx - 1, hy + 1 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
          this.fill(ctx, hx + hw, hy + 1 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
          this.fill(ctx, hx + hw + 1, hy + 1 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
        }
        return;
      case 'cornrows':
        this.fill(ctx, hx, top, hw, 2, hair.base);
        for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, top, 1, 2, hair.outline);
        return;
      case 'pixie':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx, hy + 2, 4, 1, hair.base); // swept fringe
        this.fill(ctx, hx, hy + 3, 2, 1, hair.shadow);
        return;
      case 'long_bangs':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx - 1, hy + 2, 1, 6, hair.shadow);
        this.fill(ctx, hx + hw, hy + 2, 1, 6, hair.shadow);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx, hy + 2, hw, 1, hair.base); // fringe
        return;
      case 'long_wavy':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        for (let i = 0; i < 7; i++) {
          const out = i % 4 < 2 ? 1 : 0;
          this.fill(ctx, hx - 1 - out, hy + 2 + i, 1, 1, out ? hair.base : hair.shadow);
          this.fill(ctx, hx + hw + out, hy + 2 + i, 1, 1, out ? hair.base : hair.shadow);
        }
        return;
      case 'curly_long':
        this.fill(ctx, hx - 2, top - 1, hw + 4, 3, hair.base);
        this.fill(ctx, hx, top - 1, hw, 1, hair.highlight);
        for (let i = 0; i < 7; i++) {
          this.fill(ctx, hx - 2 - (i % 2), hy + 1 + i, 2, 1, i % 2 ? hair.base : hair.shadow);
          this.fill(ctx, hx + hw + (i % 2), hy + 1 + i, 2, 1, i % 2 ? hair.base : hair.shadow);
        }
        return;
      case 'space_buns':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        this.fill(ctx, hx - 1, top - 2, 2, 2, hair.base);
        this.fill(ctx, hx + hw - 1, top - 2, 2, 2, hair.base);
        this.fill(ctx, hx - 1, top - 2, 1, 1, hair.highlight);
        this.fill(ctx, hx + hw - 1, top - 2, 1, 1, hair.highlight);
        return;
      case 'side_braid':
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        for (let i = 0; i < 9; i++) this.fill(ctx, hx + hw - (i > 3 ? 1 : 0), hy + 2 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
        return;
      default:
        // short: even cap + centered highlight
        this.fill(ctx, hx - 1, top, hw + 2, 3, hair.base);
        this.fill(ctx, hx, top, hw, 1, hair.highlight);
        return;
    }
  }

  private orthoHairBack(
    ctx: CanvasRenderingContext2D,
    style: string,
    hair: HairPalette,
    hx: number, hy: number, hw: number, hh: number,
  ) {
    if (style === 'bald') {
      return;
    }
    if (style === 'shaved') {
      this.fill(ctx, hx + 1, hy + 1, hw - 2, 1, hair.shadow); // scalp hint
      return;
    }
    if (style === 'buzz') {
      this.fill(ctx, hx, hy, hw, hh - 1, hair.shadow);
      return;
    }
    if (style === 'mohawk') {
      this.fill(ctx, hx + 2, hy - 1, 3, hh, hair.base);
      this.fill(ctx, hx + 2, hy - 1, 3, 1, hair.highlight);
      return;
    }
    // Full hair mass on the back of the head
    this.fill(ctx, hx - 1, hy - 1, hw + 2, hh + 1, hair.base);
    this.fill(ctx, hx, hy - 1, hw, 1, hair.highlight);
    if (style === 'long') {
      this.fill(ctx, hx + 2, hy + hh, 3, 4, hair.shadow);
      this.fill(ctx, hx + 2, hy + hh, 3, 1, hair.base);
    } else if (style === 'ponytail') {
      this.fill(ctx, hx + 3, hy + hh, 2, 5, hair.shadow);
      this.fill(ctx, hx + 3, hy + hh + 4, 2, 1, hair.base);
    } else if (style === 'medium') {
      this.fill(ctx, hx + 2, hy + hh, 3, 2, hair.shadow);
    } else if (style === 'bob') {
      this.fill(ctx, hx + 1, hy + hh, 5, 2, hair.shadow);
    } else if (style === 'mullet') {
      this.fill(ctx, hx + 1, hy + hh, 5, 5, hair.shadow);
      this.fill(ctx, hx + 1, hy + hh, 5, 1, hair.base);
    } else if (style === 'pigtails') {
      this.fill(ctx, hx - 1, hy + 2, 2, 5, hair.shadow);
      this.fill(ctx, hx + hw - 1, hy + 2, 2, 5, hair.shadow);
    } else if (style === 'bun') {
      this.fill(ctx, hx + 2, hy - 3, 3, 3, hair.base);
      this.fill(ctx, hx + 2, hy - 3, 3, 1, hair.highlight);
    } else if (style === 'pompadour') {
      this.fill(ctx, hx, hy - 2, hw, 2, hair.base);
    } else if (style === 'long_bangs' || style === 'long_wavy') {
      this.fill(ctx, hx, hy + hh, hw, 4, hair.shadow);
      this.fill(ctx, hx, hy + hh, hw, 1, hair.base);
      if (style === 'long_wavy') { this.fill(ctx, hx - 1, hy + hh + 1, 1, 2, hair.base); this.fill(ctx, hx + hw, hy + hh + 2, 1, 2, hair.base); }
    } else if (style === 'locs' || style === 'braids') {
      const len = style === 'braids' ? 7 : 5;
      this.fill(ctx, hx - 1, hy + hh, hw + 2, len, hair.base);
      for (let x = hx; x < hx + hw + 1; x += 2) this.fill(ctx, x, hy + 1, 1, hh + len - 1, style === 'braids' ? hair.shadow : hair.outline);
    } else if (style === 'curly_long') {
      for (let i = 0; i < hh + 4; i++) this.fill(ctx, hx - 2 - (i % 2), hy + 1 + i, hw + 4 + (i % 2) * 2, 1, i % 2 ? hair.base : hair.shadow);
      this.fill(ctx, hx, hy - 1, hw, 1, hair.highlight);
    } else if (style === 'cornrows') {
      for (let x = hx; x < hx + hw; x += 2) this.fill(ctx, x, hy, 1, hh, hair.outline);
    } else if (style === 'coils') {
      for (let i = 0; i < hh; i += 2) for (let x = hx + (i % 4 ? 1 : 0); x < hx + hw; x += 2) this.fill(ctx, x, hy + i, 1, 1, hair.shadow);
    } else if (style === 'space_buns') {
      this.fill(ctx, hx - 1, hy - 3, 2, 2, hair.base);
      this.fill(ctx, hx + hw - 1, hy - 3, 2, 2, hair.base);
    } else if (style === 'side_braid') {
      for (let i = 0; i < 8; i++) this.fill(ctx, hx - 1, hy + 3 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
    }
    if (style === 'afro') {
      this.fill(ctx, hx - 1, hy - 2, hw + 2, 3, hair.base);
    } else if (style === 'curly') {
      this.fill(ctx, hx - 1, hy - 2, hw + 2, 2, hair.base);
      this.fill(ctx, hx - 1, hy, 1, 1, hair.shadow);
      this.fill(ctx, hx + hw, hy, 1, 1, hair.shadow);
    } else if (style === 'wavy') {
      this.fill(ctx, hx - 1, hy - 1, 1, 1, hair.shadow);
      this.fill(ctx, hx + hw, hy + 1, 1, 1, hair.base);
    }
  }

  private orthoFacialHair(
    ctx: CanvasRenderingContext2D,
    type: string,
    hair: HairPalette,
    skin: SkinPalette,
    headY: number,
    _isFront: boolean,
  ) {
    const CX = 11;
    switch (type) {
      case 'stubble':
        this.fill(ctx, CX - 2, headY + 6, 5, 1, skin.deep);
        return;
      case 'goatee':
        this.fill(ctx, CX - 1, headY + 6, 2, 2, hair.base);
        return;
      case 'mustache':
        this.fill(ctx, CX - 2, headY + 5, 4, 1, hair.base);
        return;
      case 'full_beard':
        this.fill(ctx, CX - 2, headY + 5, 5, 3, hair.base);
        this.fill(ctx, CX - 1, headY + 5, 3, 1, hair.highlight);
        return;
      case 'mutton_chops':
        this.fill(ctx, CX - 3, headY + 4, 1, 3, hair.base);
        this.fill(ctx, CX + 3, headY + 4, 1, 3, hair.base);
        return;
      case 'soul_patch':
        this.fill(ctx, CX, headY + 7, 1, 1, hair.base);
        return;
      case 'van_dyke':
        this.fill(ctx, CX - 2, headY + 5, 4, 1, hair.base);
        this.fill(ctx, CX, headY + 7, 1, 2, hair.base);
        return;
      case 'handlebar':
        this.fill(ctx, CX - 3, headY + 5, 6, 1, hair.base);
        this.fill(ctx, CX - 3, headY + 4, 1, 1, hair.base);
        this.fill(ctx, CX + 3, headY + 4, 1, 1, hair.base);
        return;
      case 'chinstrap':
        this.fill(ctx, CX - 3, headY + 5, 1, 3, hair.base);
        this.fill(ctx, CX + 3, headY + 5, 1, 3, hair.base);
        this.fill(ctx, CX - 2, headY + 7, 5, 1, hair.base);
        return;
      default:
        return;
    }
  }

  private orthoHeadwear(
    ctx: CanvasRenderingContext2D,
    type: string,
    cloth: ResolvedClothing,
    hx: number, hy: number, hw: number,
    isFront: boolean,
  ) {
    const top = hy - 1;
    switch (type) {
      case 'cap':
        this.fill(ctx, hx - 1, top, hw + 2, 2, cloth.primary);
        if (isFront) this.fill(ctx, hx, top + 2, hw, 1, cloth.secondary); // brim
        else this.fill(ctx, hx, top + 1, hw, 1, darkenColor(cloth.primary, 0.2));
        return;
      case 'pilot_cap':
        this.fill(ctx, hx - 1, top, hw + 2, 2, cloth.primary);
        if (isFront) this.fill(ctx, hx, top + 2, hw, 1, cloth.secondary);
        else this.fill(ctx, hx, top + 1, hw, 1, darkenColor(cloth.primary, 0.2));
        this.fill(ctx, hx + 1, top + 1, hw - 2, 1, cloth.accent);
        return;
      case 'bandana':
        this.fill(ctx, hx - 1, hy, hw + 2, 2, cloth.accent);
        return;
      case 'beanie':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.secondary);
        return;
      case 'headset':
        this.fill(ctx, hx - 1, hy + 2, 1, 3, '#303030');
        this.fill(ctx, hx + hw, hy + 2, 1, 3, '#303030');
        this.fill(ctx, hx, hy + 1, hw, 1, '#303030');
        return;
      case 'goggles_up':
        this.fill(ctx, hx, top, hw, 1, '#403020');
        this.fill(ctx, hx + 2, top, 3, 1, '#80c0d0');
        return;
      case 'fedora':
        this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, darkenColor(cloth.primary, 0.2));
        this.fill(ctx, hx, top - 1, hw, 2, cloth.primary);
        this.fill(ctx, hx, hy, hw, 1, darkenColor(cloth.primary, 0.35));
        return;
      case 'tricorn':
        this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, '#2c2018');
        this.fill(ctx, hx, top - 1, hw, 2, '#3a2c20');
        this.fill(ctx, hx, hy + 1, hw, 1, '#c8a040');
        return;
      case 'helmet':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 4, '#6a7078');
        this.fill(ctx, hx, top - 1, hw, 1, '#8a9098');
        this.fill(ctx, hx - 1, hy + 2, hw + 2, 1, '#4a5058');
        return;
      case 'hardhat':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, '#d8c030');
        this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, '#b0a028');
        this.fill(ctx, hx, top - 1, 4, 1, '#f0d848');
        return;
      case 'hood':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.primary);
        if (!isFront) this.fill(ctx, hx - 1, hy + 2, hw + 2, 5, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, 0.3));
        return;
      case 'beret':
        this.fill(ctx, hx - 1, top, hw, 2, cloth.primary);
        this.fill(ctx, hx - 1, top, hw, 1, lightenColor(cloth.primary, 0.15));
        this.fill(ctx, hx + 3, hy + 1, 1, 1, cloth.accent);
        return;
      case 'cowboy':
        this.fill(ctx, hx - 2, hy + 1, hw + 4, 1, '#8a5c34');
        this.fill(ctx, hx + 1, top - 1, hw - 2, 2, '#a87040');
        this.fill(ctx, hx + 1, hy, hw - 2, 1, '#6c4420');
        return;
      case 'visor_hat':
        if (isFront) this.fill(ctx, hx, hy + 2, hw, 1, cloth.primary);
        this.fill(ctx, hx, hy + 1, hw, 1, cloth.secondary);
        return;
      case 'turban':
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.secondary);
        this.fill(ctx, hx, hy, hw, 1, darkenColor(cloth.secondary, 0.2));
        this.fill(ctx, hx + 2, top - 1, 2, 1, cloth.accent);
        return;
      case 'bowler':
        this.fill(ctx, hx, top, hw, 2, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, 0.28));
        return;
      case 'top_hat':
        this.fill(ctx, hx + 1, top - 3, hw - 2, 4, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, 0.3));
        this.fill(ctx, hx + 1, top, hw - 2, 1, cloth.accent);
        return;
      case 'ushanka':
        this.fill(ctx, hx - 1, top, hw + 2, 3, cloth.secondary);
        this.fill(ctx, hx - 2, hy + 1, 2, 3, cloth.primary);
        this.fill(ctx, hx + hw, hy + 1, 2, 3, cloth.primary);
        return;
      case 'headband':
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, cloth.accent);
        return;
      case 'hijab': {
        const fold = darkenColor(cloth.primary, 0.3);
        if (!isFront) {
          this.fill(ctx, hx - 1, top - 1, hw + 2, 13, cloth.primary);
          this.fill(ctx, hx, top - 1, hw, 1, lightenColor(cloth.primary, 0.14));
          this.fill(ctx, hx + 2, top + 3, 1, 8, fold);
          this.fill(ctx, hx + hw - 2, top + 5, 1, 6, fold);
          return;
        }
        this.fill(ctx, hx - 1, top - 1, hw + 2, 3, cloth.primary);
        this.fill(ctx, hx, top - 1, hw, 1, lightenColor(cloth.primary, 0.14));
        this.fill(ctx, hx - 1, hy + 1, 2, 9, cloth.primary);
        this.fill(ctx, hx + hw - 1, hy + 1, 2, 9, cloth.primary);
        this.fill(ctx, hx, hy + 7, hw, 4, cloth.primary);
        this.fill(ctx, hx + 1, hy + 1, hw - 2, 1, fold);
        this.fill(ctx, hx + 1, hy + 7, hw - 2, 1, fold);
        return;
      }
      default:
        return;
    }
  }

  private orthoAccessories(
    ctx: CanvasRenderingContext2D,
    accessories: string[],
    headY: number,
    isFront: boolean,
  ) {
    if (!isFront) return; // face hardware only on front
    const CX = 11;
    for (const acc of accessories) {
      switch (acc) {
        case 'glasses':
          // Lenses on each eye + bridge on CX
          this.fill(ctx, CX - 2, headY + 3, 2, 1, '#20242c');
          this.fill(ctx, CX + 1, headY + 3, 2, 1, '#20242c');
          this.fill(ctx, CX, headY + 3, 1, 1, '#20242c');
          this.fill(ctx, CX - 1, headY + 3, 1, 1, '#8ab8c8');
          this.fill(ctx, CX + 1, headY + 3, 1, 1, '#8ab8c8');
          break;
        case 'shades':
          this.fill(ctx, CX - 3, headY + 3, 7, 1, '#101018');
          break;
        case 'visor':
          this.fill(ctx, CX - 3, headY + 3, 7, 1, '#60c8d8');
          this.fill(ctx, CX - 3, headY + 3, 1, 1, '#2a8898');
          break;
        case 'goggles':
          this.fill(ctx, CX - 2, headY + 3, 2, 2, '#3a3a30');
          this.fill(ctx, CX + 1, headY + 3, 2, 2, '#3a3a30');
          this.fill(ctx, CX - 1, headY + 3, 1, 1, '#80c0d0');
          this.fill(ctx, CX + 1, headY + 3, 1, 1, '#80c0d0');
          break;
        case 'eyepatch':
        case 'eyepatch_right':
          // Character's right eye = screen-left (CX-1)
          this.fill(ctx, CX - 1, headY + 3, 1, 1, '#0a0a0e');
          this.fill(ctx, CX - 2, headY + 2, 5, 1, '#0a0a0e');
          break;
        case 'earring':
          this.fill(ctx, CX - 4, headY + 5, 1, 1, '#e8c860');
          break;
        case 'mask':
          this.fill(ctx, CX - 3, headY + 5, 7, 3, '#4a5058');
          this.fill(ctx, CX - 1, headY + 6, 2, 1, '#3a4048');
          break;
        case 'monocle':
          this.fill(ctx, CX + 1, headY + 3, 2, 1, '#c8a040');
          this.fill(ctx, CX + 1, headY + 3, 1, 1, '#80b0c8');
          break;
        case 'cigar':
          this.fill(ctx, CX + 1, headY + 6, 3, 1, '#8a5830');
          this.fill(ctx, CX + 4, headY + 6, 1, 1, '#d8b048');
          break;
        case 'necklace':
          this.fill(ctx, CX - 2, headY + 8, 5, 1, '#d8b050');
          this.fill(ctx, CX, headY + 9, 1, 1, '#c8a040');
          break;
        case 'nose_ring':
          this.fill(ctx, CX + 1, headY + 4, 1, 1, '#c8a040');
          break;
        default:
          break;
      }
    }
  }

  /** Face damage remapped to front-view anchors (two eyes, center mouth). */
  private applyOrthoFrontDamage(
    ctx: CanvasRenderingContext2D,
    level: number,
    headY: number,
    torsoTop: number,
    skin: SkinPalette,
  ) {
    const { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;
    const mark = (m: FaceDamageMark) => hasFaceMark(level, m);
    const CX = 11;
    // Hurt eye = character's right = screen-left (matches side/portrait)
    const eyeHurt = CX - 1;
    const eyeY = headY + 3;

    if (mark('cheekCut')) {
      this.fill(ctx, eyeHurt - 1, eyeY + 2, 1, 1, BLOOD2);
      this.fill(ctx, eyeHurt - 1, eyeY + 3, 1, 1, BLOOD);
    }
    if (mark('browBruise')) {
      this.fill(ctx, eyeHurt, eyeY - 1, 1, 1, BRUISE);
      this.fill(ctx, eyeHurt - 1, eyeY - 1, 1, 1, BRUISE2);
    }
    if (mark('socketBruise')) {
      this.fill(ctx, eyeHurt - 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeHurt + 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeHurt, eyeY + 1, 1, 1, BRUISE2);
    }
    if (mark('splitLip')) {
      this.fill(ctx, CX - 1, headY + 6, 2, 1, BLOOD2);
    }
    if (mark('foreheadSwell')) {
      this.fill(ctx, CX - 1, headY + 1, 3, 1, BRUISE);
    }
    if (mark('collarStain')) {
      this.fill(ctx, CX, torsoTop + 1, 1, 1, BLOOD2);
      this.fill(ctx, CX, torsoTop + 2, 1, 1, BLOOD);
    }
    if (mark('blackEye')) {
      this.fill(ctx, eyeHurt, eyeY - 1, 1, 1, BRUISE);
      this.fill(ctx, eyeHurt - 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeHurt + 1, eyeY, 1, 1, BLACKEYE);
      this.fill(ctx, eyeHurt, eyeY + 1, 1, 1, BLACKEYE);
    }
    if (mark('cheekSmear')) {
      this.fill(ctx, eyeHurt - 1, eyeY + 1, 1, 1, BLOOD);
      this.fill(ctx, eyeHurt - 1, eyeY + 2, 1, 1, BLOOD2);
    }
    if (mark('chinNick')) {
      this.fill(ctx, CX, headY + 7, 1, 1, BLOOD2);
    }
    if (mark('tornCloth')) {
      this.fill(ctx, CX - 1, torsoTop + 1, 1, 5, TORN);
      this.fill(ctx, CX, torsoTop + 1, 1, 5, skin.base);
      this.fill(ctx, CX, torsoTop + 3, 1, 2, BLOOD);
    }
  }

  /**
   * Top-down idle — camera directly above, looking down (RPG plan view).
   *
   * Must NOT read as front/back: no face, no hanging arms, no tall body.
   * Compact oval body, round hair disc north, arms out to the sides, two boots south.
   * Same CX=11 + palette as front/back.
   */
  private renderTop(
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    const { skin, hair } = colors;
    const labcoat = a.clothing === 'labcoat';
    const cloth = labcoat ? synthClothing('#d8d8d0') : colors.cloth;
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const build = buildOf(a.gender);
    const bareArms = a.clothing === 'tank';
    const suited = family === 'suit';
    const legColor = suited ? (labcoat ? '#d8d8d0' : cloth.primary) : PANTS;
    const armColor = bareArms ? skin.base : cloth.secondary;

    const CX = 11;
    const shoulderExtra = Math.max(0, build.shoulder) + (family === 'bulk' ? 1 : 0);
    const shoulderTrim = build.shoulder < 0 ? 1 : 0;
    const hipExtra = Math.max(0, build.hip);

    // Compact plan (figure sits mid-frame). North = facing.
    //   y8–12  hair disc
    //   y12–17 torso (+ arms out at y13–15)
    //   y17–19 hips
    //   y20–22 boots
    const headCY = 10; // head disc center
    const torsoY = 13;
    const torsoH = 5;
    const hipY = 18;
    const footY = 21;

    // --- Boots: two short blocks south --------------------------------------
    this.fill(ctx, CX - 3, footY, 2, 2, BOOT);
    this.fill(ctx, CX + 2, footY, 2, 2, BOOT);
    this.fill(ctx, CX - 3, footY + 2, 2, 1, darkenColor(BOOT, 0.2));
    this.fill(ctx, CX + 2, footY + 2, 2, 1, darkenColor(BOOT, 0.2));

    // --- Hips (narrower than shoulders) ------------------------------------
    const hipHalf = 3 + hipExtra;
    this.fill(ctx, CX - hipHalf - 1, hipY, hipHalf * 2 + 3, 3, darkenColor(legColor, 0.15)); // outline
    this.fill(ctx, CX - hipHalf, hipY, hipHalf * 2 + 1, 3, legColor);
    this.fill(ctx, CX, hipY + 1, 1, 2, darkenColor(legColor, 0.3)); // leg split

    // --- Torso plan (wide oval-ish block) ----------------------------------
    const shHalf = 3 + shoulderExtra - shoulderTrim; // 3..5
    const torsoW = shHalf * 2 + 1;
    const torsoX = CX - shHalf;
    // Outline
    this.fill(ctx, torsoX - 1, torsoY, torsoW + 2, torsoH, cloth.outline);
    this.fill(ctx, torsoX, torsoY - 1, torsoW, torsoH + 2, cloth.outline);
    // Fill
    this.fill(ctx, torsoX, torsoY, torsoW, torsoH, cloth.primary);
    // Soft north/south shade (depth, not a face collar)
    this.fill(ctx, torsoX + 1, torsoY, torsoW - 2, 1, darkenColor(cloth.primary, 0.15));
    this.fill(ctx, torsoX + 1, torsoY + torsoH - 1, torsoW - 2, 1, darkenColor(cloth.primary, 0.2));
    // Center spine/placket (N–S line only — no V-neck)
    if (family === 'bulk') {
      this.fill(ctx, torsoX + 1, torsoY + 1, torsoW - 2, 1, darkenColor(cloth.primary, 0.22));
      this.fill(ctx, torsoX + 1, torsoY + 3, torsoW - 2, 1, darkenColor(cloth.primary, 0.22));
    } else {
      const seam = labcoat ? '#3a3a42' : darkenColor(cloth.primary, 0.3);
      this.fill(ctx, CX, torsoY + 1, 1, torsoH - 2, seam);
    }
    if (family === 'drape') {
      this.fill(ctx, torsoX - 1, torsoY + 1, 1, torsoH - 1, darkenColor(cloth.primary, 0.2));
      this.fill(ctx, torsoX + torsoW, torsoY + 1, 1, torsoH - 1, darkenColor(cloth.primary, 0.2));
    }

    // --- Arms OUT to the sides (not hanging) --------------------------------
    // Horizontal stubs at mid-torso, mirrored.
    const armY = torsoY + 1;
    const armH = 3;
    const armW = 3;
    const leftArmX = torsoX - armW;
    const rightArmX = torsoX + torsoW;
    this.fill(ctx, leftArmX - 1, armY, armW + 1, armH, cloth.outline);
    this.fill(ctx, rightArmX, armY, armW + 1, armH, cloth.outline);
    this.fill(ctx, leftArmX, armY, armW, armH, armColor);
    this.fill(ctx, rightArmX, armY, armW, armH, armColor);
    // Hands at outer tips (skin)
    this.fill(ctx, leftArmX, armY + 1, 1, 1, skin.base);
    this.fill(ctx, rightArmX + armW - 1, armY + 1, 1, 1, skin.base);

    // --- Head disc (NORTH) — almost pure hair from above --------------------
    // 5×5-ish rounded disc. NO face window. Tiny skin tip = facing only.
    const hairless = a.hairStyle === 'bald' || a.hairStyle === 'shaved';
    const coversHair = a.headwear === 'helmet' || a.headwear === 'hardhat'
      || a.headwear === 'hood' || a.headwear === 'beanie' || a.headwear === 'turban'
      || a.headwear === 'bowler' || a.headwear === 'top_hat' || a.headwear === 'ushanka' || a.headwear === 'hijab';
    const r = 3; // disc radius in px from center
    // Outline ring
    this.fill(ctx, CX - r, headCY - r + 1, r * 2 + 1, r * 2 - 1, skin.outline);
    this.fill(ctx, CX - r + 1, headCY - r, r * 2 - 1, r * 2 + 1, skin.outline);

    if (coversHair) {
      // Headwear fills the disc (no hair showing)
      this.orthoTopHeadwear(ctx, a.headwear, cloth, CX - r + 1, headCY - r, r * 2 - 1, r * 2 + 1, CX);
    } else if (hairless) {
      // Bare scalp — skin disc + slight crown shade
      this.fill(ctx, CX - r + 1, headCY - r + 1, r * 2 - 1, r * 2 - 1, skin.base);
      this.fill(ctx, CX - r + 2, headCY - r + 2, r * 2 - 3, r * 2 - 3, skin.shadow);
      this.fill(ctx, CX, headCY - r - 1, 1, 1, skin.shadow); // facing tip
    } else {
      // Solid hair disc (THIS is what you see from above)
      const hairFill = a.hairStyle === 'buzz' ? hair.shadow : hair.base;
      this.fill(ctx, CX - r + 1, headCY - r + 1, r * 2 - 1, r * 2 - 1, hairFill);
      this.fill(ctx, CX - r + 2, headCY - r, r * 2 - 3, 1, hair.highlight); // north sheen
      if (a.hairStyle === 'mohawk') {
        // Stripe down the center N–S
        this.fill(ctx, CX - 1, headCY - r - 1, 3, r * 2 + 2, hair.base);
        this.fill(ctx, CX - 1, headCY - r - 1, 3, 1, hair.highlight);
      } else if (a.hairStyle === 'afro') {
        this.fill(ctx, CX - r, headCY - r + 1, r * 2 + 1, r * 2 - 1, hairFill);
        this.fill(ctx, CX - 3, headCY + r, 7, 2, hair.shadow);
      } else if (a.hairStyle === 'long' || a.hairStyle === 'curly' || a.hairStyle === 'wavy'
        || a.hairStyle === 'long_bangs' || a.hairStyle === 'long_wavy' || a.hairStyle === 'curly_long'
        || a.hairStyle === 'locs' || a.hairStyle === 'braids') {
        this.fill(ctx, CX - r, headCY - r + 1, r * 2 + 1, r * 2 - 1, hairFill);
        this.fill(ctx, CX - 2, headCY + r, 5, 2, hair.shadow);
        if (a.hairStyle === 'locs' || a.hairStyle === 'braids') {
          for (let x = CX - 2; x <= CX + 2; x += 2) this.fill(ctx, x, headCY - 1, 1, r + 3, hair.outline);
        }
      } else if (a.hairStyle === 'ponytail') {
        this.fill(ctx, CX - 1, headCY + r, 3, 2, hair.shadow);
      } else if (a.hairStyle === 'pigtails') {
        this.fill(ctx, CX - 3, headCY + r, 2, 2, hair.shadow);
        this.fill(ctx, CX + 2, headCY + r, 2, 2, hair.shadow);
      } else if (a.hairStyle === 'mullet' || a.hairStyle === 'bob') {
        this.fill(ctx, CX - 2, headCY + r, 5, 2, hair.shadow);
      } else if (a.hairStyle === 'bun') {
        this.fill(ctx, CX - 1, headCY - 1, 3, 3, hair.highlight);
      } else if (a.hairStyle === 'space_buns') {
        this.fill(ctx, CX - 3, headCY - 1, 2, 2, hair.highlight);
        this.fill(ctx, CX + 2, headCY - 1, 2, 2, hair.highlight);
      } else if (a.hairStyle === 'side_braid') {
        this.fill(ctx, CX + 2, headCY + r - 1, 1, 3, hair.shadow);
      } else if (a.hairStyle === 'cornrows') {
        for (let x = CX - 2; x <= CX + 2; x += 2) this.fill(ctx, x, headCY - r + 1, 1, r * 2 - 1, hair.outline);
      } else if (a.hairStyle === 'coils') {
        for (let x = CX - 2; x <= CX + 2; x += 2) this.fill(ctx, x, headCY, 1, 1, hair.shadow);
      } else if (a.hairStyle === 'pompadour') {
        this.fill(ctx, CX - 2, headCY - r - 1, 5, 2, hair.base);
        this.fill(ctx, CX - 1, headCY - r - 1, 3, 1, hair.highlight);
      }
      // Facing tip: 1px skin north of hair (direction only — not a face)
      this.fill(ctx, CX, headCY - r - 1, 1, 1, skin.shadow);
    }

    // Non-covering headwear (cap brim etc.) drawn over hair
    if (!coversHair && a.headwear && a.headwear !== 'none') {
      this.orthoTopHeadwear(ctx, a.headwear, cloth, CX - r + 1, headCY - r, r * 2 - 1, r * 2 + 1, CX);
    }

    // Accessories: a north-rim tick (eyewear) or south charm (necklace).
    if (a.accessories.includes('shades') || a.accessories.includes('glasses')
      || a.accessories.includes('visor') || a.accessories.includes('goggles')
      || a.accessories.includes('monocle')) {
      this.fill(ctx, CX - 2, headCY - r + 1, 5, 1,
        a.accessories.includes('monocle') ? '#c8a040' : '#101018');
    }
    if (a.accessories.includes('necklace')) {
      this.fill(ctx, CX - 1, headCY + r, 3, 1, '#d8b050');
    }

    if (damage >= 2) this.fill(ctx, CX - 1, torsoY + 2, 1, 1, FACE_DAMAGE.BLOOD2);
    if (damage >= 3) this.fill(ctx, CX - 1, torsoY + 3, 1, 2, FACE_DAMAGE.TORN);

    return canvas;
  }

  /** Top-view headwear — plan shapes over the head disc (north = facing). */
  private orthoTopHeadwear(
    ctx: CanvasRenderingContext2D,
    type: string,
    cloth: ResolvedClothing,
    hx: number, hy: number, hw: number, hh: number,
    CX: number,
  ) {
    switch (type) {
      case 'helmet':
        this.fill(ctx, hx - 1, hy, hw + 2, hh, '#6a7078');
        this.fill(ctx, hx, hy, hw, 1, '#8a9098');
        this.fill(ctx, CX - 1, hy, 3, 1, '#4a5058'); // forward rim
        return;
      case 'hardhat':
        this.fill(ctx, hx - 1, hy, hw + 2, hh - 1, '#d8c030');
        this.fill(ctx, hx - 2, hy + 2, hw + 4, 2, '#b0a028');
        this.fill(ctx, hx, hy, 3, 1, '#f0d848');
        return;
      case 'cap':
      case 'pilot_cap':
        // Crown over disc + brim sticking north
        this.fill(ctx, hx - 1, hy + 1, hw + 2, hh - 1, cloth.primary);
        this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
        return;
      case 'hijab':
        this.fill(ctx, hx - 1, hy, hw + 2, hh + 1, cloth.primary);
        this.fill(ctx, hx, hy, hw, 1, lightenColor(cloth.primary, 0.12));
        this.fill(ctx, CX - 1, hy + 1, 3, 1, darkenColor(cloth.primary, 0.3));
        return;
      case 'beanie':
      case 'hood':
        this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.primary);
        this.fill(ctx, hx, hy, hw, 1, lightenColor(cloth.primary, 0.12));
        return;
      case 'fedora':
      case 'cowboy':
      case 'tricorn': {
        const brim = type === 'cowboy' ? '#8a5c34' : darkenColor(cloth.primary, 0.15);
        const crown = type === 'cowboy' ? '#a87040' : cloth.primary;
        this.fill(ctx, hx - 2, hy + 1, hw + 4, hh - 1, brim);
        this.fill(ctx, hx, hy, hw, hh - 1, crown);
        return;
      }
      case 'bandana':
        this.fill(ctx, hx - 1, hy + 2, hw + 2, 2, cloth.accent);
        return;
      case 'turban':
        this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.secondary);
        this.fill(ctx, CX - 1, hy + 1, 3, 1, cloth.accent);
        return;
      case 'beret':
        this.fill(ctx, hx - 1, hy + 1, hw + 1, hh - 1, cloth.primary);
        this.fill(ctx, CX, hy + 1, 1, 1, cloth.accent);
        return;
      case 'headset':
        this.fill(ctx, hx - 1, hy + 2, 1, 2, '#303030');
        this.fill(ctx, hx + hw, hy + 2, 1, 2, '#303030');
        this.fill(ctx, hx, hy + 2, hw, 1, '#303030');
        return;
      case 'goggles_up':
        this.fill(ctx, hx, hy + 1, hw, 1, '#403020');
        this.fill(ctx, CX - 1, hy + 1, 3, 1, '#80c0d0');
        return;
      case 'visor_hat':
        this.fill(ctx, hx, hy + 2, hw, 1, cloth.secondary);
        this.fill(ctx, hx, hy + 1, hw, 1, cloth.primary);
        return;
      case 'bowler':
        this.fill(ctx, hx - 1, hy + 1, hw + 2, hh - 1, darkenColor(cloth.primary, 0.2));
        this.fill(ctx, hx, hy, hw, hh - 1, cloth.primary);
        return;
      case 'top_hat':
        this.fill(ctx, hx - 1, hy + 2, hw + 2, hh - 2, darkenColor(cloth.primary, 0.25));
        this.fill(ctx, hx + 1, hy, hw - 2, hh - 1, cloth.primary);
        return;
      case 'ushanka':
        this.fill(ctx, hx - 1, hy, hw + 2, hh, cloth.secondary);
        this.fill(ctx, hx - 1, hy + 2, 2, 2, cloth.primary);
        this.fill(ctx, hx + hw - 1, hy + 2, 2, 2, cloth.primary);
        return;
      case 'headband':
        this.fill(ctx, hx, hy + 2, hw, 1, cloth.accent);
        return;
      default:
        return;
    }
  }

  private resolveColors(a: WalkerAppearance) {
    return {
      skin: resolveSkin(a.skinTone),
      hair: resolveHair(a.hairColor),
      cloth: resolveClothing(a.clothingColor),
    };
  }

  // --------------------------------------------------------------------------

  private renderPose(
    pose: Pose,
    a: WalkerAppearance,
    colors: { skin: SkinPalette; hair: HairPalette; cloth: ResolvedClothing },
    damage = 0,
  ): HTMLCanvasElement {
    const W = AvatarWalkerGenerator.FRAME_W;
    const H = AvatarWalkerGenerator.FRAME_H;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    const { skin, hair, cloth } = colors;
    const { HIP_X, HIP_Y, FOOT_Y, SHOULDER_Y } = AvatarWalkerGenerator;
    const bob = pose.bob;
    // Head can decouple from body bob (idle chest-rise). Default = ride with body.
    const headY = bob + (pose.headBob ?? 0);
    const family: GarmentFamily = GARMENT_FAMILY[a.clothing] ?? 'slim';
    const build = buildOf(a.gender);

    // Suits dress the legs in the garment; every other family wears dark pants.
    const suited = family === 'suit';
    // Labcoat accent: white with an open front, regardless of colorway.
    const labcoat = a.clothing === 'labcoat';
    const torsoCloth: ResolvedClothing = labcoat
      ? synthClothing('#d8d8d0')
      : cloth;
    const legColor = suited ? (labcoat ? '#d8d8d0' : cloth.primary) : PANTS;
    const legOutline = suited ? cloth.outline : PANTS_OUTLINE;
    // Bare-armed garments show skin on the arms (tank/tshirt/scoop/vneck).
    const bareArms = a.clothing === 'tank';
    const armColor = bareArms ? skin.base : torsoCloth.secondary;
    const backArmColor = bareArms ? skin.shadow : darkenColor(torsoCloth.secondary, 0.3);

    // ========================================================================
    // BODY — the LIMBS are drawn mirrored about the head's centre column
    // (`x -> 23 - x`) so the near arm swings BEHIND the chest (the walk that
    // reads forward). The TORSO and the HEAD (below) are drawn STRAIGHT
    // (right-facing), so the head + chest read as one direction while the
    // arms/legs keep the mirrored walk swing. Directional strikes negate their
    // horizontal offsets (MOVE_POSES/COMBAT_POSES) so they still point forward
    // under this limb mirror. (WALKER_FACING_OVERHAUL — the surgical fix.)
    //
    // Paint order is unchanged from a single wrapping mirror: the limbs behind
    // the torso, then the torso, then the limbs over it — so this is byte-for-
    // byte identical to the old "mirror everything, cancel the torso" form, just
    // without the self-cancelling round trip.
    // ========================================================================

    // --- Limbs BEHIND the torso (mirrored): back leg + back arm ---
    ctx.save();
    ctx.translate(23, 0);
    ctx.scale(-1, 1);
    this.limb(ctx, HIP_X, HIP_Y, HIP_X + pose.backLeg, FOOT_Y - pose.backLegLift, 3,
      darkenColor(legColor, 0.25), legOutline);
    this.foot(ctx, HIP_X + pose.backLeg, FOOT_Y - pose.backLegLift, darkenColor(BOOT, 0.1));
    const backArmLift = pose.backArmLift ?? 0;
    this.limb(ctx, 9, SHOULDER_Y + bob, 9 + pose.backArm, SHOULDER_Y + 6 + bob - backArmLift, 2,
      backArmColor, torsoCloth.outline);
    ctx.restore();

    // --- Torso: silhouette family painter, drawn straight (right-facing,
    //     same direction as the head) ---
    this.torso(ctx, bob, family, a.clothing, torsoCloth, skin, build);
    this.stampCreed(ctx, a, 13, 15 + bob);

    // --- Limbs OVER the torso (mirrored): front leg + hems + front arm ---
    ctx.save();
    ctx.translate(23, 0);
    ctx.scale(-1, 1);
    this.limb(ctx, HIP_X, HIP_Y, HIP_X + pose.frontLeg, FOOT_Y - pose.frontLegLift, 3,
      legColor, legOutline);
    this.foot(ctx, HIP_X + pose.frontLeg, FOOT_Y - pose.frontLegLift, BOOT);
    // Drape hems flare OVER the upper legs (drawn after them).
    if (family === 'drape') {
      this.drapeHem(ctx, bob, a.clothing, torsoCloth);
    }
    if (a.clothing === 'coat') {
      // Coat = longer hem: garment continues over hips.
      this.fill(ctx, 8, 20 + bob, 6, 1, torsoCloth.primary);
      this.fill(ctx, 8, 21 + bob, 5, 1, darkenColor(torsoCloth.primary, 0.2));
    }
    // Front arm + hand — the near, visible arm (`frontArmLift` raises the hand
    // above the shoulder for a thrown punch / raised fist of victory).
    const frontArmLift = pose.frontArmLift ?? 0;
    this.limb(ctx, 13, SHOULDER_Y + 1 + bob, 13 + pose.frontArm, SHOULDER_Y + 7 + bob - frontArmLift, 2,
      armColor, torsoCloth.outline);
    this.fill(ctx, 13 + pose.frontArm - 1, SHOULDER_Y + 7 + bob - frontArmLift, 2, 2, skin.base); // hand
    ctx.restore();

    // ========================================================================
    // HEAD (un-mirrored — keeps its own right-facing look)
    // Neck/collar live in BODY space (`bob`) so a planted head over a risen
    // torso shortens the neck — the chest-rise inhale read. Head layers use
    // `headY` (= bob + headBob).
    // ========================================================================
    this.fill(ctx, 10, 11 + bob, 3, 2, skin.shadow); // neck
    if (a.clothing === 'turtleneck') {
      // Turtleneck accent: the collar climbs the neck.
      this.fill(ctx, 10, 11 + bob, 3, 2, torsoCloth.primary);
    }
    if (a.clothing === 'hoodie') {
      // Hood-down pixel bump behind the neck.
      this.fill(ctx, 8, 10 + bob, 2, 2, torsoCloth.primary);
      this.fill(ctx, 8, 12 + bob, 2, 1, darkenColor(torsoCloth.primary, 0.25));
    }
    this.head(ctx, headY, skin);
    if (a.headwear !== 'hijab') this.hair(ctx, headY, a.hairStyle, hair);
    this.face(ctx, headY, skin);
    this.facialHair(ctx, headY, a.facialHair, hair, skin);
    this.headwear(ctx, headY, a.headwear, cloth);
    this.accessories(ctx, headY, a.accessories);

    // ANIMATION FOLLOWUP: bake battle damage (blood/bruises/torn cloth) on top,
    // scaling with the level — the avatar equivalent of a ship's damageLevel.
    if (damage > 0) this.applyDamage(ctx, damage, bob, headY, colors.skin);

    return canvas;
  }

  /**
   * Progressive battle damage on face + torso (0–3). Deterministic — no RNG.
   * Implements the shared `faceDamage` vocabulary on right-facing
   * 24×28 geometry — same marks/palette/escalation as PortraitDamage.
   * Hurt eye = the single profile eye. Face marks use `headY`; torso/collar
   * use `bob` (chest-rise decouples them).
   */
  private applyDamage(ctx: CanvasRenderingContext2D, level: number, bob: number, headY: number, skin: SkinPalette): void {
    const { BLOOD, BLOOD2, BRUISE, BRUISE2, BLACKEYE, TORN } = FACE_DAMAGE;
    const mark = (m: FaceDamageMark) => hasFaceMark(level, m);

    // Face anchors (right-facing) — match `face()`.
    const eyeX = 13;
    const eyeY = 6 + headY;
    const browY = 5 + headY;
    const mouthY = 9 + headY;
    const cheekX = 14; // forward of the eye (toward the nose)
    const cheekY = 8 + headY;

    // --- L1: cheek cut + brow bruise ----------------------------------------
    if (mark('cheekCut')) {
      this.fill(ctx, cheekX, cheekY, 1, 1, BLOOD2);
      this.fill(ctx, cheekX, cheekY + 1, 1, 1, BLOOD);
    }
    if (mark('browBruise')) {
      this.fill(ctx, 12, browY, 1, 1, BRUISE);
      this.fill(ctx, 13, browY, 1, 1, BRUISE2);
    }

    // --- L2: socket (same eye), worsen cut, lip, forehead, collar -----------
    if (mark('socketBruise')) {
      // Bag + corners — never a blood trail from the pupil.
      this.fill(ctx, eyeX - 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeX + 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeX, eyeY + 1, 1, 1, BRUISE2);
      this.fill(ctx, eyeX + 1, eyeY + 1, 1, 1, BRUISE);
    }
    if (mark('cheekWorsen')) {
      this.fill(ctx, cheekX, cheekY + 2, 1, 1, BLOOD);
      this.fill(ctx, cheekX - 1, cheekY + 1, 1, 1, BLOOD);
    }
    if (mark('splitLip')) {
      this.fill(ctx, 13, mouthY, 2, 1, BLOOD2);
    }
    if (mark('foreheadSwell')) {
      this.fill(ctx, 12, 4 + headY, 2, 1, BRUISE);
    }
    if (mark('collarStain')) {
      this.fill(ctx, 12, 13 + bob, 1, 1, BLOOD2);
      this.fill(ctx, 12, 14 + bob, 1, 1, BLOOD);
    }

    // --- L3: mottled black eye (same eye), smear, chin, torn cloth ----------
    if (mark('blackEye')) {
      // Mottled bruise — leave the eye pixel itself alone.
      this.fill(ctx, eyeX, eyeY - 1, 1, 1, BRUISE);
      this.fill(ctx, eyeX - 1, eyeY, 1, 1, BRUISE);
      this.fill(ctx, eyeX + 1, eyeY, 1, 1, BLACKEYE);
      this.fill(ctx, eyeX, eyeY + 1, 1, 1, BLACKEYE);
      this.fill(ctx, eyeX + 1, eyeY + 1, 1, 1, BRUISE);
      this.fill(ctx, eyeX - 1, eyeY + 1, 1, 1, BRUISE2);
    }
    if (mark('cheekSmear')) {
      this.fill(ctx, 14, 7 + headY, 1, 1, BLOOD);
      this.fill(ctx, 15, 8 + headY, 1, 1, BLOOD2);
      this.fill(ctx, 14, 9 + headY, 1, 1, BLOOD);
    }
    if (mark('chinNick')) {
      this.fill(ctx, 13, 10 + headY, 1, 1, BLOOD2);
    }
    if (mark('tornCloth')) {
      const tearX = 11;
      const tearY = 13 + bob;
      this.fill(ctx, tearX - 1, tearY, 1, 5, TORN);
      this.fill(ctx, tearX + 1, tearY + 1, 1, 4, TORN);
      this.fill(ctx, tearX, tearY, 1, 5, skin.base);
      this.fill(ctx, tearX, tearY + 1, 1, 1, skin.shadow);
      this.fill(ctx, tearX, tearY + 3, 1, 2, BLOOD);
      this.fill(ctx, tearX, tearY + 5, 1, 1, BLOOD2);
      // Walker-only body stains (portrait is a bust — tear is the cloth read).
      this.fill(ctx, 14, 12 + bob, 1, 1, BLOOD);
      this.fill(ctx, 9, 14 + bob, 1, 2, BLOOD);
      this.fill(ctx, 9, 16 + bob, 1, 1, BLOOD);
    }
  }

  // --------------------------------------------------------------------------
  // Torso silhouette families — all in MIRRORED body space
  // --------------------------------------------------------------------------

  /**
   * Draw the torso in its silhouette family. Mirrored-space geometry: core
   * x8..13, chest bulge x14..15, back (spine) at x8, rows y12..19 (+bob).
   */
  private torso(
    ctx: CanvasRenderingContext2D,
    bob: number,
    family: GarmentFamily,
    garment: string,
    cloth: ResolvedClothing,
    skin: SkinPalette,
    build: BodyBuild,
  ) {
    const wide = family === 'bulk' ? 1 : 0; // bulk: +1px wider torso

    // Gender build: shoulder rows (y12..14) extend/shrink at the BACK edge;
    // hip rows (y17..19) extend at the back (female +1).
    const shoulderBack = 8 - wide - Math.max(0, build.shoulder);
    const shoulderTrim = build.shoulder < 0 ? 1 : 0;

    // Core garment block (outlined), family-width.
    this.rectOutlined(ctx, 8 - wide, 12 + bob, 6 + wide, 8, cloth.primary, cloth.outline);

    // Shoulder extension/trim (top 3 rows).
    if (build.shoulder > 0) {
      this.fill(ctx, shoulderBack, 12 + bob, 1, 3, cloth.primary);
      this.fill(ctx, shoulderBack - 1, 12 + bob, 1, 3, cloth.outline);
    } else if (shoulderTrim) {
      // Female: −1px shoulder — carve the top-back corner back to outline.
      this.fill(ctx, 8 - wide, 12 + bob, 1, 2, cloth.outline);
    }
    // Hip extension (bottom 3 rows).
    if (build.hip > 0) {
      this.fill(ctx, 8 - wide - 1, 17 + bob, 1, 3, cloth.primary);
      this.fill(ctx, 8 - wide - 2, 17 + bob, 1, 3, cloth.outline);
    }

    // Forward chest bulge — the key silhouette cue for the facing side.
    this.fill(ctx, 14, 13 + bob, 1, 4, cloth.secondary);            // lit chest front
    this.fill(ctx, 15, 13 + bob, 1, 4, cloth.outline);             // chest front outline
    this.fill(ctx, 14, 12 + bob, 1, 1, cloth.outline);            // bulge top cap
    this.fill(ctx, 14, 17 + bob, 1, 1, cloth.outline);            // bulge bottom cap
    if (build.chest) {
      // Female: 2px chest hint — brighter, higher bulge px.
      this.fill(ctx, 14, 13 + bob, 1, 2, cloth.accent);
    }

    // Back in deep shadow → the spine side reads as "behind".
    this.fill(ctx, 8 - wide, 12 + bob, 2, 8, darkenColor(cloth.primary, 0.34));

    // Family treatments + per-garment accents (≤3px each).
    switch (family) {
      case 'slim': {
        // Collar notch + placket (the classic look).
        this.fill(ctx, 12, 12 + bob, 2, 1, cloth.accent);
        this.fill(ctx, 12, 13 + bob, 1, 5, cloth.accent);
        if (garment === 'vneck' || garment === 'scoop') {
          // Skin notch at the collar.
          this.fill(ctx, 12, 12 + bob, 2, 1, skin.base);
          if (garment === 'scoop') this.fill(ctx, 12, 13 + bob, 2, 1, skin.shadow);
        } else if (garment === 'tank') {
          // Bare shoulders + strap px.
          this.fill(ctx, 9, 12 + bob, 2, 1, skin.base);
          this.fill(ctx, 12, 12 + bob, 1, 1, cloth.primary);
        } else if (garment === 'polo') {
          this.fill(ctx, 12, 12 + bob, 2, 1, lightenColor(cloth.accent, 0.2));
        } else if (garment === 'turtleneck') {
          this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, 0.2));
        }
        break;
      }
      case 'layered': {
        // +1px torso outline rim down the back.
        this.fill(ctx, 7 - wide - Math.max(0, build.shoulder), 12 + bob, 1, 8, cloth.outline);
        if (garment === 'coat' || garment === 'buttonup') {
          // Lapels: two accent px at the collar.
          this.fill(ctx, 12, 12 + bob, 1, 1, cloth.accent);
          this.fill(ctx, 13, 13 + bob, 1, 1, cloth.accent);
        } else {
          // Zip line (jacket / hoodie).
          this.fill(ctx, 12, 12 + bob, 1, 6, cloth.accent);
        }
        break;
      }
      case 'suit': {
        // Full-body garment: collar px + seam.
        this.fill(ctx, 12, 12 + bob, 2, 1, cloth.accent);
        if (garment === 'overalls') {
          // Straps + bib over a lighter shirt row.
          this.fill(ctx, 9, 12 + bob, 4, 1, lightenColor(cloth.secondary, 0.25));
          this.fill(ctx, 10, 12 + bob, 1, 2, cloth.outline);
          this.fill(ctx, 12, 12 + bob, 1, 2, cloth.outline);
        } else if (garment === 'labcoat') {
          // Open front: dark inner line down the chest.
          this.fill(ctx, 12, 13 + bob, 1, 5, '#3a3a42');
        } else if (garment === 'hazmat') {
          this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, 0.22));
          this.fill(ctx, 10, 15 + bob, 4, 1, cloth.accent);
        } else if (garment === 'racer') {
          this.fill(ctx, 12, 13 + bob, 1, 1, cloth.accent);
          this.fill(ctx, 13, 14 + bob, 1, 1, cloth.accent);
          this.fill(ctx, 13, 15 + bob, 1, 1, lightenColor(cloth.primary, 0.15));
        } else if (garment === 'vacsuit') {
          this.fill(ctx, 11, 12 + bob, 3, 1, darkenColor(cloth.primary, 0.22));
          this.fill(ctx, 11, 15 + bob, 3, 3, cloth.secondary);
        } else if (garment === 'flightsuit') {
          this.fill(ctx, 12, 13 + bob, 1, 5, darkenColor(cloth.primary, 0.25));
          this.fill(ctx, 13, 14 + bob, 2, 2, cloth.accent); // chest patch (lit side)
        } else {
          // Jumpsuit / uniform seam down the front.
          this.fill(ctx, 12, 13 + bob, 1, 5, darkenColor(cloth.primary, 0.25));
        }
        break;
      }
      case 'bulk': {
        // Plate shading band across the middle.
        this.fill(ctx, 8 - wide, 14 + bob, 7 + wide, 1, darkenColor(cloth.primary, 0.22));
        this.fill(ctx, 8 - wide, 16 + bob, 7 + wide, 1, darkenColor(cloth.primary, 0.22));
        if (garment === 'armor') {
          // Pauldron px at the shoulder.
          this.fill(ctx, 8 - wide, 12 + bob, 2, 1, lightenColor(cloth.accent, 0.15));
          this.fill(ctx, 8 - wide, 13 + bob, 1, 1, cloth.accent);
        } else {
          // Vest: base shirt shows at the shoulders + darker front panel.
          this.fill(ctx, 9, 12 + bob, 4, 1, lightenColor(cloth.secondary, 0.3));
          this.fill(ctx, 10, 14 + bob, 3, 5, darkenColor(cloth.primary, 0.18));
        }
        break;
      }
      case 'drape': {
        if (garment === 'apron') {
          // Bib panel + neck strap.
          this.fill(ctx, 11, 13 + bob, 3, 5, lightenColor(cloth.secondary, 0.2));
          this.fill(ctx, 12, 12 + bob, 1, 1, cloth.outline);
        } else if (garment === 'poncho') {
          // Diagonal fold line.
          this.fill(ctx, 9, 14 + bob, 1, 1, cloth.accent);
          this.fill(ctx, 10, 15 + bob, 1, 1, cloth.accent);
          this.fill(ctx, 11, 16 + bob, 1, 1, cloth.accent);
        } else {
          // Robe: deep center fold.
          this.fill(ctx, 11, 13 + bob, 1, 6, darkenColor(cloth.primary, 0.3));
        }
        break;
      }
    }

    // Waist/belt line separates torso from the striding legs (skipped for
    // drape — the hem flows over it; suits keep a utility belt).
    if (family !== 'drape') {
      this.fill(ctx, 9, 18 + bob, 5, 1, darkenColor(cloth.outline, 0.05));
      this.fill(ctx, 12, 18 + bob, 2, 1, cloth.accent); // buckle, toward the front
    }
  }

  /** Drape family: flared hem over the upper legs. Mirrored space. */
  private drapeHem(ctx: CanvasRenderingContext2D, bob: number, garment: string, cloth: ResolvedClothing) {
    const hemColor = garment === 'apron' ? lightenColor(cloth.secondary, 0.2) : cloth.primary;
    this.fill(ctx, 8, 19 + bob, 7, 1, hemColor);
    this.fill(ctx, 7, 20 + bob, 8, 1, hemColor);
    this.fill(ctx, 7, 21 + bob, 8, 1, darkenColor(hemColor, 0.22));
    this.fill(ctx, 6, 21 + bob, 1, 1, cloth.outline);
    this.fill(ctx, 15, 21 + bob, 1, 1, cloth.outline);
  }

  // --------------------------------------------------------------------------
  // Primitive drawing helpers
  // --------------------------------------------------------------------------

  private stampCreed(
    ctx: CanvasRenderingContext2D,
    a: WalkerAppearance,
    ox: number,
    oy: number,
  ): void {
    if (!a.factionArchetype) return;
    dressWalkerCreed(
      (x, y, color) => this.fill(ctx, x, y, 1, 1, color),
      a.factionArchetype,
      ox,
      oy,
    );
  }

  private fill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  /** Draw a filled rect with a 1px outline. */
  private rectOutlined(
    ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, outline: string,
  ) {
    this.fill(ctx, x - 1, y - 1, w + 2, h + 2, outline);
    this.fill(ctx, x, y, w, h, fill);
  }

  /** Rasterize a thick line from (x0,y0) to (x1,y1), outlined. */
  private limb(
    ctx: CanvasRenderingContext2D,
    x0: number, y0: number, x1: number, y1: number,
    width: number, color: string, outline: string,
  ) {
    const steps = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    const half = width / 2;
    // Outline pass (slightly wider)
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      this.fill(ctx, cx - half, cy - half, width + 1, width + 1, outline);
    }
    // Colour pass
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      this.fill(ctx, cx - half + 0.5, cy - half + 0.5, width, width, color);
    }
  }

  private foot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
    // Boot pointing in facing (right) direction
    this.fill(ctx, x - 1, y, 4, 2, color);
  }

  /**
   * Chunky rounded-rect head (1px crown/chin chamfer). Matches the bust's
   * squared skull so bald/shaved don't read as egg vs brick.
   */
  private headBlock(
    ctx: CanvasRenderingContext2D,
    x: number, y: number, w: number, h: number,
    skin: SkinPalette,
  ) {
    // Fill: inset 1px on the first and last rows.
    for (let row = 0; row < h; row++) {
      const inset = (row === 0 || row === h - 1) ? 1 : 0;
      this.fill(ctx, x + inset, y + row, w - inset * 2, 1, skin.base);
    }
    // Outline around the chamfered silhouette.
    this.fill(ctx, x + 1, y - 1, w - 2, 1, skin.outline);       // top
    this.fill(ctx, x + 1, y + h, w - 2, 1, skin.outline);        // bottom
    this.fill(ctx, x - 1, y + 1, 1, h - 2, skin.outline);        // left
    this.fill(ctx, x + w, y + 1, 1, h - 2, skin.outline);        // right
    this.fill(ctx, x, y, 1, 1, skin.outline);                    // TL
    this.fill(ctx, x + w - 1, y, 1, 1, skin.outline);            // TR
    this.fill(ctx, x, y + h - 1, 1, 1, skin.outline);            // BL
    this.fill(ctx, x + w - 1, y + h - 1, 1, 1, skin.outline);    // BR
  }

  private head(ctx: CanvasRenderingContext2D, bob: number, skin: SkinPalette) {
    const x = 8;
    const y = 3 + bob;
    this.headBlock(ctx, x, y, 7, 8, skin);
    // Cheek/jaw shadow on the back (left) side — skip chamfered corners
    this.fill(ctx, x, y + 1, 1, 6, skin.shadow);
    // Forehead highlight
    this.fill(ctx, 12, y, 2, 2, skin.highlight);
  }

  private face(ctx: CanvasRenderingContext2D, bob: number, skin: SkinPalette) {
    // Nose bump on the right edge (facing direction)
    this.fill(ctx, 15, 7 + bob, 1, 2, skin.shadow);
    // Eye
    this.fill(ctx, 13, 6 + bob, 1, 1, '#20202a');
    // Brow
    this.fill(ctx, 12, 5 + bob, 2, 1, skin.deep);
    // Mouth
    this.fill(ctx, 13, 9 + bob, 2, 1, skin.deep);
  }

  /** Suit-family accent shared by idle/ortho and the compact sit/KO/sleep poses. */
  private suitMark(
    ctx: CanvasRenderingContext2D,
    garment: string,
    cloth: ResolvedClothing,
    x: number, y: number, h: number,
  ) {
    if (garment === 'labcoat') {
      this.fill(ctx, x, y, 1, h, '#3a3a42');
    } else if (garment === 'flightsuit') {
      this.fill(ctx, x, y, 1, h, darkenColor(cloth.primary, 0.25));
      this.fill(ctx, x - 2, y + 1, 2, 1, cloth.accent);
    } else if (garment === 'hazmat') {
      this.fill(ctx, x - 1, y + Math.max(0, (h / 2) | 0), 3, 1, cloth.accent);
    } else if (garment === 'racer') {
      this.fill(ctx, x - 1, y, 1, 1, cloth.accent);
      this.fill(ctx, x, y + 1, 1, 1, cloth.accent);
      this.fill(ctx, x + 1, y + 2, 1, 1, lightenColor(cloth.primary, 0.15));
    } else if (garment === 'vacsuit') {
      this.fill(ctx, x - 1, y + 1, 3, Math.max(2, h - 2), cloth.secondary);
    } else {
      this.fill(ctx, x, y, 1, h, darkenColor(cloth.primary, 0.25));
    }
  }

  /**
   * Tiny-head hair + hat for prone / sit / sleep. Same identity language as
   * the standing `hair()` / `headwear()` painters, scaled to a 5–6px skull.
   */
  private compactCrown(
    ctx: CanvasRenderingContext2D,
    a: WalkerAppearance,
    hair: HairPalette,
    cloth: ResolvedClothing,
    hx: number, hy: number, hw: number,
  ) {
    const style = a.hairStyle;
    const hat = a.headwear;
    const covers = hat === 'helmet' || hat === 'hardhat' || hat === 'hood'
      || hat === 'beanie' || hat === 'turban' || hat === 'bowler'
      || hat === 'top_hat' || hat === 'ushanka' || hat === 'hijab';

    if (style === 'shaved') {
      this.fill(ctx, hx + 1, hy, hw - 2, 1, hair.shadow);
    } else if (style !== 'bald' && !covers) {
      const buzz = style === 'buzz';
      this.fill(ctx, hx, hy, hw, 1, buzz ? hair.shadow : hair.base);
      if (!buzz) this.fill(ctx, hx, hy, Math.max(2, (hw / 2) | 0), 1, hair.highlight);
      if (style === 'mohawk') this.fill(ctx, hx + 1, hy - 1, Math.max(1, hw - 2), 2, hair.base);
      else if (style === 'bun') this.fill(ctx, hx + 1, hy - 2, 3, 2, hair.base);
      else if (style === 'pompadour') this.fill(ctx, hx + hw - 3, hy - 2, 3, 2, hair.base);
      else if (style === 'pigtails') {
        this.fill(ctx, hx - 1, hy + 1, 1, 3, hair.shadow);
        this.fill(ctx, hx + hw, hy + 1, 1, 3, hair.shadow);
      } else if (style === 'mullet' || style === 'long' || style === 'long_bangs' || style === 'long_wavy'
        || style === 'curly_long' || style === 'locs' || style === 'braids' || style === 'side_braid') {
        this.fill(ctx, hx, hy + 1, 1, 3, hair.shadow);
      } else if (style === 'space_buns') {
        this.fill(ctx, hx, hy - 1, 2, 1, hair.base);
        this.fill(ctx, hx + hw - 2, hy - 1, 2, 1, hair.base);
      } else if (style === 'cornrows' || style === 'coils') {
        for (let x = hx + 1; x < hx + hw; x += 2) this.fill(ctx, x, hy, 1, 1, hair.shadow);
      } else if (style === 'bob' || style === 'medium') {
        this.fill(ctx, hx, hy + 1, 1, 2, hair.shadow);
      } else if (style === 'spiky') {
        this.fill(ctx, hx + 1, hy - 1, 1, 1, hair.base);
        this.fill(ctx, hx + hw - 2, hy - 1, 1, 1, hair.base);
      }
    }

    switch (hat) {
      case 'helmet':
        this.fill(ctx, hx, hy - 1, hw, 2, '#6a7078');
        break;
      case 'hardhat':
        this.fill(ctx, hx, hy - 1, hw, 2, '#d8c030');
        break;
      case 'beanie':
      case 'hood':
      case 'turban':
        this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
        break;
      case 'bowler':
      case 'fedora':
        this.fill(ctx, hx, hy - 1, hw, 2, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, 0.25));
        break;
      case 'top_hat':
        this.fill(ctx, hx + 1, hy - 3, Math.max(2, hw - 2), 3, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, darkenColor(cloth.primary, 0.3));
        break;
      case 'ushanka':
        this.fill(ctx, hx, hy - 1, hw, 2, cloth.secondary);
        this.fill(ctx, hx - 1, hy, 1, 2, cloth.primary);
        this.fill(ctx, hx + hw, hy, 1, 2, cloth.primary);
        break;
      case 'headband':
      case 'bandana':
        this.fill(ctx, hx, hy + 1, hw, 1, cloth.accent);
        break;
      case 'hijab':
        this.fill(ctx, hx - 1, hy - 1, hw + 2, 2, cloth.primary);
        this.fill(ctx, hx - 1, hy + 1, 2, 5, cloth.primary);
        this.fill(ctx, hx + hw, hy + 1, 1, 5, cloth.primary);
        break;
      case 'cap':
      case 'pilot_cap':
      case 'beret':
        this.fill(ctx, hx, hy - 1, hw, 2, cloth.primary);
        break;
      case 'cowboy':
      case 'tricorn':
        this.fill(ctx, hx - 1, hy + 1, hw + 2, 1, hat === 'cowboy' ? '#8a5c34' : '#2c2018');
        this.fill(ctx, hx, hy - 1, hw, 2, hat === 'cowboy' ? '#a87040' : '#3a2c20');
        break;
      default:
        break;
    }
  }

  private hair(ctx: CanvasRenderingContext2D, bob: number, style: string, hair: HairPalette) {
    const top = 2 + bob;
    switch (style) {
      case 'bald':
        return;
      case 'shaved':
        this.fill(ctx, 9, top + 1, 5, 1, hair.shadow);
        return;
      case 'buzz':
        this.fill(ctx, 8, top + 1, 7, 1, hair.shadow);
        return;
      case 'mohawk':
        this.fill(ctx, 10, top - 1, 3, 3, hair.base);
        this.fill(ctx, 10, top - 1, 3, 1, hair.highlight);
        return;
      case 'long':
        // cap + thick hair down the back
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top + 2, 2, 9, hair.shadow);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        return;
      case 'ponytail':
        // short cap + thin gathered tail (not a full back-curtain like long)
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 7, top + 3, 1, 8, hair.shadow);
        this.fill(ctx, 7, top + 10, 2, 2, hair.base);
        return;
      case 'slicked':
        this.fill(ctx, 8, top, 8, 2, hair.base);
        this.fill(ctx, 8, top, 8, 1, hair.highlight);
        return;
      case 'spiky':
        this.fill(ctx, 8, top, 7, 2, hair.base);
        this.fill(ctx, 8, top - 1, 1, 1, hair.base);
        this.fill(ctx, 11, top - 1, 1, 1, hair.base);
        this.fill(ctx, 14, top - 1, 1, 1, hair.base);
        return;
      case 'curly':
        this.fill(ctx, 7, top - 1, 9, 3, hair.base);
        this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
        this.fill(ctx, 7, top, 1, 1, hair.shadow); // lump
        this.fill(ctx, 15, top, 1, 1, hair.shadow);
        this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
        return;
      case 'afro':
        this.fill(ctx, 6, top - 1, 11, 4, hair.base);
        this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
        this.fill(ctx, 6, top + 2, 1, 2, hair.shadow);
        return;
      case 'wavy':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 7, top + 3, 1, 1, hair.shadow);
        this.fill(ctx, 7, top + 5, 1, 1, hair.base);
        return;
      case 'undercut':
        this.fill(ctx, 8, top, 7, 2, hair.base);
        this.fill(ctx, 8, top + 1, 2, 1, hair.shadow); // shaved side hint
        this.fill(ctx, 10, top, 5, 1, hair.highlight);
        return;
      case 'medium':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 7, top + 2, 1, 5, hair.shadow); // longer side/nape
        return;
      case 'bob':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 7, top + 2, 1, 7, hair.shadow);
        return;
      case 'bun':
        this.fill(ctx, 8, top, 7, 2, hair.base);
        this.fill(ctx, 10, top - 2, 3, 3, hair.base);
        this.fill(ctx, 10, top - 2, 3, 1, hair.highlight);
        return;
      case 'mullet':
        this.fill(ctx, 8, top, 7, 2, hair.base);
        this.fill(ctx, 8, top, 7, 1, hair.highlight);
        this.fill(ctx, 7, top + 2, 2, 8, hair.shadow);
        return;
      case 'pigtails':
        this.fill(ctx, 8, top, 7, 2, hair.base);
        this.fill(ctx, 8, top, 7, 1, hair.highlight);
        this.fill(ctx, 7, top + 2, 1, 6, hair.shadow);
        this.fill(ctx, 14, top + 2, 1, 5, hair.shadow);
        return;
      case 'pompadour':
        this.fill(ctx, 8, top - 2, 8, 4, hair.base);
        this.fill(ctx, 12, top - 2, 4, 1, hair.highlight);
        return;
      case 'coils':
        // tight rounded cap, speckled
        this.fill(ctx, 8, top - 1, 6, 1, hair.base);
        this.fill(ctx, 7, top, 8, 3, hair.base);
        for (let x = 8; x <= 14; x += 2) this.fill(ctx, x, top, 1, 1, hair.highlight);
        for (let x = 7; x <= 13; x += 2) this.fill(ctx, x, top + 1, 1, 1, hair.shadow);
        this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
        return;
      case 'locs':
        // cap + ropes to the shoulder, a dark gap between them
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 6, top + 2, 4, 9, hair.base);
        this.fill(ctx, 7, top + 3, 1, 8, hair.outline);
        this.fill(ctx, 9, top + 3, 1, 7, hair.shadow);
        this.fill(ctx, 6, top + 5, 1, 1, hair.shadow);
        this.fill(ctx, 8, top + 8, 1, 1, hair.shadow);
        return;
      case 'braids':
        // scalp-tight cap + long thin plaits
        this.fill(ctx, 7, top, 8, 2, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        for (let i = 0; i < 12; i++) {
          this.fill(ctx, 6, top + 2 + i, 1, 1, i % 2 ? hair.shadow : hair.base);
          this.fill(ctx, 8, top + 2 + i, 1, 1, i % 2 ? hair.base : hair.shadow);
        }
        return;
      case 'cornrows':
        // rows running back along the scalp
        this.fill(ctx, 8, top + 1, 7, 2, hair.shadow);
        this.fill(ctx, 8, top + 1, 7, 1, hair.base);
        for (let x = 9; x <= 14; x += 2) this.fill(ctx, x, top + 1, 1, 2, hair.outline);
        return;
      case 'pixie':
        // short crop, fringe swept forward over the brow
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 13, top + 3, 3, 1, hair.base);
        this.fill(ctx, 7, top + 2, 1, 3, hair.shadow);
        return;
      case 'long_bangs':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top + 2, 2, 9, hair.shadow);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 12, top + 3, 4, 1, hair.base); // fringe
        return;
      case 'long_wavy':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        for (let i = 0; i < 10; i++) this.fill(ctx, i % 4 < 2 ? 6 : 7, top + 2 + i, 2, 1, i % 4 < 2 ? hair.base : hair.shadow);
        return;
      case 'curly_long':
        this.fill(ctx, 7, top - 1, 9, 3, hair.base);
        this.fill(ctx, 8, top - 1, 7, 1, hair.highlight);
        for (let i = 0; i < 9; i++) {
          this.fill(ctx, i % 2 ? 5 : 6, top + 2 + i, 4, 1, hair.base);
          this.fill(ctx, i % 2 ? 7 : 6, top + 2 + i, 1, 1, hair.shadow);
        }
        return;
      case 'space_buns':
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 8, top - 2, 3, 2, hair.base);
        this.fill(ctx, 12, top - 2, 3, 2, hair.shadow);
        this.fill(ctx, 8, top - 2, 2, 1, hair.highlight);
        return;
      case 'side_braid':
        // cap + one plait lying down over the shoulder
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        for (let i = 0; i < 9; i++) this.fill(ctx, 9, top + 3 + i, 2, 1, i % 2 ? hair.shadow : hair.base);
        return;
      default:
        // short: tight cap + short sideburn
        this.fill(ctx, 7, top, 8, 3, hair.base);
        this.fill(ctx, 7, top, 8, 1, hair.highlight);
        this.fill(ctx, 7, top + 2, 1, 2, hair.shadow);
        return;
    }
  }

  private facialHair(ctx: CanvasRenderingContext2D, bob: number, type: string, hair: HairPalette, skin: SkinPalette) {
    switch (type) {
      case 'stubble':
        this.fill(ctx, 12, 10 + bob, 3, 1, skin.deep);
        return;
      case 'goatee':
        this.fill(ctx, 13, 10 + bob, 2, 2, hair.base);
        return;
      case 'mustache':
        this.fill(ctx, 13, 9 + bob, 2, 1, hair.base);
        return;
      case 'full_beard':
        this.fill(ctx, 12, 9 + bob, 3, 3, hair.base);
        this.fill(ctx, 15, 8 + bob, 1, 3, hair.shadow);
        return;
      case 'mutton_chops':
        this.fill(ctx, 12, 8 + bob, 1, 3, hair.base);
        this.fill(ctx, 12, 10 + bob, 2, 1, hair.shadow);
        return;
      case 'soul_patch':
        this.fill(ctx, 14, 10 + bob, 1, 1, hair.base);
        return;
      case 'van_dyke':
        this.fill(ctx, 13, 9 + bob, 2, 1, hair.base);
        this.fill(ctx, 14, 10 + bob, 1, 2, hair.base);
        return;
      case 'handlebar':
        this.fill(ctx, 12, 9 + bob, 4, 1, hair.base);
        this.fill(ctx, 12, 8 + bob, 1, 1, hair.base);
        this.fill(ctx, 15, 8 + bob, 1, 1, hair.base);
        return;
      case 'chinstrap':
        this.fill(ctx, 12, 8 + bob, 1, 3, hair.base);
        this.fill(ctx, 12, 10 + bob, 3, 1, hair.shadow);
        return;
      default:
        return;
    }
  }

  private headwear(ctx: CanvasRenderingContext2D, bob: number, type: string, cloth: ResolvedClothing) {
    const top = 2 + bob;
    switch (type) {
      case 'cap':
        this.fill(ctx, 7, top, 8, 2, cloth.primary);
        this.fill(ctx, 14, top + 1, 3, 1, cloth.secondary); // brim (forward)
        return;
      case 'pilot_cap':
        this.fill(ctx, 7, top, 8, 2, cloth.primary);
        this.fill(ctx, 14, top + 1, 3, 1, cloth.secondary);
        this.fill(ctx, 9, top + 1, 5, 1, cloth.accent); // goggles strap
        return;
      case 'bandana':
        this.fill(ctx, 7, top + 1, 8, 2, cloth.accent);
        return;
      case 'beanie':
        this.fill(ctx, 7, top - 1, 8, 3, cloth.secondary);
        return;
      case 'headset':
        this.fill(ctx, 8, top + 3, 1, 3, '#303030'); // earpiece
        this.fill(ctx, 8, top + 3, 7, 1, '#303030'); // band
        return;
      case 'goggles_up':
        this.fill(ctx, 8, top, 8, 1, '#403020');
        this.fill(ctx, 12, top, 2, 1, '#80c0d0');
        return;
      case 'fedora':
        this.fill(ctx, 6, top + 1, 11, 1, darkenColor(cloth.primary, 0.2)); // brim
        this.fill(ctx, 8, top - 1, 7, 2, cloth.primary);                    // crown
        this.fill(ctx, 8, top, 7, 1, darkenColor(cloth.primary, 0.35));     // band
        return;
      case 'tricorn':
        this.fill(ctx, 6, top + 1, 11, 1, '#2c2018');   // dark brim
        this.fill(ctx, 6, top, 1, 1, '#2c2018');        // corner kick (back)
        this.fill(ctx, 16, top, 1, 1, '#2c2018');       // corner kick (front)
        this.fill(ctx, 8, top - 1, 7, 2, '#3a2c20');    // crown
        this.fill(ctx, 8, top + 1, 7, 1, '#c8a040');    // gold trim
        return;
      case 'helmet':
        this.fill(ctx, 7, top - 1, 9, 4, '#6a7078');    // dome (covers hair)
        this.fill(ctx, 8, top - 1, 6, 1, '#8a9098');    // highlight
        this.fill(ctx, 7, top + 2, 9, 1, '#4a5058');    // rim
        return;
      case 'hardhat':
        this.fill(ctx, 7, top - 1, 9, 3, '#d8c030');
        this.fill(ctx, 6, top + 1, 11, 1, '#b0a028');   // brim
        this.fill(ctx, 8, top - 1, 4, 1, '#f0d848');    // highlight
        return;
      case 'hood':
        this.fill(ctx, 7, top - 1, 9, 3, cloth.primary);   // hood top (covers hair)
        this.fill(ctx, 7, top + 2, 2, 6, cloth.primary);   // hood back drape
        this.fill(ctx, 7, top + 1, 9, 1, darkenColor(cloth.primary, 0.3)); // fold
        return;
      case 'beret':
        this.fill(ctx, 7, top, 6, 2, cloth.primary);       // tilted disc (back-weighted)
        this.fill(ctx, 7, top, 6, 1, lightenColor(cloth.primary, 0.15));
        this.fill(ctx, 12, top + 1, 1, 1, cloth.accent);   // stem nub
        return;
      case 'cowboy':
        this.fill(ctx, 6, top + 1, 11, 1, '#8a5c34');      // wide brim
        this.fill(ctx, 9, top - 1, 5, 2, '#a87040');       // crown
        this.fill(ctx, 9, top, 5, 1, '#6c4420');           // band
        return;
      case 'visor_hat':
        this.fill(ctx, 13, top + 2, 4, 1, cloth.primary);  // forward brim
        this.fill(ctx, 8, top + 1, 7, 1, cloth.secondary); // band
        return;
      case 'turban':
        this.fill(ctx, 7, top - 1, 9, 3, cloth.secondary);
        this.fill(ctx, 8, top, 7, 1, darkenColor(cloth.secondary, 0.2)); // wrap fold
        this.fill(ctx, 10, top - 1, 2, 1, cloth.accent);   // knot
        return;
      case 'bowler':
        this.fill(ctx, 8, top, 7, 2, cloth.primary);
        this.fill(ctx, 7, top + 2, 9, 1, darkenColor(cloth.primary, 0.28));
        return;
      case 'top_hat':
        this.fill(ctx, 9, top - 3, 5, 5, cloth.primary);
        this.fill(ctx, 7, top + 2, 9, 1, darkenColor(cloth.primary, 0.3));
        this.fill(ctx, 9, top, 5, 1, cloth.accent);
        return;
      case 'ushanka':
        this.fill(ctx, 7, top, 9, 3, cloth.secondary);
        this.fill(ctx, 7, top + 2, 2, 3, cloth.primary);
        this.fill(ctx, 14, top + 2, 2, 3, cloth.primary);
        return;
      case 'headband':
        this.fill(ctx, 7, top + 2, 9, 1, cloth.accent);
        return;
      case 'hijab': {
        // over the crown, down the back and side of the head, wrapped under the chin
        const fold = darkenColor(cloth.primary, 0.3);
        this.fill(ctx, 7, top - 1, 9, 3, cloth.primary);
        this.fill(ctx, 8, top - 1, 6, 1, lightenColor(cloth.primary, 0.14));
        this.fill(ctx, 6, top + 2, 5, 10, cloth.primary);
        this.fill(ctx, 10, top + 9, 5, 3, cloth.primary);
        this.fill(ctx, 10, top + 3, 1, 6, fold);
        this.fill(ctx, 11, top + 2, 5, 1, fold);
        this.fill(ctx, 6, top + 4, 1, 8, fold);
        return;
      }
      default:
        return;
    }
  }

  /**
   * The READABLE accessory subset — eye-line hardware, earring, mask.
   * Eye color / scars / cybernetics stay portrait-only (unreadable at 24×28).
   * Un-mirrored head space: eye at (13,6), face front x12..15.
   */
  private accessories(ctx: CanvasRenderingContext2D, bob: number, accessories: string[]) {
    for (const acc of accessories) {
      switch (acc) {
        case 'glasses':
          this.fill(ctx, 12, 6 + bob, 3, 1, '#20242c');
          this.fill(ctx, 14, 6 + bob, 1, 1, '#8ab8c8'); // lens glint
          break;
        case 'shades':
          this.fill(ctx, 12, 6 + bob, 4, 1, '#101018');
          break;
        case 'visor':
          this.fill(ctx, 12, 6 + bob, 4, 1, '#60c8d8');
          this.fill(ctx, 12, 6 + bob, 1, 1, '#2a8898');
          break;
        case 'goggles':
          this.fill(ctx, 12, 6 + bob, 3, 2, '#3a3a30');
          this.fill(ctx, 13, 6 + bob, 1, 1, '#80c0d0'); // lens
          break;
        case 'eyepatch':
        case 'eyepatch_right':
          this.fill(ctx, 13, 6 + bob, 1, 1, '#0a0a0e');
          this.fill(ctx, 11, 5 + bob, 2, 1, '#0a0a0e'); // strap
          break;
        case 'earring':
          this.fill(ctx, 9, 8 + bob, 1, 1, '#e8c860');
          break;
        case 'mask':
          this.fill(ctx, 12, 8 + bob, 4, 3, '#4a5058');
          this.fill(ctx, 13, 9 + bob, 2, 1, '#3a4048'); // filter line
          break;
        case 'monocle':
          this.fill(ctx, 14, 6 + bob, 2, 1, '#c8a040');
          this.fill(ctx, 14, 6 + bob, 1, 1, '#80b0c8');
          break;
        case 'cigar':
          this.fill(ctx, 15, 9 + bob, 3, 1, '#8a5830');
          this.fill(ctx, 18, 9 + bob, 1, 1, '#d8b048');
          break;
        case 'necklace':
          this.fill(ctx, 12, 11 + bob, 3, 1, '#d8b050');
          break;
        case 'nose_ring':
          this.fill(ctx, 15, 7 + bob, 1, 1, '#c8a040');
          break;
        default:
          break; // scar / cybernetic / none: portrait-only
      }
    }
  }
}

export default AvatarWalkerGenerator;
