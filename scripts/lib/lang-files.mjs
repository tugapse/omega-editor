/** Reads the text catalogs in locales/<lang>/*.lang. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const catalogs = join(root, 'locales');
export const SOURCE_LANGUAGE = 'en-EN';

/** `@[key]` starts an entry, the lines after it are its value (edge blank lines dropped); `//` comments. */
export function parseLang(text) {
  const entries = {};
  let key = null;
  let buffer = [];
  const flush = () => {
    if (key === null) return;
    let start = 0;
    let end = buffer.length;
    while (start < end && buffer[start] === '') start++;
    while (end > start && buffer[end - 1] === '') end--;
    entries[key] = buffer.slice(start, end).join('\n');
  };
  for (const raw of text.split(/\r?\n/)) {
    const stripped = raw.trim();
    if (stripped.startsWith('//')) continue;
    if (stripped.startsWith('@[') && stripped.endsWith(']')) {
      flush();
      key = stripped.slice(2, -1).trim();
      buffer = [];
    } else if (key !== null) {
      buffer.push(raw.trimEnd());
    }
  }
  flush();
  return entries;
}

function langFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap(entry => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return langFiles(path);
      return entry.name.endsWith('.lang') ? [path] : [];
    });
}

/** Every text of one language, by full key (namespace from the file's path, then the entry's key). */
export function textsOf(lang) {
  const dir = join(catalogs, lang);
  const texts = {};
  for (const file of langFiles(dir)) {
    const namespace = relative(dir, file).slice(0, -'.lang'.length).split(sep).join('.');
    for (const [key, value] of Object.entries(parseLang(readFileSync(file, 'utf8')))) {
      texts[`${namespace}.${key}`] = value;
    }
  }
  return texts;
}

/** The languages with a catalog, the source one always among them. */
export function languages() {
  const found = existsSync(catalogs)
    ? readdirSync(catalogs, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort()
    : [SOURCE_LANGUAGE];
  if (!found.includes(SOURCE_LANGUAGE)) found.unshift(SOURCE_LANGUAGE);
  return found;
}
