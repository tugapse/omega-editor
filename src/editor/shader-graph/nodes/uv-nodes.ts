/** Bending the uv: circles, swirls, sprite sheets and depth. */
import { NodeDef, PortDef } from './node-definition';

const UV: PortDef = { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' };
const CENTER: PortDef = { id: 'center', labelKey: 'port.center', type: 'vec2', default: [0.5, 0.5] };
const OUT: PortDef = { id: 'out', labelKey: 'port.uv', type: 'vec2' };

const POLAR: NodeDef = {
  type: 'uv.polar',
  category: 'uv',
  labelKey: 'node.uv_polar',
  inputs: [UV, CENTER, { id: 'radius', labelKey: 'port.radius_scale', type: 'float', default: [1] }, { id: 'turns', labelKey: 'port.turns', type: 'float', default: [1] }],
  outputs: [OUT],
  emit: (ctx) => {
    const d = ctx.temp('vec2', `${ctx.input('uv')} - ${ctx.input('center')}`);
    return { out: `vec2(length(${d}) * 2.0 * ${ctx.input('radius')}, atan(${d}.y, ${d}.x) * 0.15915494 * ${ctx.input('turns')})` };
  },
};

const TWIRL: NodeDef = {
  type: 'uv.twirl',
  category: 'uv',
  labelKey: 'node.uv_twirl',
  inputs: [UV, CENTER, { id: 'strength', labelKey: 'port.strength', type: 'float', default: [10] }],
  outputs: [OUT],
  emit: (ctx) => {
    const c = ctx.temp('vec2', ctx.input('center'));
    const d = ctx.temp('vec2', `${ctx.input('uv')} - ${c}`);
    const a = ctx.temp('float', `${ctx.input('strength')} * length(${d})`);
    return { out: `(mat2(cos(${a}), sin(${a}), -sin(${a}), cos(${a})) * ${d} + ${c})` };
  },
};

/** One picture of a sheet, chosen by its number or played at a speed. */
const FLIPBOOK: NodeDef = {
  type: 'uv.flipbook',
  category: 'uv',
  labelKey: 'node.uv_flipbook',
  keywords: true,
  inputs: [
    UV,
    { id: 'columns', labelKey: 'port.columns', type: 'float', default: [4] },
    { id: 'rows', labelKey: 'port.rows', type: 'float', default: [4] },
    { id: 'frame', labelKey: 'port.frame', type: 'float', default: [0] },
    { id: 'speed', labelKey: 'port.frames_per_second', type: 'float', default: [12] },
  ],
  outputs: [OUT],
  emit: (ctx) => {
    const size = ctx.temp('vec2', `max(floor(vec2(${ctx.input('columns')}, ${ctx.input('rows')})), 1.0)`);
    const frame = ctx.temp('float', `mod(floor(${ctx.input('frame')} + i.time * ${ctx.input('speed')}), ${size}.x * ${size}.y)`);
    return { out: `((${ctx.input('uv')} + vec2(mod(${frame}, ${size}.x), floor(${frame} / ${size}.x))) / ${size})` };
  },
};

const PARALLAX_GLSL = `// Walks into the height map along the view until it meets the surface.
vec2 sgParallax(GraphInput i, sampler2D height, vec2 uv, float depth) {
    if (length(i.tangent) < 0.0001 || length(i.bitangent) < 0.0001) return uv;
    vec3 v = vec3(dot(i.viewDir, normalize(i.tangent)), dot(i.viewDir, normalize(i.bitangent)), max(dot(i.viewDir, i.normal), 0.15));
    const float STEPS = 24.0;
    vec2 dx = dFdx(uv), dy = dFdy(uv), move = -v.xy / v.z * depth / STEPS;
    float before = 1.0 - textureGrad(height, uv, dx, dy).r, ray = 0.0;
    for (int s = 0; s < 24; s++) {
        vec2 next = uv + move;
        float at = 1.0 - textureGrad(height, next, dx, dy).r;
        if (ray + 1.0 / STEPS >= at) {
            float over = ray + 1.0 / STEPS - at, under = before - ray;
            return mix(uv, next, clamp(under / max(under + over, 0.0001), 0.0, 1.0));
        }
        uv = next;
        before = at;
        ray += 1.0 / STEPS;
    }
    return uv;
}`;

const PARALLAX: NodeDef = {
  type: 'uv.parallax',
  category: 'uv',
  labelKey: 'node.uv_parallax',
  pixelOnly: true,
  inputs: [{ id: 'texture', labelKey: 'port.height_texture', type: 'texture' }, UV, { id: 'depth', labelKey: 'port.depth', type: 'float', default: [0.05] }],
  outputs: [OUT],
  emit: (ctx) => {
    if (!ctx.linked('texture') || !ctx.input('texture')) {
      ctx.problem({ code: 'texture_not_linked' });
      return { out: ctx.input('uv') };
    }
    ctx.declare('parallax', PARALLAX_GLSL);
    return { out: ctx.temp('vec2', `sgParallax(i, ${ctx.input('texture')}, ${ctx.input('uv')}, ${ctx.input('depth')})`) };
  },
};

export const UV_NODES: readonly NodeDef[] = [POLAR, TWIRL, FLIPBOOK, PARALLAX];
