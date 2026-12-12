import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { SceneEntity } from 'omega-game-engine';
import { Icon } from 'src/app/components/icon/icon';
import { TreeNode } from '../scene-node';
import { OMEGA_ASSET_DRAG_TYPE } from '@editor/scene/texture-refs';
import { OMEGA_ENTITY_DRAG_TYPE } from '@editor/components/asset-explorer/asset-drag';
import { scoped } from '../../../../i18n/i18n';

const tr = scoped('editor.scene_tree.tree_node');

/** An asset dropped on a tree node, and where relative to it. */
export interface AssetDrop<T> {
  assetId: string;
  targetNode: TreeNode<T>;
  dropPosition: 'above' | 'below' | 'inside';
}

@Component({
  selector: 'app-tree-node',
  imports: [Icon],
  templateUrl: './tree-node.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './tree-node.scss',
})
export class TreeNodeComponent<T> {
  protected readonly tr = tr;

  @Input() node!: TreeNode<T>;
  @Input() selectedNodeId: string = '';

  @Output() nodeDropped = new EventEmitter<{
    draggedNode: TreeNode<T>;
    targetNode: TreeNode<T>;
    dropPosition: 'above' | 'below' | 'inside';
  }>();
  /** A prefab or model dragged from the Asset Explorer was dropped here. */
  @Output() assetDropped = new EventEmitter<AssetDrop<T>>();
  @Output() visibilityChange = new EventEmitter<TreeNode<T>>();
  @Output() nodeSelected = new EventEmitter<TreeNode<T>>();
  /** Double-clicked: the viewport frames it. */
  @Output() nodeFocused = new EventEmitter<TreeNode<T>>();
  @Output() nodeDeleted = new EventEmitter<TreeNode<T>>();
  /** Right-clicked: the tree opens its context menu there. */
  @Output() nodeContextMenu = new EventEmitter<{ node: TreeNode<T>; event: MouseEvent }>();

  /** Collapsed state by node id; kept here because the tree is rebuilt on every scene change. */
  private static collapsedById = new Map<string, boolean>();
  /** Branches bigger than this (a model's skeleton) start collapsed. */
  static readonly AUTO_COLLAPSE_DESCENDANTS = 10;

  get hasChildren(): boolean {
    return !!this.node.children?.length;
  }

  get collapsed(): boolean {
    const stored = TreeNodeComponent.collapsedById.get(this.node.id);
    return stored ?? TreeNodeComponent.descendants(this.node) > TreeNodeComponent.AUTO_COLLAPSE_DESCENDANTS;
  }

  toggleCollapsed(event: MouseEvent): void {
    event.stopPropagation();
    TreeNodeComponent.collapsedById.set(this.node.id, !this.collapsed);
  }

  private static descendants(node: TreeNode<unknown>): number {
    return (node.children ?? []).reduce((n, c) => n + 1 + TreeNodeComponent.descendants(c), 0);
  }

  isDropAbove = false;
  isDropBelow = false;
  isDropInside = false;

  onDeleteClick(node: TreeNode<T>, event: MouseEvent) {
    event.stopPropagation();
    this.nodeDeleted.emit(node);
  }

  onChildDeleted(node: TreeNode<T>) {
    this.nodeDeleted.emit(node);
  }

  onDragStart(event: DragEvent): void {
    if (event.dataTransfer) {
      event.dataTransfer.setData('application/json', JSON.stringify(this.node));
      // Dropped on the Asset Explorer, the entity is saved as a prefab.
      event.dataTransfer.setData(OMEGA_ENTITY_DRAG_TYPE, this.node.id);
      event.dataTransfer.effectAllowed = 'copyMove';
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    // Measure the node row itself, not the icon/label under the pointer.
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const y = event.clientY - rect.top;

    this.isDropAbove = false;
    this.isDropBelow = false;
    this.isDropInside = false;

    if (y < rect.height / 3) {
      this.isDropAbove = true;
    } else if (y > (rect.height / 3) * 2) {
      this.isDropBelow = true;
    } else {
      this.isDropInside = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    this.isDropAbove = false;
    this.isDropBelow = false;
    this.isDropInside = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();

    const dropPosition = this.isDropAbove ? 'above' : this.isDropBelow ? 'below' : 'inside';
    const assetJson = event.dataTransfer?.getData(OMEGA_ASSET_DRAG_TYPE);
    if (assetJson) {
      try {
        this.assetDropped.emit({ assetId: JSON.parse(assetJson).id, targetNode: this.node, dropPosition });
      } catch {
        /* not an asset */
      }
    } else if (event.dataTransfer?.getData('application/json')) {
      const draggedNode = JSON.parse(
        event.dataTransfer.getData('application/json'),
      );
      if (draggedNode && draggedNode.id !== this.node.id) {
        this.nodeDropped.emit({
          draggedNode,
          targetNode: this.node,
          dropPosition,
        });
      }
    }
    this.isDropAbove = false;
    this.isDropBelow = false;
    this.isDropInside = false;
  }

  onChildAssetDropped(event: AssetDrop<T>): void {
    this.assetDropped.emit(event);
  }

  onChildDropped(event: {
    draggedNode: TreeNode<T>;
    targetNode: TreeNode<T>;
    dropPosition: 'above' | 'below' | 'inside';
  }): void {
    this.nodeDropped.emit(event);
  }

  onNodeClick(node: TreeNode<T>) {
    if (node && node.id != this.selectedNodeId) {
      console.debug('selected node', node);
      this.nodeSelected.emit(node);
    }
  }

  onDoubleClick(node: TreeNode<T>, event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.onNodeClick(node);
    this.nodeFocused.emit(node);
  }

  onContextMenu(node: TreeNode<T>, event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.onNodeClick(node);
    this.nodeContextMenu.emit({ node, event });
  }

  onMouseUp(node: TreeNode<T>, event: any) {
    console.debug('Node mouse up', node);
    this.onNodeClick(node);
    event.preventDefault();
    event.stopPropagation();
  }
}
