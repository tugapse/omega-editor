/** Reading textures. */
import { NodeDef, PortDef } from './node-definition';

const TEXTURE: PortDef = { id: 'texture', labelKey: 'port.texture', type: 'texture' };
const UV: PortDef = { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' };

/** The texture input, or null after reporting that it is missing. */
function textureOf(ctx: Parameters<NodeDef['emit']>[0]): string | null {
  if (ctx.linked('texture') && ctx.input('texture')) return ctx.input('texture');
  ctx.problem({ code: 'texture_not_linked' });
  return null;
}

const SAMPLE: NodeDef = {
  type: 'texture.sample',
  category: 'texture',
  labelKey: 'node.texture_sample',
  inputs: [TEXTURE, UV],
  outputs: [
    { id: 'rgba', labelKey: 'port.rgba', type: 'vec4' },
    { id: 'rgb', labelKey: 'port.rgb', type: 'vec3' },
    { id: 'r', labelKey: 'port.r', type: 'float' },
    { id: 'g', labelKey: 'port.g', type: 'float' },
    { id: 'b', labelKey: 'port.b', type: 'float' },
    { id: 'a', labelKey: 'port.alpha', type: 'float' },
  ],
  emit: (ctx) => {
    const texture = textureOf(ctx);
    const v = ctx.temp('vec4', texture ? `texture(${texture}, ${ctx.input('uv')})` : 'vec4(1.0)');
    return { rgba: v, rgb: `${v}.rgb`, r: `${v}.r`, g: `${v}.g`, b: `${v}.b`, a: `${v}.a` };
  },
};

const NORMAL_MAP: NodeDef = {
  type: 'texture.normal_map',
  category: 'texture',
  labelKey: 'node.texture_normal_map',
  inputs: [TEXTURE, UV, { id: 'strength', labelKey: 'port.strength', type: 'float', default: [1] }],
  outputs: [{ id: 'out', labelKey: 'port.normal', type: 'vec3' }],
  emit: (ctx) => {
    const texture = textureOf(ctx);
    if (!texture) return { out: 'i.normal' };
    return { out: ctx.temp('vec3', `graphTangentNormal(i, texture(${texture}, ${ctx.input('uv')}).rgb, ${ctx.input('strength')})`) };
  },
};

export const TEXTURE_NODES: readonly NodeDef[] = [SAMPLE, NORMAL_MAP];
