import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { EditorService } from '@editor/services/editor.service';
import { SceneTreeService } from '@editor/services/scene-tree.service';
import { SceneEntity } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { Toggle } from 'src/app/components/toggle/toggle';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.inspector_components.inspector_header');

/**
 * @description Component responsible for displaying the header section of the Inspector panel.
 * It provides context about the currently selected entity and controls panel behavior (e.g., floating/docked state).
 * @component
 */
@Component({
  selector: 'editor-inspector-header',
  imports: [Icon, Toggle],
  templateUrl: './inspector-header.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './inspector-header.scss',
})
export class InspectorHeader {
  /** Translation object for localized strings within this component. */
  protected readonly tr = tr;

  /** The SceneEntity currently being inspected in the editor. */
  @Input() entity!: SceneEntity | null;
  /** The title displayed in the inspector window. Defaults to a predefined string if not provided. */
  @Input() windowTitle = tr('title.inspector_default');
  /** Determines if the inspector window should float independently or remain docked. */
  @Input() floating = false;
  /** Emits when the user requests to toggle the floating state of the inspector. */
  @Output() toggleFloating = new EventEmitter<void>();

  /**
   * Creates an instance of InspectorHeader.
   * @param editorService Service managing the overall editor state and operations.
   * @param sceneTreeService Service managing the scene graph and entity selection.
   */
  constructor(
    private readonly editorService: EditorService,
    private readonly sceneTreeService: SceneTreeService,
  ) {}

  /**
   * Handles the closing action of the inspector panel.
   * This method notifies the scene tree to deselect the entity, requests a save state,
   * and triggers a canvas resize after a short delay.
   */
  onClose() {
    this.sceneTreeService.onEntitySelected.emit();
    this.editorService.onEditorSaveStateRequest.emit();
    setTimeout(() => this.editorService.requestCanvasResize(), 30);
  }
}