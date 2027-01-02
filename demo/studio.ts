// The studio's state with no DOM: a seed, the picks and the locks, what each field shows,
// the three rolls and the address. demo/main.ts draws it; test/studio.test.ts checks it headless.
import {
  resolveIdentity, portraitParamsOf, defaultBackgroundFor, withAccessories, eyewearOf, extraOf, widthName, lengthName,
  FACE_WIDTHS, FACE_LENGTHS, seedFromName,
  type AvatarConfig, type IdentityOverrides, type ResolvedAvatar, type FactionArchetype, type BackgroundType, type PortraitParams,
} from '../src/index';
import { LOOK, STRETCH, STRETCH_OF, JOB_LOOK, tabsFor, type Field, type Key, type NamedKey, type StretchKey, type Tab } from './fields';

export type Picks = Map<Key, string>;

/** The head stretch's range per key (the generator clamps to the same). */
const STRETCH_RANGE: Record<StretchKey, number> = { faceWidthJitter: 0.05, faceHeightJitter: 0.03 };

/**
 * Set a field in a picks map. A new job lets its own look through: it drops the held outfit, colours, hat and scene,
 * except the ones that are locked.
 */
export function setPick(p: Picks, k: Key, v: string, locked: ReadonlySet<Key> = new Set()): void {
  if (k === 'job' && p.get('job') !== v) for (const j of JOB_LOOK) if (!locked.has(j)) p.delete(j);
  // a width or length picked by name drops the exact stretch it carried
  const exact = STRETCH_OF[k as NamedKey];
  if (exact) p.delete(exact);
  p.set(k, v);
}

export const newSeed = (rand: () => number = Math.random) => Math.floor(rand() * 1e6);

export class Studio {
  readonly tabs: Tab[];
  readonly fields: Field[];
  private readonly jobs: string[];
  seed: number;
  picks: Picks = new Map();
  /** Locked fields: every roll keeps them as they show. */
  locks = new Set<Key>();

  constructor(readonly config: AvatarConfig, seed: number, private readonly rand: () => number = Math.random) {
    this.tabs = tabsFor(config);
    this.fields = this.tabs.flatMap((t) => t.fields);
    this.jobs = Object.keys(config.jobs);
    this.seed = seed;
  }

  field(k: Key): Field { return this.fields.find((f) => f.key === k)!; }

  /** With no job picked, the seed picks one (or none): a job's colorway and garments are its signature. */
  private seededJob(s: number): string { const all = ['', ...this.jobs]; return all[Math.abs(s) % all.length]!; }

  identityOf(p: Picks = this.picks, s: number = this.seed): ResolvedAvatar {
    const o: IdentityOverrides = { job: p.has('job') ? p.get('job')! : this.seededJob(s) };
    for (const k of LOOK) if (p.has(k)) (o as Record<string, string>)[k] = p.get(k)!;
    // the head by name, unless the exact stretch is held (a lock, an old link)
    if (p.has('faceWidth')) o.faceWidthJitter = FACE_WIDTHS[p.get('faceWidth')!] ?? 0;
    if (p.has('faceLength')) o.faceHeightJitter = FACE_LENGTHS[p.get('faceLength')!] ?? 0;
    for (const k of STRETCH) if (p.has(k)) o[k] = Number(p.get(k));
    if (p.get('faction')) o.factionArchetype = p.get('faction') as FactionArchetype;
    // eyewear and the extra: set over what the seed rolled of the other kind
    if (p.has('eyewear') || p.has('extra')) {
      const rolled = resolveIdentity(s, o).accessories;
      o.accessories = withAccessories(rolled, { eyewear: p.get('eyewear'), extra: p.get('extra') });
    }
    return resolveIdentity(s, o);
  }

  paramsOf(p: Picks = this.picks): PortraitParams {
    const params: PortraitParams = { ...portraitParamsOf(this.identityOf(p)), damage: Number(p.get('damage') ?? 0) as 0 | 1 | 2 | 3 };
    if (p.get('background')) params.backgroundType = p.get('background') as BackgroundType;
    return params;
  }

  /** What a seed gives a key, with the picks in p held. */
  private valueOf(k: Key, p: Picks, s: number): string {
    if (p.has(k)) return p.get(k)!;
    const id = this.identityOf(p, s);
    switch (k) {
      case 'job': return id.job;
      case 'faction': return id.factionArchetype ?? '';
      case 'background': return defaultBackgroundFor(s, id.job || undefined);
      case 'damage': return '0';
      case 'faceShape': case 'noseType': case 'eyeShape': case 'age': case 'skinMark': return String(id.detail[k] ?? '');
      case 'faceWidthJitter': case 'faceHeightJitter': return String(id.detail[k]);
      case 'faceWidth': return widthName(id.detail.faceWidthJitter);
      case 'faceLength': return lengthName(id.detail.faceHeightJitter);
      case 'eyewear': return eyewearOf(id.accessories);
      case 'extra': return extraOf(id.accessories);
      default: return String((id as unknown as Record<string, unknown>)[k] ?? '');
    }
  }

  /** What a seed gives a field, with the picks in p held. */
  valueFrom(f: Field, p: Picks, s: number): string { return this.valueOf(f.key, p, s); }

  /** The value showing now for a field. */
  showing(f: Field): string { return this.valueOf(f.key, this.picks, this.seed); }

  /** The picks a tile would give: the current ones with one field set. */
  withPick(k: Key, v: string): Picks { const p = new Map(this.picks); setPick(p, k, v, this.locks); return p; }

  pick(k: Key, v: string): void { setPick(this.picks, k, v, this.locks); }

  // ---- Locks ----

  isLocked(f: Field): boolean { return this.locks.has(f.key); }

  /** Lock a field as it shows now (its extras too), or unlock it; an unlocked field keeps its value until a roll. */
  setLock(f: Field, on: boolean): void {
    if (!on) { this.locks.delete(f.key); return; }
    for (const k of [f.key, ...(f.extras ?? [])]) this.picks.set(k, this.valueOf(k, this.picks, this.seed));
    this.locks.add(f.key);
  }

  unlockAll(): void { this.locks.clear(); }

  lockedFields(): Field[] { return this.fields.filter((f) => this.locks.has(f.key)); }

  // ---- Rolls ----

  /** The big ROLL: a new face; only the locked fields stay. */
  rollAll(): void { this.reseed(newSeed(this.rand)); }

  /** The face of a name: the same name always gives the same face; locked fields stay. */
  fromName(name: string): void { this.reseed(seedFromName(name)); }

  private reseed(seed: number): void {
    const keep: Picks = new Map();
    for (const f of this.lockedFields()) for (const k of [f.key, ...(f.extras ?? [])]) keep.set(k, this.valueOf(k, this.picks, this.seed));
    this.seed = seed;
    this.picks = keep;
  }

  /**
   * A tab's or a row's ROLL: only these fields change (and never a locked one). Everything else is held as it shows
   * now, and a fresh seed rolls the rest through the generator, so a rolled hair style still fits the face, job and
   * gender it sits on. Rolling the job lets the new job's own look through, unless that look is locked.
   */
  rollOnly(fields: Field[]): void {
    const rolling = fields.filter((f) => !this.locks.has(f.key));
    if (!rolling.length) return;
    const rollsJob = rolling.some((f) => f.key === 'job');
    const free = new Set<Key>(rolling.flatMap((f) => [f.key, ...(f.extras ?? [])]));
    if (rollsJob) for (const j of JOB_LOOK) if (!this.locks.has(j)) free.add(j);
    const held: Picks = new Map();
    for (const f of this.fields) {
      for (const k of [f.key, ...(f.extras ?? [])]) if (!free.has(k)) held.set(k, this.valueOf(k, this.picks, this.seed));
    }
    const s = newSeed(this.rand);
    const rolled: Picks = new Map();
    for (const f of rolling) {
      rolled.set(f.key, f.key === 'damage' ? f.values[Math.floor(this.rand() * f.values.length)]!.value : this.valueOf(f.key, held, s));
      for (const k of f.extras ?? []) rolled.set(k, this.valueOf(k, held, s));
    }
    this.picks = new Map([...held, ...rolled]);
  }

  // ---- The address: seed, picks, locks, tab and theme in the URL hash ----

  toHash(tab: string, theme?: string, row?: Key): string {
    const q = new URLSearchParams();
    if (theme) q.set('theme', theme);
    q.set('seed', String(this.seed));
    q.set('tab', tab);
    if (row) q.set('row', row);
    for (const f of this.fields) if (this.picks.has(f.key)) q.set(f.key, this.picks.get(f.key)!);
    for (const k of STRETCH) if (this.picks.has(k)) q.set(k, this.picks.get(k)!);
    if (this.locks.size) q.set('lock', this.lockedFields().map((f) => f.key).join(','));
    return '#' + q.toString();
  }

  /** The person as a short address: `<seed>`, then only what was picked by hand. loadHash reads the same words back. */
  sharePath(): string {
    const q = new URLSearchParams();
    for (const f of this.fields) if (this.picks.has(f.key)) q.set(f.key, this.picks.get(f.key)!);
    for (const k of STRETCH) if (this.picks.has(k)) q.set(k, this.picks.get(k)!);
    const picks = q.toString();
    return `${this.seed}${picks ? `?${picks}` : ''}`;
  }

  /** Load seed, picks and locks from a hash; unknown fields and values the config does not have are skipped. Returns the tab. */
  loadHash(hash: string): string | undefined {
    const q = new URLSearchParams(hash.replace(/^#/, ''));
    const seed = Number(q.get('seed'));
    if (q.has('seed') && Number.isFinite(seed)) this.seed = Math.trunc(seed);
    this.picks.clear();
    this.locks.clear();
    for (const f of this.fields) {
      const v = q.get(f.key);
      if (v !== null && f.values.some((o) => o.value === v)) this.picks.set(f.key, v);
    }
    for (const k of STRETCH) {
      const v = Number(q.get(k));
      if (q.has(k) && Number.isFinite(v) && Math.abs(v) <= STRETCH_RANGE[k]) this.picks.set(k, String(v));
    }
    for (const k of (q.get('lock') ?? '').split(',')) {
      const f = this.fields.find((x) => x.key === k);
      if (f) this.setLock(f, true);
    }
    const tab = q.get('tab') ?? undefined;
    return tab && this.tabs.some((t) => t.id === tab) ? tab : undefined;
  }
}

/** The sub-tab (row) a hash asks for, if any. */
export const rowOf = (hash: string) => new URLSearchParams(hash.replace(/^#/, '')).get('row') ?? undefined;

/** The theme a hash asks for (the village example), read before the config is set. */
export const themeOf = (hash: string) => new URLSearchParams(hash.replace(/^#/, '')).get('theme') ?? undefined;
