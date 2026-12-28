/**
 * @fileoverview Subgraphs: a graph with Input and Output nodes that works as
 * one node in other graphs. It is compiled inline, into the graph that uses
 * it, each time it is used: its temps, declarations and properties join that
 * graph's. Pure: no Angular, no GL.
 */
import { GraphLink, GraphNode, ShaderGraph } from '../model/graph-types';
import { EmitContext, NodeDef, NodeProblem, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { OUTPUT_NODE } from '../nodes/output-node';
import { SUBGRAPH_INPUT, SUBGRAPH_OUTPUT, subgraphPortName, subgraphPortType } from '../nodes/subgraph-nodes';
import { CompileProblem, CompileResult, EmitEnv, NodeLookup, compileShaderGraph, defOf, emitNode, unknownNode, usedOutputs } from './graph-compiler';
import { linksByInput, orderFrom } from './graph-order';
import { pixelOnly } from './graph-stages';
import { portSize } from '../model/port-types';

/**
 * What an input of a subgraph node takes when nothing is linked to it and its
 * Input's Default is linked inside the subgraph (to the UV, the time...).
 */
export const SUBGRAPH_DEFAULT = '/* subgraph default */';

/** A subgraph's Input and Output nodes, top to bottom: the order of the node's ports. */
export function subgraphEnds(graph: ShaderGraph): { inputs: GraphNode[]; outputs: GraphNode[] } {
  const byPlace = (a: GraphNode, b: GraphNode) => a.y - b.y || a.x - b.x;
  return {
    inputs: graph.nodes.filter((n) => n.type === SUBGRAPH_INPUT).sort(byPlace),
    outputs: graph.nodes.filter((n) => n.type === SUBGRAPH_OUTPUT).sort(byPlace),
  };
}

/** The ports of the node a subgraph makes: one per Input and per Output, by their node ids. */
export function subgraphPorts(graph: ShaderGraph): { inputs: PortDef[]; outputs: PortDef[] } {
  const ends = subgraphEnds(graph);
  const links = linksByInput(graph);
  const named = (n: GraphNode) => {
    const name = subgraphPortName(n, '');
    return name ? { label: name } : {};
  };
  return {
    inputs: ends.inputs.map((n) => {
      const type = subgraphPortType(n);
      const port: PortDef = { id: n.id, labelKey: 'port.value', type, ...named(n) };
      if (links.has(`${n.id}:default`)) return { ...port, implicit: SUBGRAPH_DEFAULT };
      const own = n.values['default'];
      const size = portSize(type);
      return { ...port, default: Array.from({ length: size }, (_, k) => (Array.isArray(own) ? own[k] : undefined) ?? 0) };
    }),
    outputs: ends.outputs.map((n) => ({ id: n.id, labelKey: 'port.value', type: subgraphPortType(n), ...named(n) })),
  };
}

/** What the nodes inside a subgraph ask of the graph that uses it. */
export interface SubgraphNeeds {
  readsScene: boolean;
  litOnly: boolean;
  pixelOnly: boolean;
}

/**
 * What a subgraph's nodes need, through the subgraphs inside it too.
 * @param graph The subgraph.
 * @param lookup Where kinds of nodes are found.
 * @param seen Subgraph types already looked into (a subgraph in itself is not followed).
 */
export function subgraphNeeds(graph: ShaderGraph, lookup: NodeLookup = (t) => NodeRegistry.get(t), seen = new Set<string>()): SubgraphNeeds {
  const needs: SubgraphNeeds = { readsScene: false, litOnly: false, pixelOnly: false };
  for (const node of graph.nodes) {
    const def = lookup(node.type);
    if (!def) continue;
    if (def.subgraph) {
      if (seen.has(def.type)) continue;
      seen.add(def.type);
      const inner = subgraphNeeds(def.subgraph, lookup, seen);
      needs.readsScene ||= inner.readsScene;
      needs.litOnly ||= inner.litOnly;
      needs.pixelOnly ||= inner.pixelOnly;
      continue;
    }
    needs.readsScene ||= !!def.readsScene;
    needs.litOnly ||= !!def.litOnly;
    needs.pixelOnly ||= pixelOnly(def);
  }
  return needs;
}

/** The subgraphs being inlined now, by type: one inside itself would never end. */
const inlining = new Set<string>();

/**
 * Writes a subgraph's GLSL into the graph that uses it, as a node's emit.
 * @param type The node's type (a subgraph may not hold itself).
 * @param graph The subgraph.
 * @param outer The context of the node in the graph that uses it.
 * @param lookup Where kinds of nodes are found.
 * @returns Each output's expression, by the id of its Output node.
 */
export function inlineSubgraph(type: string, graph: ShaderGraph, outer: EmitContext, lookup: NodeLookup = (t) => NodeRegistry.get(t)): Record<string, string> {
  if (inlining.has(type)) {
    outer.problem({ code: 'subgraph_in_itself' });
    return {};
  }
  const { inputs, outputs } = subgraphEnds(graph);
  // What each Input is given; an Input given a value leaves out what its Default reads.
  const given = new Map(inputs.map((n) => [n.id, outer.input(n.id)]));
  const used = { ...graph, links: graph.links.filter((l) => l.to.port !== 'default' || given.get(l.to.node) === SUBGRAPH_DEFAULT) };
  const { order, cycle } = orderFrom(rooted(used, outputs), ROOT);
  const problems: NodeProblem[] = [];
  if (cycle.length) problems.push({ code: 'cycle' });
  const env: EmitEnv = {
    links: linksByInput(used),
    values: new Map(),
    portTypes: new Map(),
    used: usedOutputs(graph),
    sink: {
      temp: (t, expr) => outer.temp(t, expr),
      line: (statement) => outer.line(statement),
      declare: (key, glsl) => outer.declare(key, glsl),
      property: (name, t, value, control) => outer.property(name, t, value, control),
      global: (name, t, value) => outer.global(name, t, value),
      reads: (input) => outer.reads(input),
      interpolate: (t) => {
        problems.push({ code: 'graph_only' });
        return `${t}(0.0)`;
      },
    },
  };
  const results: Record<string, string> = {};
  inlining.add(type);
  try {
    for (const node of order) {
      const def = defOf(node, lookup);
      if (!def) {
        problems.push(unknownNode(node));
        continue;
      }
      const report = (p: NodeProblem) => problems.push(p);
      if (node.type === SUBGRAPH_OUTPUT) {
        // What is linked to an Output (or its own value) is what the node gives.
        emitNode(node, def, env, report, (ctx) => {
          results[node.id] = ctx.input('value');
          return {};
        });
        continue;
      }
      if (node.type !== SUBGRAPH_INPUT) {
        emitNode(node, def, env, report);
        continue;
      }
      // An Input is what the node is given; its Default only when the node is given nothing.
      const value = given.get(node.id)!;
      emitNode(node, def, env, report, value === SUBGRAPH_DEFAULT ? def.emit : () => ({ out: value }));
    }
  } finally {
    inlining.delete(type);
  }
  if (problems.length) {
    const inner = problems.find((p) => p.code === 'subgraph_in_itself');
    outer.problem(inner ?? { code: 'subgraph_invalid' });
    return {};
  }
  return results;
}

/** A node no graph has: every Output links to it, so one walk orders what they all read. */
const ROOT = '\u0000subgraph-root';

function rooted(graph: ShaderGraph, outputs: readonly GraphNode[]): ShaderGraph {
  const extra: GraphLink[] = outputs.map((n, k) => ({ id: `\u0000${k}`, from: { node: n.id, port: '' }, to: { node: ROOT, port: '' } }));
  return { ...graph, links: [...graph.links, ...extra] };
}

/** The output node a subgraph's preview links its Output to. */
const PREVIEW_OUTPUT = '\u0000preview';

/**
 * Compiles a subgraph alone, for its own window: its first Output drawn on
 * the preview (as the lit colour, so it shows as it is), and the problems of
 * every Output. Inputs take their Default.
 * @param graph The subgraph.
 * @param lookup Where kinds of nodes are found.
 */
export function compileSubgraph(graph: ShaderGraph, lookup: NodeLookup = (t) => NodeRegistry.get(t)): CompileResult {
  const { outputs } = subgraphEnds(graph);
  if (!outputs.length) {
    const result = compileShaderGraph(previewOf(graph, null, lookup), lookup);
    return { ...result, compiled: null, problems: [{ nodeId: null, code: 'subgraph_no_outputs' }] };
  }
  const results = outputs.map((n) => compileShaderGraph(previewOf(graph, n, lookup), lookup));
  const problems: CompileProblem[] = [];
  const seen = new Set<string>();
  for (const p of results.flatMap((r) => r.problems)) {
    const key = `${p.nodeId}:${p.code}:${JSON.stringify(p.args ?? {})}`;
    if (seen.has(key)) continue;
    seen.add(key);
    problems.push(p);
  }
  return { compiled: problems.length ? null : results[0]!.compiled, problems, portTypes: results[0]!.portTypes };
}

/** The subgraph with a surface output, linked from what goes into one of its Outputs. */
function previewOf(graph: ShaderGraph, output: GraphNode | null, lookup: NodeLookup): ShaderGraph {
  const lit = subgraphNeeds(graph, lookup).litOnly;
  const surface: GraphNode = { id: PREVIEW_OUTPUT, type: OUTPUT_NODE.type, x: 0, y: 0, values: { mode: lit ? 'lit' : 'unlit' } };
  const into = output && graph.links.find((l) => l.to.node === output.id && l.to.port === 'value');
  const links = into ? [...graph.links, { id: '\u0000preview', from: { ...into.from }, to: { node: PREVIEW_OUTPUT, port: lit ? 'lit_color' : 'base_color' } }] : graph.links;
  return { nodes: [...graph.nodes, surface], links };
}

/** Whether a kind of node is a subgraph's own (its Input and Output): only subgraphs have them. */
export function isSubgraphEnd(def: Pick<NodeDef, 'category'>): boolean {
  return def.category === 'subgraph';
}
