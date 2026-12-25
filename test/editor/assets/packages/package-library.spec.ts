import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { AssetTree } from '@editor/assets/explorer/asset-tree';
import { PackageLibraryService } from '@editor/assets/packages/package-library.service';
import { ProjectSyncService } from '@editor/core/project-sync.service';
import { PackageInstallResponse, PackageResponse } from 'src/app/api/models/package.models';
import { AssetService } from 'src/app/api/services/asset.service';
import { PackageService } from 'src/app/api/services/package.service';

const item = (id: string, name: string, version: number): PackageResponse => ({
  id, name, version, description: null, sourceProjectId: null, fileCount: 1, types: { image: 1 }, sizeBytes: 1, thumbnailAt: null, createdAt: '', updatedAt: '',
});
const install = (packageId: string, version: number, folder: string): PackageInstallResponse => ({ packageId, version, folder, installedAt: '' });
const file = (path: string) => AssetTree.toFile({ id: path, filename: path.split('/').pop()!, virtualPath: path, assetType: 'image' });

describe('PackageLibraryService', () => {
  const files = [file('Packages/Oak/oak.png'), file('Scripts/Packages/Oak/Oak.ts'), file('Textures/a.png')];
  let api: jasmine.SpyObj<PackageService>;
  let explorer: { projectId: ReturnType<typeof signal<string | null>>; navigate: jasmine.Spy; refresh: jasmine.Spy; buildScripts: jasmine.Spy };
  let library: PackageLibraryService;

  beforeEach(async () => {
    api = jasmine.createSpyObj<PackageService>('PackageService', ['list', 'installed', 'create', 'publish', 'install']);
    api.list.and.returnValue(of([item('oak', 'Oak', 2), item('pine', 'Pine', 1), item('ash', 'Ash', 1)]));
    api.installed.and.returnValue(of([install('oak', 1, 'Oak'), install('pine', 1, 'Pine')]));
    explorer = { projectId: signal<string | null>('p'), navigate: jasmine.createSpy(), refresh: jasmine.createSpy().and.resolveTo(), buildScripts: jasmine.createSpy().and.resolveTo(true) };
    TestBed.configureTestingModule({
      providers: [
        { provide: PackageService, useValue: api },
        { provide: AssetService, useValue: { getTextAssetContent: () => of('') } },
        { provide: AssetsExplorerService, useValue: { ...explorer, files: signal(files), folderPaths: signal(new Set(['Packages', 'Packages/Oak', 'Scripts/Packages/Oak'])) } },
        { provide: ProjectSyncService, useValue: { own: (write: () => Promise<unknown>) => write() } },
      ],
    });
    library = TestBed.inject(PackageLibraryService);
    TestBed.tick();
    await library.refresh();
  });

  it('knows which packages the project has, and which have a newer version', () => {
    expect(library.packages().map((p) => library.state(p))).toEqual(['outdated', 'current', 'absent']);
  });

  it('saves the next version of the package with that name, or a new one', async () => {
    api.publish.and.returnValue(of(item('oak', 'Oak', 3)));
    api.create.and.returnValue(of(item('elm', 'Elm', 1)));
    const chosen = [AssetTree.toFile({ id: 't', filename: 't.txt', virtualPath: 't.txt', assetType: 'text' })];
    await library.save(' oak ', 'd', chosen);
    expect(api.publish).toHaveBeenCalledOnceWith('oak', { projectId: 'p', assetIds: ['t'], description: 'd' });
    await library.save(' Elm ', '', chosen);
    expect(api.create).toHaveBeenCalledOnceWith({ projectId: 'p', assetIds: ['t'], description: '', name: 'Elm' });
  });

  it("takes both folders of the project's copy of a package", async () => {
    const chosen = [{ kind: 'folder' as const, name: 'Oak', path: 'Packages/Oak' }];
    expect(library.installedAt(chosen)?.id).toBe('oak');
    expect((await library.contents(chosen)).files.map((f) => f.path)).toEqual(['Packages/Oak/oak.png', 'Scripts/Packages/Oak/Oak.ts']);
  });

  it('compiles the scripts of a package it added, and shows its folder', async () => {
    api.install.and.returnValue(of({ ...install('oak', 2, 'Oak'), added: 0, updated: 2, scripts: true }));
    await library.install(library.packages()[0]);
    expect(explorer.refresh).toHaveBeenCalled();
    expect(explorer.navigate).toHaveBeenCalledOnceWith('Packages/Oak');
    expect(explorer.buildScripts).toHaveBeenCalledTimes(1);
  });
});
