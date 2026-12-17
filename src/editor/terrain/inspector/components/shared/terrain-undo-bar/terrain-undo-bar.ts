import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { tr } from '../../../terrain-inspector.utils';

/**
 * Shared Undo/Redo action bar component.
 * This component provides a standardized UI element for enabling undo and redo functionality
 * within the terrain inspector, allowing for customization of actions via projected content.
 */
@Component({
  selector: 'editor-terrain-undo-bar',
  templateUrl: './terrain-undo-bar.html',
  styleUrl: './terrain-undo-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerrainUndoBar {
  /**
   * Reference to the terrain utility functions.
   * @private
   */
  protected readonly tr = tr;

  /**
   * Determines if the undo action is currently available.
   * @input canUndo - Boolean indicating if undo is possible.
   */
  @Input() canUndo = false;
  /**
   * Determines if the redo action is currently available.
   * @input canRedo - Boolean indicating if redo is possible.
   */
  @Input() canRedo = false;
  /**
   * Emits an event when the undo action is triggered.
   * @output undo - Event emitter for undo action.
   */
  @Output() undo = new EventEmitter<void>();
  /**
   * Emits an event when the redo action is triggered.
   * @output redo - Event emitter for redo action.
   */
  @Output() redo = new EventEmitter<void>();
}