import { EntityBehaviour, SceneEntity, ENTITY_COMPONENT, TRANSFORM_COMPONENT, TrackBinding, getInspectorSpec } from 'omega-game-engine';

/** A property that can have keys, on one entity. */
export interface AnimatableField {
  component: string;
  property: string;
}

/** Drawing and bookkeeping: changing them over time makes no sense, or fights the editor. */
const NOT_ANIMATED = new Set([
  'renderLayer', 'drawPrimitiveType', 'cullFace', 'depthMode', 'faceWinding', 'blendMode', 'statsGroup', 'entityType',
  'playInEditor', 'updateInEditor', 'transient', 'destroyed', 'isMain', 'cameraType', 'show', 'columns', 'rows',
  'space', 'type', 'seed', 'maxParticles',
]);
/** Behaviours whose own work is moving things or holds a world of data. */
const LEFT_OUT = new Set(['Animator', 'SpriteAnimatorBehaviour']);
const DEPTH = 2;

/** The properties of entities that can be animated. */
export class AnimatableFields {
  /** All of an entity: its place, its own fields and those of its behaviours. */
  static of(entity: SceneEntity): AnimatableField[] {
    const fields = ['position', 'rotation', 'scale'].map((property) => ({ component: TRANSFORM_COMPONENT, property }));
    const own = AnimatableFields.within(entity, Object.keys(entity)).map((property) => ({ component: ENTITY_COMPONENT, property }));
    const seen = new Set<string>();
    const behaviours = entity.behaviours.filter((b) => !LEFT_OUT.has(b.className) && !seen.has(b.className) && seen.add(b.className));
    return [...fields, ...own, ...behaviours.flatMap((b) => AnimatableFields.ofBehaviour(b))];
  }

  private static ofBehaviour(behaviour: EntityBehaviour): AnimatableField[] {
    const hidden = getInspectorSpec(behaviour).fields;
    const saved = (behaviour as { savedFields?: readonly string[] }).savedFields;
    const names = (saved ? ['active', ...saved] : Object.keys(behaviour)).filter((name) => !hidden[name]?.hidden && !hidden[name]?.enum);
    const properties = AnimatableFields.within(behaviour, names);
    const material = (behaviour as { shader?: { material?: object } }).shader?.material;
    if (material) properties.push(...AnimatableFields.within(material, Object.keys(material)).map((p) => `shader.material.${p}`));
    return properties.map((property) => ({ component: behaviour.className, property }));
  }

  /** The names in an object that hold numbers, switches, vectors or colours, also inside its plain objects. */
  private static within(holder: object, names: readonly string[], depth = DEPTH): string[] {
    const ignored: readonly string[] = (holder as { _serializationIgnoreKeys?: string[] })._serializationIgnoreKeys ?? [];
    return names.flatMap((name) => {
      if (name.startsWith('_') || NOT_ANIMATED.has(name) || ignored.includes(name)) return [];
      const value = (holder as Record<string, unknown>)[name];
      if (TrackBinding.valueOf(value) !== undefined) return typeof value === 'string' ? [] : [name];
      const plain = !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
      // A number that may be a curve (particles): the number itself.
      if (plain && 'mode' in (value as object) && 'curve' in (value as object)) return [`${name}.value`];
      return plain && depth > 1 ? AnimatableFields.within(value, Object.keys(value), depth - 1).map((inner) => `${name}.${inner}`) : [];
    });
  }
}
