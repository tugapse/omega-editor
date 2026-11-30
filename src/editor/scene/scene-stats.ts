// What is in the scene, for the Engine Stats panel: entities, meshes,
// triangles, instances, lights and terrain chunks. A plain walk over the
// scene's entities, run once a second with the frame averages: it reads what
// the renderers already know and touches nothing.
import { InstancedMeshRendererBehaviour, Light, RendererBehaviour, Scene, TerrainChunkRenderer } from 'omega-game-engine';

export interface SceneStats {
  /** Entities saved with the scene (the ones made at run time, such as terrain chunks, left out). */
  entities: number;
  /** Every entity, those made at run time too. */
  allEntities: number;
  /** Active renderers drawing triangles. */
  meshes: number;
  /** Triangles of those, with each one's level of detail and instances, as drawn this frame (before culling). */
  triangles: number;
  /** Instances drawn by instanced renderers (trees, grass). */
  instances: number;
  lights: number;
  terrainChunks: number;
}

/** WebGL's TRIANGLES. */
const TRIANGLES = 0x0004;

export function sceneStats(scene: Scene | null | undefined): SceneStats {
  const out: SceneStats = { entities: 0, allEntities: 0, meshes: 0, triangles: 0, instances: 0, lights: 0, terrainChunks: 0 };
  if (!scene) return out;
  for (const e of scene.objects ?? []) {
    out.allEntities++;
    if (!e.transient) out.entities++;
    if (e instanceof Light) out.lights++;
    if (!e.active) continue;
    for (const b of e.behaviours) {
      if (!b.active || !(b instanceof RendererBehaviour) || b.drawPrimitiveType !== TRIANGLES) continue;
      const indices = b.indexCount;
      if (!indices) continue;
      const copies = b instanceof InstancedMeshRendererBehaviour ? b.instancesDrawn : 1;
      if (!copies) continue;
      out.meshes++;
      out.triangles += Math.floor(indices / 3) * copies;
      if (b instanceof InstancedMeshRendererBehaviour) out.instances += copies;
      if (b instanceof TerrainChunkRenderer) out.terrainChunks++;
    }
  }
  return out;
}

/** A count as the panel shows it: 1234 → 1.2k, 2500000 → 2.5M. */
export function compactCount(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
  if (n >= 1e4) return `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}k`;
  return String(n);
}
