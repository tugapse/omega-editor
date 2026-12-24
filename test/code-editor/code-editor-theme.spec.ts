import { codeEditorTheme, isLight, parseColor } from 'src/code-editor/code-editor-theme';

/** The themes' colours, as their CSS has them. */
const THEMES: Record<string, Record<string, string>> = {
  coral: { '--global-background-color': ' #1a1525', '--editor-panel-color': '#e0d8f0', '--editor-panel-H-color': '#ff7e67 ' },
  light: { '--global-background-color': '#eceff4', '--editor-panel-color': '#3b4252', '--editor-panel-H-color': '#5e81ac' },
  strange: { '--global-background-color': 'rgba(10, 20, 30, 0.5)', '--editor-panel-color': 'var(--x)', '--editor-panel-H-color': '' },
};
const themeOf = (name: string) => codeEditorTheme((variable) => THEMES[name][variable] ?? '');

describe('code editor theme', () => {
  it('reads the ways a theme writes a colour', () => {
    expect(parseColor('#f80')).toEqual([255, 136, 0]);
    expect(parseColor(' #1a1525 ')).toEqual([26, 21, 37]);
    expect(parseColor('rgba(255, 126, 103, 0.15)')).toEqual([255, 126, 103]);
    expect(parseColor('var(--x)')).toBeNull();
    expect(parseColor('')).toBeNull();
  });

  it('gives Monaco only colours it can read', () => {
    for (const name of Object.keys(THEMES)) {
      const { colors, rules } = themeOf(name);
      for (const color of Object.values(colors)) expect(color).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
      for (const rule of rules) expect(rule.foreground).toMatch(/^[0-9a-f]{6}$/);
    }
  });

  it('keeps the selection close to the background, so the code reads over it', () => {
    for (const name of Object.keys(THEMES)) {
      const { colors } = themeOf(name);
      const [background, selection] = ['editor.background', 'editor.selectionBackground'].map(
        (key) => parseColor(colors[key as keyof typeof colors])!,
      );
      const far = Math.max(...background.map((part, i) => Math.abs(part - selection[i])));
      expect(far).toBeGreaterThan(20);
      expect(far).toBeLessThan(75);
      expect(isLight(selection)).toBe(isLight(background));
    }
  });

  it('starts from the light colours in a light theme', () => {
    expect(themeOf('light').base).toBe('vs');
    expect(themeOf('coral').base).toBe('vs-dark');
  });
});
