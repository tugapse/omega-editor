/**
 * @file SceneStats.ts
 * @description Provides utility functions for gathering and compacting statistics about the contents of a game scene,
 * such as the number of entities, meshes, triangles, and lights present.
 */
// What is in the scene, for the Engine Stats panel: entities, meshes,
// triangles, instances, lights and terrain chunks. A plain walk over the
// scene's entities, run once a second with the frame averages: it reads what
// the renderers already know and touches nothing.
import { InstancedMeshRendererBehaviour, Light, RendererBehaviour, Scene, TerrainChunkRenderer } from 'omega-game-engine';

/**
 * @interface SceneStats
 * @description Defines the structure for holding various performance and content statistics of a scene.
 */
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
  /** Draws and triangles of the last frame, after culling, by kind. */
  drawn: { name: string; draws: number; triangles: number }[];
}

/** WebGL's TRIANGLES. */
const TRIANGLES = 0x0004;

/** Counts what a scene has. */
export class SceneStatistics {
  /**
   * Calculates the statistics for a given scene.
   * @param scene The scene object to analyze, or null/undefined if none is provided.
   * @returns An object conforming to SceneStats containing the scene's metrics.
   */
  static of(scene: Scene | null | undefined): SceneStats {
    const out: SceneStats = { entities: 0, allEntities: 0, meshes: 0, triangles: 0, instances: 0, lights: 0, terrainChunks: 0, drawn: [] };
    if (!scene) return out;
    out.drawn = scene.renderPipeline?.stats?.groups ?? [];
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

  /**
   * Converts a raw numerical count into a compact, human-readable string format (e.g., 1234 -> "1.2k", 2500000 -> "2.5M").
   * @param n The number to compact.
   * @returns A string representation of the number in compact form.
   */
  static compact(n: number): string {
    if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
    if (n >= 1e4) return `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}k`;
    return String(n);
  }
}

