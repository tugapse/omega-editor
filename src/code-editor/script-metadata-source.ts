import { ScriptMetadata, ScriptMetadataLiteral } from './script-metadata-literal';
import { ScriptSourceMask } from './script-source-mask';

/**
 * What a script's code has:
 * - `ready`: a metadata block that can be edited;
 * - `missing`: a class that extends another and has no metadata yet;
 * - `code`: a metadata block that only the code editor can change;
 * - `none`: no class to describe.
 */
export type ScriptMetadataState =
  | { kind: 'ready' | 'missing'; className: string; metadata: ScriptMetadata }
  | { kind: 'code'; className: string }
  | { kind: 'none' };

/** The folder a script's behaviour is listed under when nothing else is said. */
export const DEFAULT_SCRIPT_PATH = 'Scripts';

const BLOCK = /\bstatic\s+(?:override\s+)?(?:readonly\s+)?metadata\b[^=;{}]*=\s*(?=\{)/;
const ANY_BLOCK = /\bstatic\s+(?:override\s+)?(?:readonly\s+)?metadata\b/;
const CLASS = /\bexport\s+(?:default\s+)?class\s+([A-Za-z_$][\w$]*)\s+extends\s+([\w$.]+)[^{]*\{/;
const ENGINE_IMPORT = /\bimport\s*\{([^}]*)\}\s*from\s*["']omega-game-engine["']/;

/** Reads and changes the `static metadata` of a script, in its code. */
export class ScriptMetadataSource {
  /**
   * Whether a script describes its class, so it is registered by itself.
   * @param source The script's code.
   */
  static has(source: string): boolean {
    return ANY_BLOCK.test(ScriptSourceMask.of(source));
  }

  /**
   * What a script says about its class.
   * @param source The script's code.
   */
  static read(source: string): ScriptMetadataState {
    const mask = ScriptSourceMask.of(source);
    if (ANY_BLOCK.test(mask)) {
      const className = ScriptMetadataSource.classBefore(mask, mask.search(ANY_BLOCK));
      const block = ScriptMetadataSource.block(mask);
      const read = block && ScriptMetadataLiteral.parse(source.slice(block.start, block.end));
      if (!read) return { kind: 'code', className };
      return { kind: 'ready', className, metadata: { ...ScriptMetadataSource.defaults(className, ''), ...read } };
    }
    const found = CLASS.exec(mask);
    if (!found) return { kind: 'none' };
    return { kind: 'missing', className: found[1], metadata: ScriptMetadataSource.defaults(found[1], found[2]) };
  }

  /**
   * The script's code with new metadata: the block is changed, or added to the class when it has none.
   * @param source The script's code.
   * @param metadata What it must say.
   * @param typed Whether the script is TypeScript (a new block says its type).
   * @returns The new code, or null when the block can only be changed by hand.
   */
  static write(source: string, metadata: ScriptMetadata, typed = true): string | null {
    const state = ScriptMetadataSource.read(source);
    const mask = ScriptSourceMask.of(source);
    if (state.kind === 'ready') {
      const { start, end } = ScriptMetadataSource.block(mask)!;
      const line = source.slice(source.lastIndexOf('\n', start) + 1);
      const literal = ScriptMetadataLiteral.print(metadata, /^[ \t]*/.exec(line)![0]);
      return ScriptMetadataSource.withImports(source.slice(0, start) + literal + source.slice(end), ['ClassType']);
    }
    if (state.kind === 'missing') {
      const found = CLASS.exec(mask)!;
      const at = found.index + found[0].length;
      const block = `\n\n    static metadata${typed ? ': ClassMetadata' : ''} = ${ScriptMetadataLiteral.print(metadata, '    ')};\n`;
      const rest = source.slice(at).replace(/^[ \t]*\n(?=[ \t]*\n)/, '');
      const code = source.slice(0, at) + block + (rest.startsWith('\n') ? rest : `\n${rest}`);
      return ScriptMetadataSource.withImports(code, typed ? ['ClassMetadata', 'ClassType'] : ['ClassType']);
    }
    return null;
  }

  private static defaults(className: string, base: string): ScriptMetadata {
    const type = /Render/.test(base) ? 'RenderBehaviour' : 'EntityBehaviour';
    return { name: className, type, path: DEFAULT_SCRIPT_PATH, description: '' };
  }

  private static block(mask: string): { start: number; end: number } | null {
    const found = BLOCK.exec(mask);
    if (!found) return null;
    const start = found.index + found[0].length;
    const end = ScriptSourceMask.closingBrace(mask, start);
    return end < 0 ? null : { start, end };
  }

  private static classBefore(mask: string, position: number): string {
    const names = [...mask.slice(0, position).matchAll(/\bclass\s+([A-Za-z_$][\w$]*)/g)];
    return names.at(-1)?.[1] ?? '';
  }

  /** Adds to the engine's import the names it does not have. */
  private static withImports(source: string, names: string[]): string {
    const found = ENGINE_IMPORT.exec(source);
    if (!found) return `import { ${names.join(', ')} } from "omega-game-engine";\n${source}`;
    const imported = found[1].split(',').map((name) => name.trim()).filter(Boolean);
    const missing = names.filter((name) => !imported.some((i) => i.replace(/^type\s+/, '') === name));
    if (!missing.length) return source;
    const at = found.index + found[0].indexOf('{') + 1;
    return `${source.slice(0, at)} ${missing.join(', ')},${source.slice(at)}`;
  }
}
