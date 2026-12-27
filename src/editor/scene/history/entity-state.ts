import { EntityBehaviour, JsonSerializedData, MeshData, RendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';

/** A behaviour as it was. */
export interface BehaviourState {
  uuid: string;
  className: string;
  /** All of it but its mesh, as text. */
  text: string;
  /** What tells two states apart: the text without the ids of what is in it. */
  look: string;
  /** The mesh it had of its own: the object itself, as meshes are replaced and not changed. */
  mesh: MeshData | null;
}

/** An entity as it was, without what is under it nor where it is in the tree. */
export interface EntityState {
  uuid: string;
  /** Its own settings (name, a light's colour...), as text. */
  own: string;
  ownLook: string;
  position: number[];
  rotation: number[];
  scale: number[];
  behaviours: BehaviourState[];
}

/** Reading entities to tell what an edit changed, and to put it back. */
export class EntityStates {
  /** Terrains are large, and have a history of their own. */
  static keepsOwnHistory(behaviour: EntityBehaviour): boolean {
    return behaviour.className.startsWith('Terrain');
  }

  static of(entity: SceneEntity): EntityState {
    const { localPosition, localRotation, localScale } = entity.transform;
    const own = EntityStates.own(entity);
    return {
      uuid: entity.uuid,
      own: JSON.stringify(own), ownLook: EntityStates.lookOf(own),
      position: [...localPosition], rotation: [...localRotation], scale: [...localScale],
      behaviours: entity instanceof Scene ? [] : entity.behaviours.filter((b) => !EntityStates.keepsOwnHistory(b)).map(EntityStates.behaviour),
    };
  }

  static same(a: EntityState, b: EntityState): boolean {
    return a.uuid === b.uuid && a.ownLook === b.ownLook && EntityStates.sameTransform(a, b)
      && a.behaviours.length === b.behaviours.length && a.behaviours.every((one, i) => EntityStates.sameBehaviour(one, b.behaviours[i]));
  }

  static sameTransform(a: EntityState, b: EntityState): boolean {
    return (['position', 'rotation', 'scale'] as const).every((part) => EntityStates.sameNumbers(a[part], b[part]));
  }

  static sameNumbers(a: readonly number[], b: readonly number[]): boolean {
    return a.every((v, i) => v === b[i]);
  }

  static sameBehaviour(a: BehaviourState, b: BehaviourState | undefined): boolean {
    return !!b && a.uuid === b.uuid && a.look === b.look && a.mesh === b.mesh;
  }

  static behaviour(b: EntityBehaviour): BehaviourState {
    const { mesh: _mesh, ...json } = b.toJsonObject() as JsonSerializedData & { mesh?: unknown };
    const mesh = b instanceof RendererBehaviour && b.serializesMesh ? b.mesh?.meshData ?? null : null;
    return { uuid: b.uuid, className: b.className, text: JSON.stringify(json), look: EntityStates.lookOf(json), mesh };
  }

  /** A colour that takes the place of another has an id of its own, and changes nothing. */
  private static lookOf(json: object): string {
    return JSON.stringify(json, (key, value) => (key === 'uuid' ? undefined : value));
  }

  /** Laid out as in the scene, so it can be set back on it. */
  private static ownOfScene(scene: Scene): JsonSerializedData {
    const { clearColor, sceneFog, renderPipeline, physics, spatialIndex } = scene;
    const { ownGravity, gravity, ownSteps, stepsPerSecond, maxStepsPerFrame } = physics;
    return {
      clearColor: clearColor.toJsonObject(),
      sceneFog: sceneFog.toJsonObject(),
      renderPipeline: { settings: renderPipeline.settings.toJsonObject() },
      physics: { ownGravity, gravity: { ...gravity }, ownSteps, stepsPerSecond, maxStepsPerFrame },
      spatialIndex: { mode: spatialIndex.mode, updateInterval: spatialIndex.updateInterval },
    } as unknown as JsonSerializedData;
  }

  /** What an entity saves besides its place and its behaviours; of a scene, what its inspector sets. */
  static own(entity: SceneEntity): JsonSerializedData {
    if (entity instanceof Scene) return EntityStates.ownOfScene(entity);
    // Read without the behaviours: they are read one by one, and a terrain not at all.
    const { behaviours } = entity;
    entity.behaviours = [];
    try {
      // A camera's aspect ratio follows the view it is seen in.
      const { transform: _transform, behaviours: _behaviours, destroyed: _destroyed, aspectRatio: _aspect, ...own } = entity.toJsonObject();
      return own;
    } finally {
      entity.behaviours = behaviours;
    }
  }
}
