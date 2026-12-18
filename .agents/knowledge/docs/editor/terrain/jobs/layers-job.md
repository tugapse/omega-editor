# LayersJob (`src/editor/terrain/jobs/layers-job.ts`)

This class is responsible for iterating over every chunk in the terrain grid and rebuilding the heightmap data for each chunk layer by layer according to a provided relief recipe.

## Look here to
- How to modify the terrain generation process to use a different relief recipe?
- Where is the logic to rebuild chunk heights based on layer composition?
- How can I control the chunk iteration or the yielding frequency during terrain generation?
- What determines the step size for row updates within a chunk?

## Not here
- The definition of the terrain grid structure: see [omega-game-engine](/omega-game-engine.md).
- The specific implementation of layer composition: see [../relief/layers/layer-composition](/editor/terrain/relief/layers/layer-composition.md).
- The definition of the relief recipe itself: see [../relief/layers/layer-types](/editor/terrain/relief/layers/layer-types.md).

## How it works
### Building terrain layer by layer
1. Initialize `LayerComposition` using the provided `recipe`, `Heightmaps.areaOf(grid)`, and `blobs`.
2. Iterate through every chunk (`c`) in `grid.all()`.
3. For each chunk, iterate through the vertical layers (`j` from 0 to `n`).
4. For each layer `j`, iterate through the horizontal positions (`i` from 0 to `n`) and set the height in `c.heights` using `layers.heightAt(c.originX + i * sp, z)`.
5. Increment `rows` and yield `rows / total` if `j` is a multiple of `ROWS_A_STEP - 1` (and `j < n`).
6. After processing a chunk, call `rebuild.done(c)` and yield `FrameJob.pauseAt(rows / total)`.
7. After iterating all chunks, flush `rebuild.flush()` and yield `FrameJob.pauseAt(1 - 1e-3 * (1 - f))` for the final frame.

## Changing it
### Adjusting row update frequency
1. Modify the constant `ROWS_A_STEP` to change how often a frame yield occurs during layer processing.
2. Ensure that the yield logic within the inner loop correctly reflects the desired frame pacing.

### Changing the terrain data source
1. Modify the constructor to accept a different `ReliefRecipe` or `ShapeBlobs`.
2. Update the call to `new LayerComposition(...)` to use the new inputs.

## Contracts & pitfalls
- The process relies on `grid.all()` returning all necessary chunks for the terrain.
- The height calculation relies on `layers.heightAt` correctly resolving coordinates based on chunk origins and spacing.
- The final frame yield uses a factor of `1e-3` which dictates the final pause timing; changing this affects the perceived completion time.

## Configuration
No configuration.
