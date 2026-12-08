/**
 * The kit's cost: two switches and a set of counters a host can show beside its own frame time.
 *
 *   setAvatarPerf({ cache: false })   every shortcut off: the kit draws the slow way (same pixels), to compare
 *   setAvatarPerf({ stats: true })    also time the work (two clock reads a call), into avatarStats.makeMs / showMs
 *   avatarStats                       what was made and repainted since resetAvatarStats()
 *
 * The counts are always kept (an add each); only the timing waits for stats: true.
 */

export interface AvatarPerf {
  /**
   * The shortcuts: a layer repainted through one shared buffer straight onto its canvas (no canvas made for it),
   * only the rectangle written sent to a canvas, kept doll pictures. false draws the slow way; the pixels are the same.
   */
  cache: boolean;
  /** Time the work into avatarStats.makeMs, showMs and worstMs. */
  stats: boolean;
}

export interface AvatarStats {
  /** Still portraits made (generateCanvas). */
  portraits: number;
  /** Layered portraits built (generateAnimatedPortrait: one for each living face). */
  faces: number;
  /** Layers painted again on a face that exists (a blink, a mouth, a turn of the head, a damage level). */
  repaints: number;
  /** Of those, the damage layer. */
  damage: number;
  /** Times a living picture was put together from its layers. */
  composites: number;
  /** Pixel buffers made (each one a canvas). A face at rest makes none. */
  buffers: number;
  /** Body sprite sets made (the walker's generate calls). */
  bodies: number;
  /** With stats on: ms spent making portraits, faces and bodies. */
  makeMs: number;
  /** With stats on: ms spent in LivingFace.at(). */
  showMs: number;
  /** With stats on: the longest single piece of work (ms). */
  worstMs: number;
}

/** The switches as they stand. Read it; change it with setAvatarPerf. */
export const PERF: AvatarPerf = { cache: true, stats: false };

/** Change the kit's switches; gives them back as they now stand. */
export function setAvatarPerf(change: Partial<AvatarPerf> = {}): AvatarPerf {
  if (change.cache !== undefined) PERF.cache = !!change.cache;
  if (change.stats !== undefined) PERF.stats = !!change.stats;
  return { ...PERF };
}

const ZERO: AvatarStats = { portraits: 0, faces: 0, repaints: 0, damage: 0, composites: 0, buffers: 0, bodies: 0, makeMs: 0, showMs: 0, worstMs: 0 };

/** What the kit did since the last resetAvatarStats(). The same object every time: read it, do not keep it. */
export const avatarStats: AvatarStats = { ...ZERO };

export function resetAvatarStats(): void {
  Object.assign(avatarStats, ZERO);
}

/** The clock the kit times itself and its queue with (ms). */
export const clock: () => number = typeof performance !== 'undefined' && typeof performance.now === 'function'
  ? () => performance.now()
  : () => Date.now();

/** A piece of work that started at `t0` (from clock(), or 0 when stats are off) is over: add it to a total. */
export function spent(t0: number, key: 'makeMs' | 'showMs'): void {
  if (!t0) return;
  const d = clock() - t0;
  avatarStats[key] += d;
  if (d > avatarStats.worstMs) avatarStats.worstMs = d;
}

/** clock() when stats are on, else 0 (and spent() then does nothing). */
export function started(): number {
  return PERF.stats ? clock() || 1e-9 : 0;
}
