/** The living face: lifeAt, the eye art for a look down and a wink, LivingFace, the pool, lip sync, the pointer. */
import { describe, it, expect } from 'vitest';
import {
  lifeAt, lidOf, LivingFace, LivingFacePool, mouthOpenFor, mouthAt, pointerLook, BLINK_MS, FLINCH_MS, TOUCH_HOLD_MS, MOUSE_HOLD_MS,
  resolveIdentity, portraitParamsOf, CharacterPortraitGenerator, PixelBuffer, getEyePalette, getSkinPalette,
} from '../src/index';
import { paintEyeBlink } from '../src/portrait/layers/PortraitEyes';

const params = (seed: number) => portraitParamsOf(resolveIdentity(seed));
const pixels = (cv: HTMLCanvasElement) => cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
const hash = (cv: HTMLCanvasElement) => { const d = pixels(cv); let h = 0x811c9dc5; for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
/** The first moment of a seed's life (from 0, 10 ms apart) that passes test. */
const when = (seed: number, test: (s: ReturnType<typeof lifeAt>) => boolean, cue = {}, until = 120000) => { for (let t = 0; t < until; t += 10) if (test(lifeAt(seed, t, cue))) return t; return -1; };

describe('lifeAt', () => {
  it('is a pure function of the seed and the clock', () => {
    for (const t of [0, 1234, 99999]) expect(lifeAt(7, t)).toEqual(lifeAt(7, t));
    const a = [], b = [];
    for (let t = 0; t < 20000; t += 50) { a.push(JSON.stringify(lifeAt(7, t))); b.push(JSON.stringify(lifeAt(8, t))); }
    expect(a).not.toEqual(b);
  });

  it('blinks in every slot, shut for a few frames only', () => {
    for (const seed of [1, 2, 3, 99]) {
      let shut = 0; const slotsWithBlink = new Set<number>();
      for (let t = 0; t < BLINK_MS * 10; t += 10) { const s = lifeAt(seed, t); if (s.lid === 2) { shut++; slotsWithBlink.add(Math.floor(t / BLINK_MS)); } }
      expect(slotsWithBlink.size).toBeGreaterThanOrEqual(8);
      expect(shut / (BLINK_MS * 10 / 10)).toBeLessThan(0.05); // shut well under 5% of the frames
    }
  });

  it('lidOf: shuts, holds and opens inside 230 ms', () => {
    expect(lidOf(-1)).toBe(0); expect(lidOf(0)).toBe(0); expect(lidOf(80)).toBe(2); expect(lidOf(229)).toBe(0); expect(lidOf(500)).toBe(0);
  });

  it('whole pixels and bounded moves', () => {
    for (let t = 0; t < 60000; t += 37) {
      const s = lifeAt(5, t, { hitAt: Math.floor(t / 2000) * 2000 });
      for (const v of [s.gx, s.hx, s.hy, s.by, s.open]) expect(Number.isInteger(v)).toBe(true);
      expect(Math.abs(s.hx)).toBeLessThanOrEqual(3); expect(Math.abs(s.hy)).toBeLessThanOrEqual(2); expect(Math.abs(s.gx)).toBeLessThanOrEqual(1);
    }
  });

  it('calm holds still and keeps what it is told', () => {
    for (let t = 0; t < 20000; t += 100) {
      const s = lifeAt(3, t, { calm: true, open: 0.6, brows: 'raised' });
      expect(s).toEqual({ lid: 0, lidR: 0, down: false, gx: 0, hx: 0, hy: 0, by: 0, open: 3, brows: 'raised', mouth: 'neutral' });
    }
    expect(lifeAt(3, 0, { calm: true, shut: true }).lid).toBe(2);
  });

  it('a wink shuts the right eye only; shut shuts both', () => {
    const t = when(11, (s) => s.lid === 0);
    const w = lifeAt(11, t, { wink: true });
    expect([w.lid, w.lidR]).toEqual([0, 2]);
    const z = lifeAt(11, t, { shut: true });
    expect([z.lid, z.lidR, z.down, z.gx]).toEqual([2, 2, false, 0]);
  });

  it('a look holds the eyes and head on it; down brings the lid half way unless lids is false', () => {
    const t = when(4, (s) => s.lid === 0);
    const s = lifeAt(4, t, { look: { x: 1, y: 0 } });
    expect(s.gx).toBe(1); expect(s.hx).toBeGreaterThan(0);
    const d = lifeAt(4, t, { look: { x: 0, y: 1 } });
    expect([d.lid, d.down, d.hy]).toEqual([1, true, 1]);
    const open = lifeAt(4, t, { look: { x: 0, y: 1, lids: false } });
    expect([open.lid, open.down, open.hy]).toEqual([0, false, 1]);
  });

  it('a hit flinches: eyes shut at once, frown, then it settles', () => {
    const s = lifeAt(9, 1000, { hitAt: 1000 });
    expect(s.lid).toBe(2); expect(s.brows).toBe('furrowed'); expect(s.mouth).toBe('frown');
    const later = lifeAt(9, 1000 + FLINCH_MS + 1, { hitAt: 1000 });
    expect(later).toEqual(lifeAt(9, 1000 + FLINCH_MS + 1));
  });

  it('damage sets the mood unless an expression is held', () => {
    expect(lifeAt(2, 500, { dmg: 1 }).brows).toBe('furrowed');
    expect(lifeAt(2, 500, { dmg: 3 }).brows).toBe('sad');
    expect(lifeAt(2, 500, { dmg: 3 }).mouth).toBe('frown');
    expect(lifeAt(2, 500, { dmg: 3, brows: 'raised' }).brows).toBe('raised');
  });

  it('blinkAt adds a blink at that moment', () => {
    // a moment when the face would not blink on its own for the next 230 ms
    const at = (() => { for (let x = 1000; x < 60000; x += 10) if ([0, 40, 80, 120, 160, 200].every((d) => lifeAt(6, x + d).lid === 0)) return x; return -1; })();
    expect(at).toBeGreaterThan(0);
    expect(lifeAt(6, at + 80).lid).toBe(0);
    expect(lifeAt(6, at + 80, { blinkAt: at }).lid).toBe(2);
  });
});

describe('lip sync', () => {
  it('maps letters to the mouth shapes', () => {
    expect(mouthOpenFor('a')).toBe(0.8); expect(mouthOpenFor('E')).toBe(0.6); expect(mouthOpenFor('o')).toBe(0.2);
    expect(mouthOpenFor('m')).toBe(0); expect(mouthOpenFor('t')).toBe(0.4); expect(mouthOpenFor('7')).toBe(0.4);
    expect(mouthOpenFor(' ')).toBe(0); expect(mouthOpenFor('')).toBe(0); expect(mouthOpenFor(undefined)).toBe(0);
  });
  it('mouthAt follows the last letter shown', () => {
    expect(mouthAt('HELLO', 0)).toBe(0); expect(mouthAt('HELLO', 2)).toBe(0.6); expect(mouthAt('HELLO', 5)).toBe(0.2); expect(mouthAt('HELLO', 99)).toBe(0.2);
  });
});

describe('pointerLook', () => {
  it('looks toward the pointer, clamped, and lets go when it goes quiet', () => {
    expect(pointerLook(null, 0, 0, 100, 0)).toBeNull();
    const l = pointerLook({ x: 500, y: 0, at: 0 }, 0, 0, 100, 10)!;
    expect(l).toEqual({ x: 1, y: 0, lids: false });
    expect(pointerLook({ x: 10, y: 0, at: 0, touch: true }, 0, 0, 100, TOUCH_HOLD_MS + 1)).toBeNull();
    expect(pointerLook({ x: 10, y: 0, at: 0, touch: true }, 0, 0, 100, TOUCH_HOLD_MS - 1)).not.toBeNull();
    expect(pointerLook({ x: 10, y: 0, at: 0 }, 0, 0, 100, MOUSE_HOLD_MS + 1)).toBeNull();
  });
});

describe('eye art', () => {
  const pal = getEyePalette('blue'), skin = getSkinPalette('medium');
  const eye = (p: number, down: boolean) => { const b = new PixelBuffer(16, 16); paintEyeBlink(b, 8, 8, pal, skin, p, 'round', 1, down); return pixels(b.toCanvas()); };
  it('down at half way shows the pupil under the lid; open and shut are unchanged by it', () => {
    expect(eye(0.6, true)).not.toEqual(eye(0.6, false));
    expect(eye(0, true)).toEqual(eye(0, false));
    expect(eye(1, true)).toEqual(eye(1, false));
  });
  it('a wink shuts the right eye only', () => {
    const id = resolveIdentity(321);
    const g = new CharacterPortraitGenerator(id.seed), P = g.generateAnimatedPortrait(portraitParamsOf(id));
    const draw = (l: number, r?: number) => { const b = new PixelBuffer(64, 64); g.renderEyeSocketsWithBlink(b, P.derived, l, r); return pixels(b.toCanvas()); };
    const open = draw(0), wink = draw(0, 1), both = draw(1);
    const half = (d: Uint8ClampedArray, right: boolean) => { const out: number[] = []; for (let y = 0; y < 64; y++) for (let x = right ? 32 : 0; x < (right ? 64 : 32); x++) out.push(d[(y * 64 + x) * 4 + 3]!, d[(y * 64 + x) * 4]!); return out.join(); };
    expect(half(wink, false)).toBe(half(open, false));
    expect(half(wink, true)).toBe(half(both, true));
    expect(half(wink, true)).not.toBe(half(open, true));
  });
});

describe('LivingFace', () => {
  it('at rest it matches the still portrait (up to alpha rounding)', () => {
    const p = params(4242), still = pixels(new CharacterPortraitGenerator(p.seed).generateCanvas(p));
    const t = when(p.seed, (s) => s.lid === 0 && s.gx === 0 && s.hx === 0 && s.hy === 0 && s.by === 0 && s.brows === 'neutral' && s.mouth === 'neutral');
    const live = pixels(new LivingFace(p).at(t));
    let off = 0;
    for (let i = 0; i < still.length; i++) if (Math.abs(still[i]! - live[i]!) > 2) off++;
    expect(off).toBe(0);
  });

  it('puts the picture together again only when something changed', () => {
    const L = new LivingFace(params(77));
    L.at(0);
    const n = L.composites;
    L.at(0); L.at(0);
    expect(L.composites).toBe(n);
    for (let t = 0; t < BLINK_MS * 2; t += 16) L.at(t);
    expect(L.composites).toBeGreaterThan(n);
  });

  it('a blink and a wink change the picture; hit starts a flinch', () => {
    const p = params(55);
    const open = when(p.seed, (s) => s.lid === 0 && s.lidR === 0 && s.hx === 0 && s.hy === 0 && s.gx === 0 && s.brows === 'neutral' && s.mouth === 'neutral' && s.by === 0);
    const L = new LivingFace(p);
    const a = hash(L.at(open));
    const w = hash(L.at(open, { wink: true }));
    expect(w).not.toBe(a);
    expect(hash(L.at(open))).toBe(a);
    L.at(open + 1, { hit: true });
    expect(L.state!.lid).toBe(2);
  });

  it('bare draws no scene', () => {
    const p = params(12);
    const bare = pixels(new LivingFace(p, { bare: true }).at(0));
    expect(bare[3]).toBe(0); // the corner is see-through
  });
});

describe('LivingFacePool', () => {
  it('keeps up to cap alive and frees the ones nobody draws', () => {
    const pool = new LivingFacePool(3, 400);
    for (let i = 0; i < 3; i++) expect(pool.face('f' + i, () => params(i), 0)).not.toBeNull();
    expect(pool.face('f9', () => params(9), 100)).toBeNull(); // all drawn in the last 400 ms
    expect(pool.face('f0', () => params(0), 100)).not.toBeNull(); // known faces come back
    expect(pool.face('f9', () => params(9), 1000)).not.toBeNull();
    expect(pool.size).toBe(3);
  });
});
