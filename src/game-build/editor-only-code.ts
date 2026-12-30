import { ScriptSourceMask } from 'src/code-editor/script-source-mask';

const DECLARATION = /(?:\b(?:public|protected|override)\s+)*\bonDrawGizmos(?:Selected)?\s*\(/g;
const BODY = /^\s*(?::\s*void\s*)?\{/;
/** What is before the brace of a class. */
const CLASS_HEADER = /\bclass\b[^{};]*$/;

/** The code of a script that only the editor runs, which a game does not take. */
export class EditorOnlyCode {
  /**
   * A script without its `onDrawGizmos` and `onDrawGizmosSelected` methods. Lines keep their
   * numbers. One written in a way that is not understood stays: see `isIn`.
   * @param source The script's code.
   */
  static strip(source: string): string {
    if (!EditorOnlyCode.isIn(source)) return source;
    const mask = ScriptSourceMask.of(source);
    let out = '';
    let from = 0;
    for (const match of mask.matchAll(DECLARATION)) {
      const start = match.index;
      if (start < from || !EditorOnlyCode.isMember(mask, start)) continue;
      const parameters = EditorOnlyCode.closingParenthesis(mask, start + match[0].length - 1);
      const body = parameters < 0 ? null : BODY.exec(mask.slice(parameters));
      const end = body ? ScriptSourceMask.closingBrace(mask, parameters + body[0].length - 1) : -1;
      if (end < 0) continue;
      // A field before it may have no semicolon.
      out += source.slice(from, start) + ';' + source.slice(start, end).replace(/[^\n]/g, '');
      from = end;
    }
    return out + source.slice(from);
  }

  /** Whether some code still has gizmos of its own. */
  static isIn(code: string): boolean {
    return /\bonDrawGizmos(?:Selected)?\b/.test(code);
  }

  /** Whether a position is right inside a class, where its members are. */
  private static isMember(mask: string, position: number): boolean {
    if (/\.\s*$/.test(mask.slice(0, position))) return false;
    let depth = 0;
    for (let i = position - 1; i >= 0; i--) {
      if (mask[i] === '}') depth++;
      else if (mask[i] === '{' && depth-- === 0) return CLASS_HEADER.test(mask.slice(0, i));
    }
    return false;
  }

  private static closingParenthesis(mask: string, open: number): number {
    let depth = 0;
    for (let i = open; i < mask.length; i++) {
      if (mask[i] === '(') depth++;
      else if (mask[i] === ')' && --depth === 0) return i + 1;
    }
    return -1;
  }
}
