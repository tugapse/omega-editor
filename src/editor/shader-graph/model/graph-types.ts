/**
 * @fileoverview A shader graph as the editor keeps it (the `.shadergraph`
 * document): nodes, the links between their ports, and where they sit.
 * Pure data; the compiler turns it into the engine's CompiledShaderGraph.
 */

/** What flows along a link. Colours are vec4s. */
export type PortType = 'float' | 'vec2' | 'vec3' | 'vec4' | 'texture' | 'cubemap';

/** A value a node keeps: numbers (an input left unlinked, a setting) or text (a name, a texture URI, a choice). */
export type NodeValue = number[] | string;

/** A node of the graph. */
export interface GraphNode {
  /** Unique in the graph. */
  id: string;
  /** Its definition in the node registry, e.g. "math.add". */
  type: string;
  /** Where it sits on the canvas, in canvas units. */
  x: number;
  y: number;
  /** Values of its unlinked inputs and its settings, by port or setting id. */
  values: Record<string, NodeValue>;
}

/** One end of a link. */
export interface PortRef {
  node: string;
  port: string;
}

/** A link from an output port to an input port. An input has at most one. */
export interface GraphLink {
  id: string;
  from: PortRef;
  to: PortRef;
}

/** A named frame around some nodes: it follows them and moves them together. Only for reading the graph; it changes nothing compiled. */
export interface GraphGroup {
  id: string;
  title: string;
  /** Its nodes' ids. A node is in one group at most. */
  nodes: string[];
}

/** The whole graph. */
export interface ShaderGraph {
  nodes: GraphNode[];
  links: GraphLink[];
  /** Absent in graphs without groups. */
  groups?: GraphGroup[];
}
