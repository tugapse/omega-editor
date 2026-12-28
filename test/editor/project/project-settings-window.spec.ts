import { TestBed } from '@angular/core/testing';
import { ProjectSettingsService } from 'src/editor/project/project-settings.service';
import { ProjectSettingsWindow } from 'src/editor/project/project-settings-window/project-settings-window';
import { ProjectSettingsData } from 'src/runtime/project-settings';
import { testProviders } from '../../testing/test-providers';

describe('Project settings', () => {
  let project: ProjectSettingsService;
  let root: HTMLElement;
  let show: () => void;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    project = TestBed.inject(ProjectSettingsService);
    project.ready.set(true);
    const fixture = TestBed.createComponent(ProjectSettingsWindow);
    root = fixture.nativeElement;
    show = () => fixture.detectChanges();
    show();
  });

  afterEach(() => ProjectSettingsData.apply(ProjectSettingsData.defaults()));

  const sections = () => [...root.querySelectorAll('.body > *')].map((e) => e.localName).filter((n) => n.startsWith('editor-'));
  const gravity = () => [...root.querySelectorAll<HTMLInputElement>('editor-project-physics-section .parts input')];
  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('change'));
    show();
  };

  it('shows each kind of game its own, and keeps the other\'s', () => {
    expect(sections()).toEqual(['editor-project-new-scene-3d-section', 'editor-project-physics-section', 'editor-project-loading-section']);
    expect(gravity().length).toBe(3);
    type(gravity()[2], '4');

    project.change({ dimension: '2d', pixelArt: true });
    show();
    expect(sections()).toEqual(['editor-project-sprites-section', 'editor-project-camera-2d-section', 'editor-project-physics-section', 'editor-project-loading-section']);
    expect(gravity().length).toBe(2);

    project.change({ dimension: '3d' });
    show();
    expect(gravity()[2].value).toBe('4');
    expect(project.settings().pixelArt).toBe(true);
  });

  it('changes nothing while the file is not read', () => {
    project.ready.set(false);
    show();
    expect(sections()).toEqual([]);
    project.change({ dimension: '2d' });
    expect(project.is2D()).toBe(false);
  });

  it('puts typed numbers right', () => {
    type(gravity()[1], '-5000');
    expect([gravity()[1].value, project.settings().physics.gravity]).toEqual(['-1000', [0, -1000, 0]]);
    type(gravity()[1], '');
    expect(gravity()[1].value).toBe('-1000');
  });

  it('asks about the camera of new scenes only when they have one', () => {
    const numbers = () => root.querySelectorAll('editor-project-new-scene-3d-section input[type=number]').length;
    expect(numbers()).toBe(0);
    root.querySelectorAll<HTMLInputElement>('editor-project-new-scene-3d-section input[type=checkbox]')[3].click();
    show();
    expect(numbers()).toBe(2);
    expect(project.settings().scene3D.camera).toBe(true);
  });
});
