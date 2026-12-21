import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Translate } from '../../../../i18n/i18n';
import { SettingField, SettingFields, SettingSection } from '../setting-fields';
import { SettingRow } from '../setting-row/setting-row';
import { SettingsTarget } from '../settings-target';

/** The settings of an inspector, under their titles. A section none of whose settings count is left out. */
@Component({
  selector: 'editor-setting-sections',
  imports: [SettingRow],
  templateUrl: './setting-sections.html',
  styleUrl: '../settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SettingSections {
  @Input({ required: true }) sections!: readonly SettingSection[];
  @Input({ required: true }) target!: SettingsTarget;
  /** Where the inspector's texts are. */
  @Input({ required: true }) tr!: Translate;
  /** The inspector's mode, for fields that have modes. */
  @Input() mode = '';

  protected fieldsOf(section: SettingSection): SettingField[] {
    return SettingFields.of(section.fields, this.target, this.mode);
  }
}
