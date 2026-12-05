/**
 * The drop-in files in bundle/ work alone (no imports, data inlined), the face
 * file carries no body code, and the committed files match a fresh build.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from "node:url";
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const FILES = ['avatar-face.js', 'avatar-face.iife.js', 'avatar-doll.js', 'avatar-doll.iife.js', 'avatar-gen.js', 'avatar-gen.iife.js'];
const read = (dir: string, f: string) => readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');

function hash(cv: HTMLCanvasElement): string {
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
  let h = 0x811c9dc5;
  for (let i = 0; i < d.length; i++) { h ^= d[i]!; h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16);
}

describe('bundle/', () => {
  let fresh = '';
  beforeAll(() => {
    fresh = mkdtempSync(join(tmpdir(), 'avatar-bundle-'));
    execFileSync(process.execPath, [join(root, 'scripts/bundle.mjs'), fresh], { cwd: root, stdio: 'pipe' });
    return () => rmSync(fresh, { recursive: true, force: true });
  }, 120_000);

  for (const f of FILES) {
    it(`${f} is up to date (run npm run bundle after changing src/)`, () => {
      expect(read(join(root, 'bundle'), f) === read(fresh, f)).toBe(true);
    });
    it(`${f} has no imports`, () => {
      expect(read(join(root, 'bundle'), f)).not.toMatch(/^\s*import\s.+from\s/m);
    });
  }

  it('the face file carries no body code', () => {
    expect(read(join(root, 'bundle'), 'avatar-face.js')).not.toContain('AvatarWalkerGenerator');
  });

  it('the face ES module draws the same face as the source', async () => {
    const face = await import(pathToFileURL(join(root, 'bundle/avatar-face.js')).href);
    const src = await import('../src/face');
    const id = face.resolveIdentity(42, { job: 'pirate', factionArchetype: 'cult' });
    const a = new face.CharacterPortraitGenerator(42).generateCanvas(face.portraitParamsOf(id));
    const b = new src.CharacterPortraitGenerator(42).generateCanvas(src.portraitParamsOf(src.resolveIdentity(42, { job: 'pirate', factionArchetype: 'cult' })));
    expect(a.width).toBe(64);
    expect(hash(a)).toBe(hash(b));
  });

  it('the classic-script file sets window.AvatarGen and draws', () => {
    const ctx: Record<string, unknown> = { document: (globalThis as any).document, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read(join(root, 'bundle'), 'avatar-face.iife.js') + '\nwindow.AvatarGen = AvatarGen;', ctx);
    const AG = ctx.AvatarGen as any;
    expect(AG.generatePortraitCanvas(7).width).toBe(64);
    expect(AG.generatePortraitName(7)).toMatch(/^\S+ \S+$/);
    expect(AG.checkAvatarConfig(AG.SPACE_CONFIG)).toEqual([]);
    AG.setAvatarConfig(AG.extendAvatarConfig(AG.SPACE_CONFIG, { jobs: { baker: { garments: ['apron'], colorway: 'neutral', backgrounds: ['gradient'] } } }));
    expect(AG.resolveIdentity(3, { job: 'baker' }).clothing).toBe('apron');
  });

  it('the full file still draws bodies', async () => {
    const full = await import(pathToFileURL(join(root, 'bundle/avatar-gen.js')).href);
    const frames = new full.AvatarWalkerGenerator().generateFrames(full.walkerAppearanceOf(full.resolveIdentity(9)));
    expect(frames.walk.length).toBe(4);
  });

  it('the full file draws the doll the same as the source, and the face file carries none of it', async () => {
    const full = await import(pathToFileURL(join(root, 'bundle/avatar-gen.js')).href);
    const src = await import('../src/index');
    const pixels = (m: typeof src) => JSON.stringify(m.Doll.dollPixels(null, m.Doll.dollLook(m.resolveIdentity(808)), m.Doll.dollPoseAt(808, 1234, { facing: 'left' })));
    expect(pixels(full)).toBe(pixels(src));
    expect(full.DollWounds.encode(full.Doll.fresh())).toBe('');
    expect(full.HeldItem.heldPixels(full.HeldItem.BLASTER, 3).length).toBeGreaterThan(3);
    expect(full.PixelFont.textWidth('HI')).toBe(7);
    expect(read(join(root, 'bundle'), 'avatar-face.js')).not.toContain('dollPoseAt');
  });

  it('the doll file draws faces and dolls, and carries no walker', async () => {
    const doll = await import(pathToFileURL(join(root, 'bundle/avatar-doll.js')).href);
    const src = await import('../src/index');
    const pixels = (m: typeof src) => JSON.stringify(m.Doll.crowdPixels(m.Doll.dollLook(m.resolveIdentity(77)), m.Doll.restPose('left')));
    expect(pixels(doll)).toBe(pixels(src));
    expect(doll.generatePortraitCanvas(7).width).toBe(64);
    expect(read(join(root, 'bundle'), 'avatar-doll.js')).not.toContain('AvatarWalkerGenerator');
  });
});
