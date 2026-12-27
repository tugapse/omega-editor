/**
 * @fileoverview Shared canvas geometry for node-graph editors: node sizing
 * constants, bezier link paths, bounding boxes, group frames, and popup clamping.
 */
import { GraphGroup, GraphNode, NodeGraph } from '../model/graph-types';

export const NODE_WIDTH = 190;
export const HEADER_HEIGHT = 30;
export const ROW_HEIGHT = 22;
export const NODE_PADDING = 8;
/** Room around a group's nodes, and the height of its title bar. */
export const GROUP_PADDING = 16;
export const GROUP_HEADER = 28;

/** A 2D point in canvas or screen units. */
export interface Place {
  x: number;
  y: number;
}

/** A box in canvas units. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The SVG path of a link: leaves the output to the right and enters the input from the left. */
export function linkPath(a: Place, b: Place): string {
  const bend = Math.max(40, Math.abs(b.x - a.x) / 2);
  return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y}, ${b.x - bend} ${b.y}, ${b.x} ${b.y}`;
}

/**
 * Clamps a popup box inside its container so it never overflows any edge.
 */
export function placeInside(at: Place, size: { width: number; height: number }, area: { width: number; height: number }, margin = 6): Place {
  const fit = (start: number, length: number, room: number) => Math.max(margin, Math.min(start, room - margin - length));
  return { x: fit(at.x, size.width, area.width), y: fit(at.y, size.height, area.height) };
}

/** The box between two corners, whichever way it was drawn. */
export function boxBetween(a: Place, b: Place): Box {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

/** Whether two boxes overlap. */
export function boxesTouch(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** A node's bounding box given its computed height and width. */
export function nodeBoxOf<V>(node: GraphNode<V>, height: number, width = NODE_WIDTH): Box {
  return { x: node.x, y: node.y, width, height };
}

/** The box around every node in a graph, for framing the view. */
export function graphBoundsOf<V>(graph: NodeGraph<V>, heightOf: (node: GraphNode<V>) => number, widthOf: (node: GraphNode<V>) => number = () => NODE_WIDTH): Box | null {
  if (!graph.nodes.length) return null;
  const xs = graph.nodes.flatMap((n) => [n.x, n.x + widthOf(n)]);
  const ys = graph.nodes.flatMap((n) => [n.y, n.y + heightOf(n)]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** The frame of a group around its member nodes; null when empty. */
export function groupBoxOf<V>(
  graph: NodeGraph<V>,
  group: GraphGroup,
  heightOf: (node: GraphNode<V>) => number,
  widthOf: (node: GraphNode<V>) => number = () => NODE_WIDTH,
): Box | null {
  const members = new Set(group.nodes);
  const boxes = graph.nodes.filter((n) => members.has(n.id)).map((n) => nodeBoxOf(n, heightOf(n), widthOf(n)));
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b.x)) - GROUP_PADDING;
  const y = Math.min(...boxes.map((b) => b.y)) - GROUP_PADDING - GROUP_HEADER;
  const right = Math.max(...boxes.map((b) => b.x + b.width)) + GROUP_PADDING;
  const bottom = Math.max(...boxes.map((b) => b.y + b.height)) + GROUP_PADDING;
  return { x, y, width: right - x, height: bottom - y };
}

/** The ids of the nodes a box touches. */
export function nodesInBox<V>(
  graph: NodeGraph<V>,
  box: Box,
  heightOf: (node: GraphNode<V>) => number,
  widthOf: (node: GraphNode<V>) => number = () => NODE_WIDTH,
): string[] {
  return graph.nodes.filter((n) => boxesTouch(box, nodeBoxOf(n, heightOf(n), widthOf(n)))).map((n) => n.id);
}
