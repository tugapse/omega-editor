import { VsNodeDef } from './vs-node-definition';

export const LIST_NODES: readonly VsNodeDef[] = [
  {
    type: 'list.length',
    category: 'list',
    labelKey: 'node.list_length',
    inputs: [{ id: 'list', labelKey: 'port.list', type: 'list' }],
    outputs: [{ id: 'length', labelKey: 'port.length', type: 'number' }],
    eval: (ctx) => ({ length: `(Array.isArray(${ctx.input('list')}) ? ${ctx.input('list')}.length : 0)` }),
  },
  {
    type: 'list.get',
    category: 'list',
    labelKey: 'node.list_get',
    inputs: [
      { id: 'list', labelKey: 'port.list', type: 'list' },
      { id: 'index', labelKey: 'port.index', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'item', labelKey: 'port.item', type: 'any' }],
    eval: (ctx) => ({ item: `(Array.isArray(${ctx.input('list')}) ? ${ctx.input('list')}[Math.floor(${ctx.input('index')})] : undefined)` }),
  },
  {
    type: 'list.contains',
    category: 'list',
    labelKey: 'node.list_contains',
    inputs: [
      { id: 'list', labelKey: 'port.list', type: 'list' },
      { id: 'item', labelKey: 'port.item', type: 'any' },
    ],
    outputs: [{ id: 'found', labelKey: 'port.found', type: 'boolean' }],
    eval: (ctx) => ({ found: `(Array.isArray(${ctx.input('list')}) ? ${ctx.input('list')}.includes(${ctx.input('item')}) : false)` }),
  },
];
