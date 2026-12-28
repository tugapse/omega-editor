/**
 * What the code editor asks of TypeScript that Monaco's worker does not offer: the names a script
 * could import. Monaco loads this file inside its TypeScript worker (`customWorkerPath`); the other
 * side is src/code-editor/auto-import/auto-import-provider.ts.
 */
self.customTSWorkerFactory = (TypeScriptWorker) =>
  class extends TypeScriptWorker {
    /**
     * The names that can be imported to finish the word at a position.
     * @returns {Promise<{ name: string, kind: string, kindModifiers?: string, source: string, data: object }[]>}
     */
    async importableNames(fileName, position) {
      const found = this._languageService.getCompletionsAtPosition(fileName, position, { includeCompletionsForModuleExports: true });
      return (found?.entries ?? [])
        .filter((e) => e.hasAction && e.source && e.data)
        .map((e) => ({ name: e.name, kind: e.kind, kindModifiers: e.kindModifiers, source: e.source, data: e.data }));
    }

    /** What a name is, and the changes to the script that import it. */
    async importOf(fileName, position, entry, format) {
      const details = this._languageService.getCompletionEntryDetails(fileName, position, entry.name, format, entry.source, {}, entry.data);
      if (!details) return null;
      const text = (parts) => (parts ?? []).map((p) => p.text).join('');
      return {
        signature: text(details.displayParts),
        documentation: text(details.documentation),
        changes: (details.codeActions ?? []).flatMap((a) => a.changes).filter((c) => c.fileName === fileName).flatMap((c) => c.textChanges),
      };
    }
  };
