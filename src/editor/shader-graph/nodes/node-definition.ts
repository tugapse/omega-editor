/**
 * @fileoverview What a kind of node is: its ports, its settings and the GLSL
 * it writes. The registry lists them; the compiler calls `emit`.
 */
import type { GraphMeshInput, GraphPropertyControl } from 'omega-game-engine';
import { GraphNode, NodeValue, PortType, ShaderGraph } from '../model/graph-types';

/** Where a node is listed in the palette. */
export type NodeCategory = 'input' | 'scene' | 'lighting' | 'constant' | 'property' | 'math' | 'logic' | 'vector' | 'uv' | 'texture' | 'color' | 'shape' | 'effect' | 'user' | 'subgraph' | 'utility' | 'output';

/** A port's type: fixed, or 'dynamic' (as wide as the widest dynamic input). */
export type PortDefType = PortType | 'dynamic';

/** A port of a kind of node. */
export interface PortDef {
  id: string;
  /** Key of its label (shader_graph catalog). */
  labelKey: string;
  /** Its label as it is, for ports the user named (used instead of the key). */
  label?: string;
  type: PortDefType;
  /** Inputs: the value used when nothing is linked (editable on the node). */
  default?: number[];
  /** Inputs: GLSL used when nothing is linked, not editable (e.g. `i.uv`). */
  implicit?: string;
  /** Inputs: shown only in these modes of the output node. */
  modes?: readonly string[];
  /** Inputs: its value is a colour, picked as one. */
  color?: boolean;
}

/** A choice of a select setting. */
export interface SettingOption {
  value: string;
  labelKey: string;
}

/** A setting of a node, edited in the properties panel or on the node. */
export interface SettingDef {
  id: string;
  labelKey: string;
  kind: 'text' | 'number' | 'vector' | 'color' | 'select' | 'texture' | 'gradient' | 'switch' | 'cubemap';
  default: NodeValue;
  /** For 'select'. */
  options?: readonly SettingOption[];
}

/** An error a node found while compiling, as a key of the catalog's `error.*` and its values. */
export interface NodeProblem {
  code: string;
  args?: Record<string, string | number>;
}

/** What a node's `emit` may use. */
export interface EmitContext {
  /** An input as GLSL of its resolved type: the link's value, the implicit GLSL or the node's value. */
  input(port: string): string;
  /** The resolved type of an input. */
  inputType(port: string): PortType;
  /** Whether an input has a link. */
  linked(port: string): boolean;
  /** Whether an input has a link or a value typed on the node. */
  given(port: string): boolean;
  /** The type of the node's dynamic outputs. */
  readonly dynamicType: PortType;
  /** A setting's value, or its default. */
  setting(id: string): NodeValue;
  /** Adds GLSL at file scope once (functions), by key. */
  declare(key: string, glsl: string): void;
  /**
   * A uniform for a property, shared by every property node of that name.
   * @param control How a material edits it, when not as a plain number.
   * @returns The uniform's name, or null when the name is taken by another type (reported).
   */
  property(name: string, type: PortType | 'color', defaultValue: NodeValue, control?: GraphPropertyControl): string | null;
  /**
   * A uniform for a global the game sets (ShaderGlobals), shared by every global node of that name.
   * @returns The uniform's name, or null when the name is taken by another type (reported).
   */
  global(name: string, type: 'float' | 'vec2' | 'vec3' | 'vec4', defaultValue: NodeValue): string | null;
  /** Says that the node reads something of the mesh the engine only gives when asked. */
  reads(input: GraphMeshInput): void;
  /**
   * Works a value out for each vertex and hands it to the pixels.
   * @returns GLSL of the value, blended between the vertices, in either stage.
   */
  interpolate(type: PortType, expr: string): string;
  /** Keeps a value in a local variable; returns its name. */
  temp(type: PortType, expr: string): string;
  /** Adds a statement to the graph's body. */
  line(statement: string): void;
  /** Reports a problem on this node. */
  problem(problem: NodeProblem): void;
}

/** A kind of node. */
export interface NodeDef {
  /** "category.name", saved in documents: never rename one. */
  type: string;
  category: NodeCategory;
  labelKey: string;
  /** Its name as it is, for nodes the user made (used instead of the key). */
  label?: string;
  /** Its description as it is, for nodes the user made. */
  description?: string;
  inputs: readonly PortDef[];
  outputs: readonly PortDef[];
  settings?: readonly SettingDef[];
  /** Only one in a graph (the outputs). */
  single?: boolean;
  /** It cannot be removed (the surface output). */
  permanent?: boolean;
  /** Not for subgraphs: it belongs to the whole graph's stages. */
  graphOnly?: boolean;
  /** Other words it is searched by, in the catalog at `keywords.` + its label's key without `node.`. */
  keywords?: boolean;
  /** It reads what is drawn behind (the scene's colour or depth): the compiled graph says so. */
  readsScene?: boolean;
  /** Only lit graphs have what it reads (the lights' functions and shadows): an error in unlit ones. */
  litOnly?: boolean;
  /** For a subgraph: the graph it is made of (compiled inline where it is used). */
  subgraph?: ShaderGraph;
  /** It works only per pixel though its category does not say so (a subgraph with scene nodes in it). */
  pixelOnly?: boolean;
  /**
   * The kind as one node has it, when its ports follow its settings (a
   * subgraph's inputs and outputs). Use NodeRegistry.forNode.
   */
  specialize?(node: GraphNode): NodeDef;
  /** Writes the node's GLSL; returns each output's expression by port id. */
  emit(ctx: EmitContext): Record<string, string>;
}
