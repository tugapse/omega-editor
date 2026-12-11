import { NgTemplateOutlet } from '@angular/common';
import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import {
  AssetEntry,
  entryKey,
  FileEntry,
  formatBytes,
  formatDate,
  parentPath,
  SortKey,
  splitName,
  typeIcon,
  typeLabel,
} from '../../asset-paths';
import { ViewMode } from '../../assets-explorer.service';
import { folderAcceptsDrag, hasDraggedEntries } from '../../asset-drag';
import { scoped } from '../../../../../i18n/i18n';

const tr = scoped('editor.asset_explorer.asset_grid');

export interface EntryClick {
  entry: AssetEntry;
  event: MouseEvent;
}

/**
 * The files and folders of the current view, as a grid of tiles with
 * thumbnails or as a sortable list. Renders state and reports gestures; the
 * explorer decides what they do.
 */
@Component({
  selector: 'app-asset-grid',
  standalone: true,
  templateUrl: './asset-grid.html',
  styleUrls: ['./asset-grid.scss'],
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetGridComponent implements AfterViewChecked {
  protected readonly tr = tr;

  entries = input.required<AssetEntry[]>();
  mode = input<ViewMode>('grid');
  selection = input<ReadonlySet<string>>(new Set());
  renaming = input<string | null>(null);
  thumbs = input<ReadonlyMap<string, string>>(new Map());
  /** Show each item's folder (search results, trash). */
  showFolder = input(false);
  sortKey = input<SortKey>('name');
  sortDesc = input(false);
  locked = input<(entry: AssetEntry) => boolean>(() => false);

  itemClick = output<EntryClick>();
  itemOpen = output<AssetEntry>();
  itemMenu = output<EntryClick>();
  renameCommit = output<{ entry: AssetEntry; base: string }>();
  renameCancel = output<void>();
  itemDragStart = output<{ entry: AssetEntry; event: DragEvent }>();
  dropOnFolder = output<{ folder: string; event: DragEvent }>();
  sort = output<SortKey>();
  visible = output<FileEntry>();

  @ViewChild('renameInput') renameInput?: ElementRef<HTMLInputElement>;
  private focusedRename: string | null = null;
  readonly dropTarget = signal<string | null>(null);

  readonly key = entryKey;
  readonly icon = typeIcon;
  readonly label = typeLabel;
  readonly bytes = formatBytes;
  readonly date = formatDate;

  ngAfterViewChecked(): void {
    // Focus the rename box once, with the name (not the extension) selected.
    const renaming = this.renaming();
    if (renaming && this.renameInput && this.focusedRename !== renaming) {
      this.focusedRename = renaming;
      const el = this.renameInput.nativeElement;
      el.focus();
      el.select();
    }
    if (!renaming) this.focusedRename = null;
  }

  /** The editable part of the name: files keep their extension. */
  editableName(entry: AssetEntry): string {
    return entry.kind === 'folder' ? entry.name : splitName(entry.name).base;
  }

  extension(entry: AssetEntry): string {
    return entry.kind === 'folder' ? '' : splitName(entry.name).ext;
  }

  folderOf(entry: AssetEntry): string {
    if (entry.kind === 'file') return entry.originalPath ? parentPath(entry.originalPath) : entry.folder;
    return parentPath(entry.path);
  }

  thumb(entry: AssetEntry): string | undefined {
    if (entry.kind !== 'file') return undefined;
    // Images are scaled down here; scenes and prefabs have a picture taken when saved.
    if (entry.type !== 'image' && !entry.thumbnailAt) return undefined;
    const url = this.thumbs().get(entry.id);
    if (!url && !entry.deletedAt) this.visible.emit(entry);
    return url;
  }

  onRenameKey(event: KeyboardEvent, entry: AssetEntry): void {
    event.stopPropagation();
    if (event.key === 'Enter') this.renameCommit.emit({ entry, base: (event.target as HTMLInputElement).value });
    if (event.key === 'Escape') this.renameCancel.emit();
  }

  onRenameBlur(event: FocusEvent, entry: AssetEntry): void {
    if (this.renaming() === entryKey(entry)) this.renameCommit.emit({ entry, base: (event.target as HTMLInputElement).value });
  }

  onDragStart(event: DragEvent, entry: AssetEntry): void {
    if (this.renaming() === entryKey(entry)) {
      event.preventDefault();
      return;
    }
    this.itemDragStart.emit({ entry, event });
  }

  onDragOver(event: DragEvent, entry: AssetEntry): void {
    if (entry.kind !== 'folder' || !event.dataTransfer) return;
    if (!folderAcceptsDrag(event)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = hasDraggedEntries(event) ? 'move' : 'copy';
    this.dropTarget.set(entry.path);
  }

  onDragLeave(entry: AssetEntry): void {
    if (this.dropTarget() === entry.path) this.dropTarget.set(null);
  }

  onDrop(event: DragEvent, entry: AssetEntry): void {
    if (entry.kind !== 'folder') return;
    event.preventDefault();
    event.stopPropagation();
    this.dropTarget.set(null);
    this.dropOnFolder.emit({ folder: entry.path, event });
  }

  sortArrow(key: SortKey): string {
    return this.sortKey() === key ? (this.sortDesc() ? '▼' : '▲') : '';
  }
}
