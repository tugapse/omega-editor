# ReliefMask (`src/editor/terrain/relief/relief-mask.ts`)

This class manages the spatial mask used by the terrain relief generator, tracking where brush strokes have been applied across terrain chunks.

## Look here to
- How to calculate the falloff weight of a brush stroke at a specific distance.
- How to query the mask's weight at a specific terrain-space coordinate (x, z).
- How to apply a brush stroke (paint or erase) across all terrain chunks.
- How to check if any part of the mask has been painted.
- How to change the mask's interpretation from painted-is-active to painted-is-inactive.

## Not here
- The definition of a terrain chunk or its properties: found in `omega-game-engine`.
- The specific terrain grid structure used for painting: found in `omega-game-engine`.

## How it works
### Querying weight at a vertex
1. Call `atVertex(cx, cz, k)` to retrieve the weight for a specific vertex index `k` within chunk `(cx, cz)`.
2. The weight is retrieved from `this.chunks` using `ReliefMask.key(cx, cz)`, defaulting to 0 if the chunk is unpainted.
3. The final returned value is adjusted by `this.inverted` (1 - weight if inverted).

### Querying weight at a point in terrain space
1. Call `at(grid, x, z)` to find the weight at continuous terrain coordinates `(x, z)`.
2. The function determines the containing chunk indices `(cx, cz)` based on `grid.settings.size`.
3. It calculates normalized coordinates `u` and `t` within the chunk.
4. It performs bilinear interpolation using the stored weights (`w`) at the four surrounding vertices to determine the interpolated weight `v`.
5. The final returned value is adjusted by `this.inverted` (1 - v if inverted).

### Applying a brush stroke
1. Call `paint(grid, x, z, brush, dt, erase)`.
2. The function iterates over every chunk `c` in `grid.all()` that overlaps the brush radius.
3. For each overlapping chunk, it calculates the relevant vertex indices `(i, j)` within the chunk's bounds based on the brush center `(x, z)` and chunk spacing `sp`.
4. For each vertex, `ReliefMask.falloff` calculates the influence factor `f`.
5. The weight `w[k]` is updated based on whether `erase` is true and the state of `this.inverted`, applying a rate controlled by `brush.strength`, `dt`, and `f`.
6. The function returns `true` if any weight was changed.

### Inverting the mask interpretation
1. Call `invert()` to toggle the `this.inverted` flag, switching the meaning of the stored weights (0 becomes 1, 1 becomes 0).

## Changing it
### Changing the brush falloff curve
1. Modify the logic inside `ReliefMask.falloff(d, radius, hardness)` to alter how the weight transitions from 1 to 0 based on distance `d`.
2. This change affects how `paint` calculates the influence factor `f` for every vertex.

### Modifying how painting updates weights
1. Adjust the update logic within the inner loops of `paint()`: `w[k] = up ? before + (1 - before) * rate * f : before - before * rate * f;`.
2. This controls whether painting increases towards 1 (or decreases towards 0) or vice versa when `erase` is false.

## Contracts & pitfalls
- The mask is not saved with the scene; it is entirely local to the editor instance.
- `this.side` must be correctly initialized based on the terrain resolution (`resolution + 1`).
- When calling `paint`, if `erase` is true and `this.inverted` is false, erasing an unpainted chunk results in no change to the mask state.
- The `paint` method relies on the chunk origins and spacing provided by the `TerrainGrid` to correctly map terrain-space coordinates to chunk indices.

## Configuration
No configuration.
