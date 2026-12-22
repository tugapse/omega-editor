import { vec3 } from 'gl-matrix';
import { Camera, CameraType, CubePrimitive, Mesh, MeshRendererBehaviour, PointLight, Scene, SceneEntity, TerrainBehaviour } from 'omega-game-engine';
import { FrontPlacement } from 'src/editor/scene/entities/front-placement';

describe('FrontPlacement', () => {
  function camera(position: [number, number, number], target: [number, number, number]): Camera {
    const c = new Camera();
    c.transform.setLocalPosition(...position);
    c.transform.lookAt(vec3.fromValues(...target));
    return c;
  }

  /** A scene with these entities (nothing is drawn). */
  const sceneOf = (...objects: SceneEntity[]) => ({ objects }) as unknown as Scene;

  function cube(scale = 1): SceneEntity {
    const entity = new SceneEntity('Cube');
    const renderer = Object.create(MeshRendererBehaviour.prototype) as MeshRendererBehaviour;
    renderer.mesh = new Mesh();
    renderer.mesh.meshData = new CubePrimitive();
    entity.behaviours.push(renderer);
    entity.transform.setLocalScale(scale, scale, scale);
    return entity;
  }

  const placed = (entity: SceneEntity, scene: Scene, c: Camera) => {
    FrontPlacement.place(entity, scene, c);
    return [...entity.transform.worldPosition];
  };
  const lowest = (entity: SceneEntity) => {
    const m = entity.transform.modelMatrix;
    const { vertices } = entity.getBehaviour(MeshRendererBehaviour)!.mesh!.meshData;
    return Math.min(...vertices.map((v) => m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]));
  };

  it('goes a few metres ahead in an empty scene', () => {
    const [x, y, z] = placed(new SceneEntity('Empty'), sceneOf(), camera([100, 40, 0], [100, 40, -10]));
    expect(x).toBeCloseTo(100, 3);
    expect(y).toBeCloseTo(40, 3);
    expect(z).toBeCloseTo(-8, 3);
  });

  it('stands on the floor the camera looks down at', () => {
    const entity = cube(3);
    const [x, , z] = placed(entity, sceneOf(), camera([0, 10, 10], [0, 0, 0]));
    expect(x).toBeCloseTo(0, 2);
    expect(z).toBeCloseTo(0, 2);
    expect(lowest(entity)).toBeCloseTo(0, 3);
  });

  it('stands on what is in front, and not on itself', () => {
    const block = cube(4);
    const entity = cube();
    const scene = sceneOf(block, entity);
    placed(entity, scene, camera([0, 12, 0.01], [0, 0, 0]));
    const top = -lowest(block);
    expect(lowest(entity)).toBeCloseTo(top, 2);
  });

  it('goes on top of the terrain, even when the camera looks at the sky', () => {
    const terrain = new SceneEntity('Terrain');
    const ground = (x: number, z: number) => 7 + 0.1 * x - 0.05 * z;
    const behaviour = Object.create(TerrainBehaviour.prototype) as TerrainBehaviour;
    behaviour.heightAt = ground;
    behaviour.raycast = (o, d) => {
      const t = (ground(o[0], o[2]) - o[1]) / (d[1] - 0.1 * d[0] + 0.05 * d[2]);
      return t > 0 ? vec3.scaleAndAdd(vec3.create(), o, d, t) : undefined;
    };
    terrain.behaviours.push(behaviour);
    for (const target of [[0, 7, -10], [0, 60, -10]] as [number, number, number][]) {
      const entity = cube();
      const [x, , z] = placed(entity, sceneOf(terrain), camera([0, 20, 0], target));
      expect(z).toBeLessThan(-0.5);
      expect(lowest(entity)).toBeCloseTo(ground(x, z), 2);
    }
  });

  it('keeps a light above the ground', () => {
    expect(placed(new PointLight('Lamp'), sceneOf(), camera([0, 10, 10], [0, 0, 0]))[1]).toBeCloseTo(2, 3);
  });

  it('goes on the plane of the 2D view', () => {
    const c = camera([5, 6, 100], [5, 6, 0]);
    c.cameraType = CameraType.ORTHOGRAPHIC;
    const at = placed(cube(), sceneOf(), c);
    expect(at.map((v) => Math.round(v * 100) / 100 + 0)).toEqual([5, 6, 0]);
  });
});
