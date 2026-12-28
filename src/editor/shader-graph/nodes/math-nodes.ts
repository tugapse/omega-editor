/** Arithmetic on numbers and vectors, as wide as their widest input. */
import { EmitContext, NodeDef, PortDef } from './node-definition';

const A: PortDef = { id: 'a', labelKey: 'port.a', type: 'dynamic', default: [0] };
const B: PortDef = { id: 'b', labelKey: 'port.b', type: 'dynamic', default: [0] };
const X: PortDef = { id: 'x', labelKey: 'port.x', type: 'dynamic', default: [0] };
const OUT: PortDef = { id: 'out', labelKey: 'port.result', type: 'dynamic' };
const FLOAT_OUT: PortDef = { id: 'out', labelKey: 'port.result', type: 'float' };

function math(name: string, inputs: PortDef[], glsl: (ctx: EmitContext) => string, output: PortDef = OUT): NodeDef {
  return { type: `math.${name}`, category: 'math', labelKey: `node.math_${name}`, inputs, outputs: [output], emit: (ctx) => ({ out: glsl(ctx) }) };
}

const one = (port: PortDef, value: number[]): PortDef => ({ ...port, default: value });

/** How much a value changes from one pixel to the next: only pixels have neighbours. */
const derivative = (name: string, fn: string): NodeDef => ({ ...math(name, [X], (c) => `${fn}(${c.input('x')})`), pixelOnly: true });

export const MATH_NODES: readonly NodeDef[] = [
  math('add', [A, B], (c) => `(${c.input('a')} + ${c.input('b')})`),
  math('subtract', [A, B], (c) => `(${c.input('a')} - ${c.input('b')})`),
  { ...math('multiply', [one(A, [1]), one(B, [1])], (c) => `(${c.input('a')} * ${c.input('b')})`), keywords: true },
  math('divide', [A, one(B, [1])], (c) => `(${c.input('a')} / ${c.input('b')})`),
  math('one_minus', [X], (c) => `(1.0 - ${c.input('x')})`),
  math('power', [X, one(B, [2])], (c) => `pow(max(${c.input('x')}, 0.0), ${c.input('b')})`),
  math('abs', [X], (c) => `abs(${c.input('x')})`),
  math('fract', [X], (c) => `fract(${c.input('x')})`),
  math('sine', [X], (c) => `sin(${c.input('x')})`),
  math('cosine', [X], (c) => `cos(${c.input('x')})`),
  math('exp', [X], (c) => `exp(${c.input('x')})`),
  math('floor', [X], (c) => `floor(${c.input('x')})`),
  math('sign', [X], (c) => `sign(${c.input('x')})`),
  math('negate', [X], (c) => `(-(${c.input('x')}))`),
  math('saturate', [X], (c) => `clamp(${c.input('x')}, 0.0, 1.0)`),
  math('min', [A, B], (c) => `min(${c.input('a')}, ${c.input('b')})`),
  math('max', [A, B], (c) => `max(${c.input('a')}, ${c.input('b')})`),
  {
    ...math('lerp', [A, one(B, [1]), { id: 't', labelKey: 'port.t', type: 'dynamic', default: [0.5] }],
      (c) => `mix(${c.input('a')}, ${c.input('b')}, ${c.input('t')})`),
    keywords: true,
  },
  math('clamp', [X, { id: 'min', labelKey: 'port.min', type: 'dynamic', default: [0] }, { id: 'max', labelKey: 'port.max', type: 'dynamic', default: [1] }],
    (c) => `clamp(${c.input('x')}, ${c.input('min')}, ${c.input('max')})`),
  math('smoothstep', [{ id: 'edge0', labelKey: 'port.edge0', type: 'dynamic', default: [0] }, { id: 'edge1', labelKey: 'port.edge1', type: 'dynamic', default: [1] }, X],
    (c) => `smoothstep(${c.input('edge0')}, ${c.input('edge1')}, ${c.input('x')})`),
  math('remap', [
    X,
    { id: 'in_min', labelKey: 'port.in_min', type: 'dynamic', default: [0] },
    { id: 'in_max', labelKey: 'port.in_max', type: 'dynamic', default: [1] },
    { id: 'out_min', labelKey: 'port.out_min', type: 'dynamic', default: [0] },
    { id: 'out_max', labelKey: 'port.out_max', type: 'dynamic', default: [1] },
  ], (c) => `mix(${c.input('out_min')}, ${c.input('out_max')}, (${c.input('x')} - ${c.input('in_min')}) / max(${c.input('in_max')} - ${c.input('in_min')}, 0.00001))`),
  math('dot', [A, B], (c) => `dot(${c.input('a')}, ${c.input('b')})`, FLOAT_OUT),
  math('length', [X], (c) => `length(${c.input('x')})`, FLOAT_OUT),
  math('modulo', [X, one(B, [1])], (c) => `mod(${c.input('x')}, ${c.input('b')})`),
  math('sqrt', [X], (c) => `sqrt(max(${c.input('x')}, 0.0))`),
  math('round', [X], (c) => `floor(${c.input('x')} + 0.5)`),
  math('ceil', [X], (c) => `ceil(${c.input('x')})`),
  math('truncate', [X], (c) => `trunc(${c.input('x')})`),
  math('log', [one(X, [1])], (c) => `log(max(${c.input('x')}, 0.000001))`),
  math('tangent', [X], (c) => `tan(${c.input('x')})`),
  math('arcsine', [X], (c) => `asin(clamp(${c.input('x')}, -1.0, 1.0))`),
  math('arccosine', [X], (c) => `acos(clamp(${c.input('x')}, -1.0, 1.0))`),
  math('arctangent2', [{ id: 'y', labelKey: 'port.y', type: 'dynamic', default: [0] }, one(X, [1])], (c) => `atan(${c.input('y')}, ${c.input('x')})`),
  math('distance', [A, B], (c) => `distance(${c.input('a')}, ${c.input('b')})`, FLOAT_OUT),
  derivative('ddx', 'dFdx'),
  derivative('ddy', 'dFdy'),
  derivative('fwidth', 'fwidth'),
  math('step', [{ id: 'edge', labelKey: 'port.edge', type: 'dynamic', default: [0.5] }, X], (c) => `step(${c.input('edge')}, ${c.input('x')})`),
];
