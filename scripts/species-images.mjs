#!/usr/bin/env node
/**
 * Takes the pictures of the tree species and kinds of grass and rock the Prop Creator offers (assets/species/<id>.webp, grass-<id>.webp, rock-<id>.webp).
 * By hand, when one is new or changed; never part of the build.
 *
 *   node scripts/species-images.mjs [id…]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Browser } from './help/images/browser.mjs';

/** Side of a picture, twice what is shown (px). */
const SIZE = 128;
const root = fileURLToPath(new URL('..', import.meta.url));
const folder = join(root, 'assets/species');

const { outputFiles } = await build({
  entryPoints: [join(root, 'scripts/species/page.ts')], bundle: true, write: false, format: 'iife', logLevel: 'error', alias: { '@editor': join(root, 'src/editor') },
});
const server = createServer((request, response) => {
  const script = request.url === '/page.js';
  response.setHeader('content-type', script ? 'text/javascript' : 'text/html');
  response.end(script ? outputFiles[0].text : '<!doctype html><body><script src="/page.js"></script>');
});
await new Promise((listening) => server.listen(0, '127.0.0.1', listening));
const browser = await Browser.open({ width: 800, height: 800 });
mkdirSync(folder, { recursive: true });
try {
  await browser.go(`http://127.0.0.1:${server.address().port}/`);
  const known = await browser.until(() => window.species);
  const asked = process.argv.slice(2), unknown = asked.filter((id) => !known.includes(id));
  if (unknown.length) throw new Error(`No such species: ${unknown.join(', ')}`);
  for (const id of asked.length ? asked : known) {
    const url = await browser.run((name, size) => window.picture(name, size), id, SIZE);
    writeFileSync(join(folder, `${id}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(id);
  }
} finally {
  await browser.close();
  server.close();
}
