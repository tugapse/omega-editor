/** Yes or no, as 1 and 0: comparing numbers, joining answers and choosing by one. */
import { NodeDef, PortDef } from './node-definition';

const A: PortDef = { id: 'a', labelKey: 'port.a', type: 'float', default: [0] };
const B: PortDef = { id: 'b', labelKey: 'port.b', type: 'float', default: [0] };
const OUT: PortDef = { id: 'out', labelKey: 'port.result', type: 'float' };

/** Each comparison, true or false in GLSL. Equal allows for rounding. */
const COMPARISONS: Readonly<Record<string, (a: string, b: string) => string>> = {
  greater: (a, b) => `${a} > ${b}`,
  greater_equal: (a, b) => `${a} >= ${b}`,
  less: (a, b) => `${a} < ${b}`,
  less_equal: (a, b) => `${a} <= ${b}`,
  equal: (a, b) => `abs(${a} - ${b}) < 0.0001`,
  not_equal: (a, b) => `abs(${a} - ${b}) >= 0.0001`,
};

const COMPARE: NodeDef = {
  type: 'logic.compare',
  category: 'logic',
  labelKey: 'node.logic_compare',
  keywords: true,
  inputs: [A, B],
  outputs: [OUT],
  settings: [{
    id: 'test', labelKey: 'setting.compare', kind: 'select', default: 'greater',
    options: Object.keys(COMPARISONS).map((value) => ({ value, labelKey: `option.compare_${value}` })),
  }],
  emit: (ctx) => {
    const test = COMPARISONS[String(ctx.setting('test'))] ?? COMPARISONS['greater']!;
    return { out: `((${test(ctx.input('a'), ctx.input('b'))}) ? 1.0 : 0.0)` };
  },
};

const BRANCH: NodeDef = {
  type: 'logic.branch',
  category: 'logic',
  labelKey: 'node.logic_branch',
  keywords: true,
  inputs: [
    { id: 'condition', labelKey: 'port.condition', type: 'float', default: [1] },
    { id: 'yes', labelKey: 'port.when_true', type: 'dynamic', default: [1] },
    { id: 'no', labelKey: 'port.when_false', type: 'dynamic', default: [0] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  emit: (ctx) => ({ out: `(${ctx.input('condition')} > 0.5 ? ${ctx.input('yes')} : ${ctx.input('no')})` }),
};

function gate(name: string, inputs: PortDef[], glsl: (a: string, b: string) => string): NodeDef {
  return {
    type: `logic.${name}`, category: 'logic', labelKey: `node.logic_${name}`, inputs, outputs: [OUT],
    emit: (ctx) => ({ out: `((${glsl(`${ctx.input('a')} > 0.5`, inputs.length > 1 ? `${ctx.input('b')} > 0.5` : '')}) ? 1.0 : 0.0)` }),
  };
}

export const LOGIC_NODES: readonly NodeDef[] = [
  COMPARE,
  BRANCH,
  gate('and', [A, B], (a, b) => `${a} && ${b}`),
  gate('or', [A, B], (a, b) => `${a} || ${b}`),
  gate('not', [A], (a) => `!(${a})`),
];
