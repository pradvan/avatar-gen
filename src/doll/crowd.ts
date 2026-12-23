/**
 * The crowd doll: the same person in 3 x 8 pixels, for screens full of people or seen from far off. The same look
 * (dollLook) and the same poses and clock (dollPoseAt, walkPose) as the 6 x 16 doll; it adds lying down (fallen)
 * and crawling on the belly. No wounds and no face: at this size a head is two rows of hair and skin.
 *
 *   HHH   hair, or a hat
 *   HHH   the face (hair at the back of the head)
 *   ATB   sleeves and the shirt
 *   ATB
 *   ATB   hands and the belt
 *   LTR   hips
 *   L.R   legs
 *   L.R   boots
 */
import type { Part } from './grid';
import { PANTS, lit, type DollLight, type DollLook, type Facing } from './look';
import type { Pose } from './pose';
import { REST } from './pose';

export const CROWD_WIDTH = 3;
export const CROWD_HEIGHT = 8;
/** The crowd doll's frame is square, so a body lying down fits the same frame as one standing. */
export const CROWD_FRAME = 12;
const M = 2;
/** The row of the frame the soles (and a body lying down) rest on. */
export const CROWD_GROUND = M + CROWD_HEIGHT - 1;

const TEMPLATE = ['HHH', 'HHH', 'ATB', 'ATB', 'ATB', 'LTR', 'L.R', 'L.R'];
const LETTERS: Record<string, Part> = { H: 'head', T: 'torso', A: 'armL', B: 'armR', L: 'legL', R: 'legR' };
const CELLS: Array<{ x: number; y: number; part: Part }> = [];
TEMPLATE.forEach((row, y) => row.split('').forEach((c, x) => { if (LETTERS[c]) CELLS.push({ x, y, part: LETTERS[c]! }); }));

/** The colour of one pixel of the crowd doll standing. */
export function crowdColour(look: DollLook, x: number, y: number, facing: Facing = 'front'): string {
  const hair = look.scalp === 'full' ? look.hair : look.skin;
  if (y === 0) return look.hat && look.hat.kind !== 'ears' ? look.hat.colour : hair;
  if (y === 1) {
    if (look.frame) return x === 1 && facing !== 'back' ? look.skin : look.frame;
    if (facing === 'back') return look.scalp === 'full' ? look.hair : look.skinDark;
    const behind = facing === 'left' ? x === 2 : facing === 'right' ? x === 0 : false;
    if (look.scalp === 'full' && (behind || (look.long && x !== 1))) return look.hair;
    return look.skin;
  }
  if (y <= 4) {
    if (x !== 1) return y === 4 ? look.skin : look.sleeve;
    return y === 4 ? (look.pants === PANTS ? PANTS : look.shirtDark) : look.shirt;
  }
  if (y === 5 && look.hem) return look.shirt;
  return y === 7 ? look.boots : look.pants;
}

export interface CrowdPixel { x: number; y: number; colour: string; part: Part }

export interface CrowdOptions {
  /** Lying on the ground: fallen, knocked out, dead. */
  down?: boolean;
  /** On the belly, pulling itself along (the walk phase in pose drives the reach). */
  crawl?: boolean;
  /** 0 to 3, for the crawl. */
  phase?: number;
  /** The light of the scene it stands in (see lit): every colour is multiplied with it. */
  light?: DollLight | null;
}

/**
 * The pixels of a crowd doll on its CROWD_FRAME x CROWD_FRAME frame. Standing it takes the pose's facing, steps
 * (the legs; an arm swing jars at this size), flinch and kick; the breath and blink are left out too.
 */
export function crowdPixels(look: DollLook, pose: Pose = REST, options: CrowdOptions = {}): CrowdPixel[] {
  const out: CrowdPixel[] = [];
  eachPixel(look, pose, options, (x, y, colour, part) => { out.push({ x, y, colour: lit(colour, options.light), part }); });
  return out;
}

const ORDER: readonly Part[] = ['legL', 'legR', 'torso', 'head', 'armL', 'armR'];

/** Every pixel of a crowd doll, in drawing order: crowdPixels lists them, drawCrowd draws them with nothing made on the way. */
function eachPixel(look: DollLook, pose: Pose, options: CrowdOptions, each: (x: number, y: number, colour: string, part: Part) => void): void {
  const white = pose.flash;
  if (options.down || options.crawl) {
    const headRight = pose.facing !== 'left' && pose.facing !== 'back';
    for (const c of CELLS) {
      // lying: the standing pixel laid on the ground with the head the way it faces (left or right)
      const along = headRight ? CROWD_HEIGHT - 1 - c.y : c.y;
      each(M + along + pose.x, CROWD_GROUND - (CROWD_WIDTH - 1 - c.x), white ? '#ffffff' : crowdColour(look, c.x, c.y, 'front'), c.part);
    }
    if (options.crawl) {
      // A hand reaches past the head and plants, then the body is hauled up to it
      const reach = (options.phase ?? 0) % 2 === 0;
      const ahead = headRight ? M + CROWD_HEIGHT + (reach ? 1 : 0) : M - 1 - (reach ? 1 : 0);
      each(ahead + pose.x, CROWD_GROUND, white ? '#ffffff' : look.skin, headRight ? 'armR' : 'armL');
    }
    return;
  }
  const left = Math.floor((CROWD_FRAME - CROWD_WIDTH) / 2);
  for (let p = 0; p < ORDER.length; p++) {
    const part = ORDER[p]!;
    let dx = pose.x + left;
    let dy = pose.y + M;
    // (a leg off the ground in a stride is a pixel up and a pixel the way it goes: all a 3 x 8 doll can show)
    if (part === 'legL') { dx += pose.legL[0] + (pose.stepL[1] ? pose.way : 0); dy += pose.legL[1] - (pose.stepL[1] ? 1 : 0); }
    else if (part === 'legR') { dx += pose.legR[0] + (pose.stepR[1] ? pose.way : 0); dy += pose.legR[1] - (pose.stepR[1] ? 1 : 0); }
    for (const c of CELLS) {
      if (c.part !== part) continue;
      each(c.x + dx, c.y + dy, white ? '#ffffff' : crowdColour(look, c.x, c.y, pose.facing), part);
    }
  }
}

/** Draw a crowd doll with its frame's top left at x, y, each pixel `scale` canvas pixels. Clears nothing. */
export function drawCrowd(ctx: CanvasRenderingContext2D, look: DollLook, pose: Pose = REST, x = 0, y = 0, scale = 1, options: CrowdOptions = {}): void {
  const s = Math.max(1, Math.round(scale));
  let last = '';
  eachPixel(look, pose, options, (px, py, colour) => {
    if (colour !== last) { ctx.fillStyle = lit(colour, options.light); last = colour; } // a run of one colour sets it once
    ctx.fillRect(x + px * s, y + py * s, s, s);
  });
}

/** A crowd doll on a canvas of its own. */
export function crowdCanvas(look: DollLook, pose: Pose = REST, scale = 1, options: CrowdOptions = {}): HTMLCanvasElement {
  const s = Math.max(1, Math.round(scale));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CROWD_FRAME * s;
  drawCrowd(canvas.getContext('2d')!, look, pose, 0, 0, s, options);
  return canvas;
}

/** Where the crowd doll's hand is on its frame (for something held), and whether the item goes behind it. */
export function crowdGripOf(pose: Pose = REST): { x: number; y: number; behind: boolean } {
  const left = Math.floor((CROWD_FRAME - CROWD_WIDTH) / 2);
  const side = pose.facing === 'right' ? 2 : pose.facing === 'left' ? 0 : 1;
  return { x: left + side + pose.x, y: M + 3 + pose.y, behind: pose.facing === 'back' };
}
