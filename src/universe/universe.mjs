// universe-gen (the MultiPirates universe, a private repo): copy this file into a kit or a game, do not edit it there
// The one list every kit and game of this universe is held to: its six factions, the cockpits (four ships and a car), the ship
// types, the rooms a ship is made of, and the places there are to go. Data only, no drawing: a ship's lines are
// ship-gen's, a cockpit's art cockpit-gen's, a face's avatar-gen's. Each of them carries a copy of this file and a test
// that fails when its own tables say something else.
//
// Names are written the way a sentence would (Settlers, Patrol Craft, The Brig); print them through upper() where a
// game prints capitals. Ids never change: saves and code key on them.

/** Bumped by one on every change to this file's data. A copy says which it is. */
export const VERSION = 4;

/**
 * The six factions. colour: the one colour a side is known by everywhere (flags, names, standings). emblem: its sign in
 * words. mark: the shape it wears on the chest. home: its home station. family, glass, door: how it builds its ships
 * (rounded or straight hulls, the canopy's cut, how the airlock opens).
 */
export const FACTIONS = {
  settlers: { name: "Settlers", short: "SET", colour: "#6ecf7a", emblem: "shield and sprout", mark: "leaf", motto: "WE CAME TO BUILD. WE STAY TO KEEP IT.", home: "Settlers Home", family: "round", glass: "bubble", door: "plug" },
  corp: { name: "Corp", short: "CORP", colour: "#3d8fd4", emblem: "hexagon and chevrons", mark: "rank", motto: "EVERY SECTOR IS AN ASSET.", home: "Corp Home", family: "straight", glass: "raked", door: "blast" },
  pirates: { name: "Pirates", short: "PIR", colour: "#c83a48", emblem: "triangle and skull", mark: "sash", motto: "TAKE WHAT FLIES. BURN WHAT DOES NOT.", home: "Pirates Home", family: "round", glass: "bands", door: "iris" },
  cult: { name: "Cult", short: "CULT", colour: "#8a4ec8", emblem: "triangle and eye", mark: "medallion", motto: "THE GATE WATCHES. WE ANSWER.", home: "Cult Home", family: "round", glass: "slit", door: "iris" },
  nomads: { name: "Nomads", short: "NOM", colour: "#d4893a", emblem: "diamond and compass star", mark: "wrap", motto: "NO HOME BUT THE WAY.", home: "Nomads Home", family: "straight", glass: "bomber", door: "blast" },
  independent: { name: "Mercenaries", short: "MERC", colour: "#7a8490", emblem: "square and crossed blades", mark: "patch", motto: "FREEPORT IS OURS. THE REST IS PAY.", home: "Freeport", family: "straight", glass: "plain", door: "double" },
};

/** Other ids the sixth faction goes by. Resolve any id through factionId(). */
export const FACTION_ALIAS = { merc: "independent", mercenaries: "independent" };

/** Paint a ship wears over a faction's lines without being a faction of its own. The police fly Corp hulls. */
export const LIVERIES = {
  police: { name: "Police", short: "POL", colour: "#1e5aff", base: "corp" },
};

/** What a ship is for. The word is what a register prints. */
export const ROLES = { trade: "Merchant", war: "Warship", law: "Patrol" };

/** The cuts of cockpit glass, the ways an airlock opens, the two families of hull lines, the four cockpit trims. */
export const GLASS = ["bubble", "raked", "plain", "bands", "slit", "bomber", "wrap"];
export const DOORS = ["plug", "blast", "iris", "double", "hinged"];
export const FAMILIES = ["round", "straight"];
export const TRIMS = ["civilian", "utility", "military", "luxury"];

/** The rooms a ship is made of, and what a panel calls each. crewed: it needs a crew, and so air, to work. */
export const ROOMS = {
  bridge: { name: "Bridge", label: "BRIDGE", crewed: true },
  reactor: { name: "Reactor", label: "REACTOR", crewed: false },
  engine: { name: "Engine", label: "ENGINE", crewed: false },
  weapons: { name: "Weapons", label: "GUNS", crewed: true },
  fuel: { name: "Fuel", label: "FUEL", crewed: false },
  cargo: { name: "Cargo", label: "CARGO", crewed: false },
  crew: { name: "Crew", label: "CREW", crewed: true },
};

/**
 * The cockpits: four ships and a space car. craft: "ship" or "car" (a car is not a ship: SHIP_COCKPITS and SHIP_IDS
 * leave it out). name: her designation (the type's letters and her length in metres). type: the designation spelled
 * out. trim: her cockpit's fit. hull: her hull's id in ship-gen, null while ship-gen draws none. len: metres. family,
 * glass, door: as a faction's. ink: the colour of her instruments. maker: whose lines she has. field: who flies her.
 * In the order a picker shows them.
 */
export const COCKPITS = {
  cockpit1: { craft: "ship", name: "PC-17", type: "Patrol Craft", trim: "civilian", hull: "civix", len: 17.7, family: "round", glass: "bubble", door: "plug", ink: "#ffb030", role: "war", maker: "settlers", field: ["settlers", "independent"] },
  cockpit6: { craft: "ship", name: "DE-32", type: "Destroyer Escort", trim: "utility", hull: "takoma", len: 32.3, family: "straight", glass: "bomber", door: "blast", ink: "#3cdc64", role: "war", maker: "nomads", field: ["nomads", "settlers"] },
  cockpit4: { craft: "ship", name: "FF-37", type: "Frigate", trim: "military", hull: "silvrado", len: 37.4, family: "round", glass: "bands", door: "iris", ink: "#ff5040", role: "war", maker: "pirates", field: ["pirates", "cult"] },
  cockpit5: { craft: "ship", name: "PG-27", type: "Patrol Gunboat", trim: "luxury", hull: "aurum", len: 27.4, family: "straight", glass: "raked", door: "double", ink: "#ffd890", role: "war", maker: "corp", field: ["corp", "independent"] },
  car: { craft: "car", name: "HC-5", type: "Hardtop Cruiser", trim: "civilian", hull: null, len: 5.4, family: "round", glass: "wrap", door: "hinged", ink: "#22b0a4", role: "trade", maker: "settlers", field: ["settlers", "independent"] },
};

/**
 * The ship types, smallest first. len: metres. role: a key of ROLES. maker: who builds her (the paint and lines she
 * wears unless someone else flies her). field: who flies her, the maker first. livery: paint she always wears.
 */
export const SHIP_TYPES = {
  shuttle: { name: "Shuttle", len: 8, role: "trade", maker: "settlers", field: ["settlers", "independent"] },
  courier: { name: "Courier", len: 10, role: "trade", maker: "nomads", field: ["nomads", "independent"] },
  tug: { name: "Tug", len: 13, role: "trade", maker: "pirates", field: ["pirates", "nomads"] },
  fighter: { name: "Fighter", len: 15, role: "war", maker: "pirates", field: ["pirates", "cult", "corp"] },
  cutter: { name: "Cutter", len: 15, role: "law", maker: "corp", field: ["corp"], livery: "police" },
  interceptor: { name: "Interceptor", len: 19, role: "law", maker: "corp", field: ["corp"], livery: "police" },
  hauler: { name: "Hauler", len: 20, role: "trade", maker: "pirates", field: ["pirates", "nomads", "settlers"] },
  gunship: { name: "Gunship", len: 21, role: "war", maker: "pirates", field: ["pirates", "corp", "cult"] },
  freighter: { name: "Freighter", len: 26, role: "trade", maker: "nomads", field: ["nomads", "settlers"] },
  corvette: { name: "Corvette", len: 27, role: "war", maker: "corp", field: ["corp", "cult"] },
  destroyer: { name: "Destroyer", len: 30, role: "war", maker: "corp", field: ["corp", "cult"] },
  tanker: { name: "Tanker", len: 30, role: "trade", maker: "nomads", field: ["nomads", "corp"] },
  bulker: { name: "Bulker", len: 33, role: "trade", maker: "settlers", field: ["settlers", "nomads"] },
  frigate: { name: "Frigate", len: 35, role: "war", maker: "corp", field: ["corp", "cult"] },
  cruiser: { name: "Cruiser", len: 42, role: "war", maker: "cult", field: ["cult", "corp"] },
};

/** The cockpits that are ships (the space car is not), in COCKPITS order. */
export const SHIP_COCKPITS = Object.keys(COCKPITS).filter((id) => COCKPITS[id].craft === "ship");

/** Every ship there is: the types, then the cockpit ships (by cockpit id). The space car is not a ship. */
export const SHIP_IDS = [...Object.keys(SHIP_TYPES), ...SHIP_COCKPITS];

/** The kinds of place. A region, a station and a planet are flown to; a deck is walked. */
export const PLACE_KINDS = ["region", "station", "planet", "deck"];

/**
 * The atlas: every place, by id. kind: a PLACE_KINDS word. in: the place it stands in (a deck on its station, a
 * station in its region), or null. owner: the faction whose it is, or null. ships: the ships a deck is set aboard.
 * about: one line on what it is.
 */
export const PLACES = {
  // the regions of space
  deep: { name: "Open Space", kind: "region", in: null, owner: null, about: "Empty space between the lanes." },
  lane: { name: "Shipping Lane", kind: "region", in: null, owner: null, about: "Traffic, advertising boards and the law." },
  belt: { name: "Asteroid Belt", kind: "region", in: null, owner: null, about: "Rock and ore, and the mines cut into it." },
  yard: { name: "Scrapyard", kind: "region", in: null, owner: null, about: "Dead ships waiting for the breakers." },
  depot: { name: "Fuel Depot", kind: "region", in: null, owner: null, about: "Tank farms adrift: one spark sets off the lot." },
  field: { name: "Minefield", kind: "region", in: null, owner: null, about: "Mines left over from an old war." },
  // the station and the planets
  freeport: { name: "Freeport", kind: "station", in: "lane", owner: "independent", about: "The mercenaries' port on the lane, open to anyone who pays the berth." },
  dust: { name: "Dust", kind: "planet", in: null, owner: null, about: "A desert world of ore camps under a hard sun." },
  frost: { name: "Frost", kind: "planet", in: null, owner: null, about: "An ice world: stations in the polar dusk." },
  // the decks: aboard Freeport
  hangar: { name: "Hangar Bay", kind: "deck", in: "freeport", owner: null, about: "Freeport's dock, where every ship is boarded." },
  arrivals: { name: "Arrivals Hall", kind: "deck", in: "freeport", owner: null, about: "Freeport's passenger hall." },
  admin: { name: "Admin Deck", kind: "deck", in: "freeport", owner: null, about: "Freeport's offices, over the long drop." },
  brig: { name: "The Brig", kind: "deck", in: "freeport", owner: null, about: "Freeport's cells." },
  // the decks: out in the regions
  boarding: { name: "Boarding Action", kind: "deck", in: "lane", owner: null, ships: ["cockpit4", "cockpit6"], about: "Two ships alongside in the lane, joined by airlock tubes." },
  shipbreakers: { name: "Shipbreakers", kind: "deck", in: "yard", owner: null, about: "A hulk in the scrapyard, half stripped." },
  tankfarm: { name: "Tank Farm", kind: "deck", in: "depot", owner: null, about: "The tank deck of a fuel depot." },
  rockmine: { name: "Rock Mine", kind: "deck", in: "belt", owner: null, about: "A mine cut into a rock of the belt." },
  // the decks: on the planets
  dustworks: { name: "Dustworks", kind: "deck", in: "dust", owner: null, about: "A mining camp on Dust." },
  icestation: { name: "Ice Station", kind: "deck", in: "frost", owner: null, about: "A station on Frost." },
};

/** A name in capitals, as a game with a capitals-only font prints it. */
export const upper = (name) => String(name).toUpperCase();

/** The faction id for any id or alias ("merc" gives "independent"); null when there is no such faction. */
export function factionId(key) {
  const k = String(key || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(FACTIONS, k) ? k : Object.prototype.hasOwnProperty.call(FACTION_ALIAS, k) ? FACTION_ALIAS[k] : null;
}

/** A faction by any id or alias, with its id: { id, name, short, colour, ... }; null when there is none. */
export function factionOf(key) {
  const id = factionId(key);
  return id ? { id, ...FACTIONS[id] } : null;
}

/**
 * A ship by any of her names: a type id ("corvette"), a cockpit id ("cockpit4"), her hull id ("silvrado") or her
 * designation ("FF-37"). Returns { id, kind: "type" | "cockpit", ...her record }; null when there is no such ship.
 */
export function shipOf(key) {
  const k = String(key || "");
  const low = k.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(SHIP_TYPES, low)) return { id: low, kind: "type", ...SHIP_TYPES[low] };
  for (const id of Object.keys(COCKPITS)) {
    const c = COCKPITS[id];
    if (id === low || (c.hull && c.hull === low) || c.name.toLowerCase() === low) return { id, kind: "cockpit", ...c };
  }
  return null;
}

/** The ids of the places of a kind, in atlas order. */
export const placesOf = (kind) => Object.keys(PLACES).filter((id) => PLACES[id].kind === kind);

/** The ids of the decks that stand in a place (straight in it, not deeper). */
export const decksIn = (place) => Object.keys(PLACES).filter((id) => PLACES[id].kind === "deck" && PLACES[id].in === place);

/** Where a place is: its own id, then what it stands in, outward. whereIs("hangar") is ["hangar", "freeport", "lane"]. */
export function whereIs(place) {
  const out = [];
  const has = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(PLACES, id); // "toString" is not a place
  for (let id = place; has(id) && !out.includes(id); id = PLACES[id].in) out.push(id);
  return out;
}

/** The region of space a place is in (itself when it is one); null for a place on a planet or with none. */
export function regionOf(place) {
  const id = whereIs(place).find((p) => PLACES[p].kind === "region");
  return id || null;
}

/** Everything in one object, for a caller that wants to walk it. */
export const UNIVERSE = { VERSION, FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, PLACE_KINDS, PLACES };
