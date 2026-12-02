/**
 * NPC Job Types
 * Defines the role/occupation of an NPC (portrait / persona flavor).
 * Legacy space-NPC behavior tables (JOB_CONFIGS + guards) were removed in
 * unused after the React rewrite.
 */
export const NPC_JOBS = {
  // Combat jobs
  PIRATE: "pirate",
  BOUNTY_HUNTER: "bounty_hunter",
  PATROL_GUARD: "patrol_guard",
  ESCORT: "escort",

  // Economic jobs
  TRADER: "trader",
  MINER: "miner",
  SALVAGER: "salvager",
  SMUGGLER: "smuggler",
} as const;

export type NPCJob = (typeof NPC_JOBS)[keyof typeof NPC_JOBS];
