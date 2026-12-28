import { Component, inject, Input, ChangeDetectionStrategy } from "@angular/core";
import { DragEventData, DragHandleDirective } from "@editor/shared/directives/mouse-drag.directive";
import { AnimationPreviewService } from "@editor/animation/preview/animation-preview.service";
import { PanelFoldsService } from "@editor/inspectors/behaviour-panel/panel-folds.service";
import { InpectorTogglePanel } from "../inpector-toggle-panel/inpector-toggle-panel";
import { SceneEntity, Transform } from "omega-game-engine";
import { EngineLogger } from "src/engine/engine-logger";
import { Icon } from "src/app/components/icon/icon";
import { ConfirmationService } from "src/app/services/confirmation.service";
import { scoped } from '../../../i18n/i18n';
import { AXES, TRANSFORM_ROWS, TransformRow, AxisValue } from './axis-value';

const tr = scoped('editor.inspectors.transform_inspector');

/**
 * @component
 * @description
 * Inspector component responsible for displaying and allowing manipulation of a SceneEntity's transform properties (Position, Rotation, Scale).
 * It handles user input via drag events and direct field editing.
 */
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
  protected readonly folds = inject(PanelFoldsService);

  private valueScale = 0.1;
  private confirmService = inject(ConfirmationService);
  private animation = inject(AnimationPreviewService);

  /** The clip in the Animation panel moves this row. */
  protected animated(row: TransformRow): boolean {
    const property = { [TransformRow.Position]: 'position', [TransformRow.Rotation]: 'rotation', [TransformRow.Scale]: 'scale' }[row];
    return this.animation.animates(this.transform.parentEntity, 'Transform', property);
  }

  /**
   * Handles dragging an axis handle to modify the transform property.
   * @param side The axis being dragged (0 for X, 1 for Y, 2 for Z).
   * @param index The specific transform row being modified (Position, Rotation, Scale).
   * @param $event The drag event data containing delta values.
   */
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

  /**
   * Applies a transformation change based on the provided index and delta values.
   * @param index The transform type to modify (0: Translate, 1: Rotate, 2: Scale).
   * @param x The change amount for the X axis.
   * @param y The change amount for the Y axis.
   * @param z The change amount for the Z axis.
   */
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

  /**
   * Sets the SceneEntity whose transform will be inspected and modified.
   * @param value The SceneEntity object.
   */
  @Input() set entity(value: SceneEntity) {
    this.transform = value.transform;
    this.transform.setDirty(true);
    this.transform.updateMatrices();
  }
  /**
   * Determines if the inspector panel should be collapsed.
   * @param collapsed Boolean indicating the collapsed state.
   */
  @Input() collapsed = false;

  /**
   * Retrieves the formatted string representation of a specific vector component for display.
   * @param row The transform row (Position, Rotation, or Scale).
   * @param axis The axis index (0, 1, or 2).
   * @returns The formatted string value.
   */
  displayValue(row: TransformRow, axis: number): string {
    return AxisValue.format(this.vectorOf(row)[axis]);
  }

  /**
   * Handles changes made by the user typing into the input fields.
   * @param row The transform row being edited.
   * @param axis The axis being edited.
   * @param event The DOM event from the input field.
   */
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

  /**
   * Retrieves the underlying vector (Position, Rotation, or Scale) based on the provided row type.
   * @param row The transform row type.
   * @returns An ArrayLike object containing the vector components.
   */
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

  /**
   * Prompts the user for confirmation and, if confirmed, resets the entity's transform to default values (Position: 0, 0, 0; Rotation: 0, 0, 0; Scale: 1, 1, 1).
   */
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