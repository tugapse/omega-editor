import { mat4, vec3 } from 'gl-matrix';
import { SceneEntity, TextBehaviour, UiCanvas, UiFactory } from 'omega-game-engine';
import { SceneRaycast } from 'src/editor/assets/explorer/scene-raycast';
import { WorldPanel } from 'src/editor/viewport/world-panel';

describe('WorldPanel', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;
  const sign = () => {
    const entity = UiFactory.canvas(gl, 'Sign', 'world');
    Object.assign(entity.getBehaviour(UiCanvas)!, { worldSize: { x: 400, y: 200 }, unitsPerMetre: 200 });
    return entity;
  };

  it('is the rectangle a text takes', () => {
    const entity = SceneEntity.instanciate('Text'), text = new TextBehaviour(gl);
    text.text = 'Omega';
    entity.addBehaviour(text);
    text.beforeRender();
    const [left, bottom, right, top] = text.box, corners = WorldPanel.corners(entity)!;
    expect(right).toBeGreaterThan(left);
    expect([...corners[0]]).toEqual([...vec3.fromValues(left, bottom, 0)]);
    expect([...corners[2]]).toEqual([...vec3.fromValues(right, top, 0)]);
  });

  it('is none for the interface of the screen, and for what has no text nor canvas', () => {
    expect(WorldPanel.corners(UiFactory.canvas(gl))).toBeNull();
    expect(WorldPanel.corners(SceneEntity.instanciate('Empty'))).toBeNull();
  });

  it('is met by what is dropped over it', () => {
    const entity = sign(), scene = { objects: [entity] };
    expect(mat4.exactEquals(entity.transform.modelMatrix, mat4.create())).toBeTrue();
    expect(SceneRaycast.scene(scene, vec3.fromValues(0.9, 0.4, 5), vec3.fromValues(0, 0, -1))?.entity).toBe(entity);
    expect(SceneRaycast.scene(scene, vec3.fromValues(1.1, 0.4, 5), vec3.fromValues(0, 0, -1))).toBeNull();
  });
});
