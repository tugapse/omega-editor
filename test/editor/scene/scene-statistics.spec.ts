import { InstancedMeshRendererBehaviour, MeshRendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';
import { SceneStatistics } from 'src/editor/scene/scene-statistics';

/**
 * @description Tests the SceneStatistics.of utility function and related helpers.
 * This suite verifies that SceneStatistics.of correctly aggregates statistics
 * from a given Scene object, accounting for entity states (active/inactive)
 * and mesh types (instanced/standard). It also tests the SceneStatistics.compact
 * utility for formatting large numerical values.
 */
describe('scene-stats', () => {
  /**
   * @description Tests that SceneStatistics.of returns zero counts when provided with a null scene.
   */
  it('counts nothing without a scene', () => {
    expect(SceneStatistics.of(null).triangles).toBe(0);
  });

  /**
   * @description Tests the core logic of SceneStatistics.of by setting up a mock scene
   * with various entities and meshes, and asserting the calculated statistics.
   * It verifies that inactive entities and meshes are correctly excluded from counts.
   */
  it('counts entities, meshes, triangles and instances, leaving inactive ones out', () => {
    const gl = new Proxy({}, { get: () => () => null }) as unknown as WebGL2RenderingContext;
    const scene = { objects: [] as SceneEntity[] } as unknown as Scene;
    /**
     * @description Helper function to create and register a mesh entity in the scene.
     * @param {string} name - The name of the entity.
     * @param {number} indices - The number of indices for the mesh.
     * @param {boolean} [transient=false] - Whether the entity is transient.
     * @param {boolean} [active=true] - Whether the entity is active.
     * @returns {MeshRendererBehaviour} The created mesh renderer behaviour.
     */
    const mesh = (name: string, indices: number, transient = false, active = true) => {
      const e = SceneEntity.instanciate(name);
      e.transient = transient;
      e.active = active;
      const r = new MeshRendererBehaviour(gl);
      Object.defineProperty(r, 'indexCount', { get: () => indices });
      e.addBehaviour(r);
      scene.objects.push(e);
      return r;
    };
    mesh('Cube', 36);
    mesh('Chunk', 600, true);
    mesh('Hidden', 999, false, false);
    const grass = SceneEntity.instanciate('Grass');
    grass.transient = true;
    const inst = new InstancedMeshRendererBehaviour(gl);
    Object.defineProperty(inst, 'indexCount', { get: () => 30 });
    Object.defineProperty(inst, 'instancesDrawn', { get: () => 100 });
    grass.addBehaviour(inst);
    scene.objects.push(grass);
    const s = SceneStatistics.of(scene);
    expect(s.entities).toBe(2);
    expect(s.allEntities).toBe(4);
    expect(s.meshes).toBe(3);
    expect(s.triangles).toBe(12 + 200 + 1000);
    expect(s.instances).toBe(100);
  });

  /**
   * @description Tests the SceneStatistics.compact function's ability to format large numbers
   * into human-readable strings (e.g., '12.3k', '2.5M').
   */
  it('writes large counts short', () => {
    expect(SceneStatistics.compact(950)).toBe('950');
    expect(SceneStatistics.compact(12345)).toBe('12.3k');
    expect(SceneStatistics.compact(2500000)).toBe('2.5M');
  });
});