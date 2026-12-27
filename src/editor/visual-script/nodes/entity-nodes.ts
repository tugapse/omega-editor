import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const ENTITY_NODES: readonly VsNodeDef[] = [
  {
    type: 'entity.self',
    category: 'entity',
    labelKey: 'node.entity_self',
    inputs: [],
    outputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    eval: () => ({ entity: 'this.parent' }),
  },
  {
    type: 'entity.find_by_name',
    category: 'entity',
    labelKey: 'node.entity_find_by_name',
    inputs: [{ id: 'name', labelKey: 'port.name', type: 'string', default: '' }],
    outputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    eval: (ctx) => ({ entity: `this.scene?.getEntitieByName(${ctx.input('name')})` }),
  },
  {
    type: 'entity.get_parent',
    category: 'entity',
    labelKey: 'node.entity_get_parent',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'parent', labelKey: 'port.parent', type: 'entity' }],
    eval: (ctx) => ({ parent: `${targetExpr(ctx)}?.transform.parent?.parentEntity` }),
  },
  {
    type: 'entity.set_parent',
    category: 'entity',
    labelKey: 'node.entity_set_parent',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'parent', labelKey: 'port.parent', type: 'entity' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const parentExpr = ctx.linked('parent') ? `${ctx.input('parent')}?.transform ?? null` : 'null';
      ctx.line(`${targetExpr(ctx)}?.transform.setParent(${parentExpr});`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.get_children',
    category: 'entity',
    labelKey: 'node.entity_get_children',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'children', labelKey: 'port.children', type: 'list' }],
    eval: (ctx) => ({
      children: `(${targetExpr(ctx)}?.transform.children.map((c: any) => c.parentEntity).filter(Boolean) ?? [])`,
    }),
  },
  {
    type: 'entity.get_child',
    category: 'entity',
    labelKey: 'node.entity_get_child',
    inputs: [
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'index', labelKey: 'port.index', type: 'number', default: [0] },
    ],
    outputs: [{ id: 'child', labelKey: 'port.child', type: 'entity' }],
    eval: (ctx) => ({
      child: `${targetExpr(ctx)}?.transform.children[Math.floor(${ctx.input('index')})]?.parentEntity`,
    }),
  },
  {
    type: 'entity.find_child',
    category: 'entity',
    labelKey: 'node.entity_find_child',
    inputs: [
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: '' },
    ],
    outputs: [{ id: 'child', labelKey: 'port.child', type: 'entity' }],
    eval: (ctx) => ({ child: `${targetExpr(ctx)}?.findChild(${ctx.input('name')})` }),
  },
  {
    type: 'entity.get_descendants',
    category: 'entity',
    labelKey: 'node.entity_get_descendants',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'children', labelKey: 'port.children', type: 'list' }],
    eval: (ctx) => ({ children: `(${targetExpr(ctx)}?.descendants() ?? [])` }),
  },
  {
    type: 'entity.get_name',
    category: 'entity',
    labelKey: 'node.entity_get_name',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'name', labelKey: 'port.name', type: 'string' }],
    eval: (ctx) => ({ name: `(${targetExpr(ctx)}?.name ?? "")` }),
  },
  {
    type: 'entity.set_name',
    category: 'entity',
    labelKey: 'node.entity_set_name',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const e = ctx.freshVar('e');
      ctx.line(`const ${e} = ${targetExpr(ctx)};`);
      ctx.line(`if (${e}) ${e}.name = ${ctx.input('name')};`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.get_tag',
    category: 'entity',
    labelKey: 'node.entity_get_tag',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'tag', labelKey: 'port.tag', type: 'string' }],
    eval: (ctx) => ({ tag: `(${targetExpr(ctx)}?.tag ?? "")` }),
  },
  {
    type: 'entity.set_tag',
    category: 'entity',
    labelKey: 'node.entity_set_tag',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'tag', labelKey: 'port.tag', type: 'string', default: '' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const e = ctx.freshVar('e');
      ctx.line(`const ${e} = ${targetExpr(ctx)};`);
      ctx.line(`if (${e}) ${e}.tag = ${ctx.input('tag')};`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.get_active',
    category: 'entity',
    labelKey: 'node.entity_get_active',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'active', labelKey: 'port.active', type: 'boolean' }],
    eval: (ctx) => ({ active: `Boolean(${targetExpr(ctx)}?.active)` }),
  },
  {
    type: 'entity.set_active',
    category: 'entity',
    labelKey: 'node.entity_set_active',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'active', labelKey: 'port.active', type: 'boolean', default: true },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const e = ctx.freshVar('e');
      ctx.line(`const ${e} = ${targetExpr(ctx)};`);
      ctx.line(`if (${e}) ${e}.active = ${ctx.input('active')};`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.is_valid',
    category: 'entity',
    labelKey: 'node.entity_is_valid',
    inputs: [{ id: 'entity', labelKey: 'port.entity', type: 'entity' }],
    outputs: [{ id: 'valid', labelKey: 'port.valid', type: 'boolean' }],
    eval: (ctx) => ({ valid: `Boolean(${targetExpr(ctx)} && !${targetExpr(ctx)}.destroyed)` }),
  },
  {
    type: 'entity.clone',
    category: 'entity',
    labelKey: 'node.entity_clone',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
    ],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'clone', labelKey: 'port.clone', type: 'entity' },
    ],
    exec(ctx) {
      const c = ctx.freshVar('clone');
      ctx.line(`const ${c} = ${targetExpr(ctx)}?.clone();`);
      ctx.line(`if (${c}) this.scene?.addEntity(${c});`);
      ctx.setOutput('clone', c);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.set_shown',
    category: 'entity',
    labelKey: 'node.entity_set_shown',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'visible', labelKey: 'port.visible', type: 'boolean', default: true },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.line(`${targetExpr(ctx)}?.setShown(${ctx.input('visible')});`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'entity.destroy',
    category: 'entity',
    labelKey: 'node.entity_destroy',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      const target = targetExpr(ctx);
      ctx.line(`if (${target}) this.scene?.removeTree(${target});`);
      ctx.emitExec('exec');
    },
  },
];
