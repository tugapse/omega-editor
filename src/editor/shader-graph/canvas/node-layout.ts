/**
 * @fileoverview Where a node's ports are, worked out from fixed sizes so the
 * links need no DOM measuring: a header, then one row per input (left) and
 * output (right).
 */
import { GraphGroup, GraphNode, PortRef, ShaderGraph } from '../model/graph-types';
import { NodeDef, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { settingOf } from '../compiler/graph-compiler';
import { isPreviewNode, previewCollapsed } from '../nodes/preview-node';

export const NODE_WIDTH = 190;
export const HEADER_HEIGHT = 30;
export const ROW_HEIGHT = 22;
export const NODE_PADDING = 8;
/** The side of a Preview node's picture. */
export const PREVIEW_SIZE = 150;

/** The inputs a node shows: the output hides those its mode does not use. */
export function visibleInputs(node: GraphNode, def: NodeDef): readonly PortDef[] {
  const mode = def.settings?.some((s) => s.id === 'mode') ? String(settingOf(node, def, 'mode')) : null;
  return def.inputs.filter((p) => !p.modes || (mode !== null && p.modes.includes(mode)));
}

/** A node's height. */
export function nodeHeight(node: GraphNode): number {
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
  return { x: node.x + (side === 'out' ? NODE_WIDTH : 0), y: node.y + HEADER_HEIGHT + index * ROW_HEIGHT + ROW_HEIGHT / 2 };
}

/** The SVG path of a link: a curve leaving the output to the right and entering the input from the left. */
export function linkPath(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const bend = Math.max(40, Math.abs(b.x - a.x) / 2);
  return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y}, ${b.x - bend} ${b.y}, ${b.x} ${b.y}`;
}

/** The box around every node, for framing the view. */
export function graphBounds(graph: ShaderGraph): { x: number; y: number; width: number; height: number } | null {
  if (!graph.nodes.length) return null;
  const xs = graph.nodes.flatMap((n) => [n.x, n.x + NODE_WIDTH]);
  const ys = graph.nodes.flatMap((n) => [n.y, n.y + nodeHeight(n)]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** A box in canvas units. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Room around a group's nodes, and the height of its title bar. */
export const GROUP_PADDING = 16;
export const GROUP_HEADER = 28;

/** A node's box. */
export function nodeBox(node: GraphNode): Box {
  return { x: node.x, y: node.y, width: NODE_WIDTH, height: nodeHeight(node) };
}

/** The frame of a group: around its nodes, with its title above them. Null when none of its nodes is in the graph. */
export function groupBox(graph: ShaderGraph, group: GraphGroup): Box | null {
  const members = new Set(group.nodes);
  const boxes = graph.nodes.filter((n) => members.has(n.id)).map(nodeBox);
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b.x)) - GROUP_PADDING;
  const y = Math.min(...boxes.map((b) => b.y)) - GROUP_PADDING - GROUP_HEADER;
  const right = Math.max(...boxes.map((b) => b.x + b.width)) + GROUP_PADDING;
  const bottom = Math.max(...boxes.map((b) => b.y + b.height)) + GROUP_PADDING;
  return { x, y, width: right - x, height: bottom - y };
}

/** The box between two corners, whichever way it was drawn. */
export function boxBetween(a: { x: number; y: number }, b: { x: number; y: number }): Box {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

/** Whether two boxes overlap. */
export function boxesTouch(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** The ids of the nodes a box touches. */
export function nodesIn(graph: ShaderGraph, box: Box): string[] {
  return graph.nodes.filter((n) => boxesTouch(box, nodeBox(n))).map((n) => n.id);
}
