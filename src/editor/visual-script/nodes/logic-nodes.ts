import { VsNodeDef } from './vs-node-definition';

export const LOGIC_NODES: readonly VsNodeDef[] = [
  {
    type: 'logic.compare',
    category: 'logic',
    labelKey: 'node.logic_compare',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'number', default: [0] },
      { id: 'b', labelKey: 'port.b', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'boolean' }],
    settings: [
      {
        id: 'op',
        labelKey: 'setting.operator',
        kind: 'select',
        default: '==',
        options: [
          { value: '==', labelKey: 'option.op_eq' },
          { value: '!=', labelKey: 'option.op_neq' },
          { value: '<', labelKey: 'option.op_lt' },
          { value: '<=', labelKey: 'option.op_lte' },
          { value: '>', labelKey: 'option.op_gt' },
          { value: '>=', labelKey: 'option.op_gte' },
        ],
      },
    ],
    eval(ctx) {
      const raw = String(ctx.setting('op'));
      const op = raw === '==' ? '===' : raw === '!=' ? '!==' : ['<', '<=', '>', '>='].includes(raw) ? raw : '===';
      return { out: `(${ctx.input('a')} ${op} ${ctx.input('b')})` };
    },
  },
  {
    type: 'logic.and',
    category: 'logic',
    labelKey: 'node.logic_and',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'boolean', default: false },
      { id: 'b', labelKey: 'port.b', type: 'boolean', default: false },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'boolean' }],
    eval: (ctx) => ({ out: `(${ctx.input('a')} && ${ctx.input('b')})` }),
  },
  {
    type: 'logic.or',
    category: 'logic',
    labelKey: 'node.logic_or',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'boolean', default: false },
      { id: 'b', labelKey: 'port.b', type: 'boolean', default: false },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'boolean' }],
    eval: (ctx) => ({ out: `(${ctx.input('a')} || ${ctx.input('b')})` }),
  },
  {
    type: 'logic.not',
    category: 'logic',
    labelKey: 'node.logic_not',
    inputs: [{ id: 'a', labelKey: 'port.value', type: 'boolean', default: false }],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'boolean' }],
    eval: (ctx) => ({ out: `(!${ctx.input('a')})` }),
  },
  {
    type: 'logic.select',
    category: 'logic',
    labelKey: 'node.logic_select',
    inputs: [
      { id: 'condition', labelKey: 'port.condition', type: 'boolean', default: false },
      { id: 'a', labelKey: 'port.true_value', type: 'any' },
      { id: 'b', labelKey: 'port.false_value', type: 'any' },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'any' }],
    eval: (ctx) => ({ out: `(${ctx.input('condition')} ? ${ctx.input('a')} : ${ctx.input('b')})` }),
  },
];
