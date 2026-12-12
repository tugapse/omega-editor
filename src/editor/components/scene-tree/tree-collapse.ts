import { TreeNode } from './scene-node';

/**
 * Which tree nodes are collapsed, by node id. Kept apart from the node
 * components because the tree is rebuilt on every scene change.
 */
export class TreeCollapseState {
  /** Branches bigger than this (a model's skeleton) start collapsed. */
  static readonly AUTO_COLLAPSE_DESCENDANTS = 10;

  private readonly byId = new Map<string, boolean>();

  isCollapsed(node: TreeNode<unknown>): boolean {
    return this.byId.get(node.id) ?? descendantCount(node) > TreeCollapseState.AUTO_COLLAPSE_DESCENDANTS;
  }

  set(id: string, collapsed: boolean): void {
    this.byId.set(id, collapsed);
  }

  toggle(node: TreeNode<unknown>): void {
    this.set(node.id, !this.isCollapsed(node));
  }
}

export function descendantCount(node: TreeNode<unknown>): number {
  return (node.children ?? []).reduce((n, c) => n + 1 + descendantCount(c), 0);
}

/** The scene tree's collapsed state (one tree in the editor). */
export const sceneTreeCollapse = new TreeCollapseState();
