import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EntityBehaviour, ParticleValue, SceneEntity } from 'omega-game-engine';
import { AnimationPreviewService } from '@editor/animation/preview/animation-preview.service';
import { EditorService } from '@editor/core/editor.service';
import { GradientField } from '@editor/shared/gradient-field/gradient-field';
import { ValueField } from '@editor/shared/value-field/value-field';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { Translate } from '../../../../i18n/i18n';
import { SettingAmount, SettingChoice, SettingColor, SettingField, SettingFields, SettingNumber, SettingOption, SettingVector } from '../setting-fields';
import { SettingsTarget } from '../settings-target';

/** One setting of an inspector: its name and the control that sets it. */
@Component({
  selector: 'editor-setting-row',
  imports: [RangeFillDirective, ColorFieldDirective, ValueField, GradientField],
  templateUrl: './setting-row.html',
  styleUrl: '../settings.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { '[class.animated]': 'animated()' },
})
export class SettingRow {
  protected readonly fields = SettingFields;
  private readonly animation = inject(AnimationPreviewService);
  private readonly editor = inject(EditorService);

  @Input({ required: true }) field!: SettingField;
  @Input({ required: true }) target!: SettingsTarget;
  /** Where the inspector's texts are. */
  @Input({ required: true }) tr!: Translate;

  /** The clip in the Animation panel moves it. */
  protected animated(): boolean {
    if (!this.animation.showing()) return false;
    const { behaviour, entity } = this.target as { behaviour?: EntityBehaviour; entity?: SceneEntity };
    return behaviour ? this.animation.animates(behaviour.parent, behaviour.className, this.field.at) : this.animation.animates(entity, 'Entity', this.field.at);
  }

  setNumber(field: SettingNumber, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(value)) this.target.set(field.at, value);
  }

  setAmount(field: SettingAmount, event: Event): void {
    const input = event.target as HTMLInputElement, value = SettingFields.parse(input.value, field.min);
    if (value !== null) this.target.set(field.at, value);
    input.value = String(SettingFields.round(this.target.get(field.at)));
  }

  setPart(field: SettingVector, part: string, event: Event): void {
    const value = SettingFields.parse((event.target as HTMLInputElement).value);
    if (value !== null) this.target.setPart(field.at, part, value);
  }

  setChoice(field: SettingChoice, event: Event): void {
    SettingFields.choose(this.target, field, (event.target as HTMLSelectElement).value);
  }

  /** A whole value at once. A curve that is dragged, or a stop added, is no change of an input. */
  protected setWhole(value: ParticleValue | number[]): void {
    this.target.set(this.field.at, value);
    this.editor.sceneEdited.emit();
  }

  protected part(field: SettingVector, part: string): number {
    return SettingFields.round((this.target.get(field.at) as Record<string, unknown>)[part]);
  }

  protected name(option: SettingOption): string {
    return option.label ? this.tr(option.label) : (option.text ?? String(option.value));
  }

  setColor(field: SettingColor, event: Event): void {
    SettingFields.setHex(this.target, field, (event.target as HTMLInputElement).value);
  }
}
