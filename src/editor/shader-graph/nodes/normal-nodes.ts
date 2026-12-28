/** Normals made or joined in the graph, in the world as every normal of it. */
import { NodeDef } from './node-definition';

const BLEND: NodeDef = {
  type: 'texture.normal_blend',
  category: 'texture',
  labelKey: 'node.texture_normal_blend',
  keywords: true,
  inputs: [
    { id: 'a', labelKey: 'port.a', type: 'vec3', implicit: 'i.normal' },
    { id: 'b', labelKey: 'port.b', type: 'vec3', implicit: 'i.normal' },
  ],
  outputs: [{ id: 'out', labelKey: 'port.normal', type: 'vec3' }],
  // How each one turns away from the mesh's normal, added up.
  emit: (ctx) => ({ out: `normalize(${ctx.input('a')} + ${ctx.input('b')} - i.normal)` }),
};

const FROM_HEIGHT_GLSL = `// The normal of the surface raised by a height (m), from how it changes between pixels.
vec3 sgNormalFromHeight(GraphInput i, float height) {
    vec3 dx = dFdx(i.position), dy = dFdy(i.position);
    vec3 r1 = cross(dy, i.normal), r2 = cross(i.normal, dx);
    float det = dot(dx, r1);
    vec3 slope = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
    return normalize(max(abs(det), 1e-12) * i.normal - slope);
}`;

const FROM_HEIGHT: NodeDef = {
  type: 'texture.normal_from_height',
  category: 'texture',
  labelKey: 'node.texture_normal_from_height',
  keywords: true,
  pixelOnly: true,
  inputs: [
    { id: 'height', labelKey: 'port.height', type: 'float', default: [0] },
    { id: 'strength', labelKey: 'port.strength', type: 'float', default: [0.05] },
  ],
  outputs: [{ id: 'out', labelKey: 'port.normal', type: 'vec3' }],
  emit: (ctx) => {
    ctx.declare('normal_from_height', FROM_HEIGHT_GLSL);
    return { out: ctx.temp('vec3', `sgNormalFromHeight(i, ${ctx.input('height')} * ${ctx.input('strength')})`) };
  },
};

export const NORMAL_NODES: readonly NodeDef[] = [BLEND, FROM_HEIGHT];
