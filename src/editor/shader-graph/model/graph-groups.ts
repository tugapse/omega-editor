/**
 * @fileoverview Groups of a graph, as pure functions like the other edits.
 * A node is in one group at most; a group left with no nodes is gone.
 */
import { GraphGroup, ShaderGraph } from './graph-types';
import { freshId } from './fresh-id';

/** The longest title a group keeps. */
export const GROUP_TITLE_MAX = 80;

/** The groups without the given nodes; groups left empty are dropped. */
export function groupsWithout(groups: readonly GraphGroup[] | undefined, ids: ReadonlySet<string>): GraphGroup[] {
  return (groups ?? [])
    .map((g) => ({ ...g, nodes: g.nodes.filter((id) => !ids.has(id)) }))
    .filter((g) => g.nodes.length > 0);
}

/** The graph with its groups replaced; no `groups` field when there are none. */
function withGroups(graph: ShaderGraph, groups: GraphGroup[]): ShaderGraph {
  const { groups: _old, ...rest } = graph;
  return groups.length ? { ...rest, groups } : rest;
}

/**
 * Puts nodes in a new group, taking them out of the groups they were in.
 * @returns null when none of the ids is a node of the graph.
 */
export function groupNodes(graph: ShaderGraph, ids: ReadonlySet<string>, title: string): { graph: ShaderGraph; id: string } | null {
  const nodes = graph.nodes.filter((n) => ids.has(n.id)).map((n) => n.id);
  if (!nodes.length) return null;
  const groups = groupsWithout(graph.groups, new Set(nodes));
  const id = freshId('g', (graph.groups ?? []).map((g) => g.id));
  return { graph: withGroups(graph, [...groups, { id, title: cleanTitle(title), nodes }]), id };
}

/** Removes a group; its nodes stay where they are. */
export function ungroup(graph: ShaderGraph, groupId: string): ShaderGraph {
  return withGroups(graph, (graph.groups ?? []).filter((g) => g.id !== groupId));
}

/** Renames a group. */
export function renameGroup(graph: ShaderGraph, groupId: string, title: string): ShaderGraph {
  return withGroups(graph, (graph.groups ?? []).map((g) => (g.id === groupId ? { ...g, title: cleanTitle(title) } : g)));
}

/** The group a node is in. */
export function groupOf(graph: ShaderGraph, nodeId: string): GraphGroup | null {
  return graph.groups?.find((g) => g.nodes.includes(nodeId)) ?? null;
}

/** A title as a group keeps it: one line, trimmed, not too long. */
export function cleanTitle(title: string): string {
  return title.replace(/\s+/g, ' ').trim().slice(0, GROUP_TITLE_MAX);
}
