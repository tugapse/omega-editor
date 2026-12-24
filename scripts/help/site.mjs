/** Builds the guide into a folder, and says what is wrong with its pages. */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { languages as findLanguages, root, SOURCE_LANGUAGE } from '../lib/lang-files.mjs';
import { renderMarkdown, uiName } from './markdown.mjs';
import { indexHtml, pageHtml } from './page-html.mjs';
import { topicProblems } from './topics.mjs';
import { helpRoot, readGroups, readPage } from './pages.mjs';
import { EditorTexts } from './texts.mjs';

/** @returns {{ files: Map<string, string>, problems: string[], count: number }} */
export function buildSite() {
  const languages = [SOURCE_LANGUAGE, ...findLanguages().filter((l) => l !== SOURCE_LANGUAGE)];
  const files = new Map();
  const problems = [];
  const css = `${themeCss()}\n${readFileSync(join(helpRoot, 'site/help.css'), 'utf8')}`;
  const js = readFileSync(join(helpRoot, 'site/help.js'), 'utf8');
  files.set('help.css', css);
  files.set('help.js', js);

  let count = 0;
  /** The source language's anchors, by page: it is read first. */
  const anchors = new Map();
  for (const language of languages) {
    const { groups, pages } = readLanguage(language, problems, anchors);
    if (language === SOURCE_LANGUAGE) for (const page of pages) anchors.set(page.id, page.headings.map((h) => h.anchor));
    count = pages.length;
    const search = JSON.stringify(pages.flatMap((page) => page.sections.map((s) => ({ page: page.id, title: page.title, ...s }))));
    const stamp = createHash('sha256').update(css).update(js).update(search).digest('hex').slice(0, 10);
    const texts = new EditorTexts(language);
    pages.forEach((page, i) => files.set(`${language}/${page.id}.html`, pageHtml({
      page, groups, language, languages, stamp,
      previous: pages[i - 1], next: pages[i + 1],
      text: (key) => texts.get(`help.${key}`) ?? key,
    })));
    files.set(`${language}/search.json`, search);
    if (language === languages[0] && pages.length) files.set('index.html', indexHtml({ languages, first: pages[0].id }));
  }
  problems.push(...topicProblems());
  return { files, problems, count };
}

function readLanguage(language, problems, anchors) {
  const texts = new EditorTexts(language);
  const groups = readGroups().map((group) => {
    const title = texts.get(`help.group.${group.id.replace('-', '_')}`);
    if (!title) problems.push(`help.lang has no "group.${group.id}"`);
    return { id: group.id, title: title ?? group.id, pages: group.pages.flatMap((p) => load(`${group.id}/${p.id}`)) };
  });

  function load(id) {
    const { markdown, translated } = readPage(language, id);
    if (markdown === null) {
      if (language === SOURCE_LANGUAGE) problems.push(`${id}: there is no help/${SOURCE_LANGUAGE}/${id}.md`);
      return [];
    }
    const page = renderMarkdown(texts.fill(markdown, `${language}/${id}`, uiName), translated ? anchors.get(id) : undefined);
    if (!page.title) problems.push(`${language}/${id}: no title (# …)`);
    return [{ ...page, id, translated }];
  }

  const pages = groups.flatMap((g) => g.pages);
  problems.push(...texts.missing, ...brokenLinks(language, pages));
  return { groups, pages };
}

function brokenLinks(language, pages) {
  const anchors = new Map(pages.map((p) => [p.id, new Set(p.headings.map((h) => h.anchor))]));
  const problems = [];
  for (const page of pages) {
    for (const href of page.links) {
      const [path, anchor] = href.split('#');
      const target = path ? posix.normalize(posix.join(posix.dirname(page.id), path)).replace(/\.md$/, '') : page.id;
      if (!anchors.has(target)) problems.push(`${language}/${page.id}: links to "${href}", which is not a page`);
      else if (anchor && !anchors.get(target).has(anchor)) problems.push(`${language}/${page.id}: "${href}" has no such section`);
    }
    for (const image of page.images) {
      if (!existsSync(join(helpRoot, 'images', image))) problems.push(`${language}/${page.id}: no image help/images/${image}`);
    }
  }
  return problems;
}

/** The editor's colours, every theme of them. */
function themeCss() {
  const themes = join(root, 'src/themes');
  return [
    readFileSync(join(root, 'src/theme.scss'), 'utf8').replace(/^@use.*$/gm, ''),
    ...readdirSync(themes).filter((f) => f.endsWith('.css')).sort().map((f) => readFileSync(join(themes, f), 'utf8')),
  ].join('\n');
}

export function writeSite(files, out) {
  rmSync(out, { recursive: true, force: true });
  for (const [path, content] of files) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), content);
  }
  const images = join(helpRoot, 'images');
  if (existsSync(images)) cpSync(images, join(out, 'images'), { recursive: true });
}
