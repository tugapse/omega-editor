import { VsNodeDef } from './vs-node-definition';

function binaryMath(type: string, labelKey: string, op: string, defaultB = 0): VsNodeDef {
  return {
    type,
    category: 'math',
    labelKey,
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'number', default: [0] },
      { id: 'b', labelKey: 'port.b', type: 'number', default: [defaultB] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => ({ out: `(${ctx.input('a')} ${op} ${ctx.input('b')})` }),
  };
}

function unaryMath(type: string, labelKey: string, fn: string): VsNodeDef {
  return {
    type,
    category: 'math',
    labelKey,
    inputs: [{ id: 'x', labelKey: 'port.value', type: 'number', default: [0] }],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => ({ out: `${fn}(${ctx.input('x')})` }),
  };
}

export const MATH_NODES: readonly VsNodeDef[] = [
  binaryMath('math.add', 'node.math_add', '+'),
  binaryMath('math.sub', 'node.math_sub', '-'),
  binaryMath('math.mul', 'node.math_mul', '*', 1),
  binaryMath('math.div', 'node.math_div', '/', 1),
  binaryMath('math.mod', 'node.math_mod', '%', 1),
  {
    type: 'math.min',
    category: 'math',
    labelKey: 'node.math_min',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'number', default: [0] },
      { id: 'b', labelKey: 'port.b', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => ({ out: `Math.min(${ctx.input('a')}, ${ctx.input('b')})` }),
  },
  {
    type: 'math.max',
    category: 'math',
    labelKey: 'node.math_max',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'number', default: [0] },
      { id: 'b', labelKey: 'port.b', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => ({ out: `Math.max(${ctx.input('a')}, ${ctx.input('b')})` }),
  },
  {
    type: 'math.clamp',
    category: 'math',
    labelKey: 'node.math_clamp',
    inputs: [
      { id: 'x', labelKey: 'port.value', type: 'number', default: [0] },
      { id: 'min', labelKey: 'port.min', type: 'number', default: [0] },
      { id: 'max', labelKey: 'port.max', type: 'number', default: [1] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => ({ out: `Math.min(Math.max(${ctx.input('x')}, ${ctx.input('min')}), ${ctx.input('max')})` }),
  },
  {
    type: 'math.lerp',
    category: 'math',
    labelKey: 'node.math_lerp',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'number', default: [0] },
      { id: 'b', labelKey: 'port.b', type: 'number', default: [1] },
      { id: 't', labelKey: 'port.t', type: 'number', default: [0.5] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => {
      const a = ctx.input('a');
      return { out: `(${a} + (${ctx.input('b')} - ${a}) * ${ctx.input('t')})` };
    },
  },
  unaryMath('math.abs', 'node.math_abs', 'Math.abs'),
  unaryMath('math.sin', 'node.math_sin', 'Math.sin'),
  unaryMath('math.cos', 'node.math_cos', 'Math.cos'),
  {
    type: 'math.random',
    category: 'math',
    labelKey: 'node.math_random',
    inputs: [
      { id: 'min', labelKey: 'port.min', type: 'number', default: [0] },
      { id: 'max', labelKey: 'port.max', type: 'number', default: [1] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'number' }],
    eval: (ctx) => {
      const min = ctx.input('min');
      return { out: `(${min} + Math.random() * (${ctx.input('max')} - ${min}))` };
    },
  },
];
