import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { Translate } from '../../../../i18n/i18n';
import { SettingColor, SettingField, SettingFields, SettingNumber } from '../setting-fields';
import { SettingsTarget } from '../settings-target';

/** One setting of an inspector: its name and the slider, colour or switch that sets it. */
@Component({
  selector: 'editor-setting-row',
  imports: [RangeFillDirective, ColorFieldDirective],
  templateUrl: './setting-row.html',
  styleUrl: '../../water-inspector/water-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SettingRow {
  protected readonly fields = SettingFields;

  @Input({ required: true }) field!: SettingField;
  @Input({ required: true }) target!: SettingsTarget;
  /** Where the inspector's texts are. */
  @Input({ required: true }) tr!: Translate;

  setNumber(field: SettingNumber, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) this.target.set(field.at, value);
  }

  setColor(field: SettingColor, event: Event): void {
    SettingFields.setHex(this.target, field, (event.target as HTMLInputElement).value);
  }
}
