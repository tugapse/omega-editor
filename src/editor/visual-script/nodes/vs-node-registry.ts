import { VisualScriptGraph, VsNode } from '../model/vs-types';
import { ANIMATION_NODES } from './animation-nodes';
import { AUDIO_NODES } from './audio-nodes';
import { BEHAVIOUR_NODES } from './behaviour-nodes';
import { DEBUG_NODES } from './debug-nodes';
import { ENTITY_NODES } from './entity-nodes';
import { EVENT_NODES } from './event-nodes';
import { FLOW_NODES } from './flow-nodes';
import { INPUT_NODES } from './input-nodes';
import { LIST_NODES } from './list-nodes';
import { LOGIC_NODES } from './logic-nodes';
import { MATH_NODES } from './math-nodes';
import { MATERIAL_NODES } from './material-nodes';
import { PARTICLE_NODES } from './particle-nodes';
import { PHYSICS_NODES } from './physics-nodes';
import { SCENE_NODES } from './scene-nodes';
import { STRING_NODES } from './string-nodes';
import { TRANSFORM_NODES } from './transform-nodes';
import { UI_NODES } from './ui-nodes';
import { VARIABLE_NODES } from './variable-nodes';
import { VsNodeCategory, VsNodeDef } from './vs-node-definition';
import { VECTOR_NODES } from './vector-nodes';

/** Palette ordering of Visual Scripting categories. */
export const VS_NODE_CATEGORIES: readonly VsNodeCategory[] = [
  'event', 'flow', 'variable', 'math', 'logic', 'vector', 'string', 'list',
  'transform', 'entity', 'scene', 'behaviour', 'physics', 'audio', 'particles', 'animation', 'ui', 'material',
  'input', 'debug',
];

const ALL: readonly VsNodeDef[] = [
  ...EVENT_NODES,
  ...FLOW_NODES,
  ...VARIABLE_NODES,
  ...MATH_NODES,
  ...LOGIC_NODES,
  ...VECTOR_NODES,
  ...STRING_NODES,
  ...LIST_NODES,
  ...TRANSFORM_NODES,
  ...ENTITY_NODES,
  ...SCENE_NODES,
  ...BEHAVIOUR_NODES,
  ...PHYSICS_NODES,
  ...AUDIO_NODES,
  ...PARTICLE_NODES,
  ...ANIMATION_NODES,
  ...UI_NODES,
  ...MATERIAL_NODES,
  ...INPUT_NODES,
  ...DEBUG_NODES,
];

const BY_TYPE = new Map(ALL.map((d) => [d.type, d]));

/** Registry of every built-in Visual Script node kind. */
export class VsNodeRegistry {
  static all(): readonly VsNodeDef[] {
    return ALL;
  }

  static get(type: string): VsNodeDef | undefined {
    return BY_TYPE.get(type);
  }

  static forNode(node: VsNode, graph: VisualScriptGraph): VsNodeDef | undefined {
    const def = BY_TYPE.get(node.type);
    return def?.specialize ? def.specialize(node, graph) : def;
  }

  static inCategory(category: VsNodeCategory): VsNodeDef[] {
    return ALL.filter((d) => d.category === category);
  }
}
