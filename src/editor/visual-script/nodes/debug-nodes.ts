import { VsNodeDef } from './vs-node-definition';

export const DEBUG_NODES: readonly VsNodeDef[] = [
  {
    type: 'debug.log',
    category: 'debug',
    labelKey: 'node.debug_log',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'message', labelKey: 'port.message', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.line(`console.log(${ctx.input('message')});`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'debug.warn',
    category: 'debug',
    labelKey: 'node.debug_warn',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'message', labelKey: 'port.message', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.line(`console.warn(${ctx.input('message')});`);
      ctx.emitExec('exec');
    },
  },
];
