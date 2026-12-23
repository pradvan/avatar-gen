/**
 * What the kit costs, held by counts (a count does not depend on the machine): canvases made, faces built, pieces a
 * frame, rectangles drawn. And each shortcut gives the pixels of the slow way: the same check with
 * setAvatarPerf({ cache: false }). The look itself is held by test/picture.test.ts.
 */
import { describe, it, expect, afterEach } from 'vitest';
import * as K from '../src/index';
import { PixelBuffer } from '../src/core/PixelBuffer';
import { PixelSet } from '../src/portrait/layers/PixelSet';

const person = (i: number) => K.resolveIdentity((1000 + i * 7919) >>> 0, i % 2 ? { job: Object.values(K.NPC_JOBS)[i % 5] } : {});
const paramsOf = (i: number, more: Partial<K.PortraitParams> = {}): K.PortraitParams => ({ ...K.portraitParamsOf(person(i)), ...more });
const lookOf = (i: number) => K.Doll.dollLook(person(i));
const pixels = (cv: HTMLCanvasElement) => Array.from(cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data);
const same = (a: HTMLCanvasElement, b: HTMLCanvasElement) => expect(pixels(a)).toEqual(pixels(b));
const LINE = 'ALL HANDS, THIS IS THE BRIDGE. HOLD ON. ';

/** Count the canvases made while `work` runs. */
function canvasesMade(work: () => void): number {
  const doc = (globalThis as unknown as { document: { createElement: (tag: string) => unknown } }).document;
  const real = doc.createElement;
  let n = 0;
  doc.createElement = (tag: string) => { if (tag === 'canvas') n++; return real(tag); };
  try { work(); } finally { doc.createElement = real; }
  return n;
}

function blank(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = (globalThis as unknown as { document: Document }).document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

afterEach(() => { K.setAvatarPerf({ cache: true, stats: false }); });

describe('a living face on screen', () => {
  it('is 13 canvases when built and makes none after: talking, blinking, turning, hurt', () => {
    let L!: K.LivingFace;
    expect(canvasesMade(() => { L = new K.LivingFace(paramsOf(3)); })).toBe(13);
    // the first repaint of a page makes the one buffer every repaint after it shares
    expect(canvasesMade(() => { L.at(0, { talking: true, open: 1 }); })).toBeLessThanOrEqual(1);
    K.resetAvatarStats();
    const made = canvasesMade(() => {
      for (let n = 0; n < 600; n++) {
        const t = n * 16.7;
        L.at(t, { talking: true, open: K.mouthAt(LINE, (n % LINE.length) + 1), hitAt: Math.floor(t / 700) * 700 }, Math.floor(n / 150));
      }
    });
    expect(made).toBe(0);
    expect(K.avatarStats.buffers).toBe(0);
    expect(K.avatarStats.faces).toBe(0);
    expect(K.avatarStats.repaints).toBeGreaterThan(100);
    expect(K.avatarStats.damage).toBe(3);
    expect(L.repaints).toBeGreaterThan(100);
  });

  it('with the shortcuts off makes a canvas a repaint (the slow way, the way it was)', () => {
    K.setAvatarPerf({ cache: false });
    const L = new K.LivingFace(paramsOf(3));
    const made = canvasesMade(() => { for (let n = 0; n < 120; n++) L.at(n * 16.7, { talking: true, open: K.mouthAt(LINE, (n % LINE.length) + 1) }); });
    expect(made).toBeGreaterThan(20);
  });

  it('one pilot at four damage levels is one face, not four', () => {
    K.resetAvatarStats();
    const made = canvasesMade(() => {
      const L = new K.LivingFace(paramsOf(8));
      for (const d of [1, 2, 3]) { L.setDamage(d); L.at(d * 100); }
    });
    expect(made).toBe(13);
    expect(K.avatarStats.faces).toBe(1);
    expect(K.avatarStats.damage).toBe(3);
  });

  it('a damage level set on a face is the face built at that level, pixel for pixel, shortcuts on and off', () => {
    for (const cache of [true, false]) {
      K.setAvatarPerf({ cache });
      for (const i of [2, 5, 9, 14]) {
        const L = new K.LivingFace(paramsOf(i));
        L.at(0);
        for (const d of [2, 3, 1, 0, 3]) {
          const kept = L.at(500, {}, d);
          const level = d as 0 | 1 | 2 | 3;
          expect(L.damage).toBe(d);
          same(kept, new K.LivingFace(paramsOf(i, { damage: level })).at(500));
        }
      }
    }
  });

  it('setDamage paints the damage layer only, and nothing when the level is the one shown', () => {
    const L = new K.LivingFace(paramsOf(5));
    L.at(0);
    const before = L.portrait.layers.map((l) => (l.type === 'damage' ? [] : pixels(l.canvas)));
    K.resetAvatarStats();
    L.setDamage(3);
    L.setDamage(3);
    expect(K.avatarStats.repaints).toBe(1);
    expect(L.portrait.layers.map((l) => (l.type === 'damage' ? [] : pixels(l.canvas)))).toEqual(before);
    // levels outside 0 to 3 are clamped, as when a face is built
    L.setDamage(9);
    expect(L.damage).toBe(3);
    L.setDamage(-1);
    expect(L.damage).toBe(0);
  });
});

describe('a face built a piece at a time', () => {
  it('LivingFace.begin stepped to the end is the face built in one go: every layer and the picture', () => {
    for (const opts of [{}, { bare: true }]) {
      const whole = new K.LivingFace(paramsOf(11, { damage: 2 }), opts);
      const build = K.LivingFace.begin(paramsOf(11, { damage: 2 }), opts);
      expect(build.face).toBeNull();
      expect(build.left).toBe(13);
      let steps = 1;
      while (build.step()) { steps++; expect(build.left).toBe(13 - steps + 1); }
      expect(steps).toBe(13);
      expect(build.left).toBe(0);
      expect(build.step()).toBe(false); // over: more calls do nothing
      const face = build.face!;
      expect(face.portrait.layers.map((l) => l.type)).toEqual(whole.portrait.layers.map((l) => l.type));
      face.portrait.layers.forEach((l, n) => same(l.canvas, whole.portrait.layers[n]!.canvas));
      for (const t of [0, 340, 5000]) same(face.at(t, { talking: true, open: 0.6 }), whole.at(t, { talking: true, open: 0.6 }));
    }
  });

  it('beginCanvas stepped to the end is generateCanvas', () => {
    for (const i of [1, 4, 6]) {
      const params = paramsOf(i, { damage: (i % 4) as 0 | 1 | 2 | 3 });
      const build = new K.CharacterPortraitGenerator(params.seed).beginCanvas(params);
      expect(build.canvas).toBeNull();
      let steps = 1;
      while (build.step()) steps++;
      expect(steps).toBe(8);
      expect(build.left).toBe(0);
      same(build.canvas!, new K.CharacterPortraitGenerator(params.seed).generateCanvas(params));
    }
  });
});

describe('WarmQueue', () => {
  /** A clock that moves `ms` each time a piece of work says so. */
  const fake = () => { let t = 0; return { now: () => t, pass: (ms: number) => { t += ms; } }; };

  it('runs pieces in order until the budget has passed and leaves the rest', () => {
    const c = fake(), q = new K.WarmQueue(c.now), ran: string[] = [];
    const job = (name: string, pieces: number, ms: number) => { let n = 0; return () => { ran.push(name + n); c.pass(ms); return ++n < pieces; }; };
    const done: string[] = [];
    q.add(job('a', 3, 1.5), () => done.push('a'));
    q.add(job('b', 2, 1.5), () => done.push('b'));
    expect(q.size).toBe(2);
    expect(q.tick(4)).toBe(3); // 1.5, 3.0, 4.5: the piece in hand is finished, then it stops
    expect(ran).toEqual(['a0', 'a1', 'a2']);
    expect(done).toEqual(['a']);
    expect(q.size).toBe(1);
    expect(q.tick(4)).toBe(2);
    expect(ran).toEqual(['a0', 'a1', 'a2', 'b0', 'b1']);
    expect(done).toEqual(['a', 'b']);
    expect(q.size).toBe(0);
    expect(q.tick(4)).toBe(0);
    expect(q.stats).toMatchObject({ pieces: 5, done: 2, failed: 0, ticks: 2, worstPieceMs: 1.5, worstTickMs: 4.5 });
  });

  it('always runs one piece, however long, and one only when it used the budget', () => {
    const c = fake(), q = new K.WarmQueue(c.now);
    let n = 0;
    q.add(() => { c.pass(40); return ++n < 3; });
    expect(q.tick(4)).toBe(1);
    expect(q.tick(0)).toBe(1);
    expect(q.tick(4)).toBe(1);
    expect(q.size).toBe(0);
    expect(q.stats.worstPieceMs).toBe(40);
  });

  it('does nothing on hold, drops a job that throws and goes on, forgets on clear', () => {
    const c = fake(), q = new K.WarmQueue(c.now), ran: number[] = [];
    let called = 0;
    q.add(() => { throw new Error('bad'); }, () => { called++; });
    q.add(() => { ran.push(1); });
    q.hold = true;
    expect(q.tick(4)).toBe(0);
    q.hold = false;
    expect(q.tick(4)).toBe(2);
    expect(ran).toEqual([1]);
    expect(called).toBe(0);
    expect(q.stats.failed).toBe(1);
    expect((q.lastError as Error).message).toBe('bad');
    q.add(() => { ran.push(2); });
    q.clear();
    expect(q.size).toBe(0);
    expect(q.tick(4)).toBe(0);
    expect(ran).toEqual([1]);
  });

  it('a match start of 12 pilots in the queue: no tick does more than its budget and one piece', () => {
    const c = fake(), q = new K.WarmQueue(c.now), faces: K.LivingFace[] = [], stills: HTMLCanvasElement[] = [];
    // each piece is taken to cost 1 ms: the count is what is held here, the lab gives the real times
    const timed = (step: () => boolean) => () => { c.pass(1); return step(); };
    for (let k = 0; k < 12; k++) {
      const still = new K.CharacterPortraitGenerator(paramsOf(k).seed).beginCanvas(paramsOf(k));
      q.add(timed(still.step), () => stills.push(still.canvas!));
      const b = K.LivingFace.begin(paramsOf(k));
      q.add(timed(b.step), () => faces.push(b.face!));
    }
    let ticks = 0, most = 0;
    while (q.size) { most = Math.max(most, q.tick(4)); ticks++; }
    expect(faces.length).toBe(12);
    expect(stills.length).toBe(12);
    expect(q.stats.pieces).toBe(12 * (13 + 8));
    expect(most).toBe(4);
    expect(ticks).toBe(63);
    same(faces[7]!.at(0), new K.LivingFace(paramsOf(7)).at(0));
    same(stills[7]!, new K.CharacterPortraitGenerator(paramsOf(7).seed).generateCanvas(paramsOf(7)));
  });
});

describe('LivingFacePool', () => {
  it('as before by default: face() builds at once, up to the cap, and says what it did', () => {
    const pool = new K.LivingFacePool(2, 400);
    expect(pool.face('a', paramsOf(1), 0)).toBeInstanceOf(K.LivingFace);
    expect(pool.face('b', paramsOf(2), 0)).toBeInstanceOf(K.LivingFace);
    expect(pool.face('c', paramsOf(3), 100)).toBeNull(); // both drawn in the last 400 ms
    expect(pool.stats).toEqual({ built: 2, dropped: 0, rebuilt: 0, nulls: 1 });
    pool.face('b', paramsOf(2), 900);
    expect(pool.face('c', paramsOf(3), 1000)).toBeInstanceOf(K.LivingFace); // a, idle longest, is freed
    expect(pool.has('a')).toBe(false);
    expect(pool.has('c')).toBe(true);
    expect(pool.face('a', paramsOf(1), 2000)).toBeInstanceOf(K.LivingFace);
    expect(pool.stats).toEqual({ built: 4, dropped: 2, rebuilt: 1, nulls: 1 });
    expect(pool.size).toBe(2);
  });

  it('on hold face() never builds: null until tick() has built the face, then the same face', () => {
    const pool = new K.LivingFacePool(4, 400);
    pool.hold = true;
    K.resetAvatarStats();
    expect(pool.face('a', () => paramsOf(1), 0)).toBeNull();
    expect(pool.face('a', () => paramsOf(1), 16)).toBeNull();
    expect(K.avatarStats.faces).toBe(0);
    expect(pool.waiting).toBe(1);
    let ticks = 0;
    while (pool.waiting) { expect(pool.tick(16 * ++ticks, 0)).toBe(1); } // a budget of 0: one piece a frame
    expect(ticks).toBe(13);
    const L = pool.face('a', () => paramsOf(1), 300)!;
    expect(L).toBeInstanceOf(K.LivingFace);
    expect(pool.face('a', () => paramsOf(1), 316)).toBe(L);
    expect(pool.stats.built).toBe(1);
    same(L.at(316), new K.LivingFace(paramsOf(1)).at(316));
  });

  it('warm() builds ahead of need, once a key, in the order asked', () => {
    const pool = new K.LivingFacePool(16, 400);
    for (let k = 0; k < 6; k++) expect(pool.warm('p' + k, () => paramsOf(k))).toBe(false);
    pool.warm('p0', () => paramsOf(0));
    expect(pool.waiting).toBe(6);
    expect(pool.size).toBe(0);
    for (let n = 0; n < 13; n++) pool.tick(n, 0);
    expect(pool.has('p0')).toBe(true);
    expect(pool.has('p1')).toBe(false);
    while (pool.waiting) pool.tick(100, 1000);
    expect(pool.size).toBe(6);
    expect(pool.stats.built).toBe(6);
    expect(pool.warm('p3', () => paramsOf(3))).toBe(true);
    expect(pool.face('p3', () => paramsOf(3), 200)).toBeInstanceOf(K.LivingFace);
  });

  it('counts the faces a cap under the screens builds again', () => {
    // 5 faces take turns, 4 at a time, in a pool of 4: every turn frees the face the next turn wants
    const tight = new K.LivingFacePool(4, 400), roomy = new K.LivingFacePool(5, 400);
    for (const pool of [tight, roomy]) {
      for (let turn = 0; turn < 10; turn++) for (let k = 0; k < 4; k++) pool.face('f' + ((turn + k) % 5), () => paramsOf(k), turn * 1000);
    }
    expect(roomy.stats).toMatchObject({ built: 5, rebuilt: 0, dropped: 0 });
    expect(tight.stats.built).toBe(4 + 9);
    expect(tight.stats.rebuilt).toBe(8);
  });

  it('shares one queue with the host and forgets the line on clear', () => {
    const q = new K.WarmQueue(), pool = new K.LivingFacePool(4, 400, q);
    expect(pool.queue).toBe(q);
    let own = 0;
    pool.warm('a', paramsOf(1));
    q.add(() => { own++; });
    pool.clear();
    expect(pool.waiting).toBe(0);
    while (q.size) pool.tick(0, 1000);
    expect(own).toBe(1);
    expect(pool.size).toBe(0);
  });
});

describe('PixelBuffer', () => {
  const paint = (buf: PixelBuffer, n: number) => {
    buf.fillRect(10 + n, 20, 7, 5, '#c04020');
    buf.setPixel(40, 9 + n, '#20c040', 0.5);
    buf.setPixel(3, 60, 'rgba(10, 20, 30, 0.25)');
  };

  it('sends only what was written, and the canvas is the one the slow way gives', () => {
    const out: number[][] = [];
    for (const cache of [true, false]) {
      K.setAvatarPerf({ cache });
      const buf = new PixelBuffer(64, 64);
      paint(buf, 0);
      const first = pixels(buf.toCanvas());
      paint(buf, 6); // written again after it was handed out
      const second = pixels(buf.toCanvas());
      buf.clear();
      paint(buf, 2);
      out.push(first, second, pixels(buf.toCanvas()));
    }
    expect(out[0]).toEqual(out[3]);
    expect(out[1]).toEqual(out[4]);
    expect(out[2]).toEqual(out[5]);
    expect(out[2]!.some((v) => v > 0)).toBe(true);
    expect(out[1]).not.toEqual(out[2]); // clear() took the old pixels off the canvas
  });

  it('copyTo replaces a canvas with the buffer, whatever was on it', () => {
    const buf = new PixelBuffer(64, 64);
    paint(buf, 1);
    const { canvas, ctx } = blank(64, 64);
    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(0, 0, 64, 64);
    buf.copyTo(ctx);
    same(canvas, buf.toCanvas());
    buf.clear();
    buf.copyTo(ctx);
    expect(pixels(canvas).every((v) => v === 0)).toBe(true);
  });
});

describe('PixelSet', () => {
  it('answers as the Set of (y << 7) | (x & 0x7f) keys it took the place of', () => {
    const key = (x: number, y: number) => (y << 7) | (x & 0x7f);
    let seed = 12345;
    const rnd = (n: number) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
    const set = new PixelSet();
    for (let round = 0; round < 20; round++) {
      const was = new Set<number>();
      set.clear();
      // some rounds reach past the first table (y of 128 and more) and left of the picture (x under 0)
      const tall = round % 5 === 4 ? 300 : 70;
      for (let n = 0; n < 400; n++) { const x = rnd(90) - 10, y = rnd(tall); was.add(key(x, y)); set.add(x, y); }
      for (let y = -3; y < tall + 5; y++) for (let x = -12; x < 84; x++) {
        if (set.has(x, y) !== (y >= 0 && was.has(key(x, y)))) throw new Error(`round ${round}: differs at ${x}, ${y}`);
      }
    }
  });
});

describe('the dolls', () => {
  /** A canvas context that only counts. */
  const counter = () => {
    const c = { rects: 0, styles: 0, colour: '' };
    const ctx = { fillRect: () => { c.rects++; }, set fillStyle(v: string) { c.styles++; c.colour = v; }, get fillStyle() { return c.colour; } };
    return { c, ctx: ctx as unknown as CanvasRenderingContext2D };
  };

  it('drawDoll draws the pixels dollPixels lists, in that order, and sets a colour once a run', () => {
    const hurt = K.Doll.fresh();
    for (const cell of [K.Doll.cellAt(1, 13), K.Doll.cellAt(1, 14), K.Doll.cellAt(0, 7), K.Doll.cellAt(3, 3)]) hurt[cell] = 0;
    for (let i = 0; i < 12; i++) for (const cells of [null, hurt]) {
      const look = lookOf(i), pose = K.Doll.dollPoseAt(i + 1, 300 + i * 517, { facing: (['front', 'back', 'left', 'right'] as const)[i % 4], moving: i % 2 === 0, dirX: 1, walked: i * 3.5 });
      const list = K.Doll.dollPixels(cells, look, pose), seen: Array<[number, number, string]> = [];
      let colour = '';
      const ctx = { fillRect: (x: number, y: number) => { seen.push([x, y, colour]); }, set fillStyle(v: string) { colour = v; } } as unknown as CanvasRenderingContext2D;
      K.Doll.drawDoll(ctx, cells, look, pose, 5, 7, 3);
      expect(seen).toEqual(list.map((p) => [5 + p.x * 3, 7 + p.y * 3, p.colour]));
      const { c, ctx: count } = counter();
      K.Doll.drawDoll(count, cells, look, pose);
      expect(c.rects).toBe(list.length);
      expect(c.styles).toBe(list.filter((p, n) => n === 0 || p.colour !== list[n - 1]!.colour).length);
      expect(c.styles).toBeLessThan(list.length);
    }
  });

  it('drawCrowd draws the pixels crowdPixels lists, standing, down and crawling', () => {
    for (let i = 0; i < 9; i++) for (const options of [{}, { down: true }, { crawl: true, phase: i }]) {
      const look = lookOf(i), pose = K.Doll.dollPoseAt(i + 1, 300 + i * 517, { facing: (['front', 'left', 'right'] as const)[i % 3], moving: true, dirX: 1, walked: i * 2.5 });
      const list = K.Doll.crowdPixels(look, pose, options), seen: Array<[number, number, string]> = [];
      let colour = '';
      const ctx = { fillRect: (x: number, y: number) => { seen.push([x, y, colour]); }, set fillStyle(v: string) { colour = v; } } as unknown as CanvasRenderingContext2D;
      K.Doll.drawCrowd(ctx, look, pose, 4, 2, 2, options);
      expect(seen).toEqual(list.map((p) => [4 + p.x * 2, 2 + p.y * 2, p.colour]));
    }
  });

  it('DollSprites draws the pixels of drawDoll and drawCrowd, with a kept picture from the third sighting', () => {
    const hurt = K.Doll.fresh();
    for (const cell of [K.Doll.cellAt(1, 13), K.Doll.cellAt(1, 14), K.Doll.cellAt(1, 15), K.Doll.cellAt(0, 7)]) hurt[cell] = 0;
    const scene = (draw: (ctx: CanvasRenderingContext2D, i: number, n: number, pose: K.Doll.Pose, cells: Uint8Array | null, x: number, y: number, s: number, opt: K.Doll.CrowdOptions) => void) => {
      const { canvas, ctx } = blank(300, 220);
      for (let i = 0; i < 8; i++) for (let n = 0; n < 6; n++) {
        const pose = K.Doll.dollPoseAt(i + 1, 300 + n * 517, { facing: (['front', 'back', 'left', 'right'] as const)[(i + n) % 4], moving: n % 2 === 0, dirX: 1, walked: n * 3.5 + i, hitAt: n === 3 ? 300 + n * 517 - 20 : null, dirY: n === 2 ? 1 : undefined, aim: n === 1 || n === 2 ? i * 0.8 + n : null, shotAt: n === 1 && i % 2 ? 300 + n * 517 - 10 : null });
        draw(ctx, i, n, pose, i % 3 === 1 ? hurt : null, n * 48 + 2, i * 26 + 1, 1 + (n % 2), { down: n === 4, crawl: n === 5, phase: i });
      }
      return canvas;
    };
    const plain = scene((ctx, i, _n, pose, cells, x, y, s, opt) => { K.Doll.drawDoll(ctx, cells, lookOf2(i), pose, x, y, s); K.Doll.drawCrowd(ctx, lookOf2(i), pose, x + 24, y, s, opt); });
    for (const cache of [true, false]) {
      K.setAvatarPerf({ cache });
      const sprites = new K.Doll.DollSprites();
      const kept = (ctx: CanvasRenderingContext2D, i: number, _n: number, pose: K.Doll.Pose, cells: Uint8Array | null, x: number, y: number, s: number, opt: K.Doll.CrowdOptions) => { sprites.draw(ctx, cells, lookOf2(i), pose, x, y, s); sprites.drawCrowd(ctx, lookOf2(i), pose, x + 24, y, s, opt); };
      same(scene(kept), plain); // first sighting: drawn the plain way (but for a pose that comes twice in the scene)
      same(scene(kept), plain); // second: the picture is made and used
      const made = sprites.stats.kept;
      same(scene(kept), plain); // third: kept pictures only
      if (cache) {
        expect(made).toBeGreaterThan(60);
        expect(sprites.stats.kept).toBe(made);
        expect(sprites.stats.hits).toBeGreaterThanOrEqual(made * 2);
      } else {
        expect(sprites.stats).toMatchObject({ kept: 0, hits: 0, pixels: 0 });
      }
    }
  });

  it('DollSprites: a third sighting is one drawImage and no canvas; what cannot be kept is drawn the plain way', () => {
    const sprites = new K.Doll.DollSprites(), look = lookOf2(2), pose = K.Doll.restPose('front');
    const calls = { image: 0, rects: 0 };
    const sizes = new Set<string>();
    const ctx = { imageSmoothingEnabled: false, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '', fillRect: () => { calls.rects++; }, drawImage: (_c: unknown, _x: number, _y: number, w?: number, h?: number) => { calls.image++; sizes.add(w + 'x' + h); } } as unknown as CanvasRenderingContext2D;
    const whole = K.Doll.dollPixels(null, look, pose).length;
    sprites.draw(ctx, null, look, pose, 10, 10, 2);
    expect(calls).toEqual({ image: 0, rects: whole });
    expect(canvasesMade(() => sprites.draw(ctx, null, look, pose, 10, 10, 2))).toBe(1);
    expect(calls).toEqual({ image: 1, rects: whole });
    expect(canvasesMade(() => { for (let n = 0; n < 50; n++) sprites.draw(ctx, null, look, pose, 10 + n, 10, 2); })).toBe(0);
    expect(calls).toEqual({ image: 51, rects: whole });
    // the picture is kept a pixel a pixel and drawn at the scale asked
    expect(sprites.stats).toMatchObject({ kept: 1, hits: 51, plain: 1, pixels: K.Doll.FRAME_WIDTH * K.Doll.FRAME_HEIGHT });
    expect([...sizes]).toEqual([K.Doll.FRAME_WIDTH * 2 + 'x' + K.Doll.FRAME_HEIGHT * 2]);
    sprites.draw(ctx, null, look, pose, 10, 10, 5);
    sprites.draw(ctx, null, look, pose, 10, 10, 1);
    expect(sprites.stats).toMatchObject({ kept: 1, hits: 53 });
    calls.image -= 2;
    // a canvas that smooths, between pixels, see-through, another blend: the plain way
    (ctx as { imageSmoothingEnabled: boolean }).imageSmoothingEnabled = true;
    sprites.draw(ctx, null, look, pose, 10, 10, 2);
    (ctx as { imageSmoothingEnabled: boolean }).imageSmoothingEnabled = false;
    calls.rects -= whole;
    sprites.draw(ctx, null, look, pose, 10.5, 10, 2);
    (ctx as { globalAlpha: number }).globalAlpha = 0.5;
    sprites.draw(ctx, null, look, pose, 10, 10, 2);
    (ctx as { globalAlpha: number }).globalAlpha = 1;
    (ctx as { globalCompositeOperation: string }).globalCompositeOperation = 'lighter';
    sprites.draw(ctx, null, look, pose, 10, 10, 2);
    expect(calls).toEqual({ image: 51, rects: whole * 4 });
    // a pose moved by a fraction, or out of its frame: never kept
    const before = sprites.stats.kept, images = calls.image;
    for (let n = 0; n < 3; n++) {
      sprites.draw(ctx, null, look, { ...pose, x: 0.5 }, 0, 0, 2);
      sprites.draw(ctx, null, look, { ...pose, y: -5 }, 0, 0, 2);
      sprites.draw(ctx, null, look, { ...pose, x: 40 }, 0, 0, 2);
      sprites.drawCrowd(ctx, look, { ...pose, legL: [0.25, 0] }, 0, 0, 2);
    }
    expect(sprites.stats.kept).toBe(before);
    expect(calls.image).toBe(images);
    // another look, a hurt body: other pictures
    (ctx as { globalCompositeOperation: string }).globalCompositeOperation = 'source-over';
    const hurt = K.Doll.fresh();
    hurt[K.Doll.cellAt(0, 7)] = 0;
    for (let n = 0; n < 2; n++) { sprites.draw(ctx, null, lookOf2(3), pose, 0, 0, 2); sprites.draw(ctx, hurt, look, pose, 0, 0, 2); }
    expect(sprites.stats.kept).toBe(3);
    sprites.clear();
    expect(sprites.stats).toMatchObject({ kept: 0, pixels: 0 });
  });

  it('DollSprites holds no more pixels than its cap', () => {
    const one = K.Doll.FRAME_WIDTH * K.Doll.FRAME_HEIGHT, sprites = new K.Doll.DollSprites(one * 3);
    const { ctx } = blank(40, 40);
    for (let i = 0; i < 10; i++) for (let n = 0; n < 2; n++) sprites.draw(ctx, null, lookOf2(i), K.Doll.restPose('front'), 0, 0, 1);
    expect(sprites.stats.pixels).toBeLessThanOrEqual(one * 3);
    expect(sprites.stats.kept).toBeLessThanOrEqual(3);
    expect(sprites.stats.kept).toBeGreaterThan(0);
  });
});

/** Looks kept by number: a kept picture is found by the look object, as a game that holds each doll's look. */
const LOOKS = new Map<number, K.Doll.DollLook>();
function lookOf2(i: number): K.Doll.DollLook {
  let look = LOOKS.get(i);
  if (!look) LOOKS.set(i, look = lookOf(i));
  return look;
}

describe('the counters', () => {
  it('count what was made, and time it only when asked', () => {
    K.resetAvatarStats();
    expect(K.setAvatarPerf()).toEqual({ cache: true, stats: false });
    const params = paramsOf(4);
    new K.CharacterPortraitGenerator(params.seed).generateCanvas(params);
    new K.LivingFace(params).at(0);
    const walker = new K.AvatarWalkerGenerator();
    walker.generateStride(K.walkerAppearanceOf(person(4)));
    walker.generateOrthoFrames(K.walkerAppearanceOf(person(4)));
    expect(K.avatarStats).toMatchObject({ portraits: 1, faces: 1, bodies: 2, composites: 2, makeMs: 0, showMs: 0, worstMs: 0 });
    expect(K.avatarStats.buffers).toBeGreaterThanOrEqual(13);
    expect(K.setAvatarPerf({ stats: true })).toEqual({ cache: true, stats: true });
    new K.LivingFace(params).at(0);
    walker.generateStride(K.walkerAppearanceOf(person(4)));
    expect(K.avatarStats.makeMs).toBeGreaterThan(0);
    expect(K.avatarStats.showMs).toBeGreaterThan(0);
    expect(K.avatarStats.worstMs).toBeGreaterThan(0);
    expect(K.avatarStats.worstMs).toBeLessThanOrEqual(K.avatarStats.makeMs + K.avatarStats.showMs);
    K.resetAvatarStats();
    expect(K.avatarStats).toMatchObject({ portraits: 0, faces: 0, bodies: 0, makeMs: 0 });
  });
});
