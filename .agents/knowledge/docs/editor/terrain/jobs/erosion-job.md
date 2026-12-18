# ErosionJob (`src/editor/terrain/jobs/erosion-job.ts`)

This file manages the multi-step process of eroding terrain chunks based on defined rules, incorporating a relief mask and simulating water flow and earth sliding.

## Look here to
- How to modify the erosion simulation steps (water drops, earth sliding, blending).
- Where to adjust the progression timing between the erosion stages.
- How to incorporate a `ReliefMask` into the erosion calculation.
- What parameters control the simulation intensity (e.g., `r.drops`, `r.thermal`).

## Not here
- The definition of the terrain chunk data structure itself (see `omega-game-engine`).
- The implementation details of water drop simulation (see `WaterDrops`).
- The specific logic for calculating rule weights (see `RuleWeights`).

## How it works
### Initialization and Setup
1. The `ErosionJob` is initialized with `ErosionGround`, partial `ErosionRules`, and an optional `ReliefMask`.
2. The job checks if there are chunks and if any erosion rules (`r.drops` or `r.thermal`) are active; otherwise, it returns immediately.
3. `HeightBox.read` is called to load all chunk heights into a `HeightBox`.
4. The system iterates over all chunks to calculate initial weights (`RuleWeights.at`), storing old heights and weights in `before`, and identifying active chunks. Yields are used to report progress during weight calculation.

### Water Drops Simulation
1. If `r.drops > 0`, the system iterates over active chunks.
2. For each chunk, a `SeededRandom` generator is created based on chunk coordinates and rule seed.
3. `WaterDrops.run` is called in batches (`DROPS_A_STEP`), yielding progress updates based on the batch completion.

### Earth Sliding Simulation
1. If `r.thermal > 0`, the system calculates a bounding region around active chunks.
2. `EarthSliding.steps` is called iteratively for the number of rounds determined by `r.thermal`, yielding progress updates for each step.

### Blending and Finalization
1. The system iterates over active chunks, applying the erosion result by blending the `HeightBox` heights into the chunk's current heights using the stored weights (`b.heights[k] + (box.heights[src + i] - b.heights[k]) * w`).
2. `StaleNeighbours` is used to manage the final state, and progress is yielded via `FrameJob.pauseAt` after each chunk blend.
3. Finally, `rebuild.flush()` is called to finalize neighbor normal updates, yielding a final pause state.

## Changing it
### Adjusting Erosion Intensity
1. Modify the `ErosionJob` constructor parameters to pass different `ErosionRules` objects.
2. Adjust the constants `DROPS_A_STEP` or `WEIGHT_ROWS_A_STEP` if the batching frequency needs changing.
3. If the simulation needs to run for more/fewer rounds, modify the `r.thermal` value passed to the job.

### Changing the Blending Weight
1. Modify the `SHARE.blend` constant to alter how much the calculated erosion influences the final chunk height.
2. Ensure the `before` map correctly captures the state before blending if the blending logic is altered.

## Contracts & pitfalls
- The job relies on `HeightBox.read` correctly capturing the spatial bounds of all chunks for accurate initial data loading.
- The simulation relies on the `ReliefMask` providing a value of 1 if the terrain should be affected, or 0 otherwise, when calculating weights.
- The blending step assumes that `b.weights[k]` is the correct multiplier for the height difference calculation.
- The progress yields (`yield ...`) are tightly coupled to the sequence of steps (Weighting -> Drops -> Slide -> Blend); altering the order requires updating all associated `SHARE` constants and yield logic.

## Configuration
No configuration.
