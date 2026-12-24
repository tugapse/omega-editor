/** The guide's pages, in reading order, from help/pages.txt. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, SOURCE_LANGUAGE } from '../lib/lang-files.mjs';

export const helpRoot = join(root, 'help');

/** @returns {{ id: string, pages: { id: string, sources: string[] }[] }[]} */
export function readGroups() {
  const groups = [];
  for (const line of readFileSync(join(helpRoot, 'pages.txt'), 'utf8').split('\n')) {
    const text = line.trim();
    if (!text || text.startsWith('//')) continue;
    if (text.startsWith('# ')) groups.push({ id: text.slice(2), pages: [] });
    else if (/^\s/.test(line)) groups.at(-1).pages.at(-1).sources.push(text);
    else groups.at(-1).pages.push({ id: text, sources: [] });
  }
  return groups;
}

/** Every page by its full id (`scene/lights`), with its group's. */
export function readPages() {
  return readGroups().flatMap((group) => group.pages.map((page) => ({ ...page, id: `${group.id}/${page.id}`, group: group.id })));
}

export const pageFile = (language, id) => join(helpRoot, language, `${id}.md`);

/** A page's Markdown in a language, or in the source one when it has no translation. */
export function readPage(language, id) {
  const own = pageFile(language, id);
  const translated = existsSync(own);
  const file = translated ? own : pageFile(SOURCE_LANGUAGE, id);
  return { markdown: existsSync(file) ? readFileSync(file, 'utf8') : null, translated };
}
