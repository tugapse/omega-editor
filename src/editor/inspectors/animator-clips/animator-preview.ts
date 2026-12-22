import { Animator } from 'omega-game-engine';

/** Shows an animator's clips while the scene is edited. */
export class AnimatorPreview {
  /** Plays the clip played first (its first clip when none is chosen), if it has clips. */
  static playDefault(animator: Animator): void {
    const name = animator.defaultClip && animator.getClip(animator.defaultClip) ? animator.defaultClip : animator.clipList[0]?.name;
    if (name !== undefined) animator.play(name);
  }

  /**
   * Plays a clip and lets it move in the editor (turns on "play in editor"). The animator moves on
   * its own there: the entity's other behaviours (game scripts) do not run.
   */
  static play(animator: Animator, name: string): void {
    if (!animator.getClip(name)) return;
    animator.playInEditor = true;
    animator.play(name);
  }

  /** After the clips are loaded again: something plays if the clip that played is gone (renamed). */
  static keepPlaying(animator: Animator): void {
    if (!animator.currentClip) AnimatorPreview.playDefault(animator);
  }
}
