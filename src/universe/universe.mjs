// universe-gen (the MultiPirates universe, a private repo): copy this file into a kit or a game, do not edit it there
// The one list every kit and game of this universe is held to: its six factions, the cockpits (four ships and a car), the ship
// types (each with a cockpit of her own), the rooms a ship is made of, the places there are to go, and the way between them (universes, galaxies, star
// systems, the links a ship jumps along and the wormholes between universes). Data only, no drawing: a ship's lines are
// ship-gen's, a cockpit's art cockpit-gen's, a face's avatar-gen's. Each of them carries a copy of this file and a test
// that fails when its own tables say something else.
//
// Names are written the way a sentence would (Settlers, Patrol Craft, The Brig); print them through upper() where a
// game prints capitals. Ids never change: saves and code key on them.

/** Bumped by one on every change to this file's data. A copy says which it is. */
export const VERSION = 18;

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

/**
 * What a side paints her ships in, dark to light: plating (her hull from outside; inside, her window frames), trim (her
 * stripes) and lamp (the light in her ports). police is the livery's. One place for them: the ship outside and a type's
 * cabin inside are the same colours.
 */
export const SHIP_PAINT = {
  settlers: { plating: ["#0d130f", "#1b281e", "#2f4233", "#4a634d", "#6d8a6c", "#9cb894", "#d8e8cc"], trim: ["#3d2a0c", "#d08a2a", "#ffd07a"], lamp: "#fff2b0" },
  corp: { plating: ["#0a0e1a", "#161f33", "#24324e", "#394e70", "#587398", "#86a2c0", "#c8dcea"], trim: ["#6a2a14", "#c8541e", "#ffa050"], lamp: "#ffe9a8" },
  pirates: { plating: ["#140b0e", "#2b1517", "#4a211c", "#6e3324", "#965032", "#c07a4c", "#eab884"], trim: ["#3a3a30", "#8a8a70", "#e8e4c0"], lamp: "#7dffd8" },
  cult: { plating: ["#08070d", "#13111b", "#201d2c", "#322e42", "#4b465e", "#6f6a84", "#a29eb4"], trim: ["#5a0f1c", "#b01e2c", "#ff5a48"], lamp: "#ff8a6a" },
  nomads: { plating: ["#12100a", "#272213", "#433a1f", "#655a2e", "#8c7f44", "#b6a868", "#e6da9c"], trim: ["#17404a", "#2e7a84", "#7fd4d0"], lamp: "#ffd98a" },
  independent: { plating: ["#0b0c0e", "#17191d", "#272b31", "#3b4048", "#555c66", "#7b838e", "#b3bac2"], trim: ["#3a2e08", "#c8a020", "#f4dc6a"], lamp: "#fff2b0" },
  police: { plating: ["#0a0e16", "#1a2230", "#39465a", "#7e8ea2", "#c2ccd6", "#e6ecf2", "#ffffff"], trim: ["#0c2a8a", "#1e5aff", "#8ab4ff"], lamp: "#fff2b0" },
};

/**
 * Every ship type's own cockpit, by type id: one cockpit a type, whoever flies her (another side repaints it: cabinPaint).
 * after: the working vehicle her windows and her instruments are taken from. trim: her cockpit's fit. ink: the colour of
 * her instruments. tint: a colour her frames are warmed with and how much of it (0 to 1), so two ships of one maker are
 * not one colour; null for her maker's plain plating.
 */
export const TYPE_COCKPITS = {
  shuttle: { after: "Minibus", trim: "civilian", ink: "#ffb84a", tint: null },
  courier: { after: "Bush plane", trim: "utility", ink: "#7fe0a0", tint: null },
  tug: { after: "Harbour tug", trim: "utility", ink: "#ff9a3c", tint: null },
  fighter: { after: "Birdcage fighter", trim: "military", ink: "#ff5040", tint: ["#5a1418", 0.3] },
  cutter: { after: "Police helicopter", trim: "utility", ink: "#6ab8ff", tint: null },
  interceptor: { after: "Jet fighter", trim: "military", ink: "#8ad0ff", tint: ["#9ab0d0", 0.25] },
  hauler: { after: "Cab-over truck", trim: "utility", ink: "#ffc040", tint: ["#a8641c", 0.3] },
  gunship: { after: "Attack helicopter", trim: "military", ink: "#9ad84a", tint: ["#2a2c22", 0.5] },
  freighter: { after: "Cargo plane", trim: "utility", ink: "#e8c860", tint: ["#b0541c", 0.3] },
  corvette: { after: "Patrol boat", trim: "military", ink: "#5ad0e0", tint: null },
  destroyer: { after: "High speed train", trim: "military", ink: "#ff7a40", tint: ["#8a94a0", 0.4] },
  tanker: { after: "Supertanker", trim: "utility", ink: "#b8e060", tint: ["#4a6a3a", 0.3] },
  bulker: { after: "Combine harvester", trim: "civilian", ink: "#f0d040", tint: ["#c8a020", 0.3] },
  frigate: { after: "Airliner", trim: "luxury", ink: "#70d8c8", tint: ["#141c40", 0.35] },
  cruiser: { after: "Battleship", trim: "military", ink: "#c890ff", tint: null },
};

/** The fittings of a type's cabin, dark to light, and her dial face: the same in every paint. */
export const CABIN_STEEL = ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#5b5b5b", "#737373", "#9c9596"];
export const CABIN_FACE = "#0a0c0a";

/** Whose paint a type wears when side flies her (her maker's when none is named): a SHIP_PAINT key. Her livery is worn only on her maker's own. */
export function paintId(type, side) {
  const t = SHIP_TYPES[type]; if (!t) return null;
  const f = factionId(side) || (side === "police" ? "police" : t.maker);
  if (f === "police") return "police";
  return t.livery && f === t.maker ? t.livery : f;
}

/**
 * A type's cabin paint when side flies her, as COCKPIT_PAINT has a cockpit's: hull (her cabin walls: the darkest tones of
 * the plating), frame (the plating itself, warmed by her tint), steel, accent (her side's trim) and face. null for no such type.
 */
export function cabinPaint(type, side) {
  const id = paintId(type, side); if (!id) return null;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
  const p = SHIP_PAINT[id], tint = TYPE_COCKPITS[type].tint, walls = SHIP_PAINT[LIVERIES[id] ? LIVERIES[id].base : id].plating;
  const d = walls.map((c) => (tint ? mix(c, mix(tint[0], "#000000", 0.6), tint[1] * 0.4) : c));
  return {
    hull: [mix(d[0], "#000000", 0.45), d[0], mix(d[0], d[1], 0.5), d[1], mix(d[1], d[2], 0.5), d[2], mix(d[2], d[3], 0.6)],
    frame: tint ? p.plating.map((c) => mix(c, tint[0], tint[1])) : [...p.plating],
    steel: [...CABIN_STEEL], accent: [...p.trim], face: CABIN_FACE,
  };
}

/** The cockpits that are ships (the space car is not), in COCKPITS order. */
export const SHIP_COCKPITS = Object.keys(COCKPITS).filter((id) => COCKPITS[id].craft === "ship");

/** Every ship there is: the types, then the cockpit ships (by cockpit id). The space car is not a ship. */
export const SHIP_IDS = [...Object.keys(SHIP_TYPES), ...SHIP_COCKPITS];

/**
 * The universes. home is the one the six sides fight over; each other one is reached through a wormhole (WORMHOLES).
 * about: one line on what it is.
 */
export const UNIVERSES = {
  home: { name: "Home", about: "Six sides, one lane, and a war whose sectors change hands every week." },
  tidewar: { name: "Tidewar", about: "A world of coasts and fleets." },
  crush: { name: "Crush Depth", about: "A sea war, on the water and under it." },
};

/**
 * The galaxies, by id. universe: which it is in. zone: what you are in for there (safe, contested, lawless). at: its
 * middle on a map of its universe, [x, y] as parts of the map's width and height, y down.
 */
export const GALAXIES = {
  front: { name: "The Front", universe: "home", zone: "contested", at: [0.63, 0.43] },
  crossing: { name: "The Crossing", universe: "home", zone: "contested", at: [0.385, 0.25] },
  homestead: { name: "The Homestead", universe: "home", zone: "safe", at: [0.87, 0.24] },
  drift: { name: "The Drift", universe: "home", zone: "safe", at: [0.85, 0.7] },
  shoals: { name: "The Red Shoals", universe: "home", zone: "lawless", at: [0.14, 0.24] },
  coasts: { name: "The Coasts", universe: "tidewar", zone: "contested", at: [0.5, 0.5] },
  deepwater: { name: "Deep Water", universe: "crush", zone: "contested", at: [0.5, 0.5] },
};

/** The star systems, by id. galaxy: which it is in. at: where in its galaxy, [x, y] in a circle of radius 1, y down. */
export const SYSTEMS = {
  sixnames: { name: "Six Names", galaxy: "front", at: [0.27, 0.1] },
  lantern: { name: "Lantern", galaxy: "crossing", at: [0.22, 0.2] },
  milenine: { name: "Mile Nine", galaxy: "homestead", at: [0.04, 0.12] },
  ochre: { name: "Ochre", galaxy: "drift", at: [0.38, 0.42] },
  hesper: { name: "Hesper", galaxy: "drift", at: [-0.32, -0.34] },
  stormlight: { name: "Stormlight", galaxy: "shoals", at: [0.3, -0.24] },
  lastberth: { name: "Last Berth", galaxy: "front", at: [-0.44, 0.02] },
  pilotlight: { name: "Pilot Light", galaxy: "crossing", at: [-0.44, 0.34] },
  gravel: { name: "Gravel", galaxy: "drift", at: [0.28, -0.42] },
  fleetwater: { name: "Fleetwater", galaxy: "coasts", at: [0, 0] },
  homewaters: { name: "Home Waters", galaxy: "deepwater", at: [0, 0] },
};

/**
 * The links a ship jumps along, each a pair of systems, either way. The rule they were drawn by: systems of one galaxy
 * link to each other, and each galaxy links to its two nearest (a galaxy of several systems by the one that fits).
 */
export const LINKS = [
  ["lantern", "sixnames"], ["lantern", "stormlight"], ["sixnames", "milenine"], ["sixnames", "stormlight"],
  ["sixnames", "ochre"], ["milenine", "hesper"], ["ochre", "hesper"],
  ["sixnames", "lastberth"], ["lantern", "pilotlight"], ["ochre", "gravel"], ["hesper", "gravel"],
];

/** The wormholes, by the universe each leads to. from: the home system it stands in. to: the system it comes out in. */
export const WORMHOLES = {
  tidewar: { from: "stormlight", to: "fleetwater" },
  crush: { from: "sixnames", to: "homewaters" },
};

/** The kinds of place. A region, a station and a planet are flown to; a deck is walked; a ship is a big ship that is a place of her own (CAPITALS has her under the same id): flown to, and walked aboard. */
export const PLACE_KINDS = ["region", "station", "planet", "deck", "ship"];

/**
 * The atlas: every place, by id. kind: a PLACE_KINDS word. in: the place it stands in (a deck on its station, a
 * station in its region), or null. system: the star system it is in, where it is in one (what stands in it is there
 * too: systemOf). owner: the faction whose it is, or null. ships: the ships a deck is set aboard.
 * over: the planet a big ship is at home over. She sails: where she stands for a mission is stationOf(), and where
 * she is on a day when nobody says is whereOn(). about: one line on what it is.
 */
export const PLACES = {
  // the regions of space
  deep: { name: "Open Space", kind: "region", in: null, owner: null, about: "Empty space between the lanes." },
  lane: { name: "Shipping Lane", kind: "region", in: null, system: "milenine", owner: null, about: "Traffic, advertising boards and the law." },
  belt: { name: "Asteroid Belt", kind: "region", in: null, system: "gravel", owner: null, about: "Rock and ore, and the mines cut into it." },
  yard: { name: "Scrapyard", kind: "region", in: null, system: "lastberth", owner: null, about: "Dead ships waiting for the breakers." },
  depot: { name: "Fuel Depot", kind: "region", in: null, system: "pilotlight", owner: null, about: "Tank farms adrift: one spark sets off the lot." },
  field: { name: "Minefield", kind: "region", in: null, system: "milenine", owner: null, about: "Mines left over from an old war." },
  // the station and the planets
  freeport: { name: "Freeport", kind: "station", in: "lane", system: "lantern", owner: "independent", about: "The mercenaries' port on the lane, open to anyone who pays the berth." },
  dust: { name: "Dust", kind: "planet", in: null, system: "ochre", owner: null, about: "A desert world of ore camps under a hard sun." },
  frost: { name: "Frost", kind: "planet", in: null, system: "milenine", owner: null, about: "An ice world: stations in the polar dusk." },
  tide: { name: "Tide", kind: "planet", in: null, system: "stormlight", owner: null, about: "A storm-wrapped sea world of islands: six fleets in orbit, the war fought below (Landfall)." },
  cinder: { name: "Cinder", kind: "planet", in: null, system: "hesper", owner: null, about: "A lava world close to its star: foundries on black rock, beside rivers of fire." },
  verdance: { name: "Verdance", kind: "planet", in: null, system: "hesper", owner: null, about: "A garden world of farms and fens, and the water the Reach drinks." },
  // the decks: aboard Freeport
  hangar: { name: "Hangar Bay", kind: "deck", in: "freeport", owner: null, about: "Freeport's dock, where every ship is boarded." },
  arrivals: { name: "Arrivals Hall", kind: "deck", in: "freeport", owner: null, about: "Freeport's passenger hall." },
  admin: { name: "Admin Deck", kind: "deck", in: "freeport", owner: null, about: "Freeport's offices, over the long drop." },
  brig: { name: "The Brig", kind: "deck", in: "freeport", owner: null, about: "Freeport's cells." },
  cantina: { name: "The Cantina", kind: "deck", in: "freeport", owner: null, about: "Freeport's bar, where all six sides drink." },
  // the decks: out in the regions
  boarding: { name: "Boarding Action", kind: "deck", in: "lane", owner: null, ships: ["cockpit4", "cockpit6"], about: "Two ships alongside in the lane, joined by airlock tubes." },
  shipbreakers: { name: "Shipbreakers", kind: "deck", in: "yard", owner: null, about: "A hulk in the scrapyard, half stripped." },
  tankfarm: { name: "Tank Farm", kind: "deck", in: "depot", owner: null, about: "The tank deck of a fuel depot." },
  rockmine: { name: "Rock Mine", kind: "deck", in: "belt", owner: null, about: "A mine cut into a rock of the belt." },
  // the decks: on the planets
  dustworks: { name: "Dustworks", kind: "deck", in: "dust", owner: null, about: "A mining camp on Dust." },
  icestation: { name: "Ice Station", kind: "deck", in: "frost", owner: null, about: "A station on Frost." },
  breakwater: { name: "Breakwater", kind: "deck", in: "tide", owner: null, about: "A landing camp on an island of Tide, behind its sea wall." },
  foundry: { name: "Foundry", kind: "deck", in: "cinder", owner: null, about: "A foundry on Cinder, cast beside a river of fire." },
  greenwater: { name: "Greenwater", kind: "deck", in: "verdance", owner: null, about: "A water works in the fens of Verdance." },
  // the big ships that are places of their own
  kestrel: { name: "HSC-07 Kestrel", kind: "ship", in: null, system: "ochre", over: "dust", owner: null, about: "A drop carrier, at home over Dust, her walkers in the hangar. She sails to wherever the drop is." },
};

/** The kinds of world there are, as the planet kit draws them from the ground and from space. */
export const WORLD_TYPES = ["temperate", "gas_giant", "rocky", "water", "desert", "ice", "jungle", "toxic", "volcanic", "swamp", "tundra", "savanna", "ash"];

/** What can be in a world's air: what falls, blows, or drifts. */
export const AIRS = ["none", "rain", "snow", "sand", "toxic_rain", "dust", "embers", "spores"];

/**
 * How far along the people of a place are, 1 to 3: what their things are made of and what they run on. It is not
 * how many of them there are (that is SETTLEMENTS): a frontier settlement and a frontier city are both built of what was
 * to hand, and a high village is small and new.
 */
export const TECHS = {
  1: { id: "frontier", name: "Frontier", about: "Built of what was to hand: brick, timber and sheet, lanterns, wheels on dirt." },
  2: { id: "settled", name: "Settled", about: "A working town: concrete and steel, street lamps, satellites overhead, ground cars that hover." },
  3: { id: "high", name: "High", about: "Glass and light: lit towers, flying traffic, signs that never go dark." },
};

/** Every trade a town can have a house for, in the order they are counted. */
export const TRADES = ["market", "repair", "cantina", "clonelab", "spaceport", "arena", "bountyboard", "hairsalon", "accessories", "casino", "droneparlour", "recruiting", "school"];

/**
 * How big a place people live in is, smallest first: seven sizes, each with its number (size, 1 to 7), what it
 * looks like from the ground, and the trades found there (a bigger place has all the trades of a smaller one). A
 * kit that draws a town draws it to this scale; a game that lets you walk into a shop finds only these shops; a
 * game where a town grows (Tidewar, Landfall) grows it up these steps, by these names.
 */
export const SETTLEMENTS = {
  settlement: { size: 1, name: "Settlement", about: "A few huts and a landing mark. Open sky all round.", trades: /* @__PURE__ */ TRADES.slice(0, 3) },
  village: { size: 2, name: "Village", about: "One street of low houses and a mast or two.", trades: /* @__PURE__ */ TRADES.slice(0, 5) },
  town: { size: 3, name: "Town", about: "A few streets, some of it three floors high.", trades: /* @__PURE__ */ TRADES.slice(0, 7) },
  city: { size: 4, name: "City", about: "Blocks behind the shops and a cluster of towers.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
  metropolis: { size: 5, name: "Metropolis", about: "Towers in every direction, taller than the view from the street.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
  megacity: { size: 6, name: "Megacity", about: "Towers on towers, joined by bridges; the sky is a strip between them.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
  hive: { size: 7, name: "Hive", about: "One building from horizon to horizon. Nobody alive has seen its ground.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
};

/** A settlement by its id or its size (1 to 7): { id, size, name, about, trades }; null when there is none. */
export function settlementOf(key) {
  const id = typeof key === "number" ? Object.keys(SETTLEMENTS).find((k) => SETTLEMENTS[k].size === key) : String(key || "").toLowerCase();
  return id && Object.prototype.hasOwnProperty.call(SETTLEMENTS, id) ? { id, ...SETTLEMENTS[id] } : null;
}

/**
 * How much grows and lives wild on a world, least first: five steps, each with its number (level, 0 to 4). It is
 * apart from who has settled there: a hive can stand on a barren rock, and a teeming world can have nobody on it.
 */
export const WILDLIFE = {
  barren: { level: 0, name: "Barren", about: "Nothing grows and nothing flies. Rock, ice or ash." },
  sparse: { level: 1, name: "Sparse", about: "A plant here and there, and a bird now and then." },
  patchy: { level: 2, name: "Patchy", about: "Stands of growth with open ground between, and birds over them." },
  lush: { level: 3, name: "Lush", about: "Green most of the way across; flocks, and things in the air at dusk." },
  teeming: { level: 4, name: "Teeming", about: "Overgrown. Something moves wherever you look." },
};

/** A step of WILDLIFE by its id or its level (0 to 4): { id, level, name, about }; null when there is none. */
export function wildlifeOf(key) {
  const id = typeof key === "number" ? Object.keys(WILDLIFE).find((k) => WILDLIFE[k].level === key) : String(key || "").toLowerCase();
  return id && Object.prototype.hasOwnProperty.call(WILDLIFE, id) ? { id, ...WILDLIFE[id] } : null;
}

/**
 * What each planet of the atlas is, the same in every kit and game that goes there. type: a WORLD_TYPES word, the
 * ground and the sky. air: an AIRS word, what is in the air there most days. hour: the hour of its day it is known
 * by (0 to 24). set: the id of its tile set, where a game lays the ground out in tiles (a deck's "ground:").
 * tech: a TECHS number, how far along its people are. settlement: a SETTLEMENTS id, how big the place you land at is.
 * wildlife: a WILDLIFE id, how much grows and lives wild there.
 * Every planet in PLACES has an entry, and nothing else does.
 */
export const WORLDS = {
  dust: { type: "desert", air: "dust", hour: 15, set: "dust", tech: 1, settlement: "settlement", wildlife: "sparse" },
  frost: { type: "ice", air: "snow", hour: 18.6, set: "frost", tech: 2, settlement: "village", wildlife: "barren" },
  tide: { type: "water", air: "rain", hour: 11, set: "tide", tech: 2, settlement: "town", wildlife: "patchy" },
  cinder: { type: "volcanic", air: "embers", hour: 19.5, set: "cinder", tech: 2, settlement: "town", wildlife: "barren" },
  verdance: { type: "jungle", air: "spores", hour: 9, set: "verdance", tech: 2, settlement: "village", wildlife: "teeming" },
};

/** What a planet is: { id, name, about, system, owner, type, air, hour, set, decks }; null when the atlas has no such planet. */
export function worldOf(key) {
  const id = String(key || "").toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(WORLDS, id)) return null;
  const p = PLACES[id];
  return { id, name: p.name, about: p.about, system: p.system || null, owner: p.owner, ...WORLDS[id], decks: Object.keys(PLACES).filter((d) => PLACES[d].kind === "deck" && PLACES[d].in === id) };
}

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

const own = (o, id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(o, id);

/** The star system a place is in: its own, or that of what it stands in; null when it is in none (open space). */
export function systemOf(place) {
  const id = whereIs(place).find((p) => PLACES[p].system);
  return id ? PLACES[id].system : null;
}

/** The universe of a system, a galaxy or a place; null when there is none. */
export function universeOf(key) {
  const sys = own(SYSTEMS, key) ? key : own(GALAXIES, key) ? null : systemOf(key);
  const gal = sys ? SYSTEMS[sys].galaxy : own(GALAXIES, key) ? key : null;
  return gal ? GALAXIES[gal].universe : null;
}

/** The ids of the systems of a galaxy, in list order. */
export const systemsIn = (galaxy) => Object.keys(SYSTEMS).filter((id) => SYSTEMS[id].galaxy === galaxy);

/** The ids of the places that are in a system (deep inside counts), in atlas order. */
export const placesIn = (system) => Object.keys(PLACES).filter((id) => systemOf(id) === system);

/** Where a ship can go from a system in one leg: [{ to, kind: "jump" | "wormhole", via }], via the wormhole's id. */
export function legsFrom(system) {
  const out = [];
  for (const [a, b] of LINKS) { if (a === system) out.push({ to: b, kind: "jump" }); else if (b === system) out.push({ to: a, kind: "jump" }); }
  for (const id of Object.keys(WORMHOLES)) { const w = WORMHOLES[id]; if (w.from === system) out.push({ to: w.to, kind: "wormhole", via: id }); else if (w.to === system) out.push({ to: w.from, kind: "wormhole", via: id }); }
  return out;
}

/**
 * The way from one system to another, the fewest legs first: [{ from, to, kind, via }]. a and b are system ids or
 * place ids. [] when they are the same system; null when either is nowhere or there is no way.
 */
export function route(a, b) {
  const A = own(SYSTEMS, a) ? a : systemOf(a), B = own(SYSTEMS, b) ? b : systemOf(b);
  if (!A || !B) return null;
  if (A === B) return [];
  const came = new Map([[A, null]]), queue = [A];
  while (queue.length) {
    const at = queue.shift();
    for (const leg of legsFrom(at)) {
      if (came.has(leg.to)) continue;
      came.set(leg.to, { from: at, ...leg });
      if (leg.to === B) { const legs = []; for (let l = came.get(B); l; l = came.get(l.from)) legs.unshift(l); return legs; }
      queue.push(leg.to);
    }
  }
  return null;
}

// ---------- the index: one address, one seed and one plain description for everything, in every game ----------

/**
 * What rolls on a street or flies low over it, smallest first. len: metres. ground: it keeps to the road. drive: what
 * it rides on at each tech level (TECHS). ship: the ship it is, by any name shipOf knows, when it is one. paint:
 * "civil" (any colour its owner liked) or "side" (its owner's faction paint). The ship kit draws every one of these;
 * the planet kit puts them in its streets and skies.
 */
export const VEHICLES = {
  buggy: { name: "Buggy", len: 2.9, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, paint: "civil" },
  groundcar: { name: "Ground Car", len: 3.6, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, paint: "civil" },
  van: { name: "Van", len: 4.4, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, paint: "civil" },
  hardtop: { name: "Hardtop Cruiser", len: 5.4, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "car", paint: "civil" },
  shuttle: { name: "Shuttle", len: 8, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "shuttle", paint: "side" },
  courier: { name: "Courier", len: 10, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "courier", paint: "side" },
  hauler: { name: "Hauler", len: 20, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "hauler", paint: "side" },
};

/**
 * The rooms of a big ship or a building: more kinds than the seven a small ship is cut into (ROOMS, which stay as
 * they are). as: the small-ship room it counts as when a kit has only those seven. crewed: it needs air to work.
 */
export const BIG_ROOMS = {
  bridge: { name: "Bridge", as: "bridge", crewed: true },
  warroom: { name: "War Room", as: "bridge", crewed: true },
  engineering: { name: "Engineering", as: "reactor", crewed: true },
  hangar: { name: "Hangar Deck", as: "cargo", crewed: true },
  airlock: { name: "Airlock", as: "cargo", crewed: false },
  ready: { name: "Ready Room", as: "crew", crewed: true },
  quarters: { name: "Quarters", as: "crew", crewed: true },
  berths: { name: "Crew Quarters", as: "crew", crewed: true },
  heads: { name: "Heads and Showers", as: "crew", crewed: true },
  mess: { name: "Mess Hall", as: "crew", crewed: true },
  medbay: { name: "Medbay", as: "crew", crewed: true },
  lounge: { name: "Observation Lounge", as: "crew", crewed: true },
  sim: { name: "Sim Room", as: "crew", crewed: true },
  market: { name: "Market", as: "cargo", crewed: true },
  cargo: { name: "Cargo Hold", as: "cargo", crewed: false },
  workshop: { name: "Workshop", as: "cargo", crewed: true },
  range: { name: "Firing Range", as: "weapons", crewed: true },
  magazine: { name: "Magazine", as: "weapons", crewed: false },
  corridor: { name: "Corridor", as: "crew", crewed: true },
  lift: { name: "Lift", as: "crew", crewed: true },
  empty: { name: "Empty Room", as: "cargo", crewed: false },
};

/**
 * The capital ships: too big for a type, each her own. name: her designation. len: metres. hull: her hull's id in
 * the ship kit. decks: her decks by number, top first (0 is the bridge, up the island). rooms: [id, a BIG_ROOMS kind,
 * deck] for each. lifts: each lift and the decks it stops at. mounts: [id, class, a gun kind of the ship kit]. game:
 * the game you walk her in. maker: null until the lore says whose she is.
 */
export const CAPITALS = {
  kestrel: {
    name: "HSC-07", type: "Drop Carrier", hull: "kestrel", len: 275, maker: null, role: "war", game: "hardstep", drives: 4, airlocks: 3,
    decks: { 0: "Bridge", 1: "Crew Deck", 2: "Hangar Deck", 3: "Supply Deck" },
    rooms: [
      ["bridge", "bridge", 0],
      ["war", "warroom", 1], ["corridor", "corridor", 1], ["quarters", "quarters", 1], ["berths", "berths", 1], ["heads", "heads", 1], ["mess", "mess", 1],
      ["sim", "sim", 1], ["medbay", "medbay", 1], ["lounge", "lounge", 1], ["empty-1a", "empty", 1],
      ["hangar", "hangar", 2], ["ready", "ready", 2], ["passage", "corridor", 2], ["engineering", "engineering", 2],
      ["airlock-1", "airlock", 2], ["airlock-2", "airlock", 2], ["airlock-3", "airlock", 2],
      ["market", "market", 3], ["cargo", "cargo", 3], ["range", "range", 3], ["spine3", "corridor", 3], ["workshop", "workshop", 3], ["magazine", "magazine", 3], ["empty-3a", "empty", 3],
    ],
    lifts: { fore1: [1, 2, 3], fore2: [1, 3], freight: [3, 2], island: [1, 0], aft: [1, 2, 3] },
    mounts: [["mount-a", "main", "cannon"], ["mount-b", "main", "cannon"], ["mount-x", "main", "cannon"], ["mount-aa1", "aa", "cannon"], ["mount-aa2", "aa", "cannon"], ["mount-aa3", "aa", "cannon"], ["mount-aa4", "aa", "cannon"], ["cells", "cells", "missile"]],
    fixtures: { sim: ["pod"], lounge: ["tv"], mess: ["tv"], quarters: ["mirror"] },
    about: "A drop carrier: walkers in her hangar, three airlocks in her bow face, an island to starboard.",
  },
};

/**
 * The things in a room that you walk up to and use. opens: the small game it opens (null: it only plays or shows).
 * common: it may stand in any building or ship. A thing that is not common stands only where BUILDINGS or a ship's
 * own fixtures put it: not everything is everywhere.
 */
export const FIXTURES = {
  tv: { name: "TV", opens: "snn", common: true },
  counter: { name: "Counter", opens: null, common: true },
  mirror: { name: "Mirror", opens: "looks", common: false },
  clonetank: { name: "Clone Tank", opens: "body", common: false },
  barberchair: { name: "Barber's Chair", opens: "hair", common: false },
  rack: { name: "Clothes Rack", opens: "clothes", common: false },
  desk: { name: "Recruiting Desk", opens: "sides", common: false },
  trainer: { name: "Training Rig", opens: "skills", common: false },
  trophies: { name: "Trophy Wall", opens: "trophies", common: false },
  pod: { name: "Drone Pod", opens: "scrapship", common: false },
  dronebay: { name: "Drone Bay", opens: "hangar", common: false },
  board: { name: "Bounty Board", opens: null, common: false },
  stall: { name: "Stall", opens: null, common: false },
};

/**
 * A house for each trade (TRADES): what it is called, the things inside it (FIXTURES, beside the common ones), the
 * deck that is its inside where one is built (a PLACES deck id), and whether its door opens yet. A building that is
 * not open is drawn shut and has no inside: it opens when its level is built.
 */
export const BUILDINGS = {
  market: { name: "Market", fixtures: ["stall"], deck: null, open: false },
  repair: { name: "Repair Shop", fixtures: [], deck: null, open: false },
  cantina: { name: "Cantina", fixtures: ["trophies"], deck: "cantina", open: true },
  clonelab: { name: "Clone Lab", fixtures: ["clonetank", "mirror"], deck: null, open: false },
  spaceport: { name: "Spaceport", fixtures: [], deck: "hangar", open: true },
  arena: { name: "Arena", fixtures: [], deck: null, open: false },
  bountyboard: { name: "Bounty Office", fixtures: ["board"], deck: null, open: false },
  hairsalon: { name: "Hair Salon", fixtures: ["barberchair", "mirror"], deck: null, open: false },
  accessories: { name: "Clothes Shop", fixtures: ["rack", "mirror"], deck: null, open: false },
  casino: { name: "Casino", fixtures: [], deck: null, open: false },
  droneparlour: { name: "Drone Parlour", fixtures: ["pod", "dronebay"], deck: null, open: false },
  recruiting: { name: "Recruiting Office", fixtures: ["desk"], deck: null, open: false },
  school: { name: "Training School", fixtures: ["trainer"], deck: null, open: false },
};

/** The fixtures a building of a trade may hold: its own and the common ones. */
export const fixturesIn = (trade) => own(BUILDINGS, trade) ? [...BUILDINGS[trade].fixtures, ...Object.keys(FIXTURES).filter((f) => FIXTURES[f].common)] : [];

/** The ships that stand on a deck, by the deck's id (the Hangar Bay parks every one, a few each round). Not in PLACES, so a page that wants only the atlas does not carry the fleet. */
export const PARKED = { hangar: SHIP_IDS, shipbreakers: ["courier"] };

/**
 * A game's own maps, by "game/map": the place in the atlas each one is. hour: the time of day it is fought at, when
 * the map fixes one. sure: false while the pairing is a guess the owner has not judged. at: the spot on that world
 * the map is, as the last word of its address (mapAddress): a map is its own spot, named for itself and not for a
 * town, and two maps on one world are two spots. A drop onto a map stays shut until it is sure and has a spot.
 */
export const MAPS = {
  "hardstep/dust": { game: "hardstep", place: "dust", at: "hardstep-dust", sure: true },
  "hardstep/frost": { game: "hardstep", place: "frost", at: "hardstep-frost", sure: true },
  "hardstep/night": { game: "hardstep", place: "dust", at: "hardstep-night", hour: 23, sure: true },
};

/** The address of a map's spot on its world: mapAddress("hardstep/night") is "ochre/dust/hardstep-night"; null while the map has no spot, or is no map. */
export const mapAddress = (map) => (own(MAPS, map) && MAPS[map].at ? addressOf(MAPS[map].place, MAPS[map].at) : null);

/** The seed of the universe: every seedOf starts from it. It never changes. */
export const SEED = 0x4d50; // "MP"

/**
 * The address of a thing: its system, the places it stands in from the outside in, then the thing itself, joined
 * by "/". addressOf("hangar") is "lantern/lane/freeport/hangar"; addressOf("dust", "cantina") is "ochre/dust/cantina";
 * addressOf("dust", "cantina", 2) is the second cantina there. Open space has the system "deep". null when there is
 * no such place.
 */
export function addressOf(place, thing, n) {
  const way = whereIs(place);
  if (!way.length) return null;
  const parts = [systemOf(place) || "deep", ...way.reverse()];
  if (thing != null && thing !== "") parts.push(String(thing) + (n > 1 ? "." + Math.floor(n) : ""));
  return parts.join("/");
}

/**
 * An address read back: { address, system, places (outside in), place (the innermost), thing, n }; null when it
 * names no place of the atlas. A thing is whatever follows the last place: a trade, a vehicle, a ship, a fixture.
 */
export function parseAddress(address) {
  const parts = String(address || "").split("/").filter(Boolean);
  if (parts.length < 2) return null;
  const system = parts[0], places = [];
  let i = 1;
  while (i < parts.length && own(PLACES, parts[i]) && (places.length ? PLACES[parts[i]].in === places[places.length - 1] : true)) places.push(parts[i++]); // "cantina" on Dust is a trade, not Freeport's deck
  if (!places.length || i < parts.length - 1) return null;
  const place = places[places.length - 1];
  if ((systemOf(place) || "deep") !== system || whereIs(place).reverse().join("/") !== places.join("/")) return null;
  let thing = null, n = 1;
  if (i < parts.length) { const m = /^(.*?)(?:\.(\d+))?$/.exec(parts[i]); thing = m[1]; n = m[2] ? +m[2] : 1; }
  return { address: parts.join("/"), system, places, place, thing, n };
}

/**
 * The seed of an address: a whole number from 0 to 2^32 - 1, the same on every machine and in every game, for as
 * long as the address is spelled the same. salt: a second number for a second roll at the same address.
 */
export function seedOf(address, salt = 0) {
  let h = (0x811c9dc5 ^ SEED ^ Math.imul(salt | 0, 0x9e3779b1)) >>> 0;
  const s = String(address);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12; h = Math.imul(h, 0x297a2d39) >>> 0; h ^= h >>> 15;
  return h >>> 0;
}

/**
 * Everything the list knows at an address: { address, seed, system, place (its id), placeRec, world (the planet's
 * settings, when it is on one), kind, thing, rec }. kind is "place" with no thing (rec: her CAPITALS record when the
 * place is a big ship), else "room" (a room aboard a big ship, by its id), "map" (a game's map at its spot: rec is
 * its MAPS row with its id), "building" (a trade), "vehicle", "ship", "capital" (a big ship named at a world: where
 * she stands when she has sailed there), "fixture" or "thing" (the list has no record of it: it still has its seed).
 */
export function entryOf(address) {
  const a = parseAddress(address);
  if (!a) return null;
  const planet = a.places.find((p) => PLACES[p].kind === "planet");
  const out = { address: a.address, seed: seedOf(a.address), system: a.system, place: a.place, placeRec: PLACES[a.place], world: planet && own(WORLDS, planet) ? { id: planet, ...WORLDS[planet] } : null, kind: "place", thing: a.thing, n: a.n, rec: null };
  const cap = own(CAPITALS, a.place) ? CAPITALS[a.place] : null;
  if (a.thing == null) { if (cap) out.rec = cap; return out; }
  const t = a.thing, room = cap && cap.rooms.find((r) => r[0] === t);
  if (room) { out.kind = "room"; out.rec = { id: room[0], kind: room[1], deck: room[2], ...BIG_ROOMS[room[1]] }; }
  else if (Object.keys(MAPS).some((id) => MAPS[id].place === a.place && MAPS[id].at === t)) { const id = Object.keys(MAPS).find((k) => MAPS[k].place === a.place && MAPS[k].at === t); out.kind = "map"; out.rec = { id, ...MAPS[id] }; }
  else if (own(BUILDINGS, t)) { out.kind = "building"; out.rec = BUILDINGS[t]; }
  else if (own(VEHICLES, t)) { out.kind = "vehicle"; out.rec = VEHICLES[t]; }
  else if (own(CAPITALS, t)) { out.kind = "capital"; out.rec = CAPITALS[t]; }
  else if (own(FIXTURES, t)) { out.kind = "fixture"; out.rec = FIXTURES[t]; }
  else if (shipOf(t)) { out.kind = "ship"; out.rec = shipOf(t); }
  else out.kind = "thing";
  return out;
}

/** The kinds of model there are: what a kit hands a game so the game can draw the same thing its own way. */
export const MODEL_KINDS = ["ship", "building", "place"];

/**
 * What is wrong with a model, as a list of plain sentences; [] when it is sound. A model is data with no pixels:
 * { kind, id, address, seed, size: { w, h } (metres), levels: [{ id, name }], rooms: [{ id, kind, level, x, y, w, h }]
 * (metres, on their level), links: [[room, room]], lifts: [{ id, levels: [...] }], fixtures: [{ id, kind, room }],
 * and for a building or a place: tech (1 to 3), damage (0 to 4), growth (0 to 4), open }. Every kit that makes one
 * and every game that reads one runs this in its tests.
 */
export function checkModel(m) {
  const bad = [];
  if (!m || typeof m !== "object") return ["not a model"];
  if (!MODEL_KINDS.includes(m.kind)) bad.push("kind is not one of " + MODEL_KINDS.join(", "));
  if (typeof m.id !== "string" || !m.id) bad.push("no id");
  if (!Number.isInteger(m.seed) || m.seed < 0 || m.seed > 0xffffffff) bad.push("seed is not a whole number from 0 to 2^32 - 1");
  if (m.address != null && m.seed !== seedOf(m.address)) bad.push("seed is not the seed of its address");
  if (!m.size || !(m.size.w > 0) || !(m.size.h > 0)) bad.push("no size in metres");
  const levels = Array.isArray(m.levels) ? m.levels : [], rooms = Array.isArray(m.rooms) ? m.rooms : [];
  if (!levels.length) bad.push("no levels");
  const lv = new Set(levels.map((l) => l && l.id)), ids = new Set();
  if (lv.size !== levels.length) bad.push("two levels share an id");
  const kinds = m.kind === "ship" ? { ...ROOMS, ...BIG_ROOMS } : null;
  for (const r of rooms) {
    if (!r || typeof r.id !== "string") { bad.push("a room has no id"); continue; }
    if (ids.has(r.id)) bad.push("two rooms are called " + r.id);
    ids.add(r.id);
    if (!lv.has(r.level)) bad.push(r.id + " is on no level");
    if (kinds && !own(kinds, r.kind)) bad.push(r.id + " is of no known kind (" + r.kind + ")");
    if (!(r.w > 0) || !(r.h > 0) || !(r.x >= 0) || !(r.y >= 0)) bad.push(r.id + " has no place on its level");
  }
  for (const l of m.links || []) if (!Array.isArray(l) || !ids.has(l[0]) || !ids.has(l[1])) bad.push("a link joins a room that is not there");
  for (const l of m.lifts || []) { if (!l || !Array.isArray(l.levels) || l.levels.length < 2) bad.push("a lift stops at fewer than two levels"); else for (const s of l.levels) if (!lv.has(s)) bad.push("lift " + l.id + " stops at no level"); }
  if (levels.length > 1 && !(m.lifts || []).length && !(m.links || []).some((l) => { const a = rooms.find((r) => r.id === l[0]), b = rooms.find((r) => r.id === l[1]); return a && b && a.level !== b.level; })) bad.push("more than one level and no way between them");
  for (const f of m.fixtures || []) { if (!f || !own(FIXTURES, f.kind)) bad.push("a fixture of no known kind"); else if (!ids.has(f.room)) bad.push(f.kind + " stands in no room"); }
  if (m.kind !== "ship") {
    if (![1, 2, 3].includes(m.tech)) bad.push("tech is not 1, 2 or 3");
    for (const k of ["damage", "growth"]) if (!(Number.isInteger(m[k]) && m[k] >= 0 && m[k] <= 4)) bad.push(k + " is not 0 to 4");
    if (m.kind === "building") { if (typeof m.open !== "boolean") bad.push("open is not said"); if (!own(BUILDINGS, m.trade)) bad.push("of no trade"); else for (const f of m.fixtures || []) if (own(FIXTURES, f.kind) && !fixturesIn(m.trade).includes(f.kind)) bad.push("a " + f.kind + " does not belong in a " + m.trade); }
  }
  return bad;
}

// ---------- the doors: where one game hands the pilot to the next (ONE-WORLD-PLAN W7) ----------

/**
 * The ways a place is shown, and the game that shows it. street: the walk along a town's street (land, step out, walk
 * to the doors); the planet kit draws it and it is part of Canopy Down (the owner, 2026-12-23). space: flying, over a place. deck: a deck from above. aboard: inside a big ship. ground: a map on a
 * world, fought on foot or in a walker.
 */
export const VIEWS = { street: "canopy-down", space: "canopy-down", deck: "deckfire", aboard: "hardstep", ground: "hardstep" };

/**
 * The kinds of door, each with the view it is found in and the view it leads to. The way back is the same door the
 * other way round.
 */
export const DOOR_KINDS = {
  enter: { name: "Enter", views: ["street", "deck"], about: "A building's door on the street, into the deck that is its inside." },
  board: { name: "Board", views: ["deck", "space"], about: "A ship parked in a spaceport, out into the space over the place." },
  dock: { name: "Dock", views: ["space", "aboard"], about: "Alongside a big ship, where she stands today, in through her airlock." },
  drop: { name: "Drop", views: ["aboard", "ground"], about: "From a carrier's hangar, down onto a map of the world she stands over." },
};

/** The kinds of place a big ship can stand at: over a world, or alongside a station. Not a region of space, not a deck, not a building. */
export const BERTH_KINDS = ["planet", "station"];

/**
 * The places a big ship can stand at, her home first: the planet she is at home over (PLACES over), then every
 * world and every station of her own universe (BERTH_KINDS), in atlas order. She can travel anywhere: a world needs
 * no map of her game for her to stand over it (there is then a dock and no drop). [] for what is no big ship with a
 * place. stationsOf("kestrel") is ["dust", "freeport", "frost", "tide", "cinder", "verdance"].
 */
export function stationsOf(capital) {
  if (!own(CAPITALS, capital) || !own(PLACES, capital)) return [];
  const home = PLACES[capital].over || null, uni = universeOf(capital);
  return [...(home ? [home] : []), ...Object.keys(PLACES).filter((id) => id !== home && BERTH_KINDS.includes(PLACES[id].kind) && universeOf(id) === uni)];
}

// what an address says of where she stands: a map's spot is that map; her own address is home; any other is the outermost world or station it names
function missionAt(capital, address) {
  const e = entryOf(address);
  if (!e) return null;
  if (e.kind === "map") return { map: e.rec.id };
  if (e.place === capital) return e.thing == null ? {} : null;
  const all = stationsOf(capital), world = parseAddress(address).places.find((p) => all.includes(p));
  return world ? { world } : null;
}

/**
 * Where a big ship stands for a mission. She sails: there is one of her, and the mission says which of her stations
 * she is at. mission: a map's id ("hardstep/frost"), a world's or a station's id ("tide", "freeport"), an address
 * ("milenine/frost", "lantern/lane/freeport/hangar", a map's own, her berth, or her own for home), or { map },
 * { world } or { address }; nothing at all means she is at home. An answer of whereOn is a mission too: it gives the
 * station she is at that day, and null while she is on passage. Nothing here reads a clock or rolls a die: the same
 * mission gives the same answer in every game (whereOn says where she is on a day when there is no mission). Returns
 * { capital, world, system, home (she is at her home station), berth, map }, or null when she does not go there (no
 * such ship, a place that is no world or station, a map of another game or one the list is not sure of). world: the
 * id of the world or the station. berth: her address in the space there, where a pilot docks: her own address at
 * home ("ochre/kestrel"), and the address of the ship named at the place when she has sailed
 * ("milenine/frost/kestrel", "lantern/lane/freeport/kestrel"). Inside she is always her own address, so her rooms
 * and their seeds do not change when she moves. map: the mission's map, or null.
 */
export function stationOf(capital, mission) {
  const all = stationsOf(capital);
  if (!all.length) return null;
  if (mission && typeof mission === "object" && mission.world === null && mission.to != null) return null; // on passage (whereOn): she stands nowhere
  let m = mission && typeof mission === "object" ? mission : own(MAPS, mission) ? { map: mission } : mission == null || mission === "" ? {} : typeof mission === "string" && mission.includes("/") ? { address: mission } : { world: mission };
  if (m.address != null) { const at = missionAt(capital, m.address); if (!at || (m.map != null && m.map !== at.map) || (m.world != null && at.world != null && m.world !== at.world)) return null; m = { ...m, ...at }; }
  let world = all[0], map = null;
  if (m.map != null) { if (!own(MAPS, m.map) || MAPS[m.map].game !== CAPITALS[capital].game || !MAPS[m.map].sure) return null; map = m.map; world = MAPS[map].place; if (m.world != null && m.world !== world) return null; }
  else if (m.world != null) world = m.world;
  if (!all.includes(world)) return null;
  const home = world === all[0];
  return { capital, world, system: systemOf(world), home, berth: home ? addressOf(capital) : addressOf(world, capital), map };
}

/**
 * The first day of the list's calendar, as milliseconds since 1970 (the first of January 2026, 00:00 UTC), and the
 * length of a day. The list reads no clock: a caller hands dayAt its own clock's milliseconds and gets the day number
 * that whereOn and itineraryOf take, a real number (the part after the point is how far through the day it is).
 */
export const EPOCH_MS = 1767225600000;
export const DAY_MS = 86400000;
export const dayAt = (ms) => (ms - EPOCH_MS) / DAY_MS;

/**
 * A big ship's round: where she sails when no mission says, one cycle of it, the same for everyone. { capital, days
 * (the length of the cycle), legs }. A leg is a stay, { at (a station of hers), day (the day of the cycle it begins),
 * days }, or a passage, { from, to, day, days, route (the systems she passes, both ends named) }. Day 0 is the first
 * day of a stay at home. She goes out from home on voyages: each calls at one to three stations nobody has seen this
 * cycle, the first drawn by her own seed and each next one the nearest left, then she comes home; the cycle ends when
 * every station has been called at. A passage follows the jump links (route()) and takes a day a jump, one day at
 * least; a stay is two to four days, at home three to five. Every number is drawn from seedOf(her address, n), so
 * there is no clock and no die in it. null for what is no big ship with a place.
 */
export function cruiseOf(capital) {
  const all = stationsOf(capital);
  if (!all.length) return null;
  const her = addressOf(capital), home = all[0], legs = [], left = all.slice(1).filter((w) => route(home, w));
  let n = 0, day = 0, at = home;
  const roll = (sides) => seedOf(her, ++n) % sides, jumps = (a, b) => route(a, b).length;
  const stay = (days) => { legs.push({ at, day, days }); day += days; };
  const sail = (to) => { const way = route(at, to), days = Math.max(1, way.length); legs.push({ from: at, to, day, days, route: [systemOf(at), ...way.map((l) => l.to)] }); day += days; at = to; };
  do {
    stay(3 + roll(3));
    let calls = 1 + roll(3), i = left.length ? roll(left.length) : -1;
    while (i >= 0 && calls-- > 0) {
      sail(left.splice(i, 1)[0]); stay(2 + roll(3));
      i = -1; for (let k = 0; k < left.length; k++) if (i < 0 || jumps(at, left[k]) < jumps(at, left[i])) i = k;
    }
    if (at !== home) sail(home);
  } while (left.length);
  return { capital, days: day, legs };
}

// the leg of a cruise a day falls in, with how far into the cycle the day is
function legOn(cruise, day) {
  const p = ((day % cruise.days) + cruise.days) % cruise.days, i = cruise.legs.findIndex((l) => p >= l.day && p < l.day + l.days);
  return { p, i: i < 0 ? 0 : i };
}

/**
 * Where a big ship is on a day. day: a day number (dayAt of the caller's clock; whole or not). mission: when there
 * is one it overrides the round, and the answer is stationOf(capital, mission): Hardstep drops where the player
 * picked. With no mission she is on her round (cruiseOf). At a station the answer is stationOf's, with day (the day
 * she arrived), days (how long she stays), left (days until she sails) and next (the station she sails for). On
 * passage it is { capital, world: null, from, to, progress (0 to 1, of the way), route (the systems, both ends
 * named), day (the day she sailed), days (the passage's length), left (days until she arrives) }: she has no berth
 * then, and no door. null for what is no big ship with a place, a day that is no number, or a mission she does not
 * go on.
 */
export function whereOn(capital, day, mission) {
  if (mission != null && mission !== "") return stationOf(capital, mission);
  const cruise = cruiseOf(capital);
  if (!cruise || typeof day !== "number" || !Number.isFinite(day)) return null;
  const { p, i } = legOn(cruise, day), l = cruise.legs[i], began = day - (p - l.day), left = l.day + l.days - p;
  if (l.at) return { ...stationOf(capital, { world: l.at }), day: began, days: l.days, left, next: cruise.legs[(i + 1) % cruise.legs.length].to };
  return { capital, world: null, from: l.from, to: l.to, progress: (p - l.day) / l.days, route: [...l.route], day: began, days: l.days, left };
}

/**
 * The next n stations a big ship calls at after a day, in order (3 when n is not said, 64 at most): [{ ...stationOf's
 * answer, from (the station she comes from), sails (the day she leaves it), arrives (the day she is there), leaves
 * (the day she sails on), in (days from the given day until she arrives) }]. The station she is at on that day is
 * not among them; on passage the first is where she is bound. [] for what is no big ship with a place.
 */
export function itineraryOf(capital, day, n = 3) {
  const cruise = cruiseOf(capital), out = [];
  if (!cruise || cruise.legs.length < 2 || typeof day !== "number" || !Number.isFinite(day)) return out;
  const { p, i } = legOn(cruise, day), many = Math.max(0, Math.min(64, Math.floor(n))), base = day - p;
  for (let k = cruise.legs[i].at ? i + 1 : i; out.length < many; k += 2) { // a passage, then the stay it ends in
    const turn = Math.floor(k / cruise.legs.length) * cruise.days, sail = cruise.legs[k % cruise.legs.length], stay = cruise.legs[(k + 1) % cruise.legs.length];
    const arrives = base + turn + sail.day + sail.days;
    out.push({ ...stationOf(capital, { world: sail.to }), from: sail.from, sails: base + turn + sail.day, arrives, leaves: arrives + stay.days, in: arrives - day });
  }
  return out;
}

/** The seed of a door's film: the same for the door and its way back (the film runs backwards), whatever is on the far side today. */
const doorSeed = (kind, from, far) => seedOf(kind + ":" + from + ">" + far);

function buildDoors() {
  const out = [];
  // a door and its way back; why: the reason it is shut, when it is
  const pair = (kind, from, to, more, why) => {
    const [near, far] = DOOR_KINDS[kind].views, seed = doorSeed(kind, from, more.map || to), shut = why ? { open: false, why } : { open: true };
    out.push({ kind, back: false, from, to, views: [near, far], game: VIEWS[far], seed, ...more, ...shut });
    out.push({ kind, back: true, from: to, to: from, views: [far, near], game: VIEWS[near], seed, ...more, ...shut });
  };
  const flown = (place) => whereIs(place).find((p) => PLACES[p].kind !== "deck"); // the place a ship flies to: the deck's station, the building's world
  // the buildings of each world's town whose doors open: the street outside and the deck inside are one address
  const open = Object.keys(BUILDINGS).filter((t) => BUILDINGS[t].open && BUILDINGS[t].deck);
  for (const w of Object.keys(WORLDS)) for (const t of SETTLEMENTS[WORLDS[w].settlement].trades) if (open.includes(t)) pair("enter", addressOf(w, t), addressOf(w, t), { deck: BUILDINGS[t].deck });
  // where ships stand parked in an open building: on each world that has one, and at the deck's own place
  for (const t of open) { const deck = BUILDINGS[t].deck; if (!own(PARKED, deck) || !PARKED[deck].length) continue;
    for (const w of Object.keys(WORLDS)) if (SETTLEMENTS[WORLDS[w].settlement].trades.includes(t)) pair("board", addressOf(w, t), addressOf(w), { deck });
    pair("board", addressOf(deck), addressOf(flown(deck)), { deck }); }
  // the big ships that are places: a dock at each world and station she can stand at (inside she is always her own address), and
  // a drop onto each map of the game she is walked in, from over that map's world. over: the world she must be standing
  // over for the door to be there (stationOf says where she is for a mission)
  for (const c of Object.keys(CAPITALS)) { if (!own(PLACES, c)) continue; const her = addressOf(c);
    for (const w of stationsOf(c)) pair("dock", stationOf(c, { world: w }).berth, her, { capital: c, over: w });
    for (const id of Object.keys(MAPS)) { const m = MAPS[id]; if (m.game !== CAPITALS[c].game) continue;
      const world = m.sure ? PLACES[m.place].name : null; // a map the list is not sure of leads nowhere yet
      pair("drop", her, world ? addressOf(m.place, m.at) : null, { capital: c, map: id, ...(world ? { over: m.place } : {}) }, world && m.at ? null : world ? "The list puts this map on " + world + " and does not say where on " + world + " the drop lands." : "Which world this map is on is not settled."); } }
  return out;
}

/**
 * The doors between games (DOORS is the ways an airlock opens): every place where one game hands the pilot to the
 * next, each with its way back. kind: a DOOR_KINDS id.
 * back: it is the way back. from, to: addresses (a street door and a dock lead to the same address, seen another
 * way; a drop leads to its map's own spot on its world (mapAddress); one that is shut leads to the world alone, or to null where the list is not sure of the world). views: how the near side and the far side are shown (VIEWS).
 * game: the game that opens on the far side. seed: the seed of the door's film, one for both ways. open: the list is
 * sure of both ends (whether a game has built the crossing is that game's to say); why: what is missing when it is
 * not. deck: the deck that is the inside. capital: the big ship. map: the game's own map (MAPS). over: the world a
 * big ship must be standing over for her door to be there (a world's id, or a station's): she sails, so the list holds her doors at every station and
 * doorsOver(capital, mission) gives the ones that are there for a mission. Worked out from
 * WORLDS, SETTLEMENTS, BUILDINGS, PARKED, CAPITALS and MAPS, so a building that opens or a map that is placed gains
 * its doors with no line added here. Only the first building of a trade in a town is listed; doorsFrom and doorsTo
 * answer for "ochre/dust/cantina.2" by the same rule.
 */
export const DOORWAYS = /* @__PURE__ */ buildDoors();

// a listed door as it stands at the nth building of its kind
const numbered = (d, base, address) => { if (base === address) return d; const sw = (x) => (x === base ? address : x), from = sw(d.from), to = sw(d.to), first = d.back ? to : from; return { ...d, from, to, seed: doorSeed(d.kind, first, d.map || (d.back ? from : to)) }; };
const doorsAt = (end, address, view) => { const a = parseAddress(address); if (!a) return []; const base = a.n > 1 ? a.address.replace(/\.\d+$/, "") : a.address, i = end === "from" ? 0 : 1; return DOORWAYS.filter((d) => d[end] === base && (view == null || d.views[i] === view)).map((d) => numbered(d, base, a.address)); };

/** The doors that lead out of an address, ways back among them; view (a VIEWS id): only those found in that view. [] when there are none. */
export const doorsFrom = (address, view) => doorsAt("from", address, view);

/** The doors that lead to an address; view: only those that show it that way. */
export const doorsTo = (address, view) => doorsAt("to", address, view);

/** The door from one address to another, the way out before the way back; view: the view it is found in. null when there is none. */
export function doorOf(from, to, view) {
  const all = doorsFrom(from, view).filter((d) => d.to === to);
  return all.find((d) => !d.back) || all[0] || null;
}

/** A door's way back (and the way out of a way back); null for what is not a door of the list. */
export function backOf(door) {
  if (!door || !door.views) return null;
  const from = door.to == null ? DOORWAYS.filter((d) => d.from == null) : doorsFrom(door.to, door.views[1]);
  return from.find((d) => d.kind === door.kind && d.back !== door.back && d.to === door.from && (d.map || null) === (door.map || null)) || null;
}

/**
 * A big ship's doors as she stands for a mission (stationOf): the dock where she is and its way back, and the drops
 * onto the maps of the world under her with theirs. Where the world has no map of her game, or she is at a station,
 * there is the dock and no drop. A mission that names a map gives that map's drop alone. [] when she does not go
 * there. For where she is today with no mission, hand it whereOn's answer: doorsOver(capital, whereOn(capital, day))
 * ([] while she is on passage: a ship under way has no door).
 */
export function doorsOver(capital, mission) {
  const at = stationOf(capital, mission);
  return at ? DOORWAYS.filter((d) => d.capital === capital && d.over === at.world && (d.kind !== "drop" || !at.map || d.map === at.map)) : [];
}

/**
 * What crosses a door: the pilot, and nothing else. name: the callsign. face: { seed, picks }, as the face kit reads
 * it. side: a FACTIONS id, or null for none yet. record: { stamps: [address, ...], medals: [id, ...] }, where the
 * pilot has been and what was won. scrap: the shared money, a whole number. A ship, a weapon, a score or a save does
 * not cross: each game keeps its own.
 */
export const PILOT_FIELDS = ["name", "face", "side", "record", "scrap"];

/** The pilot as a door carries it: the five fields and nothing else (a callsign is read as the name; an alias as its side). */
export function pilotOf(p) {
  const o = p && typeof p === "object" ? p : {}, r = o.record && typeof o.record === "object" ? o.record : {}, f = o.face && typeof o.face === "object" ? o.face : {};
  return { name: String(o.name != null ? o.name : o.callsign != null ? o.callsign : ""), face: { seed: f.seed, picks: f.picks && typeof f.picks === "object" ? { ...f.picks } : {} }, side: factionId(o.side), record: { stamps: Array.isArray(r.stamps) ? [...r.stamps] : [], medals: Array.isArray(r.medals) ? [...r.medals] : [] }, scrap: Number.isInteger(o.scrap) && o.scrap > 0 ? o.scrap : 0 };
}

/** What is wrong with a pilot at a door, as a list of plain sentences; [] when it may cross. */
export function checkPilot(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return ["not a pilot"];
  const bad = [];
  for (const k of Object.keys(p)) if (!PILOT_FIELDS.includes(k)) bad.push(k + " does not cross a door");
  if (typeof p.name !== "string" || !/^[A-Z0-9]+( [A-Z0-9]+)*$/.test(p.name) || p.name.length < 3 || p.name.length > 12) bad.push("name is not a callsign (3 to 12 capitals, digits and single spaces)");
  if (!p.face || typeof p.face !== "object" || !Number.isInteger(p.face.seed) || p.face.seed < 1 || p.face.seed > 0x7fffffff) bad.push("face has no seed from 1 to 2^31 - 1");
  else if (p.face.picks != null && (typeof p.face.picks !== "object" || Array.isArray(p.face.picks))) bad.push("face picks are not a table");
  if (p.side !== null && !own(FACTIONS, p.side)) bad.push("side is not one of the six, or null");
  const r = p.record;
  if (!r || typeof r !== "object" || !Array.isArray(r.stamps) || !Array.isArray(r.medals)) bad.push("record has no stamps and medals");
  else { if (r.stamps.some((s) => !parseAddress(s))) bad.push("a stamp is not an address"); if (r.medals.some((m) => typeof m !== "string" || !m)) bad.push("a medal has no id"); }
  if (!Number.isInteger(p.scrap) || p.scrap < 0) bad.push("scrap is not a whole number from 0");
  return bad;
}

/** Everything in one object, for a caller that wants to walk it. */
export const UNIVERSE = { VERSION, UNIVERSES, GALAXIES, SYSTEMS, LINKS, WORMHOLES, FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, SHIP_PAINT, TYPE_COCKPITS, CABIN_STEEL, CABIN_FACE, PLACE_KINDS, PLACES, WORLD_TYPES, AIRS, TECHS, TRADES, SETTLEMENTS, WILDLIFE, WORLDS, VEHICLES, BIG_ROOMS, CAPITALS, FIXTURES, BUILDINGS, PARKED, MAPS, SEED, MODEL_KINDS, VIEWS, DOOR_KINDS, BERTH_KINDS, EPOCH_MS, DAY_MS, DOORWAYS, PILOT_FIELDS };
