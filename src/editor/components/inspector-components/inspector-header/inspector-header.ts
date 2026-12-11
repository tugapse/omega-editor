
import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { EditorService } from '@editor/services/editor.service';
import { SceneTreeService } from '@editor/services/scene-tree.service';
import { SceneEntity } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { Toggle } from 'src/app/components/toggle/toggle';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspector_components.inspector_header');

@Component({
  selector: 'editor-inspector-header',
  imports: [Icon, Toggle],
  templateUrl: './inspector-header.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './inspector-header.scss',
})
export class InspectorHeader {
  protected readonly tr = tr;

  @Input() entity!: SceneEntity | null;
  @Input() windowTitle = tr('title.inspector_default');
  /** Shows the dock button (floating) or the undock button (docked). */
  @Input() floating = false;
  @Output() toggleFloating = new EventEmitter<void>();

  constructor(
    private readonly editorService: EditorService,
    private readonly sceneTreeService: SceneTreeService,
  ) {}

  onClose() {
    this.sceneTreeService.onEntitySelected.emit();
    this.editorService.onEditorSaveStateRequest.emit();
    setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }
}
