# terrain-jobs.spec.ts (`editor/terrain/jobs/terrain-jobs.spec.ts`)

This file contains unit tests for various job execution patterns, relief generation, erosion simulation, and chunk interaction within the terrain system.

## Look here to
- verify how `FrameJob` handles progress reporting across multiple steps
- test the behavior of `FrameJob` when cancelled or paused mid-execution
- confirm that `LayersJob` correctly writes relief recipes across all vertices
- check if `ReliefJob` respects the boundaries defined by a `ReliefMask`
- validate that `ErosionJob` respects the boundaries defined by a `ReliefMask`
- ensure `HeightBox.read` correctly samples height data from terrain chunks
- confirm that `RuleWeights` calculation matches the engine's `RuledErosion` logic
- test the `StaleNeighbours` mechanism for rebuilding chunks based on height versioning

## Not here
- The definition of terrain generation parameters (e.g., `relief` object) is defined locally for testing.
- The core logic for terrain generation, erosion, or relief application resides in `ReliefJob`, `ErosionJob`, `LayersJob`, etc.
- The implementation details of `TerrainGrid` or `FrameJob` are tested here, but their core logic is elsewhere.

## How it works
### Testing FrameJob execution
1. A generator function `steps()` is created to yield progress values sequentially.
2. A `FrameJob` is instantiated with `steps()`, a budget, and a schedule function that pushes callbacks to a queue.
3. The queue is processed until empty, executing the job steps.
4. The job's `done` property is awaited to confirm completion.

### Testing Job Chaining and Progress Draining
1. A generator function `half()` is defined to yield partial progress.
2. `FrameJob.chain` is called with an array of weighted steps.
3. The `drain` function iterates over the chained steps, yielding progress values for each segment.

### Testing Relief Recipe Application
1. A `TerrainGrid` is initialized using `grid()`.
2. A `ValleyRecipe` is created.
3. `new LayersJob(g, recipe).steps()` is used to generate a progress stream.
4. `drain` consumes this stream to get progress points.
5. A `LayerComposition` is created using the recipe and area of the grid.
6. Heights are compared between the grid's heights and the composition's `heightAt` method at specific vertex coordinates.

### Testing Relief Application with Masking
1. A `TerrainGrid` is initialized.
2. A `ReliefMask` is created and painted onto the grid using `m.paint`.
3. `new ReliefJob(g, relief, m).steps()` is used to generate progress.
4. The resulting heights are checked to ensure relief is only present where the mask was painted.

### Testing Erosion with Masking
1. A `TerrainGrid` is initialized and terrain is generated using `TerrainRelief.generate`.
2. A `ReliefMask` is created and painted.
3. `new ErosionJob({ grid: g }, { drops: 1, thermal: 4, talus: 20 }, m).steps()` is executed.
4. Heights are compared before and after the job to confirm erosion only occurred within the mask area.

### Testing Chunk Data Reading
1. A `TerrainGrid` is initialized and terrain is generated.
2. `HeightBox.read` is called with specific coordinates and dimensions.
3. The heights read from the `HeightBox` are compared against the raw heights in the grid's chunks (`g.all()`).

### Testing Rule Weight Calculation
1. A `TerrainGrid` is initialized and terrain is generated.
2. A `HeightBox` is read from the grid.
3. `RuleWeights.at` is called with specific grid coordinates and rules.
4. The result is compared against the output of `RuledErosion.weight` using the same grid and rules.

### Testing Stale Neighbour Rebuilding
1. A `TerrainGrid` is initialized, and two chunks (`a` and `b`) are obtained.
2. A `StaleNeighbours` instance is created with the grid and the two chunks.
3. `both.done(a)` and `both.done(b)` are called to mark them as processed.
4. `both.flush()` is drained, and the resulting height versions of the chunks are asserted to reflect the rebuild logic.

## Changing it
### Modifying FrameJob scheduling behavior
1. Adjust the `schedule` function passed to `new FrameJob(...)` to alter how callbacks are queued.
2. If changing scheduling logic, ensure the test setup correctly simulates the execution loop that processes the queue.

### Changing how relief is written by LayersJob
1. Modify the `ValleyRecipe.create()` call or the `LayersJob` instantiation parameters.
2. Update the assertions in the test to reflect the expected output from `LayerComposition` or the grid heights.

### Altering Erosion Masking Behavior
1. Change the parameters used in `m.paint()` when creating the `ReliefMask`.
2. Adjust the expected height values in the assertions to match the new mask coverage.

## Contracts & pitfalls
- The `drain` function relies on the generator yielding values that `FrameJob.progressOf` can correctly interpret.
- `StaleNeighbours` behavior is highly dependent on the exact sequence of calls to `done()` relative to height changes in the grid.
- The `HeightBox.read` assumes the provided coordinates and dimensions map correctly onto the underlying chunk structure of the `TerrainGrid`.
- The `RuleWeights` calculation is strictly tied to the `DEFAULT_EROSION_RULES` structure unless explicitly overridden.

## Configuration
No configuration.
