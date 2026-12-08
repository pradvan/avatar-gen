/**
 * PortraitHair: hair painter for the 64x64 bust.
 *
 * Each style is a named silhouette in three parts: `back` (behind the head:
 * curtains and tails), `crown` (the cap, with the hairline cut into its lower
 * rows) and `front` (the sides that fall over the temples and ears). A style
 * can also carry a `film`: a translucent wash on the scalp for buzzed and
 * shaved hair.
 *
 * Shapes are authored for a head 13px half-wide and scaled to the skull.
 * Light comes from the upper left: a broken shine band follows the top of the
 * cap, the far side and the loose strands drop to the shadow tone, the outer
 * right and bottom edges take the outline tone, and the edge that meets the
 * face is shaded so the hair sits over the forehead instead of on it.
 *
 * PURE: a function of (style, palette, head geometry) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { blendColors } from '../PortraitPalettes';
import type { HairPalette } from '../PortraitTypes';
import type { HeadGeom } from './PortraitHead';
import { PixelSet } from './PixelSet';

const CX = 32;

interface Row { y: number; a: number; b: number }

const cap = (y: number, hw: number): Row => ({ y, a: -hw, b: hw });
const span = (y: number, a: number, b: number): Row => ({ y, a, b });
/** Left + right columns at one y. */
const fall = (y: number, outer: number, inner: number): Row[] => [
  span(y, -outer, -inner),
  span(y, inner, outer),
];
/** Rows y0..y1 at a fixed half-width. */
const block = (y0: number, y1: number, hw: number): Row[] => {
  const rows: Row[] = [];
  for (let y = y0; y <= y1; y++) rows.push(cap(y, hw));
  return rows;
};

/** Quarter-ellipse dome from a narrow top row to the full rim. */
function dome(topY: number, rimY: number, peakHw: number, rimHw: number): Row[] {
  const rows: Row[] = [];
  const h = rimY - topY;
  for (let y = topY; y <= rimY; y++) {
    const t = h <= 0 ? 1 : (y - topY) / h;
    const ease = Math.sqrt(1 - (1 - t) * (1 - t));
    rows.push(cap(y, Math.round(peakHw + (rimHw - peakHw) * ease)));
  }
  return rows;
}

function sideFall(y0: number, y1: number, outer0: number, inner0: number, outer1: number, inner1: number): Row[] {
  const rows: Row[] = [];
  const h = y1 - y0;
  for (let y = y0; y <= y1; y++) {
    const t = h <= 0 ? 1 : (y - y0) / h;
    rows.push(...fall(y, Math.round(outer0 + (outer1 - outer0) * t), Math.round(inner0 + (inner1 - inner0) * t)));
  }
  return rows;
}

/** A spike: a triangle rising from baseY to tipY around column c. */
function spike(c: number, tipY: number, baseY: number, baseHw: number): Row[] {
  const rows: Row[] = [];
  for (let y = tipY; y <= baseY; y++) {
    const hw = Math.round(((y - tipY) / Math.max(1, baseY - tipY)) * baseHw);
    rows.push(span(y, c - hw, c + hw));
  }
  return rows;
}

/**
 * How the mass is textured: straight strands, a smooth sheet, loose curls,
 * tight coils, locs (ropes with gaps between them), braids (ropes with a
 * plaited chevron) or rows (cornrows: parted lines along the scalp).
 */
type Texture = 'straight' | 'smooth' | 'curly' | 'coil' | 'locs' | 'braid' | 'rows';

interface HairDef {
  /** Behind the head (tails, long fall). */
  back: Row[];
  /** The cap and its hairline. Under a hat only the temple tufts are kept. */
  crown: Row[];
  /** Sides in front of the temples and ears (always drawn, even under a hat). */
  front: Row[];
  /** Translucent scalp wash (buzz, shaved, faded sides), clipped to the skull. */
  film?: { rows: Row[]; alpha: number };
  coversEars: boolean;
  texture?: Texture;
  /** Texture of the back and front parts when it differs from the cap's (a braid under smooth hair). */
  fallTexture?: Texture;
}

const HAT_LINE = 14;
/** Hair silhouettes are authored for this skull half-width, then scaled. */
const REF_HW = 13;

// Hairlines: the forehead cut into the rows under the cap.
const SIDE_PART: Row[] = [
  span(16, -15, 2), span(16, 7, 15),
  span(17, -15, -3), span(17, 10, 15),
  span(18, -15, -8), span(18, 12, 15),
  span(19, -15, -12), span(19, 13, 15),
];
const CENTRE_PART: Row[] = [
  span(16, -15, -2), span(16, 2, 15),
  span(17, -15, -5), span(17, 5, 15),
  span(18, -15, -8), span(18, 8, 15),
  span(19, -15, -11), span(19, 11, 15),
];
const SHORT_SIDES: Row[] = [...fall(20, 15, 13), ...fall(21, 15, 14), ...fall(22, 14, 14)];
const CAP: Row[] = dome(7, 15, 5, 15);
const TALL_CAP: Row[] = dome(6, 15, 5, 15);
const SCALP: Row[] = [
  ...block(8, 15, 16),
  ...fall(16, 16, 5), ...fall(17, 16, 8), ...fall(18, 16, 10),
  ...fall(19, 16, 11), ...fall(20, 16, 12), ...fall(21, 16, 12),
];

const HAIR: Record<string, HairDef> = {
  bald: { back: [], crown: [], front: [], coversEars: false },

  shaved: {
    back: [], crown: [], front: [],
    film: { rows: SCALP.filter((r) => r.y <= 18), alpha: 0.28 },
    coversEars: false,
  },

  buzz: {
    back: [], crown: [], front: [],
    film: { rows: SCALP, alpha: 0.6 },
    coversEars: false,
  },

  short: {
    back: [],
    crown: [...CAP, ...SIDE_PART],
    front: SHORT_SIDES,
    coversEars: false,
  },

  medium: {
    back: [],
    crown: [...TALL_CAP, ...CENTRE_PART],
    front: [
      ...sideFall(20, 29, 15, 12, 16, 12),
      ...fall(30, 16, 12), ...fall(31, 16, 13), ...fall(32, 15, 13), ...fall(33, 14, 13),
    ],
    coversEars: true,
  },

  long: {
    back: [
      ...sideFall(12, 30, 15, 0, 17, 0),
      ...sideFall(31, 42, 17, 0, 17, 0),
      ...sideFall(43, 47, 17, 0, 14, 0),
    ],
    crown: [...TALL_CAP, ...CENTRE_PART],
    front: [
      ...sideFall(20, 34, 15, 12, 16, 12),
      ...sideFall(35, 40, 16, 12, 15, 13),
      ...fall(41, 15, 14),
    ],
    coversEars: true,
  },

  ponytail: {
    // Tied high at the back; the tail hangs down behind the right shoulder.
    back: [
      span(6, 11, 15), span(7, 10, 17), span(8, 10, 18), span(9, 11, 19),
      span(10, 13, 19), span(11, 14, 20),
      ...Array.from({ length: 19 }, (_, i) => span(12 + i, 15, 20)),
      ...Array.from({ length: 6 }, (_, i) => span(31 + i, 15, 19)),
      ...Array.from({ length: 4 }, (_, i) => span(37 + i, 15, 18)),
      span(41, 16, 18), span(42, 16, 17), span(43, 16, 17),
    ],
    crown: [
      ...dome(7, 13, 6, 14), cap(14, 14),
      span(15, -14, -6), span(15, 6, 14),
      span(16, -14, -10), span(16, 10, 14),
    ],
    front: [...fall(17, 14, 13), ...fall(18, 14, 13), ...fall(19, 14, 14), ...fall(20, 14, 14)],
    coversEars: false,
    texture: 'smooth',
  },

  mohawk: {
    back: [],
    crown: [
      cap(2, 1), cap(3, 2), ...block(4, 15, 3), cap(16, 2), cap(17, 1),
    ],
    front: [],
    film: { rows: SCALP.filter((r) => r.y <= 19), alpha: 0.25 },
    coversEars: false,
  },

  slicked: {
    back: [],
    // Low and swept back: a high forehead with a widow's peak.
    crown: [
      ...dome(8, 13, 7, 14), cap(14, 14),
      span(15, -14, -7), span(15, -2, 2), span(15, 7, 14),
      span(16, -14, -11), span(16, 11, 14),
    ],
    front: [...fall(17, 14, 13), ...fall(18, 14, 13), ...fall(19, 14, 14), ...fall(20, 14, 14)],
    coversEars: false,
    texture: 'smooth',
  },

  spiky: {
    back: [],
    crown: [
      ...dome(8, 13, 7, 15), ...block(14, 15, 15),
      ...spike(-10, 5, 9, 2), ...spike(-5, 3, 8, 2), ...spike(0, 2, 8, 2),
      ...spike(5, 3, 8, 2), ...spike(10, 5, 9, 2),
      span(16, -15, -9), span(16, -6, -2), span(16, 1, 4), span(16, 8, 15),
      span(17, -15, -11), span(17, -5, -4), span(17, 2, 2), span(17, 10, 15),
      span(18, -15, -13), span(18, 13, 15),
    ],
    front: [...fall(19, 15, 13), ...fall(20, 15, 14)],
    coversEars: false,
  },

  curly: {
    back: [],
    crown: [
      ...dome(6, 13, 7, 16), ...block(14, 15, 16),
      span(5, -5, -2), span(5, 2, 6), span(4, 3, 5),
      span(6, -10, -8), span(7, -13, -12), span(7, 12, 13),
      span(16, -16, -3), span(16, 0, 4), span(16, 7, 16),
      span(17, -16, -6), span(17, 1, 3), span(17, 9, 16),
      span(18, -16, -10), span(18, 11, 16),
    ],
    front: [
      ...fall(19, 17, 12), ...fall(20, 16, 13), ...fall(21, 17, 13), ...fall(22, 17, 13),
      ...fall(23, 16, 13), ...fall(24, 17, 13), ...fall(25, 17, 13), ...fall(26, 16, 13),
      ...fall(27, 15, 13),
    ],
    coversEars: true,
    texture: 'curly',
  },

  afro: {
    back: [],
    // A round halo well past the skull.
    crown: Array.from({ length: 15 }, (_, i) => {
      const y = 2 + i;
      const k = (y - 12) / 10.5;
      return cap(y, Math.round(20 * Math.sqrt(1 - k * k)));
    }),
    front: [
      ...fall(17, 18, 4), ...fall(18, 17, 8), ...fall(19, 16, 11),
      ...fall(20, 15, 13), ...fall(21, 14, 13),
    ],
    coversEars: true,
    texture: 'curly',
  },

  undercut: {
    back: [],
    // Long top swept to the right over faded sides.
    crown: [
      ...dome(6, 12, 6, 13),
      span(13, -13, 14), span(14, -13, 14), span(15, -12, 15),
      span(16, -6, 15), span(17, 0, 15), span(18, 6, 15), span(19, 11, 15),
    ],
    front: [span(20, 13, 15), span(21, 14, 15)],
    film: { rows: SCALP.filter((r) => r.y >= 12), alpha: 0.4 },
    coversEars: false,
    texture: 'smooth',
  },

  wavy: {
    back: [],
    crown: [
      ...TALL_CAP,
      span(16, -15, -6), span(16, -1, 15),
      span(17, -15, -9), span(17, 4, 15),
      span(18, -15, -12), span(18, 9, 15),
      span(19, -15, -13), span(19, 12, 15),
    ],
    front: [
      ...fall(20, 16, 13), ...fall(21, 17, 12), ...fall(22, 17, 12), ...fall(23, 16, 13),
      ...fall(24, 15, 13), ...fall(25, 16, 12), ...fall(26, 17, 12), ...fall(27, 17, 12),
      ...fall(28, 16, 13), ...fall(29, 15, 13), ...fall(30, 16, 13), ...fall(31, 16, 14),
    ],
    coversEars: true,
  },

  bob: {
    // Blunt fringe and chin-length sides that taper at the ends.
    back: [],
    crown: [
      ...TALL_CAP, cap(16, 15), cap(17, 15),
      span(18, -15, -7), span(18, -5, 1), span(18, 3, 15),
      span(19, -15, -12), span(19, 12, 15),
    ],
    front: [
      ...sideFall(20, 32, 15, 12, 16, 12),
      ...fall(33, 16, 12), ...fall(34, 15, 12), ...fall(35, 14, 13),
    ],
    coversEars: true,
    texture: 'smooth',
  },

  bun: {
    back: [],
    crown: [
      cap(1, 3), cap(2, 5), cap(3, 6), cap(4, 6), cap(5, 6), cap(6, 5), cap(7, 4),
      ...dome(8, 13, 7, 14), cap(14, 14),
      span(15, -14, -9), span(15, 9, 14),
      span(16, -14, -12), span(16, 12, 14),
    ],
    front: [...fall(17, 14, 13), ...fall(18, 14, 13), ...fall(19, 14, 14), ...fall(20, 14, 14)],
    coversEars: false,
    texture: 'smooth',
  },

  mullet: {
    // Short on top and at the sides, a curtain down the back of the neck.
    back: [
      ...sideFall(16, 30, 14, 0, 15, 0),
      ...sideFall(31, 42, 15, 0, 15, 0),
      ...sideFall(43, 47, 15, 0, 12, 0),
    ],
    crown: [...CAP, ...SIDE_PART],
    front: SHORT_SIDES,
    coversEars: false,
  },

  pigtails: {
    back: [
      ...fall(18, 17, 14), ...fall(19, 19, 14), ...fall(20, 19, 14), ...fall(21, 19, 14),
      ...fall(22, 18, 15),
      ...sideFall(23, 34, 20, 14, 20, 14),
      ...sideFall(35, 38, 19, 15, 19, 15),
      ...fall(39, 18, 16), ...fall(40, 18, 16), ...fall(41, 17, 16),
    ],
    crown: [...CAP, ...CENTRE_PART],
    front: [...fall(20, 15, 13), ...fall(21, 15, 14)],
    coversEars: false,
  },

  coils: {
    // A short, tight, rounded cut of coily hair.
    back: [],
    crown: [
      ...dome(7, 15, 6, 15), span(6, -4, -2), span(6, 2, 5),
      span(16, -15, -7), span(16, 7, 15),
      span(17, -15, -11), span(17, 11, 15),
    ],
    front: [...fall(18, 15, 13), ...fall(19, 15, 13), ...fall(20, 14, 13)],
    coversEars: false,
    texture: 'coil',
  },

  locs: {
    // Shoulder-length locs from a centre part.
    back: [...sideFall(14, 44, 16, 0, 17, 0), ...sideFall(45, 47, 17, 0, 15, 0)],
    crown: [
      ...dome(6, 15, 5, 15),
      span(16, -15, -3), span(16, 3, 15),
      span(17, -15, -7), span(17, 7, 15),
    ],
    front: [...sideFall(18, 38, 16, 12, 17, 13), ...fall(39, 17, 14), ...fall(40, 16, 14)],
    coversEars: true,
    texture: 'locs',
  },

  braids: {
    // Long box braids, tight at the scalp and falling past the shoulders.
    back: sideFall(14, 47, 15, 0, 16, 0),
    crown: [
      ...dome(7, 15, 5, 14),
      span(16, -14, -9), span(16, 9, 14),
    ],
    front: sideFall(17, 46, 15, 12, 16, 13),
    coversEars: true,
    texture: 'braid',
  },

  cornrows: {
    // Rows braided flat to the scalp, running back from the hairline.
    back: [],
    crown: [
      ...dome(9, 15, 6, 14),
      span(16, -14, -10), span(16, 10, 14),
    ],
    front: [...fall(17, 14, 13), ...fall(18, 14, 13)],
    coversEars: false,
    texture: 'rows',
  },

  pixie: {
    // A short crop with a long fringe swept across the brow.
    back: [],
    crown: [
      ...CAP,
      span(16, -15, 6), span(16, 10, 15),
      span(17, -15, 1), span(17, 12, 15),
      span(18, -15, -4), span(18, 13, 15),
      span(19, -15, -9), span(19, 13, 15),
      span(20, -15, -12),
    ],
    front: [
      span(21, -15, -13), span(22, -15, -13), span(23, -15, -14), span(24, -14, -14),
      span(20, 13, 15), span(21, 14, 15), span(22, 14, 14),
    ],
    coversEars: false,
    texture: 'smooth',
  },

  long_bangs: {
    // Long hair with a full fringe.
    back: [
      ...sideFall(12, 30, 15, 0, 17, 0),
      ...sideFall(31, 42, 17, 0, 17, 0),
      ...sideFall(43, 47, 17, 0, 14, 0),
    ],
    crown: [
      ...TALL_CAP, cap(16, 15),
      span(17, -15, -6), span(17, -4, 3), span(17, 5, 15),
      span(18, -15, -11), span(18, -3, -2), span(18, 11, 15),
    ],
    front: [
      ...sideFall(19, 34, 15, 12, 16, 12),
      ...sideFall(35, 42, 16, 12, 15, 13),
      ...fall(43, 15, 14),
    ],
    coversEars: true,
  },

  long_wavy: {
    // Long waves from a side part.
    back: [
      ...sideFall(12, 30, 16, 0, 18, 0),
      ...sideFall(31, 43, 18, 0, 18, 0),
      ...sideFall(44, 47, 18, 0, 15, 0),
    ],
    crown: [
      ...TALL_CAP,
      span(16, -15, -6), span(16, -1, 15),
      span(17, -15, -9), span(17, 4, 15),
      span(18, -15, -12), span(18, 9, 15),
      span(19, -15, -13), span(19, 12, 15),
    ],
    front: Array.from({ length: 23 }, (_, i) => fall(20 + i, [16, 17, 18, 18, 17, 16][i % 6]!, i % 6 < 3 ? 12 : 13)).flat(),
    coversEars: true,
  },

  curly_long: {
    // A full head of long curls.
    back: [...sideFall(12, 40, 17, 0, 19, 0), ...sideFall(41, 46, 19, 0, 16, 0)],
    crown: [
      ...dome(5, 15, 6, 17),
      span(4, -5, -2), span(4, 3, 6), span(5, -9, -7), span(5, 8, 10),
      span(16, -17, -3), span(16, 0, 4), span(16, 7, 17),
      span(17, -17, -6), span(17, 9, 17),
      span(18, -17, -10), span(18, 11, 17),
    ],
    front: Array.from({ length: 22 }, (_, i) => fall(19 + i, i % 4 < 2 ? 19 : 18, i % 5 === 0 ? 13 : 12)).flat(),
    coversEars: true,
    texture: 'curly',
  },

  space_buns: {
    // Two buns high on the head, a centre part between them.
    back: [],
    crown: [
      ...CAP, ...CENTRE_PART,
      ...[2, 3, 4, 4, 4, 3, 2].flatMap((hw, i) => [span(1 + i, -10 - hw, -10 + hw), span(1 + i, 10 - hw, 10 + hw)]),
    ],
    front: [...fall(20, 15, 13), ...fall(21, 15, 14), ...fall(22, 15, 14), ...fall(23, 14, 14)],
    coversEars: false,
    texture: 'smooth',
  },

  side_braid: {
    // Swept across from a side part into one braid over the shoulder.
    back: [],
    crown: [...TALL_CAP, ...SIDE_PART],
    front: [
      span(20, -15, -13), span(21, -15, -14), span(22, -14, -14),
      ...Array.from({ length: 11 }, (_, i) => span(20 + i, 12, 16)),
      ...Array.from({ length: 6 }, (_, i) => span(31 + i, 11, 16)),
      ...Array.from({ length: 8 }, (_, i) => span(37 + i, 10, 15)),
      span(45, 11, 14), span(46, 11, 13), span(47, 12, 13),
    ],
    coversEars: false,
    texture: 'smooth',
    fallTexture: 'braid',
  },

  pompadour: {
    back: [],
    // Tall swept front volume over a high hairline.
    crown: [
      cap(2, 5), cap(3, 8), cap(4, 10), cap(5, 11), cap(6, 12), cap(7, 13), cap(8, 13),
      ...block(9, 15, 14),
      span(16, -14, -10), span(16, 10, 14),
    ],
    front: [...fall(17, 14, 13), ...fall(18, 14, 13), ...fall(19, 14, 14), ...fall(20, 14, 14)],
    coversEars: false,
    texture: 'smooth',
  },
};

function defOf(style: string): HairDef {
  return HAIR[style] ?? HAIR.short!;
}

export function hairCoversEars(style: string): boolean {
  return defOf(style).coversEars;
}

function scaleRows(rows: Row[], hwMax: number): Row[] {
  if (rows.length === 0 || hwMax === REF_HW) return rows;
  const s = hwMax / REF_HW;
  const out: Row[] = [];
  for (const r of rows) {
    const a = Math.round(r.a * s);
    const b = Math.round(r.b * s);
    if (a <= b) out.push({ y: r.y, a, b });
  }
  return out;
}

function hash2(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The cells of the mass being painted (one table, used again for each mass). */
const MASS = new PixelSet();

function paintMass(
  buf: PixelBuffer,
  rows: Row[],
  pal: HairPalette,
  texture: Texture,
  behind: boolean,
  g: HeadGeom,
): void {
  if (rows.length === 0) return;

  const set = MASS.clear();
  let extent = 1;
  for (const r of rows) {
    for (let dx = r.a; dx <= r.b; dx++) set.add(CX + dx, r.y);
    extent = Math.max(extent, Math.abs(r.a), Math.abs(r.b));
  }
  const inside = (x: number, y: number) => set.has(x, y);

  // Hair behind the head sits in its shade: every tone one step darker.
  const ramp = behind
    ? [pal.base, pal.shadow, blendColors(pal.shadow, pal.outline, 0.55), pal.outline]
    : [pal.highlight, pal.base, pal.shadow, pal.outline];

  for (const r of rows) {
    for (let dx = r.a; dx <= r.b; dx++) {
      const x = CX + dx;
      const y = r.y;
      let depth = 0;
      while (depth < 40 && inside(x, y - depth - 1)) depth++;
      let below = 0;
      while (below < 40 && inside(x, y + below + 1)) below++;
      const tall = depth + below + 1;

      const openRight = !inside(x + 1, y);
      const openLeft = !inside(x - 1, y);
      const openDown = below === 0;
      // The edge that meets the face (hairline, temples) rather than the air.
      const faceDown = openDown && g.inside(x, y + 1);
      const faceSide = (dx < 0 && openRight && g.inside(x + 1, y)) || (dx > 0 && openLeft && g.inside(x - 1, y));

      let tone = 1;
      if (texture === 'curly') {
        const c = hash2(x >> 1, (y + (x >> 1)) >> 1);
        if (c < 0.3) tone = 2;
        else if (c > 0.78 && dx < extent * 0.3) tone = 0;
      } else if (texture === 'coil') {
        const c = hash2(x, y);
        if (c < 0.34) tone = 2;
        else if (c > 0.82 && dx < extent * 0.3 && !behind) tone = 0;
      } else if (texture === 'locs' || texture === 'braid') {
        // Ropes two pixels wide with a dark gap between; locs are notched
        // along their length, braids carry a plaited chevron.
        const col = ((x % 3) + 3) % 3;
        if (depth >= 4 || tall < 8) {
          if (col === 2) tone = 3;
          else if (texture === 'braid') tone = (y + col) % 2 === 0 ? 2 : 1;
          else tone = y % 4 === col ? 2 : 1;
          if (tone === 1 && col === 0 && dx < 0 && !behind && y % 4 === 2) tone = 0;
        } else if (depth === 2 && dx >= -extent * 0.7 && dx <= extent * 0.2 && !behind) {
          tone = 0;
        } else if (col === 2 && depth >= 1) {
          tone = 2;
        }
      } else if (texture === 'rows') {
        const col = ((x % 3) + 3) % 3;
        tone = col === 0 ? 3 : (y + col) % 2 === 0 ? 2 : 1;
      } else {
        const strand = hash2(x, 7) < 0.3;
        if (texture === 'straight' && depth >= 6 && strand) tone = 2;
        // Shine: one row right across the lit side, a shorter row under it.
        const wide = depth === 2 && dx >= -extent * 0.75 && dx <= extent * 0.3;
        const narrow = depth === 3 && dx >= -extent * 0.5 && dx <= extent * (texture === 'smooth' ? 0.2 : 0);
        if (!behind && tall >= 6 && (wide || narrow)) tone = 0;
      }
      if (dx > extent * 0.55 && tone < 2) tone = tone === 0 ? 1 : 2;
      if (faceDown || faceSide) tone = 2;
      if ((openRight && dx > 0 && !faceSide) || (openDown && !faceDown)) tone = 3;
      if (openLeft && dx < 0 && !faceSide && y > 12) tone = Math.max(tone, 2);

      buf.setPixel(x, y, ramp[tone]!);
    }
  }

  // The fringe throws a thin shadow on the skin under it.
  if (!behind) {
    for (const r of rows) {
      for (let dx = r.a; dx <= r.b; dx++) {
        const x = CX + dx;
        if (!inside(x, r.y + 1) && g.inside(x, r.y + 1) && g.inside(x, r.y + 2)) {
          buf.setPixel(x, r.y + 1, '#200c08', 0.2);
        }
      }
    }
  }
}

function paintFilm(buf: PixelBuffer, rows: Row[], pal: HairPalette, alpha: number, g: HeadGeom): void {
  for (const r of rows) {
    for (let dx = r.a; dx <= r.b; dx++) {
      const x = CX + dx;
      if (!g.inside(x, r.y)) continue;
      const fade = !g.inside(x, r.y + 1) || !rows.some((o) => o.y === r.y + 1 && dx >= o.a && dx <= o.b);
      buf.setPixel(x, r.y, pal.shadow, hash2(x, r.y) < 0.12 ? alpha * 0.55 : fade ? alpha * 0.6 : alpha);
    }
  }
}

/** Back-of-head mass (tails, long fall). Drawn before the face. */
export function paintHairBack(buf: PixelBuffer, style: string, pal: HairPalette, g: HeadGeom): void {
  const def = defOf(style);
  paintMass(buf, scaleRows(def.back, g.hwMax), pal, def.fallTexture ?? def.texture ?? 'straight', true, g);
}

/** Scalp film, then the sides, then the cap on top. */
export function paintHairFront(
  buf: PixelBuffer,
  style: string,
  pal: HairPalette,
  hatCovers: boolean,
  g: HeadGeom,
): void {
  const def = defOf(style);
  const texture = def.texture ?? 'straight';
  // Under a hat the cap is hidden: keep only the tufts at the temples.
  const tuft = REF_HW - 2;
  const underHat = (rows: Row[]): Row[] => {
    const out: Row[] = [];
    for (const r of rows) {
      if (r.y < HAT_LINE) continue;
      if (r.a <= -tuft) out.push(span(r.y, r.a, Math.min(r.b, -tuft)));
      if (r.b >= tuft) out.push(span(r.y, Math.max(r.a, tuft), r.b));
    }
    return out;
  };
  if (def.film) {
    const rows = hatCovers ? underHat(def.film.rows) : def.film.rows;
    paintFilm(buf, scaleRows(rows, g.hwMax), pal, def.film.alpha, g);
  }
  const crown = hatCovers ? underHat(def.crown) : def.crown;
  if (def.fallTexture) {
    // The falls carry their own texture: paint them first, the cap over them.
    paintMass(buf, scaleRows(def.front, g.hwMax), pal, def.fallTexture, false, g);
    paintMass(buf, scaleRows(crown, g.hwMax), pal, texture, false, g);
  } else {
    paintMass(buf, scaleRows([...def.front, ...crown], g.hwMax), pal, texture, false, g);
  }
}
