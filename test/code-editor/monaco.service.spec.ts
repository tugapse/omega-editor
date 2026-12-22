import { TestBed } from '@angular/core/testing';
import { MonacoService } from 'src/code-editor/monaco.service';

/** Just enough of Monaco for the model and diagnostics calls. */
function fakeMonaco() {
  const models = new Map<string, { dispose: () => void }>();
  const options = { noSemanticValidation: false };
  const fake = {
    setOptions: 0,
    Uri: { parse: (s: string) => ({ key: s }) },
    editor: {
      getModel: (uri: { key: string }) => models.get(uri.key) ?? null,
      createModel: (_c: string, _l: string, uri: { key: string }) => {
        const model = { dispose: () => models.delete(uri.key) };
        models.set(uri.key, model);
        return model;
      },
    },
    languages: {
      typescript: {
        typescriptDefaults: {
          eager: false,
          setEagerModelSync: (on: boolean) => (fake.languages.typescript.typescriptDefaults.eager = on),
          getDiagnosticsOptions: () => options,
          setDiagnosticsOptions: (o: unknown) => {
            expect(o).toBe(options);
            fake.setOptions++;
          },
        },
      },
    },
  };
  return fake;
}

describe('MonacoService script revalidation', () => {
  let service: MonacoService;
  let monaco: ReturnType<typeof fakeMonaco>;

  beforeEach(() => {
    monaco = fakeMonaco();
    (window as any).monaco = monaco;
    service = TestBed.inject(MonacoService);
  });

  afterEach(() => delete (window as any).monaco);

  it('checks every script again once after a batch of new scripts', async () => {
    service.createOrGetModel('Scripts/main.ts', '', 'typescript');
    service.createOrGetModel('Scripts/a.ts', '', 'typescript');
    expect(monaco.setOptions).toBe(0);
    await Promise.resolve();
    expect(monaco.setOptions).toBe(1);
    expect(monaco.languages.typescript.typescriptDefaults.eager).toBeTrue();
  });

  it('does not check again for a model that already exists or a shader', async () => {
    service.createOrGetModel('Scripts/main.ts', '', 'typescript');
    await Promise.resolve();
    service.createOrGetModel('Scripts/main.ts', '', 'typescript');
    service.createOrGetModel('Shaders/x.frag', '', 'frag');
    await Promise.resolve();
    expect(monaco.setOptions).toBe(1);
  });

  it('checks again when a script goes', async () => {
    service.createOrGetModel('Scripts/a.ts', '', 'typescript');
    await Promise.resolve();
    service.disposeModel('Scripts/a.ts');
    service.disposeModel('Scripts/missing.ts');
    await Promise.resolve();
    expect(monaco.setOptions).toBe(2);
  });
});
