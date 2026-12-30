import { SceneEntity, UiCanvas, UiFactory } from 'omega-game-engine';
import { GizmoTarget } from 'src/editor/viewport/gizmos/gizmo-target';

describe('GizmoTarget', () => {
  const gl = document.createElement('canvas').getContext('webgl2')!;

  it('leaves the interface of the screen to the UI view', () => {
    expect(GizmoTarget.isInWorld(UiFactory.canvas(gl))).toBeFalse();
    expect(GizmoTarget.isInWorld(UiFactory.element('button', 'B')[0])).toBeFalse();
    expect(GizmoTarget.isInWorld(UiFactory.canvas(gl, 'Sign', 'world'))).toBeTrue();
    expect(GizmoTarget.isInWorld(SceneEntity.instanciate('Empty'))).toBeTrue();
  });

  it('goes round a canvas of the world', () => {
    const sign = UiFactory.canvas(gl, 'Sign', 'world'), canvas = sign.getBehaviour(UiCanvas)!;
    Object.assign(canvas, { worldSize: { x: 400, y: 200 }, unitsPerMetre: 200 });
    expect(GizmoTarget.vertices(sign).map((v) => [...v])).toEqual([[-1, -0.5, 0], [1, -0.5, 0], [1, 0.5, 0], [-1, 0.5, 0]]);
  });
});
