import { mat4, vec3 } from 'gl-matrix';
import { SceneRaycast } from 'src/editor/assets/explorer/scene-raycast';

/**
 * @description Tests the raycasting and drop point functionality for the asset explorer.
 * This suite verifies geometric intersection calculations against predefined test cases.
 */
describe('drop-raycast', () => {
  const quad = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]];
  const quadIdx = [0, 1, 2, 0, 2, 3];
  const down = vec3.fromValues(0, -1, 0);

  /**
   * @description Tests SceneRaycast.triangle function for various intersection scenarios.
   * Checks hits from both above and below the triangle, and a miss case.
   */
  it('hits a triangle from either side', () => {
    expect(SceneRaycast.triangle(vec3.fromValues(0.2, 5, -0.5), down, quad[0], quad[1], quad[2])).toBeCloseTo(5);
    expect(SceneRaycast.triangle(vec3.fromValues(0.2, -3, -0.5), vec3.fromValues(0, 1, 0), quad[0], quad[1], quad[2])).toBeCloseTo(3);
    expect(SceneRaycast.triangle(vec3.fromValues(5, 5, 5), down, quad[0], quad[1], quad[2])).toBe(Infinity);
  });

  /**
   * @description Tests SceneRaycast.mesh function when the mesh is transformed (moved and scaled).
   * Verifies correct distance calculation after applying a transformation matrix.
   */
  it('measures world distance through a moved, scaled mesh', () => {
    const m = mat4.fromRotationTranslationScale(mat4.create(), [0, 0, 0, 1], [10, 2, 0], [3, 3, 3]);
    expect(SceneRaycast.mesh(quad, quadIdx, m, vec3.fromValues(12, 10, 2), down)).toBeCloseTo(8);
    expect(SceneRaycast.mesh(quad, quadIdx, m, vec3.fromValues(0, 10, 0), down)).toBe(Infinity);
  });

  /**
   * @description Tests the SceneRaycast.dropPoint function's behavior when no objects are present in the scene.
   * Checks for correct ground plane detection and ray direction handling.
   */
  it('falls back to the ground in front, or along the ray', () => {
    const scene = { objects: [] } as any;
    const p = SceneRaycast.dropPoint(scene, vec3.fromValues(0, 4, 0), vec3.normalize(vec3.create(), [0, -1, 1]));
    expect(p.entity).toBeNull();
    expect(p.point[1]).toBeCloseTo(0);
    expect(p.point[2]).toBeCloseTo(4);
    const up = SceneRaycast.dropPoint(scene, vec3.fromValues(0, 4, 0), vec3.fromValues(0, 0, 1));
    expect(Array.from(up.point)).toEqual([0, 4, 5]);
  });
});