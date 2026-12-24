// Runs after TypeDoc (npm run build-docs).
// 1. Adds banners for the editor guide and the Knowledge Viewer at the top of docs/index.html,
//    so the links survive every regeneration of the API docs.
// 2. Copies the guide (npm run build-help) to docs/guide.
// 3. Removes stale Knowledge Viewer bundles: hashed main-*.js / styles-*.css
//    that docs/knowledge/index.html no longer references, and leftovers of an
//    old viewer export at the docs root.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DOCS = 'docs';
const GUIDE = 'build/help';
const KNOWLEDGE = join(DOCS, 'knowledge');
const BUNDLE = /^(main|styles|polyfills|chunk)-[A-Z0-9]+\.(js|css)$/;

const banner = ({ id, href, icon, title, text, colors }) => `<a id="${id}" href="${href}" style="display:flex;align-items:center;gap:14px;margin:0 0 16px;padding:14px 18px;border-radius:10px;text-decoration:none;color:#fff;background:linear-gradient(135deg,${colors})">`
  + `<span style="font-size:30px;line-height:1" aria-hidden="true">${icon}</span>`
  + `<span style="display:flex;flex-direction:column"><strong style="font-size:17px">${title}</strong>`
  + `<span style="opacity:.9;font-size:13px">${text}</span></span>`
  + `<span style="margin-left:auto;font-size:22px" aria-hidden="true">→</span></a>`;

const BANNERS = [
  { id: 'editor-guide-banner', href: 'guide/index.html', icon: '📖', title: 'Editor Guide', colors: '#0f766e,#0369a1',
    text: 'How to use the editor, page by page, with pictures and examples' },
  { id: 'knowledge-viewer-banner', href: 'knowledge/index.html', icon: '🧠', title: 'Knowledge Viewer', colors: '#5b3df5,#0369a1',
    text: "Explore the editor's code as an interactive 3D graph: folders, files and how they depend on each other" },
];

function addBanners() {
  const file = join(DOCS, 'index.html');
  if (!existsSync(file)) return console.warn(`[docs-postbuild] ${file} not found, banners skipped`);
  let html = readFileSync(file, 'utf8');
  for (const { id } of BANNERS) html = html.replace(new RegExp(`<a id="${id}"[\\s\\S]*?</a>`), '');
  const anchor = '<div class="tsd-panel tsd-typography">';
  if (!html.includes(anchor)) return console.warn('[docs-postbuild] TypeDoc content panel not found, banners skipped');
  writeFileSync(file, html.replace(anchor, () => BANNERS.map(banner).join('') + anchor));
  console.log('[docs-postbuild] banners added to docs/index.html');
}

function copyGuide() {
  if (!existsSync(GUIDE)) return console.warn(`[docs-postbuild] ${GUIDE} not found, guide skipped`);
  rmSync(join(DOCS, 'guide'), { recursive: true, force: true });
  cpSync(GUIDE, join(DOCS, 'guide'), { recursive: true });
  // In the editor the icon is the site's; here the guide brings its own.
  const out = join(DOCS, 'guide');
  cpSync('src/favicon.svg', join(out, 'favicon.svg'));
  for (const file of readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const path = join(out, file);
    writeFileSync(path, readFileSync(path, 'utf8').replace('href="../../../../favicon.svg"', 'href="../../favicon.svg"'));
  }
  console.log('[docs-postbuild] editor guide copied to docs/guide');
}

function removeStaleBundles() {
  const removed = [];
  // Old viewer export at the docs root (TypeDoc writes no hashed bundles nor data.json there).
  for (const name of readdirSync(DOCS)) {
    if (BUNDLE.test(name) || name === 'data.json') {
      rmSync(join(DOCS, name));
      removed.push(join(DOCS, name));
    }
  }
  const viewerIndex = join(KNOWLEDGE, 'index.html');
  if (existsSync(viewerIndex)) {
    const html = readFileSync(viewerIndex, 'utf8');
    for (const name of readdirSync(KNOWLEDGE)) {
      if (BUNDLE.test(name) && !html.includes(name)) {
        rmSync(join(KNOWLEDGE, name));
        removed.push(join(KNOWLEDGE, name));
      }
    }
  }
  if (removed.length) console.log(`[docs-postbuild] removed stale files: ${removed.join(', ')}`);
}

addBanners();
copyGuide();
removeStaleBundles();
