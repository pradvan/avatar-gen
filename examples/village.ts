/**
 * A second look, to show what a project's copy can swap: a cosy village
 * instead of a space port. Jobs, scenes (with their own painters), clothing
 * colours, factions and names all change; the face pools are kept from space.
 *
 *   import { setAvatarConfig } from './avatar/face';
 *   import { VILLAGE_CONFIG } from './village';
 *   setAvatarConfig(VILLAGE_CONFIG);   // once, before drawing
 *
 * In your own copy you can instead edit src/config/space.ts directly.
 */
import { SPACE_CONFIG, extendAvatarConfig, fill, hash2, hex, vignette, type AvatarConfig } from '../src/face';
import type { PixelBuffer } from '../src/core/PixelBuffer';

const S = 64;

/** Sky, rolling hills, a few flowers in the margins. */
function paintMeadow(buf: PixelBuffer, seed: number): void {
  for (let y = 0; y < 40; y++) buf.fillRect(0, y, S, 1, hex(120 + y, 170 + y, 220));
  for (let x = 0; x < S; x++) {
    const hill = 34 + Math.round(4 * Math.sin((x + (seed & 15)) / 9));
    buf.fillRect(x, hill, 1, S - hill, x % 7 === 0 ? '#4e8a3e' : '#5a9a48');
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(hash2(i, 1, seed) * S);
    if (x > 16 && x < 48) continue;
    const y = 42 + Math.floor(hash2(i, 2, seed) * 20);
    buf.setPixel(x, y, hash2(i, 3, seed) > 0.5 ? '#f0d860' : '#f08898');
  }
}

/** Warm bakery wall: brick, a shelf of loaves, an oven glow. */
function paintBakery(buf: PixelBuffer, seed: number): void {
  fill(buf, '#6a3a2a');
  for (let y = 0; y < S; y += 4) {
    buf.fillRect(0, y, S, 1, '#4a2818');
    for (let x = (y / 4) % 2 ? 0 : 4; x < S; x += 8) buf.fillRect(x, y, 1, 4, '#4a2818');
  }
  buf.fillRect(0, 14, S, 2, '#8a5a30');
  for (let i = 0; i < 5; i++) {
    const x = 2 + i * 13 + Math.floor(hash2(i, 0, seed) * 3);
    buf.fillRect(x, 10, 7, 4, '#d8a058');
    buf.fillRect(x + 1, 10, 5, 1, '#f0c880');
  }
  buf.fillRect(52, 30, 10, 10, '#ffb040', 0.5);
  vignette(buf, 0.3);
}

/** Tall shelves of books in the margins. */
function paintLibrary(buf: PixelBuffer, seed: number): void {
  fill(buf, '#2a2030');
  for (let shelf = 0; shelf < 4; shelf++) {
    const y = 4 + shelf * 14;
    buf.fillRect(0, y + 10, S, 2, '#5a4030');
    for (let x = 0; x < S; x += 3) {
      if (x > 14 && x < 50 && shelf > 0) continue;
      const h = 6 + Math.floor(hash2(x, shelf, seed) * 4);
      const c = ['#8a3030', '#305a8a', '#3a7a40', '#8a7030', '#6a3a8a'][Math.floor(hash2(x, shelf + 9, seed) * 5)]!;
      buf.fillRect(x, y + 10 - h, 2, h, c);
    }
  }
  vignette(buf, 0.35);
}

export const VILLAGE_CONFIG: AvatarConfig = extendAvatarConfig(SPACE_CONFIG, {
  name: 'Village',
  eyeColors: { brown: 3, blue: 1.5, green: 1.2, hazel: 1, gray: 0.5, amber: 0.4 },
  headwear: ['none', 'cap', 'beanie', 'beret', 'headband', 'bandana'],
  accessories: ['none', 'glasses', 'necklace', 'earring'],
  civilian: {
    garments: ['sweater', 'buttonup', 'tshirt', 'vest', 'poncho'],
    colorways: ['wheat', 'meadow_green', 'civilian_blue', 'clay'],
    backgrounds: ['meadow', 'meadow', 'library', 'gradient'],
    wearsHeadwear: true,
    wearsAccessories: true,
  },
  jobs: {
    baker: {
      garments: ['apron', 'buttonup'],
      colorway: 'flour',
      backgrounds: ['bakery'],
      headwear: ['none', 'beret', 'bandana'],
      facialHair: ['none', 'mustache', 'stubble'],
      accessories: ['none', 'none', 'glasses'],
    },
    gardener: {
      garments: ['overalls', 'poncho'],
      colorway: 'meadow_green',
      backgrounds: ['meadow'],
      headwear: ['cap', 'bandana', 'none', 'cowboy'],
      facialHair: ['full_beard', 'stubble', 'none'],
      accessories: ['none', 'necklace'],
    },
    scholar: {
      garments: ['robe', 'sweater', 'labcoat'],
      colorway: 'ink',
      backgrounds: ['library'],
      headwear: ['none', 'beret', 'top_hat'],
      facialHair: ['goatee', 'van_dyke', 'none'],
      accessories: ['glasses', 'monocle', 'none'],
    },
    guard: {
      label: 'town guard',
      garments: ['armor', 'uniform'],
      colorway: 'crown_blue',
      backgrounds: ['meadow', 'gradient'],
    },
  },
  factions: {
    crown: { label: 'the Crown', jewels: ['#e8c040'], nights: ['#202848'], mark: 'rank', colorways: ['crown_blue'] },
    grove: { label: 'the Grove', jewels: ['#78d070'], nights: ['#183020'], mark: 'leaf' },
  },
  scenes: { meadow: paintMeadow, bakery: paintBakery, library: paintLibrary },
  palettes: {
    clothing: {
      flour: { primary: '#e8e0d0', secondary: '#c8c0b0', accent: '#a07850', outline: '#585048' },
      wheat: { primary: '#c8a060', secondary: '#a88048', accent: '#f0d898', outline: '#503818' },
      meadow_green: { primary: '#4a8040', secondary: '#386430', accent: '#c8d878', outline: '#1c3018' },
      clay: { primary: '#b06040', secondary: '#884830', accent: '#e8b088', outline: '#402018' },
      ink: { primary: '#403060', secondary: '#302448', accent: '#c0a8e8', outline: '#181020' },
      crown_blue: { primary: '#3050a0', secondary: '#203878', accent: '#e8c040', outline: '#101830' },
    },
  },
  colorways: [
    { value: 'flour', label: 'Flour' },
    { value: 'wheat', label: 'Wheat' },
    { value: 'meadow_green', label: 'Meadow' },
    { value: 'clay', label: 'Clay' },
    { value: 'ink', label: 'Ink' },
    { value: 'crown_blue', label: 'Crown Blue' },
    { value: 'civilian_blue', label: 'Denim' },
  ],
  names: {
    male: ['Tobin', 'Alder', 'Wick', 'Rowan', 'Bram', 'Odo', 'Fenn', 'Hal'],
    female: ['Maple', 'Wren', 'Ivy', 'Bryony', 'Elsie', 'Tansy', 'Mira', 'Pell'],
    last: ['Thatch', 'Millward', 'Brook', 'Hollins', 'Fairweather', 'Copse', 'Ashby', 'Kettle'],
  },
});
