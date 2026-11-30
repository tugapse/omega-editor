import { InstancedMeshRendererBehaviour, MeshRendererBehaviour, Scene, SceneEntity } from 'omega-game-engine';
import { compactCount, sceneStats } from './scene-stats';

describe('scene-stats', () => {
  it('counts nothing without a scene', () => {
    expect(sceneStats(null).triangles).toBe(0);
  });

  it('counts entities, meshes, triangles and instances, leaving inactive ones out', () => {
    const gl = new Proxy({}, { get: () => () => null }) as unknown as WebGL2RenderingContext;
    const scene = { objects: [] as SceneEntity[] } as unknown as Scene;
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
    const s = sceneStats(scene);
    expect(s.entities).toBe(2);
    expect(s.allEntities).toBe(4);
    expect(s.meshes).toBe(3);
    expect(s.triangles).toBe(12 + 200 + 1000);
    expect(s.instances).toBe(100);
  });

  it('writes large counts short', () => {
    expect(compactCount(950)).toBe('950');
    expect(compactCount(12345)).toBe('12.3k');
    expect(compactCount(2500000)).toBe('2.5M');
  });
});
