/**
 * The kit against the shared list (src/universe/universe.mjs, a copy of universe-gen's bundle): the same six
 * factions under the same ids, each with the list's colour, mark and name; the list's other names for a faction
 * taken wherever a faction key is; the list and its helpers exported from every entry. Change one colour in
 * config/space.ts and this fails.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as U from '../src/universe/universe.mjs';
import * as K from '../src/index';
import * as Face from '../src/face';
import * as DollEntry from '../src/doll-entry';
import { VILLAGE_CONFIG } from '../examples/village';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const pixels = (cv: HTMLCanvasElement) => createHash('sha1').update(cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data).digest('hex');
const portrait = (seed: number, o: K.IdentityOverrides, more: Partial<K.PortraitParams> = {}) => {
  const id = K.resolveIdentity(seed, o);
  return pixels(new K.CharacterPortraitGenerator(id.seed).generateCanvas({ ...K.portraitParamsOf(id), ...more }));
};

afterEach(() => K.resetAvatarConfig());

describe('the copy of the list', () => {
  it('is the one its stamp names', () => {
    const line = readFileSync(resolve(root, 'src/universe/UNIVERSE-VERSION'), 'utf8').trim();
    const stamp = line.split(/\s+/);
    expect(Number(stamp[0])).toBe(U.VERSION);
    expect(stamp[1]).toMatch(/^[0-9a-f]{7,40}$/);
    const copy = /copied as (\S+?)[.,]?(\s|$)/.exec(line)![1]!;
    expect(copy).toBe('src/universe/universe.mjs');
    expect(existsSync(resolve(root, copy))).toBe(true);
    expect(readFileSync(resolve(root, copy), 'utf8')).not.toContain('\r');
  });

  it('rides along in every entry, under the names every kit of the family uses', () => {
    for (const entry of [K, Face, DollEntry] as Array<typeof Face>) {
      expect(entry.UNIVERSE).toBe(U.UNIVERSE);
      expect(entry.UNIVERSE_VERSION).toBe(U.VERSION);
      expect(entry.FACTIONS).toBe(U.FACTIONS);
      expect(entry.FACTION_ALIAS).toBe(U.FACTION_ALIAS);
      expect(entry.COCKPITS).toBe(U.COCKPITS);
      expect(entry.SHIP_TYPES).toBe(U.SHIP_TYPES);
      expect(entry.SHIP_IDS).toBe(U.SHIP_IDS);
      expect(entry.PLACES).toBe(U.PLACES);
      for (const fn of ['factionId', 'factionOf', 'shipOf', 'placesOf', 'decksIn', 'whereIs', 'regionOf', 'upper', 'sceneFor'] as const) {
        expect(typeof entry[fn], fn).toBe('function');
      }
      expect(entry.factionId('merc')).toBe('independent');
      expect(entry.shipOf('silvrado')!.name).toBe('FF-37');
      expect(entry.whereIs('hangar')).toEqual(['hangar', 'freeport', 'lane']);
      expect(entry.regionOf('brig')).toBe('lane');
      expect(entry.upper(entry.PLACES.brig.name)).toBe('THE BRIG');
    }
  });

  it('is in the drop-in files too', async () => {
    for (const file of ['avatar-face.js', 'avatar-doll.js', 'avatar-gen.js']) {
      const B = await import(pathToFileURL(resolve(root, 'bundle', file)).href);
      expect(B.UNIVERSE_VERSION, file).toBe(U.VERSION);
      expect(B.UNIVERSE, file).toEqual(U.UNIVERSE);
      expect(B.shipOf('PG-27').id, file).toBe('cockpit5');
      expect(B.sceneFor({ place: 'dustworks' }), file).toBe('dust');
    }
  });
});

describe('factions', () => {
  it('are the list\'s six, under its ids and in its order', () => {
    expect(Object.keys(K.SPACE_CONFIG.factions)).toEqual(Object.keys(U.FACTIONS));
    expect(K.FACTION_ARCHETYPES).toEqual(Object.keys(U.FACTIONS));
    expect(Object.keys(K.FACTION_INK)).toEqual(Object.keys(U.FACTIONS));
  });

  it('each wears the list\'s colour first, stamps the list\'s mark and goes by the list\'s name', () => {
    for (const [id, f] of Object.entries(U.FACTIONS)) {
      const look = K.SPACE_CONFIG.factions[id]!;
      expect(look.jewels[0], `${id} colour`).toBe(f.colour);
      expect(look.mark, `${id} mark`).toBe(f.mark);
      expect(look.label, `${id} name`).toBe(f.name);
      expect(K.factionJewel(id), `${id} jewel`).toBe(f.colour);
      expect(K.factionMark(id), `${id} mark`).toBe(f.mark);
    }
    expect(K.attributeChoices(K.SPACE_CONFIG).factions.map((o) => o.label)).toEqual(Object.values(U.FACTIONS).map((f) => f.name));
    expect(K.CREED_MARKS.slice().sort()).toEqual(Object.values(U.FACTIONS).map((f) => f.mark).sort());
  });

  it('a faction\'s other names in the list paint as the faction: merc and mercenaries are independent', () => {
    expect(Object.keys(U.FACTION_ALIAS).sort()).toEqual(['merc', 'mercenaries']);
    for (const [alias, id] of Object.entries(U.FACTION_ALIAS)) {
      expect(K.factionKey(alias)).toBe(id);
      expect(K.isFactionArchetype(alias)).toBe(true);
      expect(K.factionLook(alias)).toBe(K.SPACE_CONFIG.factions[id]);
      expect(K.factionMark(alias)).toBe(K.factionMark(id));
      for (const shade of [0, 1]) {
        expect(K.factionJewel(alias, shade)).toBe(K.factionJewel(id, shade));
        expect(K.factionNight(alias, shade)).toBe(K.factionNight(id, shade));
        expect(K.factionColorwayKey(alias, shade)).toBe(K.factionColorwayKey(id, shade));
      }
      // the same person, asked for by either name: the same clothes, the same picture, the same body
      for (const [seed, job] of [[11, undefined], [808, 'pirate'], [4242, 'pilot'], [90210, 'trader']] as const) {
        const o = job ? { job } : {};
        const a = K.resolveIdentity(seed, { ...o, factionArchetype: alias }), b = K.resolveIdentity(seed, { ...o, factionArchetype: id });
        expect(a.factionArchetype).toBe(alias);
        expect({ ...a, factionArchetype: id }).toEqual(b);
        expect(a.clothingColor).toBe('faction_independent');
        for (const backgroundType of [undefined, 'station', 'gradient', 'freeport']) {
          expect(portrait(seed, { ...o, factionArchetype: alias }, { backgroundType }), `${alias} ${seed} ${backgroundType}`).toBe(portrait(seed, { ...o, factionArchetype: id }, { backgroundType }));
        }
        const g = new K.AvatarWalkerGenerator();
        expect(pixels(g.generateFrames(K.walkerAppearanceOf(a)).idle)).toBe(pixels(g.generateFrames(K.walkerAppearanceOf(b)).idle));
      }
      // the dressing, called straight
      const marks = (key: string) => { const out: string[] = []; K.dressBustCreed((x, y, c) => out.push(`${x},${y},${c}`), key, 32, 55); K.dressWalkerCreed((x, y, c) => out.push(`${x},${y},${c}`), key, 11, 14); return out.join(' '); };
      expect(marks(alias)).toBe(marks(id));
      const backdrop = (key: string) => { const buf = new K.PixelBuffer(64, 64); K.dressFactionBackdrop(buf, key, 7); return pixels(buf.toCanvas()); };
      expect(backdrop(alias)).toBe(backdrop(id));
    }
    // and a faction is not painted when it is not asked for
    expect(portrait(11, { factionArchetype: 'merc' })).not.toBe(portrait(11, {}));
    expect(portrait(11, { factionArchetype: 'merc' })).not.toBe(portrait(11, { factionArchetype: 'corp' }));
  });

  it('a key the list does not know stays unknown, and a config\'s own key wins over the list', () => {
    expect(K.factionKey('nobody')).toBe('nobody');
    expect(K.isFactionArchetype('nobody')).toBe(false);
    expect(K.isFactionArchetype('toString')).toBe(false);
    expect(K.factionColorwayKey('nobody')).toBe('faction_nobody');
    // a config with no independent: merc is nobody there
    K.setAvatarConfig(VILLAGE_CONFIG);
    expect(K.isFactionArchetype('merc')).toBe(false);
    expect(K.factionKey('merc')).toBe('merc');
    // a config with a merc of its own keeps it
    K.setAvatarConfig(K.extendAvatarConfig(K.SPACE_CONFIG, {
      factions: { ...K.SPACE_CONFIG.factions, merc: { jewels: ['#ff00ff'], nights: ['#200020'], mark: 'rank' } },
    }));
    expect(K.factionKey('merc')).toBe('merc');
    expect(K.factionJewel('merc')).toBe('#ff00ff');
    expect(K.factionJewel('mercenaries')).toBe(U.FACTIONS.independent.colour);
  });

  it('no seed\'s faction moved', () => {
    // factionFromSeed for seeds 0 to 1999, as it was before the list came in
    const h = createHash('sha1');
    for (let seed = 0; seed < 2000; seed++) h.update(String(K.factionFromSeed(seed)) + ',');
    expect(h.digest('hex').slice(0, 16)).toBe('2d79f5f879633db6');
    expect(Array.from({ length: 8 }, (_, i) => K.factionFromSeed(i + 1))).toEqual(['corp', 'pirates', 'nomads', 'cult', 'cult', 'pirates', 'independent', 'corp']);
  });
});
