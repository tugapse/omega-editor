/** Reading textures. */
import { EmitContext, NodeDef, PortDef } from './node-definition';

const TEXTURE: PortDef = { id: 'texture', labelKey: 'port.texture', type: 'texture' };
const UV: PortDef = { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' };

/** The texture input, or null after reporting that it is missing. */
function textureOf(ctx: EmitContext): string | null {
  if (ctx.linked('texture') && ctx.input('texture')) return ctx.input('texture');
  ctx.problem({ code: 'texture_not_linked' });
  return null;
}

/** What reading a texture gives: the colour and its channels. */
const CHANNELS: readonly PortDef[] = [
  { id: 'rgba', labelKey: 'port.rgba', type: 'vec4' },
  { id: 'rgb', labelKey: 'port.rgb', type: 'vec3' },
  { id: 'r', labelKey: 'port.r', type: 'float' },
  { id: 'g', labelKey: 'port.g', type: 'float' },
  { id: 'b', labelKey: 'port.b', type: 'float' },
  { id: 'a', labelKey: 'port.alpha', type: 'float' },
];

/** The channels of a vec4 local. */
const channels = (v: string) => ({ rgba: v, rgb: `${v}.rgb`, r: `${v}.r`, g: `${v}.g`, b: `${v}.b`, a: `${v}.a` });

const SAMPLE: NodeDef = {
  type: 'texture.sample',
  category: 'texture',
  labelKey: 'node.texture_sample',
  inputs: [TEXTURE, UV],
  outputs: CHANNELS,
  emit: (ctx) => {
    const texture = textureOf(ctx);
    const v = ctx.temp('vec4', texture ? `texture(${texture}, ${ctx.input('uv')})` : 'vec4(1.0)');
    return channels(v);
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

/** A texture and a colour of the material's own, already multiplied: the usual surface in one node. */
const TINTED: NodeDef = {
  type: 'texture.tinted',
  category: 'texture',
  labelKey: 'node.texture_tinted',
  keywords: true,
  inputs: [UV],
  outputs: CHANNELS,
  settings: [
    { id: 'texture_name', labelKey: 'setting.texture_name', kind: 'text', default: 'Texture' },
    { id: 'texture_value', labelKey: 'setting.texture', kind: 'texture', default: 'builtin://white' },
    { id: 'color_name', labelKey: 'setting.color_name', kind: 'text', default: 'Color' },
    { id: 'color_value', labelKey: 'setting.color', kind: 'color', default: [1, 1, 1, 1] },
  ],
  emit: (ctx) => {
    const names = [String(ctx.setting('texture_name')).trim(), String(ctx.setting('color_name')).trim()];
    if (names.some((n) => !n)) {
      ctx.problem({ code: 'property_without_name' });
      return channels('vec4(1.0)');
    }
    const texture = ctx.property(names[0]!, 'texture', ctx.setting('texture_value'));
    const color = ctx.property(names[1]!, 'color', ctx.setting('color_value'));
    return channels(ctx.temp('vec4', texture && color ? `texture(${texture}, ${ctx.input('uv')}) * ${color}` : 'vec4(1.0)'));
  },
};

const SAMPLE_LEVEL: NodeDef = {
  type: 'texture.sample_level',
  category: 'texture',
  labelKey: 'node.texture_sample_level',
  keywords: true,
  inputs: [TEXTURE, UV, { id: 'level', labelKey: 'port.level', type: 'float', default: [0] }],
  outputs: CHANNELS,
  emit: (ctx) => {
    const texture = textureOf(ctx);
    return channels(ctx.temp('vec4', texture ? `textureLod(${texture}, ${ctx.input('uv')}, ${ctx.input('level')})` : 'vec4(1.0)'));
  },
};

const TRIPLANAR_GLSL = `// A texture laid from the three sides, blended by where the surface faces.
vec4 sgTriplanar(sampler2D tex, vec3 p, vec3 n, float sharpness) {
    vec3 w = pow(abs(n), vec3(max(sharpness, 1.0)));
    w /= max(w.x + w.y + w.z, 0.0001);
    return texture(tex, p.zy) * w.x + texture(tex, p.xz) * w.y + texture(tex, p.xy) * w.z;
}`;

const TRIPLANAR: NodeDef = {
  type: 'texture.triplanar',
  category: 'texture',
  labelKey: 'node.texture_triplanar',
  inputs: [
    TEXTURE,
    { id: 'position', labelKey: 'port.position', type: 'vec3', implicit: 'i.position' },
    { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' },
    { id: 'scale', labelKey: 'port.scale', type: 'float', default: [1] },
    { id: 'sharpness', labelKey: 'port.sharpness', type: 'float', default: [4] },
  ],
  outputs: CHANNELS,
  emit: (ctx) => {
    const texture = textureOf(ctx);
    if (!texture) return channels(ctx.temp('vec4', 'vec4(1.0)'));
    ctx.declare('triplanar', TRIPLANAR_GLSL);
    return channels(ctx.temp('vec4', `sgTriplanar(${texture}, ${ctx.input('position')} * ${ctx.input('scale')}, ${ctx.input('normal')}, ${ctx.input('sharpness')})`));
  },
};

/** A picture all around (360 by 180 degrees), read by a direction. */
const PANORAMA: NodeDef = {
  type: 'texture.panorama',
  category: 'texture',
  labelKey: 'node.texture_panorama',
  keywords: true,
  inputs: [
    TEXTURE,
    { id: 'direction', labelKey: 'port.direction', type: 'vec3', implicit: 'reflect(-i.viewDir, i.normal)' },
    { id: 'level', labelKey: 'port.blur', type: 'float', default: [0] },
  ],
  outputs: CHANNELS,
  emit: (ctx) => {
    const texture = textureOf(ctx);
    if (!texture) return channels(ctx.temp('vec4', 'vec4(1.0)'));
    const d = ctx.temp('vec3', `normalize(${ctx.input('direction')})`);
    // At a level told: the seam behind would read the smallest one.
    return channels(ctx.temp('vec4', `textureLod(${texture}, vec2(atan(${d}.z, ${d}.x) * 0.15915494 + 0.5, acos(clamp(${d}.y, -1.0, 1.0)) * 0.31830989), ${ctx.input('level')})`));
  },
};

const SIZE: NodeDef = {
  type: 'texture.size',
  category: 'texture',
  labelKey: 'node.texture_size',
  inputs: [TEXTURE],
  outputs: [{ id: 'size', labelKey: 'port.size', type: 'vec2' }, { id: 'texel', labelKey: 'port.texel', type: 'vec2' }],
  emit: (ctx) => {
    const texture = textureOf(ctx);
    const size = ctx.temp('vec2', texture ? `vec2(textureSize(${texture}, 0))` : 'vec2(1.0)');
    return { size, texel: `(1.0 / ${size})` };
  },
};

export const TEXTURE_NODES: readonly NodeDef[] = [TINTED, SAMPLE, SAMPLE_LEVEL, TRIPLANAR, PANORAMA, SIZE, NORMAL_MAP];
