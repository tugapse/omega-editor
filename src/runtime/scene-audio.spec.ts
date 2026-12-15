import { AudioEmitterBehaviour, Scene, SceneAudio, SceneEntity, Sound } from 'omega-game-engine';
import { hearScene, soundsOnStart, startSceneAudio } from './scene-audio';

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
    expect(startSceneAudio(scene)).toBe(startSceneAudio(scene));
    expect(scene.behaviours.filter((b) => b instanceof SceneAudio).length).toBe(1);
  });

  it('makes the scene the one heard, and lets go of it when it is destroyed', () => {
    const scene = sceneWith();
    const audio = startSceneAudio(scene);
    hearScene(scene);
    expect(Sound.scene).toBe(audio);
    scene.destroy();
    expect(Sound.scene).toBeNull();
  });

  it('knows whether a scene sounds from the start', () => {
    expect(soundsOnStart(sceneWith())).toBeFalse();
    expect(soundsOnStart(sceneWith({ clips }))).toBeTrue();
    expect(soundsOnStart(sceneWith({ clips, playOnStart: false }, { clips: [] }, { clips, active: false }))).toBeFalse();
  });
});
