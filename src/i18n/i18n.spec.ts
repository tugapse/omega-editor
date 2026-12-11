import { DEFAULT_LOCALE, applyTexts, currentLocale, formatText, loadLocale, pickLocale, scoped, translate } from './i18n';

function response(body: unknown, ok = true): Response {
  return { ok, json: async () => body } as Response;
}

describe('i18n', () => {
  afterEach(() => applyTexts(DEFAULT_LOCALE, {}));

  it('formats placeholders and escaped braces', () => {
    expect(formatText('Deleted {name} ({count:d}) {{x}}', { name: 'Demo', count: 2 })).toBe('Deleted Demo (2) {x}');
    expect(formatText('Hi {who}', {})).toBe('Hi {who}');
  });

  it('looks keys up through a namespace, falling back to the key', () => {
    applyTexts('pt-PT', { 'home.button.open': 'Abrir', 'home.info.deleted': 'Apagado: {name}' });
    const tr = scoped('home');
    expect(tr('button.open')).toBe('Abrir');
    expect(tr('info.deleted', { name: 'Demo' })).toBe('Apagado: Demo');
    expect(translate('nope.key')).toBe('nope.key');
  });

  it('picks the stored language, else the browser one, else English', () => {
    expect(pickLocale('pt-PT', ['en-US'])).toBe('pt-PT');
    expect(pickLocale('xx-XX', ['pt-BR', 'en'])).toBe('pt-PT');
    expect(pickLocale(null, ['de-DE'])).toBe(DEFAULT_LOCALE);
  });

  it('loads the picked catalog and keeps English when it fails', async () => {
    const urls: string[] = [];
    const ok = (async (url: string) => (urls.push(url), response({ 'a.b': 'Olá' }))) as unknown as typeof fetch;
    await loadLocale(p => `/base/${p}`, ok, 'pt-PT', []);
    expect(urls).toEqual(['/base/assets/locales/pt-PT.json']);
    expect(currentLocale()).toBe('pt-PT');
    expect(translate('a.b')).toBe('Olá');

    applyTexts(DEFAULT_LOCALE, {});
    const failing = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    await loadLocale(p => p, failing, 'pt-PT', []);
    expect(currentLocale()).toBe(DEFAULT_LOCALE);
  });
});
