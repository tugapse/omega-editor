import { TreeNode } from './scene-node';

/** A node as listed on screen: top to bottom, with its parent's id. */
export interface ListedNode<T> {
  node: TreeNode<T>;
  parentId: string | null;
}

/** The nodes on screen, top to bottom: the children of collapsed nodes are left out. */
export function listedNodes<T>(
  nodes: TreeNode<T>[],
  isCollapsed: (node: TreeNode<T>) => boolean,
  parentId: string | null = null,
  out: ListedNode<T>[] = [],
): ListedNode<T>[] {
  for (const node of nodes) {
    out.push({ node, parentId });
    if (node.children?.length && !isCollapsed(node)) listedNodes(node.children, isCollapsed, node.id, out);
  }
  return out;
}

/**
 * The nodes whose name has `query` (case ignored), with the nodes above them
 * so they keep their place; a node that matches keeps only the children that
 * match too. An empty query keeps everything.
 */
export function filterTree<T>(nodes: TreeNode<T>[], query: string): TreeNode<T>[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;
  const result: TreeNode<T>[] = [];
  for (const node of nodes) {
    const children = node.children ? filterTree(node.children, q) : [];
    if (node.name.toLowerCase().includes(q) || children.length) {
      result.push({ ...node, children: children.length ? children : undefined });
    }
  }
  return result;
}

/** The ids listed from `fromId` to `toId`, both included, in screen order (empty if either is not listed). */
export function idsBetween<T>(listed: ListedNode<T>[], fromId: string, toId: string): string[] {
  const a = listed.findIndex((l) => l.node.id === fromId);
  const b = listed.findIndex((l) => l.node.id === toId);
  if (a < 0 || b < 0) return [];
  const [start, end] = a <= b ? [a, b] : [b, a];
  return listed.slice(start, end + 1).map((l) => l.node.id);
}
