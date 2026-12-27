import { VsNodeDef } from './vs-node-definition';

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
      const target = ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
      ctx.line(`${target}?.setShown(${ctx.input('visible')});`);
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
      const target = ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
      ctx.line(`if (${target}) this.scene?.removeTree(${target});`);
      ctx.emitExec('exec');
    },
  },
];
