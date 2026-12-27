import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const UI_NODES: readonly VsNodeDef[] = [
  {
    type: 'ui.get_text',
    category: 'ui',
    labelKey: 'node.ui_get_text',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'text', labelKey: 'port.text', type: 'string' }],
    eval(ctx) {
      ctx.useImport('TextBehaviour');
      return { text: `(${targetExpr(ctx)}?.getBehaviour(TextBehaviour)?.text ?? "")` };
    },
  },
  {
    type: 'ui.set_text',
    category: 'ui',
    labelKey: 'node.ui_set_text',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'text', labelKey: 'port.text', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('TextBehaviour');
      const tb = ctx.freshVar('text');
      ctx.line(`const ${tb} = ${targetExpr(ctx)}?.getBehaviour(TextBehaviour);`);
      ctx.line(`if (${tb}) ${tb}.text = ${ctx.input('text')};`);
      ctx.emitExec('exec');
    },
  },
];
