// universe-gen: the one list of factions, cockpit ships, ship types, rooms and places.

export type FactionId = "settlers" | "corp" | "pirates" | "cult" | "nomads" | "independent";
export type LiveryId = "police";
export type RoleId = "trade" | "war" | "law";
export type GlassId = "bubble" | "raked" | "plain" | "bands" | "slit" | "bomber" | "wrap";
export type DoorKind = "plug" | "blast" | "iris" | "double" | "hinged";
export type Family = "round" | "straight";
export type Trim = "civilian" | "utility" | "military" | "luxury";
export type CreedMark = "leaf" | "rank" | "sash" | "medallion" | "wrap" | "patch";
export type RoomType = "bridge" | "reactor" | "engine" | "weapons" | "fuel" | "cargo" | "crew";
export type CockpitId = "cockpit1" | "cockpit6" | "cockpit4" | "cockpit5" | "car";
export type HullId = "civix" | "takoma" | "silvrado" | "aurum" | "hardtop";
export type ShipCockpitId = "cockpit1" | "cockpit6" | "cockpit4" | "cockpit5";
export type Craft = "ship" | "car";
export type ShipTypeId = "shuttle" | "courier" | "tug" | "fighter" | "cutter" | "interceptor" | "hauler" | "gunship" | "freighter" | "corvette" | "destroyer" | "tanker" | "bulker" | "frigate" | "cruiser";
export type ShipId = ShipTypeId | ShipCockpitId;
export type PlaceKind = "region" | "station" | "planet" | "deck" | "ship";
export type RegionId = "deep" | "lane" | "belt" | "yard" | "depot" | "field";
export type PlaceId = RegionId | "freeport" | "dust" | "frost" | "tide" | "cinder" | "verdance" | "hangar" | "arrivals" | "admin" | "brig" | "cantina" | "boarding" | "shipbreakers" | "tankfarm" | "rockmine" | "dustworks" | "icestation" | "breakwater" | "foundry" | "greenwater" | "kestrel";

export interface Faction { name: string; short: string; colour: string; emblem: string; mark: CreedMark; motto: string; home: string; family: Family; glass: GlassId; door: DoorKind }
export interface Livery { name: string; short: string; colour: string; base: FactionId }
export interface Room { name: string; label: string; crewed: boolean }
/** Seven shades dark to light; accent is three. */
export interface CockpitPaint { hull: string[]; frame: string[]; steel: string[]; accent: string[]; face: string }
export interface Cockpit { craft: Craft; name: string; type: string; trim: Trim; hull: HullId; len: number; family: Family; glass: GlassId; door: DoorKind; ink: string; role: RoleId; maker: FactionId; field: FactionId[] }
export interface ShipType { name: string; len: number; role: RoleId; maker: FactionId; field: FactionId[]; livery?: LiveryId }
export interface Place { name: string; kind: PlaceKind; in: PlaceId | null; system?: string; owner: FactionId | null; about: string; ships?: ShipId[]; /** The planet a big ship is at home over; she sails: stationOf says where she stands for a mission, whereOn where she is on a day. */ over?: PlaceId }

/** Bumped by one on every change to the data. */
export const VERSION: number;
export const FACTIONS: Record<FactionId, Faction>;
export const FACTION_ALIAS: Record<string, FactionId>;
export const LIVERIES: Record<LiveryId, Livery>;
export const ROLES: Record<RoleId, string>;
export const GLASS: GlassId[];
export const DOORS: DoorKind[];
export const FAMILIES: Family[];
export const TRIMS: Trim[];
export const ROOMS: Record<RoomType, Room>;
/** In the order a ship picker shows them. */
export const COCKPITS: Record<CockpitId, Cockpit>;
/** What each cockpit is painted in: the cabin, the frame (her plating from outside), the fittings, the trim, the dials. */
export const COCKPIT_PAINT: Record<CockpitId, CockpitPaint>;
/** Smallest first. */
export const SHIP_TYPES: Record<ShipTypeId, ShipType>;
/** The types, then the cockpits. */
/** The cockpits that are ships (the space car is not). */
export const SHIP_COCKPITS: ShipCockpitId[];
export const SHIP_IDS: ShipId[];
export type PaintId = FactionId | "police";
export interface ShipPaint { plating: string[]; trim: string[]; lamp: string }
/** What a side paints her ships in (police: the livery's). */
export const SHIP_PAINT: Record<PaintId, ShipPaint>;
export interface TypeCockpit { after: string; trim: Trim; ink: string; tint: [string, number] | null }
/** Every ship type's own cockpit: one a type, whoever flies her. */
export const TYPE_COCKPITS: Record<ShipTypeId, TypeCockpit>;
export const CABIN_STEEL: string[];
export const CABIN_FACE: string;
/** Whose paint a type wears when side flies her (her maker's, or her livery, when none is named). */
export function paintId(type: string, side?: string | null): PaintId | null;
/** A type's cabin paint when side flies her, as COCKPIT_PAINT has a cockpit's. */
export function cabinPaint(type: string, side?: string | null): CockpitPaint | null;
export const PLACE_KINDS: PlaceKind[];
export const PLACES: Record<PlaceId, Place>;
export type WorldType = "temperate" | "gas_giant" | "rocky" | "water" | "desert" | "ice" | "jungle" | "toxic" | "volcanic" | "swamp" | "tundra" | "savanna" | "ash";
export type Air = "none" | "rain" | "snow" | "sand" | "toxic_rain" | "dust" | "embers" | "spores";
export type PlanetId = "dust" | "frost" | "tide" | "cinder" | "verdance";
export type TechLevel = 1 | 2 | 3;
export interface Tech { id: "frontier" | "settled" | "high"; name: string; about: string }
export const TECHS: Record<TechLevel, Tech>;
export type Trade = "market" | "repair" | "cantina" | "clonelab" | "spaceport" | "arena" | "bountyboard" | "hairsalon" | "accessories" | "casino";
export const TRADES: Trade[];
export type SettlementId = "settlement" | "village" | "town" | "city" | "metropolis" | "megacity" | "hive";
export interface Settlement { size: 1 | 2 | 3 | 4 | 5 | 6 | 7; name: string; about: string; trades: Trade[] }
export const SETTLEMENTS: Record<SettlementId, Settlement>;
export function settlementOf(key: string | number): ({ id: SettlementId } & Settlement) | null;
export type WildlifeId = "barren" | "sparse" | "patchy" | "lush" | "teeming";
export interface Wildlife { level: 0 | 1 | 2 | 3 | 4; name: string; about: string }
export const WILDLIFE: Record<WildlifeId, Wildlife>;
export function wildlifeOf(key: string | number): ({ id: WildlifeId } & Wildlife) | null;
export interface World { type: WorldType; air: Air; hour: number; set: string; tech: TechLevel; settlement: SettlementId; wildlife: WildlifeId }
export const WORLD_TYPES: WorldType[];
export const AIRS: Air[];
export const WORLDS: Record<PlanetId, World>;
export function worldOf(key: string): ({ id: PlanetId; name: string; about: string; system: string | null; owner: FactionId | null; decks: PlaceId[] } & World) | null;

export function upper(name: string): string;
/** Any id or alias ("merc") to the faction id; null when there is none. */
export function factionId(key: string | null | undefined): FactionId | null;
export function factionOf(key: string | null | undefined): (Faction & { id: FactionId }) | null;
/** A ship by type id, cockpit id, hull id or designation. */
export function shipOf(key: string | null | undefined): ((ShipType & { id: ShipTypeId; kind: "type" }) | (Cockpit & { id: CockpitId; kind: "cockpit" })) | null;
export function placesOf(kind: PlaceKind): PlaceId[];
export function decksIn(place: PlaceId): PlaceId[];
/** A place, then what it stands in, outward. */
export function whereIs(place: PlaceId): PlaceId[];
export function regionOf(place: PlaceId): RegionId | null;

export type UniverseId = "home" | "tidewar" | "crush";
export type GalaxyId = "front" | "crossing" | "homestead" | "drift" | "shoals" | "coasts" | "deepwater";
export type SystemId = "sixnames" | "lantern" | "milenine" | "ochre" | "hesper" | "stormlight" | "lastberth" | "pilotlight" | "gravel" | "fleetwater" | "homewaters";
export interface Galaxy { name: string; universe: UniverseId; zone: "safe" | "contested" | "lawless"; at: [number, number] }
export interface StarSystem { name: string; galaxy: GalaxyId; at: [number, number] }
export interface Leg { from?: SystemId; to: SystemId; kind: "jump" | "wormhole"; via?: UniverseId }
export const UNIVERSES: Record<UniverseId, { name: string; about: string }>;
export const GALAXIES: Record<GalaxyId, Galaxy>;
export const SYSTEMS: Record<SystemId, StarSystem>;
/** Pairs of systems a ship jumps between, either way. */
export const LINKS: [SystemId, SystemId][];
/** By the universe each leads to. */
export const WORMHOLES: Record<string, { from: SystemId; to: SystemId }>;
/** The system a place is in (its own or that of what it stands in); null in open space. */
export function systemOf(place: string): SystemId | null;
export function universeOf(key: string): UniverseId | null;
export function systemsIn(galaxy: GalaxyId): SystemId[];
export function placesIn(system: SystemId): PlaceId[];
export function legsFrom(system: SystemId): Leg[];
/** The fewest legs from a to b (system or place ids); [] when the same system, null when there is no way. */
export function route(a: string, b: string): Leg[] | null;

// ---------- the index ----------
export type VehicleId = "buggy" | "groundcar" | "van" | "hardtop" | "shuttle" | "courier" | "hauler";
export type Drive = "wheels" | "hover" | "jets";
export interface Vehicle { name: string; len: number; ground: boolean; drive: Record<1 | 2 | 3, Drive>; ship: string | null; paint: "civil" | "side" }
export const VEHICLES: Record<VehicleId, Vehicle>;
export type BigRoomKind = "bridge" | "warroom" | "engineering" | "hangar" | "airlock" | "ready" | "quarters" | "berths" | "heads" | "mess" | "medbay" | "lounge" | "sim" | "market" | "cargo" | "workshop" | "range" | "magazine" | "corridor" | "lift" | "empty";
export const BIG_ROOMS: Record<BigRoomKind, { name: string; as: RoomType; crewed: boolean }>;
export type CapitalId = "kestrel";
export interface Capital { name: string; type: string; hull: string; len: number; maker: FactionId | null; role: string; game: string; drives: number; airlocks: number; decks: Record<number, string>; rooms: [string, BigRoomKind, number][]; lifts: Record<string, number[]>; mounts: [string, string, "cannon" | "beam" | "missile"][]; fixtures: Record<string, FixtureId[]>; about: string }
export const CAPITALS: Record<CapitalId, Capital>;
export type FixtureId = "tv" | "counter" | "mirror" | "clonetank" | "barberchair" | "rack" | "desk" | "trainer" | "trophies" | "pod" | "dronebay" | "board" | "stall";
export const FIXTURES: Record<FixtureId, { name: string; opens: string | null; common: boolean }>;
export type TradeId = "market" | "repair" | "cantina" | "clonelab" | "spaceport" | "arena" | "bountyboard" | "hairsalon" | "accessories" | "casino" | "droneparlour" | "recruiting" | "school";
export const BUILDINGS: Record<TradeId, { name: string; fixtures: FixtureId[]; deck: string | null; open: boolean }>;
export function fixturesIn(trade: string): FixtureId[];
export const PARKED: Record<string, string[]>;
export const MAPS: Record<string, { game: string; place: string; hour?: number; sure: boolean; /** The spot on that world, as the last word of its address: a map is its own spot. */ at?: string }>;
/** The address of a map's spot on its world ("ochre/dust/hardstep-night"); null while it has none. */
export function mapAddress(map: string): string | null;
export const SEED: number;
/** "system/place/.../thing": addressOf("dust", "cantina") is "ochre/dust/cantina". */
export function addressOf(place: string, thing?: string | null, n?: number): string | null;
export interface Address { address: string; system: string; places: string[]; place: string; thing: string | null; n: number }
export function parseAddress(address: string): Address | null;
/** A whole number from 0 to 2^32 - 1, the same everywhere for the same address. */
export function seedOf(address: string, salt?: number): number;
export interface Entry { address: string; seed: number; system: string; place: string; placeRec: unknown; world: unknown; kind: "place" | "room" | "map" | "building" | "vehicle" | "ship" | "capital" | "fixture" | "thing"; thing: string | null; n: number; rec: unknown }
export function entryOf(address: string): Entry | null;
export type ModelKind = "ship" | "building" | "place";
export const MODEL_KINDS: ModelKind[];
export interface Model { kind: ModelKind; id: string; address?: string; seed: number; size: { w: number; h: number }; levels: { id: string | number; name?: string }[]; rooms: { id: string; kind: string; level: string | number; x: number; y: number; w: number; h: number }[]; links?: [string, string][]; lifts?: { id: string; levels: (string | number)[] }[]; fixtures?: { id?: string; kind: FixtureId; room: string }[]; tech?: 1 | 2 | 3; damage?: number; growth?: number; open?: boolean; trade?: TradeId }
/** What is wrong with a model; [] when it is sound. */
export function checkModel(model: unknown): string[];

// ---------- the doors between games ----------
export type ViewId = "street" | "space" | "deck" | "aboard" | "ground";
export type GameId = "canopy-down" | "deckfire" | "hardstep";
/** How a place is shown, and the game that shows it. */
export const VIEWS: Record<ViewId, GameId>;
export type DoorwayKind = "enter" | "board" | "dock" | "drop";
export const DOOR_KINDS: Record<DoorwayKind, { name: string; views: [ViewId, ViewId]; about: string }>;
/** A door between games. open: the list is sure of both ends; why: what is missing when it is not. */
export interface Doorway { kind: DoorwayKind; back: boolean; from: string | null; to: string | null; views: [ViewId, ViewId]; game: GameId; seed: number; open: boolean; why?: string; deck?: PlaceId; capital?: CapitalId; map?: string; /** The world or the station a big ship must be standing at for this door to be there. */ over?: PlaceId }
/** Every door and its way back (DOORS is the ways an airlock opens). */
export const DOORWAYS: Doorway[];
export function doorsFrom(address: string, view?: ViewId): Doorway[];
export function doorsTo(address: string, view?: ViewId): Doorway[];
export function doorOf(from: string, to: string, view?: ViewId): Doorway | null;
export function backOf(door: Doorway): Doorway | null;
/** What sends a big ship somewhere: a map's id, a world's or a station's id, an address, any of them by name, or an answer of whereOn (null while she is on passage). Nothing: she is at home. */
export type Mission = string | { map?: string; world?: PlaceId | null; address?: string } | Passage | null | undefined;
/** Where a big ship stands. world: the world or the station. berth: her address in the space there, where a pilot docks. */
export interface Station { capital: CapitalId; world: PlaceId; system: string | null; home: boolean; berth: string; map: string | null }
/** The kinds of place a big ship can stand at. */
export const BERTH_KINDS: PlaceKind[];
/** The places a big ship can stand at, her home first: every world and station of her universe. */
export function stationsOf(capital: CapitalId | string): PlaceId[];
/** Where a big ship stands for a mission (she sails; no clock, no dice); null when she does not go there. */
export function stationOf(capital: CapitalId | string, mission?: Mission): Station | null;
/** Her doors as she stands for a mission: the dock there and the drops onto the world under her, each with its way back. */
export function doorsOver(capital: CapitalId | string, mission?: Mission): Doorway[];
/** The first day of the list's calendar, in milliseconds since 1970, and a day's length. The list reads no clock. */
export const EPOCH_MS: number;
export const DAY_MS: number;
/** The day number of a clock's milliseconds (a real number): what whereOn and itineraryOf take. */
export function dayAt(ms: number): number;
/** A stay of a big ship's round. day: the day of the cycle it begins. */
export interface CruiseStay { at: PlaceId; day: number; days: number }
/** A passage of her round. route: the systems she passes, both ends named. */
export interface CruisePassage { from: PlaceId; to: PlaceId; day: number; days: number; route: SystemId[] }
/** One cycle of a big ship's round, the same for everyone; null for what is no big ship with a place. */
export function cruiseOf(capital: CapitalId | string): { capital: CapitalId; days: number; legs: (CruiseStay | CruisePassage)[] } | null;
/** At a station on her round. day: the day she arrived; left: days until she sails; next: the station she sails for. */
export interface Call extends Station { day: number; days: number; left: number; next: PlaceId }
/** On passage. progress: 0 to 1 of the way; day: the day she sailed; left: days until she arrives. */
export interface Passage { capital: CapitalId; world: null; from: PlaceId; to: PlaceId; progress: number; route: SystemId[]; day: number; days: number; left: number }
/** Where a big ship is on a day: at a station or on passage. A mission overrides the round and gives stationOf's answer. */
export function whereOn(capital: CapitalId | string, day: number, mission?: Mission): Call | Passage | Station | null;
/** A station she will call at. sails: the day she leaves where she comes from; in: days from the asked day until she arrives. */
export interface PortCall extends Station { from: PlaceId; sails: number; arrives: number; leaves: number; in: number }
/** The next n stations she calls at after a day (3 when not said). */
export function itineraryOf(capital: CapitalId | string, day: number, n?: number): PortCall[];
/** What crosses a door: the pilot and nothing else. */
export interface Pilot { name: string; face: { seed: number; picks?: Record<string, unknown> }; side: FactionId | null; record: { stamps: string[]; medals: string[] }; scrap: number }
export const PILOT_FIELDS: (keyof Pilot)[];
/** The five fields and nothing else, from a pilot as any game keeps it. */
export function pilotOf(pilot: unknown): Pilot;
/** What is wrong with a pilot at a door; [] when it may cross. */
export function checkPilot(pilot: unknown): string[];

export const UNIVERSE: {
  VERSION: number; UNIVERSES: Record<UniverseId, { name: string; about: string }>; GALAXIES: Record<GalaxyId, Galaxy>; SYSTEMS: Record<SystemId, StarSystem>; LINKS: [SystemId, SystemId][]; WORMHOLES: Record<string, { from: SystemId; to: SystemId }>; FACTIONS: Record<FactionId, Faction>; FACTION_ALIAS: Record<string, FactionId>; LIVERIES: Record<LiveryId, Livery>; ROLES: Record<RoleId, string>;
  GLASS: GlassId[]; DOORS: DoorKind[]; FAMILIES: Family[]; TRIMS: Trim[]; ROOMS: Record<RoomType, Room>; COCKPITS: Record<CockpitId, Cockpit>; COCKPIT_PAINT: Record<CockpitId, CockpitPaint>; SHIP_COCKPITS: ShipCockpitId[];
  SHIP_TYPES: Record<ShipTypeId, ShipType>; SHIP_IDS: ShipId[]; SHIP_PAINT: Record<PaintId, ShipPaint>; TYPE_COCKPITS: Record<ShipTypeId, TypeCockpit>; CABIN_STEEL: string[]; CABIN_FACE: string; PLACE_KINDS: PlaceKind[]; PLACES: Record<PlaceId, Place>; WORLD_TYPES: WorldType[]; AIRS: Air[]; TECHS: Record<TechLevel, Tech>; TRADES: Trade[]; SETTLEMENTS: Record<SettlementId, Settlement>; WILDLIFE: Record<WildlifeId, Wildlife>; WORLDS: Record<PlanetId, World>;
  VEHICLES: typeof VEHICLES; BIG_ROOMS: typeof BIG_ROOMS; CAPITALS: typeof CAPITALS; FIXTURES: typeof FIXTURES; BUILDINGS: typeof BUILDINGS; PARKED: typeof PARKED; MAPS: typeof MAPS; SEED: number; MODEL_KINDS: ModelKind[]; VIEWS: typeof VIEWS; DOOR_KINDS: typeof DOOR_KINDS; BERTH_KINDS: PlaceKind[]; EPOCH_MS: number; DAY_MS: number; DOORWAYS: Doorway[]; PILOT_FIELDS: (keyof Pilot)[];
};
