import { vec3 } from 'gl-matrix';
import { CubePrimitive, MeshData, ParticleSystemBehaviour, RendererBehaviour, SceneEntity, UiCanvas, UiRect } from 'omega-game-engine';
import { MeshPoints } from './mesh-points';
import { WorldPanel } from '../world-panel';

/** Half the side of the box of what has no size of its own (m). */
const SMALL = 0.15;

/** What the Scene view's gizmos go by. */
export class GizmoTarget {
  /** Whether an entity has a place in the world. The elements of an interface and the canvases of the screen do not: the UI view moves those. */
  static isInWorld(entity: SceneEntity): boolean {
    return !entity.getBehaviour(UiRect) && entity.getBehaviour(UiCanvas)?.mode !== 'screen';
  }

  /** The mesh an entity shows, if any. */
  static mesh(entity: SceneEntity): MeshData | null {
    return entity.getBehaviour(RendererBehaviour)?.mesh?.meshData ?? null;
  }

  /** The points an entity's box goes round, in its own space: its mesh, its text or canvas, or a cube when it has nothing to see. */
  static vertices(entity: SceneEntity): vec3[] {
    const panel = WorldPanel.corners(entity);
    if (panel) return panel;
    const renderer = entity.getBehaviour(RendererBehaviour);
    // Its mesh is that of one particle, and a large box would hide the effect: a small one, at its place.
    if (renderer instanceof ParticleSystemBehaviour) return [vec3.fromValues(-SMALL, -SMALL, -SMALL), vec3.fromValues(SMALL, SMALL, SMALL)];
    return renderer ? MeshPoints.of(GizmoTarget.mesh(entity)) : new CubePrimitive().vertices;
  }
}
