/**
 * @fileoverview The vertex stage's own nodes: where the graph puts the mesh's
 * vertices and how it turns them, and values worked out per vertex for the pixels.
 */
import { EmitContext, NodeDef } from './node-definition';

export const VERTEX_NODE_TYPE = 'output.vertex';
export const INTERPOLATE_NODE_TYPE = 'utility.vertex_to_pixel';

const OBJECT = 'mat3(graphObjectMatrix())';

/**
 * The mesh as the graph shapes it. Position replaces the vertex's place and
 * Offset adds to it; what is not linked stays as the mesh has it.
 */
export const VERTEX_NODE: NodeDef = {
  type: VERTEX_NODE_TYPE,
  category: 'output',
  labelKey: 'node.output_vertex',
  keywords: true,
  single: true,
  graphOnly: true,
  inputs: [
    { id: 'position', labelKey: 'port.position', type: 'vec3', implicit: 'i.position' },
    { id: 'offset', labelKey: 'port.offset', type: 'vec3', implicit: 'vec3(0.0)' },
    { id: 'normal', labelKey: 'port.normal', type: 'vec3', implicit: 'i.normal' },
    { id: 'tangent', labelKey: 'port.tangent', type: 'vec3', implicit: 'i.tangent' },
  ],
  outputs: [],
  settings: [
    {
      id: 'space', labelKey: 'setting.vertex_space', kind: 'select', default: 'object',
      options: [{ value: 'object', labelKey: 'option.space_object' }, { value: 'world', labelKey: 'option.space_world' }],
    },
    {
      id: 'normals', labelKey: 'setting.vertex_normals', kind: 'select', default: 'auto',
      options: [{ value: 'auto', labelKey: 'option.normals_auto' }, { value: 'mesh', labelKey: 'option.normals_mesh' }],
    },
    { id: 'vertex_reach', labelKey: 'setting.vertex_reach', kind: 'number', default: [1] },
  ],
  emit: (ctx) => {
    const object = ctx.setting('space') !== 'world';
    if (ctx.linked('position')) {
      // From where the vertex is, so copies of an instanced mesh keep their places.
      ctx.line(object ? `offset += ${OBJECT} * (${ctx.input('position')} - i.objectPosition);` : `offset += ${ctx.input('position')} - i.position;`);
    }
    if (ctx.linked('offset')) ctx.line(`offset += ${object ? `${OBJECT} * ` : ''}${ctx.input('offset')};`);
    if (ctx.linked('normal')) {
      ctx.line(`normal = normalize(${object ? `transpose(inverse(${OBJECT})) * ` : ''}${ctx.input('normal')});`);
    }
    if (ctx.linked('tangent')) ctx.line(`tangent = normalize(${object ? `${OBJECT} * ` : ''}${ctx.input('tangent')});`);
    return {};
  },
};

const interpolate = (ctx: EmitContext) => ctx.interpolate(ctx.dynamicType, ctx.input('in'));

/** Works its input out per vertex and gives it to the pixels: cheaper, and for what only the vertex knows. */
const VERTEX_TO_PIXEL: NodeDef = {
  type: INTERPOLATE_NODE_TYPE,
  category: 'utility',
  labelKey: 'node.vertex_to_pixel',
  keywords: true,
  graphOnly: true,
  inputs: [{ id: 'in', labelKey: 'port.value', type: 'dynamic', default: [0] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  emit: (ctx) => ({ out: interpolate(ctx) }),
};

export const VERTEX_NODES: readonly NodeDef[] = [VERTEX_NODE, VERTEX_TO_PIXEL];
