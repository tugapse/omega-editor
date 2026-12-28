/** What the graph knows of the pixel (GraphInput in the engine's graph-input.glsl). */
import type { GraphMeshInput } from 'omega-game-engine';
import { NodeDef, PortDef } from './node-definition';
import { PortType } from '../model/graph-types';

function input(name: string, type: PortType, glsl: string, reads?: GraphMeshInput): NodeDef {
  const out: PortDef = { id: 'out', labelKey: `port.${name}`, type };
  return {
    type: `input.${name}`, category: 'input', labelKey: `node.input_${name}`, inputs: [], outputs: [out],
    emit: (ctx) => {
      if (reads) ctx.reads(reads);
      return { out: glsl };
    },
  };
}

/** The mesh's vertex colours: as a colour to show, and each channel as the file has it, for masks. */
const VERTEX_COLOR: NodeDef = {
  type: 'input.vertex_color',
  category: 'input',
  labelKey: 'node.input_vertex_color',
  inputs: [],
  outputs: [
    { id: 'rgba', labelKey: 'port.color', type: 'vec4' },
    { id: 'r', labelKey: 'port.r', type: 'float' },
    { id: 'g', labelKey: 'port.g', type: 'float' },
    { id: 'b', labelKey: 'port.b', type: 'float' },
    { id: 'a', labelKey: 'port.alpha', type: 'float' },
  ],
  emit: (ctx) => {
    ctx.reads('color');
    // The file has them linear; a graph's colours are as picked.
    return { rgba: 'vec4(pow(max(i.color.rgb, 0.0), vec3(1.0 / 2.2)), i.color.a)', r: 'i.color.r', g: 'i.color.g', b: 'i.color.b', a: 'i.color.a' };
  },
};

export const INPUT_NODES: readonly NodeDef[] = [
  input('uv', 'vec2', 'i.uv'),
  input('time', 'float', 'i.time'),
  input('position', 'vec3', 'i.position'),
  input('normal', 'vec3', 'i.normal'),
  input('view_dir', 'vec3', 'i.viewDir'),
  input('object_position', 'vec3', 'i.objectPosition', 'object'),
  input('object_normal', 'vec3', 'i.objectNormal', 'object'),
  input('tangent', 'vec3', 'i.tangent'),
  input('bitangent', 'vec3', 'i.bitangent'),
  VERTEX_COLOR,
  input('uv2', 'vec2', 'i.uv2', 'uv2'),
  input('vertex_index', 'float', 'i.ids.x', 'ids'),
  input('instance_index', 'float', 'i.ids.y', 'ids'),
];
