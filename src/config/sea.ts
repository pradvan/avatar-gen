/**
 * The sea look: admirals, privateers, merchants, governors and corsairs on
 * quarterdecks, in harbors, in the chart room and out on the open sea. The
 * faces (skin, hair, eyes, shapes) are the space pools; jobs, clothes, hats,
 * scenes, colours, factions and names are the sea's own.
 *
 *   import { setAvatarConfig, SEA_CONFIG } from 'avatar-gen';
 *   setAvatarConfig(SEA_CONFIG);   // once, before drawing
 *
 * A page that keeps another look can still draw one sea person: the sea hats,
 * garments, colours and scenes are all drawn when passed by name, e.g.
 * `{ headwear: 'admiral_hat', clothing: 'frock_coat', clothingColor: 'sea_navy', backgroundType: 'quarterdeck' }`.
 */
import { SPACE_CONFIG } from './space';
import { extendAvatarConfig } from './active';
import type { AvatarConfig } from './types';
import { SEA_SCENES } from '../portrait/layers/scenesSea';
import { SEA_COLORWAYS, SEA_PALETTES } from '../portrait/seaPalettes';

export const SEA_CONFIG: AvatarConfig = extendAvatarConfig(SPACE_CONFIG, {
  name: 'Sea',
  headwear: ['none', 'kerchief', 'bandana', 'tricorn', 'captain_cap', 'bicorne'],
  accessories: ['none', 'earring', 'eyepatch', 'monocle', 'necklace', 'cigar'],
  headCoverings: { male: ['turban'], female: ['hijab', 'turban'], androgynous: ['turban', 'kerchief'] },
  civilian: {
    garments: ['sailor_stripes', 'buttonup', 'vest', 'sweater', 'coat'],
    colorways: ['sea_stripe', 'sea_sailcloth', 'sea_teal', 'civilian_blue'],
    backgrounds: ['harbor', 'open_sea', 'harbor', 'gradient'],
    wearsHeadwear: true,
    wearsAccessories: true,
  },
  jobs: {
    admiral: {
      garments: ['frock_coat', 'frock_coat', 'uniform'],
      colorway: 'sea_admiralty',
      colorways: ['sea_navy', 'sea_ivory'],
      backgrounds: ['quarterdeck', 'chart_room'],
      headwear: ['admiral_hat', 'bicorne', 'admiral_hat', 'none'],
      facialHair: ['mutton_chops', 'none', 'full_beard', 'mustache', 'handlebar'],
      accessories: ['none', 'monocle', 'none', 'scar'],
    },
    privateer: {
      garments: ['frock_coat', 'coat', 'corsair_vest'],
      colorway: 'sea_navy',
      colorways: ['sea_teal', 'sea_tar'],
      backgrounds: ['quarterdeck', 'open_sea', 'harbor'],
      headwear: ['tricorn', 'bicorne', 'kerchief', 'none'],
      facialHair: ['stubble', 'goatee', 'van_dyke', 'none', 'full_beard'],
      accessories: ['earring', 'none', 'scar', 'eyepatch'],
    },
    merchant: {
      garments: ['vest', 'buttonup', 'coat'],
      colorway: 'sea_sailcloth',
      colorways: ['civilian_brown', 'sea_teal'],
      backgrounds: ['harbor', 'chart_room'],
      headwear: ['captain_cap', 'bowler', 'none', 'top_hat'],
      facialHair: ['mustache', 'none', 'goatee', 'handlebar'],
      accessories: ['glasses', 'none', 'monocle', 'necklace'],
    },
    governor: {
      garments: ['governor_coat', 'governor_coat', 'frock_coat'],
      colorway: 'sea_crimson',
      colorways: ['sea_plum', 'sea_ivory'],
      backgrounds: ['chart_room', 'harbor'],
      headwear: ['none', 'bicorne', 'top_hat', 'none'],
      facialHair: ['none', 'mutton_chops', 'van_dyke', 'mustache'],
      accessories: ['none', 'monocle', 'necklace'],
    },
    corsair: {
      garments: ['corsair_vest', 'corsair_vest', 'sailor_stripes'],
      colorway: 'sea_tar',
      colorways: ['sea_plum', 'pirate_red'],
      backgrounds: ['open_sea', 'quarterdeck', 'harbor'],
      headwear: ['kerchief', 'tricorn', 'bandana', 'none'],
      facialHair: ['full_beard', 'stubble', 'goatee', 'mutton_chops', 'handlebar'],
      accessories: ['eyepatch', 'earring', 'cigar', 'scar', 'none'],
    },
  },
  factions: {
    navy: { label: 'the Navy', jewels: ['#d8b048'], nights: ['#0a1430'], mark: 'rank', colorways: ['sea_navy', 'sea_admiralty'] },
    company: { label: 'the Company', jewels: ['#e8d8a0'], nights: ['#2a2010'], mark: 'medallion', colorways: ['sea_sailcloth'] },
    brethren: { label: 'the Brethren', jewels: ['#c83a30'], nights: ['#200a0a'], mark: 'sash', colorways: ['sea_tar', 'sea_plum'] },
    islanders: { label: 'the Islanders', jewels: ['#58c8a0'], nights: ['#0c2a24'], mark: 'leaf', colorways: ['sea_teal'] },
  },
  scenes: { ...SEA_SCENES },
  sceneLabels: { quarterdeck: 'Quarterdeck', harbor: 'Harbor', chart_room: 'Chart room', open_sea: 'Open sea' },
  palettes: { clothing: { ...SEA_PALETTES } },
  colorways: [...SEA_COLORWAYS, { value: 'pirate_red', label: 'Corsair Red' }, { value: 'civilian_blue', label: 'Harbor Blue' }],
  names: {
    male: ['Edric', 'Tobias', 'Cassius', 'Ansel', 'Barnaby', 'Rafe', 'Silas', 'Corin', 'Hale', 'Jory'],
    female: ['Isolde', 'Marisol', 'Brenna', 'Liesel', 'Coral', 'Ondine', 'Talia', 'Morwen', 'Sabine', 'Nell'],
    last: ['Halyard', 'Stormvale', 'Blackwater', 'Fairwind', 'Larkspur', 'Tidewell', 'Grey', 'Mainbrace', 'Saltash', 'Corwen'],
  },
});
