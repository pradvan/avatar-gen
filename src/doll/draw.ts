/**
 * Drawing a doll: a list of coloured pixels on its frame (no canvas needed), or straight onto a canvas at any whole
 * scale. The frame is the grid with MARGIN pixels of room on each side for the parts a pose shifts. The soles stay
 * on the same row of the frame: a body that lost its legs sinks to them.
 */
import { CELLS, HEIGHT, WIDTH, PART_OF, cellX, cellY, fresh, sink, type Part } from './grid';
import { cellColour, lit, shownColour, type DollLight, type DollLook } from './look';
import { MARGIN, REST, type Pose } from './pose';

export const FRAME_WIDTH = WIDTH + MARGIN * 2;
export const FRAME_HEIGHT = HEIGHT + MARGIN * 2;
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

const WHOLE = fresh();

/** The cells of each part, in ORDER (worked out once). */
const PART_CELLS: number[][] = ORDER.map((part) => {
  const cells: number[] = [];
  for (let cell = 0; cell < CELLS; cell++) if (PART_OF[cell] === part) cells.push(cell);
  return cells;
});

/**
 * Every pixel of a doll in a pose, in drawing order: `each(x, y, colour, cell, part)` on its frame. The one place
 * that knows where a pixel goes; dollPixels lists what it says and drawDoll draws it, with nothing made on the way.
 */
function eachPixel(cells: Uint8Array | null, look: DollLook, pose: Pose, each: (x: number, y: number, colour: string, cell: number, part: Part) => void): void {
  const body = cells ?? WHOLE;
  const down = cells ? sink(body) : 0;
  for (let p = 0; p < ORDER.length; p++) {
    const part = ORDER[p]!;
    // where the part is moved to in this pose
    let dx = pose.x;
    let dy = pose.y + down;
    if (part === 'legL') { dx += pose.legL[0]; dy += pose.legL[1]; }
    else if (part === 'legR') { dx += pose.legR[0]; dy += pose.legR[1]; }
    else {
      dy += pose.upperY + (part === 'armL' ? pose.armL : part === 'armR' ? pose.armR : 0);
      dx += part === 'armL' ? pose.armLX : part === 'armR' ? pose.armRX : 0;
    }
    const list = PART_CELLS[p]!;
    for (let i = 0; i < list.length; i++) {
      const cell = list[i]!;
      if (!body[cell]) continue;
      // a whole body has no torn edge to look for
      const colour = pose.flash ? '#ffffff' : cells ? shownColour(body, look, cell, pose.facing, pose.blink) : cellColour(look, cell, pose.facing, pose.blink);
      each(MARGIN + cellX(cell) + dx, MARGIN + cellY(cell) + dy, colour, cell, part);
    }
  }
}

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

/** The row of the grid where the hands hold things (gun height). */
export const GRIP_ROW = 8;

/**
 * Where the hands are on the frame in this pose (for something held: see held.ts), and whether the item goes behind
 * the body (the doll faces away).
 */
export function gripOf(cells: Uint8Array | null, pose: Pose = REST): { x: number; y: number; behind: boolean } {
  return {
    x: MARGIN + WIDTH / 2 + pose.x,
    y: MARGIN + GRIP_ROW + sink(cells ?? WHOLE) + pose.y + pose.upperY,
    behind: pose.facing === 'back',
  };
}
