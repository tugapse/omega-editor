import { ChangeDetectionStrategy, Component, ElementRef, inject, Input, ViewChild } from '@angular/core';
import { Icon } from 'src/app/components/icon/icon';
import { TreeNode } from '../scene-node';
import { OMEGA_ASSET_DRAG_TYPE } from '@editor/scene/texture-refs';
import { OMEGA_ENTITY_DRAG_TYPE } from '@editor/components/asset-explorer/asset-drag';
import { DropPosition, TREE_NODE_HOST } from './tree-node-host';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.scene_tree.tree_node');

export type { AssetDrop } from './tree-node-host';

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

  @Input() node!: TreeNode<string>;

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

  dropPosition: DropPosition | null = null;

  get hasChildren(): boolean {
    return !!this.node.children?.length;
  }

  get collapsed(): boolean {
    return !this.host.forceExpanded && this.host.isCollapsed(this.node);
  }

  get renaming(): boolean {
    return this.host.renamingId === this.node.id;
  }

  toggleCollapsed(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleCollapsed(this.node);
  }

  onClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.renaming) this.host.nodeClicked(this.node, event);
  }

  onDoubleClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.renaming) this.host.nodeDoubleClicked(this.node);
  }

  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.host.nodeContextMenu(this.node, event);
  }

  onDeleteClick(event: MouseEvent): void {
    event.stopPropagation();
    this.host.nodeDeleted(this.node);
  }

  onToggleHidden(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleHidden(this.node);
  }

  onToggleLocked(event: MouseEvent): void {
    event.stopPropagation();
    this.host.toggleLocked(this.node);
  }

  onRenameKey(event: KeyboardEvent, value: string): void {
    event.stopPropagation();
    if (event.key === 'Enter') this.host.renameDone(this.node, value);
    else if (event.key === 'Escape') this.host.renameDone(this.node, null);
  }

  onRenameBlur(value: string): void {
    // After Enter or Escape the edit is already over: the host ignores this.
    if (this.renaming) this.host.renameDone(this.node, value);
  }

  onDragStart(event: DragEvent): void {
    if (this.renaming || !event.dataTransfer) return;
    event.dataTransfer.setData('application/json', JSON.stringify({ id: this.node.id, name: this.node.name }));
    // Dropped on the Asset Explorer, the entity is saved as a prefab.
    event.dataTransfer.setData(OMEGA_ENTITY_DRAG_TYPE, this.node.id);
    event.dataTransfer.effectAllowed = 'copyMove';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    // Measure the node row itself, not the icon/label under the pointer.
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const y = event.clientY - rect.top;
    this.dropPosition = y < rect.height / 3 ? 'above' : y > (rect.height / 3) * 2 ? 'below' : 'inside';
  }

  onDragLeave(): void {
    this.dropPosition = null;
  }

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
