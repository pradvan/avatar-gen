/**
 * PortraitGarments — imperative bust painter (walker idiom at bust scale).
 *
 * Ports `AvatarWalkerGenerator.torso()` into the 64×64 portrait: one silhouette
 * family (slim / layered / suit / bulk / drape from `GARMENT_FAMILY`) + the
 * same ≤3-motif per-garment accents, re-authored front-symmetric (not a scaled
 * side sprite). Flat cel. No 8-neighbour outline halo — shade the silhouette
 * itself (outer cols / collar / hem), same discipline as hair.
 *
 * Walker side (24×28) inventory — silhouette + the pixels that make each cut:
 *   slim     rect torso, collar notch + placket
 *     casual      crew rib + henley placket
 *     tshirt      crew rib, no placket
 *     vneck       skin V at the collar
 *     scoop       deeper skin U
 *     tank        bare shoulders + strap
 *     polo        lighter collar flaps + 2 buttons
 *     turtleneck  dark high collar over the throat
 *     sweater     ribbed collar + ribbed hem
 *   layered  heavier rim; coat = longer hem
 *     jacket      centre zip
 *     hoodie      zip + hood rolls on the shoulders + drawstrings
 *     coat        2 lapel px + hem over the hips
 *     buttonup    2 lapel px + inner shirt + buttons
 *   suit     full-body colour (bust: collar + seam)
 *     jumpsuit    centre seam
 *     flightsuit  seam + shoulder patch + pockets
 *     uniform     epaulettes + button row + rank bar
 *     overalls    shirt row + bib + straps
 *     labcoat     hardcoded white, open-front #3a3a42
 *     hazmat      sealed collar ring + hazard stripe
 *     racer       chevron stripe + shoulder flashes
 *     vacsuit     neck seal + chest pack
 *   bulk     +wider + plate bands
 *     armor       pauldron px + plate
 *     vest        shirt at shoulders + dark front panel
 *   drape    flared hem
 *     robe        deep centre fold + shawl
 *     poncho      diagonal fold + neck slit + fringe
 *     apron       bib + neck strap + waist tie
 *
 * PURE — a function of (garment, palette, skin, gender) over a PixelBuffer.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { lightenColor, darkenColor } from '../PortraitPalettes';
import { GARMENT_FAMILY, type GarmentFamily } from '../../identity/identityPools';
import type { ClothingPalette, SkinPalette } from '../PortraitTypes';
import type { FactionArchetype } from '../../factions/factions';
import { dressBustCreed } from '../../factions/factionDress';

const CX = 32;
// Chin of the shortened bust lands ~37–39 (`FACE_HEIGHT_FRAC = 0.60`).
// Garment starts just under that so the neck (36–48) meets the collar
// instead of floating under a GTOP=44 trapezoid.
const GTOP = 42;
const SHOULDER_Y = 45;
const BOTTOM = 63;
const SHOULDER_HW = 20;
const BOTTOM_HW = 24;

const LABCOAT = { primary: '#d8d8d0', secondary: '#b8b8b0', accent: '#e8e8e2', outline: '#3a3a42' };
const LAB_OPEN = '#3a3a42';
/** The sea coats open on a white shirt and stock. */
const SEA_COATS = new Set(['frock_coat', 'governor_coat']);
const SHIRT = '#e4e0d4';
const SHIRT_SHADE = '#b8b4a8';
const GOLD = '#d8b048';

interface Cloth {
  primary: string;
  secondary: string;
  accent: string;
  outline: string;
  lit: string;
  shade: string;
}

// D7 build deltas, scaled ~2× the walker's 1px shoulder/hip semantics.
interface BustBuild {
  shoulder: number; // px added to shoulder half-width (+2 male, −2 female)
  hip: number;      // px added to the bottom half-width (+2 female)
  chest: boolean;   // female chest hint
}
export function bustBuildOf(gender: string): BustBuild {
  if (gender === 'male') return { shoulder: 2, hip: 0, chest: false };
  if (gender === 'female') return { shoulder: -2, hip: 2, chest: true };
  return { shoulder: 0, hip: 0, chest: false };
}

function normalize(p: ClothingPalette): Cloth {
  const outline = p.outline ?? darkenColor(p.primary, 0.5);
  return {
    primary: p.primary,
    secondary: p.secondary,
    accent: p.accent,
    outline,
    lit: lightenColor(p.primary, 0.12),
    shade: darkenColor(p.primary, 0.18),
  };
}

type Neck = 'crew' | 'vee' | 'scoop' | 'tank' | 'turtle' | 'lapel' | 'zip' | 'shawl' | 'slit';
function neckShapeOf(g: string): Neck {
  switch (g) {
    case 'vneck': return 'vee';
    case 'scoop': return 'scoop';
    case 'tank': return 'tank';
    case 'turtleneck': return 'turtle';
    case 'coat': case 'buttonup': case 'labcoat': case 'frock_coat': case 'governor_coat': return 'lapel';
    case 'corsair_vest': return 'vee';
    case 'jacket': case 'hoodie': return 'zip';
    case 'robe': return 'shawl';
    case 'poncho': return 'slit';
    default: return 'crew';
  }
}

/**
 * Half-width of the bust on row y: a collar that hugs the neck, the slope of
 * the shoulders running out to the shoulder point, then the arms dropping
 * nearly straight to the bottom edge.
 */
const SLOPE = [0.5, 0.64, 0.78, 0.88, 0.95];
function halfWidth(
  y: number,
  shoulderHW: number,
  bottomHW: number,
  chest: boolean,
): number {
  void chest;
  if (y < GTOP) return 0;
  const drop = y - GTOP;
  if (drop < SLOPE.length) return Math.round(shoulderHW * SLOPE[drop]!);
  const t = (y - (GTOP + SLOPE.length)) / (BOTTOM - (GTOP + SLOPE.length));
  return shoulderHW + (bottomHW - shoulderHW) * t;
}

/** The two calls the detail painters use, cut to the bust silhouette. */
interface Px {
  setPixel(x: number, y: number, color: string, alpha?: number): void;
  fillRect(x: number, y: number, w: number, h: number, color: string, alpha?: number): void;
}
function clipTo(buf: PixelBuffer, inside: (x: number, y: number) => boolean): Px {
  const setPixel = (x: number, y: number, color: string, alpha = 1) => {
    if (inside(x, y)) buf.setPixel(x, y, color, alpha);
  };
  return {
    setPixel,
    fillRect(x, y, w, h, color, alpha = 1) {
      for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) setPixel(px, py, color, alpha);
    },
  };
}

/** Center hole (skin / shirt / open-front) half-width at row y. */
function neckCut(y: number, shape: Neck): number {
  const t = y - GTOP;
  switch (shape) {
    case 'crew': return t <= 1 ? 3 - t : 0;
    case 'zip': return t <= 1 ? 2 - t : 0;
    case 'vee': return y <= 51 ? Math.max(0, Math.round(6 * (1 - t / 9))) : 0;
    case 'lapel': return y <= 49 ? Math.max(0, Math.round(7 * (1 - t / 7))) : 0;
    case 'shawl': return y <= 54 ? Math.max(0, Math.round(8 * (1 - t / 12))) : 0;
    case 'scoop': return [7, 8, 8, 7, 5, 3, 1][t] ?? 0;
    case 'tank': return [8, 8, 7, 6, 5, 4, 3, 1][t] ?? 0;
    case 'slit': return t <= 1 ? 2 - t : 0;
    case 'turtle': return 0;
    default: return 0;
  }
}

// ---------------------------------------------------------------------------
export function paintBust(
  buf: PixelBuffer,
  opts: {
    clothing: string;
    clothingPalette: ClothingPalette;
    skinPalette: SkinPalette;
    gender: string;
    factionArchetype?: FactionArchetype;
  },
): void {
  const family: GarmentFamily = GARMENT_FAMILY[opts.clothing] ?? 'slim';
  const cloth = normalize(opts.clothing === 'labcoat' ? LABCOAT : opts.clothingPalette);
  const skin = opts.skinPalette;
  const build = bustBuildOf(opts.gender);
  const extraWide = family === 'bulk' || opts.clothing === 'vacsuit' ? 2 : 0;
  const flare = family === 'drape' ? 4 : opts.clothing === 'coat' || opts.clothing === 'frock_coat' || opts.clothing === 'governor_coat' ? 2 : 0;
  const shoulderHW = SHOULDER_HW + build.shoulder + extraWide;
  const bottomHW = BOTTOM_HW + build.hip + flare;
  const shape = neckShapeOf(opts.clothing);

  const hwAt = (y: number) => Math.round(halfWidth(y, shoulderHW, bottomHW, build.chest));
  const turtle = shape === 'turtle';
  const turtleHw = (y: number) => Math.round(6 + 2 * ((y - 36) / 12)) + 1;
  const inside = (x: number, y: number) => {
    if (y > BOTTOM) return false;
    const dx = Math.abs(x - CX);
    if (y >= GTOP) return dx <= hwAt(y);
    return turtle && y >= 38 && dx <= turtleHw(y);
  };
  const px = clipTo(buf, inside);

  // Turtleneck climbs the throat to the chin (the head paints after and wins
  // the overlap). Slightly wider than the neck so it reads as a collar.
  if (turtle) {
    for (let y = 38; y < GTOP; y++) {
      const hw = turtleHw(y);
      buf.fillRect(CX - hw, y, hw * 2 + 1, 1, cloth.primary);
    }
  }

  // Flat fill; the form shading goes on after the details so it covers them too.
  for (let y = GTOP; y <= BOTTOM; y++) {
    const hw = hwAt(y);
    const cut = neckCut(y, shape);
    for (let dx = -hw; dx <= hw; dx++) {
      if (Math.abs(dx) < cut) continue;
      buf.setPixel(CX + dx, y, cloth.primary);
    }
  }

  // Throat / shirt / open-front in the neckline cut (below the painted neck).
  paintNeckFill(buf, shape, skin, cloth, opts.clothing);

  switch (family) {
    case 'slim': paintSlim(px, opts.clothing, cloth, skin, shoulderHW); break;
    case 'layered': paintLayered(px, opts.clothing, cloth, skin, shoulderHW); break;
    case 'suit': paintSuit(px, opts.clothing, cloth, skin, shoulderHW); break;
    case 'bulk': paintBulk(px, opts.clothing, cloth, shoulderHW); break;
    case 'drape': paintDrape(px, opts.clothing, cloth, skin); break;
  }

  if (opts.factionArchetype) {
    dressBustCreed((x, y, color) => px.setPixel(x, y, color), opts.factionArchetype, CX, 55);
  }

  // Form: light from the upper left. The near shoulder catches it, the far
  // side and the creases where the arms meet the body fall into shade, and
  // the chin drops a shadow on the collar.
  const SHADE = '#0c0814';
  const bare = opts.clothing === 'tank';
  const arm = shoulderHW - 7;
  for (let y = turtle ? 38 : GTOP; y <= BOTTOM; y++) {
    const hw = y >= GTOP ? hwAt(y) : turtleHw(y);
    for (let dx = -hw; dx <= hw; dx++) {
      const x = CX + dx;
      const fromEdge = hw - Math.abs(dx);
      let depth = 0;
      while (depth < 4 && inside(x, y - depth - 1)) depth++;
      if (dx > 0 && fromEdge < 5) buf.setPixel(x, y, SHADE, fromEdge < 2 ? 0.34 : 0.2);
      else if (dx < -5 && depth >= 1 && depth <= 2 && y >= GTOP) buf.setPixel(x, y, '#ffffff', 0.13);
      if (y >= 53 && dx === arm) buf.setPixel(x, y, SHADE, 0.32);
      if (y >= 53 && dx === -arm) buf.setPixel(x, y, SHADE, 0.2);
      if (y >= GTOP && y <= GTOP + 2 && dx >= -2 && dx <= 8 && Math.abs(dx) >= neckCut(y, shape)) {
        buf.setPixel(x, y, SHADE, 0.22);
      }
      if (build.chest && y === 54 && Math.abs(dx) >= 3 && Math.abs(dx) <= 8) buf.setPixel(x, y, SHADE, 0.16);
    }
  }

  // Edge: the outermost pixel of the silhouette takes a darker cloth tone
  // (skin tone where a tank leaves the shoulder bare). Nothing is added
  // outside the mass, so light cloth gets no dark halo.
  const edge = darkenColor(cloth.primary, 0.42);
  for (let y = turtle ? 38 : GTOP; y <= BOTTOM; y++) {
    const hw = y >= GTOP ? hwAt(y) : turtleHw(y);
    for (let dx = -hw; dx <= hw; dx++) {
      const x = CX + dx;
      if (Math.abs(dx) < neckCut(y, shape)) continue;
      const open = !inside(x - 1, y) || !inside(x + 1, y) || (!inside(x, y - 1) && Math.abs(dx) > 8);
      if (!open) continue;
      buf.setPixel(x, y, bare && y <= 47 && Math.abs(dx) >= 8 ? skin.deep : edge);
    }
  }
}

function paintNeckFill(buf: PixelBuffer, shape: Neck, skin: SkinPalette, cloth: Cloth, g: string): void {
  if (shape === 'turtle') {
    buf.fillRect(CX - 6, 39, 13, 1, cloth.shade);
    buf.fillRect(CX - 6, 41, 13, 1, cloth.secondary);
    return;
  }
  for (let y = GTOP; y <= BOTTOM; y++) {
    const cut = neckCut(y, shape);
    if (cut <= 0) continue;
    for (let dx = -(cut - 1); dx <= cut - 1; dx++) {
      const x = CX + dx;
      if (shape === 'lapel') {
        // Open V: labcoat = dark inner; coat/buttonup = lighter shirt.
        const inner = g === 'labcoat' ? LAB_OPEN : SEA_COATS.has(g) ? SHIRT : lightenColor(cloth.secondary, 0.18);
        buf.setPixel(x, y, inner);
      } else if (y > 48) {
        buf.setPixel(x, y, Math.abs(dx) >= cut - 1 ? skin.shadow : skin.base);
      }
      // y ≤ 48: the already-painted neck shows through.
    }
  }
}

// --- SLIM (casual/tshirt/vneck/scoop/tank/polo/turtleneck/sweater) -----------
function paintSlim(buf: Px, g: string, cloth: Cloth, skin: SkinPalette, shoulderHW: number): void {
  // Henley placket — casual / polo / turtleneck / sweater. tshirt has none.
  if (g === 'casual' || g === 'polo' || g === 'turtleneck' || g === 'sweater') {
    buf.fillRect(CX, 48, 1, 12, cloth.shade);
  }
  switch (g) {
    case 'polo':
      // Collar flaps (walker: lighter collar) + two buttons on the placket.
      buf.setPixel(CX - 4, 43, cloth.accent); buf.setPixel(CX - 3, 44, cloth.accent);
      buf.setPixel(CX + 4, 43, cloth.accent); buf.setPixel(CX + 3, 44, cloth.accent);
      buf.setPixel(CX - 3, 43, cloth.lit); buf.setPixel(CX + 3, 43, cloth.lit);
      buf.setPixel(CX, 49, cloth.accent); buf.setPixel(CX, 52, cloth.accent);
      break;
    case 'vneck':
      buf.setPixel(CX - 6, 43, cloth.accent); buf.setPixel(CX + 6, 43, cloth.accent);
      break;
    case 'scoop':
      buf.fillRect(CX - 7, 44, 3, 1, cloth.accent); buf.fillRect(CX + 5, 44, 3, 1, cloth.accent);
      break;
    case 'tank': {
      // Strap-only top: carve the shoulder slope to skin, plant 2px straps.
      // (Painting skin blobs ON the cloth read as pads, not a tank.)
      for (let y = GTOP; y <= 47; y++) {
        const hw = Math.round(halfWidth(y, shoulderHW, shoulderHW, false));
        for (let dx = 8; dx <= hw; dx++) {
          const edge = dx >= hw - 1;
          buf.setPixel(CX - dx, y, edge ? skin.shadow : skin.base);
          buf.setPixel(CX + dx, y, edge ? skin.shadow : skin.base);
        }
      }
      buf.fillRect(CX - 7, 42, 2, 7, cloth.primary);
      buf.fillRect(CX + 6, 42, 2, 7, cloth.primary);
      break;
    }
    case 'turtleneck':
      buf.fillRect(CX - 6, 42, 13, 1, cloth.lit);
      break;
    case 'sweater':
      buf.fillRect(CX - 10, 62, 21, 1, cloth.shade);
      buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
      break;
    case 'sailor_stripes': {
      // Breton stripes: white ground, a band of the colorway every fourth row.
      for (let y = GTOP + 2; y <= BOTTOM; y++) {
        if ((y - GTOP) % 4 >= 2) buf.fillRect(CX - 30, y, 61, 1, SHIRT);
      }
      buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
      buf.fillRect(CX - 4, 44, 9, 1, cloth.shade);
      break;
    }
    case 'tshirt':
      buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
      buf.fillRect(CX - 4, 44, 9, 1, cloth.lit);
      break;
    default: // casual: crew rib (+ henley placket above)
      buf.fillRect(CX - 4, 43, 9, 1, cloth.secondary);
      break;
  }
}

// --- LAYERED (jacket/coat/hoodie/buttonup) -----------------------------------
function paintLayered(buf: Px, g: string, cloth: Cloth, skin: SkinPalette, shoulderHW: number): void {
  if (g === 'frock_coat' || g === 'governor_coat') {
    paintSeaCoat(buf, g, cloth, shoulderHW);
    return;
  }
  if (g === 'coat' || g === 'buttonup') {
    // Lapels on top of the fill (walker: two accent px at the collar).
    for (let i = 0; i < 6; i++) {
      buf.setPixel(CX - 7 + i, 43 + i, cloth.accent);
      buf.setPixel(CX + 7 - i, 43 + i, cloth.accent);
    }
    if (g === 'buttonup') {
      buf.setPixel(CX, 50, cloth.accent);
      buf.setPixel(CX, 53, cloth.accent);
      buf.setPixel(CX, 56, cloth.accent);
    }
    if (g === 'coat') {
      // Longer hem: heavier lower third, no buckle (hem covers the waist).
      buf.fillRect(CX - shoulderHW, 58, shoulderHW * 2 + 1, 5, cloth.primary);
      buf.fillRect(CX - shoulderHW, 58, 1, 5, cloth.shade);
      buf.fillRect(CX + shoulderHW, 58, 1, 5, cloth.shade);
      buf.fillRect(CX - 1, 49, 3, 12, cloth.shade);
      buf.fillRect(CX - shoulderHW, 62, shoulderHW * 2 + 1, 1, cloth.shade);
    }
  } else {
    // jacket / hoodie: centre zip (walker: 6px accent zip).
    buf.fillRect(CX, 44, 1, 16, cloth.shade);
    for (let y = 45; y <= 59; y += 2) buf.setPixel(CX, y, cloth.accent);
    buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
    if (g === 'hoodie') {
      // Hood sits on the collar, wrapping the neck base — not shoulder pads.
      buf.fillRect(CX - 12, 42, 7, 2, cloth.shade);
      buf.fillRect(CX + 6, 42, 7, 2, cloth.shade);
      buf.fillRect(CX - 13, 44, 6, 1, cloth.shade);
      buf.fillRect(CX + 8, 44, 6, 1, cloth.shade);
      buf.fillRect(CX - 2, 47, 1, 4, cloth.secondary);
      buf.fillRect(CX + 2, 47, 1, 4, cloth.secondary);
      buf.setPixel(CX - 2, 51, cloth.lit);
      buf.setPixel(CX + 2, 51, cloth.lit);
    }
  }
}

/** Frock coat (epaulettes, two rows of gold buttons) and governor's coat (sash, star). */
function paintSeaCoat(buf: Px, g: string, cloth: Cloth, shoulderHW: number): void {
  const gold = g === 'frock_coat' ? GOLD : cloth.accent;
  // The stock: a white cravat knotted at the throat.
  buf.fillRect(CX - 2, 42, 5, 3, SHIRT);
  buf.setPixel(CX, 45, SHIRT_SHADE);
  buf.fillRect(CX - 1, 46, 3, 2, SHIRT);
  // Lapels faced in the second colour, edged in gold.
  for (let i = 0; i < 7; i++) {
    buf.setPixel(CX - 8 + i, 43 + i, cloth.secondary);
    buf.setPixel(CX - 9 + i, 43 + i, cloth.secondary);
    buf.setPixel(CX + 8 - i, 43 + i, cloth.secondary);
    buf.setPixel(CX + 9 - i, 43 + i, cloth.secondary);
    buf.setPixel(CX - 7 + i, 43 + i, gold);
    buf.setPixel(CX + 7 - i, 43 + i, gold);
  }
  // Long skirts: the front edges meet low, a dark line where they part.
  buf.fillRect(CX, 50, 1, 13, cloth.shade);
  if (g === 'frock_coat') {
    // Epaulettes: a gold board on each shoulder with a fringe under it.
    buf.fillRect(CX - shoulderHW + 1, 45, 7, 2, GOLD);
    buf.fillRect(CX + shoulderHW - 7, 45, 7, 2, GOLD);
    buf.fillRect(CX - shoulderHW + 2, 45, 5, 1, lightenColor(GOLD, 0.25));
    buf.fillRect(CX + shoulderHW - 6, 45, 5, 1, lightenColor(GOLD, 0.25));
    for (let i = 0; i < 7; i += 2) {
      buf.fillRect(CX - shoulderHW + 1 + i, 47, 1, 2, darkenColor(GOLD, 0.2));
      buf.fillRect(CX + shoulderHW - 7 + i, 47, 1, 2, darkenColor(GOLD, 0.2));
    }
    // Two rows of gold buttons down the front.
    for (let y = 51; y <= 60; y += 3) {
      buf.setPixel(CX - 4, y, GOLD);
      buf.setPixel(CX + 4, y, GOLD);
    }
    // Cuff of the sleeve at the bottom edge.
    buf.fillRect(CX - shoulderHW - 1, 61, 6, 2, GOLD);
    buf.fillRect(CX + shoulderHW - 4, 61, 6, 2, GOLD);
  } else {
    // Governor: a broad sash from the right shoulder to the left hip, and a star.
    const sash = cloth.accent;
    for (let i = 0; i < 17; i++) {
      const x = CX + 13 - i;
      const y = 45 + i;
      buf.setPixel(x, y, sash);
      buf.setPixel(x - 1, y, sash);
      buf.setPixel(x - 2, y, sash);
      buf.setPixel(x - 3, y, darkenColor(sash, 0.25));
    }
    buf.fillRect(CX - 10, 50, 3, 1, '#f0e0a0');
    buf.fillRect(CX - 9, 49, 1, 3, '#f0e0a0');
    buf.setPixel(CX - 9, 50, GOLD);
    // Gold frogging: short bars across the chest.
    for (let y = 52; y <= 58; y += 3) buf.fillRect(CX - 6, y, 3, 1, GOLD);
  }
}

// --- SUIT (jumpsuit/flightsuit/uniform/overalls/labcoat) ----------------------
function paintSuit(buf: Px, g: string, cloth: Cloth, skin: SkinPalette, shoulderHW: number): void {
  switch (g) {
    case 'overalls': {
      // Shirt peeks only at the shoulder tips (walker: one lighter shirt row).
      const shirt = lightenColor(cloth.secondary, 0.25);
      buf.fillRect(CX - shoulderHW, 42, shoulderHW - 7, 6, shirt);
      buf.fillRect(CX + 8, 42, shoulderHW - 7, 6, shirt);
      buf.fillRect(CX - 8, 48, 17, 15, cloth.primary);
      buf.fillRect(CX - 8, 48, 17, 1, cloth.lit);
      buf.fillRect(CX - 7, 43, 2, 6, cloth.primary);
      buf.fillRect(CX + 6, 43, 2, 6, cloth.primary);
      buf.setPixel(CX - 6, 49, cloth.accent);
      buf.setPixel(CX + 6, 49, cloth.accent);
      buf.fillRect(CX - 4, 53, 9, 4, cloth.shade);
      break;
    }
    case 'labcoat': {
      buf.fillRect(CX, 44, 1, 17, LAB_OPEN);
      for (let i = 0; i < 5; i++) {
        buf.setPixel(CX - 6 + i, 43 + i, cloth.secondary);
        buf.setPixel(CX + 6 - i, 43 + i, cloth.secondary);
      }
      buf.fillRect(CX + 4, 53, 5, 4, cloth.secondary);
      buf.setPixel(CX + 5, 51, '#3050a0');
      break;
    }
    case 'uniform': {
      buf.fillRect(CX - shoulderHW + 1, 46, 6, 2, cloth.accent);
      buf.fillRect(CX + shoulderHW - 6, 46, 6, 2, cloth.accent);
      buf.fillRect(CX, 44, 1, 16, cloth.shade);
      for (let y = 48; y <= 57; y += 3) {
        buf.setPixel(CX - 3, y, cloth.accent);
        buf.setPixel(CX + 3, y, cloth.accent);
      }
      buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
      buf.fillRect(CX + 5, 49, 3, 1, cloth.accent);
      break;
    }
    case 'hazmat': {
      buf.fillRect(CX - 8, 41, 17, 3, cloth.shade);
      buf.fillRect(CX - 7, 42, 15, 1, cloth.lit);
      buf.fillRect(CX - shoulderHW + 2, 50, shoulderHW * 2 - 3, 3, cloth.accent);
      buf.fillRect(CX - 6, 54, 13, 1, cloth.shade);
      break;
    }
    case 'racer': {
      for (let i = 0; i < 12; i++) {
        buf.setPixel(CX - 4 + Math.floor(i / 3), 45 + i, cloth.accent);
        buf.setPixel(CX - 3 + Math.floor(i / 3), 45 + i, cloth.lit);
      }
      buf.fillRect(CX - shoulderHW + 1, 47, 5, 2, cloth.accent);
      buf.fillRect(CX + shoulderHW - 5, 47, 5, 2, cloth.accent);
      break;
    }
    case 'vacsuit': {
      buf.fillRect(CX - 9, 41, 19, 3, cloth.shade);
      buf.fillRect(CX - 8, 42, 17, 1, cloth.lit);
      buf.fillRect(CX - 5, 50, 11, 8, cloth.shade);
      buf.fillRect(CX - 4, 51, 9, 6, cloth.secondary);
      buf.setPixel(CX - 2, 53, cloth.accent);
      buf.setPixel(CX + 2, 53, cloth.accent);
      buf.setPixel(CX, 55, cloth.lit);
      break;
    }
    default: { // jumpsuit / flightsuit
      buf.fillRect(CX, 44, 1, 16, darkenColor(cloth.primary, 0.28));
      buf.setPixel(CX, 47, cloth.accent);
      buf.fillRect(CX - 5, 43, 11, 1, cloth.secondary);
      if (g === 'flightsuit') {
        buf.fillRect(CX - shoulderHW + 2, 47, 4, 3, cloth.accent);
        buf.fillRect(CX + 3, 52, 5, 3, cloth.shade);
        buf.fillRect(CX - 8, 52, 5, 3, cloth.shade);
      }
      break;
    }
  }
}

// --- BULK (armor/vest) -------------------------------------------------------
function paintBulk(buf: Px, g: string, cloth: Cloth, shoulderHW: number): void {
  // Plate bands (walker: two darkened rows across the torso).
  buf.fillRect(CX - shoulderHW + 1, 51, shoulderHW * 2 - 1, 1, cloth.shade);
  buf.fillRect(CX - shoulderHW + 1, 55, shoulderHW * 2 - 1, 1, cloth.shade);
  if (g === 'corsair_vest') {
    // A loose white shirt with full sleeves, open at the chest, under a short
    // dark vest edged in the accent colour, and a wide sash at the waist.
    buf.fillRect(CX - shoulderHW, 42, shoulderHW - 6, 22, SHIRT);
    buf.fillRect(CX + 7, 42, shoulderHW - 6, 22, SHIRT);
    for (let y = 46; y <= 62; y += 4) {
      buf.fillRect(CX - shoulderHW + 2, y, 3, 1, SHIRT_SHADE);
      buf.fillRect(CX + shoulderHW - 4, y, 3, 1, SHIRT_SHADE);
    }
    for (let y = 44; y <= 63; y++) {
      const open = y <= 50 ? Math.max(1, 7 - (y - 44)) : 1;
      const w = 7 + Math.floor((y - 44) * 0.25);
      for (let dx = -open; dx <= open; dx++) if (Math.abs(dx) >= neckCut(y, 'vee') && y < 58) buf.setPixel(CX + dx, y, SHIRT);
      buf.fillRect(CX - open - w, y, w, 1, cloth.primary);
      buf.fillRect(CX + open + 1, y, w, 1, cloth.primary);
      buf.setPixel(CX - open - 1, y, cloth.accent);
      buf.setPixel(CX + open + 1, y, cloth.accent);
    }
    buf.fillRect(CX - 13, 58, 27, 3, cloth.accent);
    buf.fillRect(CX - 13, 60, 27, 1, darkenColor(cloth.accent, 0.3));
    buf.fillRect(CX + 6, 61, 3, 2, darkenColor(cloth.accent, 0.15));
    return;
  }
  if (g === 'armor') {
    buf.fillRect(CX - shoulderHW, 43, 8, 6, cloth.lit);
    buf.fillRect(CX + shoulderHW - 7, 43, 8, 6, cloth.lit);
    buf.fillRect(CX - shoulderHW, 49, 8, 1, cloth.accent);
    buf.fillRect(CX + shoulderHW - 7, 49, 8, 1, cloth.accent);
    buf.fillRect(CX - 1, 48, 3, 13, cloth.lit);
    buf.setPixel(CX - 9, 49, cloth.accent);
    buf.setPixel(CX + 9, 49, cloth.accent);
  } else {
    // Vest: shirt peeks at the shoulder tips (not a full-width jersey stripe).
    const shirt = lightenColor(cloth.secondary, 0.28);
    buf.fillRect(CX - shoulderHW, 42, shoulderHW - 7, 7, shirt);
    buf.fillRect(CX + 8, 42, shoulderHW - 7, 7, shirt);
    for (let y = 48; y <= BOTTOM; y++) {
      const w = 7 + Math.floor((y - 48) * 0.7);
      buf.fillRect(CX - w, y, w * 2 + 1, 1, darkenColor(cloth.primary, 0.12));
    }
    for (let i = 0; i < 6; i++) {
      buf.setPixel(CX - 1, 48 + i, lightenColor(cloth.secondary, 0.28));
      buf.setPixel(CX + 1, 48 + i, lightenColor(cloth.secondary, 0.28));
    }
    buf.setPixel(CX - 4, 52, cloth.accent);
    buf.setPixel(CX - 4, 56, cloth.accent);
  }
}

// --- DRAPE (robe/poncho/apron) -----------------------------------------------
function paintDrape(buf: Px, g: string, cloth: Cloth, skin: SkinPalette): void {
  switch (g) {
    case 'apron': {
      buf.fillRect(CX - 9, 47, 19, 16, cloth.secondary);
      buf.fillRect(CX - 7, 46, 15, 17, lightenColor(cloth.primary, 0.05));
      buf.fillRect(CX - 7, 46, 15, 1, cloth.lit);
      // Neck strap — sides of the throat, not over it.
      buf.fillRect(CX - 4, 42, 2, 5, cloth.primary);
      buf.fillRect(CX + 3, 42, 2, 5, cloth.primary);
      buf.fillRect(CX - 8, 57, 17, 1, cloth.shade);
      buf.fillRect(CX - 4, 51, 9, 4, darkenColor(cloth.primary, 0.1));
      break;
    }
    case 'poncho': {
      buf.fillRect(CX - 2, 42, 5, 2, skin.shadow);
      for (let i = 0; i < 11; i++) buf.setPixel(CX - 11 + i, 49 + i, cloth.shade);
      for (let x = CX - 20; x <= CX + 20; x += 3) buf.setPixel(x, BOTTOM, cloth.accent);
      break;
    }
    default: { // robe
      buf.fillRect(CX, 45, 1, 18, darkenColor(cloth.primary, 0.3));
      for (let i = 0; i < 8; i++) {
        buf.setPixel(CX - 8 + i, 43 + i, cloth.accent);
        buf.setPixel(CX + 8 - i, 43 + i, cloth.accent);
      }
      buf.fillRect(CX - 14, 56, 4, 1, cloth.shade);
      buf.fillRect(CX + 11, 56, 4, 1, cloth.shade);
      break;
    }
  }
}
