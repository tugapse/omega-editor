import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { TextureChoice } from '@editor/assets/texture-refs';
import { FontSlot } from '@editor/inspectors/font-slot/font-slot';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { TextureSlot } from '@editor/inspectors/texture-slot/texture-slot';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { Color, EntityBehaviour, TextBehaviour, UiBehaviour, UiCanvas, UiRect } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { UiAnchors } from './ui-anchors/ui-anchors';
import { UI_SECTIONS, UiField, UiFields, UiGroupField } from './ui-fields';

const tr = scoped('editor.inspectors.ui_inspector');

/** The inspector of the interface's behaviours and of text in the world: each shows the settings of its kind. */
@Component({
  selector: 'editor-ui-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective, ColorFieldDirective, FontSlot, TextureSlot, UiAnchors],
  templateUrl: './ui-inspector.html',
  styleUrl: './ui-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class UiInspector {
  protected readonly tr = tr;
  protected readonly fields = UiFields;
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);

  @Input({ required: true }) behaviour!: EntityBehaviour;

  /** Whether a behaviour has its settings here. */
  static shows(behaviour: EntityBehaviour): boolean {
    return (behaviour instanceof UiBehaviour || behaviour instanceof UiCanvas || behaviour instanceof TextBehaviour) && behaviour.className in UI_SECTIONS;
  }

  protected get sections() {
    return UI_SECTIONS[this.behaviour.className] ?? [];
  }

  protected get title(): string {
    return tr(`title.${this.behaviour.className.replace(/[A-Z]/g, (c, i) => (i ? '_' : '') + c.toLowerCase())}`);
  }

  protected get rect(): UiRect | null {
    return this.behaviour instanceof UiRect ? this.behaviour : null;
  }

  protected value(field: UiField): any {
    return this.target[field.key];
  }

  protected set(field: UiField, value: unknown): void {
    this.target[field.key] = value;
  }

  protected setNumber(field: UiField, event: Event): void {
    const value = UiFields.parse((event.target as HTMLInputElement).value, 'min' in field ? field.min : undefined);
    if (value !== null) this.set(field, value);
  }

  protected setPart(field: UiGroupField, part: string, event: Event): void {
    const value = UiFields.parse((event.target as HTMLInputElement).value, field.min);
    if (value !== null) this.target[field.key][part] = value;
  }

  protected setChoice(field: UiField, event: Event): void {
    const text = (event.target as HTMLSelectElement).value;
    this.set(field, typeof this.value(field) === 'number' ? Number(text) : text);
  }

  protected setColor(field: UiField, event: Event): void {
    UiFields.setHex(this.value(field), (event.target as HTMLInputElement).value);
  }

  protected setAlpha(field: UiField, event: Event): void {
    (this.value(field) as Color).a = Number((event.target as HTMLInputElement).value);
  }

  protected setImage(field: UiField, choice: TextureChoice | null): void {
    this.set(field, choice?.uri ?? '');
  }

  protected remove(): void {
    this.confirmation
      .confirm({ title: tr('button.remove'), message: tr('question.remove'), confirmText: tr('button.remove'), cancelText: tr('button.cancel') })
      .subscribe((ok) => {
        if (!ok) return;
        this.behaviour.parent?.removeBehaviour(this.behaviour);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }

  private get target(): any {
    return this.behaviour;
  }
}
