/**
 * AnimatedPortraitPlayer: drives a living portrait on a canvas you own, with
 * no framework. Blinks (with the odd double blink), eyes that wander, glance
 * away and dart about, or follow the mouse, procedural talking or a mouth
 * you open per character, expressions, a hit flinch with a glitch burst,
 * idle head sway, breathing and relighting as the head turns.
 *
 * Ported from an earlier React PortraitCanvas and its shared ticker:
 * one requestAnimationFrame drives every mounted player, and players that
 * are offscreen or in a hidden tab skip their update.
 */
import { CharacterPortraitGenerator } from './CharacterPortraitGenerator';
import type { AnimatedPortrait, EyebrowExpression, MouthExpression, PortraitParams } from './PortraitTypes';

export interface AnimatedPortraitOptions {
  /** Canvas size in CSS pixels; the 64px portrait is scaled to fit. Default: the canvas's current width. */
  size?: number;
  /** Eyes follow the mouse. Default true. */
  mouseTracking?: boolean;
  /** 'viewport' follows the mouse anywhere on the page; 'self' only over the canvas. Default 'viewport'. */
  trackingBounds?: 'self' | 'viewport';
  /** Default true. */
  blink?: boolean;
  /** Persistent glitch floor, 0-1 (a damaged or offline screen). Default 0. */
  glitch?: number;
}

interface GlitchBand { y: number; h: number; dx: number; tint: string | null }

// ---------------------------------------------------------------------------
// Shared ticker: one rAF for all players
// ---------------------------------------------------------------------------

type TickFn = (deltaMs: number) => void;
const subscribers = new Set<TickFn>();
let rafId = 0;
let lastT = 0;

function loop(now: number): void {
  rafId = 0;
  if (typeof document !== 'undefined' && document.hidden) {
    lastT = now;
    if (subscribers.size > 0) rafId = requestAnimationFrame(loop);
    return;
  }
  const delta = lastT > 0 ? Math.min(100, now - lastT) : 16;
  lastT = now;
  for (const fn of subscribers) {
    try { fn(delta); } catch { /* one portrait must not kill the ticker */ }
  }
  if (subscribers.size > 0) rafId = requestAnimationFrame(loop);
}

function subscribe(fn: TickFn): () => void {
  subscribers.add(fn);
  if (!rafId) { lastT = 0; rafId = requestAnimationFrame(loop); }
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && rafId) { cancelAnimationFrame(rafId); rafId = 0; lastT = 0; }
  };
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

export class AnimatedPortraitPlayer {
  readonly canvas: HTMLCanvasElement;
  readonly generator: CharacterPortraitGenerator;
  readonly portrait: AnimatedPortrait;
  private opts: Required<AnimatedPortraitOptions>;
  private mouse: { x: number; y: number } | null = null;
  private offscreen = false;
  private glitchEnvelope = 0;
  private glitchBands: GlitchBand[] = [];
  private glitchLayoutTime = 0;
  private unsubscribe: (() => void) | null = null;
  private observer: IntersectionObserver | null = null;
  private onMouseMove = (e: MouseEvent) => { this.mouse = { x: e.clientX, y: e.clientY }; };

  constructor(canvas: HTMLCanvasElement, params: PortraitParams, options: AnimatedPortraitOptions = {}) {
    this.canvas = canvas;
    this.opts = {
      size: options.size ?? canvas.width,
      mouseTracking: options.mouseTracking ?? true,
      trackingBounds: options.trackingBounds ?? 'viewport',
      blink: options.blink ?? true,
      glitch: options.glitch ?? 0,
    };
    canvas.width = this.opts.size;
    canvas.height = this.opts.size;
    canvas.style.imageRendering = 'pixelated';
    this.generator = new CharacterPortraitGenerator(params.seed);
    this.portrait = this.generator.generateAnimatedPortrait(params);
    this.draw();
    this.start();
  }

  /** Start animating (called by the constructor). */
  start(): void {
    if (this.unsubscribe) return;
    this.unsubscribe = subscribe((dt) => this.tick(dt));
    if (this.opts.mouseTracking) this.mouseTarget().addEventListener('mousemove', this.onMouseMove as EventListener);
    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(([entry]) => { this.offscreen = !entry?.isIntersecting; });
      this.observer.observe(this.canvas);
    }
  }

  /** Stop animating and release listeners. The last frame stays on the canvas. */
  destroy(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.mouseTarget().removeEventListener('mousemove', this.onMouseMove as EventListener);
    this.observer?.disconnect();
    this.observer = null;
  }

  setExpression(eyebrows?: EyebrowExpression, mouth?: MouthExpression): void {
    this.generator.setExpression(this.portrait, eyebrows, mouth);
    this.recomposite();
  }

  /** Procedural talking: the mouth cycles syllable-like shapes until stopped. energy 0-1. */
  startTalking(energy = 0.8): void { this.generator.startTalking(this.portrait, energy); }
  stopTalking(): void { this.generator.stopTalking(this.portrait); }

  /** Speech sync: open the mouth 0-1 per character; the player eases toward it. */
  setMouthOpen(amount: number): void { this.generator.setMouthOpenAmount(this.portrait, amount, false); }

  /** Hit reaction: eyes squeeze, the head recoils, the picture glitches. intensity 0-1. */
  flinch(intensity = 1): void {
    this.generator.triggerFlinch(this.portrait, intensity);
    this.glitchEnvelope = 1;
  }

  blink(): void { this.generator.triggerBlink(this.portrait); }

  setGlitch(level: number): void { this.opts.glitch = Math.max(0, Math.min(1, level)); }
  setMouseTracking(on: boolean): void {
    if (on === this.opts.mouseTracking) return;
    this.opts.mouseTracking = on;
    if (on) this.mouseTarget().addEventListener('mousemove', this.onMouseMove as EventListener);
    else { this.mouseTarget().removeEventListener('mousemove', this.onMouseMove as EventListener); this.mouse = null; }
  }
  setBlink(on: boolean): void { this.opts.blink = on; }

  private mouseTarget(): EventTarget {
    return this.opts.trackingBounds === 'viewport' ? window : this.canvas;
  }

  private recomposite(): void {
    this.generator.compositeLayersToCanvas(this.portrait.layers, this.portrait.compositeCanvas);
    this.draw();
  }

  private tick(deltaMs: number): void {
    if (this.offscreen) return;
    const p = this.portrait;

    let mouseGaze: { x: number; y: number } | null = null;
    if (this.opts.mouseTracking && this.mouse) {
      const r = this.canvas.getBoundingClientRect();
      mouseGaze = this.generator.calculateEyeGazeFromMouse(
        this.mouse.x, this.mouse.y, r.left + r.width / 2, r.top + r.height / 2,
        this.opts.trackingBounds === 'self' ? this.opts.size : 300,
      );
    }

    if (!this.opts.blink) {
      if (p.blinkState.isBlinking) { p.blinkState.isBlinking = false; p.blinkState.progress = 0; }
      p.blinkState.nextBlinkTime = Math.max(p.blinkState.nextBlinkTime, 500);
    }

    const dirty = this.generator.updatePortraitAnimation(p, deltaMs, { mouseGaze });

    let glitchDirty = false;
    if (this.glitchEnvelope > 0.01) { this.glitchEnvelope *= Math.exp(-deltaMs / 180); glitchDirty = true; }
    else if (this.glitchEnvelope !== 0) { this.glitchEnvelope = 0; glitchDirty = true; }

    if (dirty || glitchDirty || this.opts.glitch > 0.05) this.draw();
  }

  /** Draw the composite, with displaced RGB-fringed bands while glitching. */
  private draw(): void {
    const ctx = this.canvas.getContext('2d');
    const frame = this.portrait.compositeCanvas;
    if (!ctx || !frame) return;
    const size = this.opts.size;
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    const scale = Math.min(size / frame.width, size / frame.height);
    const w = frame.width * scale, h = frame.height * scale;
    const x = (size - w) / 2, y = (size - h) / 2;
    ctx.drawImage(frame, x, y, w, h);

    const glitch = Math.max(this.glitchEnvelope, this.opts.glitch);
    if (glitch < 0.05) return;

    const now = performance.now();
    if (now - this.glitchLayoutTime > 66) {
      this.glitchLayoutTime = now;
      const n = 2 + Math.floor(Math.random() * 3);
      this.glitchBands = Array.from({ length: n }, () => ({
        y: Math.random(),
        h: 0.04 + Math.random() * 0.12,
        dx: (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 3)),
        tint: Math.random() < 0.4 ? (Math.random() < 0.5 ? 'rgba(255,60,60,0.85)' : 'rgba(60,255,255,0.85)') : null,
      }));
    }
    for (const band of this.glitchBands) {
      const sy = Math.floor(band.y * frame.height);
      const sh = Math.max(1, Math.floor(band.h * frame.height));
      if (sy + sh > frame.height) continue;
      const dxPx = Math.round(band.dx * glitch) * scale;
      if (dxPx === 0) continue;
      const dy = y + sy * scale, dh = sh * scale;
      ctx.drawImage(frame, 0, sy, frame.width, sh, x + dxPx, dy, w, dh);
      if (band.tint) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = Math.min(0.5, glitch * 0.5);
        ctx.fillStyle = band.tint;
        ctx.fillRect(x, dy, w, dh);
        ctx.restore();
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Mood -> expression (the game's battle mapping, kept as a helper)
// ---------------------------------------------------------------------------

export type Personality = 'AGGRESSIVE' | 'CAUTIOUS' | 'COWARDLY' | 'RECKLESS';

export interface MoodState {
  /** 0-1 health; under 0.25 counts as critical. */
  health?: number;
  isDead?: boolean;
  isWinning?: boolean;
  justHit?: boolean;
}

type Face = { eyebrows: EyebrowExpression; mouth: MouthExpression };
const F = (eyebrows: EyebrowExpression, mouth: MouthExpression): Face => ({ eyebrows, mouth });

const MOODS: Record<'dead' | 'hit' | 'critical' | 'winning' | 'losing' | 'idle', Record<Personality, Face>> = {
  dead:     { AGGRESSIVE: F('furrowed', 'frown'), CAUTIOUS: F('sad', 'frown'), COWARDLY: F('raised', 'frown'), RECKLESS: F('furrowed', 'frown') },
  hit:      { AGGRESSIVE: F('furrowed', 'frown'), CAUTIOUS: F('raised', 'frown'), COWARDLY: F('sad', 'frown'), RECKLESS: F('furrowed', 'neutral') },
  critical: { AGGRESSIVE: F('furrowed', 'frown'), CAUTIOUS: F('raised', 'frown'), COWARDLY: F('sad', 'frown'), RECKLESS: F('neutral', 'smile') },
  winning:  { AGGRESSIVE: F('one_raised', 'smile'), CAUTIOUS: F('neutral', 'smile'), COWARDLY: F('raised', 'smile'), RECKLESS: F('raised', 'smile') },
  losing:   { AGGRESSIVE: F('furrowed', 'frown'), CAUTIOUS: F('sad', 'frown'), COWARDLY: F('sad', 'frown'), RECKLESS: F('furrowed', 'neutral') },
  idle:     { AGGRESSIVE: F('neutral', 'smile'), CAUTIOUS: F('neutral', 'neutral'), COWARDLY: F('neutral', 'neutral'), RECKLESS: F('one_raised', 'smile') },
};

/** The face a character of this personality pulls in this situation. */
export function expressionForMood(state: MoodState, personality: Personality = 'CAUTIOUS'): Face {
  if (state.isDead) return MOODS.dead[personality];
  if (state.justHit) return MOODS.hit[personality];
  if (state.health !== undefined && state.health < 0.25) return MOODS.critical[personality];
  if (state.isWinning) return MOODS.winning[personality];
  if (state.isWinning === false) return MOODS.losing[personality];
  return MOODS.idle[personality];
}
