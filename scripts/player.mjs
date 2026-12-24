// Builds the player that exported games run in: player/ -> build/player/, which the
// editor serves at assets/player/ and copies into every game it exports.
//   node scripts/player.mjs
// files.json lists what goes in a game (the chunks' names change with their content).
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild-wasm';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}build/player`;

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await esbuild.build({
  absWorkingDir: root,
  entryPoints: { player: 'player/src/main.ts' },
  outdir: `${out}/player`,
  bundle: true,
  splitting: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  // Classes are saved in scenes by name.
  keepNames: true,
  legalComments: 'none',
  logLevel: 'warning',
});
// Read from beside the scripts (scripts/rapier.mjs).
await cp(`${root}build/rapier/wasm`, `${out}/player/wasm`, { recursive: true });
await cp(`${root}player/index.html`, `${out}/index.html`);
const files = (await readdir(`${out}/player`, { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile())
  .map((f) => relative(out, join(f.parentPath, f.name)).replaceAll('\\', '/'));
await writeFile(`${out}/files.json`, JSON.stringify({ page: 'index.html', files }, null, 2));
console.log(`player: ${files.length} files in build/player`);
