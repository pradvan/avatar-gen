/** The doll's optional extras: something held in 16 directions, the 3 x 5 font, and the pieces that fall off. */
import { describe, it, expect } from 'vitest';
import { resolveIdentity, Doll, DollWounds, HeldItem, PixelFont } from '../src/index';

const { cellAt } = Doll;
// A longer piece of art to turn: a rifle 11 long with a grip under it
const RIFLE: HeldItem.HeldArt = { pal: ['#0b0d10', '#59626f', '#9aa5b3'], rows: ['.1111111122', '.00........'], gripX: 1, gripY: 0 };

describe('something held, in sixteen directions', () => {
  it('picks the drawing nearest the angle, all the way round', () => {
    expect(HeldItem.heldDirection(0)).toBe(0);
    expect(HeldItem.heldDirection(Math.PI / 2)).toBe(4);
    expect(HeldItem.heldDirection(Math.PI)).toBe(8);
    expect(HeldItem.heldDirection(-Math.PI / 2)).toBe(12);
    expect(HeldItem.heldDirection(-0.05)).toBe(0);
    expect(HeldItem.heldDirection(Math.PI * 2 - 0.05)).toBe(0);
    expect(HeldItem.heldDirection(0.3)).toBe(1);
    expect(HeldItem.heldDirection(Math.PI / 2, 8)).toBe(2);
  });

  it('draws the art whole in every direction: on whole pixels, in one piece, pointing the way it should', () => {
    for (const [id, art] of [['blaster', HeldItem.BLASTER], ['rifle', RIFLE]] as const) {
      expect(HeldItem.heldProblems(art)).toEqual([]);
      const length = art.rows[0]!.length - 1 - art.gripX;
      for (let direction = 0; direction < HeldItem.HELD_DIRECTIONS; direction++) {
        const pixels = HeldItem.heldPixels(art, direction);
        const label = `${id} ${direction}`;
        expect(pixels.length, label).toBeGreaterThanOrEqual(4);
        expect(pixels.every((p) => Number.isInteger(p.x) && Number.isInteger(p.y)), label).toBe(true);
        expect(new Set(pixels.map((p) => `${p.x},${p.y}`)).size, label).toBe(pixels.length);
        // One piece: every pixel is reached from the first through neighbours (corners count)
        const left = new Set(pixels.map((p) => `${p.x},${p.y}`));
        const queue = [pixels[0]!];
        left.delete(`${pixels[0]!.x},${pixels[0]!.y}`);
        while (queue.length) {
          const at = queue.pop()!;
          for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (left.delete(`${at.x + dx},${at.y + dy}`)) queue.push({ x: at.x + dx, y: at.y + dy, colour: '' });
          }
        }
        expect(left.size, label).toBe(0);
        // The farthest pixel lies the way it points
        const angle = (direction * Math.PI * 2) / HeldItem.HELD_DIRECTIONS;
        const reach = Math.max(...pixels.map((p) => p.x * Math.cos(angle) + p.y * Math.sin(angle)));
        expect(reach, label).toBeGreaterThan(length * 0.8);
      }
    }
  });

  it('keeps the top up when it points left', () => {
    const right = HeldItem.heldPixels(HeldItem.BLASTER, 0);
    const leftward = HeldItem.heldPixels(HeldItem.BLASTER, 8);
    expect(Math.max(...right.map((p) => p.y))).toBe(1);
    expect(Math.max(...leftward.map((p) => p.y))).toBe(1);
    expect(Math.min(...leftward.map((p) => p.x))).toBeLessThan(-3);
  });

  it('finds what is wrong with a piece of art', () => {
    expect(HeldItem.heldProblems({ pal: ['#000'], rows: ['00', '0'], gripX: 0, gripY: 0 })).toEqual(['row 1 is 1 wide, not 2']);
    expect(HeldItem.heldProblems({ pal: ['#000'], rows: ['01'], gripX: 0, gripY: 0 })[0]).toMatch(/not in the palette/);
    expect(HeldItem.heldProblems({ pal: ['#000'], rows: ['00'], gripX: 5, gripY: 0 })).toEqual(['the grip is outside the art']);
  });

  it('draws onto a canvas at the grip', () => {
    const cv = document.createElement('canvas');
    cv.width = 40; cv.height = 40;
    const ctx = cv.getContext('2d')!;
    HeldItem.drawHeld(ctx, HeldItem.BLASTER, 0, 10, 10, 2);
    // The muzzle pixel (art column 5, row 0) is 4 to the right of the grip, drawn 2 x 2
    const d = ctx.getImageData(18, 10, 1, 1).data;
    expect([d[0], d[1], d[2]]).toEqual([0xff, 0x5a, 0x4f]);
  });
});

describe('the pixel font', () => {
  it('writes names three pixels wide and five high', () => {
    const pixels = PixelFont.textPixels('WOLF 7');
    expect(pixels.length).toBeGreaterThan(20);
    expect(Math.max(...pixels.map((p) => p[1]))).toBeLessThan(PixelFont.GLYPH_HEIGHT);
    expect(Math.max(...pixels.map((p) => p[0]))).toBeLessThan(PixelFont.textWidth('WOLF 7'));
    expect(PixelFont.textWidth('AB')).toBe(7);
    expect(PixelFont.textWidth('')).toBe(0);
  });

  it('writes lower case as capitals, and a box for a sign it does not know', () => {
    expect(PixelFont.textPixels('wolf')).toEqual(PixelFont.textPixels('WOLF'));
    expect(PixelFont.glyph('~')).toEqual(PixelFont.glyph('é'));
    expect(PixelFont.textWidth('~')).toBe(3);
  });

  it('draws a tag with a dark edge, at a whole scale', () => {
    const cv = PixelFont.textCanvas('A', '#ffffff', '#000000', 2);
    expect([cv.width, cv.height]).toEqual([10, 14]);
  });

  it('writes every generated name', () => {
    for (let seed = 0; seed < 50; seed++) {
      const id = resolveIdentity(seed);
      expect(PixelFont.textPixels(String(id.seed)).length).toBeGreaterThan(0);
    }
  });
});

describe('the pieces that fall off', () => {
  it('keeps each piece whole, with its colours, raw where it was torn off', () => {
    const look = Doll.dollLook(resolveIdentity(9));
    const body = Doll.fresh();
    const { fallen } = DollWounds.shoot(body, cellAt(1, 13), 1, 0, 2, 2.5, () => 0);
    const pieces = DollWounds.fallenPieces(body, fallen, look);
    expect(pieces.length).toBe(1);
    expect(pieces[0]!.cells.sort((a, b) => a - b)).toEqual([cellAt(1, 14), cellAt(2, 14), cellAt(1, 15), cellAt(2, 15)]);
    const top = pieces[0]!.pixels.filter((p) => p.y === 14);
    for (const p of top) expect(look.raw).toContain(p.colour);
    const sole = pieces[0]!.pixels.find((p) => p.x === 1 && p.y === 15)!;
    expect(sole.colour).toBe(look.boots);
  });

  it('splits what falls into its pieces', () => {
    const look = Doll.dollLook(resolveIdentity(9));
    const body = Doll.fresh();
    const torso = Doll.living(body).filter((c) => Doll.partOf(c) === 'torso');
    for (const c of torso) body[c] = 0;
    const fallen = DollWounds.detach(body);
    // The head, two arms, and the legs as one piece (they touch side to side)
    expect(DollWounds.fallenPieces(body, fallen, look).length).toBe(4);
  });
});
