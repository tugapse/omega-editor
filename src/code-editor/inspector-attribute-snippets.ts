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
];

/** Where to put an import, and what to write there. */
export interface ImportEdit {
  /** 1-based line; the edit replaces that whole line when `replace`, else goes before it. */
  line: number;
  replace: boolean;
  text: string;
}

/**
 * The edit that makes `name` imported from the engine, or null when it already is.
 * An existing one-line named import of the engine gets the name added; otherwise a new
 * import goes after the last import (or at the top).
 */
export function engineImportEdit(source: string, name: string): ImportEdit | null {
  const lines = source.split('\n');
  const named = new RegExp(`^\\s*import\\s*\\{([^}]*)\\}\\s*from\\s*['"]${ENGINE_MODULE}['"]\\s*;?\\s*$`);
  let lastImport = 0;
  for (let i = 0; i < lines.length; i++) {
    const match = named.exec(lines[i]);
    if (match) {
      const names = match[1].split(',').map((n) => n.trim()).filter(Boolean);
      if (names.some((n) => n === name || n.endsWith(` as ${name}`))) return null;
      return { line: i + 1, replace: true, text: `import { ${[...names, name].join(', ')} } from '${ENGINE_MODULE}';` };
    }
    if (/^\s*import\b/.test(lines[i])) lastImport = i + 1;
  }
  return { line: lastImport + 1, replace: false, text: `import { ${name} } from '${ENGINE_MODULE}';` };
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
            label: `@${snippet.name}`,
            filterText: snippet.name,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: snippet.insert,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: tr('label.inspector_attribute'),
            documentation: tr(snippet.info),
            sortText: `0${String(index).padStart(2, '0')}`,
            range,
            additionalTextEdits: edit
              ? [{
                  range: edit.replace
                    ? { startLineNumber: edit.line, startColumn: 1, endLineNumber: edit.line, endColumn: model.getLineMaxColumn(edit.line) }
                    : { startLineNumber: edit.line, startColumn: 1, endLineNumber: edit.line, endColumn: 1 },
                  text: edit.replace ? edit.text : `${edit.text}\n`,
                }]
              : [],
          };
        }),
      };
    },
  });
}
