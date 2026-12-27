/** Ready-made effects: rims, noise, moving and tiled uvs. */
import { NodeDef } from './node-definition';
import { DEFAULT_GRADIENT, gradientStops } from '@editor/shared/gradient-field/gradient';
import { floatLiteral, literal } from '../model/port-types';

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

/** A colour from a ramp of colours, by a position 0 to 1 (lava, fire, the sky...). */
const GRADIENT: NodeDef = {
  type: 'effect.gradient',
  category: 'effect',
  labelKey: 'node.effect_gradient',
  inputs: [{ id: 't', labelKey: 'port.t', type: 'float', default: [0.5] }],
  outputs: [{ id: 'out', labelKey: 'port.rgba', type: 'vec4' }],
  settings: [
    { id: 'stops', labelKey: 'setting.gradient', kind: 'gradient', default: [...DEFAULT_GRADIENT] },
    {
      id: 'blend', labelKey: 'setting.blend', kind: 'select', default: 'linear',
      options: [{ value: 'linear', labelKey: 'option.blend_linear' }, { value: 'steps', labelKey: 'option.blend_steps' }],
    },
  ],
  emit: (ctx) => {
    const stored = ctx.setting('stops');
    const stops = gradientStops(Array.isArray(stored) ? stored : DEFAULT_GRADIENT);
    const steps = ctx.setting('blend') === 'steps';
    const t = ctx.temp('float', `clamp(${ctx.input('t')}, 0.0, 1.0)`);
    const color = ctx.temp('vec4', literal('vec4', stops[0]!.color));
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1]!, b = stops[i]!;
      const k = steps
        ? `step(${floatLiteral(b.at)}, ${t})`
        : `clamp((${t} - ${floatLiteral(a.at)}) / ${floatLiteral(Math.max(b.at - a.at, 1e-5))}, 0.0, 1.0)`;
      ctx.line(`${color} = mix(${color}, ${literal('vec4', b.color)}, ${k});`);
    }
    return { out: color };
  },
};

export const EFFECT_NODES: readonly NodeDef[] = [FRESNEL, NOISE, TILING, PANNER, GRADIENT];
