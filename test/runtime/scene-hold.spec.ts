import { PhysicsWorld, Scene } from 'omega-game-engine';
import { SceneHold } from 'src/runtime/scene-hold';

describe('SceneHold', () => {
  afterEach(() => (PhysicsWorld.main = null));

  const running = () => ({ isRunning: true }) as Scene;
  const world = () => ({ paused: false }) as PhysicsWorld;

  it('stops the scene and keeps its world away from the next one', () => {
    const scene = running();
    const physics = (PhysicsWorld.main = world());
    new SceneHold().freeze(scene);
    expect(scene.isRunning).toBeFalse();
    expect(physics.paused).toBeTrue();
    expect(PhysicsWorld.main).toBeNull();
  });

  it('a replaced request, then one that fails: the first scene goes on with its own world', () => {
    const scene = running();
    const physics = (PhysicsWorld.main = world());
    const hold = new SceneHold();
    hold.freeze(scene);
    PhysicsWorld.main = world();
    hold.freeze(scene);
    hold.thaw();
    expect(scene.isRunning).toBeTrue();
    expect(physics.paused).toBeFalse();
    expect(PhysicsWorld.main).toBe(physics);
  });

  it('once released there is nothing to go back to', () => {
    const scene = running();
    const hold = new SceneHold();
    hold.freeze(scene);
    hold.release();
    hold.thaw();
    expect(scene.isRunning).toBeFalse();
  });
});

describe('SceneHold behind a loading screen', () => {
  afterEach(() => (PhysicsWorld.main = null));

  it('leaves the scene running and frees the place of its world', () => {
    const scene = { isRunning: true } as Scene, world = { paused: false } as PhysicsWorld, hold = new SceneHold();
    PhysicsWorld.main = world;
    hold.stepAside();
    hold.thaw();
    expect([scene.isRunning, world.paused]).toEqual([true, false]);
    expect(PhysicsWorld.main).toBeNull();
  });
});
