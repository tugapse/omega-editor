/**
 * The editor's texts. Catalogs live in locales/<lang>/*.lang; scripts/locales.mjs builds the
 * English ones into the app (built-in.ts) and each other language into assets/locales/<lang>.json.
 *
 * The language is loaded once, before the app starts (main.ts), so every screen renders in it from
 * the first frame; choosing another language reloads the page. Until then, or when a catalog cannot
 * be fetched, the built-in English is used.
 *
 * Each file looks its keys up through its own namespace:
 *
 *     const tr = scoped('home.project_thumb');
 *     tr('button.open')                     // "Open"
 *     tr('info.deleted', { name: p.name })  // "Deleted {name}" -> "Deleted Demo"
 *
 * and a component hands it to its template with `protected readonly tr = tr;` ({{ tr('button.open') }}).
 * Never call `tr` at module level: modules load before the texts do. (Not `t`: the 3D code uses it
 * for time and interpolation.)
 */
import { BUILT_IN, LANGUAGES } from './built-in';

/**
 * @typedef {Record<string, unknown>} TextParams
 * @description Parameters used for text formatting (e.g., names, numbers).
 */
export type TextParams = Record<string, unknown>;
/**
 * @typedef {function(string, TextParams | undefined): string} Translate
 * @description A function signature for translating a key, optionally with parameters.
 */
export type Translate = (key: string, params?: TextParams) => string;

/**
 * @typedef {object} LocaleInfo
 * @property {string} key - The language code (e.g., 'en-EN').
 * @property {string} label - The display name of the language.
 */
export interface LocaleInfo {
  key: string;
  label: string;
}

/** Where the language the user picked is kept (absent: the browser's language decides). */
export const LOCALE_STORAGE_KEY = 'omega.locale';
export const DEFAULT_LOCALE = 'en-EN';

/** Names shown in the language picker, each in its own language. */
const LABELS: Record<string, string> = { 'en-EN': 'English', 'pt-PT': 'Português' };

let locale = DEFAULT_LOCALE;
let texts: Record<string, string> = { ...BUILT_IN };

/**
 * Fills placeholders in a text string with provided parameters.
 *
 * Supports two formats:
 * 1. Braces: `{{` and `}}` are replaced with `{` and `}` respectively.
 * 2. Named placeholders: `{name}` is replaced by `params.name`.
 *
 * @param {string} text The raw string containing placeholders.
 * @param {TextParams} params The object containing values for placeholders.
 * @returns {string} The formatted string.
 */
export function formatText(text: string, params: TextParams): string {
  return text.replace(/\{\{|\}\}|\{(\w+)(?::[^{}]*)?\}/g, (match, name?: string) => {
    if (match === '{{') return '{';
    if (match === '}}') return '}';
    return name !== undefined && name in params ? String(params[name]) : match;
  });
}

/**
 * Retrieves the translated text for a given key. If the key is not found in the loaded texts,
 * it returns the key itself. If parameters are provided, the text is formatted.
 *
 * @param {string} key The translation key.
 * @param {TextParams} [params] Optional parameters to substitute into the text.
 * @returns {string} The translated and formatted string, or the key if not found.
 */
export function translate(key: string, params?: TextParams): string {
  const text = texts[key];
  if (text === undefined) return key;
  return params ? formatText(text, params) : text;
}

/**
 * Whether the loaded texts have this key: for texts that fall back to something else when
 * there is none (`translate` gives the key back).
 *
 * @param {string} key The translation key.
 * @returns {boolean} Whether a text exists for the key.
 */
export function hasText(key: string): boolean {
  return texts[key] !== undefined;
}

/**
 * Creates a scoped translation function for a specific namespace.
 *
 * This allows keys to be looked up as `namespace.key` (e.g., `home.button.open`).
 *
 * @param {string} namespace The namespace prefix (e.g., 'home').
 * @returns {Translate} A function that translates keys within that namespace.
 */
export function scoped(namespace: string): Translate {
  return (key, params) => translate(`${namespace}.${key}`, params);
}

/**
 * Gets the currently active locale string.
 *
 * @returns {string} The current locale code.
 */
export function currentLocale(): string {
  return locale;
}

/**
 * Returns an array of all available locales, including their display labels.
 *
 * @returns {LocaleInfo[]} An array of locale information objects.
 */
export function availableLocales(): LocaleInfo[] {
  return LANGUAGES.map(key => ({ key, label: LABELS[key] ?? key }));
}

/**
 * Applies a new set of translations to the current locale state, overriding existing texts.
 *
 * @param {string} lang The language code to set as active.
 * @param {Record<string, string>} translations A map of translation keys to their strings.
 */
export function applyTexts(lang: string, translations: Record<string, string>): void {
  locale = lang;
  texts = { ...BUILT_IN, ...translations };
}

/**
 * Determines the appropriate locale based on stored user preference, browser settings, and a fallback order.
 *
 * @param {string | null} stored The locale stored in local storage, if any.
 * @param {readonly string[]} browser The list of preferred languages provided by the browser.
 * @returns {string} The determined locale code.
 */
export function pickLocale(stored: string | null, browser: readonly string[]): string {
  const known = LANGUAGES as readonly string[];
  if (stored && known.includes(stored)) return stored;
  for (const wanted of browser) {
    const exact = known.find(k => k.toLowerCase() === wanted.toLowerCase());
    if (exact) return exact;
    const sameLanguage = known.find(k => k.split('-')[0] === wanted.split('-')[0].toLowerCase());
    if (sameLanguage) return sameLanguage;
  }
  return DEFAULT_LOCALE;
}

/**
 * Retrieves the locale stored in the browser's local storage.
 *
 * @returns {string | null} The stored locale key, or null if not found or if storage access fails.
 */
function storedLocale(): string | null {
  try {
    return globalThis.localStorage?.getItem(LOCALE_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/**
 * Loads the translation texts for the determined locale from a specified JSON endpoint.
 *
 * This function attempts to fetch the language file. If fetching or parsing fails, it logs a warning
 * and retains the built-in English texts.
 *
 * @param {(path: string) => string} urlOf A function that constructs the final URL path.
 * @param {typeof fetch} [fetchFn=fetch] The fetch function to use (defaults to global fetch).
 * @param {string | null} [stored=storedLocale()] The locale stored in local storage.
 * @param {readonly string[]} [browser=globalThis.navigator?.languages ?? []] The browser's preferred language list.
 * @returns {Promise<void>} A promise that resolves when the locale texts have been applied or if loading failed gracefully.
 */
export async function loadLocale(
  urlOf: (path: string) => string,
  fetchFn: typeof fetch = fetch,
  stored: string | null = storedLocale(),
  browser: readonly string[] = globalThis.navigator?.languages ?? [],
): Promise<void> {
  const lang = pickLocale(stored, browser);
  if (lang === DEFAULT_LOCALE) return;
  try {
    const response = await fetchFn(urlOf(`assets/locales/${lang}.json`));
    if (response.ok) applyTexts(lang, await response.json());
  } catch (e) {
    console.warn('Editor texts not loaded; using the built-in English.', e);
  }
}

/**
 * Sets the user's preferred locale in local storage and forces a page reload to apply the change.
 *
 * @param {string} key The locale key to set (e.g., 'pt-PT').
 */
export function chooseLocale(key: string): void {
  localStorage.setItem(LOCALE_STORAGE_KEY, key);
  location.reload();
}