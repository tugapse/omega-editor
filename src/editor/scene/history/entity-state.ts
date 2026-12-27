import { BuiltinTextures, EntityBehaviour, JsonSerializedData, MeshData, RendererBehaviour, Scene, SceneEntity, TerrainBehaviour } from 'omega-game-engine';
import { TerrainGround, TerrainStates } from '@editor/terrain/history/terrain-state';

const { white, normal, black } = BuiltinTextures;
/** What a lit material gives itself the first time it is drawn, where it has no texture. */
const GIVEN: Record<string, string> = { mainTex: white, normalTex: normal, specularTex: white, roughnessTex: white, aoTex: white, emissiveTex: black };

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
  /** Of a terrain: the ground it stands on. */
  ground: TerrainGround | null;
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
  static of(entity: SceneEntity): EntityState {
    const { localPosition, localRotation, localScale } = entity.transform;
    const own = EntityStates.own(entity);
    return {
      uuid: entity.uuid,
      own: JSON.stringify(own), ownLook: EntityStates.lookOf(own),
      position: [...localPosition], rotation: [...localRotation], scale: [...localScale],
      behaviours: entity instanceof Scene ? [] : entity.behaviours.map(EntityStates.behaviour),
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
    return !!b && a.uuid === b.uuid && a.look === b.look && a.mesh === b.mesh && TerrainStates.sameGround(a.ground, b.ground);
  }

  static behaviour(b: EntityBehaviour): BehaviourState {
    if (b instanceof TerrainBehaviour) {
      const text = JSON.stringify(TerrainStates.settings(b));
      return { uuid: b.uuid, className: b.className, text, look: text, mesh: null, ground: TerrainStates.ground(b) };
    }
    const { mesh: _mesh, ...json } = b.toJsonObject() as JsonSerializedData & { mesh?: unknown };
    const mesh = b instanceof RendererBehaviour && b.serializesMesh ? b.mesh?.meshData ?? null : null;
    return { uuid: b.uuid, className: b.className, text: JSON.stringify(json, EntityStates.withoutGiven), look: EntityStates.lookOf(json), mesh, ground: null };
  }

  /** Without the textures a material gave itself: a new object would seem to change by being drawn. */
  private static withoutGiven(this: void, key: string, value: unknown): unknown {
    return key in GIVEN && (value as { url?: string } | null)?.url === GIVEN[key] ? undefined : value;
  }

  /** A colour that takes the place of another has an id of its own, and changes nothing. */
  private static lookOf(json: object): string {
    return JSON.stringify(json, (key, value) => (key === 'uuid' ? undefined : EntityStates.withoutGiven(key, value)));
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
    // Read without the behaviours: they are read one by one, and a terrain without its ground.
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
