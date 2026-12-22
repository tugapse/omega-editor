import { TestBed } from '@angular/core/testing';
import { EngineQuality, QualityProfiles } from 'omega-game-engine';
import { from, of, throwError } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { EditorStateService } from '@editor/core/editor-state.service';
import { GameAssets } from 'src/game-build/game-assets';
import { GameQuality } from 'src/runtime/game-quality';
import { testProviders } from '../../testing/test-providers';
import { AssetKinds } from 'src/editor/assets/explorer/asset-kinds';
import { ProjectQualityService } from 'src/editor/quality/project-quality.service';
import { QualityDocument } from 'src/editor/quality/quality-document';
import { QualityProfileEdits } from 'src/editor/quality/quality-profile-edits';
import { ViewQuality } from 'src/editor/quality/view-quality';

const SET = QualityDocument.defaults();

describe('quality profiles', () => {
  describe('the file', () => {
    it('is written and read back the same, with the engine presets in a new one', () => {
      expect(QualityDocument.read(QualityDocument.write(SET))).toEqual(SET);
      expect(SET.profiles.map((p) => p.name)).toEqual(['Low', 'Medium', 'High', 'Ultra']);
      expect([SET.desktop, SET.mobile]).toEqual(['High', 'Low']);
      expect(() => QualityDocument.read('{"format":"other","data":{}}')).toThrowError();
    });

    it('is a kind of its own, left out of the game: the first by path is used', () => {
      expect(AssetKinds.ofExtension('quality').open).toBe('quality');
      expect(GameAssets.isEditorOnly({ virtualPath: 'Settings/Quality.quality' })).toBeTrue();
      const files = [{ virtualPath: 'b.quality' }, { virtualPath: 'a.json' }, { virtualPath: 'A/x.QUALITY' }];
      expect(QualityDocument.find(files)?.virtualPath).toBe('A/x.QUALITY');
      expect(QualityDocument.find([])).toBeUndefined();
    });
  });

  it('edits follow the names the game starts with', () => {
    const added = QualityProfileEdits.add(SET, 'Low', { renderScale: 0.3 });
    expect(added.name).toBe('Low 2');
    const renamed = QualityProfileEdits.rename(SET, 'Low', ' Phone ')!;
    expect([renamed.mobile, renamed.profiles[0].name]).toEqual(['Phone', 'Phone']);
    expect(QualityProfileEdits.rename(SET, 'Low', 'High')).toBeNull();
    expect(QualityProfileEdits.rename(SET, 'Low', ' ')).toBeNull();
    expect(QualityProfileEdits.remove(SET, 'High').desktop).toBeNull();
    expect(QualityProfileEdits.change(SET, 'High', { shadows: false, triplanar: undefined }).profiles[2].overrides).toEqual({ shadows: false });
  });

  it('the view: the edited profile, then the game, then the preview', () => {
    ViewQuality.setPreview({ renderScale: 0.9 });
    GameQuality.start({ profiles: [{ name: 'A', overrides: { renderScale: 0.5 } }], desktop: 'A', mobile: 'A' }, null as never);
    expect(QualityProfiles.current).toBe('A');
    ViewQuality.setPreview({ renderScale: 0.8 }); // the settings are applied again while it plays
    expect(EngineQuality.host).toEqual({ renderScale: 0.5 });
    ViewQuality.edit({ renderScale: 0.3 });
    expect(EngineQuality.host).toEqual({ renderScale: 0.3 });
    ViewQuality.edit(null);
    expect(EngineQuality.host).toEqual({ renderScale: 0.5 });
    ViewQuality.endPlay();
    expect(EngineQuality.host).toEqual({ renderScale: 0.8 });
    expect(QualityProfiles.names).toEqual([]);
    ViewQuality.setPreview({});
  });

  describe('ProjectQualityService', () => {
    let written: { path: string; text: string; type: string }[];
    const make = async (text: string | null, fail = false) => {
      written = [];
      const api = {
        listAssets: () => of({ assets: text === null ? [] : [{ id: 'q', virtualPath: '/Mine/Q.quality' }] }),
        getTextAssetContent: () => (fail ? throwError(() => new Error('offline')) : of(text)),
        uploadAsset: (_p: string, file: File, dir: string, type: string) =>
          from(file.text().then((t) => written.push({ path: dir + file.name, text: t, type }))),
      };
      TestBed.configureTestingModule({ providers: [...testProviders, { provide: AssetService, useValue: api }] });
      TestBed.inject(EditorStateService).setActiveProject({ id: 'p1' } as never);
      const service = TestBed.inject(ProjectQualityService);
      await service.reload();
      return service;
    };

    it('creates the file only when asked', async () => {
      const q = await make(null);
      q.add('X', {});
      await q.flush();
      expect([q.ready(), q.path(), written.length]).toEqual([true, null, 0]);
      await q.create();
      expect(written.map((w) => [w.path, w.type])).toEqual([['Settings/Quality.quality', 'quality']]);
      expect(q.selected()?.name).toBe('High');
    });

    it('writes changes to the file they came from, once', async () => {
      const q = await make(QualityDocument.write(SET));
      expect(q.path()).toBe('Mine/Q.quality');
      q.select('Medium');
      q.change({ renderScale: 0.4 });
      expect(q.rename('High')).toBeFalse();
      expect(q.rename('Mid')).toBeTrue();
      q.startWith('mobile', 'Mid');
      await q.flush();
      expect(written.map((w) => w.path)).toEqual(['Mine/Q.quality']);
      const saved = QualityDocument.read(written[0].text);
      expect([saved.mobile, saved.profiles[1]]).toEqual(['Mid', { name: 'Mid', overrides: { renderScale: 0.4 } }]);
      q.remove();
      expect([q.set().profiles.length, q.set().mobile, q.selected()?.name]).toEqual([3, null, 'Low']);
      await q.flush();
    });

    it('never writes over a file it could not read', async () => {
      const q = await make('{}', true);
      expect(q.ready()).toBeFalse();
      await q.create();
      q.add('X', {});
      await q.flush();
      expect(written.length).toBe(0);
    });
  });
});
