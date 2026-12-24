/** The HTML around a page: contents on the left, the page, what is on it on the right. */
import { escapeHtml } from './markdown.mjs';

export function pageHtml({ page, groups, previous, next, language, languages, text, stamp }) {
  const t = (key) => escapeHtml(text(key));
  const link = (to, label, css) => to
    ? `<a class="${css}" href="../${to.id}.html"><small>${label}</small>${escapeHtml(to.title)}</a>` : '<span></span>';
  const contents = groups.map((group) => `
      <h2>${escapeHtml(group.title)}</h2>
      <ul>${group.pages.map((p) => `
        <li><a href="../${p.id}.html"${p.id === page.id ? ' aria-current="page"' : ''}>${escapeHtml(p.title)}</a></li>`).join('')}
      </ul>`).join('');
  const onPage = page.headings.filter((h) => h.level === 2);
  const others = languages.filter((l) => l !== language)
    .map((l) => `<a href="../../${l}/${page.id}.html" hreflang="${l}" data-language="${l}">${l.slice(0, 2).toUpperCase()}</a>`).join('');

  return `<!doctype html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)} · ${t('title.guide')}</title>
  <meta name="description" content="${escapeHtml(page.summary)}">
  <link rel="icon" href="../../../../favicon.svg">
  <link rel="stylesheet" href="../../help.css?v=${stamp}">
  <script src="../../help.js?v=${stamp}" defer></script>
</head>
<body data-search="../search.json?v=${stamp}" data-no-results="${t('status.no_results')}">
  <script>try { document.body.className = localStorage.getItem('omg_theme') || ''; if (self !== top) document.body.classList.add('embedded'); } catch {}</script>
  <header>
    <button type="button" class="menu" aria-expanded="false" aria-controls="contents" title="${t('button.contents')}">☰</button>
    <a class="brand" href="../start/first-project.html">Ω <span>${t('title.guide')}</span></a>
    <div class="search" role="search">
      <input type="search" placeholder="${t('placeholder.search')}" aria-label="${t('placeholder.search')}" autocomplete="off">
      <div class="results" hidden></div>
    </div>
    <nav class="languages">${others}</nav>
  </header>
  <nav class="contents" id="contents">${contents}
  </nav>
  <main>
    ${page.translated ? '' : `<p class="notice">${t('status.not_translated')}</p>`}
    <article>
${page.html}    </article>
    <nav class="around">${link(previous, t('button.previous'), 'previous')}${link(next, t('button.next'), 'next')}</nav>
  </main>
  <aside>${onPage.length > 1 ? `
    <h2>${t('title.on_this_page')}</h2>
    <ul>${onPage.map((h) => `<li><a href="#${h.anchor}">${escapeHtml(h.text)}</a></li>`).join('')}</ul>` : ''}
  </aside>
</body>
</html>
`;
}

/** The guide's address without a page: goes to the first one, in the reader's language. */
export function indexHtml({ languages, first }) {
  return `<!doctype html>
<meta charset="utf-8">
<title>Omega Editor</title>
<script>
  const languages = ${JSON.stringify(languages)};
  const wanted = [localStorage.getItem('omega.locale'), ...navigator.languages].filter(Boolean);
  const found = wanted.map((w) => languages.find((l) => l === w || l.slice(0, 2) === w.slice(0, 2))).find(Boolean);
  location.replace((found ?? languages[0]) + '/${first}.html');
</script>
<a href="${languages[0]}/${first}.html">Omega Editor guide</a>
`;
}
