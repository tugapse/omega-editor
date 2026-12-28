import { GraphLink, GraphNode, ShaderGraph } from '../model/graph-types';
import { wouldCycleInLinks } from '../../node-graph/model/graph-order';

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
 * @param rootIds The nodes to start from (the outputs).
 */
export function orderFrom(graph: ShaderGraph, ...rootIds: string[]): NodeOrder {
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
  rootIds.forEach(visit);
  return cycle.length ? { order: [], cycle } : { order, cycle };
}

/**
 * Whether linking `from` to `to` would close a cycle: `from` already reads `to`.
 * @param graph The graph.
 * @param from The node whose output would be linked.
 * @param to The node whose input would take it.
 */
export function wouldCycle(graph: ShaderGraph, from: string, to: string): boolean {
  return wouldCycleInLinks(graph.links, from, to);
}
