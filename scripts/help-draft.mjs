#!/usr/bin/env node
/**
 * Has the AI server draft, check or date the guide's pages. Never part of the build.
 *
 *   node scripts/help-draft.mjs write <page>…   drafts, into build/help-drafts/ (the pages are not touched)
 *   node scripts/help-draft.mjs check <page>…   compares pages with the code and lists what is wrong
 *   node scripts/help-draft.mjs status          pages whose sources changed since they were reviewed
 *   node scripts/help-draft.mjs reviewed [page…]  notes that these pages (or all) agree with the code
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { root, SOURCE_LANGUAGE } from './lib/lang-files.mjs';
import { ask } from './help/jarvis.mjs';
import { helpRoot, readPage, readPages } from './help/pages.mjs';
import { gather, LIMIT, stampOf } from './help/sources.mjs';

const stampsFile = join(helpRoot, 'reviewed.txt');
const [command, ...ids] = process.argv.slice(2);
const all = readPages();
const chosen = ids.length ? ids.map((id) => all.find((p) => p.id === id) ?? fail(`there is no page "${id}"`)) : all;

function fail(message) {
  console.error(`help-draft: ${message}`);
  process.exit(1);
}

function sourcesOf(page) {
  const { text } = gather(page);
  if (text.length > LIMIT) console.warn(`${page.id}: ${text.length} characters of sources, cut to ${LIMIT}`);
  return text.slice(0, LIMIT);
}

/** One page a line: its id and the stamp of its sources when it was reviewed. */
const stamps = () =>
  existsSync(stampsFile) ? Object.fromEntries(readFileSync(stampsFile, 'utf8').trim().split('\n').map((line) => line.split(' '))) : {};

const commands = {
  async write() {
    if (!ids.length) fail('say which pages to write');
    for (const page of chosen) {
      const out = join(root, 'build/help-drafts', `${page.id}.md`);
      mkdirSync(dirname(out), { recursive: true });
      try {
        writeFileSync(out, await ask('write-page', sourcesOf(page), { PAGE: page.id }));
        console.log(out);
      } catch (error) {
        console.error(`${page.id}: ${error.message}`);
        process.exitCode = 1;
      }
    }
  },
  async check() {
    for (const page of chosen) {
      const { markdown } = readPage(SOURCE_LANGUAGE, page.id);
      if (!markdown) continue;
      console.log(`\n## ${page.id}\n${await ask('check-page', `=== THE PAGE\n${markdown}\n\n=== THE SOURCES\n${sourcesOf(page)}`)}`);
    }
  },
  status() {
    const reviewed = stamps();
    const old = all.filter((page) => reviewed[page.id] !== stampOf(page));
    for (const page of old) console.log(`${page.id}: ${reviewed[page.id] ? 'its sources changed' : 'never reviewed'}`);
    if (!old.length) console.log('Every page is up to date.');
  },
  reviewed() {
    const next = { ...stamps(), ...Object.fromEntries(chosen.map((page) => [page.id, stampOf(page)])) };
    writeFileSync(stampsFile, Object.entries(next).sort().map((entry) => entry.join(' ')).join('\n') + '\n');
  },
};
await (commands[command] ?? (() => fail('write, check, status or reviewed')))();
