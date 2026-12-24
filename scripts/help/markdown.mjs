/** Turns a page's Markdown into HTML, and into the sections the search looks in. */
import { Marked } from 'marked';

export const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const plain = (html) =>
  html.replace(/<\/?(?:b|a|code|kbd|em|strong)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** The names of things on screen, set apart from the text around them. */
export const uiName = (text) => `<b class="ui">${escapeHtml(text)}</b>`;

function anchorOf(text, taken) {
  const base = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
  let anchor = base;
  for (let n = 2; taken.has(anchor); n++) anchor = `${base}-${n}`;
  taken.add(anchor);
  return anchor;
}

/**
 * @param {string} markdown
 * @param {string[]} [anchors] The headings' anchors, in order: a translation keeps the original's, so links reach every language.
 * @returns {{ html: string, title: string, summary: string, headings: {level: number, text: string, anchor: string}[],
 *   links: string[], images: string[], sections: {heading: string, anchor: string, text: string}[] }}
 */
export function renderMarkdown(markdown, anchors = []) {
  const taken = new Set();
  const page = { title: '', summary: '', headings: [], links: [], images: [], sections: [] };
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const text = plain(html);
        if (depth === 1) {
          page.title = text;
          return `<h1>${html}</h1>\n`;
        }
        const anchor = anchors[page.headings.length] ?? anchorOf(text, taken);
        page.headings.push({ level: depth, text, anchor });
        return `<h${depth} id="${anchor}"><a class="anchor" href="#${anchor}">${html}</a></h${depth}>\n`;
      },
      link({ href, tokens }) {
        const html = this.parser.parseInline(tokens);
        if (/^https?:/.test(href)) return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener">${html}</a>`;
        page.links.push(href);
        return `<a href="${escapeHtml(href.replace(/\.md(?=#|$)/, '.html'))}">${html}</a>`;
      },
      image({ href, text }) {
        page.images.push(href);
        // Opens the picture alone, at its full size.
        const src = `../../images/${escapeHtml(href)}`;
        return `<a class="picture" href="${src}" target="_blank"><img src="${src}" alt="${escapeHtml(text)}" loading="lazy"></a>`;
      },
    },
  });
  const html = marked.parse(markdown);
  page.summary = plain(/<p>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '');
  page.sections = sectionsOf(html, page);
  return { ...page, html };
}

function sectionsOf(html, { title, headings }) {
  const parts = html.replace(/<h1>[\s\S]*?<\/h1>/, '').split(/<h[2-6] id="([^"]+)">[\s\S]*?<\/h[2-6]>/);
  const sections = [{ heading: title, anchor: '', text: plain(parts[0]) }];
  for (let i = 1; i < parts.length; i += 2) {
    const heading = headings.find((h) => h.anchor === parts[i]);
    sections.push({ heading: heading.text, anchor: parts[i], text: plain(parts[i + 1]) });
  }
  return sections;
}
