// Writes a .gz beside each large file of the build, for a web server that sends them as they are
// (nginx's gzip_static), so that a small machine does not compress them at each visit.
//   node scripts/compress.mjs [folder]     dist/omega-editor/browser by default
// Not the pages: their .gz would hide a new index.html until it is made again.
import { readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const folder = process.argv[2] ?? fileURLToPath(new URL('../dist/omega-editor/browser', import.meta.url));
const KINDS = new Set(['.js', '.css', '.json', '.wasm', '.svg', '.ts']);
const SMALLEST = 1024;
const compress = promisify(gzip);

const files = (await readdir(folder, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
await Promise.all(files.filter((f) => f.endsWith('.gz')).map((f) => rm(f)));

const queue = files.filter((f) => KINDS.has(extname(f)));
let count = 0, before = 0, after = 0;
async function work() {
  for (let file = queue.pop(); file; file = queue.pop()) {
    if ((await stat(file)).size < SMALLEST) continue;
    const content = await readFile(file);
    const small = await compress(content, { level: 9 });
    if (small.length >= content.length) continue;
    await writeFile(`${file}.gz`, small);
    count++; before += content.length; after += small.length;
  }
}
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, work));
console.log(`compress: ${count} files, ${(before / 1e6).toFixed(1)} -> ${(after / 1e6).toFixed(1)} MB`);
