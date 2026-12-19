import { vec3 } from 'gl-matrix';
import { CubePrimitive, RendererBehaviour, SceneEntity, UiCanvas, UiRect } from 'omega-game-engine';

/** What the Scene view's gizmos go by. */
export class GizmoTarget {
  /** Whether an entity has a place in the world. The elements of an interface and the canvases of the screen do not: the UI view moves those. */
  static isInWorld(entity: SceneEntity): boolean {
    return !entity.getBehaviour(UiRect) && entity.getBehaviour(UiCanvas)?.mode !== 'screen';
  }

  /** The points an entity's box goes round, in its own space: its mesh, its canvas, or a cube when it has nothing to see. */
  static vertices(entity: SceneEntity): vec3[] {
    const canvas = entity.getBehaviour(UiCanvas);
    if (canvas) {
      const x = canvas.worldSize.x / canvas.unitsPerMetre / 2, y = canvas.worldSize.y / canvas.unitsPerMetre / 2;
      return [vec3.fromValues(-x, -y, 0), vec3.fromValues(x, y, 0)];
    }
    const renderer = entity.getBehaviour(RendererBehaviour);
    return renderer ? (renderer.mesh?.meshData?.vertices ?? []) : new CubePrimitive().vertices;
  }
}
