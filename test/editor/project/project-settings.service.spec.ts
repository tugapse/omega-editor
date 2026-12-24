import { TestBed } from '@angular/core/testing';
import { EditorStateService } from '@editor/core/editor-state.service';
import { ProjectSettingsStore } from 'src/editor/project/project-settings-store';
import { ProjectSettingsService } from 'src/editor/project/project-settings.service';
import { SettingsProject } from 'src/editor/project/settings-project.service';
import { ProjectSettings, ProjectSettingsData } from 'src/runtime/project-settings';
import { testProviders } from '../../testing/test-providers';

describe('ProjectSettingsService', () => {
  const written: [string, ProjectSettings, string | undefined][] = [];
  let broken: boolean;
  let service: ProjectSettingsService;

  const settle = async () => {
    TestBed.tick();
    await new Promise((r) => setTimeout(r));
  };

  beforeEach(async () => {
    written.length = 0;
    broken = false;
    const store = {
      read: async (id: string) => {
        if (broken) throw new Error('offline');
        return { settings: ProjectSettingsData.defaults(id === 'flat' ? '2d' : '3d'), path: `Settings/${id}.project` };
      },
      write: async (...args: [string, ProjectSettings, string | undefined]) => void written.push(args),
    };
    TestBed.configureTestingModule({ providers: [...testProviders, { provide: ProjectSettingsStore, useValue: store }] });
    service = TestBed.inject(ProjectSettingsService);
    TestBed.inject(EditorStateService).activeProject.set({ id: 'open' } as never);
    await settle();
  });

  afterEach(() => ProjectSettingsData.apply(ProjectSettingsData.defaults()));

  it('shows another project from the home page, then the open one again', async () => {
    const shown = TestBed.inject(SettingsProject);
    expect([service.ready(), service.is2D()]).toEqual([true, false]);
    shown.show('flat');
    await settle();
    expect(service.is2D()).toBe(true);

    service.change({ pixelArt: true });
    shown.show(null);
    await settle();
    expect(written.map(([id, s, path]) => [id, s.pixelArt, path])).toEqual([['flat', true, 'Settings/flat.project']]);
    expect([service.is2D(), service.settings().pixelArt]).toEqual([false, false]);
  });

  it('writes nothing over a file that could not be read', async () => {
    spyOn(console, 'error');
    broken = true;
    await service.reload();
    expect([service.ready(), service.failed()]).toEqual([false, true]);
    service.change({ dimension: '2d' });
    await service.flush();
    expect(written).toEqual([]);

    broken = false;
    await service.reload();
    expect([service.ready(), service.failed()]).toEqual([true, false]);
  });
});
