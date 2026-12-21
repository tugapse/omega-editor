/**
 * @fileoverview Compiles a shader graph into the engine's CompiledShaderGraph:
 * the nodes the output reaches, in order, each writing its GLSL into the body
 * of graphSurface. Pure: no Angular, no GL.
 */
import { COMPILED_SHADER_GRAPH_VERSION, CompiledShaderGraph, GRAPH_TEXTURE_UNITS, ShaderGraphMode } from 'omega-game-engine';
import { GraphLink, GraphNode, NodeValue, PortType, ShaderGraph } from '../model/graph-types';
import { canConnect, castExpr, glslType, literal, typeOfSize, widest } from '../model/port-types';
import { EmitContext, NodeDef, NodeProblem, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { OUTPUT_NODE } from '../nodes/output-node';
import { linksByInput, orderFrom } from './graph-order';
import { PropertyTable } from './graph-properties';
import { GlobalTable } from './graph-globals';
import { VERTEX_PORT, pixelOnly, stagesOf } from './graph-stages';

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
  const { order, cycle } = orderFrom(graph, output.id);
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

  for (const node of order) {
    const def = lookup(node.type);
    if (!def) {
      // A user node whose file is gone says so: its type is only an id.
      const code = node.type.startsWith('user.') ? 'missing_user_node' : 'unknown_node';
      problems.push({ nodeId: node.id, code, args: { type: node.type } });
      continue;
    }
    const types = resolveInputs(node, def, links, portTypes, (p) => problems.push({ nodeId: node.id, ...p }));
    const ctx = contextFor(node, def, types, links, values, portTypes, writer, properties, globals, (p) => problems.push({ nodeId: node.id, ...p }));
    if (def.readsScene && stages.fragment.has(node.id)) readsScene = true;
    if (def.litOnly && mode !== 'lit') problems.push({ nodeId: node.id, code: 'lit_only' });
    if (stages.vertex.has(node.id) && pixelOnly(def)) problems.push({ nodeId: node.id, code: 'pixel_only' });
    writer.at(node.id);
    const emitted = def.emit(ctx);
    for (const port of def.outputs) {
      const type = port.type === 'dynamic' ? types.dynamicType : port.type;
      portTypes.set(`${node.id}:${port.id}`, type);
      const expr = emitted[port.id];
      if (expr === undefined) continue;
      // A value read by several nodes is worked out once.
      const keep = type !== 'texture' && used.has(`${node.id}:${port.id}`) && !isSimple(expr);
      values.set(`${node.id}:${port.id}`, keep ? writer.temp(type, expr) : expr);
    }
  }

  const textures = properties.list().filter((p) => p.type === 'texture').length;
  if (textures > GRAPH_TEXTURE_UNITS.length) problems.push({ nodeId: null, code: 'too_many_textures', args: { max: GRAPH_TEXTURE_UNITS.length } });
  if (problems.length) return { compiled: null, problems, portTypes };

  const uniforms = [...properties.declarations(), ...globals.declarations()];
  const offset = links.get(`${output.id}:${VERTEX_PORT}`);
  let vertex: CompiledShaderGraph['vertex'];
  if (offset) {
    const from = `${offset.from.node}:${offset.from.port}`;
    const set = `offset = ${castExpr(values.get(from)!, portTypes.get(from)!, 'vec3')};`;
    vertex = { declarations: [...uniforms, ...writer.declarations(stages.vertex)].join('\n'), body: writer.body(stages.vertex, [set]) };
  }
  return {
    compiled: {
      version: COMPILED_SHADER_GRAPH_VERSION,
      mode,
      declarations: [...uniforms, ...writer.declarations(stages.fragment)].join('\n'),
      body: writer.body(stages.fragment),
      properties: properties.list(),
      ...(readsScene ? { readsScene: true } : {}),
      ...(globals.list().length ? { globals: globals.list() } : {}),
      ...(vertex ? { vertex } : {}),
    },
    problems,
    portTypes,
  };
}

/** The statements and declarations being written, each kept with the node that wrote it. */
class BodyWriter {
  private readonly lines: { node: string; text: string }[] = [];
  private readonly declared = new Map<string, { glsl: string; nodes: Set<string> }>();
  private node = '';
  private count = 0;

  /** The node whose GLSL comes next. */
  at(nodeId: string): void {
    this.node = nodeId;
  }

  temp(type: PortType, expr: string): string {
    const name = `t${this.count++}`;
    this.line(`${glslType(type)} ${name} = ${expr};`);
    return name;
  }

  line(statement: string): void {
    this.lines.push({ node: this.node, text: statement });
  }

  declare(key: string, glsl: string): void {
    const known = this.declared.get(key);
    if (known) known.nodes.add(this.node);
    else this.declared.set(key, { glsl, nodes: new Set([this.node]) });
  }

  /** The declarations the nodes of a stage asked for. */
  declarations(stage: ReadonlySet<string>): string[] {
    return [...this.declared.values()].filter((d) => [...d.nodes].some((n) => stage.has(n))).map((d) => d.glsl);
  }

  /** The statements of a stage's nodes, then some of its own. */
  body(stage: ReadonlySet<string>, after: readonly string[] = []): string {
    return [...this.lines.filter((l) => stage.has(l.node)).map((l) => l.text), ...after].map((l) => `    ${l}`).join('\n');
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
    const wanted = port.type === 'dynamic' ? (from && from !== 'texture' ? from : undefined) : port.type;
    if (from && wanted && !canConnect(from, wanted)) report({ code: 'type_mismatch', args: { port: port.id } });
    if (from && port.type === 'dynamic' && from === 'texture') report({ code: 'type_mismatch', args: { port: port.id } });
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

function contextFor(
  node: GraphNode, def: NodeDef, types: ResolvedInputs, links: Map<string, GraphLink>, values: Map<string, string>,
  portTypes: Map<string, PortType>, writer: BodyWriter, properties: PropertyTable, globals: GlobalTable, report: (p: NodeProblem) => void,
): EmitContext {
  const portOf = (id: string): PortDef => def.inputs.find((p) => p.id === id)!;
  return {
    dynamicType: types.dynamicType,
    linked: (id) => links.has(`${node.id}:${id}`),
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
    declare: (key, glsl) => writer.declare(key, glsl),
    property: (name, kind, value) => {
      const uniform = properties.use(name, kind, value);
      if (!uniform) report({ code: 'property_conflict', args: { name } });
      return uniform;
    },
    global: (name, type, value) => {
      const uniform = globals.use(name, type, value);
      if (!uniform) report({ code: 'global_conflict', args: { name } });
      return uniform;
    },
    temp: (type, expr) => writer.temp(type, expr),
    line: (statement) => writer.line(statement),
    problem: report,
  };

}

/** A node's setting, or its default. */
export function settingOf(node: GraphNode, def: NodeDef, id: string): NodeValue {
  return node.values[id] ?? def.settings?.find((s) => s.id === id)?.default ?? '';
}

/** Outputs some link reads. */
function usedOutputs(graph: ShaderGraph): Set<string> {
  return new Set(graph.links.map((l) => `${l.from.node}:${l.from.port}`));
}

/** GLSL that costs nothing to repeat: a name, a swizzle of one, a literal. */
function isSimple(expr: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(expr) || /^-?[0-9.]+$/.test(expr);
}
