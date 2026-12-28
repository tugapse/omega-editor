/** Changing and mixing colours, as they are seen (sRGB, like every colour of a graph). */
import { NodeDef, PortDef } from './node-definition';

const HSV_GLSL = `vec3 sgToHsv(vec3 c) {
    vec4 p = mix(vec4(c.bg, -1.0, 2.0 / 3.0), vec4(c.gb, 0.0, -1.0 / 3.0), step(c.b, c.g));
    vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
    float d = q.x - min(q.w, q.y);
    return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + 1.0e-10)), d / (q.x + 1.0e-10), q.x);
}
vec3 sgFromHsv(vec3 c) {
    vec3 p = abs(fract(c.xxx + vec3(1.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0);
    return c.z * mix(vec3(1.0), clamp(p - 1.0, 0.0, 1.0), c.y);
}`;

const GRAY = 'vec3(0.2126, 0.7152, 0.0722)';
const COLOR: PortDef = { id: 'color', labelKey: 'port.color', type: 'vec3', default: [1, 1, 1], color: true };
const OUT: PortDef = { id: 'out', labelKey: 'port.color', type: 'vec3' };
const amount = (value: number): PortDef => ({ id: 'amount', labelKey: 'port.amount', type: 'float', default: [value] });

/** What each mode makes of a base `a` and a blend `b`. */
const BLENDS: Readonly<Record<string, (a: string, b: string) => string>> = {
  normal: (_a, b) => b,
  multiply: (a, b) => `${a} * ${b}`,
  screen: (a, b) => `1.0 - (1.0 - ${a}) * (1.0 - ${b})`,
  overlay: (a, b) => `mix(2.0 * ${a} * ${b}, 1.0 - 2.0 * (1.0 - ${a}) * (1.0 - ${b}), step(0.5, ${a}))`,
  add: (a, b) => `${a} + ${b}`,
  subtract: (a, b) => `max(${a} - ${b}, 0.0)`,
  darken: (a, b) => `min(${a}, ${b})`,
  lighten: (a, b) => `max(${a}, ${b})`,
  difference: (a, b) => `abs(${a} - ${b})`,
};

const BLEND: NodeDef = {
  type: 'color.blend',
  category: 'color',
  labelKey: 'node.color_blend',
  keywords: true,
  inputs: [
    { id: 'base', labelKey: 'port.base', type: 'vec3', default: [1, 1, 1], color: true },
    { id: 'blend', labelKey: 'port.blend', type: 'vec3', default: [1, 1, 1], color: true },
    { id: 'opacity', labelKey: 'port.opacity', type: 'float', default: [1] },
  ],
  outputs: [OUT],
  settings: [{
    id: 'mode_blend', labelKey: 'setting.blend_mode', kind: 'select', default: 'multiply',
    options: Object.keys(BLENDS).map((value) => ({ value, labelKey: `option.mix_${value}` })),
  }],
  emit: (ctx) => {
    const a = ctx.temp('vec3', ctx.input('base')), b = ctx.temp('vec3', ctx.input('blend'));
    const mode = BLENDS[String(ctx.setting('mode_blend'))] ?? BLENDS['multiply']!;
    return { out: `mix(${a}, ${mode(a, b)}, clamp(${ctx.input('opacity')}, 0.0, 1.0))` };
  },
};

function hsv(name: string, input: PortDef, output: PortDef, fn: string): NodeDef {
  return {
    type: `color.${name}`, category: 'color', labelKey: `node.color_${name}`, inputs: [input], outputs: [output],
    emit: (ctx) => {
      ctx.declare('hsv', HSV_GLSL);
      return { out: `${fn}(${ctx.input(input.id)})` };
    },
  };
}
const HSV: PortDef = { id: 'hsv', labelKey: 'port.hsv', type: 'vec3', default: [0, 1, 1] };

const HUE: NodeDef = {
  type: 'color.hue',
  category: 'color',
  labelKey: 'node.color_hue',
  inputs: [COLOR, { id: 'shift', labelKey: 'port.hue_shift', type: 'float', default: [0] }],
  outputs: [OUT],
  emit: (ctx) => {
    ctx.declare('hsv', HSV_GLSL);
    return { out: `sgFromHsv(sgToHsv(${ctx.input('color')}) + vec3(${ctx.input('shift')}, 0.0, 0.0))` };
  },
};

const SATURATION: NodeDef = {
  type: 'color.saturation',
  category: 'color',
  labelKey: 'node.color_saturation',
  keywords: true,
  inputs: [COLOR, amount(1)],
  outputs: [OUT],
  emit: (ctx) => {
    const c = ctx.temp('vec3', ctx.input('color'));
    return { out: `max(mix(vec3(dot(${c}, ${GRAY})), ${c}, ${ctx.input('amount')}), 0.0)` };
  },
};

const CONTRAST: NodeDef = {
  type: 'color.contrast',
  category: 'color',
  labelKey: 'node.color_contrast',
  inputs: [COLOR, amount(1)],
  outputs: [OUT],
  emit: (ctx) => ({ out: `max((${ctx.input('color')} - 0.5) * ${ctx.input('amount')} + 0.5, 0.0)` }),
};

const POSTERIZE: NodeDef = {
  type: 'color.posterize',
  category: 'color',
  labelKey: 'node.color_posterize',
  keywords: true,
  inputs: [{ id: 'in', labelKey: 'port.value', type: 'dynamic', default: [0.5] }, { id: 'steps', labelKey: 'port.steps', type: 'float', default: [4] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  emit: (ctx) => {
    // The first step is 0 and the last is 1: black and white stay as they are.
    const n = ctx.temp('float', `max(floor(${ctx.input('steps')}), 2.0) - 1.0`);
    return { out: `(floor(${ctx.input('in')} * ${n} + 0.5) / ${n})` };
  },
};

const DITHER_GLSL = `// The screen's pixels in a 4x4 pattern, each with a threshold of its own.
float sgDither(float value) {
    const float order[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
    ivec2 at = ivec2(gl_FragCoord.xy) % 4;
    return step((order[at.y * 4 + at.x] + 0.5) / 16.0, value);
}`;

const DITHER: NodeDef = {
  type: 'color.dither',
  category: 'color',
  labelKey: 'node.color_dither',
  keywords: true,
  pixelOnly: true,
  inputs: [{ id: 'in', labelKey: 'port.value', type: 'float', default: [0.5] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'float' }],
  emit: (ctx) => {
    ctx.declare('dither', DITHER_GLSL);
    return { out: `sgDither(${ctx.input('in')})` };
  },
};

export const COLOR_NODES: readonly NodeDef[] = [
  BLEND, HUE, SATURATION, CONTRAST, POSTERIZE, DITHER,
  hsv('rgb_to_hsv', COLOR, { id: 'out', labelKey: 'port.hsv', type: 'vec3' }, 'sgToHsv'),
  hsv('hsv_to_rgb', HSV, OUT, 'sgFromHsv'),
];
