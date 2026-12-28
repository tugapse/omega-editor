/**
 * @fileoverview Shader-graph port coordinates built on top of the shared
 * node-graph geometry, accounting for Preview node heights and output modes.
 */
import { GraphGroup, GraphNode, PortRef, ShaderGraph } from '../model/graph-types';
import { NodeDef, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { settingOf } from '../compiler/graph-compiler';
import { isReroute } from '../nodes/reroute-node';
import { isPreviewNode, previewCollapsed } from '../nodes/preview-node';
import {
  Box, GROUP_HEADER, GROUP_PADDING, HEADER_HEIGHT, NODE_PADDING, NODE_WIDTH, ROW_HEIGHT,
  boxBetween, boxesTouch, graphBoundsOf, groupBoxOf, linkPath, nodeBoxOf, nodesInBox,
} from '../../node-graph/canvas/geometry';

export { type Box, GROUP_HEADER, GROUP_PADDING, HEADER_HEIGHT, NODE_PADDING, NODE_WIDTH, ROW_HEIGHT, boxBetween, boxesTouch, linkPath };

/** The side of a Preview node's picture. */
export const PREVIEW_SIZE = 150;

/** The inputs a node shows: the output hides those its mode does not use. */
export function visibleInputs(node: GraphNode, def: NodeDef): readonly PortDef[] {
  const mode = def.settings?.some((s) => s.id === 'mode') ? String(settingOf(node, def, 'mode')) : null;
  return def.inputs.filter((p) => !p.modes || (mode !== null && p.modes.includes(mode)));
}

/** A reroute's box: a dot on each side and room to grab it. */
const REROUTE = { width: 44, height: ROW_HEIGHT };

/** A node's width. */
export function nodeWidth(node: GraphNode): number {
  return isReroute(node) ? REROUTE.width : NODE_WIDTH;
}

/** A node's height. */
export function nodeHeight(node: GraphNode): number {
  if (isReroute(node)) return REROUTE.height;
  const def = NodeRegistry.forNode(node);
  const rows = def ? Math.max(visibleInputs(node, def).length, def.outputs.length, 1) : 1;
  const picture = isPreviewNode(node) && !previewCollapsed(node) ? PREVIEW_SIZE + NODE_PADDING : 0;
  return HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING + picture;
}

/** Where a port's dot is, in canvas units; null for a port the node does not show. */
export function portPosition(graph: ShaderGraph, ref: PortRef, side: 'in' | 'out'): { x: number; y: number } | null {
  const node = graph.nodes.find((n) => n.id === ref.node);
  const def = node && NodeRegistry.forNode(node);
  if (!node || !def) return null;
  const ports = side === 'in' ? visibleInputs(node, def) : def.outputs;
  const index = ports.findIndex((p) => p.id === ref.port);
  if (index < 0) return null;
  const header = isReroute(node) ? 0 : HEADER_HEIGHT;
  return { x: node.x + (side === 'out' ? nodeWidth(node) : 0), y: node.y + header + index * ROW_HEIGHT + ROW_HEIGHT / 2 };
}

/** The box around every node, for framing the view. */
export function graphBounds(graph: ShaderGraph): Box | null {
  return graphBoundsOf(graph, nodeHeight, nodeWidth);
}

/** A node's box. */
export function nodeBox(node: GraphNode): Box {
  return nodeBoxOf(node, nodeHeight(node), nodeWidth(node));
}

/** The frame of a group: around its nodes, with its title above them. */
export function groupBox(graph: ShaderGraph, group: GraphGroup): Box | null {
  return groupBoxOf(graph, group, nodeHeight, nodeWidth);
}

/** The ids of the nodes a box touches. */
export function nodesIn(graph: ShaderGraph, box: Box): string[] {
  return nodesInBox(graph, box, nodeHeight, nodeWidth);
}
