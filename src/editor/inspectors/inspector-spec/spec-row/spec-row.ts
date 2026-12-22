import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Translate } from '../../../../i18n/i18n';
import { SettingRow } from '../../settings/setting-row/setting-row';
import { SettingsTarget } from '../../settings/settings-target';
import { InspectorRow } from '../inspector-layout';

/** The texts of a spec's rows are already for people. */
const asWritten: Translate = (key) => key;

/**
 * One field of a generic inspector with what its inspector attributes add around it: the
 * section it opens, space, a paragraph, a tip, read-only. A field with a range is a slider;
 * any other is the control given as content.
 */
@Component({
  selector: 'editor-spec-row',
  imports: [SettingRow],
  templateUrl: './spec-row.html',
  styleUrl: './spec-row.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SpecRow {
  protected readonly asWritten = asWritten;

  @Input({ required: true }) row!: InspectorRow;
  /** What a slider sets; without one, a ranged field shows its content control. */
  @Input() target?: SettingsTarget;
}
