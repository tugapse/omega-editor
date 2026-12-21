import { NodeCategory, NodeDef } from './node-definition';
import { INPUT_NODES } from './input-nodes';
import { SCENE_NODES } from './scene-nodes';
import { CONSTANT_NODES } from './constant-nodes';
import { PROPERTY_NODES } from './property-nodes';
import { MATH_NODES } from './math-nodes';
import { VECTOR_NODES } from './vector-nodes';
import { TEXTURE_NODES } from './texture-nodes';
import { EFFECT_NODES } from './effect-nodes';
import { OUTPUT_NODE } from './output-node';

/** The palette's order of categories. */
export const NODE_CATEGORIES: readonly NodeCategory[] = ['input', 'scene', 'property', 'constant', 'math', 'vector', 'texture', 'effect', 'output'];

const ALL: readonly NodeDef[] = [
  ...INPUT_NODES, ...SCENE_NODES, ...PROPERTY_NODES, ...CONSTANT_NODES, ...MATH_NODES, ...VECTOR_NODES, ...TEXTURE_NODES, ...EFFECT_NODES, OUTPUT_NODE,
];
const BY_TYPE = new Map(ALL.map((d) => [d.type, d]));

/** Every kind of node the editor knows. */
export class NodeRegistry {
  static all(): readonly NodeDef[] {
    return ALL;
  }

  /** A kind of node by its type, or undefined for one this editor does not know. */
  static get(type: string): NodeDef | undefined {
    return BY_TYPE.get(type);
  }

  static inCategory(category: NodeCategory): NodeDef[] {
    return ALL.filter((d) => d.category === category);
  }
}
