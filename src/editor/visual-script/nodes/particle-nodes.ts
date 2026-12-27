import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const PARTICLE_NODES: readonly VsNodeDef[] = [
  {
    type: 'particles.play',
    category: 'particles',
    labelKey: 'node.particles_play',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('ParticleSystemBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(ParticleSystemBehaviour)?.play();`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'particles.pause',
    category: 'particles',
    labelKey: 'node.particles_pause',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('ParticleSystemBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(ParticleSystemBehaviour)?.pause();`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'particles.stop',
    category: 'particles',
    labelKey: 'node.particles_stop',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'clear', labelKey: 'port.clear', type: 'boolean', default: false },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('ParticleSystemBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(ParticleSystemBehaviour)?.stop({ clear: ${ctx.input('clear')} });`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'particles.emit',
    category: 'particles',
    labelKey: 'node.particles_emit',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'count', labelKey: 'port.count', type: 'number', default: [10] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('ParticleSystemBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(ParticleSystemBehaviour)?.emit(${ctx.input('count')});`);
      ctx.emitExec('exec');
    },
  },
];
