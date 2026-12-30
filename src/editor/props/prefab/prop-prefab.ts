import { ColliderBehaviour, PrefabData, Prefabs, PropBinHeader, PropRendererBehaviour, PROP_METRES, SceneEntity } from 'omega-game-engine';

/** Makes the prefab of a prop, to use it as any other entity, away from a terrain. */
export class PropPrefab {
  /**
   * An entity that draws the prop, as big as a terrain would, with its collision.
   * @param gl The context.
   * @param name The entity's name.
   * @param uri The baked prop.
   * @param header Its header.
   */
  static of(gl: WebGL2RenderingContext, name: string, uri: string, header: PropBinHeader): PrefabData {
    const root = new SceneEntity(name), renderer = new PropRendererBehaviour(gl), size = PropPrefab.metres(header);
    renderer.propUri = uri;
    root.transform.setLocalScale(size, size, size);
    root.addBehaviour(renderer);
    const collider = PropPrefab.collider(header);
    if (collider) root.addBehaviour(collider);
    return Prefabs.fromEntity(root, { name });
  }

  /** Metres of one unit of the prop: what a terrain gives it at size 1. */
  static metres({ category, metres, footprint: { height, radius } }: Pick<PropBinHeader, 'category' | 'footprint' | 'metres'>): number {
    const size = height > 0 && (metres || category === 'tree') ? (metres ?? PROP_METRES.tree) / height : category === 'stone' && radius > 0 ? PROP_METRES.stone / (radius * 2) : 1;
    return +size.toFixed(3);
  }

  /** The prop's collision, in its own units: it grows with the entity. */
  static collider({ collision, footprint }: Pick<PropBinHeader, 'collision' | 'footprint'>): ColliderBehaviour | null {
    const { height, trunk } = footprint, radius = collision.radius || (collision.kind === 'trunk' ? trunk : 0);
    if (collision.kind === 'none' || radius <= 0) return null;
    const collider = new ColliderBehaviour(collision.kind === 'sphere' ? { type: 'sphere', radius } : { type: 'cylinder', halfHeight: height / 2, radius });
    collider.offset = [0, collision.kind === 'sphere' ? Math.max(radius, height / 2) : height / 2, 0];
    return collider;
  }
}
