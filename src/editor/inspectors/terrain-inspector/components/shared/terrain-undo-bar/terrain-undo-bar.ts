import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { tr } from '../../../terrain-inspector.utils';

/** Shared Undo/Redo action bar with projected content for tab-specific extra actions. */
@Component({
  selector: 'editor-terrain-undo-bar',
  templateUrl: './terrain-undo-bar.html',
  styleUrl: './terrain-undo-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TerrainUndoBar {
  protected readonly tr = tr;

  @Input() canUndo = false;
  @Input() canRedo = false;
  @Output() undo = new EventEmitter<void>();
  @Output() redo = new EventEmitter<void>();
}
