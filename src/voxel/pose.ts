/**
 * How a voxel doll moves: joints that turn by any angle, so nothing steps. `voxelJointsAt` says what a doll is doing
 * at a moment as a pure function of its seed, the clock and the same cue the pixel doll takes (standing, walking, at
 * work); `poseOf` turns the joints into a rotation and a place for each part of a body. A host that changes what a
 * doll does can ease from one set of joints to the next with `mixJoints`.
 *
 * Angles are in radians. A swing is forwards, a bend is the elbow or knee closing, `out` lifts a limb to the side.
 */
import { STRIDE_CELLS, WORK_MS, BLINK_MS, FLASH_MS, blinkingAt, type DollCue } from '../doll/pose';
import type { VoxelBody } from './body';

export interface LimbJoints { swing: number; out: number; bend: number }

export interface VoxelJoints {
  /** The whole body moved, in doll pixels (a crouch, the dip of a step, a shift of weight). */
  x: number; y: number; z: number;
  /** The torso: leaning forwards, turned, tipped to a side. */
  lean: number; twist: number; tip: number;
  /** The head: turned, and looking down (up when negative). */
  headYaw: number; headPitch: number;
  /** The chest lifted by a breath, in doll pixels. */
  breath: number;
  armL: LimbJoints; armR: LimbJoints; legL: LimbJoints; legR: LimbJoints;
  blink: boolean;
  flash: boolean;
}

/** One part's transform: `R` a 3 x 3 rotation by rows, `t` where its joint is, in voxels. */
export interface PartPose { R: number[]; t: number[] }

/** A body posed: a transform for each part by its index. */
export interface VoxelPose { P: PartPose[]; blink: boolean; flash: boolean }

export function restJoints(): VoxelJoints {
  const limb = (): LimbJoints => ({ swing: 0, out: 0, bend: 0 });
  return { x: 0, y: 0, z: 0, lean: 0, twist: 0, tip: 0, headYaw: 0, headPitch: 0, breath: 0, armL: limb(), armR: limb(), legL: limb(), legR: limb(), blink: false, flash: false };
}

const LIMBS = ['armL', 'armR', 'legL', 'legR'] as const;
const NUMBERS = ['x', 'y', 'z', 'lean', 'twist', 'tip', 'headYaw', 'headPitch', 'breath'] as const;

/** Joints part of the way from a to b (k from 0 to 1). The blink and the flash are b's. */
export function mixJoints(a: VoxelJoints, b: VoxelJoints, k: number): VoxelJoints {
  const u = k <= 0 ? 0 : k >= 1 ? 1 : k, out = restJoints();
  for (const key of NUMBERS) out[key] = a[key] + (b[key] - a[key]) * u;
  for (const key of LIMBS) out[key] = { swing: a[key].swing + (b[key].swing - a[key].swing) * u, out: a[key].out + (b[key].out - a[key].out) * u, bend: a[key].bend + (b[key].bend - a[key].bend) * u };
  out.blink = b.blink; out.flash = b.flash;
  return out;
}

/** A small seeded hash in 0..1. */
function noise(seed: number, n: number): number {
  let h = Math.imul((seed | 0) ^ 0x2c1b3c6d, 0x297a2d39) ^ Math.imul(n | 0, 0x68e31da4);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const TAU = Math.PI * 2;
const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** How long a doll looks one way before it may look another. */
export const LOOK_MS = 3100;
/** A breath in and out. */
export const VOXEL_BREATH_MS = 3400;

/** Where a standing doll is looking in slot n: mostly ahead, now and then to a side. */
function lookOf(seed: number, n: number): number {
  const r = noise(seed, 1000 + n);
  return r < 0.45 ? 0 : (noise(seed, 2000 + n) - 0.5) * 1.5;
}

/** Half a leg (a thigh, or a shin with its boot), and how far ahead of the hip a foot comes down, in doll pixels. */
const HALF_LEG = 2.5, REACH = 2.75;
/** The share of a stride each foot is on the ground: half of it walking (one foot always down), a third running (both off between steps). */
const dutyOf = (run: number) => 0.5 - 0.16 * run;
/**
 * The ground one whole stride (two steps) covers, in doll pixels: 11 at a walk, about 16 at a run (run: 0 to 1).
 * Move a doll by this much a stride and its planted foot stays where it came down.
 */
export function voxelStride(run = 0): number { return (2 * REACH) / dutyOf(run <= 0 ? 0 : run >= 1 ? 1 : run); }

/** A leg bent so its sole is `fz` ahead of the hip and `fy` off the ground, the hip `hip` above it. */
function plant(l: LimbJoints, fz: number, fy: number, hip: number): void {
  const down = hip - fy, d = Math.min(HALF_LEG * 1.995, Math.hypot(fz, down)), half = Math.acos(d / (2 * HALF_LEG));
  l.swing = Math.atan2(fz, down) + half; l.bend = 2 * half;
}

/**
 * The legs and arms of a walk or a run at this point of the stride (turn: one stride is TAU; the left foot comes down
 * at 0, the right at half way). A foot on the ground goes back under the hip exactly as fast as the body goes on, so
 * it does not slide; coming through it leaves and meets the ground at the ground's own speed. The body is lowest as a
 * foot lands in a walk, and as it bears the weight in a run.
 */
function stride(j: VoxelJoints, turn: number, armsToo: boolean, run: number): void {
  const at = ((turn / TAU) % 1 + 1) % 1, duty = dutyOf(run), step = (at * 2) % 1;
  const walkHip = 4.12 + 0.6 * (1 - run) * (1 - run) * Math.sin(Math.PI * step) ** 2, runHip = 3.98 - 0.24 * Math.cos(TAU * (step - duty)), hip = walkHip + (runHip - walkHip) * run;
  const leg = (l: LimbJoints, p: number) => {
    if (p < duty) { plant(l, REACH * (1 - (2 * p) / duty), 0, hip); return; }
    const v = (p - duty) / (1 - duty), m = (-2 * REACH * (1 - duty)) / duty, v2 = v * v, v3 = v2 * v;
    const fz = -REACH * (2 * v3 - 3 * v2 + 1) + m * (v3 - 2 * v2 + v) + REACH * (3 * v2 - 2 * v3) + m * (v3 - v2);
    plant(l, fz, (1.15 + 0.95 * run) * Math.sin(Math.PI * v) ** 2, hip);
  };
  leg(j.legL, at); leg(j.legR, (at + 0.5) % 1);
  const c = Math.cos(turn); // 1 as the left foot lands
  j.y = hip - 2 * HALF_LEG; j.twist = (0.12 + 0.08 * run) * c; j.lean += 0.05 + 0.16 * run;
  if (armsToo) {
    const A = 0.5 + 0.35 * run, B = 0.25 + 0.95 * run;
    j.armL.swing = -A * c; j.armR.swing = A * c;
    j.armL.bend = B + 0.2 * Math.max(0, -c); j.armR.bend = B + 0.2 * Math.max(0, c);
    j.armL.out = 0.05; j.armR.out = 0.05;
  }
}

/** What a voxel doll's joints are doing at a moment: a pure function of its seed, the clock and the cue. */
export function voxelJointsAt(seed: number, now: number, cue: DollCue = {}): VoxelJoints {
  const j = restJoints(), calm = !!cue.calm;
  const run = Math.max(0, Math.min(1, cue.run ?? 0)), turn = (cue.strides ?? (cue.walked ?? 0) / voxelStride(run)) * TAU;
  const ph = noise(seed, -7) * TAU, t = calm ? 0 : now / 1000;
  const beat = calm ? 0 : now / WORK_MS + noise(seed, -2) * 4;
  const side = (cue.dirX ?? 0) < -0.3 ? -1 : 1; // which hand works: the one on the side it reaches to

  if (cue.work === 'climb') {
    const a = cue.moving ? ((cue.walked ?? 0) / STRIDE_CELLS) * Math.PI : 0, s = Math.sin(a);
    j.armL.swing = 2.35 + 0.45 * s; j.armR.swing = 2.35 - 0.45 * s; j.armL.bend = 0.35 - 0.2 * s; j.armR.bend = 0.35 + 0.2 * s;
    j.legL.swing = 0.95 * Math.max(0, -s); j.legL.bend = 1.35 * Math.max(0, -s);
    j.legR.swing = 0.95 * Math.max(0, s); j.legR.bend = 1.35 * Math.max(0, s);
    j.headPitch = -0.3; j.lean = 0.05;
  } else if (cue.work === 'weld') {
    const near = side > 0 ? j.armR : j.armL, far = side > 0 ? j.armL : j.armR, pass = Math.sin(beat * 0.9);
    near.swing = 1.2 + 0.07 * pass + 0.012 * Math.sin(beat * 7.3); near.bend = 0.45 - 0.08 * pass; near.out = 0.05;
    far.swing = 0.85 + 0.03 * Math.sin(beat * 0.5); far.bend = 0.95; far.out = -0.25;
    j.lean = 0.1 + 0.02 * Math.sin(beat * 0.37); j.headPitch = 0.2; j.twist = 0.1 * side + 0.03 * Math.sin(beat * 0.21);
    j.legL.out = 0.07; j.legR.out = 0.07;
  } else if (cue.work === 'carry') {
    if (cue.moving) stride(j, turn, false, run);
    j.armL.swing = 0.55; j.armR.swing = 0.55; j.armL.bend = 1.05; j.armR.bend = 1.05; j.armL.out = -0.1; j.armR.out = -0.1;
    j.lean -= 0.1;
  } else if (cue.work === 'kneel') {
    const front = side > 0 ? j.legL : j.legR, rear = side > 0 ? j.legR : j.legL, w = Math.sin(beat * 0.8);
    // the rear knee on the ground (the shin lies a doll pixel thick), the front foot flat under its knee
    j.y = -1.5; front.swing = 1.16; front.bend = 1.16; rear.swing = 0; rear.bend = Math.PI / 2;
    j.armL.swing = 0.75 + 0.1 * w; j.armR.swing = 0.75 - 0.1 * w; j.armL.bend = 0.55 - 0.12 * w; j.armR.bend = 0.55 + 0.12 * w;
    j.lean = 0.15 + 0.03 * Math.sin(beat * 0.4); j.headPitch = 0.25;
  } else if (cue.work === 'reach') {
    // one arm straight up at something overhead; the arms swap every sixteen beats, one coming down as the other goes up
    const slot = Math.floor(beat / 16), into = smooth((beat - slot * 16) / 5), nowR = slot % 2 === 0;
    const up = (on: number, l: LimbJoints) => { l.swing = on * (2.95 + 0.06 * Math.sin(beat * 1.1)); l.bend = 0.12 * on; l.out = 0.04; };
    up(nowR ? into : 1 - into, j.armR); up(nowR ? 1 - into : into, j.armL);
    j.headPitch = -0.2; j.lean = -0.04; j.y = 0.12 * Math.max(0, Math.sin(beat * 1.1));
  } else if (cue.moving) {
    stride(j, turn, true, run);
  } else {
    // standing: weight from foot to foot, the arms loose, a look round now and then
    const w = calm ? 0 : Math.sin((t / 7.3) * TAU + ph);
    j.x = 0.22 * w; j.tip = -0.025 * w; j.legL.out = -0.045 * w; j.legR.out = -0.045 * w;
    j.armL.swing = calm ? 0 : 0.05 * Math.sin(t * 0.83 + ph); j.armR.swing = calm ? 0 : 0.05 * Math.sin(t * 0.71 + ph * 1.7);
    j.armL.bend = 0.12; j.armR.bend = 0.12; j.armL.out = 0.04; j.armR.out = 0.04;
    if (!calm) {
      const at = now + noise(seed, -3) * LOOK_MS, n = Math.floor(at / LOOK_MS), k = smooth((at - n * LOOK_MS) / 650);
      j.headYaw = lookOf(seed, n - 1) + (lookOf(seed, n) - lookOf(seed, n - 1)) * k;
      j.headPitch = 0.04 * Math.sin(t * 0.5 + ph);
    }
  }
  if (!calm) { // a breath: the chest and shoulders rise and fall, never a step
    const b = Math.sin((now / VOXEL_BREATH_MS) * TAU + ph);
    j.breath = 0.09 * (b + 1); j.armL.out += 0.012 * (b + 1); j.armR.out += 0.012 * (b + 1);
  }

  if ((!calm && blinkingAt(seed, now)) || (cue.blinkAt != null && now >= cue.blinkAt && now < cue.blinkAt + BLINK_MS)) j.blink = true;
  if (cue.hitAt != null && now >= cue.hitAt) {
    const k = Math.max(0, 1 - (now - cue.hitAt) / 260), angle = cue.hitAngle ?? 0;
    j.lean -= 0.35 * k * Math.cos(angle); j.z -= 0.5 * k; j.flash = now - cue.hitAt < FLASH_MS;
  }
  if (cue.shotAt != null && now >= cue.shotAt) j.z -= 0.4 * Math.max(0, 1 - (now - cue.shotAt) / 140);
  return j;
}

// ---- joints to transforms

type M3 = number[];
const mul = (a: M3, b: M3): M3 => [
  a[0]! * b[0]! + a[1]! * b[3]! + a[2]! * b[6]!, a[0]! * b[1]! + a[1]! * b[4]! + a[2]! * b[7]!, a[0]! * b[2]! + a[1]! * b[5]! + a[2]! * b[8]!,
  a[3]! * b[0]! + a[4]! * b[3]! + a[5]! * b[6]!, a[3]! * b[1]! + a[4]! * b[4]! + a[5]! * b[7]!, a[3]! * b[2]! + a[4]! * b[5]! + a[5]! * b[8]!,
  a[6]! * b[0]! + a[7]! * b[3]! + a[8]! * b[6]!, a[6]! * b[1]! + a[7]! * b[4]! + a[8]! * b[7]!, a[6]! * b[2]! + a[7]! * b[5]! + a[8]! * b[8]!,
];
/** About x: a limb that hangs down swings forwards for a positive angle. */
const rotX = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; };
/** About y: the front turns towards +x for a positive angle. */
const rotY = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
/** About z: a limb that hangs down lifts towards +x for a positive angle. */
const rotZ = (a: number): M3 => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const turnV = (m: M3, v: number[]): number[] => [m[0]! * v[0]! + m[1]! * v[1]! + m[2]! * v[2]!, m[3]! * v[0]! + m[4]! * v[1]! + m[5]! * v[2]!, m[6]! * v[0]! + m[7]! * v[1]! + m[8]! * v[2]!];
const add = (a: number[], b: number[]): number[] => [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!];
const sub = (a: number[], b: number[]): number[] => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];

/** A body in these joints: the transform of each part. */
export function poseOf(body: VoxelBody, j: VoxelJoints): VoxelPose {
  const U = body.detail, parts = body.parts, P: PartPose[] = [];
  const at = (i: number) => parts[i]!.pivot as number[];
  const root = [j.x * U, j.y * U, j.z * U];
  // the torso leans from the hips; the head and the arms ride on it
  const T = mul(mul(rotY(j.twist), rotX(-j.lean)), rotZ(j.tip)), tT = add(at(0), root);
  P[0] = { R: T, t: tT };
  const lift = [0, j.breath * U, 0];
  P[1] = { R: mul(T, mul(rotY(j.headYaw), rotX(-j.headPitch))), t: add(add(tT, turnV(T, sub(at(1), at(0)))), lift) };
  const arm = (upper: number, lower: number, l: LimbJoints, sideSign: number) => {
    const R = mul(T, mul(rotZ(sideSign * l.out), rotX(l.swing))), t = add(add(tT, turnV(T, sub(at(upper), at(0)))), lift);
    P[upper] = { R, t };
    P[lower] = { R: mul(R, rotX(l.bend)), t: add(t, turnV(R, sub(at(lower), at(upper)))) };
  };
  arm(2, 3, j.armL, 1); arm(4, 5, j.armR, -1);
  // the legs hang from the hips, which do not lean with the torso
  const leg = (upper: number, lower: number, l: LimbJoints) => {
    const R = mul(rotZ(l.out), rotX(l.swing)), t = add(at(upper), root);
    P[upper] = { R, t };
    P[lower] = { R: mul(R, rotX(-l.bend)), t: add(t, turnV(R, sub(at(lower), at(upper)))) };
  };
  leg(6, 7, j.legL); leg(8, 9, j.legR);
  return { P, blink: j.blink, flash: j.flash };
}

/** A body's pose at a moment (voxelJointsAt, then poseOf). */
export function voxelPoseAt(body: VoxelBody, seed: number, now: number, cue: DollCue = {}): VoxelPose {
  return poseOf(body, voxelJointsAt(seed, now, cue));
}

/** A point of a part (measured from its joint, in voxels) in the body's space in this pose. */
export function voxelPoint(pose: VoxelPose, part: number, x: number, y: number, z: number): number[] {
  const q = pose.P[part]!;
  return add(turnV(q.R, [x, y, z]), q.t);
}

/** Where a hand is in this pose (the end of a forearm): for something held, or the work it is at. */
export function handOf(body: VoxelBody, pose: VoxelPose, hand: 'L' | 'R'): number[] {
  return voxelPoint(pose, hand === 'L' ? 3 : 5, 0, -body.limb.fore, 0);
}
