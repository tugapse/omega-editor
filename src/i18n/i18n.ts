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

export type TextParams = Record<string, unknown>;
export type Translate = (key: string, params?: TextParams) => string;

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

/** Fills `{name}` with params, `{{`/`}}` -> braces. A placeholder without a value stays as it is. */
export function formatText(text: string, params: TextParams): string {
  return text.replace(/\{\{|\}\}|\{(\w+)(?::[^{}]*)?\}/g, (match, name?: string) => {
    if (match === '{{') return '{';
    if (match === '}}') return '}';
    return name !== undefined && name in params ? String(params[name]) : match;
  });
}

/** The text of a full key (the key itself when no catalog has it). Formatted only with params. */
export function translate(key: string, params?: TextParams): string {
  const text = texts[key];
  if (text === undefined) return key;
  return params ? formatText(text, params) : text;
}

/** The lookup of one namespace: scoped('home')('button.open') -> 'home.button.open'. */
export function scoped(namespace: string): Translate {
  return (key, params) => translate(`${namespace}.${key}`, params);
}

export function currentLocale(): string {
  return locale;
}

export function availableLocales(): LocaleInfo[] {
  return LANGUAGES.map(key => ({ key, label: LABELS[key] ?? key }));
}

/** Uses these texts on top of the built-in English. */
export function applyTexts(lang: string, translations: Record<string, string>): void {
  locale = lang;
  texts = { ...BUILT_IN, ...translations };
}

/** The language to show: the stored choice, else the browser's (exact, then by language), else English. */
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

function storedLocale(): string | null {
  try {
    return globalThis.localStorage?.getItem(LOCALE_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

/**
 * Loads the texts of the picked language from `<base>assets/locales/<lang>.json`. Never throws: on
 * any failure the built-in English stays.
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

/** Keeps the user's language and reloads the page in it. */
export function chooseLocale(key: string): void {
  localStorage.setItem(LOCALE_STORAGE_KEY, key);
  location.reload();
}
