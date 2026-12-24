import { ColliderBehaviour, PhysicsWorld, RigidBodyBehaviour, Scene, SceneEntity } from 'omega-game-engine';
import { ProjectDimension, ProjectSettingsData } from 'src/runtime/project-settings';
import { ScenePhysics } from 'src/runtime/scene-physics';

describe('ScenePhysics', () => {
  afterEach(() => {
    PhysicsWorld.main = null;
    ProjectSettingsData.apply(ProjectSettingsData.defaults());
  });

  /** How far a body falls in half a second. */
  const fall = async (dimension: ProjectDimension, gravityY: number) => {
    PhysicsWorld.main = null;
    const settings = ProjectSettingsData.defaults(dimension);
    settings.physics = { gravity: [0, gravityY, 0], stepsPerSecond: 100, maxStepsPerFrame: 20 };
    ProjectSettingsData.apply(settings);
    const scene = new Scene();
    const entity = SceneEntity.instanciate('Ball');
    const body = new RigidBodyBehaviour();
    const collider = new ColliderBehaviour();
    entity.addBehaviour(body);
    entity.addBehaviour(collider);
    scene.addEntity(entity);
    const world = (await ScenePhysics.start(scene))!;
    body.initialize();
    collider.initialize();
    for (let i = 0; i < 5; i++) world.step(0.1);
    entity.transform.updateMatrices();
    return entity.transform.worldPosition[1];
  };

  for (const dimension of ['2d', '3d'] as const)
    it(`${dimension} bodies fall with the project's gravity`, async () => {
      expect(await fall(dimension, 0)).toBeCloseTo(0, 5);
      expect(await fall(dimension, -4)).toBeCloseTo(-0.5, 1);
    });
});
