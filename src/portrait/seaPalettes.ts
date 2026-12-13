/**
 * The sea look's clothing colours. They are part of SEA_CONFIG's `palettes`,
 * and getClothingPalette also finds them by name under any config (after the
 * active config's own), so a page that keeps another look can still dress
 * one person in navy and gold. None of them is ever rolled by another config.
 */
import type { ClothingPalette } from './PortraitTypes';

export const SEA_PALETTES: Record<string, ClothingPalette> = {
  sea_navy: { primary: '#1e2c4c', secondary: '#e4e0d4', accent: '#d8b048', outline: '#0a1020' },
  sea_admiralty: { primary: '#141a2c', secondary: '#f0ece0', accent: '#e0bc50', outline: '#06080e' },
  sea_crimson: { primary: '#7a1e24', secondary: '#e8dcc0', accent: '#2a4c8a', outline: '#2c0a0c' },
  sea_ivory: { primary: '#d8d2c0', secondary: '#1e2c4c', accent: '#c8a040', outline: '#585040' },
  sea_teal: { primary: '#1e5a5a', secondary: '#d8d0b8', accent: '#d8a040', outline: '#0a2424' },
  sea_tar: { primary: '#22201e', secondary: '#c8b890', accent: '#a83a30', outline: '#0a0908' },
  sea_sailcloth: { primary: '#b8a888', secondary: '#8a7a5c', accent: '#2c4a70', outline: '#4a3e2a' },
  sea_stripe: { primary: '#22386a', secondary: '#e8e6dc', accent: '#c83a30', outline: '#0c1428' },
  sea_plum: { primary: '#4a2440', secondary: '#e0d0b8', accent: '#d8b048', outline: '#1c0c18' },
};

/** Labels for an editor. */
export const SEA_COLORWAYS = [
  { value: 'sea_navy', label: 'Navy and Gold' },
  { value: 'sea_admiralty', label: 'Admiralty Black' },
  { value: 'sea_crimson', label: 'Governor Red' },
  { value: 'sea_ivory', label: 'Dress Ivory' },
  { value: 'sea_teal', label: 'Lagoon Teal' },
  { value: 'sea_tar', label: 'Tar and Rope' },
  { value: 'sea_sailcloth', label: 'Sailcloth' },
  { value: 'sea_stripe', label: 'Deck Stripe' },
  { value: 'sea_plum', label: 'Corsair Plum' },
];
