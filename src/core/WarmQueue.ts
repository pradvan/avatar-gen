/**
 * A warm-up queue: slow work cut into pieces and fed to frames a few milliseconds at a time.
 *
 * Making a face takes several milliseconds on a slow phone, and a match start wants a dozen of them. Made at once
 * they freeze the page; made the moment each is first shown they hitch the fight. Queue them instead, and call
 * tick() once a frame: it runs pieces until its budget is spent and leaves the rest for the next frame.
 *
 *   const queue = new WarmQueue();
 *   const build = LivingFace.begin(params);                  // a face, a layer a piece
 *   queue.add(build.step, () => faces.set(key, build.face));
 *   queue.add(() => { stills.set(key, generatePortraitCanvas(seed)); });   // one piece of its own
 *   // every frame, after the game has drawn:
 *   queue.tick(4);                                            // at most about 4 ms of it
 *
 * A job is a function that does one piece and returns true while there is more to do. Jobs run in the order they
 * were added, each to its end before the next.
 */
import { clock } from './perf';

/** One piece of work. Return true while there is more to do (it is called again), anything else when done. */
export type WarmJob = () => boolean | void;

export interface WarmQueueStats {
  /** Pieces run. */
  pieces: number;
  /** Jobs finished. */
  done: number;
  /** Jobs dropped because they threw. */
  failed: number;
  /** tick() calls that ran something. */
  ticks: number;
  /** ms the last tick() took. */
  lastMs: number;
  /** The longest tick() (ms). */
  worstTickMs: number;
  /** The longest single piece (ms): what one frame can be made to wait at worst. */
  worstPieceMs: number;
}

interface Waiting {
  job: WarmJob;
  done?: () => void;
}

export class WarmQueue {
  /** While true tick() runs nothing (a frame with no room: a fight is on). */
  hold = false;
  readonly stats: WarmQueueStats = { pieces: 0, done: 0, failed: 0, ticks: 0, lastMs: 0, worstTickMs: 0, worstPieceMs: 0 };
  /** What the last job that threw threw. */
  lastError: unknown = null;
  private readonly jobs: Waiting[] = [];
  private head = 0;

  /** `now`: the clock tick() measures its budget with (ms); the page's own by default. */
  constructor(private readonly now: () => number = clock) {}

  /** Jobs waiting, the one in hand included. */
  get size(): number {
    return this.jobs.length - this.head;
  }

  /** Add work at the end of the line. `done` is called once, right after its last piece. */
  add(job: WarmJob, done?: () => void): void {
    this.jobs.push({ job, done });
  }

  /**
   * Run pieces until `budgetMs` has passed, then stop: the rest waits for the next call. A piece in hand is never
   * cut short, so one call can run over by one piece; with anything waiting it always runs at least one. Gives
   * the number of pieces it ran.
   */
  tick(budgetMs = 4): number {
    if (this.hold || this.head >= this.jobs.length) return 0;
    const t0 = this.now();
    let last = t0, ran = 0;
    do {
      const w = this.jobs[this.head]!;
      let more = false, failed = false;
      try { more = w.job() === true; } catch (e) { failed = true; this.lastError = e; }
      const t = this.now();
      if (t - last > this.stats.worstPieceMs) this.stats.worstPieceMs = t - last;
      last = t;
      ran++;
      if (!more) {
        this.jobs[this.head++] = undefined as unknown as Waiting;
        if (failed) this.stats.failed++;
        else { this.stats.done++; if (w.done) w.done(); }
      }
    } while (this.head < this.jobs.length && last - t0 < budgetMs);
    if (this.head >= this.jobs.length) { this.jobs.length = 0; this.head = 0; }
    else if (this.head > 64) { this.jobs.splice(0, this.head); this.head = 0; }
    const took = this.now() - t0;
    this.stats.pieces += ran;
    this.stats.ticks++;
    this.stats.lastMs = took;
    if (took > this.stats.worstTickMs) this.stats.worstTickMs = took;
    return ran;
  }

  /** Forget everything waiting (a screen left behind). */
  clear(): void {
    this.jobs.length = 0;
    this.head = 0;
  }
}
