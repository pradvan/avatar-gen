/**
 * The doll's grid: 6 pixels wide, 16 tall, one cell per pixel drawn, each cell part of the head, the torso, an arm
 * or a leg. Everything a doll needs to be drawn and to stand; wounds (shots, carving, what falls off) are in
 * wounds.ts and are optional.
 *
 * A body is a `Uint8Array` of CELLS flags (1 = the cell is there). `fresh()` is a whole one.
 */

export const WIDTH = 6;
export const HEIGHT = 16;
export const CELLS = WIDTH * HEIGHT;

export type Part = 'head' | 'torso' | 'armL' | 'armR' | 'legL' | 'legR';

export const PARTS: readonly Part[] = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];

// H head, T torso, A and B the arms, L and R the legs
export const TEMPLATE: readonly string[] = [
  '.HHHH.',
  'HHHHHH',
  'HHHHHH',
  'HHHHHH',
  'HHHHHH',
  '.HHHH.',
  'ATTTTB',
  'ATTTTB',
  'ATTTTB',
  'ATTTTB',
  'ATTTTB',
  '.LLRR.',
  '.LLRR.',
  '.LLRR.',
  '.LLRR.',
  '.LLRR.',
];

const LETTERS: Record<string, Part> = { H: 'head', T: 'torso', A: 'armL', B: 'armR', L: 'legL', R: 'legR' };

export const HEAD_ROWS = 6;
export const TORSO_TOP = 6;
export const TORSO_BOTTOM = 10;
export const LEGS_TOP = 11;
export const LEG_ROWS = HEIGHT - LEGS_TOP;
/** Cells in one whole arm. */
export const ARM_SIZE = TORSO_BOTTOM - TORSO_TOP + 1;

/** The part of each cell ('' where the template is empty). */
export const PART_OF: ReadonlyArray<Part | ''> = TEMPLATE.flatMap((row) => row.split('').map((c) => LETTERS[c] ?? ''));

export function cellAt(x: number, y: number): number {
  return x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT ? -1 : y * WIDTH + x;
}

export function cellX(cell: number): number {
  return cell % WIDTH;
}

export function cellY(cell: number): number {
  return Math.floor(cell / WIDTH);
}

export function partOf(cell: number): Part | '' {
  return PART_OF[cell] ?? '';
}

/** A whole body. */
export function fresh(): Uint8Array {
  const body = new Uint8Array(CELLS);
  for (let cell = 0; cell < CELLS; cell++) body[cell] = PART_OF[cell] ? 1 : 0;
  return body;
}

/** Every living cell. */
export function living(body: Uint8Array): number[] {
  const cells: number[] = [];
  for (let cell = 0; cell < CELLS; cell++) if (body[cell]) cells.push(cell);
  return cells;
}

/** Rows of a leg still standing, counted down from the hip (0 to LEG_ROWS). Half a row still stands. */
export function legLength(body: Uint8Array, leg: 'legL' | 'legR'): number {
  const x = leg === 'legL' ? 1 : 3;
  let rows = 0;
  for (let y = LEGS_TOP; y < HEIGHT; y++) {
    if (!body[cellAt(x, y)] && !body[cellAt(x + 1, y)]) break;
    rows++;
  }
  return rows;
}

/** Rows the body has sunk because its legs are shorter: the longer leg carries it. */
export function sink(body: Uint8Array): number {
  return LEG_ROWS - Math.max(legLength(body, 'legL'), legLength(body, 'legR'));
}
