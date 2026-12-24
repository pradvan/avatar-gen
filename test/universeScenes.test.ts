/**
 * The backdrops of the shared list's ships and places: the four cockpits, the space car, Dust, Frost, the Hangar Bay, Freeport.
 *
 * They are opt-in. No job and no civilian rolls one, so the backdrop every seed rolls is the one it rolled before
 * they came in (held here by a fingerprint of the rolls); they are reached by name or through sceneFor().
 *
 * Each line of GOLDEN is a fingerprint of a scene's pixels, alone and behind people, as in picture.test.ts. After a
 * deliberate change of look: GOLDEN=write npx vitest run test/universeScenes.test.ts, then paste
 * out/universe-scenes-golden.json over the table below.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as K from '../src/index';
import * as U from '../src/universe/universe.mjs';
import { VILLAGE_CONFIG } from '../examples/village';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const NEW = ['cockpit1', 'cockpit6', 'cockpit4', 'cockpit5', 'car', 'dust', 'frost', 'hangarbay', 'freeport'];
const ROLLED = ['hangar', 'nebula', 'cockpit', 'cantina', 'station', 'engine', 'planet', 'bridge', 'cargo', 'nightcity'];
const JOBS = Object.values(K.NPC_JOBS);
const FACTIONS = K.FACTION_ARCHETYPES;
/** Person i, as in picture.test.ts: every other one has a job, every fifth a faction. */
const person = (i: number) => K.resolveIdentity((1000 + i * 7919) >>> 0, {
  ...(i % 2 ? { job: JOBS[(i >> 1) % JOBS.length] } : {}),
  ...(i % 5 === 0 ? { factionArchetype: FACTIONS[(i / 5) % FACTIONS.length] } : {}),
});
const pixels = (cv: HTMLCanvasElement) => cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
const alone = (scene: string, seed: number) => { const buf = new K.PixelBuffer(64, 64); K.SPACE_CONFIG.scenes[scene]!(buf, seed); return pixels(buf.toCanvas()); };
const behind = (scene: string, i: number) => pixels(new K.CharacterPortraitGenerator(person(i).seed).generateCanvas({ ...K.portraitParamsOf(person(i)), backgroundType: scene, damage: (i % 4) as 0 | 1 | 2 | 3 }));

/** A scene's fingerprint: the backdrop alone at five seeds, then behind twelve people. */
function fingerprint(scene: string): string {
  const h = createHash('sha1');
  for (const seed of [1, 7, 700, 2024, 987654321]) h.update(alone(scene, seed));
  for (let i = 0; i < 12; i++) h.update(behind(scene, i));
  return h.digest('hex').slice(0, 16);
}

const GOLDEN: Record<string, string> = {
  cockpit1: '564a71444a15e1d1',
  cockpit6: 'e6294d62779086f7',
  cockpit4: '83a0ef5442a8bedd',
  cockpit5: 'a624cbf05a5638b9',
  car: '255c5f00484f85a9',
  dust: '313b4c93c03503ec',
  frost: 'f6d1cef0ca2ba8c0',
  hangarbay: 'c8e529a7c0707c81',
  freeport: 'a5812ff7352de866',
};

afterEach(() => K.resetAvatarConfig());

if (process.env.GOLDEN === 'write') {
  it('writes out/universe-scenes-golden.json', () => {
    const out: Record<string, string> = {};
    for (const scene of NEW) out[scene] = fingerprint(scene);
    mkdirSync(resolve(root, 'out'), { recursive: true });
    writeFileSync(resolve(root, 'out/universe-scenes-golden.json'), JSON.stringify(out, null, 2) + '\n');
    expect(Object.keys(out).length).toBe(NEW.length);
  });
} else {
  describe('the look of the new scenes', () => {
    for (const cache of [true, false]) {
      for (const scene of NEW) {
        it(`${scene} is the picture on record${cache ? '' : ', with the kit\'s shortcuts off'}`, () => {
          K.setAvatarPerf({ cache });
          try { expect(fingerprint(scene)).toBe(GOLDEN[scene]); } finally { K.setAvatarPerf({ cache: true }); }
        });
      }
    }
  });
}

describe('the new scenes', () => {
  it('are registered, named after the list, and painted over the whole picture', () => {
    expect(K.UNIVERSE_SCENES).toEqual(NEW);
    expect(Object.keys(K.SPACE_CONFIG.scenes)).toEqual([...ROLLED, ...NEW]);
    expect(K.checkAvatarConfig(K.SPACE_CONFIG)).toEqual([]);
    for (const scene of NEW) {
      const d = alone(scene, 5);
      let clear = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] !== 255) clear++;
      expect(clear, `${scene} leaves pixels unpainted`).toBe(0);
      expect(Buffer.from(alone(scene, 5)).equals(Buffer.from(alone(scene, 5))), `${scene} is the same picture twice`).toBe(true);
      expect(Buffer.from(alone(scene, 5)).equals(Buffer.from(alone(scene, 6))), `${scene} changes with the seed`).toBe(false);
    }
    // four cockpits, four pictures; and none of them the plain cockpit
    const looks = [...U.SHIP_COCKPITS, 'cockpit'].map((s) => createHash('sha1').update(alone(s, 5)).digest('hex'));
    expect(new Set(looks).size).toBe(5);
  });

  it('show in an editor\'s list under the list\'s names', () => {
    const labels = Object.fromEntries(K.attributeChoices(K.SPACE_CONFIG).backgrounds.map((o) => [o.value, o.label]));
    for (const id of U.SHIP_COCKPITS) expect(labels[id]).toBe(`${U.COCKPITS[id].name} cockpit`);
    expect(labels.dust).toBe(U.PLACES.dust.name);
    expect(labels.frost).toBe(U.PLACES.frost.name);
    expect(labels.hangarbay).toBe(U.PLACES.hangar.name);
    expect(labels.freeport).toBe(U.PLACES.freeport.name);
    expect(labels.hangar).toBe('hangar');
    // a config that takes the space labels but not the scenes shows none of them
    expect(K.attributeChoices(VILLAGE_CONFIG).backgrounds.map((o) => o.value)).not.toContain('dust');
  });

  it('wear the instrument colour the list gives each cockpit', () => {
    const hex = (d: Uint8ClampedArray, i: number) => '#' + [d[i], d[i + 1], d[i + 2]].map((n) => n!.toString(16).padStart(2, '0')).join('');
    for (const id of ['cockpit1', 'cockpit6', 'cockpit4'] as const) {
      const d = alone(id, 5), seen = new Set<string>();
      for (let i = 0; i < d.length; i += 4) seen.add(hex(d, i));
      expect(seen.has(U.COCKPITS[id].ink), `${id} shows ${U.COCKPITS[id].ink}`).toBe(true);
      for (const other of ['cockpit1', 'cockpit6', 'cockpit4'] as const) if (other !== id) expect(seen.has(U.COCKPITS[other].ink), `${id} shows ${other}'s ink`).toBe(false);
    }
  });
});

describe('opt-in only', () => {
  it('no job and no civilian has one in its backgrounds', () => {
    const pools = [K.SPACE_CONFIG.civilian.backgrounds, ...Object.values(K.SPACE_CONFIG.jobs).map((j) => j.backgrounds)];
    for (const pool of pools) for (const scene of NEW) expect(pool).not.toContain(scene);
    expect(K.SCENE_BACKGROUNDS).toEqual(ROLLED);
  });

  it('every seed rolls the backdrop it rolled before they came in', () => {
    const h = createHash('sha1');
    const jobs = [undefined, ...Object.keys(K.SPACE_CONFIG.jobs)];
    for (let seed = 0; seed < 2000; seed++) {
      for (const job of jobs) {
        const scene = K.defaultBackgroundFor(seed, job);
        expect(ROLLED).toContain(scene);
        h.update(scene + ',');
      }
    }
    expect(h.digest('hex').slice(0, 16)).toBe('f3509de4525ec4f9');
    expect(Array.from({ length: 8 }, (_, i) => K.defaultBackgroundFor(i + 1))).toEqual(['nightcity', 'station', 'nightcity', 'station', 'nightcity', 'station', 'nightcity', 'nebula']);
    expect(Array.from({ length: 8 }, (_, i) => K.defaultBackgroundFor(i + 1, 'pilot'))).toEqual(['hangar', 'cockpit', 'hangar', 'cockpit', 'hangar', 'cockpit', 'hangar', 'cockpit']);
  });
});

describe('sceneFor', () => {
  it('a cockpit ship by any of her names gives her own cockpit', () => {
    for (const id of U.SHIP_COCKPITS) {
      const c = U.COCKPITS[id];
      for (const key of [id, c.hull!, c.name, c.name.toLowerCase()]) expect(K.sceneFor({ cockpit: key }), key).toBe(id);
    }
    expect(K.sceneFor({ cockpit: 'FF-37' })).toBe('cockpit4');
    expect(K.sceneFor({ cockpit: 'civix' })).toBe('cockpit1');
  });

  it('the space car, by any of her names, gives her own: the inside of the HC-5', () => {
    expect(U.COCKPITS.car.craft).toBe('car');
    for (const key of ['car', 'HC-5', 'hc-5', 'hardtop']) expect(K.sceneFor({ cockpit: key }), key).toBe('car');
    expect(K.SPACE_CONFIG.sceneLabels?.car).toBe('HC-5 space car');
  });

  it('any other ship gives the plain cockpit; no ship gives nothing', () => {
    for (const id of Object.keys(U.SHIP_TYPES)) expect(K.sceneFor({ cockpit: id }), id).toBe('cockpit');
    expect(K.sceneFor({ cockpit: 'no such ship' })).toBeUndefined();
    expect(K.sceneFor({ cockpit: 'merc' })).toBeUndefined();
    expect(K.sceneFor({})).toBeUndefined();
    expect(K.sceneFor()).toBeUndefined();
    expect(K.sceneFor({ cockpit: null, place: null })).toBeUndefined();
  });

  it('a place gives its own scene; a deck the scene of what it stands in; space is the nebula', () => {
    const want: Record<U.PlaceId, string> = {
      deep: 'nebula', lane: 'nebula', belt: 'nebula', yard: 'nebula', depot: 'nebula', field: 'nebula',
      freeport: 'freeport', dust: 'dust', frost: 'frost', tide: 'planet', cinder: 'planet', verdance: 'planet',
      hangar: 'hangarbay', arrivals: 'freeport', admin: 'freeport', brig: 'freeport', cantina: 'freeport',
      boarding: 'nebula', shipbreakers: 'nebula', tankfarm: 'nebula', rockmine: 'nebula',
      dustworks: 'dust', icestation: 'frost', breakwater: 'planet', foundry: 'planet', greenwater: 'planet',
      kestrel: 'hangar',
    };
    expect(Object.keys(want)).toEqual(Object.keys(U.PLACES));
    for (const id of Object.keys(U.PLACES) as U.PlaceId[]) {
      const scene = K.sceneFor({ place: id });
      expect(scene, id).toBe(want[id]);
      expect(typeof K.SPACE_CONFIG.scenes[scene!], `${id}: ${scene} can be painted`).toBe('function');
    }
    expect(K.sceneFor({ place: 'atlantis' })).toBeUndefined();
    expect(K.sceneFor({ place: 'toString' })).toBeUndefined();
  });

  it('with a ship and a place, the sitter is aboard; a ship it does not know leaves the place', () => {
    expect(K.sceneFor({ cockpit: 'DE-32', place: 'hangar' })).toBe('cockpit6');
    expect(K.sceneFor({ cockpit: 'corvette', place: 'dust' })).toBe('cockpit');
    expect(K.sceneFor({ cockpit: 'no such ship', place: 'dust' })).toBe('dust');
  });

  it('never names a scene the active config cannot paint', () => {
    const asks: K.SceneAsk[] = [
      ...U.SHIP_IDS.map((cockpit) => ({ cockpit })), ...Object.keys(U.PLACES).map((place) => ({ place })),
      { cockpit: 'PC-17', place: 'frost' },
    ];
    // a config with none of them: nothing to name, the seed's own backdrop stays
    K.setAvatarConfig(VILLAGE_CONFIG);
    for (const ask of asks) expect(K.sceneFor(ask), JSON.stringify(ask)).toBeUndefined();
    // the space config as it was before the new scenes: the plainer scene of the same kind
    const before = Object.fromEntries(Object.entries(K.SPACE_CONFIG.scenes).filter(([k]) => ROLLED.includes(k)));
    K.setAvatarConfig(K.extendAvatarConfig(K.SPACE_CONFIG, { scenes: before }));
    expect(K.sceneFor({ cockpit: 'cockpit4' })).toBe('cockpit');
    expect(K.sceneFor({ place: 'dustworks' })).toBe('planet');
    expect(K.sceneFor({ place: 'frost' })).toBe('planet');
    expect(K.sceneFor({ place: 'hangar' })).toBe('hangar');
    expect(K.sceneFor({ place: 'brig' })).toBe('station');
    expect(K.sceneFor({ place: 'rockmine' })).toBe('nebula');
    for (const ask of asks) { const s = K.sceneFor(ask); if (s) expect(Object.keys(before), JSON.stringify(ask)).toContain(s); }
    // and with everything in: every answer is a registered scene
    K.resetAvatarConfig();
    for (const ask of asks) expect(Object.keys(K.SPACE_CONFIG.scenes), JSON.stringify(ask)).toContain(K.sceneFor(ask));
  });

  it('its answer, passed as backgroundType, is the scene asked for', () => {
    const id = K.resolveIdentity(4242, { job: 'pilot' });
    const draw = (backgroundType?: string) => createHash('sha1').update(pixels(new K.CharacterPortraitGenerator(id.seed).generateCanvas({ ...K.portraitParamsOf(id), backgroundType }))).digest('hex');
    expect(draw(K.sceneFor({ cockpit: 'PG-27' }))).toBe(draw('cockpit5'));
    expect(draw(K.sceneFor({ cockpit: 'PG-27' }))).not.toBe(draw());
    // nothing asked: the seed's own backdrop
    expect(draw(K.sceneFor({ place: 'atlantis' }))).toBe(draw());
  });
});
