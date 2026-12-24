// Rapier with its WebAssembly in a file of its own: node_modules/@dimforge/rapier{2,3}d-compat -> build/rapier/
//   node scripts/rapier.mjs
// The package writes the .wasm as text inside its JavaScript, a third larger and slower to start.
// The module made here is the same, but its init() reads `wasm/rapier3d-<hash>.wasm`, which must be
// served beside the script that has the module: the editor's (angular.json) and the player's (player.mjs).
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}build/rapier`;
/** `{module_or_path:decoder.toByteArray("…").buffer}`, what init() starts the module with. */
const INLINED = /\{module_or_path:\w+\.toByteArray\("([A-Za-z0-9+/=]{100000,})"\)\.buffer\}/g;

async function split(dimension) {
  const name = `rapier${dimension}`;
  const code = await readFile(`${root}node_modules/@dimforge/${name}-compat/dist/rapier.mjs`, 'utf8');
  const found = [...code.matchAll(INLINED)];
  if (found.length !== 1) throw new Error(`${name}: expected its WebAssembly once in the package, found ${found.length}`);
  const wasm = Buffer.from(found[0][1], 'base64');
  if (!WebAssembly.validate(wasm)) throw new Error(`${name}: what the package holds is not WebAssembly`);
  const hash = createHash('sha256').update(wasm).digest('hex').slice(0, 8).toUpperCase();
  const file = `${name}-${hash}.wasm`;
  const slim = code
    .replace(found[0][0], () => `{module_or_path:new URL("wasm/${file}",here)}`)
    .replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
  await writeFile(`${out}/wasm/${file}`, wasm);
  await writeFile(`${out}/${name}.js`, `const here=import.meta.url;\n${slim}`);
  await writeFile(`${out}/${name}.d.ts`, `export * from '@dimforge/${name}-compat';\nexport { default } from '@dimforge/${name}-compat';\n`);
  return `${name} ${(code.length / 1e6).toFixed(1)} -> ${(slim.length / 1e6).toFixed(1)} + ${(wasm.length / 1e6).toFixed(1)} MB`;
}

await rm(out, { recursive: true, force: true });
await mkdir(`${out}/wasm`, { recursive: true });
console.log(`rapier: ${(await Promise.all([split('2d'), split('3d')])).join(', ')}`);
