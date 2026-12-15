import { AudioEmitterBehaviour, Scene, SceneAudio, Sound } from 'omega-game-engine';

/**
 * Gives a scene about to play its sound. To be called before the scene
 * initialises. Scenes without emitters get it too: a script may play a sound
 * or add one, and until then it costs nothing.
 * @param scene The scene.
 */
export function startSceneAudio(scene: Scene): SceneAudio {
  const audio = SceneAudio.of(scene) ?? new SceneAudio();
  if (audio.parent !== scene) scene.addBehaviour(audio);
  return audio;
}

/**
 * Makes a scene the one heard (`Sound.play` in its scripts), from before its
 * scripts initialise.
 * @param scene The scene that is about to run.
 */
export function hearScene(scene: Scene): void {
  Sound.setScene(SceneAudio.of(scene));
}

/**
 * Whether a scene has something to hear from the start, for telling the
 * player to click.
 * @param scene The scene.
 */
export function soundsOnStart(scene: Scene): boolean {
  return scene.objects.some(
    (e) => e.active && e.getBehaviours(AudioEmitterBehaviour).some((b) => b.active && b.playOnStart && b.clips.some((c) => c.uri)),
  );
}

/**
 * Keeps the game silent while its tab is hidden (its frames stop too), and lets it go on where it was.
 * @returns Stops doing it.
 */
export function silenceWhenHidden(): () => void {
  const follow = () => (document.hidden ? Sound.hold('hidden') : Sound.release('hidden'));
  document.addEventListener('visibilitychange', follow);
  follow();
  return () => {
    document.removeEventListener('visibilitychange', follow);
    Sound.release('hidden');
  };
}
