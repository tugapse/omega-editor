# FreeCells (`src/editor/terrain/tools/free-cells.ts`)

This file defines the structure for a `FreeCell` and provides static methods within the `FreeCells` class to calculate adjacent free cells to existing terrain and to find which free cell a ray intersects.

## Look here to
- How to calculate the list of all `FreeCell`s adjacent to the current terrain chunks.
- How to determine which `FreeCell` is hit first by a ray originating from a specific point.
- What the structure of a `FreeCell` (coordinates and height) represents.
- How the height (`y`) of a free cell is calculated based on neighboring terrain.

## Not here
- The definition of `TerrainBehaviour` or its methods like `grid.freeNeighbours()` ([omega-game-engine](/omega-game-engine.md)).
- The specific implementation details of the terrain grid structure itself.

## How it works
### Calculating Free Cells
1. `FreeCells.of(terrain)` is called, taking a `TerrainBehaviour` instance.
2. It retrieves the `grid` and `size` from the terrain.
3. It iterates over all coordinates `[cx, cz]` returned by `grid.freeNeighbours()`.
4. For each coordinate, it calculates the bounding box (`x0` to `z1`) for the cell.
5. It checks the four adjacent grid locations (e.g., `cx - 1, cz`) using `grid.get()`.
6. If an adjacent chunk exists, it calls the internal `edge` function, which samples 9 points (k=0 to 8) along the shared edge between the current free cell and the neighboring chunk.
7. The heights (`h`) from `grid.heightAt()` are summed (`sum`) and counted (`n`).
8. The resulting `FreeCell` object is created, using `sum / n` as the cell's height (`y`), or 0 if no neighbors were found.

### Ray Intersection
1. `FreeCells.onRay(cells, o, d)` is called with a list of `FreeCell`s, an origin `o`, and a direction `d`.
2. It immediately returns `null` if the ray direction's Y component (`d[1]`) is near zero.
3. It iterates through the provided `cells`.
4. For each cell, it calculates the intersection parameter `t` using the formula `(c.y - o[1]) / d[1]`.
5. It skips the cell if `t <= 0` or if the current `t` is not closer than the best intersection found so far (`best.t`).
6. It checks if the calculated X and Z coordinates at time `t` fall within the cell's boundaries (`c.x0` to `c.x1` and `c.z0` to `c.z1`).
7. If all checks pass, it updates `best` with the current cell and `t`.
8. It returns the `best` intersection found, or `null`.

## Changing it
### Modifying how FreeCell height is calculated
1. Modify the `edge` function inside `FreeCells.of` to change how points are sampled along the edge (e.g., changing `k <= 8` or the division factor).
2. Adjust the small offset `e` (`size * 1e-4`) if the boundary condition checks (`grid.get()`) start failing to detect neighbors correctly.

### Changing Ray Intersection Logic
1. Modify the condition `Math.abs(d[1]) < 1e-6` in `FreeCells.onRay` if you need to handle near-horizontal rays differently.
2. Adjust the boundary checks (`x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1`) in `FreeCells.onRay` if the cell boundaries need to be inclusive/exclusive differently.

## Contracts & pitfalls
- The calculation in `FreeCells.of` relies on `grid.get(cx +/- 1, cz)` returning a truthy value to confirm a neighbor exists; this assumes `grid.get` correctly identifies adjacent chunks.
- The ray intersection in `FreeCells.onRay` assumes the ray is not perfectly horizontal (Y component of direction `d` must not be zero).
- The height calculation uses an approximation (`e = size * 1e-4`) to ensure the sampling points are strictly adjacent to the existing terrain chunk boundary.

## Configuration
No configuration.
