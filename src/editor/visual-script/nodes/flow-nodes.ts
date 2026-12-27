import { VsNodeDef } from './vs-node-definition';

export const FLOW_NODES: readonly VsNodeDef[] = [
  {
    type: 'flow.branch',
    category: 'flow',
    labelKey: 'node.flow_branch',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'condition', labelKey: 'port.condition', type: 'boolean', default: false },
    ],
    outputs: [
      { id: 'true', labelKey: 'port.true', type: 'exec' },
      { id: 'false', labelKey: 'port.false', type: 'exec' },
    ],
    exec(ctx) {
      const cond = ctx.input('condition');
      ctx.line(`if (${cond}) {`);
      ctx.emitExec('true');
      ctx.line('} else {');
      ctx.emitExec('false');
      ctx.line('}');
    },
  },
  {
    type: 'flow.sequence',
    category: 'flow',
    labelKey: 'node.flow_sequence',
    inputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    outputs: [
      { id: 'then0', labelKey: 'port.then_0', type: 'exec' },
      { id: 'then1', labelKey: 'port.then_1', type: 'exec' },
    ],
    exec(ctx) {
      ctx.emitExec('then0');
      ctx.emitExec('then1');
    },
  },
  {
    type: 'flow.for',
    category: 'flow',
    labelKey: 'node.flow_for',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'start', labelKey: 'port.start', type: 'number', default: [0] },
      { id: 'end', labelKey: 'port.end', type: 'number', default: [10] },
    ],
    outputs: [
      { id: 'body', labelKey: 'port.body', type: 'exec' },
      { id: 'index', labelKey: 'port.index', type: 'number' },
      { id: 'done', labelKey: 'port.completed', type: 'exec' },
    ],
    exec(ctx) {
      const start = ctx.input('start');
      const end = ctx.input('end');
      const idx = ctx.freshVar('i');
      ctx.setOutput('index', idx);
      ctx.line(`for (let ${idx} = ${start}; ${idx} < ${end}; ${idx}++) {`);
      ctx.emitExec('body');
      ctx.line('}');
      ctx.emitExec('done');
    },
  },
  {
    type: 'flow.for_each',
    category: 'flow',
    labelKey: 'node.flow_for_each',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'list', labelKey: 'port.list', type: 'list' },
    ],
    outputs: [
      { id: 'body', labelKey: 'port.body', type: 'exec' },
      { id: 'item', labelKey: 'port.item', type: 'any' },
      { id: 'index', labelKey: 'port.index', type: 'number' },
      { id: 'done', labelKey: 'port.completed', type: 'exec' },
    ],
    exec(ctx) {
      const listVar = ctx.freshVar('list');
      const idxVar = ctx.freshVar('i');
      const itemVar = ctx.freshVar('item');
      ctx.line(`const ${listVar} = ${ctx.input('list')};`);
      ctx.line(`if (Array.isArray(${listVar})) {`);
      ctx.line(`for (let ${idxVar} = 0; ${idxVar} < ${listVar}.length; ${idxVar}++) {`);
      ctx.line(`const ${itemVar} = ${listVar}[${idxVar}];`);
      ctx.setOutput('item', itemVar);
      ctx.setOutput('index', idxVar);
      ctx.emitExec('body');
      ctx.line('}');
      ctx.line('}');
      ctx.emitExec('done');
    },
  },
  {
    type: 'flow.once',
    category: 'flow',
    labelKey: 'node.flow_once',
    inputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    outputs: [{ id: 'out', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const flag = `_once_${ctx.node.id}`;
      ctx.addField(`private ${flag} = false;`);
      ctx.line(`if (!this.${flag}) {`);
      ctx.line(`  this.${flag} = true;`);
      ctx.emitExec('out');
      ctx.line('}');
    },
  },
];
