import { Scene, SceneManager } from 'omega-game-engine';
import { PlaySceneHost } from 'src/editor/scene/play-scene-host';
import { SoundSettingsReader } from 'src/runtime/sound-settings-reader';

describe('PlaySceneHost', () => {
  const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
  const scenes = [{ id: id(1), name: 'Loading' }, { id: id(2), name: 'Level' }, { id: id(3), name: 'Menu' }];
  let current: Scene;
  let host: PlaySceneHost;

  beforeEach(() => {
    current = new Scene();
    current.isRunning = true;
    spyOn(SceneManager, 'loadScene').and.callFake(async () => new Scene());
    host = new PlaySceneHost({
      gl: null as never, scenes, loadScene: async () => ({}) as never, loadPrefab: async () => null,
      sound: () => SoundSettingsReader.read(null), loading: () => ({ scene: `asset://${id(1)}`, without: [`asset://${id(3)}`] }),
      current: () => current, show: () => {},
    });
  });

  it('knows the loading screen and the scenes that go without it', () => {
    expect([host.loadingScreen, host.loadsPlainly('Level'), host.loadsPlainly('Menu')]).toEqual(['Loading', false, true]);
  });

  it('stops the scene on screen, but not the loading screen', async () => {
    await host.prepare('Level', { behindScreen: true });
    expect(current.isRunning).toBeTrue();
    await host.prepare('Level');
    expect(current.isRunning).toBeFalse();
  });
});
