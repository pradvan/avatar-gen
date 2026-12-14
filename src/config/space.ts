/**
 * SPACE_CONFIG: the default attributes, the space look (pilots, pirates, traders, factions).
 *
 * THIS IS THE FILE TO EDIT in a project's copy (or build a config of your own
 * next to it and call setAvatarConfig; see examples/village.ts).
 *
 * Space flavour lives in: jobs (pirate, smuggler, bounty hunter...), scenes
 * (hangar, cockpit, nebula...), factions (corp, cult, pirates...) and the
 * colorway names. The face pools (hair, skin, eyes, noses) are not themed.
 * The factions, and the scenes named after a ship or a place, are those of
 * the shared list in src/universe (the same in ship-gen and cockpit-gen).
 *
 * Every list and weight table is walked in order by the seed: reordering or
 * inserting changes which face an existing seed rolls (test PP4 catches it).
 * Appending a new value to the end of a pool is the gentlest change.
 */

import type { AvatarConfig } from './types';
import {
  paintBridge, paintCantina, paintCargo, paintCockpit, paintEngine, paintHangar, paintNebula,
  paintNightcity, paintPlanet, paintStation,
} from '../portrait/layers/scenes';
import {
  paintCar, paintCockpit1, paintCockpit4, paintCockpit5, paintCockpit6, paintDust, paintFreeport, paintFrost, paintHangarBay,
} from '../portrait/layers/scenesUniverse';
import { COCKPITS, PLACES } from '../universe/universe.mjs';

export const SPACE_CONFIG: AvatarConfig = {
  name: 'Space',

  // r < 0.45 male, < 0.9 female, else androgynous
  genders: { male: 0.45, female: 0.45, androgynous: 0.1 },
  faceShapes: ['round', 'square', 'pointed', 'oval'],

  skinTones: { pale: 1, fair: 1, light: 1.2, olive: 1.1, medium: 1.5, tan: 1.2, brown: 1.1, dark: 1, deep: 0.8 },
  hairColors: {
    black: 2, brown: 2.5, auburn: 1, blonde: 1.5, ginger: 0.6, gray: 0.8, white: 0.3,
    cyan: 0.15, purple: 0.1, pink: 0.1,
  },
  eyeColors: { brown: 3, blue: 1.5, green: 1, hazel: 1, gray: 0.5, red: 0.1, gold: 0.1, cybernetic: 0.15 },

  hairStyles: {
    male: [
      'short', 'bald', 'shaved', 'buzz', 'slicked', 'spiky', 'mohawk', 'medium', 'afro', 'undercut',
      'mullet', 'pompadour', 'bob', 'long', 'wavy',
    ],
    female: [
      'long', 'medium', 'ponytail', 'short', 'curly', 'shaved', 'wavy', 'afro', 'undercut',
      'bob', 'bun', 'pigtails', 'mullet', 'pompadour',
    ],
    androgynous: [
      'short', 'medium', 'slicked', 'spiky', 'long', 'shaved', 'buzz', 'wavy', 'undercut',
      'bob', 'bun', 'mullet', 'pigtails', 'pompadour', 'afro',
    ],
  },
  facialHair: {
    male: [
      'stubble', 'goatee', 'full_beard', 'mustache', 'none', 'mutton_chops',
      'soul_patch', 'van_dyke', 'handlebar', 'chinstrap',
    ],
    female: ['none'],
    androgynous: ['none', 'stubble', 'soul_patch', 'mustache'],
  },
  noses: ['normal', 'small', 'wide', 'pointed', 'flat'],
  // Everything from here to `headwear` rolls on its own stream: changing it
  // moves no other attribute of any seed.
  eyeShapes: { round: 4, almond: 2, large: 1.5, narrow: 1.5, small: 1 },
  hairStylesExtra: {
    male: ['coils', 'locs', 'cornrows', 'braids'],
    female: [
      'pixie', 'long_bangs', 'long_wavy', 'curly_long', 'space_buns', 'side_braid',
      'braids', 'locs', 'coils', 'cornrows',
    ],
    androgynous: ['pixie', 'locs', 'braids', 'coils', 'cornrows', 'long_bangs'],
  },
  headCoverings: { male: ['turban'], female: ['hijab', 'turban'], androgynous: ['turban', 'hood'] },
  ages: { adult: 8, older: 2 },
  skinMarks: { none: 8, freckles: 1, mole: 0.6, beauty_mark: 0.5 },


  headwear: ['none', 'cap', 'fedora', 'bandana', 'beanie', 'bowler', 'headband', 'ushanka'],
  accessories: ['none', 'glasses', 'earring', 'shades', 'necklace', 'monocle', 'nose_ring'],
  chances: { headwear: 0.7, earring: 0.25, scar: 0.15, glasses: 0.16, civilianHat: 0.2, headCovering: 0.06 },

  civilian: {
    garments: ['casual', 'tshirt', 'buttonup', 'sweater', 'hoodie', 'vest', 'polo', 'jacket'],
    colorways: ['civilian_brown', 'civilian_blue', 'civilian_green', 'neutral'],
    backgrounds: ['station', 'nebula', 'cantina', 'nightcity', 'hangar', 'planet'],
    wearsHeadwear: false,
    wearsAccessories: false,
  },

  jobs: {
    pirate: {
      garments: ['coat', 'vest', 'poncho'],
      colorway: 'pirate_red',
      colorways: ['pirate_black', 'pirate_brown'],
      backgrounds: ['cantina', 'bridge', 'nebula', 'nightcity', 'cargo'],
      headwear: ['bandana', 'tricorn', 'none', 'hood', 'cowboy', 'headband'],
      facialHair: ['full_beard', 'stubble', 'goatee', 'mutton_chops', 'handlebar', 'van_dyke'],
      accessories: ['eyepatch', 'earring', 'scar', 'none', 'cigar', 'necklace'],
    },
    bounty_hunter: {
      label: 'bounty hunter',
      garments: ['armor', 'jacket', 'vacsuit'],
      colorway: 'hunter_leather',
      colorways: ['smuggler_dark', 'pirate_brown'],
      backgrounds: ['hangar', 'station', 'planet', 'cockpit', 'engine'],
      headwear: ['helmet', 'hood', 'none', 'cap', 'ushanka', 'visor_hat'],
      facialHair: ['stubble', 'goatee', 'none', 'mustache', 'chinstrap', 'soul_patch'],
      accessories: ['scar', 'cybernetic', 'glasses', 'none', 'visor', 'shades'],
    },
    patrol_guard: {
      label: 'patrol guard',
      garments: ['uniform', 'armor', 'flightsuit'],
      colorway: 'military_blue',
      colorways: ['military_gray'],
      backgrounds: ['bridge', 'station', 'cockpit', 'hangar'],
      headwear: ['helmet', 'cap', 'none', 'beret', 'pilot_cap'],
      facialHair: ['none', 'mustache', 'stubble', 'handlebar'],
      accessories: ['none', 'glasses', 'visor'],
    },
    escort: {
      garments: ['uniform', 'buttonup', 'flightsuit'],
      colorway: 'military_gray',
      colorways: ['military_blue'],
      backgrounds: ['bridge', 'cockpit', 'station', 'hangar'],
      headwear: ['helmet', 'cap', 'none', 'beret'],
      facialHair: ['stubble', 'none', 'goatee', 'soul_patch'],
      accessories: ['glasses', 'none', 'scar', 'visor'],
    },
    trader: {
      garments: ['vest', 'buttonup', 'apron'],
      colorway: 'civilian_brown',
      colorways: ['civilian_blue', 'civilian_green'],
      backgrounds: ['cantina', 'station', 'cargo', 'nightcity', 'hangar'],
      headwear: ['fedora', 'cap', 'none', 'bowler', 'top_hat'],
      facialHair: ['mustache', 'none', 'goatee', 'stubble', 'handlebar', 'van_dyke'],
      accessories: ['glasses', 'none', 'earring', 'monocle', 'necklace'],
    },
    miner: {
      garments: ['overalls', 'jumpsuit', 'hazmat'],
      colorway: 'miner_orange',
      colorways: ['miner_yellow'],
      backgrounds: ['engine', 'planet', 'hangar', 'cargo'],
      headwear: ['hardhat', 'cap', 'goggles_up', 'bandana', 'ushanka'],
      facialHair: ['stubble', 'full_beard', 'none', 'chinstrap'],
      accessories: ['goggles', 'none', 'scar', 'mask'],
    },
    salvager: {
      garments: ['overalls', 'hazmat', 'vacsuit'],
      colorway: 'civilian_green',
      colorways: ['miner_yellow', 'civilian_brown'],
      backgrounds: ['hangar', 'engine', 'cargo', 'planet'],
      headwear: ['cap', 'goggles_up', 'bandana', 'none', 'hardhat'],
      facialHair: ['stubble', 'goatee', 'none', 'chinstrap'],
      accessories: ['goggles', 'mask', 'none', 'scar'],
    },
    smuggler: {
      garments: ['jacket', 'hoodie', 'racer'],
      colorway: 'smuggler_dark',
      colorways: ['pirate_black', 'hunter_leather'],
      backgrounds: ['nightcity', 'cantina', 'cargo', 'nebula', 'cockpit'],
      headwear: ['hood', 'cap', 'fedora', 'none', 'bowler'],
      facialHair: ['stubble', 'goatee', 'none', 'soul_patch', 'van_dyke'],
      accessories: ['scar', 'earring', 'glasses', 'none', 'shades', 'cigar'],
    },
    // The player role: a signature outfit but the civilian face (no face pools).
    pilot: {
      garments: ['flightsuit', 'racer', 'vacsuit'],
      colorway: 'military_blue',
      colorways: ['civilian_blue'],
      backgrounds: ['cockpit', 'bridge', 'hangar', 'nebula'],
    },
  },

  // The six factions of the shared list (src/universe/universe.mjs), under its ids and in its order: each one's
  // first jewel is the colour the list knows it by, its mark and its name are the list's (test/universe.test.ts).
  factions: {
    settlers: { label: 'Settlers', jewels: ['#6ecf7a', '#b8c86a'], nights: ['#14301c', '#2a3014'], mark: 'leaf', colorways: ['faction_settlers', 'faction_settlers_b'] },
    corp: { label: 'Corp', jewels: ['#3d8fd4', '#5a6ec8'], nights: ['#0c2234', '#14182e'], mark: 'rank', colorways: ['faction_corp', 'faction_corp_b'] },
    pirates: { label: 'Pirates', jewels: ['#c83a48'], nights: ['#2a1014'], mark: 'sash', colorways: ['faction_pirates'] },
    cult: { label: 'Cult', jewels: ['#8a4ec8'], nights: ['#1a1028'], mark: 'medallion', colorways: ['faction_cult'] },
    nomads: { label: 'Nomads', jewels: ['#d4893a'], nights: ['#2a180c'], mark: 'wrap', colorways: ['faction_nomads'] },
    independent: { label: 'Mercenaries', jewels: ['#7a8490'], nights: ['#14161a'], mark: 'patch', colorways: ['faction_independent'] },
  },

  scenes: {
    hangar: paintHangar,
    nebula: paintNebula,
    cockpit: paintCockpit,
    cantina: paintCantina,
    station: paintStation,
    engine: paintEngine,
    planet: paintPlanet,
    bridge: paintBridge,
    cargo: paintCargo,
    nightcity: paintNightcity,
    // The ships and places of the shared list (src/universe). No job and no civilian rolls these: they are
    // picked by name, or through sceneFor({ cockpit, place }). Keep them out of every `backgrounds` pool
    // above, or the seeds that roll a backdrop there roll another.
    cockpit1: paintCockpit1,
    cockpit6: paintCockpit6,
    cockpit4: paintCockpit4,
    cockpit5: paintCockpit5,
    car: paintCar,
    dust: paintDust,
    frost: paintFrost,
    hangarbay: paintHangarBay,
    freeport: paintFreeport,
  },
  sceneLabels: {
    cockpit1: `${COCKPITS.cockpit1.name} cockpit`,
    cockpit6: `${COCKPITS.cockpit6.name} cockpit`,
    cockpit4: `${COCKPITS.cockpit4.name} cockpit`,
    cockpit5: `${COCKPITS.cockpit5.name} cockpit`,
    car: `${COCKPITS.car.name} space car`,
    dust: PLACES.dust.name,
    frost: PLACES.frost.name,
    hangarbay: PLACES.hangar.name,
    freeport: PLACES.freeport.name,
  },

  colorways: [
    { value: 'pirate_red', label: 'Corsair Red' },
    { value: 'pirate_black', label: 'Void Black' },
    { value: 'pirate_brown', label: 'Tar Brown' },
    { value: 'military_blue', label: 'Fleet Blue' },
    { value: 'military_gray', label: 'Gunmetal' },
    { value: 'civilian_brown', label: 'Dust Brown' },
    { value: 'civilian_blue', label: 'Harbor Blue' },
    { value: 'civilian_green', label: 'Moss Green' },
    { value: 'miner_orange', label: 'Hazard Orange' },
    { value: 'miner_yellow', label: 'Strip-mine Yellow' },
    { value: 'smuggler_dark', label: 'Smoke Gray' },
    { value: 'hunter_leather', label: 'Worn Leather' },
    { value: 'neutral', label: 'Station Gray' },
    { value: 'faction_settlers', label: 'Settler Leaf' },
    { value: 'faction_settlers_b', label: 'Settler Straw' },
    { value: 'faction_corp', label: 'Corp Steel' },
    { value: 'faction_corp_b', label: 'Corp Indigo' },
    { value: 'faction_pirates', label: 'Pirate Blood' },
    { value: 'faction_cult', label: 'Cult Incense' },
    { value: 'faction_nomads', label: 'Nomad Brass' },
    { value: 'faction_independent', label: 'Lane Slate' },
  ],

  // Every palette key, light to dark / common to rare, so an editor can pick
  // anything a seed can roll.
  options: {
    skin: [
      { value: 'pale', label: 'Pale' },
      { value: 'fair', label: 'Fair' },
      { value: 'light', label: 'Light' },
      { value: 'olive', label: 'Olive' },
      { value: 'medium', label: 'Medium' },
      { value: 'tan', label: 'Tan' },
      { value: 'brown', label: 'Brown' },
      { value: 'dark', label: 'Dark' },
      { value: 'deep', label: 'Deep' },
    ],
    hairColor: [
      { value: 'black', label: 'Black' },
      { value: 'brown', label: 'Brown' },
      { value: 'auburn', label: 'Auburn' },
      { value: 'blonde', label: 'Blonde' },
      { value: 'ginger', label: 'Ginger' },
      { value: 'red', label: 'Red' },
      { value: 'gray', label: 'Gray' },
      { value: 'white', label: 'White' },
      { value: 'cyan', label: 'Cyan' },
      { value: 'blue', label: 'Blue' },
      { value: 'purple', label: 'Purple' },
      { value: 'pink', label: 'Pink' },
    ],
    eyeColor: [
      { value: 'brown', label: 'Brown' },
      { value: 'blue', label: 'Blue' },
      { value: 'green', label: 'Green' },
      { value: 'hazel', label: 'Hazel' },
      { value: 'gray', label: 'Gray' },
      { value: 'amber', label: 'Amber' },
      { value: 'gold', label: 'Gold' },
      { value: 'red', label: 'Red' },
      { value: 'cybernetic', label: 'Cybernetic' },
    ],
  },
};
