/** The Avatar Studio's logic, headless: fields, swatches, the three rolls, the address. */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { SPACE_CONFIG, setAvatarConfig, attributeChoices, type AvatarConfig } from '../src/index';
import { VILLAGE_CONFIG } from '../examples/village';
import { LOOK, JOB_LOOK } from '../demo/fields';
import { Studio, themeOf, rowOf } from '../demo/studio';

/** A repeatable random source, so a failing roll test fails the same way every run. */
function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
}

const CONFIGS: AvatarConfig[] = [SPACE_CONFIG, VILLAGE_CONFIG];
afterAll(() => setAvatarConfig(SPACE_CONFIG));

/** Every field's showing value, by key. */
const snapshot = (s: Studio) => Object.fromEntries(s.fields.map((f) => [f.key, s.showing(f)]));
const changed = (a: Record<string, string>, b: Record<string, string>) => Object.keys(a).filter((k) => a[k] !== b[k]);

describe.each(CONFIGS)('studio fields ($name)', (cfg) => {
  // The theme is global: set it when this group runs, not while the file is being collected.
  beforeAll(() => setAvatarConfig(cfg));
  const studio = new Studio(cfg, 1);

  it('puts every look field, job, faction, background and damage in exactly one tab', () => {
    const keys = studio.tabs.flatMap((t) => t.fields.map((f) => f.key));
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of [...LOOK, 'job', 'faction', 'background', 'damage']) expect(keys).toContain(k);
  });

  it('offers every value the config can roll', () => {
    const c = attributeChoices(cfg);
    expect(studio.field('hairStyle').values).toEqual(c.hairStyles);
    expect(studio.field('clothingColor').values).toEqual(c.colorways);
    expect(studio.field('faceShape').values.map((o) => o.value)).toEqual(cfg.faceShapes);
  });

  it('gives every swatch a real colour', () => {
    for (const f of studio.fields.filter((x) => x.colour)) {
      for (const o of f.values) {
        for (const colour of f.colour!(o.value).filter(Boolean)) expect(colour, `${f.key} ${o.value}`).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('shows a value the field offers, for every field, across seeds', () => {
    for (const seed of [1, 2, 3, 87210, 424242]) {
      const s = new Studio(cfg, seed);
      for (const f of s.fields) expect(f.values.map((o) => o.value), `${f.key} seed ${seed}`).toContain(s.showing(f));
    }
  });
});

describe('studio rolls', () => {
  beforeAll(() => setAvatarConfig(SPACE_CONFIG));

  it('a row ROLL changes only that row', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(1));
    const style = s.field('hairStyle');
    const moved = new Set<string>();
    for (let i = 0; i < 12; i++) { const before = snapshot(s); s.rollOnly([style]); changed(before, snapshot(s)).forEach((k) => moved.add(k)); }
    expect([...moved]).toEqual(['hairStyle']);
  });

  it('a tab ROLL changes only that tab', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(2));
    const face = s.tabs.find((t) => t.id === 'face')!;
    const inTab = new Set<string>(face.fields.map((f) => f.key));
    const moved = new Set<string>();
    for (let i = 0; i < 12; i++) { const before = snapshot(s); s.rollOnly(face.fields); changed(before, snapshot(s)).forEach((k) => moved.add(k)); }
    expect([...moved].every((k) => inTab.has(k))).toBe(true);
    expect(moved.has('faceShape')).toBe(true);
  });

  it('the big ROLL gives a new seed and drops every pick', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(3));
    s.pick('hairStyle', 'mohawk');
    s.rollAll();
    expect(s.seed).not.toBe(87210);
    expect(s.picks.size).toBe(0);
  });

  it('a picked value shows and draws', () => {
    const s = new Studio(SPACE_CONFIG, 87210);
    s.pick('hairStyle', 'mohawk');
    expect(s.showing(s.field('hairStyle'))).toBe('mohawk');
    expect(s.paramsOf().hairStyle).toBe('mohawk');
  });

  it('a new job lets its own outfit, colours, hat and scene through, even after a roll held them', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(4));
    s.rollOnly([s.field('hairStyle')]);
    for (const k of JOB_LOOK) expect(s.picks.has(k)).toBe(true);
    const job = Object.keys(SPACE_CONFIG.jobs).find((j) => j !== s.picks.get('job'))!;
    s.pick('job', job);
    for (const k of JOB_LOOK) expect(s.picks.has(k), k).toBe(false);
    expect(s.picks.get('job')).toBe(job);
  });

  it('rolling the job leaves the job look free to follow it', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(5));
    s.rollOnly([s.field('hairStyle')]);
    s.rollOnly([s.field('job')]);
    for (const k of JOB_LOOK) expect(s.picks.has(k), k).toBe(false);
    expect(s.picks.has('hairStyle')).toBe(true);
  });

  it('a tile shows the face with one value changed and leaves the picks alone', () => {
    const s = new Studio(SPACE_CONFIG, 87210);
    const p = s.withPick('hairColor', 'pink');
    expect(p.get('hairColor')).toBe('pink');
    expect(s.picks.size).toBe(0);
  });
});

describe('studio address', () => {
  beforeAll(() => setAvatarConfig(SPACE_CONFIG));

  it('round-trips seed, picks and tab through the hash', () => {
    const a = new Studio(SPACE_CONFIG, 87210, rng(6));
    a.rollOnly(a.tabs.find((t) => t.id === 'hair')!.fields);
    a.pick('job', '');
    const hash = a.toHash('hair');
    const b = new Studio(SPACE_CONFIG, 1);
    expect(b.loadHash(hash)).toBe('hair');
    expect(b.seed).toBe(87210);
    expect(snapshot(b)).toEqual(snapshot(a));
    expect(b.paramsOf()).toEqual(a.paramsOf());
  });

  it('skips unknown fields, values the config lacks, a bad tab and a bad seed', () => {
    const s = new Studio(SPACE_CONFIG, 5);
    expect(s.loadHash('#seed=abc&tab=nope&hairStyle=not_a_style&colour=red&skinTone=pale')).toBeUndefined();
    expect(s.seed).toBe(5);
    expect([...s.picks]).toEqual([['skinTone', 'pale']]);
  });

  it('reads the theme from the hash', () => {
    expect(themeOf('#theme=village&seed=1')).toBe('village');
    expect(themeOf('#seed=1')).toBeUndefined();
    expect(new Studio(SPACE_CONFIG, 1).toHash('face', 'village')).toMatch(/^#theme=village&seed=1&tab=face/);
    // the short address to share: the seed alone, and the picks when there are any
    const s2 = new Studio(SPACE_CONFIG, 310857);
    expect(s2.sharePath()).toBe('310857');
    s2.pick('headwear', s2.field('headwear').values[1]!.value);
    const [seed, picks] = s2.sharePath().split('?');
    const back = new Studio(SPACE_CONFIG, 1);
    back.loadHash(`#seed=${seed}&${picks}`);
    expect(back.paramsOf()).toEqual(s2.paramsOf());
  });
});

describe('studio head, nose and locks', () => {
  beforeAll(() => setAvatarConfig(SPACE_CONFIG));
  const stretch = (s: Studio) => { const d = s.identityOf().detail; return `${d.faceWidthJitter},${d.faceHeightJitter}`; };

  it('a FACE roll changes the nose and the head stretch', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(7));
    const face = s.tabs.find((t) => t.id === 'face')!;
    const noses = new Set<string>(), stretches = new Set<string>();
    for (let i = 0; i < 12; i++) { s.rollOnly(face.fields); noses.add(s.showing(s.field('noseType'))); stretches.add(stretch(s)); }
    expect(noses.size).toBeGreaterThan(1);
    expect(stretches.size).toBeGreaterThan(1);
  });

  it('the head stretch rolls with Width and Length and holds when another row rolls', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(8));
    const before = stretch(s);
    for (let i = 0; i < 6; i++) { s.rollOnly([s.field('hairStyle')]); s.rollOnly([s.field('faceShape')]); }
    expect(stretch(s)).toBe(before);
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) { s.rollOnly([s.field('faceWidth'), s.field('faceLength')]); seen.add(stretch(s)); }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('Width and Length pick the head by name; a pick drops the exact stretch', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(14));
    s.rollOnly([s.field('faceWidth')]);
    expect(s.picks.has('faceWidthJitter')).toBe(true);
    s.pick('faceWidth', 'wide');
    s.pick('faceLength', 'short');
    expect(s.picks.has('faceWidthJitter')).toBe(false);
    expect(stretch(s)).toBe('0.05,-0.03');
    expect(s.showing(s.field('faceWidth'))).toBe('wide');
  });

  it('Eyewear and Extra set one of each and keep the other as rolled', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(15));
    s.pick('job', 'pirate');
    s.pick('eyewear', 'monocle');
    expect(s.showing(s.field('eyewear'))).toBe('monocle');
    const extra = s.showing(s.field('extra'));
    s.pick('extra', 'necklace');
    expect(s.identityOf().accessories).toEqual(['monocle', 'necklace']);
    s.pick('eyewear', 'none');
    expect(s.identityOf().accessories).toEqual(['necklace']);
    expect(extra).toBeTypeOf('string');
    for (const v of s.field('eyewear').values) expect(['none', 'glasses', 'shades', 'visor', 'goggles', 'monocle', 'eyepatch', 'eyepatch_right']).toContain(v.value);
  });

  it('a name gives the same face every time and keeps the locks', () => {
    const a = new Studio(SPACE_CONFIG, 1, rng(16)), b = new Studio(SPACE_CONFIG, 2, rng(17));
    a.pick('hairStyle', 'mohawk');
    a.setLock(a.field('hairStyle'), true);
    a.fromName('Ada Lovelace');
    b.fromName(' ada lovelace ');
    expect(a.seed).toBe(b.seed);
    expect(a.showing(a.field('hairStyle'))).toBe('mohawk');
    expect(a.showing(a.field('skinTone'))).toBe(b.showing(b.field('skinTone')));
  });

  it('the big ROLL keeps locked fields (with the head stretch) and changes the rest', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(9));
    s.pick('hairStyle', 'mohawk');
    s.setLock(s.field('hairStyle'), true);
    s.setLock(s.field('faceShape'), true);
    s.setLock(s.field('faceWidth'), true);
    s.setLock(s.field('faceLength'), true);
    const head = s.showing(s.field('faceShape')), bend = stretch(s);
    for (let i = 0; i < 5; i++) s.rollAll();
    expect(s.showing(s.field('hairStyle'))).toBe('mohawk');
    expect(s.showing(s.field('faceShape'))).toBe(head);
    expect(stretch(s)).toBe(bend);
    expect(s.seed).not.toBe(87210);
    expect([...s.picks.keys()].sort()).toEqual(['faceHeightJitter', 'faceLength', 'faceShape', 'faceWidth', 'faceWidthJitter', 'hairStyle']);
  });

  it('a tab ROLL skips locked rows, and a locked row ROLL does nothing', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(10));
    s.setLock(s.field('skinTone'), true);
    const skin = s.showing(s.field('skinTone'));
    const face = s.tabs.find((t) => t.id === 'face')!;
    for (let i = 0; i < 8; i++) s.rollOnly(face.fields);
    expect(s.showing(s.field('skinTone'))).toBe(skin);
    const before = snapshot(s);
    s.rollOnly([s.field('skinTone')]);
    expect(snapshot(s)).toEqual(before);
  });

  it('a tile pick on a locked row changes it and keeps it locked', () => {
    const s = new Studio(SPACE_CONFIG, 87210);
    s.setLock(s.field('hairColor'), true);
    s.pick('hairColor', 'pink');
    expect(s.isLocked(s.field('hairColor'))).toBe(true);
    s.rollAll();
    expect(s.showing(s.field('hairColor'))).toBe('pink');
  });

  it('a new job keeps a locked outfit and lets the unlocked parts follow the job', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(11));
    s.rollOnly([s.field('hairStyle')]);
    s.setLock(s.field('clothing'), true);
    const top = s.showing(s.field('clothing'));
    const job = Object.keys(SPACE_CONFIG.jobs).find((j) => j !== s.picks.get('job'))!;
    s.pick('job', job);
    expect(s.picks.get('clothing')).toBe(top);
    expect(s.picks.has('clothingColor')).toBe(false);
    s.rollOnly([s.field('job')]);
    expect(s.picks.get('clothing')).toBe(top);
  });

  it('unlocking keeps the value until the next roll', () => {
    const s = new Studio(SPACE_CONFIG, 87210, rng(12));
    s.pick('hairStyle', 'afro');
    s.setLock(s.field('hairStyle'), true);
    s.setLock(s.field('hairStyle'), false);
    expect(s.showing(s.field('hairStyle'))).toBe('afro');
    s.setLock(s.field('eyeColor'), true);
    s.unlockAll();
    expect(s.locks.size).toBe(0);
  });

  it('the address round-trips locks and the head stretch', () => {
    const a = new Studio(SPACE_CONFIG, 87210, rng(13));
    a.rollOnly([a.field('faceShape'), a.field('faceWidth')]);
    a.setLock(a.field('faceWidth'), true);
    a.setLock(a.field('skinTone'), true);
    const b = new Studio(SPACE_CONFIG, 1);
    b.loadHash(a.toHash('face'));
    expect([...b.locks].sort()).toEqual(['faceWidth', 'skinTone']);
    expect(stretch(b)).toBe(stretch(a));
    expect(b.paramsOf()).toEqual(a.paramsOf());
  });

  it('skips a head stretch out of range and an unknown lock', () => {
    const s = new Studio(SPACE_CONFIG, 5);
    s.loadHash('#seed=5&faceWidthJitter=0.9&faceHeightJitter=x&lock=nope');
    expect(s.picks.size).toBe(0);
    expect(s.locks.size).toBe(0);
  });
});

describe('studio sub-tab address', () => {
  it('keeps the open row in the hash', () => {
    const s = new Studio(SPACE_CONFIG, 1);
    const hash = s.toHash('hair', undefined, 'hairStyle');
    expect(rowOf(hash)).toBe('hairStyle');
    expect(new Studio(SPACE_CONFIG, 2).loadHash(hash)).toBe('hair');
    expect(rowOf(s.toHash('background'))).toBeUndefined();
  });
});

describe('the scenes of the shared list in the studio', () => {
  const NEW = ['cockpit1', 'cockpit6', 'cockpit4', 'cockpit5', 'car', 'dust', 'frost', 'hangarbay', 'freeport'];

  it('are on the scene picker, under their names, and are picked, never rolled', () => {
    setAvatarConfig(SPACE_CONFIG);
    const s = new Studio(SPACE_CONFIG, 1, rng(5));
    const tiles = Object.fromEntries(s.field('background').values.map((o) => [o.value, o.label]));
    for (const scene of NEW) expect(tiles[scene], scene).toBeTruthy();
    expect(tiles.cockpit4).toBe('FF-37 cockpit');
    expect(tiles.hangarbay).toBe('Hangar Bay');
    // a roll of the scene lands on what a seed can roll
    for (let i = 0; i < 60; i++) { s.rollOnly([s.field('background')]); expect(NEW).not.toContain(s.showing(s.field('background'))); }
    // a pick is drawn, and comes back from the address
    s.pick('background', 'frost');
    expect(s.paramsOf().backgroundType).toBe('frost');
    const b = new Studio(SPACE_CONFIG, 2);
    b.loadHash(s.toHash('background'));
    expect(b.paramsOf().backgroundType).toBe('frost');
  });
});
