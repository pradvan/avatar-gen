// After tsc: the shared list (src/universe/universe.mjs) is plain JavaScript with its types beside it, and tsc carries
// neither into dist/. This copies both, byte for byte, so dist/ imports resolve.
// usage: node scripts/copy-universe.mjs [outDir=dist]
import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, process.argv[2] ?? 'dist', 'universe');
mkdirSync(out, { recursive: true });
for (const f of ['universe.mjs', 'universe.d.mts']) copyFileSync(join(root, 'src/universe', f), join(out, f));
console.log(`universe: copied the list into ${out}`);
