import { InjectionToken } from "@angular/core";
import { TreeNode } from "../scene-node";

/**
 * Defines the possible positions where a node can be dropped relative to a target node.
 * @readonly
 * @enum {string}
 */
export type DropPosition = "above" | "below" | "inside";

/**
 * Interface representing a node that has been dragged from one location and dropped onto another.
 * @template T The type of data held by the nodes.
 * @interface
 */
export interface NodeDrop<T> {
  /** The node that was dragged. */
  draggedNode: TreeNode<T>;
  /** The node that received the drop event. */
  targetNode: TreeNode<T>;
  /** The specific position relative to the target node where the drop occurred. */
  dropPosition: DropPosition;
}

/**
 * Interface representing an asset dropped from the Asset Explorer onto a tree node,
 * specifying where it should be placed relative to that node.
 * @template T The type of data held by the nodes.
 * @interface
 */
export interface AssetDrop<T> {
  /** The unique identifier of the asset being dropped. */
  assetId: string;
  /** The node that received the asset drop event. */
  targetNode: TreeNode<T>;
  /** The specific position relative to the target node where the asset should be placed. */
  dropPosition: DropPosition;
}

/**
 * Defines the contract that a tree node must implement to interact with its parent tree structure.
 * This allows nodes to communicate directly with the tree rather than propagating events up the hierarchy.
 * @template T The type of data held by the nodes.
 * @interface
 */
export interface TreeNodeHost<T = string> {
  /**
   * Indicates whether every node should be displayed as open, typically used when the tree is filtered.
   * @readonly
   * @type {boolean}
   */
  readonly forceExpanded: boolean;
  /**
   * The ID of the node currently undergoing a renaming operation, or null if none is active.
   * @readonly
   * @type {string | null}
   */
  readonly renamingId: string | null;
  /**
   * Checks if a node with the given ID is currently selected.
   * @param {string} id The ID of the node to check.
   * @returns {boolean} True if the node is selected, false otherwise.
   */
  isSelected(id: string): boolean;
  /**
   * Checks if a specific node is currently collapsed.
   * @param {TreeNode<T>} node The node to check.
   * @returns {boolean} True if the node is collapsed, false otherwise.
   */
  isCollapsed(node: TreeNode<T>): boolean;
  /**
   * Toggles the collapsed state of a given node.
   * @param {TreeNode<T>} node The node whose state should be toggled.
   */
  toggleCollapsed(node: TreeNode<T>): void;
  /**
   * Checks if a node with the given ID is hidden from view.
   * @param {string} id The ID of the node to check.
   * @returns {boolean} True if the node is hidden, false otherwise.
   */
  isHidden(id: string): boolean;
  /**
   * Checks if a node with the given ID is locked and cannot be interacted with in the viewport.
   * @param {string} id The ID of the node to check.
   * @returns {boolean} True if the node is locked, false otherwise.
   */
  isLocked(id: string): boolean;
  /**
   * Toggles the visibility state of a given node.
   * @param {TreeNode<T>} node The node whose visibility should be toggled.
   */
  toggleHidden(node: TreeNode<T>): void;
  /**
   * Toggles the locked state of a given node.
   * @param {TreeNode<T>} node The node whose lock state should be toggled.
   */
  toggleLocked(node: TreeNode<T>): void;
  /**
   * Handles a click event on a specific tree node.
   * @param {TreeNode<T>} node The node that was clicked.
   * @param {MouseEvent} event The mouse event object.
   */
  nodeClicked(node: TreeNode<T>, event: MouseEvent): void;
  /**
   * Handles a double-click event on a specific tree node.
   * @param {TreeNode<T>} node The node that was double-clicked.
   * @param {MouseEvent} event The mouse event object.
   */
  nodeDoubleClicked(node: TreeNode<T>): void;
  /**
   * Handles the context menu event (right-click) on a specific tree node.
   * @param {TreeNode<T>} node The node that was right-clicked.
   * @param {MouseEvent} event The mouse event object.
   */
  nodeContextMenu(node: TreeNode<T>, event: MouseEvent): void;
  /**
   * Handles the event when a node is deleted from the tree.
   * @param {TreeNode<T>} node The node that was deleted.
   */
  nodeDeleted(node: TreeNode<T>): void;
  /**
   * Handles the event when a node is dropped onto another node.
   * @param {NodeDrop<T>} drop The drop event details.
   */
  nodeDropped(drop: NodeDrop<T>): void;
  /**
   * Handles the event when an asset is dropped onto a tree node.
   * @param {AssetDrop<T>} drop The asset drop event details.
   */
  assetDropped(drop: AssetDrop<T>): void;
  /**
   * Notifies the tree when a node's name editing is complete, providing the new name or null if cancelled.
   * @param {TreeNode<T>} node The node whose name was edited.
   * @param {string | null} name The new name, or null if the edit was cancelled.
   */
  renameDone(node: TreeNode<T>, name: string | null): void;
}

/**
 * Injection token used to provide the implementation of the TreeNodeHost contract to components.
 * @type {InjectionToken<TreeNodeHost>}
 */
export const TREE_NODE_HOST = new InjectionToken<TreeNodeHost>(
  "TREE_NODE_HOST",
);
