import { AudioEmitterBehaviour, Scene, SceneAudio, SceneEntity, Sound } from 'omega-game-engine';
import { GameSound } from 'src/runtime/game-sound';

describe('scene audio', () => {
  afterEach(() => Sound.setScene(null));

  const sceneWith = (...emitters: Partial<AudioEmitterBehaviour>[]) => {
    const scene = new Scene();
    for (const fields of emitters) {
      const entity = new SceneEntity('Speaker');
      entity.addBehaviour(Object.assign(new AudioEmitterBehaviour(), fields));
      scene.addEntity(entity);
    }
    return scene;
  };
  const clips = [{ name: 'a', uri: 'asset://a' }];

  it('gives a scene one SceneAudio, however often it is asked', () => {
    const scene = sceneWith();
    expect(GameSound.start(scene)).toBe(GameSound.start(scene));
    expect(scene.behaviours.filter((b) => b instanceof SceneAudio).length).toBe(1);
  });

  it('makes the scene the one heard, and lets go of it when it is destroyed', () => {
    const scene = sceneWith();
    const audio = GameSound.start(scene);
    GameSound.hear(scene);
    expect(Sound.scene).toBe(audio);
    scene.destroy();
    expect(Sound.scene).toBeNull();
  });

  it('knows whether a scene sounds from the start', () => {
    expect(GameSound.soundsOnStart(sceneWith())).toBeFalse();
    expect(GameSound.soundsOnStart(sceneWith({ clips }))).toBeTrue();
    expect(GameSound.soundsOnStart(sceneWith({ clips, playOnStart: false }, { clips: [] }, { clips, active: false }))).toBeFalse();
  });
});
