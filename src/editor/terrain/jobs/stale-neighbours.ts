// Mesh rebuilds for a job that changes chunks one after another: a chunk is
// marked changed when it is done, and the neighbours whose border normals read
// it are marked once at the end, one a step, so no frame rebuilds them all.
import { TerrainChunkData, TerrainGrid } from 'omega-game-engine';

/** Follows which chunks a job still has to change and which need their normals made again. */
export class StaleNeighbours {
  private readonly pending: Set<TerrainChunkData>;
  private readonly stale = new Set<TerrainChunkData>();

  /**
   * @param grid The grid.
   * @param todo The chunks the job will change (each is rebuilt when it is done).
   */
  constructor(private readonly grid: TerrainGrid, todo: Iterable<TerrainChunkData>) {
    this.pending = new Set(todo);
  }

  /**
   * Marks a chunk done: it is rebuilt, and its neighbours not waiting for
   * their own turn are noted to be rebuilt at the end.
   * @param c The chunk.
   */
  done(c: TerrainChunkData): void {
    this.pending.delete(c);
    this.stale.delete(c);
    c.heightVersion++;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const o = (dx || dz) ? this.grid.get(c.cx + dx, c.cz + dz) : null;
        if (o && !this.pending.has(o)) this.stale.add(o);
      }
    }
  }

  /**
   * Rebuilds the neighbours noted, one a step.
   * @returns Steps yielding how far it got (0 to 1).
   */
  *flush(): Generator<number, void, void> {
    const list = [...this.stale];
    this.stale.clear();
    for (let q = 0; q < list.length; q++) {
      list[q].heightVersion++;
      yield (q + 1) / list.length;
    }
  }
}
