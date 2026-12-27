/**
 * @fileoverview Pure edit operations for VisualScriptGraph: nodes, exec/data
 * links (with distinct cardinality rules), variables, and clipboard.
 */
import { freshId } from '../../node-graph/model/fresh-id';
import { groupsWithout } from '../../node-graph/model/graph-groups';
import { wouldCycleInLinks } from '../../node-graph/model/graph-order';
import { VsNodeRegistry } from '../nodes/vs-node-registry';
import {
  GraphLink, PortRef, ScriptVariable, VisualScriptGraph, VsClip, VsDataType, VsNode, VsValue,
  canConnectTypes, defaultValueFor, isExecType,
} from './vs-types';

export type VsConnectRefusal = 'same_node' | 'cycle' | 'types' | 'unknown';

/** Adds a node; returns null when the kind is single and already present. */
export function addVsNode(
  graph: VisualScriptGraph,
  type: string,
  x: number,
  y: number,
  initialValues?: Record<string, VsValue>,
): { graph: VisualScriptGraph; id: string } | null {
  const def = VsNodeRegistry.get(type);
  if (!def || (def.single && graph.nodes.some((n) => n.type === type))) return null;
  const id = freshId('n', graph.nodes.map((n) => n.id));
  const values: Record<string, VsValue> = { ...(initialValues ?? {}) };
  // Default variable nodes to the first declared variable when available.
  if ((type === 'var.get' || type === 'var.set') && !values['variable'] && graph.variables.length) {
    values['variable'] = graph.variables[0]!.id;
  }
  const node: VsNode = { id, type, x: Math.round(x), y: Math.round(y), values };
  return { graph: { ...graph, nodes: [...graph.nodes, node] }, id };
}

/** Moves nodes by an offset. */
export function moveVsNodes(graph: VisualScriptGraph, ids: ReadonlySet<string>, dx: number, dy: number): VisualScriptGraph {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => (ids.has(n.id) ? { ...n, x: Math.round(n.x + dx), y: Math.round(n.y + dy) } : n)),
  };
}

/** Removes nodes and any links connected to them. */
export function removeVsNodes(graph: VisualScriptGraph, ids: ReadonlySet<string>): VisualScriptGraph {
  const gone = new Set([...ids]);
  const groups = groupsWithout(graph.groups, gone);
  return {
    ...graph,
    nodes: graph.nodes.filter((n) => !gone.has(n.id)),
    links: graph.links.filter((l) => !gone.has(l.from.node) && !gone.has(l.to.node)),
    ...(groups.length ? { groups } : {}),
  };
}

/**
 * Connects an output port to an input port:
 * - Data ports: 1 output -> N inputs; 1 input <- at most 1 output (replaces input's link).
 * - Exec ports: 1 output -> at most 1 input (replaces output's link); 1 input <- N outputs.
 */
export function connectVsPorts(
  graph: VisualScriptGraph,
  from: PortRef,
  to: PortRef,
): { graph: VisualScriptGraph } | { refused: VsConnectRefusal } {
  const fromNode = graph.nodes.find((n) => n.id === from.node);
  const toNode = graph.nodes.find((n) => n.id === to.node);
  const fromPort = fromNode && VsNodeRegistry.forNode(fromNode, graph)?.outputs.find((p) => p.id === from.port);
  const toPort = toNode && VsNodeRegistry.forNode(toNode, graph)?.inputs.find((p) => p.id === to.port);
  if (!fromPort || !toPort) return { refused: 'unknown' };
  if (from.node === to.node) return { refused: 'same_node' };
  if (!canConnectTypes(fromPort.type, toPort.type)) return { refused: 'types' };

  const exec = isExecType(fromPort.type);
  const remaining = exec
    ? graph.links.filter((l) => !(l.from.node === from.node && l.from.port === from.port))
    : graph.links.filter((l) => !(l.to.node === to.node && l.to.port === to.port));

  // Prevent duplicate identical links.
  if (remaining.some((l) => l.from.node === from.node && l.from.port === from.port && l.to.node === to.node && l.to.port === to.port)) {
    return { graph };
  }

  // Prevent cycles within the same link domain (exec or data).
  const sameDomain = remaining.filter((l) => {
    const fn = graph.nodes.find((n) => n.id === l.from.node);
    const fp = fn && VsNodeRegistry.forNode(fn, graph)?.outputs.find((p) => p.id === l.from.port);
    return fp ? isExecType(fp.type) === exec : false;
  });
  if (wouldCycleInLinks(sameDomain, from.node, to.node)) return { refused: 'cycle' };

  const link: GraphLink = { id: freshId('l', graph.links.map((l) => l.id)), from: { ...from }, to: { ...to } };
  return { graph: { ...graph, links: [...remaining, link] } };
}

/** Removes any link entering an input port. */
export function disconnectVsInput(graph: VisualScriptGraph, to: PortRef): VisualScriptGraph {
  return { ...graph, links: graph.links.filter((l) => !(l.to.node === to.node && l.to.port === to.port)) };
}

/** Removes any link leaving an output port. */
export function disconnectVsOutput(graph: VisualScriptGraph, from: PortRef): VisualScriptGraph {
  return { ...graph, links: graph.links.filter((l) => !(l.from.node === from.node && l.from.port === from.port)) };
}

/** Updates a single inline value or setting on a node. */
export function setVsNodeValue(graph: VisualScriptGraph, nodeId: string, key: string, value: VsValue): VisualScriptGraph {
  return {
    ...graph,
    nodes: graph.nodes.map((n) => (n.id === nodeId ? { ...n, values: { ...n.values, [key]: value } } : n)),
  };
}

/** Adds a new variable to the script. */
export function addVsVariable(
  graph: VisualScriptGraph,
  type: Exclude<VsDataType, 'any'> = 'number',
  exposed = true,
): { graph: VisualScriptGraph; id: string } {
  const id = freshId('v', graph.variables.map((v) => v.id));
  const takenNames = new Set(graph.variables.map((v) => v.name));
  let name = 'value';
  for (let i = 1; takenNames.has(name); i++) name = `value${i}`;
  const variable: ScriptVariable = { id, name, type, exposed, defaultValue: defaultValueFor(type) };
  return { graph: { ...graph, variables: [...graph.variables, variable] }, id };
}

/** Updates fields of an existing variable; resets defaultValue when its type changes. */
export function updateVsVariable(
  graph: VisualScriptGraph,
  id: string,
  patch: Partial<Omit<ScriptVariable, 'id'>>,
): VisualScriptGraph {
  return {
    ...graph,
    variables: graph.variables.map((v) => {
      if (v.id !== id) return v;
      const nextType = patch.type ?? v.type;
      const defaultValue = patch.type && patch.type !== v.type ? defaultValueFor(nextType) : (patch.defaultValue ?? v.defaultValue);
      return { ...v, ...patch, type: nextType, defaultValue };
    }),
  };
}

/** Removes a variable from the script. */
export function removeVsVariable(graph: VisualScriptGraph, id: string): VisualScriptGraph {
  return { ...graph, variables: graph.variables.filter((v) => v.id !== id) };
}

/** Copies selected nodes (excluding single event nodes) and internal links. */
export function copyVsNodes(graph: VisualScriptGraph, ids: ReadonlySet<string>): VsClip {
  const nodes = graph.nodes.filter((n) => ids.has(n.id) && !VsNodeRegistry.get(n.type)?.single);
  const kept = new Set(nodes.map((n) => n.id));
  const groups = (graph.groups ?? []).filter((g) => g.nodes.every((id) => kept.has(id)));
  return structuredClone({
    nodes,
    links: graph.links.filter((l) => kept.has(l.from.node) && kept.has(l.to.node)),
    ...(groups.length ? { groups } : {}),
  });
}

/** Pastes a clipboard slice with fresh ids offset by `(dx, dy)`. */
export function pasteVsClip(graph: VisualScriptGraph, clip: VsClip, dx: number, dy: number): { graph: VisualScriptGraph; ids: string[] } {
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
    graph: {
      ...graph,
      nodes: [...graph.nodes, ...nodes],
      links: [...graph.links, ...links],
      ...(allGroups.length ? { groups: allGroups } : {}),
    },
    ids: nodes.map((n) => n.id),
  };
}
