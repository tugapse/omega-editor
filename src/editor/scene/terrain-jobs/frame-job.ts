// Long terrain work (the relief generator, the erosion) split across frames,
// so the page keeps drawing and never looks hung. A job is a generator that
// yields often, with how far it got (0 to 1); the runner goes on with it for a
// few milliseconds each frame. A step that leaves work for the frame itself
// (a chunk whose mesh is to be made again) yields a pause, which ends the
// frame's slice there.
/** A step that ends the frame's slice: what it left (meshes to make again) is the frame's work. */
export interface JobPause { progress: number; pause: true }

/** What a step yields: how far the job got (0 to 1), or that and a pause. */
export type JobStep = number | JobPause;

/** A job's steps. */
export type JobSteps = Iterator<JobStep, void, void>;

/** Long work over a terrain, done in steps. */
export interface TerrainJob {
  steps(): JobSteps;
}

/** One of the jobs of a chain, with its share of the progress. */
export interface JobPart {
  weight: number;
  /** Made when its turn comes. */
  steps: () => JobSteps;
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

/** A job running, a slice a frame. A step that throws ends it with the error. */
export class FrameJob {
  /** Resolves when the job ends: true if it ran to the end, false if it was cancelled. */
  readonly done: Promise<boolean>;

  private readonly budget: number;
  private readonly schedule: (next: () => void) => void;
  private readonly now: () => number;
  private cancelled = false;
  private resolve!: (ok: boolean) => void;
  private reject!: (error: unknown) => void;

  /**
   * Starts a job.
   * @param steps The job's steps.
   * @param options Pacing, progress and the clock.
   */
  constructor(private readonly steps: JobSteps, private readonly options: FrameJobOptions = {}) {
    this.budget = options.budget ?? 14;
    this.schedule = options.schedule ?? FrameJob.nextFrame;
    this.now = options.now ?? (() => performance.now());
    this.done = new Promise<boolean>((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
    this.schedule(this.slice);
  }

  /** Stops it after the step it is on. */
  cancel(): void {
    this.cancelled = true;
  }

  /**
   * A pause at a point of a job.
   * @param progress How far the job got (0 to 1).
   */
  static pauseAt(progress: number): JobPause {
    return { progress, pause: true };
  }

  /**
   * How far a job got.
   * @param step What its step yielded.
   */
  static progressOf(step: JobStep): number {
    return typeof step === 'number' ? step : step.progress;
  }

  /**
   * Several jobs one after the other, as one, the progress shared out by weight.
   * @param parts The jobs.
   * @returns The steps of the whole.
   */
  static *chain(parts: JobPart[]): JobSteps {
    const total = parts.reduce((s, p) => s + p.weight, 0) || 1;
    let before = 0;
    for (const p of parts) {
      const it = p.steps();
      for (let r = it.next(); !r.done; r = it.next()) {
        const f = (before + FrameJob.progressOf(r.value) * p.weight) / total;
        yield typeof r.value === 'number' ? f : FrameJob.pauseAt(f);
      }
      before += p.weight;
    }
  }

  private static nextFrame(next: () => void): void {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => next());
    else setTimeout(next, 0);
  }

  /** One frame's work: at least one step, then as many as fit the budget, up to a pause. */
  private readonly slice = (): void => {
    if (this.cancelled) return this.resolve(false);
    const start = this.now();
    let last = 0;
    try {
      for (;;) {
        const r = this.steps.next();
        if (r.done) {
          this.options.progress?.(1);
          return this.resolve(true);
        }
        last = FrameJob.progressOf(r.value);
        if (typeof r.value !== 'number' || this.now() - start >= this.budget || this.cancelled) break;
      }
    } catch (error) {
      return this.reject(error);
    }
    this.options.progress?.(last);
    this.schedule(this.slice);
  };
}
