/**
 * @fileoverview Reads and writes `.shadernode` documents (format "omega.shadernode").
 * What is read is checked field by field; a node that does not pass
 * `userNodeProblems` is still read, so its window can show what to fix.
 */
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { portSize } from '../model/port-types';
import { IMPLICIT_INPUTS, UserImplicit, UserNode, UserPort, UserPortType } from './user-node';
import { ShaderGraphDocumentFile } from '../document/shader-graph-document-file';
import { ShaderGraph } from '../model/graph-types';
import { subgraphPorts } from '../compiler/subgraph-compiler';
import { SUBGRAPH_INPUT, SUBGRAPH_OUTPUT } from '../nodes/subgraph-nodes';

const FORMAT = AssetKinds.ofType('shadernode').document!;
const TYPES: readonly UserPortType[] = ['float', 'vec2', 'vec3', 'vec4', 'texture'];
/** The most ports a side has. */
export const USER_PORTS_MAX = 16;
/** The longest name or description kept. */
const TEXT_MAX = 400;
/** The longest GLSL body kept. */
const GLSL_MAX = 20000;

export class UserNodeFile {
  /** The document's JSON text. */
  static write(node: UserNode): string {
    return EditorDocuments.write(FORMAT, node);
  }

  /**
   * A node from a document's text.
   * @throws DocumentError when it is not a shader node this editor reads.
   */
  static read(text: string): UserNode {
    return UserNodeFile.from(EditorDocuments.read<unknown>(text, FORMAT).data);
  }

  /** A node from untrusted data. */
  static from(raw: any): UserNode {
    const node: UserNode = {
      name: UserNodeFile.text(raw?.name, TEXT_MAX),
      description: UserNodeFile.text(raw?.description, TEXT_MAX),
      inputs: UserNodeFile.ports(raw?.inputs, true),
      outputs: UserNodeFile.ports(raw?.outputs, false),
      glsl: UserNodeFile.text(raw?.glsl, GLSL_MAX),
    };
    if (raw?.graph && typeof raw.graph === 'object') node.graph = ShaderGraphDocumentFile.from(raw.graph);
    return node;
  }

  /**
   * A subgraph as its file keeps it: the graph, and its ports described from
   * its Input and Output nodes (for whoever reads the file).
   */
  static subgraph(name: string, description: string, graph: ShaderGraph): UserNode {
    const ports = subgraphPorts(graph);
    const described = (list: typeof ports.inputs): UserPort[] =>
      list.map((p) => ({ id: p.id, name: p.label ?? '', type: p.type === 'dynamic' ? 'float' : p.type }));
    return { name, description, inputs: described(ports.inputs), outputs: described(ports.outputs), glsl: '', graph };
  }

  /**
   * The subgraph a new file starts with: one input, doubled, to one output.
   * @param name Its name.
   */
  static starterSubgraph(name: string): UserNode {
    const graph: ShaderGraph = {
      nodes: [
        { id: 'in', type: SUBGRAPH_INPUT, x: 0, y: 0, values: { name: 'In', size: '1', default: [0.5] } },
        { id: 'twice', type: 'math.multiply', x: 260, y: 0, values: { b: [2] } },
        { id: 'out', type: SUBGRAPH_OUTPUT, x: 520, y: 0, values: { name: 'Out', size: '1' } },
      ],
      links: [
        { id: 'l1', from: { node: 'in', port: 'out' }, to: { node: 'twice', port: 'a' } },
        { id: 'l2', from: { node: 'twice', port: 'out' }, to: { node: 'out', port: 'value' } },
      ],
    };
    return UserNodeFile.subgraph(name, '', graph);
  }

  /**
   * The node a new file starts with: a dot pattern, to show how it works.
   * @param name Its name.
   */
  static starter(name: string): UserNode {
    return {
      name,
      description: '',
      inputs: [
        { id: 'uv', name: 'UV', type: 'vec2', implicit: 'uv' },
        { id: 'scale', name: 'Scale', type: 'float', default: [8] },
      ],
      outputs: [{ id: 'result', name: 'Result', type: 'float' }],
      glsl: [
        '// The inputs are the parameters; give every output a value.',
        'vec2 cell = fract(uv * scale) - 0.5;',
        'result = smoothstep(0.35, 0.3, length(cell));',
      ].join('\n'),
    };
  }

  private static text(raw: unknown, max: number): string {
    return typeof raw === 'string' ? raw.slice(0, max) : '';
  }

  private static ports(raw: unknown, input: boolean): UserPort[] {
    const ports: UserPort[] = [];
    for (const p of Array.isArray(raw) ? raw.slice(0, USER_PORTS_MAX) : []) {
      if (typeof p?.id !== 'string') continue;
      const type: UserPortType = TYPES.includes(p.type) ? p.type : 'float';
      const port: UserPort = { id: p.id.slice(0, 64), name: UserNodeFile.text(p.name, 60), type };
      if (input && type !== 'texture') {
        if (typeof p.implicit === 'string' && p.implicit in IMPLICIT_INPUTS) port.implicit = p.implicit as UserImplicit;
        if (Array.isArray(p.default) && p.default.every((n: unknown) => Number.isFinite(n))) port.default = p.default.slice(0, portSize(type));
      }
      ports.push(port);
    }
    return ports;
  }
}
