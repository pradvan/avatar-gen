/**
 * The voxel doll's body: the 6 x 16 pixel doll made solid. Every doll pixel becomes `detail` voxels a side (two by
 * default: 12 wide, 32 tall), the head is given depth and rounded, and each voxel takes the colour the pixel doll
 * paints in the facing that voxel is seen from. So every hat, beard, eyewear and dress rule of the doll's look
 * carries over, and a pixel doll and a voxel doll of one identity are the same person.
 *
 * The body is ten rigid parts (head, torso, two upper arms, two forearms, two thighs, two shins), each a list of
 * voxels about its joint. A pose (pose.ts) gives each part a rotation and a place. Any renderer that draws parts of
 * voxels with one transform a part can draw it; sprite.ts draws it to pixels from any angle.
 *
 * Space, in voxels: x to the doll's column 0 (the left of the picture when it faces you), y up from the soles,
 * z the way it faces. Names follow the pixel doll: armL and legL are the ones on column 0's side.
 */
import { cellAt, WIDTH, HEIGHT, LEGS_TOP, TORSO_TOP, TORSO_BOTTOM, HEAD_ROWS } from '../doll/grid';
import { cellColour, type DollLook } from '../doll/look';

export type VoxelPartName = 'torso' | 'head' | 'armL' | 'foreL' | 'armR' | 'foreR' | 'legL' | 'shinL' | 'legR' | 'shinR';

/** The parts in the order of their `index`. A part's parent always comes before it. */
export const VOXEL_PARTS: readonly VoxelPartName[] = ['torso', 'head', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'legR', 'shinR'];

export interface VoxelPart {
  name: VoxelPartName;
  index: number;
  /** The part this one hangs from (-1 for the torso and the thighs, which hang from the body itself). */
  parent: number;
  /** Its joint, in the body's space at rest. The voxels below are measured from it. */
  pivot: [number, number, number];
  n: number;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  /** 0xRRGGBB. */
  col: Uint32Array;
  /** The way each voxel's open faces point, three numbers a voxel, 100 long (0 inside the body). */
  nrm: Int8Array;
  /** 1 where a voxel has an open face. */
  surf: Uint8Array;
  alive: Uint8Array;
  kind: Uint8Array;
}

export interface VoxelBody {
  parts: VoxelPart[];
  /** Voxels a doll pixel. */
  detail: number;
  /** Voxels from the soles to the crown. */
  height: number;
  /** Lengths of the limbs' halves, for a pose: thigh, shin, upper arm, forearm. */
  limb: { thigh: number; shin: number; arm: number; fore: number };
  /** The voxels of the eyes: their colour open and shut (setBlink swaps them). */
  eyes: { part: number; i: number; open: number; shut: number }[];
}

export interface VoxelBodyOptions {
  /** Voxels a doll pixel: 2 (the default) or 1 (a doll pixel a voxel, for crowds), up to 4. */
  detail?: number;
}

const hexCache = new Map<string, number>();
/** '#rrggbb' or '#rgb' to 0xRRGGBB. */
export function colourInt(hex: string): number {
  let v = hexCache.get(hex);
  if (v !== undefined) return v;
  const h = hex.charAt(0) === '#' ? hex.slice(1) : hex;
  v = h.length === 3 ? parseInt(h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2), 16) : parseInt(h.slice(0, 6), 16);
  if (!Number.isFinite(v)) v = 0xff00ff;
  hexCache.set(hex, v);
  return v;
}

function darker(c: number, k: number): number {
  return (Math.round(((c >> 16) & 255) * k) << 16) | (Math.round(((c >> 8) & 255) * k) << 8) | Math.round((c & 255) * k);
}

/** A voxel being placed: where it is in the body, and its colour. */
interface Cube { x: number; y: number; z: number; col: number; shut?: number }

const NB: ReadonlyArray<readonly [number, number, number]> = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

function makePart(name: VoxelPartName, parent: number, pivot: [number, number, number], cubes: Cube[], eyes: VoxelBody['eyes']): VoxelPart {
  const index = VOXEL_PARTS.indexOf(name), n = cubes.length;
  const part: VoxelPart = {
    name, index, parent, pivot, n,
    x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), col: new Uint32Array(n),
    nrm: new Int8Array(n * 3), surf: new Uint8Array(n), alive: new Uint8Array(n).fill(1), kind: new Uint8Array(n),
  };
  const at = new Set<string>();
  for (const c of cubes) at.add(c.x + ',' + c.y + ',' + c.z);
  cubes.forEach((c, i) => {
    part.x[i] = c.x - pivot[0]; part.y[i] = c.y - pivot[1]; part.z[i] = c.z - pivot[2]; part.col[i] = c.col;
    let nx = 0, ny = 0, nz = 0, open = 0;
    for (const d of NB) if (!at.has((c.x + d[0]) + ',' + (c.y + d[1]) + ',' + (c.z + d[2]))) { nx += d[0]; ny += d[1]; nz += d[2]; open++; }
    if (open) {
      part.surf[i] = 1;
      const l = Math.hypot(nx, ny, nz);
      if (l > 0) { part.nrm[i * 3] = Math.round((nx / l) * 100); part.nrm[i * 3 + 1] = Math.round((ny / l) * 100); part.nrm[i * 3 + 2] = Math.round((nz / l) * 100); }
    }
    if (c.shut !== undefined && c.shut !== c.col) eyes.push({ part: index, i, open: c.col, shut: c.shut });
  });
  return part;
}

/**
 * The voxel body of a look (from Doll.dollLook). Build it once for a person and keep it: a pose moves its parts,
 * nothing in it changes but the eyes on a blink.
 */
export function voxelBody(look: DollLook, options: VoxelBodyOptions = {}): VoxelBody {
  const U = Math.max(1, Math.min(4, Math.round(options.detail ?? 2)));
  const eyes: VoxelBody['eyes'] = [];
  const colour = (px: number, row: number, facing: 'front' | 'back', blink = false) => colourInt(cellColour(look, cellAt(px, row), facing, blink));
  // a doll pixel (column, row) fills x from (2 - column) * U to (3 - column) * U and y from (15 - row) * U up
  const xOf = (px: number, j: number) => (2 - px) * U + j + 0.5;
  const yOf = (row: number, j: number) => (HEIGHT - 1 - row) * U + j + 0.5;

  // ---- the head: 6 x 6 doll pixels, five deep, its edges taken off
  const headW = WIDTH * U, headH = HEAD_ROWS * U, headD = 5 * U, bevel = Math.floor(U / 2);
  const headCubes: Cube[] = [];
  const inHead = (i: number, j: number, k: number) => {
    if (i < 0 || j < 0 || k < 0 || i >= headW || j >= headH || k >= headD) return false;
    const dx = Math.min(i, headW - 1 - i), dy = Math.min(j, headH - 1 - j), dz = Math.min(k, headD - 1 - k);
    if (dy < U && dx < U) return false; // the pixel doll's own cut corners
    if (dy < U && dz < bevel) return false;
    if (dx + dz < bevel) return false;
    return true;
  };
  for (let i = 0; i < headW; i++) for (let j = 0; j < headH; j++) for (let k = 0; k < headD; k++) {
    if (!inHead(i, j, k)) continue;
    const px = WIDTH - 1 - Math.floor(i / U), row = HEAD_ROWS - 1 - Math.floor(j / U);
    const cube: Cube = { x: i - headW / 2 + 0.5, y: (HEIGHT - HEAD_ROWS) * U + j + 0.5, z: k - headD / 2 + 0.5, col: 0 };
    if (!inHead(i, j, k + 1)) { // seen from the front: the face
      cube.col = colour(px, row, 'front');
      cube.shut = colour(px, row, 'front', true);
    } else if (k < headD / 2) cube.col = colour(WIDTH - 1 - px, row, 'back'); // the back of the head
    else cube.col = colour(px < WIDTH / 2 ? 0 : WIDTH - 1, row, 'front'); // its sides and top
    headCubes.push(cube);
  }
  if (look.hat?.kind === 'crown' && !look.frame) { // a brim: a cap's peak, a hard hat's lip, a beanie's roll
    const brim = darker(colourInt(look.hat.colour), 0.82), j = headH - 2 * U;
    for (let i = U; i < headW - U; i++) for (let b = 0; b < Math.max(1, bevel); b++) headCubes.push({ x: i - headW / 2 + 0.5, y: (HEIGHT - HEAD_ROWS) * U + j + 0.5, z: headD / 2 + b + 0.5, col: brim });
  }
  if (look.long && !look.frame) { // hair down the back, past the collar
    const hair = colourInt(look.hair);
    for (let i = U; i < headW - U; i++) for (let j = 1; j <= 2 * U; j++) for (let k = 0; k < Math.max(1, bevel); k++) headCubes.push({ x: i - headW / 2 + 0.5, y: (HEIGHT - HEAD_ROWS) * U - j + 0.5, z: -headD / 2 + k + 0.5 + bevel, col: hair });
  }

  // ---- the torso: doll columns 1 to 4, rows 6 to 10, two pixels deep
  const torsoCubes: Cube[] = [], torsoD = 3 * U, armD = Math.max(1, Math.round(1.5 * U));
  for (let px = 1; px <= 4; px++) for (let row = TORSO_TOP; row <= TORSO_BOTTOM; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) for (let k = 0; k < torsoD; k++) {
    const front = k >= torsoD / 2, col = px === 4 ? 3 : px; // the doll shades its far column: a renderer lights a solid body itself
    torsoCubes.push({ x: xOf(px, a), y: yOf(row, b), z: k - torsoD / 2 + 0.5, col: front ? colour(col, row, 'front') : colour(col === 1 ? 2 : col, row, 'back') });
  }

  // ---- arms and legs, each in two halves
  const armRows = TORSO_BOTTOM - TORSO_TOP + 1, legRows = HEIGHT - LEGS_TOP;
  const armLen = armRows * U, legLen = legRows * U, fore = Math.floor(armLen / 2), shin = Math.floor(legLen / 2);
  const armTop = (HEIGHT - TORSO_TOP) * U, legTop = legLen;
  const limbs: Record<string, Cube[]> = { armL: [], foreL: [], armR: [], foreR: [], legL: [], shinL: [], legR: [], shinR: [] };
  for (const [side, px] of [['L', 0], ['R', WIDTH - 1]] as const) {
    for (let row = TORSO_TOP; row <= TORSO_BOTTOM; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) for (let k = 0; k < armD; k++) {
      const y = yOf(row, b);
      limbs[(y < armTop - armLen + fore ? 'fore' : 'arm') + side]!.push({ x: xOf(px, a), y, z: k - armD / 2 + 0.5, col: colour(px, row, 'front') });
    }
  }
  for (const [side, cols] of [['L', [1, 2]], ['R', [3, 4]]] as const) {
    for (const px of cols) for (let row = LEGS_TOP; row < HEIGHT; row++) for (let a = 0; a < U; a++) for (let b = 0; b < U; b++) {
      const y = yOf(row, b), col = colour(px === 1 || px === 4 ? px : px === 2 ? 1 : 4, row, 'front');
      for (let k = 0; k < 2 * U; k++) limbs[(y < shin ? 'shin' : 'leg') + side]!.push({ x: xOf(px, a), y, z: k - U + 0.5, col });
      if (row === HEIGHT - 1) for (let k = 0; k < Math.max(1, bevel); k++) limbs['shin' + side]!.push({ x: xOf(px, a), y, z: U + k + 0.5, col }); // the toe of the boot
    }
  }

  const shoulderX = 2.5 * U, hipX = U;
  const parts: VoxelPart[] = [
    makePart('torso', -1, [0, legTop, 0], torsoCubes, eyes),
    makePart('head', 0, [0, armTop, 0], headCubes, eyes),
    makePart('armL', 0, [shoulderX, armTop - U / 2, 0], limbs.armL!, eyes),
    makePart('foreL', 2, [shoulderX, armTop - armLen + fore, 0], limbs.foreL!, eyes),
    makePart('armR', 0, [-shoulderX, armTop - U / 2, 0], limbs.armR!, eyes),
    makePart('foreR', 4, [-shoulderX, armTop - armLen + fore, 0], limbs.foreR!, eyes),
    makePart('legL', -1, [hipX, legTop, 0], limbs.legL!, eyes),
    makePart('shinL', 6, [hipX, shin, 0], limbs.shinL!, eyes),
    makePart('legR', -1, [-hipX, legTop, 0], limbs.legR!, eyes),
    makePart('shinR', 8, [-hipX, shin, 0], limbs.shinR!, eyes),
  ];
  return { parts, detail: U, height: HEIGHT * U, limb: { thigh: legLen - shin, shin, arm: armLen - fore - U / 2, fore }, eyes };
}

/** Shut or open the eyes (a blink): the only thing about a body that changes. */
export function setBlink(body: VoxelBody, shut: boolean): void {
  for (const e of body.eyes) body.parts[e.part]!.col[e.i] = shut ? e.shut : e.open;
}

/** How many voxels a body has, and how many of them show. */
export function voxelCount(body: VoxelBody): { all: number; surface: number } {
  let all = 0, surface = 0;
  for (const p of body.parts) { all += p.n; for (let i = 0; i < p.n; i++) surface += p.surf[i]!; }
  return { all, surface };
}
