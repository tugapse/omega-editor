/**
 * The one vertex format of every baked prop, interleaved Float32:
 *
 *   position xyz | normal xyz | uv | extra: tint, wind level, wind phase, AO
 *
 * Fixed, so the engine needs a single shader program for all props.
 */

export const VERTEX_FLOATS = 12;
export const VERTEX_BYTES = VERTEX_FLOATS * 4;

/** Float offset of each attribute in a vertex. */
export const VERTEX_LAYOUT = {
  position: { offset: 0, size: 3 },
  normal: { offset: 3, size: 3 },
  uv: { offset: 6, size: 2 },
  extra: { offset: 8, size: 4 },
} as const;

/** Offsets inside `extra`. */
export const EXTRA = { tint: 0, windLevel: 1, windPhase: 2, ao: 3 } as const;

/** A baked mesh: interleaved vertices and indices local to it (0 is its first vertex). */
export interface BakedMesh {
  vertices: Float32Array;
  indices: Uint32Array;
}

/** Counts of baked meshes. */
export class PropVertices {
  /**
   * The number of vertices of a mesh.
   * @param mesh The mesh.
   * @returns vertices.length / VERTEX_FLOATS.
   */
  static count(mesh: BakedMesh): number {
    return mesh.vertices.length / VERTEX_FLOATS;
  }
}

