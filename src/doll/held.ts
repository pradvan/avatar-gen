/**
 * Something held (a tool, a gun) drawn in any of 16 directions by placing every pixel of its art on a whole pixel
 * for that direction: never a turned picture, so a barrel stays a clean line of pixels at every angle.
 */

/**
 * Pixel art kept as data: rows of characters and a palette. '.' is clear; any other character is an index into
 * `pal` (0 to 9, then a to z). The art points right; `gripX`, `gripY` is where the hand holds it.
 */
export interface HeldArt {
  pal: string[];
  rows: string[];
  gripX: number;
  gripY: number;
}

export interface HeldPixel {
  /** In pixels from the grip. */
  x: number;
  y: number;
  colour: string;
}

/** Directions drawn by default, evenly round the circle (0 points right, then clockwise on screen). */
export const HELD_DIRECTIONS = 16;

/** A small blaster, the sample item (6 x 2). */
export const BLASTER: HeldArt = { pal: ['#0b0d10', '#59626f', '#9aa5b3', '#ff5a4f'], rows: ['.11123', '.0....'], gripX: 1, gripY: 0 };

/** The blaster for the 3 x 8 crowd doll: two pixels. */
export const TINY_BLASTER: HeldArt = { pal: ['#59626f', '#ff5a4f'], rows: ['01'], gripX: 0, gripY: 0 };

function paletteIndex(char: string): number {
  return char >= 'a' ? char.charCodeAt(0) - 87 : Number(char);
}

/** Problems in a piece of art (uneven rows, a colour not in the palette, a grip outside it). Empty when sound. */
export function heldProblems(art: HeldArt): string[] {
  const problems: string[] = [];
  if (!art.rows.length) return ['no rows'];
  const width = art.rows[0]!.length;
  art.rows.forEach((row, y) => {
    if (row.length !== width) problems.push(`row ${y} is ${row.length} wide, not ${width}`);
    for (const char of row) {
      if (char === '.') continue;
      const index = paletteIndex(char);
      if (!Number.isInteger(index) || index < 0 || index >= art.pal.length) problems.push(`row ${y} uses "${char}", which is not in the palette`);
    }
  });
  if (art.gripX < 0 || art.gripX >= width || art.gripY < 0 || art.gripY >= art.rows.length) problems.push('the grip is outside the art');
  return problems;
}

/** The drawn direction nearest to an angle (radians, 0 = right, clockwise on screen), 0 to directions - 1. */
export function heldDirection(angle: number, directions = HELD_DIRECTIONS): number {
  const step = (Math.PI * 2) / directions;
  return ((Math.round(angle / step) % directions) + directions) % directions;
}

/**
 * The art pointing in one of its directions, as pixels from the grip. Pointing left it is turned over so its top
 * stays up. Where two pixels land on one, the part nearer the hand shows.
 */
export function heldPixels(art: HeldArt, direction: number, directions = HELD_DIRECTIONS): HeldPixel[] {
  const angle = (direction * Math.PI * 2) / directions;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const upright = cos < -0.01 ? -1 : 1;
  const taken = new Map<string, HeldPixel>();
  for (let column = art.rows[0]!.length - 1; column >= 0; column--) {
    art.rows.forEach((row, rowIndex) => {
      const char = row[column]!;
      if (char === '.') return;
      const along = column - art.gripX;
      const across = (rowIndex - art.gripY) * upright;
      const x = Math.round(along * cos - across * sin);
      const y = Math.round(along * sin + across * cos);
      taken.set(`${x},${y}`, { x, y, colour: art.pal[paletteIndex(char)]! });
    });
  }
  return Array.from(taken.values());
}

/** Draw the art at a grip point on a canvas, each pixel `scale` canvas pixels. */
export function drawHeld(ctx: CanvasRenderingContext2D, art: HeldArt, direction: number, x: number, y: number, scale = 1, directions = HELD_DIRECTIONS): void {
  const s = Math.max(1, Math.round(scale));
  for (const p of heldPixels(art, direction, directions)) {
    ctx.fillStyle = p.colour;
    ctx.fillRect(x + p.x * s, y + p.y * s, s, s);
  }
}
