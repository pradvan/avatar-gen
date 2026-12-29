/**
 * How a doll moves: each part shifted by whole pixels. walkPose and crawlPose set a frame of a walk or a crawl;
 * dollPoseAt says what a doll is doing at a moment as a pure function of its seed and the clock (like lifeAt for
 * the face), so every screen shows the same moment and it can be tested.
 */
import type { Facing } from './look';
import { heldDirection } from './held';

/** How each part is shifted in this frame (in pixels), and what the face is doing. */
export interface Pose {
  facing: Facing;
  /** The whole body. */
  x: number;
  y: number;
  /** Head, torso and arms together (a breath, the dip of a step). */
  upperY: number;
  legL: [number, number];
  legR: [number, number];
  /** Each arm up (-1) or down (1). */
  armL: number;
  armR: number;
  /** An arm reaching sideways (a crawl). */
  armLX: number;
  armRX: number;
  blink: boolean;
  /** Drawn all white for a moment: hit. */
  flash: boolean;
  /**
   * A stride: each leg swung from the hip, [the foot across (-2 to 2), the foot off the ground (0 to 2)]. The hip
   * stays where it is and the leg leans to the foot, so a step is a leg that swings and not one that slides.
   */
  stepL: [number, number];
  stepR: [number, number];
  /** The hand of a hanging arm swung across (-1 to 1), the shoulder still. Seen side on. */
  swingL: number;
  swingR: number;
  /** The way a step goes across (-1, 0, 1): what the 3 x 8 crowd doll reads. */
  way: number;
  /**
   * What it holds is aimed in this direction (0 to 15, as HeldItem.heldDirection gives; -1: its hands are empty).
   * One arm reaches to the grip: see gripOf.
   */
  aim: number;
  /** The kick of a shot: the hand and what it holds come back a pixel. */
  kick: number;
  /** Side on but drawn as the front-on body with an arm each side (the crawl and the work poses are drawn so). */
  flat: boolean;
}

export const REST: Readonly<Pose> = Object.freeze({
  facing: 'front', x: 0, y: 0, upperY: 0, legL: [0, 0], legR: [0, 0], armL: 0, armR: 0, armLX: 0, armRX: 0, blink: false, flash: false,
  stepL: [0, 0], stepR: [0, 0], swingL: 0, swingR: 0, way: 0, aim: -1, kick: 0, flat: false,
}) as Readonly<Pose>;

/** A fresh pose to change (REST is frozen). */
export function restPose(facing: Facing = 'front'): Pose {
  return { ...REST, facing, legL: [0, 0], legR: [0, 0], stepL: [0, 0], stepR: [0, 0] };
}

/** One text per distinct frame, for caching drawn frames. */
export function poseKey(pose: Pose): string {
  return [pose.facing, pose.x, pose.y, pose.upperY, pose.legL.join('.'), pose.legR.join('.'), pose.armL, pose.armR, pose.armLX, pose.armRX, pose.blink ? 'b' : '', pose.flash ? 'f' : '',
    pose.stepL.join('.'), pose.stepR.join('.'), pose.swingL, pose.swingR, pose.way, pose.aim, pose.kick, pose.flat ? 'F' : ''].join(',');
}

/** Which way a doll looks, from an angle (0 = right, clockwise on screen: PI/2 = down, towards the viewer). */
export function facingOf(angle: number): Facing {
  const x = Math.cos(angle);
  if (Math.abs(x) >= 0.5) return x < 0 ? 'left' : 'right';
  return Math.sin(angle) > 0 ? 'front' : 'back';
}

/** Frames in a stride (two steps). */
export const WALK_FRAMES = 8;

/** How far a foot is from under the hip in each quarter of a step, as a share of the reach. */
const SWING = [1, 0.5, 0, -0.5];

function away(n: number): number {
  return (n < 0 ? -Math.round(-n) : Math.round(n)) + 0; // (never -0)
}

/**
 * A frame of the stride, 0 to WALK_FRAMES - 1, running with the ground covered. A step is four frames: the lead
 * foot lands ahead with the other behind; the body sinks onto it; the back foot comes off the ground and passes;
 * it swings ahead. Then the other leg. `dirX`, `dirY` is the way it walks on screen (any length): going across,
 * the legs swing apart and together; going up or down the screen they only lift in turn. A hanging arm swings
 * against its leg.
 */
export function stridePose(pose: Pose, frame: number, dirX: number, dirY = 0): Pose {
  const length = Math.hypot(dirX, dirY);
  const reach = length > 0.01 ? away((2 * dirX) / length) : 0;
  return stride(pose, frame, reach, dirX);
}

function stride(pose: Pose, frame: number, reach: number, dirX: number): Pose {
  const f = ((Math.floor(frame) % WALK_FRAMES) + WALK_FRAMES) % WALK_FRAMES;
  const k = f % 4;
  const ahead = away(reach * SWING[k]!);
  // the first step leads with the right leg and brings the left one through; the second the other way round
  const lead: [number, number] = [ahead, 0];
  const trail: [number, number] = [0 - ahead, k >= 2 ? 1 : 0];
  pose.stepR = f < 4 ? lead : trail;
  pose.stepL = f < 4 ? trail : lead;
  pose.swingR = Math.max(-1, Math.min(1, 0 - pose.stepR[0]));
  pose.swingL = Math.max(-1, Math.min(1, 0 - pose.stepL[0]));
  pose.way = dirX > 0.3 ? 1 : dirX < -0.3 ? -1 : 0;
  if (k === 1) pose.upperY = 1;
  return pose;
}

/** The frame of the stride after walking this many cells. */
export function frameOf(walked: number): number {
  return Math.floor((Math.max(0, walked) * 2) / STRIDE_CELLS) % WALK_FRAMES;
}

/**
 * The walk in four frames, for a host that keeps four: `phase` 0 to 3 is feet down, the left leg coming through,
 * feet down, the right leg coming through (stridePose has all eight). `dirX` is the way it goes across.
 */
export function walkPose(pose: Pose, phase: number, dirX: number): Pose {
  const way = dirX > 0.3 ? 1 : dirX < -0.3 ? -1 : 0;
  return stride(pose, [1, 2, 5, 6][((Math.floor(phase) % 4) + 4) % 4]!, way * 2, dirX);
}

/**
 * A doll with no legs. Still: both hands on the ground, holding the body up. Moving, in four phases with the ground
 * covered: one hand reaches out and plants, the body is hauled after it and drops, then the other hand.
 */
export function crawlPose(pose: Pose, phase: number, dirX: number, moving: boolean): Pose {
  pose.flat = true;
  pose.armL = 1;
  pose.armR = 1;
  if (!moving) return pose;
  const reach = dirX > 0.3 ? 1 : dirX < -0.3 ? -1 : 0;
  if (phase === 0) {
    pose.armLX = reach;
    pose.armL = reach ? 1 : 2;
  } else if (phase === 2) {
    pose.armRX = reach;
    pose.armR = reach ? 1 : 2;
  } else {
    // The haul: the body lurches the way it goes and sags
    pose.x += reach;
    pose.upperY = 1;
    pose.armL = 0;
    pose.armR = 0;
  }
  return pose;
}

/** What a doll at work is doing (a crew in a hangar, a deck hand). */
export type Work = 'climb' | 'weld' | 'carry' | 'kneel' | 'reach';
/** How long one beat of work lasts: a rung, a pass of the torch. */
export const WORK_MS = 260;

/**
 * A frame of work. `beat` counts up (a rung climbed, a step taken, a pass of the torch); `dirX` is the way the doll
 * faces or goes across.
 *   climb: hand over hand, the opposite knee up; draw it facing 'back' on a ladder or side on on stairs.
 *   weld:  the near arm held out and up at the work, a small dip every fourth beat.
 *   carry: a walk with both arms held out in front (the host draws what is carried at gripOf).
 *   kneel: down on one knee, both hands low at the work.
 *   reach: one arm straight up at something overhead, swapping arms now and then.
 */
export function workPose(pose: Pose, work: Work, beat: number, dirX = 0): Pose {
  const reach = dirX > 0.3 ? 1 : dirX < -0.3 ? -1 : 0, b = ((beat % 4) + 4) % 4;
  pose.flat = true;
  if (work === 'climb') {
    if (b % 2 === 0) { pose.armL = -2; pose.legR = [reach, -1]; } else { pose.armR = -2; pose.legL = [reach, -1]; }
    pose.upperY = b === 3 ? 1 : 0;
  } else if (work === 'weld') {
    pose.armR = -1; pose.armRX = reach; pose.armL = reach ? 0 : -1; pose.armLX = reach;
    pose.upperY = b === 3 ? 1 : 0;
  } else if (work === 'carry') {
    walkPose(pose, b, dirX); pose.swingL = 0; pose.swingR = 0; pose.armLX = reach; pose.armRX = reach;
  } else if (work === 'kneel') {
    pose.y += 1; pose.legL = [0, -1]; pose.legR = [reach, -1]; pose.armL = 1; pose.armR = 1; pose.armLX = reach; pose.armRX = reach;
    pose.upperY = b === 1 ? 1 : 0;
  } else {
    if (Math.floor(beat / 8) % 2 === 0) pose.armR = -3; else pose.armL = -3;
    pose.upperY = b === 0 ? 1 : 0;
  }
  return pose;
}

/** Cells walked for each quarter of a stride (four phases make one stride). */
export const STRIDE_CELLS = 3.5;
/** A breath: in and out, the body a pixel lower for the first 35% of it. */
export const BREATH_MS = 1700;
/** One blink in each slot of this length, at a time the seed picks. */
export const BLINK_SLOT_MS = 3800;
export const BLINK_MS = 130;
/** The kick of a shot pushes the body back a pixel; a hit jolts it a pixel the way the shot went. */
export const RECOIL_MS = 70;
export const FLINCH_MS = 110;
export const FLASH_MS = 70;
/** How far a pose may shift the whole body: the room around the grid on a doll's frame. */
export const MARGIN = 2;

/** What a game tells the clock. Everything is optional. */
export interface DollCue {
  facing?: Facing;
  /**
   * Is it moving now, which way on screen (`dirX` across, `dirY` down; any length), and how far it has gone in
   * cells. Without `dirY` only the way across is read, as before.
   */
  moving?: boolean;
  dirX?: number;
  dirY?: number;
  walked?: number;
  /** The voxel doll only: from a walk (0) to a run (1). The stride is longer, the knees come up and the elbows close. */
  run?: number;
  /**
   * The voxel doll only: the strides taken so far (two steps each), in place of `walked`. For a host whose speed
   * changes: add ground / VoxelDoll.voxelStride(run) each frame, so a change of `run` never jumps the legs.
   */
  strides?: number;
  /**
   * Where it points what it holds (radians, 0 = right, clockwise on screen), or null with empty hands. An arm
   * reaches to the grip (gripOf says where, and which of the item's 16 directions to draw).
   */
  aim?: number | null;
  /** No legs: on the hands. */
  crawl?: boolean;
  /** When it last used what it holds (the kick), when it was last hit and from which angle. */
  shotAt?: number | null;
  hitAt?: number | null;
  hitAngle?: number;
  /** A blink on demand. */
  blinkAt?: number | null;
  /** At work (a crew): which job. The beat runs with the clock, or with `walked` for a climb or a carry on the move. */
  work?: Work;
  /** Holds still: no breath and no blinks (a reduced-motion setting). A walk still walks. */
  calm?: boolean;
}

/** A small seeded hash in 0..1. */
function noise(seed: number, n: number): number {
  let h = Math.imul((seed | 0) ^ 0x2c1b3c6d, 0x297a2d39) ^ Math.imul(n | 0, 0x68e31da4);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The walk or crawl phase (0 to 3) after walking this many cells. */
export function phaseOf(walked: number): number {
  return Math.floor(Math.max(0, walked) / STRIDE_CELLS) % 4;
}

/** True while a seed's doll is blinking at this moment (seeded, the same on every screen). */
export function blinkingAt(seed: number, now: number): boolean {
  const slot = Math.floor(now / BLINK_SLOT_MS);
  const at = slot * BLINK_SLOT_MS + noise(seed, slot) * (BLINK_SLOT_MS - BLINK_MS);
  return now >= at && now < at + BLINK_MS;
}

/** What a doll is doing at a moment: a pure function of its seed, the clock and the cue. */
export function dollPoseAt(seed: number, now: number, cue: DollCue = {}): Pose {
  const pose = restPose(cue.facing ?? 'front');
  const phase = phaseOf(cue.walked ?? 0);
  const dirX = cue.dirX ?? 0;
  if (cue.work) {
    const moved = cue.work === 'climb' || cue.work === 'carry';
    workPose(pose, cue.work, moved ? (cue.moving ? phase : 0) : cue.calm ? 0 : Math.floor((now + noise(seed, -2) * WORK_MS * 4) / WORK_MS), dirX);
  } else if (cue.crawl) {
    crawlPose(pose, phase, dirX, !!cue.moving);
  } else if (cue.moving) {
    if (cue.dirY == null) stride(pose, frameOf(cue.walked ?? 0), (dirX > 0.3 ? 1 : dirX < -0.3 ? -1 : 0) * 2, dirX);
    else stridePose(pose, frameOf(cue.walked ?? 0), dirX, cue.dirY);
  } else if (!cue.calm && (now + noise(seed, -1) * BREATH_MS) % BREATH_MS < BREATH_MS * 0.35) {
    pose.upperY = 1; // a breath out
  }

  if ((!cue.calm && blinkingAt(seed, now)) || (cue.blinkAt != null && now >= cue.blinkAt && now < cue.blinkAt + BLINK_MS)) {
    pose.blink = true;
  }
  // What it holds: an arm to the grip (not on its hands, and not at work)
  if (cue.aim != null && !cue.crawl && !cue.work) pose.aim = heldDirection(cue.aim);
  if (cue.shotAt != null && now >= cue.shotAt && now - cue.shotAt < RECOIL_MS) {
    if (pose.aim >= 0) pose.kick = 1; // the arm takes the kick
    else if (pose.facing === 'right') pose.x -= 1;
    else if (pose.facing === 'left') pose.x += 1;
  }
  if (cue.hitAt != null && now >= cue.hitAt) {
    if (now - cue.hitAt < FLINCH_MS) {
      const angle = cue.hitAngle ?? 0;
      pose.x += Math.round(Math.cos(angle));
      pose.y += Math.round(Math.sin(angle));
    }
    pose.flash = now - cue.hitAt < FLASH_MS;
  }
  pose.x = Math.max(-MARGIN, Math.min(MARGIN, pose.x));
  pose.y = Math.max(-MARGIN, Math.min(MARGIN, pose.y));
  return pose;
}
