import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { ColorFieldDirective } from '@editor/shared/directives/color-field.directive';
import { RangeFillDirective } from '@editor/shared/directives/range-fill.directive';
import { WaterBehaviour, WaterReflection } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { scoped } from '../../../i18n/i18n';
import { WATER_SECTIONS, WaterColor, WaterFields, WaterNumber } from './water-fields';

const tr = scoped('editor.inspectors.water_inspector');

/** The inspector of a sheet of water: its waves, its colours, its foam and how it takes the light. */
@Component({
  selector: 'editor-water-inspector',
  imports: [InpectorTogglePanel, Icon, RangeFillDirective, ColorFieldDirective],
  templateUrl: './water-inspector.html',
  styleUrl: './water-inspector.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class WaterInspector {
  protected readonly tr = tr;
  protected readonly sections = WATER_SECTIONS;
  protected readonly fields = WaterFields;
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);

  @Input({ required: true }) water!: WaterBehaviour;

  setNumber(field: WaterNumber, event: Event): void {
    WaterFields.setNumber(this.water, field, Number((event.target as HTMLInputElement).value));
  }

  setColor(field: WaterColor, event: Event): void {
    WaterFields.setHex(this.water, field, (event.target as HTMLInputElement).value);
  }

  setReflection(event: Event): void {
    WaterFields.setReflection(this.water, (event.target as HTMLSelectElement).value as WaterReflection);
  }

  /** Whether the waves move while the scene is edited. */
  togglePlay(): void {
    this.water.playInEditor = !this.water.playInEditor;
    if (this.water.parent) this.water.parent.updateInEditor = this.water.playInEditor;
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
        this.water.parent?.removeBehaviour(this.water);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }
}
