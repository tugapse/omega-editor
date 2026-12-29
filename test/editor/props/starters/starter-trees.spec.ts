import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PropBinFile } from 'omega-game-engine';
import { AssetService } from 'src/app/api/services/asset.service';
import { AssetsExplorerService } from 'src/editor/assets/explorer/assets-explorer.service';
import { STARTER_TREES, StarterTrees } from 'src/editor/props/starters/starter-trees';
import { StarterTreesService } from 'src/editor/props/starters/starter-trees.service';
import { PropLibrary } from 'src/editor/terrain/inspector/prop-library/prop-library.utils';
import { testProviders } from '../../../testing/test-providers';

describe('StarterTrees', () => {
  const entry = (asset: string) => StarterTrees.entry(STARTER_TREES[1], asset);

  it('take the place of the simple trees and leave those of the project', () => {
    const library = StarterTrees.into([entry('builtin:pine'), entry('asset://mine')], [entry('asset://a'), entry('asset://mine')], 8);
    expect(library.map((e) => e.asset)).toEqual(['asset://mine', 'asset://a']);
  });

  it('the simple trees are offered only to an entry that has one', () => {
    const mine = [{ asset: 'asset://a', label: 'A' }];
    expect(PropLibrary.choices('tree', mine, 'asset://a', 'gone')).toEqual(mine);
    expect(PropLibrary.choices('tree', mine, 'builtin:pine', 'gone').map((c) => c.asset)).toEqual(['builtin:pine', 'asset://a']);
  });

  it('makes only those the project does not have, baked', async () => {
    const sent: { file: File; path?: string }[] = [];
    const have = [{ id: 'c1', virtualPath: 'Props/Trees/Conifer.prop' }, { id: 'c2', virtualPath: 'Props/Trees/Conifer.prop.bin' }, { id: 'b1', virtualPath: 'Props/Trees/Birch.prop' }, { id: 'b2', virtualPath: 'Props/Trees/Birch.prop.bin' }];
    const api = {
      listAssets: () => of({ assets: have }), updateRawAssetContent: () => of({}),
      uploadAsset: (_: string, file: File, folder?: string) => { sent.push({ file, path: `${folder}${file.name}` }); return of({ id: `n${sent.length}`, virtualPath: `${folder}${file.name}` }); },
    };
    TestBed.configureTestingModule({ providers: [...testProviders, { provide: AssetService, useValue: api }] });
    const explorer = TestBed.inject(AssetsExplorerService);
    explorer.projectId.set('p');
    spyOn(explorer, 'refresh').and.resolveTo();
    const entries = await TestBed.inject(StarterTreesService).entries();
    expect(entries?.map((e) => e.asset)).toEqual(['asset://n2', 'asset://c2', 'asset://b2']);
    expect(sent.map((s) => s.path)).toEqual(['Props/Trees/Broadleaf.prop', 'Props/Trees/Broadleaf.prop.bin']);
    const { header } = PropBinFile.read(new Uint8Array(await sent[1].file.arrayBuffer()));
    expect([header.category, header.levels, !!header.textures.albedo]).toEqual(['tree', 3, true]);
  });
});
