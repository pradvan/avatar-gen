/**
 * Build the drop-in files in bundle/: one file each, data inlined, no imports.
 *   avatar-face.js        ES module, face only (what most projects want)
 *   avatar-face.iife.js   classic <script>, sets window.AvatarGen
 *   avatar-doll.js        ES module, face + the 6 x 16 and 3 x 8 dolls (no walker)
 *   avatar-doll.iife.js   classic <script>, sets window.AvatarGen
 *   avatar-gen.js         ES module, face + full body
 *   avatar-gen.iife.js    classic <script>, sets window.AvatarGen
 * Usage: node scripts/bundle.mjs [outDir]   (default: bundle)
 */
import { build } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, process.argv[2] ?? 'bundle');

const entries = [
  { entry: 'src/face.ts', file: 'avatar-face' },
  { entry: 'src/doll-entry.ts', file: 'avatar-doll' },
  { entry: 'src/index.ts', file: 'avatar-gen' },
];

let first = true;
for (const { entry, file } of entries) {
  await build({
    root,
    configFile: false,
    logLevel: 'warn',
    build: {
      outDir,
      emptyOutDir: first,
      minify: false,
      sourcemap: false,
      lib: {
        entry: resolve(root, entry),
        name: 'AvatarGen',
        formats: ['es', 'iife'],
        fileName: (format) => (format === 'es' ? `${file}.js` : `${file}.iife.js`),
      },
    },
  });
  first = false;
}
console.log(`bundle: wrote ${outDir}`);
