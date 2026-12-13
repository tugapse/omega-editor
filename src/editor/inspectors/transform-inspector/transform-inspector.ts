
import { Component, inject, Input, ChangeDetectionStrategy } from "@angular/core";
import {
  DragEventData,
  DragHandleDirective,
} from "@editor/directives/mouse-drag.directive";
import { InpectorTogglePanel } from "../../components/inpector-toggle-panel/inpector-toggle-panel";
import { SceneEntity, Transform } from "omega-game-engine";
import { EngineLogger } from "src/engine/logger";
import { Icon } from "src/app/components/icon/icon";
import { ConfirmationService } from "src/app/services/confirmation.service";
import { scoped } from '../../../i18n/i18n';
import { AXES, formatAxisValue, TRANSFORM_ROWS, TransformRow } from './transform-inspector.utils';

const tr = scoped('editor.inspectors.transform_inspector');

@Component({
  selector: "editor-transform-inspector",
  imports: [InpectorTogglePanel, DragHandleDirective, Icon],
  templateUrl: "./transform-inspector.html",
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: "./transform-inspector.scss",
})
export class TransformInspector {
  protected readonly tr = tr;
  protected readonly rows = TRANSFORM_ROWS;
  protected readonly axes = AXES;

  private valueScale = 0.1;
  private confirmService = inject(ConfirmationService);

  onSpanDrag(side: number, index: number, $event: DragEventData) {
    const amount = $event.deltaX * this.valueScale;
    switch (side) {
      case 0:
        this.performAction(index, amount, 0, 0);
        break;
      case 1:
        this.performAction(index, 0, amount, 0);
        break;
      case 2:
        this.performAction(index, 0, 0, amount);
        break;
    }
  }

  performAction(index: number, x: number, y: number, z: number) {
    switch (index) {
      case 0:
        this.transform.translate(x, y, z);
        break;
      case 1:
        this.transform.rotate(x, y, z);
        break;
      case 2:
        const s = this.transform.localScale;
        this.transform.setLocalScale(s[0] + x, s[1] + y, s[2] + z);
        break;
    }
    this.transform.updateMatrices();
  }

  transform!: Transform;

  @Input() set entity(value: SceneEntity) {
    this.transform = value.transform;
    this.transform.setDirty(true);
    this.transform.updateMatrices();
  }
  @Input() collapsed = false;

  /** The value a field shows, rounded so long floats fit. */
  displayValue(row: TransformRow, axis: number): string {
    return formatAxisValue(this.vectorOf(row)[axis]);
  }

  onValueChanged(row: TransformRow, axis: number, event: Event) {
    const input = event.target as HTMLInputElement;
    const typed = Number(input.value);
    if (!Number.isFinite(typed)) {
      input.value = this.displayValue(row, axis);
      return;
    }
    const value = Array.from(this.vectorOf(row));
    value[axis] = typed;
    switch (row) {
      case TransformRow.Position:
        this.transform.setLocalPosition(value[0], value[1], value[2]);
        break;
      case TransformRow.Rotation:
        this.transform.setLocalRotation(value[0], value[1], value[2]);
        break;
      case TransformRow.Scale:
        this.transform.setLocalScale(value[0], value[1], value[2]);
        break;
    }
    this.transform.updateMatrices();
  }

  private vectorOf(row: TransformRow): ArrayLike<number> {
    switch (row) {
      case TransformRow.Position:
        return this.transform.localPosition;
      case TransformRow.Rotation:
        return this.transform.localRotation;
      case TransformRow.Scale:
        return this.transform.localScale;
    }
  }

  onReset() {
    this.confirmService
      .confirm({
        title: tr('title.reset_entity_transform'),
        message: tr('message.reset_entity_transform'),
        confirmText: tr('button.reset'),
        cancelText: tr('button.cancel'),
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          this.transform.setLocalPosition(0, 0, 0);
          this.transform.setLocalRotation(0, 0, 0);
          this.transform.setLocalScale(1, 1, 1);
        }
      });
  }
}
