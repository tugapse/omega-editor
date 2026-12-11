import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TextInputInspector } from '../text-input-inspector/text-input-inspector';
import { Vector4, Vector3, Vector2 } from 'omega-game-engine';
import { EditorVectorGizmoComponent } from './component/vector-gizmo';
import { Icon } from 'src/app/components/icon/icon';
import { InpectorTogglePanel } from '@editor/components/inpector-toggle-panel/inpector-toggle-panel';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspector_components.vector_inspector');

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

  @Input() vectorKeys = ['x', 'y', 'z', 'w'];
  @Input() vector!: Vector4 | Vector3 | Vector2;
  @Input() label: string = tr('label.no_title');
  @Input() scale: number = 0.1;
  @Output() vectorChanged = new EventEmitter<Vector4 | Vector3 | Vector2>();

  onGizmoChanged($event: { index: number; value: any }) {
    if ($event.value instanceof Event) return;

    this.vector.vector[$event.index] = $event.value;
    this.vectorChanged.emit(this.vector);
  }

  onVectorChanged(index: number, value: any) {
    if (value instanceof Event) return;
    this.vector.vector[index] = +(+value).toFixed(3);

    this.vectorChanged.emit(this.vector);
  }
}
