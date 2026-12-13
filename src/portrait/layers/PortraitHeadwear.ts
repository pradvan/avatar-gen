/**
 * PortraitHeadwear — imperative headwear painter (D1).
 *
 * Retires headwear.json: headwear types are authored in code here (crown
 * + brim footprints + coversHair), rendered in the walker idiom (crisp 1px dark
 * outline, flat cel shading). Colour mirrors the walker's `headwear()` switch:
 * FABRIC hats (cap/pilot_cap/bandana/beanie/beret/fedora/hood/turban/visor_hat)
 * take the person's garment colorway; hard hats (tricorn/helmet/hardhat/cowboy/
 * headset/goggles_up) use fixed materials. `getAccessoryPalette` is no longer
 * needed — palettes are in code.
 *
 * PURE — a function of (headwear, colorway) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { lightenColor, darkenColor } from '../PortraitPalettes';
import type { ClothingPalette } from '../PortraitTypes';
import type { HeadGeom } from './PortraitHead';
import { PixelSet } from './PixelSet';

const CX = 32;

interface Row { y: number; a: number; b: number } // dx range [a,b] from centre
const sym = (y: number, hw: number): Row => ({ y, a: -hw, b: hw });

interface HatColors { crown: string; shade: string; lit: string; brim: string; band: string; accent: string; outline: string }

type ColorSpec = 'cloth' | ((c: Cloth) => HatColors);
interface Cloth { primary: string; secondary: string; accent: string; outline: string }

interface HatDef {
  rows: Row[];
  /** Rows built from the head instead of the fixed table (a wrap that follows the face). */
  build?: (g: HeadGeom) => Row[];
  /** Hides all of the hair, not only the cap (front falls and back hair too). */
  hidesHair?: boolean;
  brim?: Row[];
  band?: { y: number; hw: number };
  coversHair: boolean;
  color: ColorSpec;
  extra?: (buf: PixelBuffer, c: HatColors) => void;
}

function clothColors(c: Cloth): HatColors {
  return {
    crown: c.primary,
    shade: darkenColor(c.primary, 0.2),
    lit: lightenColor(c.primary, 0.14),
    brim: darkenColor(c.primary, 0.28),
    band: darkenColor(c.primary, 0.4),
    accent: c.accent,
    outline: c.outline ?? darkenColor(c.primary, 0.5),
  };
}
function fixed(crown: string, brim: string, band: string, accent: string): HatColors {
  return {
    crown, shade: darkenColor(crown, 0.2), lit: lightenColor(crown, 0.16),
    brim, band, accent, outline: darkenColor(crown, 0.5),
  };
}

// ---------------------------------------------------------------------------
const HEADWEAR: Record<string, HatDef> = {
  cap: {
    rows: [sym(6, 8), sym(7, 10), sym(8, 12), sym(9, 12), sym(10, 12), sym(11, 12)],
    brim: [sym(12, 13), sym(13, 14), sym(14, 11)],
    band: { y: 11, hw: 12 },
    coversHair: true, color: 'cloth',
  },
  pilot_cap: {
    rows: [sym(5, 9), sym(6, 12), sym(7, 13), sym(8, 13), sym(9, 13), sym(10, 13), sym(11, 14), sym(12, 14),
      { y: 14, a: -15, b: -12 }, { y: 14, a: 12, b: 15 }, { y: 16, a: -16, b: -13 }, { y: 16, a: 13, b: 16 },
      { y: 18, a: -16, b: -14 }, { y: 18, a: 14, b: 16 }],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => { buf.fillRect(CX - 3, 8, 6, 1, c.accent); }, // goggles strap hint
  },
  bandana: {
    rows: [sym(8, 11), sym(9, 12), sym(10, 13), sym(11, 13), sym(12, 14)],
    coversHair: false, color: 'cloth',
    extra: (buf, c) => { buf.fillRect(CX + 11, 10, 4, 3, c.shade); buf.setPixel(CX + 14, 13, c.outline); }, // knot tail
  },
  beanie: {
    rows: [sym(4, 6), sym(5, 9), sym(6, 11), sym(7, 12), sym(8, 13), sym(9, 13), sym(10, 13), sym(11, 13)],
    brim: [sym(12, 14), sym(13, 14)],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => { for (let x = CX - 12; x <= CX + 12; x += 3) buf.setPixel(x, 8, c.shade); }, // knit ribs
  },
  beret: {
    rows: [{ y: 4, a: -4, b: 8 }, { y: 5, a: -6, b: 10 }, { y: 6, a: -8, b: 12 }, { y: 7, a: -10, b: 12 },
      { y: 8, a: -11, b: 12 }, { y: 9, a: -12, b: 12 }, { y: 10, a: -12, b: 12 }, { y: 11, a: -12, b: 12 }],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => { buf.setPixel(CX + 10, 4, c.accent); }, // stem nub
  },
  fedora: {
    rows: [sym(4, 6), sym(5, 8), sym(6, 9), sym(7, 10), sym(8, 10), sym(9, 11), sym(10, 11)],
    brim: [sym(11, 16), sym(12, 17), sym(13, 16)],
    band: { y: 10, hw: 11 },
    coversHair: true, color: 'cloth',
  },
  tricorn: {
    rows: [sym(2, 4), sym(3, 6), sym(4, 8), sym(5, 9), sym(6, 10), sym(7, 11), sym(8, 11), sym(9, 12)],
    brim: [{ y: 10, a: -18, b: -12 }, { y: 10, a: 12, b: 18 }, { y: 11, a: -16, b: -11 }, { y: 11, a: 11, b: 16 },
      sym(12, 14), sym(13, 13)],
    coversHair: true, color: () => fixed('#3a2c20', '#2c2018', '#c8a040', '#c8a040'),
    extra: (buf, c) => { buf.fillRect(CX - 7, 8, 15, 1, c.accent); }, // gold trim
  },
  cowboy: {
    rows: [sym(2, 4), sym(3, 6), sym(4, 8), sym(5, 9), sym(6, 10), sym(7, 10), sym(8, 11), sym(9, 11)],
    brim: [sym(10, 20), sym(11, 22), sym(12, 21), sym(13, 18)],
    band: { y: 9, hw: 11 },
    coversHair: true, color: () => fixed('#a87040', '#8a5c34', '#6c4420', '#6c4420'),
  },
  hood: {
    rows: [sym(2, 4), sym(3, 8), sym(4, 11), sym(5, 13), sym(6, 14), sym(7, 15), sym(8, 16), sym(9, 16),
      sym(10, 16), sym(11, 16), sym(12, 16), sym(13, 16),
      { y: 14, a: -17, b: -13 }, { y: 14, a: 13, b: 17 }, { y: 18, a: -17, b: -14 }, { y: 18, a: 14, b: 17 },
      { y: 22, a: -17, b: -14 }, { y: 22, a: 14, b: 17 }, { y: 26, a: -16, b: -14 }, { y: 26, a: 14, b: 16 }],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => { buf.fillRect(CX - 12, 12, 25, 1, c.shade); }, // inner fold
  },
  turban: {
    rows: [sym(2, 6), sym(3, 9), sym(4, 11), sym(5, 13), sym(6, 14), sym(7, 14), sym(8, 14), sym(9, 14),
      sym(10, 14), sym(11, 13), sym(12, 12)],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => {
      for (let y = 4; y <= 10; y += 3) buf.fillRect(CX - 13, y, 27, 1, c.shade); // wrap folds
      buf.fillRect(CX - 2, 2, 3, 2, c.accent); // jewel/knot
    },
  },
  helmet: {
    rows: [sym(4, 8), sym(5, 10), sym(6, 12), sym(7, 13), sym(8, 14), sym(9, 14), sym(10, 14), sym(11, 14),
      sym(12, 14), sym(13, 14),
      { y: 14, a: -14, b: -11 }, { y: 14, a: 11, b: 14 }, { y: 16, a: -14, b: -11 }, { y: 16, a: 11, b: 14 },
      { y: 18, a: -14, b: -12 }, { y: 18, a: 12, b: 14 }, { y: 20, a: -14, b: -12 }, { y: 20, a: 12, b: 14 }],
    coversHair: true, color: () => fixed('#6a7078', '#4a5058', '#4a5058', '#9aa2aa'),
    extra: (buf, c) => { buf.fillRect(CX - 6, 4, 12, 1, c.lit); buf.fillRect(CX - 14, 12, 29, 1, c.band); }, // crest + rim
  },
  hardhat: {
    rows: [sym(3, 6), sym(4, 9), sym(5, 11), sym(6, 12), sym(7, 13), sym(8, 13), sym(9, 14), sym(10, 14)],
    brim: [sym(11, 15), sym(12, 15), sym(13, 14)],
    coversHair: true, color: () => fixed('#d8c030', '#b0a028', '#b0a028', '#f0d848'),
    extra: (buf, c) => { buf.fillRect(CX - 1, 3, 2, 8, c.lit); }, // centre ridge
  },
  headset: {
    rows: [{ y: 6, a: -14, b: -11 }, { y: 6, a: 11, b: 14 }, { y: 8, a: -15, b: -11 }, { y: 8, a: 11, b: 15 },
      { y: 10, a: -16, b: -12 }, { y: 10, a: 12, b: 16 }, { y: 12, a: -17, b: -13 }, { y: 12, a: 13, b: 17 },
      { y: 14, a: -18, b: -14 }, { y: 14, a: 14, b: 18 }, { y: 16, a: -18, b: -14 }, { y: 16, a: 14, b: 18 },
      { y: 18, a: -17, b: -14 }, { y: 18, a: 14, b: 17 }],
    coversHair: false, color: () => fixed('#404850', '#2a3038', '#2a3038', '#60c8d8'),
    extra: (buf, c) => { for (let x = CX - 12; x <= CX + 12; x++) buf.setPixel(x, 5, c.shade); buf.setPixel(CX + 15, 16, c.accent); }, // band + mic-light
  },
  goggles_up: {
    rows: [{ y: 10, a: -12, b: -6 }, { y: 10, a: 6, b: 12 }, { y: 11, a: -13, b: -5 }, { y: 11, a: 5, b: 13 },
      { y: 12, a: -13, b: -5 }, { y: 12, a: 5, b: 13 }, { y: 13, a: -12, b: -6 }, { y: 13, a: 6, b: 12 }],
    coversHair: false, color: () => fixed('#403020', '#2a2016', '#2a2016', '#80c0d0'),
    extra: (buf, c) => { buf.fillRect(CX - 10, 11, 4, 2, c.accent); buf.fillRect(CX + 7, 11, 4, 2, c.accent); buf.fillRect(CX - 5, 11, 11, 1, c.shade); }, // lenses + strap
  },
  visor_hat: {
    rows: [sym(9, 12), sym(10, 13), sym(11, 13)],
    brim: [sym(12, 14), sym(13, 14), sym(14, 11)],
    coversHair: false, color: 'cloth',
  },
  bowler: {
    // Rounder, shorter crown than fedora; narrow brim.
    rows: [sym(5, 7), sym(6, 10), sym(7, 11), sym(8, 12), sym(9, 12), sym(10, 12)],
    brim: [sym(11, 14), sym(12, 14)],
    band: { y: 10, hw: 12 },
    coversHair: true, color: 'cloth',
  },
  top_hat: {
    rows: [sym(0, 6), sym(1, 7), sym(2, 7), sym(3, 7), sym(4, 7), sym(5, 7),
      sym(6, 8), sym(7, 8), sym(8, 8), sym(9, 9)],
    brim: [sym(10, 15), sym(11, 16), sym(12, 15)],
    band: { y: 8, hw: 8 },
    coversHair: true, color: 'cloth',
  },
  ushanka: {
    rows: [sym(4, 8), sym(5, 11), sym(6, 13), sym(7, 14), sym(8, 14),
      sym(9, 14), sym(10, 14),
      { y: 11, a: -16, b: -11 }, { y: 11, a: 11, b: 16 },
      { y: 12, a: -16, b: -10 }, { y: 12, a: 10, b: 16 },
      { y: 13, a: -16, b: -10 }, { y: 13, a: 10, b: 16 },
      { y: 14, a: -15, b: -10 }, { y: 14, a: 10, b: 15 },
      { y: 15, a: -15, b: -11 }, { y: 15, a: 11, b: 15 }],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => {
      buf.fillRect(CX - 4, 6, 9, 1, c.accent);
      buf.fillRect(CX - 15, 13, 4, 1, c.lit);
      buf.fillRect(CX + 12, 13, 4, 1, c.lit);
    },
  },
  hijab: {
    rows: [],
    // Over the crown, down both sides of the face, closed under the chin and
    // draped over the neck onto the shoulders. The face stays open.
    build: (g) => {
      const rows: Row[] = [];
      const wide = g.hwMax + 3;
      for (let y = 5; y <= 13; y++) {
        const t = (y - 5) / 8;
        rows.push(sym(y, Math.round(5 + (wide - 5) * Math.sqrt(1 - (1 - t) * (1 - t)))));
      }
      const chin = g.headBottom;
      for (let y = 14; y <= chin + 1; y++) {
        let inner = y === 14 ? g.hwMax - 5 : y === 15 ? g.hwMax - 2 : g.hw(Math.min(y, chin)) - 1;
        if (y > chin) inner = 0;
        const outer = wide - (y > chin - 4 ? 1 : 0);
        if (inner <= 0) rows.push(sym(y, outer));
        else rows.push({ y, a: -outer, b: -inner }, { y, a: inner, b: outer });
      }
      for (let y = chin + 2; y <= 49; y++) {
        const t = (y - chin - 2) / Math.max(1, 49 - chin - 2);
        rows.push(sym(y, Math.round(wide - 1 + 4 * t)));
      }
      return rows;
    },
    coversHair: true, hidesHair: true, color: 'cloth',
    extra: (buf, c) => { buf.fillRect(CX - 9, 14, 19, 1, c.shade); }, // the under-band at the brow
  },
  headband: {
    rows: [sym(12, 13), { y: 13, a: -14, b: -11 }, { y: 13, a: 11, b: 14 }],
    coversHair: false, color: 'cloth',
    extra: (buf, c) => { buf.fillRect(CX - 3, 12, 7, 1, c.accent); },
  },

  // --- the sea look -----------------------------------------------------------
  // Bicorne worn fore and aft: seen from the front, a tall rounded blade of felt
  // with a cockade on the turned-up edge. Takes the colorway.
  bicorne: {
    rows: [sym(0, 1), sym(1, 2), sym(2, 3), sym(3, 5), sym(4, 6), sym(5, 7), sym(6, 8), sym(7, 9),
      sym(8, 10), sym(9, 11), sym(10, 12), sym(11, 13)],
    brim: [sym(12, 15)],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => {
      buf.fillRect(CX, 1, 1, 11, c.accent); // the gold edge of the blade
      buf.fillRect(CX - 3, 6, 3, 3, '#e8e4d8'); // cockade
      buf.setPixel(CX - 2, 7, c.band);
    },
  },
  // Admiral's cocked hat worn athwart: a wide black arch, gold lace on the
  // edge, tassels at the points and a white plume along the top.
  admiral_hat: {
    rows: [sym(2, 5), sym(3, 9), sym(4, 12), sym(5, 14), sym(6, 15), sym(7, 16), sym(8, 17), sym(9, 18),
      sym(10, 19), { y: 11, a: -20, b: -12 }, { y: 11, a: 12, b: 20 }, { y: 12, a: -21, b: -15 }, { y: 12, a: 15, b: 21 }],
    coversHair: true, color: () => fixed('#1a1c26', '#12141c', '#d8b048', '#d8b048'),
    extra: (buf, c) => {
      // gold lace along the lower edge of the arch, and up the points
      buf.fillRect(CX - 11, 10, 23, 1, c.accent);
      for (let i = 0; i < 6; i++) {
        buf.setPixel(CX - 12 - i, 10 + (i >> 1), c.accent);
        buf.setPixel(CX + 12 + i, 10 + (i >> 1), c.accent);
      }
      // tassels
      buf.fillRect(CX - 22, 12, 2, 2, c.accent);
      buf.fillRect(CX + 21, 12, 2, 2, c.accent);
      // plume
      buf.fillRect(CX - 4, 1, 9, 1, '#f0f0ea');
      buf.fillRect(CX - 7, 2, 15, 1, '#d8d8d0');
      // cockade with a gold loop
      buf.fillRect(CX - 1, 5, 3, 4, '#c8c4b8');
      buf.fillRect(CX, 4, 1, 6, c.accent);
    },
  },
  // Peaked ship's cap: white top, black band, glossy black peak, gold badge.
  captain_cap: {
    rows: [sym(5, 11), sym(6, 13), sym(7, 14), sym(8, 14), sym(9, 12), sym(10, 12), sym(11, 12)],
    brim: [sym(12, 12), sym(13, 11)],
    band: { y: 10, hw: 12 },
    coversHair: true, color: () => fixed('#e6e4dc', '#14161c', '#20222a', '#d8b048'),
    extra: (buf, c) => {
      buf.fillRect(CX - 1, 9, 3, 2, c.accent); // badge
      buf.setPixel(CX, 8, c.accent);
      buf.fillRect(CX - 11, 11, 23, 1, darkenColor(c.accent, 0.15)); // chin cord
      buf.fillRect(CX - 13, 8, 28, 1, darkenColor(c.crown, 0.12)); // the welt of the top
    },
  },
  // A sailor's kerchief: a cloth tied close over the crown, knotted at the
  // back with the tails hanging, spotted in the accent colour.
  kerchief: {
    rows: [sym(4, 7), sym(5, 10), sym(6, 12), sym(7, 13), sym(8, 13), sym(9, 13), sym(10, 14), sym(11, 14),
      { y: 12, a: -15, b: -12 }, { y: 12, a: 12, b: 14 },
      { y: 13, a: -17, b: -14 }, { y: 14, a: -18, b: -15 }, { y: 15, a: -18, b: -16 }, { y: 16, a: -17, b: -16 },
      { y: 17, a: -17, b: -16 }],
    coversHair: true, color: 'cloth',
    extra: (buf, c) => {
      for (let y = 6; y <= 10; y += 2) {
        for (let x = CX - 11 + (y % 4 ? 2 : 0); x <= CX + 11; x += 4) buf.setPixel(x, y, c.accent);
      }
      buf.fillRect(CX - 15, 11, 2, 2, c.shade); // knot
      buf.fillRect(CX - 13, 11, 27, 1, c.band); // the hem over the brow
    },
  },
};

/** Whether this headwear hides the hair (renderFace/frontHair gate on it). */
export function headwearCoversHair(type: string): boolean {
  return HEADWEAR[type]?.coversHair ?? false;
}

/** Whether this headwear hides every strand (the hair painters are skipped). */
export function headwearHidesHair(type: string): boolean {
  return HEADWEAR[type]?.hidesHair ?? false;
}

/** Whether a real headwear painter exists for this type. */
export function hasHeadwear(type: string): boolean {
  return type !== 'none' && type in HEADWEAR;
}

// ---------------------------------------------------------------------------
/** The cells of the hat being painted: its crown and its brim (two tables, used again for each hat). */
const CROWN = new PixelSet();
const BRIM = new PixelSet();

export function paintHeadwear(buf: PixelBuffer, type: string, clothingPalette: ClothingPalette, g?: HeadGeom): void {
  const def = HEADWEAR[type];
  if (!def) return;
  const cloth: Cloth = {
    primary: clothingPalette.primary,
    secondary: clothingPalette.secondary,
    accent: clothingPalette.accent,
    outline: clothingPalette.outline ?? darkenColor(clothingPalette.primary, 0.5),
  };
  const C = def.color === 'cloth' ? clothColors(cloth) : def.color(cloth);

  // Hats are authored for a head 13px half-wide; fit a wider or narrower
  // skull by a pixel each side (one-sided rows such as ear flaps just move).
  const grow = g ? Math.max(-1, Math.min(1, g.hwMax - 13)) : 0;
  const fit = (r: Row): Row => {
    if (r.a < 0 && r.b > 0) return { y: r.y, a: r.a - grow, b: r.b + grow };
    const side = r.a >= 0 ? grow : -grow;
    return { y: r.y, a: r.a + side, b: r.b + side };
  };
  const crownRows = def.build && g ? def.build(g) : def.rows.map(fit);
  const brimRows = def.brim?.map(fit);

  const crown = CROWN.clear();
  const brim = BRIM.clear();
  let reach = 1;
  for (const r of crownRows) {
    for (let dx = r.a; dx <= r.b; dx++) crown.add(CX + dx, r.y);
    reach = Math.max(reach, Math.abs(r.a), Math.abs(r.b));
  }
  if (brimRows) for (const r of brimRows) for (let dx = r.a; dx <= r.b; dx++) brim.add(CX + dx, r.y);
  const inCrown = (x: number, y: number) => crown.has(x, y);
  const inBrim = (x: number, y: number) => brim.has(x, y);
  const inside = (x: number, y: number) => inCrown(x, y) || inBrim(x, y);

  // The hat shades the brow: two fading rows on the skin under its lowest edge.
  if (g && (def.brim || def.coversHair)) {
    for (let x = CX - g.hwMax; x <= CX + g.hwMax; x++) {
      let low = -1;
      for (let y = 30; y >= 0; y--) if (inside(x, y)) { low = y; break; }
      if (low < 9 || low > 16) continue;
      if (g.inside(x, low + 1)) buf.setPixel(x, low + 1, '#200c08', 0.3);
      if (g.inside(x, low + 2)) buf.setPixel(x, low + 2, '#200c08', 0.14);
    }
  }

  // Outline: one pixel around the whole hat (edge neighbours only, no fat corners).
  for (let y = 0; y <= 52; y++) {
    for (let x = CX - 26; x <= CX + 26; x++) {
      if (inside(x, y)) continue;
      if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) {
        buf.setPixel(x, y, C.outline);
      }
    }
  }

  // Crown: lit from the upper left. A shine band follows the top of the dome,
  // the far side and the row over the brim fall to the shade tone.
  for (const r of crownRows) {
    for (let dx = r.a; dx <= r.b; dx++) {
      const x = CX + dx;
      let depth = 0;
      while (depth < 30 && inCrown(x, r.y - depth - 1)) depth++;
      let c = C.crown;
      if (dx > reach * 0.45) c = C.shade;
      else if (depth >= 1 && depth <= 2 && dx >= -reach * 0.8 && dx <= reach * 0.1) c = C.lit;
      if (!inCrown(x, r.y + 1) && inBrim(x, r.y + 1)) c = C.shade;
      if (!inCrown(x + 1, r.y) && dx > 0) c = C.shade;
      buf.setPixel(x, r.y, c);
    }
  }
  // Brim: top edge catches the light on the left, underside in shadow.
  if (brimRows) {
    const under = darkenColor(C.brim, 0.25);
    for (const r of brimRows) {
      for (let dx = r.a; dx <= r.b; dx++) {
        const x = CX + dx;
        const top = !inside(x, r.y - 1);
        const bottom = !inBrim(x, r.y + 1);
        buf.setPixel(x, r.y, bottom && !top ? under : top && dx < 0 ? lightenColor(C.brim, 0.12) : C.brim);
      }
    }
  }
  if (def.band) {
    const hw = def.band.hw + grow;
    buf.fillRect(CX - hw, def.band.y, hw * 2 + 1, 1, C.band);
  }
  def.extra?.(buf, C);
}
