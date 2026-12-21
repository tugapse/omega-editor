/**
 * @fileoverview A node the user writes (a `.shadernode` file): its ports and a
 * GLSL function body. It becomes a NodeDef like the built-in ones, whose GLSL
 * declares the function once and calls it with its outputs as `out` parameters.
 */
import { PortType, ShaderGraph } from '../model/graph-types';
import { subgraphNodeDef } from './subgraph-node';
import { castExpr, glslType, literal, portSize } from '../model/port-types';
import { NodeDef, PortDef } from '../nodes/node-definition';

/** What a user port can be: a number type or (inputs only) a texture. */
export type UserPortType = PortType;

/** Mesh values an unlinked input may take, as the built-in nodes' UV inputs do. */
export type UserImplicit = 'uv' | 'position' | 'normal' | 'view_dir' | 'time';

/** A port of a user node. Its id is the parameter's name in the GLSL. */
export interface UserPort {
  id: string;
  name: string;
  type: UserPortType;
  /** Inputs: the value when nothing is linked. */
  default?: number[];
  /** Inputs: a mesh value used when nothing is linked, instead of `default`. */
  implicit?: UserImplicit;
}

/** A user node as its file keeps it. */
export interface UserNode {
  name: string;
  description: string;
  inputs: UserPort[];
  outputs: UserPort[];
  /** The function's body: it reads the inputs and gives every output a value. */
  glsl: string;
  /**
   * A node made of a graph (a subgraph) instead of GLSL: its Input and Output
   * nodes are the ports (`inputs` and `outputs` then only describe them).
   */
  graph?: ShaderGraph;
}

/** Something that keeps a user node from compiling, as a key of the catalog's `user_error.*`. */
export interface UserNodeProblem {
  code: 'no_name' | 'no_outputs' | 'bad_id' | 'duplicate_id' | 'reserved_id' | 'texture_output';
  args?: Record<string, string>;
}

/** The GLSL of each mesh value and its type. */
export const IMPLICIT_INPUTS: Readonly<Record<UserImplicit, { glsl: string; type: PortType }>> = {
  uv: { glsl: 'i.uv', type: 'vec2' },
  position: { glsl: 'i.position', type: 'vec3' },
  normal: { glsl: 'i.normal', type: 'vec3' },
  view_dir: { glsl: 'i.viewDir', type: 'vec3' },
  time: { glsl: 'i.time', type: 'float' },
};

/**
 * Node types of user nodes: "user.asset://<asset id>". Written as an asset
 * reference so that the server rewrites it with the asset's id wherever the
 * project's files are copied (duplicate, export, import, templates), and
 * counts the graph among the node file's users.
 */
export const USER_NODE_PREFIX = 'user.asset://';

/** How user node types were written before: "user.<asset id>", lost when the project was copied. */
const LEGACY_USER_TYPE = /^user\.([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;

/** The longest port id. */
export const USER_ID_MAX = 32;

/** The comment just before the user's lines in the GLSL, to put the compiler's errors on them. */
export const USER_BODY_MARK = '// user node body:';

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** GLSL that reads what is drawn behind (graph-scene.glsl): the graph then asks for a copy of the scene. */
const READS_SCENE = /\bgraphScene(Uv|Color|Distance|Reflection)\s*\(/;

/** GLSL that reads the lights (graph-lighting.glsl), which only lit graphs have. */
const READS_LIGHTS = /\bgraph(DirectLight|LocalLight|MainShadow|Environment|Fog|Highlight)\s*\(/;

/** Whether a node's GLSL reads the lights, so that it works only in lit graphs. */
export function readsLights(glsl: string): boolean {
  return READS_LIGHTS.test(glsl);
}

/** Words a parameter may not be named: GLSL ES 3.00 keywords and the names the graph's GLSL uses. */
const RESERVED = new Set([
  'attribute', 'const', 'uniform', 'varying', 'layout', 'centroid', 'flat', 'smooth', 'break', 'continue', 'do', 'for', 'while',
  'switch', 'case', 'default', 'if', 'else', 'in', 'out', 'inout', 'float', 'int', 'void', 'bool', 'true', 'false', 'invariant',
  'discard', 'return', 'mat2', 'mat3', 'mat4', 'vec2', 'vec3', 'vec4', 'ivec2', 'ivec3', 'ivec4', 'bvec2', 'bvec3', 'bvec4',
  'uint', 'uvec2', 'uvec3', 'uvec4', 'lowp', 'mediump', 'highp', 'precision', 'sampler2D', 'sampler3D', 'samplerCube',
  'struct', 'i', 'o',
]);

/** A node type for a user node file. */
export function userNodeType(assetId: string): string {
  return USER_NODE_PREFIX + assetId;
}

/**
 * A node type as this editor writes it: a user node's old "user.<id>" in the
 * current form, anything else as it is.
 */
export function currentNodeType(type: string): string {
  const legacy = LEGACY_USER_TYPE.exec(type);
  return legacy ? userNodeType(legacy[1]!) : type;
}

/** The GLSL function's name for a user node file. */
export function userFunctionName(assetId: string): string {
  return 'sgUser_' + assetId.replace(/[^A-Za-z0-9]/g, '');
}

/**
 * What keeps a user node from being used, if anything.
 * @param node The node.
 * @returns The problems, none when it is fine (its GLSL is checked by compiling it).
 */
export function userNodeProblems(node: UserNode): UserNodeProblem[] {
  const problems: UserNodeProblem[] = [];
  if (!node.name.trim()) problems.push({ code: 'no_name' });
  if (!node.outputs.length) problems.push({ code: 'no_outputs' });
  const seen = new Set<string>();
  for (const port of [...node.inputs, ...node.outputs]) {
    if (!IDENTIFIER.test(port.id) || port.id.length > USER_ID_MAX || port.id.includes('__')) {
      problems.push({ code: 'bad_id', args: { id: port.id } });
    } else if (RESERVED.has(port.id) || port.id.startsWith('gl_')) {
      problems.push({ code: 'reserved_id', args: { id: port.id } });
    } else if (seen.has(port.id)) {
      problems.push({ code: 'duplicate_id', args: { id: port.id } });
    }
    seen.add(port.id);
  }
  for (const port of node.outputs) if (port.type === 'texture') problems.push({ code: 'texture_output', args: { id: port.id } });
  return problems;
}

/**
 * The GLSL function of a user node.
 * @param fn Its name.
 * @param node The node.
 */
export function userFunction(fn: string, node: UserNode): string {
  const params = [
    ...node.inputs.map((p) => `${glslType(p.type)} ${p.id}`),
    ...node.outputs.map((p) => `out ${glslType(p.type)} ${p.id}`),
  ];
  return `void ${fn}(${params.join(', ')}) {\n${USER_BODY_MARK} ${fn}\n${node.glsl}\n}`;
}

/** The value an unlinked input of a user node takes. */
function inputPort(port: UserPort): PortDef {
  const def: PortDef = { id: port.id, labelKey: 'port.user', label: port.name || port.id, type: port.type };
  if (port.type === 'texture') return def;
  if (port.implicit) {
    const mesh = IMPLICIT_INPUTS[port.implicit];
    return { ...def, implicit: castExpr(mesh.glsl, mesh.type, port.type) };
  }
  const size = portSize(port.type);
  return { ...def, default: Array.from({ length: size }, (_, k) => port.default?.[k] ?? 0) };
}

/**
 * A user node as a kind of node of the graph.
 * @param assetId The id of its file.
 * @param node What the file holds.
 */
export function userNodeDef(assetId: string, node: UserNode): NodeDef {
  if (node.graph) return subgraphNodeDef(userNodeType(assetId), node.name, node.description, node.graph);
  const fn = userFunctionName(assetId);
  const problems = userNodeProblems(node);
  return {
    type: userNodeType(assetId),
    category: 'user',
    labelKey: 'node.user',
    label: node.name || assetId,
    description: node.description,
    readsScene: READS_SCENE.test(node.glsl),
    litOnly: readsLights(node.glsl),
    inputs: node.inputs.map(inputPort),
    outputs: node.outputs.map((p) => ({ id: p.id, labelKey: 'port.user', label: p.name || p.id, type: p.type })),
    emit: (ctx) => {
      if (problems.length) {
        ctx.problem({ code: 'user_node_invalid', args: { name: node.name || assetId } });
        return {};
      }
      for (const port of node.inputs) {
        if (port.type === 'texture' && !ctx.linked(port.id)) ctx.problem({ code: 'texture_not_linked' });
      }
      ctx.declare(fn, userFunction(fn, node));
      const outs = node.outputs.map((p) => ctx.temp(p.type, literal(p.type, [])));
      ctx.line(`${fn}(${[...node.inputs.map((p) => ctx.input(p.id)), ...outs].join(', ')});`);
      return Object.fromEntries(node.outputs.map((p, k) => [p.id, outs[k]!]));
    },
  };
}
