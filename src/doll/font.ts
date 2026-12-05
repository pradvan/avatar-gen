/**
 * A 3 x 5 pixel font for name tags over dolls: text made of the same pixels as everything else.
 * Capitals, digits and a little punctuation; lower case is drawn as capitals, anything else as a small box.
 */
const GLYPHS: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'],
  K: ['101', '101', '110', '101', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  Q: ['010', '101', '101', '111', '011'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  W: ['101', '101', '111', '111', '101'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '110', '101', '010'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['010', '101', '010', '101', '010'],
  '9': ['010', '101', '011', '001', '110'],
  '-': ['000', '000', '111', '000', '000'],
  _: ['000', '000', '000', '000', '111'],
  '.': ['000', '000', '000', '000', '010'],
  '!': ['010', '010', '010', '000', '010'],
  '?': ['110', '001', '010', '000', '010'],
  "'": ['010', '010', '000', '000', '000'],
  ' ': ['000', '000', '000', '000', '000'],
};

const BOX = ['111', '101', '101', '101', '111'];

export const GLYPH_WIDTH = 3;
export const GLYPH_HEIGHT = 5;

export function glyph(char: string): string[] {
  return GLYPHS[char.toUpperCase()] ?? BOX;
}

/** Pixels across a line of text (one clear column between letters). */
export function textWidth(text: string): number {
  return text.length ? text.length * (GLYPH_WIDTH + 1) - 1 : 0;
}

/** The lit pixels of a line of text, from its top left corner. */
export function textPixels(text: string): Array<[number, number]> {
  const pixels: Array<[number, number]> = [];
  for (let i = 0; i < text.length; i++) {
    const rows = glyph(text[i]!);
    for (let y = 0; y < GLYPH_HEIGHT; y++) {
      for (let x = 0; x < GLYPH_WIDTH; x++) if (rows[y]![x] === '1') pixels.push([i * (GLYPH_WIDTH + 1) + x, y]);
    }
  }
  return pixels;
}

/** A line of text on a canvas of its own, with a dark edge so it reads on anything, each pixel `scale` canvas pixels. */
export function textCanvas(text: string, colour: string, edge = '#05070a', scale = 1): HTMLCanvasElement {
  const s = Math.max(1, Math.round(scale));
  const canvas = document.createElement('canvas');
  canvas.width = (textWidth(text) + 2) * s;
  canvas.height = (GLYPH_HEIGHT + 2) * s;
  const ctx = canvas.getContext('2d')!;
  const pixels = textPixels(text);
  ctx.fillStyle = edge;
  for (const [x, y] of pixels) ctx.fillRect(x * s, y * s, 3 * s, 3 * s);
  ctx.fillStyle = colour;
  for (const [x, y] of pixels) ctx.fillRect((x + 1) * s, (y + 1) * s, s, s);
  return canvas;
}
