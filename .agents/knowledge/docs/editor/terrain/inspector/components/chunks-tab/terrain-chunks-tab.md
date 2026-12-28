# TerrainChunksTab (`src/editor/terrain/inspector/components/chunks-tab/terrain-chunks-tab.ts`)

This component visualizes the terrain chunks in a grid format, allowing users to interact with chunk placement, growth, deletion, and biome painting.

## Look here to
- How to implement biome painting on a chunk cell click?
- Where is the logic to determine the bounding box for the chunk grid visualization?
- How to update the hover state when interacting with a free cell?
- What triggers the deletion confirmation dialog for a chunk cell?

## Not here
- The definition of a chunk cell structure: defined by `ChunkGridCell` interface.
- The implementation of the terrain state management: handled by `TerrainInspectorStateService` ([../../terrain-inspector.state.md]).
- The UI element for toggling inspector panels: provided by `InpectorTogglePanel` ([@editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md]).

## How it works
### Generating the Cell Grid
1. The `cells` getter first retrieves the existing chunk grid from `this.state.terrain.grid`.
2. It calculates the minimum and maximum X and Z coordinates (`x0`, `x1`, `z0`, `z1`) from all existing chunks (`grid.all()`).
3. It determines the set of free neighbors (`grid.freeNeighbours()`) to distinguish between 'free' and 'empty' cells.
4. It iterates from `z0` to `z1` (outer loop) and `x0` to `x1` (inner loop) to construct the 2D array of `ChunkGridCell` objects, setting the state based on whether the coordinate exists in the grid, is a free neighbor, or is otherwise 'empty'.

### Handling Cell Interaction
1. When `cellClicked` is called, it first checks if `this.state.biomeBrush` is active and the cell state is 'chunk'; if so, it calls `this.state.paintChunkBiome` and returns.
2. If the cell state is 'free', it calls `this.state.addOrGrowChunk` and returns.
3. If the cell is not 'chunk' or if the total chunk count is 1 or less, the function returns early.
4. Otherwise, it prompts the user via `this.confirmation.confirm` to delete the chunk; if confirmed, it calls `this.state.terrain.removeChunk` and then `this.state.notifySceneEdited()`.

## Changing it
### Modifying the Grid Boundary Calculation
1. Locate the `cells` getter in `TerrainChunksTab`.
2. Adjust the logic calculating `x0`, `x1`, `z0`, or `z1` if the desired visualization boundary needs to change from being one unit outside the existing chunks.

### Altering Chunk Deletion Behavior
1. Modify the `cellClicked` method to change the condition under which the confirmation dialog is shown (e.g., changing `this.state.terrain.grid.count <= 1`).
2. If the deletion logic needs to change, ensure `this.state.terrain.removeChunk` and `this.state.notifySceneEdited()` are updated or replaced accordingly.

## Contracts & pitfalls
- The `cells` getter assumes that `grid.all()` returns an array of chunk objects containing `cx` and `cz`.
- `cellBiomeColor` relies on `this.state.biomeColor` being available and correctly implemented to map biome IDs to CSS colors.
- `cellClicked` relies on `this.state.biomeBrush` being a valid state object when biome painting is intended.
- The grid generation logic assumes that `grid.freeNeighbours()` correctly identifies all adjacent empty slots.

## Configuration
No configuration.
