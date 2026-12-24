#!/usr/bin/env node
/**
 * Has the AI server translate the guide's pages to the project's languages. Never part of the build:
 * a page without a translation shows in English.
 *
 *   node scripts/help-translate.mjs            the pages that are new or changed in English
 *   node scripts/help-translate.mjs <page>…    these ones, whatever their state
 *   node scripts/help-translate.mjs --check    lists what is to be translated, and translations that lost something
 *   node scripts/help-translate.mjs --done [page…]  notes that the translations, edited by hand, are up to date
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SOURCE_LANGUAGE } from './lib/lang-files.mjs';
import { ask } from './help/jarvis.mjs';
import { pageFile, readPage, readPages } from './help/pages.mjs';
import { differences, noteTranslated, pagesToTranslate, targetLanguages } from './help/translation.mjs';

const TRIES = 3;
const mode = process.argv.find((a) => a.startsWith('--'));
const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const all = readPages().map((p) => p.id);
const english = (id) => readPage(SOURCE_LANGUAGE, id).markdown;

async function translate(language, id) {
  let best = null;
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    const text = await ask('translate-page', english(id), { LANGUAGE: language });
    const wrong = differences(english(id), text);
    if (!best || wrong.length < best.wrong.length) best = { text, wrong };
    if (!wrong.length) break;
  }
  return best;
}

for (const language of targetLanguages()) {
  if (mode === '--done') {
    for (const id of ids.length ? ids : all) if (existsSync(pageFile(language, id))) noteTranslated(language, id);
    continue;
  }
  if (mode === '--check') {
    for (const id of pagesToTranslate(language)) console.log(`${language}/${id}: to translate`);
    for (const id of all.filter((p) => existsSync(pageFile(language, p)))) {
      for (const wrong of differences(english(id), readFileSync(pageFile(language, id), 'utf8'))) console.log(`${language}/${id}: ${wrong}`);
    }
    continue;
  }
  for (const id of ids.length ? ids : pagesToTranslate(language)) {
    try {
      const { text, wrong } = await translate(language, id);
      const file = pageFile(language, id);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
      // One that lost something stays on the list, to be looked at.
      if (!wrong.length) noteTranslated(language, id);
      console.log(`${language}/${id}: ${wrong.length ? `look at it, ${wrong.join('; ')}` : 'translated'}`);
    } catch (error) {
      console.error(`${language}/${id}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
