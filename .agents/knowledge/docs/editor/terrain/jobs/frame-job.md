# FrameJob (`src/editor/terrain/jobs/frame-job.ts`)

This file defines the structure and execution logic for breaking long terrain generation or erosion tasks into small, frame-based steps, allowing the UI to remain responsive.

## Look here to
- How to implement a custom pacing mechanism for a terrain job using `FrameJobOptions`.
- Where to find the `JobPause` structure to explicitly pause a terrain job mid-process.
- How to combine multiple terrain jobs sequentially using `FrameJob.chain`.
- How to start a new terrain job instance with a specific time budget.
- How to signal that a running `FrameJob` should stop processing immediately.

## Not here
- The specific implementation of the relief generator or erosion logic itself; this file only manages the *stepping* of that work.
- The definition of `JobPart`'s internal steps; this file only consumes the `steps: () => JobSteps` function provided by the part.

## How it works
### Starting a FrameJob
1. A `FrameJob` is instantiated with `steps` (a `JobSteps` iterator) and `options` (a `FrameJobOptions` object).
2. The constructor sets up the `done` Promise, initializes internal state, and calls `this.schedule(this.slice)` to begin execution on the next available frame.
### Executing a Slice (Frame)
1. The `slice` method is called by the scheduler. It checks if `this.cancelled` is true; if so, it resolves the promise as false and exits.
2. It records the `start` time using `this.now()`.
3. It enters a loop, calling `this.steps.next()` to get the next `JobStep`.
4. If the step iterator is done, it calls `this.options.progress?.(1)` and resolves the job as true.
5. If the step is not a number (i.e., it's a `JobPause`), or if the time elapsed (`this.now() - start`) exceeds `this.budget`, or if `this.cancelled` is true, the loop breaks.
6. If the loop breaks early, `this.options.progress?.(last)` is called with the progress achieved in this slice.
7. Finally, `this.schedule(this.slice)` is called to queue the next slice execution.
### Chaining Jobs
1. `FrameJob.chain(parts)` iterates through an array of `JobPart`s.
2. For each part, it iterates through its steps, calculating a weighted progress fraction (`f`) based on the part's `weight` relative to the total weight.
3. It yields either the calculated fraction (`f`) or a `JobPause` object containing `f` if the step was a pause.
4. The `before` accumulator tracks the cumulative weight processed to ensure correct overall progress calculation.

## Changing it
### Adjusting the default time budget
1. Modify the default value in the `constructor` where `this.budget` is set: `this.budget = options.budget ?? 14;`.
2. If this change affects performance expectations, update documentation regarding the default frame slice duration.
### Customizing frame scheduling
1. Modify the default scheduler in the `constructor`: `this.schedule = options.schedule ?? FrameJob.nextFrame;`.
2. If replacing `FrameJob.nextFrame`, ensure the new scheduler adheres to the `(next: () => void) => void` signature.
### Modifying how progress is calculated from a step
1. Update `FrameJob.progressOf(step: JobStep)` to change how it extracts the progress value from a `JobStep`.
2. If the change affects how `FrameJob.chain` calculates weighted progress, update the logic within `FrameJob.chain`.

## Contracts & pitfalls
- The `JobSteps` iterator must yield either a `number` (progress fraction) or a `JobPause` object.
- If a step throws an error, the `FrameJob` immediately rejects its promise via `this.reject(error)`.
- The `budget` (default 14ms) dictates the maximum time spent in a single `slice` execution before yielding control back to the scheduler.
- `FrameJob.chain` relies on the sum of all `weight`s being non-zero; if the sum is zero, it defaults to a total weight of 1.

## Configuration
No configuration.
