import { PREVIEW_NODES } from './preview-node';
import { signal } from '@angular/core';
import { NodeCategory, NodeDef } from './node-definition';
import { INPUT_NODES } from './input-nodes';
import { SCENE_NODES } from './scene-nodes';
import { LIGHTING_NODES } from './lighting-nodes';
import { CONSTANT_NODES } from './constant-nodes';
import { PROPERTY_NODES } from './property-nodes';
import { MATH_NODES } from './math-nodes';
import { VECTOR_NODES } from './vector-nodes';
import { TEXTURE_NODES } from './texture-nodes';
import { EFFECT_NODES } from './effect-nodes';
import { NOISE_NODES } from './noise-nodes';
import { OUTPUT_NODE } from './output-node';
import { SUBGRAPH_NODES } from './subgraph-nodes';
import { LOGIC_NODES } from './logic-nodes';
import { SPACE_NODES } from './space-nodes';
import { CUBEMAP_NODES } from './cubemap-nodes';
import { UV_NODES } from './uv-nodes';
import { COLOR_NODES } from './color-nodes';
import { SHAPE_NODES } from './shape-nodes';
import { NORMAL_NODES } from './normal-nodes';
import { NOISE_3D_NODES } from './noise-3d-nodes';
import { VERTEX_NODES } from './vertex-nodes';
import { REROUTE_NODES } from './reroute-node';
import { GraphNode } from '../model/graph-types';

/** The palette's order of categories. */
export const NODE_CATEGORIES: readonly NodeCategory[] = ['input', 'subgraph', 'scene', 'lighting', 'property', 'constant', 'math', 'logic', 'vector', 'uv', 'texture', 'color', 'shape', 'effect', 'utility', 'user', 'output'];

const ALL: readonly NodeDef[] = [
  ...INPUT_NODES, ...SCENE_NODES, ...LIGHTING_NODES, ...PROPERTY_NODES, ...CONSTANT_NODES, ...MATH_NODES, ...LOGIC_NODES, ...VECTOR_NODES, ...SPACE_NODES, ...UV_NODES,
  ...TEXTURE_NODES, ...CUBEMAP_NODES, ...NORMAL_NODES, ...COLOR_NODES, ...SHAPE_NODES, ...EFFECT_NODES, ...NOISE_NODES, ...NOISE_3D_NODES, ...SUBGRAPH_NODES, ...PREVIEW_NODES, ...REROUTE_NODES, ...VERTEX_NODES, OUTPUT_NODE,
];
const BY_TYPE = new Map(ALL.map((d) => [d.type, d]));

/** The project's own nodes (.shadernode files), by type; a signal so graphs compile again when they change. */
const USER = signal<ReadonlyMap<string, NodeDef>>(new Map());

/** Every kind of node the editor knows: the built-in ones and the project's. */
export class NodeRegistry {
  static all(): readonly NodeDef[] {
    const user = USER();
    return user.size ? [...ALL, ...[...user.values()].sort((a, b) => (a.label ?? '').localeCompare(b.label ?? ''))] : ALL;
  }

  /** A kind of node by its type, or undefined for one this editor does not know. */
  static get(type: string): NodeDef | undefined {
    return BY_TYPE.get(type) ?? USER().get(type);
  }

  /** A node's kind as that node has it (its ports may follow its settings), or undefined for one this editor does not know. */
  static forNode(node: GraphNode): NodeDef | undefined {
    const def = NodeRegistry.get(node.type);
    return def?.specialize ? def.specialize(node) : def;
  }

  static inCategory(category: NodeCategory): NodeDef[] {
    return NodeRegistry.all().filter((d) => d.category === category);
  }

  /** Replaces the project's own nodes. */
  static setUserNodes(defs: readonly NodeDef[]): void {
    USER.set(new Map(defs.map((d) => [d.type, d])));
  }

  /** Adds or replaces one of the project's own nodes. */
  static putUserNode(def: NodeDef): void {
    USER.update((map) => new Map(map).set(def.type, def));
  }

  /** Forgets one of the project's own nodes. */
  static removeUserNode(type: string): void {
    USER.update((map) => {
      const next = new Map(map);
      next.delete(type);
      return next;
    });
  }
}
