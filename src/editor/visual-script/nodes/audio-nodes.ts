import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const AUDIO_NODES: readonly VsNodeDef[] = [
  {
    type: 'audio.play',
    category: 'audio',
    labelKey: 'node.audio_play',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'clip', labelKey: 'port.clip', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('AudioEmitterBehaviour');
      const clip = ctx.input('clip');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(AudioEmitterBehaviour)?.play(${clip} || undefined);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'audio.stop',
    category: 'audio',
    labelKey: 'node.audio_stop',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'fade', labelKey: 'port.fade', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('AudioEmitterBehaviour');
      ctx.line(`${targetExpr(ctx)}?.getBehaviour(AudioEmitterBehaviour)?.stop(${ctx.input('fade')});`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'audio.set_volume',
    category: 'audio',
    labelKey: 'node.audio_set_volume',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'volume', labelKey: 'port.volume', type: 'number', default: [1] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('AudioEmitterBehaviour');
      const a = ctx.freshVar('audio');
      ctx.line(`const ${a} = ${targetExpr(ctx)}?.getBehaviour(AudioEmitterBehaviour);`);
      ctx.line(`if (${a}) ${a}.volume = ${ctx.input('volume')};`);
      ctx.emitExec('exec');
    },
  },
];
