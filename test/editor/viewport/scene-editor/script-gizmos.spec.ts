import { Camera, GizmoHelper, GizmoRenderer, Scene, SceneEntity, ScriptBehaviour } from 'omega-game-engine';
import { ScriptGizmos } from 'src/editor/viewport/scene-editor/script-gizmos';

class Drawer extends ScriptBehaviour {
  fails = false;

  override onDrawGizmos(gizmos: GizmoHelper): void {
    if (this.fails) throw new Error('no');
    gizmos.drawLine([0, 0, 0], [1, 0, 0]);
  }

  override onDrawGizmosSelected(gizmos: GizmoHelper): void {
    gizmos.drawLabel([0, 0, 0], this.parent.name);
  }
}

describe('ScriptGizmos', () => {
  let scene: Scene, tank: SceneEntity, turret: SceneEntity, gizmos: ScriptGizmos;
  const drawn = (selected: SceneEntity | null = null) => {
    const { buffer, labels } = gizmos.collect(scene, selected);
    return [buffer.lines.count, labels.map((l) => l.text).sort().join()];
  };

  beforeEach(() => {
    scene = new Scene();
    tank = new SceneEntity('Tank');
    turret = new SceneEntity('Turret');
    tank.addBehaviour(new Drawer());
    turret.addBehaviour(new Drawer());
    turret.transform.setParent(tank.transform);
    scene.addEntity(tank);
    if (![...scene.objects].includes(turret)) scene.addEntity(turret);
    gizmos = new ScriptGizmos(document.createElement('canvas').getContext('webgl2')!);
  });

  afterEach(() => gizmos.destroy());

  it('draws all the time, and more for what is selected and what is inside it', () => {
    expect(drawn()).toEqual([2, '']);
    expect(drawn(turret)).toEqual([2, 'Turret']);
    expect(drawn(tank)).toEqual([2, 'Tank,Turret']);
  });

  it('draws nothing of what is hidden, inactive, or inside of it', () => {
    tank.show = false;
    expect(drawn(tank)).toEqual([0, '']);
    tank.show = true;
    turret.active = false;
    expect(drawn(tank)).toEqual([1, 'Tank']);
    tank.behaviours[0].active = false;
    expect(drawn(tank)).toEqual([0, '']);
  });

  it('gives each entity what a click selects it by, without what is only drawn for the selection', () => {
    const camera = new Camera();
    // Looking at the line from its side.
    camera.transform.setLocalPosition(0.5, 0, 5);
    camera.transform.lookAt([0.5, 0, 0]);
    camera.transform.updateMatrices();
    spyOnProperty(Camera, 'mainCamera').and.returnValue(camera);
    spyOn(GizmoRenderer.prototype, 'draw');
    gizmos = new ScriptGizmos({ canvas: document.createElement('canvas') } as unknown as WebGL2RenderingContext);
    // Nothing selected: a frame without texts.
    gizmos.draw(scene, null);
    const found = gizmos.pickable();
    expect(found.map(({ entity }) => entity.name).sort()).toEqual(['Tank', 'Turret']);
    // Two triangles for its line.
    expect(found[0].corners.length).toBe(18);
    gizmos.clear();
    expect(gizmos.pickable()).toEqual([]);
  });

  it('tells of one that fails once, and goes on with the others', () => {
    const error = spyOn(console, 'error');
    (turret.getBehaviour(Drawer)!).fails = true;
    expect(drawn(tank)).toEqual([1, 'Tank']);
    expect(drawn(tank)).toEqual([1, 'Tank']);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.calls.mostRecent().args[0]).toContain('Drawer on "Turret" failed in onDrawGizmos');
  });
});
