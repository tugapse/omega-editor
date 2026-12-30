import { PrefabData, Prefabs, PropBinHeader, PropHull, PropRendererBehaviour, PROP_METRES, SceneEntity } from 'omega-game-engine';

/** Makes the prefab of a prop, to use it as any other entity, away from a terrain. */
export class PropPrefab {
  /**
   * An entity that draws the prop, as big as a terrain would, with its collision.
   * @param gl The context.
   * @param name The entity's name.
   * @param uri The baked prop.
   * @param header Its header.
   * @param hull The interleaved vertices of its simplest mesh, for a collision that follows the shape.
   */
  static of(gl: WebGL2RenderingContext, name: string, uri: string, header: PropBinHeader, hull: Float32Array | null = null): PrefabData {
    const root = new SceneEntity(name), renderer = new PropRendererBehaviour(gl), size = PropPrefab.metres(header);
    renderer.propUri = uri;
    root.transform.setLocalScale(size, size, size);
    root.addBehaviour(renderer);
    const collider = PropHull.collider(header, hull);
    if (collider) root.addBehaviour(collider);
    return Prefabs.fromEntity(root, { name });
  }

  /** Metres of one unit of the prop: what a terrain gives it at size 1. */
  static metres({ category, metres, footprint: { height, radius } }: Pick<PropBinHeader, 'category' | 'footprint' | 'metres'>): number {
    const size = height > 0 && (metres || category === 'tree') ? (metres || PROP_METRES.tree) / height : category === 'stone' && radius > 0 ? PROP_METRES.stone / (radius * 2) : 1;
    return +size.toFixed(3);
  }
}
