/**
 * @fileoverview Compiles a shader graph into the engine's CompiledShaderGraph:
 * the nodes the output reaches, in order, each writing its GLSL into the body
 * of graphSurface. Pure: no Angular, no GL.
 */
import {
  COMPILED_SHADER_GRAPH_VERSION, CompiledShaderGraph, GRAPH_TEXTURE_UNITS, GraphMeshInput, GraphPropertyControl, ShaderGraphMode,
} from 'omega-game-engine';
import { GraphLink, GraphNode, NodeValue, PortType, ShaderGraph } from '../model/graph-types';
import { canConnect, castExpr, isSampler, literal, typeOfSize, widest } from '../model/port-types';
import { EmitContext, NodeDef, NodeProblem, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { OUTPUT_NODE } from '../nodes/output-node';
import { linksByInput, orderFrom } from './graph-order';
import { PropertyTable } from './graph-properties';
import { GlobalTable } from './graph-globals';
import { VERTEX_PORT, pixelOnly, stagesOf, vertexNodeOf } from './graph-stages';
import { BodyWriter } from './body-writer';
import { VERTEX_NODE } from '../nodes/vertex-nodes';

/** Something that keeps a graph from compiling, on a node or on the whole graph. */
export interface CompileProblem extends NodeProblem {
  nodeId: string | null;
}

/** What compiling gives: the compiled graph, or why there is none. */
export interface CompileResult {
  compiled: CompiledShaderGraph | null;
  problems: CompileProblem[];
  /** The resolved type of each port of the nodes the output reaches, by "node:port". */
  portTypes: Map<string, PortType>;
}

/** The single output node of a graph, if it has exactly one. */
export function outputNodeOf(graph: ShaderGraph): GraphNode | undefined {
  const outputs = graph.nodes.filter((n) => n.type === OUTPUT_NODE.type);
  return outputs.length === 1 ? outputs[0] : undefined;
}

/** Finds a kind of node by its type. */
export type NodeLookup = (type: string) => NodeDef | undefined;

/**
 * Compiles a graph.
 * @param graph The graph.
 * @param lookup Where kinds of nodes are found: the registry, or one that also knows a node being edited.
 * @returns The compiled graph, or the problems that stopped it.
 */
export function compileShaderGraph(graph: ShaderGraph, lookup: NodeLookup = (type) => NodeRegistry.get(type)): CompileResult {
  const problems: CompileProblem[] = [];
  const portTypes = new Map<string, PortType>();
  const outputs = graph.nodes.filter((n) => n.type === OUTPUT_NODE.type);
  if (outputs.length === 0) return { compiled: null, problems: [{ nodeId: null, code: 'no_output' }], portTypes };
  if (outputs.length > 1) {
    return { compiled: null, problems: outputs.slice(1).map((n) => ({ nodeId: n.id, code: 'many_outputs' })), portTypes };
  }
  const output = outputs[0]!;
  const shaped = vertexNodeOf(graph);
  const { order, cycle } = orderFrom(graph, output.id, ...(shaped ? [shaped.id] : []));
  if (cycle.length) return { compiled: null, problems: cycle.map((id) => ({ nodeId: id, code: 'cycle' })), portTypes };

  const links = linksByInput(graph);
  const writer = new BodyWriter();
  const properties = new PropertyTable();
  const globals = new GlobalTable();
  /** Each emitted output's GLSL, by "node:port". */
  const values = new Map<string, string>();
  const mode: ShaderGraphMode = output.values['mode'] === 'unlit' ? 'unlit' : 'lit';
  const used = usedOutputs(graph);
  const stages = stagesOf(graph, output.id);
  let readsScene = false;
  const inputs = new Set<GraphMeshInput>();

  const sink: GlslSink = {
    temp: (type, expr) => writer.temp(type, expr),
    line: (statement) => writer.line(statement),
    declare: (key, glsl) => writer.declare(key, glsl),
    property: (name, kind, value, control) => properties.use(name, kind, value, control),
    global: (name, type, value) => globals.use(name, type, value),
    reads: (input) => inputs.add(input),
    interpolate: (type, expr) => writer.interpolate(type, expr),
  };
  const env: EmitEnv = { links, values, portTypes, used, sink };

  for (const node of order) {
    const def = defOf(node, lookup);
    if (!def) {
      problems.push({ nodeId: node.id, ...unknownNode(node) });
      continue;
    }
    if (def.readsScene && stages.fragment.has(node.id)) readsScene = true;
    if (def.litOnly && mode !== 'lit') problems.push({ nodeId: node.id, code: 'lit_only' });
    if (stages.vertex.has(node.id) && pixelOnly(def)) problems.push({ nodeId: node.id, code: 'pixel_only' });
    writer.at(node.id);
    emitNode(node, def, env, (p) => problems.push({ nodeId: node.id, ...p }));
  }

  const textures = properties.list().filter((p) => isSampler(p.type)).length;
  if (textures > GRAPH_TEXTURE_UNITS.length) problems.push({ nodeId: null, code: 'too_many_textures', args: { max: GRAPH_TEXTURE_UNITS.length } });
  if (problems.length) return { compiled: null, problems, portTypes };

  const uniforms = [...properties.declarations(), ...globals.declarations()];
  let vertex: CompiledShaderGraph['vertex'];
  if (stages.vertex.size) {
    const link = links.get(`${output.id}:${VERTEX_PORT}`);
    const from = link && `${link.from.node}:${link.from.port}`;
    const shapes = !!shaped && stages.vertex.has(shaped.id);
    const moves = shapes && (links.has(`${shaped.id}:position`) || links.has(`${shaped.id}:offset`));
    const auto = moves && !links.has(`${shaped.id}:normal`) && settingOf(shaped, VERTEX_NODE, 'normals') === 'auto';
    vertex = {
      declarations: [...uniforms, ...writer.declarations('vertex', stages.vertex)].join('\n'),
      body: writer.body('vertex', stages.vertex, from ? [`offset ${shapes ? '+=' : '='} ${castExpr(values.get(from)!, portTypes.get(from)!, 'vec3')};`] : []),
      reach: (from ? reachOf(output, OUTPUT_NODE) : 0) + (moves ? reachOf(shaped, VERTEX_NODE) : 0),
      ...(auto ? { autoNormals: true } : {}),
    };
  }
  return {
    compiled: {
      version: COMPILED_SHADER_GRAPH_VERSION,
      mode,
      declarations: [...uniforms, ...writer.declarations('fragment', stages.fragment)].join('\n'),
      body: writer.body('fragment', stages.fragment),
      properties: properties.list(),
      ...(readsScene ? { readsScene: true } : {}),
      ...(globals.list().length ? { globals: globals.list() } : {}),
      ...(vertex ? { vertex } : {}),
      ...(inputs.size ? { inputs: [...inputs] } : {}),
    },
    problems,
    portTypes,
  };
}

/** How far (m) an output says its vertices may move. */
function reachOf(node: GraphNode, def: NodeDef): number {
  const reach = settingOf(node, def, 'vertex_reach');
  return Math.max(0, Number(Array.isArray(reach) ? reach[0] : reach) || 0);
}

/** Where emitted GLSL goes: a graph's body, or the graph a subgraph is inlined into. */
export interface GlslSink {
  temp(type: PortType, expr: string): string;
  line(statement: string): void;
  declare(key: string, glsl: string): void;
  /** A property's uniform, or null when the name is taken by another type. */
  property(name: string, type: PortType | 'color', value: NodeValue, control?: GraphPropertyControl): string | null;
  /** A global's uniform, or null when the name is taken by another type. */
  global(name: string, type: 'float' | 'vec2' | 'vec3' | 'vec4', value: NodeValue): string | null;
  /** Something of the mesh the graph reads. */
  reads(input: GraphMeshInput): void;
  /** A value worked out per vertex for the pixels. */
  interpolate(type: PortType, expr: string): string;
}

/** What emitting a graph's nodes keeps between them. */
export interface EmitEnv {
  links: Map<string, GraphLink>;
  /** Each emitted output's GLSL, by "node:port". */
  values: Map<string, string>;
  /** The resolved type of each port, by "node:port". */
  portTypes: Map<string, PortType>;
  /** Outputs some link reads. */
  used: Set<string>;
  sink: GlslSink;
}

/** A node's kind, as that node has it (its ports may follow its settings). */
export function defOf(node: GraphNode, lookup: NodeLookup): NodeDef | undefined {
  const def = lookup(node.type);
  return def?.specialize ? def.specialize(node) : def;
}

/** The problem of a node this editor does not know: a user node whose file is gone says so (its type is only an id). */
export function unknownNode(node: GraphNode): NodeProblem {
  return { code: node.type.startsWith('user.') ? 'missing_user_node' : 'unknown_node', args: { type: node.type } };
}

/**
 * Writes one node's GLSL and keeps its outputs' values and types.
 * @param node The node.
 * @param def Its kind, as the node has it.
 * @param env What the graph's nodes share.
 * @param report Where its problems go.
 * @param emit Its GLSL, if not the kind's own (a subgraph's Input inlined).
 */
export function emitNode(
  node: GraphNode, def: NodeDef, env: EmitEnv, report: (p: NodeProblem) => void, emit: (ctx: EmitContext) => Record<string, string> = def.emit,
): void {
  const types = resolveInputs(node, def, env.links, env.portTypes, report);
  const ctx = contextFor(node, def, types, env, report);
  const emitted = emit.call(def, ctx);
  for (const port of def.outputs) {
    const type = port.type === 'dynamic' ? types.dynamicType : port.type;
    env.portTypes.set(`${node.id}:${port.id}`, type);
    const expr = emitted[port.id];
    if (expr === undefined) continue;
    // A value read by several nodes is worked out once.
    const keep = !isSampler(type) && env.used.has(`${node.id}:${port.id}`) && !isSimple(expr);
    env.values.set(`${node.id}:${port.id}`, keep ? env.sink.temp(type, expr) : expr);
  }
}

/** The resolved types of a node's inputs, and of its dynamic ports. */
interface ResolvedInputs {
  byPort: Map<string, PortType>;
  dynamicType: PortType;
}

function resolveInputs(
  node: GraphNode, def: NodeDef, links: Map<string, GraphLink>, portTypes: Map<string, PortType>, report: (p: NodeProblem) => void,
): ResolvedInputs {
  const byPort = new Map<string, PortType>();
  for (const port of def.inputs) {
    const link = links.get(`${node.id}:${port.id}`);
    const from = link ? portTypes.get(`${link.from.node}:${link.from.port}`) : undefined;
    const wanted = port.type === 'dynamic' ? (from && !isSampler(from) ? from : undefined) : port.type;
    if (from && wanted && !canConnect(from, wanted)) report({ code: 'type_mismatch', args: { port: port.id } });
    if (from && port.type === 'dynamic' && isSampler(from)) report({ code: 'type_mismatch', args: { port: port.id } });
    byPort.set(port.id, wanted ?? typeOfSize(unlinkedSize(node, port)));
  }
  const dynamicType = widest(def.inputs.filter((p) => p.type === 'dynamic').map((p) => byPort.get(p.id)!));
  for (const port of def.inputs) if (port.type === 'dynamic') byPort.set(port.id, dynamicType);
  return { byPort, dynamicType };
}

/** How many numbers an unlinked input holds. */
function unlinkedSize(node: GraphNode, port: PortDef): number {
  const value = node.values[port.id];
  return Array.isArray(value) && value.length ? value.length : port.default?.length ?? 1;
}

function contextFor(node: GraphNode, def: NodeDef, types: ResolvedInputs, env: EmitEnv, report: (p: NodeProblem) => void): EmitContext {
  const { links, values, portTypes, sink } = env;
  const portOf = (id: string): PortDef => def.inputs.find((p) => p.id === id)!;
  return {
    dynamicType: types.dynamicType,
    linked: (id) => links.has(`${node.id}:${id}`),
    given: (id) => links.has(`${node.id}:${id}`) || Array.isArray(node.values[id]),
    inputType: (id) => types.byPort.get(id)!,
    input: (id) => {
      const port = portOf(id);
      const type = types.byPort.get(id)!;
      const link = links.get(`${node.id}:${id}`);
      if (link) {
        const from = `${link.from.node}:${link.from.port}`;
        const value = values.get(from), fromType = portTypes.get(from);
        if (value !== undefined && fromType) return castExpr(value, fromType, type);
      }
      if (port.implicit) return port.implicit;
      const own = node.values[id];
      const numbers = Array.isArray(own) ? own : port.default ?? [0];
      return castExpr(literal(typeOfSize(numbers.length), numbers), typeOfSize(numbers.length), type);
    },
    setting: (id) => settingOf(node, def, id),
    declare: (key, glsl) => sink.declare(key, glsl),
    property: (name, kind, value, control) => {
      const uniform = sink.property(name, kind, value, control);
      if (!uniform) report({ code: 'property_conflict', args: { name } });
      return uniform;
    },
    global: (name, type, value) => {
      const uniform = sink.global(name, type, value);
      if (!uniform) report({ code: 'global_conflict', args: { name } });
      return uniform;
    },
    reads: (input) => sink.reads(input),
    interpolate: (type, expr) => sink.interpolate(type, expr),
    temp: (type, expr) => sink.temp(type, expr),
    line: (statement) => sink.line(statement),
    problem: report,
  };

}

/** A node's setting, or its default. */
export function settingOf(node: GraphNode, def: NodeDef, id: string): NodeValue {
  return node.values[id] ?? def.settings?.find((s) => s.id === id)?.default ?? '';
}

/** Outputs some link reads. */
export function usedOutputs(graph: ShaderGraph): Set<string> {
  return new Set(graph.links.map((l) => `${l.from.node}:${l.from.port}`));
}

/** GLSL that costs nothing to repeat: a name, a swizzle of one, a literal. */
function isSimple(expr: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(expr) || /^-?[0-9.]+$/.test(expr);
}
