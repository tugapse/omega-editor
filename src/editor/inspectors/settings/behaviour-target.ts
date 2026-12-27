import { Animator, EntityBehaviour } from 'omega-game-engine';
import { SettingsTarget } from './settings-target';
import { AnimatorPreview } from '../animator-clips/animator-preview';

/** A behaviour's settings. */
export class BehaviourTarget<T extends EntityBehaviour = EntityBehaviour> extends SettingsTarget {
  constructor(readonly behaviour: T) {
    super(() => behaviour);
  }

  override set(at: string, value: number | boolean | string | object): void {
    super.set(at, value);
    // It moves while the scene is edited only if its entity is updated then.
    // (An animator moves in the editor on its own, without the entity's other behaviours.)
    if (at === 'playInEditor' && this.behaviour.parent && !(this.behaviour instanceof Animator)) this.behaviour.parent.updateInEditor = !!value;
    // The clip played first is shown at once, not only when the scene starts.
    if (at === 'defaultClip' && this.behaviour instanceof Animator) AnimatorPreview.playDefault(this.behaviour);
  }
}
