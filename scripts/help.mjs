#!/usr/bin/env node
/**
 * Builds the editor's guide: help/ -> build/help/, which the editor serves at assets/help/.
 *
 *   node scripts/help.mjs           write it
 *   node scripts/help.mjs --check   only look for mistakes in the pages
 *
 * Pages are Markdown, listed in help/pages.txt. The name of a menu or button is written as its
 * key in the catalogs, {{editor.editor_main_menu.menu.file}}, so the guide always says what the
 * editor shows. A key, page, section or image that does not exist stops the build.
 */
import { join } from 'node:path';
import { root } from './lib/lang-files.mjs';
import { buildSite, writeSite } from './help/site.mjs';

const { files, problems, count } = buildSite();
if (problems.length) {
  for (const problem of problems) console.error(`help: ${problem}`);
  process.exit(1);
}
if (!process.argv.includes('--check')) writeSite(files, join(root, 'build/help'));
console.log(`help: ${count} pages`);
