/**
 * @fileoverview What a Preview node shows: the part of the graph that feeds
 * it, compiled alone with a surface output that draws its value as the colour
 * (unlit, or lit when a node in it needs the lights).
 */
import { CompiledShaderGraph } from 'omega-game-engine';
import { GraphNode, ShaderGraph } from '../model/graph-types';
import { NodeRegistry } from '../nodes/node-registry';
import { OUTPUT_NODE } from '../nodes/output-node';
import { NodeLookup, compileShaderGraph } from './graph-compiler';
import { subgraphNeeds } from './subgraph-compiler';

const PREVIEW_SURFACE = '\u0000node-preview';

/** The nodes a node's inputs come from, through every link back. */
export function upstreamOf(graph: ShaderGraph, nodeId: string): Set<string> {
  const seen = new Set<string>();
  const next = [nodeId];
  while (next.length) {
    const id = next.pop()!;
    for (const link of graph.links) {
      if (link.to.node !== id || seen.has(link.from.node)) continue;
      seen.add(link.from.node);
      next.push(link.from.node);
    }
  }
  return seen;
}

/**
 * Compiles what goes into a Preview node, alone.
 * @param graph The graph (or subgraph) it is in.
 * @param nodeId The Preview node.
 * @returns The compiled graph, or null when nothing is linked to it or that part does not compile.
 */
export function compilePreview(graph: ShaderGraph, nodeId: string, lookup: NodeLookup = (t) => NodeRegistry.get(t)): CompiledShaderGraph | null {
  const into = graph.links.find((l) => l.to.node === nodeId && l.to.port === 'in');
  if (!into) return null;
  const keep = upstreamOf(graph, nodeId);
  const nodes = graph.nodes.filter((n) => keep.has(n.id) && n.type !== OUTPUT_NODE.type);
  const links = graph.links.filter((l) => keep.has(l.from.node) && keep.has(l.to.node));
  const lit = subgraphNeeds({ nodes, links }, lookup).litOnly;
  const surface: GraphNode = { id: PREVIEW_SURFACE, type: OUTPUT_NODE.type, x: 0, y: 0, values: { mode: lit ? 'lit' : 'unlit' } };
  const link = { id: PREVIEW_SURFACE, from: { ...into.from }, to: { node: PREVIEW_SURFACE, port: lit ? 'lit_color' : 'base_color' } };
  return compileShaderGraph({ nodes: [...nodes, surface], links: [...links, link] }, lookup).compiled;
}
