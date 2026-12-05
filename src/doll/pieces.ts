/** What fell off a doll, ready to draw (kept apart from wounds.ts so a server needs no colours). */
import { cellX, cellY } from './grid';
import { shownColour, type DollLook, type Facing } from './look';
import { pieces } from './wounds';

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
