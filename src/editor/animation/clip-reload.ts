import { Animator, ModelPartUri, Resources } from 'omega-game-engine';

/**
 * Loads an Animator's clips again without moving what it animates. By itself the Animator starts
 * over when its clips load, which puts the first frame of its first state on the bones: while a
 * character is posed, that undoes the pose and is recorded as if it was made by hand.
 */
export class ClipReload {
  private static readonly waiting = new WeakMap<Animator, Promise<void>>();

  /** One at a time for each Animator, so that none sees `playOnStart` as another left it. */
  static of(animator: Animator): Promise<void> {
    const reload = (ClipReload.waiting.get(animator) ?? Promise.resolve()).then(() => ClipReload.still(animator));
    ClipReload.waiting.set(animator, reload.catch(() => {}));
    return reload;
  }

  private static async still(animator: Animator): Promise<void> {
    // The files first: `playOnStart` is then off only for a moment, in which nothing saves the scene.
    await Promise.allSettled(animator.clipUris.map((uri) => ClipReload.fetch(uri)));
    const { playOnStart } = animator;
    animator.playOnStart = false;
    try {
      await animator.reloadClips();
    } finally {
      animator.playOnStart = playOnStart;
    }
  }

  private static async fetch(uri: string): Promise<unknown> {
    const part = ModelPartUri.parse(uri);
    return part?.kind === 'anim' ? Resources.for().getModel(part.modelUri) : Resources.for().getAnimation(uri);
  }
}
