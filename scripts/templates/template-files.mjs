// A template's files, and whether they hold together: references, start scene, size.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const TEXT = /\.(scene|mat|prefab|relief|prop|json|ts|js|txt|md|glsl|vert|frag|obj|mtl)$/i;
/** The same as ProjectUris in omega-api. */
const PROJECT_URI = /project:\/\/([^"'`\\\s)#?]+)/g;
const ASSET_URI = /asset:(?:\/\/|\\\/\\\/)[0-9a-f]{8}-[0-9a-f-]{27}/i;
/** Every project made from a template copies it. */
const MAX_MB = 10;

/** Every file under a folder, as paths relative to it; none when it does not exist. */
export async function filesUnder(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  return entries.filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dir.length + 1)).sort();
}

/** Returns the problems of a template's files. */
export async function checkFiles(dir) {
  const problems = [];
  const root = join(dir, 'Files');
  const files = await filesUnder(root);
  const known = new Set(files);

  const { startScene } = JSON.parse(await readFile(join(dir, 'template.json'), 'utf8'));
  const scenes = files.filter((f) => f.endsWith('.scene'));
  if (startScene && !known.has(startScene)) problems.push(`template.json: the start scene '${startScene}' is missing`);
  if (!startScene && scenes.length > 1) problems.push('template.json: there are several scenes and no startScene');

  let bytes = 0;
  for (const file of files) {
    bytes += (await stat(join(root, file))).size;
    if (!TEXT.test(file)) continue;
    const text = await readFile(join(root, file), 'utf8');
    if (ASSET_URI.test(text)) problems.push(`${file}: has an asset:// reference; templates use project://`);
    const missing = [...text.matchAll(PROJECT_URI)].map((m) => decodeURIComponent(m[1])).filter((path) => !known.has(path));
    for (const path of new Set(missing)) problems.push(`${file}: refers to '${path}', which is missing`);
  }
  if (bytes > MAX_MB * 1024 * 1024) problems.push(`it has ${(bytes / 1048576).toFixed(1)} MB; the limit is ${MAX_MB} MB`);
  return problems;
}
