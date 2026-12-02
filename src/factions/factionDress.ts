/**
 * Faction dress — ink SHAPES on generic cloth + portrait backplates.
 *
 * Same idea as ship ram marks: filled plates, sashes, chevrons — not ticks.
 * Cloth stays the job colorway. PURE plot callbacks. Each switch is on the
 * faction's CreedMark (config `factions[x].mark`): leaf, rank, sash,
 * medallion, wrap, and patch as the default.
 */

import type { FactionArchetype } from './factions';
import { factionJewel, factionMark, factionNight } from './factions';
import type { PixelBuffer } from '../core/PixelBuffer';

export type PlotPx = (x: number, y: number, color: string) => void;

function blob(plot: PlotPx, x: number, y: number, w: number, h: number, color: string): void {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) plot(x + dx, y + dy, color);
  }
}

/**
 * Walker side/front chest. `ox,oy` is the torso front (side: ~11,14+bob).
 * Paints a filled piece that reads at 4× — plate, sash, diamond, not a wire.
 */
export function dressWalkerCreed(
  plot: PlotPx,
  arch: FactionArchetype,
  ox: number,
  oy: number,
): void {
  const jewel = factionJewel(arch);
  const dark = factionNight(arch);
  switch (factionMark(arch)) {
    case 'leaf':
      // Tiny leaf pip (torso is ~5 px wide — a bib ate the chest).
      plot(ox, oy, jewel);
      plot(ox - 1, oy + 1, jewel);
      plot(ox, oy + 1, jewel);
      plot(ox, oy + 2, dark);
      break;
    case 'rank':
      // Shoulder tick + 2×2 rank pip.
      blob(plot, ox - 3, oy - 2, 2, 1, jewel);
      blob(plot, ox - 1, oy, 2, 2, jewel);
      plot(ox, oy + 1, dark);
      break;
    case 'sash':
      // Ribbon: 1 px sash + scrap chip (was a 2×2 slab).
      for (let i = 0; i < 5; i++) plot(ox - 2 + i, oy - 1 + i, jewel);
      plot(ox + 2, oy + 3, dark);
      break;
    case 'medallion':
      // 1-3-1 medallion.
      plot(ox, oy - 1, jewel);
      blob(plot, ox - 1, oy, 3, 1, jewel);
      plot(ox, oy + 1, jewel);
      plot(ox, oy, dark);
      break;
    case 'wrap':
      // Thin belly wrap.
      blob(plot, ox - 2, oy + 1, 5, 1, jewel);
      plot(ox, oy + 1, dark);
      break;
    default:
      // patch (independent): 2×2 worn patch.
      blob(plot, ox - 1, oy, 2, 2, jewel);
      plot(ox, oy, dark);
      break;
  }
}

/** Portrait bust — bigger versions of the same pieces (64×64 chest). */
export function dressBustCreed(
  plot: PlotPx,
  arch: FactionArchetype,
  cx: number,
  cy: number,
): void {
  const jewel = factionJewel(arch);
  const dark = factionNight(arch);
  switch (factionMark(arch)) {
    case 'leaf':
      blob(plot, cx - 3, cy - 2, 7, 6, jewel);
      blob(plot, cx - 4, cy - 1, 9, 4, jewel);
      blob(plot, cx - 2, cy + 3, 5, 1, dark);
      // leaf notch
      plot(cx, cy - 2, dark);
      plot(cx - 1, cy - 1, dark);
      plot(cx + 1, cy - 1, dark);
      stampShoulders(plot, jewel, cx, cy - 9);
      break;
    case 'rank':
      blob(plot, cx - 16, cy - 10, 5, 3, jewel);
      blob(plot, cx + 12, cy - 10, 5, 3, jewel);
      blob(plot, cx - 4, cy - 1, 9, 5, jewel);
      blob(plot, cx - 3, cy, 7, 3, dark);
      blob(plot, cx - 2, cy + 1, 5, 1, jewel);
      break;
    case 'sash':
      for (let i = 0; i < 9; i++) blob(plot, cx - 4 + i, cy - 3 + i, 3, 2, jewel);
      blob(plot, cx + 2, cy + 3, 4, 3, dark);
      stampShoulders(plot, jewel, cx, cy - 9);
      break;
    case 'medallion':
      blob(plot, cx - 1, cy - 4, 3, 9, jewel);
      blob(plot, cx - 4, cy - 1, 9, 3, jewel);
      blob(plot, cx - 2, cy - 2, 5, 5, jewel);
      blob(plot, cx - 1, cy - 1, 3, 3, dark);
      plot(cx, cy, jewel);
      break;
    case 'wrap':
      blob(plot, cx - 8, cy + 1, 17, 3, jewel);
      blob(plot, cx - 2, cy + 1, 5, 3, dark);
      blob(plot, cx - 1, cy + 2, 3, 1, jewel);
      stampShoulders(plot, jewel, cx, cy - 9);
      break;
    default:
      blob(plot, cx - 3, cy - 2, 7, 5, jewel);
      blob(plot, cx - 2, cy - 1, 5, 3, dark);
      blob(plot, cx - 1, cy, 3, 1, jewel);
      break;
  }
}

function stampShoulders(plot: PlotPx, jewel: string, cx: number, sy: number): void {
  blob(plot, cx - 16, sy, 4, 2, jewel);
  blob(plot, cx + 13, sy, 4, 2, jewel);
}

/**
 * 24×N item-icon creed. `mark` is the walker pip (wearables only).
 * Everything else gets just the jewel corner — a hint, not a smear.
 */
export function dressIconCreed(
  ctx: CanvasRenderingContext2D,
  arch: FactionArchetype,
  w: number,
  h: number,
  opts: { mark?: boolean } = {},
): void {
  const jewel = factionJewel(arch);
  const dark = factionNight(arch);
  if (opts.mark) {
    const plot: PlotPx = (x, y, color) => {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    };
    dressWalkerCreed(plot, arch, Math.floor(w / 2), Math.max(4, Math.floor(h * 0.42)));
  }
  ctx.fillStyle = jewel;
  ctx.fillRect(1, 1, 3, 2);
  ctx.fillStyle = dark;
  ctx.fillRect(2, 1, 1, 1);
}

/** Night wash + filled corner banners (not 1px ticks). */
export function dressFactionBackdrop(
  buf: PixelBuffer,
  arch: FactionArchetype,
  seed: number,
): void {
  const jewel = factionJewel(arch);
  const night = factionNight(arch);
  for (let y = 0; y < 16; y++) buf.fillRect(0, y, 64, 1, night, 0.32);
  for (let y = 0; y < 56; y++) {
    buf.fillRect(0, y, 8, 1, night, 0.26);
    buf.fillRect(56, y, 8, 1, night, 0.26);
  }

  switch (factionMark(arch)) {
    case 'leaf':
      buf.fillRect(1, 2, 6, 10, jewel, 0.55);
      buf.fillRect(57, 2, 6, 10, jewel, 0.55);
      buf.fillRect(2, 5, 4, 4, night, 0.4);
      buf.fillRect(58, 5, 4, 4, night, 0.4);
      break;
    case 'rank':
      buf.fillRect(1, 1, 7, 4, jewel, 0.6);
      buf.fillRect(56, 1, 7, 4, jewel, 0.6);
      buf.fillRect(2, 6, 5, 8, jewel, 0.35);
      buf.fillRect(57, 6, 5, 8, jewel, 0.35);
      break;
    case 'sash':
      for (let i = 0; i < 5; i++) {
        buf.fillRect(1 + i, 2 + i, 3, 2, jewel, 0.55);
        buf.fillRect(60 - i, 2 + i, 3, 2, jewel, 0.55);
      }
      buf.fillRect(2 + (seed & 3), 8, 3, 3, '#000000', 0.5);
      break;
    case 'medallion':
      buf.fillRect(2, 3, 5, 5, jewel, 0.55);
      buf.fillRect(57, 3, 5, 5, jewel, 0.55);
      buf.fillRect(4, 5, 1, 1, night);
      buf.fillRect(59, 5, 1, 1, night);
      buf.fillRect(30, 2, 4, 4, jewel, 0.4);
      break;
    case 'wrap':
      buf.fillRect(0, 3, 64, 3, jewel, 0.35);
      buf.fillRect(22, 3, 8, 3, night, 0.4);
      break;
    default:
      buf.fillRect(2, 2, 5, 4, jewel, 0.45);
      buf.fillRect(57, 2, 5, 4, jewel, 0.45);
      break;
  }
}
