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
      .toEqual({ ...ProjectSettingsData.defaults('2d'), sortingLayers: ['Default', 'Sky'] });
    expect(ProjectSettingsData.read(null).dimension).toBe('3d');
    expect(ProjectSettingsData.read({ dimension: 'iso' }).dimension).toBe('3d');
  });

  it('reads files from before there was physics, and keeps every value within its limits', () => {
    const { physics, scene3D, camera2D, pixelArt } = ProjectSettingsData.read({ dimension: '2d' });
    expect(physics).toEqual({ gravity: [0, -9.81, 0], stepsPerSecond: 60, maxStepsPerFrame: 5 });
    expect([scene3D.sky, scene3D.sun, scene3D.ambientLight, scene3D.camera, pixelArt]).toEqual([true, true, false, false, false]);
    expect(camera2D.size).toBe(5);

    const read = ProjectSettingsData.read({ physics: { gravity: [0, 'x'], stepsPerSecond: 5000, maxStepsPerFrame: 0 }, camera2D: { background: [2, 0.5, null] } });
    expect(read.physics).toEqual({ gravity: [0, -9.81, 0], stepsPerSecond: 240, maxStepsPerFrame: 1 });
    expect(read.camera2D.background).toEqual([1, 0.5, 0.47]);
    expect(ProjectSettingsData.read(JSON.parse(JSON.stringify(read)))).toEqual(read);
  });

  it('gives the physics the gravity and steps', () => {
    const settings = ProjectSettingsData.defaults();
    settings.physics = { gravity: [0, 0, 0], stepsPerSecond: 50, maxStepsPerFrame: 3 };
    ProjectSettingsData.apply(settings);
    expect(ScenePhysics.options).toEqual({ gravity: [0, 0, 0], fixedTimeStep: 0.02, maxSubSteps: 3 });
  });

  it('gives the engine the layers and the physics the kind of game', () => {
    ProjectSettingsData.apply(ProjectSettingsData.defaults('2d'));
    expect(SortingLayers.names).toEqual(['Background', 'Default', 'Foreground']);
    expect(ScenePhysics.dimension).toBe('2d');
  });

  it('keeps a template\'s own settings for a new project, changing only the kind of game', () => {
    const template = { ...ProjectSettingsData.defaults(), dimension: '2d' as const, sortingLayers: ['Sky', 'Default'], pixelsPerUnit: 16 };
    expect(ProjectSettingsData.forNewProject(template, '2d')).toBeNull();
    expect(ProjectSettingsData.forNewProject(template, '3d')).toEqual({ ...template, dimension: '3d' });
    expect(ProjectSettingsData.forNewProject(null, '2d')).toEqual(ProjectSettingsData.defaults('2d'));
  });
});
