/** Shapes drawn in the uv: 1 inside, 0 outside, with a soft edge, and how far the edge is. */
import { EmitContext, NodeDef, PortDef } from './node-definition';

const UV: PortDef = { id: 'uv', labelKey: 'port.uv', type: 'vec2', implicit: 'i.uv' };
const CENTER: PortDef = { id: 'center', labelKey: 'port.center', type: 'vec2', default: [0.5, 0.5] };
const SOFTNESS: PortDef = { id: 'softness', labelKey: 'port.softness', type: 'float', default: [0.01] };

/** A shape whose GLSL gives the distance from its edge (negative inside) of `p`, a point from its centre. */
function shape(name: string, inputs: PortDef[], distance: (ctx: EmitContext, p: string) => string): NodeDef {
  return {
    type: `shape.${name}`,
    category: 'shape',
    labelKey: `node.shape_${name}`,
    inputs: [UV, CENTER, ...inputs, SOFTNESS],
    outputs: [{ id: 'out', labelKey: 'port.shape', type: 'float' }, { id: 'distance', labelKey: 'port.distance', type: 'float' }],
    emit: (ctx) => {
      const p = ctx.temp('vec2', `${ctx.input('uv')} - ${ctx.input('center')}`);
      const d = ctx.temp('float', distance(ctx, p));
      const s = ctx.temp('float', `max(${ctx.input('softness')}, 0.0001)`);
      return { out: `(1.0 - smoothstep(-${s}, ${s}, ${d}))`, distance: d };
    },
  };
}

const RADIUS: PortDef = { id: 'radius', labelKey: 'port.radius', type: 'float', default: [0.4] };

const CHECKERBOARD: NodeDef = {
  type: 'shape.checkerboard',
  category: 'shape',
  labelKey: 'node.shape_checkerboard',
  keywords: true,
  inputs: [
    UV,
    { id: 'tiles', labelKey: 'port.tiles', type: 'vec2', default: [8, 8] },
    { id: 'a', labelKey: 'port.a', type: 'dynamic', default: [0] },
    { id: 'b', labelKey: 'port.b', type: 'dynamic', default: [1] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  emit: (ctx) => {
    const cell = ctx.temp('vec2', `floor(${ctx.input('uv')} * ${ctx.input('tiles')} + 0.0001)`);
    return { out: `(mod(${cell}.x + ${cell}.y, 2.0) < 0.5 ? ${ctx.input('a')} : ${ctx.input('b')})` };
  },
};

export const SHAPE_NODES: readonly NodeDef[] = [
  CHECKERBOARD,
  shape('circle', [RADIUS], (ctx, p) => `length(${p}) - ${ctx.input('radius')}`),
  shape('rectangle', [
    { id: 'size', labelKey: 'port.size', type: 'vec2', default: [0.8, 0.5] },
    { id: 'corner', labelKey: 'port.corner_radius', type: 'float', default: [0] },
  ], (ctx, p) => {
    const r = ctx.temp('float', ctx.input('corner'));
    const q = ctx.temp('vec2', `abs(${p}) - ${ctx.input('size')} * 0.5 + ${r}`);
    return `length(max(${q}, 0.0)) + min(max(${q}.x, ${q}.y), 0.0) - ${r}`;
  }),
  shape('polygon', [{ id: 'sides', labelKey: 'port.sides', type: 'float', default: [6] }, RADIUS], (ctx, p) => {
    const slice = ctx.temp('float', `6.2831853 / max(floor(${ctx.input('sides')}), 3.0)`);
    // The nearest side's middle; a corner points up.
    const a = ctx.temp('float', `atan(${p}.x, ${p}.y) + 3.14159265`);
    return `cos(floor(${a} / ${slice}) * ${slice} + ${slice} * 0.5 - ${a}) * length(${p}) - ${ctx.input('radius')} * cos(${slice} * 0.5)`;
  }),
];
