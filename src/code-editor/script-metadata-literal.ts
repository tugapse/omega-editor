/** What a script says about its class. `type` is the name of a `ClassType` member. */
export interface ScriptMetadata {
  name: string;
  type: string;
  path: string;
  description: string;
}

const KEYS: readonly (keyof ScriptMetadata)[] = ['name', 'type', 'path', 'description'];
const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r' };

const KEY = /\s*(?:([A-Za-z_$][\w$]*)|"([^"\\\n]*)"|'([^'\\\n]*)')\s*:\s*/y;
const TEXT = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\$]|\\.)*)`/y;
const CLASS_TYPE = /ClassType\s*\.\s*([A-Za-z]+)/y;
const COMMA = /\s*,/y;

/** Reads and writes the object literal of a script's `static metadata`. */
export class ScriptMetadataLiteral {
  /**
   * Reads the literal, braces included.
   * @param text The literal's code.
   * @returns What it says, or null when it holds anything but plain texts and `ClassType` members (also comments).
   */
  static parse(text: string): Partial<ScriptMetadata> | null {
    const found: Partial<ScriptMetadata> = {};
    const end = text.length - 1;
    let at = 1;
    const take = (pattern: RegExp): RegExpExecArray | null => {
      pattern.lastIndex = at;
      const match = pattern.exec(text);
      if (match) at = pattern.lastIndex;
      return match;
    };
    while (text.slice(at, end).trim()) {
      const key = take(KEY);
      const name = (key?.[1] ?? key?.[2] ?? key?.[3]) as keyof ScriptMetadata | undefined;
      if (!name || !KEYS.includes(name)) return null;
      const value = name === 'type' ? take(CLASS_TYPE)?.[1] : ScriptMetadataLiteral.unescape(take(TEXT));
      if (value === undefined) return null;
      found[name] = value;
      if (!take(COMMA) && text.slice(at, end).trim()) return null;
    }
    return found;
  }

  /**
   * Writes the literal, braces included.
   * @param metadata What it says.
   * @param indent The indentation of the line it starts on.
   */
  static print(metadata: ScriptMetadata, indent: string): string {
    const lines = KEYS.map((key) => {
      const value = key === 'type' ? `ClassType.${metadata.type}` : JSON.stringify(metadata[key]);
      return `${indent}    ${key}: ${value},`;
    });
    return `{\n${lines.join('\n')}\n${indent}}`;
  }

  private static unescape(match: RegExpExecArray | null): string | undefined {
    const raw = match?.[1] ?? match?.[2] ?? match?.[3];
    return raw?.replace(/\\(?:u([0-9a-fA-F]{4})|([\s\S]))/g, (_, code: string | undefined, char: string) =>
      code ? String.fromCharCode(parseInt(code, 16)) : (ESCAPES[char] ?? char),
    );
  }
}
