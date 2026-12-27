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
  {
    type: 'flow.cooldown',
    category: 'flow',
    labelKey: 'node.flow_cooldown',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'duration', labelKey: 'port.duration', type: 'number', default: [1] },
    ],
    outputs: [
      { id: 'ready', labelKey: 'port.ready', type: 'exec' },
      { id: 'waiting', labelKey: 'port.waiting', type: 'exec' },
    ],
    exec(ctx) {
      const field = `_cd_${ctx.node.id}`;
      ctx.addField(`private ${field} = 0;`);
      ctx.addUpdateLine(`if (this.${field} > 0) this.${field} = Math.max(0, this.${field} - elapsed);`);
      ctx.line(`if (this.${field} <= 0) {`);
      ctx.line(`this.${field} = ${ctx.input('duration')};`);
      ctx.emitExec('ready');
      ctx.line('} else {');
      ctx.emitExec('waiting');
      ctx.line('}');
    },
  },
  {
    type: 'flow.delay',
    category: 'flow',
    labelKey: 'node.flow_delay',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'seconds', labelKey: 'port.seconds', type: 'number', default: [1] },
    ],
    outputs: [{ id: 'after', labelKey: 'port.after', type: 'exec' }],
    exec(ctx) {
      const timer = `_delay_${ctx.node.id}`;
      const cb = `_delayCb_${ctx.node.id}`;
      ctx.addField(`private ${timer} = -1;`);
      ctx.addField(`private ${cb}: (() => void) | null = null;`);
      ctx.addUpdateLine(
        `if (this.${timer} >= 0) { this.${timer} -= elapsed; if (this.${timer} <= 0) { this.${timer} = -1; const _fn = this.${cb}; this.${cb} = null; _fn?.(); } }`,
      );
      ctx.line(`this.${timer} = Math.max(0, ${ctx.input('seconds')});`);
      ctx.line(`this.${cb} = () => {`);
      ctx.emitExec('after');
      ctx.line('};');
    },
  },
  {
    type: 'flow.elapsed_time',
    category: 'flow',
    labelKey: 'node.flow_elapsed_time',
    inputs: [],
    outputs: [{ id: 'time', labelKey: 'port.time', type: 'number' }],
    eval(ctx) {
      ctx.addField('private _elapsedTime = 0;');
      ctx.addUpdateLine('this._elapsedTime += elapsed;');
      return { time: 'this._elapsedTime' };
    },
  },
];
