import { scoped } from '../i18n/i18n';

const tr = scoped('code_editor.inspector_attribute_snippets');

/** The module scripts import the engine from. */
const ENGINE_MODULE = 'omega-game-engine';

/** An inspector attribute as Monaco offers it after `@`. */
export interface InspectorAttributeSnippet {
  /** The engine's export. */
  name: string;
  /** Monaco snippet text, without the `@`. */
  insert: string;
  /** Catalog key of what it does. */
  info: string;
  /** How the list shows it, when not by its name alone. */
  shown?: string;
}

export const INSPECTOR_ATTRIBUTE_SNIPPETS: readonly InspectorAttributeSnippet[] = [
  { name: 'header', insert: "header('${1:Section}')", info: 'info.header' },
  { name: 'space', insert: 'space(${1:8})', info: 'info.space' },
  { name: 'label', insert: "label('${1:Label}')", info: 'info.label' },
  { name: 'tooltip', insert: "tooltip('${1:Tip}')", info: 'info.tooltip' },
  { name: 'description', insert: "description('${1:What it does.}')", info: 'info.description' },
  { name: 'hidden', insert: 'hidden', info: 'info.hidden' },
  { name: 'readOnly', insert: 'readOnly', info: 'info.read_only' },
  { name: 'range', insert: 'range(${1:0}, ${2:1}, ${3:0.01})', info: 'info.range' },
  { name: 'min', insert: 'min(${1:0})', info: 'info.min' },
  { name: 'max', insert: 'max(${1:10})', info: 'info.max' },
  { name: 'unit', insert: "unit('${1:m}')", info: 'info.unit' },
  { name: 'enumOf', insert: 'enumOf(${1:Kind})', info: 'info.enum_of' },
  { name: 'order', insert: 'order(${1:0})', info: 'info.order' },
  { name: 'entity', insert: 'entity', info: 'info.entity' },
  { name: 'entity', insert: 'entity(${1:Behaviour})', info: 'info.entity_with', shown: 'entity(…)' },
  { name: 'prefab', insert: 'prefab', info: 'info.prefab' },
];

/** Where to put an import, and what to write there. */
export interface ImportEdit {
  /** 1-based line the edit starts at. */
  line: number;
  /** How many whole lines it replaces; with 0 it goes before the line. */
  replaces: number;
  text: string;
}

/** An import from a module, on one line or on several. */
const IMPORT = /^[ \t]*import\b(?!\s*[(.])[^'"]*['"]([^'"]+)['"][ \t]*;?/gm;

/**
 * The edit that makes `name` imported from the engine, or null when it already is.
 * A named import of the engine gets the name added, keeping how it is written; otherwise a
 * new import goes after the last import (or at the top).
 */
export function engineImportEdit(source: string, name: string): ImportEdit | null {
  const lineAt = (index: number) => source.slice(0, index).split('\n').length;
  let after = 0;
  let edit: ImportEdit | null = null;
  for (const match of source.matchAll(IMPORT)) {
    const text = match[0], first = lineAt(match.index), last = lineAt(match.index + text.length);
    after = last;
    const names = match[1] === ENGINE_MODULE && !/^\s*import\s+type\b/.test(text) ? /\{([^}]*)\}/.exec(text)?.[1] : undefined;
    if (names === undefined) continue;
    if (names.split(',').some((n) => n.trim() === name || n.trim().endsWith(` as ${name}`))) return null;
    edit ??= { line: first, replaces: last - first + 1, text: text.replace(`{${names}}`, () => `{${withName(names, name)}}`) };
  }
  return edit ?? { line: after + 1, replaces: 0, text: `import { ${name} } from '${ENGINE_MODULE}';` };
}

/** The names between an import's braces with one more, on a line of its own when they are on several. */
function withName(names: string, name: string): string {
  const written = names.trimEnd().replace(/,$/, ''), end = names.slice(names.trimEnd().length);
  if (!written.trim()) return ` ${name} `;
  if (!names.includes('\n')) return `${written}, ${name}${end}`;
  const indent = /\n([ \t]*)\S[^\n]*$/.exec(written)?.[1] ?? '    ';
  return `${written},\n${indent}${name},${end}`;
}

/** Offers the inspector attributes, as snippets, where a decorator is being typed in a script. */
export function registerInspectorAttributeSnippets(monaco: any): void {
  monaco.languages.registerCompletionItemProvider('typescript', {
    triggerCharacters: ['@'],
    provideCompletionItems: (model: any, position: any) => {
      const before = model.getValueInRange({ startLineNumber: position.lineNumber, startColumn: 1, endLineNumber: position.lineNumber, endColumn: position.column });
      const typed = /@(\w*)$/.exec(before);
      // Only where a decorator starts: not in a comment's or a string's '@'.
      if (!typed || /\/\/|['"`]/.test(before.slice(0, typed.index))) return { suggestions: [] };
      const source = model.getValue();
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: position.column - typed[1].length, endColumn: position.column };
      return {
        suggestions: INSPECTOR_ATTRIBUTE_SNIPPETS.filter((s) => s.name.startsWith(typed[1])).map((snippet, index) => {
          const edit = engineImportEdit(source, snippet.name);
          return {
            label: `@${snippet.shown ?? snippet.name}`,
            filterText: snippet.name,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: snippet.insert,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: tr('label.inspector_attribute'),
            documentation: tr(snippet.info),
            sortText: `0${String(index).padStart(2, '0')}`,
            range,
            additionalTextEdits: edit ? [importTextEdit(model, edit)] : [],
          };
        }),
      };
    },
  });
}

/** An import edit as Monaco takes it. */
function importTextEdit(model: any, edit: ImportEdit): { range: object; text: string } {
  const last = edit.line + edit.replaces - 1;
  // A new import after the file's last line starts a line of its own.
  if (!edit.replaces && edit.line > model.getLineCount()) {
    const line = model.getLineCount(), column = model.getLineMaxColumn(line);
    return { range: { startLineNumber: line, startColumn: column, endLineNumber: line, endColumn: column }, text: `\n${edit.text}` };
  }
  return edit.replaces
    ? { range: { startLineNumber: edit.line, startColumn: 1, endLineNumber: last, endColumn: model.getLineMaxColumn(last) }, text: edit.text }
    : { range: { startLineNumber: edit.line, startColumn: 1, endLineNumber: edit.line, endColumn: 1 }, text: `${edit.text}\n` };
}
