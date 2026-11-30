import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FolderNode } from '../../asset-paths';
import { hasDraggedEntries, hasDraggedFiles } from '../../asset-drag';

/** The project's folders (no files): click to open a folder, the arrow to expand it, drop to move into it. */
@Component({
  selector: 'app-asset-tree',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './asset-tree.html',
  styleUrls: ['./asset-tree.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetTreeComponent {
  tree = input.required<FolderNode>();
  current = input<string | null>('');
  expanded = input<ReadonlySet<string>>(new Set());

  open = output<string>();
  toggle = output<string>();
  menu = output<{ path: string; event: MouseEvent }>();
  dropOnFolder = output<{ folder: string; event: DragEvent }>();

  readonly dropTarget = signal<string | null>(null);

  onDragOver(event: DragEvent, path: string): void {
    if (!event.dataTransfer || (!hasDraggedEntries(event) && !hasDraggedFiles(event))) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = hasDraggedFiles(event) ? 'copy' : 'move';
    this.dropTarget.set(path);
  }

  onDrop(event: DragEvent, path: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.dropTarget.set(null);
    this.dropOnFolder.emit({ folder: path, event });
  }
}
