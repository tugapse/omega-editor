import { TestBed } from '@angular/core/testing';
import { EditorStateService } from '@editor/core/editor-state.service';
import { AssetCodeService, ScriptFile } from 'src/code-editor/asset-code.service';
import { BrowserCompilerService, BundleResult } from 'src/code-editor/browser-compiler.service';
import { ScriptBuildService } from 'src/code-editor/script-build.service';

describe('ScriptBuildService', () => {
  let scripts: ScriptFile[];
  let result: BundleResult;
  let published: string[];
  let builds: number;
  let service: ScriptBuildService;

  beforeEach(() => {
    scripts = [{ path: 'main.ts', assetId: 'a', content: '' }];
    result = { code: 'compiled', errors: [], warnings: [] };
    published = [];
    builds = 0;
    TestBed.configureTestingModule({
      providers: [
        { provide: AssetCodeService, useValue: { readScripts: async () => scripts, publishBundle: async (_: string, code: string) => published.push(code) } },
        { provide: BrowserCompilerService, useValue: { bundle: async () => result } },
        { provide: EditorStateService, useValue: { activeProject: () => ({ id: 'p' }), scriptBuilds: { update: () => builds++ } } },
      ],
    });
    service = TestBed.inject(ScriptBuildService);
  });

  it('has the editor load what it compiled, unless the editor is already about to', async () => {
    expect(await service.buildMissing('p')).toBeTrue();
    expect([published.length, builds]).toEqual([1, 0]);
    expect(await service.build('p')).toBeNull();
    expect([published.length, builds]).toEqual([2, 1]);
  });

  it('publishes nothing for a project without scripts', async () => {
    scripts = [];
    expect(await service.buildMissing('p')).toBeFalse();
    expect(published).toEqual([]);
  });

  it('publishes nothing when the scripts do not compile', async () => {
    result = { code: null, errors: [{ path: 'main.ts', line: 3, column: 1, text: 'bad' }], warnings: [] };
    const error = spyOn(console, 'error');
    expect(await service.buildMissing('p')).toBeFalse();
    expect(published).toEqual([]);
    expect(error.calls.mostRecent().args[0]).toContain('Scripts/main.ts, line 3: bad');
  });
});
