/** Looks at the shape of a script's code without being misled by what is inside strings and comments. */
export class ScriptSourceMask {
  /**
   * The source with strings, comments and regular expressions blanked, at the same length:
   * a position found in the mask is the same position in the source.
   * @param source The script's code.
   */
  static of(source: string): string {
    let out = '';
    let i = 0;
    const blank = (end: number): void => {
      out += source.slice(i, end).replace(/[^\n]/g, ' ');
      i = end;
    };
    while (i < source.length) {
      const c = source[i];
      const next = source[i + 1];
      if (c === '/' && next === '/') {
        const end = source.indexOf('\n', i);
        blank(end < 0 ? source.length : end);
      } else if (c === '/' && next === '*') {
        const end = source.indexOf('*/', i + 2);
        blank(end < 0 ? source.length : end + 2);
      } else if (c === '"' || c === "'" || c === '`') {
        blank(ScriptSourceMask.closing(source, i, c));
      } else if (c === '/' && /(^|[(,=:[!&|?{};]|\breturn)\s*$/.test(out)) {
        blank(ScriptSourceMask.closing(source, i, '/'));
      } else {
        out += c;
        i++;
      }
    }
    return out;
  }

  /**
   * The position after the brace that closes the one at `open`.
   * @param mask A mask made by `of`.
   * @param open Position of the opening brace.
   * @returns The position, or -1 when it is never closed.
   */
  static closingBrace(mask: string, open: number): number {
    let depth = 0;
    for (let i = open; i < mask.length; i++) {
      if (mask[i] === '{') depth++;
      else if (mask[i] === '}' && --depth === 0) return i + 1;
    }
    return -1;
  }

  /** The position after the quote that ends what starts at `start` (a line's end, for all but templates). */
  private static closing(source: string, start: number, quote: string): number {
    for (let i = start + 1; i < source.length; i++) {
      if (source[i] === '\\') i++;
      else if (source[i] === quote) return i + 1;
      else if (source[i] === '\n' && quote !== '`') return i;
    }
    return source.length;
  }
}
