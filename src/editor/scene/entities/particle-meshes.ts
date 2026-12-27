import { MeshData } from 'omega-game-engine';
import { PRIMITIVES, PrimitiveDefinition } from './primitive-factory';

/** The simple shapes a particle can be, one metre across: a particle's size is then its size in metres. */
export class ParticleMeshes {
  static readonly all: readonly PrimitiveDefinition[] = PRIMITIVES;

  static make(primitive: PrimitiveDefinition): MeshData {
    const mesh = primitive.meshData(), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (const v of mesh.vertices) for (let i = 0; i < 3; i++) {
      low[i] = Math.min(low[i], v[i]);
      high[i] = Math.max(high[i], v[i]);
    }
    const across = Math.max(...high.map((h, i) => h - low[i])) || 1;
    // Around its middle, which is what it turns about.
    for (const v of mesh.vertices) for (let i = 0; i < 3; i++) v[i] = (v[i] - (low[i] + high[i]) / 2) / across;
    // Plain data: a primitive that is saved comes back as it was made, not as it is now.
    return new MeshData(mesh.vertices, mesh.normals, mesh.uvs, mesh.indices);
  }
}
