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
export type PlaceKind = "region" | "station" | "planet" | "deck";
export type RegionId = "deep" | "lane" | "belt" | "yard" | "depot" | "field";
export type PlaceId = RegionId | "freeport" | "dust" | "frost" | "hangar" | "arrivals" | "admin" | "brig" | "boarding" | "shipbreakers" | "tankfarm" | "rockmine" | "dustworks" | "icestation";

export interface Faction { name: string; short: string; colour: string; emblem: string; mark: CreedMark; motto: string; home: string; family: Family; glass: GlassId; door: DoorKind }
export interface Livery { name: string; short: string; colour: string; base: FactionId }
export interface Room { name: string; label: string; crewed: boolean }
/** Seven shades dark to light; accent is three. */
export interface CockpitPaint { hull: string[]; frame: string[]; steel: string[]; accent: string[]; face: string }
export interface Cockpit { craft: Craft; name: string; type: string; trim: Trim; hull: HullId; len: number; family: Family; glass: GlassId; door: DoorKind; ink: string; role: RoleId; maker: FactionId; field: FactionId[] }
export interface ShipType { name: string; len: number; role: RoleId; maker: FactionId; field: FactionId[]; livery?: LiveryId }
export interface Place { name: string; kind: PlaceKind; in: PlaceId | null; owner: FactionId | null; about: string; ships?: ShipId[] }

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
export const PLACE_KINDS: PlaceKind[];
export const PLACES: Record<PlaceId, Place>;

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

export const UNIVERSE: {
  VERSION: number; FACTIONS: Record<FactionId, Faction>; FACTION_ALIAS: Record<string, FactionId>; LIVERIES: Record<LiveryId, Livery>; ROLES: Record<RoleId, string>;
  GLASS: GlassId[]; DOORS: DoorKind[]; FAMILIES: Family[]; TRIMS: Trim[]; ROOMS: Record<RoomType, Room>; COCKPITS: Record<CockpitId, Cockpit>; COCKPIT_PAINT: Record<CockpitId, CockpitPaint>; SHIP_COCKPITS: ShipCockpitId[];
  SHIP_TYPES: Record<ShipTypeId, ShipType>; SHIP_IDS: ShipId[]; PLACE_KINDS: PlaceKind[]; PLACES: Record<PlaceId, Place>;
};
