import { Animator, CameraFlyBehaviour, EntityBehaviour, PropRendererBehaviour, RotateBehaviour } from 'omega-game-engine';
import { SettingSection } from '../settings/setting-fields';
import { animatorSections } from './animator-fields';
import { FLY_SECTIONS } from './fly-fields';
import { propSections } from './prop-fields';
import { ROTATE_SECTIONS } from './rotate-fields';

/** A behaviour of the engine and what its inspector shows. */
interface EngineBehaviour {
  type: abstract new (...args: never[]) => EntityBehaviour;
  title: string;
  info?: string;
  sections: (behaviour: EntityBehaviour) => readonly SettingSection[];
}

const KINDS: readonly EngineBehaviour[] = [
  { type: RotateBehaviour, title: 'title.rotate', sections: () => ROTATE_SECTIONS },
  { type: CameraFlyBehaviour, title: 'title.fly', info: 'info.fly', sections: () => FLY_SECTIONS },
  { type: Animator, title: 'title.animator', sections: (b) => animatorSections(b as Animator) },
  { type: PropRendererBehaviour, title: 'title.prop', info: 'info.prop', sections: (b) => propSections(b as PropRendererBehaviour) },
];

/** The engine's behaviours that need no more than a list of settings. */
export class EngineBehaviours {
  /** A script that extends one has settings of its own, so it is not one of these. */
  static of(behaviour: EntityBehaviour): EngineBehaviour | undefined {
    return KINDS.find((k) => behaviour.constructor === k.type);
  }
}
