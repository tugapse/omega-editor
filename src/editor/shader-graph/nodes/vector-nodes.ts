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

/** A direction bounced off a surface: the view mirrored by the normal gives what a mirror shows. */
const REFLECT: NodeDef = {
  type: 'vector.reflect',
  category: 'vector',
  labelKey: 'node.vector_reflect',
  inputs: [
    { id: 'in', labelKey: 'port.direction', type: 'vec3', implicit: '(-i.viewDir)' },
    { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
  emit: (ctx) => ({ out: `reflect(${ctx.input('in')}, normalize(${ctx.input('normal')}))` }),
};

const CROSS: NodeDef = {
  type: 'vector.cross',
  category: 'vector',
  labelKey: 'node.vector_cross',
  inputs: [
    { id: 'a', labelKey: 'port.a', type: 'vec3', default: [1, 0, 0] },
    { id: 'b', labelKey: 'port.b', type: 'vec3', default: [0, 1, 0] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
  emit: (ctx) => ({ out: `cross(${ctx.input('a')}, ${ctx.input('b')})` }),
};

/** Turns a 2D point (a uv, a world xz) around a centre by an angle in radians. */
const ROTATE: NodeDef = {
  type: 'vector.rotate_2d',
  category: 'vector',
  labelKey: 'node.vector_rotate_2d',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'angle', labelKey: 'port.angle', type: 'float', default: [0] },
    { id: 'center', labelKey: 'port.center', type: 'vec2', default: [0.5, 0.5] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.uv', type: 'vec2' }],
  emit: (ctx) => {
    const a = ctx.temp('float', ctx.input('angle'));
    const c = ctx.temp('vec2', ctx.input('center'));
    return { out: `(mat2(cos(${a}), sin(${a}), -sin(${a}), cos(${a})) * (${ctx.input('uv')} - ${c}) + ${c})` };
  },
};

/** A direction bent as it enters another matter: 1.33 is water, 1.5 glass. */
const REFRACT: NodeDef = {
  type: 'vector.refract',
  category: 'vector',
  labelKey: 'node.vector_refract',
  inputs: [
    { id: 'in', labelKey: 'port.direction', type: 'vec3', implicit: '(-i.viewDir)' },
    { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' },
    { id: 'index', labelKey: 'port.refraction_index', type: 'float', default: [1.33] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
  emit: (ctx) => ({ out: `refract(normalize(${ctx.input('in')}), normalize(${ctx.input('normal')}), 1.0 / max(${ctx.input('index')}, 0.0001))` }),
};

export const VECTOR_NODES: readonly NodeDef[] = [SPLIT, COMBINE, NORMALIZE, REFLECT, CROSS, REFRACT, ROTATE];
