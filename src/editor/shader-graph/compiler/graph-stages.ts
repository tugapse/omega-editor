/**
 * @fileoverview Which nodes run in which stage: those that feed the output's
 * vertex offset run for each vertex, the others for each pixel. A node that
 * feeds both runs in both.
 */
import { ShaderGraph } from '../model/graph-types';
import { NodeDef } from '../nodes/node-definition';

/** The output's input that moves the vertices. */
export const VERTEX_PORT = 'vertex_offset';

/** The nodes that a set of links reads from, directly or not. */
function upstream(graph: ShaderGraph, starts: readonly string[]): Set<string> {
  const sources = new Map<string, string[]>();
  for (const l of graph.links) sources.set(l.to.node, [...(sources.get(l.to.node) ?? []), l.from.node]);
  const seen = new Set<string>();
  const stack = [...starts];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(sources.get(id) ?? []));
  }
  return seen;
}

/** The nodes of each stage, by id. */
export interface GraphStages {
  vertex: Set<string>;
  fragment: Set<string>;
}

/**
 * Splits the nodes the output reaches between the two stages.
 * @param graph The graph.
 * @param outputId Its output node.
 */
export function stagesOf(graph: ShaderGraph, outputId: string): GraphStages {
  const into = graph.links.filter((l) => l.to.node === outputId);
  const vertex = upstream(graph, into.filter((l) => l.to.port === VERTEX_PORT).map((l) => l.from.node));
  const fragment = upstream(graph, into.filter((l) => l.to.port !== VERTEX_PORT).map((l) => l.from.node));
  fragment.add(outputId);
  return { vertex, fragment };
}

/** Whether a kind of node only works per pixel: it reads the scene, the lights or the screen. */
export function pixelOnly(def: NodeDef): boolean {
  return def.category === 'scene' || def.category === 'lighting' || !!def.readsScene || !!def.litOnly || !!def.pixelOnly;
}
