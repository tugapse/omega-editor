/** Checks src/editor/help/help-topics.ts, what F1 and the ? buttons go by, against the pages and the app. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../lib/lang-files.mjs';
import { readPages } from './pages.mjs';

export function topicProblems() {
  const topics = readFileSync(join(root, 'src/editor/help/help-topics.ts'), 'utf8');
  const pages = new Set(readPages().map((p) => p.id));
  const elements = selectors();
  return [...topics.matchAll(/^  '([\w-]+)': '([\w/-]+)',$/gm)].flatMap(([, element, page]) => [
    ...(elements.has(element) ? [] : [`help-topics.ts: no component is <${element}>`]),
    ...(pages.has(page) ? [] : [`help-topics.ts: there is no page "${page}"`]),
  ]);
}

function selectors() {
  const src = join(root, 'src');
  const files = readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.ts'));
  return new Set(files.flatMap((f) => [...readFileSync(join(src, f), 'utf8').matchAll(/selector: ['"]([\w-]+)['"]/g)].map((m) => m[1])));
}
