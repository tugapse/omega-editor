/** Ready-made effects: rims, noise, moving and tiled uvs. */
import { NodeDef } from './node-definition';

const NOISE_GLSL = `float sgHash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

// Value noise, 0 to 1.
float sgNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(sgHash(i), sgHash(i + vec2(1.0, 0.0)), u.x), mix(sgHash(i + vec2(0.0, 1.0)), sgHash(i + vec2(1.0, 1.0)), u.x), u.y);
}`;

const FRESNEL: NodeDef = {
  type: 'effect.fresnel',
  category: 'effect',
  labelKey: 'node.effect_fresnel',
  inputs: [
    { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' },
    { id: 'power', labelKey: 'port.power', type: 'float', default: [3] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'float' }],
  emit: (ctx) => ({ out: `pow(1.0 - clamp(dot(normalize(${ctx.input('normal')}), i.viewDir), 0.0, 1.0), max(${ctx.input('power')}, 0.0001))` }),
};

const NOISE: NodeDef = {
  type: 'effect.noise',
  category: 'effect',
  labelKey: 'node.effect_noise',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'scale', labelKey: 'port.scale', type: 'float', default: [10] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'float' }],
  emit: (ctx) => {
    ctx.declare('noise', NOISE_GLSL);
    return { out: `sgNoise(${ctx.input('uv')} * ${ctx.input('scale')})` };
  },
};

const TILING: NodeDef = {
  type: 'effect.tiling_offset',
  category: 'effect',
  labelKey: 'node.effect_tiling_offset',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'tiling', labelKey: 'port.tiling', type: 'vec2', default: [1, 1] },
    { id: 'offset', labelKey: 'port.offset', type: 'vec2', default: [0, 0] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.uv', type: 'vec2' }],
  emit: (ctx) => ({ out: `(${ctx.input('uv')} * ${ctx.input('tiling')} + ${ctx.input('offset')})` }),
};

const PANNER: NodeDef = {
  type: 'effect.panner',
  category: 'effect',
  labelKey: 'node.effect_panner',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'speed', labelKey: 'port.speed', type: 'vec2', default: [0.1, 0] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.uv', type: 'vec2' }],
  emit: (ctx) => ({ out: `(${ctx.input('uv')} + ${ctx.input('speed')} * i.time)` }),
};

export const EFFECT_NODES: readonly NodeDef[] = [FRESNEL, NOISE, TILING, PANNER];
