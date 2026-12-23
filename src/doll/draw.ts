/**
 * Drawing a doll: a list of coloured pixels on its frame (no canvas needed), or straight onto a canvas at any whole
 * scale. The frame is the grid with MARGIN pixels of room on each side for the parts a pose shifts. The soles stay
 * on the same row of the frame: a body that lost its legs sinks to them.
 */
import { CELLS, HEIGHT, WIDTH, LEGS_TOP, TORSO_TOP, PART_OF, cellX, cellY, fresh, sink, type Part } from './grid';
import { cellColour, lit, shownColour, type DollLight, type DollLook } from './look';
import { HELD_DIRECTIONS } from './held';
import { MARGIN, REST, type Pose } from './pose';

export const FRAME_WIDTH = WIDTH + MARGIN * 2;
export const FRAME_HEIGHT = HEIGHT + MARGIN * 2;
/** The row of the grid where the hands hold things (gun height). */
export const GRIP_ROW = 8;
/** The row of the frame the soles stand on. */
export const SOLES_ROW = MARGIN + HEIGHT - 1;

export interface DollPixel {
  x: number;
  y: number;
  colour: string;
  cell: number;
  part: Part;
}

/** Legs first, then the torso and the head, then the arms over them. */
const ORDER: readonly Part[] = ['legL', 'legR', 'torso', 'head', 'armL', 'armR'];
/** Side on: the far leg and the far arm first, the near arm over everything. */
const ORDER_RIGHT: readonly Part[] = ['armL', 'legL', 'legR', 'torso', 'head', 'armR'];
const ORDER_LEFT: readonly Part[] = ['armR', 'legR', 'legL', 'torso', 'head', 'armL'];

const WHOLE = fresh();

/** The cells of each part (worked out once). */
const CELLS_OF = {} as Record<Part, number[]>;
for (const part of ORDER) {
  CELLS_OF[part] = [];
  for (let cell = 0; cell < CELLS; cell++) if (PART_OF[cell] === part) CELLS_OF[part].push(cell);
}

function count(body: Uint8Array, part: Part): number {
  let n = 0;
  const list = CELLS_OF[part];
  for (let i = 0; i < list.length; i++) if (body[list[i]!]) n++;
  return n;
}

/** True when the doll is drawn side on: one leg behind the other, one arm over the body. */
function sideOn(pose: Pose): boolean {
  return !pose.flat && (pose.facing === 'left' || pose.facing === 'right');
}

/** The arm that holds what the doll aims: the one on the side it aims to, or the other when that one is gone. */
function gunArm(body: Uint8Array, pose: Pose): 'armL' | 'armR' {
  let want: 'armL' | 'armR';
  if (pose.facing === 'right') want = 'armR';
  else if (pose.facing === 'left') want = 'armL';
  else want = Math.cos((pose.aim * Math.PI * 2) / HELD_DIRECTIONS) < -0.01 ? 'armL' : 'armR';
  const other = want === 'armL' ? 'armR' : 'armL';
  return count(body, want) < 2 && count(body, other) >= 2 ? other : want;
}

/** The column the shoulders are on when the doll is side on. */
function shoulderColumn(pose: Pose): number {
  return pose.facing === 'right' ? 3 : 2;
}

const HAND: [number, number] = [0, 0];

/**
 * Where the hand that holds the item is, on the grid (not moved by the pose yet). Side on, the hand is out in
 * front of the chest and goes round with the aim. Facing the viewer it is low beside the hip, facing away it is
 * up beside the shoulder: there the item is clear of the body, so it shows whichever way it points.
 */
function handAt(pose: Pose, arm: 'armL' | 'armR'): [number, number] {
  const angle = (pose.aim * Math.PI * 2) / HELD_DIRECTIONS;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  if (pose.facing === 'left' || pose.facing === 'right') {
    HAND[0] = shoulderColumn(pose) + Math.round(3 * cos);
    HAND[1] = GRIP_ROW + Math.round(2 * sin);
  } else {
    HAND[0] = arm === 'armR' ? WIDTH : -1;
    HAND[1] = pose.facing === 'back' ? GRIP_ROW - 1 : GRIP_ROW + 1;
  }
  if (pose.kick) {
    HAND[0] -= Math.round(cos) * pose.kick;
    HAND[1] -= Math.round(sin) * pose.kick;
  }
  return HAND;
}

/**
 * Every pixel of a doll in a pose, in drawing order: `each(x, y, colour, cell, part)` on its frame. The one place
 * that knows where a pixel goes; dollPixels lists what it says and drawDoll draws it, with nothing made on the way.
 */
function eachPixel(cells: Uint8Array | null, look: DollLook, pose: Pose, each: (x: number, y: number, colour: string, cell: number, part: Part) => void): void {
  const body = cells ?? WHOLE;
  const down = cells ? sink(body) : 0;
  const side = sideOn(pose);
  const order = !side ? ORDER : pose.facing === 'right' ? ORDER_RIGHT : ORDER_LEFT;
  const far = !side ? '' : pose.facing === 'right' ? 'legL' : 'legR';
  const holds = pose.aim >= 0 ? gunArm(body, pose) : '';
  const standing = !pose.stepL[0] && !pose.stepL[1] && !pose.stepR[0] && !pose.stepR[1] && !pose.upperY;
  const column = shoulderColumn(pose);
  let handX = 0, handY = 0;
  if (holds) { const hand = handAt(pose, holds); handX = hand[0]; handY = hand[1]; }
  for (let p = 0; p < order.length; p++) {
    const part = order[p]!;
    if (side && holds && part === holds) continue; // the arm that holds goes over everything: see below
    drawPart(part);
  }
  if (side && holds) drawPart(holds);

  function drawPart(part: Part): void {
    const leg = part === 'legL' || part === 'legR';
    const arm = part === 'armL' || part === 'armR';
    const left = part === 'legL' || part === 'armL';
    const step = left ? pose.stepL : pose.stepR;
    const list = CELLS_OF[part];
    for (let i = 0; i < list.length; i++) {
      const cell = list[i]!;
      if (!body[cell]) continue;
      let x = cellX(cell), y = cellY(cell);
      if (leg) {
        // swung from the hip: each row a little further to the foot; off the ground the knee folds a row away
        const row = y - LEGS_TOP;
        const lean = (step[0] * row) / 4;
        x += (left ? pose.legL[0] : pose.legR[0]) + (lean < 0 ? -Math.round(-lean) : Math.round(lean));
        y += (left ? pose.legL[1] : pose.legR[1]) - (step[1] >= 1 && row >= 2 ? 1 : 0) - (step[1] >= 2 && row >= 4 ? 1 : 0);
        if (side) {
          x += left ? 1 : -1; // one leg behind the other
          if (part === far && standing) x += pose.facing === 'right' ? -1 : 1; // at rest the far foot is a pixel back
        }
      } else {
        y += pose.upperY;
        if (arm) {
          const along = y - pose.upperY - TORSO_TOP; // 0 at the shoulder, 4 at the hand
          if (part === holds) {
            // from the shoulder to the grip: side on a straight reach, front and back the upper arm down the side
            const sx = side ? column : x, sy = TORSO_TOP + pose.upperY, hy = handY + pose.upperY;
            if (side) {
              x = sx + Math.round(((handX - sx) * along) / 4);
              y = sy + Math.round(((hy - sy) * along) / 4);
            } else {
              const drop = Math.abs(hy - sy), reach = Math.abs(handX - sx);
              const at = Math.round((along * (drop + reach)) / 4);
              y = sy + Math.sign(hy - sy) * Math.min(at, drop);
              x = sx + Math.sign(handX - sx) * Math.max(0, at - drop);
            }
          } else {
            y += left ? pose.armL : pose.armR;
            x += left ? pose.armLX : pose.armRX;
            if (side) x = column + (left ? pose.armLX : pose.armRX) + (along >= 3 ? (left ? pose.swingL : pose.swingR) : 0);
          }
        }
      }
      // a whole body has no torn edge to look for
      let colour = pose.flash ? '#ffffff' : cells ? shownColour(body, look, cell, pose.facing, pose.blink) : cellColour(look, cell, pose.facing, pose.blink);
      if (part === far && !pose.flash) colour = lit(colour, FAR_LIGHT); // the leg behind is in the body's shade
      each(MARGIN + x + pose.x, MARGIN + y + pose.y + down, colour, cell, part);
    }
  }
}

/** The shade on the far leg of a doll seen side on. */
const FAR_LIGHT = '#b4b4c0';

/** The pixels of a doll in a pose, in drawing order, on its FRAME_WIDTH x FRAME_HEIGHT frame. */
export function dollPixels(cells: Uint8Array | null, look: DollLook, pose: Pose = REST, light?: DollLight | null): DollPixel[] {
  const out: DollPixel[] = [];
  eachPixel(cells, look, pose, (x, y, colour, cell, part) => { out.push({ x, y, colour: lit(colour, light), cell, part }); });
  return out;
}

/**
 * Draw a doll onto a canvas with its frame's top left at x, y, each pixel `scale` canvas pixels. Clears nothing.
 * `light` is the light of the scene it stands in (see lit): every colour is multiplied with it.
 */
export function drawDoll(ctx: CanvasRenderingContext2D, cells: Uint8Array | null, look: DollLook, pose: Pose = REST, x = 0, y = 0, scale = 1, light?: DollLight | null): void {
  const s = Math.max(1, Math.round(scale));
  let last = '';
  eachPixel(cells, look, pose, (px, py, colour) => {
    if (colour !== last) { ctx.fillStyle = lit(colour, light); last = colour; } // a run of one colour sets it once
    ctx.fillRect(x + px * s, y + py * s, s, s);
  });
}

/** A doll on a canvas of its own (FRAME_WIDTH x FRAME_HEIGHT times scale). */
export function dollCanvas(cells: Uint8Array | null, look: DollLook, pose: Pose = REST, scale = 1): HTMLCanvasElement {
  const s = Math.max(1, Math.round(scale));
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_WIDTH * s;
  canvas.height = FRAME_HEIGHT * s;
  drawDoll(canvas.getContext('2d')!, cells, look, pose, 0, 0, s);
  return canvas;
}


/**
 * Where the hands are on the frame in this pose (for something held: see held.ts), and whether the item goes behind
 * the body. With `pose.aim` set (a doll that aims what it holds) this is the hand of the arm that reaches to the
 * grip, `direction` is the one of the item's 16 drawings to use, and the item is drawn first with the doll over it,
 * so the hand closes on the grip and a stock tucks in behind the body.
 */
export function gripOf(cells: Uint8Array | null, pose: Pose = REST): { x: number; y: number; behind: boolean; direction?: number } {
  const body = cells ?? WHOLE;
  if (pose.aim >= 0) {
    const hand = handAt(pose, gunArm(body, pose));
    return { x: MARGIN + hand[0] + pose.x, y: MARGIN + hand[1] + sink(body) + pose.y + pose.upperY, behind: true, direction: pose.aim };
  }
  return {
    x: MARGIN + WIDTH / 2 + pose.x,
    y: MARGIN + GRIP_ROW + sink(body) + pose.y + pose.upperY,
    behind: pose.facing === 'back',
  };
}
