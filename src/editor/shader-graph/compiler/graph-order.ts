import { GraphLink, GraphNode, ShaderGraph } from '../model/graph-types';

/** The link into each input, by "node:port". */
export function linksByInput(graph: ShaderGraph): Map<string, GraphLink> {
  return new Map(graph.links.map((l) => [`${l.to.node}:${l.to.port}`, l]));
}

/** The nodes an output needs, each after the nodes it reads; or the nodes of a cycle. */
export interface NodeOrder {
  order: GraphNode[];
  /** Nodes on a cycle the output reaches; empty when there is none. */
  cycle: string[];
}

/**
 * The nodes the root reads, directly or not, in an order where every node
 * comes after those it reads. Nodes the root does not reach are left out.
 * @param graph The graph.
 * @param rootId The node to start from (the output).
 */
export function orderFrom(graph: ShaderGraph, rootId: string): NodeOrder {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const sources = new Map<string, string[]>();
  for (const l of graph.links) {
    if (!byId.has(l.from.node)) continue;
    const list = sources.get(l.to.node) ?? [];
    list.push(l.from.node);
    sources.set(l.to.node, list);
  }
  const order: GraphNode[] = [];
  const state = new Map<string, 'visiting' | 'done'>();
  const path: string[] = [];
  let cycle: string[] = [];
  const visit = (id: string): void => {
    if (cycle.length || state.get(id) === 'done') return;
    if (state.get(id) === 'visiting') {
      cycle = path.slice(path.indexOf(id));
      return;
    }
    state.set(id, 'visiting');
    path.push(id);
    for (const from of sources.get(id) ?? []) visit(from);
    path.pop();
    state.set(id, 'done');
    const node = byId.get(id);
    if (node) order.push(node);
  };
  visit(rootId);
  return cycle.length ? { order: [], cycle } : { order, cycle };
}

/**
 * Whether linking `from` to `to` would close a cycle: `from` already reads `to`.
 * @param graph The graph.
 * @param from The node whose output would be linked.
 * @param to The node whose input would take it.
 */
export function wouldCycle(graph: ShaderGraph, from: string, to: string): boolean {
  if (from === to) return true;
  const sources = new Map<string, string[]>();
  for (const l of graph.links) sources.set(l.to.node, [...(sources.get(l.to.node) ?? []), l.from.node]);
  const seen = new Set<string>();
  const stack = [from];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(sources.get(id) ?? []));
  }
  return false;
}
