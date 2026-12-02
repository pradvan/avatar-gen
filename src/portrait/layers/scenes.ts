/**
 * Scene painters: 64x64 backdrops behind the bust. Each is a pure function of
 * (PixelBuffer, seed). The space scenes are what the default config
 * (config/space.ts) offers; a copy registers its own painters in its config.
 *
 * The bust covers the center (roughly x 16-48, y 14-63). Detail lives in the
 * top band and the side margins so it reads around the head, not through it.
 */

import { PixelBuffer } from '../../core/PixelBuffer';
import { SeededRNG } from '../../core/SeededRNG';

/** A scene backdrop painter: fill the 64x64 buffer, deterministic in seed. */
export type ScenePainter = (buf: PixelBuffer, seed: number) => void;

const S = 64;

export function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function hex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function fill(buf: PixelBuffer, color: string): void {
  buf.fillRect(0, 0, S, S, color);
}

export function stars(buf: PixelBuffer, seed: number, count: number, tone = 200): void {
  for (let i = 0; i < count; i++) {
    const x = Math.floor(hash2(i, 1, seed) * S);
    const y = Math.floor(hash2(i, 2, seed) * 40);
    const v = tone + Math.floor(hash2(i, 3, seed) * 55);
    buf.setPixel(x, y, hex(v, v, v + 8));
    if (hash2(i, 4, seed) > 0.82) buf.setPixel(x + 1, y, hex(v - 40, v - 40, v - 20));
  }
}

export function vignette(buf: PixelBuffer, strength = 0.35): void {
  const cx = 32;
  const cy = 28;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (x - cx) / 36;
      const dy = (y - cy) / 40;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 0.7) continue;
      const a = Math.min(0.55, (d - 0.7) * strength);
      buf.setPixel(x, y, '#000000', a);
    }
  }
}

export function paintGradient(buf: PixelBuffer, baseColor?: string): void {
  let br = 15, bg = 20, bb = 35;
  if (baseColor && baseColor.startsWith('#') && baseColor.length >= 7) {
    br = parseInt(baseColor.slice(1, 3), 16);
    bg = parseInt(baseColor.slice(3, 5), 16);
    bb = parseInt(baseColor.slice(5, 7), 16);
  }
  for (let y = 0; y < S; y++) {
    const t = y / S;
    buf.fillRect(0, y, S, 1, hex(
      Math.floor(br * 0.55 + t * br * 0.55),
      Math.floor(bg * 0.55 + t * bg * 0.55),
      Math.floor(bb * 0.55 + t * bb * 0.55),
    ));
  }
}

export function paintBlur(buf: PixelBuffer, seed: number): void {
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const n1 = hash2(Math.floor(x * 0.18), Math.floor(y * 0.18), seed);
      const n2 = hash2(Math.floor(x * 0.08 + 9), Math.floor(y * 0.08 + 4), seed + 17);
      const v = n1 * 0.55 + n2 * 0.45;
      buf.setPixel(x, y, hex(
        Math.floor(10 + v * 22),
        Math.floor(14 + v * 28),
        Math.floor(32 + v * 40),
      ));
    }
  }
  stars(buf, seed, 28, 170);
  // Soft bokeh orbs along the margins
  const rng = new SeededRNG((seed ^ 0x51ed) || 1);
  const n = 3 + rng.int(0, 2);
  for (let i = 0; i < n; i++) {
    const bx = rng.int(0, S);
    const by = rng.int(0, 22);
    const rad = 3 + rng.int(0, 5);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d > rad) continue;
        buf.setPixel(bx + dx, by + dy, '#5080b0', (1 - d / rad) * 0.12);
      }
    }
  }
  vignette(buf, 0.4);
}

export function paintNebula(buf: PixelBuffer, seed: number): void {
  fill(buf, '#080614');
  stars(buf, seed, 46, 190);
  for (let y = 0; y < 42; y++) {
    for (let x = 0; x < S; x++) {
      const n = hash2(Math.floor(x * 0.12), Math.floor(y * 0.1), seed + 3);
      const n2 = hash2(Math.floor(x * 0.05 + 4), Math.floor(y * 0.07), seed + 9);
      const w = n * 0.65 + n2 * 0.35;
      if (w < 0.42) continue;
      const t = (w - 0.42) / 0.58;
      const side = x < 20 || x > 44;
      const a = t * (side ? 0.55 : 0.22);
      const hue = hash2(Math.floor(x * 0.04), 0, seed);
      const col = hue > 0.55
        ? hex(40 + t * 90, 20 + t * 40, 80 + t * 100)
        : hex(70 + t * 80, 20 + t * 30, 70 + t * 50);
      buf.setPixel(x, y, col, a);
    }
  }
  vignette(buf, 0.28);
}

export function paintHangar(buf: PixelBuffer, seed: number): void {
  fill(buf, '#12161c');
  // Ceiling
  buf.fillRect(0, 0, S, 10, '#1a2028');
  buf.fillRect(0, 10, S, 1, '#2a323c');
  // Overhead bay lights
  for (let i = 0; i < 4; i++) {
    const x = 4 + i * 16;
    buf.fillRect(x, 2, 10, 2, '#d8c878');
    buf.fillRect(x + 1, 4, 8, 1, '#8a7840');
    buf.fillRect(x + 2, 5, 6, 6, '#d8c878', 0.08);
  }
  // Side wall ribs
  for (let x of [1, 4, 59, 62]) {
    buf.fillRect(x, 11, 2, 40, '#2a323c');
    buf.fillRect(x, 11, 1, 40, '#3a4450');
  }
  // Distant ship silhouette, left margin
  buf.fillRect(2, 18, 12, 5, '#0c1014');
  buf.fillRect(4, 16, 8, 3, '#0c1014');
  buf.fillRect(8, 14, 4, 3, '#181e26');
  if (hash2(3, 7, seed) > 0.4) buf.setPixel(10, 15, '#80c8e0');
  // Floor hint (mostly hidden by bust)
  buf.fillRect(0, 58, S, 6, '#181c22');
  buf.fillRect(0, 58, S, 1, '#3a4450');
  vignette(buf, 0.32);
}

export function paintCockpit(buf: PixelBuffer, seed: number): void {
  fill(buf, '#05080e');
  stars(buf, seed + 2, 40, 200);
  // Window frame
  buf.fillRect(0, 0, S, 5, '#1c222c');
  buf.fillRect(0, 0, 5, 40, '#1c222c');
  buf.fillRect(59, 0, 5, 40, '#1c222c');
  buf.fillRect(0, 4, S, 1, '#3a4454');
  buf.fillRect(4, 0, 1, 40, '#3a4454');
  buf.fillRect(59, 0, 1, 40, '#3a4454');
  // Cross mullion
  buf.fillRect(30, 5, 2, 18, '#1c222c');
  buf.fillRect(30, 5, 2, 1, '#4a5868');
  // HUD ticks on the glass
  for (let i = 0; i < 5; i++) {
    buf.fillRect(8 + i * 11, 8, 3, 1, '#40c8a0', 0.45);
  }
  buf.fillRect(7, 20, 1, 8, '#40c8a0', 0.35);
  buf.fillRect(56, 20, 1, 8, '#40c8a0', 0.35);
  // Console lip
  buf.fillRect(0, 38, S, 4, '#141820');
  buf.fillRect(0, 38, S, 1, '#3a90b0');
  for (let i = 0; i < 6; i++) {
    const x = 6 + i * 10;
    buf.fillRect(x, 40, 4, 2, hash2(i, 1, seed) > 0.5 ? '#38c070' : '#c04040');
  }
  vignette(buf, 0.25);
}

export function paintCantina(buf: PixelBuffer, seed: number): void {
  fill(buf, '#1a1210');
  // Wood paneling
  buf.fillRect(0, 0, S, 36, '#2a1a14');
  for (let y = 4; y < 34; y += 6) buf.fillRect(0, y, S, 1, '#3a241c');
  // Back-bar shelf + bottles (left and right margins)
  buf.fillRect(0, 14, 14, 2, '#4a3024');
  buf.fillRect(50, 14, 14, 2, '#4a3024');
  const bottle = (x: number, h: number, c: string) => {
    buf.fillRect(x, 14 - h, 2, h, c);
    buf.setPixel(x, 13 - h, '#d8c878');
  };
  bottle(2, 6, '#4a2030');
  bottle(5, 8, '#204030');
  bottle(8, 5, '#403018');
  bottle(54, 7, '#4a2030');
  bottle(57, 5, '#203848');
  bottle(60, 8, '#403018');
  // Hanging lamp
  buf.fillRect(29, 0, 6, 2, '#3a2a20');
  buf.fillRect(31, 2, 2, 4, '#c8a040');
  buf.fillRect(24, 6, 16, 1, '#c8a040', 0.15);
  // Warm glow
  for (let y = 8; y < 28; y++) {
    buf.fillRect(20, y, 24, 1, '#c87830', 0.04);
  }
  if (hash2(2, 2, seed) > 0.5) buf.fillRect(1, 20, 3, 4, '#80c8e0', 0.25);
  vignette(buf, 0.38);
}

export function paintStation(buf: PixelBuffer, seed: number): void {
  fill(buf, '#141820');
  // Corridor ceiling
  buf.fillRect(0, 0, S, 8, '#1c222c');
  for (let x = 6; x < S; x += 14) {
    buf.fillRect(x, 1, 8, 2, '#d0d8e0', 0.55);
    buf.fillRect(x + 1, 3, 6, 5, '#d0d8e0', 0.08);
  }
  // Wall ribs
  for (let x of [0, 3, 60, 63]) buf.fillRect(x, 8, 2, 46, '#2a323c');
  buf.fillRect(6, 8, 1, 36, '#3a4450');
  buf.fillRect(57, 8, 1, 36, '#3a4450');
  // Wall panels
  buf.fillRect(7, 12, 6, 10, '#1a222c');
  buf.fillRect(51, 12, 6, 10, '#1a222c');
  buf.fillRect(8, 14, 4, 2, hash2(1, 1, seed) > 0.5 ? '#40a0c8' : '#38c070', 0.5);
  buf.fillRect(52, 14, 4, 2, '#40a0c8', 0.35);
  // Floor stripe (mostly under bust)
  buf.fillRect(0, 56, S, 2, '#c8a040', 0.35);
  vignette(buf, 0.3);
}

export function paintEngine(buf: PixelBuffer, seed: number): void {
  fill(buf, '#140c0a');
  // Heat wash
  for (let y = 0; y < 40; y++) {
    const t = y / 40;
    buf.fillRect(0, y, S, 1, hex(
      Math.floor(40 + t * 40),
      Math.floor(12 + t * 8),
      Math.floor(8),
    ), 0.55);
  }
  // Pipes on the sides
  for (const x of [2, 5, 58, 61]) {
    buf.fillRect(x, 0, 2, 48, '#3a3430');
    buf.fillRect(x, 10, 2, 2, '#6a6058');
    buf.fillRect(x, 24, 2, 2, '#6a6058');
  }
  // Hazard stripe band
  for (let x = 0; x < S; x += 6) {
    buf.fillRect(x, 8, 3, 3, '#c8a020');
    buf.fillRect(x + 3, 8, 3, 3, '#1a1208');
  }
  // Glow vents
  buf.fillRect(8, 18, 4, 8, '#e07020', 0.45);
  buf.fillRect(52, 18, 4, 8, '#e07020', 0.45);
  if (hash2(4, 4, seed) > 0.4) buf.fillRect(30, 2, 4, 4, '#e8a040', 0.35);
  vignette(buf, 0.4);
}

export function paintPlanet(buf: PixelBuffer, seed: number): void {
  const dusk = hash2(0, 0, seed) > 0.5;
  // Sky
  for (let y = 0; y < 30; y++) {
    const t = y / 30;
    buf.fillRect(0, y, S, 1, dusk
      ? hex(Math.floor(40 + t * 50), Math.floor(20 + t * 16), Math.floor(50 + t * 10))
      : hex(Math.floor(30 + t * 20), Math.floor(50 + t * 40), Math.floor(90 - t * 20)));
  }
  stars(buf, seed, dusk ? 22 : 8, 210);
  // Distant range
  for (let x = 0; x < S; x++) {
    const h = 4 + Math.floor(hash2(Math.floor(x / 5), 2, seed) * 8);
    buf.fillRect(x, 30 - h, 1, h, dusk ? '#2a1820' : '#204030');
  }
  // Ground
  buf.fillRect(0, 30, S, 34, dusk ? '#241810' : '#2a3820');
  buf.fillRect(0, 30, S, 1, dusk ? '#6a4030' : '#508060');
  vignette(buf, 0.28);
}

export function paintBridge(buf: PixelBuffer, seed: number): void {
  fill(buf, '#060a12');
  stars(buf, seed, 50, 210);
  // Wide viewport frame
  buf.fillRect(0, 0, S, 4, '#243040');
  buf.fillRect(0, 0, 4, 36, '#243040');
  buf.fillRect(60, 0, 4, 36, '#243040');
  buf.fillRect(0, 3, S, 1, '#4a6070');
  // Planet crescent in the glass
  const px0 = 44;
  const py0 = 14;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      if (dx * dx + dy * dy > 49) continue;
      if (dx < -1) continue;
      buf.setPixel(px0 + dx, py0 + dy, '#3a6088');
      if (dx > 2) buf.setPixel(px0 + dx, py0 + dy, '#68a0c8');
    }
  }
  // Console
  buf.fillRect(0, 36, S, 6, '#1a222c');
  buf.fillRect(0, 36, S, 1, '#50b0d0');
  for (let i = 0; i < 8; i++) {
    buf.fillRect(4 + i * 7, 38, 3, 2, hash2(i, 8, seed) > 0.45 ? '#40d080' : '#206040');
  }
  vignette(buf, 0.22);
}

export function paintCargo(buf: PixelBuffer, seed: number): void {
  fill(buf, '#16140e');
  buf.fillRect(0, 0, S, 8, '#201c14');
  // Lamp
  buf.fillRect(26, 1, 12, 2, '#e8d080');
  buf.fillRect(28, 3, 8, 8, '#e8d080', 0.1);
  // Crate stacks in the margins
  const crate = (x: number, y: number, w: number, h: number) => {
    buf.fillRect(x, y, w, h, '#6a5030');
    buf.fillRect(x, y, w, 1, '#8a6c40');
    buf.fillRect(x, y + h - 1, w, 1, '#4a3820');
    buf.fillRect(x + 1, y + 2, w - 2, 1, '#3a2818');
  };
  crate(0, 20, 12, 10);
  crate(1, 12, 10, 8);
  crate(52, 18, 12, 12);
  crate(54, 10, 10, 8);
  if (hash2(1, 9, seed) > 0.4) buf.fillRect(3, 14, 4, 2, '#c04040');
  if (hash2(2, 9, seed) > 0.4) buf.fillRect(56, 12, 4, 2, '#c8a020');
  // Floor
  buf.fillRect(0, 56, S, 8, '#1c1810');
  vignette(buf, 0.34);
}

export function paintNightcity(buf: PixelBuffer, seed: number): void {
  for (let y = 0; y < 28; y++) {
    const t = y / 28;
    buf.fillRect(0, y, S, 1, hex(
      Math.floor(18 + t * 30),
      Math.floor(10 + t * 12),
      Math.floor(40 + t * 20),
    ));
  }
  stars(buf, seed, 16, 200);
  // Skyline on the sides
  const tower = (x: number, top: number, w: number) => {
    buf.fillRect(x, top, w, 40 - top, '#0e1018');
    for (let wy = top + 2; wy < 36; wy += 3) {
      for (let wx = x + 1; wx < x + w - 1; wx += 2) {
        if (hash2(wx, wy, seed) > 0.55) buf.setPixel(wx, wy, hash2(wx, wy, seed + 1) > 0.5 ? '#e8c860' : '#60b0e0');
      }
    }
  };
  tower(0, 10, 8);
  tower(7, 16, 6);
  tower(51, 14, 6);
  tower(56, 8, 8);
  // Horizon glow
  buf.fillRect(0, 27, S, 2, '#c86040', 0.25);
  buf.fillRect(0, 29, S, 35, '#0a0c12');
  vignette(buf, 0.3);
}
