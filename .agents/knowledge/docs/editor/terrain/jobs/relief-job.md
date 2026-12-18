# ReliefJob (`src/editor/terrain/jobs/relief-job.ts`)

This file implements `ReliefJob`, a frame job responsible for writing terrain relief into chunks, blending the relief into existing heights based on a provided mask.

## Look here to
- How to modify the step size (`ROWS_A_STEP`) for yielding frames during relief application.
- How to alter the filtering logic for chunks that receive relief based on `ReliefMask`.
- Where to find the initial height field calculation using `TerrainRelief.heightField`.
- How to integrate `StaleNeighbours` to ensure border normals read the final calculated heights.

## Not here
- The definition of `ReliefFieldOptions` or `ReliefMask` itself; these are imported.
- The specific implementation of `TerrainRelief.heightField` or `TerrainGrid.all()`; these are engine methods.
- The logic for calculating neighbor normals; this is handled by `StaleNeighbours.flush()`.

## How it works
### Applying Relief to Chunks
1. `ReliefJob` is instantiated with `TerrainGrid`, `ReliefFieldOptions`, and an optional `ReliefMask`.
2. `TerrainRelief.heightField` calculates the base height field using `options` and `grid.biomeOverrides()`.
3. The code filters `grid.all()` to select `chunks` that are either unmasked, or the mask is inverted, or the chunk is explicitly listed in `mask.chunks`.
4. A `StaleNeighbours` object is initialized with the grid and selected chunks.
5. The code iterates over each selected chunk (`c`):
    a. It iterates through grid coordinates (`j` for Z, `i` for X) up to `n`.
    b. For each vertex, it determines the mask multiplier `m` (1 if no mask, or the value from `mask.atVertex`).
    c. If `m > 0`, it retrieves the height `h` from the pre-calculated `height` field.
    d. The chunk's height `c.heights[k]` is updated using the blend formula: `c.heights[k] = m >= 1 ? h : c.heights[k] + (h - c.heights[k]) * m`.
    e. After processing rows, the job yields a frame update based on progress (`rows / total`).
    f. `rebuild.done(c)` is called, and the job yields a pause frame.
6. After all chunks are processed, `rebuild.flush()` is called, and the final frame is yielded, pausing at `1 - 1e-3 * (1 - f)` where `f` is the flush result.

## Changing it
### Adjusting Relief Blending Rate
1. Modify the blending logic inside the inner loop: `c.heights[k] = m >= 1 ? h : c.heights[k] + (h - c.heights[k]) * m;`.
2. If changing the blending formula, ensure `ReliefFieldOptions` supports the necessary parameters, though this file currently relies on the mask value `m`.

### Changing Chunk Selection Criteria
1. Modify the filtering condition: `grid.all().filter((c) => !mask || mask.inverted || mask.chunks.has(ReliefMask.key(c.cx, c.cz)));`.
2. If adding a new criteria, ensure the `ReliefMask` structure supports the necessary checks.

## Contracts & pitfalls
- The blending calculation `c.heights[k] = m >= 1 ? h : c.heights[k] + (h - c.heights[k]) * m;` assumes `m` is the blending factor; if `m` is 0, the height remains unchanged from the previous state.
- The final frame yield relies on `rebuild.flush()` completing, which is necessary for border normals to read the final heights.
- The loop structure relies on `ROWS_A_STEP` to control frame yielding frequency; changing this affects perceived smoothness.

## Configuration
No configuration.
