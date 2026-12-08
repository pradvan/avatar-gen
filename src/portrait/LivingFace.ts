/**
 * The living face: what a face is doing at a moment, and a portrait that shows it.
 *
 * Built for the pilots in Scrapship.io, where faces on the HUD and the news desk needed to feel alive.
 * AnimatedPortraitPlayer animates with Math.random and frame deltas, so two pages never show the same
 * blink and nothing can be tested. Here:
 *
 * - `lifeAt(seed, now, cue)` is a pure function of the seed and the clock: every page shows the same blink, a held
 *   frame is the same frame every time, and node can test it. Whole pixels only.
 * - `LivingFace` draws it: the bundle's layered portrait, repainting only the layer that changed and putting the
 *   picture together again only when something moved, so a face at rest costs a few sums a frame. The head moves as
 *   one piece (the layered portrait's own parallax slides hat, hair and face a pixel apart on a slow turn), and the
 *   light stays put as it turns.
 *   Damage is one layer: `setDamage(level)` repaints it, so a pilot keeps one face through a whole fight.
 * - `LivingFacePool` keeps up to 16 alive at once for a page full of faces, and can build them a piece a frame
 *   (`warm`, `tick`, `hold`) so a match start or a new face never costs a frame.
 * - `LivingFace.begin` builds one a layer a step, for a WarmQueue or a loop of the host's own.
 * - `mouthOpenFor` / `mouthAt`: lip sync by letter. `pointerLook`: eyes on the pointer, then back to their own life.
 */
import { CharacterPortraitGenerator } from './CharacterPortraitGenerator';
import type { PixelBuffer } from '../core/PixelBuffer';
import { WarmQueue } from '../core/WarmQueue';
import { started, spent } from '../core/perf';
import { PORTRAIT_SIZE } from './PortraitStyles';
import {
  DEFAULT_LIGHT_DIRECTION,
  type AnimatedPortrait, type EyebrowExpression, type MouthExpression, type PortraitLayerType, type PortraitParams,
} from './PortraitTypes';

/** What a face is told (every field optional). */
export interface LifeCue {
  /** Reduced motion: the face holds still; only what it is told shows (a talking mouth, shut eyes). */
  calm?: boolean;
  /** The mouth 0..1 (speech: see mouthOpenFor). */
  open?: number;
  /** Talking: the eyes stay on the camera, fewer glances, no passing looks. */
  talking?: boolean;
  /** Where to look, -1..1 each way; y past a half is down (the lids come half way unless lids is false). */
  look?: { x: number; y: number; lids?: boolean } | null;
  /** An expression held. */
  brows?: EyebrowExpression;
  mouth?: MouthExpression;
  /** The right eye shut alone. */
  wink?: boolean;
  /** Damage 0..3: the mood of someone whose ship (or day) is coming apart. */
  dmg?: number;
  /** The clock (ms) when they were last hit: a flinch. */
  hitAt?: number | null;
  /** The clock (ms) of a blink asked for (a button), on top of the face's own. */
  blinkAt?: number | null;
  /** false: the shoulders hold still (a body that carries on below the picture). */
  breath?: boolean;
  /** Both eyes shut (asleep). */
  shut?: boolean;
}

/** What a face is doing: lids 0 open, 1 half, 2 shut; gx the iris -1..1; hx, hy the head (px); by the shoulders (px); open 0..4. */
export interface LifeState {
  lid: 0 | 1 | 2;
  lidR: 0 | 1 | 2;
  down: boolean;
  gx: number;
  hx: number;
  hy: number;
  by: number;
  open: number;
  brows: EyebrowExpression;
  mouth: MouthExpression;
}

const unit = (seed: number, n: number, salt: number): number => {
  let h = (seed ^ Math.imul(n + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x7feb352d)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const BLINK_MS = 3400;
export const GLANCE_MS = 2600;
export const MOOD_MS = 6500;
export const FLINCH_MS = 520;
const clampI = (v: number, a: number, b: number) => Math.max(a, Math.min(b, Math.round(v)));

/** One blink, ms after it starts: the lid shuts in 70, holds 40, opens in 120. */
export function lidOf(dt: number): 0 | 1 | 2 {
  if (!(dt >= 0 && dt < 230)) return 0;
  const p = dt < 70 ? dt / 70 : dt < 110 ? 1 : 1 - (dt - 110) / 120;
  const e = p * p * (3 - 2 * p);
  return e >= 0.85 ? 2 : e > 0.35 ? 1 : 0;
}

const maxLid = (a: 0 | 1 | 2, b: 0 | 1 | 2): 0 | 1 | 2 => (a > b ? a : b);

/** What the face of this seed is doing at `now` (ms), told `cue`. Pure: same arguments, same answer. */
export function lifeAt(seed: number, now: number, cue: LifeCue = {}): LifeState {
  seed = seed >>> 0;
  const openOf = clampI((cue.open || 0) * 5, 0, 4);
  if (cue.calm) {
    const l = cue.shut ? 2 : 0;
    return { lid: l, lidR: l, down: false, gx: 0, hx: 0, hy: 0, by: 0, open: openOf, brows: cue.brows || 'neutral', mouth: cue.mouth || 'neutral' };
  }
  const t = Math.max(0, +now || 0) + unit(seed, 0, 9) * 60000, sec = t / 1000; // every face on its own clock
  // the blink: one in each slot, at its own moment; one in seven is a double
  const bn = Math.floor(t / BLINK_MS), bd = t - bn * BLINK_MS - (300 + unit(seed, bn, 1) * (BLINK_MS - 1100));
  let lid = maxLid(lidOf(bd), unit(seed, bn, 2) < 0.15 ? lidOf(bd - 310) : 0);
  if (cue.blinkAt != null) lid = maxLid(lid, lidOf(now - cue.blinkAt));
  // the eyes: on you, a glance aside now and then (fewer while talking), sometimes down; the head follows a beat late
  let gx = 0, hx = 0, hy = 0, down = false;
  if (cue.look) {
    gx = clampI(cue.look.x, -1, 1);
    down = cue.look.y > 0.5 && cue.look.lids !== false;
    hx = clampI(cue.look.x * 1.4, -2, 2);
    hy = cue.look.y > 0.5 ? 1 : 0;
  } else {
    const gn = Math.floor(t / GLANCE_MS), r = unit(seed, gn, 3), dur = 450 + unit(seed, gn, 5) * 700, gd = t - gn * GLANCE_MS - unit(seed, gn, 4) * 1200;
    const side = r < (cue.talking ? 0.1 : 0.34), low = !side && !cue.talking && r < 0.42, dir = unit(seed, gn, 6) < 0.5 ? -1 : 1;
    if (side && gd >= 0 && gd < dur) gx = dir;
    if (side && gd >= 90 && gd < dur + 90) hx = dir;
    if (low && gd >= 0 && gd < dur) { down = true; hy = gd >= 90 ? 1 : 0; }
  }
  // the head is never quite still: a slow drift a pixel aside, a small nod (a head looking at something holds on it)
  const p1 = unit(seed, 0, 11) * 6.283, p2 = unit(seed, 0, 12) * 6.283;
  const sway = Math.sin(sec * 0.31 + p1) + Math.sin(sec * 0.73 + p1 * 1.7), nod = Math.sin(sec * 0.27 + p2) + Math.sin(sec * 0.61 + p2 * 1.3);
  if (!cue.look) { hx += sway > 1.45 ? 1 : sway < -1.45 ? -1 : 0; if (nod > 1.5) hy += 1; }
  const by = cue.breath === false ? 0 : Math.sin(sec * 2.1 + unit(seed, 0, 13) * 6.283) > 0.55 ? 1 : 0;
  // the face it pulls: held by the cue, else the damage, else a passing look of its own
  let brows: EyebrowExpression | null = cue.brows || null, mouth: MouthExpression | null = cue.mouth || null;
  if (!brows && !mouth && (cue.dmg ?? 0) > 0) { brows = cue.dmg! >= 3 ? 'sad' : 'furrowed'; mouth = cue.dmg! >= 2 ? 'frown' : 'neutral'; }
  if (!brows && !mouth && !cue.talking) {
    const en = Math.floor(t / MOOD_MS), r = unit(seed, en, 7), ed = t - en * MOOD_MS - unit(seed, en, 8) * 3000;
    if (ed >= 0 && ed < 900 + unit(seed, en, 10) * 900) {
      if (r < 0.18) brows = 'raised';
      else if (r < 0.3) { brows = 'one_raised'; mouth = 'smile'; }
      else if (r < 0.4) mouth = 'smile';
    }
  }
  // hit: the eyes squeeze shut and the head recoils, wobbling back
  const fd = cue.hitAt != null ? now - cue.hitAt : -1;
  if (fd >= 0 && fd < FLINCH_MS) {
    const ft = fd / FLINCH_MS, decay = Math.exp(-4.5 * ft), amp = 3 * decay * Math.cos(ft * Math.PI * 5);
    const a = unit(seed, Math.floor(cue.hitAt!) | 0, 14) * 6.283;
    hx += Math.round(Math.cos(a) * amp);
    hy += Math.round(Math.sin(a) * 0.5 * amp + decay * 0.8);
    if (fd < 170) lid = 2;
    if (!cue.brows) brows = 'furrowed';
    if (!cue.mouth) mouth = 'frown';
  }
  if (down && !lid) lid = 1;                                  // looking down: the lid comes half way
  if (cue.shut) { lid = 2; down = false; gx = 0; }            // asleep: both eyes shut
  const lidR: 0 | 1 | 2 = cue.wink ? 2 : lid;
  return {
    lid, lidR, down: down && lid < 2, gx: lid ? 0 : gx, hx: clampI(hx, -3, 3), hy: clampI(hy, -2, 2), by,
    open: openOf, brows: brows || 'neutral', mouth: mouth || 'neutral',
  };
}

// ---- Lip sync ----

/**
 * How open the mouth is for a letter. The portrait's five mouth openings are SHAPES, not sizes in order: 0 shut,
 * 0.2 a round dark O (it looks widest), 0.4 a small gap, 0.6 the teeth, 0.8 teeth and tongue. So: wide on A, teeth
 * on E and I, round on O and U, shut on M, B and P and between words, the small gap on any other letter or digit.
 */
export const MOUTH_SHAPES: Readonly<Record<string, number>> = { A: 0.8, E: 0.6, I: 0.6, O: 0.2, U: 0.2, M: 0, B: 0, P: 0 };
export function mouthOpenFor(ch: string | undefined): number {
  const c = (ch ?? '').toUpperCase();
  if (!c) return 0;
  const v = MOUTH_SHAPES[c];
  return v != null ? v : /[A-Z0-9]/.test(c) ? 0.4 : 0;
}
/** The mouth while `line` is said, `shown` letters in (the letter being said is the last one shown). */
export function mouthAt(line: string, shown: number): number {
  if (!line || shown <= 0) return 0;
  return mouthOpenFor(line[Math.min(line.length, shown) - 1]);
}

// ---- The pointer ----

export interface Pointer { x: number; y: number; /** ms on the same clock as now */ at: number; touch?: boolean }
/** A finger counts this long after it last moved, a mouse this long. */
export const TOUCH_HOLD_MS = 2500;
export const MOUSE_HOLD_MS = 20000;
/**
 * Where a face whose middle is at (cx, cy), `size` across, looks to meet the pointer: a cue's look, or null when
 * there is no pointer to follow (none yet, or it went quiet), and the face goes back to its own life.
 * lids: false keeps the eyes open as the head dips (controls usually sit under a face).
 */
export function pointerLook(p: Pointer | null | undefined, cx: number, cy: number, size: number, now: number, lids = false): LifeCue['look'] {
  if (!p || now - p.at > (p.touch ? TOUCH_HOLD_MS : MOUSE_HOLD_MS)) return null;
  const c = (v: number) => Math.max(-1, Math.min(1, v / (size * 0.9)));
  return { x: c(p.x - cx), y: c(p.y - cy), lids };
}

// ---- The living portrait ----

const LIDS = [0, 0.6, 1];
const HEAD: Partial<Record<PortraitLayerType, 1>> = { face: 1, eyeSockets: 1, eyeIris: 1, features: 1, facialHair: 1, damage: 1, frontHair: 1, headwear: 1, accessories: 1 };

export interface LivingFaceOptions {
  /** No scene behind the face (a mirror, a cut-out). */
  bare?: boolean;
}

/** A living face being built a piece at a time (LivingFace.begin). */
export interface LivingFaceBuild {
  /** Do the next piece (a layer). true while there is more to do; false once `face` is ready. */
  step(): boolean;
  /** Pieces still to do. */
  readonly left: number;
  /** The face, once the last step is done (null before). */
  readonly face: LivingFace | null;
}

const levelOf = (v: number | undefined): number => Math.max(0, Math.min(3, (v as number) | 0));

/** One face alive: `at(now, cue)` gives its 64x64 canvas at that moment. Needs a canvas (a page, or node-canvas). */
export class LivingFace {
  readonly seed: number;
  readonly generator: CharacterPortraitGenerator;
  readonly portrait: AnimatedPortrait;
  /** What it did on the last frame. */
  state: LifeState | null = null;
  /** The clock of the last at() (the pool frees the faces nobody draws). */
  used = 0;
  /** How many times the picture was put together (a test reads it). */
  composites = 0;
  /** How many layers were painted again since it was built (a blink, a mouth, a turn, a damage level). */
  repaints = 0;
  private hitAt: number | null = null;
  private level: number;
  /** A layer was painted outside at(): the picture is put together again on the next one. */
  private stale = false;

  /**
   * `built`: a layered portrait already made for these params and options (LivingFace.begin passes the one it
   * built a piece at a time); left out, the face is built here in one go.
   */
  constructor(params: PortraitParams, opts: LivingFaceOptions = {}, built?: AnimatedPortrait) {
    this.seed = params.seed >>> 0;
    this.generator = new CharacterPortraitGenerator(params.seed);
    this.portrait = built ?? this.generator.generateAnimatedPortrait(opts.bare ? { ...params, backgroundType: 'none' } : params);
    this.level = levelOf(params.damage);
  }

  /**
   * The same face built a piece at a time: call step() until it gives false (a layer a call, 13 calls), then
   * `face` is the LivingFace. For work spread over frames: `queue.add(build.step, () => use(build.face))`.
   */
  static begin(params: PortraitParams, opts: LivingFaceOptions = {}): LivingFaceBuild {
    const build = new CharacterPortraitGenerator(params.seed).beginAnimatedPortrait(opts.bare ? { ...params, backgroundType: 'none' } : params);
    let face: LivingFace | null = null;
    return {
      get left() { return build.left; },
      get face() { return face; },
      step: (): boolean => {
        const more = build.step();
        if (!more && !face && build.portrait) face = new LivingFace(params, opts, build.portrait);
        return more;
      },
    };
  }

  get canvas(): HTMLCanvasElement { return this.portrait.compositeCanvas; }

  /** The damage level the face shows: 0 clean to 3 heavy. */
  get damage(): number { return this.level; }

  /**
   * Show another damage level (0 to 3). Only the damage layer is painted again; the face is not built again, and
   * the picture is the one a face built at that level shows. The next at() puts it together.
   */
  setDamage(level: number): void {
    const d = levelOf(level);
    if (d === this.level) return;
    this.level = d;
    this.generator.regenerateDamageLayer(this.portrait, d);
    this.repaints++;
    this.stale = true;
  }

  private layer(type: PortraitLayerType) { return this.portrait.layers.find((l) => l.type === type); }

  private paint(type: PortraitLayerType, fn: (buf: PixelBuffer) => boolean | void): void {
    if (this.generator.repaintLayer(this.portrait, type, fn)) this.repaints++;
  }

  /**
   * The face at `now` (ms), told `cue`. `hit: true` starts a flinch at this moment (and again while hits keep
   * coming), for callers that only know "hit this frame"; `cue.hitAt` gives the moment yourself.
   * `damage` (0 to 3), when given, is setDamage(damage) first: the marks on the face. (`cue.dmg` is the mood.)
   */
  at(now: number, cue: LifeCue & { hit?: boolean } = {}, damage?: number): HTMLCanvasElement {
    const t0 = started();
    this.used = now;
    if (damage != null) this.setDamage(damage);
    if (cue.hit && (this.hitAt == null || now - this.hitAt >= FLINCH_MS || now < this.hitAt)) this.hitAt = now;
    const s = lifeAt(this.seed, now, cue.hitAt == null && this.hitAt != null ? { ...cue, hitAt: this.hitAt } : cue);
    const was = this.state, P = this.portrait, gen = this.generator;
    let dirty = !was || this.stale;
    this.stale = false;
    if (!was || s.lid !== was.lid || s.lidR !== was.lidR || s.down !== was.down || s.gx !== was.gx) {
      this.paint('eyeSockets', (buf) => gen.renderEyeSocketsWithBlink(buf, P.derived, LIDS[s.lid]!, LIDS[s.lidR]!, s.down));
      this.paint('eyeIris', (buf) => { if (s.lid && s.lidR) return false; gen.renderEyeIris(buf, P.derived, s.gx, 0); });
      // a wink: the shut eye has no iris (the left half of the picture holds the left eye)
      if (!s.lid !== !s.lidR) this.layer('eyeIris')!.canvas.getContext('2d')!.clearRect(s.lid ? 0 : 32, 0, 32, 64);
      dirty = true;
    }
    if (!was || s.brows !== was.brows || s.mouth !== was.mouth || s.open !== was.open) {
      P.expressionState.eyebrows = s.brows;
      P.expressionState.mouth = s.mouth;
      P.expressionState.mouthOpenProgress = s.open / 5;
      gen.regenerateFeaturesLayer(P);
      this.repaints++;
      dirty = true;
    }
    const turn = clampI(s.hx, -2, 2);
    if (was ? turn !== clampI(was.hx, -2, 2) : turn !== 0) {
      gen.regenerateFaceLayer(P, gen.adjustLightForHeadTurn(DEFAULT_LIGHT_DIRECTION, (turn * Math.PI) / 20, 0)); // the light stays put
      this.repaints++;
      dirty = true;
    }
    if (!was || s.hx !== was.hx || s.hy !== was.hy || s.by !== was.by) {
      for (const l of P.layers) {
        if (HEAD[l.type]) { l.offsetX = s.hx; l.offsetY = s.hy; }
        else if (l.type === 'backHair') { l.offsetX = Math.trunc(s.hx / 2); l.offsetY = s.hy; }
        else if (l.type === 'body') { l.offsetX = 0; l.offsetY = s.by; }
      }
      dirty = true;
    }
    if (dirty) { gen.compositeLayersToCanvas(P.layers, P.compositeCanvas); this.composites++; }
    this.state = s;
    spent(t0, 'showMs');
    return P.compositeCanvas;
  }
}

/** What a pool has done since it was made (a readout shows it; a test reads it). */
export interface LivingFacePoolStats {
  /** Faces built. */
  built: number;
  /** Faces freed to make room. */
  dropped: number;
  /** Faces built again after being freed: a sign the cap is under what the screens take turns showing. */
  rebuilt: number;
  /** Times face() had no face to give (the caller drew the still). */
  nulls: number;
}

/**
 * A page full of faces: up to `cap` alive at once (default 16). `face(key, params, now)` gives the living face
 * for a key, making it if there is room; when every one was drawn in the last `idleMs` it gives null and the caller
 * draws the still.
 *
 * Building a face is the dear part (several ms on a slow phone), so the pool can spread it:
 * - `hold = true`: face() never builds. It puts the face in the line and gives null (draw the still) until
 *   tick() has built it.
 * - `warm(key, params)`: put a face in the line ahead of need (a match start: every pilot).
 * - `tick(now, budgetMs)`: once a frame; builds what waits, a layer at a time, for about budgetMs.
 * A face is 13 small canvases (about 210 KB). When more faces take turns on screen than the cap, the one freed is
 * the next one asked for and every turn builds faces again: `stats.rebuilt` counts it; raise the cap.
 */
export class LivingFacePool {
  private readonly lives = new Map<string, LivingFace>();
  private readonly line = new Set<string>();
  private readonly gone = new Set<string>();
  private clockNow = 0;
  /** While true face() builds nothing: it queues the face and gives null until tick() has built it. */
  hold = false;
  /** The line the faces are built in. A host may add its own work (stills, bodies) to share the one budget. */
  readonly queue: WarmQueue;
  readonly stats: LivingFacePoolStats = { built: 0, dropped: 0, rebuilt: 0, nulls: 0 };
  constructor(readonly cap = 16, readonly idleMs = 400, queue: WarmQueue = new WarmQueue()) { this.queue = queue; }
  get size(): number { return this.lives.size; }
  /** Faces waiting to be built. */
  get waiting(): number { return this.line.size; }
  /** Is this face alive (built and kept)? */
  has(key: string, opts: LivingFaceOptions = {}): boolean { return this.lives.has(key + (opts.bare ? '|bare' : '')); }

  face(key: string, params: PortraitParams | (() => PortraitParams), now: number, opts: LivingFaceOptions = {}): LivingFace | null {
    const k = key + (opts.bare ? '|bare' : '');
    const had = this.lives.get(k);
    if (had) { had.used = now; return had; }
    this.clockNow = now;
    if (this.hold || this.line.has(k)) { this.enqueue(k, params, opts); this.stats.nulls++; return null; }
    if (!this.room(now)) { this.stats.nulls++; return null; }
    const L = new LivingFace(typeof params === 'function' ? params() : params, opts);
    this.keep(k, L, now);
    return L;
  }

  /**
   * Put a face in the line to be built by tick(), ahead of the frame that shows it. true when it is alive already.
   */
  warm(key: string, params: PortraitParams | (() => PortraitParams), opts: LivingFaceOptions = {}): boolean {
    const k = key + (opts.bare ? '|bare' : '');
    if (this.lives.has(k)) return true;
    this.enqueue(k, params, opts);
    return false;
  }

  /**
   * Once a frame: build what waits, a layer at a time, until about `budgetMs` has passed (WarmQueue.tick).
   * `now` is the clock face() is given. Gives the number of pieces it ran.
   */
  tick(now: number, budgetMs = 4): number {
    this.clockNow = now;
    return this.queue.tick(budgetMs);
  }

  clear(): void { this.lives.clear(); this.line.clear(); }

  /** Room for one more: under the cap, or the face nobody drew for longest (and not in the last idleMs) is freed. */
  private room(now: number): boolean {
    if (this.lives.size < this.cap) return true;
    let old: string | null = null;
    for (const [kk, v] of this.lives) if (v.used < now - this.idleMs && (old == null || v.used < this.lives.get(old)!.used)) old = kk;
    if (old == null) return false;
    this.lives.delete(old);
    this.stats.dropped++;
    if (this.gone.size > 512) this.gone.clear();
    this.gone.add(old);
    return true;
  }

  private keep(k: string, L: LivingFace, now: number): void {
    L.used = now;
    this.lives.set(k, L);
    this.stats.built++;
    if (this.gone.delete(k)) this.stats.rebuilt++;
  }

  private enqueue(k: string, params: PortraitParams | (() => PortraitParams), opts: LivingFaceOptions): void {
    if (this.line.has(k)) return;
    this.line.add(k);
    let build: LivingFaceBuild | null = null;
    this.queue.add(() => {
      if (!this.line.has(k)) return false; // cleared while it waited
      if (!build) {
        // no room and nobody idle: give up; face() asks again while the face is wanted
        if (this.lives.has(k) || !this.room(this.clockNow)) { this.line.delete(k); return false; }
        build = LivingFace.begin(typeof params === 'function' ? params() : params, opts);
      }
      if (build.step()) return true;
      this.line.delete(k);
      if (build.face && !this.lives.has(k) && this.lives.size < this.cap) this.keep(k, build.face, this.clockNow);
      return false;
    });
  }
}
