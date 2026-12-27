import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const BEHAVIOUR_NODES: readonly VsNodeDef[] = [
  {
    type: 'behaviour.get',
    category: 'behaviour',
    labelKey: 'node.behaviour_get',
    inputs: [
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'name', labelKey: 'port.behaviour_name', type: 'string', default: '' },
    ],
    outputs: [{ id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' }],
    eval(ctx) {
      const n = ctx.input('name');
      return {
        behaviour: `${targetExpr(ctx)}?.behaviours.find((b: any) => b.className === ${n} || b.constructor?.name === ${n})`,
      };
    },
  },
  {
    type: 'behaviour.is_valid',
    category: 'behaviour',
    labelKey: 'node.behaviour_is_valid',
    inputs: [{ id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' }],
    outputs: [{ id: 'valid', labelKey: 'port.valid', type: 'boolean' }],
    eval: (ctx) => ({ valid: `Boolean(${ctx.input('behaviour')})` }),
  },
  {
    type: 'behaviour.set_active',
    category: 'behaviour',
    labelKey: 'node.behaviour_set_active',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' },
      { id: 'active', labelKey: 'port.active', type: 'boolean', default: true },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const b = ctx.freshVar('b');
      ctx.line(`const ${b} = ${ctx.input('behaviour')};`);
      ctx.line(`if (${b}) ${b}.active = ${ctx.input('active')};`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'behaviour.get_property',
    category: 'behaviour',
    labelKey: 'node.behaviour_get_property',
    inputs: [
      { id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' },
      { id: 'property', labelKey: 'port.property', type: 'string', default: '' },
    ],
    outputs: [{ id: 'value', labelKey: 'port.value', type: 'any' }],
    eval: (ctx) => ({ value: `(${ctx.input('behaviour')} as any)?.[${ctx.input('property')}]` }),
  },
  {
    type: 'behaviour.set_property',
    category: 'behaviour',
    labelKey: 'node.behaviour_set_property',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' },
      { id: 'property', labelKey: 'port.property', type: 'string', default: '' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const b = ctx.freshVar('b');
      ctx.line(`const ${b} = ${ctx.input('behaviour')} as any;`);
      ctx.line(`if (${b}) ${b}[${ctx.input('property')}] = ${ctx.input('value')};`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'behaviour.call_method',
    category: 'behaviour',
    labelKey: 'node.behaviour_call_method',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'behaviour', labelKey: 'port.behaviour', type: 'behaviour' },
      { id: 'method', labelKey: 'port.method', type: 'string', default: '' },
    ],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'result', labelKey: 'port.result', type: 'any' },
    ],
    exec(ctx) {
      const r = ctx.freshVar('res');
      ctx.line(`const ${r} = (${ctx.input('behaviour')} as any)?.[${ctx.input('method')}]?.();`);
      ctx.setOutput('result', r);
      ctx.emitExec('exec');
    },
  },
];
