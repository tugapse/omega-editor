import { AudioEmitterBehaviour, Scene, SceneAudio, Sound } from 'omega-game-engine';
import { DEFAULT_SOUND_SETTINGS, SOUND_VOLUMES, SoundSettings } from './sound-settings-reader';

/** A game's sound: each scene's and the page's. */
export class GameSound {
  /**
   * Gives a scene about to play its sound. To be called before the scene
   * initialises. Scenes without emitters get it too: a script may play a sound
   * or add one, and until then it costs nothing.
   * @param scene The scene.
   * @param settings The project's sound.
   */
  static start(scene: Scene, settings: SoundSettings = DEFAULT_SOUND_SETTINGS): SceneAudio {
    const audio = SceneAudio.of(scene) ?? new SceneAudio();
    audio.maxVoices = settings.maxVoices;
    if (audio.parent !== scene) scene.addBehaviour(audio);
    return audio;
  }

  /**
   * Sets the volumes a game starts with. Once per game, not per scene: what its
   * scripts change goes on in the next scene.
   * @param settings The project's sound.
   */
  static apply(settings: SoundSettings): void {
    for (const name of SOUND_VOLUMES) Sound.setVolume(name, settings[name]);
  }

  /**
   * Makes a scene the one heard (`Sound.play` in its scripts), from before its
   * scripts initialise.
   * @param scene The scene that is about to run.
   */
  static hear(scene: Scene): void {
    Sound.setScene(SceneAudio.of(scene));
  }

  /**
   * Whether a scene has something to hear from the start, for telling the
   * player to click.
   * @param scene The scene.
   */
  static soundsOnStart(scene: Scene): boolean {
    return scene.objects.some(
      (e) => e.active && e.getBehaviours(AudioEmitterBehaviour).some((b) => b.active && b.playOnStart && b.clips.some((c) => c.uri)),
    );
  }

  /**
   * Keeps the game silent while its tab is hidden (its frames stop too), and lets it go on where it was.
   * @returns Stops doing it.
   */
  static silenceWhenHidden(): () => void {
    const follow = () => (document.hidden ? Sound.hold('hidden') : Sound.release('hidden'));
    document.addEventListener('visibilitychange', follow);
    follow();
    return () => {
      document.removeEventListener('visibilitychange', follow);
      Sound.release('hidden');
    };
  }
}

