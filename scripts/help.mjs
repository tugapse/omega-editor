#!/usr/bin/env node
/**
 * Builds the editor's guide: help/ -> build/help/, which the editor serves at assets/help/.
 *
 *   node scripts/help.mjs           write it
 *   node scripts/help.mjs --check   only look for mistakes in the pages, and in their scripts
 *
 * Pages are Markdown, listed in help/pages.txt. The name of a menu or button is written as its
 * key in the catalogs, {{editor.editor_main_menu.menu.file}}, so the guide always says what the
 * editor shows. A key, page, section or image that does not exist stops the build.
 */
import { join } from 'node:path';
import { root, SOURCE_LANGUAGE } from './lib/lang-files.mjs';
import { readPage, readPages } from './help/pages.mjs';
import { buildSite, writeSite } from './help/site.mjs';

const { files, problems, count } = buildSite();
const checking = process.argv.includes('--check');
if (checking) {
  // Only here: it needs the compiler, and takes a few seconds.
  const { codeProblems } = await import('./help/code.mjs');
  problems.push(...codeProblems(readPages().map(({ id }) => ({ where: id, markdown: readPage(SOURCE_LANGUAGE, id).markdown ?? '' }))));
}
if (problems.length) {
  for (const problem of problems) console.error(`help: ${problem}`);
  process.exit(1);
}
if (!checking) writeSite(files, join(root, 'build/help'));
console.log(`help: ${count} pages`);
