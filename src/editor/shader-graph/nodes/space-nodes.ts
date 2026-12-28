/**
 * @fileoverview Taking a point or a direction from one space to another: the
 * object's own, the world, the camera's view and the surface's (tangent).
 */
import { EmitContext, NodeDef } from './node-definition';

const SPACES = ['object', 'world', 'view', 'tangent'] as const;
type Space = (typeof SPACES)[number];
const KINDS = ['point', 'direction', 'normal'] as const;
type Kind = (typeof KINDS)[number];

/** The surface's axes in the world, as they are where the graph reads them. */
const BASIS = 'mat3(normalize(i.tangent + vec3(1e-6, 0.0, 0.0)), normalize(i.bitangent + vec3(0.0, 1e-6, 0.0)), i.normal)';

/** A value of a space, in the world. */
function toWorld(space: Space, kind: Kind, v: string): string {
  switch (space) {
    case 'world': return v;
    case 'object':
      if (kind === 'point') return `(graphObjectMatrix() * vec4(${v}, 1.0)).xyz`;
      return kind === 'direction' ? `(mat3(graphObjectMatrix()) * ${v})` : `normalize(transpose(inverse(mat3(graphObjectMatrix()))) * ${v})`;
    case 'view':
      return kind === 'point' ? `(inverse(graphViewMatrix()) * vec4(${v}, 1.0)).xyz` : `(transpose(mat3(graphViewMatrix())) * ${v})`;
    case 'tangent':
      return kind === 'point' ? `(${BASIS} * ${v} + i.position)` : `(${BASIS} * ${v})`;
  }
}

/** A value of the world, in a space. */
function fromWorld(space: Space, kind: Kind, v: string): string {
  switch (space) {
    case 'world': return v;
    case 'object':
      if (kind === 'point') return `(inverse(graphObjectMatrix()) * vec4(${v}, 1.0)).xyz`;
      return kind === 'direction' ? `(inverse(mat3(graphObjectMatrix())) * ${v})` : `normalize(transpose(mat3(graphObjectMatrix())) * ${v})`;
    case 'view':
      return kind === 'point' ? `(graphViewMatrix() * vec4(${v}, 1.0)).xyz` : `(mat3(graphViewMatrix()) * ${v})`;
    case 'tangent':
      return kind === 'point' ? `(transpose(${BASIS}) * (${v} - i.position))` : `(transpose(${BASIS}) * ${v})`;
  }
}

function choice<T extends string>(ctx: EmitContext, id: string, all: readonly T[], fallback: T): T {
  const value = String(ctx.setting(id)) as T;
  return all.includes(value) ? value : fallback;
}

const spaces = SPACES.map((value) => ({ value, labelKey: `option.space_${value}` }));

export const SPACE_NODES: readonly NodeDef[] = [{
  type: 'vector.transform',
  category: 'vector',
  labelKey: 'node.vector_transform',
  keywords: true,
  inputs: [{ id: 'in', labelKey: 'port.vector', type: 'vec3', default: [0, 0, 0] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'vec3' }],
  settings: [
    { id: 'from', labelKey: 'setting.space_from', kind: 'select', default: 'object', options: spaces },
    { id: 'to', labelKey: 'setting.space_to', kind: 'select', default: 'world', options: spaces },
    { id: 'kind', labelKey: 'setting.transform_kind', kind: 'select', default: 'point', options: KINDS.map((value) => ({ value, labelKey: `option.transform_${value}` })) },
  ],
  emit: (ctx) => {
    const from = choice(ctx, 'from', SPACES, 'object'), to = choice(ctx, 'to', SPACES, 'world'), kind = choice(ctx, 'kind', KINDS, 'point');
    if (from === to) return { out: ctx.input('in') };
    return { out: fromWorld(to, kind, toWorld(from, kind, ctx.input('in'))) };
  },
}];
