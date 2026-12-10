/**
 * Factions (creeds): ink colours that trim an avatar's clothing, bust and
 * portrait backdrop, plus the mark shape each one stamps. The roster comes
 * from the active AvatarConfig (`factions`); space has settlers, corp,
 * pirates, cult, nomads and independent: the six of the shared list
 * (src/universe/universe.mjs), under the same ids. A name the list knows a
 * faction by ("merc", "mercenaries") is taken wherever a faction key is.
 */

import { getAvatarConfig } from '../config/active';
import { SPACE_CONFIG } from '../config/space';
import type { CreedMark, FactionLook } from '../config/types';
import { factionId } from '../universe/universe.mjs';

export type SpaceFaction = 'settlers' | 'corp' | 'pirates' | 'cult' | 'nomads' | 'independent';
/** A faction key of the active config (the space names autocomplete). */
export type FactionArchetype = SpaceFaction | (string & {});

/** Space ink table (SPACE_CONFIG). The active one is getAvatarConfig().factions. */
export const FACTION_INK: Record<SpaceFaction, { jewels: string[]; nights: string[] }> = Object.fromEntries(
  Object.entries(SPACE_CONFIG.factions).map(([k, f]) => [k, { jewels: f.jewels, nights: f.nights }]),
) as Record<SpaceFaction, { jewels: string[]; nights: string[] }>;

/** Space roster (SPACE_CONFIG). The active one is factionNames(). */
export const FACTION_ARCHETYPES: SpaceFaction[] = Object.keys(SPACE_CONFIG.factions) as SpaceFaction[];

const FALLBACK: FactionLook = { jewels: ['#7a8490'], nights: ['#14161a'], mark: 'patch' };

function own<T>(rec: Record<string, T>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(rec, key) ? rec[key] : undefined;
}

/**
 * The active config's key for a faction key. A key the config has is itself;
 * another name the shared list knows a faction by ("merc" and "mercenaries"
 * are independent) gives that faction when the config has it. Anything else
 * comes back as it was.
 */
export function factionKey(archetype: FactionArchetype): FactionArchetype {
  const factions = getAvatarConfig().factions;
  if (own(factions, archetype)) return archetype;
  const id = factionId(archetype);
  return id && own(factions, id) ? id : archetype;
}

/** The active config's faction, a plain grey patch when it has no such faction. */
export function factionLook(archetype: FactionArchetype): FactionLook {
  return own(getAvatarConfig().factions, factionKey(archetype)) ?? FALLBACK;
}

/** Faction keys of the active config, in order. */
export function factionNames(): FactionArchetype[] {
  return Object.keys(getAvatarConfig().factions);
}

export function factionMark(archetype: FactionArchetype): CreedMark {
  return factionLook(archetype).mark;
}

export function factionJewel(archetype: FactionArchetype, shade = 0): string {
  const ink = factionLook(archetype);
  return ink.jewels[Math.min(shade, ink.jewels.length - 1)]!;
}

export function factionNight(archetype: FactionArchetype, shade = 0): string {
  const ink = factionLook(archetype);
  return ink.nights[Math.min(shade, ink.nights.length - 1)]!;
}

/** Seed-stable creed pick, no RNG stream (identity goldens stay put). Undefined when the config has none. */
export function factionFromSeed(seed: number): FactionArchetype | undefined {
  const names = factionNames();
  if (!names.length) return undefined;
  let n = Math.imul(seed | 0, 374761393) ^ ((seed | 0) >>> 13);
  n = Math.imul(n ^ (n >>> 16), 1274126177);
  return names[(n >>> 0) % names.length]!;
}

export function isFactionArchetype(s: string | undefined | null): s is FactionArchetype {
  return !!s && !!own(getAvatarConfig().factions, factionKey(s));
}

/** The faction whose `colorways` include this clothing palette key (job colorways stay untagged). */
export function factionFromColorway(key: string | undefined): FactionArchetype | undefined {
  if (!key) return undefined;
  for (const [name, f] of Object.entries(getAvatarConfig().factions)) {
    if (f.colorways?.includes(key)) return name;
  }
  return undefined;
}

/** Clothing palette key dyed in a faction's colours (shade 1 = its second colorway, when it has one). */
export function factionColorwayKey(archetype: FactionArchetype, shade = 0): string {
  const ways = factionLook(archetype).colorways;
  if (!ways?.length) return `faction_${factionKey(archetype)}`;
  return ways[Math.min(shade, ways.length - 1)]!;
}
