import { AnimatorControllerSection } from '@editor/animator-controller/controller-section/controller-section';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { Animator, EntityBehaviour } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { BehaviourTarget } from '../settings/behaviour-target';
import { SettingSection } from '../settings/setting-fields';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { EngineBehaviours } from './engine-behaviours';
import { AnimatorClips } from '../animator-clips/animator-clips';

const tr = scoped('editor.inspectors.engine_behaviour_inspector');

/** The inspector of the engine's simple behaviours: turning, flying with a camera and playing animations. */
@Component({
  selector: 'editor-engine-behaviour-inspector',
  imports: [AnimatorClips, AnimatorControllerSection, BehaviourPanel, SettingSections],
  templateUrl: './engine-behaviour-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class EngineBehaviourInspector {
  protected readonly tr = tr;
  protected target!: BehaviourTarget;
  protected title = '';
  protected info = '';
  protected sections: readonly SettingSection[] = [];
  /** An animator also lists its clips. */
  protected animator: Animator | null = null;

  @Input({ required: true }) set behaviour(behaviour: EntityBehaviour) {
    const kind = EngineBehaviours.of(behaviour);
    this.target = new BehaviourTarget(behaviour);
    this.title = kind ? tr(kind.title) : behaviour.className;
    this.info = kind?.info ? tr(kind.info) : '';
    this.sections = kind?.sections(behaviour) ?? [];
    this.animator = behaviour instanceof Animator ? behaviour : null;
  }

  /** Whether a behaviour has its settings here. */
  static shows(behaviour: EntityBehaviour): boolean {
    return !!EngineBehaviours.of(behaviour);
  }
}
