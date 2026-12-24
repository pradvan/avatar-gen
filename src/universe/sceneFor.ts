/**
 * sceneFor: the backdrop for a ship or a place of the shared list (universe.mjs, beside this file).
 *
 *   portraitParamsOf(id)                                        // the backdrop the seed rolls, as ever
 *   { ...portraitParamsOf(id), backgroundType: sceneFor({ cockpit: 'FF-37' }) }   // in her cockpit
 *   { ...portraitParamsOf(id), backgroundType: sceneFor({ place: 'dustworks' }) } // on Dust
 *
 * The scenes it names are never rolled by a seed: asking is the only way to them.
 */

import { getAvatarConfig } from '../config/active';
import { BUILTIN_BACKGROUNDS } from '../config/drawable';
import type { BackgroundType } from '../portrait/PortraitTypes';
import { PLACES, SHIP_COCKPITS, shipOf, whereIs, type PlaceId } from './universe.mjs';

export interface SceneAsk {
  /** A cockpit ship by any of her names: her cockpit id ("cockpit4"), hull id ("silvrado") or designation ("FF-37"). */
  cockpit?: string | null;
  /** A place of the list's atlas by id: "dust", "hangar", "brig", "belt"... */
  place?: string | null;
}

/**
 * The scenes a place of the atlas is painted as, the best first. A place not here (a deck, mostly) takes the scene of
 * what it stands in: the Dustworks is on Dust, the Brig is aboard Freeport.
 */
const PLACE_SCENES: Record<string, readonly string[]> = {
  dust: ['dust', 'planet'],
  frost: ['frost', 'planet'],
  hangar: ['hangarbay', 'hangar'],
  freeport: ['freeport', 'station'],
};
/** A world with no scene of its own yet (Tide, Cinder, Verdance): a planet in the window. */
const PLANET_SCENES: readonly string[] = ['planet'];
/** Open space, whichever region of it. */
const REGION_SCENES: readonly string[] = ['nebula'];
/** Aboard a big ship that is a place of her own (the carrier): her hangar deck. */
const SHIP_SCENES: readonly string[] = ['hangar', 'station'];
/** A cockpit the list has no scene of its own for (another ship). */
const ANY_COCKPIT = 'cockpit';

/** The scenes painted for the ships and places of the list, none of them rolled by a seed. */
export const UNIVERSE_SCENES: readonly string[] = [...SHIP_COCKPITS, 'car', 'dust', 'frost', 'hangarbay', 'freeport'];

const own = (rec: object, key: string) => Object.prototype.hasOwnProperty.call(rec, key);

/**
 * The scene name for a cockpit ship or a place of the shared list, to pass as backgroundType.
 *
 * cockpit: one of the four cockpit ships or the space car gives her own cockpit; any other ship gives the plain cockpit.
 * place: Dust, Frost, the station or the hangar gives its own scene, another world the plain planet; a deck gives the scene of what it stands in
 * (dustworks is dust, arrivals is freeport); a region of space, or a deck out in one, gives nebula; a big ship that is a
 * place of her own (the carrier) gives the plain hangar.
 * With both, the cockpit wins: the sitter is aboard.
 *
 * It only names what the active config can paint, falling back to a plainer scene of the same kind (planet for
 * dust, station for freeport). It gives undefined when the list has no such ship or place, or the config no scene
 * for it; as a backgroundType that leaves the seed's own backdrop.
 */
export function sceneFor(ask: SceneAsk = {}): BackgroundType | undefined {
  const scenes = getAvatarConfig().scenes;
  const can = (name: string) => BUILTIN_BACKGROUNDS.includes(name) || (own(scenes, name) && typeof scenes[name] === 'function');
  if (ask.cockpit) {
    const ship = shipOf(ask.cockpit);
    if (ship && ship.kind === 'cockpit' && can(ship.id)) return ship.id;
    if (ship && can(ANY_COCKPIT)) return ANY_COCKPIT;
  }
  if (ask.place && own(PLACES, ask.place)) {
    for (const id of whereIs(ask.place as PlaceId)) {
      const named = PLACE_SCENES[id] ?? (PLACES[id].kind === 'region' ? REGION_SCENES : PLACES[id].kind === 'planet' ? PLANET_SCENES : PLACES[id].kind === 'ship' ? SHIP_SCENES : []);
      const scene = named.find(can);
      if (scene) return scene;
    }
  }
  return undefined;
}
