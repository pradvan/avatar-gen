// universe-gen (the MultiPirates universe, a private repo): copy this file into a kit or a game, do not edit it there
// The one list every kit and game of this universe is held to: its six factions, the cockpits (four ships and a car), the ship
// types, the rooms a ship is made of, and the places there are to go. Data only, no drawing: a ship's lines are
// ship-gen's, a cockpit's art cockpit-gen's, a face's avatar-gen's. Each of them carries a copy of this file and a test
// that fails when its own tables say something else.
//
// Names are written the way a sentence would (Settlers, Patrol Craft, The Brig); print them through upper() where a
// game prints capitals. Ids never change: saves and code key on them.

/** Bumped by one on every change to this file's data. A copy says which it is. */
export const VERSION = 6;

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
 * out. trim: her cockpit's fit. hull: her hull's id in ship-gen (the car's too: ship-gen draws her from outside). len: metres. family,
 * glass, door: as a faction's. ink: the colour of her instruments. maker: whose lines she has. field: who flies her.
 * In the order a picker shows them.
 */
export const COCKPITS = {
  cockpit1: { craft: "ship", name: "PC-17", type: "Patrol Craft", trim: "civilian", hull: "civix", len: 17.7, family: "round", glass: "bubble", door: "plug", ink: "#ffb030", role: "war", maker: "settlers", field: ["settlers", "independent"] },
  cockpit6: { craft: "ship", name: "DE-32", type: "Destroyer Escort", trim: "utility", hull: "takoma", len: 32.3, family: "straight", glass: "bomber", door: "blast", ink: "#3cdc64", role: "war", maker: "nomads", field: ["nomads", "settlers"] },
  cockpit4: { craft: "ship", name: "FF-37", type: "Frigate", trim: "military", hull: "silvrado", len: 37.4, family: "round", glass: "bands", door: "iris", ink: "#ff5040", role: "war", maker: "pirates", field: ["pirates", "cult"] },
  cockpit5: { craft: "ship", name: "PG-27", type: "Patrol Gunboat", trim: "luxury", hull: "aurum", len: 27.4, family: "straight", glass: "raked", door: "double", ink: "#ffd890", role: "war", maker: "corp", field: ["corp", "independent"] },
  car: { craft: "car", name: "HC-5", type: "Hardtop Cruiser", trim: "civilian", hull: "hardtop", len: 5.4, family: "round", glass: "wrap", door: "hinged", ink: "#22b0a4", role: "trade", maker: "settlers", field: ["settlers", "independent"] },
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

/**
 * What each cockpit is painted in, dark to light: hull (the cabin walls), frame (the window frames; from outside, her
 * hull plating), steel (the fittings), accent (the hazard stripes; from outside, her trim) and face (her dials). One
 * place for them, so the cockpit inside, the ship outside and a portrait's backdrop are the same colours.
 */
export const COCKPIT_PAINT = {
  cockpit1: {
    hull: ["#0a0706", "#140e0c", "#1e1512", "#2a1d19", "#382722", "#48332c", "#5e443a"],
    frame: ["#13080d", "#2e1510", "#47221a", "#79463b", "#9f5f4d", "#c49186", "#ecc8b8"],
    steel: ["#120f10", "#221d1f", "#3a3336", "#5b5256", "#7a7173", "#9c9596", "#d4cfd0"],
    accent: ["#1a0e08", "#c8782c", "#f0b070"], face: "#0c0a0b",
  },
  cockpit6: {
    hull: ["#06070b", "#0d0f15", "#14171f", "#1c202b", "#262b38", "#323848", "#434a5e"],
    frame: ["#0b0d14", "#1e2638", "#34405a", "#4a5a7c", "#5c6d91", "#8494b6", "#c4cfe6"],
    steel: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"],
    accent: ["#1a1206", "#d89a1c", "#f2c040"], face: "#0a0c0a",
  },
  cockpit4: {
    hull: ["#050506", "#0b090a", "#111112", "#191a1b", "#212121", "#2c2a29", "#3a3634"],
    frame: ["#0b090a", "#2a201c", "#56443b", "#6f5951", "#816962", "#98857b", "#c9b9ad"],
    steel: ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#585858", "#716865", "#9a9290"],
    accent: ["#140606", "#b8281c", "#e85040"], face: "#080606",
  },
  cockpit5: {
    hull: ["#05060a", "#0a0c13", "#10131c", "#171b26", "#1f2532", "#2a3140", "#384154"],
    frame: ["#0a0c10", "#1c2228", "#2e3842", "#46525e", "#5e6c78", "#8a98a4", "#cfd8de"],
    steel: ["#140f06", "#2c210c", "#4e3a14", "#7a5a1e", "#a8822c", "#d4ac48", "#f4dc90"],
    accent: ["#140f06", "#a8822c", "#f4dc90"], face: "#d8ccaa",
  },
  car: {
    hull: ["#071615", "#0d2624", "#163a37", "#20524c", "#2e6c63", "#44897d", "#68aa9b"],
    frame: ["#121418", "#2a2e36", "#4c535e", "#7a828e", "#a6aeb8", "#d2d8de", "#f4f6f8"],
    steel: ["#24272c", "#3a3e44", "#52575e", "#6c7178", "#868b92", "#a2a6ac", "#c0c3c7"],
    accent: ["#2a0808", "#c02428", "#ff9480"], face: "#050c06",
  },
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
export const UNIVERSE = { VERSION, FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, PLACE_KINDS, PLACES };
