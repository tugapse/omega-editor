/** Gathers what a page is written from: the code and texts behind it, and the project's knowledge of them. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { catalogs, parseLang, root, SOURCE_LANGUAGE } from '../lib/lang-files.mjs';

const KNOWLEDGE = join(root, '.agents/knowledge/docs');
/** More than this and the model forgets the start. */
export const LIMIT = 110_000;

function filesOf(path) {
  if (!existsSync(path)) throw new Error(`help/pages.txt: there is no ${relative(root, path)}`);
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).sort().flatMap((name) => filesOf(join(path, name)));
}

const wanted = (path) => /\.(ts|html|lang)$/.test(path) && !path.endsWith('.spec.ts');

/** The code without imports and blank lines: the model needs what it does. */
function compact(path, text) {
  if (path.endsWith('.lang')) return withFullKeys(path, text);
  return withTexts(path, text).replace(/^import[\s\S]*?;\n/gm, '').replace(/\n\s*\n/g, '\n').trim();
}

/** `tr('button.open')` as the key a page would use for it, or the model copies the call. */
function withTexts(path, text) {
  const code = path.endsWith('.html') ? path.replace(/\.html$/, '.ts') : path;
  const scope = /scoped\('([\w.]+)'\)/.exec(existsSync(code) ? readFileSync(code, 'utf8') : '')?.[1];
  if (!scope) return text;
  return text.replace(/\{\{\s*tr\('([\w.]+)'\)\s*\}\}|\btr\('([\w.]+)'\)/g, (_, inTemplate, inCode) => `{{${scope}.${inTemplate ?? inCode}}}`);
}

function withFullKeys(path, text) {
  const namespace = relative(join(catalogs, SOURCE_LANGUAGE), path).slice(0, -'.lang'.length).replaceAll('/', '.');
  return Object.entries(parseLang(text)).map(([key, value]) => `{{${namespace}.${key}}} = ${value}`).join('\n');
}

/** What a file is for, from the knowledge the project keeps of its own code. */
function knowledgeOf(path) {
  const doc = join(KNOWLEDGE, relative(join(root, 'src'), path).replace(/\.\w+$/, '.md'));
  if (!path.endsWith('.ts') || !existsSync(doc)) return '';
  return /^# .*\n+([^\n]+)/.exec(readFileSync(doc, 'utf8'))?.[1] ?? '';
}

export function gather(page) {
  const files = [...new Set(page.sources.flatMap((source) => filesOf(join(root, source)).filter(wanted)))];
  const parts = files.map((path) => {
    const about = knowledgeOf(path);
    return `=== ${relative(root, path)}${about ? `\n(${about})` : ''}\n${compact(path, readFileSync(path, 'utf8'))}`;
  });
  return { text: parts.join('\n\n'), files };
}

/** Changes when something the page was written from does. */
export function stampOf(page) {
  const hash = createHash('sha256');
  for (const path of gather(page).files) hash.update(readFileSync(path));
  return hash.digest('hex').slice(0, 16);
}

export const digest = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);
