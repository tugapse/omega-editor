/** Taking vectors apart and putting them together. */
import { NodeDef } from './node-definition';

const SPLIT: NodeDef = {
  type: 'vector.split',
  category: 'vector',
  labelKey: 'node.vector_split',
  inputs: [{ id: 'in', labelKey: 'port.vector', type: 'vec4', default: [0, 0, 0, 0] }],
  outputs: ['x', 'y', 'z', 'w'].map((c) => ({ id: c, labelKey: `port.${c}`, type: 'float' as const })),
  emit: (ctx) => {
    const v = ctx.temp('vec4', ctx.input('in'));
    return { x: `${v}.x`, y: `${v}.y`, z: `${v}.z`, w: `${v}.w` };
  },
};

const COMBINE: NodeDef = {
  type: 'vector.combine',
  category: 'vector',
  labelKey: 'node.vector_combine',
  inputs: ['x', 'y', 'z', 'w'].map((c) => ({ id: c, labelKey: `port.${c}`, type: 'float' as const, default: [c === 'w' ? 1 : 0] })),
  outputs: [
    { id: 'xyzw', labelKey: 'port.xyzw', type: 'vec4' },
    { id: 'xyz', labelKey: 'port.xyz', type: 'vec3' },
    { id: 'xy', labelKey: 'port.xy', type: 'vec2' },
  ],
  emit: (ctx) => {
    const v = ctx.temp('vec4', `vec4(${ctx.input('x')}, ${ctx.input('y')}, ${ctx.input('z')}, ${ctx.input('w')})`);
    return { xyzw: v, xyz: `${v}.xyz`, xy: `${v}.xy` };
  },
};

const NORMALIZE: NodeDef = {
  type: 'vector.normalize',
  category: 'vector',
  labelKey: 'node.vector_normalize',
  inputs: [{ id: 'in', labelKey: 'port.vector', type: 'vec3', default: [0, 1, 0] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
  emit: (ctx) => ({ out: `normalize(${ctx.input('in')})` }),
};

export const VECTOR_NODES: readonly NodeDef[] = [SPLIT, COMBINE, NORMALIZE];
