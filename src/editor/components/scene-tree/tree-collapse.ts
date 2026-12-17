import { TreeNode } from './scene-node';

/**
 * Manages the collapsed state of nodes within the scene tree.
 * This state is kept separate from the node components because the tree structure
 * is rebuilt upon every scene change.
 */
export class TreeCollapseState {
  /** Branches bigger than this (a model's skeleton) start collapsed. */
  static readonly AUTO_COLLAPSE_DESCENDANTS = 10;

  private readonly byId = new Map<string, boolean>();

  /**
   * Checks if a given node is collapsed.
   * If the node's ID is not tracked, it defaults to collapsed if the node
   * has more descendants than AUTO_COLLAPSE_DESCENDANTS.
   * @param node The TreeNode to check.
   * @returns True if the node is explicitly collapsed or if it meets the auto-collapse criteria.
   */
  isCollapsed(node: TreeNode<unknown>): boolean {
    return this.byId.get(node.id) ?? TreeCollapseState.descendantCount(node) > TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS;
  }

  /**
   * Sets the collapsed state for a specific node ID.
   * @param id The unique identifier of the node.
   * @param collapsed The desired collapsed state (true for collapsed, false otherwise).
   */
  set(id: string, collapsed: boolean): void {
    this.byId.set(id, collapsed);
  }

  /**
   * Toggles the collapsed state of a node.
   * The new state is determined by the current state.
   * @param node The TreeNode whose state is to be toggled.
   */
  toggle(node: TreeNode<unknown>): void {
    this.set(node.id, !this.isCollapsed(node));
  }

  /**
   * Recursively counts the total number of descendants for a given node.
   * @param node The starting TreeNode.
   * @returns The total count of all children and their descendants.
   */
  static descendantCount(node: TreeNode<unknown>): number {
    return (node.children ?? []).reduce((n, c) => n + 1 + TreeCollapseState.descendantCount(c), 0);
  }
}

/** The scene tree's collapsed state (one tree in the editor). */
export const sceneTreeCollapse = new TreeCollapseState();