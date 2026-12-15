import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, ViewChild } from '@angular/core';
import { Icon } from 'src/app/components/icon/icon';
import { TreeNode } from '../scene-node';
import { OMEGA_ASSET_DRAG_TYPE } from '@editor/scene/texture-refs';
import { OMEGA_ENTITY_DRAG_TYPE } from '@editor/components/asset-explorer/asset-drag';
import { DropPosition, TREE_NODE_HOST } from './tree-node-host';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.scene_tree.tree_node');

/**
 * @type {import('./tree-node-host').AssetDrop}
 */
export type { AssetDrop } from './tree-node-host';

/**
 * @component
 * @description Represents a single node within the scene tree structure, handling user interactions like clicking, renaming, and dropping assets/nodes.
 */
@Component({
  selector: 'app-tree-node',
  imports: [Icon],
  templateUrl: './tree-node.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tree-node.scss',
})
export class TreeNodeComponent {
  protected readonly tr = tr;
  protected readonly host = inject(TREE_NODE_HOST);

  /**
   * @input node The data model representing the tree node.
   */
  @Input() node!: TreeNode<string>;

  /**
   * @viewChild renameInput Reference to the input element used for renaming the node.
   * @param input ElementRef<HTMLInputElement>|undefined The input element reference.
   */
  @ViewChild('renameInput') set renameInput(input: ElementRef<HTMLInputElement> | undefined) {
    // Focused and selected once, when it appears.
    if (input && input !== this.focusedInput) {
      this.focusedInput = input;
      // After the row is in the page (and the key that started the rename is done).
      setTimeout(() => {
        input.nativeElement.focus();
        input.nativeElement.select();
      });
    }
  }
  private focusedInput?: ElementRef<HTMLInputElement>;

  /**
   * @property dropPosition Stores the calculated position where a drop event occurred ('above', 'below', or 'inside').
   */
  dropPosition: DropPosition | null = null;

  /**
   * @getter hasChildren Checks if the current node has any children.
   * @returns {boolean} True if the node has children, false otherwise.
   */
  get hasChildren(): boolean {
    return !!this.node.children?.length;
  }

  /**
   * @getter collapsed Checks if the node is collapsed based on host state and its own state.
   * @returns {boolean} True if the node is collapsed.
   */
  get collapsed(): boolean {
    return !this.host.forceExpanded && this.host.isCollapsed(this.node);
  }

  /**
   * @getter renaming Checks if the current node is currently being renamed.
   * @returns {boolean} True if the node is in renaming mode.
   */
  get renaming(): boolean {
    return this.host.renamingId === this.node.id;
  }

  /**
   * @method toggleCollapsed Toggles the collapsed state of the node.
   * @param {MouseEvent} event The mouse event triggering the toggle.
   */
  toggleCollapsed(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleCollapsed(this.node);
  }

  /**
   * @method onClick Handles a single click event on the node.
   * @param {MouseEvent} event The mouse event.
   */
  onClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.renaming) this.host.nodeClicked(this.node, event);
  }

  /**
   * @method onDoubleClick Handles a double-click event on the node.
   * @param {MouseEvent} event The mouse event.
   */
  onDoubleClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.renaming) this.host.nodeDoubleClicked(this.node);
  }

  /**
   * @method onContextMenu Handles the context menu event for the node.
   * @param {MouseEvent} event The mouse event.
   */
  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.host.nodeContextMenu(this.node, event);
  }

  /**
   * @method onDeleteClick Handles the click event to delete the node.
   * @param {MouseEvent} event The mouse event.
   */
  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.host.nodeDeleted(this.node);
  }

  /**
   * @method onToggleHidden Handles the click event to toggle the node's hidden state.
   * @param {MouseEvent} event The mouse event.
   */
  onToggleHidden(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleHidden(this.node);
  }

  /**
   * @method onToggleLocked Handles the click event to toggle the node's locked state.
   * @param {MouseEvent} event The mouse event.
   */
  onToggleLocked(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleLocked(this.node);
  }

  /**
   * @method onRenameKey Handles keyboard events during renaming.
   * @param {KeyboardEvent} event The keyboard event.
   * @param {string} value The current value being edited.
   */
  onRenameKey(event: KeyboardEvent, value: string): void {
    event.stopPropagation();
    if (event.key === 'Enter') this.host.renameDone(this.node, value);
    else if (event.key === 'Escape') this.host.renameDone(this.node, null);
  }

  /**
   * @method onRenameBlur Handles the blur event when renaming is active.
   * @param {string} value The final value of the node name.
   */
  onRenameBlur(value: string): void {
    // After Enter or Escape the edit is already over: the host ignores this.
    if (this.renaming) this.host.renameDone(this.node, value);
  }

  /**
   * @method onDragStart Initiates the drag operation for the node.
   * @param {DragEvent} event The drag event.
   */
  onDragStart(event: DragEvent): void {
    if (this.renaming || !event.dataTransfer) return;
    event.dataTransfer.setData('application/json', JSON.stringify({ id: this.node.id, name: this.node.name }));
    // Dropped on the Asset Explorer, the entity is saved as a prefab.
    event.dataTransfer.setData(OMEGA_ENTITY_DRAG_TYPE, this.node.id);
    event.dataTransfer.effectAllowed = 'copyMove';
  }

  /**
   * @method onDragOver Calculates the drop position relative to the node row.
   * @param {DragEvent} event The drag event.
   */
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    // Measure the node row itself, not the icon/label under the pointer.
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const y = event.clientY - rect.top;
    this.dropPosition = y < rect.height / 3 ? 'above' : y > (rect.height / 3) * 2 ? 'below' : 'inside';
  }

  /**
   * @method onDragLeave Clears the drop position when the mouse leaves the node area.
   */
  onDragLeave(): void {
    this.dropPosition = null;
  }

  /**
   * @method onDrop Handles the drop event, processing either an asset or another node.
   * @param {DragEvent} event The drag event.
   */
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const dropPosition = this.dropPosition ?? 'inside';
    this.dropPosition = null;
    const assetJson = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (assetJson) {
      try {
        this.host.assetDropped({ assetId: JSON.parse(assetJson).id, targetNode: this.node, dropPosition });
      } catch {
        /* not an asset */
      }
      return;
    }
    const json = event.dataTransfer?.getData('application/json');
    if (!json) return;
    try {
      const draggedNode = JSON.parse(json);
      if (draggedNode?.id && draggedNode.id !== this.node.id) {
        this.host.nodeDropped({ draggedNode, targetNode: this.node, dropPosition });
      }
    } catch {
      /* not a tree node */
    }
  }
}