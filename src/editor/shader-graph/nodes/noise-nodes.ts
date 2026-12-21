/**
 * @fileoverview Random values and patterns: a hash, noise with its slopes and
 * cells around drifting points. Their GLSL is the graph's own (declared once),
 * the same as the engine's water uses, so it runs in both stages.
 */
import { EmitContext, NodeDef } from './node-definition';

/** "Hash without sine" (Dave Hoskins), as the engine's rand(): no bands on phone GPUs. */
const RAND_GLSL = `float sgRand(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}`;

const SLOPE_NOISE_GLSL = `// Smooth noise, 0 to 1, and its slopes along x and y (per unit of p).
vec3 sgSlopeNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
    float a = sgRand(i), b = sgRand(i + vec2(1.0, 0.0)), c = sgRand(i + vec2(0.0, 1.0)), d = sgRand(i + vec2(1.0, 1.0));
    float k1 = b - a, k2 = c - a, k4 = a - b - c + d;
    return vec3(a + k1 * u.x + k2 * u.y + k4 * u.x * u.y, du * (vec2(k1, k2) + k4 * u.yx));
}`;

const CELLS_GLSL = `// Cells around points that sway with phase: the distance to the nearest
// point (0 at it, about 1 between them) and a random value of its cell.
vec2 sgCells(vec2 p, float phase) {
    vec2 cell = floor(p), f = fract(p);
    float nearest = 8.0, id = 0.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 o = vec2(float(x), float(y));
        vec2 r = vec2(sgRand(cell + o), sgRand(cell + o + 17.3));
        vec2 d = o + 0.5 + 0.4 * sin(phase + 6.2831853 * r) - f;
        float dd = dot(d, d);
        if (dd < nearest) { nearest = dd; id = r.x; }
    }
    return vec2(sqrt(nearest), id);
}`;

/** Declares the hash, and what is asked for on top of it. */
function declare(ctx: EmitContext, ...parts: ('slope' | 'cells')[]): void {
  ctx.declare('rand', RAND_GLSL);
  if (parts.includes('slope')) ctx.declare('slope_noise', SLOPE_NOISE_GLSL);
  if (parts.includes('cells')) ctx.declare('cells', CELLS_GLSL);
}

const RANDOM: NodeDef = {
  type: 'effect.random',
  category: 'effect',
  labelKey: 'node.effect_random',
  inputs: [{ id: 'seed', labelKey: 'port.seed', type: 'vec2', implicit: 'i.uv' }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'float' }],
  emit: (ctx) => {
    declare(ctx);
    return { out: `sgRand(${ctx.input('seed')})` };
  },
};

const SLOPE_NOISE: NodeDef = {
  type: 'effect.slope_noise',
  category: 'effect',
  labelKey: 'node.effect_slope_noise',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'scale', labelKey: 'port.scale', type: 'float', default: [10] },
  ],
  outputs: [
    { id: 'value', labelKey: 'port.value', type: 'float' },
    { id: 'slope', labelKey: 'port.slope', type: 'vec2' },
  ],
  emit: (ctx) => {
    declare(ctx, 'slope');
    const n = ctx.temp('vec3', `sgSlopeNoise(${ctx.input('uv')} * ${ctx.input('scale')})`);
    return { value: `${n}.x`, slope: `${n}.yz` };
  },
};

const CELLS: NodeDef = {
  type: 'effect.cells',
  category: 'effect',
  labelKey: 'node.effect_cells',
  inputs: [
    { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' },
    { id: 'scale', labelKey: 'port.scale', type: 'float', default: [5] },
    { id: 'phase', labelKey: 'port.phase', type: 'float', default: [0] },
  ],
  outputs: [
    { id: 'distance', labelKey: 'port.distance', type: 'float' },
    { id: 'cell', labelKey: 'port.cell', type: 'float' },
  ],
  emit: (ctx) => {
    declare(ctx, 'cells');
    const c = ctx.temp('vec2', `sgCells(${ctx.input('uv')} * ${ctx.input('scale')}, ${ctx.input('phase')})`);
    return { distance: `${c}.x`, cell: `${c}.y` };
  },
};

export const NOISE_NODES: readonly NodeDef[] = [RANDOM, SLOPE_NOISE, CELLS];
