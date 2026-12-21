/** Values each material sets: the graph's exposed properties. */
import { NodeDef, PortDef } from './node-definition';
import { NodeValue, PortType } from '../model/graph-types';

type PropertyKind = PortType | 'color';

function property(kind: PropertyKind, value: NodeValue): NodeDef {
  const type: PortType = kind === 'color' ? 'vec4' : kind;
  const outputs: PortDef[] = [{ id: 'out', labelKey: kind === 'texture' ? 'port.texture' : 'port.value', type }];
  return {
    type: `property.${kind}`,
    category: 'property',
    labelKey: `node.property_${kind}`,
    inputs: [],
    outputs,
    settings: [
      { id: 'name', labelKey: 'setting.name', kind: 'text', default: '' },
      {
        id: 'value',
        labelKey: 'setting.default',
        kind: kind === 'texture' ? 'texture' : kind === 'color' ? 'color' : kind === 'float' ? 'number' : 'vector',
        default: value,
      },
    ],
    emit: (ctx) => {
      const name = String(ctx.setting('name')).trim();
      if (!name) {
        ctx.problem({ code: 'property_without_name' });
        return { out: kind === 'texture' ? '' : `${type}(0.0)` };
      }
      const uniform = ctx.property(name, kind, ctx.setting('value'));
      return { out: uniform ?? (kind === 'texture' ? '' : `${type}(0.0)`) };
    },
  };
}

type GlobalKind = 'float' | 'vec3' | 'color';

/** A value the game sets for every graph (`ShaderGlobals.set(name, value)`), with the default used until then. */
function global(kind: GlobalKind, value: number[]): NodeDef {
  const type = kind === 'color' ? 'vec4' : kind;
  return {
    type: `global.${kind}`,
    category: 'property',
    labelKey: `node.global_${kind}`,
    inputs: [],
    outputs: [{ id: 'out', labelKey: 'port.value', type }],
    settings: [
      { id: 'name', labelKey: 'setting.global_name', kind: 'text', default: '' },
      { id: 'value', labelKey: 'setting.default', kind: kind === 'color' ? 'color' : kind === 'float' ? 'number' : 'vector', default: value },
    ],
    emit: (ctx) => {
      const name = String(ctx.setting('name')).trim();
      if (!name) {
        ctx.problem({ code: 'global_without_name' });
        return { out: `${type}(0.0)` };
      }
      return { out: ctx.global(name, type, ctx.setting('value')) ?? `${type}(0.0)` };
    },
  };
}

export const PROPERTY_NODES: readonly NodeDef[] = [
  property('float', [0]),
  property('vec2', [0, 0]),
  property('vec3', [0, 0, 0]),
  property('vec4', [0, 0, 0, 0]),
  property('color', [1, 1, 1, 1]),
  property('texture', 'builtin://white'),
  global('float', [0]),
  global('vec3', [0, 0, 0]),
  global('color', [1, 1, 1, 1]),
];
