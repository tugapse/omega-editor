// Long terrain work (the relief generator, the erosion) split across frames,
// so the page keeps drawing and never looks hung. A job is a generator that
// yields often, with how far it got (0 to 1); the runner goes on with it for a
// few milliseconds each frame. A step that leaves work for the frame itself
// (a chunk whose mesh is to be made again) yields a pause, which ends the
// frame's slice there.
import { TerrainBehaviour } from 'omega-game-engine';

/** A step that ends the frame's slice: what it left (meshes to make again) is the frame's work. */
export interface JobPause { progress: number; pause: true }

/** What a step yields: how far the job got (0 to 1), or that and a pause. */
export type JobStep = number | JobPause;

/** A job's steps. */
export type JobSteps = Iterator<JobStep, void, void>;

/**
 * A pause at a point of the job.
 * @param progress How far the job got (0 to 1).
 * @returns The pause.
 */
export const pauseAt = (progress: number): JobPause => ({ progress, pause: true });

/**
 * @param step What a step yielded.
 * @returns How far the job got.
 */
export const progressOf = (step: JobStep): number => (typeof step === 'number' ? step : step.progress);

/** A job running. */
export interface FrameJob {
  /** Resolves when the job ends: true if it ran to the end, false if it was cancelled. */
  done: Promise<boolean>;
  /** Stops it after the step it is on. */
  cancel(): void;
}

/** How the runner paces a job. */
export interface FrameJobOptions {
  /** Milliseconds of work a frame (the default leaves the rest of the frame to draw). */
  budget?: number;
  /** Called after each frame's work, with how far it got. */
  progress?: (fraction: number) => void;
  /** Schedules the next slice (the default is the next animation frame; tests run them at once). */
  schedule?: (next: () => void) => void;
  /** The clock (ms). */
  now?: () => number;
}

const defaultSchedule = (next: () => void): void => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => next());
  else setTimeout(next, 0);
};

/**
 * Runs a job a slice a frame. A step that throws ends the job with the error.
 * @param steps The job's steps.
 * @param options Pacing, progress and the clock.
 * @returns The running job.
 */
export function runFrameJob(steps: JobSteps, options: FrameJobOptions = {}): FrameJob {
  const budget = options.budget ?? 14;
  const schedule = options.schedule ?? defaultSchedule;
  const now = options.now ?? (() => performance.now());
  let cancelled = false;
  let resolve!: (ok: boolean) => void, reject!: (e: unknown) => void;
  const done = new Promise<boolean>((res, rej) => { resolve = res; reject = rej; });
  const slice = (): void => {
    if (cancelled) { resolve(false); return; }
    const start = now();
    let last = 0;
    try {
      // At least one step a frame, then as many as fit the budget, up to a pause.
      for (;;) {
        const r = steps.next();
        if (r.done) { options.progress?.(1); resolve(true); return; }
        last = progressOf(r.value);
        if (typeof r.value !== 'number' || now() - start >= budget || cancelled) break;
      }
    } catch (e) {
      reject(e);
      return;
    }
    options.progress?.(last);
    schedule(slice);
  };
  schedule(slice);
  return { done, cancel: () => { cancelled = true; } };
}

/**
 * Runs several jobs one after the other, as one, the progress shared out by weight.
 * @param parts The jobs' steps, made when their turn comes, each with its share of the progress.
 * @returns The steps of the whole.
 */
export function* chainSteps(parts: { weight: number; steps: () => JobSteps }[]): JobSteps {
  const total = parts.reduce((s, p) => s + p.weight, 0) || 1;
  let before = 0;
  for (const p of parts) {
    const it = p.steps();
    for (let r = it.next(); !r.done; r = it.next()) {
      const f = (before + progressOf(r.value) * p.weight) / total;
      yield typeof r.value === 'number' ? f : pauseAt(f);
    }
    before += p.weight;
  }
}

/** The terrains a job is changing: their tools and undo wait for it. */
const busy = new WeakSet<TerrainBehaviour>();

/**
 * Whether a job is changing a terrain.
 * @param terrain The terrain.
 * @returns True while a job runs on it.
 */
export function terrainBusy(terrain: TerrainBehaviour | null | undefined): boolean {
  return !!terrain && busy.has(terrain);
}

/**
 * Marks a terrain busy while a job runs on it.
 * @param terrain The terrain.
 * @param job The job.
 * @returns The job's own promise, after the terrain is free again.
 */
export async function holdTerrain(terrain: TerrainBehaviour, job: FrameJob): Promise<boolean> {
  busy.add(terrain);
  try {
    return await job.done;
  } finally {
    busy.delete(terrain);
  }
}
