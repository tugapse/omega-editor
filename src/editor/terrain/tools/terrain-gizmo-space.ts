import { vec3 } from 'gl-matrix';
import { ReliefArea, TerrainBehaviour, Heightmaps } from 'omega-game-engine';
import { ShapeFrame } from '@editor/terrain/relief/layers/shape-weights';

/** A terrain's area and proportions, to go from relative coordinates to the world. */
export class TerrainGizmoSpace {
  readonly area: ReliefArea;
  readonly frame: ShapeFrame;

  constructor(private readonly terrain: TerrainBehaviour) {
    this.area = Heightmaps.areaOf(terrain.grid);
    const w = this.area.x1 - this.area.x0, d = this.area.z1 - this.area.z0, unit = Math.max(w, d, 1e-6);
    this.frame = { sx: w / unit, sz: d / unit };
  }

  /**
   * A relative point on the ground, in world space.
   * @param u Relative x.
   * @param v Relative z.
   * @param out Where to write it.
   * @returns `out`.
   */
  groundPoint(u: number, v: number, out = vec3.create()): vec3 {
    const { area, terrain } = this;
    const x = area.x0 + u * (area.x1 - area.x0), z = area.z0 + v * (area.z1 - area.z0);
    vec3.set(out, x, (terrain.grid.heightAt(x, z) ?? 0) + 0.5, z);
    return vec3.transformMat4(out, out, terrain.transform.modelMatrix);
  }
}
