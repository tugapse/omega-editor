import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const ANIMATION_NODES: readonly VsNodeDef[] = [
  {
    type: 'animation.play',
    category: 'animation',
    labelKey: 'node.animation_play',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'clip', labelKey: 'port.clip', type: 'string', default: '' },
      { id: 'loop', labelKey: 'port.loop', type: 'boolean', default: true },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('Animator');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(Animator)?.play(${ctx.input('clip')}, { loop: ${ctx.input('loop')} });`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'animation.stop',
    category: 'animation',
    labelKey: 'node.animation_stop',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('Animator');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(Animator)?.stop();`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'animation.set_param',
    category: 'animation',
    labelKey: 'node.animation_set_param',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: '' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('Animator');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(Animator)?.set(${ctx.input('name')}, ${ctx.input('value')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'animation.trigger',
    category: 'animation',
    labelKey: 'node.animation_trigger',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('Animator');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(Animator)?.trigger(${ctx.input('name')});`);
      ctx.emitExec('exec');
    },
  },
];
