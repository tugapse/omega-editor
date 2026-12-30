import { vec3 } from 'gl-matrix';
import { Camera, CameraType, Light, ParticleSystemBehaviour, PostProcessVolume, ReflectionProbe, RendererBehaviour, Scene, SceneEntity, TerrainBehaviour, TextBehaviour, UiCanvas, WaterBehaviour } from 'omega-game-engine';
import { MeshPoints } from '@editor/viewport/gizmos/mesh-points';
import { SceneRaycast } from '@editor/assets/explorer/scene-raycast';
import { ParticleEntities } from './particle-entities';
import { Viewport2D } from '@editor/viewport/camera/viewport-2d';

/** Things go on what the view's centre meets up to this far, or this many times the camera's height. */
const REACH = 30;
const REACH_HEIGHTS = 2;
/** With nothing there, they go this far in front of the camera (m). */
const AIR_DISTANCE = 8;
/** Lights, cameras and what is to be read stand this far above the ground, not in it (m). */
const STAND_HEIGHT = 2;
/** Water covers what the camera looks at by this much (m). */
const WATER_DEPTH = 0.5;

interface Spot {
  point: vec3;
  /** It is on a surface, not in the air. */
  onGround: boolean;
}

/** Puts new entities where the editor camera looks, on top of the terrain when there is one. */
export class FrontPlacement {
  /**
   * Moves an entity in front of the camera, standing on what is there.
   * @param entity The new entity (in the scene already, or not yet).
   * @param scene The scene it goes to.
   * @param camera The editor's camera.
   */
  static place(entity: SceneEntity, scene: Scene, camera: Camera): void {
    const others = scene.objects.filter((e) => !FrontPlacement.isPartOf(e, entity));
    const { point, onGround } = FrontPlacement.spot(others, camera);
    const lift = onGround ? FrontPlacement.lift(entity) : 0;
    entity.transform.setWorldPosition(point[0], point[1] + lift, point[2]);
    if (FrontPlacement.isRead(entity)) {
      const eye = camera.transform.worldPosition;
      entity.transform.setLocalRotation(0, (Math.atan2(eye[0] - point[0], eye[2] - point[2]) * 180) / Math.PI, 0);
    }
    entity.transform.updateMatrices();
  }

  /**
   * Where the camera looks.
   * @param objects What is in the scene.
   * @param camera The editor's camera.
   * @returns The point, and whether something is under it.
   */
  static spot(objects: readonly SceneEntity[], camera: Camera): Spot {
    const eye = camera.transform.worldPosition;
    const forward = vec3.normalize(vec3.create(), camera.transform.forward);
    if (camera.cameraType === CameraType.ORTHOGRAPHIC)
      return { point: Viewport2D.pivot(eye, forward), onGround: false };

    const reach = Math.max(REACH, Math.abs(eye[1]) * REACH_HEIGHTS);
    const hit = SceneRaycast.scene({ objects }, eye, forward);
    if (hit && vec3.distance(eye, hit.point) <= reach) {
      const top = FrontPlacement.terrainTop(objects, hit.point);
      // Something that stands on the terrain (a bridge, a roof) is higher than it.
      if (top !== undefined && top > hit.point[1]) hit.point[1] = top;
      return { point: hit.point, onGround: true };
    }
    const point = vec3.scaleAndAdd(vec3.create(), eye, forward, AIR_DISTANCE);
    const top = FrontPlacement.terrainTop(objects, point);
    if (top !== undefined) {
      point[1] = top;
      return { point, onGround: true };
    }
    const toFloor = forward[1] ? -eye[1] / forward[1] : -1;
    if (toFloor > 0 && toFloor <= reach)
      return { point: vec3.scaleAndAdd(point, eye, forward, toFloor), onGround: true };
    return { point, onGround: false };
  }

  /** The height of the highest terrain at a point, or undefined off every terrain. */
  private static terrainTop(objects: readonly SceneEntity[], point: vec3): number | undefined {
    const tops = objects
      .map((e) => e.getBehaviour(TerrainBehaviour)?.heightAt(point[0], point[2]))
      .filter((h) => h !== undefined);
    return tops.length ? Math.max(...tops) : undefined;
  }

  /** How far above the ground the entity's origin goes, so it stands on it. */
  private static lift(entity: SceneEntity): number {
    if (entity instanceof Camera || entity instanceof Light || entity.getBehaviour(PostProcessVolume)?.isGlobal || FrontPlacement.isRead(entity)) return STAND_HEIGHT;
    if (entity.getBehaviour(WaterBehaviour)) return WATER_DEPTH;
    // The box of a probe or a volume stands on the ground, as the room it is for.
    if (entity.getBehaviour(ReflectionProbe) || entity.getBehaviour(PostProcessVolume)?.isGlobal === false) return entity.transform.localScale[1] / 2;
    const particles = entity.getBehaviour(ParticleSystemBehaviour);
    if (particles) return ParticleEntities.lift(particles);
    const vertices = MeshPoints.of(entity.getBehaviour(RendererBehaviour)?.mesh?.meshData);
    if (!vertices.length) return 0;
    const m = entity.transform.modelMatrix;
    let lowest = Infinity;
    for (const v of vertices) lowest = Math.min(lowest, m[1] * v[0] + m[5] * v[1] + m[9] * v[2]);
    return -lowest;
  }

  /** Text and screens of the world: they face who puts them there. */
  private static isRead(entity: SceneEntity): boolean {
    return !!entity.getBehaviour(TextBehaviour) || !!entity.getBehaviour(UiCanvas);
  }

  private static isPartOf(entity: SceneEntity, root: SceneEntity): boolean {
    for (let e: SceneEntity | null | undefined = entity; e; e = e.transform.parent?.parentEntity)
      if (e === root) return true;
    return false;
  }
}
