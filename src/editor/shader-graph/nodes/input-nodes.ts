/** What the graph knows of the pixel (GraphInput in the engine's graph-input.glsl). */
import { NodeDef, PortDef } from './node-definition';
import { PortType } from '../model/graph-types';

function input(name: string, type: PortType, glsl: string): NodeDef {
  const out: PortDef = { id: 'out', labelKey: `port.${name}`, type };
  return { type: `input.${name}`, category: 'input', labelKey: `node.input_${name}`, inputs: [], outputs: [out], emit: () => ({ out: glsl }) };
}

export const INPUT_NODES: readonly NodeDef[] = [
  input('uv', 'vec2', 'i.uv'),
  input('time', 'float', 'i.time'),
  input('position', 'vec3', 'i.position'),
  input('normal', 'vec3', 'i.normal'),
  input('view_dir', 'vec3', 'i.viewDir'),
];
