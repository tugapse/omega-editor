import { InjectionToken } from '@angular/core';
import { TreeNode } from '../scene-node';

export type DropPosition = 'above' | 'below' | 'inside';

/** An entity node dropped on another. */
export interface NodeDrop<T> {
  draggedNode: TreeNode<T>;
  targetNode: TreeNode<T>;
  dropPosition: DropPosition;
}

/** A prefab or model from the Asset Explorer dropped on a tree node, and where relative to it. */
export interface AssetDrop<T> {
  assetId: string;
  targetNode: TreeNode<T>;
  dropPosition: DropPosition;
}

/**
 * What a tree node asks of the tree it is in. The nodes are recursive, so
 * they call the tree directly instead of passing every event up each level.
 */
export interface TreeNodeHost<T = string> {
  /** Every node is shown open (while the tree is filtered). */
  readonly forceExpanded: boolean;
  /** The node whose name is being edited, if any. */
  readonly renamingId: string | null;
  isSelected(id: string): boolean;
  isCollapsed(node: TreeNode<T>): boolean;
  toggleCollapsed(node: TreeNode<T>): void;
  /** Hidden in the editor's views (an editor-only flag). */
  isHidden(id: string): boolean;
  /** Cannot be picked in the viewport (an editor-only flag). */
  isLocked(id: string): boolean;
  toggleHidden(node: TreeNode<T>): void;
  toggleLocked(node: TreeNode<T>): void;
  nodeClicked(node: TreeNode<T>, event: MouseEvent): void;
  nodeDoubleClicked(node: TreeNode<T>): void;
  nodeContextMenu(node: TreeNode<T>, event: MouseEvent): void;
  nodeDeleted(node: TreeNode<T>): void;
  nodeDropped(drop: NodeDrop<T>): void;
  assetDropped(drop: AssetDrop<T>): void;
  /** The new name, or null when the edit was cancelled. */
  renameDone(node: TreeNode<T>, name: string | null): void;
}

export const TREE_NODE_HOST = new InjectionToken<TreeNodeHost>('TREE_NODE_HOST');
