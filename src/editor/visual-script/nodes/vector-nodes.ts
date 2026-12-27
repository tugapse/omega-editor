import { VsNodeDef } from './vs-node-definition';

export const VECTOR_NODES: readonly VsNodeDef[] = [
  {
    type: 'vec3.make',
    category: 'vector',
    labelKey: 'node.vec3_make',
    inputs: [
      { id: 'x', labelKey: 'port.x', type: 'number', default: [0] },
      { id: 'y', labelKey: 'port.y', type: 'number', default: [0] },
      { id: 'z', labelKey: 'port.z', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.vector', type: 'vec3' }],
    eval: (ctx) => ({ out: `[${ctx.input('x')}, ${ctx.input('y')}, ${ctx.input('z')}]` }),
  },
  {
    type: 'vec3.break',
    category: 'vector',
    labelKey: 'node.vec3_break',
    inputs: [{ id: 'v', labelKey: 'port.vector', type: 'vec3', default: [0, 0, 0] }],
    outputs: [
      { id: 'x', labelKey: 'port.x', type: 'number' },
      { id: 'y', labelKey: 'port.y', type: 'number' },
      { id: 'z', labelKey: 'port.z', type: 'number' },
    ],
    eval(ctx) {
      const v = ctx.input('v');
      return { x: `(${v})[0]`, y: `(${v})[1]`, z: `(${v})[2]` };
    },
  },
  {
    type: 'vec3.add',
    category: 'vector',
    labelKey: 'node.vec3_add',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'vec3', default: [0, 0, 0] },
      { id: 'b', labelKey: 'port.b', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
    eval(ctx) {
      const a = ctx.input('a'), b = ctx.input('b');
      return { out: `[${a}[0] + ${b}[0], ${a}[1] + ${b}[1], ${a}[2] + ${b}[2]]` };
    },
  },
  {
    type: 'vec3.scale',
    category: 'vector',
    labelKey: 'node.vec3_scale',
    inputs: [
      { id: 'v', labelKey: 'port.vector', type: 'vec3', default: [0, 0, 0] },
      { id: 's', labelKey: 'port.scale', type: 'number', default: [1] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
    eval(ctx) {
      const v = ctx.input('v'), s = ctx.input('s');
      return { out: `[${v}[0] * ${s}, ${v}[1] * ${s}, ${v}[2] * ${s}]` };
    },
  },
  {
    type: 'vec3.length',
    category: 'vector',
    labelKey: 'node.vec3_length',
    inputs: [{ id: 'v', labelKey: 'port.vector', type: 'vec3', default: [0, 0, 0] }],
    outputs: [{ id: 'out', labelKey: 'port.length', type: 'number' }],
    eval(ctx) {
      const v = ctx.input('v');
      return { out: `Math.hypot(${v}[0], ${v}[1], ${v}[2])` };
    },
  },
  {
    type: 'vec3.distance',
    category: 'vector',
    labelKey: 'node.vec3_distance',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'vec3', default: [0, 0, 0] },
      { id: 'b', labelKey: 'port.b', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.distance', type: 'number' }],
    eval(ctx) {
      const a = ctx.input('a'), b = ctx.input('b');
      return { out: `Math.hypot(${b}[0] - ${a}[0], ${b}[1] - ${a}[1], ${b}[2] - ${a}[2])` };
    },
  },
];
