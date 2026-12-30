import { vec3 } from 'gl-matrix';
import { SceneEntity, TextBehaviour, UiCanvas } from 'omega-game-engine';

/** The flat things of the world that have no mesh: texts, and the interfaces that stand in it. */
export class WorldPanel {
  /** The triangles of `corners`. */
  static readonly INDICES: readonly number[] = [0, 1, 2, 0, 2, 3];

  /** The corners of the rectangle an entity's text or canvas takes, in the entity's space; null when it has none. */
  static corners(entity: SceneEntity): vec3[] | null {
    const canvas = entity.getBehaviour(UiCanvas);
    if (canvas) {
      if (canvas.mode !== 'world') return null;
      const x = canvas.worldSize.x / canvas.unitsPerMetre / 2, y = canvas.worldSize.y / canvas.unitsPerMetre / 2;
      return WorldPanel.rectangle(-x, -y, x, y);
    }
    const text = entity.getBehaviour(TextBehaviour);
    return text ? WorldPanel.rectangle(...text.box) : null;
  }

  private static rectangle(left: number, bottom: number, right: number, top: number): vec3[] {
    return [vec3.fromValues(left, bottom, 0), vec3.fromValues(right, bottom, 0), vec3.fromValues(right, top, 0), vec3.fromValues(left, top, 0)];
  }
}
