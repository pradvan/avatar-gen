import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// The README is the kit's front page: a picture it names must be in the repo, and docs/ holds nothing it does not show.
describe('the README pictures', () => {
  const readme = readFileSync('README.md', 'utf8');
  const named = [...readme.matchAll(/(?:\]\(|src=")(docs\/[^)\s"]+)[)"]/g)].map((m) => m[1]!);

  it('every picture the README names is in docs/', () => {
    expect(named.length).toBeGreaterThan(20);
    for (const file of named) expect(existsSync(file), file).toBe(true);
  });

  it('docs/ holds no picture the README does not show', () => {
    const files = [...readdirSync('docs'), ...readdirSync(join('docs', 'games')).map((f) => `games/${f}`)].filter((f) => /\.(png|gif|jpg)$/.test(f));
    for (const f of files) expect(named, f).toContain(`docs/${f}`);
  });

  it('no picture is too heavy for a README', () => {
    for (const file of named) expect(statSync(file).size, file).toBeLessThan(3_000_000);
  });

  it('every picture has words for someone who cannot see it, and the page has no em dash', () => {
    expect(readme).not.toMatch(/!\[\]\(/);
    expect(readme).not.toContain('—');
  });
});
