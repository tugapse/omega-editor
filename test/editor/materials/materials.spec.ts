import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LitMaterial } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from '@editor/assets/explorer/assets-explorer.service';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { MaterialFilesService } from 'src/editor/materials/material-files.service';

describe('material files', () => {
  let files: MaterialFilesService;
  let written: { id: string; text: string }[];

  beforeEach(() => {
    written = [];
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AssetService,
          useValue: {
            updateRawAssetContent: (_p: string, id: string, body: { text: string }) => { written.push({ id, text: body.text }); return of({}); },
          },
        },
        { provide: AssetsExplorerService, useValue: { namesIn: () => [], refresh: async () => {} } },
      ],
    });
    files = TestBed.inject(MaterialFilesService);
  });

  it('are a kind of their own', () => {
    expect(AssetKinds.ofExtension('mat').type).toBe('material');
    expect(AssetKinds.ofType('material').folder).toBe('Materials');
  });

  it('know when a shared material changed since it was read', async () => {
    const m = new LitMaterial();
    m.assetUri = 'asset://abc';
    files.remember(m);
    expect(files.changed(m)).toBeFalse();
    m.roughness = 0.9;
    expect(files.changed(m)).toBeTrue();
    await files.save('p', m);
    expect(written[0].id).toBe('abc');
    expect(JSON.parse(written[0].text).assetUri).toBeUndefined();
    expect(files.changed(m)).toBeFalse();
  });

  it('never call a material of its own changed', () => {
    expect(files.changed(new LitMaterial())).toBeFalse();
  });
});
