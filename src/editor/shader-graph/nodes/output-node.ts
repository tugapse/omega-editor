/**
 * The surface the graph makes: each input with a link or a typed value sets a
 * field of the engine's GraphOutput; the others keep the material's values.
 */
import { NodeDef, PortDef } from './node-definition';

const LIT = ['lit'] as const;

/** The output's inputs, by the GraphOutput field each one sets. */
export const OUTPUT_FIELDS: readonly (PortDef & { field: string })[] = [
  { id: 'base_color', field: 'baseColor', labelKey: 'port.base_color', type: 'vec3' },
  { id: 'alpha', field: 'alpha', labelKey: 'port.alpha', type: 'float' },
  { id: 'emissive', field: 'emissive', labelKey: 'port.emissive', type: 'vec3' },
  { id: 'normal', field: 'normal', labelKey: 'port.normal', type: 'vec3', modes: LIT },
  { id: 'roughness', field: 'roughness', labelKey: 'port.roughness', type: 'float', modes: LIT },
  { id: 'specular', field: 'specular', labelKey: 'port.specular', type: 'float', modes: LIT },
  { id: 'metallic', field: 'metallic', labelKey: 'port.metallic', type: 'float', modes: LIT },
  { id: 'reflection', field: 'reflection', labelKey: 'port.reflection', type: 'float', modes: LIT },
  { id: 'ao', field: 'ao', labelKey: 'port.ao', type: 'float', modes: LIT },
  { id: 'lit_color', field: 'litColor', labelKey: 'port.lit_color', type: 'vec3', modes: LIT },
  { id: 'alpha_clip', field: 'alphaClip', labelKey: 'port.alpha_clip', type: 'float' },
  // Read by the vertex stage, not written to GraphOutput (compiler/graph-stages.ts).
  { id: 'vertex_offset', field: '', labelKey: 'port.vertex_offset', type: 'vec3' },
];

export const OUTPUT_NODE: NodeDef = {
  type: 'output.surface',
  category: 'output',
  labelKey: 'node.output_surface',
  single: true,
  permanent: true,
  inputs: OUTPUT_FIELDS,
  outputs: [],
  settings: [{
    id: 'mode',
    labelKey: 'setting.mode',
    kind: 'select',
    default: 'lit',
    options: [{ value: 'lit', labelKey: 'option.lit' }, { value: 'unlit', labelKey: 'option.unlit' }],
  }, {
    // Lit graphs: the scene's fog over the result, or none (the graph adds it itself, with the Fog node).
    id: 'fog',
    labelKey: 'setting.fog',
    kind: 'select',
    default: 'on',
    options: [{ value: 'on', labelKey: 'option.fog_on' }, { value: 'off', labelKey: 'option.fog_off' }],
  }, {
    // With a vertex offset: how far (m) it may move a vertex, so the object is not culled while still in view.
    id: 'vertex_reach',
    labelKey: 'setting.vertex_reach',
    kind: 'number',
    default: [1],
  }],
  emit: (ctx) => {
    const mode = String(ctx.setting('mode'));
    if (mode === 'lit' && ctx.setting('fog') === 'off') ctx.declare('graph_no_fog', '#define GRAPH_NO_FOG');
    for (const f of OUTPUT_FIELDS) {
      if (!f.field || !ctx.given(f.id) || (f.modes && !f.modes.includes(mode))) continue;
      ctx.line(`o.${f.field} = ${ctx.input(f.id)};`);
      // The graph lights itself: the engine's lighting steps aside.
      if (f.id === 'lit_color') ctx.declare('graph_lit_color', '#define GRAPH_LIT_COLOR');
    }
    return {};
  },
};
