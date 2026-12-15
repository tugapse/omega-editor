import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TextInputInspector } from '../text-input-inspector/text-input-inspector';
import { Vector4, Vector3, Vector2 } from 'omega-game-engine';
import { EditorVectorGizmoComponent } from './component/vector-gizmo';
import { Icon } from 'src/app/components/icon/icon';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspector_components.vector_inspector');

/**
 * @description Component responsible for displaying and editing vector properties within the editor inspector panel.
 * It supports both direct numerical input and interactive gizmo manipulation.
 */
@Component({
  selector: 'editor-vector-inspector',
  imports: [
    TextInputInspector,
    EditorVectorGizmoComponent,
    Icon,
    InpectorTogglePanel,
  ],
  templateUrl: './vector-inspector.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './vector-inspector.scss',
})
export class VectorInspector {
  protected readonly tr = tr;

  isGizmoMode: boolean = false;
  showGizmo: boolean = false;
  collapsed: boolean = true;

  /**
   * @input vectorKeys An array defining the keys (e.g., 'x', 'y', 'z', 'w') associated with the vector components.
   * @type {string[]}
   */
  @Input() vectorKeys = ['x', 'y', 'z', 'w'];
  /**
   * @input vector The vector object (Vector4, Vector3, or Vector2) being inspected and edited.
   * @type {Vector4 | Vector3 | Vector2}
   */
  @Input() vector!: Vector4 | Vector3 | Vector2;
  /**
   * @input label The display label for the vector inspector component.
   * @type {string}
   */
  @Input() label: string = tr('label.no_title');
  /**
   * @input scale The scaling factor used when interacting with the vector gizmo.
   * @type {number}
   */
  @Input() scale: number = 0.1;
  /**
   * @output vectorChanged Emitted whenever the vector value is modified.
   * @event {Vector4 | Vector3 | Vector2}
   */
  @Output() vectorChanged = new EventEmitter<Vector4 | Vector3 | Vector2>();

  /**
   * Handles changes originating from the vector gizmo interaction.
   * @param {object} $event Event object containing the index and the new value.
   * @param {number} $event.index The index of the vector component being modified.
   * @param {any} $event.value The new value assigned to the component.
   */
  onGizmoChanged($event: { index: number; value: any }) {
    if ($event.value instanceof Event) return;

    this.vector.vector[$event.index] = $event.value;
    this.vectorChanged.emit(this.vector);
  }

  /**
   * Handles changes originating from text input fields.
   * @param {number} index The index of the vector component being modified.
   * @param {any} value The raw value input by the user.
   */
  onVectorChanged(index: number, value: any) {
    if (value instanceof Event) return;
    this.vector.vector[index] = +(+value).toFixed(3);

    this.vectorChanged.emit(this.vector);
  }
}