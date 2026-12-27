import { ScriptVariable, VisualScriptGraph, VsNode, defaultValueFor, isValidIdentifier } from '../model/vs-types';
import { VsNodeDef } from './vs-node-definition';

/** The TS field name on the generated class (`name` for exposed, `_name` for private). */
export function variableFieldName(variable: ScriptVariable): string {
  return variable.exposed ? variable.name : `_${variable.name}`;
}

function findVariable(node: VsNode, graph: VisualScriptGraph): ScriptVariable | undefined {
  const id = String(node.values['variable'] ?? '');
  return graph.variables.find((v) => v.id === id) ?? graph.variables[0];
}

export const VARIABLE_NODES: readonly VsNodeDef[] = [
  {
    type: 'var.get',
    category: 'variable',
    labelKey: 'node.var_get',
    inputs: [],
    outputs: [{ id: 'value', labelKey: 'port.value', type: 'any' }],
    settings: [{ id: 'variable', labelKey: 'setting.variable', kind: 'variable', default: '' }],
    specialize(node, graph) {
      const v = findVariable(node, graph);
      if (!v) return this;
      return {
        ...this,
        label: `Get ${v.name}`,
        outputs: [{ id: 'value', labelKey: 'port.value', label: v.name, type: v.type }],
      };
    },
    eval(ctx) {
      const v = findVariable(ctx.node, ctx.graph);
      if (!v || !isValidIdentifier(v.name)) {
        ctx.problem('missing_variable');
        return { value: 'undefined' };
      }
      return { value: `this.${variableFieldName(v)}` };
    },
  },
  {
    type: 'var.set',
    category: 'variable',
    labelKey: 'node.var_set',
    inputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    outputs: [
      { id: 'exec', labelKey: 'port.exec', type: 'exec' },
      { id: 'value', labelKey: 'port.value', type: 'any' },
    ],
    settings: [{ id: 'variable', labelKey: 'setting.variable', kind: 'variable', default: '' }],
    specialize(node, graph) {
      const v = findVariable(node, graph);
      if (!v) return this;
      return {
        ...this,
        label: `Set ${v.name}`,
        inputs: [
          { id: 'exec', labelKey: 'port.exec', type: 'exec' },
          { id: 'value', labelKey: 'port.value', label: v.name, type: v.type, default: defaultValueFor(v.type) },
        ],
        outputs: [
          { id: 'exec', labelKey: 'port.exec', type: 'exec' },
          { id: 'value', labelKey: 'port.value', label: v.name, type: v.type },
        ],
      };
    },
    exec(ctx) {
      const v = findVariable(ctx.node, ctx.graph);
      if (!v || !isValidIdentifier(v.name)) {
        ctx.problem('missing_variable');
        return;
      }
      const field = `this.${variableFieldName(v)}`;
      ctx.line(`${field} = ${ctx.input('value')};`);
      ctx.setOutput('value', field);
      ctx.emitExec('exec');
    },
  },
];
