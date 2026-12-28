import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { EditorService } from '@editor/core/editor.service';
import { InpectorTogglePanel } from '@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel';
import { EntityBehaviour } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { ConfirmationService } from 'src/app/services/confirmation.service';
import { BehaviourOrderService } from '@editor/scene/entities/behaviour-order.service';
import { scoped } from '../../../i18n/i18n';
import { PanelFoldsService } from './panel-folds.service';

const tr = scoped('editor.inspectors.behaviour_panel');

/**
 * The panel of a behaviour's inspector: its name, the arrows that move it, the switch that turns it
 * on and the button that removes it. It is found again as it was left, open or closed.
 */
@Component({
  selector: 'editor-behaviour-panel',
  imports: [InpectorTogglePanel, Icon],
  templateUrl: './behaviour-panel.html',
  styleUrl: './behaviour-panel.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class BehaviourPanel {
  protected readonly tr = tr;
  private readonly editor = inject(EditorService);
  private readonly confirmation = inject(ConfirmationService);
  protected readonly folds = inject(PanelFoldsService);
  protected readonly order = inject(BehaviourOrderService);

  @Input({ required: true }) behaviour!: EntityBehaviour;
  @Input({ required: true }) heading!: string;
  /** Whether it is closed until someone opens or closes it. */
  @Input() collapsed = false;

  remove(): void {
    this.confirmation
      .confirm({
        title: tr('button.remove'),
        message: tr('question.remove', { name: this.heading }),
        confirmText: tr('button.remove'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.behaviour.parent?.removeBehaviour(this.behaviour);
        this.editor.onSceneUpdated.emit(this.editor.scene);
      });
  }
}
