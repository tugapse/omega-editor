import { mat4, vec3 } from 'gl-matrix';
import { ParticleSystemBehaviour, RendererBehaviour, Scene, SceneEntity, SkyboxRenderer, TerrainBehaviour } from 'omega-game-engine';
import { WorldPanel } from '@editor/viewport/world-panel';

/**
 * @interface DropPoint
 * @description Where a dropped asset lands: on what the ray met, or in front of the camera.
 */
export interface DropPoint {
  /** @type {vec3} The world coordinates where the drop occurred. */
  point: vec3;
  /** @type {SceneEntity | null} The entity the ray met (null: nothing, the asset goes in front of the camera). */
  entity: SceneEntity | null;
}

/** Without a hit, the asset sits on the ground (y = 0) when it is this close, else this far along the ray. */
const GROUND_MAX = 50;
const AIR_DISTANCE = 5;

/** Finds where a ray meets the scene, to drop things there. */
export class SceneRaycast {
  /**
   * Where an asset dropped on the viewport goes: the first surface the ray
   * (world origin, unit direction) meets among the scene's meshes and
   * terrains; otherwise the ground in front of the camera, or a few metres
   * along the ray when the ground is far or behind.
   *
   * @param {Scene} scene The scene containing all objects to check against.
   * @param {vec3} origin The starting point of the ray in world space.
   * @param {vec3} direction The direction vector of the ray in world space.
   * @returns {DropPoint} The calculated drop point.
   */
  static dropPoint(scene: Scene, origin: vec3, direction: vec3): DropPoint {
    const hit = SceneRaycast.scene(scene, origin, direction);
    if (hit) return hit;
    if (direction[1] < -1e-4) {
      const t = -origin[1] / direction[1];
      if (t > 0 && t <= GROUND_MAX) return { point: vec3.scaleAndAdd(vec3.create(), origin, direction, t), entity: null };
    }
    return { point: vec3.scaleAndAdd(vec3.create(), origin, direction, AIR_DISTANCE), entity: null };
  }

  /**
   * The nearest mesh or terrain surface on the ray, or null.
   *
   * @param {Scene} scene The scene to perform the raycast against.
   * @param {vec3} origin The ray origin in world space.
   * @param {vec3} direction The ray direction in world space.
   * @returns {DropPoint | null} The DropPoint if a hit occurs, otherwise null.
   */
  static scene(scene: { readonly objects: readonly SceneEntity[] }, origin: vec3, direction: vec3): DropPoint | null {
    let best: DropPoint | null = null;
    let bestT = Infinity;
    for (const entity of scene.objects) {
      const terrain = entity.getBehaviour(TerrainBehaviour);
      if (terrain) {
        const p = terrain.raycast(origin, direction, 5000);
        const t = p ? vec3.distance(origin, p) : Infinity;
        if (p && t < bestT) {
          bestT = t;
          best = { point: vec3.clone(p), entity };
        }
        continue;
      }
      // A terrain's chunks are its own (met through the terrain above).
      if (entity.transient) continue;
      const renderer = entity.getBehaviour(RendererBehaviour);
      const panel = renderer ? null : WorldPanel.corners(entity);
      const mesh = panel ? { vertices: panel, indices: WorldPanel.INDICES } : renderer?.mesh?.meshData;
      // The sky is a box around everything, and a particle's mesh is not where its system is: never what you point at.
      if (renderer instanceof SkyboxRenderer || renderer instanceof ParticleSystemBehaviour || !mesh?.vertices?.length) continue;
      const t = SceneRaycast.mesh(mesh.vertices, mesh.indices, entity.transform.modelMatrix, origin, direction, bestT);
      if (t < bestT) {
        bestT = t;
        best = { point: vec3.scaleAndAdd(vec3.create(), origin, direction, t), entity };
      }
    }
    return best;
  }

  /**
   * The world distance along the ray to the nearest triangle of a mesh drawn
   * with `model`, or Infinity (also when no nearer than `maxT`). The ray is
   * taken into the mesh's space, so scaled meshes need no vertex transforms.
   *
   * @param {ArrayLike<number>[]} vertices The vertex data of the mesh.
   * @param {ArrayLike<number> | undefined} indices The index data of the mesh.
   * @param {mat4} model The model matrix transforming mesh space to world space.
   * @param {vec3} origin The ray origin in world space.
   * @param {vec3} direction The ray direction in world space.
   * @param {number} [maxT=Infinity] The maximum distance to check against.
   * @returns {number} The distance along the ray to the nearest hit, or Infinity.
   */
  static mesh(
    vertices: ArrayLike<number>[],
    indices: ArrayLike<number> | undefined,
    model: mat4,
    origin: vec3,
    direction: vec3,
    maxT = Infinity,
  ): number {
    const inv = mat4.invert(mat4.create(), model);
    if (!inv) return Infinity;
    const o = vec3.transformMat4(vec3.create(), origin, inv);
    const far = vec3.transformMat4(vec3.create(), vec3.add(vec3.create(), origin, direction), inv);
    // Not normalised: t along it is the world distance (direction is a unit vector).
    const d = vec3.subtract(vec3.create(), far, o);

    if (!SceneRaycast.hitsBounds(vertices, o, d, maxT)) return Infinity;

    let nearest = maxT;
    const count = indices?.length ? indices.length : vertices.length;
    for (let i = 0; i + 2 < count; i += 3) {
      const a = vertices[indices?.length ? indices[i] : i];
      const b = vertices[indices?.length ? indices[i + 1] : i + 1];
      const c = vertices[indices?.length ? indices[i + 2] : i + 2];
      if (!a || !b || !c) continue;
      const t = SceneRaycast.triangle(o, d, a, b, c);
      if (t < nearest) nearest = t;
    }
    return nearest < maxT ? nearest : Infinity;
  }

  /**
   * Möller–Trumbore, both faces: t along `d` from `o`, or Infinity.
   *
   * @param {vec3} o The ray origin in mesh space.
   * @param {vec3} d The ray direction in mesh space.
   * @param {ArrayLike<number>} a The first vertex of the triangle.
   * @param {ArrayLike<number>} b The second vertex of the triangle.
   * @param {ArrayLike<number>} c The third vertex of the triangle.
   * @returns {number} The distance t along the ray to the intersection, or Infinity.
   */
  static triangle(o: vec3, d: vec3, a: ArrayLike<number>, b: ArrayLike<number>, c: ArrayLike<number>): number {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-12) return Infinity;
    const inv = 1 / det;
    const tx = o[0] - a[0], ty = o[1] - a[1], tz = o[2] - a[2];
    const u = (tx * px + ty * py + tz * pz) * inv;
    if (u < 0 || u > 1) return Infinity;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
    const v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
    if (v < 0 || u + v > 1) return Infinity;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    return t > 1e-6 ? t : Infinity;
  }

  /**
   * Whether the (mesh-space) ray meets the mesh's bounding sphere before `maxT`.
   *
   * @param {ArrayLike<number>[]} vertices The mesh vertices.
   * @param {vec3} o The ray origin in mesh space.
   * @param {vec3} d The ray direction in mesh space.
   * @param {number} maxT The maximum distance to check against.
   * @returns {boolean} True if the ray intersects the bounding sphere within maxT.
   */
  private static hitsBounds(vertices: ArrayLike<number>[], o: vec3, d: vec3, maxT: number): boolean {
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (const v of vertices) {
      for (let k = 0; k < 3; k++) {
        if (v[k] < min[k]) min[k] = v[k];
        if (v[k] > max[k]) max[k] = v[k];
      }
    }
    const center = vec3.fromValues((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    const radius = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2;
    const dd = vec3.dot(d, d);
    if (dd === 0) return false;
    const oc = vec3.subtract(vec3.create(), o, center);
    const t = Math.max(0, -vec3.dot(oc, d) / dd);
    if (t > maxT + radius / Math.sqrt(dd)) return false;
    const closest = vec3.scaleAndAdd(vec3.create(), oc, d, t);
    return vec3.length(closest) <= radius + 1e-6;
  }
}

