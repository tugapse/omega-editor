/**
 * @fileoverview The Preview node: shows what goes into it on a small shape
 * under its ports, and passes it on unchanged, so it can sit anywhere in a
 * chain. Its picture can be folded away.
 */
import { GraphNode } from '../model/graph-types';
import { NodeDef } from './node-definition';
import { PreviewShape } from '../preview/preview-meshes';

export const PREVIEW_NODE = 'utility.preview';

const SHAPES: readonly PreviewShape[] = ['sphere', 'cube', 'plane'];

/** The Preview node: its value goes through; the canvas draws it. */
export const PREVIEW_NODES: NodeDef[] = [{
  type: PREVIEW_NODE,
  category: 'utility',
  labelKey: 'node.preview',
  inputs: [{ id: 'in', labelKey: 'port.value', type: 'dynamic', default: [0] }],
  outputs: [{ id: 'out', labelKey: 'port.result', type: 'dynamic' }],
  settings: [{
    id: 'shape',
    labelKey: 'setting.preview_shape',
    kind: 'select',
    default: 'sphere',
    options: SHAPES.map((value) => ({ value, labelKey: `option.shape_${value}` })),
  }],
  emit: (ctx) => ({ out: ctx.input('in') }),
}];

/** Whether a node is a Preview node. */
export function isPreviewNode(node: Pick<GraphNode, 'type'>): boolean {
  return node.type === PREVIEW_NODE;
}

/** Whether a Preview node's picture is folded away. */
export function previewCollapsed(node: Pick<GraphNode, 'values'>): boolean {
  return node.values['collapsed'] === 'on';
}

/** The shape a Preview node shows its value on. */
export function previewShape(node: Pick<GraphNode, 'values'>): PreviewShape {
  const shape = String(node.values['shape'] ?? 'sphere') as PreviewShape;
  return SHAPES.includes(shape) ? shape : 'sphere';
}
