import { SortingLayers } from 'omega-game-engine';
import { ProjectSettingsData } from 'src/runtime/project-settings';
import { ScenePhysics } from 'src/runtime/scene-physics';

describe('ProjectSettingsData', () => {
  afterEach(() => {
    ProjectSettingsData.apply(ProjectSettingsData.defaults());
  });

  it('starts 2D projects with three sorting layers and 3D ones with Default', () => {
    expect(ProjectSettingsData.defaults('2d').sortingLayers).toEqual(['Background', 'Default', 'Foreground']);
    expect(ProjectSettingsData.defaults().sortingLayers).toEqual(['Default']);
  });

  it('reads saved settings, fixing what is missing or wrong', () => {
    expect(ProjectSettingsData.read({ dimension: '2d', sortingLayers: ['Sky', ' ', 'Sky'], pixelsPerUnit: -3 }))
      .toEqual({ dimension: '2d', sortingLayers: ['Default', 'Sky'], pixelsPerUnit: 100 });
    expect(ProjectSettingsData.read(null).dimension).toBe('3d');
    expect(ProjectSettingsData.read({ dimension: 'iso' }).dimension).toBe('3d');
  });

  it('gives the engine the layers and the physics the kind of game', () => {
    ProjectSettingsData.apply(ProjectSettingsData.defaults('2d'));
    expect(SortingLayers.names).toEqual(['Background', 'Default', 'Foreground']);
    expect(ScenePhysics.dimension).toBe('2d');
  });

  it('keeps a template\'s own settings for a new project, changing only the kind of game', () => {
    const template = { dimension: '2d' as const, sortingLayers: ['Sky', 'Default'], pixelsPerUnit: 16 };
    expect(ProjectSettingsData.forNewProject(template, '2d')).toBeNull();
    expect(ProjectSettingsData.forNewProject(template, '3d')).toEqual({ ...template, dimension: '3d' });
    expect(ProjectSettingsData.forNewProject(null, '2d')).toEqual(ProjectSettingsData.defaults('2d'));
  });
});
