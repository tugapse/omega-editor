/**
 * @fileoverview Which nodes run in which stage: those that feed the vertex
 * outputs (and those whose values are handed to the pixels) run for each
 * vertex, the others for each pixel. A node that feeds both runs in both.
 */
import { ShaderGraph } from '../model/graph-types';
import { NodeDef } from '../nodes/node-definition';
import { INTERPOLATE_NODE_TYPE, VERTEX_NODE_TYPE } from '../nodes/vertex-nodes';

/** The surface output's input that moves the vertices. */
export const VERTEX_PORT = 'vertex_offset';

/**
 * The nodes that a set of links reads from, directly or not.
 * @param stops Nodes that are read, but not what feeds them.
 */
function upstream(graph: ShaderGraph, starts: readonly string[], stops: ReadonlySet<string> = new Set()): Set<string> {
  const sources = new Map<string, string[]>();
  for (const l of graph.links) sources.set(l.to.node, [...(sources.get(l.to.node) ?? []), l.from.node]);
  const seen = new Set<string>();
  const stack = [...starts];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    if (!stops.has(id)) stack.push(...(sources.get(id) ?? []));
  }
  return seen;
}

/** The nodes of each stage, by id. */
export interface GraphStages {
  vertex: Set<string>;
  fragment: Set<string>;
}

/** The Vertex output of a graph, if it has one. */
export function vertexNodeOf(graph: ShaderGraph): ShaderGraph['nodes'][number] | undefined {
  return graph.nodes.find((n) => n.type === VERTEX_NODE_TYPE);
}

/**
 * Splits the nodes the outputs reach between the two stages.
 * @param graph The graph.
 * @param outputId Its surface output.
 */
export function stagesOf(graph: ShaderGraph, outputId: string): GraphStages {
  const into = graph.links.filter((l) => l.to.node === outputId);
  const handed = new Set(graph.nodes.filter((n) => n.type === INTERPOLATE_NODE_TYPE).map((n) => n.id));
  const fragment = upstream(graph, into.filter((l) => l.to.port !== VERTEX_PORT).map((l) => l.from.node), handed);
  const moved = vertexNodeOf(graph);
  const vertex = upstream(graph, [
    ...into.filter((l) => l.to.port === VERTEX_PORT).map((l) => l.from.node),
    ...[...handed].filter((id) => fragment.has(id)),
    ...(moved && graph.links.some((l) => l.to.node === moved.id) ? [moved.id] : []),
  ]);
  fragment.add(outputId);
  return { vertex, fragment };
}

/** Whether a kind of node only works per pixel: it reads the scene, the lights or the screen. */
export function pixelOnly(def: NodeDef): boolean {
  return def.category === 'scene' || def.category === 'lighting' || !!def.readsScene || !!def.litOnly || !!def.pixelOnly;
}
