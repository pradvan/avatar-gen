/**
 * The look is held while the kit is made cheaper. Each line of GOLDEN is a fingerprint of pixels taken from the code
 * before the cost work: still portraits, every layer of a living face, living faces played frame by frame (at rest,
 * talking, pulling faces, a fight with the damage climbing), the layer repaint calls of the player, and the dolls.
 *
 * The played scenes are checked three ways: with the kit's shortcuts on, with them off
 * (setAvatarPerf({ cache: false })), and with a face built fresh for every frame looked at. So a face whose damage
 * layer was repainted equals a face built at that level, pixel for pixel, and a change that moves one pixel fails.
 *
 * After a deliberate change of look: GOLDEN=write npx vitest run test/picture.test.ts, then paste
 * out/picture-golden.json over the table below.
 */
import { describe, it, expect, afterAll } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from '../src/index';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const kit = K as unknown as Record<string, any>;
const setPerf = (o: Record<string, unknown>) => { if (kit.setAvatarPerf) kit.setAvatarPerf(o); };

const JOBS = Object.values(K.NPC_JOBS);
const FACTIONS = K.FACTION_ARCHETYPES;
/** Person i: every other one has a job, every fifth a faction. */
const person = (i: number) => K.resolveIdentity((1000 + i * 7919) >>> 0, {
  ...(i % 2 ? { job: JOBS[(i >> 1) % JOBS.length] } : {}),
  ...(i % 5 === 0 ? { factionArchetype: FACTIONS[(i / 5) % FACTIONS.length] } : {}),
});
const paramsOf = (i: number, more: Partial<K.PortraitParams> = {}): K.PortraitParams => ({ ...K.portraitParamsOf(person(i)), ...more });
const pixels = (cv: HTMLCanvasElement) => cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
const sha = () => createHash('sha1');
const done = (h: ReturnType<typeof sha>) => h.digest('hex').slice(0, 16);

const LINE = 'ALL HANDS, THIS IS THE BRIDGE. HOLD ON TO SOMETHING, WE ARE GOING IN. ';
const BROWS: K.EyebrowExpression[] = ['neutral', 'raised', 'furrowed', 'sad', 'one_raised'];
const MOUTHS: K.MouthExpression[] = ['neutral', 'smile', 'frown'];
/** The damage level of pilot k at t: it climbs to 3, holds, and is mended. */
const dmgAt = (k: number, t: number) => Math.min(3, Math.floor((t + k * 900) / 2500) % 5) as 0 | 1 | 2 | 3;

/** What each played scene tells face k at t (ms). Nothing here depends on what came before. */
const CUES: Record<string, (k: number, t: number) => K.LifeCue> = {
  rest: () => ({}),
  talk: (k, t) => ({ talking: true, open: K.mouthAt(LINE, (Math.floor(t / 33 + k * 7) % LINE.length) + 1) }),
  faces: (k, t) => {
    const n = Math.floor(t / 400) + k;
    return [
      { wink: true }, { look: { x: 1, y: 0 } }, { look: { x: -0.4, y: 1 } }, { look: { x: 0, y: 1, lids: false } }, { shut: true },
      { blinkAt: Math.floor(t / 400) * 400 + 60 }, { brows: BROWS[n % 5], mouth: MOUTHS[n % 3] }, { calm: true, open: 0.6 }, { breath: false },
      { brows: BROWS[(n + 2) % 5], open: (n % 6) / 5 },
    ][n % 10]!;
  },
  fight: (k, t) => ({ dmg: dmgAt(k, t), hitAt: Math.floor((t + k * 130) / 700) * 700 - k * 130 }),
};
const PLAYED = Object.keys(CUES);
const FRAMES = 900, STEP = 1000 / 60, FACES = 4;

/**
 * A played scene. kept: one living face a person, every frame shown, the damage level set on it as it changes.
 * fresh: a new face for each frame looked at, built at that damage level.
 */
function play(name: string, how: 'kept' | 'fresh'): string {
  const cue = CUES[name]!, h = sha(), fight = name === 'fight';
  for (let k = 0; k < FACES; k++) {
    const i = 40 + k * 3, opts = { bare: k === 3 };
    let L: any = how === 'kept' ? new K.LivingFace(paramsOf(i), opts) : null, level = 0;
    for (let n = 0; n < FRAMES; n++) {
      const t = n * STEP, d = fight ? dmgAt(k, t) : 0;
      if (how === 'fresh') {
        if (n % 10) continue;
        h.update(pixels(new K.LivingFace(paramsOf(i, { damage: d }), opts).at(t, cue(k, t))));
        continue;
      }
      if (d !== level) {
        level = d;
        if (L.setDamage) L.setDamage(d); else L = new K.LivingFace(paramsOf(i, { damage: d }), opts);
      }
      const cv = L.at(t, cue(k, t));
      if (n % 10 === 0) h.update(pixels(cv));
    }
  }
  return done(h);
}

const SCENES: Record<string, () => string> = {
  /** 96 still portraits, the damage level turning with the person. */
  stills: () => {
    const h = sha();
    for (let i = 0; i < 96; i++) h.update(pixels(new K.CharacterPortraitGenerator(person(i).seed).generateCanvas(paramsOf(i, { damage: (i % 4) as 0 | 1 | 2 | 3 }))));
    return done(h);
  },
  /** Stills pulling a face (the expression argument of generateCanvas). */
  stillFaces: () => {
    const h = sha();
    for (let i = 0; i < 30; i++) {
      const state = { eyebrows: BROWS[i % 5]!, mouth: MOUTHS[i % 3]!, mouthOpenProgress: (i % 6) / 6, expressionTimer: 0 };
      h.update(pixels(new K.CharacterPortraitGenerator(person(i).seed).generateCanvas(paramsOf(i, { backgroundType: i % 2 ? 'none' : undefined }), state)));
    }
    return done(h);
  },
  /** Every layer of 32 living portraits as built, and the picture put together. */
  layers: () => {
    const h = sha();
    for (let i = 0; i < 32; i++) {
      const P = new K.CharacterPortraitGenerator(person(i).seed).generateAnimatedPortrait(paramsOf(i, { damage: (i % 4) as 0 | 1 | 2 | 3 }));
      for (const l of P.layers) { h.update(l.type); h.update(pixels(l.canvas)); }
      h.update(pixels(P.compositeCanvas));
    }
    return done(h);
  },
  /** The generator's own repaint calls (what AnimatedPortraitPlayer drives), states set by hand. */
  player: () => {
    const h = sha();
    for (let i = 0; i < 6; i++) {
      const g = new K.CharacterPortraitGenerator(person(i).seed), P = g.generateAnimatedPortrait(paramsOf(i));
      [0, 0.3, 0.6, 1, 0.5, 0.1, 0].forEach((p, n) => {
        P.blinkState.progress = p; g.regenerateEyeSocketsLayer(P);
        P.eyeGaze.x = p * 2 - 1; P.eyeGaze.y = 0.5 - p; g.regenerateEyeIrisLayer(P);
        g.setExpression(P, BROWS[(n + i) % 5], MOUTHS[(n + i) % 3]);
        g.setMouthOpenAmount(P, p, true);
        g.regenerateFaceLayer(P, g.adjustLightForHeadTurn(K.DEFAULT_LIGHT_DIRECTION, p - 0.5, 0));
        P.headRotation.yaw = p - 0.5; P.headRotation.pitch = (0.5 - p) / 2; g.updateLayerOffsets(P);
        h.update(pixels(P.compositeCanvas));
      });
    }
    return done(h);
  },
  /** The 6 x 16 doll on a canvas: every facing, walking, crawling, hit, wounded, at 1 and 3 canvas pixels a pixel. */
  dolls: () => {
    const h = sha(), { Doll } = K;
    const cv = document.createElement('canvas'); cv.width = 240; cv.height = 80; const x = cv.getContext('2d')!;
    for (let i = 0; i < 12; i++) {
      const look = Doll.dollLook(person(i)), cells = Doll.fresh();
      if (i % 3 === 1) for (const c of [Doll.cellAt(1, 12), Doll.cellAt(1, 13), Doll.cellAt(1, 14), Doll.cellAt(1, 15), Doll.cellAt(0, 7)]) cells[c] = 0;
      if (i % 3 === 2) for (let y = 11; y < 16; y++) for (let cx = 0; cx < 6; cx++) cells[Doll.cellAt(cx, y)] = 0;
      x.clearRect(0, 0, 240, 80);
      Doll.FACINGS.forEach((facing, f) => {
        for (let n = 0; n < 6; n++) {
          const t = 300 + n * 517 + i * 91;
          const pose = Doll.dollPoseAt(person(i).seed, t, { facing, moving: n % 2 === 0, dirX: f % 2 ? -1 : 1, walked: n * 3.5 + i, crawl: i % 3 === 2, hitAt: n === 3 ? t - 30 : null, hitAngle: n, shotAt: n === 4 ? t - 10 : null });
          Doll.drawDoll(x, i % 3 ? cells : null, look, pose, n * 40, f * 20, 1);
          if (n === 5) Doll.drawDoll(x, i % 3 ? cells : null, look, pose, n * 40 + 8, f * 20 - (f ? 20 : 0), 3);
        }
      });
      h.update(pixels(cv));
      h.update(pixels(Doll.dollCanvas(i % 3 ? cells : null, look, Doll.restPose('left'), 2)));
      h.update(JSON.stringify(Doll.dollPixels(i % 3 ? cells : null, look, Doll.dollPoseAt(7, 1234 + i * 77, { facing: 'right', moving: true, dirX: 1, walked: i }))));
    }
    return done(h);
  },
  /** The 3 x 8 crowd doll: standing, walking, down, crawling. */
  crowd: () => {
    const h = sha(), { Doll } = K;
    const cv = document.createElement('canvas'); cv.width = 200; cv.height = 60; const x = cv.getContext('2d')!;
    for (let i = 0; i < 12; i++) {
      const look = Doll.dollLook(person(i));
      x.clearRect(0, 0, 200, 60);
      Doll.FACINGS.forEach((facing, f) => {
        for (let n = 0; n < 6; n++) {
          const pose = Doll.dollPoseAt(person(i).seed, 200 + n * 431, { facing, moving: n % 2 === 0, dirX: f % 2 ? -1 : 1, walked: n * 3.5, hitAt: n === 3 ? 200 + n * 431 - 20 : null });
          Doll.drawCrowd(x, look, pose, n * 30, f * 14, 1, { down: n === 4, crawl: n === 5, phase: i });
          if (n === 2) Doll.drawCrowd(x, look, pose, n * 30 + 14, f * 14, 2);
        }
      });
      h.update(pixels(cv));
      h.update(pixels(Doll.crowdCanvas(look, Doll.restPose('back'), 2)));
    }
    return done(h);
  },
};

// Taken from the code before the cost work (see the top of the file).
const GOLDEN: Record<string, string> = {
  stills: 'f891b7a309a87974',
  stillFaces: '509f94345c28f2c2',
  layers: '223d1e4fbdbadae0',
  player: '455567c8530798f5',
  dolls: '4e545ce1169d7aa2',
  crowd: 'c80a3e0a221d9fbe',
  rest: 'fe89fbe86aa0b6df',
  talk: '40167bf0a6b315ad',
  faces: '9b084ab995366a0a',
  fight: '8c321f75c9957e0a',
};

if (process.env.GOLDEN === 'write') {
  it('writes out/picture-golden.json', () => {
    const out: Record<string, string> = {};
    for (const name of Object.keys(SCENES)) out[name] = SCENES[name]!();
    for (const name of PLAYED) out[name] = play(name, 'fresh');
    mkdirSync(resolve(root, 'out'), { recursive: true });
    writeFileSync(resolve(root, 'out/picture-golden.json'), JSON.stringify(out, null, 2) + '\n');
    expect(Object.keys(out).length).toBeGreaterThan(0);
  });
} else {
  afterAll(() => setPerf({ cache: true }));
  for (const cache of [true, false]) {
    describe(cache ? 'the look, with the kit\'s shortcuts on' : 'the look, with the shortcuts off', () => {
      for (const name of Object.keys(SCENES)) {
        it(`${name} is the picture on record`, () => { setPerf({ cache }); expect(SCENES[name]!()).toBe(GOLDEN[name]); });
      }
      for (const name of PLAYED) {
        it(`${name}, played on one face a person, is the picture on record`, () => { setPerf({ cache }); expect(play(name, 'kept')).toBe(GOLDEN[name]); });
      }
    });
  }
  describe('a face built fresh for each frame', () => {
    for (const name of PLAYED) {
      it(`${name} is the picture on record`, () => { setPerf({ cache: true }); expect(play(name, 'fresh')).toBe(GOLDEN[name]); });
    }
  });
}
