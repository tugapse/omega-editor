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
import { AssetEntry, FileEntry, SortKey, AssetPaths } from '../../asset-paths';
import { ViewMode } from '../../assets-explorer.service';
import { scoped } from '../../../../../i18n/i18n';
import { AssetDrag } from '../../asset-drag';
import { AudioEntities } from '@editor/scene/entities/audio-entities';
import { TextureRefs } from '@editor/assets/texture-refs';
import { AssetTypes } from '../../asset-types';
import { AssetTree } from '../../asset-tree';
import { AssetFormat } from '../../asset-format';

const tr = scoped('editor.asset_explorer.asset_grid');

/**
 * @interface EntryClick
 * @description Represents a click event on an asset entry.
 */
export interface EntryClick {
  /** The asset entry that was clicked. */
  entry: AssetEntry;
  /** The mouse event associated with the click. */
  event: MouseEvent;
}

/**
 * The files and folders of the current view, as a grid of tiles with
 * thumbnails or as a sortable list. Renders state and reports gestures; the
 * explorer decides what they do.
 * @component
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

  /**
   * @input entries
   * @description The array of asset entries to display in the grid.
   */
  entries = input.required<AssetEntry[]>();
  /**
   * @input mode
   * @description The current view mode (e.g., 'grid' or 'list').
   */
  mode = input<ViewMode>('grid');
  /**
   * @input selection
   * @description A set of IDs representing currently selected entries.
   */
  selection = input<ReadonlySet<string>>(new Set());
  /**
   * @input renaming
   * @description The ID of the entry currently being renamed, or null.
   */
  renaming = input<string | null>(null);
  /**
   * @input thumbs
   * @description A map containing thumbnail URLs keyed by asset ID.
   */
  thumbs = input<ReadonlyMap<string, string>>(new Map());
  /**
   * @input showFolder
   * @description Whether to show the folder icon for items like search results or trash.
   */
  showFolder = input(false);
  /**
   * @input sortKey
   * @description The key used for sorting the entries (e.g., 'name').
   */
  sortKey = input<SortKey>('name');
  /**
   * @input sortDesc
   * @description Whether the sorting order is descending.
   */
  sortDesc = input(false);
  /**
   * @input locked
   * @description A function that determines if a specific entry is locked and cannot be modified.
   */
  locked = input<(entry: AssetEntry) => boolean>(() => false);

  /**
   * @output itemClick
   * @description Emitted when an entry is clicked.
   */
  itemClick = output<EntryClick>();
  /**
   * @output itemOpen
   * @description Emitted when an entry is opened (e.g., a folder is navigated into).
   */
  itemOpen = output<AssetEntry>();
  /** ▶ on an audio file. */
  listen = output<FileEntry>();
  /**
   * @output itemMenu
   * @description Emitted when the context menu is requested for an entry.
   */
  itemMenu = output<EntryClick>();
  /**
   * @output renameCommit
   * @description Emitted when renaming an entry is committed.
   */
  renameCommit = output<{ entry: AssetEntry; base: string }>();
  /**
   * @output renameCancel
   * @description Emitted when renaming an entry is cancelled.
   */
  renameCancel = output<void>();
  /**
   * @output itemDragStart
   * @description Emitted when an entry starts being dragged.
   */
  itemDragStart = output<{ entry: AssetEntry; event: DragEvent }>();
  /**
   * @output dropOnFolder
   * @description Emitted when an item is dropped onto a folder.
   */
  dropOnFolder = output<{ folder: string; event: DragEvent }>();
  /**
   * @output sort
   * @description Emitted when the sorting criteria are changed.
   */
  sort = output<SortKey>();
  /**
   * @output visible
   * @description Emitted when an entry's thumbnail is determined to be visible.
   */
  visible = output<FileEntry>();

  /** The URI of the audio file being heard, if any. */
  heard = input<string | null>(null);

  @ViewChild('renameInput') renameInput?: ElementRef<HTMLInputElement>;
  private focusedRename: string | null = null;
  readonly dropTarget = signal<string | null>(null);

  readonly key = AssetTree.key;
  readonly isAudio = (entry: AssetEntry) => entry.kind === 'file' && !entry.deletedAt && AudioEntities.isAudioFile(entry);
  readonly isHeard = (entry: AssetEntry) => entry.kind === 'file' && this.heard() === TextureRefs.uri(entry.id);
  readonly icon = AssetTypes.icon;
  readonly label = AssetTypes.label;
  readonly bytes = AssetFormat.bytes;
  readonly date = AssetFormat.date;

  /**
   * @method ngAfterViewChecked
   * @description Called after the view has been checked. Manages focusing the rename input field
   * when renaming is active.
   */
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

  /**
   * @method editableName
   * @description Returns the portion of the entry's name that is editable. Files retain their extension.
   * @param entry The asset entry.
   * @returns The base name of the entry.
   */
  editableName(entry: AssetEntry): string {
    return entry.kind === 'folder' ? entry.name : AssetPaths.split(entry.name).base;
  }

  /**
   * @method extension
   * @description Returns the file extension of the entry, or an empty string if it's a folder.
   * @param entry The asset entry.
   * @returns The file extension string.
   */
  extension(entry: AssetEntry): string {
    return entry.kind === 'folder' ? '' : AssetPaths.split(entry.name).ext;
  }

  /**
   * @method folderOf
   * @description Determines the path of the folder containing the given entry.
   * @param entry The asset entry.
   * @returns The path string of the containing folder.
   */
  folderOf(entry: AssetEntry): string {
    if (entry.kind === 'file') return entry.originalPath ? AssetPaths.parent(entry.originalPath) : entry.folder;
    return AssetPaths.parent(entry.path);
  }

  /**
   * @method thumb
   * @description Retrieves the thumbnail URL for an asset entry if it is a file.
   * @param entry The asset entry.
   * @returns The thumbnail URL string, or undefined if not applicable or available.
   */
  thumb(entry: AssetEntry): string | undefined {
    if (entry.kind !== 'file') return undefined;
    // Images are scaled down here; scenes and prefabs have a picture taken when saved.
    if (entry.type !== 'image' && !entry.thumbnailAt) return undefined;
    const url = this.thumbs().get(entry.id);
    if (!url && !entry.deletedAt) this.visible.emit(entry);
    return url;
  }

  /**
   * @method onRenameKey
   * @description Handles keyboard events during renaming, committing on Enter or cancelling on Escape.
   * @param event The keyboard event.
   * @param entry The asset entry being renamed.
   * @returns void
   */
  onRenameKey(event: KeyboardEvent, entry: AssetEntry): void {
    event.stopPropagation();
    if (event.key === 'Enter') this.renameCommit.emit({ entry, base: (event.target as HTMLInputElement).value });
    if (event.key === 'Escape') this.renameCancel.emit();
  }

  /**
   * @method onRenameBlur
   * @description Handles blur events during renaming, committing the new name.
   * @param event The focus event.
   * @param entry The asset entry being renamed.
   * @returns void
   */
  onRenameBlur(event: FocusEvent, entry: AssetEntry): void {
    if (this.renaming() === AssetTree.key(entry)) this.renameCommit.emit({ entry, base: (event.target as HTMLInputElement).value });
  }

  /**
   * @method onDragStart
   * @description Handles the start of a drag operation, preventing drag if renaming is active.
   * @param event The drag event.
   * @param entry The asset entry being dragged.
   * @returns void
   */
  onDragStart(event: DragEvent, entry: AssetEntry): void {
    if (this.renaming() === AssetTree.key(entry)) {
      event.preventDefault();
      return;
    }
    this.itemDragStart.emit({ entry, event });
  }

  /**
   * @method onDragOver
   * @description Handles drag over an entry, setting the drop target if the entry is a folder and drag is allowed.
   * @param event The drag event.
   * @param entry The asset entry being hovered over.
   * @returns void
   */
  onDragOver(event: DragEvent, entry: AssetEntry): void {
    if (entry.kind !== 'folder' || !event.dataTransfer) return;
    if (!AssetDrag.folderAccepts(event)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = AssetDrag.hasEntries(event) ? 'move' : 'copy';
    this.dropTarget.set(entry.path);
  }

  /**
   * @method onDragLeave
   * @description Handles drag leaving an entry, clearing the drop target if it matches the entry's path.
   * @param entry The asset entry that was left.
   * @returns void
   */
  onDragLeave(entry: AssetEntry): void {
    if (this.dropTarget() === entry.path) this.dropTarget.set(null);
  }

  /**
   * @method onDrop
   * @description Handles the drop event onto a folder, emitting the drop action.
   * @param event The drag event.
   * @param entry The folder onto which the item was dropped.
   * @returns void
   */
  onDrop(event: DragEvent, entry: AssetEntry): void {
    if (entry.kind !== 'folder') return;
    event.preventDefault();
    event.stopPropagation();
    this.dropTarget.set(null);
    this.dropOnFolder.emit({ folder: entry.path, event });
  }

  /**
   * @method sortArrow
   * @description Determines the visual indicator (▲ or ▼) for the sort arrow based on current sorting state.
   * @param key The sort key to check.
   * @returns The appropriate arrow character string.
   */
  sortArrow(key: SortKey): string {
    return this.sortKey() === key ? (this.sortDesc() ? '▼' : '▲') : '';
  }
}