import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { SunBehaviour } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { SettingField, SettingFields } from '../settings/setting-fields';
import { SettingRow } from '../settings/setting-row/setting-row';
import { DAY_SECTIONS } from './day-fields';
import { DayTarget } from './day-target';

const tr = scoped('editor.inspectors.day_cycle_inspector');

/** The inspector of the day cycle: the time, the ways of the sun and the moon, and their light. How they look is the sky's. */
@Component({
  selector: 'editor-day-cycle-inspector',
  imports: [InpectorTogglePanel, Icon, SettingRow],
  templateUrl: './day-cycle-inspector.html',
  styleUrl: '../water-inspector/water-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class DayCycleInspector {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);
  protected day!: DayTarget;

  @Input({ required: true }) set sun(sun: SunBehaviour) {
    this.day = new DayTarget(sun);
  }
  get sun(): SunBehaviour {
    return this.day.sun;
  }

  /** The sections that count in this kind of sky. */
  get sections(): { title: string; fields: SettingField[] }[] {
    const { day } = this, { mode } = day;
    return DAY_SECTIONS.filter((s) => !s.when || s.when(day))
      .map(({ title, fields }) => ({ title, fields: SettingFields.of(fields, day, mode) }))
      .filter((s) => s.fields.length);
  }

  remove(): void {
    this.confirmation
      .confirm({
        title: tr('button.remove'),
        message: tr('question.remove'),
        confirmText: tr('button.remove'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.sun.parent?.removeBehaviour(this.sun);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }
}
