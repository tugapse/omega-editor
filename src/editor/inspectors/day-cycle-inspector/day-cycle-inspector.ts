import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BehaviourPanel } from '@editor/inspectors/behaviour-panel/behaviour-panel';
import { SunBehaviour } from 'omega-game-engine';
import { scoped } from '../../../i18n/i18n';
import { SettingSections } from '../settings/setting-sections/setting-sections';
import { DAY_SECTIONS, DaySection } from './day-fields';
import { DayTarget } from './day-target';

const tr = scoped('editor.inspectors.day_cycle_inspector');

/** The inspector of the day cycle: the time, the ways of the sun and the moon, and their light. How they look is the sky's. */
@Component({
  selector: 'editor-day-cycle-inspector',
  imports: [BehaviourPanel, SettingSections],
  templateUrl: './day-cycle-inspector.html',
  styleUrl: '../settings/settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class DayCycleInspector {
  protected readonly tr = tr;
  protected day!: DayTarget;

  @Input({ required: true }) set sun(sun: SunBehaviour) {
    this.day = new DayTarget(sun);
  }
  get sun(): SunBehaviour {
    return this.day.sun;
  }

  /** The sections that count in this kind of sky. */
  get sections(): readonly DaySection[] {
    return DAY_SECTIONS.filter((s) => !s.when || s.when(this.day));
  }
}
