/**
 * Backdrops for the places and ships of the shared list (src/universe/universe.mjs): the inside of each of the four
 * cockpit ships and of the space car, the two planets from the ground, Freeport's hangar bay and its concourse.
 *
 * They are opt-in: no job and no civilian rolls one, so every seed keeps the backdrop it had. Pass the name as
 * backgroundType, or ask sceneFor({ cockpit, place }) for it.
 *
 * Same rules as scenes.ts: 64x64, a pure function of (buffer, seed), detail in the top band and the side margins.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { COCKPITS, COCKPIT_PAINT, type ShipCockpitId } from '../../universe/universe.mjs';
import { hash2, hex, fill, stars, vignette } from './scenes';

const S = 64;

const rgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** A colour between two, t from 0 (a) to 1 (b). */
function mix(a: string, b: string, t: number): string {
  const p = rgb(a), q = rgb(b);
  return hex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t);
}
/** A colour along a ramp of colours, t from 0 to 1. */
function along(ramp: readonly string[], t: number): string {
  const f = Math.max(0, Math.min(0.9999, t)) * (ramp.length - 1), i = Math.floor(f);
  return mix(ramp[i]!, ramp[i + 1]!, f - i);
}
/** The 4x4 ordered dither threshold of a pixel, 0 to 1. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)]! + 0.5) / 16;
/** Soft noise, 0 to 1: hash2 at the corners of cells `size` pixels wide, eased between them. */
function cloud(x: number, y: number, size: number, seed: number): number {
  const fx = x / size, fy = y / size, ix = Math.floor(fx), iy = Math.floor(fy);
  const tx = (fx - ix) * (fx - ix) * (3 - 2 * (fx - ix)), ty = (fy - iy) * (fy - iy) * (3 - 2 * (fy - iy));
  const top = hash2(ix, iy, seed) * (1 - tx) + hash2(ix + 1, iy, seed) * tx, low = hash2(ix, iy + 1, seed) * (1 - tx) + hash2(ix + 1, iy + 1, seed) * tx;
  return top * (1 - ty) + low * ty;
}

// ---------------------------------------------------------------------------
// The four cockpits
// ---------------------------------------------------------------------------

/**
 * A cockpit's trim, as cockpit-gen paints that ship from the inside. hull, frame, steel: ramps from dark to light.
 * face: the face of an instrument. ink: what her lit instruments glow in (the list's colour for her). bolt: the colour
 * of the fastenings along the frame.
 */
interface Trim { hull: string[]; frame: string[]; steel: string[]; face: string; ink: string; bolt: string }

/** The cabin, frame and steel ramps and the dial face of a cockpit, from the shared list (as cockpit-gen paints her). */
const paintOf = (id: ShipCockpitId) => { const p = COCKPIT_PAINT[id]; return { hull: p.hull, frame: p.frame, steel: p.steel, face: p.face }; };

const TRIMS: Record<ShipCockpitId, Trim> = {
  // civilian: copper frames on a brown hull, amber instruments
  cockpit1: {
    ...paintOf('cockpit1'), ink: COCKPITS.cockpit1.ink, bolt: '#47221a',
  },
  // utility: blue steel frames, riveted, on a navy hull, green instruments
  cockpit6: {
    ...paintOf('cockpit6'), ink: COCKPITS.cockpit6.ink, bolt: '#1e2638',
  },
  // military: sand frames, bolted, on a black hull, red instruments
  cockpit4: {
    ...paintOf('cockpit4'), ink: COCKPITS.cockpit4.ink, bolt: '#2a201c',
  },
  // luxury: silver frames with gold fastenings on a midnight hull, cream dials
  cockpit5: {
    ...paintOf('cockpit5'), ink: COCKPITS.cockpit5.ink, bolt: '#d4ac48',
  },
};

/** The row the console's sill starts at: glass above, instruments on and below it. */
const SILL = 38;

/** Space seen through the glass: stars over a violet drift. */
function space(buf: PixelBuffer, seed: number): void {
  fill(buf, '#07081a');
  for (let y = 0; y < SILL; y++) {
    for (let x = 0; x < S; x++) {
      const n = cloud(x, y, 17, seed + 5) * 0.65 + cloud(x, y, 6, seed + 11) * 0.35;
      if (n < 0.42) continue;
      const t = Math.min(1, (n - 0.42) / 0.4);
      buf.setPixel(x, y, hex(70 + t * 110, 28 + t * 50, 104 + t * 70), t * 0.62);
    }
  }
  stars(buf, seed + 2, 44, 195);
}

/** A rounded box test: inside the box x0..x1, y0..y1 with its corners cut by r. */
function box(x: number, y: number, x0: number, y0: number, x1: number, y1: number, r: number): boolean {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const dx = Math.max(x0 + r - x, x - (x1 - r), 0), dy = Math.max(y0 + r - y, y - (y1 - r), 0);
  return dx * dx + dy * dy <= r * r + 0.5;
}

/** How far a point is from the line from a to b. */
function fromLine(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(x - ax - vx * t, y - ay - vy * t);
}

/** The cut of each cockpit's glass above the sill: true where a pane is. Each is mirrored about the middle but the raked one. */
const GLASS: Record<ShipCockpitId, (x: number, y: number) => boolean> = {
  // bubble: one wide pane with its corners cut, smaller rounded panes packed round it
  cockpit1: (x, y) => {
    const ax = Math.abs(x - 31.5), ay = Math.abs(y - 21);
    if (ax <= 20.5 && ay <= 18 && ax + ay <= 30) return true;
    const mx = x < 32 ? x : 63 - x;
    if (box(mx, y, -4, 11, 5, 19, 2) || box(mx, y, -4, 24, 5, 33, 2)) return true;
    return mx + y <= 9 && mx >= 0 && y >= 1 && mx <= 7 && y <= 7;
  },
  // bomber: a hoop of six sides about the nose, frames fanning out from it to the hull
  cockpit6: (x, y) => {
    const mx = x < 32 ? x : 63 - x, ay = Math.abs(y - 21);
    const reach = 24.5 - ay * 0.62; // the hoop's half width at this row
    if (31.5 - mx <= reach) return ay <= 17;
    if (31.5 - mx <= reach + 3.2 && ay <= 20.2) return false; // the hoop itself
    for (const [ax, ay2, bx, by] of [[7, 21, -2, 21], [12, 11, -2, 3], [12, 31, -2, 39], [19, 3, 14, -3], [31.5, 3, 31.5, -3]] as const) {
      if (fromLine(mx, y, ax, ay2, bx, by) < 1.3) return false;
    }
    return true;
  },
  // bands: a long low pane with rounded ends, a slit above it
  cockpit4: (x, y) => box(x, y, 2, 11, 61, 44, 6) || box(x, y, 4, 2, 59, 5, 2),
  // raked: tall panes side by side, every post leaning the same way
  cockpit5: (x, y) => {
    const u = x - (19 - y) * 0.27;
    return box(u, y, -9, 4, 6, 44, 2) || box(u, y, 11, 4, 52, 44, 3) || box(u, y, 57, 4, 72, 44, 2);
  },
};

/**
 * A cockpit from the pilot's seat, looking back at the sitter: space through the glass, the frames round each pane
 * (three pixels: a lit edge, a crown with its fastenings, a shaded edge; light from the upper left), the hull between
 * them, and a console sill with two screens and a row of lamps in the ship's own instrument colour.
 */
function paintCanopy(buf: PixelBuffer, seed: number, id: ShipCockpitId): void {
  const t = TRIMS[id], glass = GLASS[id];
  space(buf, seed);
  const pane = new Uint8Array(S * SILL);
  for (let y = 0; y < SILL; y++) for (let x = 0; x < S; x++) pane[y * S + x] = glass(x, y) ? 1 : 0;
  const isPane = (x: number, y: number) => x >= 0 && x < S && y >= 0 && y < SILL && pane[y * S + x] === 1;

  for (let y = 0; y < SILL; y++) {
    for (let x = 0; x < S; x++) {
      if (isPane(x, y)) {
        // a sheen across the glass, upper left
        const band = x + y;
        if ((band === 14 || band === 15 || band === 19) && y < 16) buf.setPixel(x, y, '#c8d8ff', 0.1);
        continue;
      }
      // the nearest glass, and which way it lies
      let d = 9, sx = 0, sy = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (!isPane(x + dx, y + dy)) continue;
          const r = Math.max(Math.abs(dx), Math.abs(dy));
          if (r < d) { d = r; sx = dx; sy = dy; } else if (r === d) { sx += dx; sy += dy; }
        }
      }
      if (d > 3) {
        // hull: darker away from the light, a seam now and then
        buf.setPixel(x, y, y % 9 === 8 ? t.hull[1]! : along(t.hull, 0.5 - (x + y * 1.4) / 300));
        continue;
      }
      // an edge facing up or left is lit; the inner edge faces the glass, the outer edge faces away from it
      const facing = d === 1 ? -(sx + sy) : d === 3 ? sx + sy : 0;
      let c = d === 2 ? t.frame[4]! : facing > 0 ? t.frame[5]! : facing < 0 ? t.frame[2]! : t.frame[3]!;
      if (d === 2 && (Math.abs(sy) >= Math.abs(sx) ? x % 4 === 1 : y % 4 === 1)) c = t.bolt;
      buf.setPixel(x, y, c);
    }
  }

  // the console: a sill, a darker apron under it
  for (let y = SILL; y < S; y++) buf.fillRect(0, y, S, 1, along(t.hull, y < SILL + 6 ? 0.62 - (y - SILL) * 0.03 : 0.4 - (y - SILL) / 90));
  buf.fillRect(0, SILL, S, 1, t.frame[5]!);
  buf.fillRect(0, SILL + 1, S, 1, t.frame[3]!);
  buf.fillRect(0, SILL + 6, S, 1, t.hull[0]!);

  // two screens standing on the sill, in the corners
  const cream = id === 'cockpit5';
  const lit = cream ? '#1a1410' : t.ink, dim = cream ? '#8a7c5c' : mix(t.face, t.ink, 0.38);
  for (const left of [true, false]) {
    const x0 = left ? 1 : 52;
    buf.fillRect(x0, 26, 11, 12, t.steel[1]!);
    buf.fillRect(x0, 26, 11, 1, t.steel[5]!);
    buf.fillRect(x0, 27, 1, 11, t.steel[4]!);
    buf.fillRect(x0 + 10, 27, 1, 11, t.steel[2]!);
    buf.fillRect(x0 + 1, 27, 9, 8, t.face);
    if (left) {
      // the target screen: a contact drawn in lines, a row of figures under it
      for (const [px, py] of [[4, 28], [3, 29], [5, 29], [3, 30], [6, 30], [2, 31], [7, 31], [2, 32], [3, 32], [4, 32], [5, 32], [6, 32], [7, 32]] as const) buf.setPixel(x0 + px, py, lit);
      buf.fillRect(x0 + 2, 34, 3, 1, dim);
      buf.fillRect(x0 + 6, 34, 2, 1, dim);
    } else {
      // the systems screen: a bar a system, some of them down
      for (let row = 0; row < 4; row++) {
        const len = 2 + Math.floor(hash2(row, 21, seed) * 5);
        buf.fillRect(x0 + 2, 28 + row * 2, 1, 1, dim);
        buf.fillRect(x0 + 4, 28 + row * 2, len, 1, row === 3 && hash2(9, 21, seed) > 0.6 ? (cream ? '#b02010' : '#ff4a3a') : lit);
      }
    }
    if (!cream) buf.fillRect(x0 + 1, 27, 9, 8, t.ink, 0.1); // the phosphor's own glow on the face
    for (let i = 0; i < 4; i++) buf.setPixel(x0 + 2 + i * 2, 36, t.steel[5]!);
  }

  // lamps along the sill, most of them in the ship's ink
  for (let i = 0; i < 10; i++) {
    const x = 2 + i * 6 + (i > 4 ? 3 : 0), r = hash2(i, 31, seed);
    buf.fillRect(x, SILL + 3, 3, 2, t.hull[0]!);
    buf.fillRect(x, SILL + 3, 2, 1, r > 0.86 ? '#ff4a3a' : r > 0.2 ? t.ink : mix(t.hull[2]!, t.ink, 0.3));
  }
  // what each trim alone carries
  if (id === 'cockpit4') {
    for (let x = 0; x < S; x++) for (let y = SILL + 7; y < SILL + 9; y++) buf.setPixel(x, y, (x + y) % 6 < 3 ? '#e89a20' : '#0b090a');
  } else if (id === 'cockpit5') {
    buf.fillRect(0, SILL, S, 1, t.steel[5]!);
    buf.fillRect(0, SILL + 7, S, 1, t.steel[4]!);
  } else if (id === 'cockpit6') {
    for (let x = 1; x < S; x += 4) buf.setPixel(x, SILL + 1, t.frame[1]!);
  } else {
    buf.fillRect(0, SILL + 7, S, 1, t.frame[2]!);
  }
  vignette(buf, 0.24);
}

/** The PC-17's cockpit: copper frames about a bubble of rounded panes, amber instruments. */
export function paintCockpit1(buf: PixelBuffer, seed: number): void { paintCanopy(buf, seed, 'cockpit1'); }
/** The DE-32's cockpit: blue steel frames fanning from the nose, green instruments. */
export function paintCockpit6(buf: PixelBuffer, seed: number): void { paintCanopy(buf, seed, 'cockpit6'); }
/** The FF-37's cockpit: one long band of glass in sand frames, red instruments. */
export function paintCockpit4(buf: PixelBuffer, seed: number): void { paintCanopy(buf, seed, 'cockpit4'); }
// ---------------------------------------------------------------------------
// The space car
// ---------------------------------------------------------------------------

/** The ivory of the car's wheel, visors and dial faces, dark to light (cockpit-gen's car.cjs paints the same). */
const IVORY = ['#2c251c', '#54493a', '#86775e', '#b2a284', '#d2c4a4', '#e8dec4', '#f8f2e2'] as const;
/** The car's cherry red, for the needles. */
const CHERRY = '#c02428';

/**
 * The HC-5 from the driver's seat, looking back at the sitter: one wide windshield in a chrome frame, curving round
 * at its ends; ivory sun visors and the mirror along the roof; a seafoam dash with chrome strips; the rim of the
 * ivory wheel in the lower left and two chrome-ringed dials in the lower right. Her paint is the list's.
 */
export function paintCar(buf: PixelBuffer, seed: number): void {
  const p = COCKPIT_PAINT.car, sea = p.hull, chrome = p.frame, steel = p.steel;
  space(buf, seed);
  // the windshield: wide, its top corners rounded off, its ends bowed outward like a wrap-round screen
  const pane = (x: number, y: number) => { const bow = Math.round(Math.abs(y - 24) / 9); return box(x, y, 4 + bow, 9, 59 - bow, SILL - 1, 7); };
  for (let y = 0; y < SILL; y++) {
    for (let x = 0; x < S; x++) {
      if (pane(x, y)) { if ((x + y === 30 || x + y === 32) && y < 22) buf.setPixel(x, y, '#d8f0ff', 0.12); continue; }
      let d = 9;
      for (let dy = -2; dy <= 2 && d > 1; dy++) for (let dx = -2; dx <= 2; dx++) if (pane(x + dx, y + dy)) d = Math.min(d, Math.max(Math.abs(dx), Math.abs(dy)));
      if (d === 1) buf.setPixel(x, y, x < 32 && y < 30 ? chrome[5]! : chrome[3]!); // the chrome bead round the glass, lit from the upper left
      else if (d === 2) buf.setPixel(x, y, chrome[1]!);
      else buf.setPixel(x, y, y < 9 ? along(sea, 0.05 + y * 0.012) : along(sea, 0.22 + Math.abs(x - 31.5) / 180)); // the headliner, then the pillars
    }
  }
  // the sun visors, ivory, hinged at the roof on either side
  for (const x0 of [6, 40]) {
    for (let y = 1; y < 8; y++) for (let x = x0; x < x0 + 18; x++) {
      if (!box(x, y, x0, 1, x0 + 17, 7, 2)) continue;
      buf.setPixel(x, y, y === 1 ? IVORY[6]! : y === 7 ? IVORY[2]! : (x + y) % 7 === 0 ? IVORY[4]! : IVORY[5]!);
    }
    buf.fillRect(x0 + 2, 2, 14, 1, IVORY[4]!); // the stitching
  }
  // the mirror on its stalk, in the middle of the roof
  buf.fillRect(31, 0, 2, 4, chrome[3]!);
  for (let y = 4; y < 9; y++) for (let x = 26; x < 38; x++) if (box(x, y, 26, 4, 37, 8, 2)) buf.setPixel(x, y, y === 4 || x === 26 ? chrome[5]! : y === 8 || x === 37 ? chrome[1]! : '#0c1a26');
  buf.fillRect(28, 5, 3, 1, '#5a7890'); // the sky behind her, caught in the glass

  // the dash: seafoam under a chrome strip, a second strip lower down
  for (let y = SILL; y < S; y++) buf.fillRect(0, y, S, 1, along(sea, y < SILL + 5 ? 0.72 - (y - SILL) * 0.05 : 0.42 - (y - SILL) / 70));
  buf.fillRect(0, SILL, S, 1, chrome[5]!);
  buf.fillRect(0, SILL + 1, S, 1, chrome[3]!);
  buf.fillRect(0, SILL + 9, S, 1, chrome[4]!);
  buf.fillRect(0, SILL + 10, S, 1, chrome[1]!);
  // two dials, lower right: chrome rings, ivory faces, cherry needles
  for (const [cx, cy, a] of [[49, 54, 0.4 + hash2(1, 41, seed) * 1.4], [58.5, 54, 0.9 + hash2(2, 41, seed) * 1.2]] as const) {
    for (let y = cy - 5; y <= cy + 5; y++) for (let x = Math.floor(cx - 5); x <= cx + 5; x++) {
      const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (r > 4.9) continue;
      buf.setPixel(x, y, r > 3.9 ? (x + y < cx + cy ? chrome[5]! : chrome[2]!) : r > 3.2 ? steel[1]! : IVORY[5]!);
    }
    for (let i = 0; i < 4; i++) buf.setPixel(Math.round(cx - 0.5 - Math.cos(a) * i * 0.85), Math.round(cy - 0.5 - Math.sin(a) * i * 0.85), CHERRY);
  }
  // the wheel's ivory rim, lower left, and a spoke going off toward its hub
  for (let y = SILL + 2; y < S; y++) for (let x = 0; x < 30; x++) {
    const r = Math.hypot(x + 0.5 - 6, y + 0.5 - 74);
    if (r >= 23 && r < 26.2) buf.setPixel(x, y, r < 23.8 ? IVORY[2]! : r > 25.4 ? IVORY[3]! : y < 56 ? IVORY[6]! : IVORY[5]!);
  }
  for (let i = 0; i < 9; i++) { buf.setPixel(18 - i, 54 + i, chrome[4]!); buf.setPixel(19 - i, 54 + i, chrome[2]!); }
  vignette(buf, 0.22);
}

/** The PG-27's cockpit: tall raked panes in silver and gold, cream dials. */
export function paintCockpit5(buf: PixelBuffer, seed: number): void { paintCanopy(buf, seed, 'cockpit5'); }

// ---------------------------------------------------------------------------
// The two planets, from the ground
// ---------------------------------------------------------------------------

/**
 * A rock standing on the ground row: columns from x0 to x1, each `height(x)` rows tall, in the colours of a face ramp.
 * layered: the colours lie in level beds (a mesa); otherwise they run down the face in streaks (ice).
 */
function crag(buf: PixelBuffer, x0: number, x1: number, ground: number, height: (x: number) => number, face: readonly string[], rim: string, shadow: string, layered: boolean): void {
  for (let x = x0; x <= x1; x++) {
    const h = Math.round(height(x));
    if (h <= 0) continue;
    const lit = height(x - 1) < h; // its left shoulder catches the light
    for (let i = 0; i < h; i++) {
      const y = ground - h + i;
      const strata = face[layered ? (Math.floor((ground - y) / 2) + (hash2(x >> 3, y >> 1, 77) > 0.8 ? 1 : 0)) % face.length : (x + (i >> 3)) % face.length]!;
      buf.setPixel(x, y, i === 0 ? rim : lit && i < h - 1 ? mix(strata, rim, 0.45) : height(x + 1) < h ? shadow : strata);
    }
  }
}

/** Dust: a desert world under a hard sun. Mesas, a mining camp's headframe and huts, dust on the wind. */
export function paintDust(buf: PixelBuffer, seed: number): void {
  const HORIZON = 36;
  // a hazed day sky: dusty blue overhead, the colour of the ground's dust at the horizon
  for (let y = 0; y < HORIZON; y++) {
    const t = y / HORIZON;
    for (let x = 0; x < S; x++) buf.setPixel(x, y, along(['#5f8a9c', '#86a7a8', '#c4bf9a', '#ecd9a8'], t + (bayer(x, y) - 0.5) * 0.09));
  }
  // the sun, high on the right, and its glare
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 2.3) buf.setPixel(52 + dx, 6 + dy, '#fffbe8');
      else if (r <= 9) buf.setPixel(52 + dx, 6 + dy, '#fff0c0', (1 - r / 9) * 0.5);
    }
  }
  // far mesas, washed out by the haze
  const far = (x: number) => 3 + Math.floor(hash2(Math.floor(x / 7), 3, seed) * 3) * 2;
  for (let x = 0; x < S; x++) { const h = far(x); buf.fillRect(x, HORIZON - h, 1, h, '#c9a777'); buf.setPixel(x, HORIZON - h, '#dcc08e'); }
  // the ground: sand to the camp, the hard pan nearer
  for (let y = HORIZON; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const n = hash2(x, y, seed + 7);
      buf.setPixel(x, y, y < HORIZON + 2 ? '#b8935e' : n > 0.9 ? '#b8935e' : n < 0.1 ? '#99754a' : y > 52 ? '#94714a' : '#a98450');
    }
  }
  for (const y of [41, 47, 55]) for (let x = 0; x < S; x++) if (hash2(x >> 2, y, seed) > 0.35) buf.setPixel(x, y + Math.round(Math.sin(x / 5 + y)), '#7f6a50', 0.7); // wheel tracks
  // a mesa on the left, in the rock's own reds
  const RED = ['#b47a50', '#a56c44', '#8f5a38', '#a56c44', '#7c4a2e', '#8f5a38', '#663a24'];
  const bump = hash2(1, 5, seed) > 0.5 ? 2 : 0;
  crag(buf, 0, 15, HORIZON + 1, (x) => (x < 0 ? 16 : x <= 5 ? 17 + bump : x <= 9 ? 13 : x <= 12 ? 8 : x <= 15 ? 3 : 0), RED, '#d09a6c', '#4a2a1a', true);
  // the camp on the right: a headframe over the shaft, its wheel, a lamp, a hut with a lit door, an ore heap
  const D = '#4f3122', L = '#84553a';
  for (let y = 12; y <= HORIZON; y++) {
    const w = (y - 12) * 0.22;
    buf.setPixel(Math.round(56 - w), y, D); buf.setPixel(Math.round(58 + w), y, L);
    if ((y - 12) % 6 === 5) for (let x = Math.round(56 - w); x <= Math.round(58 + w); x++) buf.setPixel(x, y, D);
  }
  for (let i = 0; i < 6; i++) { buf.setPixel(52 + i, 23 + i, D, 0.9); buf.setPixel(62 - i, 23 + i, L, 0.9); } // braces
  buf.fillRect(55, 10, 5, 2, D); buf.fillRect(56, 9, 3, 1, L); buf.setPixel(57, 10, '#d09a6c'); // the wheel housing
  for (let y = 12; y < 30; y += 2) buf.setPixel(57, y, '#2e1a10'); // the cable
  buf.setPixel(57, 8, hash2(2, 5, seed) > 0.3 ? '#ff5a30' : '#7c2a1a'); // its lamp
  buf.fillRect(47, 31, 7, 5, '#c9a777'); buf.fillRect(47, 30, 7, 1, '#f0d9a8'); buf.fillRect(47, 35, 7, 1, '#7a5c3c'); // a hut
  buf.fillRect(49, 32, 2, 4, '#2b1a12'); buf.setPixel(52, 32, '#5f8a9c');
  for (let i = 0; i < 4; i++) buf.fillRect(59 + i, HORIZON - 1 - (3 - Math.abs(i - 1)), 1, 4 - Math.abs(i - 1), i < 2 ? L : D); // ore
  // shadows thrown to the right, short: the sun is high
  buf.fillRect(54, HORIZON + 1, 6, 1, '#000000', 0.22); buf.fillRect(16, HORIZON + 1, 3, 1, '#000000', 0.2);
  // dust blown across, in streaks
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(hash2(i, 41, seed) * S), y = 8 + Math.floor(hash2(i, 42, seed) * 50);
    buf.fillRect(x, y, 3, 1, '#f0d9a8', 0.42);
  }
  vignette(buf, 0.2);
}

/** Frost: an ice world at polar dusk. Blue ice in spires, a station's lit dome and mast, snow falling. */
export function paintFrost(buf: PixelBuffer, seed: number): void {
  const HORIZON = 35;
  // polar dusk: deep blue overhead, a cold band of light along the horizon
  for (let y = 0; y < HORIZON; y++) {
    const t = y / HORIZON;
    for (let x = 0; x < S; x++) buf.setPixel(x, y, along(['#0a1a2c', '#0e2236', '#16304a', '#274a6c', '#467cab', '#8fbbd9'], t * t * 0.55 + t * 0.45 + (bayer(x, y) - 0.5) * 0.07));
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(hash2(i, 1, seed) * S), y = Math.floor(hash2(i, 2, seed) * 16);
    buf.setPixel(x, y, '#d6eefb', 0.5 + hash2(i, 3, seed) * 0.5);
  }
  // a far ice shelf
  for (let x = 0; x < S; x++) {
    const h = 2 + Math.floor(hash2(Math.floor(x / 6), 4, seed) * 3);
    buf.fillRect(x, HORIZON - h, 1, h, '#5892c2'); buf.setPixel(x, HORIZON - h, '#9fd0ee');
  }
  // snow underfoot, blue in this light, paler where it drifts
  for (let y = HORIZON; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const n = hash2(x, y, seed + 7), drift = Math.sin(x / 7 + y / 3) > 0.55;
      buf.setPixel(x, y, y === HORIZON ? '#dde6ee' : drift ? '#c4d2e0' : n > 0.93 ? '#dde6ee' : n < 0.08 ? '#8fa9c2' : '#aebfd2');
    }
  }
  for (let x = 0; x < S; x++) if (x % 3) { buf.setPixel(x, 46 + Math.round(x / 16), '#93a3b4', 0.6); buf.setPixel(x, 50 + Math.round(x / 12), '#93a3b4', 0.6); } // sled tracks
  // ice spires on the right, lit from the horizon's glow on their left
  const ICE = ['#9fd0ee', '#7fb9e0', '#6aa6d2', '#7fb9e0', '#5892c2', '#6aa6d2', '#467cab'];
  const lean = hash2(1, 6, seed) > 0.5 ? 1 : 0;
  crag(buf, 48, 63, HORIZON + 1, (x) => {
    const peaks: Array<[number, number]> = [[51, 9], [55 + lean, 21], [60, 14], [63, 17]];
    let h = 0;
    for (const [px, ph] of peaks) h = Math.max(h, ph - Math.abs(x - px) * 2.6);
    return x > 63 ? 12 : x < 48 ? 0 : h;
  }, ICE, '#d6eefb', '#2f5f8a', false);
  // the station on the left: a dome with lit ports, a mast with a beacon, a dish
  for (let y = 0; y < 8; y++) {
    const w = Math.round(Math.sqrt(64 - (7 - y) * (7 - y)));
    for (let x = 6 - w; x <= 6 + w; x++) buf.setPixel(x, HORIZON - 7 + y, x - 6 < -w * 0.4 ? '#b6d0e4' : x - 6 > w * 0.5 ? '#3f6f9c' : '#88abc8');
  }
  for (let x = 0; x <= 13; x++) buf.setPixel(x, HORIZON + 1, '#345f88');
  for (const x of [2, 6, 10]) { buf.fillRect(x, HORIZON - 3, 2, 2, '#ffd890'); buf.fillRect(x - 1, HORIZON - 4, 4, 4, '#ffd890', 0.16); }
  buf.fillRect(1, HORIZON + 2, 12, 2, '#ffd890', 0.14); // their light on the snow
  for (let y = 10; y < HORIZON - 7; y++) buf.setPixel(11, y, y % 5 === 0 ? '#b6d0e4' : '#4c80ae'); // the mast
  buf.fillRect(9, 16, 5, 1, '#4c80ae');
  buf.setPixel(11, 9, hash2(2, 6, seed) > 0.3 ? '#ff5a30' : '#8a3020');
  buf.fillRect(10, 8, 3, 3, '#ff5a30', 0.18);
  buf.fillRect(2, 22, 4, 1, '#b6d0e4'); buf.fillRect(1, 21, 1, 1, '#b6d0e4'); buf.fillRect(6, 21, 1, 1, '#b6d0e4'); buf.fillRect(4, 23, 1, 5, '#4c80ae'); // the dish
  // snow coming down
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(hash2(i, 51, seed) * S), y = Math.floor(hash2(i, 52, seed) * 56);
    buf.setPixel(x, y, '#ffffff', 0.55 + hash2(i, 53, seed) * 0.4);
  }
  vignette(buf, 0.26);
}

// ---------------------------------------------------------------------------
// Freeport: the hangar bay and the concourse
// ---------------------------------------------------------------------------

/** The hangar's own neutral steel, dark to light: the ramp cockpit-gen's dock is painted in. */
const DECK = ['#05060a', '#0b0d13', '#12151d', '#1a1e28', '#242a36', '#313847', '#454e60'];

/**
 * Freeport's Hangar Bay, the dock every ship is boarded from: plated wall, girders with warning lamps, warm ceiling
 * lamps and the pools of light under them, a hazard stripe along the deck's edge, a hull parked on her legs far off.
 */
export function paintHangarBay(buf: PixelBuffer, seed: number): void {
  const FLOOR = 40;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const t = y < FLOOR ? 0.3 + y / 110 - Math.abs(x - 32) / 230 : 0.62 - (y - FLOOR) / 34;
      buf.setPixel(x, y, along(y < FLOOR ? DECK.slice(1, 5) : DECK.slice(0, 5), t + (bayer(x, y) - 0.5) * 0.12));
    }
  }
  for (const y of [12, 25]) { buf.fillRect(0, y, S, 1, DECK[0]!); buf.fillRect(0, y + 1, S, 1, DECK[4]!); } // wall plate seams
  for (let i = 0; i < 26; i++) buf.setPixel(Math.floor(hash2(i, 62, seed) * S), 5 + Math.floor(hash2(i, 63, seed) * 34), DECK[hash2(i, 64, seed) < 0.5 ? 1 : 3]!); // wear on the plates
  // ceiling lamps and the wedge of warm light under each
  const LAMPS = [10, 32, 54];
  for (const lx of LAMPS) {
    for (let y = 4; y < FLOOR; y++) {
      const w = 3 + (y - 4) * 0.34;
      for (let x = Math.floor(lx - w); x <= lx + w; x++) {
        const e = Math.abs(x - lx) / w, a = 0.62 * (1 - (y - 4) / (FLOOR + 14)) * (1 - e * e * e);
        buf.setPixel(x, y, '#d8b060', a * 0.16);
        if (a > bayer(x, y) * 0.9) buf.setPixel(x, y, y < 16 ? '#ffe9b0' : '#d8b060', 0.06 + a * 0.22);
      }
    }
    buf.fillRect(lx - 4, 1, 9, 1, DECK[0]!); buf.fillRect(lx - 4, 2, 9, 1, '#fff0c8'); buf.fillRect(lx - 3, 3, 7, 1, '#e6c88c'); buf.fillRect(lx - 4, 4, 9, 1, DECK[0]!);
  }
  // girders, lit on the left, riveted, a warning lamp on the outer pair
  for (const gx of [2, 20, 42, 60]) {
    for (let y = 0; y < FLOOR; y++) {
      buf.setPixel(gx - 1, y, DECK[0]!); buf.setPixel(gx, y, DECK[6]!); buf.setPixel(gx + 1, y, DECK[4]!); buf.setPixel(gx + 2, y, DECK[0]!);
      if (y % 6 === 3) buf.setPixel(gx + 1, y, DECK[2]!);
    }
  }
  for (const [gx, n] of [[2, 0], [60, 1]] as const) {
    const on = hash2(n, 61, seed) > 0.35;
    buf.fillRect(gx - 1, 18, 4, 3, DECK[0]!);
    buf.fillRect(gx, 19, 2, 1, on ? '#ff5a30' : '#46140c');
    if (on) buf.fillRect(gx - 2, 17, 6, 5, '#ff5a30', 0.14);
  }
  // a hull parked far down the bay, on her legs, under the left lamp
  const HULL = hash2(3, 61, seed) > 0.5
    ? { dark: '#47221a', mid: '#9f5f4d', hi: '#c49186' } // copper, as the patrol craft is plated
    : { dark: '#34405a', mid: '#5c6d91', hi: '#8494b6' }; // blue steel, as the destroyer escort is
  buf.fillRect(5, 29, 11, 4, HULL.mid); buf.fillRect(6, 28, 9, 1, HULL.hi); buf.fillRect(6, 33, 9, 1, HULL.dark);
  buf.fillRect(4, 30, 1, 2, HULL.dark); buf.fillRect(16, 30, 1, 2, HULL.mid); buf.setPixel(17, 31, HULL.dark); // tail pipe, nose
  buf.fillRect(5, 26, 2, 2, HULL.mid); buf.setPixel(5, 25, HULL.dark); // fin
  buf.fillRect(5, 31, 11, 1, HULL.dark); // her belt
  buf.fillRect(13, 29, 2, 1, '#80c8e0'); buf.setPixel(9, 30, DECK[0]!); buf.setPixel(9, 31, DECK[0]!); // glass, door
  for (const lx of [7, 14]) { buf.fillRect(lx, 34, 1, 5, DECK[1]!); buf.setPixel(lx - 1, 39, DECK[1]!); buf.setPixel(lx + 1, 39, DECK[1]!); } // legs
  buf.fillRect(4, FLOOR - 1, 14, 1, '#000000', 0.3);
  // the deck's edge and its stripes, plates running toward us
  buf.fillRect(0, FLOOR, S, 1, DECK[6]!); buf.fillRect(0, FLOOR + 1, S, 1, DECK[0]!);
  for (let x = 0; x < S; x++) for (let y = FLOOR + 2; y < FLOOR + 5; y++) buf.setPixel(x, y, (x + y) % 8 < 4 ? '#c8962a' : DECK[0]!);
  for (let x = -16; x < S + 24; x += 12) for (let y = FLOOR + 5; y < S; y++) buf.setPixel(x + Math.round((y - FLOOR) * (x - 32) / 40), y, DECK[0]!);
  vignette(buf, 0.3);
}

/** The Mercenaries' grey, the one colour the list knows them by, and its shades. */
const MERC = { ink: '#7a8490', hi: '#a8b0ba', lo: '#4a525c', night: '#14161a' };

/**
 * Freeport's concourse: the station's long hall under strip lights, hung with the Mercenaries' grey banners and
 * their patch, a board of berths over the way through.
 */
export function paintFreeport(buf: PixelBuffer, seed: number): void {
  fill(buf, '#12161d');
  for (let y = 9; y < 54; y++) buf.fillRect(0, y, S, 1, along(['#161b24', '#1c222c', '#141820'], (y - 9) / 45));
  // the ceiling and its strip lights
  buf.fillRect(0, 0, S, 9, '#1c222c');
  buf.fillRect(0, 8, S, 1, '#2a323c');
  for (let x = 3; x < S; x += 15) {
    buf.fillRect(x, 1, 10, 2, '#d0d8e0', 0.7);
    buf.fillRect(x + 1, 3, 8, 5, '#d0d8e0', 0.09);
  }
  // the board of berths, over the way through: a row a berth, open or taken
  buf.fillRect(21, 4, 22, 7, '#0a0c10'); buf.fillRect(21, 4, 22, 1, '#3a4450');
  for (let i = 0; i < 6; i++) {
    const open = hash2(i, 71, seed) > 0.4, x = 23 + (i % 3) * 7, y = 6 + Math.floor(i / 3) * 2;
    buf.fillRect(x, y, 2, 1, open ? '#38c070' : '#c8a040'); buf.fillRect(x + 3, y, 2, 1, '#5a6470');
  }
  // the walls: ribs, a grey band at shoulder height, a way through at the far end
  for (const x of [0, 62]) { buf.fillRect(x, 9, 2, 46, '#2a323c'); buf.fillRect(x, 9, 1, 46, '#3a4450'); }
  buf.fillRect(16, 9, 1, 40, '#2a323c'); buf.fillRect(47, 9, 1, 40, '#2a323c');
  buf.fillRect(0, 38, 16, 2, MERC.ink, 0.75); buf.fillRect(48, 38, 16, 2, MERC.ink, 0.75);
  buf.fillRect(0, 40, 16, 1, MERC.night); buf.fillRect(48, 40, 16, 1, MERC.night);
  // a banner each side: grey cloth from a rail, cut to a point, the patch on it
  for (const x0 of [3, 50]) {
    buf.fillRect(x0 - 1, 11, 13, 1, '#5a6470');
    for (let y = 12; y < 34; y++) {
      const cut = y > 28 ? y - 28 : 0;
      for (let x = x0 + cut; x < x0 + 11 - cut; x++) buf.setPixel(x, y, x === x0 + cut ? MERC.hi : x === x0 + 10 - cut ? MERC.lo : (x + y * 3) % 7 === 0 ? MERC.lo : MERC.ink);
    }
    // the patch, their emblem: a square, and two blades crossed on its dark field
    buf.fillRect(x0 + 2, 15, 7, 7, MERC.hi); buf.fillRect(x0 + 3, 16, 5, 5, MERC.night);
    for (let i = 0; i < 5; i++) { buf.setPixel(x0 + 3 + i, 16 + i, '#d8dee6'); buf.setPixel(x0 + 7 - i, 16 + i, '#d8dee6'); }
    buf.fillRect(x0 + 2, 24, 7, 1, MERC.night, 0.6);
  }
  // a status lamp by each banner, the floor's grey guide line
  buf.fillRect(1, 44, 3, 2, hash2(1, 72, seed) > 0.5 ? '#40a0c8' : '#38c070', 0.7);
  buf.fillRect(60, 44, 3, 2, '#40a0c8', 0.5);
  buf.fillRect(0, 55, S, 9, '#0e1116');
  buf.fillRect(0, 55, S, 1, '#3a4450');
  buf.fillRect(0, 57, S, 2, MERC.ink, 0.5);
  vignette(buf, 0.3);
}
