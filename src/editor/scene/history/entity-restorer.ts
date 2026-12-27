import { EntityBehaviour, EntityRefs, JsonSerializedData, ObjectInstanciator, RendererBehaviour, Scene, SceneEntity, SkyboxRenderer, SunBehaviour, TerrainBehaviour } from 'omega-game-engine';
import { TerrainStates } from '@editor/terrain/history/terrain-state';
import { BehaviourState, EntityState, EntityStates } from './entity-state';
import { LivePatch } from './live-patch';

/** Behaviours that work out what they show when they are told to, and not when a value changes. */
const MADE_ONCE = new Set(['TilemapBehaviour', 'SpriteShapeBehaviour']);

/** Puts entities back as they were: what can be set is set, and a behaviour that cannot is made anew. */
export class EntityRestorer {
  constructor(private readonly _gl: WebGL2RenderingContext, private readonly _scene: Scene) {}

  /** @returns Whether an inspector that shows the entity has to read it again. */
  restore(entity: SceneEntity, state: EntityState): boolean {
    const { transform } = entity, now = EntityStates.of(entity);
    if (!EntityStates.sameTransform(now, state)) {
      transform.setLocalPosition(state.position[0], state.position[1], state.position[2]);
      transform.setLocalRotation(state.rotation[0], state.rotation[1], state.rotation[2]);
      transform.setLocalScale(state.scale[0], state.scale[1], state.scale[2]);
      transform.updateMatrices();
    }
    let anew = false;
    if (now.ownLook !== state.ownLook) {
      anew = true;
      this.restoreOwn(entity, JSON.parse(now.own), JSON.parse(state.own));
    }
    if (this.restoreBehaviours(entity, now, state)) anew = true;
    if (entity.getBehaviour(SunBehaviour) || entity.getBehaviour(SkyboxRenderer))
      for (const e of this._scene.objects) e.getBehaviour(SunBehaviour)?.update(0);
    return anew;
  }

  private restoreOwn(entity: SceneEntity, from: Record<string, any>, to: Record<string, any>): void {
    if (LivePatch.apply(entity, from, to)) return;
    // Reading a scene would load all of it again.
    if (entity instanceof Scene) throw new Error('[scene history] A setting of the scene cannot be set back.');
    entity.fromJson(to);
  }

  private restoreBehaviours(entity: SceneEntity, now: EntityState, state: EntityState): boolean {
    let anew = false;
    const live = (uuid: string) => entity.behaviours.find((b) => b.uuid === uuid);
    for (const extra of now.behaviours.filter((b) => !state.behaviours.some((s) => s.uuid === b.uuid))) {
      entity.removeBehaviour(live(extra.uuid)!);
      anew = true;
    }
    state.behaviours.forEach((wanted, place) => {
      const was = now.behaviours.find((b) => b.uuid === wanted.uuid), behaviour = live(wanted.uuid);
      if (EntityStates.sameBehaviour(wanted, was)) return;
      if (behaviour && was && this.patch(behaviour, was, wanted)) return;
      const at = behaviour ? entity.behaviours.indexOf(behaviour) : Math.min(place, entity.behaviours.length);
      const made = this.make(wanted);
      if (behaviour) entity.removeBehaviour(behaviour);
      entity.addBehaviour(made);
      entity.behaviours.splice(entity.behaviours.indexOf(made), 1);
      entity.behaviours.splice(at, 0, made);
      anew = true;
    });
    return anew;
  }

  private patch(behaviour: EntityBehaviour, was: BehaviourState, wanted: BehaviourState): boolean {
    if (behaviour instanceof TerrainBehaviour && wanted.ground) {
      TerrainStates.restore(behaviour, JSON.parse(wanted.text), wanted.ground);
      return true;
    }
    if (was.mesh !== wanted.mesh || MADE_ONCE.has(wanted.className)) return false;
    return LivePatch.apply(behaviour, JSON.parse(was.text), JSON.parse(wanted.text)) && EntityStates.behaviour(behaviour).look === wanted.look;
  }

  private make(state: BehaviourState): EntityBehaviour {
    const made = ObjectInstanciator.instanciateObjectFromJsonData<EntityBehaviour>(state.className, [this._gl]);
    if (!made) throw new Error(`[scene history] There is no ${state.className} any more.`);
    made.fromJson(state.ground ? { uuid: state.uuid } as JsonSerializedData : JSON.parse(state.text));
    if (made instanceof TerrainBehaviour && state.ground) TerrainStates.restore(made, JSON.parse(state.text), state.ground);
    if (state.mesh && made instanceof RendererBehaviour && made.mesh) made.mesh.meshData = state.mesh;
    EntityRefs.resolve([made], (id) => this._scene.getEntitieByUuid(id) ?? undefined);
    return made;
  }
}
