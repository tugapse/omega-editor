import { Component, ChangeDetectionStrategy, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

import { FileSystemService } from './file-system.service';
import { FileNode, ContextMenuAction } from './file-explorer.model';
import { ContextMenuComponent, ContextMenuState } from '@editor/shell/context-menu/context-menu.component';
import { scoped } from '../../../i18n/i18n';

const tr = scoped('editor.file_explorer');

/**
 * @description Component responsible for displaying the file system structure.
 * It allows users to navigate directories and interact with files via context menus.
 * @type {Component}
 */
@Component({
  selector: 'app-file-explorer',
  standalone: true,
  imports: [CommonModule, ContextMenuComponent],
  templateUrl: './file-explorer.component.html',
  styleUrls: ['./file-explorer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileExplorerComponent {
  /**
   * @description Event emitter fired when a file is selected and its content is requested.
   * @emits {Observable<string>} An observable stream containing the file content.
   */
  @Output() fileContentRequested = new EventEmitter<Observable<string>>();

  /**
   * @description Observable stream representing the current directory listing.
   * @type {Observable<FileNode[]>}
   */
  public directoryListing$: Observable<FileNode[]>;
  /**
   * @description The currently active file node being viewed or selected.
   * @type {FileNode | null}
   */
  public activeFile: FileNode | null = null;

  /**
   * @description Signal managing the state of the context menu.
   * @type {Signal<ContextMenuState>}
   */
  public contextMenuState = signal<ContextMenuState>({
    isVisible: false,
    x: 0,
    y: 0,
    node: null,
    actions: [
      { id: 'new-file', label: tr('context_menu.new_file') },
      { id: 'new-folder', label: tr('context_menu.new_folder') },
      { id: 'rename', label: tr('context_menu.rename') },
      { id: 'delete', label: tr('context_menu.delete') },
    ],
  });

  /**
   * @description Constructs the FileExplorerComponent.
   * @param {FileSystemService} fileSystemService - Service used to interact with the file system.
   */
  constructor(
    private fileSystemService: FileSystemService
  ) {
    this.directoryListing$ = this.fileSystemService.currentDirectory$;
  }

  /**
   * @description Handles the click event on a file node.
   * If the node is a file, it sets it as active and emits the content observable.
   * @param {FileNode} node - The file node that was clicked.
   */
  onNodeClick(node: FileNode): void {
    if (node.type === 'file') {
      this.activeFile = node;
      const content$ = this.fileSystemService.getFileContent(node.path);
      this.fileContentRequested.emit(content$);
    }
  }

  /**
   * @description Handles the double-click event on a directory node.
   * If the node is a directory, it navigates the file system to that directory.
   * @param {FileNode} node - The directory node that was double-clicked.
   */
  onNodeDoubleClick(node: FileNode): void {
    if (node.type === 'directory') {
      this.activeFile = null;
      this.fileSystemService.navigateToDirectory(node.path);
    }
  }

  /**
   * @description Displays the context menu at the specified mouse coordinates for a given node.
   * @param {MouseEvent} event - The mouse event object.
   * @param {FileNode} node - The node on which the context menu was invoked.
   */
  onContextMenu(event: MouseEvent, node: FileNode): void {
    event.preventDefault();
    this.contextMenuState.update(state => ({
      ...state,
      isVisible: true,
      x: event.clientX,
      y: event.clientY,
      node: node,
    }));
  }

  /**
   * @description Handles the execution of a context menu action.
   * Logs the action taken and the target node.
   * @param {object} event - An object containing the action ID and the target node.
   * @param {ContextMenuAction} event.action - The action to perform.
   * @param {FileNode} event.node - The node the action was performed on.
   */
  handleContextMenuAction(event: { action: ContextMenuAction; node: FileNode }): void {
    console.log(`Action: '${event.action.id}' on node:`, event.node);
    // Future: Implement logic for new-file, delete, rename etc.
  }
}