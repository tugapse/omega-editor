/** Values each material sets: the graph's exposed properties. */
import type { GraphPropertyControl } from 'omega-game-engine';
import { EmitContext, NodeDef, PortDef, SettingDef } from './node-definition';
import { NodeValue, PortType } from '../model/graph-types';
import { isSampler } from '../model/port-types';

type PropertyKind = PortType | 'color';

/** Color mode setting shared by colour properties, globals and constants. */
export const COLOR_MODE_SETTING: SettingDef = {
  id: 'mode',
  labelKey: 'setting.mode',
  kind: 'select',
  default: 'default',
  options: [
    { value: 'default', labelKey: 'option.color_default' },
    { value: 'hdr', labelKey: 'option.color_hdr' },
  ],
};

function property(kind: PropertyKind, value: NodeValue): NodeDef {
  const type: PortType = kind === 'color' ? 'vec4' : kind;
  const outputs: PortDef[] = [{ id: 'out', labelKey: kind === 'texture' || kind === 'cubemap' ? `port.${kind}` : 'port.value', type }];
  const settings: SettingDef[] = [
    { id: 'name', labelKey: 'setting.name', kind: 'text', default: '' },
    ...(kind === 'color' ? [COLOR_MODE_SETTING] : []),
    {
      id: 'value',
      labelKey: 'setting.default',
      kind: kind === 'texture' || kind === 'cubemap' ? kind : kind === 'color' ? 'color' : kind === 'float' ? 'number' : 'vector',
      default: value,
    },
  ];
  return {
    type: `property.${kind}`,
    category: 'property',
    labelKey: `node.property_${kind}`,
    inputs: [],
    outputs,
    settings,
    emit: (ctx) => {
      const name = String(ctx.setting('name')).trim();
      if (!name) {
        ctx.problem({ code: 'property_without_name' });
        return { out: isSampler(kind) ? '' : `${type}(0.0)` };
      }
      const control: GraphPropertyControl | undefined = kind === 'color' && ctx.setting('mode') === 'hdr' ? { kind: 'hdr' } : undefined;
      const uniform = ctx.property(name, kind, ctx.setting('value'), control);
      return { out: uniform ?? (isSampler(kind) ? '' : `${type}(0.0)`) };
    },
  };
}

/** A number a material edits another way: a switch, or a slider between two values. It compiles to a float. */
function controlled(name: 'bool' | 'slider', value: SettingDef, extra: readonly SettingDef[], control: (ctx: EmitContext) => GraphPropertyControl): NodeDef {
  return {
    type: `property.${name}`,
    category: 'property',
    labelKey: `node.property_${name}`,
    inputs: [],
    outputs: [{ id: 'out', labelKey: 'port.value', type: 'float' }],
    settings: [{ id: 'name', labelKey: 'setting.name', kind: 'text', default: '' }, value, ...extra],
    emit: (ctx) => {
      const own = String(ctx.setting('name')).trim();
      if (!own) {
        ctx.problem({ code: 'property_without_name' });
        return { out: '0.0' };
      }
      return { out: ctx.property(own, 'float', ctx.setting('value'), control(ctx)) ?? '0.0' };
    },
  };
}

const numberOf = (value: NodeValue): number => (Array.isArray(value) ? value[0] ?? 0 : 0);

const SWITCH = controlled('bool', { id: 'value', labelKey: 'setting.default', kind: 'switch', default: [1] }, [], () => ({ kind: 'switch' }));
const SLIDER = controlled('slider', { id: 'value', labelKey: 'setting.default', kind: 'number', default: [0.5] }, [
  { id: 'min', labelKey: 'port.min', kind: 'number', default: [0] },
  { id: 'max', labelKey: 'port.max', kind: 'number', default: [1] },
], (ctx) => {
  const ends = [numberOf(ctx.setting('min')), numberOf(ctx.setting('max'))];
  return { kind: 'slider', min: Math.min(...ends), max: Math.max(...ends) };
});

type GlobalKind = 'float' | 'vec2' | 'vec3' | 'vec4' | 'color';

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
      ...(kind === 'color' ? [COLOR_MODE_SETTING] : []),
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
  SLIDER,
  SWITCH,
  property('vec2', [0, 0]),
  property('vec3', [0, 0, 0]),
  property('vec4', [0, 0, 0, 0]),
  property('color', [1, 1, 1, 1]),
  property('texture', 'builtin://white'),
  property('cubemap', ''),
  global('float', [0]),
  global('vec2', [0, 0]),
  global('vec3', [0, 0, 0]),
  global('vec4', [0, 0, 0, 0]),
  global('color', [1, 1, 1, 1]),
];
