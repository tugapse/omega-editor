/**
 * @fileoverview Reads and writes `.shadernode` documents (format "omega.shadernode").
 * What is read is checked field by field; a node that does not pass
 * `userNodeProblems` is still read, so its window can show what to fix.
 */
import { EditorDocuments } from '@editor/assets/documents/editor-document';
import { AssetKinds } from '@editor/assets/explorer/asset-kinds';
import { portSize } from '../model/port-types';
import { IMPLICIT_INPUTS, UserImplicit, UserNode, UserPort, UserPortType } from './user-node';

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
    return {
      name: UserNodeFile.text(raw?.name, TEXT_MAX),
      description: UserNodeFile.text(raw?.description, TEXT_MAX),
      inputs: UserNodeFile.ports(raw?.inputs, true),
      outputs: UserNodeFile.ports(raw?.outputs, false),
      glsl: UserNodeFile.text(raw?.glsl, GLSL_MAX),
    };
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
