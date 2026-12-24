/** The code editor's colours, made from those of the editor's theme. */

/** The name the theme is defined under in Monaco. */
export const CODE_THEME = 'omega-dynamic-theme';

export type Rgb = [red: number, green: number, blue: number];

/** The theme's variables the code editor takes, and what it uses without them. */
const VARIABLES = {
  background: ['--global-background-color', '#0f111a'],
  foreground: ['--editor-panel-color', '#a6accd'],
  accent: ['--editor-panel-H-color', '#82aaff'],
} as const;

/** A `#rgb`, `#rrggbb` or `rgb()`/`rgba()` colour (its alpha is left out), or null. */
export function parseColor(text: string): Rgb | null {
  const value = text.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    return [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16)) as Rgb;
  }
  const numbers = /^rgba?\(([^)]+)\)$/i.exec(value)?.[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return numbers && numbers.length >= 3 && numbers.slice(0, 3).every(Number.isFinite) ? (numbers.slice(0, 3) as Rgb) : null;
}

/** As `#rrggbb`, the only way of writing a colour Monaco reads (it paints red what it cannot). */
export function toHex(color: Rgb): string {
  return '#' + color.map((part) => Math.round(Math.min(Math.max(part, 0), 255)).toString(16).padStart(2, '0')).join('');
}

/** `part` (0 to 1) of a colour over another. */
export function mix(over: Rgb, under: Rgb, part: number): Rgb {
  return over.map((value, i) => value * part + under[i] * (1 - part)) as Rgb;
}

/** Whether dark text is what reads on it. */
export function isLight([red, green, blue]: Rgb): boolean {
  return 0.299 * red + 0.587 * green + 0.114 * blue > 140;
}

/**
 * The Monaco theme for the editor's theme.
 * @param read Reads a CSS variable, such as `getComputedStyle(element).getPropertyValue`.
 */
export function codeEditorTheme(read: (variable: string) => string) {
  const color = ([variable, fallback]: readonly [string, string]) => parseColor(read(variable)) ?? parseColor(fallback)!;
  const background = color(VARIABLES.background);
  const foreground = color(VARIABLES.foreground);
  const accent = color(VARIABLES.accent);
  const blend = (over: Rgb, part: number) => toHex(mix(over, background, part));
  const token = (value: Rgb) => toHex(value).slice(1);

  const light = isLight(background);

  return {
    base: light ? 'vs' : 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: token(foreground) },
      { token: 'keyword', foreground: token(accent), fontStyle: 'bold' },
      { token: 'identifier', foreground: token(foreground) },
      // As in Monaco, a little stronger: they read over the selection too.
      { token: 'comment', foreground: light ? '007000' : '7fb069' },
      { token: 'preprocessor.omega', foreground: token(accent), fontStyle: 'bold' },
    ],
    colors: {
      'editor.background': toHex(background),
      'editor.foreground': toHex(foreground),
      'editor.lineHighlightBackground': blend(foreground, 0.05),
      'editorLineNumber.foreground': blend(foreground, 0.45),
      'editorLineNumber.activeForeground': toHex(accent),
      // The accent, faint: the code keeps its own colours over it.
      'editor.selectionBackground': blend(accent, 0.22),
      'editor.inactiveSelectionBackground': blend(accent, 0.15),
      'editor.selectionHighlightBackground': blend(accent, 0.12) + '99',
      'scrollbarSlider.background': blend(foreground, 0.2),
      'scrollbarSlider.hoverBackground': blend(foreground, 0.35),
      'scrollbarSlider.activeBackground': toHex(accent),
    },
  };
}
