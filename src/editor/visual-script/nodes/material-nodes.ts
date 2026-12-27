import { VsEmitContext, VsNodeDef } from './vs-node-definition';

function targetExpr(ctx: VsEmitContext): string {
  return ctx.linked('entity') ? ctx.input('entity') : 'this.parent';
}

export const MATERIAL_NODES: readonly VsNodeDef[] = [
  {
    type: 'material.set_color',
    category: 'material',
    labelKey: 'node.material_set_color',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'color', labelKey: 'port.color', type: 'color', default: [1, 1, 1, 1] },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('MeshRendererBehaviour');
      const m = ctx.freshVar('mat');
      const c = ctx.freshVar('col');
      ctx.line(`const ${m} = (${targetExpr(ctx)}?.getBehaviour(MeshRendererBehaviour)?.shader as any)?.material;`);
      ctx.line(`const ${c} = ${ctx.input('color')};`);
      ctx.line(`if (${m}?.color) { ${m}.color.r = ${c}[0]; ${m}.color.g = ${c}[1]; ${m}.color.b = ${c}[2]; ${m}.color.a = ${c}[3] ?? 1; }`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'material.set_shader_property',
    category: 'material',
    labelKey: 'node.material_set_shader_property',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'entity', labelKey: 'port.entity', type: 'entity' },
      { id: 'property', labelKey: 'port.property', type: 'string', default: '' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('MeshRendererBehaviour');
      const m = ctx.freshVar('mat');
      const v = ctx.freshVar('val');
      ctx.line(`const ${m} = (${targetExpr(ctx)}?.getBehaviour(MeshRendererBehaviour)?.shader as any)?.material;`);
      ctx.line(`const ${v} = ${ctx.input('value')};`);
      ctx.line(`if (${m}?.values) ${m}.values[${ctx.input('property')}] = Array.isArray(${v}) ? ${v} : [Number(${v})];`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'material.set_shader_global',
    category: 'material',
    labelKey: 'node.material_set_shader_global',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'name', labelKey: 'port.name', type: 'string', default: '' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    outputs: [{ id: 'exec', labelKey: 'port.exec', type: 'exec' }],
    exec(ctx) {
      ctx.useImport('ShaderGlobals');
      ctx.line(`ShaderGlobals.set(${ctx.input('name')}, ${ctx.input('value')} as any);`);
      ctx.emitExec('exec');
    },
  },
  {
    type: 'material.get_shader_global',
    category: 'material',
    labelKey: 'node.material_get_shader_global',
    inputs: [{ id: 'name', labelKey: 'port.name', type: 'string', default: '' }],
    outputs: [{ id: 'value', labelKey: 'port.value', type: 'any' }],
    eval(ctx) {
      ctx.useImport('ShaderGlobals');
      return { value: `ShaderGlobals.get(${ctx.input('name')})` };
    },
  },
];
