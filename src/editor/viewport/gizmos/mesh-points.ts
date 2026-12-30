import { vec3 } from 'gl-matrix';
import { MeshData, PackedMeshData } from 'omega-game-engine';

/** The points of a mesh, for boxes and heights. */
export class MeshPoints {
  private static readonly boxes = new WeakMap<PackedMeshData, vec3[]>();

  /** Its vertices, or the corners of the box of one kept packed (a baked prop). */
  static of(mesh: MeshData | null | undefined): vec3[] {
    if (!mesh) return [];
    return mesh instanceof PackedMeshData ? MeshPoints.corners(mesh) : mesh.vertices;
  }

  private static corners(mesh: PackedMeshData): vec3[] {
    const known = MeshPoints.boxes.get(mesh);
    if (known) return known;
    const { packedVertices: v, layout: { floats, position } } = mesh, low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (let i = position; i < v.length; i += floats) {
      for (let k = 0; k < 3; k++) {
        low[k] = Math.min(low[k], v[i + k]);
        high[k] = Math.max(high[k], v[i + k]);
      }
    }
    const corners = v.length ? Array.from({ length: 8 }, (_, c) => vec3.fromValues((c & 1 ? high : low)[0], (c & 2 ? high : low)[1], (c & 4 ? high : low)[2])) : [];
    MeshPoints.boxes.set(mesh, corners);
    return corners;
  }
}
