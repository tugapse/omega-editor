import { AppUrl } from 'src/app/app-url';
import { ImportableName, isOffered, sortText, sourceOf } from './importable-name';

/** What a name is, and the changes that import it. */
interface ImportDetails {
  signature: string;
  documentation: string;
  changes: { span: { start: number; length: number }; newText: string }[];
}

/** The TypeScript worker with what auto-import-worker.js adds to it. */
interface AutoImportWorker {
  importableNames(file: string, offset: number): Promise<ImportableName[]>;
  importOf(file: string, offset: number, entry: ImportableName, format: object): Promise<ImportDetails | null>;
}

/** Where Monaco's TypeScript worker loads auto-import-worker.js from. */
export function autoImportWorkerUrl(): string {
  return new URL(AppUrl.to('assets/code-editor/auto-import-worker.js'), document.baseURI).href;
}

/** Offers, as a script is written, names it has not imported yet; choosing one imports it. */
export function registerAutoImport(monaco: any): void {
  monaco.languages.registerCompletionItemProvider('typescript', {
    provideCompletionItems: async (model: any, position: any) => {
      const word = model.getWordUntilPosition(position);
      if (!word.word) return { suggestions: [] };
      const offset = model.getOffsetAt(position);
      const names = await workerFor(monaco, model).then((w) => w.importableNames(model.uri.toString(), offset)).catch(() => []);
      if (model.isDisposed()) return { suggestions: [] };
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
      return {
        // TypeScript only gives the names like the word so far: ask again as it grows.
        incomplete: true,
        suggestions: names.filter(isOffered).map((entry) => ({
          label: { label: entry.name, description: sourceOf(entry) },
          kind: kindOf(monaco, entry.kind),
          insertText: entry.name,
          sortText: sortText(entry),
          range,
          // For resolveCompletionItem.
          model, offset, entry,
        })),
      };
    },
    resolveCompletionItem: async (item: any) => {
      const { model, offset, entry } = item;
      if (model.isDisposed()) return item;
      const { tabSize, insertSpaces } = model.getOptions();
      const format = { indentSize: tabSize, tabSize, convertTabsToSpaces: insertSpaces, newLineCharacter: model.getEOL() };
      const found = await workerFor(monaco, model).then((w) => w.importOf(model.uri.toString(), offset, entry, format)).catch(() => null);
      if (!found || model.isDisposed()) return item;
      return {
        ...item,
        detail: found.signature,
        documentation: { value: found.documentation },
        additionalTextEdits: found.changes.map(({ span, newText }) => {
          const start = model.getPositionAt(span.start), end = model.getPositionAt(span.start + span.length);
          return { text: newText, range: { startLineNumber: start.lineNumber, startColumn: start.column, endLineNumber: end.lineNumber, endColumn: end.column } };
        }),
      };
    },
  });
}

async function workerFor(monaco: any, model: any): Promise<AutoImportWorker> {
  const worker = await monaco.languages.typescript.getTypeScriptWorker();
  return worker(model.uri);
}

function kindOf(monaco: any, kind: string): number {
  const kinds = monaco.languages.CompletionItemKind;
  const known: Record<string, number> = { class: kinds.Class, function: kinds.Function, interface: kinds.Interface, type: kinds.Interface, enum: kinds.Enum };
  return known[kind] ?? kinds.Variable;
}
