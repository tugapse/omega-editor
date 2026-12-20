/**
 * @fileoverview Where a node's ports are, worked out from fixed sizes so the
 * links need no DOM measuring: a header, then one row per input (left) and
 * output (right).
 */
import { GraphNode, PortRef, ShaderGraph } from '../model/graph-types';
import { NodeDef, PortDef } from '../nodes/node-definition';
import { NodeRegistry } from '../nodes/node-registry';
import { settingOf } from '../compiler/graph-compiler';

export const NODE_WIDTH = 190;
export const HEADER_HEIGHT = 30;
export const ROW_HEIGHT = 22;
export const NODE_PADDING = 8;

/** The inputs a node shows: the output hides those its mode does not use. */
export function visibleInputs(node: GraphNode, def: NodeDef): readonly PortDef[] {
  const mode = def.settings?.some((s) => s.id === 'mode') ? String(settingOf(node, def, 'mode')) : null;
  return def.inputs.filter((p) => !p.modes || (mode !== null && p.modes.includes(mode)));
}

/** A node's height. */
export function nodeHeight(node: GraphNode): number {
  const def = NodeRegistry.get(node.type);
  const rows = def ? Math.max(visibleInputs(node, def).length, def.outputs.length, 1) : 1;
  return HEADER_HEIGHT + rows * ROW_HEIGHT + NODE_PADDING;
}

/** Where a port's dot is, in canvas units; null for a port the node does not show. */
export function portPosition(graph: ShaderGraph, ref: PortRef, side: 'in' | 'out'): { x: number; y: number } | null {
  const node = graph.nodes.find((n) => n.id === ref.node);
  const def = node && NodeRegistry.get(node.type);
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
