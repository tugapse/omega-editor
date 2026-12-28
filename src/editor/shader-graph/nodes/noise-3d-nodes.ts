/** Noise in space: no seams on any mesh, made from a position instead of the uv. */
import { NodeDef, PortDef } from './node-definition';

const HASH_GLSL = `vec3 sgHash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
}`;

const NOISE_GLSL = `// Value noise in space, 0 to 1.
float sgNoise3(vec3 p) {
    vec3 c = floor(p), f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    vec2 o = vec2(0.0, 1.0);
    vec4 near = vec4(sgHash3(c).x, sgHash3(c + o.yxx).x, sgHash3(c + o.xyx).x, sgHash3(c + o.yyx).x);
    vec4 far = vec4(sgHash3(c + o.xxy).x, sgHash3(c + o.yxy).x, sgHash3(c + o.xyy).x, sgHash3(c + o.yyy).x);
    vec4 z = mix(near, far, u.z);
    vec2 y = mix(z.xy, z.zw, u.y);
    return mix(y.x, y.y, u.x);
}`;

const LAYERS_GLSL = `// Layers of noise, each finer and fainter, 0 to 1.
float sgLayers3(vec3 p, float layers, float finer, float fainter) {
    float sum = 0.0, all = 0.0, weight = 1.0;
    for (int n = 0; n < 8; n++) {
        if (float(n) >= layers) break;
        sum += sgNoise3(p) * weight;
        all += weight;
        p = p * finer + 17.17;
        weight *= fainter;
    }
    return sum / max(all, 0.0001);
}`;

const CELLS_GLSL = `// The nearest of a point per cell of space: how far it is, and a number of its own.
vec2 sgCells3(vec3 p, float phase) {
    vec3 c = floor(p), f = fract(p);
    vec2 best = vec2(8.0, 0.0);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
        vec3 o = vec3(float(x), float(y), float(z));
        vec3 h = sgHash3(c + o);
        vec3 d = o + 0.5 + 0.45 * sin(phase + 6.2831853 * h) - f;
        float away = dot(d, d);
        if (away < best.x) best = vec2(away, h.x);
    }
    return vec2(sqrt(best.x), best.y);
}`;

const POSITION: PortDef = { id: 'position', labelKey: 'port.position', type: 'vec3', implicit: 'i.position' };
const scale = (value: number): PortDef => ({ id: 'scale', labelKey: 'port.scale', type: 'float', default: [value] });
const OUT: PortDef = { id: 'out', labelKey: 'port.result', type: 'float' };

export const NOISE_3D_NODES: readonly NodeDef[] = [
  {
    type: 'effect.noise_3d',
    category: 'effect',
    labelKey: 'node.effect_noise_3d',
    inputs: [POSITION, scale(4)],
    outputs: [OUT],
    emit: (ctx) => {
      ctx.declare('hash_3', HASH_GLSL);
      ctx.declare('noise_3', NOISE_GLSL);
      return { out: `sgNoise3(${ctx.input('position')} * ${ctx.input('scale')})` };
    },
  },
  {
    type: 'effect.layered_noise',
    category: 'effect',
    labelKey: 'node.effect_layered_noise',
    keywords: true,
    inputs: [
      POSITION, scale(2),
      { id: 'layers', labelKey: 'port.layers', type: 'float', default: [4] },
      { id: 'finer', labelKey: 'port.finer', type: 'float', default: [2] },
      { id: 'fainter', labelKey: 'port.fainter', type: 'float', default: [0.5] },
    ],
    outputs: [OUT],
    emit: (ctx) => {
      ctx.declare('hash_3', HASH_GLSL);
      ctx.declare('noise_3', NOISE_GLSL);
      ctx.declare('layers_3', LAYERS_GLSL);
      return { out: `sgLayers3(${ctx.input('position')} * ${ctx.input('scale')}, ${ctx.input('layers')}, ${ctx.input('finer')}, ${ctx.input('fainter')})` };
    },
  },
  {
    type: 'effect.cells_3d',
    category: 'effect',
    labelKey: 'node.effect_cells_3d',
    keywords: true,
    inputs: [POSITION, scale(3), { id: 'phase', labelKey: 'port.phase', type: 'float', default: [0] }],
    outputs: [{ id: 'distance', labelKey: 'port.distance', type: 'float' }, { id: 'cell', labelKey: 'port.cell', type: 'float' }],
    emit: (ctx) => {
      ctx.declare('hash_3', HASH_GLSL);
      ctx.declare('cells_3', CELLS_GLSL);
      const c = ctx.temp('vec2', `sgCells3(${ctx.input('position')} * ${ctx.input('scale')}, ${ctx.input('phase')})`);
      return { distance: `${c}.x`, cell: `${c}.y` };
    },
  },
];
