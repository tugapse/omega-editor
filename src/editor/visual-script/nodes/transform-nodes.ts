import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const TRANSFORM_NODES: readonly VsNodeDef[] = [
  {
    type: 'transform.get_position',
    category: 'transform',
    labelKey: 'node.transform_get_position',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'pos', labelKey: 'port.position', type: 'vec3' }],
    eval: (ctx) => ({ pos: `Array.from(${targetExpr(ctx)}.transform.localPosition)` }),
  },
  {
    type: 'transform.set_position',
    category: 'transform',
    labelKey: 'node.transform_set_position',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'pos', labelKey: 'port.position', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const p = ctx.freshVar('p');
      ctx.line(`const ${p} = ${ctx.input('pos')};`);
      ctx.line(`${targetExpr(ctx)}?.transform.setLocalPosition(${p}[0], ${p}[1], ${p}[2]);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'transform.translate',
    category: 'transform',
    labelKey: 'node.transform_translate',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'delta', labelKey: 'port.delta', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const d = ctx.freshVar('d');
      ctx.line(`const ${d} = ${ctx.input('delta')};`);
      ctx.line(`${targetExpr(ctx)}?.transform.translate(${d}[0], ${d}[1], ${d}[2]);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'transform.get_rotation',
    category: 'transform',
    labelKey: 'node.transform_get_rotation',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'rot', labelKey: 'port.rotation', type: 'vec3' }],
    eval: (ctx) => ({ rot: `Array.from(${targetExpr(ctx)}.transform.localRotation)` }),
  },
  {
    type: 'transform.set_rotation',
    category: 'transform',
    labelKey: 'node.transform_set_rotation',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'rot', labelKey: 'port.rotation', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const r = ctx.freshVar('r');
      ctx.line(`const ${r} = ${ctx.input('rot')};`);
      ctx.line(`${targetExpr(ctx)}?.transform.setLocalRotation(${r}[0], ${r}[1], ${r}[2]);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'transform.rotate',
    category: 'transform',
    labelKey: 'node.transform_rotate',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'delta', labelKey: 'port.degrees', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const r = ctx.freshVar('r');
      ctx.line(`const ${r} = ${ctx.input('delta')};`);
      ctx.line(`${targetExpr(ctx)}?.transform.rotate(${r}[0], ${r}[1], ${r}[2]);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'transform.set_scale',
    category: 'transform',
    labelKey: 'node.transform_set_scale',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'scale', labelKey: 'port.scale', type: 'vec3', default: [1, 1, 1] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const s = ctx.freshVar('s');
      ctx.line(`const ${s} = ${ctx.input('scale')};`);
      ctx.line(`${targetExpr(ctx)}?.transform.setLocalScale(${s}[0], ${s}[1], ${s}[2]);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'transform.look_at',
    category: 'transform',
    labelKey: 'node.transform_look_at',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'target', labelKey: 'port.target', type: 'vec3', default: [0, 0, 0] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.line(`${targetExpr(ctx)}?.transform.lookAt(${ctx.input('target')});`);
      ctx.emitExec('exec');
    },
  },
];
