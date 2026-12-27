import { VsNodeDef } from './vs-node-definition';

export const STRING_NODES: readonly VsNodeDef[] = [
  {
    type: 'string.concat',
    category: 'string',
    labelKey: 'node.string_concat',
    inputs: [
      { id: 'a', labelKey: 'port.a', type: 'string', default: '' },
      { id: 'b', labelKey: 'port.b', type: 'string', default: '' },
    ],
    outputs: [{ id: 'out', labelKey: 'port.result', type: 'string' }],
    eval: (ctx) => ({ out: `(${ctx.input('a')} + ${ctx.input('b')})` }),
  },
  {
    type: 'string.to_string',
    category: 'string',
    labelKey: 'node.string_to_string',
    inputs: [{ id: 'value', labelKey: 'port.value', type: 'any' }],
    outputs: [{ id: 'out', labelKey: 'port.text', type: 'string' }],
    eval: (ctx) => ({ out: `String(${ctx.input('value')})` }),
  },
];
