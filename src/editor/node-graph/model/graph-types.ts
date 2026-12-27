/**
 * @fileoverview Generic node-graph document primitives shared by node-based
 * editors (Shader Graph, Visual Scripting). Pure data.
 */

/** A node placed on a graph canvas. */
export interface GraphNode<TValue = unknown> {
  /** Unique within the graph. */
  id: string;
  /** Registry key of the node definition, e.g. "math.add". */
  type: string;
  /** Position on the canvas, in canvas units. */
  x: number;
  y: number;
  /** Values of unlinked inputs and node settings, keyed by port or setting id. */
  values: Record<string, TValue>;
}

/** One end of a link. */
export interface PortRef {
  node: string;
  port: string;
}

/** A directed link from an output port to an input port. */
export interface GraphLink {
  id: string;
  from: PortRef;
  to: PortRef;
}

/** A named frame around some nodes that moves them together. Visual only. */
export interface GraphGroup {
  id: string;
  title: string;
  /** Member node ids. A node belongs to at most one group. */
  nodes: string[];
}

/** Base shape of any node graph document. */
export interface NodeGraph<TValue = unknown> {
  nodes: GraphNode<TValue>[];
  links: GraphLink[];
  /** Omitted in graphs without groups. */
  groups?: GraphGroup[];
}

/** A clipboard slice of nodes, internal links, and wholly-contained groups. */
export interface GraphClip<TValue = unknown> {
  nodes: GraphNode<TValue>[];
  links: GraphLink[];
  groups?: GraphGroup[];
}
