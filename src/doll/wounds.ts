/**
 * A doll is its pixels: the optional body model that lets a doll be shot apart. A shot is traced through the grid and
 * the first living cell it meets is the hit; cells that are hit are destroyed, and cells no longer joined to the
 * torso fall off. Pure functions over the grid in grid.ts, with no engine.
 *
 * The numbers that decide a game (how hard each part takes a hit, when a limb counts as lost, what kills) are
 * DEFAULT_RULES: pass your own to any function that takes `rules`.
 */
import {
  CELLS, HEIGHT, WIDTH, HEAD_ROWS, TORSO_TOP, TORSO_BOTTOM, LEGS_TOP, PART_OF,
  cellAt, cellX, cellY, fresh, legLength, sink, type Part,
} from './grid';
import { shownColour, type DollLook, type Facing } from './look';

/** What decides a game. Change any of it; the defaults are what a fast shooter found fair. */
export interface WoundRules {
  /** How much of a weapon's damage a hit on each part takes. */
  zones: Record<Part, number>;
  /** A leg no longer carries the body when this many rows of it, or fewer, still stand. */
  legLostAt: number;
  /** An arm no longer works when this many of its cells, or fewer, are left (1 = only the shoulder). */
  armLostAt: number;
  /** Headless when fewer head cells than this are left. */
  headlessUnder: number;
  /** Cut in two when this many torso rows, one over the other, are gone from side to side. */
  cutRows: number;
  /** Share of full speed with 0, 1 and 2 legs lost. */
  speed: [number, number, number];
}

export const DEFAULT_RULES: Readonly<WoundRules> = Object.freeze({
  zones: Object.freeze({ head: 1.7, torso: 1, armL: 0.55, armR: 0.55, legL: 0.6, legR: 0.6 }) as Record<Part, number>,
  legLostAt: 3,
  armLostAt: 1,
  headlessUnder: 11,
  cutRows: 2,
  speed: Object.freeze([1, 0.65, 0.35]) as [number, number, number],
});

/** Rules with some fields changed. */
export function rulesWith(changes: Partial<WoundRules>): WoundRules {
  return { ...DEFAULT_RULES, ...changes, zones: { ...DEFAULT_RULES.zones, ...changes.zones } };
}

// Which cells hold on to which: neighbours of the same part, and the joints between parts
// (neck to shoulders, each arm at the shoulder only, each leg at the hip)
const LINKS: number[][] = Array.from({ length: CELLS }, () => []);
function link(a: number, b: number): void {
  if (a >= 0 && b >= 0 && PART_OF[a] && PART_OF[b]) { LINKS[a]!.push(b); LINKS[b]!.push(a); }
}
for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {
    const cell = cellAt(x, y);
    if (!PART_OF[cell]) continue;
    const right = cellAt(x + 1, y);
    const below = cellAt(x, y + 1);
    if (right >= 0 && PART_OF[right] === PART_OF[cell]) link(cell, right);
    if (below >= 0 && PART_OF[below] === PART_OF[cell]) link(cell, below);
  }
}
for (let x = 1; x <= 4; x++) {
  link(cellAt(x, HEAD_ROWS - 1), cellAt(x, TORSO_TOP)); // the neck
  link(cellAt(x, TORSO_BOTTOM), cellAt(x, LEGS_TOP)); // the hips
}
link(cellAt(0, TORSO_TOP), cellAt(1, TORSO_TOP)); // the shoulders
link(cellAt(5, TORSO_TOP), cellAt(4, TORSO_TOP));

/** The cells a cell holds on to (and is held by). */
export function linksOf(cell: number): readonly number[] {
  return LINKS[cell] ?? [];
}

const WHOLE = fresh();

/** The body as a short text: '' when whole, else the lost cells as hex (4 cells a character, 24 characters). */
export function encode(body: Uint8Array): string {
  let text = '';
  let any = false;
  for (let i = 0; i < CELLS; i += 4) {
    let nibble = 0;
    for (let bit = 0; bit < 4; bit++) if (WHOLE[i + bit] && !body[i + bit]) nibble |= 1 << bit;
    any = any || nibble > 0;
    text += nibble.toString(16);
  }
  return any ? text : '';
}

/** A body from its text. Anything that is not such a text is a whole body. */
export function decode(text: unknown): Uint8Array {
  const body = fresh();
  if (typeof text !== 'string' || text.length !== CELLS / 4) return body;
  for (let i = 0; i < CELLS; i += 4) {
    const nibble = parseInt(text[i / 4]!, 16);
    if (!Number.isFinite(nibble)) continue;
    for (let bit = 0; bit < 4; bit++) if (nibble & (1 << bit)) body[i + bit] = 0;
  }
  return body;
}

function count(body: Uint8Array, part: Part): number {
  let total = 0;
  for (let cell = 0; cell < CELLS; cell++) if (body[cell] && PART_OF[cell] === part) total++;
  return total;
}

export interface Condition {
  /** Legs and arms that no longer work (0 to 2 each). */
  legs: number;
  arms: number;
  /** The head is gone, or the torso is cut through: nobody lives through that. */
  headless: boolean;
  cut: boolean;
  fatal: boolean;
  /** Limbs lost in all. */
  stumps: number;
}

/** What a body can still do. */
export function condition(body: Uint8Array, rules: WoundRules = DEFAULT_RULES): Condition {
  const legs = (legLength(body, 'legL') <= rules.legLostAt ? 1 : 0) + (legLength(body, 'legR') <= rules.legLostAt ? 1 : 0);
  const arms = (count(body, 'armL') <= rules.armLostAt ? 1 : 0) + (count(body, 'armR') <= rules.armLostAt ? 1 : 0);
  const headless = count(body, 'head') < rules.headlessUnder;
  // Cut: cutRows torso rows, one over the other, gone from side to side
  const gone = (y: number) => !body[cellAt(1, y)] && !body[cellAt(2, y)] && !body[cellAt(3, y)] && !body[cellAt(4, y)];
  const need = Math.max(1, rules.cutRows);
  let cut = false;
  for (let y = TORSO_TOP; y + need - 1 <= TORSO_BOTTOM && !cut; y++) {
    cut = true;
    for (let k = 0; k < need; k++) cut = cut && gone(y + k);
  }
  return { legs, arms, headless, cut, fatal: headless || cut, stumps: legs + arms };
}

/** How fast a body moves, as a share of full speed, with this many legs lost. */
export function speedFactor(legs: number, rules: WoundRules = DEFAULT_RULES): number {
  return rules.speed[Math.max(0, Math.min(2, legs))]!;
}

/** How much of a hit a part takes. */
export function zoneOf(part: Part, rules: WoundRules = DEFAULT_RULES): number {
  return rules.zones[part];
}

/** Where a doll's grid sits in your world: its top left corner and how big one cell is. */
export interface Placement {
  left: number;
  top: number;
  px: number;
}

/**
 * The grid of a doll standing with its soles at solesY, centred on x, at `px` world pixels a cell.
 * A body whose legs are shorter sinks (the longer leg carries it).
 */
export function standAt(body: Uint8Array, x: number, solesY: number, px = 1): Placement {
  return { left: x - (WIDTH * px) / 2, top: solesY - (HEIGHT - sink(body)) * px, px };
}

/** World position of the centre of a cell. */
export function cellCentre(at: Placement, cell: number): { x: number; y: number } {
  return { x: at.left + (cellX(cell) + 0.5) * at.px, y: at.top + (cellY(cell) + 0.5) * at.px };
}

export interface Hit {
  cell: number;
  part: Part;
  /** How far along the path, in world pixels from its start. */
  at: number;
  x: number;
  y: number;
}

/**
 * The first living cell met by a shot flying from x0, y0 to x1, y1 (world pixels) past a doll placed at `at`.
 * `half` is half the width of the shot in world pixels. Null when it touches nothing.
 */
export function trace(body: Uint8Array, at: Placement, x0: number, y0: number, x1: number, y1: number, half = 0): Hit | null {
  const { left, top, px } = at;
  const right = left + WIDTH * px;
  const bottom = top + HEIGHT * px;
  if (Math.max(x0, x1) < left - half || Math.min(x0, x1) > right + half || Math.max(y0, y1) < top - half || Math.min(y0, y1) > bottom + half) {
    return null;
  }
  const length = Math.hypot(x1 - x0, y1 - y0);
  const dx = length ? (x1 - x0) / length : 0;
  const dy = length ? (y1 - y0) / length : 0;
  // The middle of the shot first, then its edges; two looks a cell
  const offsets = half > 0 ? [0, -half, half] : [0];
  const stride = px / 2;
  for (let step = 0; step <= length; step += stride) {
    for (const offset of offsets) {
      const sx = x0 + dx * step - dy * offset;
      const sy = y0 + dy * step + dx * offset;
      const cell = cellAt(Math.floor((sx - left) / px), Math.floor((sy - top) / px));
      if (cell >= 0 && body[cell]) return { cell, part: PART_OF[cell] as Part, at: step, x: sx, y: sy };
    }
  }
  return null;
}

/** The living cell nearest to a world point (a blast, a bite). -1 when nothing is left. */
export function nearestCell(body: Uint8Array, at: Placement, x: number, y: number): number {
  let best = -1;
  let bestDistance = Infinity;
  for (let cell = 0; cell < CELLS; cell++) {
    if (!body[cell]) continue;
    const c = cellCentre(at, cell);
    const distance = Math.hypot(c.x - x, c.y - y);
    if (distance < bestDistance) { bestDistance = distance; best = cell; }
  }
  return best;
}

/**
 * Destroy up to `amount` cells where a shot flying along dirX, dirY struck `cell`: the cell itself, then those
 * nearest the shot's path, further in before to the side, within `reach` cells. Returns the cells destroyed.
 * `random` jitters the order a little; pass a seeded one to repeat a wound.
 */
export function carve(body: Uint8Array, cell: number, dirX: number, dirY: number, amount: number, reach = 2.5, random: () => number = Math.random): number[] {
  if (cell < 0 || amount <= 0) return [];
  const cx = cellX(cell);
  const cy = cellY(cell);
  const found: Array<{ cell: number; score: number }> = [];
  for (let other = 0; other < CELLS; other++) {
    if (!body[other]) continue;
    const ox = cellX(other) - cx;
    const oy = cellY(other) - cy;
    if (Math.hypot(ox, oy) > reach) continue;
    const along = ox * dirX + oy * dirY;
    const aside = Math.abs(ox * -dirY + oy * dirX);
    found.push({ cell: other, score: other === cell ? -1 : aside * 1.6 + (along < 0 ? 1.5 - along : along * 0.4) + random() * 0.7 });
  }
  found.sort((a, b) => a.score - b.score);
  const gone = found.slice(0, Math.max(1, Math.floor(amount))).map((item) => item.cell);
  for (const item of gone) body[item] = 0;
  return gone;
}

/** Remove every cell no longer joined to the torso (through living cells and joints). Returns them. */
export function detach(body: Uint8Array): number[] {
  const held = new Uint8Array(CELLS);
  const queue: number[] = [];
  for (let cell = 0; cell < CELLS; cell++) {
    if (body[cell] && PART_OF[cell] === 'torso') { held[cell] = 1; queue.push(cell); }
  }
  while (queue.length) {
    const cell = queue.pop()!;
    for (const other of LINKS[cell]!) {
      if (body[other] && !held[other]) { held[other] = 1; queue.push(other); }
    }
  }
  const fallen: number[] = [];
  for (let cell = 0; cell < CELLS; cell++) {
    if (body[cell] && !held[cell]) { body[cell] = 0; fallen.push(cell); }
  }
  return fallen;
}

/** Split cells into pieces: groups of cells that touch side to side or up and down. */
export function pieces(cells: number[]): number[][] {
  const left = new Set(cells);
  const groups: number[][] = [];
  while (left.size) {
    const start = left.values().next().value as number;
    left.delete(start);
    const group = [start];
    for (let i = 0; i < group.length; i++) {
      const x = cellX(group[i]!);
      const y = cellY(group[i]!);
      for (const other of [cellAt(x - 1, y), cellAt(x + 1, y), cellAt(x, y - 1), cellAt(x, y + 1)]) {
        if (left.has(other)) { left.delete(other); group.push(other); }
      }
    }
    groups.push(group);
  }
  return groups;
}

/** One shot, start to end: carve where it hit, then let go of what is no longer held. */
export function shoot(body: Uint8Array, hit: number, dirX: number, dirY: number, amount: number, reach = 2.5, random: () => number = Math.random): { gone: number[]; fallen: number[] } {
  const gone = carve(body, hit, dirX, dirY, amount, reach, random);
  return { gone, fallen: detach(body) };
}

/** A piece that fell off: its cells, and its pixels in grid coordinates, coloured as they were (raw where torn). */
export interface FallenPiece {
  cells: number[];
  pixels: Array<{ x: number; y: number; colour: string }>;
}

/**
 * What fell off, ready to draw: `body` is the body after the shot, `fallen` what detach returned. Each piece keeps
 * its colours, and is raw where it was torn from the rest. How the pieces fly and land is up to the game.
 */
export function fallenPieces(body: Uint8Array, fallen: number[], look: DollLook, facing: Facing = 'front'): FallenPiece[] {
  const was = body.slice();
  for (const cell of fallen) was[cell] = 1;
  return pieces(fallen).map((group) => ({
    cells: group,
    pixels: group.map((cell) => ({ x: cellX(cell), y: cellY(cell), colour: shownColour(was, look, cell, facing) })),
  }));
}
