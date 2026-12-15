import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FolderNode } from '../../asset-paths';
import { folderAcceptsDrag, hasDraggedEntries } from '../../asset-drag';

/**
 * The project's folders (no files): click to open a folder, the arrow to expand it, drop to move into it.
 * @component
 */
@Component({
  selector: 'app-asset-tree',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './asset-tree.html',
  styleUrls: ['./asset-tree.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetTreeComponent {
  /**
   * The root folder node for the asset tree.
   * @input tree - The required folder node representing the tree structure.
   */
  tree = input.required<FolderNode>();
  /**
   * The currently selected path string.
   * @input current - The current path being viewed or selected.
   */
  current = input<string | null>('');
  /**
   * A set of folder paths that are currently expanded.
   * @input expanded - A set containing the paths of expanded folders.
   */
  expanded = input<ReadonlySet<string>>(new Set());

  /**
   * Emitted when a folder is opened (clicked).
   * @output open - Emits the path of the opened folder.
   */
  open = output<string>();
  /**
   * Emitted when a folder is toggled (expanded/collapsed).
   * @output toggle - Emits the path of the folder being toggled.
   */
  toggle = output<string>();
  /**
   * Emitted when a context menu is requested over an entry.
   * @output menu - Emits an object containing the path and the mouse event.
   */
  menu = output<{ path: string; event: MouseEvent }>();
  /**
   * Emitted when an item is dropped onto a folder.
   * @output dropOnFolder - Emits an object containing the target folder path and the drag event.
   */
  dropOnFolder = output<{ folder: string; event: DragEvent }>();

  /**
   * Signal tracking the current folder path where a drop operation is targeted.
   * @signal dropTarget - The path of the folder currently accepting a drop.
   */
  readonly dropTarget = signal<string | null>(null);

  /**
   * Handles the dragover event on a folder element.
   * Prevents default behavior and sets the drop target if drag is allowed.
   * @param event The DragEvent object.
   * @param path The path of the folder element being hovered over.
   */
  onDragOver(event: DragEvent, path: string): void {
    if (!event.dataTransfer || !folderAcceptsDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = hasDraggedEntries(event) ? 'move' : 'copy';
    this.dropTarget.set(path);
  }

  /**
   * Handles the drop event on a folder element.
   * Clears the drop target signal and emits the drop event to the parent.
   * @param event The DragEvent object.
   * @param path The path of the folder element where the item was dropped.
   */
  onDrop(event: DragEvent, path: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.dropTarget.set(null);
    this.dropOnFolder.emit({ folder: path, event });
  }
}