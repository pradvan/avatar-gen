/**
 * The Avatar Studio page (demo/main.ts, the GitHub Pages demo) loads the bundled data itself before it sets its
 * config: the demo build drops src/data.ts's side-effect import, and on 2026-12-12 the live studio threw
 * "Data not loaded" and drew nothing.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('the studio page loads its data', () => {
  it('calls loadBundledData() before setAvatarConfig()', () => {
    const src = readFileSync(new URL('../demo/main.ts', import.meta.url), 'utf8');
    const load = src.indexOf('loadBundledData();');
    const set = src.indexOf('setAvatarConfig(config);');
    expect(load).toBeGreaterThan(0);
    expect(set).toBeGreaterThan(load);
  });
});
