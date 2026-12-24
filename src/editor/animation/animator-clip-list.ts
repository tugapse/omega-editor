import { AnimationClip, Animator, SceneEntity } from 'omega-game-engine';
import { ClipNames } from '@editor/inspectors/animator-clips/clip-names';

/** A clip file of an Animator. */
export interface ClipFile {
  uri: string;
  name: string;
}

/** The `.anim` files among an Animator's clips, and which Animator an entity is animated by. */
export class AnimatorClipList {
  /** Whether an address is a file of its own, not a part of a model. */
  static isFile(uri: string): boolean {
    return !uri.includes('#');
  }

  static files(animator: Animator | null): ClipFile[] {
    if (!animator) return [];
    return animator.clipUris.flatMap((uri, i) => (AnimatorClipList.isFile(uri) ? [{ uri, name: animator.clipNames[i] || uri }] : []));
  }

  /** The clips that came with models, once loaded. */
  static ofModels(animator: Animator | null): AnimationClip[] {
    return animator?.clipList.filter((c) => c.channels.length) ?? [];
  }

  /** Adds a file under its name, or another when it is taken. */
  static add(animator: Animator, file: ClipFile): void {
    if (animator.clipUris.includes(file.uri)) return;
    const names = animator.clipUris.map((_, i) => animator.clipNames[i] ?? '');
    const taken = new Set([...names, ...animator.clipList.map((c) => c.name)]);
    animator.clipUris = [...animator.clipUris, file.uri];
    animator.clipNames = [...names, ClipNames.unique(file.name, taken)];
  }

  /** The entity whose Animator moves another: the nearest one up from it, or null. */
  static rootOf(entity: SceneEntity): SceneEntity | null {
    for (let at: SceneEntity | null = entity; at; at = at.transform.parent?.parentEntity ?? null) if (at.getBehaviour(Animator)) return at;
    return null;
  }
}
