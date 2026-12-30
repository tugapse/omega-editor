/**
 * @fileoverview Changes to a graph, as pure functions: each returns a new
 * graph and leaves the one given alone, so the history can keep both.
 */
import { GraphGroup, GraphLink, GraphNode, NodeValue, PortRef, PortType, ShaderGraph } from './graph-types';
import { canConnect } from './port-types';
import { NodeRegistry } from '../nodes/node-registry';
import { wouldCycle } from '../compiler/graph-order';
import { groupsWithout } from './graph-groups';
import { freshId } from './fresh-id';
import { PendingWire, matchingPort } from './port-match';

export { freshId };

/** Adds a node of a kind; null when the kind is single and the graph has one. */
export function addNode(graph: ShaderGraph, type: string, x: number, y: number): { graph: ShaderGraph; id: string } | null {
  const def = NodeRegistry.get(type);
  if (!def || (def.single && graph.nodes.some((n) => n.type === type))) return null;
  const id = freshId('n', graph.nodes.map((n) => n.id));
  const node: GraphNode = { id, type, x: Math.round(x), y: Math.round(y), values: {} };
  return { graph: { ...graph, nodes: [...graph.nodes, node] }, id };
}

/**
 * Adds a node and immediately links it to a dropped wire (first compatible port).
 * Returns the updated graph as a single atomic edit, or null when the node cannot be added.
 */
export function addNodeAndConnect(
  graph: ShaderGraph, type: string, x: number, y: number, wire: PendingWire, types: ReadonlyMap<string, PortType>,
): { graph: ShaderGraph; id: string } | null {
  const added = addNode(graph, type, x, y);
  if (!added) return null;
  const def = NodeRegistry.get(type);
  const port = def ? matchingPort(def, wire) : null;
  if (!port) return added;
  const from = wire.side === 'out' ? wire.ref : { node: added.id, port };
  const to = wire.side === 'out' ? { node: added.id, port } : wire.ref;
  const linked = connect(added.graph, from, to, types);
  return 'graph' in linked ? { graph: linked.graph, id: added.id } : added;
}

/** Moves nodes by an offset. */
export function moveNodes(graph: ShaderGraph, ids: ReadonlySet<string>, dx: number, dy: number): ShaderGraph {
  return { ...graph, nodes: graph.nodes.map((n) => (ids.has(n.id) ? { ...n, x: Math.round(n.x + dx), y: Math.round(n.y + dy) } : n)) };
}

/** Removes nodes and their links; the single output is kept. */
export function removeNodes(graph: ShaderGraph, ids: ReadonlySet<string>): ShaderGraph {
  const gone = new Set([...ids].filter((id) => !NodeRegistry.get(graph.nodes.find((n) => n.id === id)?.type ?? '')?.permanent));
  const groups = groupsWithout(graph.groups, gone);
  return {
    nodes: graph.nodes.filter((n) => !gone.has(n.id)),
    links: graph.links.filter((l) => !gone.has(l.from.node) && !gone.has(l.to.node)),
    ...(groups.length ? { groups } : {}),
  };
}

/** Why a link cannot be made, or null when it can. */
export type ConnectRefusal = 'same_node' | 'cycle' | 'types' | 'unknown';

/**
 * Links an output to an input, replacing the input's link.
 * @param types The current type of each port by "node:port" (resolved by the compiler), for dynamic ports.
 */
export function connect(graph: ShaderGraph, from: PortRef, to: PortRef, types: ReadonlyMap<string, PortType>): { graph: ShaderGraph } | { refused: ConnectRefusal } {
  const fromNode = graph.nodes.find((n) => n.id === from.node), toNode = graph.nodes.find((n) => n.id === to.node);
  const fromPort = fromNode && NodeRegistry.forNode(fromNode)?.outputs.find((p) => p.id === from.port);
  const toPort = toNode && NodeRegistry.forNode(toNode)?.inputs.find((p) => p.id === to.port);
  if (!fromPort || !toPort) return { refused: 'unknown' };
  if (from.node === to.node) return { refused: 'same_node' };
  const fromType = fromPort.type === 'dynamic' ? types.get(`${from.node}:${from.port}`) ?? 'float' : fromPort.type;
  const toType = toPort.type === 'dynamic' ? 'float' : toPort.type;
  if (!canConnect(fromType, toType)) return { refused: 'types' };
  const others = { ...graph, links: graph.links.filter((l) => !(l.to.node === to.node && l.to.port === to.port)) };
  if (wouldCycle(others, from.node, to.node)) return { refused: 'cycle' };
  const link: GraphLink = { id: freshId('l', graph.links.map((l) => l.id)), from: { ...from }, to: { ...to } };
  return { graph: { ...others, links: [...others.links, link] } };
}

/** Removes the link into an input. */
export function disconnect(graph: ShaderGraph, to: PortRef): ShaderGraph {
  return { ...graph, links: graph.links.filter((l) => !(l.to.node === to.node && l.to.port === to.port)) };
}

/** Sets a value of a node (an unlinked input's or a setting's). */
export function setValue(graph: ShaderGraph, nodeId: string, key: string, value: NodeValue): ShaderGraph {
  return { ...graph, nodes: graph.nodes.map((n) => (n.id === nodeId ? { ...n, values: { ...n.values, [key]: value } } : n)) };
}

/** Some nodes, the links between them and the groups wholly among them, to paste elsewhere. */
export interface GraphClip {
  nodes: GraphNode[];
  links: GraphLink[];
  groups?: GraphGroup[];
}

/** Copies nodes and the links among them (not the single output). */
export function copyNodes(graph: ShaderGraph, ids: ReadonlySet<string>): GraphClip {
  const nodes = graph.nodes.filter((n) => ids.has(n.id) && !NodeRegistry.get(n.type)?.single);
  const kept = new Set(nodes.map((n) => n.id));
  const groups = (graph.groups ?? []).filter((g) => g.nodes.every((id) => kept.has(id)));
  return structuredClone({ nodes, links: graph.links.filter((l) => kept.has(l.from.node) && kept.has(l.to.node)), groups });
}

/** Pastes a clip with new ids, moved by an offset; returns the new nodes' ids. */
export function pasteClip(graph: ShaderGraph, clip: GraphClip, dx: number, dy: number): { graph: ShaderGraph; ids: string[] } {
  const taken = graph.nodes.map((n) => n.id);
  const rename = new Map<string, string>();
  const nodes = clip.nodes.map((n) => {
    const id = freshId('n', [...taken, ...rename.values()]);
    rename.set(n.id, id);
    return { ...structuredClone(n), id, x: n.x + dx, y: n.y + dy };
  });
  const linkIds = graph.links.map((l) => l.id);
  const links = clip.links.map((l) => {
    const id = freshId('l', linkIds);
    linkIds.push(id);
    return { id, from: { node: rename.get(l.from.node)!, port: l.from.port }, to: { node: rename.get(l.to.node)!, port: l.to.port } };
  });
  const groupIds = (graph.groups ?? []).map((g) => g.id);
  const groups = (clip.groups ?? []).map((g) => {
    const id = freshId('g', groupIds);
    groupIds.push(id);
    return { id, title: g.title, nodes: g.nodes.map((n) => rename.get(n)!).filter(Boolean) };
  });
  const allGroups = [...(graph.groups ?? []), ...groups];
  return {
    graph: { ...graph, nodes: [...graph.nodes, ...nodes], links: [...graph.links, ...links], ...(allGroups.length ? { groups: allGroups } : {}) },
    ids: nodes.map((n) => n.id),
  };
}
