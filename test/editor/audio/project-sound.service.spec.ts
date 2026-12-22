import { TestBed } from '@angular/core/testing';
import { DependencyManager, LowPassFilter } from 'omega-game-engine';
import { from, of, throwError } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { testProviders } from '../../testing/test-providers';
import { EditorStateService } from '@editor/core/editor-state.service';
import { ProjectSoundService } from 'src/editor/audio/project-sound.service';
import { ToastService } from '@editor/shell/toast/toastr.service';

describe('ProjectSoundService', () => {
  beforeAll(() => new DependencyManager().registerDependencies());

  let written: { text: string; dir: string }[];
  let api: { listAssets: jasmine.Spy; getTextAssetContent: jasmine.Spy; uploadAsset: jasmine.Spy };

  const make = async (text: string | null) => {
    written = [];
    api = {
      listAssets: jasmine.createSpy().and.returnValue(of({ assets: text === null ? [] : [{ id: 's', virtualPath: 'Build/sound.json' }] })),
      getTextAssetContent: jasmine.createSpy().and.returnValue(of(text)),
      uploadAsset: jasmine.createSpy().and.callFake((_p: string, file: File, dir: string) => {
        written.push({ text: '', dir });
        const entry = written.at(-1)!;
        return from(file.text().then((t) => (entry.text = t)));
      }),
    };
    TestBed.configureTestingModule({ providers: [...testProviders, { provide: AssetService, useValue: api }] });
    TestBed.inject(EditorStateService).setActiveProject({ id: 'p1' } as never);
    const service = TestBed.inject(ProjectSoundService);
    await service.whenReady();
    return service;
  };

  it('a project without the file has the defaults', async () => {
    const sound = await make(null);
    expect(sound.ready()).toBeTrue();
    expect(sound.settings().maxVoices).toBe(32);
    expect(sound.presets()).toEqual([]);
  });

  it('writes volumes and presets together, and gives new filters each time', async () => {
    const sound = await make('{"music":0.4,"presets":[{"name":"Old","filters":[]},{"bad":1}]}');
    expect(sound.presets().map((p) => p.name)).toEqual(['Old']);
    const filter = new LowPassFilter();
    filter.frequency = 321;
    sound.set('sfx', 5);
    await sound.savePreset('Muffled', [filter]);
    const saved = JSON.parse(written.at(-1)!.text);
    expect(written.at(-1)!.dir).toBe('Build/');
    expect([saved.music, saved.sfx, saved.presets.length]).toEqual([0.4, 2, 2]);
    const [a, b] = [sound.filtersOf('Muffled')[0], sound.filtersOf('Muffled')[0]] as LowPassFilter[];
    expect(a.frequency).toBe(321);
    expect(a).not.toBe(b);
    expect(a.uuid).not.toBe(b.uuid);
    await sound.savePreset('Muffled', []);
    expect(sound.presets().length).toBe(2);
    await sound.removePreset('Muffled');
    expect(sound.presets().map((p) => p.name)).toEqual(['Old']);
  });

  it('does not write over a file it could not read, and tries again', async () => {
    spyOn(console, 'error');
    const sound = await make('{"music":0.4}');
    api.listAssets.and.returnValue(throwError(() => new Error('offline')));
    TestBed.inject(EditorStateService).setActiveProject({ id: 'p2' } as never);
    await sound.whenReady();
    expect(sound.ready()).toBeFalse();
    sound.set('music', 1);
    await sound.save();
    expect(written).toEqual([]);
    api.listAssets.and.returnValue(of({ assets: [] }));
    await sound.whenReady();
    expect(sound.ready()).toBeTrue();
  });

  it('says when it could not be saved', async () => {
    spyOn(console, 'error');
    const sound = await make(null);
    const toast = spyOn(TestBed.inject(ToastService), 'show');
    api.uploadAsset.and.returnValue(throwError(() => new Error('full')));
    await sound.save();
    expect(toast).toHaveBeenCalled();
  });
});
