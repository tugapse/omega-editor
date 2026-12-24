/** Which pages need translating, and whether a translation kept what it must. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, SOURCE_LANGUAGE } from '../lib/lang-files.mjs';
import { helpRoot, pageFile, readPage, readPages } from './pages.mjs';
import { digest } from './sources.mjs';

/** The languages the project is translated to (.agents/locale.json). */
export const targetLanguages = () => JSON.parse(readFileSync(join(root, '.agents/locale.json'), 'utf8')).languages;

const stampsFile = (language) => join(helpRoot, language, 'translated.txt');

/** One page a line: its id, and the stamp of the English it was translated from. */
function readStamps(language) {
  const file = stampsFile(language);
  return existsSync(file) ? Object.fromEntries(readFileSync(file, 'utf8').trim().split('\n').map((line) => line.split(' '))) : {};
}

/** The pages with no translation, or whose English changed since. */
export function pagesToTranslate(language) {
  const stamps = readStamps(language);
  return readPages().map((p) => p.id).filter((id) => {
    const { markdown } = readPage(SOURCE_LANGUAGE, id);
    return markdown && (!existsSync(pageFile(language, id)) || stamps[id] !== digest(markdown));
  });
}

export function noteTranslated(language, id) {
  const stamps = { ...readStamps(language), [id]: digest(readPage(SOURCE_LANGUAGE, id).markdown) };
  writeFileSync(stampsFile(language), Object.entries(stamps).sort().map((entry) => entry.join(' ')).join('\n') + '\n');
}

/** What must be the same in both, by name. */
const KEPT = {
  'names of the editor': /\{\{[^}]*\}\}/g,
  'links and images': /\]\([^)]*\)/g,
  'keys': /<kbd>.*?<\/kbd>/g,
  'code': /```[\s\S]*?```/g,
};
const SHAPE = { headings: /^#+ /gm, 'list items': /^\s*(?:-|\d+\.) /gm, 'table rows': /^\|/gm };

/** What a translation lost, added or changed. */
export function differences(original, translation) {
  const all = (text, pattern) => (text.match(pattern) ?? []).sort();
  return [
    ...Object.entries(KEPT).flatMap(([what, pattern]) => {
      const [a, b] = [all(original, pattern), all(translation, pattern)];
      const lost = a.filter((x) => !b.includes(x));
      const added = b.filter((x) => !a.includes(x));
      return lost.length || added.length || a.length !== b.length
        ? [`${what}: lost ${lost.join(' ') || '-'}, added ${added.join(' ') || '-'} (${a.length} → ${b.length})`] : [];
    }),
    ...Object.entries(SHAPE).flatMap(([what, pattern]) => {
      const [a, b] = [all(original, pattern).length, all(translation, pattern).length];
      return a === b ? [] : [`${what}: ${a} → ${b}`];
    }),
  ];
}
