/**
 * @fileoverview Nodes for a graph that lights itself (toon, custom lighting):
 * the light that reaches the pixel, the main light's shadow and the nearby
 * lights. Only lit graphs have them; they call the engine's graph-lighting.glsl
 * (and the preview's own version, preview/graph-preview-source.ts). Linking the
 * output's "Lit color" replaces the engine's lighting with the graph's.
 */
import { NodeDef, PortDef } from './node-definition';

const NORMAL_IN: PortDef = { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' };

const LIGHTING: NodeDef = {
  type: 'lighting.lighting',
  category: 'lighting',
  labelKey: 'node.lighting_lighting',
  litOnly: true,
  inputs: [NORMAL_IN],
  outputs: [
    { id: 'light', labelKey: 'port.light', type: 'vec3' },
    { id: 'ambient', labelKey: 'port.ambient', type: 'vec3' },
    { id: 'amount', labelKey: 'port.amount', type: 'float' },
  ],
  emit: (ctx) => {
    const n = ctx.input('normal');
    return {
      light: `graphDirectLight(${n})`,
      ambient: `graphAmbientLight(${n})`,
      // How bright the light is, 0 to about 1: for Step or Gradient (cel shading).
      amount: `dot(graphDirectLight(${n}), vec3(0.2126, 0.7152, 0.0722))`,
    };
  },
};

const SHADOW: NodeDef = {
  type: 'lighting.shadow',
  category: 'lighting',
  labelKey: 'node.lighting_shadow',
  litOnly: true,
  inputs: [NORMAL_IN],
  outputs: [{ id: 'shadow', labelKey: 'port.shadow', type: 'float' }],
  emit: (ctx) => ({ shadow: `graphMainShadow(${ctx.input('normal')})` }),
};

const LOCAL_LIGHTS: NodeDef = {
  type: 'lighting.local_lights',
  category: 'lighting',
  labelKey: 'node.lighting_local_lights',
  litOnly: true,
  inputs: [NORMAL_IN],
  outputs: [{ id: 'light', labelKey: 'port.light', type: 'vec3' }],
  emit: (ctx) => ({ light: `graphLocalLight(${ctx.input('normal')})` }),
};

/** The sharp shine of every directional light on a surface facing Normal (sun glints on water). */
const HIGHLIGHT: NodeDef = {
  type: 'lighting.highlight',
  category: 'lighting',
  labelKey: 'node.lighting_highlight',
  litOnly: true,
  inputs: [NORMAL_IN, { id: 'sharpness', labelKey: 'port.sharpness', type: 'float', default: [200] }],
  outputs: [{ id: 'light', labelKey: 'port.light', type: 'vec3' }],
  emit: (ctx) => ({ light: `graphHighlight(${ctx.input('normal')}, i.viewDir, ${ctx.input('sharpness')})` }),
};

export const LIGHTING_NODES: readonly NodeDef[] = [LIGHTING, SHADOW, LOCAL_LIGHTS, HIGHLIGHT];
