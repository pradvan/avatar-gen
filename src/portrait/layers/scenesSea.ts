/**
 * The sea scenes: quarterdeck, harbor, chart room and open sea. Like the
 * universe backdrops they are picked by name only (SEA_CONFIG's jobs roll
 * them, the space config rolls none of them), and paintPortraitBackground
 * finds them under any active config, so a page that keeps the space look
 * can still seat a sea captain on a quarterdeck.
 *
 * Detail lives in the top band and the side margins, around the head.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { fill, hash2, hex, vignette } from './scenes';

const S = 64;

function sky(buf: PixelBuffer, top: [number, number, number], bottom: [number, number, number], to: number): void {
  for (let y = 0; y < to; y++) {
    const t = y / Math.max(1, to - 1);
    buf.fillRect(0, y, S, 1, hex(
      top[0] + (bottom[0] - top[0]) * t,
      top[1] + (bottom[1] - top[1]) * t,
      top[2] + (bottom[2] - top[2]) * t,
    ));
  }
}

function clouds(buf: PixelBuffer, seed: number, count: number, maxY: number, tone: string): void {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(hash2(i, 11, seed) * S);
    const y = 2 + Math.floor(hash2(i, 12, seed) * (maxY - 4));
    const w = 6 + Math.floor(hash2(i, 13, seed) * 8);
    buf.fillRect(x, y, w, 1, tone, 0.7);
    buf.fillRect(x + 2, y - 1, w - 4, 1, tone, 0.5);
  }
}

function waves(buf: PixelBuffer, seed: number, from: number, deep: string, mid: string, crest: string): void {
  buf.fillRect(0, from, S, S - from, deep);
  for (let y = from; y < S; y++) {
    const band = (y - from) % 3;
    for (let x = 0; x < S; x++) {
      const n = hash2(x >> 2, y, seed);
      if (band === 0 && n > 0.55) buf.setPixel(x, y, mid);
      if (n > 0.93) buf.setPixel(x, y, crest);
    }
  }
}

/** On deck: dusk sky through the rigging, the mainmast on the left, the wheel on the right, the rail and planks. */
export function paintQuarterdeck(buf: PixelBuffer, seed: number): void {
  sky(buf, [40, 52, 96], [196, 126, 92], 40);
  clouds(buf, seed, 4, 22, '#e8b090');
  // shrouds: ropes from the mast top down to the rail
  for (let i = 0; i < 4; i++) {
    for (let y = 0; y < 40; y++) {
      const x = 4 + i * 3 + Math.floor(y * (0.25 + i * 0.08));
      if (x < 16 || x > 48) buf.setPixel(x, y, '#2a1e18', 0.75);
    }
  }
  for (let y = 4; y < 40; y += 5) buf.fillRect(4, y, 11, 1, '#2a1e18', 0.6); // ratlines
  // the mast
  buf.fillRect(1, 0, 4, 44, '#5a3a22');
  buf.fillRect(1, 0, 1, 44, '#7a5634');
  buf.fillRect(0, 12, 6, 2, '#3a2416'); // a band of iron
  // the wheel, right margin
  const wx = 56, wy = 34;
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    buf.setPixel(Math.round(wx + Math.cos(t) * 6), Math.round(wy + Math.sin(t) * 6), '#8a5a30');
  }
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * Math.PI * 2;
    for (let r = 1; r <= 8; r++) buf.setPixel(Math.round(wx + Math.cos(t) * r), Math.round(wy + Math.sin(t) * r), r > 6 ? '#c08850' : '#6a4224');
  }
  buf.fillRect(wx - 1, wy - 1, 3, 3, '#c8a040');
  // rail with balusters, then the deck
  buf.fillRect(0, 40, S, 2, '#6a4428');
  buf.fillRect(0, 40, S, 1, '#8a6038');
  for (let x = 0; x < S; x += 4) buf.fillRect(x, 42, 2, 6, '#5a3a22');
  buf.fillRect(0, 48, S, S - 48, '#7a5634');
  for (let y = 50; y < S; y += 3) buf.fillRect(0, y, S, 1, '#5e4028');
  for (let i = 0; i < 10; i++) buf.setPixel(Math.floor(hash2(i, 5, seed) * S), 49 + Math.floor(hash2(i, 6, seed) * 14), '#4a3020');
  vignette(buf, 0.3);
}

/** A harbor town: houses up the hill, a lighthouse, masts at anchor, the water below. */
export function paintHarbor(buf: PixelBuffer, seed: number): void {
  sky(buf, [92, 150, 204], [200, 220, 228], 30);
  clouds(buf, seed, 5, 18, '#ffffff');
  // the hill and its houses
  for (let x = 0; x < S; x++) {
    const h = 24 + Math.round(3 * Math.sin((x + (seed & 7)) / 7));
    buf.fillRect(x, h, 1, 34 - h, '#6a8a58');
  }
  const ROOF = ['#b04830', '#c86838', '#8a3a2a'];
  const WALL = ['#e8dcc0', '#d8c8a8', '#f0e8d8'];
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(hash2(i, 1, seed) * 60);
    if (x > 18 && x < 44) continue;
    const y = 24 + Math.floor(hash2(i, 2, seed) * 6);
    buf.fillRect(x, y, 5, 4, WALL[i % 3]!);
    buf.fillRect(x, y - 1, 5, 1, ROOF[i % 3]!);
    buf.fillRect(x + 1, y - 2, 3, 1, ROOF[i % 3]!);
    buf.setPixel(x + 2, y + 2, '#3a3a48');
  }
  // the lighthouse on the left
  buf.fillRect(3, 10, 4, 22, '#f0ece0');
  for (let y = 14; y < 32; y += 6) buf.fillRect(3, y, 4, 2, '#c83a30');
  buf.fillRect(2, 8, 6, 2, '#3a3a48');
  buf.fillRect(3, 6, 4, 2, '#f8e070');
  buf.fillRect(4, 5, 2, 1, '#3a3a48');
  // the water
  waves(buf, seed, 34, '#2e5a80', '#3e74a0', '#cfe4f0');
  // the quay and masts at anchor in the right margin
  buf.fillRect(0, 33, S, 2, '#8a8070');
  for (const mx of [52, 58]) {
    buf.fillRect(mx, 6, 1, 28, '#4a3020');
    buf.fillRect(mx - 3, 12, 7, 1, '#4a3020');
    buf.fillRect(mx - 2, 20, 5, 1, '#4a3020');
  }
  vignette(buf, 0.25);
}

/** Below decks: panelled wood, a chart on the wall, a lantern glowing, a compass rose. */
export function paintChartRoom(buf: PixelBuffer, seed: number): void {
  fill(buf, '#4a2e1c');
  for (let x = 0; x < S; x += 8) {
    buf.fillRect(x, 0, 1, S, '#3a2214');
    buf.fillRect(x + 1, 0, 1, S, '#5a3a24');
  }
  for (let i = 0; i < 18; i++) {
    buf.setPixel(Math.floor(hash2(i, 3, seed) * S), Math.floor(hash2(i, 4, seed) * S), '#3e2618');
  }
  // the chart: parchment across the top, a coastline, a dotted course
  buf.fillRect(8, 2, 48, 13, '#e0cc98');
  buf.fillRect(8, 2, 48, 1, '#f0e0b0');
  buf.fillRect(8, 14, 48, 1, '#a88c5c');
  for (let x = 10; x < 54; x++) {
    const y = 8 + Math.round(3 * Math.sin((x + seed % 13) / 4) * hash2(x >> 3, 1, seed));
    buf.setPixel(x, y, '#6a5030');
    if (hash2(x, 2, seed) > 0.5) buf.setPixel(x, y + 1, '#8aa070');
  }
  for (let x = 14; x < 50; x += 3) buf.setPixel(x, 12 - ((x >> 2) % 2), '#a83a2a');
  buf.fillRect(10, 2, 1, 1, '#8a2a20');
  buf.fillRect(53, 2, 1, 1, '#8a2a20');
  // compass rose, left margin
  const cx = 7, cy = 34;
  for (let r = -5; r <= 5; r++) {
    buf.setPixel(cx + r, cy, '#c8a040');
    buf.setPixel(cx, cy + r, '#c8a040');
  }
  buf.setPixel(cx, cy - 6, '#e8d070');
  buf.fillRect(cx - 1, cy - 1, 3, 3, '#e8d070');
  // the lantern, right margin, with its glow
  for (let y = 20; y < 50; y++) {
    for (let x = 44; x < S; x++) {
      const d = Math.hypot(x - 57, y - 32);
      if (d < 14) buf.setPixel(x, y, '#ffb850', Math.max(0, 0.28 - d * 0.02));
    }
  }
  buf.fillRect(55, 26, 5, 1, '#2a2a30');
  buf.fillRect(55, 27, 5, 8, '#2a2a30');
  buf.fillRect(56, 28, 3, 6, '#ffd070');
  buf.fillRect(57, 24, 1, 2, '#2a2a30');
  vignette(buf, 0.4);
}

/** Nothing but sea: a wide sky, the horizon, the swell, a sail far off, gulls. */
export function paintOpenSea(buf: PixelBuffer, seed: number): void {
  sky(buf, [70, 120, 186], [176, 206, 226], 34);
  clouds(buf, seed, 6, 26, '#f4f6f8');
  waves(buf, seed, 34, '#1e4a72', '#2c6290', '#e0eef6');
  buf.fillRect(0, 34, S, 1, '#4a7aa0');
  // a sail on the horizon, left margin
  const sx = 4 + Math.floor(hash2(1, 1, seed) * 8);
  buf.fillRect(sx, 30, 1, 4, '#3a2a20');
  buf.fillRect(sx + 1, 29, 3, 4, '#f0ece0');
  buf.fillRect(sx - 1, 33, 6, 1, '#3a2a20');
  // gulls in the top band
  for (let i = 0; i < 3; i++) {
    const gx = 40 + Math.floor(hash2(i, 7, seed) * 20);
    const gy = 4 + Math.floor(hash2(i, 8, seed) * 10);
    buf.setPixel(gx, gy, '#303848');
    buf.setPixel(gx + 1, gy - 1, '#303848');
    buf.setPixel(gx - 1, gy - 1, '#303848');
  }
  vignette(buf, 0.2);
}

/** The sea scenes by name, for a config's `scenes` and for the named-scene lookup. */
export const SEA_SCENES = {
  quarterdeck: paintQuarterdeck,
  harbor: paintHarbor,
  chart_room: paintChartRoom,
  open_sea: paintOpenSea,
} as const;
