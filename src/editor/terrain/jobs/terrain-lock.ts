import { TerrainBehaviour } from 'omega-game-engine';
import { FrameJob } from './frame-job';

/** The terrains a job is changing: their tools and undo wait for it. */
export class TerrainLock {
  private static readonly busy = new WeakSet<TerrainBehaviour>();

  /** Whether a job is changing a terrain. */
  static isBusy(terrain: TerrainBehaviour | null | undefined): boolean {
    return !!terrain && TerrainLock.busy.has(terrain);
  }

  /**
   * Marks a terrain busy while a job runs on it.
   * @param terrain The terrain.
   * @param job The job.
   * @returns The job's own promise, after the terrain is free again.
   */
  static async hold(terrain: TerrainBehaviour, job: FrameJob): Promise<boolean> {
    TerrainLock.busy.add(terrain);
    try {
      return await job.done;
    } finally {
      TerrainLock.busy.delete(terrain);
    }
  }
}
