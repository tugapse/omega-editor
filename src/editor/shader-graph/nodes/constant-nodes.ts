/** Fixed values, set on the node. */
import { literal } from '../model/port-types';
import { NodeDef } from './node-definition';
import { PortType } from '../model/graph-types';
import { COLOR_MODE_SETTING } from './property-nodes';

function constant(name: string, type: PortType, kind: 'number' | 'vector' | 'color', value: number[]): NodeDef {
  return {
    type: `constant.${name}`,
    category: 'constant',
    labelKey: `node.constant_${name}`,
    inputs: [],
    outputs: [{ id: 'out', labelKey: 'port.value', type }],
    settings: [
      ...(kind === 'color' ? [COLOR_MODE_SETTING] : []),
      { id: 'value', labelKey: 'setting.value', kind, default: value },
    ],
    emit: (ctx) => ({ out: literal(type, ctx.setting('value') as number[]) }),
  };
}

export const CONSTANT_NODES: readonly NodeDef[] = [
  constant('float', 'float', 'number', [1]),
  constant('vec2', 'vec2', 'vector', [0, 0]),
  constant('vec3', 'vec3', 'vector', [0, 0, 0]),
  constant('vec4', 'vec4', 'vector', [0, 0, 0, 0]),
  constant('color', 'vec4', 'color', [1, 1, 1, 1]),
];
