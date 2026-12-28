import { registerAutoImport } from 'src/code-editor/auto-import/auto-import-provider';
import { ImportableName, isOffered, sortText } from 'src/code-editor/auto-import/importable-name';

const ENGINE = 'omega-game-engine';
const named = (name: string, source = ENGINE, kind = 'class', kindModifiers = 'export'): ImportableName => ({ name, kind, kindModifiers, source, data: { moduleSpecifier: source } });

describe('names to import', () => {
  it('leaves out decorators, private and deprecated names', () => {
    const names = [named('Animator'), named('range', ENGINE, 'function'), named('_inner'), named('Old', ENGINE, 'class', 'export,deprecated')];
    expect(names.filter(isOffered).map((n) => n.name)).toEqual(['Animator']);
  });

  it("puts the project's scripts first, then classes, after what the script already has", () => {
    const names = [named('AnimationEvent', ENGINE, 'interface'), named('Animator'), named('Zebra', './Zebra')];
    const sorted = names.map(sortText).sort();
    expect(sorted).toEqual(['160Zebra', '161Animator', '162AnimationEvent']);
    expect(sorted.every((s) => s > '15')).toBeTrue();
  });
});

describe('auto-import', () => {
  /** The provider, over a one-line model and a worker that knows these names. */
  function setUp(source: string, worker: object) {
    let provider: any;
    const model = {
      uri: { toString: () => 'file:///Scripts/Door.ts' }, isDisposed: () => false, getOptions: () => ({ tabSize: 4, insertSpaces: true }), getEOL: () => '\n',
      getOffsetAt: (p: any) => p.column - 1, getPositionAt: (offset: number) => ({ lineNumber: 1, column: offset + 1 }),
      getWordUntilPosition: (p: any) => {
        const word = /\w*$/.exec(source.slice(0, p.column - 1))![0];
        return { word, startColumn: p.column - word.length, endColumn: p.column };
      },
    };
    registerAutoImport({ languages: {
      CompletionItemKind: { Class: 5, Variable: 4 }, registerCompletionItemProvider: (_: string, p: any) => (provider = p),
      typescript: { getTypeScriptWorker: async () => async () => worker },
    } });
    return { provider, model, at: { lineNumber: 1, column: source.length + 1 } };
  }

  it('offers a name with where it is from, and imports it when chosen', async () => {
    const importOf = jasmine.createSpy().and.resolveTo({ signature: 'class Animator', documentation: 'Plays clips.', changes: [{ span: { start: 9, length: 0 }, newText: 'Animator, ' }] });
    const { provider, model, at } = setUp('a = Anim', { importableNames: async () => [named('Animator')], importOf });
    const list = await provider.provideCompletionItems(model, at);
    expect(list.incomplete).toBeTrue();
    expect(list.suggestions[0]).toEqual(jasmine.objectContaining({ label: { label: 'Animator', description: ENGINE }, insertText: 'Animator', range: { startLineNumber: 1, endLineNumber: 1, startColumn: 5, endColumn: 9 } }));
    const chosen = await provider.resolveCompletionItem(list.suggestions[0]);
    expect(chosen.additionalTextEdits).toEqual([{ text: 'Animator, ', range: { startLineNumber: 1, startColumn: 10, endLineNumber: 1, endColumn: 10 } }]);
    expect(importOf.calls.mostRecent().args[1]).toBe(8);
  });

  it('offers nothing before a word starts, or when the worker cannot answer', async () => {
    const worker = { importableNames: jasmine.createSpy().and.rejectWith(new Error('stopped')) };
    const empty = setUp('a = ', worker);
    expect((await empty.provider.provideCompletionItems(empty.model, empty.at)).suggestions).toEqual([]);
    expect(worker.importableNames).not.toHaveBeenCalled();
    const failing = setUp('a = An', worker);
    expect((await failing.provider.provideCompletionItems(failing.model, failing.at)).suggestions).toEqual([]);
  });
});
