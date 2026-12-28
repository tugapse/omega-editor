import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AssetService } from 'src/app/api/services/asset.service';
import { LoadingScreenService } from 'src/editor/project/loading-screen/loading-screen.service';
import { ProjectSettingsService } from 'src/editor/project/project-settings.service';
import { ProjectLoadingSection } from 'src/editor/project/project-settings-window/loading-section/loading-section';
import { SettingsProject } from 'src/editor/project/settings-project.service';
import { ProjectSettingsData } from 'src/runtime/project-settings';
import { testProviders } from '../../testing/test-providers';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const file = (n: number, name: string) => ({ id: id(n), virtualPath: `/Scenes/${name}.scene`, filename: `${name}.scene`, assetType: 'scene' });

describe('Project settings ▸ Loading screen', () => {
  let project: ProjectSettingsService;
  let root: HTMLElement;
  let files: ReturnType<typeof file>[];
  let settle: () => Promise<void>;

  beforeEach(async () => {
    files = [file(1, 'Menu'), file(2, 'Level')];
    const make = async () => { files.push(file(3, 'Loading')); return `asset://${id(3)}`; };
    TestBed.configureTestingModule({
      providers: [
        ...testProviders,
        { provide: AssetService, useValue: { listAssets: () => of({ assets: files }), uploadAsset: () => of({}) } },
        { provide: LoadingScreenService, useValue: { create: make } },
      ],
    });
    project = TestBed.inject(ProjectSettingsService);
    TestBed.inject(SettingsProject).show('p');
    const fixture = TestBed.createComponent(ProjectLoadingSection);
    root = fixture.nativeElement;
    settle = async () => {
      for (let i = 0; i < 3; i++) {
        fixture.detectChanges();
        await new Promise((r) => setTimeout(r));
      }
      fixture.detectChanges();
    };
    await settle();
    expect(project.ready()).toBeTrue();
  });

  afterEach(() => ProjectSettingsData.apply(ProjectSettingsData.defaults()));

  const boxes = () => [...root.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];

  it('makes one, takes it, and asks which scenes it is shown for', async () => {
    expect(boxes().length).toBe(0);
    root.querySelector('button')!.click();
    await settle();
    expect(project.settings().loading).toEqual({ scene: `asset://${id(3)}`, without: [] });
    expect(root.querySelector('button')).toBeNull();
    expect(boxes().map((b) => [b.closest('label')!.textContent!.trim(), b.checked])).toEqual([['Level', true], ['Menu', true]]);
    boxes()[1].click();
    await settle();
    expect(project.settings().loading.without).toEqual([`asset://${id(1)}`]);
    boxes()[1].click();
    expect(project.settings().loading.without).toEqual([]);
  });

  it('takes any scene, or none, and says when the one chosen is gone', async () => {
    const select = root.querySelector('select')!;
    select.value = id(2);
    select.dispatchEvent(new Event('change'));
    await settle();
    expect(project.settings().loading.scene).toBe(`asset://${id(2)}`);
    project.change({ loading: { scene: `asset://${id(9)}`, without: [] } });
    await settle();
    expect(select.selectedOptions[0].textContent).toBe('No longer in the project');
    expect(root.querySelector('button')).not.toBeNull();
  });
});
