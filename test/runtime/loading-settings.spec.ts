import { LoadingSettingsData } from 'src/runtime/loading-settings';
import { ProjectSettingsData } from 'src/runtime/project-settings';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

describe('LoadingSettingsData', () => {
  const scenes = [{ id: id(1), name: 'Loading' }, { id: id(2), name: 'Level' }, { id: id(3), name: 'Menu' }];

  it('is none by default, also in older projects, and drops what is not a scene', () => {
    expect(ProjectSettingsData.read({}).loading).toEqual({ scene: null, without: [] });
    expect(LoadingSettingsData.read({ scene: 'Loading', without: [`asset://${id(2)}`, 3, 'x', `asset://${id(2)}`] })).toEqual({ scene: null, without: [`asset://${id(2)}`] });
  });

  it('gives a host the names of its scenes', () => {
    const settings = LoadingSettingsData.read({ scene: `asset://${id(1)}`, without: [LoadingSettingsData.uri(id(3))] });
    expect(LoadingSettingsData.screenName(settings, scenes)).toBe('Loading');
    expect(scenes.map((s) => LoadingSettingsData.goesWithout(settings, scenes, s.name))).toEqual([false, false, true]);
    // Left out of the game, or deleted.
    expect(LoadingSettingsData.screenName(settings, scenes.slice(1))).toBeNull();
    expect(LoadingSettingsData.screenName(LoadingSettingsData.defaults(), scenes)).toBeNull();
  });
});
