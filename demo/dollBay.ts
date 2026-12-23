// The studio's Doll tab with no DOM: one doll on a small stage, its wounds, the pieces that fell, and what it is
// doing. demo/main.ts draws it and wires the buttons; test/dollBay.test.ts checks it headless.
import { Doll, DollWounds, HeldItem, PixelFont, resolveIdentity, type ResolvedAvatar } from '../src/index';

type Facing = Doll.Facing;

/** The stage, in art pixels: room for the name tag over the head, the held item and the pieces on the floor. */
export const STAGE_W = 30;
export const STAGE_H = 28;
/** Where the doll's frame sits on the stage. */
export const DOLL_X = 10;
export const DOLL_Y = 6;
/** The first row of floor: the soles stand on the row above it. */
export const FLOOR = DOLL_Y + Doll.SOLES_ROW + 1;
/** Cells walked a millisecond while walking in place. */
const PACE = 0.012;
const GRAVITY = 0.00009; // art pixels a millisecond, a millisecond
const ANGLE: Record<Facing, number> = { right: 0, front: Math.PI / 2, left: Math.PI, back: -Math.PI / 2 };

/** The crowd strip under the stage: this person and seven others in the 3 x 8 crowd doll. */
export const CROWD_W = 64;
export const CROWD_H = Doll.CROWD_FRAME;
const CROWD_PACE = 0.006; // art pixels a millisecond

/** What each walker in the strip does: walk, lie down, crawl, or walk holding the tiny blaster. */
const ROLES = ['walk', 'held', 'walk', 'down', 'walk', 'crawl', 'held', 'walk'] as const;

export interface Piece {
  pixels: Array<{ x: number; y: number; colour: string }>;
  x: number;
  y: number;
  vx: number;
  vy: number;
  resting: boolean;
}

export interface StagePixel { x: number; y: number; colour: string }

export class DollBay {
  body = Doll.fresh();
  look: Doll.DollLook;
  pieces: Piece[] = [];
  facing: Facing = 'front';
  /** Look and hold where the pointer is (else where facing says). */
  aim = true;
  aimAngle = Math.PI / 2;
  walking = false;
  shooting = false;
  calm = false;
  private walkFrom = 0;
  private blinkAt: number | null = null;
  private hitAt: number | null = null;
  private hitAngle = 0;
  private shotAt: number | null = null;
  private last = 0;

  /** The crowd strip: this person first, then seven neighbours of the seed. */
  crowd: Doll.DollLook[] = [];

  constructor(public seed: number, id: ResolvedAvatar, public name: string, private readonly random: () => number = Math.random) {
    this.look = Doll.dollLook(id);
    this.crowd = this.crowdOf(id);
  }

  private crowdOf(id: ResolvedAvatar): Doll.DollLook[] {
    return [this.look, ...[1, 2, 3, 4, 5, 6, 7].map((k) => Doll.dollLook(resolveIdentity(id.seed * 31 + k * 977)))];
  }

  /** A new person: whole again. */
  setPerson(seed: number, id: ResolvedAvatar, name: string): void {
    this.seed = seed;
    this.name = name;
    this.look = Doll.dollLook(id);
    this.crowd = this.crowdOf(id);
    this.reset();
  }

  reset(): void {
    this.body = Doll.fresh();
    this.pieces = [];
    this.hitAt = this.shotAt = this.blinkAt = null;
  }

  get condition(): DollWounds.Condition { return DollWounds.condition(this.body); }
  get crawling(): boolean { return this.condition.legs >= 2; }
  get armed(): boolean { return this.condition.arms < 2; }
  get wounds(): string { return DollWounds.encode(this.body); }

  face(facing: Facing): void { this.facing = facing; this.aim = false; this.aimAngle = ANGLE[facing]; }
  setWalking(on: boolean, now: number): void { this.walking = on; this.walkFrom = now; }
  blink(now: number): void { this.blinkAt = now; }
  flinch(now: number, angle = 0): void { this.hitAt = now; this.hitAngle = angle; }
  fire(now: number): void { if (this.armed) this.shotAt = now; }

  /** Point at a spot on the stage (art pixels): the doll looks and holds that way. */
  pointAt(x: number, y: number): void {
    if (!this.aim) return;
    const grip = this.gripOnStage(Doll.restPose(this.facing));
    this.aimAngle = Math.atan2(y - grip.y, x - grip.x);
    this.facing = Doll.facingOf(this.aimAngle);
  }

  pose(now: number): Doll.Pose {
    const walked = this.walking ? (now - this.walkFrom) * PACE : 0;
    const dirX = this.facing === 'right' ? 1 : this.facing === 'left' ? -1 : 0;
    const dirY = this.facing === 'front' ? 1 : this.facing === 'back' ? -1 : 0;
    return Doll.dollPoseAt(this.seed, now, {
      facing: this.facing, moving: this.walking, walked, dirX, dirY, crawl: this.crawling,
      // armed: an arm reaches to the grip, and takes the kick of a shot
      aim: this.armed ? (this.aim ? this.aimAngle : ANGLE[this.facing]) : null,
      shotAt: this.shotAt, hitAt: this.hitAt, hitAngle: this.hitAngle, blinkAt: this.blinkAt, calm: this.calm,
    });
  }

  private gripOnStage(pose: Doll.Pose): { x: number; y: number } {
    const g = Doll.gripOf(this.body, pose);
    return { x: DOLL_X + g.x, y: DOLL_Y + g.y };
  }

  /** The doll pixel drawn at a stage spot, or -1. The last drawn wins (arms over the torso). */
  cellAt(x: number, y: number, now: number): number {
    let cell = -1;
    for (const p of Doll.dollPixels(this.body, this.look, this.pose(now))) {
      if (DOLL_X + p.x === Math.floor(x) && DOLL_Y + p.y === Math.floor(y)) cell = p.cell;
    }
    return cell;
  }

  /**
   * Shoot the pixel at a stage spot, the shot coming in from the side it is on. One pixel is carved; what is no
   * longer held falls. Returns the cells lost (carved and fallen), or null when nothing is there.
   */
  shootAt(x: number, y: number, now: number): { gone: number[]; fallen: number[] } | null {
    const cell = this.cellAt(x, y, now);
    if (cell < 0) return null;
    const dirX = x < DOLL_X + Doll.FRAME_WIDTH / 2 ? 1 : -1;
    const pose = this.pose(now);
    const sinkBefore = Doll.sink(this.body);
    const result = DollWounds.shoot(this.body, cell, dirX, 0, 1, 2.5, this.random);
    this.drop(result.fallen, pose, sinkBefore, dirX);
    this.flinch(now, dirX > 0 ? 0 : Math.PI);
    return result;
  }

  /** Take both legs off at the hip: it crawls. */
  takeLegs(): number[] {
    const sinkBefore = Doll.sink(this.body);
    for (const cell of [Doll.cellAt(1, Doll.LEGS_TOP), Doll.cellAt(2, Doll.LEGS_TOP), Doll.cellAt(3, Doll.LEGS_TOP), Doll.cellAt(4, Doll.LEGS_TOP)]) this.body[cell] = 0;
    const fallen = DollWounds.detach(this.body);
    this.drop(fallen, Doll.restPose(this.facing), sinkBefore, this.facing === 'left' ? 1 : -1);
    return fallen;
  }

  private drop(fallen: number[], pose: Doll.Pose, sinkBefore: number, dirX: number): void {
    for (const piece of DollWounds.fallenPieces(this.body, fallen, this.look, pose.facing)) {
      this.pieces.push({
        pixels: piece.pixels,
        x: DOLL_X + Doll.MARGIN + pose.x,
        y: DOLL_Y + Doll.MARGIN + sinkBefore + pose.y,
        vx: (dirX || (this.random() < 0.5 ? -1 : 1)) * (0.016 + this.random() * 0.01),
        vy: -0.012 - this.random() * 0.008,
        resting: false,
      });
    }
  }

  /** Move what is falling; what lands stays where it lies. */
  step(now: number): void {
    const dt = this.last ? Math.min(50, now - this.last) : 16;
    this.last = now;
    for (const p of this.pieces) {
      if (p.resting) continue;
      p.vy += GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const bottom = Math.max(...p.pixels.map((q) => q.y)) + 1;
      const left = Math.min(...p.pixels.map((q) => q.x));
      const right = Math.max(...p.pixels.map((q) => q.x)) + 1;
      p.x = Math.max(-left, Math.min(STAGE_W - right, p.x));
      if (p.vy > 0 && p.y + bottom >= FLOOR) { p.y = FLOOR - bottom; p.resting = true; }
    }
  }

  /** Everything on the stage now, in drawing order: the name tag, the held item, the doll, the pieces. */
  stagePixels(now: number): StagePixel[] {
    const out: StagePixel[] = [];
    const pose = this.pose(now);
    // The name over the head, white with a dark edge
    const tag = this.name.toUpperCase().slice(0, 7);
    const tx = Math.round((STAGE_W - PixelFont.textWidth(tag)) / 2);
    const lit = PixelFont.textPixels(tag);
    for (const [x, y] of lit) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) out.push({ x: tx + x + dx, y: 1 + y + dy, colour: '#05070a' });
    for (const [x, y] of lit) out.push({ x: tx + x, y: 1 + y, colour: '#e8edf3' });

    const held: StagePixel[] = [];
    if (this.armed) {
      const grip = this.gripOnStage(pose);
      // (a doll on its hands holds no aim: the item sits at its middle, and the kick is drawn here)
      const kick = pose.aim < 0 && this.shotAt != null && now - this.shotAt < Doll.RECOIL_MS ? 1 : 0;
      const angle = this.aim ? this.aimAngle : ANGLE[this.facing];
      const gx = grip.x - Math.round(Math.cos(angle) * kick);
      const gy = grip.y - Math.round(Math.sin(angle) * kick);
      for (const p of HeldItem.heldPixels(HeldItem.BLASTER, pose.aim >= 0 ? pose.aim : HeldItem.heldDirection(angle))) held.push({ x: gx + p.x, y: gy + p.y, colour: p.colour });
    }
    const body = Doll.dollPixels(this.body, this.look, pose).map((p) => ({ x: DOLL_X + p.x, y: DOLL_Y + p.y, colour: p.colour }));
    // (aimed, the item goes under the doll: the hand closes on the grip)
    if (pose.facing === 'back' || pose.aim >= 0) out.push(...held, ...body);
    else out.push(...body, ...held);
    for (const p of this.pieces) for (const q of p.pixels) out.push({ x: Math.round(p.x + q.x), y: Math.round(p.y + q.y), colour: q.colour });
    return out.filter((p) => p.x >= 0 && p.y >= 0 && p.x < STAGE_W && p.y < STAGE_H);
  }

  /**
   * The crowd strip at a moment, a pure function of the clock: each walks to and fro across the strip at its own
   * offset, one lies where it fell, one crawls, two hold the tiny blaster.
   */
  crowdPixels(now: number): StagePixel[] {
    const out: StagePixel[] = [];
    const span = CROWD_W - Doll.CROWD_FRAME;
    this.crowd.forEach((look, i) => {
      const role = ROLES[i % ROLES.length]!;
      const pace = role === 'crawl' ? CROWD_PACE / 3 : CROWD_PACE;
      const run = (this.calm ? 0 : now * pace) + i * 23;
      const lap = run % (span * 2);
      const goingRight = lap < span;
      const x = Math.round(goingRight ? lap : span * 2 - lap);
      const facing: Doll.Facing = goingRight ? 'right' : 'left';
      let pixels: Array<{ x: number; y: number; colour: string }>;
      if (role === 'down') {
        pixels = Doll.crowdPixels(look, Doll.restPose(i % 2 ? 'left' : 'right'), { down: true });
        out.push(...pixels.map((p) => ({ x: 8 + i * 6 + p.x, y: p.y, colour: p.colour })));
        return;
      }
      const pose = Doll.dollPoseAt(i, now, { facing, moving: !this.calm, walked: run / 2, dirX: goingRight ? 1 : -1, calm: this.calm });
      pixels = Doll.crowdPixels(look, pose, role === 'crawl' ? { crawl: true, phase: Doll.phaseOf(run / 2) } : {});
      if (role === 'held') {
        const g = Doll.crowdGripOf(pose);
        const held = HeldItem.heldPixels(HeldItem.TINY_BLASTER, goingRight ? 0 : 8).map((p) => ({ x: g.x + p.x, y: g.y + p.y, colour: p.colour }));
        pixels = g.behind ? [...held, ...pixels] : [...pixels, ...held];
      }
      out.push(...pixels.map((p) => ({ x: x + p.x, y: p.y, colour: p.colour })));
    });
    return out.filter((p) => p.x >= 0 && p.y >= 0 && p.x < CROWD_W && p.y < CROWD_H);
  }

  /** What is wrong, in a few words. */
  status(): string {
    const c = this.condition;
    if (!this.wounds) return 'Whole.';
    const words: string[] = [];
    if (c.headless) words.push('no head');
    if (c.cut) words.push('cut in two');
    if (c.legs) words.push(c.legs === 2 ? 'no legs, crawling' : 'one leg lost');
    if (c.arms) words.push(c.arms === 2 ? 'no arms, nothing held' : 'one arm lost');
    const text = words.length ? words.join(', ') : 'wounded';
    return text[0]!.toUpperCase() + text.slice(1) + (c.fatal ? '. Down.' : '.');
  }
}
