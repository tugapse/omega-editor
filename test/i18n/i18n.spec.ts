import { DEFAULT_LOCALE, applyTexts, currentLocale, formatText, loadLocale, pickLocale, scoped, translate } from 'src/i18n/i18n';

/**
 * @description Helper function to create a mock Response object for testing purposes.
 * @param {unknown} body - The body content of the response.
 * @param {boolean} [ok=true] - Whether the response status is considered 'ok'.
 * @returns {Response} A mock Response object.
 */
function response(body: unknown, ok = true): Response {
  return { ok, json: async () => body } as Response;
}

/**
 * @description Test suite for the internationalization (i18n) module functions.
 * @description Tests cover text formatting, namespace lookups, locale selection logic, and locale loading behavior.
 */
describe('i18n', () => {
  /**
   * @description Clears all applied texts before each test to ensure test isolation.
   */
  afterEach(() => applyTexts(DEFAULT_LOCALE, {}));

  /**
   * @description Tests the functionality of formatText, ensuring placeholders and escaped braces are handled correctly.
   * @example
   * formatText('Deleted {name} ({count:d}) {{x}}', { name: 'Demo', count: 2 }) returns 'Deleted Demo (2) {x}'.
   */
  it('formats placeholders and escaped braces', () => {
    expect(formatText('Deleted {name} ({count:d}) {{x}}', { name: 'Demo', count: 2 })).toBe('Deleted Demo (2) {x}');
    expect(formatText('Hi {who}', {})).toBe('Hi {who}');
  });

  /**
   * @description Tests how scoped translation looks up keys through namespaces, falling back to the raw key if necessary.
   * @example
   * When scoped to 'home', 'button.open' resolves to 'Abrir' if 'home.button.open' is defined.
   */
  it('looks keys up through a namespace, falling back to the key', () => {
    applyTexts('pt-PT', { 'home.button.open': 'Abrir', 'home.info.deleted': 'Apagado: {name}' });
    const tr = scoped('home');
    expect(tr('button.open')).toBe('Abrir');
    expect(tr('info.deleted', { name: 'Demo' })).toBe('Apagado: Demo');
    expect(translate('nope.key')).toBe('nope.key');
  });

  /**
   * @description Tests the locale selection logic: prioritizing the stored language, then the browser language, and finally defaulting to English.
   * @param {string | null} storedLocale - The locale stored in the application state.
   * @param {string[]} browserLocales - An array of locales provided by the browser.
   * @returns {string} The determined locale string.
   */
  it('picks the stored language, else the browser one, else English', () => {
    expect(pickLocale('pt-PT', ['en-US'])).toBe('pt-PT');
    expect(pickLocale('xx-XX', ['pt-BR', 'en'])).toBe('pt-PT');
    expect(pickLocale(null, ['de-DE'])).toBe(DEFAULT_LOCALE);
  });

  /**
   * @description Tests the asynchronous loading of a locale catalog. It verifies that the correct URL is requested and that the system falls back to the default locale upon fetch failure.
   * @param {function(string): Promise<Response>} fetcher - A mock fetch function.
   * @param {string} targetLocale - The locale to attempt to load.
   * @param {string[]} initialLocales - Initial locales to check.
   */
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